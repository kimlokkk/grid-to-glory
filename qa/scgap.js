/* 2.16.6-2.16.7: the safety car delta (gaps kept until a car crosses the line or leaves the pits), then every car closes up to the 0.8 s queue, including one that rejoined 0.8-1.5 s back after a stop. */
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
        /* delta phase: before anyone reaches the line, no car closes up */
        const gap0 = live.slice(1).map((f, i) => (live[i].s - f.s)), ld = scLeader(R), ln = Math.floor(ld.s), dq = { moved: 0, early: 0, ticks: 0 };
        while (!R.done && R.sc === 'SC' && Math.floor(scLeader(R).s) === ln && dq.ticks < 400) {
          tick2(R); dq.ticks++;
          live.forEach((f, i) => { if (i && !(f.hold > 0) && !(live[i - 1].hold > 0) && !scQueued(R, f) && f.pA < R.c.base * P2.scSpeed - 0.01) dq.early++; });
        }
        dq.lead = !scQueued(R, scLeader(R)) ? 'no' : 'yes';
        res.push({ delta: dq });
        const t0 = R.t; while (R.t - t0 < R.c.base * P2.scSpeed * 3 && !R.done && R.sc === 'SC') tick2(R);
        /* a car that pits just now leaves a hole for a moment: measure once nobody is in the pit lane and the queue had 150 s (about a lap behind the safety car; 2.49: a train of cars rejoining 20 s back after a double stack needs more than 90 s) to close it, one car after another */
        let t1 = R.t, k = 0; while (k++ < 5000 && !R.done && R.sc === 'SC' && (R.t - t1 < 150 || R.cars.some(f => !f.dnf && !f.fin && f.hold > 0))) { if (R.cars.some(f => !f.dnf && !f.fin && f.hold > 0)) t1 = R.t; tick2(R); }
        /* the gap by position on the road, between neighbours (none of them in the pit lane) */
        const all = R.cars.filter(f => !f.dnf && !f.fin).sort((a, b) => b.s - a.s), g = [];
        for (let i = 1; i < all.length; i++) { const a = all[i - 1], f = all[i]; if (a.hold > 0 || f.hold > 0) continue; const d = (a.s - f.s) * a.pA; if (d < 30) g.push(d); }
        res[res.length - 1] = Object.assign(res[res.length - 1], { sd, max: Math.max(...g), min: Math.min(...g), n: g.length });
      }
      return res;
    });
    ck('safety car delta: no car speeds up to close the gap before it crosses the line or leaves the pits', r.every(x => x.delta.early === 0 && x.delta.ticks > 0), r.map(x => x.delta));
    ck('the safety car picks up the leader at the line', r.every(x => x.delta.lead === 'yes'), r.map(x => x.delta));
    ck('after three laps behind the safety car no gap is above 0.85 s', r.every(x => x.max <= 0.85), r);
    ck('and none is below the 0.8 s queue', r.every(x => x.min >= 0.79), r);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 600))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
