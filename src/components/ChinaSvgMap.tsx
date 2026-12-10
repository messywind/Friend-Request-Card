import React, { useEffect, useRef, useState } from 'react';
import { LocateFixed, ZoomIn, ZoomOut } from 'lucide-react';
import {
  CHINA_MAIN_DASH_PATH,
  CHINA_PROVINCE_PATHS,
  CHINA_SCS_DASH_PATH,
  CHINA_SCS_INSET,
  CHINA_SCS_LAND_PATH,
  CHINA_SVG_VIEWBOX,
} from '../data/chinaGeoPaths';

interface ChinaSvgMapProps {
  selectedProvince: string;
  onSelectProvince: (provinceName: string) => void;
}

const VIEW_W = 800;
const VIEW_H = 585;
const MAX_ZOOM = 3.5;

const clampZoom = (zoom: number) => Math.max(1, Math.min(MAX_ZOOM, zoom));

const clampPan = (x: number, y: number, zoom: number) => {
  const maxX = ((zoom - 1) * VIEW_W) / (2 * zoom);
  const maxY = ((zoom - 1) * VIEW_H) / (2 * zoom);
  return {
    x: Math.max(-maxX, Math.min(maxX, x)),
    y: Math.max(-maxY, Math.min(maxY, y)),
  };
};

const INITIAL_VIEW = { zoom: 1, pan: { x: 0, y: 0 } };

// Anchors sit inside the province outlines. Opposing offsets separate nearby callouts.
const SMALL_REGION_CALLOUTS = [
  { name: '北京市', label: '北京', x: 542.4, y: 227.2, dx: -29, dy: -21 },
  { name: '天津市', label: '天津', x: 554, y: 241.4, dx: 29, dy: 21 },
  { name: '上海市', label: '上海', x: 620.5, y: 356.6, dx: 33, dy: -8 },
  { name: '香港特别行政区', label: '香港', x: 541.5, y: 498.1, dx: 30, dy: 18 },
  { name: '澳门特别行政区', label: '澳门', x: 533.7, y: 502.5, dx: -30, dy: 18 },
];

export const ChinaSvgMap: React.FC<ChinaSvgMapProps> = ({
  selectedProvince,
  onSelectProvince,
}) => {
  const [view, setView] = useState(INITIAL_VIEW);
  const { zoom, pan } = view;
  const [svgWidth, setSvgWidth] = useState(VIEW_W);
  const [hovered, setHovered] = useState<string>('');
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  } | null>(null);
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchRef = useRef<{
    startDist: number;
    startZoom: number;
    anchorX: number;
    anchorY: number;
  } | null>(null);
  const suppressClickRef = useRef(false);
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    setSvgWidth(el.getBoundingClientRect().width);
    const observer = new ResizeObserver(([entry]) => setSvgWidth(entry.contentRect.width));
    observer.observe(el);

    // Keep two-finger gestures on the map while allowing a one-finger scroll at full extent.
    const onTouch = (e: TouchEvent) => {
      if (e.touches.length >= 2) e.preventDefault();
    };
    const onWheel = (e: WheelEvent) => {
      if (e.deltaY === 0) return;
      e.preventDefault();

      const rect = el.getBoundingClientRect();
      const deltaUnit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? rect.height : 1;
      const scale = Math.exp(-e.deltaY * deltaUnit * 0.002);
      const offsetX = ((e.clientX - rect.left) / rect.width - 0.5) * VIEW_W;
      const offsetY = ((e.clientY - rect.top) / rect.height - 0.5) * VIEW_H;

      setView((current) => {
        const nextZoom = clampZoom(current.zoom * scale);
        if (nextZoom === current.zoom) return current;

        const change = 1 / nextZoom - 1 / current.zoom;
        return {
          zoom: nextZoom,
          pan: clampPan(
            current.pan.x + offsetX * change,
            current.pan.y + offsetY * change,
            nextZoom
          ),
        };
      });
    };
    el.addEventListener('touchstart', onTouch, { passive: false });
    el.addEventListener('touchmove', onTouch, { passive: false });
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      observer.disconnect();
      el.removeEventListener('touchstart', onTouch);
      el.removeEventListener('touchmove', onTouch);
      el.removeEventListener('wheel', onWheel);
    };
  }, []);

  const handleZoom = (delta: number) => {
    setView((current) => {
      const nextZoom = clampZoom(current.zoom + delta);
      return { zoom: nextZoom, pan: clampPan(current.pan.x, current.pan.y, nextZoom) };
    });
  };

  const handleReset = () => {
    setView(INITIAL_VIEW);
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    const el = e.currentTarget;
    const pointers = pointersRef.current;
    if (pointers.size === 0) suppressClickRef.current = false;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      const rect = el.getBoundingClientRect();
      const w = VIEW_W / zoom;
      const h = VIEW_H / zoom;
      const midX = (a.x + b.x) / 2;
      const midY = (a.y + b.y) / 2;
      pinchRef.current = {
        startDist: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)),
        startZoom: zoom,
        anchorX: (VIEW_W - w) / 2 - pan.x + ((midX - rect.left) / rect.width) * w,
        anchorY: (VIEW_H - h) / 2 - pan.y + ((midY - rect.top) / rect.height) * h,
      };
      dragRef.current = null;
      suppressClickRef.current = true;
      return;
    }

    if (zoom <= 1) return;
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: pan.x,
      originY: pan.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const pointers = pointersRef.current;
    if (pointers.has(e.pointerId)) {
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    const pinch = pinchRef.current;
    if (pinch && pointers.size >= 2) {
      const [a, b] = [...pointers.values()];
      const rect = e.currentTarget.getBoundingClientRect();
      const dist = Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
      const nextZoom = clampZoom(pinch.startZoom * (dist / pinch.startDist));
      const w = VIEW_W / nextZoom;
      const h = VIEW_H / nextZoom;
      const midX = (a.x + b.x) / 2;
      const midY = (a.y + b.y) / 2;
      const viewX = pinch.anchorX - ((midX - rect.left) / rect.width) * w;
      const viewY = pinch.anchorY - ((midY - rect.top) / rect.height) * h;
      setView({
        zoom: nextZoom,
        pan: clampPan((VIEW_W - w) / 2 - viewX, (VIEW_H - h) / 2 - viewY, nextZoom),
      });
      return;
    }

    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId || zoom <= 1) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (!suppressClickRef.current && Math.hypot(dx, dy) <= 5) return;
    suppressClickRef.current = true;
    const rect = e.currentTarget.getBoundingClientRect();
    const svgPerPx = VIEW_W / Math.max(1, rect.width * zoom);
    setView({ zoom, pan: clampPan(d.originX + dx * svgPerPx, d.originY + dy * svgPerPx, zoom) });
  };

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) {
      pinchRef.current = null;
    }
    if (dragRef.current?.pointerId === e.pointerId) dragRef.current = null;
  };

  const handleClickProvince = (provName: string) => {
    if (suppressClickRef.current) return;
    onSelectProvince(provName);
  };

  const dynamicViewBox = (() => {
    const w = VIEW_W / zoom;
    const h = VIEW_H / zoom;
    const x = (VIEW_W - w) / 2 - pan.x;
    const y = (VIEW_H - h) / 2 - pan.y;
    return `${x.toFixed(1)} ${y.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`;
  })();

  const strokeScale = 1 / Math.sqrt(zoom);
  const mapUnitsPerPixel = VIEW_W / (Math.max(1, svgWidth) * zoom);

  return (
    <div className="relative rounded-2xl bg-[#0a0e17] border border-white/10 overflow-hidden select-none">
      {/* Top Floating Legend + Zoom Controls */}
      <div className="absolute top-2.5 left-3 z-10 pointer-events-none">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-sm border border-white/10 text-[11px] text-zinc-200">
          <span className="w-2 h-2 rounded-full bg-sky-400" />
          <span>
            {hovered
              ? hovered
              : selectedProvince
                ? `已选：${selectedProvince}`
                : <>
                    点选省份 · <span className="pointer-coarse:hidden">滚轮缩放</span>
                    <span className="hidden pointer-coarse:inline">双指缩放</span>
                  </>}
          </span>
        </div>
      </div>

      <div className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1">
        <button
          type="button"
          onClick={() => handleZoom(0.75)}
          disabled={zoom >= MAX_ZOOM}
          title="放大地图（方便点选京津沪港澳）"
          className="size-7 pointer-coarse:size-10 rounded-lg bg-black/65 hover:bg-white/15 border border-white/12 text-zinc-200 disabled:opacity-35 flex items-center justify-center transition cursor-pointer"
        >
          <ZoomIn className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => handleZoom(-0.75)}
          disabled={zoom <= 1}
          title="缩小地图"
          className="size-7 pointer-coarse:size-10 rounded-lg bg-black/65 hover:bg-white/15 border border-white/12 text-zinc-200 disabled:opacity-35 flex items-center justify-center transition cursor-pointer"
        >
          <ZoomOut className="w-3.5 h-3.5" />
        </button>
        {zoom > 1 && (
          <button
            type="button"
            onClick={handleReset}
            title="复位全图"
            className="size-7 pointer-coarse:size-10 rounded-lg bg-black/65 hover:bg-white/15 border border-white/12 text-sky-300 flex items-center justify-center transition cursor-pointer"
          >
            <LocateFixed className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <svg
        ref={svgRef}
        viewBox={zoom === 1 ? CHINA_SVG_VIEWBOX : dynamicViewBox}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className={`w-full h-auto block aspect-[800/585] ${
          zoom > 1
            ? 'cursor-grab active:cursor-grabbing touch-none'
            : 'touch-pan-y'
        }`}
      >
        <defs>
          <radialGradient id="chinaMapGlow" cx="50%" cy="48%" r="55%">
            <stop offset="0%" stopColor="rgba(56, 189, 248, 0.12)" />
            <stop offset="100%" stopColor="rgba(10, 14, 23, 0)" />
          </radialGradient>
        </defs>

        <rect x="0" y="0" width={VIEW_W} height={VIEW_H} fill="url(#chinaMapGlow)" />

        {/* Maritime boundary lines on main map */}
        {CHINA_MAIN_DASH_PATH && (
          <path
            d={CHINA_MAIN_DASH_PATH}
            fill="none"
            stroke="rgba(148, 163, 184, 0.45)"
            strokeWidth={1.1 * strokeScale}
            strokeDasharray="4 3"
          />
        )}

        {/* 34 Provincial Boundary Polygons */}
        <g>
          {CHINA_PROVINCE_PATHS.map((prov) => {
            const isSelected = selectedProvince === prov.name;
            const isHovered = hovered === prov.name;
            return (
              <path
                key={prov.name}
                d={prov.d}
                onClick={() => handleClickProvince(prov.name)}
                onPointerEnter={(e) => {
                  if (e.pointerType === 'mouse') setHovered(prov.name);
                }}
                onPointerLeave={(e) => {
                  if (e.pointerType === 'mouse') setHovered('');
                }}
                fill={
                  isSelected
                    ? '#0ea5e9'
                    : isHovered
                      ? '#1e3a5f'
                      : '#162033'
                }
                stroke={
                  isSelected
                    ? '#bae6fd'
                    : isHovered
                      ? '#7dd3fc'
                      : 'rgba(148, 163, 184, 0.42)'
                }
                strokeWidth={(isSelected ? 1.6 : 0.85) * strokeScale}
                strokeLinejoin="round"
                className="cursor-pointer transition-colors duration-150"
              />
            );
          })}
        </g>

        <g>
          {SMALL_REGION_CALLOUTS.map(({ name, label, x, y, dx, dy }) => {
            const isSelected = selectedProvince === name;
            const isHovered = hovered === name;
            const labelX = x + dx * mapUnitsPerPixel;
            const labelY = y + dy * mapUnitsPerPixel;
            const accent = isSelected ? '#fde047' : '#7dd3fc';
            return (
              <g
                key={name}
                onClick={() => handleClickProvince(name)}
                onPointerEnter={(e) => {
                  if (e.pointerType === 'mouse') setHovered(name);
                }}
                onPointerLeave={(e) => {
                  if (e.pointerType === 'mouse') setHovered('');
                }}
                className="cursor-pointer"
              >
                <line
                  x1={x}
                  y1={y}
                  x2={labelX}
                  y2={labelY}
                  stroke={accent}
                  strokeWidth={1}
                  vectorEffect="non-scaling-stroke"
                  pointerEvents="none"
                />
                <circle
                  cx={x}
                  cy={y}
                  r={2.5 * mapUnitsPerPixel}
                  fill={accent}
                  stroke="#0a0e17"
                  strokeWidth={1}
                  vectorEffect="non-scaling-stroke"
                />
                <g transform={`translate(${labelX} ${labelY}) scale(${mapUnitsPerPixel})`}>
                  <rect x={-24} y={-22} width={48} height={44} fill="transparent" />
                  <rect
                    x={-23}
                    y={-16}
                    width={46}
                    height={32}
                    rx={9}
                    fill={isSelected ? '#075985' : isHovered ? '#16405e' : '#10243a'}
                    stroke={isSelected || isHovered ? accent : '#4a789b'}
                  />
                  <text
                    y={0.5}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={13}
                    fontWeight={700}
                    fill="#f0f9ff"
                  >
                    {label}
                  </text>
                </g>
              </g>
            );
          })}
        </g>

        {/* Province Short Labels */}
        <g pointerEvents="none">
          {CHINA_PROVINCE_PATHS.filter((prov) => !prov.tiny).map((prov) => {
            const isSelected = selectedProvince === prov.name;
            return (
              <text
                key={`${prov.name}-lbl`}
                x={prov.labelX}
                y={prov.labelY + 3 * strokeScale}
                textAnchor="middle"
                fontSize={10 * strokeScale}
                fontWeight={isSelected ? 800 : 600}
                fill={isSelected ? '#ffffff' : 'rgba(226, 232, 240, 0.78)'}
                style={{
                  paintOrder: 'stroke',
                  stroke: 'rgba(10, 14, 23, 0.88)',
                  strokeWidth: `${2.2 * strokeScale}px`,
                }}
              >
                {prov.short}
              </text>
            );
          })}
        </g>

        {/* Standard South China Sea Islands Inset Box (南海诸岛) */}
        <g pointerEvents="none">
          <rect
            x={CHINA_SCS_INSET.x}
            y={CHINA_SCS_INSET.y}
            width={CHINA_SCS_INSET.w}
            height={CHINA_SCS_INSET.h}
            rx={4}
            fill="rgba(10, 15, 26, 0.86)"
            stroke="rgba(148, 163, 184, 0.4)"
            strokeWidth={0.9 * strokeScale}
          />
          <clipPath id="scsInsetClip">
            <rect
              x={CHINA_SCS_INSET.x + 1}
              y={CHINA_SCS_INSET.y + 1}
              width={CHINA_SCS_INSET.w - 2}
              height={CHINA_SCS_INSET.h - 2}
            />
          </clipPath>
          <g clipPath="url(#scsInsetClip)">
            {CHINA_SCS_LAND_PATH && (
              <path
                d={CHINA_SCS_LAND_PATH}
                fill="#1b2942"
                stroke="rgba(148, 163, 184, 0.5)"
                strokeWidth={0.65 * strokeScale}
              />
            )}
            {CHINA_SCS_DASH_PATH && (
              <path
                d={CHINA_SCS_DASH_PATH}
                fill="none"
                stroke="rgba(148, 163, 184, 0.65)"
                strokeWidth={1 * strokeScale}
              />
            )}
          </g>
          <text
            x={CHINA_SCS_INSET.x + CHINA_SCS_INSET.w - 6}
            y={CHINA_SCS_INSET.y + CHINA_SCS_INSET.h - 6}
            textAnchor="end"
            fontSize={8.5 * strokeScale}
            fill="rgba(148, 163, 184, 0.78)"
          >
            南海诸岛
          </text>
        </g>
      </svg>
    </div>
  );
};
