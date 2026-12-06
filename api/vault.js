// The encrypted vault: one AES-GCM blob per account, written with
// compare-and-set so two devices never silently overwrite each other.

import { guard, body, send, fail, isBox, VAULT_MAX, session, handleError, limit } from '../server/http.js';
import { cmd, CAS_SCRIPT } from '../server/store.js';

export default async function handler(req, res) {
  if (!guard(req, res, ['GET', 'PUT'])) return;
  try {
    const s = await session(req);
    if (!s) return fail(res, 401, 'signed_out', 'Your session ended. Sign in again.');
    if (req.method === 'GET') {
      const since = Number(new URL(req.url, 'http://x').searchParams.get('since') || 0);
      const ver = Number(await cmd('HGET', 'a:' + s.acct, 'ver') || 0);
      if (!ver) return fail(res, 401, 'signed_out', 'This account no longer exists.');
      if (since && since === ver) return send(res, 200, { ok: true, version: ver, unchanged: true });
      const v = await cmd('GET', 'v:' + s.acct);
      return send(res, 200, { ok: true, version: ver, vault: v ? JSON.parse(v) : null });
    }
    // PUT
    if (!await limit('put', s.acct, 240, 15 * 60)) return fail(res, 429, 'rate', 'Saving too often. Changes will sync in a few minutes.');
    const b = body(req);
    if (!Number.isInteger(b.base) || b.base < 1 || !isBox(b.vault, VAULT_MAX))
      return fail(res, 400, 'invalid', b.vault && b.vault.ct && b.vault.ct.length > VAULT_MAX ? 'Your data has grown past the storage limit. Export a backup and remove old notes.' : 'Malformed request.');
    const out = await cmd('EVAL', CAS_SCRIPT, '2', 'a:' + s.acct, 'v:' + s.acct, String(b.base), JSON.stringify(b.vault), String(Date.now()), String(b.vault.ct.length));
    const [code, ver] = Array.isArray(out) ? out : [0, 0];
    if (Number(code) === 1) return send(res, 200, { ok: true, version: Number(ver) });
    if (Number(code) === -1) return fail(res, 409, 'conflict', 'Changed on another device.', { version: Number(ver) });
    return fail(res, 401, 'signed_out', 'This account no longer exists.');
  } catch (e) { return handleError(res, e); }
}
