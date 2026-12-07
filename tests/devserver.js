// Local stand-in for Vercel: static files with vercel.json headers, /api routes, in-memory Redis.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { setDriver } from '../server/store.js';
import { memRedis } from './memredis.js';
import auth from '../api/auth.js';
import vault from '../api/vault.js';
import links from '../api/links.js';
import packs from '../api/packs.js';
import { setChecker } from '../server/linkcheck.js';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'));
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain' };
export function start(port = 8787, opts = {}) {
  process.env.KV_REST_API_URL = opts.noStorage ? '' : 'https://mem.example';
  process.env.KV_REST_API_TOKEN = opts.noStorage ? '' : 'x';
  if (opts.invite) process.env.OMNI_INVITE_CODE = opts.invite; else delete process.env.OMNI_INVITE_CODE;
  const mem = memRedis(); setDriver(mem);
  // No real network in tests: every link resolves, YouTube links report a length.
  setChecker(async url => ({ url, ok: !/dead/.test(url), status: /dead/.test(url) ? 404 : 200, title: 'Checked: ' + url.split('/').pop(), site: new URL(url).hostname.replace(/^www\./, ''), minutes: /youtube|youtu\.be/.test(url) ? 12 : 8, kind: /youtube|youtu\.be/.test(url) ? 'video' : 'page', final: url }));
  const srv = http.createServer(async (req, res) => {
    const u = new URL(req.url, 'http://localhost');
    for (const h of cfg.headers) {
      const re = new RegExp('^' + h.source.replace(/\(\.\*\)/g, '.*').replace(/\((\w+(?:\|\w+)*)\)/g, '($1)') + '$');
      if (re.test(u.pathname)) for (const { key, value } of h.headers) if (!(key === 'Content-Security-Policy' && opts.noCsp)) res.setHeader(key, key === 'Content-Security-Policy' ? value.replace('; upgrade-insecure-requests', '') : value);
    }
    if (u.pathname.startsWith('/api/')) {
      const chunks = []; for await (const c of req) chunks.push(c);
      const raw = Buffer.concat(chunks).toString();
      try { req.body = raw && String(req.headers['content-type'] || '').includes('json') ? JSON.parse(raw) : raw; } catch { req.body = raw; }
      const h = { '/api/auth': auth, '/api/vault': vault, '/api/links': links, '/api/packs': packs }[u.pathname];
      if (!h) { res.statusCode = 404; return res.end('{}'); }
      // Local http: drop the Secure attribute requirement is not needed on localhost in Chromium.
      return h(req, res);
    }
    let p = decodeURIComponent(u.pathname); if (p === '/') p = '/index.html';
    let f = path.join(ROOT, p); if (!f.startsWith(ROOT)) { res.statusCode = 403; return res.end(); }
    if (!fs.existsSync(f) && fs.existsSync(f + '.html')) f += '.html';
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.statusCode = 404; return res.end('Not found'); }
    res.setHeader('Content-Type', TYPES[path.extname(f)] || 'application/octet-stream');
    fs.createReadStream(f).pipe(res);
  });
  return new Promise(r => srv.listen(port, () => r({ srv, mem })));
}
if (process.argv[1] && process.argv[1].endsWith('devserver.js')) start(+process.argv[2] || 8787).then(() => console.log('dev server up'));
