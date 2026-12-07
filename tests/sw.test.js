// The service worker's release stamp must match the shell, or offline users would keep old code.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { shellHash } from '../scripts/stamp.mjs';
const v = (fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8').match(/const V = '([^']*)';/) || [])[1];
assert.equal(v, shellHash(), 'sw.js is not stamped for this build: run node scripts/stamp.mjs');
const idx = JSON.parse(fs.readFileSync(new URL('../packs/index.json', import.meta.url), 'utf8'));
for (const id of idx.ids) assert.ok(fs.existsSync(new URL(`../packs/${id}.json`, import.meta.url)), 'missing pack ' + id);
console.log(`sw tests: stamp ok, ${idx.ids.length} packs indexed`);
