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

export const ChinaSvgMap: React.FC<ChinaSvgMapProps> = ({
  selectedProvince,
  onSelectProvince,
}) => {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState<string>('');
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    moved: boolean;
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

  // Block the browser's own pinch-zoom / two-finger pan so the map handles it
  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const onTouch = (e: TouchEvent) => {
      if (e.touches.length >= 2) e.preventDefault();
    };
    el.addEventListener('touchstart', onTouch, { passive: false });
    el.addEventListener('touchmove', onTouch, { passive: false });
    return () => {
      el.removeEventListener('touchstart', onTouch);
      el.removeEventListener('touchmove', onTouch);
    };
  }, []);

  const clampPan = (nx: number, ny: number, z: number) => {
    if (z <= 1) return { x: 0, y: 0 };
    const maxX = ((z - 1) * VIEW_W) / (2 * z);
    const maxY = ((z - 1) * VIEW_H) / (2 * z);
    return {
      x: Math.max(-maxX, Math.min(maxX, nx)),
      y: Math.max(-maxY, Math.min(maxY, ny)),
    };
  };

  const handleZoom = (delta: number) => {
    const next = Number(Math.max(1, Math.min(MAX_ZOOM, zoom + delta)).toFixed(2));
    setZoom(next);
    setPan((p) => clampPan(p.x, p.y, next));
  };

  const handleReset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    const el = e.currentTarget;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 2) {
      const [a, b] = [...pointersRef.current.values()];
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
      return;
    }

    if (zoom <= 1) return;
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: pan.x,
      originY: pan.y,
      moved: false,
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
      const nextZoom = Number(
        Math.max(1, Math.min(MAX_ZOOM, pinch.startZoom * (dist / pinch.startDist))).toFixed(2)
      );
      const w = VIEW_W / nextZoom;
      const h = VIEW_H / nextZoom;
      const midX = (a.x + b.x) / 2;
      const midY = (a.y + b.y) / 2;
      const viewX = pinch.anchorX - ((midX - rect.left) / rect.width) * w;
      const viewY = pinch.anchorY - ((midY - rect.top) / rect.height) * h;
      suppressClickRef.current = true;
      setZoom(nextZoom);
      setPan(clampPan((VIEW_W - w) / 2 - viewX, (VIEW_H - h) / 2 - viewY, nextZoom));
      return;
    }

    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId || zoom <= 1) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
      d.moved = true;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const svgPerPx = VIEW_W / Math.max(1, rect.width * zoom);
    setPan(clampPan(d.originX + dx * svgPerPx, d.originY + dy * svgPerPx, zoom));
  };

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) {
      pinchRef.current = null;
    }
    if (pointersRef.current.size > 0) return;
    // Let the click event that follows pointerup read the gesture flags first
    window.setTimeout(() => {
      dragRef.current = null;
      suppressClickRef.current = false;
    }, 0);
  };

  const handleClickProvince = (provName: string) => {
    if (dragRef.current?.moved || suppressClickRef.current) return;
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
                : '点击省份选择 · 双指可缩放'}
          </span>
        </div>
      </div>

      <div className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1">
        <button
          type="button"
          onClick={() => handleZoom(0.75)}
          disabled={zoom >= MAX_ZOOM}
          title="放大地图（方便点选京津沪港澳）"
          className="w-7 h-7 rounded-lg bg-black/65 hover:bg-white/15 border border-white/12 text-zinc-200 disabled:opacity-35 flex items-center justify-center transition cursor-pointer"
        >
          <ZoomIn className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => handleZoom(-0.75)}
          disabled={zoom <= 1}
          title="缩小地图"
          className="w-7 h-7 rounded-lg bg-black/65 hover:bg-white/15 border border-white/12 text-zinc-200 disabled:opacity-35 flex items-center justify-center transition cursor-pointer"
        >
          <ZoomOut className="w-3.5 h-3.5" />
        </button>
        {zoom > 1 && (
          <button
            type="button"
            onClick={handleReset}
            title="复位全图"
            className="w-7 h-7 rounded-lg bg-black/65 hover:bg-white/15 border border-white/12 text-sky-300 flex items-center justify-center transition cursor-pointer"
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

        {/* Finger-friendly hit targets & dots for tiny municipalities (京/津/沪/港/澳) */}
        <g>
          {CHINA_PROVINCE_PATHS.filter((p) => p.tiny).map((prov) => {
            const isSelected = selectedProvince === prov.name;
            return (
              <g
                key={`${prov.name}-hit`}
                onClick={() => handleClickProvince(prov.name)}
                className="cursor-pointer"
              >
                <circle
                  cx={prov.labelX}
                  cy={prov.labelY}
                  r={10 * strokeScale}
                  fill="transparent"
                />
                <circle
                  cx={prov.labelX}
                  cy={prov.labelY}
                  r={(isSelected ? 3.4 : 2.3) * strokeScale}
                  fill={isSelected ? '#fde047' : '#38bdf8'}
                  stroke="#0a0e17"
                  strokeWidth={0.8 * strokeScale}
                />
              </g>
            );
          })}
        </g>

        {/* Province Short Labels */}
        <g pointerEvents="none">
          {CHINA_PROVINCE_PATHS.map((prov) => {
            const isSelected = selectedProvince === prov.name;
            const fontSize = (prov.tiny ? 8.5 : 10) * strokeScale;
            return (
              <text
                key={`${prov.name}-lbl`}
                x={prov.labelX}
                y={prov.labelY + (prov.tiny ? -4 * strokeScale : 3 * strokeScale)}
                textAnchor="middle"
                fontSize={fontSize}
                fontWeight={isSelected ? 800 : 600}
                fill={
                  isSelected
                    ? '#ffffff'
                    : prov.tiny
                      ? '#bae6fd'
                      : 'rgba(226, 232, 240, 0.78)'
                }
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
