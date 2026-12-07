// Account without AI: login pop-up with "Not now", nudges on home, session, reflect, synapses, dashboard.
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const OUT = '/home/claude/shots/';
(async () => {
  const { start } = await import('./devserver.js'); const { srv } = await start(8792);
  const B = 'http://localhost:8792/';
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const errs = []; const watch = (p, t) => { p.on('pageerror', e => errs.push(t + ' ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(t + ' ' + m.text()); }); };
  const ctx = await b.newContext({ serviceWorkers: 'block',  viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const m = await ctx.newPage(); watch(m, 'M');
  await m.goto(B); await m.waitForTimeout(2500);
  // sign up without AI
  await m.click('#me'); await m.click('.sheetbox [data-act=signup]');
  await m.fill('#su-name', 'Ravi K'); await m.fill('#su-email', 'ravi@example.com'); await m.fill('#su-pass', 'cobalt-meadow-violin-tundra-zinc');
  await m.check('input[name=age]'); await m.check('input[name=agree]'); await m.click('form[data-form=signup] button.pri');
  await m.waitForSelector('.rcode', { timeout: 20000 }); await m.check('[data-f=codeack]'); await m.click('[data-act=codedone]'); await m.waitForTimeout(400);
  console.log('after signup sheet:', await m.textContent('#sheet-t'));
  await m.screenshot({ path: OUT + 'n-sheet-top.png' });
  await m.evaluate(() => document.querySelector('.sheetbox').scrollTop = 700); await m.waitForTimeout(200); await m.screenshot({ path: OUT + 'n-sheet-guide.png' });
  console.log('not-now visible:', await m.isVisible('[data-act=ainotnow]'));
  await m.click('[data-act=ainotnow]'); await m.waitForTimeout(500);
  console.log('toast:', await m.textContent('#toast'));
  await m.screenshot({ path: OUT + 'n-home.png' });
  // take a topic -> starter brief nudge
  await m.click('button.fire'); await m.waitForTimeout(2600); await m.click('[data-act=take]'); await m.waitForTimeout(800);
  await m.evaluate(() => document.querySelector('.brief').scrollIntoView()); await m.waitForTimeout(200); await m.screenshot({ path: OUT + 'n-session.png' });
  console.log('session nudges:', await m.$$eval('.nudge', x => x.length));
  await m.goto(B + '#reflect'); await m.waitForTimeout(600); console.log('reflect nudges:', await m.$$eval('.nudge', x => x.length)); await m.screenshot({ path: OUT + 'n-reflect.png', fullPage: true });
  await m.goto(B + '#dashboard'); await m.waitForTimeout(600); console.log('dashboard ai move:', !!(await m.$('.aimove'))); await m.screenshot({ path: OUT + 'n-dash.png', fullPage: true });
  // sign out, sign in again -> pop-up appears again
  await m.goto(B + '#settings'); await m.waitForTimeout(400); await m.click('[data-act=logout]'); await m.waitForTimeout(800);
  await m.click('#me'); await m.fill('#si-email', 'ravi@example.com'); await m.fill('#si-pass', 'cobalt-meadow-violin-tundra-zinc'); await m.click('form[data-form=signin] button.pri'); await m.waitForTimeout(3000);
  console.log('after login sheet:', await m.isVisible('#sheet') ? await m.textContent('#sheet-t') : 'none');
  // nudge opens the same sheet; turning tips off quietens nudges
  await m.click('[data-act=ainotnow]'); await m.goto(B + '#session'); await m.waitForTimeout(400);
  await m.click('.nudge [data-act=aiopen]'); await m.waitForTimeout(300); console.log('nudge opens sheet:', await m.textContent('#sheet-t'));
  await m.click('[data-act=ainotnow]');
  await m.goto(B + '#settings/prefs'); await m.waitForTimeout(400); await m.uncheck('[data-f=set-aitips]'); await m.goto(B + '#session'); await m.waitForTimeout(400);
  console.log('with tips off, nudges:', await m.$$eval('.nudge', x => x.length), '| quiet link:', !!(await m.$('.lnkbtn[data-act=aiopen]')));
  // desktop look at the sheet
  const d = await (await b.newContext({ serviceWorkers: 'block',  viewport: { width: 1280, height: 860 } })).newPage(); watch(d, 'D');
  await d.goto(B); await d.waitForTimeout(1500); await d.evaluate(() => { location.hash = 'settings/ai'; }); await d.waitForTimeout(800); await d.screenshot({ path: OUT + 'n-d-settings-ai.png', fullPage: false });
  console.log('ERRORS:', errs.join('\n') || 'none'); await b.close(); srv.close();
})().catch(e => { console.error('FAILED', e); process.exit(1); });
