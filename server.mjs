import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url)).replace(/[\\/]$/, '');
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.glb': 'model/gltf-binary', '.jpeg': 'image/jpeg' };
const port = Number(process.argv[2] || 4173);
const server = createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    const file = resolve(root, pathname === '/' ? 'index.html' : '.' + pathname);
    if (!file.startsWith(root + sep) || !mime[extname(file)]) {
      response.writeHead(404).end('Tidak ditemukan');
      return;
    }
    const info = await stat(file);
    response.writeHead(200, { 'Content-Type': mime[extname(file)], 'Content-Length': info.size });
    if (request.method === 'HEAD') response.end();
    else createReadStream(file).pipe(response);
  } catch {
    response.writeHead(404).end('Tidak ditemukan');
  }
});
server.listen(port, '127.0.0.1', () => console.log('Buka http://127.0.0.1:' + port));
