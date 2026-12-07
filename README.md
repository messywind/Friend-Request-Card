# 星結帖 ホシムスビ (HOSHIMUSUBI) // 次元扩列手账

高浓度日系二次元视觉风格的网页端扩列卡在线编辑器与高清图片导出工具。

## 功能特性

- **中枢个人档案舱**：支持中心圆框头像上传（必填）、圈名（必填）、性别（必填，含自定义）、四维双层胶囊式 **MBTI 人格选择器**（选填）、**国内/国外分 Tab 常驻 IP**（国内省必填/市选填，国外国家必填，最多 2 个常驻 IP）、**出生日期自动推算年龄与星座**（可一键切换展示年份后两位如 `"01"` 或周岁年龄如 `"25岁"`）。
- **四周兴趣展示矩阵（我看 / 我听 / 我推 / 我玩）**：自动预置 `扩列卡/` 目录下整理的番剧海报、专辑封面、推角头像与游戏图标，支持自由开关、改名、排序、删除或上传自定义新卡片（至少保留 2 个非空模块）。
- **下方详情与自由排版**：包含**照片展示画廊**（选填，自动识别横竖比例并等高自适应排版，未填自动隐藏）、**雷点介绍**（必填，字数限制 + 快捷词条）、**补充说明**（选填，未填自动隐藏）、**微信/QQ 联系方式与二维码上传**（必填），支持自由上下调整各模块与三种构图版式（柔和星轨环绕 / 视觉头图+双列矩阵 / 双栏特工档案）。
- **七款二次元官网级设计主题**：
  1. **绝区零 · 绳网映像**（借鉴 `zzz.mihoyo.com` 复古 CRT 机能外壳、电光酸绿 `#D8FA00` × 信号橙 `#FF5500` 超大胶囊字头）
  2. **颂乐人偶 · 假面哥特**（借鉴 `anime.bang-dream.com/avemujica` 丝绒暗紫红剧场、古董暗金双线花纹与罗马数字幕次）
  3. **邦邦 · 星光舞台**（借鉴 `bang-dream.com` 五线谱樱白舞台、闪耀星粉 `#FF3B7F` × 星芒金 `#FFB800` 元气缎带）
  4. **星穹寰宇 · 流光档案**（借鉴 `sr.mihoyo.com` 深空星夜毛玻璃、鎏金星芒边框与车票档案质感）
  5. **终末地 · 工业机能**（借鉴 `endfield.hypergryph.com` 瑞士工业平面 FUI、切角面板与警示亮黄网格）
  6. **蔚蓝学园 · 透光企划**（借鉴 `bluearchive.jp` 清透天青毛玻璃与 `-12deg` 斜切平行四边形徽章）
  7. **怪盗预告 · 红黑波普**（借鉴 `persona5.jp` 红黑高反差漫画网屏与超大双色剪贴标题）
- **表单校验与双尺寸 2x 高清导出**：导出前严格校验必填项并支持一键跳转定位，支持一键导出 **横幅四象限海报版 (`1880px`)** 与 **手机竖屏长图版 (`920px`)** 高清 PNG。

## Docker 部署（推荐服务器使用）

本项目采用 **Node 22 + Nginx 1.27 多阶段构建**，打包后为纯静态前端镜像，支持健康检查、Gzip 压缩、静态资源长效缓存与 SPA 路由回退。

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
| `TZ` | `Asia/Shanghai` | 容器时区 |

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

## 本地开发

```bash
npm install
npm run dev
```

生产构建与本地预览：

```bash
npm run build
npm run preview
```

## 目录结构

```text
.
├── docker/
│   └── nginx.conf        # 容器内 Nginx 站点与缓存配置
├── public/presets/       # 预置图库资源（番剧/音乐/推角/游戏/场照）
├── src/                  # 前端源码
├── .dockerignore         # Docker 构建忽略规则
├── .env.example          # 环境变量示例文件
├── docker-compose.yml    # Docker Compose 编排文件
├── Dockerfile            # 多阶段构建镜像定义
└── package.json
```
