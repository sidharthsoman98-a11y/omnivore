const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const fs = require('fs'), L = '/home/claude/libs/node_modules/';
const MOCK = () => {
  const store = {}; const subs = []; const uid = 'u_test'; const now = Date.now();
  const T = [['why-so-many-african-borders-are-straight-lines','geo','Why so many African borders are straight lines'],['how-streaming-changed-the-economics-of-music','music','How streaming changed the economics of music'],['the-economics-of-the-luxury-goods-industry','econ','The economics of the luxury goods industry'],['the-psychology-of-nostalgia','psych','The psychology of nostalgia'],['why-do-film-directors-use-different-aspect-ratios','film','Why do film directors use different aspect ratios?'],['how-large-language-models-actually-work','tech','How large language models actually work'],['the-mongol-empire-as-an-engine-of-globalisation','hist','The Mongol Empire as an engine of globalisation'],['how-the-chilli-conquered-india','food','How the chilli conquered India'],['network-effects-and-why-platforms-win-big','biz','Network effects and why platforms win big'],['why-the-blues-sits-under-almost-all-popular-music','music','Why the blues sits under almost all popular music'],['the-silk-road-was-never-one-road','travel','The Silk Road was never one road'],['gig-workers-employees-or-contractors','law','Gig workers: employees or contractors?'],['what-actually-makes-a-great-photograph','photo','What actually makes a great photograph?'],['how-expected-goals-changed-football-analysis','games','How expected goals changed football analysis']];
  T.forEach(([id,cat,title],i)=>{store[`data/users/${uid}/core/topics/${id}`]={id,state:'accepted',presentedAt:now-i*864e5,acceptedAt:now-i*864e5,learntAt:i%2?null:now-i*864e5,researchedAt:now-i*8e7,confidence:(i%5)+1,timer:{acc:1500000,run:null},notes:i%3?'Platforms, markets and network effects shape prices and royalties for artists and creators.':'Trade routes, empires and the spread of ideas across Eurasia.',refl:{learned:'',surprising:'',convo:'Ask about '+title,explain:''},topic:{id,cat,title,diff:2,hook:'Hook for '+title,src:'seed'},revisions:[],revisits:[],links:[],synapses:[]}});
  store[`data/users/${uid}/core/topics/how-streaming-changed-the-economics-of-music`].links=[{to:'network-effects-and-why-platforms-win-big',title:'Network effects',note:'Spotify is a two-sided platform; its scale sets payouts.',at:now}];
  store[`data/users/${uid}/core/topics/the-mongol-empire-as-an-engine-of-globalisation`].synapses=[{to:'the-silk-road-was-never-one-road',why:'The Pax Mongolica made the overland routes safe enough to carry goods and ideas.',kind:'history',strength:3},{to:'how-the-chilli-conquered-india',why:'Both show how empires and trade move foods and tastes across continents.',kind:'analogy',strength:2}];
  store[`data/users/${uid}/core/topics/why-so-many-african-borders-are-straight-lines`].synapses=[{to:'what-actually-makes-a-great-photograph',why:'Framing decides what is inside and outside, on a map and in a photograph.',kind:'analogy',strength:1}];
  store[`data/users/${uid}/core`]={v:1,settings:{revisions:true,lowWater:25,lens:'',lensOn:false},pool:[],meta:{lastCats:[]},activeId:null};
  const snapOf = p => { const d = store[p]; return { id: p.split('/').pop(), exists: !!d, data: () => d && JSON.parse(JSON.stringify(d)) }; };
  const coll = cp => ({ get: async () => { const docs = Object.keys(store).filter(k => k.startsWith(cp + '/') && k.split('/').length === cp.split('/').length + 1).map(snapOf); return { docs }; }, onSnapshot(next) { const f = async () => next(await this.get()); subs.push({ cp, f }); setTimeout(f, 10); return () => {}; } });
  const db = { doc: p => ({ get: async () => snapOf(p), set: async d => { store[p] = d; }, update: async d => { Object.assign(store[p], d); }, delete: async () => { delete store[p]; } }), collection: coll };
  const sample = async () => ({ text: '' }); sample.json = async (pr) => pr.includes('mapping connections') ? [{ to: 'the-psychology-of-nostalgia', a:'the-psychology-of-nostalgia', b:'how-streaming-changed-the-economics-of-music', why: 'Test link', kind: 'analogy', strength: 2 }] : [];
  window.claude = { use: async n => ({ db, user: { id: async () => uid }, sample })[n] || null };
};
async function route(p) {
  await p.route('**/fonts.g*/**', r => r.abort());
  await p.route('https://cdn.jsdelivr.net/npm/three@0.185.1/**', r => { const f = L + 'three/' + r.request().url().split('three@0.185.1/')[1]; r.fulfill({ status: 200, contentType: 'application/javascript', body: fs.readFileSync(f) }); });
  await p.route('https://cdnjs.cloudflare.com/ajax/libs/d3/**', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(L + 'd3/dist/d3.min.js') }));
  await p.route('https://cdn.jsdelivr.net/npm/gsap@3.14.2/**', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(L + 'gsap/dist/gsap.min.js') }));
}
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const errs = [];
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  p.on('pageerror', e => errs.push('ERR ' + e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ' ' + m.text()); });
  await route(p); await p.addInitScript(MOCK);
  await p.goto('file:///home/claude/omnivore/index.html'); await p.waitForTimeout(3500);
  console.log('gl', await p.evaluate(() => document.getElementById('stage').classList.contains('gl')), 'gsap', await p.evaluate(() => !!window.gsap), 'd3', await p.evaluate(() => !!window.d3));
  await p.screenshot({ path: '/home/claude/tests/b-home.png' });
  await p.click('#draw'); await p.waitForTimeout(700); await p.screenshot({ path: '/home/claude/tests/b-firing.png' });
  await p.waitForTimeout(1600); await p.screenshot({ path: '/home/claude/tests/b-reveal.png' });
  await p.evaluate(() => location.hash = 'synapses'); await p.waitForTimeout(2500);
  await p.screenshot({ path: '/home/claude/tests/b-syn.png' });
  await p.click('.n >> nth=1'); await p.waitForTimeout(500); await p.screenshot({ path: '/home/claude/tests/b-syn-sel.png' });
  const m = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }); m.on('pageerror', e => errs.push('M ' + e.message));
  await route(m); await m.addInitScript(MOCK); await m.goto('file:///home/claude/omnivore/index.html'); await m.waitForTimeout(3000);
  await m.screenshot({ path: '/home/claude/tests/b-m-home.png' });
  await m.evaluate(() => location.hash = 'synapses'); await m.waitForTimeout(2000); await m.screenshot({ path: '/home/claude/tests/b-m-syn.png', fullPage: true });
  console.log('mobile sw', await m.evaluate(() => document.documentElement.scrollWidth));
  console.log(errs.filter(e => !e.includes('ERR_FAILED')));
  await b.close();
})().catch(e => { console.error('FAIL', e); process.exit(1); });
