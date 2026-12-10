# syntax=docker/dockerfile:1

FROM node:22-alpine AS builder
WORKDIR /app

# Install dependencies first for better layer caching
COPY package.json package-lock.json ./
RUN npm ci

# Optional public site URL embedded into the card's "做同款" QR code & footer
ARG VITE_SITE_URL=""
ENV VITE_SITE_URL=${VITE_SITE_URL}
ARG VITE_GA_MEASUREMENT_ID=""
ENV VITE_GA_MEASUREMENT_ID=${VITE_GA_MEASUREMENT_ID}

# Copy source files and build production bundle
COPY index.html tsconfig.json vite.config.ts ./
COPY proxy ./proxy
COPY server ./server
COPY public ./public
COPY src ./src
RUN npm run build

FROM node:22-alpine AS bgm-cache
WORKDIR /app
COPY package.json ./
COPY server ./server
COPY proxy ./proxy
ENV BGM_CACHE_PATH=/data/queries.sqlite
RUN mkdir -p /data && chown node:node /data
USER node
CMD ["node", "--experimental-strip-types", "server/main.ts"]

FROM nginx:1.27-alpine AS runner

# Remove default nginx config and install SPA config
RUN rm -f /etc/nginx/conf.d/default.conf
ENV BGM_API_ORIGIN=https://api.bgm.tv
COPY docker/nginx.conf /etc/nginx/templates/default.conf.template

# Copy built static assets from builder
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1/healthz >/dev/null 2>&1 || exit 1

CMD ["nginx", "-g", "daemon off;"]
