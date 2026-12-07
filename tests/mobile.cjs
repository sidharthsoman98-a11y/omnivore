// Mobile layout audit at iPhone 14 size: screenshots every view and fails on anything wider than the screen.
// Usage: node tests/mobile.cjs [width] [height]   (default 390 x 664, Safari with toolbars; 390 x 844 is the full screen)
const { chromium, devices } = require('/opt/npm-tools/node_modules/playwright');
const fs = require('fs');
const W = +process.argv[2] || 390, H = +process.argv[3] || 664;
const OUT = `/home/claude/shots/mobile-${W}x${H}/`; fs.mkdirSync(OUT, { recursive: true });
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
(async () => {
  const { start } = await import('./devserver.js');
  const { srv } = await start(8799);
  const B = 'http://localhost:8799/';
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['iPhone 14'], deviceScaleFactor: +process.env.DPR || 3, viewport: { width: W, height: H }, serviceWorkers: 'block' });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.route('https://en.wikipedia.org/**', r => r.fulfill({ status: 404, headers: { 'access-control-allow-origin': '*' }, body: '{}' }));
  const act = (a, extra = {}) => p.evaluate(([a, extra]) => { const x = document.createElement('button'); x.dataset.act = a; Object.assign(x.dataset, extra); document.body.appendChild(x); x.click(); x.remove(); }, [a, extra]);
  // anything that sticks out past the right edge (ignoring deliberate horizontal scrollers)
  const overflow = () => p.evaluate(() => {
    const vw = document.documentElement.clientWidth, bad = [];
    const scroller = el => { for (let e = el.parentElement; e; e = e.parentElement) { const s = getComputedStyle(e); if (/(auto|scroll|hidden)/.test(s.overflowX) && e !== document.body && e !== document.documentElement) return true; } return false; };
    for (const el of document.querySelectorAll('body *')) {
      const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue;
      const s = getComputedStyle(el); if (s.position === 'fixed' && s.visibility === 'hidden') continue;
      if ((r.right > vw + 1 || r.left < -1) && !scroller(el)) bad.push(`${el.tagName.toLowerCase()}.${[...el.classList].join('.')} ${Math.round(r.left)}..${Math.round(r.right)}`);
    }
    return { doc: document.documentElement.scrollWidth, vw, bad: bad.slice(0, 8) };
  });
  const shot = async (name) => {
    await p.waitForTimeout(700);
    const o = await overflow();
    ok(o.doc <= o.vw && !o.bad.length, `${name}: fits ${W}px` + (o.bad.length ? ' — ' + o.bad.join(' | ') : '') + (o.doc > o.vw ? ` (page ${o.doc}px)` : ''));
    await p.screenshot({ path: OUT + name + '.png', fullPage: true });
    if (process.env.STRIPS) { const hgt = await p.evaluate(() => document.documentElement.scrollHeight); for (let y = 0, i = 0; y < hgt && i < +process.env.STRIPS; y += H, i++) { await p.evaluate(y => window.scrollTo(0, y), y); await p.waitForTimeout(150); await p.screenshot({ path: `${OUT}${name}-s${i}.png` }); } await p.evaluate(() => window.scrollTo(0, 0)); }
  };

  await p.goto(B); await p.waitForTimeout(1500); await shot('01-home');
  await act('draw'); await p.waitForTimeout(3000); await shot('02-reveal');
  // take a library topic so the session has real content
  await act('takeid', { id: 'brutalism-ugly-or-misunderstood' }); await p.waitForTimeout(2500); await shot('03-session-sources');
  await p.evaluate(() => { const v = document.querySelector('[data-act="sview"][data-v="overview"]'); v && v.click(); }); await shot('04-session-overview');
  await act('reflect', { id: 'brutalism-ugly-or-misunderstood' }); await p.waitForTimeout(800); await shot('05-reflect');
  for (const [h, n] of [['dashboard', '05b-dashboard'], ['library', '06-library'], ['browse', '07-browse'], ['diary', '08-diary'], ['insights', '09-insights'], ['synapses', '10-synapses'], ['settings', '11-settings']]) {
    await p.goto(B + '#' + h); await shot(n);
  }
  await act('entry', { id: 'brutalism-ugly-or-misunderstood' }); await shot('12-entry');
  await p.goto(B + '#home'); await p.waitForTimeout(500); await act('aiopen'); await shot('13-ai-sheet');
  await p.keyboard.press('Escape'); await p.waitForTimeout(400); await act('signup'); await shot('14-signup-sheet');
  ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.join(' | ') : ''));
  await b.close(); srv.close();
})();
