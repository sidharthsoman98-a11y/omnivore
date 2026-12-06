// Link checker: address filtering, URL validation, and the endpoint's input rules.
import assert from 'node:assert/strict';
import { privateIp, checkOne, setChecker } from '../server/linkcheck.js';
import { setDriver } from '../server/store.js';
import { memRedis } from './memredis.js';
import links from '../api/links.js';
let n = 0; const t = async (name, fn) => { await fn(); n++; };
process.env.KV_REST_API_URL = 'https://mem.example'; process.env.KV_REST_API_TOKEN = 'x'; setDriver(memRedis());
await t('private and special addresses are blocked', () => {
  for (const ip of ['127.0.0.1', '10.1.2.3', '192.168.0.9', '172.20.1.1', '169.254.169.254', '100.64.0.1', '0.0.0.0', '::1', '::ffff:127.0.0.1', 'fd00::1', 'fe80::1']) assert.equal(privateIp(ip), true, ip);
  for (const ip of ['8.8.8.8', '151.101.1.69', '2606:4700::1111']) assert.equal(privateIp(ip), false, ip);
});
await t('non-https and internal hosts are refused without a request', async () => {
  for (const u of ['http://example.com/', 'https://localhost/', 'https://127.0.0.1/', 'https://[::1]/', 'https://user:pw@example.com/', 'ftp://x']) {
    const r = await checkOne(u); assert.equal(r.ok, false, u);
  }
});
const call = async (bodyObj, headers = {}) => {
  const res = { statusCode: 0, headers: {}, body: '', setHeader(k, v) { this.headers[k.toLowerCase()] = v; }, getHeader(k) { return this.headers[k.toLowerCase()]; }, end(b) { this.body = b || ''; } };
  const req = { method: 'POST', url: '/api/links', headers: { 'content-type': 'application/json', origin: 'https://projectomnivore.vercel.app', host: 'projectomnivore.vercel.app', 'x-omni': '1', 'x-forwarded-for': '203.0.113.' + (n % 200), ...headers }, body: bodyObj };
  await links(req, res); return { status: res.statusCode, json: res.body ? JSON.parse(res.body) : null };
};
setChecker(async url => ({ url, ok: true, final: url, minutes: 5 }));
await t('endpoint checks only https links, at most 16', async () => {
  const urls = ['http://a.com', 'https://b.com', ...Array.from({ length: 30 }, (_, i) => 'https://c.com/' + i)];
  const r = await call({ urls }); assert.equal(r.status, 200); assert.equal(r.json.results.length, 16); assert.ok(r.json.results.every(x => x.url.startsWith('https://')));
});
await t('endpoint rejects empty input', async () => { const r = await call({ urls: ['javascript:alert(1)'] }); assert.equal(r.status, 400); });
await t('endpoint needs the app header', async () => { const r = await call({ urls: ['https://b.com'] }, { 'x-omni': '' }); assert.equal(r.status, 403); });
console.log(`link tests: ${n} passed`);
