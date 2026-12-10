import React, { Suspense, lazy, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Check,
  ChevronRight,
  Compass,
  Globe2,
  LayoutGrid,
  Map as MapIcon,
  MapPin,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { IpEntry } from '../types/card';
import {
  CHINA_MAP_TILES,
  CHINA_PROVINCES,
  CHINA_REGION_ORDER,
  ChinaRegionGroup,
  HOT_DOMESTIC_LOCATIONS,
  OVERSEAS_COUNTRIES,
  formatIpEntry,
} from '../data/locations';

interface IpSelectorProps {
  ips: IpEntry[];
  onChange: (next: IpEntry[]) => void;
  hasError?: boolean;
}

const REGION_STYLE: Record<
  ChinaRegionGroup,
  { idle: string; dot: string; label: string }
> = {
  华东: {
    idle: 'bg-sky-500/12 border-sky-400/28 text-sky-100 hover:bg-sky-500/24 hover:border-sky-300/60',
    dot: 'bg-sky-400',
    label: 'text-sky-300',
  },
  华北: {
    idle: 'bg-indigo-500/12 border-indigo-400/28 text-indigo-100 hover:bg-indigo-500/24 hover:border-indigo-300/60',
    dot: 'bg-indigo-400',
    label: 'text-indigo-300',
  },
  华南: {
    idle: 'bg-emerald-500/12 border-emerald-400/28 text-emerald-100 hover:bg-emerald-500/24 hover:border-emerald-300/60',
    dot: 'bg-emerald-400',
    label: 'text-emerald-300',
  },
  西南: {
    idle: 'bg-amber-500/12 border-amber-400/28 text-amber-100 hover:bg-amber-500/24 hover:border-amber-300/60',
    dot: 'bg-amber-400',
    label: 'text-amber-300',
  },
  华中: {
    idle: 'bg-rose-500/12 border-rose-400/28 text-rose-100 hover:bg-rose-500/24 hover:border-rose-300/60',
    dot: 'bg-rose-400',
    label: 'text-rose-300',
  },
  东北: {
    idle: 'bg-cyan-500/12 border-cyan-400/28 text-cyan-100 hover:bg-cyan-500/24 hover:border-cyan-300/60',
    dot: 'bg-cyan-400',
    label: 'text-cyan-300',
  },
  西北: {
    idle: 'bg-violet-500/12 border-violet-400/28 text-violet-100 hover:bg-violet-500/24 hover:border-violet-300/60',
    dot: 'bg-violet-400',
    label: 'text-violet-300',
  },
  港澳台: {
    idle: 'bg-fuchsia-500/12 border-fuchsia-400/28 text-fuchsia-100 hover:bg-fuchsia-500/24 hover:border-fuchsia-300/60',
    dot: 'bg-fuchsia-400',
    label: 'text-fuchsia-300',
  },
};

const ChinaSvgMap = lazy(() =>
  import('./ChinaSvgMap').then((m) => ({ default: m.ChinaSvgMap }))
);

const shortProvinceName = (name: string) =>
  name.replace(/(省|市|壮族自治区|回族自治区|维吾尔自治区|自治区|特别行政区)$/, '');

const MAP_QUICK_PROVINCES = ['北京市', '天津市', '上海市', '香港特别行政区', '澳门特别行政区'];

interface DomesticMapModalProps {
  open: boolean;
  initialProvince: string;
  initialCity: string;
  onClose: () => void;
  onConfirm: (province: string, city: string) => void;
}

const DomesticMapModal: React.FC<DomesticMapModalProps> = ({
  open,
  initialProvince,
  initialCity,
  onClose,
  onConfirm,
}) => {
  const [viewMode, setViewMode] = useState<'map' | 'region'>('map');
  const [keyword, setKeyword] = useState('');
  const [selectedProv, setSelectedProv] = useState(initialProvince);
  const [selectedCity, setSelectedCity] = useState(initialCity);
  const [provincePickCount, setProvincePickCount] = useState(0);
  const scrollBodyRef = useRef<HTMLDivElement>(null);
  const cityTrayRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useLayoutEffect(() => {
    const body = scrollBodyRef.current;
    const tray = cityTrayRef.current;
    if (!provincePickCount || !body || !tray) return;

    const frame = window.requestAnimationFrame(() => {
      const offset = tray.getBoundingClientRect().top - body.getBoundingClientRect().top;
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      body.scrollTo({ top: body.scrollTop + offset - 12, behavior: reduceMotion ? 'instant' : 'smooth' });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [provincePickCount]);

  useEffect(() => {
    if (!open) return;
    setSelectedProv(initialProvince);
    setSelectedCity(initialCity);
    setKeyword('');
  }, [open, initialProvince, initialCity]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const activeProvObj = useMemo(
    () => CHINA_PROVINCES.find((p) => p.name === selectedProv) || null,
    [selectedProv]
  );

  const groupedProvinces = useMemo(() => {
    const map = new Map<ChinaRegionGroup, typeof CHINA_MAP_TILES>();
    for (const r of CHINA_REGION_ORDER) map.set(r, []);
    for (const tile of CHINA_MAP_TILES) {
      map.get(tile.region)?.push(tile);
    }
    return map;
  }, []);

  const searchMatches = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    if (!kw) return [];
    const results: Array<{ province: string; city: string; label: string; sub: string }> = [];
    for (const p of CHINA_PROVINCES) {
      const tile = CHINA_MAP_TILES.find((t) => t.province === p.name);
      const provMatch =
        p.name.toLowerCase().includes(kw) ||
        shortProvinceName(p.name).toLowerCase().includes(kw) ||
        (tile && tile.short.toLowerCase() === kw);
      if (provMatch) {
        results.push({
          province: p.name,
          city: '',
          label: shortProvinceName(p.name),
          sub: `${p.name} · 可继续选择城市`,
        });
      }
      for (const c of p.cities) {
        if (c.toLowerCase().includes(kw)) {
          results.push({
            province: p.name,
            city: c,
            label: `${shortProvinceName(p.name)} · ${c}`,
            sub: p.name,
          });
        }
      }
    }
    return results.slice(0, 24);
  }, [keyword]);

  if (!open) return null;

  const handlePickProvince = (provName: string) => {
    if (keyword.trim()) {
      searchInputRef.current?.blur();
      setKeyword('');
    }
    setSelectedProv(provName);
    if (provName !== selectedProv) {
      setSelectedCity('');
    }
    setProvincePickCount((count) => count + 1);
  };

  const handlePickCityImmediate = (provName: string, cityName: string) => {
    onConfirm(provName, cityName);
    onClose();
  };

  return createPortal(
    <div
      data-modal-root="true"
      data-no-swipe="true"
      className="fixed inset-0 z-[100] w-screen h-[100dvh] bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-full sm:max-w-2xl max-h-[88dvh] rounded-t-2xl sm:rounded-2xl bg-[#11141d] border-t sm:border border-white/15 shadow-[0_24px_80px_rgba(0,0,0,0.85)] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="shrink-0 px-3.5 sm:px-4 py-2.5 sm:py-3.5 border-b border-white/10 bg-[#151924] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-sky-500/18 border border-sky-400/35 text-sky-300 flex items-center justify-center shrink-0">
              <Compass className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h4 className="text-sm font-black text-white truncate">选择国内常驻省市</h4>
              <p className="text-[11px] text-zinc-400 truncate hidden sm:block">
                支持 1:1 地图点选、大区分区或搜索直达 · 城市可不选
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <div className="inline-flex rounded-lg bg-black/45 p-0.5 border border-white/10">
              <button
                type="button"
                onClick={() => setViewMode('map')}
                className={`px-2.5 py-1 rounded-md text-[11px] font-bold flex items-center gap-1 transition cursor-pointer ${
                  viewMode === 'map'
                    ? 'bg-sky-500 text-white shadow-sm'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <MapIcon className="w-3 h-3" />
                地图
              </button>
              <button
                type="button"
                onClick={() => setViewMode('region')}
                className={`px-2.5 py-1 rounded-md text-[11px] font-bold flex items-center gap-1 transition cursor-pointer ${
                  viewMode === 'region'
                    ? 'bg-sky-500 text-white shadow-sm'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <LayoutGrid className="w-3 h-3" />
                分区
              </button>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭地区选择"
              className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/18 text-zinc-200 hover:text-white flex items-center justify-center transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Search Bar + Hot Cities */}
        <div className="shrink-0 px-3.5 sm:px-4 py-2.5 border-b border-white/8 bg-[#0f121a] space-y-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="搜索省份或城市（如：杭州、成都、广东、沪）..."
              className="w-full rounded-xl bg-[#181c28] border border-white/12 pl-9 pr-8 py-2 text-xs pointer-coarse:text-base text-white placeholder:text-zinc-500 focus:outline-none focus:border-sky-400"
            />
            {keyword && (
              <button
                type="button"
                onClick={() => setKeyword('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {!keyword.trim() && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
              <span className="text-[10.5px] text-zinc-500 shrink-0 flex items-center gap-0.5">
                <Sparkles className="w-3 h-3 text-amber-400" />
                热门：
              </span>
              {HOT_DOMESTIC_LOCATIONS.map((hot) => {
                const active =
                  selectedProv === hot.province && selectedCity === hot.city;
                return (
                  <button
                    key={hot.label}
                    type="button"
                    onClick={() => handlePickCityImmediate(hot.province, hot.city)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 border transition cursor-pointer ${
                      active
                        ? 'bg-sky-500 border-sky-400 text-white'
                        : 'bg-white/5 border-white/10 text-zinc-300 hover:bg-sky-500/15 hover:border-sky-400/40 hover:text-white'
                    }`}
                  >
                    {hot.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Body */}
        <div ref={scrollBodyRef} className="flex-1 min-h-0 overflow-y-auto overscroll-contain [overflow-anchor:none] px-3.5 sm:px-4 py-3 space-y-3">
          {keyword.trim() ? (
            searchMatches.length === 0 ? (
              <div className="py-10 text-center text-xs text-zinc-500">
                未找到匹配「{keyword.trim()}」的省市，试试切换省份简称或城市名
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {searchMatches.map((item) => {
                  const active =
                    selectedProv === item.province && selectedCity === item.city;
                  return (
                    <button
                      key={`${item.province}-${item.city}`}
                      type="button"
                      onClick={() => {
                        if (item.city) handlePickCityImmediate(item.province, item.city);
                        else handlePickProvince(item.province);
                      }}
                      className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                        active
                          ? 'bg-sky-500/20 border-sky-400 text-white'
                          : 'bg-white/4 border-white/10 text-zinc-200 hover:bg-white/10 hover:border-sky-400/40'
                      }`}
                    >
                      <div className="text-xs font-bold truncate">{item.label}</div>
                      <div className="text-[10px] text-zinc-400 truncate mt-0.5">
                        {item.sub}
                      </div>
                    </button>
                  );
                })}
              </div>
            )
          ) : viewMode === 'map' ? (
            <div className="space-y-2">
              <div role="group" aria-label="快捷选择小地区" className="grid grid-cols-5 gap-1.5">
                {MAP_QUICK_PROVINCES.map((province) => (
                  <button
                    key={province}
                    type="button"
                    aria-pressed={selectedProv === province}
                    onClick={() => handlePickProvince(province)}
                    className="min-h-8 pointer-coarse:min-h-11 rounded-lg border border-white/10 bg-white/5 text-xs font-semibold text-zinc-200 hover:bg-white/12 aria-pressed:border-sky-300 aria-pressed:bg-sky-500 aria-pressed:text-white cursor-pointer"
                  >
                    {shortProvinceName(province)}
                  </button>
                ))}
              </div>
              <Suspense
                fallback={
                  <div className="aspect-[800/585] rounded-2xl bg-[#0a0e17] border border-white/10 flex items-center justify-center text-xs text-zinc-400">
                    正在加载中国地图...
                  </div>
                }
              >
                <ChinaSvgMap
                  selectedProvince={selectedProv}
                  onSelectProvince={handlePickProvince}
                />
              </Suspense>
            </div>
          ) : (
            <div className="space-y-3">
              {CHINA_REGION_ORDER.map((region) => {
                const tiles = groupedProvinces.get(region) || [];
                const style = REGION_STYLE[region];
                return (
                  <div key={region} className="space-y-1.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold">
                      <span className={`w-2 h-2 rounded-full ${style.dot}`} />
                      <span className={style.label}>{region}</span>
                    </div>
                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                      {tiles.map((tile) => {
                        const isSelected = selectedProv === tile.province;
                        return (
                          <button
                            key={tile.province}
                            type="button"
                            onClick={() => handlePickProvince(tile.province)}
                            className={`py-2 px-2 pointer-coarse:min-h-11 rounded-xl text-xs font-bold border transition cursor-pointer truncate ${
                              isSelected
                                ? 'bg-sky-500 border-sky-300 text-white shadow-sm'
                                : 'bg-white/5 border-white/10 text-zinc-200 hover:bg-white/12'
                            }`}
                          >
                            {shortProvinceName(tile.province)}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* City Selection Tray for Selected Province */}
          {!keyword.trim() && activeProvObj && (
            <div ref={cityTrayRef} className="rounded-2xl bg-[#161b27] border border-sky-400/30 p-3 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                  <MapPin className="w-3.5 h-3.5 text-sky-400" />
                  <span>{activeProvObj.name}</span>
                  <span className="text-[11px] font-normal text-zinc-400">
                    选择城市（选填）
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => handlePickCityImmediate(activeProvObj.name, '')}
                  className={`px-3 py-1.5 pointer-coarse:min-h-11 rounded-lg text-xs font-bold border transition cursor-pointer flex items-center gap-1 ${
                    selectedCity === ''
                      ? 'bg-sky-500 border-sky-300 text-white shadow-sm'
                      : 'bg-white/6 border-white/12 text-zinc-200 hover:bg-sky-500/20 hover:border-sky-400/50'
                  }`}
                >
                  {selectedCity === '' && <Check className="w-3 h-3" />}
                  仅选「{shortProvinceName(activeProvObj.name)}」
                </button>
                {activeProvObj.cities.map((city) => {
                  const active = selectedCity === city;
                  return (
                    <button
                      key={city}
                      type="button"
                      onClick={() =>
                        handlePickCityImmediate(activeProvObj.name, city)
                      }
                      className={`px-2.5 py-1.5 pointer-coarse:min-h-11 rounded-lg text-xs font-medium border transition cursor-pointer ${
                        active
                          ? 'bg-amber-400 border-amber-300 text-black font-bold shadow-sm'
                          : 'bg-black/35 border-white/10 text-zinc-200 hover:bg-white/12 hover:text-white'
                      }`}
                    >
                      {city}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Sticky Footer */}
        <div className="shrink-0 px-3.5 sm:px-4 py-2.5 pb-[calc(0.65rem+env(safe-area-inset-bottom))] border-t border-white/10 bg-[#141822] flex items-center justify-between gap-2">
          <div className="text-xs text-zinc-300 truncate">
            {selectedProv ? (
              <span>
                已选：
                <strong className="text-sky-300">
                  {formatIpEntry({
                    regionType: 'domestic',
                    province: selectedProv,
                    city: selectedCity,
                    country: '',
                  })}
                </strong>
              </span>
            ) : (
              <span className="text-zinc-500">点击上方地图省份或搜索城市</span>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {selectedProv && (
              <button
                type="button"
                onClick={() => {
                  onConfirm('', '');
                  onClose();
                }}
                className="px-3 py-1.5 rounded-xl text-xs font-medium bg-white/8 hover:bg-rose-500/20 text-zinc-300 hover:text-rose-200 transition cursor-pointer"
              >
                清除
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-xl text-xs font-medium bg-white/8 hover:bg-white/14 text-zinc-300 transition cursor-pointer"
            >
              取消
            </button>
            <button
              type="button"
              disabled={!selectedProv}
              onClick={() => {
                onConfirm(selectedProv, selectedCity);
                onClose();
              }}
              className="px-4 py-1.5 rounded-xl text-xs font-black bg-sky-500 hover:bg-sky-400 disabled:opacity-40 text-white transition cursor-pointer"
            >
              确认选择
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export const IpSelector: React.FC<IpSelectorProps> = ({ ips, onChange, hasError }) => {
  const [mapModalIndex, setMapModalIndex] = useState<number | null>(null);

  const updateEntry = (index: number, patch: Partial<IpEntry>) => {
    const next = ips.map((item, idx) => (idx === index ? { ...item, ...patch } : item));
    onChange(next);
  };

  const addIp = () => {
    if (ips.length >= 2) return;
    onChange([
      ...ips,
      {
        id: `ip-${Date.now()}`,
        regionType: 'domestic',
        province: '',
        city: '',
        country: '',
      },
    ]);
  };

  const removeIp = (index: number) => {
    onChange(ips.filter((_, idx) => idx !== index));
  };

  const activeModalIp =
    mapModalIndex !== null && ips[mapModalIndex] ? ips[mapModalIndex] : null;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-sky-400" />
          常驻 IP 属地
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/8 text-zinc-400 font-normal normal-case tracking-normal">
            选填
          </span>
          <span className="text-[11px] font-normal text-zinc-500 normal-case tracking-normal">
            （最多 2 个）
          </span>
        </label>
        {ips.length < 2 && (
          <button
            type="button"
            onClick={addIp}
            className="text-xs font-medium text-sky-400 hover:text-sky-300 flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-500/10 hover:bg-sky-500/20 transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            {ips.length === 0 ? '添加常驻 IP' : '添加第二常驻 IP'}
          </button>
        )}
      </div>

      {ips.length === 0 && (
        <button
          type="button"
          onClick={() => {
            onChange([
              {
                id: `ip-${Date.now()}`,
                regionType: 'domestic',
                province: '',
                city: '',
                country: '',
              },
            ]);
            setMapModalIndex(0);
          }}
          className="w-full rounded-xl p-3.5 bg-[#181a20] hover:bg-[#1d212b] border border-dashed border-white/15 hover:border-sky-400/45 flex items-center justify-between gap-2 text-left transition cursor-pointer"
        >
          <span className="flex items-center gap-2 text-xs text-zinc-400">
            <MapIcon className="w-4 h-4 text-sky-400 shrink-0" />
            <span>未设置常驻 IP（不填则卡面隐藏），点击通过地图快速选择</span>
          </span>
          <ChevronRight className="w-4 h-4 text-zinc-500 shrink-0" />
        </button>
      )}

      {ips.map((ip, idx) => {
        const formatted = formatIpEntry(ip);

        return (
          <div
            key={ip.id}
            className={`rounded-xl p-3.5 bg-[#181a20] border transition ${
              hasError ? 'border-rose-500/80' : 'border-white/10'
            }`}
          >
            {/* Top Bar: Slot label + Domestic/Overseas Tab + Remove */}
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-xs font-mono-tech text-zinc-400">
                IP #{idx + 1}{' '}
                {ips.length > 1 ? (idx === 0 ? '(主常驻)' : '(副常驻)') : '(选填)'}
              </span>

              <div className="flex items-center gap-2">
                {/* Domestic / Overseas Tabs */}
                <div className="inline-flex rounded-lg bg-black/40 p-0.5 border border-white/10">
                  <button
                    type="button"
                    onClick={() =>
                      updateEntry(idx, { regionType: 'domestic', country: '' })
                    }
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition cursor-pointer ${
                      ip.regionType === 'domestic'
                        ? 'bg-sky-500 text-white shadow-sm'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    国内
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateEntry(idx, {
                        regionType: 'overseas',
                        province: '',
                        city: '',
                      })
                    }
                    className={`px-2.5 py-1 rounded-md text-xs font-medium flex items-center gap-1 transition cursor-pointer ${
                      ip.regionType === 'overseas'
                        ? 'bg-indigo-500 text-white shadow-sm'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    <Globe2 className="w-3 h-3" />
                    国外
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => removeIp(idx)}
                  title="移除此常驻 IP"
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 transition cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Region Fields */}
            {ip.regionType === 'domestic' ? (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setMapModalIndex(idx)}
                  className="w-full rounded-xl bg-[#101217] hover:bg-[#141824] border border-white/12 hover:border-sky-400/50 px-3 py-2.5 flex items-center justify-between gap-2 transition cursor-pointer"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span className="w-7 h-7 rounded-lg bg-sky-500/15 border border-sky-400/30 text-sky-300 flex items-center justify-center shrink-0">
                      <MapIcon className="w-3.5 h-3.5" />
                    </span>
                    {formatted ? (
                      <span className="text-xs font-bold text-white truncate">
                        {formatted}
                      </span>
                    ) : (
                      <span className="text-xs text-zinc-500 truncate">
                        点击打开中国地图 / 搜索选择省市
                      </span>
                    )}
                  </span>
                  <span className="flex items-center gap-1 shrink-0">
                    {formatted && (
                      <span
                        role="button"
                        tabIndex={-1}
                        title="清除此省市"
                        onClick={(e) => {
                          e.stopPropagation();
                          updateEntry(idx, { province: '', city: '' });
                        }}
                        className="p-1 rounded hover:bg-white/10 text-zinc-500 hover:text-zinc-200"
                      >
                        <X className="w-3 h-3" />
                      </span>
                    )}
                    <span className="text-[11px] font-semibold text-sky-400 flex items-center">
                      {formatted ? '重选' : '选地区'}
                      <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </span>
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                {/* Popular Overseas Country Quick Chips */}
                <div className="flex flex-wrap gap-1.5">
                  {OVERSEAS_COUNTRIES.slice(0, 10).map((country) => {
                    const active = ip.country === country;
                    return (
                      <button
                        key={country}
                        type="button"
                        onClick={() =>
                          updateEntry(idx, {
                            country: active ? '' : country,
                          })
                        }
                        className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition cursor-pointer ${
                          active
                            ? 'bg-indigo-500 border-indigo-300 text-white font-bold shadow-sm'
                            : 'bg-black/30 border-white/10 text-zinc-300 hover:bg-indigo-500/15 hover:border-indigo-400/40'
                        }`}
                      >
                        {country}
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] text-zinc-400 mb-1">
                      国家 / 地区 <span className="text-zinc-500">（点选或手输）</span>
                    </label>
                    <input
                      type="text"
                      value={ip.country}
                      maxLength={18}
                      onChange={(e) => updateEntry(idx, { country: e.target.value })}
                      placeholder="如：日本 / 英国 / 加拿大"
                      className="w-full rounded-lg bg-[#101217] border border-white/12 px-2.5 py-2 text-xs text-white placeholder:text-zinc-600 focus:outline-none focus:border-indigo-400"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-zinc-400 mb-1">
                      海外城市 <span className="text-zinc-500">（选填）</span>
                    </label>
                    <input
                      type="text"
                      value={ip.city}
                      maxLength={18}
                      onChange={(e) => updateEntry(idx, { city: e.target.value })}
                      placeholder="如：东京 / 伦敦（选填）"
                      className="w-full rounded-lg bg-[#101217] border border-white/12 px-2.5 py-2 text-xs text-white placeholder:text-zinc-600 focus:outline-none focus:border-indigo-400"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}

      {/* Interactive China Map & Region Modal */}
      <DomesticMapModal
        open={mapModalIndex !== null && Boolean(activeModalIp)}
        initialProvince={activeModalIp?.province || ''}
        initialCity={activeModalIp?.city || ''}
        onClose={() => setMapModalIndex(null)}
        onConfirm={(province, city) => {
          if (mapModalIndex !== null) {
            updateEntry(mapModalIndex, { province, city });
          }
        }}
      />
    </div>
  );
};
