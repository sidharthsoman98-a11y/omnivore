// In-memory stand-in for the Upstash REST API, covering the commands the server uses.
import { CAS_SCRIPT } from '../server/store.js';
export function memRedis() {
  const kv = new Map(), exp = new Map();
  const alive = k => { const e = exp.get(k); if (e && e <= Date.now()) { kv.delete(k); exp.delete(k); } return kv.has(k); };
  const get = k => alive(k) ? kv.get(k) : null;
  const run = a => {
    const [c, ...x] = a; const C = c.toUpperCase();
    switch (C) {
      case 'GET': return typeof get(x[0]) === 'string' ? get(x[0]) : null;
      case 'SET': { const nx = x.includes('NX'); if (nx && alive(x[0])) return null; kv.set(x[0], x[1]); const i = x.indexOf('EX'); if (i > 0) exp.set(x[0], Date.now() + +x[i + 1] * 1000); else exp.delete(x[0]); return 'OK'; }
      case 'DEL': { let n = 0; for (const k of x) if (alive(k)) { kv.delete(k); exp.delete(k); n++; } return n; }
      case 'INCR': case 'DECR': { const v = Number(get(x[0]) || 0) + (C === 'INCR' ? 1 : -1); kv.set(x[0], String(v)); return v; }
      case 'TTL': { if (!alive(x[0])) return -2; const e = exp.get(x[0]); return e ? Math.ceil((e - Date.now()) / 1000) : -1; }
      case 'EXPIRE': { if (!alive(x[0])) return 0; exp.set(x[0], Date.now() + +x[1] * 1000); return 1; }
      case 'HSET': { let h = get(x[0]); if (!h || typeof h !== 'object') { h = {}; kv.set(x[0], h); } for (let i = 1; i < x.length; i += 2) h[x[i]] = x[i + 1]; return (x.length - 1) / 2; }
      case 'HGET': { const h = get(x[0]); return h && typeof h === 'object' && x[1] in h ? h[x[1]] : null; }
      case 'HGETALL': { const h = get(x[0]); return h && typeof h === 'object' ? Object.entries(h).flat() : []; }
      case 'HINCRBY': { const h = get(x[0]) || {}; kv.set(x[0], h); h[x[1]] = String(Number(h[x[1]] || 0) + Number(x[2])); return Number(h[x[1]]); }
      case 'SADD': { let s = get(x[0]); if (!(s instanceof Set)) { s = new Set(); kv.set(x[0], s); } let n = 0; for (const m of x.slice(1)) if (!s.has(m)) { s.add(m); n++; } return n; }
      case 'SREM': { const s = get(x[0]); let n = 0; if (s instanceof Set) for (const m of x.slice(1)) if (s.delete(m)) n++; return n; }
      case 'SMEMBERS': { const s = get(x[0]); return s instanceof Set ? [...s] : []; }
      case 'SCARD': { const s = get(x[0]); return s instanceof Set ? s.size : 0; }
      case 'EVAL': {
        if (x[0] !== CAS_SCRIPT) throw new Error('unknown script');
        const [, , k1, k2, base, val, upd, sz] = x; const h = get(k1);
        if (!h || !h.ver) return [-2, '0']; if (h.ver !== base) return [-1, h.ver];
        kv.set(k2, val); h.ver = String(Number(h.ver) + 1); h.upd = upd; h.sz = sz; return [1, h.ver];
      }
      default: throw new Error('unsupported ' + C);
    }
  };
  return { cmd: async a => run(a), atomic: async cmds => cmds.map(run), kv };
}
