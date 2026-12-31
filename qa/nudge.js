const { chromium } = require('playwright');
const { assert, chooseStyle } = require('./flow');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 390, height: 844 } }); const errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(require('url').pathToFileURL(require('path').resolve(__dirname, '../index.html')).href); await pg.waitForTimeout(300);
  await pg.click('[data-act=new]'); await pg.fill('#w8l', 'Lokman'); await pg.click('[data-act=w8-next]'); await pg.click('[data-act=w8-next]'); await pg.click('[data-act=d-team][data-v="8"]'); await pg.click('[data-act=w8-next]');
  await pg.evaluate("A['career-mode']({v:'classic'}); A['new-go']()"); await pg.waitForTimeout(300); await chooseStyle(pg);
  await pg.evaluate("S.xp=0; UI.screen='hub'; UI.tab='utama'; render()");
  /* the home page's XP tile (2.x home redesign) replaced the old banner: it pulses and says "Ready to train" when XP buys a point */
  console.log('nudge xp0:', await pg.evaluate("document.body.innerText.indexOf('Ready to train')>=0"));
  assert.equal(await pg.locator('.hp-stat.pulse[data-act=tab][data-v=aku]').count(), 0);
  await pg.evaluate("S.xp=60; render()");
  console.log('nudge xp60:', await pg.evaluate("document.body.innerText.indexOf('Ready to train')>=0"));
  assert.equal(await pg.locator('.hp-stat.pulse[data-act=tab][data-v=aku]').count(), 1, 'the XP tile calls for training');
  await pg.screenshot({ path: 'nudge.png' });
  await pg.click('.hp-stat[data-act=tab][data-v=aku]'); await pg.waitForTimeout(200);
  console.log('tab after click:', await pg.evaluate("UI.tab"));
  assert.equal(await pg.evaluate('UI.tab'), 'aku');
  await pg.evaluate("A.menu()"); await pg.waitForTimeout(200);
  await pg.click('[data-act=new]'); await pg.waitForTimeout(200);
  await pg.fill('#w8l', 'Baru'); await pg.click('[data-act=w8-next]'); await pg.click('[data-act=w8-next]'); await pg.click('[data-act=d-team][data-v="8"]'); await pg.click('[data-act=w8-next]');
  console.log('has go:', await pg.evaluate("!!document.querySelector('[data-act=new-go]')"), 'sure:', await pg.evaluate("!!document.querySelector('[data-act=w8-sure]')"));
  /* 3.13.0: with a free slot a new career replaces nothing, so it does not ask; with all four used it still does */
  assert.equal(await pg.locator('[data-act=w8-sure]').count(), 0, 'a free slot: nothing to confirm');
  await pg.evaluate("STORE.have = { 1: 1, 2: 1, 3: 1, 4: 1 }; render()");
  assert.equal(await pg.locator('[data-act=new-go]').count(), 0, 'replacement requires confirmation');
  assert.equal(await pg.locator('[data-act=w8-sure]').count(), 1);
  console.log('ERRS', JSON.stringify(errs)); await b.close();
})();
