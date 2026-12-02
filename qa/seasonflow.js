/* Season end flow (2.6.23): review, back to Home with a Start season card, the winter (offers) only when tapped; survives a reload. */
const { chromium } = require('playwright');
const { assert } = require('./flow');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [];
  try {
    const pg = await browser.newPage({ viewport: { width: 390, height: 844 } });
    pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready);
    let rows = await pg.evaluate(() => {
      const rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
      const race = () => { const ci = S.cal[S.round], R = runRace2(S, ci, qualiGrid2(S, ci), {}); let fl = null; R.cars.forEach(f => { if (!f.dnf && f.best < 900 && (!fl || f.best < fl.best)) fl = f; }); R.fl = { di: fl.di, t: fl.best }; finishRace(S, { ci: R.ci, c: R.c, fl: R.fl, cls: R.cls.map(f => ({ car: { d: f.d, di: f.di, isP: f.isP, grid: f.grid, dnf: f.dnf }, pos: f.pos, dnf: !!f.dnf })) }, 4); };
      seedRnd(4); S = newProCareer('Flow', 'pace', 7, 'f1'); if (A['onb-style']) A['onb-style']({ v: 'casual' }); closeModal();
      for (let i = 0; i < seasonRounds(S); i++) race(); UI.screen = 'hub'; UI.tab = 'utama'; save(); render();
      const s0 = S.season; A['season-end']();
      ck('the season results open the review first', UI.screen === 'review' && !S.lastSummary);
      A['rev-done']();
      ck('the review goes back to Home, the winter has not started', UI.screen === 'hub' && UI.tab === 'utama' && !S.lastSummary && S.season === s0 && !S.offers);
      ck('Home shows Start season with a link back to the review', !!document.querySelector('[data-act="season-start"]') && !!document.querySelector('[data-act="rev-open"]') && document.body.textContent.indexOf('Start season ' + (s0 + 1)) >= 0);
      A['rev-open'](); ck('the review can be opened again', UI.screen === 'review'); A['rev-done']();
      save(); return rows;
    });
    await pg.reload(); await pg.waitForFunction(() => STORE.ready);
    rows = rows.concat(await pg.evaluate(() => {
      const rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
      A['continue'](); ck('after a reload Home still waits on Start season', !!document.querySelector('[data-act="season-start"]') && !S.lastSummary);
      const s0 = S.season; A['season-start']();
      ck('Start season begins the winter (season closed, offers screen)', !!S.lastSummary && UI.screen === 'season' && S.season === s0, [UI.screen, !!S.lastSummary]);
      return rows;
    }));
    for (const r of rows) console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d)));
    assert.deepEqual(rows.filter(r => !r.p).map(r => r.n), []);
    console.log('ERRS', errors); assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
