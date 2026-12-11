# AGENTS.md — 星結帖 ホシムスビ·扩列卡 (HOSHIMUSUBI)

AI Coding Agent specification and project invariants for `Friend-Request-Card`. Read this file before modifying UI, schemas, themes, or export logic.

## 1. Project Overview & Commands

- **Brand Identity**: **星結帖 ホシムスビ·扩列卡** (`HOSHIMUSUBI`), bespoke orbital-knot SVG emblem (`src/components/BrandLogo.tsx`, `public/favicon.svg`).
- **Stack**: Vite 6 + React 19 + TypeScript (`strict`) + Tailwind CSS v4 (`@tailwindcss/vite`) + `modern-screenshot` (`domToPng`) + `lucide-react`.
- **Commands**:
  - Dev server: `npm run dev` (default `http://localhost:5173`)
  - Typecheck & production build: `npm run build` (`tsc -b && vite build` — must pass with 0 errors before completion)
  - Cloudflare Pages local emulator: `npm run pages:dev` (builds and serves via `wrangler pages dev dist --port 8788`)

## 2. Card Versioning & Promo Footer Protocol (Mandatory)

- **Single Source of Truth**: `CARD_VERSION` in `src/constants/version.ts` (currently `'ver 1.7'`), rendered at the **bottom-left corner** of both Poster and Mobile Long-Card footers in `src/components/CardCanvas.tsx`.
- **Promo QR Footer**: Bottom-right corner of both Poster and Mobile footers renders the "做同款" vector QR (`src/components/PromoQrCode.tsx`) and display URL resolved by `getPromoSiteUrl()` (`src/constants/site.ts`, preferring `VITE_SITE_URL` and falling back to `window.location.origin`).
- **When to Bump**: Increment `CARD_VERSION` (e.g., `ver 1.1` for notable feature/theme additions, `ver 2.0` for major architectural or layout overhauls) whenever delivering a major update. Keep minor bugfixes/typo tweaks on the current version unless requested.

## 3. Domain Schema & Form Validation Invariants

All required-field checks live in `src/utils/validation.ts` and block PNG export until satisfied:

1. **中心圆框头像 (`avatar`)** — **Required**. Circular portrait frame; never draw orbital lines across the face/portrait area.
2. **圈名 (`nickname`)** — **Required** (`<= 16` chars).
3. **性别 (`gender`)** — **Required**. Strictly binary `'男' | '女'`. Render with custom vector `♂` / `♀` SVG (`src/components/GenderIcon.tsx`) — **never** use face emojis (`👦`/`👧`).
4. **MBTI (`mbti`)** — **Optional**. 4-column dual-half toggle selector (`E/I`, `S/N`, `T/F`, `J/P` in `src/components/MbtiPicker.tsx`). When all 4 dimensions are selected, display as a standalone attribute pill (`✦ INTJ`) alongside Gender/Age/Zodiac — **never** overlap the bottom of the avatar circle.
5. **常驻 IP (`ips`)** — **Required**, max 2 entries (`src/components/IpSelector.tsx`). Split into **国内 / 国外 Tabs**:
   - Domestic: `province` required, `city` optional.
   - Overseas: `country` required, `city` optional.
   - Card display rule: **1 IP** renders `[IP · 地区]` **without** `主`/`副` labels; **2 IPs** merge into **one single capsule** marking `[主 地区1  副 地区2]`.
6. **出生日期 (`birthDate`)** — **Required**. Auto-derives age, 2-digit birth year (`"01"`), and zodiac (`src/data/locations.ts`). Supports toggling display between `"01"` (年份后两位) and `"25岁"` (周岁年龄), plus `"展示星座"` checkbox.
7. **四周兴趣模块 (`modules`: `我看`, `我听`, `我推`, `我玩`)** — Individually optional, but **at least 2 enabled non-empty modules** are required.
   - English subtitle for `我看` is strictly `"ANIME"` (`我听`: `"DISCOGRAPHY"`, `我推`: `"MY OSHI"`, `我玩`: `"GAMING"`).
   - Every card item must support in-place image replacement (`换图` / clicking thumbnail), inline title editing, per-image zoom and positioning (`调整图片`), reordering, and custom image upload. Keep the saved `cover`/`contain` framing as the baseline for existing drafts.
8. **照片展示 (`photos`)** — **Optional** (`<= 6` photos). Measures natural `width / height` ratio on upload/replace and renders proportional equal-height justified flex rows (`chunkPhotoRows`). Auto-hides completely on the card when empty.
9. **雷点介绍 (`thunderPoints`)** — **Required** (`<= 120` chars, with quick-insert tags).
10. **补充说明 (`supplement`)** — **Optional** (`<= 150` chars). Auto-hides completely on the card when empty.
11. **联系方式 & 二维码 (`contact`: `qq`, `wechat`, `note`, `qrCode`)** — **Required** (at least one of `qq`, `wechat`, or `qrCode` must be provided).
    - Render QQ and WeChat strictly using the pure vector silhouette SVGs (`QqLogoIcon`, `WechatLogoIcon` in `src/components/SocialIcons.tsx`) — **never** render text prefixes like `"QQ:"`, `"微信:"`, or `"WX:"` on the card.

## 4. Visual Themes, Layout & Workspace UX Guardrails

- **7 Official-Site Inspired Themes** (`src/index.css`, `src/data/presets.ts`, `src/components/CardCanvas.tsx`):
  - `zzz` (绝区零 CRT + `#D8FA00`/`#FF5500` oversized street capsules)
  - `avemujica` (Ave Mujica gothic crimson-plum velvet + `#C9A66B` antique brass + Roman Act numerals)
  - `bandori` (BanG Dream! 5-line musical staff + `#FF3B7F` rose ribbon + `#FFB800` stars)
  - `astral` (Honkai: Star Rail deep cosmos glass + champagne gold filigree)
  - `endfield` (Arknights: Endfield light Swiss tactical grid + `#FFE600` hazard accents)
  - `schale` (Blue Archive translucent sky blue + `-12deg` skewed badges)
  - `phantom` (Persona 5 crimson/black halftone + oversized dual-cutout `我看/我听/我推/我玩` blocks)
  - `nte` (Neverness to Everness / 异环 twilight urban grid + `#2EF2C9` mint × `#9D5CFF` anomaly violet × `#FF4DA6` magenta + interlocking loop emblem)
  - `wuwa` (Wuthering Waves / 鸣潮 obsidian-charcoal acoustic terminal + `#E2C57E` Tacet gold × `#72E6E8` tide aqua + Tacet Mark & harmonic waveforms)
  - `dota2` (DOTA 2 volcanic obsidian-slate + `#C23C2A` Dire ember crimson + `#D4AD6A` Aegis bronze-gold + forged battlefield & Aegis SVG emblems)
  - `transpride` (蓝粉白 🍥 authentic Monica Helms 5-stripe pastel triad `#5BCEFA`/`#F5A9B8`/`#FFFFFF` + crisp vector narutomaki 🍥 + deep plum-navy ink for accessible contrast)
- **Strict Aesthetic Bans**:
  - **No background text watermarks** on any theme card.
  - Keep `orbit` (`柔和星轨环绕`) soft, upright (`0deg` pod rotation), and rounded (`rounded-[28px]` cloud-glass pods + whisper-soft hairlines). Do not reintroduce jagged polygon cuts or tilted module boxes.
  - Dark themes (`isDarkTheme: true`) must apply a light silver-pearl backing on `fit === 'contain'` transparent dark logos (e.g., LOL Worlds logo).
- **Workspace & Responsive Architecture** (`src/App.tsx`):
  - Desktop (`xl:`): Maintain **independent scrollbars** on Left Editor and Right Canvas, **draggable vertical split resizer** (`cursor-col-resize`, double-click reset), and top-bar view switcher (`填写表单 | 分栏同屏 | 扩列卡画布` + top-left collapse toggle). Keep `[海报版 | 手机长图]` solely in the canvas toolbar (no duplicate top-bar format buttons).
  - Dual `renderMode` (`'poster'` 940px -> `1880px` @2x PNG vs `'mobile'` 420px -> `1050px` @2.5x PNG): Do not use viewport `@media (min-width: ...)` inside `CardCanvas` to switch between poster and mobile layouts, or offscreen desktop exports of `手机长图` will break. Wrap live `poster` preview in `ScaledPreviewStage` so narrow viewports scale proportionally with zero horizontal overflow.
- **Data & Asset Hygiene**:
  - Preserve backwards-compatible `localStorage` migration (`migrateLoadedState` on `acg_friend_request_card_v3`) so existing user profiles and uploaded cards are never wiped on schema updates (including stripping deprecated `/presets/*` URLs).
  - **No Static Preset Images**: Do not reintroduce bundled sample images under `public/presets/` or demo-fill buttons. Interest modules (`我看`/`我推`) and avatar selection use the hybrid Bangumi (`bgm.tv`) asset library (`src/data/bgmCurated.ts` + `src/utils/bgmApi.ts` + `src/components/BgmAssetLibraryModal.tsx`) alongside local file upload.
  - **Same-Origin Proxy & PNG Export**: Route all Bangumi API and image requests through `/api/bgm/*` and `/img/bgm/*` (configured in `vite.config.ts`, `docker/nginx.conf`, and Cloudflare Pages `functions/api/bgm/[[path]].ts` + `functions/img/bgm/[[path]].ts`), and keep `crossOrigin="anonymous"` on non-`data:` `<img>` elements in `CardCanvas.tsx` so `domToPng` never fails with tainted canvas errors.
  - Never modify or delete the user's raw source directory `扩列卡/`.
