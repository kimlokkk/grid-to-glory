/* 2.33.0: tight tracks are hard to pass on (engine2 otHard / P2.otHi). */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage(); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready);
    const r = await pg.evaluate(() => {
      const o = { hard: [0.4, 0.6, 0.72, 0.88, 0.95].map(x => +otHard({ ot: x }).toFixed(2)), k: P2.otHi };
      const by = { hi: [], lo: [] };
      for (const sd of [1, 2]) { seedRnd(sd); S = newProCareer('QA', 'pace', 7, 'f1');
        S.cal.forEach(ci => { const c = CIRCUITS[ci]; if (c.ot < 0.85 && c.ot > 0.45) return; const R = runRace2(S, ci, qualiGrid2(S, ci), {}); (c.ot >= 0.85 ? by.hi : by.lo).push(R.nClean); }); }
      const m = a => a.reduce((x, y) => x + y, 0) / a.length; o.hi = m(by.hi); o.lo = m(by.lo); return o;
    });
    ck('otHard: 0 up to ot 0.6, full at 0.95; extra penalty on', JSON.stringify(r.hard) === JSON.stringify([0, 0, 0.34, 0.8, 1]) && r.k > 0, r);
    ck('tight tracks (ot 0.85+) see well under half the clean passes of open ones (ot 0.4)', r.hi < r.lo * 0.45, r);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 500))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
