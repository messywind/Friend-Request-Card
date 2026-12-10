import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { proxyMiddleware } from './server/middleware';

const proxy: Plugin = {
  name: 'asset-proxy',
  configureServer(server) { server.middlewares.use(proxyMiddleware); },
  configurePreviewServer(server) { server.middlewares.use(proxyMiddleware); },
};

export default defineConfig({
  plugins: [react(), tailwindcss(), proxy],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react/') || id.includes('node_modules/react-dom/')) {
            return 'react-vendor';
          }
          if (id.includes('node_modules/lucide-react/')) {
            return 'icons-vendor';
          }
          if (id.includes('node_modules/qrcode/')) {
            return 'qr-vendor';
          }
        },
      },
    },
  },
  server: { host: true, port: 5173 },
  preview: { host: true, port: 4173 },
});
