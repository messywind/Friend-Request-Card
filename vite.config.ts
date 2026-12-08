import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const bgmProxy = {
  '/api/bgm': {
    target: 'https://api.bgm.tv',
    changeOrigin: true,
    rewrite: (path: string) => path.replace(/^\/api\/bgm/, ''),
    headers: {
      'User-Agent': 'Hoshimusubi/1.1 (Friend-Request-Card)',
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
};

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: true,
    port: 5173,
    proxy: bgmProxy,
  },
  preview: {
    host: true,
    port: 4173,
    proxy: bgmProxy,
  },
});
