# 星結帖 (HOSHIMUSUBI) 存储架构、安全加固与查询提速改造方案

> **文档用途**：供开发 / Codex 按优先级分步执行的工程落地方案。  
> **前置约束**：执行前请先阅读根目录 `AGENTS.md`，严格遵守其中所有不变量（尤其是：老用户数据平滑迁移不丢失、`CardCanvas` 导出 PNG 必须同源无 CORS 污染、禁止修改 `扩列卡/` 目录、交付前必须通过 `npm run build` 0 报错）。

---

## 0. 背景与容量评估（Cloudflare Pages Functions 额度）

- **静态资源**（HTML/JS/CSS/`public/*`）：Cloudflare Pages 无限免费，不消耗额度。
- **动态代理**（`functions/api/*` 与 `functions/img/*`）：共享 Cloudflare Workers/Pages Functions 额度：
  - **Free 计划**：**100,000 次请求 / 天**（UTC 00:00 重置，全账号所有 Workers/Pages 共享），单次 CPU 上限 10ms；超限直接返回 Error 1027。
  - **Paid 计划（$5/月）**：**10,000,000 次请求 / 月**（超出 $0.30 / 百万次）。
- **当前消耗测算**：
  - 每次打开素材库弹窗或搜索一次返回 ~24 张图，目前所有缩略图都走 `/img/*` 代理；一个新用户做完 1 张扩列卡约消耗 **150 ~ 350 次 Function 调用**（其中 **95%+ 是弹窗缩略图预览**）。
  - **当前上限**：Free 额度大约 **300 ~ 600 日活新用户** 就会打满。
  - **优化后预期**：弹窗预览直连上游 CDN（`referrerPolicy="no-referrer"`）+ 选中入卡才走 `/img/*` + 前端缓存 + IME 防抖后，单用户消耗可降至 **15 ~ 25 次**，Free 额度可支撑 **4,000 ~ 6,500 日活新用户**（降本 ~90%）。

---

## 1. [P0] 存储架构升级：客户端压缩 + IndexedDB 持久化

### 现状问题
1. `src/components/EditorPanel.tsx`（L77–174）和 `src/components/ModuleEditor.tsx`（L108–175）均使用 `FileReader.readAsDataURL(file)` 将原图无压缩直存 Base64（体积膨胀 ~33%）。
2. `src/App.tsx`（L159–165）在 `useEffect([state])` 中同步 `JSON.stringify(state)` 写入 `localStorage`（上限 ~5MB），外层为**空 `catch {}`**，超限后**静默失败**导致后续所有编辑在刷新后丢失。
3. 无防抖，大图存在时每次输入文字都会同步序列化数 MB JSON，造成主线程卡顿。

### 改造要求

#### 1.1 新增客户端图片压缩工具 `src/utils/imageCompress.ts`
- 提供 `compressImageFile(file: File, preset: 'avatar' | 'qr' | 'card' | 'photo'): Promise<{ blob: Blob; width: number; height: number }>`：
  - 尺寸上限（保持宽高比，不放大原图）：
    - `avatar` / `qr`：长边 `<= 640px`
    - `card`（四周兴趣卡片）：长边 `<= 600px`
    - `photo`（照片展示）：长边 `<= 1280px`
  - 优先导出 `image/webp`（quality `0.85`，保留透明通道以兼容 `fit === 'contain'` 透明 Logo），不支持 WebP 时回退 `image/jpeg`（不透明）或 `image/png`。
  - 保护限制：校验 `file.type.startsWith('image/')`，拒绝超大单文件（如 `> 25MB`）并给出友好提示；单次批量上传最多 12 张。

#### 1.2 新增 IndexedDB 存储模块 `src/utils/storage.ts`
- 使用原生 IndexedDB（无需引入重型依赖），数据库名 `hoshimusubi_db`，版本 `1`，包含两个 ObjectStore：
  - `blobs`：主键 `id`（形如 `idb://img_<uuid>`），值 `{ id, blob: Blob, createdAt: number }`。
  - `kv`：存卡片结构化状态（key: `'card_state_v4'`），其中所有本地上传图片字段存储 `idb://img_...` 引用而非 Base64；在线素材库图片继续存 `/img/...` 路径。
- 提供运行时 `ObjectURL` 管理器：
  - 水合阶段将 state 中所有 `idb://` 引用从 `blobs` 读取并映射为 `blob:` URL 供 UI 与 `CardCanvas` 渲染（保持 `FriendCardState` 对外渲染透明，或在状态中存 `idb://` + 提供 `resolveImageSrc` / 内存映射表，注意 `CardCanvas` 和 `domToPng` 必须能直接渲染 `blob:` URL）。
  - **推荐简洁做法**：在内存中维持 `idbRef <-> blobUrl` 双向映射：
    - 上传压缩后：`saveBlob(blob)` -> 写入 IndexedDB 返回 `idb://...`，同时创建 `blob:` URL 存入双向表并放进 React `state`（这样现有所有组件 `src={item.image}` 和 `domToPng` 无需大改）。
    - 持久化保存时：将 `state` 克隆并把其中的 `blob:` URL 替换回对应的 `idb://...` 引用后写入 IndexedDB `kv`（`300ms` debounce）。
    - 启动加载时：从 IndexedDB `kv` 读出状态，把其中的 `idb://...` 批量读取 `Blob` 并转回 `blob:` URL 水合进 React `state`（加 loading 占位防闪白，或先渲染默认态待水合完成替换）。
- **孤立 Blob 垃圾回收（GC）**：
  - 每次清空重填或定期保存时，对比当前 `state` 引用的所有 `idb://` ID，删除 `blobs` 中不再被引用的旧记录并 `URL.revokeObjectURL`。
- **老用户 `localStorage` 平滑迁移**：
  - 若 IndexedDB `kv` 中无记录，读取旧 `localStorage.getItem('acg_friend_request_card_v3')` 并经过 `migrateLoadedState`。
  - 将其中所有 `data:image/...` 字段转成 `Blob` 存入 IndexedDB `blobs`，迁移成功后写入 IndexedDB `kv` 并移除旧 `localStorage` key，确保老用户数据 0 丢失。
- **异常可观测**：
  - 如果 IndexedDB 不可用（如某些极端隐私模式）或存储空间已满，降级并向用户展示顶部非阻塞警告提示，**禁止空 `catch {}` 静默吞错**。

---

## 2. [P0] 代理层与安全漏洞加固

### 2.1 Cloudflare Pages Functions 加固
涉及文件：
- `functions/api/bgm/[[path]].ts`
- `functions/api/itunes/[[path]].ts`
- `functions/api/steam/[[path]].ts`
- `functions/img/bgm/[[path]].ts`
- `functions/img/itunes/[[path]].ts`
- `functions/img/steam/[[path]].ts`

改造要求：
1. **严格路径与方法白名单**：
   - `functions/api/bgm/[[path]].ts`：仅允许
     - `POST` -> `v0/search/subjects`、`v0/search/characters`
     - `GET` / `HEAD` -> `^v0/subjects/\d+/characters$`
     - 其他路径/方法一律返回 `403` / `405`。
   - 校验并禁止路径穿越：所有 `[[path]].ts` 均需拒绝包含 `..`、`\` 或解码后包含 `..` 的 `subpath`；构造 `new URL(targetUrl)` 后二次校验 `url.origin === EXPECTED_ORIGIN` 且 `url.pathname.startsWith(ALLOWED_PREFIX)`。
2. **修复 `/img/*` 同源 XSS 风险**：
   - 所有 `functions/img/*` 在返回上游响应前，校验上游 `Content-Type` 必须匹配 `/^image\/(jpeg|jpg|png|webp|gif|avif)/i`（明确拒绝 `text/html`、`image/svg+xml` 等）；不合法则返回 `502` / `415`。
   - 响应头强制加上：
     - `X-Content-Type-Options: nosniff`
     - `Content-Security-Policy: sandbox`
3. **收紧 CORS**：
   - 前端均为同源请求，移除不必要的 `Access-Control-Allow-Origin: *`（或仅在 `Origin` 与当前站点同源时反射），防止第三方网站白嫖代理额度。
4. **上游请求超时控制**：
   - 所有上游 `fetch()` 增加 `signal: AbortSignal.timeout(8000)`（图片代理可设 `10000`），避免上游挂起拖死连接。

### 2.2 Nginx 与 Cloudflare 静态安全头同步加固
- `docker/nginx.conf`：
  - 将 `/api/bgm/`、`/api/itunes/`、`/api/steam/`、`/img/*` 改为精确前缀/正则白名单，限制允许的 HTTP Method（`limit_except`）。
  - 为 `/api/itunes/` 和 `/api/steam/` 开启 `proxy_cache`（有效缓存 10 分钟）。
- `public/_headers`：
  - 为 `/*` 补充安全响应头：
    ```
    /*
      X-Content-Type-Options: nosniff
      X-Frame-Options: SAMEORIGIN
      Referrer-Policy: strict-origin-when-cross-origin
    ```

---

## 3. [P1] 查询全链路提速 + CF 额度降本 90%

### 3.1 弹窗缩略图预览直连上游 + 尺寸分级（最省 CF 额度）
- **现状**：`BgmAssetLibraryModal.tsx` 和 `MediaAssetLibraryModal.tsx` 网格中 24 张预览图全部走 `/img/*` 且拉取 400–600px 大图。
- **改造**：
  - 在 `BgmAnimeAsset` / `BgmCharacterAsset` / `MusicAsset` / `GameAsset` 中区分：
    - `previewImage`：**用于素材库弹窗展示**，直连上游小尺寸缩略图 CDN（配合 `<img referrerPolicy="no-referrer" />`）：
      - Bangumi：`https://lain.bgm.tv/r/200/...`（加 `onError` 回退到 `/img/bgm/...`）
      - iTunes：`https://is1-ssl.mzstatic.com/.../200x200bb.jpg`
      - Steam：`https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${appId}/capsule_231x87.jpg`（或 `header.jpg`）
    - `image`：**用户选中加入扩列卡后使用**，保留当前高清同源代理路径（`/img/bgm/r/400/...`、`/img/itunes/.../600x600bb.jpg`、`/img/steam/.../header.jpg`），确保 `CardCanvas` 与 `domToPng` 100% 同源无 CORS 污染。
  - **效果**：弹窗加载快 3–5 倍，且 CF Pages Functions `/img/*` 调用量直降 **90%+**。

### 3.2 服务端 / Cloudflare 边缘缓存补齐
- `functions/api/itunes/[[path]].ts` 与 `functions/api/steam/[[path]].ts`：
  - 在 `fetch(targetUrl, ...)` 中补充 Cloudflare 边缘缓存配置：`cf: { cacheTtl: 600, cacheEverything: true }`，让不同用户搜相同热门词共享边缘缓存。
- `functions/api/bgm/[[path]].ts`：
  - 对 `GET /v0/subjects/:id/characters` 添加 `cf: { cacheTtl: 86400, cacheEverything: true }` 与 `Cache-Control: public, max-age=3600`。
  - 对 `POST /v0/search/subjects` 与 `POST /v0/search/characters`：读取并规范化 JSON body（trim keyword），使用 `crypto.subtle.digest('SHA-256', ...)` 生成合成 `GET` Cache Key，通过 `caches.default.match(cacheKey)` / `context.waitUntil(caches.default.put(cacheKey, ...))` 缓存 **15 分钟**（`Cache-Control: public, max-age=900`）。命中时延迟从 ~1s 降至 ~30ms。

### 3.3 前端内存 LRU 缓存 + 请求去重
- 在 `src/utils/bgmApi.ts` 和 `src/utils/mediaSearchApi.ts` 中新增轻量内存缓存（上限 100 条，TTL 10 分钟）：
  - 缓存 `searchBgmAnime`、`searchBgmCharacters`、`fetchBgmSubjectCharacters`、`searchItunesMusic`、`searchBgmGames`、`searchItunesMobileGames`、`searchSteamGames` 的成功结果。
  - 切换 Tab、关闭重开弹窗、退格搜回已查词时 **0ms 瞬开**。

### 3.4 消除 iTunes 音乐搜索的串行二次请求
- `src/utils/mediaSearchApi.ts`（L103–107）：目前先 `await fetchEntity('album')`，不足 4 条再串行 `await fetchEntity('song')`。
- 改为单次请求 `media=music&entity=album,song`（或 `Promise.all` 并行后按专辑优先合并去重），消除冷门词 2×RTT 延迟。

### 3.5 本地精选库 0ms 即时过滤前置
- `src/components/BgmAssetLibraryModal.tsx` 和 `src/components/MediaAssetLibraryModal.tsx`：
  - 用户输入关键词时，立即同步过滤本地 `CURATED_*` 列表（匹配中文标题、日文标题/副标题）并**0ms 置顶展示**，远程接口返回后再追加去重（按 `id` 或 `image` 去重）。

### 3.6 中文输入法（IME）合成优化 + 缩短防抖
- 两个搜索弹窗均监听 `<input>` 的 `onCompositionStart` / `onCompositionEnd`：
  - 拼音输入合成中不触发搜索，避免发送无效拼音请求。
  - 将防抖时间从 `420ms` 优化为 `260ms`。

---

## 4. [P2] 前端稳定性与内存优化

1. **离屏导出画布改为按需挂载**（`src/App.tsx` L692–708）：
   - 目前预览区 + 离屏 `poster` + 离屏 `mobile` 共 3 份 `<CardCanvas>` 常驻 DOM。
   - 改为仅在点击“导出 PNG”进入 `isExporting` 状态时，按需挂载当前 `exportFormat` 对应的那 1 份离屏 `<CardCanvas>`，等待图片就绪并导出完成后立即卸载。
2. **导出改用 `domToBlob` + `ObjectURL`**（`src/App.tsx` L272–286）：
   - 用 `domToBlob` 替代 `domToPng`，通过 `URL.createObjectURL(blob)` 生成预览和下载链接，关闭预览弹窗或重新导出时调用 `URL.revokeObjectURL` 释放内存。
3. **修复角色列表钻取竞态与弹窗关闭泄漏**：
   - `src/components/BgmAssetLibraryModal.tsx` 的 `handleOpenAnimeCast`（L181–196）增加独立 `castAbortRef` 取消上一次未完成的角色列表请求。
   - 两个弹窗在 `open` 变为 `false` 及组件卸载时，调用 `abortRef.current?.abort()`（以及 `castAbortRef.current?.abort()`）。

---

## 5. 验收与回归清单

完成改造后请逐项验证：
- [ ] `npm run build`（`tsc -b && vite build`）0 错误通过。
- [ ] **存储压测**：上传 6 张 3MB+ COS 照片 + 头像 + 二维码 + 10 张本地模块图，刷新页面后所有图片与文字 100% 完整保留，无卡顿，无 `QuotaExceededError`。
- [ ] **老数据迁移**：在 DevTools 手动写入一份含 `data:image/...` 的旧 `localStorage['acg_friend_request_card_v3']`，清空 IndexedDB 后刷新，验证数据无损迁入 IndexedDB 且画面正常渲染。
- [ ] **安全验证**：
  - 请求 `/api/bgm/v0/me` 或 `/api/bgm/v0/search/subjects/../../xxx` 返回 `403` / `400`。
  - 请求 `/img/bgm/r/400/../../xxx` 返回 `400`。
- [ ] **导出验证**：包含「在线素材库图片 + 本地压缩上传图片」的扩列卡，分别导出「海报版」和「手机长图」PNG，无 CORS 报错、无空白图、无内存崩溃。
- [ ] **查询提速验证**：
  - 弹窗搜索列表缩略图直连上游 CDN（Network 面板中不再触发 24 次 `/img/*`），仅选中加入画布的条目请求 `/img/*`。
  - 同一关键词二次搜索或切换 Tab 后切回为 0ms 缓存命中（无重复网络请求）。
  - 中文输入法打拼音过程中不触发多余请求，上屏后快速出结果且本地精选匹配 0ms 先出。
