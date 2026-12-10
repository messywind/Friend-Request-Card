import { newImageId } from '../utils/storage';
import { uploadImages, reportUploadError } from '../utils/imageCompress';
import React, { Suspense, lazy, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Camera,
  Check,
  Disc3,
  Eye,
  EyeOff,
  Film,
  Gamepad2,
  ImagePlus,
  Library,
  Maximize2,
  RefreshCw,
  Trash2,
  UserRound,
} from 'lucide-react';
import { InterestModule, MediaCardItem, ModuleKey } from '../types/card';
import type { SelectedBgmAsset } from './BgmAssetLibraryModal';
import { MediaItemImage } from './MediaItemImage';
import { MediaItemAdjustDialog } from './MediaItemAdjustDialog';

const BgmAssetLibraryModal = lazy(() =>
  import('./BgmAssetLibraryModal').then((m) => ({ default: m.BgmAssetLibraryModal }))
);
const MediaAssetLibraryModal = lazy(() =>
  import('./MediaAssetLibraryModal').then((m) => ({ default: m.MediaAssetLibraryModal }))
);

interface ModuleEditorProps {
  modules: Record<ModuleKey, InterestModule>;
  moduleOrder: ModuleKey[];
  onChangeModules: React.Dispatch<React.SetStateAction<Record<ModuleKey, InterestModule>>>;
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
  const [replacingItemId, setReplacingItemId] = useState<string | null>(null);
  const [resizingItemId, setResizingItemId] = useState<string | null>(null);
  const [libraryModal, setLibraryModal] = useState<{
    open: boolean;
    mode: 'anime' | 'character' | 'music' | 'game';
    selectionMode: 'multi' | 'single';
    targetItemId?: string;
  }>({
    open: false,
    mode: 'anime',
    selectionMode: 'multi',
  });
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);

  const activeLibraryMode: 'anime' | 'character' | 'music' | 'game' =
    activeTab === 'watch'
      ? 'anime'
      : activeTab === 'oshi'
        ? 'character'
        : activeTab === 'listen'
          ? 'music'
          : 'game';

  const validModuleCount = moduleOrder.filter((k) => {
    const m = modules[k];
    return m.enabled && m.items.some((i) => i.enabled);
  }).length;

  const currentModule = modules[activeTab];
  const resizingItem = currentModule.items.find((item) => item.id === resizingItemId);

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
    onChangeModules((previous) => ({
      ...previous,
      [activeTab]: {
        ...previous[activeTab],
        items: previous[activeTab].items.map((item) =>
          item.id === itemId ? { ...item, ...patch } : item
        ),
      },
    }));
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

  // Atomic multi-file upload for new cards
  const handleUploadCard = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const fileList = Array.from(files);
    e.target.value = '';

    try {
      const images = await uploadImages(fileList, 'card');
      const items: MediaCardItem[] = images.map(({ image }, i) => ({
        id: newImageId(), title: fileList[i].name.replace(/\.[^.]+$/, '').slice(0, 18) || '新卡片',
        image, enabled: true, fit: 'cover',
      }));
      onChangeModules(prev => ({ ...prev, [activeTab]: {
        ...prev[activeTab], enabled: true, items: [...prev[activeTab].items, ...items],
      } }));
    } catch (error) { reportUploadError(error); }
  };

  // Trigger in-place image replacement for an existing card item
  const triggerReplaceImage = (itemId: string) => {
    setReplacingItemId(itemId);
    replaceInputRef.current?.click();
  };

  const handleReplaceImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const targetId = replacingItemId;
    e.target.value = '';
    if (!file || !targetId) return;

    try {
      const [{ image }] = await uploadImages([file], 'card');
      onChangeModules(prev => ({ ...prev, [activeTab]: {
        ...prev[activeTab], items: prev[activeTab].items.map(it => it.id === targetId ? { ...it, image } : it),
      } }));
      setReplacingItemId(null);
    } catch (error) { reportUploadError(error); }
  };

  const clearCurrentModule = () => {
    updateModule(activeTab, { items: [] });
  };

  const openLibraryForAdd = () => {
    setLibraryModal({
      open: true,
      mode: activeLibraryMode,
      selectionMode: 'multi',
    });
  };

  const openLibraryForReplace = (itemId: string) => {
    setLibraryModal({
      open: true,
      mode: activeLibraryMode,
      selectionMode: 'single',
      targetItemId: itemId,
    });
  };

  const handleLibraryAddMultiple = (assets: SelectedBgmAsset[]) => {
    if (assets.length === 0) return;
    const newItems: MediaCardItem[] = assets.map((asset, idx) => ({
      id: `${activeTab}-bgm-${asset.sourceId}-${Date.now()}-${idx}`,
      title: asset.title,
      image: asset.image,
      enabled: true,
      fit: 'cover',
    }));
    onChangeModules({
      ...modules,
      [activeTab]: {
        ...modules[activeTab],
        enabled: true,
        items: [...modules[activeTab].items, ...newItems],
      },
    });
  };

  const handleLibraryReplaceSingle = (asset: SelectedBgmAsset) => {
    if (!libraryModal.targetItemId) return;
    updateItem(libraryModal.targetItemId, {
      image: asset.image,
      title: asset.title,
    });
  };

  return (
    <div
      className={`rounded-2xl bg-[#15171d] border p-3.5 sm:p-4 space-y-4 transition ${
        hasError ? 'border-rose-500/80' : 'border-white/10'
      }`}
    >
      {/* Hidden single-file input for replacing any existing item's image */}
      <input
        ref={replaceInputRef}
        type="file"
        accept="image/*"
        onChange={handleReplaceImageFile}
        className="hidden"
      />

      {/* Status Banner */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-bold text-white flex flex-wrap items-center gap-2">
            <span>四周兴趣展示矩阵</span>
            <span
              className={`text-[11px] px-2 py-0.5 rounded-full font-mono-tech whitespace-nowrap ${
                validModuleCount >= 2
                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                  : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
              }`}
            >
              有效模块 {validModuleCount}/4（至少 2 个）
            </span>
          </h4>
        </div>
      </div>

      {/* Module Order & Quick Enable Row */}
      <div className="space-y-1.5">
        <div className="text-[11px] font-medium text-zinc-400">
          模块排版顺位（点击切换编辑，箭头调整位置）：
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
                      className={`w-2 h-2 rounded-full shrink-0 ${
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
          <button
            type="button"
            onClick={() =>
              updateModule(activeTab, { enabled: !currentModule.enabled })
            }
            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
              currentModule.enabled
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'bg-zinc-800 text-zinc-400 border border-white/10'
            }`}
          >
            {currentModule.enabled ? (
              <>
                <Eye className="w-3.5 h-3.5" />
                「{currentModule.label}」展示中
              </>
            ) : (
              <>
                <EyeOff className="w-3.5 h-3.5" />
                「{currentModule.label}」已隐藏
              </>
            )}
          </button>

          <div className="flex flex-wrap items-center gap-1.5">
            {currentModule.items.length > 0 && (
              <button
                type="button"
                onClick={clearCurrentModule}
                title="清空当前模块全部卡片"
                className="px-2 py-1.5 rounded-lg text-[11px] text-zinc-400 hover:text-rose-300 bg-white/5 hover:bg-rose-500/15 flex items-center gap-1 transition cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
                清空
              </button>
            )}
            <button
              type="button"
              onClick={openLibraryForAdd}
              className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-amber-400 hover:bg-amber-300 text-black flex items-center gap-1 shadow-sm transition cursor-pointer"
            >
              {activeTab === 'watch' ? (
                <>
                  <Film className="w-3.5 h-3.5" />
                  番剧素材库
                </>
              ) : activeTab === 'oshi' ? (
                <>
                  <UserRound className="w-3.5 h-3.5" />
                  角色素材库
                </>
              ) : activeTab === 'listen' ? (
                <>
                  <Disc3 className="w-3.5 h-3.5" />
                  音乐素材库
                </>
              ) : (
                <>
                  <Gamepad2 className="w-3.5 h-3.5" />
                  游戏素材库
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-sky-500 hover:bg-sky-400 text-white flex items-center gap-1 transition cursor-pointer"
            >
              <ImagePlus className="w-3.5 h-3.5" />
              本地上传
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

        {/* Cards List — Mobile-Friendly 2-row responsive card item + 1-click Image Replace */}
        {currentModule.items.length === 0 ? (
          <div className="py-6 px-3 text-center space-y-2.5">
            <p className="text-xs text-zinc-500">
              当前「{currentModule.label}」模块暂无卡片，可从在线素材库秒选或上传本地图片
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={openLibraryForAdd}
                className="px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-400 hover:bg-amber-300 text-black inline-flex items-center gap-1.5 transition cursor-pointer"
              >
                <Library className="w-3.5 h-3.5" />
                {activeTab === 'watch'
                  ? '打开番剧封面素材库'
                  : activeTab === 'oshi'
                    ? '打开二次元角色素材库'
                    : activeTab === 'listen'
                      ? '打开音乐 / 专辑素材库'
                      : '打开游戏封面 / 图标素材库'}
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white/8 hover:bg-white/14 text-zinc-200 border border-white/10 inline-flex items-center gap-1.5 transition cursor-pointer"
              >
                <ImagePlus className="w-3.5 h-3.5" />
                上传本地图片
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-2 sm:max-h-80 sm:overflow-y-auto sm:pr-1">
            {currentModule.items.map((item, idx) => (
              <div
                key={item.id}
                className={`p-2 rounded-xl border transition flex flex-col sm:flex-row sm:items-center gap-2 ${
                  item.enabled
                    ? 'bg-[#191c24] border-white/10'
                    : 'bg-[#14161c] border-white/5 opacity-55'
                }`}
              >
                {/* Row 1 (Mobile) / Left (Desktop): Check + Clickable Replaceable Thumbnail + Title Input */}
                <div className="flex items-center gap-2 flex-1 min-w-0">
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

                  {/* Clickable Thumbnail to Replace Image */}
                  <button
                    type="button"
                    onClick={() => triggerReplaceImage(item.id)}
                    title="点击更换此卡片图片"
                    className="relative w-10 h-10 rounded-lg bg-black/50 border border-white/15 hover:border-sky-400 shrink-0 overflow-hidden group cursor-pointer"
                  >
                    <MediaItemImage
                      key={item.image}
                      item={item}
                      frameRatio={1}
                      alignTop={currentModule.aspect === 'avatar'}
                      containPadding="p-0.5"
                    />
                    <span className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                      <Camera className="w-3.5 h-3.5 text-white" />
                    </span>
                  </button>

                  {/* Editable card title */}
                  <input
                    type="text"
                    value={item.title}
                    maxLength={22}
                    onChange={(e) => updateItem(item.id, { title: e.target.value })}
                    placeholder="卡片标题"
                    className="min-w-0 flex-1 bg-black/35 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-sky-400"
                  />
                </div>

                {/* Row 2 (Mobile) / Right (Desktop): Image and item controls */}
                <div className="flex items-center justify-end gap-1 pl-7 sm:pl-0 shrink-0">
                  <button
                    type="button"
                    onClick={() => openLibraryForReplace(item.id)}
                    title="从在线素材库替换此卡片"
                    className="px-2 py-1 rounded-md text-[11px] bg-amber-400/15 hover:bg-amber-400/25 text-amber-300 border border-amber-400/30 flex items-center gap-1 transition cursor-pointer whitespace-nowrap"
                  >
                    <Library className="w-2.5 h-2.5" />
                    库换
                  </button>

                  <button
                    type="button"
                    onClick={() => triggerReplaceImage(item.id)}
                    title="上传本地图片替换"
                    className="px-2 py-1 rounded-md text-[11px] bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-400/30 flex items-center gap-1 transition cursor-pointer whitespace-nowrap"
                  >
                    <RefreshCw className="w-2.5 h-2.5" />
                    换图
                  </button>

                  <button
                    type="button"
                    aria-haspopup="dialog"
                    onClick={() => setResizingItemId(item.id)}
                    className="px-2 py-1 rounded-md text-[11px] border border-white/10 text-zinc-400 hover:text-white transition shrink-0 cursor-pointer flex items-center gap-0.5 whitespace-nowrap"
                  >
                    <Maximize2 className="w-2.5 h-2.5" />
                    调整图片
                  </button>

                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveItem(idx, -1)}
                    className="p-1.5 rounded-md hover:bg-white/8 text-zinc-400 hover:text-white disabled:opacity-25 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === currentModule.items.length - 1}
                    onClick={() => moveItem(idx, 1)}
                    className="p-1.5 rounded-md hover:bg-white/8 text-zinc-400 hover:text-white disabled:opacity-25 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    className="p-1.5 rounded-md hover:bg-rose-500/15 text-zinc-500 hover:text-rose-400 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {resizingItem && (
        <MediaItemAdjustDialog
          key={resizingItem.id}
          item={resizingItem}
          aspect={currentModule.aspect}
          onClose={() => setResizingItemId(null)}
          onApply={(adjustment) => {
            updateItem(resizingItem.id, adjustment);
            setResizingItemId(null);
          }}
        />
      )}

      {/* Bangumi Asset Library Modal (Lazy-loaded to keep initial mobile JS lean) */}
      {libraryModal.open &&
        (libraryModal.mode === 'anime' || libraryModal.mode === 'character') && (
          <Suspense fallback={null}>
            <BgmAssetLibraryModal
              open
              mode={libraryModal.mode === 'character' ? 'character' : 'anime'}
              selectionMode={libraryModal.selectionMode}
              title={
                libraryModal.selectionMode === 'single'
                  ? libraryModal.mode === 'anime'
                    ? '从番剧素材库替换封面'
                    : '从角色素材库替换人物'
                  : libraryModal.mode === 'anime'
                    ? '番剧封面素材库（我看）'
                    : '二次元角色素材库（我推）'
              }
              existingImages={currentModule.items.map((i) => i.image)}
              onClose={() => setLibraryModal((prev) => ({ ...prev, open: false }))}
              onSelectSingle={handleLibraryReplaceSingle}
              onSelectMultiple={handleLibraryAddMultiple}
            />
          </Suspense>
        )}

      {/* Music & Game Asset Library Modal (Lazy-loaded) */}
      {libraryModal.open &&
        (libraryModal.mode === 'music' || libraryModal.mode === 'game') && (
          <Suspense fallback={null}>
            <MediaAssetLibraryModal
              open
              mode={libraryModal.mode === 'game' ? 'game' : 'music'}
              selectionMode={libraryModal.selectionMode}
              title={
                libraryModal.selectionMode === 'single'
                  ? libraryModal.mode === 'music'
                    ? '从音乐素材库替换封面'
                    : '从游戏素材库替换封面'
                  : libraryModal.mode === 'music'
                    ? '音乐 / 专辑封面素材库（我听）'
                    : '游戏封面 / 图标素材库（我玩）'
              }
              existingImages={currentModule.items.map((i) => i.image)}
              onClose={() => setLibraryModal((prev) => ({ ...prev, open: false }))}
              onSelectSingle={handleLibraryReplaceSingle}
              onSelectMultiple={handleLibraryAddMultiple}
            />
          </Suspense>
        )}
    </div>
  );
};
