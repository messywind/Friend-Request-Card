import React from 'react';
import { X } from 'lucide-react';
import { MBTITuple } from '../types/card';

interface MbtiPickerProps {
  value: MBTITuple;
  onChange: (next: MBTITuple) => void;
}

const DIMENSIONS: Array<{
  index: 0 | 1 | 2 | 3;
  top: { code: string; label: string };
  bottom: { code: string; label: string };
}> = [
  {
    index: 0,
    top: { code: 'E', label: '外向' },
    bottom: { code: 'I', label: '内向' },
  },
  {
    index: 1,
    top: { code: 'S', label: '实感' },
    bottom: { code: 'N', label: '直觉' },
  },
  {
    index: 2,
    top: { code: 'T', label: '思维' },
    bottom: { code: 'F', label: '情感' },
  },
  {
    index: 3,
    top: { code: 'J', label: '判断' },
    bottom: { code: 'P', label: '知觉' },
  },
];

export const MbtiPicker: React.FC<MbtiPickerProps> = ({ value, onChange }) => {
  const hasAny = value.some((v) => v !== null);
  const isComplete = value.every((v) => v !== null);
  const displayStr = isComplete
    ? value.join('')
    : hasAny
      ? value.map((v) => v ?? '_').join(' ')
      : '未设置';

  const handleToggle = (colIndex: 0 | 1 | 2 | 3, code: string) => {
    const next = [...value] as MBTITuple;
    if (next[colIndex] === code) {
      next[colIndex] = null;
    } else {
      (next as Array<string | null>)[colIndex] = code;
    }
    onChange(next);
  };

  const handleClear = () => {
    onChange([null, null, null, null]);
  };

  return (
    <div className="rounded-2xl bg-[#191a1e] border border-white/10 p-4 shadow-inner">
      {/* Header matching Figure 1 */}
      <div className="flex items-center justify-between mb-2.5">
        <div className="flex items-center gap-2">
          <span className="text-base font-bold text-white tracking-wide">MBTI人格</span>
          <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/8 text-zinc-400">
            选填
          </span>
        </div>
        {hasAny && (
          <button
            type="button"
            onClick={handleClear}
            title="清空 MBTI"
            className="w-7 h-7 rounded-full bg-white/12 hover:bg-white/20 flex items-center justify-center text-zinc-300 hover:text-white transition cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Subtitle status line */}
      <div className="flex items-center justify-between mb-3.5 text-sm">
        <div className="text-zinc-400">
          你的MBTI人格：{' '}
          <span
            className={`font-mono-tech font-bold tracking-wider ${
              isComplete
                ? 'text-white text-base'
                : hasAny
                  ? 'text-sky-400'
                  : 'text-zinc-500 text-xs font-normal'
            }`}
          >
            {displayStr}
          </span>
        </div>
        {hasAny && !isComplete && (
          <span className="text-[11px] text-amber-400/90">选满 4 列后展示在卡面</span>
        )}
      </div>

      {/* 4 vertical dual-half columns matching Figure 1 */}
      <div className="grid grid-cols-4 gap-1.5 sm:gap-2.5">
        {DIMENSIONS.map((dim) => {
          const selected = value[dim.index];
          const topActive = selected === dim.top.code;
          const bottomActive = selected === dim.bottom.code;

          return (
            <div
              key={dim.index}
              className="rounded-xl overflow-hidden border border-white/10 bg-[#25262b] flex flex-col shadow-sm"
            >
              {/* Top Half */}
              <button
                type="button"
                onClick={() => handleToggle(dim.index, dim.top.code)}
                className={`py-2.5 sm:py-3 px-1 sm:px-1.5 flex items-center justify-center gap-1 sm:gap-1.5 whitespace-nowrap transition-all duration-150 border-b border-black/30 cursor-pointer ${
                  topActive
                    ? 'bg-[#102a3c] text-[#2ca4ff] shadow-[inset_0_0_12px_rgba(44,164,255,0.18)]'
                    : 'bg-[#27282d] hover:bg-[#2f3037] text-zinc-300'
                }`}
              >
                <span
                  className={`font-mono-tech text-sm sm:text-base font-bold ${
                    topActive ? 'text-[#2ca4ff]' : 'text-white'
                  }`}
                >
                  {dim.top.code}
                </span>
                <span
                  className={`text-[11px] sm:text-xs font-medium whitespace-nowrap ${
                    topActive ? 'text-[#2ca4ff]' : 'text-zinc-400'
                  }`}
                >
                  {dim.top.label}
                </span>
              </button>

              {/* Bottom Half */}
              <button
                type="button"
                onClick={() => handleToggle(dim.index, dim.bottom.code)}
                className={`py-2.5 sm:py-3 px-1 sm:px-1.5 flex items-center justify-center gap-1 sm:gap-1.5 whitespace-nowrap transition-all duration-150 cursor-pointer ${
                  bottomActive
                    ? 'bg-[#102a3c] text-[#2ca4ff] shadow-[inset_0_0_12px_rgba(44,164,255,0.18)]'
                    : 'bg-[#27282d] hover:bg-[#2f3037] text-zinc-300'
                }`}
              >
                <span
                  className={`font-mono-tech text-sm sm:text-base font-bold ${
                    bottomActive ? 'text-[#2ca4ff]' : 'text-white'
                  }`}
                >
                  {dim.bottom.code}
                </span>
                <span
                  className={`text-[11px] sm:text-xs font-medium whitespace-nowrap ${
                    bottomActive ? 'text-[#2ca4ff]' : 'text-zinc-400'
                  }`}
                >
                  {dim.bottom.label}
                </span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
