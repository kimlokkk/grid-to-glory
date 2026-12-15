/* Season score (2.6.13): a power-unit grid penalty moves the expectation back (a quarter of a place per grid place really lost); a crash the stewards
   called a racing incident is excluded like a mechanical failure; a crash the stewards penalised still counts as zero. */
const { chromium } = require('playwright');
const { assert } = require('./flow');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [];
  try {
    const pg = await browser.newPage();
    pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready);
    const rows = await pg.evaluate(() => {
      const rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
      const fin = (R, edit) => { let fl = null; R.cars.forEach(f => { if (!f.dnf && f.best < 900 && (!fl || f.best < fl.best)) fl = f; }); R.fl = { di: fl.di, t: fl.best }; const o = { ci: R.ci, c: R.c, fl: R.fl, cls: R.cls.map(f => ({ car: { d: f.d, di: f.di, isP: f.isP, grid: f.grid, dnf: f.dnf, evalSpins: f.evalSpins, pen: f.pen }, pos: f.pos, dnf: !!f.dnf })) }; if (edit) edit(o); finishRace(S, o, 4); return progressionPlayer(S).evaluation.latest; };
      /* a power-unit penalty */
      /* 2.49: a race the player does not finish has no expectation to move, so take the first seed where he finishes */
      let ci, R, me, P;
      for (let k = 0; k < 8; k++) {
        seedRnd(3); S = newProCareer('Sts', 'pace', 7, 'f1'); me = S.drivers[S.pi];
        P = puPool(S, me); P.units = [0, 1, 2, 3].map(() => ({ w: 1.2, races: 6, f: 1 }));
        seedRnd(77 + k);   /* qualifying from its own seed: how many random numbers the new career used must not decide whether he qualifies last (then the penalty has no places to take) */
        ci = S.cal[S.round]; R = runRace2(S, ci, qualiGrid2(S, ci), {});
        if (!R.cls.find(f => f.isP).dnf) break;
      }
      let row = fin(R);
      const drop = S.puRun && S.puRun.cars[S.pi] ? S.puRun.cars[S.pi].drop : 0;
      ck('a power-unit penalty records the grid places really lost', drop > 0 && row.puDrop === drop, [drop, row.puDrop]);
      ck('and moves the expectation back by a quarter of a place for each', row.expAdj && Math.abs(row.expAdj - Math.min(S.drivers.length, row.snapshot.expected + EVALUATION.puK * drop)) < 0.01 && (row.dnf || Math.abs(row.performance - Math.max(0, Math.min(100, 50 + (row.expAdj - Math.max(1, row.pos)) * 6))) < 0.6), [row.snapshot.expected, row.expAdj, row.pos, row.performance]);
      /* a racing-incident crash */
      ci = S.cal[S.round]; R = runRace2(S, ci, qualiGrid2(S, ci), {});
      row = fin(R, o => { const x = o.cls.find(c => c.car.isP); x.dnf = true; x.car.dnf = 'Crash'; STW_LAST.R.stew = (STW_LAST.R.stew || []).concat([{ lap: 3, k: 'noaction', b: x.car.di, a: 0, txt: 'test' }]); });
      ck('a crash the stewards called a racing incident is excluded', /Racing incident/.test(row.excluded || ''), row.excluded);
      ci = S.cal[S.round]; R = runRace2(S, ci, qualiGrid2(S, ci), {});
      row = fin(R, o => { const x = o.cls.find(c => c.car.isP); x.dnf = true; x.car.dnf = 'Crash'; STW_LAST.R.stew = (STW_LAST.R.stew || []).concat([{ lap: 3, k: 'grid', b: x.car.di, a: 0, sec: 10, places: 5, txt: 'test' }]); });
      ck('a crash the stewards penalised still counts (performance 0)', !row.excluded && row.performance === 0, [row.excluded, row.performance]);
      ci = S.cal[S.round]; R = runRace2(S, ci, qualiGrid2(S, ci), {});
      row = fin(R, o => { const x = o.cls.find(c => c.car.isP); x.dnf = true; x.car.dnf = 'Crash'; STW_LAST.R.stew = (STW_LAST.R.stew || []).filter(e => e.b !== x.car.di && e.a !== x.car.di); });   /* no ruling of its own: clear any natural incident of this race */
      ck('a crash on his own (no stewards ruling) still counts', !row.excluded && row.performance === 0, row.excluded);
      return rows;
    });
    for (const r of rows) console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d)));
    assert.deepEqual(rows.filter(r => !r.p).map(r => r.n), []);
    console.log('ERRS', errors); assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
