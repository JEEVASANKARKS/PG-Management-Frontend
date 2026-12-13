import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';

const distDir = join(process.cwd(), 'dist', 'pg-management-frontend', 'browser');
const port = Number(process.env['E2E_PORT'] ?? 4212);

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
};

const server = createServer((req, res) => {
  const urlPath = (req.url ?? '/').split('?')[0];
  const candidate = join(distDir, urlPath === '/' ? 'index.html' : urlPath);
  const filePath = existsSync(candidate) && statSync(candidate).isFile() ? candidate : join(distDir, 'index.html');
  const ext = extname(filePath);
  res.writeHead(200, { 'Content-Type': mimeTypes[ext] ?? 'application/octet-stream' });
  createReadStream(filePath).pipe(res);
});

server.listen(port, '127.0.0.1');

const shutdown = () => {
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 200);
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
