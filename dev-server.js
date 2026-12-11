// Serveur local minimal : fichiers statiques + fonctions /api, comme sur Vercel.
// Usage : npm run dev  (lit le fichier .env s'il existe)
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT) || 3000;

try { process.loadEnvFile(path.join(root, '.env')); } catch {}

const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.png': 'image/png', '.ico': 'image/x-icon' };

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  try {
    if (url.pathname.startsWith('/api/')) {
      const name = url.pathname.slice(5).replace(/[^a-z0-9-]/gi, '');
      const mod = await import(pathToFileURL(path.join(root, 'api', `${name}.js`)).href);
      return await mod.default(req, res);
    }
    let p = url.pathname === '/' ? '/index.html' : url.pathname;
    if (!path.extname(p)) p += '.html';
    const file = path.join(root, path.normalize(p).replace(/^([/\\])+/, ''));
    if (!file.startsWith(root) || path.basename(file).startsWith('.') || file.includes(`${path.sep}api${path.sep}`)) throw Object.assign(new Error(), { code: 'ENOENT' });
    const data = await fs.readFile(file);
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
    res.end(data);
  } catch (e) {
    res.writeHead(e.code === 'ENOENT' || e.code === 'ERR_MODULE_NOT_FOUND' ? 404 : 500, { 'Content-Type': 'text/plain' });
    res.end(e.code === 'ENOENT' || e.code === 'ERR_MODULE_NOT_FOUND' ? 'Not found' : 'Server error');
    if (!['ENOENT', 'ERR_MODULE_NOT_FOUND'].includes(e.code)) console.error(e);
  }
}).listen(port, () => console.log(`Bærzº → http://localhost:${port}  (admin : /admin)`));
