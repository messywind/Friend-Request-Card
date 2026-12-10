import { libraryResults, thumbnailProps } from '../utils/assetPreview';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  Check,
  Film,
  Flame,
  Loader2,
  Search,
  Sparkles,
  UserRound,
  X,
} from 'lucide-react';
import {
  BgmAnimeAsset,
  BgmCharacterAsset,
  fetchBgmSubjectCharacters,
  searchBgmAnime,
  searchBgmCharacters,
} from '../utils/bgmApi';
import { CURATED_BGM_ANIME, CURATED_BGM_CHARACTERS } from '../data/bgmCurated';

export interface SelectedBgmAsset {
  title: string;
  image: string;
  sourceId: number;
}

interface BgmAssetLibraryModalProps {
  open: boolean;
  mode: 'anime' | 'character';
  selectionMode: 'multi' | 'single';
  title?: string;
  existingImages?: string[];
  onClose: () => void;
  onSelectSingle?: (asset: SelectedBgmAsset) => void;
  onSelectMultiple?: (assets: SelectedBgmAsset[]) => void;
}

type CharacterTab = 'direct' | 'byAnime';

export const BgmAssetLibraryModal: React.FC<BgmAssetLibraryModalProps> = ({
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
  const [charTab, setCharTab] = useState<CharacterTab>('direct');

  // Search results state
  const [animeResults, setAnimeResults] = useState<BgmAnimeAsset[]>([]);
  const [charResults, setCharResults] = useState<BgmCharacterAsset[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // "By Anime -> Characters" drilldown state
  const [selectedAnimeForChars, setSelectedAnimeForChars] =
    useState<BgmAnimeAsset | null>(null);
  const [subjectChars, setSubjectChars] = useState<BgmCharacterAsset[]>([]);
  const [loadingSubjectChars, setLoadingSubjectChars] = useState(false);

  // Multi-selection staging map keyed by image URL
  const [staged, setStaged] = useState<Map<string, SelectedBgmAsset>>(new Map());
  const abortRef = useRef<AbortController | null>(null);
  const castAbortRef = useRef<AbortController | null>(null);
  const searchTimer = useRef<number | undefined>(undefined);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const existingSet = useMemo(() => new Set(existingImages), [existingImages]);

  const leaveCast = () => {
    castAbortRef.current?.abort();
    setLoadingSubjectChars(false);
    setSelectedAnimeForChars(null);
  };

  // Reset modal internal state when opened or mode changes
  useEffect(() => {
    if (!open) return;
    setComposing(false);
    setQuery('');
    setSubmittedQuery('');
    setCharTab('direct');
    setAnimeResults([]);
    setCharResults([]);
    setTotal(0);
    setOffset(0);
    setErrorMsg(null);
    leaveCast();
    setSubjectChars([]);
    setStaged(new Map());
    const timer = setTimeout(() => inputRef.current?.focus(), 80);
    return () => { clearTimeout(timer); abortRef.current?.abort(); castAbortRef.current?.abort(); };
  }, [open, mode]);

  // ESC to close
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const isAnimeSearchContext =
    mode === 'anime' || (mode === 'character' && charTab === 'byAnime');

  // Debounced search when user types
  useEffect(() => {
    if (!open) return;
    setSubmittedQuery('');
    setLoading(false);
    setErrorMsg(null);
    if (composing) return;
    const trimmed = query.trim();
    if (!trimmed) {
      abortRef.current?.abort();
      setAnimeResults([]);
      setCharResults([]);
      setTotal(0);
      setOffset(0);
      setErrorMsg(null);
      return;
    }

    setLoadingMore(false);
    const warm = (isAnimeSearchContext ? searchBgmAnime : searchBgmCharacters).has(trimmed, { limit: 24, offset: 0 });
    const timer = searchTimer.current = window.setTimeout(() => {
      void runSearch(trimmed, 0, false);
    }, warm ? 0 : 260);

    return () => { clearTimeout(timer); abortRef.current?.abort(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [composing, query, charTab, mode, open]);

  const runSearch = async (kw: string, nextOffset: number, append: boolean) => {
    clearTimeout(searchTimer.current);
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    if (append) {
      setLoadingMore(true);
    } else {
      setLoading(true);
      setErrorMsg(null);
    }

    try {
      if (isAnimeSearchContext) {
        const res = await searchBgmAnime(kw, {
          limit: 24,
          offset: nextOffset,
          signal: controller.signal,
        });
        setSubmittedQuery(kw);
        setTotal(res.total);
        setOffset(res.nextOffset);
        setAnimeResults((prev) =>
          append ? [...prev, ...res.items] : res.items
        );
      } else {
        const res = await searchBgmCharacters(kw, {
          limit: 24,
          offset: nextOffset,
          signal: controller.signal,
        });
        setSubmittedQuery(kw);
        setTotal(res.total);
        setOffset(res.nextOffset);
        setCharResults((prev) =>
          append ? [...prev, ...res.items] : res.items
        );
      }
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') return;
      setErrorMsg(
        err instanceof Error ? err.message : '素材库检索失败，请稍后重试'
      );
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
        setLoadingMore(false);
      }
    }
  };

  const handleOpenAnimeCast = async (anime: BgmAnimeAsset) => {
    castAbortRef.current?.abort();
    const controller = new AbortController();
    castAbortRef.current = controller;
    setSelectedAnimeForChars(anime);
    setSubjectChars([]);
    setLoadingSubjectChars(true);
    setErrorMsg(null);
    try {
      const chars = await fetchBgmSubjectCharacters(anime.id, anime.title, controller.signal);
      if (controller.signal.aborted) return;
      setSubjectChars(chars);
    } catch (err) {
      if (controller.signal.aborted) return;
      setErrorMsg(
        err instanceof Error ? err.message : '获取番剧角色失败，请稍后重试'
      );
    } finally {
      if (!controller.signal.aborted) setLoadingSubjectChars(false);
    }
  };

  const handlePickAsset = (asset: SelectedBgmAsset) => {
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
    const items = Array.from(staged.values());
    if (items.length === 0) return;
    onSelectMultiple?.(items);
    onClose();
  };

  if (!open) return null;

  const displayedAnime = libraryResults(CURATED_BGM_ANIME, submittedQuery === query.trim() && submittedQuery ? animeResults : [], query, a => [a.title, a.jpTitle, ...(a.aliases || [])]);
  const displayedChars = libraryResults(CURATED_BGM_CHARACTERS, submittedQuery === query.trim() && submittedQuery ? charResults : [], query, a => [a.name, a.jpName, a.workTitle, ...(a.aliases || [])]);
  const canLoadMore =
    Boolean(submittedQuery) && submittedQuery === query.trim() &&
    !loading &&
    !loadingMore &&
    offset > 0 && offset < total;

  const modalHeading =
    title ||
    (mode === 'anime' ? '番剧封面素材库' : '二次元角色素材库');

  return createPortal(
    <div
      data-modal-root="true"
      data-no-swipe="true"
      className="fixed inset-0 z-[100] w-screen h-[100dvh] bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center sm:p-5"
      onClick={onClose}
    >
      <div
        className="w-full max-w-full sm:max-w-4xl h-[88dvh] sm:h-[85vh] max-h-[88dvh] rounded-t-2xl sm:rounded-2xl bg-[#12151e] border-t sm:border border-white/15 shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="shrink-0 px-3.5 sm:px-5 py-2.5 sm:py-3.5 border-b border-white/10 flex items-center justify-between gap-2.5 bg-[#161a25]">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-sky-500/18 border border-sky-400/35 text-sky-300 flex items-center justify-center shrink-0">
              {mode === 'anime' ? (
                <Film className="w-4 h-4" />
              ) : (
                <UserRound className="w-4 h-4" />
              )}
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-black text-white truncate">
                {modalHeading}
              </h3>
              <p className="text-[11px] text-zinc-400 truncate hidden sm:block">
                {selectionMode === 'multi'
                  ? '精选热门榜秒开 · 支持中文/日文/简称实时检索，可多选批量添加'
                  : '点击任意素材即可直接应用 · 支持全库实时搜索'}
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

        {/* Search & Sub-Tabs Bar */}
        <div className="shrink-0 px-3.5 sm:px-5 py-2.5 sm:py-3 border-b border-white/8 space-y-2 bg-[#10131b]">
          {mode === 'character' && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setCharTab('direct');
                  leaveCast();
                  setQuery('');
                  setSubmittedQuery('');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                  charTab === 'direct'
                    ? 'bg-sky-500 text-white shadow-sm'
                    : 'bg-white/6 text-zinc-400 hover:text-white'
                }`}
              >
                <UserRound className="w-3.5 h-3.5" />
                搜角色 / 热门角色
              </button>
              <button
                type="button"
                onClick={() => {
                  setCharTab('byAnime');
                  leaveCast();
                  setQuery('');
                  setSubmittedQuery('');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                  charTab === 'byAnime'
                    ? 'bg-sky-500 text-white shadow-sm'
                    : 'bg-white/6 text-zinc-400 hover:text-white'
                }`}
              >
                <Film className="w-3.5 h-3.5" />
                按番剧挑角色
              </button>
            </div>
          )}

          {!(mode === 'character' && charTab === 'byAnime' && selectedAnimeForChars) && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!composing && query.trim()) void runSearch(query.trim(), 0, false);
              }}
              className="flex items-center gap-2"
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
                  placeholder={
                    isAnimeSearchContext
                      ? '搜番剧名或简称（如：MyGO、芙莉莲、咒回）...'
                      : '搜角色名或外号（如：芙宁娜、流萤、爱音、波奇）...'
                  }
                  className="w-full min-w-0 rounded-xl bg-[#181c28] border border-white/12 pl-9 pr-8 py-2 text-xs sm:text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-sky-400"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <button
                type="submit"
                disabled={loading || !query.trim()}
                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-sky-500 hover:bg-sky-400 disabled:opacity-45 text-white transition cursor-pointer shrink-0 flex items-center gap-1.5"
              >
                {loading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Search className="w-3.5 h-3.5" />
                )}
                搜索
              </button>
            </form>
          )}

          {/* Drilldown breadcrumb when viewing cast of a specific anime */}
          {mode === 'character' && charTab === 'byAnime' && selectedAnimeForChars && (
            <div className="flex items-center justify-between gap-2 rounded-xl bg-sky-500/12 border border-sky-400/30 px-3 py-2">
              <div className="flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={() => {
                    leaveCast();
                    setSubjectChars([]);
                    setErrorMsg(null);
                  }}
                  className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/18 text-xs font-bold text-white flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  返回选番
                </button>
                <span className="text-xs font-bold text-sky-200 truncate">
                  《{selectedAnimeForChars.title}》登场角色
                </span>
              </div>
              <span className="text-[11px] text-sky-300/80 shrink-0">
                共 {subjectChars.length} 位角色
              </span>
            </div>
          )}
        </div>

        {/* Body Grid */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3 sm:p-5 space-y-3">
          {errorMsg && (
            <div className="rounded-xl bg-rose-500/15 border border-rose-500/40 px-3.5 py-2.5 text-xs text-rose-200">
              {errorMsg}
            </div>
          )}

          {/* Section label */}
          {!selectedAnimeForChars && (
            <div className="flex items-center justify-between gap-2 text-xs text-zinc-400">
              <span className="inline-flex items-center gap-1.5 font-semibold text-zinc-200">
                {submittedQuery ? (
                  <>
                    <Sparkles className="w-3.5 h-3.5 text-sky-400" />
                    「{submittedQuery}」实时检索结果（约 {total} 条）
                  </>
                ) : (
                  <>
                    <Flame className="w-3.5 h-3.5 text-amber-400" />
                    {isAnimeSearchContext
                      ? mode === 'character'
                        ? '精选热门番剧（点击任意番剧展开该番角色）'
                        : '精选热门番剧榜（秒开点选，或上方输入搜全库）'
                      : '精选人气二次元角色榜（秒开点选，或上方输入搜全库）'}
                  </>
                )}
              </span>
            </div>
          )}

          {/* Loading Skeleton */}
          {(loading || loadingSubjectChars) && (
            <div className="py-16 flex flex-col items-center justify-center gap-2 text-zinc-400">
              <Loader2 className="w-6 h-6 animate-spin text-sky-400" />
              <span className="text-xs">正在从 Bangumi 素材库加载...</span>
            </div>
          )}

          {/* VIEW 1: Anime Grid (for Watch mode OR Character->byAnime step 1) */}
          {isAnimeSearchContext && !selectedAnimeForChars && (
            <>
              {displayedAnime.length === 0 ? (
                <div className="py-14 text-center text-xs text-zinc-500">
                  没有找到匹配的番剧，换个关键词试试看吧
                </div>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2 sm:gap-3">
                  {displayedAnime.map((anime) => {
                    const isExisting =
                      mode === 'anime' && existingSet.has(anime.image);
                    const isStaged =
                      mode === 'anime' && staged.has(anime.image);

                    return (
                      <button
                        key={anime.id}
                        type="button"
                        onClick={() => {
                          if (mode === 'character') {
                            void handleOpenAnimeCast(anime);
                          } else {
                            handlePickAsset({
                              title: anime.title.slice(0, 22),
                              image: anime.image,
                              sourceId: anime.id,
                            });
                          }
                        }}
                        className={`group text-left rounded-xl p-1.5 border transition cursor-pointer flex flex-col ${
                          isStaged
                            ? 'bg-sky-500/20 border-sky-400 ring-1 ring-sky-400/50'
                            : isExisting
                              ? 'bg-emerald-500/10 border-emerald-500/40'
                              : 'bg-[#181c27] border-white/8 hover:border-sky-400/60 hover:bg-[#1e2333]'
                        }`}
                      >
                        <div className="relative w-full aspect-[3/4] rounded-lg overflow-hidden bg-black/40">
                          <img
                            {...thumbnailProps(anime)}
                            alt={anime.title}
                            loading="lazy"
                            className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                          />
                          {anime.score > 0 && (
                            <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/70 backdrop-blur-sm text-[10px] font-mono-tech font-bold text-amber-300">
                              ★ {anime.score}
                            </span>
                          )}
                          {isStaged && (
                            <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-sky-500 text-white flex items-center justify-center shadow">
                              <Check className="w-3.5 h-3.5" />
                            </span>
                          )}
                          {!isStaged && isExisting && (
                            <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded bg-emerald-600/90 text-[9px] font-bold text-white">
                              已有
                            </span>
                          )}
                          {mode === 'character' && (
                            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-2 py-1.5 text-[10px] font-bold text-sky-300 opacity-0 group-hover:opacity-100 transition">
                              查看该番角色 →
                            </span>
                          )}
                        </div>
                        <div className="mt-1.5 px-0.5 space-y-0.5">
                          <div
                            className="text-[11px] font-bold text-zinc-100 line-clamp-2 leading-snug"
                            title={anime.title}
                          >
                            {anime.title}
                          </div>
                          {anime.year && (
                            <div className="text-[10px] font-mono-tech text-zinc-500">
                              {anime.year}
                            </div>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {/* VIEW 2: Character Grid (Direct search/curated OR Subject Cast drilldown) */}
          {!loadingSubjectChars &&
            mode === 'character' &&
            (charTab === 'direct' || Boolean(selectedAnimeForChars)) && (
              <>
                {(selectedAnimeForChars ? subjectChars : displayedChars)
                  .length === 0 ? (
                  <div className="py-14 text-center text-xs text-zinc-500">
                    {selectedAnimeForChars
                      ? '该番剧暂无带头像的角色数据'
                      : '没有找到匹配的角色，可以试试「按番剧挑角色」或换个名字'}
                  </div>
                ) : (
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2 sm:gap-3">
                    {(selectedAnimeForChars ? subjectChars : displayedChars).map(
                      (ch) => {
                        const isExisting = existingSet.has(ch.image);
                        const isStaged = staged.has(ch.image);

                        return (
                          <button
                            key={`${ch.id}-${ch.image}`}
                            type="button"
                            onClick={() =>
                              handlePickAsset({
                                title: ch.name.slice(0, 22),
                                image: ch.image,
                                sourceId: ch.id,
                              })
                            }
                            className={`group text-left rounded-xl p-1.5 border transition cursor-pointer flex flex-col ${
                              isStaged
                                ? 'bg-sky-500/20 border-sky-400 ring-1 ring-sky-400/50'
                                : isExisting
                                  ? 'bg-emerald-500/10 border-emerald-500/40'
                                  : 'bg-[#181c27] border-white/8 hover:border-sky-400/60 hover:bg-[#1e2333]'
                            }`}
                          >
                            <div className="relative w-full aspect-square rounded-lg overflow-hidden bg-black/40">
                              <img
                                {...thumbnailProps(ch)}
                                alt={ch.name}
                                loading="lazy"
                                className="w-full h-full object-cover object-top group-hover:scale-105 transition duration-300"
                              />
                              {ch.relation && (
                                <span
                                  className={`absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded text-[9px] font-bold ${
                                    ch.relation === '主角'
                                      ? 'bg-amber-400 text-black'
                                      : 'bg-black/70 text-zinc-200'
                                  }`}
                                >
                                  {ch.relation}
                                </span>
                              )}
                              {isStaged && (
                                <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-sky-500 text-white flex items-center justify-center shadow">
                                  <Check className="w-3.5 h-3.5" />
                                </span>
                              )}
                              {!isStaged && isExisting && (
                                <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded bg-emerald-600/90 text-[9px] font-bold text-white">
                                  已有
                                </span>
                              )}
                            </div>
                            <div className="mt-1.5 px-0.5 space-y-0.5">
                              <div
                                className="text-[11px] font-bold text-zinc-100 line-clamp-1"
                                title={ch.name}
                              >
                                {ch.name}
                              </div>
                              {(ch.workTitle || (ch.jpName && ch.jpName !== ch.name)) && (
                                <div
                                  className="text-[10px] text-zinc-500 line-clamp-1"
                                  title={ch.workTitle || ch.jpName}
                                >
                                  {ch.workTitle || ch.jpName}
                                </div>
                              )}
                            </div>
                          </button>
                        );
                      }
                    )}
                  </div>
                )}
              </>
            )}

          {/* Load More Pagination */}
          {canLoadMore && !selectedAnimeForChars && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                disabled={loadingMore}
                onClick={() => void runSearch(submittedQuery, offset, true)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-white/8 hover:bg-white/14 text-zinc-200 border border-white/12 flex items-center gap-1.5 transition cursor-pointer"
              >
                {loadingMore && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                加载更多结果
              </button>
            </div>
          )}
        </div>

        {/* Footer Bar */}
        <div className="shrink-0 px-3.5 sm:px-5 py-2.5 pb-[calc(0.65rem+env(safe-area-inset-bottom))] sm:py-3 border-t border-white/10 bg-[#161a25] flex items-center justify-between gap-2">
          <span className="text-xs text-zinc-400 truncate">
            {selectionMode === 'single' ? (
              '点击卡片直接替换'
            ) : staged.size > 0 ? (
              <span className="text-sky-300 font-bold">已选 {staged.size} 项</span>
            ) : (
              '点击卡片可多选批量添加'
            )}
          </span>

          <div className="flex items-center gap-2 shrink-0">
            {selectionMode === 'multi' && staged.size > 0 && (
              <button
                type="button"
                onClick={() => setStaged(new Map())}
                className="px-2.5 py-1.5 rounded-lg text-xs text-zinc-400 hover:text-white bg-white/6 hover:bg-white/12 transition cursor-pointer"
              >
                清空
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white/8 hover:bg-white/14 text-zinc-200 transition cursor-pointer"
            >
              取消
            </button>
            {selectionMode === 'multi' && (
              <button
                type="button"
                disabled={staged.size === 0}
                onClick={handleConfirmMulti}
                className="px-3.5 sm:px-4 py-1.5 rounded-xl text-xs font-black bg-sky-500 hover:bg-sky-400 disabled:opacity-40 text-white shadow-sm transition cursor-pointer"
              >
                加入模块{staged.size > 0 ? ` (${staged.size})` : ''}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
