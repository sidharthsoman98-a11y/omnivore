// Shared research packs: cleaning, public reads, signed-in writes, first good pack wins.
import assert from 'node:assert/strict';
import { setDriver } from '../server/store.js';
import { memRedis } from './memredis.js';
import { newSession } from '../server/http.js';
import { cleanPack } from '../server/pack.js';
import packs from '../api/packs.js';
process.env.KV_REST_API_URL = 'https://mem.example'; process.env.KV_REST_API_TOKEN = 'x'; setDriver(memRedis());
let n = 0; const t = async (name, fn) => { await fn(); n++; };
const call = async (method, { query = '', bodyObj, cookie } = {}) => {
  const res = { statusCode: 0, headers: {}, body: '', setHeader(k, v) { this.headers[k.toLowerCase()] = v; }, getHeader(k) { return this.headers[k.toLowerCase()]; }, end(b) { this.body = b || ''; } };
  const req = { method, url: '/api/packs' + query, headers: { 'content-type': 'application/json', origin: 'https://projectomnivore.vercel.app', host: 'projectomnivore.vercel.app', 'x-omni': '1', 'x-forwarded-for': '203.0.113.7', ...(cookie ? { cookie: '__Host-omni=' + cookie } : {}) }, body: bodyObj };
  await packs(req, res); return { status: res.statusCode, json: res.body ? JSON.parse(res.body) : null };
};
const good = { materials: [{ kind: 'watch', title: 'A', url: 'https://www.youtube.com/watch?v=x', minutes: 12, phase: 'context' }, { kind: 'read', title: 'B', url: 'https://en.wikipedia.org/wiki/B', minutes: 9 }], overview: { summary: 'S.', know: ['k'] }, tags: ['T'] };
await t('cleanPack drops unsafe links and needs substance', () => {
  assert.equal(cleanPack({ materials: [{ url: 'javascript:alert(1)' }, { url: 'http://x.com' }], overview: { summary: 's' } }), null);
  const p = cleanPack({ ...good, extra: 'ignored', overview: { ...good.overview, summary: 'x'.repeat(5000) } });
  assert.equal(p.materials.length, 2); assert.equal(p.overview.summary.length, 1500); assert.equal(p.extra, undefined);
});
await t('anyone can read; nothing stored yet', async () => { const r = await call('GET', { query: '?id=some-topic' }); assert.equal(r.status, 200); assert.equal(r.json.pack, null); });
await t('guests cannot write', async () => { const r = await call('PUT', { bodyObj: { id: 'some-topic', pack: good } }); assert.equal(r.status, 401); });
const sid = await newSession('a'.repeat(32));
await t('signed-in write is stored and readable', async () => {
  const w = await call('PUT', { bodyObj: { id: 'some-topic', pack: good }, cookie: sid }); assert.equal(w.json.kept, 'yours');
  const r = await call('GET', { query: '?id=some-topic' }); assert.equal(r.json.pack.materials.length, 2); assert.ok(r.json.pack.at);
});
await t('first good pack wins within 30 days', async () => { const w = await call('PUT', { bodyObj: { id: 'some-topic', pack: { ...good, tags: ['Other'] } }, cookie: sid }); assert.equal(w.json.kept, 'existing'); });
await t('bad ids and thin packs are refused', async () => {
  assert.equal((await call('GET', { query: '?id=../etc' })).status, 400);
  assert.equal((await call('PUT', { bodyObj: { id: 'x', pack: { materials: [], overview: {} } }, cookie: sid })).status, 400);
});
console.log(`pack tests: ${n} passed`);
