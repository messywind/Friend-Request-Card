import { libraryResults, thumbnailProps } from '../utils/assetPreview';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Check,
  Disc3,
  Flame,
  Gamepad2,
  Loader2,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  GameAsset,
  GameSource,
  MusicAsset,
  hasCachedGameSearch,
  searchGames,
  searchItunesMusic,
} from '../utils/mediaSearchApi';
import { CURATED_GAME_ASSETS, CURATED_MUSIC_ASSETS } from '../data/mediaCurated';
import { SelectedBgmAsset } from './BgmAssetLibraryModal';

interface MediaAssetLibraryModalProps {
  open: boolean;
  mode: 'music' | 'game';
  selectionMode: 'multi' | 'single';
  title?: string;
  existingImages?: string[];
  onClose: () => void;
  onSelectSingle?: (asset: SelectedBgmAsset) => void;
  onSelectMultiple?: (assets: SelectedBgmAsset[]) => void;
}

const GAME_SOURCE_LABELS: Record<GameSource, string> = {
  'itunes-game': 'App Store',
  steam: 'Steam',
  'bgm-game': 'Bangumi',
};

export const MediaAssetLibraryModal: React.FC<MediaAssetLibraryModalProps> = ({
  open,
  mode,
  selectionMode,
  title,
  existingImages = [],
  onClose,
  onSelectSingle,
  onSelectMultiple,
}) => {
  const [composing, setComposing] = useState(false);
  const [query, setQuery] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState('');
  const [musicCountry, setMusicCountry] = useState<'jp' | 'cn'>('jp');

  const [musicResults, setMusicResults] = useState<MusicAsset[]>([]);
  const [gameResults, setGameResults] = useState<GameAsset[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [staged, setStaged] = useState<Map<string, SelectedBgmAsset>>(new Map());
  const abortRef = useRef<AbortController | null>(null);
  const searchTimer = useRef<number | undefined>(undefined);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const existingSet = useMemo(() => new Set(existingImages), [existingImages]);

  useEffect(() => {
    if (!open) return;
    setComposing(false);
    setQuery('');
    setSubmittedQuery('');
    setMusicResults([]);
    setGameResults([]);
    setErrorMsg(null);
    setStaged(new Map());
    const timer = setTimeout(() => inputRef.current?.focus(), 80);
    return () => clearTimeout(timer);
  }, [open, mode]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const runSearch = async (kw: string) => {
    clearTimeout(searchTimer.current);
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setErrorMsg(null);
    if (mode === 'game') {
      setGameResults([]);
      setSubmittedQuery(kw);
    }

    try {
      if (mode === 'music') {
        const items = await searchItunesMusic(kw, {
          country: musicCountry,
          limit: 24,
          signal: controller.signal,
        });
        if (!controller.signal.aborted) {
          setMusicResults(items);
          setSubmittedQuery(kw);
        }
      } else {
        const failed = await searchGames(kw, controller.signal, (items) => {
          setGameResults((current) => [...current, ...items]);
        });
        if (failed) {
          setErrorMsg(failed === 3 ? '三个游戏来源暂时都无法搜索' : '部分游戏来源暂时无法搜索');
        }
      }
    } catch (err) {
      if (controller.signal.aborted) return;
      setErrorMsg(
        err instanceof Error ? err.message : '检索失败，请检查网络或稍后重试'
      );
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  };

  useEffect(() => {
    if (!open) return;
    setSubmittedQuery('');
    setLoading(false);
    setErrorMsg(null);
    if (composing) return;
    const trimmed = query.trim();
    if (!trimmed) {
      abortRef.current?.abort();
      setMusicResults([]);
      setGameResults([]);
      setErrorMsg(null);
      setLoading(false);
      return;
    }

    const warm = mode === 'music'
      ? searchItunesMusic.has(trimmed, { country: musicCountry, limit: 24 })
      : hasCachedGameSearch(trimmed);
    const timer = searchTimer.current = window.setTimeout(() => {
      void runSearch(trimmed);
    }, warm ? 0 : mode === 'game' ? 200 : 260);
    return () => { clearTimeout(timer); abortRef.current?.abort(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [composing, query, mode, musicCountry, open]);

  if (!open) return null;

  const toggleAsset = (asset: SelectedBgmAsset) => {
    if (selectionMode === 'single') {
      onSelectSingle?.(asset);
      onClose();
      return;
    }

    setStaged((prev) => {
      const next = new Map(prev);
      if (next.has(asset.image)) {
        next.delete(asset.image);
      } else {
        next.set(asset.image, asset);
      }
      return next;
    });
  };

  const handleConfirmMulti = () => {
    if (staged.size === 0) return;
    onSelectMultiple?.(Array.from(staged.values()));
    onClose();
  };

  const showingCurated = !query.trim();
  const displayedMusic = libraryResults(CURATED_MUSIC_ASSETS, submittedQuery && submittedQuery === query.trim() ? musicResults : [], query, a => [a.title, a.subtitle, ...(a.aliases || [])]);
  const displayedGames = libraryResults(CURATED_GAME_ASSETS, submittedQuery && submittedQuery === query.trim() ? gameResults : [], query, a => [a.title, a.subtitle, ...(a.aliases || [])]);
  const gamesLoadingWithResults = mode === 'game' && loading && displayedGames.length > 0;

  const modalTitle =
    title ||
    (mode === 'music' ? '音乐 / 专辑封面素材库' : '游戏封面 / 图标素材库');

  const placeholderText =
    mode === 'music'
      ? '搜歌手、乐队或专辑（如：MyGO、YOASOBI、周杰伦）...'
      : '搜索游戏（如：原神、空洞骑士）';

  return createPortal(
    <div
      data-modal-root="true"
      data-no-swipe="true"
      className="fixed inset-0 z-[100] w-screen h-[100dvh] bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-full sm:max-w-4xl h-[88dvh] sm:h-[85vh] max-h-[88dvh] flex flex-col rounded-t-2xl sm:rounded-2xl bg-[#12151e] border-t sm:border border-white/14 shadow-[0_24px_80px_rgba(0,0,0,0.85)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="shrink-0 px-3.5 sm:px-5 py-2.5 sm:py-3.5 border-b border-white/10 flex items-center justify-between gap-2.5 bg-[#161a26]">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-amber-400/15 border border-amber-400/35 text-amber-300 flex items-center justify-center shrink-0">
              {mode === 'music' ? (
                <Disc3 className="w-4 h-4" />
              ) : (
                <Gamepad2 className="w-4 h-4" />
              )}
            </span>
            <div className="min-w-0">
              <h3 className="text-sm font-black text-white truncate">
                {modalTitle}
              </h3>
              <p className="text-[11px] text-zinc-400 truncate hidden sm:block">
                {mode === 'music'
                  ? '本地热门秒开 + iTunes 高清专辑封面检索'
                  : '同时搜索 App Store、Steam 和 Bangumi'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭素材库"
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/18 text-zinc-200 hover:text-white flex items-center justify-center transition cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search Bar */}
        <div className="shrink-0 px-3.5 sm:px-5 py-2.5 sm:py-3 border-b border-white/8 space-y-2 bg-[#10131c]">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!loading && !composing && query.trim()) void runSearch(query.trim());
            }}
            className="relative flex items-center gap-2"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onCompositionStart={() => setComposing(true)}
                onCompositionEnd={e => { setComposing(false); setQuery(e.currentTarget.value); }}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={placeholderText}
                className="w-full min-w-0 rounded-xl bg-[#181c28] border border-white/12 pl-9 pr-8 py-2 text-xs sm:text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-amber-400 transition"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded text-zinc-400 hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-400 hover:bg-amber-300 disabled:opacity-45 text-black transition cursor-pointer shrink-0"
            >
              搜索
            </button>
          </form>

          {/* Sub-tabs */}
          {mode === 'music' && (
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1 bg-black/35 p-0.5 rounded-xl border border-white/8">
                <button
                  type="button"
                  onClick={() => setMusicCountry('jp')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                    musicCountry === 'jp'
                      ? 'bg-sky-500 text-white shadow-sm'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  日区 / ACG (JP)
                </button>
                <button
                  type="button"
                  onClick={() => setMusicCountry('cn')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                    musicCountry === 'cn'
                      ? 'bg-sky-500 text-white shadow-sm'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  国区 / 华语 (CN)
                </button>
              </div>
              <span className="text-[11px] text-zinc-500 hidden sm:inline">
                搜不到可切换 JP / CN 曲库重试
              </span>
            </div>
          )}
        </div>

        {/* Main Content Grid */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3 sm:p-5 space-y-3">
          {showingCurated && (
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
              <Flame className="w-3.5 h-3.5" />
              <span>
                {mode === 'music'
                  ? '二次元热门乐队 / 歌手精选池（也可上方搜索全网歌手与专辑）'
                  : '热门游戏素材'}
              </span>
            </div>
          )}

          {loading && !gamesLoadingWithResults && (
            <div className="py-16 flex flex-col items-center justify-center gap-2.5 text-zinc-400">
              <Loader2 className="w-6 h-6 animate-spin text-amber-400" />
              <span className="text-xs">正在检索高清封面素材...</span>
            </div>
          )}
          {mode === 'music' ? (
            displayedMusic.length === 0 ? (
              !loading && !errorMsg && submittedQuery &&
              <div className="py-14 text-center text-xs text-zinc-400">
                未找到「{submittedQuery}」相关专辑，建议切换 JP / CN 曲库或尝试日文/英文名
              </div>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2 sm:gap-3">
                {displayedMusic.map((item) => {
                  const isSelected = staged.has(item.image);
                  const isExisting = existingSet.has(item.image);
                  return (
                    <button
                      key={`${item.id}-${item.image}`}
                      type="button"
                      onClick={() =>
                        toggleAsset({
                          title: item.title,
                          image: item.image,
                          sourceId: item.id,
                        })
                      }
                      className={`group text-left rounded-xl overflow-hidden border transition cursor-pointer bg-[#181c26] flex flex-col ${
                        isSelected
                          ? 'border-amber-400 ring-2 ring-amber-400/40'
                          : isExisting
                            ? 'border-emerald-400/45 opacity-85'
                            : 'border-white/10 hover:border-sky-400/70'
                      }`}
                    >
                      <div className="relative aspect-square w-full bg-black/50 overflow-hidden">
                        <img
                          {...thumbnailProps(item)}
                          alt={item.title}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                        />
                        {isSelected && (
                          <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-amber-400 text-black flex items-center justify-center shadow-md">
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                          </span>
                        )}
                        {!isSelected && isExisting && (
                          <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded bg-emerald-500/90 text-white text-[10px] font-bold">
                            已添加
                          </span>
                        )}
                      </div>
                      <div className="p-2 min-w-0">
                        <div className="text-[11px] sm:text-xs font-bold text-white truncate">
                          {item.title}
                        </div>
                        {item.subtitle && (
                          <div className="text-[10px] text-zinc-400 truncate mt-0.5">
                            {item.subtitle}
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )
          ) : displayedGames.length === 0 ? (
            !loading && !errorMsg && submittedQuery &&
            <div className="py-14 text-center text-xs text-zinc-400">
              未找到「{submittedQuery}」相关游戏，试试游戏全名或英文名
            </div>
          ) : (
            <div className="grid grid-cols-6 sm:grid-cols-12 gap-2 sm:gap-3">
              {displayedGames.map((item) => {
                const isSelected = staged.has(item.image);
                const isExisting = existingSet.has(item.image);
                const isSteamBanner = item.source === 'steam';
                return (
                  <button
                    key={`${item.source}-${item.id}-${item.image}`}
                    type="button"
                    onClick={() =>
                      toggleAsset({
                        title: item.title,
                        image: item.image,
                        sourceId: item.id,
                      })
                    }
                    className={`group text-left rounded-xl overflow-hidden border transition cursor-pointer bg-[#181c26] flex flex-col ${
                      isSteamBanner
                        ? 'col-span-3 sm:col-span-4'
                        : 'col-span-2 sm:col-span-3'
                    } ${
                      isSelected
                        ? 'border-amber-400 ring-2 ring-amber-400/40'
                        : isExisting
                          ? 'border-emerald-400/45 opacity-85'
                          : 'border-white/10 hover:border-sky-400/70'
                    }`}
                  >
                    <div
                      className={`relative w-full bg-black/50 overflow-hidden ${
                        isSteamBanner ? 'aspect-[460/215]' : 'aspect-square'
                      }`}
                    >
                      <img
                        {...thumbnailProps(item)}
                        alt={item.title}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                      {isSelected && (
                        <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-amber-400 text-black flex items-center justify-center shadow-md">
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </span>
                      )}
                      {!isSelected && isExisting && (
                        <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded bg-emerald-500/90 text-white text-[10px] font-bold">
                          已添加
                        </span>
                      )}
                      {item.score && item.score > 0 ? (
                        <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/70 text-amber-300 text-[10px] font-mono-tech font-bold">
                          ★ {item.score}
                        </span>
                      ) : null}
                      <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/80 text-white text-[10px] font-semibold">
                        {GAME_SOURCE_LABELS[item.source]}
                      </span>
                    </div>
                    <div className="p-2 min-w-0">
                      <div className="text-[11px] sm:text-xs font-bold text-white truncate">
                        {item.title}
                      </div>
                      <div className="text-[10px] text-zinc-400 truncate mt-0.5">
                        {item.subtitle}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
          {gamesLoadingWithResults && (
            <div role="status" className="flex items-center justify-center gap-1.5 py-2 text-xs text-zinc-400">
              <Loader2 className="size-3.5 animate-spin text-amber-400" />
              正在检索其他来源
            </div>
          )}
          {errorMsg && (
            <div className="flex items-center justify-center gap-2 py-3">
              <p className="text-xs text-rose-300">{errorMsg}</p>
              <button
                type="button"
                onClick={() => query.trim() && void runSearch(query.trim())}
                className="px-3 py-1.5 rounded-lg text-xs font-bold bg-white/10 hover:bg-white/15 text-white cursor-pointer shrink-0"
              >
                重试
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="shrink-0 px-3.5 sm:px-5 py-2.5 pb-[calc(0.65rem+env(safe-area-inset-bottom))] sm:py-3 border-t border-white/10 bg-[#141824] flex items-center justify-between gap-2">
          <div className="text-xs text-zinc-400 flex items-center gap-1.5 min-w-0 truncate">
            <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            {selectionMode === 'single' ? (
              <span className="truncate">点击卡片直接替换</span>
            ) : staged.size > 0 ? (
              <span className="text-amber-300 font-bold truncate">
                已选 {staged.size} 项
              </span>
            ) : (
              <span className="truncate">点击卡片可多选添加</span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-white/8 hover:bg-white/14 text-zinc-200 transition cursor-pointer"
            >
              取消
            </button>
            {selectionMode === 'multi' && (
              <button
                type="button"
                disabled={staged.size === 0}
                onClick={handleConfirmMulti}
                className="px-3.5 sm:px-4 py-1.5 rounded-xl text-xs font-black bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-black transition cursor-pointer"
              >
                确认添加 ({staged.size})
              </button>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
