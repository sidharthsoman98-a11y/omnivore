// The weekly-topic validator accepts the sample part and catches the problems it is meant to catch.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
const HERE = path.dirname(new URL(import.meta.url).pathname), SCRIPT = path.join(HERE, '../scripts/validate-topics.mjs'), FIX = path.join(HERE, 'fixtures/topics');
const run = root => { try { return { code: 0, out: execFileSync('node', [SCRIPT, '--root', root, '--week', 'w2026-12-13'], { encoding: 'utf8' }) }; } catch (e) { return { code: e.status, out: e.stdout }; } };
let n = 0; const t = (name, fn) => { fn(); n++; };
const copy = mut => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'omni-')); fs.cpSync(FIX, d, { recursive: true }); const f = path.join(d, 'w2026-12-13-p1/topics.json'), j = JSON.parse(fs.readFileSync(f, 'utf8')); mut(j.topics); fs.writeFileSync(f, JSON.stringify(j)); return d; };
t('sample part passes', () => assert.equal(run(FIX).code, 0));
t('duplicate of a built-in topic is caught', () => { const d = copy(ts => { ts[0].title = "The Green Revolution's mixed legacy in Punjab"; ts[0].id = 'w20261213-the-green-revolution-s-mixed-legacy-in-punjab'; }); const r = run(d); assert.equal(r.code, 1); assert.match(r.out, /too similar|already used/); });
t('generic tags, em dashes and US spelling are caught', () => { const d = copy(ts => { ts[1].tags = ['idea', 'state', 'Carbon offsets']; ts[1].hook = 'A favorite scheme — maybe not.'; }); const r = run(d); assert.equal(r.code, 1); assert.match(r.out, /weak tag/); assert.match(r.out, /em dash/); assert.match(r.out, /US spelling/); });
t('dangling related id is caught', () => { const d = copy(ts => { ts[1].related = ['w20261213-nope']; }); assert.match(run(d).out, /does not exist/); });
console.log(`topic tests: ${n} passed`);
