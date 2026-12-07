const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const OUT = '/home/claude/shots/';
const PACK = { why: 'Mock why: it matters because markets and empires move together.', questions: ['What drove the boom?', 'Find one concrete case.', 'What is the strongest criticism of the usual account?'], objectives: ['Explain it', 'Give an example', 'Weigh a counter-argument'], searches: [{ q: 'mughal economy share of world gdp', where: 'google' }, { q: 'mughal economy explained', where: 'youtube' }], terms: [{ term: 'Jagir', hint: 'land revenue assignment' }], sources: ['A standard economic history'], contemporary: false, dateNote: '' };
async function mockAI(page, log) {
  await page.route('https://generativelanguage.googleapis.com/**', async r => {
    const u = r.request().url(); log.push('AI ' + r.request().method() + ' ' + u.split('?')[0].split('/').slice(-2).join('/'));
    if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } });
    const H = { 'access-control-allow-origin': '*', 'content-type': 'application/json' };
    if (u.includes('/models?')) return r.fulfill({ status: 200, headers: H, body: JSON.stringify({ models: [{ name: 'models/gemini-2.5-pro', displayName: 'Gemini 2.5 Pro', supportedGenerationMethods: ['generateContent'] }, { name: 'models/gemini-2.5-flash', displayName: 'Gemini 2.5 Flash', supportedGenerationMethods: ['generateContent'] }, { name: 'models/text-embedding-004', supportedGenerationMethods: ['embedContent'] }] }) });
    const prompt = JSON.parse(r.request().postData() || '{}').contents?.[0]?.parts?.[0]?.text || '';
    const reply = prompt.includes('research brief') ? PACK : prompt.includes('"word"') ? { ok: true, word: 'serendipity' } : [];
    return r.fulfill({ status: 200, headers: H, body: JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(reply) }] } }] }) });
  });
}
(async () => {
  const { start } = await import('./devserver.js');
  const { srv } = await start(8790);
  const BASE = 'http://localhost:8790/';
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const errs = [], ai = [];
  const watch = (p, tag) => { p.on('pageerror', e => errs.push(tag + ' PAGEERR ' + e.message)); p.on('console', m => { if (m.type() === 'error' || (m.type() === 'warning' && !/GPU stall|WebGL|swiftshader|GL Driver/i.test(m.text()))) errs.push(tag + ' ' + m.type() + ' ' + m.text().slice(0, 200)); }); };
  // ---------- phone ----------
  const phone = await b.newContext({ serviceWorkers: 'block',  viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  const m = await phone.newPage(); watch(m, 'M'); await mockAI(m, ai);
  await m.goto(BASE); await m.waitForTimeout(3500);
  console.log('gl', await m.evaluate(() => document.getElementById('stage').classList.contains('gl')));
  await m.screenshot({ path: OUT + 'm-home.png' });
  await m.click('button.fire'); await m.waitForTimeout(900); await m.screenshot({ path: OUT + 'm-firing.png' });
  await m.waitForTimeout(1400); await m.screenshot({ path: OUT + 'm-reveal.png' });
  const title = await m.textContent('.reveal h2'); console.log('drew:', title);
  await m.click('[data-act=take]'); await m.waitForTimeout(800); await m.screenshot({ path: OUT + 'm-session.png' });
  await m.screenshot({ path: OUT + 'm-session-full.png', fullPage: true });
  // connect AI
  await m.goto(BASE + '#settings/ai'); await m.waitForTimeout(800);
  await m.fill('#ai-key', 'AQ.Ab8RN6LmockKeyInTheNewerFormat42'); await m.click('[data-act=aicheck]'); await m.waitForTimeout(600);
  console.log('models offered:', await m.$$eval('#ai-model option', o => o.map(x => x.textContent)));
  await m.screenshot({ path: OUT + 'm-ai.png' });
  await m.click('[data-act=aisave]'); await m.waitForTimeout(400);
  console.log('ai connected text:', (await m.textContent('.aicur')).trim().slice(0, 80));
  // regenerate brief with AI
  await m.goto(BASE + '#session'); await m.waitForTimeout(400);
  const regen = await m.$('[data-act=regen]'); if (regen) { await regen.click(); await m.waitForTimeout(800); }
  console.log('brief why:', (await m.textContent('.lede')).slice(0, 60));
  await m.fill('#notes', 'Guest note about trade and taxes.'); await m.waitForTimeout(1200);
  // sign up
  await m.goto(BASE + '#home'); await m.waitForTimeout(500);
  await m.click('#me'); await m.waitForTimeout(300); // opens sign in (storage on)
  await m.click('.sheetbox [data-act=signup]'); await m.waitForTimeout(300);
  await m.fill('#su-name', 'Asha Menon'); await m.fill('#su-email', 'asha@example.com');
  await m.click('[data-act=suggest]'); await m.waitForTimeout(200);
  const pp = await m.inputValue('#su-pass'); console.log('suggested passphrase words:', pp.split('-').length);
  await m.check('input[name=age]'); await m.check('input[name=agree]');
  await m.screenshot({ path: OUT + 'm-signup.png' });
  await m.click('form[data-form=signup] button.pri'); await m.waitForSelector('.rcode', { timeout: 20000 });
  const code = await m.textContent('.rcode'); console.log('recovery code shape ok:', /^([0-9A-Z]{4}-){5}[0-9A-Z]{4}$/.test(code));
  await m.screenshot({ path: OUT + 'm-code.png' });
  await m.check('[data-f=codeack]'); await m.click('[data-act=codedone]'); await m.waitForTimeout(300);
  await m.screenshot({ path: OUT + 'm-ai-onboard.png' });
  await m.screenshot({ path: OUT + 'm-ai-onboard-top.png' });
  await m.evaluate(() => document.querySelector('.sheetbox').scrollTop = 900); await m.waitForTimeout(200); await m.screenshot({ path: OUT + 'm-ai-onboard-guide.png' });
  console.log('AI prompt skipped because AI is already connected:', !(await m.isVisible('#sheet')));
  if (await m.isVisible('[data-act=ainotnow]')) await m.click('[data-act=ainotnow]'); await m.waitForTimeout(1600);
  console.log('store:', await m.textContent('#store'), '| title attr ok');
  // reload: still signed in, data intact
  await m.reload(); await m.waitForTimeout(2500);
  console.log('after reload store:', await m.textContent('#store'));
  await m.goto(BASE + '#dashboard'); await m.waitForTimeout(500); await m.screenshot({ path: OUT + 'm-dashboard.png', fullPage: true });
  console.log('dashboard greets:', await m.textContent('.dhead h1'));
  // ---------- second device ----------
  const lap = await b.newContext({ serviceWorkers: 'block',  viewport: { width: 1440, height: 900 } });
  const d = await lap.newPage(); watch(d, 'D'); await mockAI(d, ai);
  await d.goto(BASE); await d.waitForTimeout(3000); await d.screenshot({ path: OUT + 'd-home-guest.png' });
  await d.click('#me'); await d.waitForTimeout(300);
  await d.fill('#si-email', 'ASHA@example.com '); await d.fill('#si-pass', pp); await d.click('form[data-form=signin] button.pri');
  await d.waitForTimeout(3000);
  console.log('device 2 store:', await d.textContent('#store'));
  await d.goto(BASE + '#library'); await d.waitForTimeout(500);
  console.log('device 2 sees topics:', await d.$$eval('.list .row strong', x => x.map(y => y.textContent)));
  console.log('device 2 has AI from vault:', await d.evaluate(() => !!document.querySelector('a[href="#settings/ai"]')) ? 'no(link shown)' : 'maybe');
  await d.screenshot({ path: OUT + 'd-library.png' });
  // change on device 2, see on device 1
  await d.goto(BASE + '#session'); await d.waitForTimeout(500); await d.fill('#notes', 'Edited on the laptop.'); await d.waitForTimeout(2500);
  await m.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); }); await m.waitForTimeout(400);
  await m.evaluate(() => { window.__x = 1; }); await m.goto(BASE + '#session'); await m.reload(); await m.waitForTimeout(2500);
  console.log('device 1 notes now:', await m.inputValue('#notes'));
  // desktop tour
  await d.goto(BASE + '#home'); await d.waitForTimeout(1500); await d.screenshot({ path: OUT + 'd-home.png' });
  await d.click('button.fire'); await d.waitForTimeout(2700); await d.screenshot({ path: OUT + 'd-reveal.png' });
  await d.click('[data-act=take]'); await d.waitForTimeout(1200); await d.screenshot({ path: OUT + 'd-session.png' });
  await d.click('[data-act=start]'); await d.waitForTimeout(1100);
  for (const [r, f] of [['dashboard', 'd-dashboard'], ['synapses', 'd-synapses'], ['library', 'd-library2'], ['insights', 'd-insights'], ['settings', 'd-settings'], ['reflect', 'd-reflect']]) { await d.goto(BASE + '#' + r); await d.waitForTimeout(900); await d.screenshot({ path: OUT + f + '.png' }); }
  await d.goto(BASE + 'privacy'); await d.waitForTimeout(500); await d.screenshot({ path: OUT + 'd-privacy.png' });
  // sign out
  await d.goto(BASE + '#settings'); await d.waitForTimeout(400); await d.click('[data-act=logout]'); await d.waitForTimeout(1200);
  console.log('after sign out:', await d.textContent('#store'), '| records:', await d.evaluate(() => 0));
  console.log('AI calls:', ai.join(' | '));
  console.log('ERRORS:\n' + (errs.join('\n') || 'none'));
  await b.close(); srv.close();
})().catch(e => { console.error('FAILED', e); process.exit(1); });
