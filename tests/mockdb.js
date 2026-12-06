const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const MOCK = () => {
  const store = {}; const subs = [];
  const now = Date.now();
  store['batches/w2026-12-06'] = { status: 'pending', createdAt: now, count: 3, parts: 1, summary: 'Test batch.' };
  store['topicindex/w2026-12-06-p1'] = { batchId: 'w2026-12-06', part: 1, topics: [
    { id: 'w20261206-the-economics-of-cricket-bats', cat: 'games', title: 'The economics of cricket bats', diff: 1, hook: 'Willow, scarcity and price.', related: ['why-test-cricket-survives', 'w20261206-why-ports-matter'] },
    { id: 'w20261206-why-ports-matter', cat: 'geo', title: 'Why container ports shape geopolitics', diff: 2, hook: 'Boxes and power.', related: [] },
    { id: 'w20261206-sleep-and-memory', cat: 'body', title: 'How sleep consolidates memory', diff: 2, hook: 'The night shift of the brain.', related: [] }] };
  store['topicbriefs/w2026-12-06-p1'] = { briefs: { 'w20261206-the-economics-of-cricket-bats': { why: 'Researched why.', questions: ['Q one long enough?', 'Q two?', 'Q three, criticism?'], objectives: ['Explain'], searches: [{ q: 'english willow shortage', where: 'google' }], terms: [{ term: 'English willow', hint: 'the wood' }], sources: [{ label: 'A real source', url: 'https://example.com/x', date: '2025' }, 'A kind of source'] } } };
  const snapOf = (path) => { const d = store[path]; return { id: path.split('/').pop(), exists: !!d, data: () => d && JSON.parse(JSON.stringify(d)), metadata: { fromCache: false } }; };
  const coll = (cp) => ({ get: async () => { const docs = Object.keys(store).filter(k => k.startsWith(cp + '/') && k.split('/').length === cp.split('/').length + 1).map(snapOf); return { docs, size: docs.length, empty: !docs.length }; },
    onSnapshot(next) { const fire = async () => next(await this.get()); subs.push({ cp, fire }); setTimeout(fire, 20); return () => {}; } });
  const notify = (path) => subs.forEach(s => path.startsWith(s.cp + '/') && s.fire());
  const db = { doc: (p) => ({ get: async () => snapOf(p), set: async (d) => { store[p] = d; notify(p); }, update: async (d) => { if (!store[p]) throw { code: 'invalid_argument' }; Object.assign(store[p], d); notify(p); }, delete: async () => { delete store[p]; } }), collection: coll };
  const user = { id: async () => 'u_test' };
  const sample = async () => ({ text: '' });
  sample.json = async (prompt) => {
    window.__prompts = (window.__prompts || []).concat([prompt.slice(0, 60)]);
    if (prompt.includes('multiple-choice check')) return { questions: [0,1,2,3,4].map(i => ({ q: 'Question ' + i, options: ['right', 'w1', 'w2', 'w3'], answer: 0, why: 'Because.' })), challenge: 'A sceptic says X.' };
    if (prompt.includes('objection')) return { verdict: 'Fair reply.', add: 'Add Y.' };
    if (prompt.includes('research brief')) return { why: 'AI why', questions: ['a?', 'b?', 'c?'], searches: [], terms: [], sources: [] };
    if (prompt.includes('knowledge card')) return { idea: 'Idea', takeaways: ['t'], terms: [], fact: '', observation: 'obs', question: 'q?' };
    return [];
  };
  window.__store = store;
  window.claude = { use: async (n) => ({ db, user, sample, downloads: null })[n] || null };
};
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 900 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); await p.route('**/fonts.g*/**', r => r.abort());
  await p.emulateMedia({ reducedMotion: 'reduce' });
  await p.addInitScript(MOCK);
  await p.goto('file:///home/claude/omnivore/index.html'); await p.waitForTimeout(600);
  console.log('store chip', await p.textContent('#store'), '| pendbar', (await p.textContent('#pendbar')).trim().slice(0, 60), '| nav visible', await p.isVisible('#navrev'));
  await p.click('#pendbar a'); await p.waitForTimeout(200);
  await p.screenshot({ path: '/home/claude/tests/review.png', fullPage: true });
  await p.uncheck('[data-rid="w20261206-sleep-and-memory"]'); console.log('btn', await p.textContent('#apbtn'));
  await p.click('#apbtn'); await p.waitForTimeout(300);
  console.log('batch', JSON.stringify(await p.evaluate(() => window.__store['batches/w2026-12-06'])));
  console.log('pool', await p.textContent('#poolnote'));
  // draw from games to get the batch topic
  await p.evaluate(() => location.hash = 'discover');
  let got = null;
  await p.evaluate(()=>{const b=document.createElement('button');b.id='dc';b.dataset.act='drawcat';b.dataset.cat='games';b.textContent='x';document.body.appendChild(b)});
  for (let i = 0; i < 12 && !got; i++) { await p.click('#dc'); await p.waitForTimeout(150); await p.waitForSelector('#reveal:not([hidden]) h2'); const t = await p.textContent('#reveal h2'); if (t.includes('cricket bats')) got = t; else await p.click('[data-act=pass]').catch(()=>{}); }
  // fallback: use drawcat via evaluate isn't exposed; check got
  console.log('found batch topic', !!got);
  if (got) { await p.click('[data-act=take]'); await p.waitForTimeout(400);
    console.log('brief why', await p.textContent('.lede'));
    console.log('threads', await p.locator('.thr li').count(), 'source link', await p.locator('.brief a[href="https://example.com/x"]').count());
    await p.screenshot({ path: '/home/claude/tests/session2.png', fullPage: true });
    await p.fill('#notes', 'Some notes here.'); await p.waitForTimeout(1000);
    await p.click('[data-act=reflectgo]'); await p.waitForTimeout(300);
    await p.click('[data-act=mkquiz]'); await p.waitForTimeout(300);
    for (let i = 0; i < 5; i++) await p.click(`[data-act=qpick][data-q="${i}"][data-o="0"]`);
    console.log('score', await p.textContent('.score'));
    await p.fill('#rf-chal', 'My reply to the sceptic is reasonably long.'); await p.waitForTimeout(1000); await p.click('[data-act=chal]'); await p.waitForTimeout(300);
    console.log('verdict shown', await p.locator('.rf .fb').count());
    const hasLink = await p.locator('#lk-to').count(); if (hasLink) { await p.fill('#lk-note', 'Both are about scarcity.'); await p.click('[data-act=savelink]'); await p.waitForTimeout(200); }
    console.log('links', await p.locator('.links li').count());
    await p.screenshot({ path: '/home/claude/tests/reflect.png', fullPage: true });
    const rec = await p.evaluate(() => Object.entries(window.__store).filter(([k]) => k.includes('w20261206-the-economics'))[0][1]);
    console.log('record: reflectedAt', !!rec.reflectedAt, 'quiz score', rec.quiz && rec.quiz.score, 'pack by', rec.pack && rec.pack.by, 'links', rec.links.length);
  }
  const m = await b.newPage({ viewport: { width: 390, height: 844 } }); await m.addInitScript(MOCK); await m.route('**/fonts.g*/**', r => r.abort());
  await m.goto('file:///home/claude/omnivore/index.html#review'); await m.waitForTimeout(600);
  console.log('mobile sw', await m.evaluate(() => document.documentElement.scrollWidth)); await m.screenshot({ path: '/home/claude/tests/review-m.png', fullPage: true });
  console.log('errors', errs, 'prompts', await p.evaluate(() => window.__prompts));
  await b.close();
})().catch(e => { console.error('FAIL', e); process.exit(1); });
