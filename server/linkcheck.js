// Checks that links an AI suggested are real, public and alive, and reads their
// titles and (for YouTube) exact durations. Built to resist SSRF: https only,
// every DNS answer checked at connect time (so rebinding can't sneak through),
// redirects followed by hand and re-checked, small timeouts and size limits.

import https from 'node:https';
import dns from 'node:dns';
import net from 'node:net';

const UA = 'Mozilla/5.0 (compatible; OMNIVORE-linkcheck/1.0; +https://projectomnivore.vercel.app)';
const MAX_HOPS = 4;

export function privateIp(ip) {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split('.').map(Number);
    return a === 0 || a === 10 || a === 127 || (a === 100 && b >= 64 && b <= 127) || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) || (a === 192 && b === 0) || (a === 198 && (b === 18 || b === 19)) || a >= 224;
  }
  const x = ip.toLowerCase();
  if (x === '::' || x === '::1') return true;
  if (x.startsWith('::ffff:')) return privateIp(x.slice(7));
  return /^(fc|fd|fe8|fe9|fea|feb|ff)/.test(x);
}

function safeLookup(host, opts, cb) {
  dns.lookup(host, { all: true }, (err, addrs) => {
    if (err) return cb(err);
    const ok = addrs.filter(a => !privateIp(a.address));
    if (!ok.length || ok.length !== addrs.length) return cb(Object.assign(new Error('blocked address'), { code: 'EBLOCKED' }));
    if (opts && opts.all) return cb(null, ok);
    cb(null, ok[0].address, ok[0].family);
  });
}

function validUrl(u) {
  let x; try { x = new URL(u); } catch { return null; }
  if (x.protocol !== 'https:' || x.username || x.password || (x.port && x.port !== '443')) return null;
  if (net.isIP(x.hostname.replace(/^\[|\]$/g, ''))) return null;
  if (!x.hostname.includes('.') || /\.(local|internal|localhost)$/i.test(x.hostname)) return null;
  return x;
}

function get(u, maxBytes, deadline) {
  return new Promise(resolve => {
    const left = deadline - Date.now();
    if (left < 300) return resolve({ status: 0, err: 'timeout' });
    const req = https.request(u, { method: 'GET', lookup: safeLookup, timeout: Math.min(left, 6000), headers: { 'User-Agent': UA, Accept: 'text/html,application/json;q=0.9,*/*;q=0.5', 'Accept-Language': 'en-GB,en;q=0.8' } }, res => {
      const out = { status: res.statusCode, location: res.headers.location, type: String(res.headers['content-type'] || '') };
      if (res.statusCode >= 300 && res.statusCode < 400) { res.resume(); return resolve(out); }
      if (!/html|json/.test(out.type)) { res.resume(); return resolve(out); }
      const chunks = []; let n = 0;
      res.on('data', c => { n += c.length; chunks.push(c); if (n >= maxBytes) { res.destroy(); } });
      res.on('close', () => { out.body = Buffer.concat(chunks).toString('utf8'); resolve(out); });
      res.on('error', () => { out.body = Buffer.concat(chunks).toString('utf8'); resolve(out); });
    });
    req.on('timeout', () => { req.destroy(); resolve({ status: 0, err: 'timeout' }); });
    req.on('error', e => resolve({ status: 0, err: e.code || 'error' }));
    req.end();
  });
}

const decode = s => String(s || '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).replace(/\s+/g, ' ').trim();
const meta = (html, prop) => { const m = html.match(new RegExp(`<meta[^>]+(?:property|name)=["']${prop}["'][^>]*content=["']([^"']*)["']`, 'i')) || html.match(new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]*(?:property|name)=["']${prop}["']`, 'i')); return m ? decode(m[1]) : ''; };
const ytId = x => { if (/(^|\.)youtube\.com$/.test(x.hostname)) return x.searchParams.get('v') || (x.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]{6,})/) || [])[1] || ''; if (x.hostname === 'youtu.be') return x.pathname.slice(1).split('/')[0]; return ''; };

export async function checkOne(raw) {
  const start = validUrl(raw);
  if (!start) return { url: raw, ok: false, why: 'invalid' };
  const deadline = Date.now() + 9000;
  // YouTube shows a bot check to cloud servers, so a video is confirmed through its public oEmbed endpoint,
  // which returns the real title and channel. The watch page is still read for the exact length when it loads.
  const yid = ytId(start);
  if (yid && /^[\w-]{11}$/.test(yid)) {
    const watch = 'https://www.youtube.com/watch?v=' + yid;
    const oe = await get('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent(watch), 60_000, deadline);
    if (oe.status === 200) {
      let j = null; try { j = JSON.parse(oe.body || ''); } catch { j = null; }
      if (j && j.title) {
        const out = { url: raw, final: watch, status: 200, kind: 'video', ok: true, title: decode(j.title).slice(0, 200), site: 'YouTube' + (j.author_name ? ', ' + decode(j.author_name).slice(0, 80) : '') };
        const page = await get(watch, 1_400_000, deadline);
        const len = ((page.body || '').match(/"lengthSeconds":"(\d+)"/) || [])[1];
        if (len) out.minutes = Math.max(1, Math.round(+len / 60));
        return out;
      }
    }
    if (oe.status === 404 || oe.status === 400) return { url: raw, final: watch, status: oe.status, kind: 'video', ok: false, why: 'not found' };
    if (oe.status === 401 || oe.status === 403) return { url: raw, final: watch, status: oe.status, kind: 'video', ok: 'maybe', site: 'YouTube' };
  }
  let cur = start, res;
  for (let hop = 0; hop <= MAX_HOPS; hop++) {
    const yt = ytId(cur);
    res = await get(cur.toString(), yt ? 1_400_000 : 400_000, deadline);
    if (res.status >= 300 && res.status < 400 && res.location) {
      const next = validUrl(new URL(res.location, cur).toString());
      if (!next) return { url: raw, ok: false, why: 'redirect' };
      cur = next; continue;
    }
    break;
  }
  const out = { url: raw, final: cur.toString(), status: res.status, site: cur.hostname.replace(/^www\./, '') };
  const yt = ytId(cur);
  if (yt) {
    out.kind = 'video'; out.final = 'https://www.youtube.com/watch?v=' + yt;
    const b = res.body || '';
    const unplayable = /"playabilityStatus":\{"status":"(ERROR|LOGIN_REQUIRED|UNPLAYABLE)"/.test(b);
    const len = (b.match(/"lengthSeconds":"(\d+)"/) || [])[1];
    const title = meta(b, 'og:title') || decode((b.match(/<title>([^<]*)<\/title>/i) || [])[1]).replace(/ - YouTube$/, '');
    const chan = (b.match(/"ownerChannelName":"([^"]{1,120})"/) || [])[1] || (b.match(/"author":"([^"]{1,120})"/) || [])[1] || '';
    out.ok = res.status === 200 && !unplayable && !!(len || title);
    if (len) out.minutes = Math.max(1, Math.round(+len / 60));
    if (title) out.title = title.slice(0, 200);
    if (chan) out.site = 'YouTube, ' + decode(chan).slice(0, 80);
    if (!out.ok && res.status === 200 && !len && !title) out.ok = 'maybe';
    return out;
  }
  if (res.status >= 200 && res.status < 300) {
    out.ok = true;
    const b = res.body || '';
    out.title = (meta(b, 'og:title') || decode((b.match(/<title[^>]*>([^<]*)<\/title>/i) || [])[1])).slice(0, 200);
    const sn = meta(b, 'og:site_name'); if (sn) out.site = sn.slice(0, 80);
    const words = (b.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').match(/<p[^>]*>([\s\S]*?)<\/p>/gi) || []).join(' ').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(w => w.length > 1).length;
    if (words > 150) out.minutes = Math.max(2, Math.round(words / 230));
    if (/paywall|subscribe to (continue|read)|subscriber[- ]only/i.test(b.slice(0, 200000)) && words < 300) out.paywall = true;
    return out;
  }
  // Many sites refuse robots but work for people. Keep these, marked unverified.
  if ([401, 403, 405, 406, 429, 999].includes(res.status)) { out.ok = 'maybe'; return out; }
  out.ok = false; out.why = res.err || 'status ' + res.status;
  return out;
}

let override = null;
export function setChecker(fn) { override = fn; }
export async function checkMany(urls) {
  const list = [...new Set(urls)].slice(0, 16);
  if (override) return Promise.all(list.map(override));
  return Promise.all(list.map(u => checkOne(u).catch(() => ({ url: u, ok: false, why: 'error' }))));
}
