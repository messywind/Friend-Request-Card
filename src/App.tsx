import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { loadCard, saveCard, importLegacyImages, releaseRemovedImages } from './utils/storage';
import { createPortal, flushSync } from 'react-dom';
import {
  AlertCircle,
  CheckCircle2,
  Columns2,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  Github,
  GripVertical,
  Loader2,
  Maximize2,
  Minimize2,
  Monitor,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  Smartphone,
  Users,
  X,
} from 'lucide-react';
import { ContactInfo, FriendCardState } from './types/card';
import { createInitialState, THEME_METAS } from './data/presets';
import { validateCardState } from './utils/validation';
import { trackCardExport } from './utils/analytics';
import { EditorPanel } from './components/EditorPanel';
import { CardCanvas } from './components/CardCanvas';
import { BrandLogo } from './components/BrandLogo';
import { ScaledPreviewStage } from './components/ScaledPreviewStage';
import { GroupQrModal } from './components/GroupQrModal';

const STORAGE_KEY = 'acg_friend_request_card_v3';
const SPLIT_WIDTH_KEY = 'acg_friend_card_split_width';
const DEFAULT_LEFT_WIDTH = 500;
const MIN_LEFT_WIDTH = 350;

type DesktopViewMode = 'split' | 'form' | 'canvas';

function migrateLoadedState(raw: unknown): FriendCardState | null {
  if (!raw || typeof raw !== 'object') return null;
  const parsed = raw as FriendCardState & {
    contact?: Partial<ContactInfo> & {
      platform?: string;
      account?: string;
      secondAccount?: string;
    };
  };
  if (!parsed.modules || !parsed.ips) return null;

  if (parsed.gender !== '男' && parsed.gender !== '女') {
    parsed.gender = '男';
  }
  if (typeof parsed.showCnPrefix !== 'boolean') {
    parsed.showCnPrefix = false;
  }
  if (!Array.isArray(parsed.photos)) {
    parsed.photos = [];
  }
  if (!Array.isArray(parsed.bottomOrder)) {
    parsed.bottomOrder = ['photos', 'thunder', 'supplement', 'contact'];
  } else if (!parsed.bottomOrder.includes('photos')) {
    parsed.bottomOrder = ['photos', ...parsed.bottomOrder];
  }

  // Clean up deprecated local `/presets/*` image URLs from older saved states
  if (typeof parsed.avatar === 'string' && parsed.avatar.startsWith('/presets/')) {
    parsed.avatar = '';
  }
  parsed.photos = parsed.photos.filter(
    (p) => p && typeof p.image === 'string' && !p.image.startsWith('/presets/')
  );
  (['watch', 'listen', 'oshi', 'play'] as const).forEach((key) => {
    const mod = parsed.modules[key];
    if (mod && Array.isArray(mod.items)) {
      mod.items = mod.items.filter(
        (it) => it && typeof it.image === 'string' && !it.image.startsWith('/presets/')
      );
    }
  });

  // Migrate legacy module subtitle "ANIME & ESPORTS" -> "ANIME"
  if (
    parsed.modules.watch &&
    (parsed.modules.watch.enLabel === 'ANIME & ESPORTS' ||
      parsed.modules.watch.enLabel === 'ANIME & ESPRTS // WATCH')
  ) {
    parsed.modules.watch.enLabel = 'ANIME';
  }

  // Migrate legacy contact schema -> { qq, wechat, note, qrCode }
  const c = parsed.contact || {};
  let qq = typeof c.qq === 'string' ? c.qq : '';
  let wechat = typeof c.wechat === 'string' ? c.wechat : '';
  let note = typeof c.note === 'string' ? c.note : '';
  const qrCode = typeof c.qrCode === 'string' ? c.qrCode : '';

  if (!qq && !wechat && typeof c.account === 'string' && c.account.trim()) {
    if (c.platform === '微信') {
      wechat = c.account.trim();
    } else {
      qq = c.account.trim();
    }
  }
  if (typeof c.secondAccount === 'string' && c.secondAccount.trim()) {
    const sec = c.secondAccount.trim();
    const wxMatch = /^(?:WX|微信|WeChat)\s*[:：]\s*(.+)$/i.exec(sec);
    if (wxMatch && !wechat) {
      wechat = wxMatch[1].trim();
    } else if (!note) {
      note = sec;
    }
  }

  parsed.contact = { qq, wechat, note, qrCode };
  return parsed;
}

async function openDraft() {
  let legacy: FriendCardState | null = null;

  try {
    const saved = await loadCard();
    if (saved) return { state: saved, warning: '', canSave: true };
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      legacy = migrateLoadedState(JSON.parse(raw));
      if (!legacy) throw new Error('旧草稿格式异常');
      const migrated = await importLegacyImages(legacy);
      await saveCard(migrated);
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (error) {
        console.warn('保留旧草稿备份', error);
      }
      return { state: migrated, warning: '', canSave: true };
    }
    return { state: createInitialState(), warning: '', canSave: true };
  } catch (error) {
    console.warn('读取草稿失败', error);
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw && !legacy) legacy = migrateLoadedState(JSON.parse(raw));
    } catch (legacyError) {
      console.warn('读取旧草稿失败', legacyError);
    }
    return { state: legacy ?? createInitialState(), canSave: false, warning: '草稿存储异常，当前编辑可能无法保存。请在离开前导出图片。' };
  }
}

let initialDraft: ReturnType<typeof openDraft> | undefined;

export const App: React.FC = () => {
  const [state, setState] = useState(createInitialState);
  const [ready, setReady] = useState(false);
  const [canSave, setCanSave] = useState(false);
  const [warning, setWarning] = useState('');
  const previous = useRef(state);
  useEffect(() => {
    let active = true;
    (initialDraft ??= openDraft()).then(draft => {
      if (!active) return;
      previous.current = draft.state;
      setState(draft.state);
      setWarning(draft.warning);
      setCanSave(draft.canSave);
      setReady(true);
    });
    return () => { active = false; };
  }, []);

  const [mobileTab, setMobileTab] = useState<'edit' | 'preview'>('edit');
  const [swipeDragPx, setSwipeDragPx] = useState(0);
  const [isSwiping, setIsSwiping] = useState(false);
  const swipeTouchRef = useRef<{
    startX: number;
    startY: number;
    startTime: number;
    lastDx: number;
    locked: 'none' | 'horizontal' | 'vertical';
  } | null>(null);
  const [desktopView, setDesktopView] = useState<DesktopViewMode>('split');
  const [leftWidth, setLeftWidth] = useState<number>(() => {
    try {
      const savedW = Number(localStorage.getItem(SPLIT_WIDTH_KEY));
      if (savedW >= MIN_LEFT_WIDTH && savedW <= 960) return savedW;
    } catch {
      // ignore
    }
    return DEFAULT_LEFT_WIDTH;
  });
  const [isDraggingSplit, setIsDraggingSplit] = useState(false);

  const [exportFormat, setExportFormat] = useState<'poster' | 'mobile'>(() =>
    typeof window !== 'undefined' && window.innerWidth < 640 ? 'mobile' : 'poster'
  );
  const [fitToScreen, setFitToScreen] = useState(false);
  const [validationAttempted, setValidationAttempted] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportedUrl, setExportedUrl] = useState<string | null>(null);
  const [showGroupModal, setShowGroupModal] = useState(false);

  const splitContainerRef = useRef<HTMLDivElement | null>(null);
  const editorPaneRef = useRef<HTMLDivElement | null>(null);
  const previewPaneRef = useRef<HTMLDivElement | null>(null);
  const exportRef = useRef<HTMLDivElement | null>(null);
  const aboutDialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!ready || previous.current === state) return;
    releaseRemovedImages(previous.current, state);
    previous.current = state;
    if (!canSave) return;
    const persist = () => {
      clearTimeout(timer);
      saveCard(state).then(() => setWarning('')).catch(error => {
        console.warn('自动保存失败', error);
        setWarning('本次编辑尚未保存，请检查浏览器存储空间，或在离开前导出图片。');
      });
    };
    const timer = window.setTimeout(persist, 300);
    const onHidden = () => { if (document.hidden) persist(); };
    document.addEventListener('visibilitychange', onHidden);
    window.addEventListener('pagehide', persist);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', onHidden);
      window.removeEventListener('pagehide', persist);
    };
  }, [state, ready, canSave]);

  useEffect(() => () => {
    if (exportedUrl) URL.revokeObjectURL(exportedUrl);
  }, [exportedUrl]);

  useEffect(() => {
    try {
      localStorage.setItem(SPLIT_WIDTH_KEY, String(Math.round(leftWidth)));
    } catch {
      // ignore
    }
  }, [leftWidth]);

  // Pointer drag handler for dynamic split-pane resizer
  const handleStartResize = useCallback((e: React.PointerEvent) => {
    e.preventDefault();
    setIsDraggingSplit(true);

    const onMove = (ev: PointerEvent) => {
      const container = splitContainerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const maxLeft = Math.max(MIN_LEFT_WIDTH, Math.min(960, rect.width - 380));
      const nextWidth = Math.min(
        maxLeft,
        Math.max(MIN_LEFT_WIDTH, ev.clientX - rect.left)
      );
      setLeftWidth(nextWidth);
    };

    const onUp = () => {
      setIsDraggingSplit(false);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  }, []);

  const allErrors = useMemo(() => validateCardState(state), [state]);
  const activeErrors = validationAttempted ? allErrors : [];

  const updateState = (patch: Partial<FriendCardState> | ((prev: FriendCardState) => Partial<FriendCardState>)) => {
    setState((prev) => ({ ...prev, ...(typeof patch === 'function' ? patch(prev) : patch) }));
  };

  const handleSwitchExportFormat = (fmt: 'poster' | 'mobile') => {
    if (isExporting || fmt === exportFormat) return;
    setExportFormat(fmt);
    if (previewPaneRef.current && previewPaneRef.current.scrollTop > 40) {
      previewPaneRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSwitchMobileTab = (tab: 'edit' | 'preview') => {
    if (tab === mobileTab) {
      // Tapping the already-active tab smoothly scrolls that pane back to top
      const pane = tab === 'edit' ? editorPaneRef.current : previewPaneRef.current;
      pane?.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setMobileTab(tab);
  };

  const isInsideScrollableHorizontal = (target: EventTarget | null): boolean => {
    let el = target as HTMLElement | null;
    while (el && el !== splitContainerRef.current) {
      if (el.dataset?.noSwipe === 'true') return true;
      const tag = el.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
      if (el.scrollWidth > el.clientWidth + 6) {
        const overflowX = window.getComputedStyle(el).overflowX;
        if (overflowX === 'auto' || overflowX === 'scroll') return true;
      }
      el = el.parentElement;
    }
    return false;
  };

  const handleMobileTouchStart = (e: React.TouchEvent) => {
    if (window.innerWidth >= 1280 || e.touches.length !== 1) return;
    if (
      showErrorModal ||
      showGroupModal ||
      Boolean(exportedUrl) ||
      Boolean(document.querySelector('[data-modal-root="true"]'))
    ) {
      return;
    }
    const touch = e.touches[0];
    // Preserve iOS Safari edge back-swipe gesture
    if (touch.clientX < 20) return;
    if (isInsideScrollableHorizontal(e.target)) return;

    swipeTouchRef.current = {
      startX: touch.clientX,
      startY: touch.clientY,
      startTime: Date.now(),
      lastDx: 0,
      locked: 'none',
    };
  };

  const handleMobileTouchMove = (e: React.TouchEvent) => {
    const tracker = swipeTouchRef.current;
    if (!tracker || e.touches.length !== 1) return;
    const touch = e.touches[0];
    const dx = touch.clientX - tracker.startX;
    const dy = touch.clientY - tracker.startY;

    if (tracker.locked === 'none') {
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
      if (Math.abs(dy) > Math.abs(dx) * 0.85) {
        tracker.locked = 'vertical';
        return;
      }
      if (Math.abs(dx) > Math.abs(dy) * 1.25 && Math.abs(dx) > 12) {
        tracker.locked = 'horizontal';
        setIsSwiping(true);
      } else {
        return;
      }
    }

    if (tracker.locked === 'horizontal') {
      // Gentle rubber-band resistance at the outer edges
      const pushingPastEdge =
        (mobileTab === 'edit' && dx > 0) || (mobileTab === 'preview' && dx < 0);
      tracker.lastDx = dx;
      setSwipeDragPx(pushingPastEdge ? Math.round(dx * 0.18) : dx);
    }
  };

  const handleMobileTouchEnd = () => {
    const tracker = swipeTouchRef.current;
    swipeTouchRef.current = null;
    if (!tracker || tracker.locked !== 'horizontal') {
      setIsSwiping(false);
      setSwipeDragPx(0);
      return;
    }

    const elapsed = Math.max(1, Date.now() - tracker.startTime);
    const dx = tracker.lastDx;
    const velocity = Math.abs(dx) / elapsed;
    const threshold = Math.min(76, window.innerWidth * 0.22);
    const shouldSwitch = Math.abs(dx) > threshold || (velocity > 0.42 && Math.abs(dx) > 32);

    if (shouldSwitch) {
      if (mobileTab === 'edit' && dx < 0) {
        setMobileTab('preview');
      } else if (mobileTab === 'preview' && dx > 0) {
        setMobileTab('edit');
      }
    }

    setIsSwiping(false);
    setSwipeDragPx(0);
  };

  const handleResetEmpty = () => {
    const fresh = createInitialState();
    fresh.theme = state.theme;
    setState(fresh);
    setValidationAttempted(false);
    setShowErrorModal(false);
  };

  const jumpToSection = (sectionId: string) => {
    setShowErrorModal(false);
    setMobileTab('edit');
    if (desktopView === 'canvas') {
      setDesktopView('split');
    }
    requestAnimationFrame(() => {
      const el = document.getElementById(sectionId);
      const pane = editorPaneRef.current;
      if (el && pane) {
        const paneRect = pane.getBoundingClientRect();
        const elRect = el.getBoundingClientRect();
        const targetTop =
          pane.scrollTop + (elRect.top - paneRect.top) - Math.max(16, (paneRect.height - elRect.height) / 3);
        pane.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' });
      }
    });
  };

  const handleExport = async () => {
    setValidationAttempted(true);
    if (allErrors.length > 0) {
      setShowErrorModal(true);
      return;
    }

    if (isExporting) return;
    flushSync(() => setIsExporting(true));
    try {
      const targetNode = exportRef.current;
      if (!targetNode) throw new Error('导出画布未就绪');
      await document.fonts.ready;
      await Promise.all(Array.from(targetNode.querySelectorAll('img'), img => img.decode()));
      const { domToBlob } = await import('modern-screenshot');
      const blob = await domToBlob(targetNode, { scale: exportFormat === 'mobile' ? 2.5 : 2 });
      const objectUrl = URL.createObjectURL(blob);

      setExportedUrl(objectUrl);

      const safeName = (state.nickname.trim() || '扩列卡').replace(/[\\/:*?"<>|]/g, '_');
      const modeTag = exportFormat === 'mobile' ? '手机长图' : '海报版';
      const link = document.createElement('a');
      link.download = `星結帖_${safeName}_${modeTag}_${state.theme}.png`;
      link.href = objectUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      trackCardExport(exportFormat);
    } catch (err) {
      console.error('Export failed:', err);
      alert('导出图片时出现异常，请重试或更换上传的图片格式');
    } finally {
      setIsExporting(false);
    }
  };

  const showLeftDesktop = desktopView === 'split' || desktopView === 'form';
  const showRightDesktop = desktopView === 'split' || desktopView === 'canvas';

  const mobileSwipeTransform =
    mobileTab === 'preview'
      ? swipeDragPx !== 0
        ? `calc(-50% + ${swipeDragPx}px)`
        : '-50%'
      : swipeDragPx !== 0
        ? `${swipeDragPx}px`
        : '0%';

  if (!ready) return <main className="min-h-screen bg-[#090b10] p-6 text-zinc-200">正在读取扩列卡草稿…</main>;

  return (
    <div
      className={`h-[100dvh] overflow-hidden bg-[#090b10] text-zinc-100 flex flex-col ${
        isDraggingSplit ? 'select-none cursor-col-resize' : ''
      }`}
    >
      {warning && <div role="status" className="bg-amber-950 p-2 text-center text-sm text-amber-100">{warning}</div>}
      {/* Top Sticky Command Bar */}
      <header className="sticky top-0 z-40 shrink-0 backdrop-blur-xl bg-[#0c0e15]/90 border-b border-white/10">
        <div className="max-w-[1720px] mx-auto px-3 sm:px-6 h-12 sm:h-16 flex items-center justify-between gap-2 sm:gap-3">
          {/* Left Brand + Quick Top-Left Sidebar Collapse/Expand Button */}
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() =>
                setDesktopView((v) => (v === 'canvas' ? 'split' : v === 'split' ? 'form' : 'split'))
              }
              title={
                desktopView === 'split'
                  ? '展开宽屏表单（专注填写）'
                  : '恢复左右分栏同屏'
              }
              className="hidden xl:inline-flex p-2 rounded-xl bg-white/5 hover:bg-white/12 border border-white/10 text-zinc-300 hover:text-white transition cursor-pointer"
            >
              {desktopView === 'form' ? (
                <Columns2 className="w-4 h-4 text-sky-400" />
              ) : desktopView === 'canvas' ? (
                <PanelLeftOpen className="w-4 h-4 text-amber-400" />
              ) : (
                <PanelLeftClose className="w-4 h-4" />
              )}
            </button>

            <div className="sm:hidden">
              <BrandLogo variant="navbar" compact />
            </div>
            <div className="hidden sm:block">
              <BrandLogo variant="navbar" />
            </div>
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() => aboutDialogRef.current?.showModal()}
              className="shrink-0 cursor-pointer whitespace-nowrap rounded-xl border border-white/12 bg-white/8 px-2 py-1.5 text-xs font-bold text-zinc-200 transition hover:bg-white/14 hover:text-white sm:px-3 sm:py-2"
            >
              关于
            </button>
          </div>

          {/* Center Quick Theme Switcher (Ultra-Wide Desktop) */}
          <div className="hidden 2xl:flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/10 min-w-0 max-w-[680px] overflow-x-auto">
            {THEME_METAS.map((t) => {
              const active = state.theme === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => updateState({ theme: t.id })}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition cursor-pointer ${
                    active
                      ? 'bg-white text-black shadow-sm'
                      : 'text-zinc-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full border border-black/30 shrink-0"
                    style={{ background: t.accentHex }}
                  />
                  {t.name.split(' · ')[0]}
                </button>
              );
            })}
          </div>

          {/* Right Actions: Workspace View Switcher (Form / Split / Canvas) + Export CTA */}
          <div className="flex items-center gap-2.5 shrink-0">
            {/* Desktop Workspace View Switcher with Gliding Pill */}
            <div className="hidden xl:inline-grid grid-cols-3 relative rounded-xl bg-white/6 p-0.5 border border-white/10 select-none">
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute top-0.5 bottom-0.5 left-0.5 w-[calc((100%-4px)/3)] rounded-lg bg-sky-500 shadow-[0_2px_10px_rgba(14,165,233,0.35)] transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  desktopView === 'form'
                    ? 'translate-x-0'
                    : desktopView === 'split'
                      ? 'translate-x-full'
                      : 'translate-x-[200%]'
                }`}
              />
              <button
                type="button"
                onClick={() => setDesktopView('form')}
                title="展开全宽表单，宽松填写信息"
                className={`relative z-10 w-[96px] py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors duration-200 cursor-pointer whitespace-nowrap ${
                  desktopView === 'form'
                    ? 'text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Edit3 className="w-3.5 h-3.5 shrink-0" />
                <span>填写表单</span>
              </button>
              <button
                type="button"
                onClick={() => setDesktopView('split')}
                title="左右分栏同屏编辑与实时预览（可拖动中间分隔线）"
                className={`relative z-10 w-[96px] py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors duration-200 cursor-pointer whitespace-nowrap ${
                  desktopView === 'split'
                    ? 'text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Columns2 className="w-3.5 h-3.5 shrink-0" />
                <span>分栏同屏</span>
              </button>
              <button
                type="button"
                onClick={() => setDesktopView('canvas')}
                title="全屏沉浸浏览扩列卡画布"
                className={`relative z-10 w-[96px] py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors duration-200 cursor-pointer whitespace-nowrap ${
                  desktopView === 'canvas'
                    ? 'text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Eye className="w-3.5 h-3.5 shrink-0" />
                <span>扩列卡画布</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowGroupModal(true)}
              className="px-2 sm:px-3 py-1.5 sm:py-2 rounded-xl text-xs font-bold bg-white/8 hover:bg-white/14 text-zinc-200 hover:text-white border border-white/12 flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
            >
              <Users className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              <span className="hidden sm:inline">加入群聊</span>
              <span className="sm:hidden">群聊</span>
            </button>

            <button
              type="button"
              disabled={isExporting}
              onClick={handleExport}
              className="px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-black bg-gradient-to-r from-amber-400 via-yellow-300 to-lime-300 hover:brightness-105 text-black shadow-[0_0_24px_rgba(250,204,21,0.28)] flex items-center gap-1.5 transition cursor-pointer disabled:opacity-60 whitespace-nowrap"
            >
              {isExporting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-spin" />
                  <span>成图中...</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span>导出扩列卡</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Mobile/Tablet Gliding View Tab Bar (< xl) */}
        <div className="xl:hidden border-t border-white/8 px-3 py-1.5 bg-[#0e1018]">
          <div className="relative grid grid-cols-2 rounded-xl bg-white/6 p-0.5 border border-white/10 select-none">
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute top-0.5 bottom-0.5 left-0.5 w-[calc(50%-2px)] rounded-lg transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                mobileTab === 'preview'
                  ? 'translate-x-full bg-amber-400 shadow-[0_2px_10px_rgba(251,191,36,0.35)]'
                  : 'translate-x-0 bg-sky-500 shadow-[0_2px_10px_rgba(14,165,233,0.35)]'
              }`}
            />
            <button
              type="button"
              onClick={() => handleSwitchMobileTab('edit')}
              className={`relative z-10 py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                mobileTab === 'edit' ? 'text-white' : 'text-zinc-400'
              }`}
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>填写表单</span>
              {validationAttempted && allErrors.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-rose-500 text-white text-[10px]">
                  {allErrors.length}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => handleSwitchMobileTab('preview')}
              className={`relative z-10 py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                mobileTab === 'preview' ? 'text-black' : 'text-zinc-400'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>扩列卡画布</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace — Mobile Swipe Deck (< xl) / Desktop Resizable Split View (xl:) */}
      <main
        className="flex-1 min-h-0 max-w-[1720px] w-full mx-auto xl:px-6 overflow-hidden"
        onTouchStart={handleMobileTouchStart}
        onTouchMove={handleMobileTouchMove}
        onTouchEnd={handleMobileTouchEnd}
        onTouchCancel={handleMobileTouchEnd}
      >
        <div
          ref={splitContainerRef}
          style={{ '--swipe-x': mobileSwipeTransform } as React.CSSProperties}
          className={`mobile-swipe-track ${
            isSwiping ? '' : 'is-snapping'
          } xl:flex xl:flex-row xl:h-full xl:items-stretch`}
        >
          {/* Left Pane: Form Editor */}
          <div
            ref={editorPaneRef}
            style={
              desktopView === 'split'
                ? ({ '--left-pane-w': `${leftWidth}px` } as React.CSSProperties)
                : undefined
            }
            className={`mobile-swipe-pane min-w-0 box-border px-3 sm:px-6 pt-3 pb-[calc(3rem+env(safe-area-inset-bottom))] xl:px-0 xl:h-full xl:overflow-y-auto xl:[scrollbar-gutter:stable] xl:py-5 overscroll-contain shrink-0 ${
              !showLeftDesktop
                ? 'xl:hidden'
                : desktopView === 'form'
                  ? 'xl:block xl:w-full'
                  : 'xl:block xl:w-[var(--left-pane-w)] xl:pr-3'
            }`}
          >
            <div className={desktopView === 'form' ? 'max-w-[980px] mx-auto' : ''}>
              {validationAttempted && allErrors.length > 0 && (
                <div className="mb-4 rounded-2xl bg-rose-500/12 border border-rose-500/40 p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-rose-300 flex items-center gap-1.5">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      还有 {allErrors.length} 项必填内容待完善后即可导出：
                    </span>
                  </div>
                  <ul className="text-[11px] text-rose-200/90 space-y-1 pl-5 list-disc">
                    {allErrors.map((err, i) => (
                      <li
                        key={i}
                        onClick={() => jumpToSection(err.sectionId)}
                        className="cursor-pointer hover:underline"
                      >
                        {err.message}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <EditorPanel
                state={state}
                onChange={updateState}
                errors={activeErrors}
                onResetEmpty={handleResetEmpty}
                wideMode={desktopView === 'form' || leftWidth >= 660}
              />
            </div>
          </div>

          {/* Interactive Draggable Resizer Divider Line (Desktop Split Mode) */}
          {desktopView === 'split' && (
            <div
              role="separator"
              aria-orientation="vertical"
              aria-label="拖动调整左右分栏宽度（双击恢复默认比例）"
              title="左右拖动调整比例 · 双击恢复默认宽度"
              onPointerDown={handleStartResize}
              onDoubleClick={() => setLeftWidth(DEFAULT_LEFT_WIDTH)}
              className="hidden xl:flex w-4 shrink-0 cursor-col-resize items-center justify-center group relative select-none"
            >
              {/* Continuous Full-Height Vertical Guide Line */}
              <div
                className={`w-[2px] h-full transition-colors duration-150 ${
                  isDraggingSplit
                    ? 'bg-sky-400 shadow-[0_0_10px_rgba(56,189,248,0.8)]'
                    : 'bg-white/10 group-hover:bg-sky-400/80'
                }`}
              />
              {/* Center Pill Grip Handle */}
              <div
                className={`absolute w-4 h-11 rounded-full border flex items-center justify-center transition-all ${
                  isDraggingSplit
                    ? 'bg-sky-500 border-sky-300 text-white scale-105 shadow-lg'
                    : 'bg-[#161923] border-white/15 text-zinc-400 group-hover:border-sky-400/70 group-hover:text-sky-300'
                }`}
              >
                <GripVertical className="w-3 h-3" />
              </div>
            </div>
          )}

          {/* Right Pane: Live Interactive Card Preview Stage */}
          <div
            ref={previewPaneRef}
            className={`mobile-swipe-pane min-w-0 box-border px-3 sm:px-6 pt-3 pb-[calc(3rem+env(safe-area-inset-bottom))] xl:px-0 xl:flex-1 xl:min-w-0 xl:w-full xl:h-full xl:overflow-y-auto xl:[scrollbar-gutter:stable] xl:py-5 overscroll-contain ${
              !showRightDesktop
                ? 'xl:hidden'
                : desktopView === 'split'
                  ? 'xl:block xl:pl-3'
                  : 'xl:block'
            }`}
          >
            {/* Zero-Shift Preview Control Bar with Gliding Segmented Pill */}
            <div className="mb-3.5 rounded-2xl bg-[#12151e] border border-white/10 px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 max-w-[1040px] mx-auto">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                <span className="text-xs font-bold text-zinc-200 whitespace-nowrap">
                  实时渲染画布
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0 ml-auto">
                {/* Equal-Width Gliding Segmented Pill: 海报版 vs 手机长图 (Zero Shift!) */}
                <div className="relative inline-grid grid-cols-2 rounded-lg bg-black/45 p-0.5 border border-white/10 select-none">
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute top-0.5 bottom-0.5 left-0.5 w-[calc(50%-2px)] rounded-md bg-sky-500 shadow-[0_2px_10px_rgba(14,165,233,0.35)] transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      exportFormat === 'mobile' ? 'translate-x-full' : 'translate-x-0'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => handleSwitchExportFormat('poster')}
                    className={`relative z-10 w-[86px] py-1 rounded-md text-[11px] font-bold flex items-center justify-center gap-1 transition-colors duration-200 cursor-pointer whitespace-nowrap ${
                      exportFormat === 'poster'
                        ? 'text-white'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    <Monitor className="w-3 h-3 shrink-0" />
                    <span>海报版</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSwitchExportFormat('mobile')}
                    className={`relative z-10 w-[86px] py-1 rounded-md text-[11px] font-bold flex items-center justify-center gap-1 transition-colors duration-200 cursor-pointer whitespace-nowrap ${
                      exportFormat === 'mobile'
                        ? 'text-white'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    <Smartphone className="w-3 h-3 shrink-0" />
                    <span>手机长图</span>
                  </button>
                </div>

                {/* Fixed-Width One-Screen Overview Button (Always mounted on xl: so neighbor buttons NEVER jump!) */}
                <button
                  type="button"
                  onClick={() => setFitToScreen((v) => !v)}
                  className={`hidden xl:inline-flex items-center justify-center gap-1 w-[92px] py-1.5 rounded-lg text-[11px] font-bold border transition-colors duration-200 cursor-pointer whitespace-nowrap shrink-0 ${
                    fitToScreen
                      ? 'bg-amber-400/20 border-amber-400/50 text-amber-300'
                      : 'bg-white/5 border-white/10 text-zinc-300 hover:text-white'
                  }`}
                >
                  {fitToScreen ? (
                    <>
                      <Maximize2 className="w-3 h-3 shrink-0" />
                      <span>恢复 100%</span>
                    </>
                  ) : (
                    <>
                      <Minimize2 className="w-3 h-3 shrink-0" />
                      <span>一屏总览</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Live Card Preview Stage (Synchronous Zero-Flash Scaling + Smooth Spring Transition) */}
            <div className="pb-10">
              <ScaledPreviewStage
                designWidth={exportFormat === 'poster' ? 940 : 420}
                fluidUnderDesignWidth={exportFormat === 'mobile'}
                fitViewportHeight={fitToScreen}
                animateZoom={!isDraggingSplit}
                stageKey={exportFormat}
              >
                <CardCanvas state={state} renderMode={exportFormat} />
              </ScaledPreviewStage>
            </div>
          </div>
        </div>
      </main>

      {isExporting && (
        <div aria-hidden="true" className="fixed pointer-events-none -z-50"
          style={{ left: '-3000px', top: 0, width: exportFormat === 'mobile' ? 420 : 940 }}>
          <CardCanvas cardRef={exportRef} state={state} renderMode={exportFormat} />
        </div>
      )}

      {/* Validation Error Modal */}
      {showErrorModal &&
        allErrors.length > 0 &&
        createPortal(
          <div
            data-modal-root="true"
            className="fixed inset-0 z-[100] w-screen h-[100dvh] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowErrorModal(false)}
          >
            <div
              className="w-full max-w-md max-h-[86dvh] flex flex-col rounded-2xl bg-[#151821] border border-rose-500/50 shadow-2xl p-4 sm:p-5 space-y-4 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="shrink-0 flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400 shrink-0">
                    <AlertCircle className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm sm:text-base font-black text-white">
                      导出前请先完善必填项
                    </h3>
                    <p className="text-xs text-zinc-400">
                      共 {allErrors.length} 项未完成（点击直达编辑）
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowErrorModal(false)}
                  aria-label="关闭校验提示"
                  className="w-8 h-8 rounded-lg bg-white/8 hover:bg-white/15 text-zinc-300 hover:text-white flex items-center justify-center cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 min-h-0 space-y-2 overflow-y-auto pr-1">
                {allErrors.map((err, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => jumpToSection(err.sectionId)}
                    className="w-full text-left p-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/18 border border-rose-500/25 flex items-center justify-between gap-2 transition cursor-pointer"
                  >
                    <span className="text-xs text-rose-200 font-medium">
                      {idx + 1}. {err.message}
                    </span>
                    <span className="text-[11px] font-bold text-rose-300 shrink-0">
                      去填写 →
                    </span>
                  </button>
                ))}
              </div>

              <div className="shrink-0 flex items-center justify-end gap-2 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    setShowErrorModal(false);
                    setMobileTab('edit');
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-white text-black hover:bg-zinc-200 transition cursor-pointer"
                >
                  继续填写
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Exported Image Preview Modal */}
      {exportedUrl &&
        createPortal(
          <div
            data-modal-root="true"
            className="fixed inset-0 z-[100] w-screen h-[100dvh] bg-black/82 backdrop-blur-md flex items-center justify-center p-3 sm:p-4"
            onClick={() => setExportedUrl(null)}
          >
            <div
              className="w-full max-w-3xl max-h-[88dvh] flex flex-col rounded-2xl bg-[#141720] border border-white/15 shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="shrink-0 px-3.5 sm:px-5 py-3 border-b border-white/10 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs sm:text-sm min-w-0">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span className="truncate">
                    {exportFormat === 'mobile' ? '手机长图' : '海报版'}已生成（手机可长按图片保存）
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setExportedUrl(null)}
                  aria-label="关闭预览"
                  className="w-8 h-8 rounded-lg bg-white/8 hover:bg-white/15 text-zinc-300 hover:text-white flex items-center justify-center cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 min-h-0 overflow-auto p-3 sm:p-4 bg-black/50 flex items-start justify-center">
                <img
                  src={exportedUrl}
                  alt="Exported Friend Request Card"
                  className="max-w-full h-auto rounded-lg shadow-2xl border border-white/10"
                />
              </div>

              <div className="shrink-0 px-3.5 sm:px-5 py-2.5 pb-[calc(0.65rem+env(safe-area-inset-bottom))] border-t border-white/10 flex items-center justify-end gap-2.5">
                <a
                  href={exportedUrl}
                  download={`星結帖_${state.nickname.trim() || 'ACG'}_${
                    exportFormat === 'mobile' ? '手机长图' : '海报版'
                  }_${state.theme}.png`}
                  className="px-4 py-2 rounded-xl text-xs font-black bg-amber-400 hover:bg-amber-300 text-black flex items-center gap-1.5 transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  保存 PNG 原图
                </a>
                <button
                  type="button"
                  onClick={() => setExportedUrl(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/15 text-white transition cursor-pointer"
                >
                  关闭
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
      <GroupQrModal
        open={showGroupModal}
        onClose={() => setShowGroupModal(false)}
      />
      <dialog
        ref={aboutDialogRef}
        aria-labelledby="about-title"
        className="m-auto max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-md overflow-y-auto overscroll-contain rounded-2xl border border-white/15 bg-[#141720] text-zinc-100 shadow-2xl backdrop:bg-black/75"
      >
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-2">
          <h2 id="about-title" className="text-base font-bold">关于星結帖</h2>
          <form method="dialog">
            <button
              type="submit"
              aria-label="关闭"
              className="flex size-11 cursor-pointer items-center justify-center rounded-lg text-zinc-300 hover:bg-white/10"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </form>
        </div>
        <div className="space-y-4 p-5">
          <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="text-sm font-bold text-sky-300">作者：</span>
            <strong className="text-lg font-bold text-white">M355yW1nd</strong>
            <span className="text-sm text-zinc-200">凌乱之风</span>
          </p>
          <div className="flex flex-wrap gap-2">
            <a
              href="https://blog.messywind.top/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold hover:bg-white/10"
            >
              <ExternalLink className="size-4" aria-hidden="true" />
              作者博客
            </a>
            <a
              href="https://github.com/messywind/Friend-Request-Card"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold hover:bg-white/10"
            >
              <Github className="size-4" aria-hidden="true" />
              GitHub 开源项目
            </a>
          </div>
          <section className="space-y-3 rounded-xl border border-sky-300/20 bg-sky-400/8 p-4">
            <h3 className="flex items-center gap-2 text-base font-bold text-sky-200">
              <ShieldCheck className="size-5 shrink-0" aria-hidden="true" />
              隐私与安全
            </h3>
            <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-zinc-100 marker:text-sky-300">
              <li>
                <strong className="font-bold text-white">本站不收集个人信息。</strong>
                填写的资料和本地图片仅保存在当前浏览器的草稿中。
              </li>
              <li>扩列卡的制作和导出均在浏览器内完成。</li>
              <li>在线素材搜索会向对应的素材服务发送搜索关键词。</li>
            </ul>
          </section>
        </div>
      </dialog>
    </div>
  );
};

export default App;
