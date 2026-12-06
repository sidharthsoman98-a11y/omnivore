// End-to-end encryption for OMNIVORE accounts, using only the browser's WebCrypto.
//
// passphrase + email --PBKDF2-SHA256, 600k rounds--> master
// master --HKDF--> loginId (sent), authKey (sent, stored hashed), wrapKey (never sent)
// A random 256-bit vault key encrypts the data (AES-GCM). It is stored on the server
// only in wrapped form: once under wrapKey, once under a key from the recovery code.

const te = new TextEncoder(), td = new TextDecoder();
const subtle = crypto.subtle;
export const KDF_ROUNDS = 600000;

export const normEmail = e => String(e || '').normalize('NFKC').trim().toLowerCase();
const normPass = p => String(p || '').normalize('NFKC');

const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
export const b64 = buf => { const a = new Uint8Array(buf); let s = ''; for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode.apply(null, a.subarray(i, i + 0x8000)); return btoa(s); };
export const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const rand = n => crypto.getRandomValues(new Uint8Array(n));

async function hkdfBits(key, info, bits) {
  return subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: te.encode('omnivore/hkdf/v1'), info: te.encode(info) }, key, bits);
}
async function hkdfAes(key, info) {
  return subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: te.encode('omnivore/hkdf/v1'), info: te.encode(info) }, key, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

async function expand(ikm, ns) {
  const k = await subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits', 'deriveKey']);
  return {
    id: hex(await hkdfBits(k, ns + ' id', 128)),
    auth: hex(await hkdfBits(k, ns + ' auth', 256)),
    wrap: await hkdfAes(k, ns + ' wrap'),
  };
}

/** Slow on purpose (about 0.3 to 1.5 s): this is what makes guessing passphrases expensive. */
export async function fromPassphrase(email, pass) {
  const base = await subtle.importKey('raw', te.encode(normPass(pass)), 'PBKDF2', false, ['deriveBits']);
  const bits = await subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: te.encode('omnivore/v1/' + normEmail(email)), iterations: KDF_ROUNDS }, base, 256);
  return expand(bits, 'omnivore pass');
}

// ---------- recovery code: 120 random bits as 24 Crockford base32 characters ----------
const B32 = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
export function newRecoveryCode() {
  const bytes = rand(15); let bits = 0, val = 0, out = '';
  for (const b of bytes) { val = (val << 8) | b; bits += 8; while (bits >= 5) { out += B32[(val >>> (bits - 5)) & 31]; bits -= 5; } }
  return out.match(/.{4}/g).join('-');
}
export function cleanRecoveryCode(s) {
  const c = String(s || '').toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1').replace(/U/g, 'V');
  return c.length === 24 && [...c].every(ch => B32.includes(ch)) ? c : null;
}
export async function fromRecovery(code) {
  const c = cleanRecoveryCode(code); if (!c) throw Object.assign(new Error('bad code'), { code: 'bad_recovery' });
  return expand(await subtle.digest('SHA-256', te.encode('omnivore/rec/v1/' + c)), 'omnivore rec');
}

// ---------- vault key ----------
export async function newVaultKey() {
  const raw = rand(32);
  const key = await subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
  return { raw, key };
}
export async function wrapKey(raw, wrap) {
  const iv = rand(12);
  const ct = await subtle.encrypt({ name: 'AES-GCM', iv, additionalData: te.encode('omnivore-key-v1') }, wrap, raw);
  return { iv: b64(iv), ct: b64(ct) };
}
/** Returns a non-extractable key for this device, plus the raw bytes for re-wrapping (kept in memory only). */
export async function unwrapKey(box, wrap) {
  const raw = new Uint8Array(await subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.iv), additionalData: te.encode('omnivore-key-v1') }, wrap, unb64(box.ct)));
  const key = await subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
  return { raw, key };
}

// ---------- the data itself: JSON, gzip, AES-GCM ----------
async function gzip(bytes) {
  if (typeof CompressionStream === 'undefined') return { z: 0, bytes };
  const s = new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'));
  return { z: 1, bytes: new Uint8Array(await new Response(s).arrayBuffer()) };
}
async function gunzip(bytes) {
  const s = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(s).arrayBuffer());
}
export async function seal(obj, key) {
  const { z, bytes } = await gzip(te.encode(JSON.stringify(obj)));
  const body = new Uint8Array(bytes.length + 1); body[0] = z; body.set(bytes, 1);
  const iv = rand(12);
  const ct = await subtle.encrypt({ name: 'AES-GCM', iv, additionalData: te.encode('omnivore-vault-v1') }, key, body);
  return { iv: b64(iv), ct: b64(ct) };
}
export async function open(box, key) {
  const body = new Uint8Array(await subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.iv), additionalData: te.encode('omnivore-vault-v1') }, key, unb64(box.ct)));
  const data = body[0] === 1 ? await gunzip(body.subarray(1)) : body.subarray(1);
  return JSON.parse(td.decode(data));
}

// ---------- passphrase strength (no network, no library) ----------
const COMMON = new Set(('password passw0rd 123456 12345678 123456789 1234567890 qwerty qwertyuiop abc123 iloveyou admin welcome letmein monkey dragon football baseball sunshine princess master shadow superman batman trustno1 starwars whatever freedom omnivore india bharat cricket kohli sachin dhoni chennai mumbai bangalore hyderabad kerala delhi passphrase correcthorsebatterystaple').split(' '));
export function strength(pass, email, name) {
  const p = String(pass || '');
  if (!p) return { score: 0, label: '', ok: false };
  const lower = p.toLowerCase().replace(/[^a-z0-9]/g, '');
  const local = normEmail(email).split('@')[0];
  if (p.length < 10) return { score: 1, label: 'Too short: use at least 10 characters, or four random words.', ok: false };
  const core = lower.replace(/^[0-9]+|[0-9]+$/g, '');
  if (COMMON.has(lower) || COMMON.has(core) || core.length < 5 || (local && local.length > 3 && lower.includes(local)) || (name && name.length > 3 && lower.includes(String(name).toLowerCase().replace(/[^a-z0-9]/g, ''))))
    return { score: 1, label: 'Too easy to guess. Avoid your name, email and common passwords.', ok: false };
  if (/^(.)\1+$/.test(p) || /^(?:0123456789|abcdefghij|qwertyuiop)/i.test(p)) return { score: 1, label: 'Too predictable.', ok: false };
  let pool = 0;
  if (/[a-z]/.test(p)) pool += 26; if (/[A-Z]/.test(p)) pool += 26; if (/[0-9]/.test(p)) pool += 10; if (/[^a-zA-Z0-9]/.test(p)) pool += 20;
  const words = p.trim().split(/[\s\-_.]+/).filter(w => w.length >= 3).length;
  const bitsChars = p.length * Math.log2(Math.max(pool, 10)) * 0.55; // discount for human patterns
  const bitsWords = words >= 4 ? words * 11 : 0;
  const bits = Math.max(bitsChars, bitsWords);
  if (bits < 40) return { score: 2, label: 'Fair. Add a word or a few characters.', ok: true, bits };
  if (bits < 60) return { score: 3, label: 'Good.', ok: true, bits };
  return { score: 4, label: 'Strong.', ok: true, bits };
}

// A short, friendly word list for generated passphrases (four words from 1024 is about 40 bits;
// five words, which we generate, is about 50 bits before the slow key derivation).
const WORDS = ('acorn adobe agile alarm album alley alpine amber amble anchor angle ankle apple apron arbor arena argue armor arrow ashen aspen atlas attic audio aunt autumn avid awake axis bacon badge bagel baker bamboo banjo barley barn basil basin batch beach beacon beard beetle bench berry bicep bingo birch bison blade blanket blaze blend bloom blossom blue bluff board bonus boost border boulder bounce bowl brave bread breeze brick bridge brisk broth brush bubble bucket buddy budget buffalo bugle bunny burst butter button cabin cable cactus cadet camel cameo canal candle canoe canvas canyon carbon cargo carpet carrot cartoon cashew castle cavern cedar cello cereal chalk charm cheddar cherry chess chili chime chorus cider cinema circle citrus civic clam clay clever cliff clock cloud clover cobalt cocoa coffee comet comic coral cosmic cotton cougar crane crater crayon creek crisp crown crystal cube cumin cupid curry cycle dahlia dairy daisy dance dawn decoy delta denim depot desert dial diary diesel dinner disco dock dolphin domino donut dove dragon drift drum dune eagle easel ebony echo eclipse elbow elder elm ember emerald engine epic equator falcon fable fern ferry fiddle fig finch fjord flame flask fleet flint flora flute focus forest fossil fox frost fudge galaxy garnet gazelle gecko geyser ginger glacier glade globe glow gnome goblet gold gopher gorge gourd granite grape gravel grove guava guitar gull habit halo hammock harbor harp harvest hazel heron hickory hiking hippo hollow honey horizon hornet humble husky igloo indigo inlet iris island ivory jacket jade jaguar jasmine jelly jetty jewel jigsaw jolly journal jungle juniper kayak kernel kettle kiwi koala lagoon lantern lark lasso lava lemon lentil lilac lime linen lion llama lobster locket lotus lunar lynx magnet mango maple marble marina meadow melon mentor meteor mint mirror mocha monsoon moose mosaic moss motor mural mustard myth nectar needle nest nickel nimble noodle nutmeg oasis oat ocean octave olive omega onion opal orbit orchid otter oyster paddle palm panda paper parrot pasta peach pebble pecan pelican pepper piano pickle pigeon pilot pine pixel plaza plum polar pony poppy potato prairie prism pumpkin puzzle quail quartz quill quiver rabbit radar radish raft rain raisin ramen ranch raven reef relay rhino ribbon ridge river robin rocket rose ruby rudder saffron saga salmon sandal satin saucer scarf scout sesame shadow shell sherpa signal silk silver sketch slate sloth smoky snow sonar spark sparrow spice spiral sponge sprout squash star stone storm studio sugar summit sunny swan sweater swift syrup tablet taco tango teapot temple thistle thunder tiger timber toast tofu topaz torch tower trail tulip tundra turnip turtle tuxedo umbra unicorn urchin valley vanilla velvet violet violin vista volcano waffle walnut walrus wander wasabi water whale willow window winter wizard wombat yacht yarn yeti yogurt zebra zenith zephyr zinc').split(' ');
export function generatePassphrase(n = 5) {
  const out = [];
  const a = new Uint32Array(n); crypto.getRandomValues(a);
  for (const x of a) out.push(WORDS[x % WORDS.length]);
  return out.join('-');
}

// ---------- device storage: IndexedDB holds the non-extractable key and the encrypted cache ----------
const DB = 'omnivore', STORE = 'kv';
function idb() {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
}
export async function devGet(k) {
  const db = await idb();
  return new Promise((res, rej) => { const t = db.transaction(STORE).objectStore(STORE).get(k); t.onsuccess = () => res(t.result); t.onerror = () => rej(t.error); });
}
export async function devSet(k, v) {
  const db = await idb();
  return new Promise((res, rej) => { const tx = db.transaction(STORE, 'readwrite'); tx.objectStore(STORE).put(v, k); tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error); });
}
export async function devClear() {
  const db = await idb();
  return new Promise((res, rej) => { const tx = db.transaction(STORE, 'readwrite'); tx.objectStore(STORE).clear(); tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error); });
}
