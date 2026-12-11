import React from 'react';
import { ThemeId } from '../types/card';

interface BrandLogoProps {
  theme?: ThemeId;
  variant?: 'navbar' | 'card';
  compact?: boolean;
}

/**
 * Custom Japanese ACG Brand Identity:
 * 星結帖 (ホシムスビ / HOSHIMUSUBI)
 * "Where planetary orbits intertwine into new friendships"
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  theme = 'astral',
  variant = 'card',
  compact = false,
}) => {
  const palette = (() => {
    if (variant === 'navbar') {
      return {
        ring1: '#38BDF8',
        ring2: '#F472B6',
        star: '#FDE047',
        bg: 'bg-gradient-to-br from-[#151C33] to-[#0E1222] border-white/15',
        kanji: 'text-white',
        kana: 'text-sky-300',
      };
    }
    switch (theme) {
      case 'genshin':
        return {
          ring1: '#E8D4A2',
          ring2: '#69C0FF',
          star: '#FFF5D6',
          bg: 'bg-[#3B4255] border-[#D3BC8E]/80 shadow-sm',
          kanji: 'text-[#2E3548]',
          kana: 'text-[#A68246]',
        };
      case 'arknights':
        return {
          ring1: '#00B2FF',
          ring2: '#F4F6F9',
          star: '#00B2FF',
          bg: 'bg-[#171B22] border-[#00B2FF]/65',
          kanji: 'text-[#F4F6F9]',
          kana: 'text-[#00B2FF]',
        };
      case 'honor':
        return {
          ring1: '#E5BC6E',
          ring2: '#38C6F4',
          star: '#FFF1C2',
          bg: 'bg-[#16223C] border-[#E5BC6E]/65',
          kanji: 'text-[#FAF0D7]',
          kana: 'text-[#E5BC6E]',
        };
      case 'valorant':
        return {
          ring1: '#FF4655',
          ring2: '#ECE8E1',
          star: '#FF4655',
          bg: 'bg-[#162330] border-[#FF4655]/75',
          kanji: 'text-[#ECE8E1]',
          kana: 'text-[#FF4655]',
        };
      case 'delta':
        return {
          ring1: '#00F59B',
          ring2: '#94A3B8',
          star: '#00F59B',
          bg: 'bg-[#121D19] border-[#00F59B]/65',
          kanji: 'text-[#ECFDF5]',
          kana: 'text-[#00F59B]',
        };
      case 'endfield':
        return {
          ring1: '#141519',
          ring2: '#141519',
          star: '#FFE600',
          bg: 'bg-[#141519] border-[#141519]',
          kanji: 'text-[#141519]',
          kana: 'text-[#525663]',
          iconRingOverride: '#FFE600',
          iconStarOverride: '#FFFFFF',
        };
      case 'phantom':
        return {
          ring1: '#E60012',
          ring2: '#D8FA00',
          star: '#FFFFFF',
          bg: 'bg-[#0D0D10] border-white',
          kanji: 'text-white',
          kana: 'text-[#D8FA00]',
        };
      case 'astral':
        return {
          ring1: '#E5C384',
          ring2: '#5CE1E6',
          star: '#FFF3D1',
          bg: 'bg-[#131B38] border-[#E5C384]/60',
          kanji: 'text-[#FFF5DF]',
          kana: 'text-[#E5C384]',
        };
      case 'schale':
        return {
          ring1: '#10A8FF',
          ring2: '#FF5996',
          star: '#10A8FF',
          bg: 'bg-white border-[#10A8FF]/40 shadow-sm',
          kanji: 'text-[#152542]',
          kana: 'text-[#10A8FF]',
        };
      case 'zzz':
        return {
          ring1: '#D8FA00',
          ring2: '#FF5500',
          star: '#FFFFFF',
          bg: 'bg-[#181A1F] border-[#D8FA00]/70',
          kanji: 'text-white',
          kana: 'text-[#D8FA00]',
        };
      case 'bandori':
        return {
          ring1: '#FF3B7F',
          ring2: '#FFB800',
          star: '#FF3B7F',
          bg: 'bg-white border-[#FF3B7F]/40 shadow-sm',
          kanji: 'text-[#2D192B]',
          kana: 'text-[#FF3B7F]',
        };
      case 'avemujica':
        return {
          ring1: '#C9A66B',
          ring2: '#BE123C',
          star: '#F3E3C3',
          bg: 'bg-[#170D1F] border-[#C9A66B]/55',
          kanji: 'text-[#F5EBD6]',
          kana: 'text-[#C9A66B]',
        };
      case 'nte':
        return {
          ring1: '#2EF2C9',
          ring2: '#B47CFF',
          star: '#FF4DA6',
          bg: 'bg-[#17122B] border-[#2EF2C9]/65',
          kanji: 'text-[#F6F4FF]',
          kana: 'text-[#2EF2C9]',
        };
      case 'wuwa':
        return {
          ring1: '#E2C57E',
          ring2: '#72E6E8',
          star: '#FFF5D6',
          bg: 'bg-[#141820] border-[#E2C57E]/65',
          kanji: 'text-[#F7F3E8]',
          kana: 'text-[#E2C57E]',
        };
      case 'dota2':
        return {
          ring1: '#E04A32',
          ring2: '#D4AD6A',
          star: '#FFF1D0',
          bg: 'bg-[#171213] border-[#C23C2A]/75',
          kanji: 'text-[#F6EFE4]',
          kana: 'text-[#E04A32]',
        };
      case 'transpride':
        return {
          ring1: '#5BCEFA',
          ring2: '#F5A9B8',
          star: '#EE7898',
          bg: 'bg-white border-[#5BCEFA]/55 shadow-sm',
          kanji: 'text-[#242D47]',
          kana: 'text-[#2B9AD4]',
        };
    }
  })();

  const r1 = 'iconRingOverride' in palette && palette.iconRingOverride ? palette.iconRingOverride : palette.ring1;
  const r2 = 'iconRingOverride' in palette && palette.iconRingOverride ? '#FFFFFF' : palette.ring2;
  const st = 'iconStarOverride' in palette && palette.iconStarOverride ? palette.iconStarOverride : palette.star;

  return (
    <div className="inline-flex items-center gap-1.5 sm:gap-2 select-none shrink-0 whitespace-nowrap">
      {/* Custom Astrolabe + Musubi Knot SVG Emblem */}
      <div
        className={`${
          compact ? 'w-7 h-7 rounded-lg' : 'w-8 h-8 rounded-xl'
        } border flex items-center justify-center shrink-0 ${palette.bg}`}
      >
        <svg
          viewBox="0 0 36 36"
          className={`${compact ? 'w-5 h-5' : 'w-6 h-6'} overflow-visible`}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Orbit Ring A (Tilted -28deg) */}
          <ellipse
            cx="18"
            cy="18"
            rx="14"
            ry="6.2"
            transform="rotate(-28 18 18)"
            stroke={r1}
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          {/* Musubi / Orbit Ring B (Tilted +32deg) */}
          <ellipse
            cx="18"
            cy="18"
            rx="13.5"
            ry="5.8"
            transform="rotate(32 18 18)"
            stroke={r2}
            strokeWidth="1.5"
            strokeDasharray="3.5 2.2"
            strokeLinecap="round"
          />
          {/* Orbiting Satellite Micro-Nodes */}
          <circle cx="6.5" cy="23.8" r="1.8" fill={r1} />
          <circle cx="29.2" cy="12.2" r="1.6" fill={r2} />
          {/* Center 4-Point Radiant Hoshi Star */}
          <path
            d="M18 10.2C18.7 14.8 19.2 15.3 23.8 16C19.2 16.7 18.7 17.2 18 21.8C17.3 17.2 16.8 16.7 12.2 16C16.8 15.3 17.3 14.8 18 10.2Z"
            fill={st}
          />
          <circle cx="18" cy="24.5" r="1.1" fill={st} opacity="0.85" />
        </svg>
      </div>

      {/* Japanese Kanji + Katakana Brand Lockup */}
      <div className="flex flex-col leading-none">
        <div className="flex items-baseline gap-1 sm:gap-1.5 whitespace-nowrap">
          <span
            className={`${
              compact ? 'text-xs' : 'text-sm'
            } font-black tracking-wider whitespace-nowrap ${palette.kanji}`}
          >
            星結帖
          </span>
          <span
            className={`${
              compact ? 'hidden xs:inline text-[8.5px]' : 'text-[9.5px]'
            } font-bold tracking-widest whitespace-nowrap ${palette.kana}`}
          >
            ホシムスビ
          </span>
        </div>
        <span
          className={`${
            compact ? 'text-[7.5px]' : 'text-[8.5px]'
          } font-mono-tech tracking-[0.14em] opacity-65 mt-0.5 whitespace-nowrap ${palette.kanji}`}
        >
          HOSHIMUSUBI
        </span>
      </div>
    </div>
  );
};
