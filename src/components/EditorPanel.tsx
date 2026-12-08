import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Calendar,
  Camera,
  ImagePlus,
  Images,
  LayoutGrid,
  Palette,
  QrCode,
  Sparkles,
  Trash2,
  Upload,
  UserCheck,
  UserRound,
} from 'lucide-react';
import {
  BottomSectionKey,
  FriendCardState,
  LayoutMode,
  PhotoShowcaseItem,
  ValidationError,
} from '../types/card';
import { THEME_METAS, THUNDER_QUICK_TAGS } from '../data/presets';
import { deriveBirthInfo } from '../data/locations';
import { MAX_SUPPLEMENT_LEN, MAX_THUNDER_LEN } from '../utils/validation';
import { MbtiPicker } from './MbtiPicker';
import { IpSelector } from './IpSelector';
import { ModuleEditor } from './ModuleEditor';
import { GenderIcon } from './GenderIcon';
import { QqLogoIcon, WechatLogoIcon } from './SocialIcons';
import { BgmAssetLibraryModal } from './BgmAssetLibraryModal';

interface EditorPanelProps {
  state: FriendCardState;
  onChange: (patch: Partial<FriendCardState>) => void;
  errors: ValidationError[];
  onResetEmpty: () => void;
  wideMode?: boolean;
}

const LAYOUT_OPTIONS: Array<{ id: LayoutMode; name: string; desc: string }> = [
  { id: 'orbit', name: '柔和星轨环绕', desc: '中心柔光星环头像 + 四周云感环绕模块' },
  { id: 'hero', name: '视觉头图 + 矩阵', desc: '个人信息置顶横幅 + 双列兴趣画报' },
  { id: 'dossier', name: '双栏特工档案', desc: '左侧立式身份舱 + 右侧兴趣与雷点' },
];

const GENDER_PRESETS: Array<{ value: '女' | '男' }> = [
  { value: '女' },
  { value: '男' },
];

const BOTTOM_LABELS: Record<BottomSectionKey, { title: string; badge: string }> = {
  photos: { title: '照片展示（COS / 日常 / 返图）', badge: '选填' },
  thunder: { title: '雷点介绍', badge: '必填' },
  supplement: { title: '补充说明（三次元爱好 / 成就等）', badge: '选填' },
  contact: { title: '扩列联系方式 & 二维码', badge: '必填' },
};

export const EditorPanel: React.FC<EditorPanelProps> = ({
  state,
  onChange,
  errors,
  onResetEmpty,
  wideMode = false,
}) => {
  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const qrInputRef = useRef<HTMLInputElement | null>(null);
  const photosInputRef = useRef<HTMLInputElement | null>(null);
  const replacePhotoInputRef = useRef<HTMLInputElement | null>(null);
  const [replacingPhotoId, setReplacingPhotoId] = useState<string | null>(null);
  const [avatarLibraryOpen, setAvatarLibraryOpen] = useState(false);

  const hasFieldError = (field: string) => errors.some((e) => e.field === field);
  const birthInfo = deriveBirthInfo(state.birthDate);

  const handleUploadPhotos = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const remaining = Math.max(0, 6 - state.photos.length);
    const slice = Array.from(files).slice(0, remaining);
    e.target.value = '';

    const loaded = await Promise.all(
      slice.map(
        (file) =>
          new Promise<PhotoShowcaseItem | null>((resolve) => {
            const reader = new FileReader();
            reader.onload = () => {
              const dataUrl = reader.result;
              if (typeof dataUrl !== 'string') {
                resolve(null);
                return;
              }
              const img = new Image();
              img.onload = () => {
                const rawRatio =
                  img.naturalHeight > 0
                    ? img.naturalWidth / img.naturalHeight
                    : 1.33;
                const clampedRatio = Math.min(
                  2.0,
                  Math.max(0.58, Number(rawRatio.toFixed(2)))
                );
                resolve({
                  id: `photo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                  image: dataUrl,
                  caption: '',
                  ratio: clampedRatio,
                });
              };
              img.onerror = () => resolve(null);
              img.src = dataUrl;
            };
            reader.onerror = () => resolve(null);
            reader.readAsDataURL(file);
          })
      )
    );

    const validItems = loaded.filter((x): x is PhotoShowcaseItem => x !== null);
    if (validItems.length > 0) {
      onChange({
        photos: [...state.photos, ...validItems].slice(0, 6),
      });
    }
  };

  const handleReplaceSinglePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const targetId = replacingPhotoId;
    e.target.value = '';
    if (!file || !targetId) return;

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      if (typeof dataUrl !== 'string') return;
      const img = new Image();
      img.onload = () => {
        const rawRatio =
          img.naturalHeight > 0 ? img.naturalWidth / img.naturalHeight : 1.33;
        const clampedRatio = Math.min(
          2.0,
          Math.max(0.58, Number(rawRatio.toFixed(2)))
        );
        onChange({
          photos: state.photos.map((p) =>
            p.id === targetId ? { ...p, image: dataUrl, ratio: clampedRatio } : p
          ),
        });
        setReplacingPhotoId(null);
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  const handleFileToDataUrl = (
    e: React.ChangeEvent<HTMLInputElement>,
    cb: (dataUrl: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        cb(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const moveBottomSection = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= state.bottomOrder.length) return;
    const next = [...state.bottomOrder];
    [next[index], next[target]] = [next[target], next[index]];
    onChange({ bottomOrder: next });
  };

  const appendThunderTag = (tag: string) => {
    const current = state.thunderPoints.trim();
    if (current.includes(tag)) return;
    const sep = current ? ' / ' : '';
    const next = (current + sep + tag).slice(0, MAX_THUNDER_LEN);
    onChange({ thunderPoints: next });
  };

  return (
    <div className="space-y-5 pb-12">
      {/* Workspace Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-indigo-500/15 via-sky-500/10 to-amber-500/15 border border-white/12 p-3.5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-bold text-white flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            星結帖 ホシムスビ·扩列卡工作台
          </div>
          <p className="text-[11px] text-zinc-400 mt-0.5">
            带 <span className="text-rose-400">*</span> 为导出前校验必填项，番剧与角色支持直接从 Bangumi 素材库挑选
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onResetEmpty}
            className="px-2.5 py-1.5 rounded-xl text-xs font-medium bg-white/8 hover:bg-white/14 text-zinc-300 transition cursor-pointer"
          >
            清空重填
          </button>
        </div>
      </div>

      {/* 1. Theme & Layout Selector */}
      <section className="rounded-2xl bg-[#13151b] border border-white/10 p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Palette className="w-4 h-4 text-amber-400" />
            视觉风格主题
          </h3>
        </div>

        <div
          className={`grid grid-cols-1 ${
            wideMode ? 'sm:grid-cols-2 lg:grid-cols-3' : 'sm:grid-cols-2'
          } gap-2.5`}
        >
          {THEME_METAS.map((t) => {
            const active = state.theme === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onChange({ theme: t.id })}
                className={`text-left rounded-xl p-3 border transition relative overflow-hidden cursor-pointer ${
                  active
                    ? 'border-white bg-white/12 shadow-[0_0_20px_rgba(255,255,255,0.12)]'
                    : 'border-white/10 bg-[#191c24] hover:border-white/25'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-9 h-9 rounded-lg shrink-0 border border-white/20 shadow-sm"
                    style={{ background: t.previewBg }}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-bold text-white truncate">
                        {t.name}
                      </span>
                      <span
                        className="text-[10px] px-1.5 py-0.5 rounded font-bold shrink-0"
                        style={{
                          backgroundColor: `${t.accentHex}24`,
                          color: t.id === 'endfield' ? '#fde047' : t.accentHex,
                        }}
                      >
                        {t.badgeText}
                      </span>
                    </div>
                    <div className="text-[10px] font-mono-tech text-zinc-400 truncate mt-0.5">
                      {t.inspiration}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Layout Mode */}
        <div className="pt-2 border-t border-white/8">
          <div className="text-xs font-bold text-zinc-300 flex items-center gap-1.5 mb-2">
            <LayoutGrid className="w-3.5 h-3.5 text-sky-400" />
            整体构图版式
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {LAYOUT_OPTIONS.map((opt) => {
              const active = state.layoutMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChange({ layoutMode: opt.id })}
                  className={`rounded-xl p-2.5 text-left border transition cursor-pointer ${
                    active
                      ? 'bg-sky-500/18 border-sky-400 text-white'
                      : 'bg-[#191c24] border-white/8 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <div className="text-xs font-bold">{opt.name}</div>
                  <div className="text-[10px] text-zinc-400 mt-0.5 leading-snug">
                    {opt.desc}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. Core Center Identity: Avatar + Nickname + Gender + MBTI + IP + Birth */}
      <section
        id="sec-profile"
        className="rounded-2xl bg-[#13151b] border border-white/10 p-4 space-y-5"
      >
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <UserCheck className="w-4 h-4 text-sky-400" />
          中枢个人档案
        </h3>

        {/* Avatar Upload */}
        <div
          className={`rounded-xl p-3.5 bg-[#191c24] border transition ${
            hasFieldError('avatar')
              ? 'border-rose-500/80 shadow-[0_0_0_1px_rgba(244,63,94,0.3)]'
              : 'border-white/10'
          }`}
        >
          <div className="flex items-center gap-4">
            <div
              onClick={() => avatarInputRef.current?.click()}
              className="relative w-20 h-20 rounded-full border-2 border-dashed border-sky-400/60 hover:border-sky-300 bg-black/40 flex items-center justify-center overflow-hidden shrink-0 cursor-pointer group"
            >
              {state.avatar ? (
                <>
                  <img
                    src={state.avatar}
                    alt="Avatar"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                    <Camera className="w-5 h-5 text-white" />
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center text-zinc-400 group-hover:text-sky-300 transition">
                  <Upload className="w-5 h-5 mb-0.5" />
                  <span className="text-[10px]">上传头像</span>
                </div>
              )}
            </div>

            <div className="flex-1 min-w-0 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white">
                  中心圆框头像 <span className="text-rose-400">*</span>
                </span>
                {state.avatar && (
                  <button
                    type="button"
                    onClick={() => onChange({ avatar: '' })}
                    className="text-[11px] text-zinc-400 hover:text-rose-400 cursor-pointer"
                  >
                    移除头像
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => avatarInputRef.current?.click()}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-sky-500 hover:bg-sky-400 text-white transition cursor-pointer flex items-center gap-1.5"
                >
                  <Upload className="w-3.5 h-3.5" />
                  上传本地头像
                </button>
                <button
                  type="button"
                  onClick={() => setAvatarLibraryOpen(true)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-400/15 hover:bg-amber-400/25 text-amber-300 border border-amber-400/35 transition cursor-pointer flex items-center gap-1.5"
                >
                  <UserRound className="w-3.5 h-3.5" />
                  从角色库选头像
                </button>
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    handleFileToDataUrl(e, (url) => onChange({ avatar: url }))
                  }
                  className="hidden"
                />
              </div>

              <p className="text-[10.5px] text-zinc-500">
                支持本地相册上传，或直接检索 Bangumi 二次元角色立绘作为头像
              </p>

              <BgmAssetLibraryModal
                open={avatarLibraryOpen}
                mode="character"
                selectionMode="single"
                title="从角色素材库挑选头像"
                existingImages={state.avatar ? [state.avatar] : []}
                onClose={() => setAvatarLibraryOpen(false)}
                onSelectSingle={(asset) => onChange({ avatar: asset.image })}
              />
            </div>
          </div>
        </div>

        {/* Nickname & Gender */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-bold text-zinc-300 mb-1.5">
              圈名 / CN <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              value={state.nickname}
              maxLength={16}
              onChange={(e) => onChange({ nickname: e.target.value })}
              placeholder="输入你的圈名（必填）"
              className={`w-full rounded-xl bg-[#191c24] border px-3 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none transition ${
                hasFieldError('nickname')
                  ? 'border-rose-500/80 focus:border-rose-400'
                  : 'border-white/12 focus:border-sky-400'
              }`}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-300 mb-1.5">
              性别 <span className="text-rose-400">*</span>
            </label>
            <div
              className={`grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#191c24] border ${
                hasFieldError('gender') ? 'border-rose-500/80' : 'border-white/12'
              }`}
            >
              {GENDER_PRESETS.map((g) => {
                const active = state.gender === g.value;
                return (
                  <button
                    key={g.value}
                    type="button"
                    onClick={() => onChange({ gender: g.value })}
                    className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      active
                        ? g.value === '女'
                          ? 'bg-rose-500 text-white shadow-sm'
                          : 'bg-sky-500 text-white shadow-sm'
                        : 'text-zinc-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <GenderIcon gender={g.value} colored={!active} />
                    <span>{g.value}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* MBTI Figure 1 Component */}
        <MbtiPicker
          value={state.mbti}
          onChange={(mbti) => onChange({ mbti })}
        />

        {/* IP Selector */}
        <div id="sec-ip">
          <IpSelector
            ips={state.ips}
            onChange={(ips) => onChange({ ips })}
            hasError={hasFieldError('ips')}
          />
        </div>

        {/* Birth Date -> Derived Age + Year Short + Zodiac */}
        <div
          id="sec-birth"
          className={`rounded-xl p-3.5 bg-[#181a20] border space-y-3 transition ${
            hasFieldError('birthDate')
              ? 'border-rose-500/80 shadow-[0_0_0_1px_rgba(244,63,94,0.3)]'
              : 'border-white/10'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-bold text-zinc-300 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-amber-400" />
              出生日期
              <span className="text-rose-400">*</span>
            </label>
            {birthInfo.valid && (
              <div className="flex items-center gap-1.5 text-xs font-mono-tech">
                <span className="px-2 py-0.5 rounded-md bg-amber-400/15 text-amber-300 border border-amber-400/30">
                  {birthInfo.yearShort}代 / {birthInfo.age}岁
                </span>
                <span className="px-2 py-0.5 rounded-md bg-purple-500/15 text-purple-300 border border-purple-400/30">
                  {birthInfo.zodiacSymbol} {birthInfo.zodiac}
                </span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
            <input
              type="date"
              value={state.birthDate}
              max={new Date().toISOString().slice(0, 10)}
              min="1960-01-01"
              onChange={(e) => onChange({ birthDate: e.target.value })}
              className="w-full rounded-lg bg-[#101217] border border-white/15 px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400 scheme-dark"
            />

            {/* Display Option Switcher */}
            <div className="space-y-1.5">
              <div className="text-[11px] text-zinc-400">卡面年龄展示格式：</div>
              <div className="grid grid-cols-2 gap-1.5 bg-[#101217] p-1 rounded-lg border border-white/10">
                <button
                  type="button"
                  onClick={() => onChange({ ageDisplayMode: 'yearShort' })}
                  className={`py-1.5 px-2 rounded-md text-xs font-bold transition cursor-pointer ${
                    state.ageDisplayMode === 'yearShort'
                      ? 'bg-amber-400 text-black'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  年份后两位 ({birthInfo.valid ? `"${birthInfo.yearShort}"` : '"01"'})
                </button>
                <button
                  type="button"
                  onClick={() => onChange({ ageDisplayMode: 'age' })}
                  className={`py-1.5 px-2 rounded-md text-xs font-bold transition cursor-pointer ${
                    state.ageDisplayMode === 'age'
                      ? 'bg-amber-400 text-black'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  周岁年龄 ({birthInfo.valid ? `"${birthInfo.age}岁"` : '"25岁"'})
                </button>
              </div>
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-zinc-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={state.showZodiac}
              onChange={(e) => onChange({ showZodiac: e.target.checked })}
              className="rounded accent-amber-400"
            />
            展示星座
          </label>
        </div>
      </section>

      {/* 3. Four Interest Modules */}
      <section id="sec-modules">
        <ModuleEditor
          modules={state.modules}
          moduleOrder={state.moduleOrder}
          onChangeModules={(modules) => onChange({ modules })}
          onChangeOrder={(moduleOrder) => onChange({ moduleOrder })}
          hasError={hasFieldError('modules')}
        />
      </section>

      {/* 4. Bottom Sections (Reorderable: Thunder Points, Supplement, Contact/QR) */}
      <section
        id="sec-bottom"
        className="rounded-2xl bg-[#13151b] border border-white/10 p-4 space-y-4"
      >
        <div>
          <h3 className="text-sm font-bold text-white">
            下方详情区域 & 自由排版顺序
          </h3>
          <p className="text-[11px] text-zinc-400 mt-0.5">
            点击每个模块右上角上下箭头，可自由调整它们在扩列卡底部的上下排版次序
          </p>
        </div>

        {state.bottomOrder.map((secKey, idx) => {
          const meta = BOTTOM_LABELS[secKey];
          const OrderButtons = (
            <div className="flex items-center gap-1">
              <span className="text-[10px] font-mono-tech text-zinc-500 mr-1">
                #{idx + 1}
              </span>
              <button
                type="button"
                disabled={idx === 0}
                onClick={() => moveBottomSection(idx, -1)}
                title="上移此区块"
                className="p-1 rounded bg-white/5 hover:bg-white/12 text-zinc-300 disabled:opacity-25 cursor-pointer"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={idx === state.bottomOrder.length - 1}
                onClick={() => moveBottomSection(idx, 1)}
                title="下移此区块"
                className="p-1 rounded bg-white/5 hover:bg-white/12 text-zinc-300 disabled:opacity-25 cursor-pointer"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
            </div>
          );

          if (secKey === 'photos') {
            return (
              <div
                key="photos"
                className="rounded-xl p-3.5 bg-[#181a20] border border-white/10 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Images className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                    <span className="text-xs font-bold text-white truncate">
                      {meta.title}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/8 text-zinc-400 shrink-0">
                      {meta.badge} · {state.photos.length}/6
                    </span>
                  </div>
                  {OrderButtons}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[11px] text-zinc-400">
                    自动识别横竖比例并等高自适应排版（未上传时卡面自动隐藏）
                  </p>
                  <div className="flex items-center gap-1.5">
                    {state.photos.length > 0 && (
                      <button
                        type="button"
                        onClick={() => onChange({ photos: [] })}
                        className="px-2 py-1 rounded-lg text-[11px] bg-white/6 hover:bg-rose-500/20 text-zinc-400 hover:text-rose-300 transition cursor-pointer"
                      >
                        清空照片
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={state.photos.length >= 6}
                      onClick={() => photosInputRef.current?.click()}
                      className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-sky-500 hover:bg-sky-400 disabled:opacity-40 text-white flex items-center gap-1 transition cursor-pointer"
                    >
                      <ImagePlus className="w-3.5 h-3.5" />
                      上传照片
                    </button>
                    <input
                      ref={photosInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleUploadPhotos}
                      className="hidden"
                    />
                    <input
                      ref={replacePhotoInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleReplaceSinglePhoto}
                      className="hidden"
                    />
                  </div>
                </div>

                {state.photos.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {state.photos.map((photo, pIdx) => (
                      <div
                        key={photo.id}
                        className="flex items-center gap-2 p-2 rounded-lg bg-[#101217] border border-white/10"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setReplacingPhotoId(photo.id);
                            replacePhotoInputRef.current?.click();
                          }}
                          title="点击更换此照片"
                          className="relative w-12 h-12 rounded-md overflow-hidden bg-black/40 shrink-0 border border-white/15 hover:border-sky-400 group cursor-pointer"
                        >
                          <img
                            src={photo.image}
                            alt={photo.caption || `照片 ${pIdx + 1}`}
                            className="w-full h-full object-cover"
                          />
                          <span className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                            <Camera className="w-3.5 h-3.5 text-white" />
                          </span>
                        </button>
                        <div className="flex-1 min-w-0 space-y-1">
                          <input
                            type="text"
                            maxLength={16}
                            value={photo.caption}
                            onChange={(e) => {
                              const next = state.photos.map((item, i) =>
                                i === pIdx
                                  ? { ...item, caption: e.target.value }
                                  : item
                              );
                              onChange({ photos: next });
                            }}
                            placeholder="照片小标题（选填）"
                            className="w-full rounded bg-black/35 border border-white/10 px-2 py-1 text-[11px] text-white placeholder:text-zinc-600 focus:outline-none focus:border-sky-400"
                          />
                          <div className="flex items-center justify-between text-[10px] text-zinc-500">
                            <button
                              type="button"
                              onClick={() => {
                                setReplacingPhotoId(photo.id);
                                replacePhotoInputRef.current?.click();
                              }}
                              className="text-sky-400 hover:text-sky-300 font-medium cursor-pointer"
                            >
                              换图 · {photo.ratio >= 1.15 ? '横' : photo.ratio <= 0.88 ? '竖' : '方'}
                            </button>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                disabled={pIdx === 0}
                                onClick={() => {
                                  const next = [...state.photos];
                                  [next[pIdx - 1], next[pIdx]] = [
                                    next[pIdx],
                                    next[pIdx - 1],
                                  ];
                                  onChange({ photos: next });
                                }}
                                className="p-0.5 hover:text-white disabled:opacity-25 cursor-pointer"
                              >
                                <ArrowUp className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                disabled={pIdx === state.photos.length - 1}
                                onClick={() => {
                                  const next = [...state.photos];
                                  [next[pIdx + 1], next[pIdx]] = [
                                    next[pIdx],
                                    next[pIdx + 1],
                                  ];
                                  onChange({ photos: next });
                                }}
                                className="p-0.5 hover:text-white disabled:opacity-25 cursor-pointer"
                              >
                                <ArrowDown className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  onChange({
                                    photos: state.photos.filter(
                                      (_, i) => i !== pIdx
                                    ),
                                  })
                                }
                                className="p-0.5 text-zinc-400 hover:text-rose-400 cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          }

          if (secKey === 'thunder') {
            return (
              <div
                key="thunder"
                className={`rounded-xl p-3.5 bg-[#181a20] border space-y-2.5 transition ${
                  hasFieldError('thunderPoints')
                    ? 'border-rose-500/80 shadow-[0_0_0_1px_rgba(244,63,94,0.3)]'
                    : 'border-white/10'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                    <span className="text-xs font-bold text-white">{meta.title}</span>
                    <span className="text-rose-400 text-xs">*</span>
                  </div>
                  {OrderButtons}
                </div>

                <div className="relative">
                  <textarea
                    rows={3}
                    maxLength={MAX_THUNDER_LEN}
                    value={state.thunderPoints}
                    onChange={(e) => onChange({ thunderPoints: e.target.value })}
                    placeholder="描述你的雷点与交友边界，保持排版美观建议精炼表达（必填，限 120 字）"
                    className="w-full rounded-lg bg-[#101217] border border-white/12 p-2.5 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-rose-400 resize-none"
                  />
                  <span
                    className={`absolute bottom-2 right-2.5 text-[10px] font-mono-tech ${
                      state.thunderPoints.length >= MAX_THUNDER_LEN
                        ? 'text-rose-400'
                        : 'text-zinc-500'
                    }`}
                  >
                    {state.thunderPoints.length} / {MAX_THUNDER_LEN}
                  </span>
                </div>

                {/* Quick tags */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] text-zinc-500">快捷点选：</span>
                  {THUNDER_QUICK_TAGS.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => appendThunderTag(tag)}
                      className="text-[11px] px-2 py-0.5 rounded-md bg-white/6 hover:bg-rose-500/20 text-zinc-300 hover:text-rose-200 border border-white/8 transition cursor-pointer"
                    >
                      + {tag}
                    </button>
                  ))}
                </div>
              </div>
            );
          }

          if (secKey === 'supplement') {
            return (
              <div
                key="supplement"
                className="rounded-xl p-3.5 bg-[#181a20] border border-white/10 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white">{meta.title}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/8 text-zinc-400">
                      {meta.badge}
                    </span>
                  </div>
                  {OrderButtons}
                </div>

                <div className="relative">
                  <textarea
                    rows={3}
                    maxLength={MAX_SUPPLEMENT_LEN}
                    value={state.supplement}
                    onChange={(e) => onChange({ supplement: e.target.value })}
                    placeholder="选填：如三次元爱好、乐器、COS/摄影经历、漫展坐标、游戏成就等（不填则在卡面自动隐藏）"
                    className="w-full rounded-lg bg-[#101217] border border-white/12 p-2.5 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-sky-400 resize-none"
                  />
                  <span className="absolute bottom-2 right-2.5 text-[10px] font-mono-tech text-zinc-500">
                    {state.supplement.length} / {MAX_SUPPLEMENT_LEN}
                  </span>
                </div>
              </div>
            );
          }

          return (
            <div
              key="contact"
              className={`rounded-xl p-3.5 bg-[#181a20] border space-y-3 transition ${
                hasFieldError('contact')
                  ? 'border-rose-500/80 shadow-[0_0_0_1px_rgba(244,63,94,0.3)]'
                  : 'border-white/10'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <QrCode className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-xs font-bold text-white">{meta.title}</span>
                  <span className="text-rose-400 text-xs">*</span>
                </div>
                {OrderButtons}
              </div>

              {/* Vector Logo Account Inputs (Figure 3 QQ & Figure 4 WeChat — no text labels) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="flex items-center gap-2 rounded-lg bg-[#101217] border border-white/12 px-2.5 py-2 focus-within:border-sky-400 transition">
                  <QqLogoIcon className="w-4 h-4" colored />
                  <input
                    type="text"
                    maxLength={30}
                    value={state.contact.qq}
                    onChange={(e) =>
                      onChange({
                        contact: { ...state.contact, qq: e.target.value },
                      })
                    }
                    placeholder="输入号码（选填其一）"
                    className="w-full bg-transparent text-xs text-white placeholder:text-zinc-600 focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-2 rounded-lg bg-[#101217] border border-white/12 px-2.5 py-2 focus-within:border-emerald-400 transition">
                  <WechatLogoIcon className="w-4.5 h-4.5" colored />
                  <input
                    type="text"
                    maxLength={30}
                    value={state.contact.wechat}
                    onChange={(e) =>
                      onChange({
                        contact: { ...state.contact, wechat: e.target.value },
                      })
                    }
                    placeholder="输入账号（选填其一）"
                    className="w-full bg-transparent text-xs text-white placeholder:text-zinc-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <input
                  type="text"
                  maxLength={32}
                  value={state.contact.note}
                  onChange={(e) =>
                    onChange({
                      contact: {
                        ...state.contact,
                        note: e.target.value,
                      },
                    })
                  }
                  placeholder="扩列暗号 / 备注说明（选填，如：备注圈名秒通过）"
                  className="w-full rounded-lg bg-[#101217] border border-white/12 px-2.5 py-2 text-xs text-white placeholder:text-zinc-600 focus:outline-none focus:border-emerald-400"
                />
              </div>

              {/* QR Upload Box */}
              <div className="flex items-center gap-3 p-2.5 rounded-lg bg-[#101217] border border-white/10">
                <div
                  onClick={() => qrInputRef.current?.click()}
                  className="w-16 h-16 rounded-lg border border-dashed border-emerald-400/50 hover:border-emerald-300 bg-black/40 flex items-center justify-center overflow-hidden shrink-0 cursor-pointer"
                >
                  {state.contact.qrCode ? (
                    <img
                      src={state.contact.qrCode}
                      alt="QR Code"
                      className="w-full h-full object-contain bg-white p-0.5"
                    />
                  ) : (
                    <QrCode className="w-6 h-6 text-zinc-500" />
                  )}
                </div>

                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-zinc-200">
                      上传扩列二维码（选填其一）
                    </span>
                    {state.contact.qrCode && (
                      <button
                        type="button"
                        onClick={() =>
                          onChange({
                            contact: { ...state.contact, qrCode: '' },
                          })
                        }
                        className="text-[11px] text-zinc-400 hover:text-rose-400 flex items-center gap-0.5 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        移除
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => qrInputRef.current?.click()}
                      className="px-2.5 py-1 rounded-md text-xs font-medium bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 transition cursor-pointer"
                    >
                      选择二维码图片
                    </button>
                    <input
                      ref={qrInputRef}
                      type="file"
                      accept="image/*"
                      onChange={(e) =>
                        handleFileToDataUrl(e, (url) =>
                          onChange({
                            contact: { ...state.contact, qrCode: url },
                          })
                        )
                      }
                      className="hidden"
                    />
                    <span className="text-[10px] text-zinc-500 truncate">
                      账号与二维码填任一即可通过必填校验
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
};
