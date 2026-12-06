/* Smarter AI pit calls (2.9.2): strategist quality from the principal, the SC/VSC reach check, the AI's SC margin, the player untouched */
const { chromium } = require('playwright');
const { assert } = require('./flow');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [];
  try {
    const pg = await browser.newPage({ viewport: { width: 390, height: 844 } });
    pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForTimeout(500);
    const rows = await pg.evaluate(() => {
      const rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
      seedRnd(11); S = newProCareer('Aip', 'pace', 7, 'f1');
      const ci = S.cal[S.round], R = makeRace2(S, ci, qualiGrid2(S, ci), { weather: { type: 'kering', start: 999, end: 999, int: 0 } });
      const ai = R.cars.filter(f => !f.isP), me = R.cars.find(f => f.isP);
      ck('every AI car has a strategist quality and a planning noise below the old one', ai.every(f => f.aipQ >= 0 && f.aipQ <= 1 && f.nzK > 0 && f.nzK < 1), ai.map(f => f.nzK));
      ck('a better principal plans with less noise', (() => { const a = ai.slice().sort((x, y) => x.aipQ - y.aipQ); return a[0].nzK >= a[a.length - 1].nzK; })());
      ck('the player\'s car is left alone', me && me.nzK == null && me.aipQ == null);
      const f = ai[0]; R.sc = 'VSC'; f.s = 3.05; f.lap = 4; f.pA = R.c.base * 1.4; R.scT = R.c.base * 0.3;
      ck('a VSC ending before the pit entry is not a cheap stop', !aipReach(R, f) && scEval(R, f, R.L - f.lap + 1) === null);
      f.s = 3.9; R.scT = R.c.base * 2;
      ck('a car near the pit entry under a long SC can stop cheaply', aipReach(R, f));
      R.sc = 0; ck('no SC: not a cheap stop', !aipReach(R, f));
      f.aipOld = 1; R.sc = 'SC'; f.s = 3.05; R.scT = 1; ck('the old logic (tests) skips the reach check', aipReach(R, f)); delete f.aipOld;
      AIP.off = true; const R2 = makeRace2(S, ci, qualiGrid2(S, ci), {}); ck('switched off: no strategist settings', R2.cars.every(x => x.nzK == null)); AIP.off = false;
      let ok = true; try { for (let i = 0; i < 2; i++) { const R3 = runRace2(S, ci, qualiGrid2(S, ci), { weather: { type: 'hujan', start: 6, end: 13, int: 0.7 } }); if (!R3.done) ok = false; } } catch (e) { ok = String(e); }
      ck('wet races run to the end', ok === true, ok);
      return rows;
    });
    for (const r of rows) console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d)));
    assert.deepEqual(rows.filter(r => !r.p).map(r => r.n), []);
    console.log('ERRS', errors); assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
