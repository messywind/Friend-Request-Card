import React from 'react';

interface MotifProps {
  className?: string;
}

/**
 * Interlocking eccentric dual-ring emblem for 异环 (Neverness to Everness).
 */
export const NteLoopIcon: React.FC<MotifProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
    <circle cx="10.2" cy="12" r="6.8" stroke="#2EF2C9" strokeWidth="2.1" />
    <circle cx="14.4" cy="12" r="5.8" stroke="#FF4DA6" strokeWidth="1.9" />
    <circle cx="14.4" cy="12" r="5.8" stroke="#FFFFFF" strokeWidth="0.9" strokeDasharray="10 14" opacity="0.85" />
    <path
      d="M12.3 3.4L13 5.3L14.9 6L13 6.7L12.3 8.6L11.6 6.7L9.7 6L11.6 5.3Z"
      fill="#2EF2C9"
    />
  </svg>
);

/**
 * 5-point hollowed Tacet Mark (声痕) emblem for 鸣潮 (Wuthering Waves).
 */
export const TacetMarkIcon: React.FC<MotifProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
    <path d="M1.5 12H22.5" stroke="currentColor" strokeWidth="1.3" opacity="0.65" />
    <path
      d="M12 2.5L14.1 9.5L21 12L14.1 14.5L12 21.5L9.9 14.5L3 12L9.9 9.5Z"
      fill="currentColor"
    />
    <path d="M12 8.4L13.6 12L12 15.6L10.4 12Z" fill="#141821" />
  </svg>
);

/**
 * Micro acoustic spectrum bars for 鸣潮 module header readouts.
 */
export const WuwaWaveBars: React.FC<MotifProps> = ({ className = 'w-6 h-2.5' }) => (
  <svg viewBox="0 0 28 12" className={className} fill="none" aria-hidden="true">
    <rect x="1" y="5" width="2.5" height="6" rx="1" fill="#E2C57E" opacity="0.7" />
    <rect x="6.5" y="2" width="2.5" height="9" rx="1" fill="#72E6E8" opacity="0.9" />
    <rect x="12" y="1" width="2.5" height="10" rx="1" fill="#E2C57E" />
    <rect x="17.5" y="3.5" width="2.5" height="7.5" rx="1" fill="#72E6E8" opacity="0.85" />
    <rect x="23" y="6" width="2.5" height="5" rx="1" fill="#E2C57E" opacity="0.65" />
  </svg>
);

/**
 * Subtle top/bottom harmonic acoustic waveform overlay for 鸣潮 (never crosses portrait).
 */
export const WuwaWaveOverlay: React.FC<{ isMobile?: boolean }> = ({ isMobile = false }) => (
  <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
    <svg
      viewBox="0 0 940 110"
      preserveAspectRatio="none"
      className={`absolute inset-x-0 top-0 w-full ${isMobile ? 'h-16' : 'h-24'}`}
      fill="none"
    >
      <path
        d="M0 56 C115 24, 210 88, 330 56 C440 26, 540 84, 655 54 C760 28, 845 78, 940 50"
        stroke="rgba(226, 197, 126, 0.16)"
        strokeWidth="1.35"
      />
      <path
        d="M0 64 C135 90, 250 34, 385 62 C500 86, 610 30, 745 62 C835 80, 895 44, 940 58"
        stroke="rgba(114, 230, 232, 0.13)"
        strokeWidth="1.05"
      />
      <path d="M242 54L246 58L242 62L238 58Z" fill="rgba(226, 197, 126, 0.35)" />
      <path d="M698 52L702 56L698 60L694 56Z" fill="rgba(114, 230, 232, 0.32)" />
    </svg>
    <svg
      viewBox="0 0 940 110"
      preserveAspectRatio="none"
      className={`absolute inset-x-0 bottom-0 w-full ${isMobile ? 'h-16' : 'h-24'}`}
      fill="none"
    >
      <path
        d="M0 52 C125 82, 235 22, 360 54 C480 84, 585 26, 710 56 C815 80, 885 36, 940 54"
        stroke="rgba(226, 197, 126, 0.15)"
        strokeWidth="1.25"
      />
      <path
        d="M0 44 C110 18, 225 76, 345 46 C465 18, 575 74, 700 44 C800 22, 875 66, 940 46"
        stroke="rgba(114, 230, 232, 0.12)"
        strokeWidth="1"
      />
    </svg>
  </div>
);

/**
 * Crisp 8-petal scalloped white narutomaki (🍥) with centered pink spiral.
 */
export const NarutomakiIcon: React.FC<MotifProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
    <path
      d="M19.8 15.2 Q19.8 19.8 15.2 19.8 Q12 23 8.8 19.8 Q4.2 19.8 4.2 15.2 Q1 12 4.2 8.8 Q4.2 4.2 8.8 4.2 Q12 1 15.2 4.2 Q19.8 4.2 19.8 8.8 Q23 12 19.8 15.2 Z"
      fill="#FFFFFF"
      stroke="#5BCEFA"
      strokeWidth="1.35"
      strokeLinejoin="round"
    />
    <path
      d="M12 12 C12 10.6 13.7 10.6 13.7 12 C13.7 14 10.2 14.3 9.8 12 C9.3 9.1 14.6 8.3 15.8 11.4 C16.9 14.3 13.4 16.8 10 15.8"
      stroke="#EE7898"
      strokeWidth="1.75"
      strokeLinecap="round"
      fill="none"
    />
  </svg>
);

/**
 * Mini 5-stripe symmetric Transgender Pride Flag icon (#5BCEFA / #F5A9B8 / #FFFFFF).
 */
export const TransFlagIcon: React.FC<MotifProps> = ({ className = 'w-5 h-3' }) => {
  const clipId = React.useId();
  return (
    <svg viewBox="0 0 25 15" className={className} fill="none" aria-hidden="true">
      <defs>
        <clipPath id={clipId}>
          <rect x="0.5" y="0.5" width="24" height="14" rx="2.5" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <rect x="0.5" y="0.5" width="24" height="2.8" fill="#5BCEFA" />
        <rect x="0.5" y="3.3" width="24" height="2.8" fill="#F5A9B8" />
        <rect x="0.5" y="6.1" width="24" height="2.8" fill="#FFFFFF" />
        <rect x="0.5" y="8.9" width="24" height="2.8" fill="#F5A9B8" />
        <rect x="0.5" y="11.7" width="24" height="2.8" fill="#5BCEFA" />
      </g>
      <rect
        x="0.5"
        y="0.5"
        width="24"
        height="14"
        rx="2.5"
        stroke="rgba(31, 41, 66, 0.18)"
        strokeWidth="0.8"
      />
    </svg>
  );
};

/**
 * Iconic forged battlefield map emblem for DOTA 2 (Radiant / River / Dire).
 */
export const DotaMapEmblem: React.FC<MotifProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
    <rect x="1.5" y="1.5" width="21" height="21" rx="2.5" fill="#B83222" stroke="#E3C17B" strokeWidth="1.25" />
    <path d="M5.2 6.8L7.4 4.8L18.8 17.2L16.6 19.2Z" fill="#FBF2E3" />
    <path d="M14.5 5.2H18.8V9.6H16.2L14.5 7.8Z" fill="#E8C782" />
    <path d="M5.2 14.4H7.8L9.5 16.2V18.8H5.2Z" fill="#E8C782" />
  </svg>
);

/**
 * Carved Aegis of the Immortal shield emblem for DOTA 2 module counters.
 */
export const DotaAegisIcon: React.FC<MotifProps> = ({ className = 'w-3.5 h-3.5' }) => (
  <svg viewBox="0 0 20 20" className={className} fill="none" aria-hidden="true">
    <path
      d="M10 2L17 4.8V9.8C17 13.9 14 16.9 10 18.2C6 16.9 3 13.9 3 9.8V4.8Z"
      fill="rgba(194, 60, 42, 0.28)"
      stroke="#D4AD6A"
      strokeWidth="1.4"
    />
    <path d="M10 4.5V15.2" stroke="#E8C782" strokeWidth="1" opacity="0.75" />
    <path d="M10 7.4L11.8 9.8L10 12.2L8.2 9.8Z" fill="#E8C782" />
  </svg>
);
