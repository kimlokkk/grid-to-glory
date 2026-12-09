/* 2.16.6: behind the safety car every car closes up to the 0.8 s queue, including one that rejoined 0.8-1.5 s back after a stop. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage(); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForTimeout(400);
    const r = await pg.evaluate(() => {
      const res = [];
      for (let sd = 1; sd <= 6; sd++) {
        seedRnd(sd); S = newProCareer('Sc', 'pace', 7, 'f1'); const ci = S.cal[0], R = makeRace2(S, ci, qualiGrid2(S, ci), {}); R.cars.forEach(f => engineerLap(R, f));
        while (R.lap < 5 && !R.done) tick2(R);
        startSC(R, 'SC'); R.scT = 1e9;
        /* one car drops back 1.2 s, as after a stop */
        const live = R.cars.filter(f => !f.dnf && !f.fin && !(f.hold > 0)).sort((a, b) => b.s - a.s), v = live[5]; v.s -= 1.2 / v.pA;
        const t0 = R.t; while (R.t - t0 < R.c.base * P2.scSpeed * 3 && !R.done && R.sc === 'SC') tick2(R);
        /* a car that pits just now leaves a hole for a moment: measure once nobody is in the pit lane and the queue had 90 s (well under a lap behind the safety car) to close it, one car after another */
        let t1 = R.t, k = 0; while (k++ < 5000 && !R.done && R.sc === 'SC' && (R.t - t1 < 90 || R.cars.some(f => !f.dnf && !f.fin && f.hold > 0))) { if (R.cars.some(f => !f.dnf && !f.fin && f.hold > 0)) t1 = R.t; tick2(R); }
        /* the gap by position on the road, between neighbours (none of them in the pit lane) */
        const all = R.cars.filter(f => !f.dnf && !f.fin).sort((a, b) => b.s - a.s), g = [];
        for (let i = 1; i < all.length; i++) { const a = all[i - 1], f = all[i]; if (a.hold > 0 || f.hold > 0) continue; const d = (a.s - f.s) * a.pA; if (d < 30) g.push(d); }
        res.push({ sd, max: Math.max(...g), min: Math.min(...g), n: g.length });
      }
      return res;
    });
    ck('after three laps behind the safety car no gap is above 0.85 s', r.every(x => x.max <= 0.85), r);
    ck('and none is below the 0.8 s queue', r.every(x => x.min >= 0.79), r);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 600))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
