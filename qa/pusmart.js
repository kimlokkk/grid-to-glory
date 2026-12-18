/* Smarter power unit choice (2.9.4): plans the rest of the calendar, saves fresh units for power tracks, penalties where passing is easy */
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
      seedRnd(21); S = newProCareer('Pus', 'pace', 7, 'f1');
      ck('power units are on in a new F1 career', puOn(S));
      const d = S.drivers.find((x, i) => i !== S.pi && x.team >= 0), ci = S.cal[S.round], P = puPool(S, d);
      const r0 = puPlan(S, d, ci); ck('the first race fits a new unit', r0 && r0.i === -1, r0);
      const easy = { pw: 0.5, ot: 0.3 }, hard = { pw: 0.5, ot: 0.9 };
      ck('a penalty costs more where passing is hard', pusPenCost(hard) > pusPenCost(easy) && pusPenCost(easy) > 0);
      const c = circuitFor(S, ci);
      ck('a worn unit costs more than a fresh one', pusRaceCost(c, 0.9, 5) > pusRaceCost(c, 0.1, 5));
      /* the plan is never worse than the old rule by its own costs */
      P.units = [{ w: 0.3, races: 2, f: 0 }, { w: 0.7, races: 4, f: 0 }, { w: 0.95, races: 5, f: 0 }]; S.round = 6;
      const life = puLife(S.teams[d.team]), lean = (hashS('pu|' + d.team) - 0.5) * 0.1, ci6 = S.cal[6], base = pusBase(P.units, circuitFor(S, ci6), lean), pick = puPlan(S, d, ci6);
      ck('the pick is at least as good as the old rule over the season', pusPlay(S, P.units, pick.i, 6, life, lean) <= pusPlay(S, P.units, base, 6, life, lean) + 1e-9, { pick, base });
      ck('a failed unit is never picked', (() => { P.units[0].f = 3; const p = puPlan(S, d, ci6); return p.i !== 0; })());
      d.pusOld = 1; const old = puPlan(S, d, ci6); delete d.pusOld; ck('the old rule is kept for tests', old && old.i === pusBase(P.units, circuitFor(S, ci6), lean), old);
      PUS.off = true; const off = puPlan(S, d, ci6); PUS.off = false; ck('switched off: the old rule', off.i === pusBase(P.units, circuitFor(S, ci6), lean));
      /* 2.18.0: the real failure risk (team reliability, engine heat) and what the driver stands to lose (from the player's S14 save: Galli) */
      { const t = S.teams[d.team], rel0 = t.car.rel, pts0 = d.pts, r0 = S.round;
        S.round = 10; d.pts = 0; t.car.rel = 90; const a1 = pusRisk(S, d); t.car.rel = 65; const a2 = pusRisk(S, d); d.pts = 150; const a3 = pusRisk(S, d);
        const e1 = (() => { t.car.rel = 90; const v = typeof relEff === 'function' ? relEff(S, t) : 90; t.car.rel = 65; return v; })(), e2 = typeof relEff === 'function' ? relEff(S, t) : 65;   /* 2.62: the race reads the power unit and the car (rel158) */
        ck('a less reliable car fails more often, and a driver with more points to lose prices a DNF higher', e2 < e1 && Math.abs(a2.k / a1.k - (100 - e2) / (100 - e1)) < 1e-9 && a3.stake > a2.stake * 2 && a3.stake <= PUS.stake[2], { a1, a2, a3 });
        const rr = rnd; let n = 0; rnd = () => { n++; return rr(); };
        P.units = [{ w: 1.12, races: 6, f: 0 }, { w: 0.935, races: 5, f: 0 }, { w: 0.28, races: 2, f: 3 }]; S.round = seasonRounds(S) - 8; t.car.rel = 70; d.pts = 12 * S.round;
        let pk, pk2; try { pk = puPlan(S, d, S.cal[S.round]); pk2 = puPlan(S, d, S.cal[S.round]); } finally { rnd = rr; }
        ck('a front-runner in an unreliable car does not run a unit past 100% wear to save a free one', pk && (pk.i < 0 || P.units[pk.i].w < 1), pk);
        ck('the choice uses no random numbers', n === 0 && pk.i === pk2.i, { n });
        PUS.risk = false; const legacy = pusRisk(S, d); PUS.risk = true; ck('PUS.risk off restores the flat risk', legacy === null);
        t.car.rel = rel0; d.pts = pts0; S.round = r0; }
      { const pk = storyPackText('season'); ck('the season story pack explains the power unit and research rules', /Power unit rule: /.test(pk) && /Research rule: /.test(pk)); }
      return rows;
    });
    for (const r of rows) console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d)));
    assert.deepEqual(rows.filter(r => !r.p).map(r => r.n), []);
    console.log('ERRS', errors); assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
