// SurrealLens demo server: serves this Lab folder at http://localhost:8790 and
// (record mode) saves every Worker response, or (replay mode) lets the page answer from saved files.
// Usage:  node demo_tools/serve.mjs record   |   node demo_tools/serve.mjs replay
// It does NOT edit index.html: the demo script tag is injected on the fly.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const MODE = process.argv[2] === 'replay' ? 'replay' : 'record';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REC = path.join(ROOT, 'recordings');
const FILES = path.join(REC, 'files');
const MANIFEST = path.join(REC, 'manifest.json');
const PORT = 8790;
fs.mkdirSync(FILES, { recursive: true });

let manifest = { entries: [] };
try { manifest = JSON.parse(fs.readFileSync(MANIFEST, 'utf8')); } catch {}
let counter = manifest.entries.length;

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.css': 'text/css', '.mp4': 'video/mp4', '.webm': 'video/webm' };
const EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif' };

function saveDataUrl(dataUrl, tag) {
  const m = /^data:(image\/[a-z+]+);base64,(.*)$/s.exec(dataUrl);
  if (!m) return dataUrl;
  const name = `${String(++counter).padStart(4, '0')}_${tag}${EXT[m[1]] || '.bin'}`;
  fs.writeFileSync(path.join(FILES, name), Buffer.from(m[2], 'base64'));
  return '/recordings/files/' + name;
}
async function saveUrl(url, tag) {
  try {
    const r = await fetch(url);
    if (!r.ok) return url;
    const ct = (r.headers.get('content-type') || '').split(';')[0];
    if (!ct.startsWith('image/') && !ct.startsWith('video/')) return url;
    const name = `${String(++counter).padStart(4, '0')}_${tag}${EXT[ct] || (ct.startsWith('video/') ? '.mp4' : '.bin')}`;
    fs.writeFileSync(path.join(FILES, name), Buffer.from(await r.arrayBuffer()));
    return '/recordings/files/' + name;
  } catch { return url; }
}
// Walk any JSON: turn embedded images (data URLs or http URLs) into local files.
async function localize(node, tag) {
  if (typeof node === 'string') {
    if (node.startsWith('data:image')) return saveDataUrl(node, tag);
    if (/^https?:\/\//.test(node) && /\.(jpe?g|png|webp|gif|mp4)(\?|$)|fal\.media|fal\.run|storage\.googleapis/i.test(node)) return saveUrl(node, tag);
    return node;
  }
  if (Array.isArray(node)) { for (let i = 0; i < node.length; i++) node[i] = await localize(node[i], tag); return node; }
  if (node && typeof node === 'object') { for (const k of Object.keys(node)) node[k] = await localize(node[k], tag); return node; }
  return node;
}

async function handleRec(req, res) {
  let raw = ''; for await (const c of req) raw += c;
  try {
    const d = JSON.parse(raw);
    const entry = { route: d.route, method: d.method, status: d.status, at: new Date().toISOString(), ms: d.ms };
    if (d.reqBody) {
      try { const rb = JSON.parse(d.reqBody); const { image, ...rest } = rb; entry.request = rest; if (image) entry.inputImage = await localize(image, 'in'); } catch {}
    }
    let body = null; try { body = JSON.parse(d.resText); } catch {}
    entry.response = body ? await localize(body, d.route) : d.resText;
    manifest.entries.push(entry);
    fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 1));
    console.log(`[rec] #${manifest.entries.length} ${d.method} ${d.route} -> ${d.status}`);
  } catch (e) { console.log('[rec] failed', e.message); }
  res.writeHead(204); res.end();
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (req.method === 'POST' && url.pathname === '/__rec') return handleRec(req, res);
  let p = decodeURIComponent(url.pathname); if (p === '/') p = '/index.html';
  const file = path.join(ROOT, p);
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end('not found'); }
  const ext = path.extname(file).toLowerCase();
  if (p === '/index.html') {
    const tag = `<script>window.__DEMO_MODE=${JSON.stringify(MODE)};</script><script src="/demo_tools/rec.js"></script>`;
    const html = fs.readFileSync(file, 'utf8').replace(/<head[^>]*>/i, m => m + tag);
    res.writeHead(200, { 'Content-Type': MIME['.html'], 'Cache-Control': 'no-store' }); return res.end(html);
  }
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  fs.createReadStream(file).pipe(res);
}).listen(PORT, () => console.log(`SurrealLens demo server (${MODE}) -> http://localhost:${PORT}/index.html\nRecordings: ${REC}`));
