// Patterns: spotting, comparing, the daily pair, Synapses, and the search routing on a free Gemini key.
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const OUT = '/home/claude/shots/pat/'; require('fs').mkdirSync(OUT, { recursive: true });
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
(async () => {
  const { start } = await import('./devserver.js'); const { srv } = await start(8796); const B = 'http://localhost:8796/';
  const b = await chromium.launch(); const p = await (await b.newContext({ serviceWorkers: 'block',  viewport: { width: 1280, height: 860 } })).newPage(); await p.route('**/packs/**', r => r.fulfill({ status: 404, contentType: 'application/json', body: '{}' }));
  const errs = [], ai = []; p.on('pageerror', e => errs.push(e.message));
  await p.route('https://en.wikipedia.org/**', r => r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*', 'content-type': 'application/json' }, body: JSON.stringify(r.request().url().includes('api.php') ? { query: { search: [] } } : {}) }));
  await p.route('https://generativelanguage.googleapis.com/**', async r => {
    const u = r.request().url(), H = { 'access-control-allow-origin': '*', 'content-type': 'application/json' };
    if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } });
    if (u.includes('/models?')) return r.fulfill({ status: 200, headers: H, body: JSON.stringify({ models: ['gemini-3.8-flash', 'gemini-3.5-flash-lite', 'gemini-2.5-flash-lite'].map(n => ({ name: 'models/' + n, displayName: n, supportedGenerationMethods: ['generateContent'] })) }) });
    const model = u.split('/models/')[1].split(':')[0], body = JSON.parse(r.request().postData() || '{}'), search = !!body.tools; ai.push(model + (search ? '+search' : ''));
    // Free tier as seen in AI Studio: no search allowance for Gemini 3 and newer.
    if (search && /gemini-3/.test(model)) return r.fulfill({ status: 429, headers: H, body: JSON.stringify({ error: { code: 429, message: 'Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 0, model: ' + model, details: [{ '@type': 'type.googleapis.com/google.rpc.QuotaFailure', violations: [{ quotaMetric: 'generativelanguage.googleapis.com/search_grounding_requests', quotaId: 'SearchGroundingRequestsPerDayPerProject-FreeTier', quotaDimensions: { model }, quotaValue: '0' }] }] } }) });
    const prompt = body.contents[0].parts[0].text;
    const reply = prompt.includes('self-study plan') ? { tags: ['Path dependence'], overview: { summary: 'Searched by ' + model + '.', know: ['k'], timeline: [], debates: [], terms: [] }, materials: [], patterns: ['lockin', 'incentives'], questions: ['a?', 'b?', 'c?'], objectives: ['x', 'y', 'z'] }
      : prompt.includes('Fast first outline') ? { gist: 'g', tags: ['Lock-in'], outline: [], questions: [], terms: [], patterns: ['lockin', 'incentives'], minutes: 30 } : { ok: true, word: 'w' };
    return r.fulfill({ status: 200, headers: H, body: JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(reply) }] } }] }) });
  });
  await p.goto(B + '#settings/ai'); await p.waitForTimeout(1200);
  await p.fill('#ai-key', 'AQ.patternsTestKey000000000000'); await p.click('[data-act=aicheck]'); await p.waitForTimeout(500); await p.click('[data-act=aisave]'); await p.waitForTimeout(400);
  await p.goto(B + '#settings/ai'); await p.waitForTimeout(400); await p.check('[data-f=set-aisearch]'); await p.waitForTimeout(200);
  // take two topics from different subjects
  const take = async id => { await p.evaluate(i => { const x = document.createElement('button'); x.dataset.act = 'takeid'; x.dataset.id = i; x.id = 'tk'; document.body.appendChild(x); }, id); await p.click('#tk'); await p.waitForTimeout(2200); await p.evaluate(() => { const t = document.getElementById('tk'); if (t) t.remove(); }); };
  await take('the-green-revolution-s-mixed-legacy-in-punjab');
  await p.waitForTimeout(3000);
  const ov = await p.evaluate(async () => { document.querySelector('[data-act=sview][data-v=overview]').click(); await new Promise(r => setTimeout(r, 300)); return document.querySelector('.vpane').textContent; });
  ok(/Searched by gemini-2\.5-flash-lite/.test(ov), 'web search routed to the Gemini 2.5 model after Gemini 3 had no search allowance');
  ok(ai.includes('gemini-3.8-flash+search') && ai.includes('gemini-2.5-flash-lite+search'), 'tried 3.8 then 2.5 for search: ' + ai.join(' | '));
  if (!(await p.$eval('.patbox', d => d.open))) await p.click('.patbox summary'); await p.click('.patbox [data-act=patpick][data-v=lockin]'); await p.waitForTimeout(300);
  ok(await p.$eval('.patbox [data-v=lockin]', e => e.classList.contains('on')), 'pattern chip toggles on in the session');
  await p.screenshot({ path: OUT + 'session-side.png' });
  await take('why-upi-became-a-global-payments-case-study');
  if (!(await p.$eval('.patbox', d => d.open))) await p.click('.patbox summary'); await p.click('.patbox [data-act=patpick][data-v=lockin]'); await p.waitForTimeout(400);
  ok(/rhymes with/i.test(await p.textContent('.patbox')), 'second topic with the same pattern gets a "rhymes with" suggestion');
  await p.click('.rhyme [data-act=cmpopen]'); await p.waitForTimeout(300);
  ok(await p.isVisible('form[data-form=cmp]'), 'compare sheet opens'); await p.screenshot({ path: OUT + 'compare.png' });
  await p.click('form[data-form=cmp] [data-act=cmppat][data-v=network]'); await p.fill('#cmp-same', 'In both, an early public standard shaped every later choice.'); await p.fill('#cmp-breaks', 'UPI is voluntary; paddy farming is pushed by prices.');
  await p.click('form[data-form=cmp] button.pri'); await p.waitForTimeout(400);
  await p.goto(B + '#reflect'); await p.waitForTimeout(400);
  const rf = await p.textContent('.patpanel'); ok(/Where it breaks/.test(rf) && /Network effects/.test(rf), 'reflect shows the comparison with its pattern and where it breaks');
  ok(/saw:/.test(rf) || /see what/.test(rf), 'AI pattern read appears only after you pick yours'); await p.screenshot({ path: OUT + 'reflect.png', fullPage: true });
  await p.goto(B + '#synapses'); await p.waitForTimeout(1500);
  ok(/Patterns you keep seeing/.test(await p.textContent('#gpanel')), 'Synapses lists your patterns'); await p.screenshot({ path: OUT + 'synapses.png' });
  await take('algorithmic-bias-in-hiring-and-lending');
  await p.goto(B + '#dashboard'); await p.waitForTimeout(500);
  ok(!!(await p.$('.paircard')), 'dashboard offers a daily pair to connect'); await p.screenshot({ path: OUT + 'dash.png', fullPage: true });
  console.log('errors:', errs.length ? errs.join(' | ') : 'none');
  await b.close(); srv.close();
})();
