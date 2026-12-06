// Request hardening shared by every endpoint: same-origin checks, a custom
// header that forces a CORS preflight (which we never answer), strict input
// validation, rate limits, HttpOnly session cookies and uniform errors.

import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { cmd, pipeline, configured } from './store.js';

export const COOKIE = '__Host-omni';
export const SESSION_DAYS = 30;

export const sha256 = s => createHash('sha256').update(s).digest('hex');
export const token = (n = 32) => randomBytes(n).toString('hex');

export function safeEqualHex(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  try { return timingSafeEqual(Buffer.from(a, 'hex'), Buffer.from(b, 'hex')); } catch { return false; }
}

export function safeEqualText(a, b) {
  const x = Buffer.from(String(a || '')), y = Buffer.from(String(b || ''));
  if (x.length !== y.length) { timingSafeEqual(x, x); return false; }
  return timingSafeEqual(x, y);
}

export function send(res, status, body, extraHeaders = {}) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  for (const [k, v] of Object.entries(extraHeaders)) res.setHeader(k, v);
  res.end(JSON.stringify(body));
}

export const fail = (res, status, code, message, extra) => send(res, status, { ok: false, code, message, ...(extra || {}) });

/** Rejects anything that is not a same-origin call from our own page. */
export function guard(req, res, methods) {
  if (!methods.includes(req.method)) { res.setHeader('Allow', methods.join(', ')); fail(res, 405, 'method', 'Method not allowed.'); return false; }
  if (req.headers['x-omni'] !== '1') { fail(res, 403, 'forbidden', 'Forbidden.'); return false; }
  const host = req.headers['x-forwarded-host'] || req.headers.host || '';
  const origin = req.headers.origin;
  if (origin) {
    let o;
    try { o = new URL(origin); } catch { fail(res, 403, 'forbidden', 'Forbidden.'); return false; }
    if (o.host !== host) { fail(res, 403, 'forbidden', 'Forbidden.'); return false; }
  } else if (req.method !== 'GET') {
    // Browsers always send Origin on POST/PUT/DELETE fetches.
    fail(res, 403, 'forbidden', 'Forbidden.'); return false;
  }
  const site = req.headers['sec-fetch-site'];
  if (site && site !== 'same-origin') { fail(res, 403, 'forbidden', 'Forbidden.'); return false; }
  if (req.method !== 'GET') {
    const ct = String(req.headers['content-type'] || '');
    if (!ct.startsWith('application/json')) { fail(res, 415, 'type', 'Send JSON.'); return false; }
  }
  if (!configured()) { fail(res, 503, 'no_storage', 'Accounts are not switched on yet.'); return false; }
  return true;
}

export function body(req) {
  const b = req.body;
  if (b && typeof b === 'object' && !Array.isArray(b)) return b;
  if (typeof b === 'string') { try { const o = JSON.parse(b); return o && typeof o === 'object' ? o : {}; } catch { return {}; } }
  return {};
}

// ---------- validation ----------
export const isHex = (s, n) => typeof s === 'string' && s.length === n && /^[0-9a-f]+$/.test(s);
const B64 = /^[A-Za-z0-9+/]+={0,2}$/;
export const isB64 = (s, min, max) => typeof s === 'string' && s.length >= min && s.length <= max && B64.test(s);
/** A wrapped key or a vault: {iv, ct} as base64. */
export const isBox = (o, maxCt) => !!o && typeof o === 'object' && isB64(o.iv, 16, 16) && isB64(o.ct, 24, maxCt);
export const VAULT_MAX = 3_600_000; // base64 characters, about 2.7 MB of ciphertext

// ---------- client identity for rate limits (hashed, never stored raw) ----------
export function clientKey(req) {
  const xf = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  const ip = xf || String(req.headers['x-real-ip'] || '') || (req.socket && req.socket.remoteAddress) || 'unknown';
  const day = new Date().toISOString().slice(0, 10);
  return sha256('omni-rl|' + day + '|' + ip).slice(0, 24);
}

/** Fixed-window counter. Returns true when the call is allowed. */
export async function limit(name, id, max, windowSec) {
  const key = `rl:${name}:${id}`;
  const [n, ttl] = await pipeline([['INCR', key], ['TTL', key]]);
  if (Number(ttl) < 0) await cmd('EXPIRE', key, String(windowSec));
  return Number(n) <= max;
}

// ---------- sessions ----------
export function readCookie(req, name = COOKIE) {
  const raw = String(req.headers.cookie || '');
  for (const part of raw.split(';')) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
  }
  return '';
}

export function sessionCookie(sid) {
  return `${COOKIE}=${sid}; Path=/; Max-Age=${SESSION_DAYS * 86400}; HttpOnly; Secure; SameSite=Strict`;
}
export const clearCookie = () => `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict`;

export async function newSession(acct) {
  const sid = token(32), h = sha256(sid);
  await pipeline([
    ['SET', 's:' + h, acct, 'EX', String(SESSION_DAYS * 86400)],
    ['SADD', 'ss:' + acct, h],
    ['EXPIRE', 'ss:' + acct, String(SESSION_DAYS * 86400 * 2)],
  ]);
  return sid;
}

/** Returns {acct, h} for a valid session, or null. */
export async function session(req) {
  const sid = readCookie(req);
  if (!isHex(sid, 64)) return null;
  const h = sha256(sid);
  const acct = await cmd('GET', 's:' + h);
  return acct && isHex(acct, 32) ? { acct, h } : null;
}

export async function endAllSessions(acct) {
  const list = (await cmd('SMEMBERS', 'ss:' + acct)) || [];
  const cmds = list.map(h => ['DEL', 's:' + h]);
  cmds.push(['DEL', 'ss:' + acct]);
  await pipeline(cmds);
}

export function handleError(res, e) {
  // Never echo internals. Log only the code, never request content.
  console.error('omni_api_error', e && (e.code || e.message));
  fail(res, e && e.code === 'store_unavailable' ? 503 : 500, 'server', 'Something went wrong on the server. Try again in a minute.');
}
