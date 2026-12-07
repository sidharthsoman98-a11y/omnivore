// Quick visual pass: phone and laptop, home, firing, reveal.
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const OUT = '/home/claude/shots/';
(async () => {
  const { start } = await import('./devserver.js'); const { srv } = await start(8791);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const errs = [];
  for (const [tag, vp, mob] of [['m', { width: 390, height: 844 }, true], ['d', { width: 1440, height: 900 }, false]]) {
    const ctx = await b.newContext({ serviceWorkers: 'block',  viewport: vp, deviceScaleFactor: mob ? 2 : 1, hasTouch: mob, isMobile: mob });
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push(tag + ' ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(tag + ' ' + m.text()); });
    await p.goto('http://localhost:8791/'); await p.waitForTimeout(4000); await p.screenshot({ path: OUT + tag + '-home.png' });
    await p.click('button.fire'); await p.waitForTimeout(1100); await p.screenshot({ path: OUT + tag + '-firing.png' });
    await p.waitForTimeout(1500); await p.screenshot({ path: OUT + tag + '-reveal.png' });
    await ctx.close();
  }
  console.log('errors:', errs.join('\n') || 'none'); await b.close(); srv.close();
})();
