// Quality gate for weekly topic parts. The scheduled task must pass this before publishing.
// Usage: node scripts/validate-topics.mjs [--root topics] [--week w2026-12-13] [--complete]
//   --week      check that week's parts strictly (sizes, balance, prefixes)
//   --complete  also require the week to hold 250 topics with 7 to 13 per subject
// Exit code 0 = publishable. Every problem is printed; nothing is changed.
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2), opt = k => { const i = args.indexOf(k); return i < 0 ? null : (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true); };
const ROOT = path.resolve(opt('--root') || 'topics'), WEEK = opt('--week'), COMPLETE = !!opt('--complete');
const APP = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../assets/js/app.js');
const CATS = ['phil', 'psych', 'soc', 'pol', 'geo', 'hist', 'india', 'econ', 'biz', 'tech', 'sci', 'body', 'sport', 'games', 'film', 'music', 'lit', 'art', 'photo', 'food', 'travel', 'net', 'law', 'lang', 'eco', 'odd', 'math', 'eng', 'media', 'city', 'myth', 'fashion', 'vgame'];
const errors = [], warns = [], E = (where, msg) => errors.push(`${where}: ${msg}`), W = (where, msg) => warns.push(`${where}: ${msg}`);

const STOP = new Set('the a an of and or in on to for why how what does do did is are was were be with from into its it as at by this that their his her who when which actually really modern new so than then them they has have had not no vs versus about after before still most more'.split(' '));
const tokens = s => new Set(String(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').split(' ').filter(w => w.length > 2 && !STOP.has(w)).map(w => w.length > 4 ? w.replace(/(ies|es|s|ing|ed)$/, '') : w));
const similar = (a, b) => { let i = 0; for (const x of a) if (b.has(x)) i++; const u = a.size + b.size - i; return (u && i / u >= 0.5) || (Math.min(a.size, b.size) >= 3 && i / Math.min(a.size, b.size) >= 0.8); };
const slug = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 64).replace(/-+$/, '');
const words = s => String(s || '').trim().split(/\s+/).filter(Boolean).length;
const GENERIC = /^(idea|ideas|state|power|history|society|people|world|theory|concept|topic|culture|politics|economy|life|change)$/i;
const US = /\b(color|colors|colored|favorite|favorites|behavior|behaviors|center|centers|centered|analyze|analyzed|organize|organized|organization|realize|realized|recognize|recognized|honor|honors|labor|neighbor|neighbors|defense|traveled|traveling|catalog|theater|program(?:me)?s? for TV)\b/;

// Existing topics: the built-in seeds and every published part.
const seeds = [];
try {
  const src = fs.readFileSync(APP, 'utf8'), m = src.match(/const SEED=\{([\s\S]*?)\n\};?/);
  if (m) for (const line of m[1].split('\n')) { const x = line.match(/^(?:\s*\w+:`)?\s*(\d)\|([^|]+)\|/); if (x) seeds.push({ id: slug(x[2].trim()), title: x[2].trim() }); }
} catch {}
if (seeds.length < 100) W('seeds', `only ${seeds.length} built-in topics found in app.js; duplicate checks against them may be incomplete`);

let manifest = { batches: [] };
try { manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.json'), 'utf8')); } catch (e) { E('manifest.json', 'missing or not valid JSON'); }
if (!Array.isArray(manifest.batches)) E('manifest.json', '"batches" must be an array');
const parts = [], seenPart = new Set();
for (const b of manifest.batches || []) {
  if (!b || !/^w\d{4}-\d{2}-\d{2}(-p\d+)?$/.test(b.id || '')) { E('manifest.json', `bad part id ${JSON.stringify(b && b.id)}`); continue; }
  if (seenPart.has(b.id)) E('manifest.json', `duplicate entry ${b.id}`); seenPart.add(b.id);
  if (!Number.isFinite(b.createdAt)) E(b.id, 'createdAt must be epoch milliseconds');
  const dir = path.join(ROOT, b.id); let tj, bj;
  try { tj = JSON.parse(fs.readFileSync(path.join(dir, 'topics.json'), 'utf8')); } catch { E(b.id, 'topics.json missing or invalid'); continue; }
  try { bj = JSON.parse(fs.readFileSync(path.join(dir, 'briefs.json'), 'utf8')); } catch { E(b.id, 'briefs.json missing or invalid'); continue; }
  if (!Array.isArray(tj.topics)) { E(b.id, 'topics.json needs a topics array'); continue; }
  if (b.count !== tj.topics.length) E(b.id, `manifest count ${b.count} but topics.json has ${tj.topics.length}`);
  for (const f of ['topics.json', 'briefs.json']) { const kb = fs.statSync(path.join(dir, f)).size / 1024; if (kb > 160) E(b.id, `${f} is ${kb.toFixed(0)} KB; keep parts under 160 KB`); }
  parts.push({ b, topics: tj.topics, briefs: (bj && bj.briefs) || {} });
}
for (const d of fs.existsSync(ROOT) ? fs.readdirSync(ROOT) : []) if (/^w/.test(d) && !seenPart.has(d)) E(d, 'folder is not listed in manifest.json');

const all = new Map(seeds.map(t => [t.id, { ...t, part: 'seed' }])), known = new Set(seeds.map(t => t.id));
for (const p of parts) for (const t of p.topics) if (t && t.id) known.add(t.id);
const pool = seeds.map(t => ({ id: t.id, title: t.title, tok: tokens(t.title), part: 'seed' }));

for (const p of parts) {
  const strict = !WEEK || p.b.id.startsWith(WEEK), where = p.b.id, prefix = 'w' + p.b.id.slice(1, 11).replace(/-/g, '') + '-';
  if (strict && p.topics.length > 50) E(where, `a part holds at most 50 topics (has ${p.topics.length})`);
  for (const t of p.topics) {
    const at = `${where}/${t && t.id}`;
    if (!t || typeof t !== 'object') { E(where, 'topic is not an object'); continue; }
    if (!/^[a-z0-9][a-z0-9-]{0,90}$/.test(t.id || '')) E(at, 'bad id');
    if (strict && !String(t.id).startsWith(prefix)) E(at, `id should start with ${prefix}`);
    if (strict && t.id !== prefix + slug(t.title || '')) E(at, `id should be ${prefix + slug(t.title || '')}`);
    if (all.has(t.id)) E(at, `id already used in ${all.get(t.id).part}`);
    all.set(t.id, { ...t, part: where });
    if (!CATS.includes(t.cat)) E(at, `unknown category ${t.cat}`);
    if (![1, 2, 3].includes(t.diff)) E(at, 'diff must be 1, 2 or 3');
    const title = String(t.title || '');
    if (!title || title.length > 90) E(at, 'title missing or over 90 characters');
    if (/^introduction to\b/i.test(title)) E(at, 'title is a generic "Introduction to"');
    if (!t.hook || words(t.hook) > 22) E(at, `hook missing or over 22 words (${words(t.hook)})`);
    if (!Array.isArray(t.tags) || t.tags.length < 3 || t.tags.length > 5) E(at, 'needs 3 to 5 tags');
    for (const g of t.tags || []) if (typeof g !== 'string' || !g.trim() || g.length > 40 || GENERIC.test(g.trim())) E(at, `weak tag ${JSON.stringify(g)}`);
    if (t.wiki != null && (typeof t.wiki !== 'string' || t.wiki.length > 120 || /^https?:/.test(t.wiki))) E(at, 'wiki must be an article title, not a URL');
    for (const r of t.related || []) if (!known.has(r)) E(at, `related id ${r} does not exist`);
    const tok = tokens(title);
    if (strict) for (const o of pool) if (o.id !== t.id && similar(tok, o.tok)) { E(at, `too similar to "${o.title}" (${o.part})`); break; }
    pool.push({ id: t.id, title, tok, part: where });
    const br = p.briefs[t.id];
    if (!br) { E(at, 'no brief'); continue; }
    if (!br.why || words(br.why) < 15) E(at, 'brief "why" is missing or thin');
    if (!Array.isArray(br.questions) || br.questions.length < 3 || br.questions.length > 5) E(at, 'brief needs 3 to 5 questions');
    if (!Array.isArray(br.objectives) || br.objectives.length !== 3) E(at, 'brief needs 3 objectives');
    if (!Array.isArray(br.searches) || br.searches.length < 4 || br.searches.length > 5 || br.searches.some(x => !x || !x.q || !['google', 'youtube'].includes(x.where))) E(at, 'brief needs 4 or 5 searches with where google or youtube');
    if (!Array.isArray(br.terms) || br.terms.length < 4 || br.terms.length > 6 || br.terms.some(x => !x || !x.term || words(x.hint) > 10)) E(at, 'brief needs 4 to 6 terms with hints of at most 10 words');
    for (const s of br.sources || []) if (s.url && !/^https:\/\//.test(s.url)) E(at, `source url must be https: ${s.url}`);
    if (typeof br.contemporary !== 'boolean') E(at, 'contemporary must be true or false');
    if (br.materials != null || br.overview != null) { // optional ready-made research
      const mats = Array.isArray(br.materials) ? br.materials : [];
      if (mats.length < 3 || mats.length > 8) E(at, 'materials, when given, need 3 to 8 items');
      for (const m of mats) { if (!m || !/^https:\/\//.test(m.url || '')) E(at, `material url must be https: ${m && m.url}`); if (!['watch', 'read', 'listen'].includes(m && m.kind)) E(at, 'material kind must be watch, read or listen'); if (!['context', 'investigate', 'pushback', 'consolidate'].includes(m && m.phase)) E(at, 'material phase is invalid'); if (!(m && m.minutes >= 1 && m.minutes <= 180)) E(at, 'material minutes must be 1 to 180'); }
      if (!mats.some(m => m && m.kind === 'watch')) W(at, 'no video in materials');
      const o = br.overview || {}; if (!o.summary || words(o.summary) < 40) E(at, 'overview needs a summary of at least 40 words');
      if (!Array.isArray(o.know) || o.know.length < 3) E(at, 'overview needs at least 3 points in know');
    }
    if (br.contemporary && !br.dateNote) E(at, 'contemporary topics need a dateNote');
    const text = JSON.stringify([t, br]);
    if (/—/.test(text)) E(at, 'contains an em dash');
    const us = text.match(US); if (us) E(at, `US spelling "${us[0]}"; use British English`);
  }
  for (const id of Object.keys(p.briefs)) if (!p.topics.some(t => t.id === id)) E(where, `brief ${id} has no topic`);
}

if (WEEK) {
  const wk = parts.filter(p => p.b.id.startsWith(WEEK)), topics = wk.flatMap(p => p.topics), by = {};
  for (const t of topics) by[t.cat] = (by[t.cat] || 0) + 1;
  console.log(`${WEEK}: ${wk.length} part(s), ${topics.length} topics`);
  if (COMPLETE) {
    if (topics.length !== 250) E(WEEK, `needs exactly 250 topics (has ${topics.length})`);
    for (const c of CATS) if ((by[c] || 0) < 7 || (by[c] || 0) > 13) E(WEEK, `${c} has ${by[c] || 0} topics; each subject needs 7 to 13`);
    const india = topics.filter(t => t.cat === 'india' || /india|indian|mumbai|delhi|kerala|bengal|tamil|punjab|bollywood|south asia|pakistan|bangladesh|sri lanka|nepal/i.test(t.title + ' ' + t.hook)).length;
    if (india < 50) W(WEEK, `only ${india} topics have an Indian or South Asian angle; aim for about 75`);
    const d = [1, 2, 3].map(x => topics.filter(t => t.diff === x).length);
    if (d[0] < 40 || d[2] < 25) W(WEEK, `difficulty spread is ${d.join('/')} (accessible/intermediate/demanding)`);
  }
}
for (const w of warns) console.log('WARN  ' + w);
for (const e of errors) console.log('ERROR ' + e);
console.log(errors.length ? `\n${errors.length} problem(s). Fix them before publishing.` : `OK: ${parts.length} part(s), ${parts.reduce((a, p) => a + p.topics.length, 0)} topics, ${seeds.length} built-in topics checked for duplicates.`);
process.exit(errors.length ? 1 : 0);
