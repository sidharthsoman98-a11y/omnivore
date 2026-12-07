// Research without waiting: shared packs open instantly, library packs need no AI,
// AI research is one bounded request, and interrupted research resumes.
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const fs = require('fs'), path = require('path'); const FIX = path.join(__dirname, 'fixtures/topics');
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
const GR = 'the-green-revolution-s-mixed-legacy-in-punjab', UPI = 'why-upi-became-a-global-payments-case-study';
(async () => {
  const { start } = await import('./devserver.js'); const { srv, mem } = await start(8797); const B = 'http://localhost:8797/';
  const { cmd } = await import('../server/store.js');
  await cmd('SET', 'p:' + GR, JSON.stringify({ materials: [{ kind: 'watch', title: 'Shared video', url: 'https://www.youtube.com/watch?v=sh1', site: 'YouTube', minutes: 14, phase: 'context', why: 'w', covers: 'c', ok: true }, { kind: 'read', title: 'Shared read', url: 'https://www.example.org/sh2', site: 'Ex', minutes: 12, phase: 'investigate', why: 'w', covers: 'c', ok: true }], overview: { summary: 'Shared overview summary.', know: ['a'], timeline: [], debates: [], terms: [] }, tags: ['Green Revolution in India'], by: 'Gemini', at: Date.now() - 2 * 864e5 }));
  const b = await chromium.launch(); const errs = [], ai = [];
  const page = async (lib) => { const p = await (await b.newContext({ serviceWorkers: 'block',  viewport: { width: 1280, height: 860 } })).newPage(); if (!lib) await p.route('**/packs/**', r => r.fulfill({ status: 404, contentType: 'application/json', body: '{}' })); p.on('pageerror', e => errs.push(e.message));
    await p.route('**/topics/**', async r => { const rel = new URL(r.request().url()).pathname.replace(/^\/topics\//, ''); let body = fs.readFileSync(path.join(FIX, rel), 'utf8'); if (rel === 'manifest.json') { const m = JSON.parse(body); m.batches.forEach(x => x.createdAt = Date.now() - 3600e3); body = JSON.stringify(m); } return r.fulfill({ status: 200, contentType: 'application/json', body }); });
    await p.route('https://en.wikipedia.org/**', r => r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*', 'content-type': 'application/json' }, body: JSON.stringify(r.request().url().includes('api.php') ? { query: { search: [] } } : {}) }));
    await p.route('https://generativelanguage.googleapis.com/**', async r => {
      const u = r.request().url(), H = { 'access-control-allow-origin': '*', 'content-type': 'application/json' };
      if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } });
      if (u.includes('/models?')) return r.fulfill({ status: 200, headers: H, body: JSON.stringify({ models: ['gemini-3.8-flash', 'gemini-3.5-flash-lite'].map(n => ({ name: 'models/' + n, displayName: n, supportedGenerationMethods: ['generateContent'] })) }) });
      const model = u.split('/models/')[1].split(':')[0], body = JSON.parse(r.request().postData() || '{}'); ai.push(model + (body.tools ? '+search' : ''));
      if (model === 'gemini-3.8-flash') return r.fulfill({ status: 429, headers: H, body: JSON.stringify({ error: { code: 429, message: 'Quota exceeded. Please retry in 41s.', details: [{ '@type': 'type.googleapis.com/google.rpc.QuotaFailure', violations: [{ quotaId: 'GenerateRequestsPerMinutePerProjectPerModel-FreeTier', quotaDimensions: { model }, quotaValue: '5' }] }, { '@type': 'type.googleapis.com/google.rpc.RetryInfo', retryDelay: '41s' }] } }) });
      await new Promise(x => setTimeout(x, 900));
      const reply = { tags: ['Unified Payments Interface'], overview: { summary: 'Quick research by ' + model + '.', know: ['k'], timeline: [], debates: [], terms: [] }, materials: [{ kind: 'read', title: 'UPI', url: 'https://en.wikipedia.org/wiki/Unified_Payments_Interface', site: 'Wikipedia', minutes: 10, phase: 'context', why: 'w', covers: 'c' }, { kind: 'watch', title: 'How UPI works', url: 'https://www.youtube.com/watch?v=upi1', site: 'YouTube', minutes: 12, phase: 'investigate', why: 'w', covers: 'c' }], questions: ['a?', 'b?', 'c?'], objectives: ['x', 'y', 'z'] };
      return r.fulfill({ status: 200, headers: H, body: JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(reply) }] } }] }) });
    });
    return p; };
  const take = async (p, id) => { await p.evaluate(i => { const x = document.createElement('button'); x.dataset.act = 'takeid'; x.dataset.id = i; x.id = 'tk'; document.body.appendChild(x); }, id); await p.evaluate(() => { const x = document.getElementById('tk'); x.click(); x.remove(); }); };
  // 1. guest, no AI: a shared pack opens instantly
  const g = await page(); await g.goto(B); await g.waitForTimeout(1500);
  const t0 = Date.now(); await take(g, GR); await g.waitForSelector('.rail.done', { timeout: 6000 }).catch(() => {});
  ok(/Research ready/.test(await g.textContent('#rail').catch(() => '')), `shared research opens for a guest without AI (${Date.now() - t0} ms incl. the 1 s intro screen)`);
  ok((await g.textContent('.mats')).includes('Shared video'), 'shared materials shown');
  // 2. library pack from the weekly part
  await g.goto(B + '#browse'); await g.waitForTimeout(400); await take(g, 'w20261213-why-stepwells-were-built-like-inverted-temples'); await g.waitForTimeout(2500);
  ok(/came with its research done|Researched for OMNIVORE/.test(await g.textContent('body').catch(() => '')) && (await g.textContent('.mats')).includes('Stepwell'), 'weekly topic opens with its library research');
  // 3. AI research: one request, switches model on a per-minute limit, finishes in seconds, no web search
  const a = await page(); await a.goto(B + '#settings/ai'); await a.waitForTimeout(1200);
  await a.fill('#ai-key', 'AQ.researchTestKey0000000000'); await a.click('[data-act=aicheck]'); await a.waitForTimeout(500); await a.click('[data-act=aisave]'); await a.waitForTimeout(400);
  ok(!(await a.$eval('[data-f=set-aisearch]', e => e.checked)), 'live web search is off by default');
  ai.length = 0; const t1 = Date.now(); await take(a, UPI);
  await a.waitForSelector('.rail.done', { timeout: 20000 }).catch(() => {}); const took = Date.now() - t1;
  ok(/finished the research/.test(await a.textContent('#rail').catch(() => '')) && took < 8000, `AI research done in ${took} ms after a per-minute refusal`);
  ok(!ai.some(x => x.includes('+search')), 'no web-search requests by default: ' + ai.join(' | '));
  // 4. resume: interrupted research restarts when you come back
  await take(a, 'algorithmic-bias-in-hiring-and-lending'); await a.waitForTimeout(300); await a.reload(); await a.waitForTimeout(800);
  await a.goto(B + '#session'); await a.waitForSelector('.rail.done', { timeout: 15000 }).catch(() => {});
  ok(/finished the research|Research ready/.test(await a.textContent('#rail').catch(() => '')), 'research resumes after a reload');
  console.log('errors:', errs.length ? errs.join(' | ') : 'none');
  // 5. a built-in topic opens from its library page with no AI and no waiting
  { const L = await page(true); await L.goto(B); await L.waitForTimeout(1200); const t2 = Date.now(); await take(L, 'brutalism-ugly-or-misunderstood'); await L.waitForTimeout(2500);
    const txt = await L.textContent('body'); ok(/Researched for OMNIVORE/.test(txt) && /Barbican Estate/.test(txt), `library page opens without AI (${Date.now() - t2} ms)`);
  }
  await b.close(); srv.close();
})();
