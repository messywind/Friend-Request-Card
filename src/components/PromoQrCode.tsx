import React, { useMemo } from 'react';
import QRCode from 'qrcode';

interface PromoQrCodeProps {
  value: string;
  size?: number;
  className?: string;
}

/**
 * Synchronous, pure-vector inline SVG QR code rendered via `qrcode`.
 * Zero network requests & razor-sharp under modern-screenshot @2x/@2.5x PNG export.
 */
export const PromoQrCode: React.FC<PromoQrCodeProps> = ({
  value,
  size = 48,
  className = '',
}) => {
  const qrData = useMemo(() => {
    const text = value.trim();
    if (!text) return null;
    try {
      const qr = QRCode.create(text, { errorCorrectionLevel: 'M' });
      const count = qr.modules.size;
      const data = qr.modules.data;
      let path = '';
      for (let r = 0; r < count; r++) {
        for (let c = 0; c < count; c++) {
          if (data[r * count + c]) {
            path += `M${c},${r}h1v1h-1z`;
          }
        }
      }
      return { count, path };
    } catch {
      return null;
    }
  }, [value]);

  if (!qrData) return null;

  const margin = 1;
  const viewBoxSize = qrData.count + margin * 2;

  return (
    <div
      className={`bg-white p-[3px] rounded-lg shadow-sm border border-black/10 shrink-0 ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox={`-${margin} -${margin} ${viewBoxSize} ${viewBoxSize}`}
        className="w-full h-full block"
        shapeRendering="crispEdges"
        aria-label={`扫码访问 ${value}`}
      >
        <rect
          x={-margin}
          y={-margin}
          width={viewBoxSize}
          height={viewBoxSize}
          fill="#FFFFFF"
        />
        <path d={qrData.path} fill="#111215" />
      </svg>
    </div>
  );
};
