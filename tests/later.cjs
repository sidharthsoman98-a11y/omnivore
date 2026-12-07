// Read later: saving from the reveal card, the library list, and the topic coming back in later draws.
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
(async () => {
  const { start } = await import('./devserver.js');
  const { srv } = await start(8797);
  const B = 'http://localhost:8797/';
  const b = await chromium.launch();
  const ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 1280, height: 860 } });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.route('https://en.wikipedia.org/**', r => r.fulfill({ status: 404, headers: { 'access-control-allow-origin': '*' }, body: '{}' }));
  const act = (a, id) => p.evaluate(([a, id]) => { const x = document.createElement('button'); x.dataset.act = a; if (id) x.dataset.id = id; document.body.appendChild(x); x.click(); x.remove(); }, [a, id]);
  const shown = () => p.evaluate(() => { const b = document.querySelector('.reveal [data-act="take"]'); return b ? b.dataset.id : null; });
  const draw = async () => { await act('draw'); for (let i = 0; i < 40; i++) { await p.waitForTimeout(100); const s = await shown(); if (s) return s; } return null; };
  const store = () => p.evaluate(() => JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => { try { return JSON.parse(localStorage.getItem(k)).records; } catch (e) { return false; } }))));

  await p.goto(B); await p.waitForTimeout(1500);
  const first = await draw(); ok(!!first, 'a topic is drawn');
  ok(await p.$('.reveal [data-act="later"]') !== null, 'reveal card offers Read later');
  await p.evaluate(() => document.querySelector('.reveal [data-act="later"]').click());
  await p.waitForTimeout(600);
  let S = await store();
  ok(S && S.records[first] && S.records[first].state === 'later', 'topic is saved with state later');
  ok(S.meta.traits && S.meta.traits.bookmarker, 'trait unlocked on first save');
  let next = null; for (let i = 0; i < 40 && !next; i++) { await p.waitForTimeout(100); next = await shown(); }
  ok(next && next !== first, 'a different topic is shown straight after saving');

  // library shows the read-later list with its own actions
  await p.goto(B + '#library'); await p.waitForTimeout(500);
  await act('libst'); // no-op guard
  await p.evaluate(() => { const c = [...document.querySelectorAll('[data-act="libst"]')].find(x => x.dataset.v === 'later'); c && c.click(); });
  await p.waitForTimeout(300);
  const libText = await p.textContent('main');
  ok(/Read later/.test(libText) && (await p.$$('.list li')).length === 1, 'library has a Read later filter with the saved topic');
  await act('entry', first); await p.waitForTimeout(300);
  ok(await p.$('[data-act="unlater"]') !== null && await p.$('[data-act="takerec"]') !== null, 'entry offers Take now and Remove from read later');

  // it comes back: draw repeatedly (passing others) and expect it within a reasonable number of draws
  await p.goto(B + '#home'); await p.waitForTimeout(500);
  let back = -1;
  for (let i = 0; i < 60; i++) {
    const s = await draw(); if (s === first) { back = i; break; }
    await p.evaluate(() => document.querySelector('.reveal [data-act="pass"]').click()); await p.waitForTimeout(150);
  }
  ok(back >= 2, `saved topic does not return before the cool-down (came back on draw ${back + 1})`);
  ok(back > -1, 'saved topic comes back into the draw');
  const rev = await p.textContent('.reveal');
  ok(/From read later/.test(rev) && /stays saved/.test(rev), 'resurfaced card says it came from read later');
  // passing it keeps it saved, with a lower weight next time
  await p.evaluate(() => document.querySelector('.reveal [data-act="pass"]').click()); await p.waitForTimeout(600);
  S = await store();
  ok(S.records[first].state === 'later' && S.records[first].laterPasses === 1, 'passing a resurfaced topic keeps it in read later');

  // save from inside a session
  const t2 = await draw(); await p.evaluate(() => document.querySelector('.reveal [data-act="take"]').click()); await p.waitForTimeout(800);
  ok(await p.$('aside [data-act="later"]') !== null, 'session offers Save for later');
  await p.evaluate(() => document.querySelector('aside [data-act="later"]').click()); await p.waitForTimeout(600);
  S = await store();
  ok(S.records[t2].state === 'later' && !S.activeId, 'saving from a session moves the topic to read later and leaves the session');
  ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.join(' | ') : ''));
  await b.close(); srv.close();
})();
