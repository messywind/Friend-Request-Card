import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar, ChevronDown, ChevronLeft, ChevronRight, X } from 'lucide-react';

interface BirthDatePickerProps {
  value: string; // YYYY | YYYY-MM | YYYY-MM-DD | ''
  onChange: (value: string) => void;
}

type PickerStep = 'year' | 'month' | 'day';

const MIN_YEAR = 1960;
const YEAR_PAGE_SIZE = 16; // 4 x 4 grid
// Anchor page centered around 2005: 1998..2013
const DEFAULT_PAGE_START = 1998;

function parseDateParts(value: string): {
  year: number | null;
  month: number | null;
  day: number | null;
} {
  const m = /^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/.exec(value.trim());
  if (!m) return { year: null, month: null, day: null };
  const year = Number(m[1]);
  const month = m[2] ? Number(m[2]) : null;
  const day = m[3] ? Number(m[3]) : null;
  if (!Number.isFinite(year)) {
    return { year: null, month: null, day: null };
  }
  if (month !== null && (month < 1 || month > 12)) {
    return { year: null, month: null, day: null };
  }
  if (day !== null && (day < 1 || day > 31)) {
    return { year: null, month: null, day: null };
  }
  return { year, month, day };
}

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export const BirthDatePicker: React.FC<BirthDatePickerProps> = ({
  value,
  onChange,
}) => {
  const today = useMemo(() => new Date(), []);
  const maxYear = today.getFullYear();

  const parsed = useMemo(() => parseDateParts(value), [value]);

  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<PickerStep>('year');
  const [draftYear, setDraftYear] = useState<number | null>(parsed.year);
  const [draftMonth, setDraftMonth] = useState<number | null>(parsed.month);
  const [yearPageStart, setYearPageStart] = useState<number>(() => {
    if (parsed.year) {
      const offset = Math.floor((parsed.year - DEFAULT_PAGE_START) / YEAR_PAGE_SIZE);
      return Math.max(MIN_YEAR, DEFAULT_PAGE_START + offset * YEAR_PAGE_SIZE);
    }
    return DEFAULT_PAGE_START;
  });

  const containerRef = useRef<HTMLDivElement | null>(null);

  // Sync draft state when external value changes
  useEffect(() => {
    setDraftYear(parsed.year);
    setDraftMonth(parsed.month);
  }, [parsed.year, parsed.month]);

  // Close on outside click or Escape
  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const handleToggleOpen = () => {
    if (!open) {
      setStep('year');
      if (parsed.year) {
        const offset = Math.floor((parsed.year - DEFAULT_PAGE_START) / YEAR_PAGE_SIZE);
        setYearPageStart(
          Math.max(MIN_YEAR, DEFAULT_PAGE_START + offset * YEAR_PAGE_SIZE)
        );
      } else {
        setYearPageStart(DEFAULT_PAGE_START);
      }
    }
    setOpen((v) => !v);
  };

  const yearList = useMemo(() => {
    const start = Math.max(MIN_YEAR, yearPageStart);
    const end = Math.min(maxYear, start + YEAR_PAGE_SIZE - 1);
    const arr: number[] = [];
    for (let y = start; y <= end; y++) {
      arr.push(y);
    }
    return arr;
  }, [yearPageStart, maxYear]);

  const canPrevYearPage = yearPageStart > MIN_YEAR;
  const canNextYearPage = yearPageStart + YEAR_PAGE_SIZE <= maxYear;

  const isFutureMonth = (y: number, m: number) =>
    y > maxYear || (y === maxYear && m > today.getMonth() + 1);

  const isFutureDay = (y: number, m: number, d: number) => {
    if (y > maxYear) return true;
    if (y === maxYear && m > today.getMonth() + 1) return true;
    if (y === maxYear && m === today.getMonth() + 1 && d > today.getDate()) {
      return true;
    }
    return false;
  };

  const handleSelectYear = (y: number) => {
    setDraftYear(y);
    // Keep previously chosen month only if still valid; otherwise clear to year-only
    if (draftMonth && !isFutureMonth(y, draftMonth)) {
      if (parsed.day && parsed.month === draftMonth) {
        const clampedDay = Math.min(parsed.day, getDaysInMonth(y, draftMonth));
        if (!isFutureDay(y, draftMonth, clampedDay)) {
          onChange(`${y}-${pad2(draftMonth)}-${pad2(clampedDay)}`);
          setStep('month');
          return;
        }
      }
      onChange(`${y}-${pad2(draftMonth)}`);
    } else {
      setDraftMonth(null);
      onChange(`${y}`);
    }
    setStep('month');
  };

  const handleSelectMonth = (m: number) => {
    if (!draftYear) return;
    setDraftMonth(m);
    onChange(`${draftYear}-${pad2(m)}`);
    setStep('day');
  };

  const handleSelectDay = (d: number) => {
    if (!draftYear || !draftMonth) return;
    const formatted = `${draftYear}-${pad2(draftMonth)}-${pad2(d)}`;
    onChange(formatted);
    setOpen(false);
  };

  const handleClearMonth = () => {
    if (!draftYear) return;
    setDraftMonth(null);
    onChange(`${draftYear}`);
    setStep('month');
  };

  const handleClearDay = () => {
    if (!draftYear || !draftMonth) return;
    onChange(`${draftYear}-${pad2(draftMonth)}`);
  };

  const daysInCurrentMonth = useMemo(() => {
    if (!draftYear || !draftMonth) return 31;
    return getDaysInMonth(draftYear, draftMonth);
  }, [draftYear, draftMonth]);

  const displayLabel = parsed.year
    ? parsed.month
      ? parsed.day
        ? `${parsed.year} 年 ${pad2(parsed.month)} 月 ${pad2(parsed.day)} 日`
        : `${parsed.year} 年 ${pad2(parsed.month)} 月`
      : `${parsed.year} 年`
    : '';

  return (
    <div ref={containerRef} className="relative">
      {/* Trigger Button */}
      <button
        type="button"
        onClick={handleToggleOpen}
        className={`w-full rounded-xl bg-[#101217] border px-3 py-2.5 text-xs flex items-center justify-between gap-2 transition cursor-pointer ${
          open
            ? 'border-amber-400 shadow-[0_0_0_2px_rgba(251,191,36,0.16)]'
            : 'border-white/15 hover:border-white/30'
        }`}
      >
        <span className="flex items-center gap-2 min-w-0">
          <Calendar className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          {displayLabel ? (
            <span className="font-mono-tech text-white font-semibold truncate">
              {displayLabel}
            </span>
          ) : (
            <span className="text-zinc-500 truncate">点击选择（选填 · 可只选年或年月）</span>
          )}
        </span>
        <span className="flex items-center gap-1 shrink-0">
          {displayLabel && (
            <span
              role="button"
              tabIndex={-1}
              title="清除日期"
              onClick={(e) => {
                e.stopPropagation();
                onChange('');
                setDraftYear(null);
                setDraftMonth(null);
                setStep('year');
              }}
              className="p-0.5 rounded hover:bg-white/10 text-zinc-500 hover:text-zinc-200 transition"
            >
              <X className="w-3 h-3" />
            </span>
          )}
          <ChevronDown
            className={`w-3.5 h-3.5 text-zinc-400 transition-transform duration-200 ${
              open ? 'rotate-180 text-amber-400' : ''
            }`}
          />
        </span>
      </button>

      {/* Custom Step-by-Step Popover */}
      {open && (
        <div className="mt-2 rounded-2xl bg-[#11131b] border border-white/15 shadow-[0_18px_48px_rgba(0,0,0,0.65)] p-3 space-y-3 z-30">
          {/* Step Breadcrumb Tabs */}
          <div className="grid grid-cols-3 gap-1 bg-black/40 p-1 rounded-xl border border-white/8">
            <button
              type="button"
              onClick={() => setStep('year')}
              className={`py-1.5 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                step === 'year'
                  ? 'bg-amber-400 text-black shadow-sm'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              {draftYear ? `${draftYear}年` : '1. 选年份'}
            </button>
            <button
              type="button"
              disabled={!draftYear}
              onClick={() => draftYear && setStep('month')}
              className={`py-1.5 rounded-lg text-[11px] font-bold transition ${
                step === 'month'
                  ? 'bg-amber-400 text-black shadow-sm cursor-pointer'
                  : draftYear
                    ? 'text-zinc-400 hover:text-white cursor-pointer'
                    : 'text-zinc-600 cursor-not-allowed'
              }`}
            >
              {draftMonth ? `${draftMonth}月` : '2. 选月份'}
            </button>
            <button
              type="button"
              disabled={!draftYear || !draftMonth}
              onClick={() => draftYear && draftMonth && setStep('day')}
              className={`py-1.5 rounded-lg text-[11px] font-bold transition ${
                step === 'day'
                  ? 'bg-amber-400 text-black shadow-sm cursor-pointer'
                  : draftYear && draftMonth
                    ? 'text-zinc-400 hover:text-white cursor-pointer'
                    : 'text-zinc-600 cursor-not-allowed'
              }`}
            >
              {parsed.day && parsed.year === draftYear && parsed.month === draftMonth
                ? `${parsed.day}日`
                : '3. 选日期'}
            </button>
          </div>

          {/* Step 1: Year Grid (centered around 2005 by default) */}
          {step === 'year' && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  disabled={!canPrevYearPage}
                  onClick={() =>
                    setYearPageStart((s) => Math.max(MIN_YEAR, s - YEAR_PAGE_SIZE))
                  }
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/12 text-zinc-300 disabled:opacity-25 disabled:cursor-not-allowed transition cursor-pointer"
                  title="更早年份"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>

                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-mono-tech font-bold text-zinc-200">
                    {yearList[0]} – {yearList[yearList.length - 1]}
                  </span>
                  {yearPageStart !== DEFAULT_PAGE_START && (
                    <button
                      type="button"
                      onClick={() => setYearPageStart(DEFAULT_PAGE_START)}
                      className="text-[10px] px-1.5 py-0.5 rounded bg-amber-400/15 text-amber-300 hover:bg-amber-400/25 transition cursor-pointer"
                    >
                      回到 00 后
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  disabled={!canNextYearPage}
                  onClick={() =>
                    setYearPageStart((s) =>
                      Math.min(maxYear - YEAR_PAGE_SIZE + 1, s + YEAR_PAGE_SIZE)
                    )
                  }
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/12 text-zinc-300 disabled:opacity-25 disabled:cursor-not-allowed transition cursor-pointer"
                  title="更近年份"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-4 gap-1.5">
                {yearList.map((y) => {
                  const selected = draftYear === y;
                  const isCenter2005 = y === 2005 && !selected;
                  return (
                    <button
                      key={y}
                      type="button"
                      onClick={() => handleSelectYear(y)}
                      className={`py-2.5 sm:py-2 rounded-lg text-xs font-mono-tech font-bold transition cursor-pointer ${
                        selected
                          ? 'bg-amber-400 text-black shadow-sm'
                          : isCenter2005
                            ? 'bg-amber-400/12 text-amber-300 border border-amber-400/35 hover:bg-amber-400/22'
                            : 'bg-white/5 text-zinc-200 hover:bg-white/12 hover:text-white'
                      }`}
                    >
                      {y}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 2: Month Grid */}
          {step === 'month' && draftYear && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] text-zinc-400">
                <span>月份可选填（不选则仅保留 {draftYear} 年）</span>
                {draftMonth && (
                  <button
                    type="button"
                    onClick={handleClearMonth}
                    className="text-amber-300 hover:text-amber-200 cursor-pointer"
                  >
                    仅保留年份
                  </button>
                )}
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => {
                  const disabled = isFutureMonth(draftYear, m);
                  const selected = draftMonth === m;
                  return (
                    <button
                      key={m}
                      type="button"
                      disabled={disabled}
                      onClick={() => handleSelectMonth(m)}
                      className={`py-2.5 sm:py-2 rounded-lg text-xs font-bold transition ${
                        disabled
                          ? 'bg-white/[0.02] text-zinc-600 cursor-not-allowed'
                          : selected
                            ? 'bg-amber-400 text-black shadow-sm cursor-pointer'
                            : 'bg-white/5 text-zinc-200 hover:bg-white/12 hover:text-white cursor-pointer'
                      }`}
                    >
                      {m} 月
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 3: Day Grid */}
          {step === 'day' && draftYear && draftMonth && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] text-zinc-400">
                <span>日期可选填（选到「日」可自动推算星座）</span>
                {parsed.day && (
                  <button
                    type="button"
                    onClick={handleClearDay}
                    className="text-amber-300 hover:text-amber-200 cursor-pointer"
                  >
                    仅保留年月
                  </button>
                )}
              </div>
              <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: daysInCurrentMonth }, (_, i) => i + 1).map(
                  (d) => {
                    const disabled = isFutureDay(draftYear, draftMonth, d);
                    const selected =
                      parsed.year === draftYear &&
                      parsed.month === draftMonth &&
                      parsed.day === d;
                    return (
                      <button
                        key={d}
                        type="button"
                        disabled={disabled}
                        onClick={() => handleSelectDay(d)}
                        className={`py-2 sm:py-1.5 rounded-lg text-xs font-mono-tech font-bold transition ${
                          disabled
                            ? 'bg-white/[0.02] text-zinc-600 cursor-not-allowed'
                            : selected
                              ? 'bg-amber-400 text-black shadow-sm cursor-pointer'
                              : 'bg-white/5 text-zinc-200 hover:bg-amber-400/20 hover:text-amber-200 cursor-pointer'
                        }`}
                      >
                        {d}
                      </button>
                    );
                  }
                )}
              </div>
            </div>
          )}

          {/* Partial-selection Footer */}
          <div className="pt-2 border-t border-white/8 flex items-center justify-between gap-2">
            <span className="text-[11px] text-zinc-400 truncate">
              {displayLabel ? `已选：${displayLabel}` : '可只选年份、年月或完整日期'}
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-amber-400 hover:bg-amber-300 text-black transition cursor-pointer shrink-0"
            >
              {step === 'month' && parsed.year && !parsed.month
                ? '仅选年份 · 完成'
                : step === 'day' && parsed.year && parsed.month && !parsed.day
                  ? '仅选年月 · 完成'
                  : '完成'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
