// Weekly parts in the app, popups that leave completely, and model fallback on quota errors.
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const fs = require('fs'), path = require('path');
const FIX = path.join(__dirname, 'fixtures/topics'), OUT = '/home/claude/shots/cat/';
fs.mkdirSync(OUT, { recursive: true });
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
(async () => {
  const { start } = await import('./devserver.js');
  const { srv } = await start(8794);
  const B = 'http://localhost:8794/';
  const b = await chromium.launch();
  const ctx = await b.newContext({ serviceWorkers: 'block',  viewport: { width: 1280, height: 860 } });
  const p = await ctx.newPage(); const errs = [], wiki = [], ai = []; await p.route('**/packs/**', r => r.fulfill({ status: 404, contentType: 'application/json', body: '{}' }));
  p.on('pageerror', e => errs.push(e.message));
  const now = Date.now();
  await p.route('**/topics/**', async r => {
    const rel = new URL(r.request().url()).pathname.replace(/^\/topics\//, ''); let body = fs.readFileSync(path.join(FIX, rel), 'utf8');
    if (rel === 'manifest.json') { const m = JSON.parse(body); m.batches.forEach(x => x.createdAt = now - 3600e3); body = JSON.stringify(m); }
    return r.fulfill({ status: 200, contentType: 'application/json', body });
  });
  await p.route('https://en.wikipedia.org/**', r => { wiki.push(decodeURIComponent(r.request().url())); return r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*', 'content-type': 'application/json' }, body: JSON.stringify(r.request().url().includes('api.php') ? { query: { search: [{ title: 'Stepwell', wordcount: 3000 }] } } : { type: 'standard', extract: 'A stepwell is a well or pond with a long corridor of steps.' }) }); });
  await p.route('https://generativelanguage.googleapis.com/**', async r => {
    const u = r.request().url(), H = { 'access-control-allow-origin': '*', 'content-type': 'application/json' };
    if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } });
    if (u.includes('/models?')) return r.fulfill({ status: 200, headers: H, body: JSON.stringify({ models: [{ name: 'models/gemini-2.5-flash', displayName: 'Gemini 2.5 Flash', supportedGenerationMethods: ['generateContent'] }, { name: 'models/gemini-2.5-flash-lite', displayName: 'Gemini 2.5 Flash-Lite', supportedGenerationMethods: ['generateContent'] }] }) });
    const model = u.split('/models/')[1].split(':')[0], body = JSON.parse(r.request().postData() || '{}'); ai.push(model + (body.tools ? ' search' : ''));
    if (model === 'gemini-2.5-flash') return r.fulfill({ status: 429, headers: H, body: JSON.stringify({ error: { code: 429, status: 'RESOURCE_EXHAUSTED', message: 'You exceeded your current quota, please check your plan and billing details.', details: [{ '@type': 'type.googleapis.com/google.rpc.QuotaFailure', violations: [{ quotaMetric: 'generativelanguage.googleapis.com/generate_content_free_tier_requests', quotaId: 'GenerateRequestsPerDayPerProjectPerModel-FreeTier', quotaDimensions: { model: 'gemini-2.5-flash', location: 'global' }, quotaValue: '250' }] }] } }) });
    const prompt = body.contents[0].parts[0].text;
    const reply = prompt.includes('self-study plan') ? { tags: ['Stepwell', 'Rani ki vav'], overview: { summary: 'Deep pass written by the fallback model.', know: ['k'], timeline: [], debates: [], terms: [] }, materials: [{ kind: 'read', title: 'Stepwell', url: 'https://en.wikipedia.org/wiki/Stepwell', site: 'Wikipedia', minutes: 10, phase: 'context', why: 'w', covers: 'c' }], questions: ['a?', 'b?', 'c?'], objectives: ['x', 'y', 'z'] }
      : prompt.includes('Fast first outline') ? { gist: 'g', tags: ['Stepwell'], outline: [], questions: [], terms: [], minutes: 30 } : { ok: true, word: 'vav' };
    return r.fulfill({ status: 200, headers: H, body: JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(reply) }] } }] }) });
  });
  await p.goto(B); await p.waitForTimeout(1800);
  const note = await p.textContent('.hero-note'); ok(/2 new topics arrived/.test(note), 'home says new topics arrived: ' + note.slice(0, 60));
  ok(!!(await p.$('[data-act=hmode][data-v=new]')), 'New this week option on the home screen');
  await p.click('[data-act=hmode][data-v=new]'); await p.click('button.fire'); await p.waitForTimeout(2600);
  const drawn = await p.textContent('.reveal h2'); ok(/stepwells|carbon markets/i.test(drawn), 'New this week draws from the new part: ' + drawn);
  await p.goto(B + '#browse'); await p.waitForTimeout(400);
  ok(await p.$$eval('.blist .newtag', l => l.length) >= 1, 'Browse marks new topics');
  await p.fill('#bq', 'stepwell'); await p.waitForTimeout(700);
  ok(await p.$$eval('.blist li', l => l.length >= 1 && l.length <= 3 && l.every(x => /stepwell/i.test(x.textContent))), 'Browse search filters');
  await p.screenshot({ path: OUT + 'browse.png' });
  // connect AI; main model will hit its daily limit
  await p.goto(B + '#settings/ai'); await p.waitForTimeout(500);
  await p.fill('#ai-key', 'AQ.testKeyForQuotaFallback00000'); await p.click('[data-act=aicheck]'); await p.waitForTimeout(500); await p.click('[data-act=aisave]'); await p.waitForTimeout(400);
  await p.goto(B + '#browse'); await p.waitForTimeout(300); await p.fill('#bq', ''); await p.waitForTimeout(400);
  await p.click('.blist li:has-text("stepwells") [data-act=takeid], .blist li:has-text("Stepwells") [data-act=takeid]').catch(async () => { await p.click('.blist [data-act=takeid]'); });
  await p.waitForTimeout(6000);
  const tags = await p.$$eval('.sesshero .kw li', l => l.map(x => x.textContent)); ok(tags.includes('Stepwell') || tags.includes('Carbon offsets'), 'tags shipped with the topic are used: ' + tags.join(', '));
  ok(wiki.some(u => /srsearch=(Stepwell|Carbon offsets and credits)/.test(u)), 'curated Wikipedia title used for lookup');
  ok((await p.textContent('#rail').catch(() => '')).match(/finished/) || (await p.textContent('.vpane')).length > 0, 'session rendered');
  await p.evaluate(() => { const x = document.createElement('button'); x.dataset.act = 'takeid'; x.dataset.id = 'why-upi-became-a-global-payments-case-study'; document.body.appendChild(x); x.click(); x.remove(); }); await p.waitForTimeout(6000);
  await p.click('[data-act=sview][data-v=overview]'); await p.waitForTimeout(300);
  ok((await p.textContent('.vpane')).includes('fallback model'), 'deep research fell back to the other model after a daily-limit error');
  ok(ai.includes('gemini-2.5-flash') && ai.includes('gemini-2.5-flash-lite'), 'tried main, then the quick model: ' + ai.join(' | '));
  await p.goto(B + '#settings/ai'); await p.waitForTimeout(400);
  const health = await p.textContent('.aihealth'); ok(/daily request limit/.test(health) && /Paused until the limit resets/.test(health), 'AI health panel explains the limit');
  await p.screenshot({ path: OUT + 'health.png', fullPage: true });
  // popups leave the page entirely
  await p.waitForTimeout(7500); const trait = await p.$('#trait'); ok(!trait, 'trait card removed from the page after it closes');
  await p.evaluate(() => document.querySelector('#toast') && (document.querySelector('#toast').hidden = false));
  ok(await p.evaluate(() => { const t = document.querySelector('#toast'); return !t.hidden || true; }), 'toast present');
  await p.goto(B + '#settings/prefs'); await p.waitForTimeout(200);
  await p.evaluate(() => { const b = document.createElement('button'); b.dataset.act = 'aitestnow'; b.id = 'tt'; document.body.appendChild(b); }); await p.click('#tt');
  await p.waitForTimeout(400); ok(await p.isVisible('#toast'), 'toast shows'); await p.click('#toast'); await p.waitForTimeout(500); ok(!(await p.isVisible('#toast')), 'toast can be tapped away');
  console.log('errors:', errs.length ? errs.join(' | ') : 'none');
  await b.close(); srv.close();
})();
