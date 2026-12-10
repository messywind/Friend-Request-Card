import { defineConfig, type Connect, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { Readable } from 'node:stream';
import { proxyRequest, type Route } from './proxy/handler';

const middleware: Connect.NextHandleFunction = async (req, res, next) => {
  const match = /^\/(api|img)\/(bgm|itunes|steam)\/([^?]*)/.exec(req.url ?? '');
  if (!match) return next();
  try {
    const url = new URL(req.url!, 'http://localhost');
    const method = req.method ?? 'GET';
    const init: RequestInit & { duplex?: 'half' } = { method };
    if (method === 'POST') {
      init.body = Readable.toWeb(req) as ReadableStream<Uint8Array>;
      init.duplex = 'half';
    }
    const response = await proxyRequest(`${match[1]}/${match[2]}` as Route, {
      request: new Request(url, init), params: { path: match[3] }, waitUntil: () => {},
    });
    res.writeHead(response.status, Object.fromEntries(response.headers));
    if (response.body) Readable.from(response.body).on('error', () => res.destroy()).pipe(res);
    else res.end();
  } catch (error) { next(error); }
};

const proxy: Plugin = {
  name: 'asset-proxy',
  configureServer(server) { server.middlewares.use(middleware); },
  configurePreviewServer(server) { server.middlewares.use(middleware); },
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
