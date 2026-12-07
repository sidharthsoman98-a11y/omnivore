// Stamps sw.js with a hash of the app shell, so every release gets a fresh offline cache.
// Run before committing: node scripts/stamp.mjs   (npm test fails if the stamp is stale)
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
export function shellHash() {
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const files = [...sw.matchAll(/'(\/assets\/[^']+)'/g)].map(m => m[1]).concat(['/index.html', '/privacy.html', '/terms.html', '/manifest.webmanifest']);
  const h = createHash('sha256');
  for (const f of files.sort()) h.update(f).update(fs.readFileSync(path.join(ROOT, f)));
  h.update(sw.replace(/const V = '[^']*';/, ''));
  return h.digest('hex').slice(0, 12);
}
if (process.argv[1] && process.argv[1].endsWith('stamp.mjs')) {
  const p = path.join(ROOT, 'sw.js'), sw = fs.readFileSync(p, 'utf8'), v = shellHash();
  fs.writeFileSync(p, sw.replace(/const V = '[^']*';/, `const V = '${v}';`));
  console.log('sw.js stamped', v);
}
