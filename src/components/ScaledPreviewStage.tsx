import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';

interface ScaledPreviewStageProps {
  designWidth: number;
  fluidUnderDesignWidth?: boolean;
  fitViewportHeight?: boolean;
  animateZoom?: boolean;
  stageKey?: string;
  children: React.ReactNode;
}

/**
 * Synchronous, zero-flash proportional preview stage.
 * Uses useLayoutEffect before browser paint so mode switches never flash unscaled
 * or jump horizontally on frame 1.
 */
export const ScaledPreviewStage: React.FC<ScaledPreviewStageProps> = ({
  designWidth,
  fluidUnderDesignWidth = false,
  fitViewportHeight = false,
  animateZoom = true,
  stageKey,
  children,
}) => {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);
  const [containerWidth, setContainerWidth] = useState<number>(0);
  const [contentHeight, setContentHeight] = useState<number>(0);
  const [viewportHeight, setViewportHeight] = useState<number>(
    typeof window !== 'undefined' ? window.innerHeight : 900
  );

  // Measure synchronously BEFORE first paint on mount & whenever mode/designWidth changes
  useLayoutEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (outer && outer.clientWidth > 0) {
      setContainerWidth(outer.clientWidth);
    }
    if (inner && inner.offsetHeight > 0) {
      setContentHeight(inner.offsetHeight);
    }
  }, [designWidth, stageKey]);

  useEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;

    const roOuter = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width > 0) {
          setContainerWidth(entry.contentRect.width);
        }
      }
    });

    const roInner = new ResizeObserver(() => {
      const h = inner.offsetHeight;
      if (h > 0) {
        setContentHeight(h);
      }
    });

    roOuter.observe(outer);
    roInner.observe(inner);

    const handleWinResize = () => setViewportHeight(window.innerHeight);
    window.addEventListener('resize', handleWinResize);

    return () => {
      roOuter.disconnect();
      roInner.disconnect();
      window.removeEventListener('resize', handleWinResize);
    };
  }, [stageKey]);

  const effectiveContainerW = containerWidth > 0 ? containerWidth : designWidth;
  const targetWidth =
    fluidUnderDesignWidth && !fitViewportHeight
      ? Math.min(designWidth, effectiveContainerW)
      : designWidth;

  const widthScale = Math.min(1, effectiveContainerW / targetWidth);
  const targetMaxH = Math.max(460, viewportHeight - 160);
  const heightScale =
    fitViewportHeight && contentHeight > 0
      ? Math.min(1, targetMaxH / contentHeight)
      : 1;

  const scale = Number(Math.min(widthScale, heightScale).toFixed(4));
  const scaledWidth = Math.round(targetWidth * scale);
  const scaledHeight = contentHeight > 0 ? Math.round(contentHeight * scale) : undefined;

  const transitionCls = animateZoom
    ? 'transition-[width,height] duration-220 ease-[cubic-bezier(0.22,1,0.36,1)]'
    : '';
  const innerTransitionCls = animateZoom
    ? 'transition-transform duration-220 ease-[cubic-bezier(0.22,1,0.36,1)]'
    : '';

  return (
    <div ref={outerRef} className="w-full flex justify-center overflow-hidden">
      <div
        key={stageKey}
        className={`animate-card-stage ${transitionCls}`}
        style={{
          width: `${scaledWidth}px`,
          height: scaledHeight !== undefined ? `${scaledHeight}px` : 'auto',
          position: 'relative',
        }}
      >
        <div
          ref={innerRef}
          className={innerTransitionCls}
          style={{
            width: `${targetWidth}px`,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
};
