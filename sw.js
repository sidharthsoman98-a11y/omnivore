// OMNIVORE offline support. The app shell is cached per release; topic pages and the
// catalogue live in a data cache that survives releases. Accounts, AI and link checks
// always go to the network.
const V = '5804feb56b9f';
const SHELL = 'omni-shell-' + V, DATA = 'omni-data-1';
const FILES = ['/', '/privacy', '/terms', '/manifest.webmanifest',
  '/assets/css/app.css', '/assets/js/app.js', '/assets/js/ai.js', '/assets/js/crypto.js', '/assets/js/brain.js', '/assets/js/motifs.js',
  '/assets/vendor/d3.min.js', '/assets/vendor/three.module.min.js', '/assets/vendor/three.core.min.js', '/assets/vendor/ImprovedNoise.js',
  '/assets/fonts/syne.woff2', '/assets/fonts/instrument.woff2', '/assets/fonts/instrument-italic.woff2',
  '/assets/icons/icon.svg', '/assets/icons/icon-192.png', '/assets/icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(FILES.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('omni-shell-') && k !== SHELL).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

const timeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);
async function fromNetwork(req, cacheName) {
  const res = await fetch(req);
  if (res.ok && res.type === 'basic') { const c = await caches.open(cacheName); c.put(req, res.clone()); }
  return res;
}
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/') || url.pathname === '/sw.js') return;
  // Pages: network first (fresh code), cached shell when offline or slow.
  if (req.mode === 'navigate') {
    e.respondWith(timeout(fromNetwork(req, SHELL), 3500).catch(async () => (await caches.match(req)) || (await caches.match('/')) || Response.error()));
    return;
  }
  // Topic packs and the catalogue: instant from cache, refreshed in the background.
  if (url.pathname.startsWith('/packs/') || url.pathname.startsWith('/topics/')) {
    // The two indexes change when topics are added: fresh when online, cached when not.
    if (/\/(manifest|index)\.json$/.test(url.pathname)) {
      e.respondWith(timeout(fromNetwork(req, DATA), 3500).catch(async () => (await caches.match(req)) || new Response('{}', { status: 504, headers: { 'Content-Type': 'application/json' } })));
      return;
    }
    e.respondWith(caches.open(DATA).then(async c => {
      const hit = await c.match(req), net = fetch(req).then(r => { if (r.ok) c.put(req, r.clone()); return r; }).catch(() => null);
      if (hit) { e.waitUntil(net); return hit; }
      return (await net) || new Response('{}', { status: 504, headers: { 'Content-Type': 'application/json' } });
    }));
    return;
  }
  // Code, styles, fonts, icons: cache first for this release.
  e.respondWith(caches.match(req).then(hit => hit || fromNetwork(req, SHELL)).catch(() => caches.match(req)));
});

// Save every topic page for offline use, a few at a time, reporting progress.
let saving = null;
self.addEventListener('message', e => {
  const d = e.data || {};
  if (d.type === 'save-all') { if (!saving) saving = saveAll().finally(() => { saving = null; }); }
  if (d.type === 'count') count().then(n => e.source && e.source.postMessage({ type: 'count', ...n }));
});
async function count() {
  const c = await caches.open(DATA), keys = await c.keys();
  let total = 0; try { const r = await c.match('/packs/index.json') || await fetch('/packs/index.json'); total = ((await r.clone().json()).ids || []).length; } catch {}
  return { saved: keys.filter(k => new URL(k.url).pathname.startsWith('/packs/') && !k.url.endsWith('index.json')).length, total };
}
async function tell(msg) { for (const c of await self.clients.matchAll()) c.postMessage(msg); }
async function saveAll() {
  const c = await caches.open(DATA);
  let ids = []; try { const r = await fetch('/packs/index.json', { cache: 'no-cache' }); if (r.ok) { c.put('/packs/index.json', r.clone()); ids = (await r.json()).ids || []; } } catch { return; }
  const have = new Set((await c.keys()).map(k => new URL(k.url).pathname));
  const todo = ids.map(id => '/packs/' + id + '.json').filter(p => !have.has(p));
  let done = ids.length - todo.length;
  const worker = async () => { for (let p; (p = todo.shift());) { try { const r = await fetch(p); if (r.ok) await c.put(p, r); } catch {} done++; if (done % 10 === 0 || !todo.length) tell({ type: 'progress', saved: done, total: ids.length }); } };
  await Promise.all(Array.from({ length: 6 }, worker));
  tell({ type: 'progress', saved: done, total: ids.length, finished: true });
}
