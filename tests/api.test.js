// End-to-end checks of the account server, using the real client crypto in Node.
import assert from 'node:assert/strict';
import { start } from './devserver.js';
import * as C from '../assets/js/crypto.js';

const PORT = 8799, BASE = 'http://localhost:' + PORT;
const { srv, mem } = await start(PORT);
let pass = 0; const ok = (c, m) => { assert.ok(c, m); pass++; };

async function call(method, path, body, { cookie = '', origin = BASE, omni = true, ip = '1.1.1.1' } = {}) {
  const h = { 'X-Forwarded-For': ip };
  if (omni) h['X-Omni'] = '1'; if (origin) h.Origin = origin; if (cookie) h.Cookie = cookie; if (body) h['Content-Type'] = 'application/json';
  const r = await fetch(BASE + path, { method, headers: h, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  const sc = r.headers.get('set-cookie'); const ck = sc ? sc.split(';')[0] : '';
  return { status: r.status, j, ck, sc, headers: r.headers };
}

// status
let r = await call('GET', '/api/auth'); ok(r.status === 200 && r.j.storage === true && r.j.invite === false, 'status');
ok(r.headers.get('cache-control') === 'no-store', 'no-store on api');

// register
const email = 'Friend@Example.com', passA = 'violet-cactus-harbor-lantern-quartz', name = 'Asha Menon';
const k = await C.fromPassphrase(email, passA), code = C.newRecoveryCode(), rk = await C.fromRecovery(code), vk = await C.newVaultKey();
const state = { v: 2, profile: { name, email: C.normEmail(email) }, secrets: { gemini: 'AIzaSECRETKEYSECRETKEYSECRET' }, records: { t1: { notes: 'Highly private note about the Mughal economy' } }, savedAt: Date.now() };
const regBody = { action: 'register', lid: k.id, ah: k.auth, rid: rk.id, rh: rk.auth, wp: await C.wrapKey(vk.raw, k.wrap), wr: await C.wrapKey(vk.raw, rk.wrap), vault: await C.seal(state, vk.key) };
r = await call('POST', '/api/auth', regBody); ok(r.status === 200 && r.j.version === 1, 'register');
ok(/HttpOnly/.test(r.sc) && /Secure/.test(r.sc) && /SameSite=Strict/.test(r.sc) && /^__Host-omni=/.test(r.sc), 'cookie flags');
const cookieA = r.ck;
r = await call('POST', '/api/auth', regBody); ok(r.status === 409, 'duplicate register refused');

// nothing readable on the server
const dump = JSON.stringify([...mem.kv.entries()].map(([kk, v]) => [kk, v instanceof Set ? [...v] : v]));
for (const secret of ['friend@example.com', 'Friend', 'Asha', 'Mughal', 'AIzaSECRET', passA, code.replace(/-/g, '')]) ok(!dump.includes(secret), 'server holds no plaintext: ' + secret);

// guards
r = await call('POST', '/api/auth', { action: 'me' }, { cookie: cookieA, omni: false }); ok(r.status === 403, 'needs X-Omni');
r = await call('POST', '/api/auth', { action: 'me' }, { cookie: cookieA, origin: 'https://evil.example' }); ok(r.status === 403, 'cross-origin refused');
r = await call('POST', '/api/auth', { action: 'me' }, { cookie: cookieA, origin: '' }); ok(r.status === 403, 'missing origin on POST refused');
r = await call('GET', '/api/vault'); ok(r.status === 401, 'vault needs a session');
r = await call('POST', '/api/auth', { action: 'me' }, { cookie: cookieA }); ok(r.status === 200 && r.j.version === 1 && r.j.sessions === 1, 'me');

// login
const kBad = await C.fromPassphrase(email, 'wrong-passphrase-here');
r = await call('POST', '/api/auth', { action: 'login', lid: kBad.id, ah: kBad.auth }); ok(r.status === 401 && /match/.test(r.j.message), 'wrong passphrase refused');
r = await call('POST', '/api/auth', { action: 'login', lid: k.id, ah: k.auth }); ok(r.status === 200, 'login');
const cookieB = r.ck;
const un = await C.unwrapKey(r.j.wp, k.wrap); const opened = await C.open(r.j.vault, un.key);
ok(opened.profile.name === name && opened.records.t1.notes.includes('Mughal'), 'vault decrypts to the same data');
const kEmailCase = await C.fromPassphrase('  FRIEND@example.COM ', passA); ok(kEmailCase.id === k.id, 'email is normalised');

// vault writes with compare-and-set
state.records.t2 = { notes: 'second' }; let box = await C.seal(state, un.key);
r = await call('PUT', '/api/vault', { base: 1, vault: box }, { cookie: cookieB }); ok(r.status === 200 && r.j.version === 2, 'save v2');
r = await call('PUT', '/api/vault', { base: 1, vault: box }, { cookie: cookieA }); ok(r.status === 409 && r.j.version === 2, 'stale save is a conflict');
r = await call('GET', '/api/vault?since=2', null, { cookie: cookieA }); ok(r.j.unchanged === true, 'unchanged since');
r = await call('GET', '/api/vault', null, { cookie: cookieA }); ok((await C.open(r.j.vault, un.key)).records.t2.notes === 'second', 'other device reads new data');
r = await call('PUT', '/api/vault', { base: 2, vault: { iv: box.iv, ct: 'A'.repeat(3_700_000) } }, { cookie: cookieB }); ok(r.status === 400, 'oversized vault refused');
r = await call('PUT', '/api/vault', { base: 2, vault: { iv: 'bad', ct: '<script>' } }, { cookie: cookieB }); ok(r.status === 400, 'malformed vault refused');

// recovery: new passphrase, everyone signed out
const passB = 'ember-walrus-tundra-saffron-velvet';
r = await call('POST', '/api/auth', { action: 'recover', rid: rk.id, rh: rk.auth }); ok(r.status === 200 && r.j.wr, 'recover fetch');
const viaRec = await C.unwrapKey(r.j.wr, rk.wrap); ok((await C.open(r.j.vault, viaRec.key)).profile.email === 'friend@example.com', 'recovery opens vault');
const k2 = await C.fromPassphrase(email, passB);
r = await call('POST', '/api/auth', { action: 'rekey', rid: rk.id, rh: rk.auth, lid: k2.id, ah: k2.auth, wp: await C.wrapKey(viaRec.raw, k2.wrap) }); ok(r.status === 200, 'rekey');
const cookieC = r.ck;
r = await call('POST', '/api/auth', { action: 'me' }, { cookie: cookieA }); ok(r.status === 401, 'old sessions ended after recovery');
r = await call('POST', '/api/auth', { action: 'login', lid: k.id, ah: k.auth }, { ip: '2.2.2.2' }); ok(r.status === 401, 'old passphrase no longer works');
r = await call('POST', '/api/auth', { action: 'login', lid: k2.id, ah: k2.auth }, { ip: '2.2.2.2' }); ok(r.status === 200, 'new passphrase works');
const wrongRec = await C.fromRecovery(C.newRecoveryCode());
r = await call('POST', '/api/auth', { action: 'recover', rid: wrongRec.id, rh: wrongRec.auth }, { ip: '3.3.3.3' }); ok(r.status === 401, 'unknown recovery code refused');
ok(C.cleanRecoveryCode(code.toLowerCase().replace(/-/g, ' ')) === code.replace(/-/g, ''), 'recovery code input is forgiving');

// change passphrase while signed in
const passC = 'zenith-mosaic-otter-quill-harbor';
const k3 = await C.fromPassphrase(email, passC);
r = await call('POST', '/api/auth', { action: 'change', oldAh: k.auth, lid: k3.id, ah: k3.auth, wp: await C.wrapKey(viaRec.raw, k3.wrap) }, { cookie: cookieC }); ok(r.status === 401, 'change needs the current passphrase');
r = await call('POST', '/api/auth', { action: 'change', oldAh: k2.auth, lid: k3.id, ah: k3.auth, wp: await C.wrapKey(viaRec.raw, k3.wrap) }, { cookie: cookieC }); ok(r.status === 200, 'change passphrase');
r = await call('POST', '/api/auth', { action: 'login', lid: k3.id, ah: k3.auth }, { ip: '4.4.4.4' }); ok(r.status === 200, 'login with changed passphrase');

// brute force is rate-limited
let last; for (let i = 0; i < 14; i++) last = await call('POST', '/api/auth', { action: 'login', lid: kBad.id, ah: kBad.auth }, { ip: '9.9.9.9' });
ok(last.status === 429, 'login attempts are rate-limited');

// logout, delete
r = await call('POST', '/api/auth', { action: 'logout' }, { cookie: cookieB }); ok(r.status === 200 && /Max-Age=0/.test(r.sc), 'logout clears cookie');
r = await call('POST', '/api/auth', { action: 'delete', ah: k.auth }, { cookie: cookieC }); ok(r.status === 401, 'delete needs the passphrase');
r = await call('POST', '/api/auth', { action: 'delete', ah: k3.auth }, { cookie: cookieC }); ok(r.status === 200, 'delete account');
const left = [...mem.kv.keys()].filter(x => /^(a|v|l|r|s|ss):/.test(x));
ok(left.length === 0, 'nothing left after delete: ' + left.join(','));
ok(mem.kv.get('n:accounts') === '0', 'account count back to zero');

// headers on pages
r = await fetch(BASE + '/'); const csp = r.headers.get('content-security-policy');
ok(/script-src 'self';/.test(csp) && /frame-ancestors 'none'/.test(csp) && r.headers.get('x-frame-options') === 'DENY', 'security headers on pages');

srv.close();
// invite code and member cap
const s2 = await start(8798, { invite: 'ORBIT-42' });
const k9 = await C.fromPassphrase('x@y.co', 'some-long-pass-phrase'), rk9 = await C.fromRecovery(C.newRecoveryCode()), vk9 = await C.newVaultKey();
const body9 = { action: 'register', lid: k9.id, ah: k9.auth, rid: rk9.id, rh: rk9.auth, wp: await C.wrapKey(vk9.raw, k9.wrap), wr: await C.wrapKey(vk9.raw, rk9.wrap), vault: await C.seal({ a: 1 }, vk9.key) };
const call2 = (b) => fetch('http://localhost:8798/api/auth', { method: 'POST', headers: { 'X-Omni': '1', Origin: 'http://localhost:8798', 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).then(x => x.status);
ok(await call2(body9) === 403, 'invite required');
ok(await call2({ ...body9, invite: 'orbit-42' }) === 403, 'invite is exact');
ok(await call2({ ...body9, invite: 'ORBIT-42' }) === 200, 'right invite accepted');
s2.srv.close();
console.log(`api tests: ${pass} passed`);
