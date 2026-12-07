import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Eye,
  EyeOff,
  ImagePlus,
  Maximize2,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { InterestModule, MediaCardItem, ModuleKey } from '../types/card';
import { INITIAL_MODULES } from '../data/presets';

interface ModuleEditorProps {
  modules: Record<ModuleKey, InterestModule>;
  moduleOrder: ModuleKey[];
  onChangeModules: (next: Record<ModuleKey, InterestModule>) => void;
  onChangeOrder: (next: ModuleKey[]) => void;
  hasError?: boolean;
}

const QUADRANT_HINTS = ['左上 / 第1顺位', '右上 / 第2顺位', '左下 / 第3顺位', '右下 / 第4顺位'];

export const ModuleEditor: React.FC<ModuleEditorProps> = ({
  modules,
  moduleOrder,
  onChangeModules,
  onChangeOrder,
  hasError,
}) => {
  const [activeTab, setActiveTab] = useState<ModuleKey>('watch');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const validModuleCount = moduleOrder.filter((k) => {
    const m = modules[k];
    return m.enabled && m.items.some((i) => i.enabled);
  }).length;

  const currentModule = modules[activeTab];

  const updateModule = (key: ModuleKey, patch: Partial<InterestModule>) => {
    onChangeModules({
      ...modules,
      [key]: { ...modules[key], ...patch },
    });
  };

  const moveModuleOrder = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= moduleOrder.length) return;
    const next = [...moduleOrder];
    [next[index], next[target]] = [next[target], next[index]];
    onChangeOrder(next);
  };

  const updateItem = (itemId: string, patch: Partial<MediaCardItem>) => {
    const nextItems = currentModule.items.map((it) =>
      it.id === itemId ? { ...it, ...patch } : it
    );
    updateModule(activeTab, { items: nextItems });
  };

  const moveItem = (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= currentModule.items.length) return;
    const nextItems = [...currentModule.items];
    [nextItems[idx], nextItems[target]] = [nextItems[target], nextItems[idx]];
    updateModule(activeTab, { items: nextItems });
  };

  const removeItem = (itemId: string) => {
    updateModule(activeTab, {
      items: currentModule.items.filter((it) => it.id !== itemId),
    });
  };

  const handleUploadCard = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result !== 'string') return;
        const cleanName = file.name.replace(/\.[^.]+$/, '').slice(0, 18) || '新卡片';
        const newItem: MediaCardItem = {
          id: `${activeTab}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          title: cleanName,
          image: reader.result,
          enabled: true,
          fit: 'cover',
        };
        onChangeModules({
          ...modules,
          [activeTab]: {
            ...modules[activeTab],
            enabled: true,
            items: [...modules[activeTab].items, newItem],
          },
        });
      };
      reader.readAsDataURL(file);
    });

    e.target.value = '';
  };

  const resetCurrentModule = () => {
    updateModule(activeTab, structuredClone(INITIAL_MODULES[activeTab]));
  };

  return (
    <div
      className={`rounded-2xl bg-[#15171d] border p-4 space-y-4 transition ${
        hasError ? 'border-rose-500/80' : 'border-white/10'
      }`}
    >
      {/* Status Banner */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-bold text-white flex items-center gap-2">
            四周兴趣展示矩阵
            <span
              className={`text-[11px] px-2 py-0.5 rounded-full font-mono-tech ${
                validModuleCount >= 2
                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                  : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
              }`}
            >
              有效模块 {validModuleCount}/4（至少 2 个）
            </span>
          </h4>
          <p className="text-[11px] text-zinc-400 mt-0.5">
            已自动载入「扩列卡」目录素材，支持自由开关、改名、排序或上传新图片卡片
          </p>
        </div>
      </div>

      {/* Module Order & Quick Enable Row */}
      <div className="space-y-1.5">
        <div className="text-[11px] font-medium text-zinc-400">
          模块排版象限顺序（点击切换编辑，箭头调整位置）：
        </div>
        <div className="grid grid-cols-2 gap-2">
          {moduleOrder.map((key, idx) => {
            const mod = modules[key];
            const activeCount = mod.items.filter((i) => i.enabled).length;
            const isCurrent = activeTab === key;

            return (
              <div
                key={key}
                onClick={() => setActiveTab(key)}
                className={`rounded-xl p-2.5 border transition cursor-pointer flex items-center justify-between gap-1.5 ${
                  isCurrent
                    ? 'bg-sky-500/15 border-sky-400/70'
                    : 'bg-[#1b1e26] border-white/8 hover:border-white/20'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        mod.enabled && activeCount > 0 ? 'bg-emerald-400' : 'bg-zinc-600'
                      }`}
                    />
                    <span className="text-xs font-bold text-white truncate">
                      {mod.label}
                    </span>
                    <span className="text-[10px] font-mono-tech text-zinc-400">
                      ({activeCount})
                    </span>
                  </div>
                  <div className="text-[10px] text-zinc-500 mt-0.5 truncate">
                    {QUADRANT_HINTS[idx]}
                  </div>
                </div>

                <div
                  className="flex items-center gap-0.5 shrink-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveModuleOrder(idx, -1)}
                    title="前移位置"
                    className="p-1 rounded hover:bg-white/10 text-zinc-400 hover:text-white disabled:opacity-25 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === moduleOrder.length - 1}
                    onClick={() => moveModuleOrder(idx, 1)}
                    title="后移位置"
                    className="p-1 rounded hover:bg-white/10 text-zinc-400 hover:text-white disabled:opacity-25 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Active Module Detail Editor */}
      <div className="rounded-xl bg-[#101217] border border-white/8 p-3 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-white/8">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() =>
                updateModule(activeTab, { enabled: !currentModule.enabled })
              }
              className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                currentModule.enabled
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'bg-zinc-800 text-zinc-400 border border-white/10'
              }`}
            >
              {currentModule.enabled ? (
                <>
                  <Eye className="w-3.5 h-3.5" />
                  「{currentModule.label}」已开启展示
                </>
              ) : (
                <>
                  <EyeOff className="w-3.5 h-3.5" />
                  「{currentModule.label}」已隐藏
                </>
              )}
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={resetCurrentModule}
              title="恢复默认预置卡片"
              className="px-2 py-1 rounded-lg text-[11px] text-zinc-400 hover:text-white bg-white/5 hover:bg-white/10 flex items-center gap-1 transition cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              重置本组
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-sky-500 hover:bg-sky-400 text-white flex items-center gap-1 transition cursor-pointer"
            >
              <ImagePlus className="w-3.5 h-3.5" />
              添加图片卡片
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleUploadCard}
              className="hidden"
            />
          </div>
        </div>

        {/* Cards List */}
        {currentModule.items.length === 0 ? (
          <div className="py-6 text-center text-xs text-zinc-500">
            当前模块暂无卡片，点击右上角「添加图片卡片」或「重置本组」
          </div>
        ) : (
          <div className="space-y-2 max-h-68 overflow-y-auto pr-1">
            {currentModule.items.map((item, idx) => (
              <div
                key={item.id}
                className={`flex items-center gap-2.5 p-2 rounded-lg border transition ${
                  item.enabled
                    ? 'bg-[#191c24] border-white/10'
                    : 'bg-[#14161c] border-white/5 opacity-55'
                }`}
              >
                {/* Toggle check */}
                <button
                  type="button"
                  onClick={() => updateItem(item.id, { enabled: !item.enabled })}
                  title={item.enabled ? '点击隐藏此卡片' : '点击显示此卡片'}
                  className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 transition cursor-pointer ${
                    item.enabled
                      ? 'bg-sky-500 text-white'
                      : 'bg-zinc-800 border border-white/15 text-transparent'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                </button>

                {/* Thumbnail */}
                <img
                  src={item.image}
                  alt={item.title}
                  className={`w-9 h-9 rounded-md bg-black/50 border border-white/10 shrink-0 ${
                    item.fit === 'contain' ? 'object-contain p-0.5' : 'object-cover'
                  }`}
                />

                {/* Editable card title */}
                <input
                  type="text"
                  value={item.title}
                  maxLength={22}
                  onChange={(e) => updateItem(item.id, { title: e.target.value })}
                  placeholder="卡片标题"
                  className="min-w-0 flex-1 bg-black/30 border border-white/10 rounded-md px-2 py-1 text-xs text-white focus:outline-none focus:border-sky-400"
                />

                {/* Fit mode toggle (cover vs contain for logos) */}
                <button
                  type="button"
                  onClick={() =>
                    updateItem(item.id, {
                      fit: item.fit === 'contain' ? 'cover' : 'contain',
                    })
                  }
                  title={
                    item.fit === 'contain'
                      ? '当前：完整容纳图标（点击切换为裁切铺满）'
                      : '当前：裁切铺满（点击切换为完整容纳图标）'
                  }
                  className={`px-1.5 py-1 rounded text-[10px] border transition shrink-0 cursor-pointer flex items-center gap-0.5 ${
                    item.fit === 'contain'
                      ? 'border-amber-400/50 text-amber-300 bg-amber-500/10'
                      : 'border-white/10 text-zinc-400 hover:text-white'
                  }`}
                >
                  <Maximize2 className="w-2.5 h-2.5" />
                  {item.fit === 'contain' ? '完整' : '铺满'}
                </button>

                {/* Order & Delete */}
                <div className="flex items-center gap-0.5 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveItem(idx, -1)}
                    className="p-1 text-zinc-400 hover:text-white disabled:opacity-25 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === currentModule.items.length - 1}
                    onClick={() => moveItem(idx, 1)}
                    className="p-1 text-zinc-400 hover:text-white disabled:opacity-25 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    className="p-1 text-zinc-500 hover:text-rose-400 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
