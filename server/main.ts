import { createServer } from 'node:http';
import { proxyMiddleware } from './middleware.ts';

createServer((req, res) => {
  if (!req.url?.startsWith('/v0/')) {
    res.writeHead(404).end();
    return;
  }
  req.url = '/api/bgm' + req.url;
  void proxyMiddleware(req, res, error => {
    if (error) console.error('Bangumi proxy failed', error);
    res.writeHead(error ? 502 : 404).end();
  });
}).listen(8787, '0.0.0.0');
