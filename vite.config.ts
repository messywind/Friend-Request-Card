import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const assetProxy = {
  '/api/bgm': {
    target: 'https://api.bgm.tv',
    changeOrigin: true,
    rewrite: (path: string) => path.replace(/^\/api\/bgm/, ''),
    headers: {
      'User-Agent': 'Hoshimusubi/1.2 (Friend-Request-Card)',
    },
  },
  '/img/bgm': {
    target: 'https://lain.bgm.tv',
    changeOrigin: true,
    rewrite: (path: string) => path.replace(/^\/img\/bgm/, ''),
    headers: {
      Referer: '',
    },
  },
  '/api/itunes': {
    target: 'https://itunes.apple.com',
    changeOrigin: true,
    rewrite: (path: string) => path.replace(/^\/api\/itunes/, ''),
    headers: {
      'User-Agent': 'Hoshimusubi/1.2 (Friend-Request-Card)',
    },
  },
  '/img/itunes': {
    target: 'https://is1-ssl.mzstatic.com',
    changeOrigin: true,
    rewrite: (path: string) => path.replace(/^\/img\/itunes/, ''),
    headers: {
      Referer: '',
    },
  },
  '/api/steam': {
    target: 'https://store.steampowered.com',
    changeOrigin: true,
    rewrite: (path: string) => path.replace(/^\/api\/steam/, ''),
    headers: {
      'User-Agent': 'Hoshimusubi/1.2 (Friend-Request-Card)',
    },
  },
  '/img/steam': {
    target: 'https://shared.fastly.steamstatic.com',
    changeOrigin: true,
    rewrite: (path: string) => path.replace(/^\/img\/steam/, ''),
    headers: {
      Referer: '',
    },
  },
};

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: true,
    port: 5173,
    proxy: assetProxy,
  },
  preview: {
    host: true,
    port: 4173,
    proxy: assetProxy,
  },
});
