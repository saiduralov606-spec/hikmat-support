#!/usr/bin/env node
/**
 * Lokal ko'rish serveri (faqat shu kompyuter uchun): dist/ ni http://localhost:8787 da ochadi.
 * dist/ o'zgarsa (npm run build), ochiq sahifalar o'zi yangilanadi — ishni kuzatib borish uchun.
 *
 *   npm run build && npm run serve      → http://localhost:8787/
 *   PORT=9000 npm run serve             → boshqa port
 *
 * Tashqi bog'liqlik yo'q. Faqat 127.0.0.1 da tinglaydi (tarmoqdagi boshqa qurilmalar ko'rmaydi).
 */
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { watch, existsSync } from 'node:fs';
import { join, extname, normalize, dirname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const PORT = Number(process.env.PORT) || 8787;
const HOST = '127.0.0.1';
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml',
};
const LIVE = '<script>(function(){try{var s=new EventSource("/__live");s.onmessage=function(){location.reload();};}catch(e){}})();</script>';
const clients = new Set();

const INDEX = `<!doctype html><html lang="uz"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>HIKMAT TRAVEL — lokal</title><style>body{font:16px/1.5 system-ui,sans-serif;max-width:46rem;margin:2rem auto;padding:0 1rem;color:#1B1F27;background:#F5F7FA}
a{display:block;padding:.875rem 1rem;margin:.5rem 0;border-radius:.75rem;background:#fff;border:1px solid #DCE1E8;color:#0E1A2B;text-decoration:none}
a b{display:block}small{color:#4A5260}</style></head><body><h1>HIKMAT TRAVEL — lokal koʻrish</h1>
<p>Build boʻlganda sahifalar oʻzi yangilanadi.</p>
<a href="/prototype-hamroh/"><b>Ҳамроҳ — prototip (barcha rollar + sinovchi paneli)</b><small>Kuzatish uchun eng qulayi: har oʻzgarishda darhol yangilanadi</small></a>
<a href="/web/hamroh/"><b>Ҳамроҳ — telefon ilovasi</b><small>Internetsiz ishlaydi (service worker): yangi versiya tab yopilib qayta ochilganda kuchga kiradi</small></a>
<a href="/web/hamroh/t/#HT-2612-A-017"><b>QR topuvchi sahifasi</b><small>Bilakuzukdagi QR ochadigan sahifa</small></a>
<a href="/web/"><b>Savdo ilovasi (Telegram Mini App)</b><small>«Ishga tushish kuni» rejimi</small></a>
<a href="/prototype/"><b>Savdo prototipi</b><small>Barcha ekranlar galereyasi</small></a>
</body></html>`;

function send(res, status, body, type = 'text/plain; charset=utf-8') {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(body);
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/__live') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive' });
    res.write(': ok\n\n');
    clients.add(res);
    req.on('close', () => clients.delete(res));
    return;
  }
  if (url.pathname === '/') { send(res, 200, INDEX.replace('</body>', `${LIVE}</body>`), TYPES['.html']); return; }
  let rel;
  try { rel = decodeURIComponent(url.pathname); } catch { send(res, 400, 'Bad request'); return; }
  const file = normalize(join(ROOT, rel));
  if (file !== ROOT && !file.startsWith(ROOT + sep)) { send(res, 403, 'Forbidden'); return; }
  try {
    let path = file;
    const info = await stat(path);
    if (info.isDirectory()) {
      if (!url.pathname.endsWith('/')) { res.writeHead(301, { Location: `${url.pathname}/${url.search}` }); res.end(); return; }
      path = join(path, 'index.html');
    }
    let body = await readFile(path);
    const type = TYPES[extname(path)] || 'application/octet-stream';
    if (extname(path) === '.html') body = Buffer.from(body.toString('utf8').replace(/<\/body>/i, `${LIVE}</body>`));
    send(res, 200, body, type);
  } catch {
    send(res, 404, 'Topilmadi. Avval: npm run build');
  }
});

if (!existsSync(ROOT)) {
  console.error('❌ dist/ yoʻq. Avval: npm run build');
  process.exit(1);
}
let timer = null;
watch(ROOT, { recursive: true }, () => {
  clearTimeout(timer);
  timer = setTimeout(() => clients.forEach((res) => res.write('data: reload\n\n')), 400);
});
server.listen(PORT, HOST, () => console.log(`✅ http://localhost:${PORT}/  (toʻxtatish: Ctrl+C)`));
