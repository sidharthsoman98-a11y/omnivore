// Accounts without knowledge. The browser derives everything from the email
// and passphrase (PBKDF2, 600k rounds, then HKDF) and sends only:
//   lid  - an opaque login id (128-bit hex). The email never leaves the device.
//   ah   - an auth key (256-bit hex). Stored here only as SHA-256(ah).
//   wp   - the vault key, encrypted with a key the server never sees.
// A recovery code works the same way (rid, rh, wr). The vault itself is
// AES-GCM ciphertext. Nobody running this server can read names, emails,
// notes or AI keys.

import {
  guard, body, send, fail, isHex, isBox, VAULT_MAX, sha256, safeEqualHex, safeEqualText,
  clientKey, limit, newSession, session, sessionCookie, clearCookie, endAllSessions, handleError, token,
} from '../server/http.js';
import { cmd, pipeline, atomic, hobj, configured } from '../server/store.js';

const MAX_ACCOUNTS = () => Math.max(1, Math.min(10000, Number(process.env.OMNI_MAX_ACCOUNTS) || 60));
const INVITE = () => String(process.env.OMNI_INVITE_CODE || '').trim();
const WINDOW = 15 * 60;
const nowStr = () => String(Date.now());
const DENIED = 'That email and passphrase don’t match an account.';

export default async function handler(req, res) {
  if (req.method === 'GET') return status(req, res);
  if (!guard(req, res, ['POST'])) return;
  const b = body(req);
  try {
    switch (b.action) {
      case 'register': return await register(req, res, b);
      case 'login': return await login(req, res, b);
      case 'recover': return await recover(req, res, b);
      case 'rekey': return await rekey(req, res, b);
      case 'me': return await me(req, res);
      case 'change': return await change(req, res, b);
      case 'logout': return await logout(req, res, false);
      case 'logout-all': return await logout(req, res, true);
      case 'delete': return await remove(req, res, b);
      default: return fail(res, 400, 'action', 'Unknown action.');
    }
  } catch (e) { return handleError(res, e); }
}

async function status(req, res) {
  if (req.headers['x-omni'] !== '1') return fail(res, 403, 'forbidden', 'Forbidden.');
  send(res, 200, { ok: true, storage: configured(), invite: !!INVITE() });
}

async function rateOk(req, res, name, max, extraId) {
  const ok = await limit(name, clientKey(req), max, WINDOW) && (!extraId || await limit(name + 'x', extraId, max, WINDOW));
  if (!ok) fail(res, 429, 'rate', 'Too many attempts. Wait 15 minutes and try again.');
  return ok;
}

async function register(req, res, b) {
  if (!await rateOk(req, res, 'reg', 6)) return;
  if (!isHex(b.lid, 32) || !isHex(b.ah, 64) || !isHex(b.rid, 32) || !isHex(b.rh, 64) || !isBox(b.wp, 200) || !isBox(b.wr, 200) || !isBox(b.vault, VAULT_MAX))
    return fail(res, 400, 'invalid', 'The sign-up details were malformed. Reload the page and try again.');
  if (b.lid === b.rid) return fail(res, 400, 'invalid', 'Malformed request.');
  const inv = INVITE();
  if (inv && !safeEqualText(String(b.invite || '').trim(), inv)) return fail(res, 403, 'invite', 'That invite code isn’t right. Ask the person who shared OMNIVORE with you.');
  const count = Number(await cmd('GET', 'n:accounts') || 0);
  if (count >= MAX_ACCOUNTS()) return fail(res, 403, 'full', 'OMNIVORE has reached its member limit. Ask the person who shared it with you.');
  const acct = token(16);
  // Claim the login id and recovery id first, so two sign-ups can't collide.
  const [gotL, gotR] = await pipeline([['SET', 'l:' + b.lid, acct, 'NX'], ['SET', 'r:' + b.rid, acct, 'NX']]);
  if (gotL !== 'OK' || gotR !== 'OK') {
    const undo = [];
    if (gotL === 'OK') undo.push(['DEL', 'l:' + b.lid]);
    if (gotR === 'OK') undo.push(['DEL', 'r:' + b.rid]);
    if (undo.length) await pipeline(undo);
    return fail(res, 409, 'exists', 'An account with this email and passphrase already exists. Sign in instead.');
  }
  const t = nowStr();
  await atomic([
    ['HSET', 'a:' + acct, 'lid', b.lid, 'rid', b.rid, 'ah', sha256(b.ah), 'rh', sha256(b.rh), 'wp', JSON.stringify(b.wp), 'wr', JSON.stringify(b.wr), 'ver', '1', 'crt', t, 'upd', t, 'sz', String(b.vault.ct.length)],
    ['SET', 'v:' + acct, JSON.stringify(b.vault)],
    ['INCR', 'n:accounts'],
  ]);
  const sid = await newSession(acct);
  send(res, 200, { ok: true, version: 1 }, { 'Set-Cookie': sessionCookie(sid) });
}

async function login(req, res, b) {
  if (!isHex(b.lid, 32) || !isHex(b.ah, 64)) return fail(res, 400, 'invalid', 'Malformed request.');
  if (!await rateOk(req, res, 'login', 12, b.lid)) return;
  const acct = await cmd('GET', 'l:' + b.lid);
  // Same work and same answer whether or not the account exists.
  const a = acct ? hobj(await cmd('HGETALL', 'a:' + acct)) : null;
  const ok = !!a && safeEqualHex(sha256(b.ah), a.ah || sha256('x'));
  if (!ok) return fail(res, 401, 'denied', DENIED);
  const vault = await cmd('GET', 'v:' + acct);
  const sid = await newSession(acct);
  send(res, 200, { ok: true, wp: JSON.parse(a.wp), version: Number(a.ver), vault: vault ? JSON.parse(vault) : null }, { 'Set-Cookie': sessionCookie(sid) });
}

async function byRecovery(req, res, b) {
  if (!isHex(b.rid, 32) || !isHex(b.rh, 64)) { fail(res, 400, 'invalid', 'Malformed request.'); return null; }
  if (!await rateOk(req, res, 'rec', 6, b.rid)) return null;
  const acct = await cmd('GET', 'r:' + b.rid);
  const a = acct ? hobj(await cmd('HGETALL', 'a:' + acct)) : null;
  if (!a || !safeEqualHex(sha256(b.rh), a.rh || '')) { fail(res, 401, 'denied', 'That recovery code doesn’t match an account.'); return null; }
  return { acct, a };
}

async function recover(req, res, b) {
  const x = await byRecovery(req, res, b); if (!x) return;
  const vault = await cmd('GET', 'v:' + x.acct);
  send(res, 200, { ok: true, wr: JSON.parse(x.a.wr), version: Number(x.a.ver), vault: vault ? JSON.parse(vault) : null });
}

/** Set a new passphrase using the recovery code. Signs out every device. */
async function rekey(req, res, b) {
  if (!isHex(b.lid, 32) || !isHex(b.ah, 64) || !isBox(b.wp, 200)) return fail(res, 400, 'invalid', 'Malformed request.');
  const x = await byRecovery(req, res, b); if (!x) return;
  if (b.lid !== x.a.lid) {
    const got = await cmd('SET', 'l:' + b.lid, x.acct, 'NX');
    if (got !== 'OK') return fail(res, 409, 'exists', 'Choose a different passphrase.');
    await cmd('DEL', 'l:' + x.a.lid);
  }
  await cmd('HSET', 'a:' + x.acct, 'lid', b.lid, 'ah', sha256(b.ah), 'wp', JSON.stringify(b.wp), 'upd', nowStr());
  await endAllSessions(x.acct);
  const sid = await newSession(x.acct);
  send(res, 200, { ok: true }, { 'Set-Cookie': sessionCookie(sid) });
}

async function me(req, res) {
  const s = await session(req);
  if (!s) return fail(res, 401, 'signed_out', 'Your session ended. Sign in again.');
  const a = hobj(await cmd('HGETALL', 'a:' + s.acct));
  if (!a) return fail(res, 401, 'signed_out', 'Your session ended. Sign in again.');
  const n = Number(await cmd('SCARD', 'ss:' + s.acct) || 0);
  send(res, 200, { ok: true, version: Number(a.ver), updatedAt: Number(a.upd), createdAt: Number(a.crt), size: Number(a.sz), sessions: n, wp: JSON.parse(a.wp) });
}

/** Change passphrase while signed in. Needs the current auth key too. */
async function change(req, res, b) {
  const s = await session(req);
  if (!s) return fail(res, 401, 'signed_out', 'Your session ended. Sign in again.');
  if (!isHex(b.oldAh, 64) || !isHex(b.lid, 32) || !isHex(b.ah, 64) || !isBox(b.wp, 200)) return fail(res, 400, 'invalid', 'Malformed request.');
  if (!await rateOk(req, res, 'chg', 8, s.acct)) return;
  const a = hobj(await cmd('HGETALL', 'a:' + s.acct));
  if (!a || !safeEqualHex(sha256(b.oldAh), a.ah)) return fail(res, 401, 'denied', 'Your current passphrase isn’t right.');
  if (b.lid !== a.lid) {
    const got = await cmd('SET', 'l:' + b.lid, s.acct, 'NX');
    if (got !== 'OK') return fail(res, 409, 'exists', 'Choose a different passphrase.');
    await cmd('DEL', 'l:' + a.lid);
  }
  await cmd('HSET', 'a:' + s.acct, 'lid', b.lid, 'ah', sha256(b.ah), 'wp', JSON.stringify(b.wp), 'upd', nowStr());
  // Sign out other devices, keep this one.
  const list = (await cmd('SMEMBERS', 'ss:' + s.acct)) || [];
  const others = list.filter(h => h !== s.h);
  if (others.length) await pipeline([...others.map(h => ['DEL', 's:' + h]), ['SREM', 'ss:' + s.acct, ...others]]);
  send(res, 200, { ok: true });
}

async function logout(req, res, everywhere) {
  const s = await session(req);
  if (s) {
    if (everywhere) await endAllSessions(s.acct);
    else await pipeline([['DEL', 's:' + s.h], ['SREM', 'ss:' + s.acct, s.h]]);
  }
  send(res, 200, { ok: true }, { 'Set-Cookie': clearCookie() });
}

/** Permanently delete the account and every byte stored for it. */
async function remove(req, res, b) {
  const s = await session(req);
  if (!s) return fail(res, 401, 'signed_out', 'Your session ended. Sign in again.');
  if (!isHex(b.ah, 64)) return fail(res, 400, 'invalid', 'Malformed request.');
  if (!await rateOk(req, res, 'del', 6, s.acct)) return;
  const a = hobj(await cmd('HGETALL', 'a:' + s.acct));
  if (!a || !safeEqualHex(sha256(b.ah), a.ah)) return fail(res, 401, 'denied', 'Your passphrase isn’t right.');
  await endAllSessions(s.acct);
  await atomic([['DEL', 'l:' + a.lid], ['DEL', 'r:' + a.rid], ['DEL', 'v:' + s.acct], ['DEL', 'a:' + s.acct], ['DECR', 'n:accounts']]);
  send(res, 200, { ok: true }, { 'Set-Cookie': clearCookie() });
}
