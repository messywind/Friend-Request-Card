import React, { useEffect, useMemo, useRef, useState } from 'react';
import { domToPng } from 'modern-screenshot';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Edit3,
  Eye,
  Loader2,
  Monitor,
  Smartphone,
  Sparkles,
  X,
} from 'lucide-react';
import { FriendCardState } from './types/card';
import { createDemoState, createInitialState, THEME_METAS } from './data/presets';
import { validateCardState } from './utils/validation';
import { EditorPanel } from './components/EditorPanel';
import { CardCanvas } from './components/CardCanvas';
import { BrandLogo } from './components/BrandLogo';

const STORAGE_KEY = 'acg_friend_request_card_v3';

export const App: React.FC = () => {
  const [state, setState] = useState<FriendCardState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as FriendCardState;
        if (parsed && parsed.modules && parsed.ips) {
          if (parsed.gender !== '男' && parsed.gender !== '女') {
            parsed.gender = '';
          }
          if (!Array.isArray(parsed.photos)) {
            parsed.photos = [];
          }
          if (!parsed.bottomOrder.includes('photos')) {
            parsed.bottomOrder = ['photos', ...parsed.bottomOrder];
          }
          return parsed;
        }
      }
    } catch {
      // ignore corrupted storage
    }
    return createInitialState();
  });

  const [mobileTab, setMobileTab] = useState<'edit' | 'preview'>('edit');
  const [exportFormat, setExportFormat] = useState<'poster' | 'mobile'>('poster');
  const [validationAttempted, setValidationAttempted] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportedUrl, setExportedUrl] = useState<string | null>(null);

  const posterExportRef = useRef<HTMLDivElement | null>(null);
  const mobileExportRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota exceeded when huge base64 images uploaded
    }
  }, [state]);

  const allErrors = useMemo(() => validateCardState(state), [state]);
  const activeErrors = validationAttempted ? allErrors : [];

  const updateState = (patch: Partial<FriendCardState>) => {
    setState((prev) => ({ ...prev, ...patch }));
  };

  const handleFillDemo = () => {
    setState(createDemoState(state.theme));
    setValidationAttempted(false);
    setShowErrorModal(false);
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
    requestAnimationFrame(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  };

  const handleExport = async () => {
    setValidationAttempted(true);
    if (allErrors.length > 0) {
      setShowErrorModal(true);
      return;
    }

    const targetNode =
      exportFormat === 'poster' ? posterExportRef.current : mobileExportRef.current;
    if (!targetNode) return;

    setIsExporting(true);
    try {
      // Wait for fonts & decoded images before snapshot
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }
      const imgs = Array.from(targetNode.querySelectorAll('img'));
      await Promise.all(
        imgs.map((img) =>
          img.complete
            ? Promise.resolve()
            : new Promise<void>((res) => {
                img.onload = () => res();
                img.onerror = () => res();
              })
        )
      );

      const dataUrl = await domToPng(targetNode, {
        scale: 2,
        quality: 1,
      });

      setExportedUrl(dataUrl);

      // Trigger direct file download
      const safeName = (state.nickname.trim() || '扩列卡').replace(/[\\/:*?"<>|]/g, '_');
      const link = document.createElement('a');
      link.download = `星結帖_${safeName}_${state.theme}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error('Export failed:', err);
      alert('导出图片时出现异常，请重试或更换上传的图片格式');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#090b10] text-zinc-100 flex flex-col">
      {/* Top Sticky Command Bar */}
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-[#0c0e15]/88 border-b border-white/10">
        <div className="max-w-[1640px] mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Left Brand */}
          <div className="flex items-center gap-3 min-w-0">
            <BrandLogo variant="navbar" />
            <div className="hidden sm:block h-5 w-px bg-white/12" />
            <p className="hidden md:block text-xs font-bold text-zinc-300 truncate">
              星結帖 ホシムスビ·扩列卡
            </p>
          </div>

          {/* Center Quick Theme Switcher (Wide Desktop) */}
          <div className="hidden 2xl:flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/10 shrink-0">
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

          {/* Right Actions: Export Mode + Export Button */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Export Aspect Mode Switch */}
            <div className="hidden sm:inline-flex rounded-xl bg-white/6 p-0.5 border border-white/10">
              <button
                type="button"
                onClick={() => setExportFormat('poster')}
                title="导出四象限环绕高清横幅海报"
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition cursor-pointer ${
                  exportFormat === 'poster'
                    ? 'bg-sky-500 text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                海报版
              </button>
              <button
                type="button"
                onClick={() => setExportFormat('mobile')}
                title="导出手机竖版长图"
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition cursor-pointer ${
                  exportFormat === 'mobile'
                    ? 'bg-sky-500 text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                手机长图
              </button>
            </div>

            <button
              type="button"
              disabled={isExporting}
              onClick={handleExport}
              className="px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-black bg-gradient-to-r from-amber-400 via-yellow-300 to-lime-300 hover:brightness-105 text-black shadow-[0_0_24px_rgba(250,204,21,0.3)] flex items-center gap-1.5 transition cursor-pointer disabled:opacity-60"
            >
              {isExporting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  渲染成图中...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>一键导出扩列卡</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Mobile View Tab Bar (< xl) */}
        <div className="xl:hidden border-t border-white/8 px-3 py-2 flex items-center gap-2 bg-[#0e1018]">
          <button
            type="button"
            onClick={() => setMobileTab('edit')}
            className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
              mobileTab === 'edit'
                ? 'bg-sky-500 text-white shadow-sm'
                : 'bg-white/5 text-zinc-400'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" />
            编辑扩列信息
            {validationAttempted && allErrors.length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-rose-500 text-white text-[10px]">
                {allErrors.length}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('preview')}
            className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
              mobileTab === 'preview'
                ? 'bg-amber-400 text-black shadow-sm'
                : 'bg-white/5 text-zinc-400'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            实时卡面预览
          </button>
        </div>
      </header>

      {/* Main Workspace Split View */}
      <main className="flex-1 max-w-[1640px] w-full mx-auto px-3 sm:px-6 py-5">
        <div className="flex flex-col xl:flex-row items-start gap-6">
          {/* Left Column: Form Editor */}
          <div
            className={`w-full xl:w-[500px] shrink-0 ${
              mobileTab === 'preview' ? 'hidden xl:block' : 'block'
            }`}
          >
            {/* Validation status bar */}
            {validationAttempted && allErrors.length > 0 && (
              <div className="mb-4 rounded-2xl bg-rose-500/12 border border-rose-500/40 p-3.5 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-rose-300 flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4" />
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
              onFillDemo={handleFillDemo}
              onResetEmpty={handleResetEmpty}
            />
          </div>

          {/* Right Column: Live Interactive Card Preview */}
          <div
            className={`flex-1 min-w-0 w-full xl:sticky xl:top-22 ${
              mobileTab === 'edit' ? 'hidden xl:block' : 'block'
            }`}
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span className="text-xs font-bold text-zinc-300">
                  实时扩列卡渲染画布
                </span>
                <span className="text-[11px] font-mono-tech text-zinc-500">
                  ({allErrors.length === 0 ? '必填校验已就绪' : `待完善 ${allErrors.length} 项必填`})
                </span>
              </div>

              {/* Mobile Export Format Switcher */}
              <div className="flex sm:hidden items-center gap-1 bg-white/6 p-0.5 rounded-lg border border-white/10">
                <button
                  type="button"
                  onClick={() => setExportFormat('poster')}
                  className={`px-2 py-1 rounded text-[11px] font-bold ${
                    exportFormat === 'poster' ? 'bg-sky-500 text-white' : 'text-zinc-400'
                  }`}
                >
                  导出海报版
                </button>
                <button
                  type="button"
                  onClick={() => setExportFormat('mobile')}
                  className={`px-2 py-1 rounded text-[11px] font-bold ${
                    exportFormat === 'mobile' ? 'bg-sky-500 text-white' : 'text-zinc-400'
                  }`}
                >
                  导出手机长图
                </button>
              </div>
            </div>

            {/* Live Visible Responsive Card Canvas */}
            <div className="w-full max-w-[960px] mx-auto">
              <CardCanvas state={state} />
            </div>
          </div>
        </div>
      </main>

      {/* Offscreen Dedicated High-DPI Export Targets (Guarantees exact crisp geometry on any device) */}
      <div
        aria-hidden="true"
        className="fixed pointer-events-none -z-50"
        style={{ left: '-2500px', top: '0px', width: '1000px' }}
      >
        {/* Desktop 4-quadrant HD Poster (940px -> 1880px @2x) */}
        <div style={{ width: '940px' }}>
          <CardCanvas
            state={state}
            cardRef={posterExportRef}
            forceDesktopWidth={true}
          />
        </div>
        {/* Mobile Vertical Long Card (460px -> 920px @2x) */}
        <div ref={mobileExportRef} style={{ width: '460px' }}>
          <CardCanvas state={state} forceDesktopWidth={false} />
        </div>
      </div>

      {/* Validation Error Modal */}
      {showErrorModal && allErrors.length > 0 && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#151821] border border-rose-500/50 shadow-2xl p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400 shrink-0">
                  <AlertCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-white">
                    导出前请先完善必填项
                  </h3>
                  <p className="text-xs text-zinc-400">
                    共检测到 {allErrors.length} 项必填信息尚未完成（点击条目直达编辑）
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowErrorModal(false)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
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

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={handleFillDemo}
                className="px-3 py-2 rounded-xl text-xs font-bold bg-amber-400/15 hover:bg-amber-400/25 text-amber-300 border border-amber-400/30 flex items-center gap-1.5 transition cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                一键填入示例档案体验导出
              </button>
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
        </div>
      )}

      {/* Exported Image Preview Modal */}
      {exportedUrl && (
        <div className="fixed inset-0 z-50 bg-black/82 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-2xl bg-[#141720] border border-white/15 shadow-2xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                <CheckCircle2 className="w-4 h-4" />
                扩列卡高清图已生成并触发下载（手机端也可长按下方图片保存）
              </div>
              <button
                type="button"
                onClick={() => setExportedUrl(null)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-auto p-4 bg-black/50 flex items-start justify-center">
              <img
                src={exportedUrl}
                alt="Exported Friend Request Card"
                className="max-w-full h-auto rounded-lg shadow-2xl border border-white/10"
              />
            </div>

            <div className="px-5 py-3 border-t border-white/10 flex items-center justify-end gap-2.5">
              <a
                href={exportedUrl}
                download={`扩列卡_${state.nickname.trim() || 'ACG'}_${state.theme}.png`}
                className="px-4 py-2 rounded-xl text-xs font-black bg-amber-400 hover:bg-amber-300 text-black flex items-center gap-1.5 transition"
              >
                <Download className="w-3.5 h-3.5" />
                再次保存 PNG 原图
              </a>
              <button
                type="button"
                onClick={() => setExportedUrl(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/15 text-white transition cursor-pointer"
              >
                关闭预览
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
