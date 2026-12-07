// Demo capture: a topic fully researched by (mocked) Gemini, at MacBook size.
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const OUT = '/home/claude/shots/demo/';
const TITLE = "The Green Revolution's mixed legacy in Punjab", ID = 'the-green-revolution-s-mixed-legacy-in-punjab';
const QUICK = { gist: 'In the late 1960s Punjab adopted high-yielding wheat and rice, irrigation and assured state procurement, and turned India from food-aid dependent to food secure. The same system now drains its aquifers and traps farmers in a wheat and paddy cycle.', tags: ['Green Revolution in India', 'Minimum support price', 'Groundwater depletion', 'M. S. Swaminathan'],
  outline: [{ h: 'Background', points: ['Droughts of 1965 and 1966 and reliance on US wheat aid', 'Dwarf wheat varieties from Mexico'] }, { h: 'The core idea', points: ['Seeds, water, fertiliser and assured prices as one package', 'Punjab becomes the core of the national grain pool'] }, { h: 'The debate', points: ['Necessary success or ecological debt?', 'Who gained: large or small farmers?'] }, { h: 'Why it matters now', points: ['Falling water tables and stubble burning', 'The 2020 to 2021 farm protests'] }],
  questions: [], terms: [], minutes: 90 };
const DEEP = {
  tags: ['Green Revolution in India', 'Minimum support price', 'Groundwater depletion', 'Stubble burning'],
  overview: {
    summary: 'After the droughts of 1965 and 1966 left India dependent on American wheat shipments, the government backed a package of high-yielding dwarf wheat (developed in Mexico) and later rice, together with irrigation, chemical fertiliser, credit and guaranteed procurement at a minimum support price. Punjab, with canals, consolidated landholdings and a strong agricultural university, adopted it fastest. Wheat output rose several times over within two decades and Punjab became the backbone of the central grain pool that feeds the public distribution system. The costs built up more slowly: a wheat and paddy monoculture, water tables falling across most of the state, soil degradation, stubble burning that clouds north India every autumn, and rising input costs and debt. The current argument is less about whether the Green Revolution worked than about how Punjab escapes the incentives it created.',
    know: ['India imported millions of tonnes of US wheat under PL-480 in the mid-1960s; famine was a live fear.', 'The package worked only in combination: seeds needed assured water and fertiliser, and farmers needed assured prices to invest.', 'Punjab grows paddy, a water-hungry crop, largely because procurement and free farm electricity make it the safest bet.', 'Most of Punjab’s groundwater assessment blocks are classed as over-exploited.', 'A 2009 law delays paddy transplanting to the monsoon to slow groundwater loss; it moved the harvest later and squeezed the window before wheat, which feeds stubble burning.', 'Gains were real for many farmers, but benefits skewed towards those with more land, water and credit.', 'The 2020 farm laws, seen by Punjab’s farmers as a threat to procurement, triggered a year of protest and were repealed in 2021.'],
    timeline: [{ when: '1965–66', what: 'Back-to-back droughts; heavy reliance on US PL-480 wheat.' }, { when: '1966', what: 'High-yielding Mexican dwarf wheat varieties scaled up in Punjab.' }, { when: '1968', what: 'USAID’s William Gaud coins the term “Green Revolution”.' }, { when: '1970s–80s', what: 'Paddy spreads across Punjab with tubewells and procurement.' }, { when: '2009', what: 'Punjab Preservation of Subsoil Water Act delays paddy sowing.' }, { when: '2020–21', what: 'Farm law protests; the laws are repealed in November 2021.' }],
    debates: [{ view: 'A necessary success', case: 'It ended the threat of famine and food-aid dependence; the problems are policy failures that came later, not flaws in the technology.' }, { view: 'An ecological and social debt', case: 'Critics such as Vandana Shiva argue the model mined soil and water and concentrated gains, so its costs were built in from the start.' }, { view: 'Policy lock-in', case: 'Economists point to MSP for wheat and rice plus free power: farmers are acting rationally, so change has to come through prices and support for other crops.' }],
    terms: [{ term: 'HYV', meaning: 'High-yielding varieties: crops bred to respond strongly to water and fertiliser.' }, { term: 'MSP', meaning: 'Minimum support price: the price at which the state promises to buy a crop.' }, { term: 'Central pool', meaning: 'The national grain stock bought by the Food Corporation of India.' }, { term: 'Over-exploited block', meaning: 'An area drawing more groundwater each year than is recharged.' }] },
  materials: [
    { kind: 'watch', title: 'How the Green Revolution saved India from famine', url: 'https://www.youtube.com/watch?v=demo-gr-01', site: 'YouTube, documentary explainer', minutes: 14, phase: 'context', why: 'The 1960s crisis, the seeds and the people behind them, in one sitting.', covers: 'Traces the move from food aid to self-sufficiency and credits the seed, water and price package.' },
    { kind: 'read', title: 'Green Revolution in India', url: 'https://en.wikipedia.org/wiki/Green_Revolution_in_India', site: 'Wikipedia', minutes: 12, phase: 'context', why: 'Dates, names and the standard account to anchor everything else.', covers: 'Summarises the policy package, yield gains and the main criticisms.' },
    { kind: 'read', title: 'Punjab is running out of water. Here’s why', url: 'https://www.example-journal.org/punjab-groundwater', site: 'Long-form explainer', minutes: 16, phase: 'investigate', why: 'The clearest account of how paddy, free power and procurement drain the aquifers.', covers: 'Shows how incentives, not ignorance, keep farmers on paddy despite falling water tables.' },
    { kind: 'watch', title: 'Lecture: MSP, procurement and the wheat–paddy cycle', url: 'https://www.youtube.com/watch?v=demo-gr-02', site: 'YouTube, university lecture', minutes: 22, phase: 'investigate', why: 'How the price system works and why it is hard to change.', covers: 'Explains procurement economics and models what happens if MSP is diversified.' },
    { kind: 'listen', title: 'The farm that fed a nation', url: 'https://www.example-podcast.org/episodes/green-revolution', site: 'History podcast', minutes: 38, phase: 'investigate', why: 'Farmers and scientists in their own words, good for the human side.', covers: 'Interviews farmers across three generations on prosperity, debt and water.' },
    { kind: 'read', title: 'The violence of the Green Revolution, thirty years on', url: 'https://www.example-review.org/green-revolution-critique', site: 'Policy review', minutes: 13, phase: 'pushback', why: 'The strongest ecological and social critique, stated fairly.', covers: 'Argues soil, water and debt crises were built into the model from the start.' }],
  questions: ['Why did the package succeed in Punjab first, and what did other states lack?', 'Who gained most from the Green Revolution, and who was left behind?', 'What is the strongest argument that the ecological damage was avoidable, not built in?', 'Find one concrete village or district case and trace what happened to its water table.'],
  objectives: ['Explain why seeds alone would not have worked', 'Describe how MSP and free power shape crop choice today', 'Argue both sides of whether the costs were inevitable'], contemporary: true, dateNote: 'Groundwater figures change each assessment cycle: check the year of any number you quote.' };
const MIN = { 'demo-gr-01': 14, 'demo-gr-02': 23 };
async function mocks(page) {
  await page.route('https://generativelanguage.googleapis.com/**', async r => {
    const u = r.request().url(), H = { 'access-control-allow-origin': '*', 'content-type': 'application/json' };
    if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } });
    if (u.includes('/models?')) return r.fulfill({ status: 200, headers: H, body: JSON.stringify({ models: [{ name: 'models/gemini-2.5-flash', displayName: 'Gemini 2.5 Flash', supportedGenerationMethods: ['generateContent'] }, { name: 'models/gemini-2.5-flash-lite', displayName: 'Gemini 2.5 Flash-Lite', supportedGenerationMethods: ['generateContent'] }] }) });
    const body = JSON.parse(r.request().postData() || '{}'), prompt = body.contents?.[0]?.parts?.[0]?.text || '';
    let reply = [], delay = 200;
    if (body.tools && body.tools.some(t => t.google_search)) { reply = DEEP; delay = 9000; }
    else if (prompt.includes('Fast first outline')) { reply = QUICK; delay = 700; }
    else if (prompt.includes('"word"')) reply = { ok: true, word: 'monoculture' };
    await new Promise(res => setTimeout(res, delay));
    return r.fulfill({ status: 200, headers: H, body: JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(reply) }] } }] }) });
  });
  await page.route('https://en.wikipedia.org/**', async r => {
    const u = r.request().url(), H = { 'access-control-allow-origin': '*', 'content-type': 'application/json' };
    if (u.includes('api.php')) return r.fulfill({ status: 200, headers: H, body: JSON.stringify({ query: { search: [{ title: 'Green Revolution in India', wordcount: 5200 }, { title: 'Agriculture in Punjab, India', wordcount: 3100 }, { title: 'Groundwater depletion', wordcount: 2600 }] } }) });
    return r.fulfill({ status: 200, headers: H, body: JSON.stringify({ type: 'standard', extract: 'The Green Revolution in India was a period that began in the 1960s during which agriculture was converted into a modern industrial system by the adoption of technology such as high-yielding variety seeds, mechanised farm tools, irrigation facilities, pesticides and fertilisers.' }) });
  });
}
(async () => {
  const { start } = await import('./devserver.js');
  const { setChecker } = await import('../server/linkcheck.js');
  const { srv } = await start(8793);
  setChecker(async url => { const v = (url.match(/v=([\w-]+)/) || [])[1]; return { url, final: url, ok: true, minutes: v ? MIN[v] : 0, kind: v ? 'video' : 'page', site: '' }; });
  const B = 'http://localhost:8793/';
  const b = await chromium.launch();
  const ctx = await b.newContext({ serviceWorkers: 'block',  viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  const p = await ctx.newPage(); await mocks(p);
  p.on('pageerror', e => console.log('PAGEERR', e.message));
  await p.goto(B + '#settings/ai'); await p.waitForTimeout(1200);
  await p.fill('#ai-key', 'AQ.demoKeyForScreenshotsOnly000000'); await p.click('[data-act=aicheck]'); await p.waitForTimeout(500); await p.click('[data-act=aisave]'); await p.waitForTimeout(600);
  await p.evaluate(id => { const b = document.createElement('button'); b.dataset.act = 'takeid'; b.dataset.id = id; b.id = 'demo-take'; document.body.appendChild(b); }, ID);
  await p.click('#demo-take'); await p.waitForTimeout(9000 + 4500);
  const clean = async () => p.evaluate(() => { document.activeElement && document.activeElement.blur(); for (const s of ['#trait', '#toast']) { const e = document.querySelector(s); if (e) { e.classList.remove('on'); e.hidden = true; } } });
  const at = async (sel, off, name) => { await clean(); await p.evaluate(([s, o]) => { const e = document.querySelector(s); const y = e ? e.getBoundingClientRect().top + scrollY - o : 0; window.scrollTo(0, y); }, [sel, off]); await p.waitForTimeout(500); await clean(); await p.screenshot({ path: OUT + name }); };
  await at('body', 0, 'a1-top.png');
  await at('#rail', 330, 'a2-plan.png');
  await at('.blocks > li:nth-child(2)', 90, 'a3-materials.png');
  await at('.qs', 140, 'a4-mission.png');
  await p.click('[data-act=landedok]'); await p.click('[data-act=sview][data-v=overview]'); await p.waitForTimeout(400);
  await at('.vtog', 90, 'b1-overview.png');
  await at('.tl', 160, 'b2-timeline.png');
  await at('.terms', 140, 'b3-sources-say.png');
  await p.click('[data-act=sview][data-v=sources]'); await p.waitForTimeout(300);
  await p.click('.mat [data-act=matdone] >> nth=0'); await p.waitForTimeout(200); await p.click('.mat [data-act=matdone] >> nth=1'); await p.waitForTimeout(200);
  await p.click('.mat [data-act=matlog] >> nth=2'); await p.waitForTimeout(400); await p.fill('#lg-tag', 'water'); await p.keyboard.press('Enter'); await p.waitForTimeout(150); await p.click('[data-act=lgrate][data-v="5"]'); await p.fill('#lg-note', 'The free-power point changed how I read the farm protests.'); await p.waitForTimeout(200);
  await p.evaluate(() => { const t = document.querySelector('#toast'); if (t) t.hidden = true; }); await p.screenshot({ path: OUT + 'c1-log.png' });
  await p.click('form[data-form=log] button.pri'); await p.waitForTimeout(400);
  await p.goto(B + '#diary'); await p.waitForTimeout(1500); await clean(); await p.screenshot({ path: OUT + 'c2-diary.png' });
  await b.close(); srv.close(); console.log('done');
})();
