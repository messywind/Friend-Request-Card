import React from 'react';
import { Globe2, MapPin, Plus, Trash2 } from 'lucide-react';
import { IpEntry } from '../types/card';
import { CHINA_PROVINCES, OVERSEAS_COUNTRIES } from '../data/locations';

interface IpSelectorProps {
  ips: IpEntry[];
  onChange: (next: IpEntry[]) => void;
  hasError?: boolean;
}

export const IpSelector: React.FC<IpSelectorProps> = ({ ips, onChange, hasError }) => {
  const updateEntry = (index: number, patch: Partial<IpEntry>) => {
    const next = ips.map((item, idx) => (idx === index ? { ...item, ...patch } : item));
    onChange(next);
  };

  const addSecondIp = () => {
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
    if (ips.length <= 1) return;
    onChange(ips.filter((_, idx) => idx !== index));
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-sky-400" />
          常驻 IP 属地
          <span className="text-rose-400">*</span>
          <span className="text-[11px] font-normal text-zinc-500">（最多 2 个）</span>
        </label>
        {ips.length < 2 && (
          <button
            type="button"
            onClick={addSecondIp}
            className="text-xs font-medium text-sky-400 hover:text-sky-300 flex items-center gap-1 px-2 py-1 rounded-lg bg-sky-500/10 hover:bg-sky-500/20 transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            添加第二常驻 IP
          </button>
        )}
      </div>

      {ips.map((ip, idx) => {
        const provObj = CHINA_PROVINCES.find((p) => p.name === ip.province);
        const cities = provObj ? provObj.cities : [];
        const isPresetCountry = OVERSEAS_COUNTRIES.includes(ip.country);

        return (
          <div
            key={ip.id}
            className={`rounded-xl p-3.5 bg-[#181a20] border transition ${
              hasError && idx === 0 && ((ip.regionType === 'domestic' && !ip.province) || (ip.regionType === 'overseas' && !ip.country.trim()))
                ? 'border-rose-500/80 shadow-[0_0_0_1px_rgba(244,63,94,0.3)]'
                : 'border-white/10'
            }`}
          >
            {/* Top Bar: Slot label + Domestic/Overseas Tab + Remove */}
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-xs font-mono-tech text-zinc-400">
                IP #{idx + 1} {idx === 0 ? '(主常驻 · 必填)' : '(副常驻)'}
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
                      updateEntry(idx, { regionType: 'overseas', province: '', city: '' })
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

                {ips.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeIp(idx)}
                    title="移除此常驻 IP"
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 transition cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Region Fields */}
            {ip.regionType === 'domestic' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">
                    省份 / 直辖市 <span className="text-rose-400">*</span>
                  </label>
                  <select
                    value={ip.province}
                    onChange={(e) =>
                      updateEntry(idx, { province: e.target.value, city: '' })
                    }
                    className="w-full rounded-lg bg-[#101217] border border-white/12 px-2.5 py-2 text-xs text-white focus:outline-none focus:border-sky-400"
                  >
                    <option value="">请选择省份（必填）</option>
                    {CHINA_PROVINCES.map((p) => (
                      <option key={p.name} value={p.name}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">
                    城市 / 区县 <span className="text-zinc-500">（选填）</span>
                  </label>
                  <select
                    value={ip.city}
                    disabled={!ip.province}
                    onChange={(e) => updateEntry(idx, { city: e.target.value })}
                    className="w-full rounded-lg bg-[#101217] border border-white/12 px-2.5 py-2 text-xs text-white disabled:opacity-40 focus:outline-none focus:border-sky-400"
                  >
                    <option value="">不精确到市（选填）</option>
                    {cities.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">
                    国家 / 地区 <span className="text-rose-400">*</span>
                  </label>
                  <div className="space-y-1.5">
                    <select
                      value={isPresetCountry ? ip.country : ip.country ? '__custom__' : ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === '__custom__') {
                          updateEntry(idx, { country: isPresetCountry ? '' : ip.country });
                        } else {
                          updateEntry(idx, { country: val });
                        }
                      }}
                      className="w-full rounded-lg bg-[#101217] border border-white/12 px-2.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-400"
                    >
                      <option value="">快速选择国家（或手输）</option>
                      {OVERSEAS_COUNTRIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                      <option value="__custom__">其他国家（手动输入）</option>
                    </select>
                    {(!isPresetCountry || ip.country === '') && (
                      <input
                        type="text"
                        value={ip.country}
                        maxLength={18}
                        onChange={(e) => updateEntry(idx, { country: e.target.value })}
                        placeholder="输入国家名称（必填，如：日本）"
                        className="w-full rounded-lg bg-[#101217] border border-white/12 px-2.5 py-1.5 text-xs text-white placeholder:text-zinc-600 focus:outline-none focus:border-indigo-400"
                      />
                    )}
                  </div>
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
            )}
          </div>
        );
      })}
    </div>
  );
};
