// v3 flows: Wikipedia tags, two-stage research, checked links, plan lengths, diary, next step, insights, settings.
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const OUT = '/home/claude/shots/v3/';
const QUICK = { gist: 'Mock gist: a fast outline of the topic.', tags: ['Mughal Empire', 'Akbar', 'Din-i Ilahi', 'idea'], outline: [{ h: 'Background', points: ['a', 'b'] }, { h: 'Core idea', points: ['c'] }, { h: 'Debate', points: ['d'] }, { h: 'Now', points: ['e'] }], questions: ['Q1?', 'Q2?', 'What is the strongest counter-argument?', 'Find a concrete case.'], terms: [{ term: 'Mansabdar', hint: 'rank holder' }], minutes: 90 };
const DEEP = { tags: ['Mughal Empire', 'Akbar', 'Sulh-i-kul'], overview: { summary: 'Mock overview summary sentence one. Two.', know: ['Point one.', 'Point two.', 'Point three.'], timeline: [{ when: '1556', what: 'Akbar takes the throne.' }, { when: '1605', what: 'Akbar dies.' }], debates: [{ view: 'Tolerance', case: 'Policy was principled.' }, { view: 'Pragmatism', case: 'Policy was statecraft.' }], terms: [{ term: 'Sulh-i-kul', meaning: 'Peace with all.' }] },
  materials: [
    { kind: 'watch', title: 'Akbar explained', url: 'https://www.youtube.com/watch?v=abc123', site: 'History channel', minutes: 30, phase: 'context', why: 'Visual overview.', covers: 'It covers the reign.' },
    { kind: 'read', title: 'A long read', url: 'https://www.example.org/akbar', site: 'Example Review', minutes: 20, phase: 'investigate', why: 'Depth.', covers: 'It argues X.' },
    { kind: 'read', title: 'Dead link', url: 'https://www.example.org/dead', site: 'Gone', minutes: 10, phase: 'investigate', why: 'x', covers: 'x' },
    { kind: 'listen', title: 'Podcast', url: 'https://www.example.org/pod', site: 'In Our Time', minutes: 40, phase: 'investigate', why: 'Debate.', covers: 'Historians disagree.' },
    { kind: 'read', title: 'The case against', url: 'https://www.example.org/against', site: 'Journal', minutes: 12, phase: 'pushback', why: 'Counter.', covers: 'Says it was pragmatism.' }],
  questions: ['D1?', 'D2?', 'D3 counter?', 'D4 case?'], objectives: ['Explain it', 'Compare', 'Argue'], contemporary: false, dateNote: '' };
async function mocks(page, log) {
  await page.route('https://generativelanguage.googleapis.com/**', async r => {
    const u = r.request().url(), H = { 'access-control-allow-origin': '*', 'content-type': 'application/json' };
    if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } });
    if (u.includes('/models?')) return r.fulfill({ status: 200, headers: H, body: JSON.stringify({ models: [{ name: 'models/gemini-2.5-pro', displayName: 'Gemini 2.5 Pro', supportedGenerationMethods: ['generateContent'] }, { name: 'models/gemini-2.5-flash', displayName: 'Gemini 2.5 Flash', supportedGenerationMethods: ['generateContent'] }, { name: 'models/gemini-2.5-flash-lite', displayName: 'Gemini 2.5 Flash-Lite', supportedGenerationMethods: ['generateContent'] }] }) });
    const body = JSON.parse(r.request().postData() || '{}'), prompt = body.contents?.[0]?.parts?.[0]?.text || '', model = u.split('/models/')[1].split(':')[0];
    let reply = [], delay = 300;
    if (prompt.includes('self-study plan')) { reply = DEEP; delay = 2500; log.push('deep ' + model); }
    else if (prompt.includes('Fast first outline')) { reply = QUICK; log.push('quick ' + model + ' ' + JSON.stringify(body.generationConfig?.thinkingConfig || {})); }
    else if (prompt.includes('"word"')) reply = { ok: true, word: 'serendipity' };
    else log.push('other ' + model);
    await new Promise(res => setTimeout(res, delay));
    return r.fulfill({ status: 200, headers: H, body: JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(reply) }] }, groundingMetadata: { groundingChunks: [{ web: { uri: 'https://www.example.org/extra', title: 'Extra' } }] } }] }) });
  });
  await page.route('https://en.wikipedia.org/**', async r => {
    const u = r.request().url(), H = { 'access-control-allow-origin': '*', 'content-type': 'application/json' };
    log.push('wiki ' + (u.includes('api.php') ? 'search' : 'summary'));
    if (u.includes('api.php')) return r.fulfill({ status: 200, headers: H, body: JSON.stringify({ query: { search: [{ title: 'Mughal Empire', wordcount: 9000 }, { title: 'List of Mughal emperors', wordcount: 2000 }, { title: 'Akbar', wordcount: 7000 }, { title: 'Din-i Ilahi', wordcount: 2500 }, { title: 'Tiny', wordcount: 100 }] } }) });
    return r.fulfill({ status: 200, headers: H, body: JSON.stringify({ type: 'standard', extract: 'The Mughal Empire was an early modern empire in South Asia. (mock extract)' }) });
  });
}
const notNow = async p => { const b = await p.$('[data-act=ainot], [data-act=aidismiss]'); if (b && await b.isVisible()) await b.click(); };
(async () => {
  const { start } = await import('./devserver.js');
  const { srv } = await start(8791);
  const BASE = 'http://localhost:8791/';
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const errs = [], log = [], ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
  const watch = (p, tag) => { p.on('pageerror', e => errs.push(tag + ' PAGEERR ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(tag + ' ' + m.text().slice(0, 200)); }); };
  const ctx = await b.newContext({ serviceWorkers: 'block',  viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  const m = await ctx.newPage(); watch(m, 'M'); await mocks(m, log); await m.route('**/packs/**', r => r.fulfill({ status: 404, contentType: 'application/json', body: '{}' }));
  await m.goto(BASE); await m.waitForTimeout(2500); await notNow(m);
  await m.click('button.fire'); await m.waitForTimeout(2600);
  const tags = await m.$$eval('.reveal .kw li', l => l.map(x => x.textContent));
  ok(tags.includes('Mughal Empire') && !tags.includes('List of Mughal emperors'), 'reveal tags come from Wikipedia: ' + tags.join(', '));
  await m.screenshot({ path: OUT + 'm-reveal.png' });
  await m.click('[data-act=take]'); await m.waitForTimeout(300);
  ok(!!(await m.$('.ignite')), 'ignition screen shows on take'); await m.screenshot({ path: OUT + 'm-ignite.png' });
  await m.waitForTimeout(1800);
  ok(await m.$$eval('.planbar [role=radio]', l => l.length) === 4, 'plan selector offers 30/60/90/120');
  const nMat = await m.$$eval('.mat', l => l.length); ok(nMat >= 3, 'no-AI session lists Wikipedia reads and searches: ' + nMat);
  await m.screenshot({ path: OUT + 'm-session-noai.png' }); await m.screenshot({ path: OUT + 'm-session-noai-full.png', fullPage: true });
  await m.click('[data-act=sview][data-v=overview]'); await m.waitForTimeout(300);
  ok((await m.textContent('.vpane')).includes('mock extract'), 'overview without AI shows the Wikipedia summary');
  await m.click('[data-act=plan][data-v="120"]'); await m.waitForTimeout(200);
  ok((await m.textContent('#clock')).includes('120:00'), 'plan change rescales the clock');
  await m.click('[data-act=plan][data-v="60"]');
  // connect AI: the active topic gets a full research pass
  await m.goto(BASE + '#settings/ai'); await m.waitForTimeout(600);
  await m.fill('#ai-key', 'AQ.Ab8RN6LmockKeyInTheNewerFormat42'); await m.click('[data-act=aicheck]'); await m.waitForTimeout(700);
  await m.click('[data-act=aisave]'); await m.waitForTimeout(300);
  await m.goto(BASE + '#session'); await m.waitForTimeout(700);
  ok(!!(await m.$('.rail:not(.done)')), 'research rail shows while the deep read runs'); await m.screenshot({ path: OUT + 'm-researching.png' });
  await m.fill('#notes', 'My note written during research.');
  await m.waitForTimeout(4200);
  ok(!!(await m.$('.rail.done')), 'landed notice appears');
  ok(await m.inputValue('#notes') === 'My note written during research.', 'notes untouched by the background update');
  await m.click('[data-act=sview][data-v=sources]'); await m.waitForTimeout(200);
  const titles = await m.$$eval('.mat .mat-t b', l => l.map(x => x.textContent));
  ok(titles.includes('Akbar explained') && !titles.includes('Dead link'), 'checked links kept, dead link dropped');
  ok((await m.textContent('.mats')).includes('12 min'), 'video length comes from the link check');
  await m.screenshot({ path: OUT + 'm-session-ai.png' }); await m.screenshot({ path: OUT + 'm-session-ai-full.png', fullPage: true });
  await m.click('[data-act=sview][data-v=overview]'); await m.waitForTimeout(300);
  ok((await m.textContent('.vpane')).includes('Mock overview summary'), 'AI overview renders'); await m.screenshot({ path: OUT + 'm-overview-full.png', fullPage: true });
  await m.click('[data-act=landedok]'); await m.click('[data-act=sview][data-v=sources]'); await m.waitForTimeout(200);
  // diary
  await m.click('.mat [data-act=matdone] >> nth=0'); await m.waitForTimeout(300);
  ok((await m.textContent('.mat [data-act=matdone] >> nth=0')).includes('Logged'), 'Done logs a source');
  await m.click('.mat [data-act=matlog] >> nth=1'); await m.waitForTimeout(300);
  await m.fill('#lg-tag', 'favourite'); await m.keyboard.press('Enter'); await m.waitForTimeout(150);
  await m.click('[data-act=lgrate][data-v="4"]'); await m.fill('#lg-note', 'Stayed with me.'); await m.screenshot({ path: OUT + 'm-logsheet.png' });
  await m.click('form[data-form=log] button.pri'); await m.waitForTimeout(300);
  await m.goto(BASE + '#diary'); await m.waitForTimeout(400);
  const dn = await m.$$eval('.dent', l => l.length); ok(dn === 2, 'diary shows two entries: ' + dn);
  const dtags = await m.textContent('.dlist'); ok(dtags.includes('favourite') && dtags.includes('Mughal Empire'), 'auto and custom tags present');
  await m.screenshot({ path: OUT + 'm-diary.png', fullPage: true });
  // reflect, learnt, next step
  await m.goto(BASE + '#session'); await m.waitForTimeout(300); await m.click('.side [data-act=reflectgo]'); await m.waitForTimeout(500);
  await m.fill('#rf-explain', 'A short explanation of the topic in my own words, for testing.'); 
  const lb = await m.$('[data-act=learnt]'); if (lb) await lb.click(); else { await m.goto(BASE + '#wrap'); await m.waitForTimeout(300); await m.click('[data-act=learnt]'); }
  await m.waitForTimeout(700);
  ok(!!(await m.$('#nextup')), 'next-step panel after learning'); await m.screenshot({ path: OUT + 'm-nextup.png' });
  for (const t of ['shape', 'rhythm', 'map', 'queue', 'traits']) { await m.goto(BASE + '#insights/' + t); await m.waitForTimeout(350); await m.screenshot({ path: OUT + 'm-ins-' + t + '.png' }); }
  ok(await m.$$eval('.tcard.got', l => l.length) >= 1, 'at least one trait unlocked');
  await m.goto(BASE + '#settings'); await m.waitForTimeout(300); await m.screenshot({ path: OUT + 'm-settings.png' });
  await m.goto(BASE + '#synapses'); await m.waitForTimeout(1500); await m.screenshot({ path: OUT + 'm-synapses.png' });
  // desktop
  const dctx = await b.newContext({ serviceWorkers: 'block',  viewport: { width: 1440, height: 900 } }); const d = await dctx.newPage(); watch(d, 'D'); await mocks(d, log); await d.route('**/packs/**', r => r.fulfill({ status: 404, contentType: 'application/json', body: '{}' }));
  await d.goto(BASE); await d.waitForTimeout(3000); await notNow(d); await d.screenshot({ path: OUT + 'd-home.png' });
  await d.mouse.move(1050, 420); await d.mouse.down(); await d.waitForTimeout(1300); await d.screenshot({ path: OUT + 'd-hold.png' });
  ok(await d.evaluate(() => document.body.classList.contains('focusing')), 'press and hold enters hyperfocus'); await d.mouse.up();
  await d.click('button.fire'); await d.waitForTimeout(2600); await d.click('[data-act=take]'); await d.waitForTimeout(2200);
  await d.screenshot({ path: OUT + 'd-session.png' });
  await d.goto(BASE + '#insights/shape'); await d.waitForTimeout(400); await d.screenshot({ path: OUT + 'd-insights.png' });
  await d.goto(BASE + '#settings/prefs'); await d.waitForTimeout(400); await d.screenshot({ path: OUT + 'd-settings.png' });
  await d.goto(BASE + '#synapses'); await d.waitForTimeout(1800); await d.screenshot({ path: OUT + 'd-synapses.png' });
  console.log('AI log:', log.filter(x => !x.startsWith('wiki')).join(' | '));
  console.log('errors:', errs.length ? errs.join('\n') : 'none');
  await b.close(); srv.close();
})();
