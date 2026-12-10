# 星結帖 ホシムスビ·扩列卡（HOSHIMUSUBI）

在浏览器中制作自己的扩列卡，挑选喜欢的番剧、音乐、角色和游戏，导出适合分享的 PNG 海报或手机长图。

## 功能特性

- **个人档案**支持头像、圈名、性别（男 / 女）、MBTI 和最多两个常驻 IP 属地。填写出生日期后，可选择展示出生年份后两位、周岁年龄及星座。
- **兴趣模块**分为「我看 / 我听 / 我推 / 我玩」。番剧和角色可以在 Bangumi 素材库中查找，也可以上传本地图片。条目支持改名、换图、调整图片位置与缩放、排序。导出时至少需要两个已启用且包含可见条目的模块。
- **卡片详情**可展示照片、雷点介绍和补充说明。联系方式至少填写 QQ、微信或上传二维码中的一项。卡片提供柔和星轨环绕、视觉头图和双栏特工档案三种构图。
- **七款二次元官网级设计主题**：
  1. **绝区零 · 绳网映像**（借鉴 `zzz.mihoyo.com` 复古 CRT 机能外壳、电光酸绿 `#D8FA00` × 信号橙 `#FF5500` 超大胶囊字头）
  2. **颂乐人偶 · 假面哥特**（借鉴 `anime.bang-dream.com/avemujica` 丝绒暗紫红剧场、古董暗金双线花纹与罗马数字幕次）
  3. **邦邦 · 星光舞台**（借鉴 `bang-dream.com` 五线谱樱白舞台、闪耀星粉 `#FF3B7F` × 星芒金 `#FFB800` 元气缎带）
  4. **星穹寰宇 · 流光档案**（借鉴 `sr.mihoyo.com` 深空星夜毛玻璃、鎏金星芒边框与车票档案质感）
  5. **终末地 · 工业机能**（借鉴 `endfield.hypergryph.com` 瑞士工业平面 FUI、切角面板与警示亮黄网格）
  6. **蔚蓝学园 · 透光企划**（借鉴 `bluearchive.jp` 清透天青毛玻璃与 `-12deg` 斜切平行四边形徽章）
  7. **怪盗预告 · 红黑波普**（借鉴 `persona5.jp` 红黑高反差漫画网屏与超大双色剪贴标题）
- **PNG 导出**提供海报版（940 px 画布，2 倍导出，宽 1880 px）和手机长图（420 px 画布，2.5 倍导出，宽 1050 px）。高度随卡片内容变化。

## Docker 部署（推荐服务器使用）

Compose 启动 Nginx 前端和内网 Bangumi 查询服务。查询结果保存在 SQLite 命名卷 `bgm-data`，更新镜像或执行 `docker compose down` 后仍可复用。单独运行前端镜像时，Nginx 默认直接代理 Bangumi。

### 1. 环境要求

- Docker Engine `>= 24.0`
- Docker Compose `v2`（`docker compose` 命令）

### 2. 快速启动

```bash
# 1. 复制环境变量示例文件并按需修改
cp .env.example .env

# 2. 构建并后台启动容器
docker compose up -d --build

# 3. 查看运行状态与健康检查
docker compose ps
```

启动成功后，在浏览器访问 `http://<服务器IP>:8080`（端口可在 `.env` 中通过 `APP_PORT` 修改）。

### 3. 环境变量说明

所有配置项均在 `.env.example` 中提供示例（未创建 `.env` 时也将使用下表中的默认值）：

| 变量名 | 默认值 | 说明 |
| :--- | :--- | :--- |
| `BIND_HOST` | `0.0.0.0` | 宿主机监听地址；若配合本机 Nginx/Caddy 反代，建议改为 `127.0.0.1` |
| `APP_PORT` | `8080` | 宿主机映射端口（对应容器内 Nginx `80` 端口） |
| `IMAGE_NAME` | `friend-request-card` | 构建的 Docker 镜像名称 |
| `IMAGE_TAG` | `latest` | Docker 镜像标签 |
| `CONTAINER_NAME` | `friend-request-card` | 运行的容器名称 |
| `TZ` | `Asia/Shanghai` | 前端容器时区 |
| `VITE_SITE_URL` | 留空 | 构建时指定卡片底部「做同款」二维码的网址，默认使用当前站点地址 |
| `VITE_GA_MEASUREMENT_ID` | 留空 | 构建时启用 Google Analytics 4，填入 Web 数据流的 `G-` 开头衡量 ID |

### 4. 反向代理与健康检查

- 容器内置健康检查接口：`GET /healthz`（返回 HTTP `200` 与 `ok`）。
- 若需绑定域名并开启 HTTPS，建议将 `.env` 中 `BIND_HOST` 设为 `127.0.0.1`，并在宿主机 Nginx 中配置反向代理：

```nginx
server {
    listen 80;
    server_name card.example.com;

    location / {
        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### 5. 常用运维命令

```bash
# 查看实时日志
docker compose logs -f

# 更新代码后重新构建并滚动重启
git pull && docker compose up -d --build

# 停止并移除容器
docker compose down
```

## Google Analytics 4

1. 在 GA4 的「管理 → 数据流」中创建或选择 Web 数据流，复制衡量 ID，并关闭该数据流的「增强型衡量」，使用本项目内置的页面浏览和导出事件。
2. Docker Compose 部署时，将 `VITE_GA_MEASUREMENT_ID` 填入 `.env`，运行 `docker compose up -d --build`。Cloudflare Pages 部署时，在生产环境的构建变量中添加同名变量，然后重新部署。其他 Vite 部署可在 `npm run build` 前设置该变量。
3. 打开生产站点并导出一张卡，在 GA4 的「实时」报告查看 `page_view` 和 `card_export`。如需在报表中按海报版和手机长图区分，在「自定义定义」中创建事件级维度，事件参数填 `export_format`，取值为 `poster` 或 `mobile`。

统计仅在配置了衡量 ID 的生产构建中开启。应用的导出事件只发送图片版式，圈名、联系方式、表单内容和图片留在浏览器内。

## Bangumi 查询缓存

番剧搜索、角色搜索和作品角色列表按需入库。非空结果有效期为 24 小时，成功的空列表保存 5 分钟。遇到上游限流、超时或服务端错误时，可复用最近 7 天内成功取得的非空结果。404 会原样返回，后续请求可以重试。图片仍使用原有同源代理。

使用浏览器网络面板查看查询响应头 `X-Bgm-Cache`。`MISS` 表示已访问上游，`HIT` 表示数据库命中，`STALE` 表示上游故障时返回历史结果。SQLite 服务会合并进程内相同的并发查询。

### 验证缓存命中

在 Vite 开发服务运行时，连续执行两次下面的查询。若此前未搜过该条件且上游正常，第一次应看到 `X-Bgm-Cache: MISS`，第二次应看到 `X-Bgm-Cache: HIT`。Docker Compose 默认使用端口 `8080`，Pages 本地模拟器使用 `8788`。

```bash
curl -sS -D - -o /dev/null \
  -H 'Content-Type: application/json' \
  -d '{"keyword":"孤独摇滚","sort":"match","filter":{"type":[2]}}' \
  'http://localhost:5173/api/bgm/v0/search/subjects?limit=24&offset=0'
```

搜索条件或分页变化会产生新的缓存记录。遇到 404 时，在网络面板查看请求路径。`/api/bgm/` 对应查询数据，`/img/bgm/` 对应封面或缩略图，二者使用各自的缓存。

### Cloudflare Pages

1. 在 Cloudflare 中创建 D1 数据库，在 D1 控制台执行仓库中的 [建表 SQL](proxy/bgmCache.sql)。
2. 在 Pages 项目的绑定设置中添加 D1 绑定，变量名填 `BGM_DB`，选择该数据库，并重新部署。预览环境可单独绑定测试库。
3. 本地运行 `npm run pages:dev` 会按 `wrangler.local.jsonc` 初始化本地 D1 模拟库，数据保存在 `.wrangler/state/`。该配置只用于本地开发。未绑定 D1 的线上部署继续使用已有边缘缓存。

## 本地开发

本地 SQLite 缓存需要 Node.js 22.13 或更新版本。Vite 开发和预览默认使用 `.bgm-cache/queries.sqlite`，可通过 `BGM_CACHE_PATH` 覆盖。

```bash
npm ci
npm run dev
```

生产构建与本地预览：

```bash
npm run build
npm run preview
```

可在本地运行 SQLite 缓存回归测试，覆盖并发查询、缓存过期、上游错误和历史结果回退。

```bash
node --experimental-strip-types --test tests/bgmCache.test.mjs
```

## 目录结构

```text
.
├── docker/
│   └── nginx.conf        # 容器内 Nginx 站点与缓存配置
├── public/curated/       # 精选素材
├── proxy/                # 同源代理、查询缓存策略与建表 SQL
├── server/               # 本地开发及 Docker 使用的 SQLite 查询服务
├── functions/            # Cloudflare Pages API 与图片代理
├── tests/                # 查询缓存回归测试
├── src/                  # 前端源码
├── .dockerignore         # Docker 构建忽略规则
├── .env.example          # 环境变量示例文件
├── docker-compose.yml    # Docker Compose 编排文件
├── Dockerfile            # 多阶段构建镜像定义
└── package.json
```
