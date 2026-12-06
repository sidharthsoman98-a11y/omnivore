// Upstash Redis over its REST API. No SDK, no dependencies.
// Vercel's Upstash integration sets KV_REST_API_URL / KV_REST_API_TOKEN;
// a direct Upstash setup uses UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN.

const env = (a, b) => process.env[a] || process.env[b] || '';

export function config() {
  return {
    url: env('KV_REST_API_URL', 'UPSTASH_REDIS_REST_URL').replace(/\/+$/, ''),
    token: env('KV_REST_API_TOKEN', 'UPSTASH_REDIS_REST_TOKEN'),
  };
}

export const configured = () => {
  const c = config();
  return !!(c.url && c.token && /^https:\/\//.test(c.url));
};

// Tests swap this for an in-memory implementation.
let driver = null;
export function setDriver(d) { driver = d; }

async function post(path, body) {
  const c = config();
  const res = await fetch(c.url + path, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + c.token, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const e = new Error('store_http_' + res.status);
    e.code = 'store_unavailable';
    throw e;
  }
  return res.json();
}

/** Run one command, e.g. cmd('GET', 'key'). Returns the result or throws. */
export async function cmd(...args) {
  if (driver) return driver.cmd(args.map(String));
  const out = await post('', args.map(String));
  if (out.error) { const e = new Error(out.error); e.code = 'store_error'; throw e; }
  return out.result;
}

/** Run several commands in one round trip (not atomic). */
export async function pipeline(cmds) {
  if (driver) return Promise.all(cmds.map(c => driver.cmd(c.map(String))));
  const out = await post('/pipeline', cmds.map(c => c.map(String)));
  return out.map(r => { if (r.error) { const e = new Error(r.error); e.code = 'store_error'; throw e; } return r.result; });
}

/** Run several commands atomically (MULTI/EXEC). */
export async function atomic(cmds) {
  if (driver) return driver.atomic(cmds.map(c => c.map(String)));
  const out = await post('/multi-exec', cmds.map(c => c.map(String)));
  if (!Array.isArray(out)) { const e = new Error('store_tx'); e.code = 'store_error'; throw e; }
  return out.map(r => { if (r.error) { const e = new Error(r.error); e.code = 'store_error'; throw e; } return r.result; });
}

/** Turn an HGETALL flat array into an object. */
export function hobj(arr) {
  if (!arr) return null;
  if (!Array.isArray(arr)) return arr;
  if (!arr.length) return null;
  const o = {};
  for (let i = 0; i < arr.length; i += 2) o[arr[i]] = arr[i + 1];
  return o;
}

// Compare-and-set for the encrypted vault: writes only if the stored version
// still equals the version the client based its change on.
export const CAS_SCRIPT = `local v = redis.call('HGET', KEYS[1], 'ver')
if not v then return {-2, '0'} end
if v ~= ARGV[1] then return {-1, v} end
redis.call('SET', KEYS[2], ARGV[2])
local nv = redis.call('HINCRBY', KEYS[1], 'ver', 1)
redis.call('HSET', KEYS[1], 'upd', ARGV[3], 'sz', ARGV[4])
return {1, tostring(nv)}`;
