// Shared research: GET a topic's checked plan (anyone), PUT one after researching it
// (signed-in accounts only; the first good pack wins and is refreshed after 30 days).
import { guard, body, send, fail, session, clientKey, limit, handleError } from '../server/http.js';
import { cmd } from '../server/store.js';
import { cleanPack, validTopicId } from '../server/pack.js';

const FRESH_MS = 30 * 864e5, MAX_BYTES = 40_000;
export default async function handler(req, res) {
  if (!guard(req, res, ['GET', 'PUT'])) return;
  try {
    if (req.method === 'GET') {
      if (!await limit('packget', clientKey(req), 400, 15 * 60)) return fail(res, 429, 'rate', 'Too many requests. Try again shortly.');
      const id = new URL(req.url, 'http://x').searchParams.get('id');
      if (!validTopicId(id)) return fail(res, 400, 'invalid', 'Unknown topic.');
      const v = await cmd('GET', 'p:' + id);
      return send(res, 200, { ok: true, pack: v ? JSON.parse(v) : null });
    }
    const s = await session(req);
    if (!s) return fail(res, 401, 'signed_out', 'Sign in to share research.');
    if (!await limit('packput', s.acct, 60, 60 * 60)) return fail(res, 429, 'rate', 'Too many saves. Try again later.');
    const b = body(req);
    if (!validTopicId(b.id)) return fail(res, 400, 'invalid', 'Unknown topic.');
    const pack = cleanPack(b.pack);
    if (!pack) return fail(res, 400, 'invalid', 'That research is incomplete.');
    const doc = JSON.stringify({ ...pack, at: Date.now() });
    if (doc.length > MAX_BYTES) return fail(res, 413, 'too_big', 'That research is too large to share.');
    const old = await cmd('GET', 'p:' + b.id);
    if (old) { let at = 0; try { at = JSON.parse(old).at || 0; } catch {} if (Date.now() - at < FRESH_MS) return send(res, 200, { ok: true, kept: 'existing' }); }
    await cmd('SET', 'p:' + b.id, doc);
    return send(res, 200, { ok: true, kept: 'yours' });
  } catch (e) { return handleError(res, e); }
}
