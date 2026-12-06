const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(); const errs=[];
  p.on('pageerror', e => errs.push(e.message));
  await p.emulateMedia({ reducedMotion: 'reduce' });
  await p.route('**/fonts.g*/**', r => r.abort());
  await p.goto('file:///home/claude/omnivore/index.html'); await p.waitForFunction(() => !document.querySelector('#draw').disabled);
  await p.click('#draw'); const titles=[], cats=[];
  for (let i=0;i<215;i++){ const h=await p.waitForSelector('#reveal:not([hidden]) h2',{timeout:4000}); const t=await h.textContent(); titles.push(t);
    if (t.includes('every topic')) break; cats.push(await p.textContent('#reveal .tag'));
    await p.click('[data-act=pass]'); await p.waitForFunction(prev=>{const x=document.querySelector('#reveal:not([hidden]) h2');return x&&x.textContent!==prev},t,{timeout:4000}); }
  let rep=0; for(let i=1;i<cats.length;i++) if(cats[i]===cats[i-1]) rep++;
  console.log('drawn',cats.length,'unique',new Set(titles.filter(t=>!t.includes('every topic'))).size,'last',titles.at(-1),'back-to-back same cat',rep);
  console.log('first 12 cats:',cats.slice(0,12).join(' | '));
  console.log('errors',errs); await b.close();
})();
