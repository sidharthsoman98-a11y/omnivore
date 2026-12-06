// POST {urls: [...]} -> [{url, ok, final, title, site, minutes, kind}]
// Only public https pages; same-origin calls from the app; rate-limited per network.
// Nothing about the person is sent or stored: only the links themselves.

import { guard, body, send, fail, clientKey, limit, handleError } from '../server/http.js';
import { checkMany } from '../server/linkcheck.js';

export default async function handler(req, res) {
  if (!guard(req, res, ['POST'])) return;
  try {
    if (!await limit('links', clientKey(req), 60, 15 * 60)) return fail(res, 429, 'rate', 'Checking links too often. Try again in a few minutes.');
    const b = body(req);
    const urls = Array.isArray(b.urls) ? b.urls.filter(u => typeof u === 'string' && u.length < 2000 && /^https:\/\//.test(u)).slice(0, 16) : [];
    if (!urls.length) return fail(res, 400, 'invalid', 'Send https links to check.');
    send(res, 200, { ok: true, results: await checkMany(urls) });
  } catch (e) { return handleError(res, e); }
}
