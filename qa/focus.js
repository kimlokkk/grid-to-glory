/* Form and Focus for every driver, Driver of the Day, former drivers as principals, staff 50-99 (2.7.0). */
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
    const rows = await pg.evaluate(() => {
      const rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
      const race = () => { const ci = S.cal[S.round], R = runRace2(S, ci, qualiGrid2(S, ci), {}); let fl = null; R.cars.forEach(f => { if (!f.dnf && f.best < 900 && (!fl || f.best < fl.best)) fl = f; }); R.fl = { di: fl.di, t: fl.best }; finishRace(S, { ci: R.ci, c: R.c, fl: R.fl, cls: R.cls.map(f => ({ car: { d: f.d, di: f.di, isP: f.isP, grid: f.grid, dnf: f.dnf, pen: f.pen }, pos: f.pos, dnf: !!f.dnf })) }, 4); };
      seedRnd(12); S = newProCareer('Foc', 'pace', 7, 'f1');
      ck('a new career has Form and Focus for everyone at once', focOn(S) && S.foc.from === S.season);
      const old = JSON.parse(JSON.stringify(S)); delete old.foc; old.round = 4; const M = migrate(old); ck('an older save in mid-season starts next season', M.foc.from === M.season + 1 && !focOn(M));
      const old0 = JSON.parse(JSON.stringify(S)); delete old0.foc; old0.round = 0; ck('an older save before the first race starts at once', focOn(migrate(old0)));
      let prev = S.drivers.map(d => foForm(S, d)), maxUp = 0, maxDown = 0;
      for (let i = 0; i < seasonRounds(S); i++) { race(); S.drivers.forEach((d, k) => { const ch = foForm(S, d) - prev[k]; maxUp = Math.max(maxUp, ch); maxDown = Math.min(maxDown, ch); }); prev = S.drivers.map(d => foForm(S, d)); }
      ck('one race moves form at most 15 up and 12 down', maxUp <= 15.01 && maxDown >= -12.01, [maxUp, maxDown]);
      const fs = S.drivers.map(d => foForm(S, d)); ck('form spreads across the grid (not everyone at 50)', Math.max(...fs) - Math.min(...fs) > 20, fs.map(Math.round));
      const ai = S.drivers.find((d, i) => i !== S.pi); ck('an AI driver\'s race-day focus follows the form', Math.abs(driverFocus(S, S.drivers.indexOf(ai)) - Math.round(clamp(foForm(S, ai) - foPressure(S, ai) * 0.3, 0, 100))) < 1e-9);
      ck('Driver of the Day is recorded every race', S.rr.filter(r => r.s === S.season).every(r => r.dotd && r.dotd.n));
      ck('the Story pack names the Driver of the Day', /Driver of the Day: /.test(storyPackText(S)));
      ck('focus 50 has no effect, the curve is steep only near the ends', foCurve(50) === 0 && Math.abs(0.2 * (foCurve(90) - foCurve(40))) < 0.108 && Math.abs(0.2 * foCurve(100) - 0.2) < 1e-9);
      const aw = awList(S), dc = {}; S.rr.filter(r => r.s === S.season).forEach(r => dc[r.dotd.n] = (dc[r.dotd.n] || 0) + 1);
      ck('the Fans\' Favourite award goes to the most Drivers of the Day', Math.max(...Object.values(dc)) < 2 || aw.some(a => a.k === 'dotd' && dc[a.who] === Math.max(...Object.values(dc))));
      endSeason(S); startNewSeason(S, S.drivers[S.pi].team, 2);
      const st = S.drivers.map(d => foForm(S, d)); ck('a new season starts from the carry-over, between 35 and 65', st.every(f => f >= 34.99 && f <= 65.01) && Math.max(...st) - Math.min(...st) > 5, st.map(Math.round));
      ck('staff ratings show on the 50-99 scale', staffShow(0) === 50 && staffShow(100) === 99 && staffShow(50) === 75);
      let pots = []; for (let i = 0; i < 400; i++) pots.push(stPot(S)); const pm = pots.reduce((a, x) => a + x, 0) / pots.length;
      ck('new principals and directors are stronger (potential about 60 inside, 79 on screen)', pm > 57 && pm < 64 && Math.min(...pots) >= 20, pm);
      if (typeof EXD !== 'undefined') EXD.on = false;   /* 2.88.0 has its own test (exd.js): here the rules underneath */
      const N = S.season + 1; S.retired = S.retired || []; S.retired.push({ name: 'Test Veteran', nat: 'GB', age: 39, exitSeason: S.season, league: 'f1', cs: { starts: 180, wins: 30, titles: 2 }, sh: [1, 2, 3, 4, 5, 6, 7].map(k => ({ s: k, league: 'f1', t: S.teams[2].short })), fb: 85, cons: 88, pace: 85, race: 84, wet: 80, tyre: 86 });
      let got = []; for (let k = 0; k < 4 && !got.length; k++) { S.retired[S.retired.length - 1].name = 'Test Veteran ' + k; got = exTPJoin(S, N).filter(p => /^Test Veteran/.test(p.name)); }
      ck('a retired F1 driver can join the principal pool, with his record', got.length && got[0].exd && got[0].exd.w === 30 && got[0].exTeam === S.teams[2].id && leadPool(S).tp.indexOf(got[0]) >= 0, got[0] && got[0].exd);
      ck('and only once', exTPJoin(S, N).every(p => p !== got[0]));
      const ex = got[0]; ck('ties to the old team: +3 a season, at most 20', ex.exBond[S.teams[2].id] === 20 && ex.exTeam === S.teams[2].id, ex.exBond);
      if (typeof stfOn === 'function' && stfOn(S, N)) ck('2.22.0: he starts as a rookie principal (20-50 inside, about 60-75 on screen); his 30 wins and 2 titles become reputation', leadRating('tp', ex.skill) >= 20 && leadRating('tp', ex.skill) <= 50 && ex.rookie === 1 && stfRep(S, ex) > 5, [leadRating('tp', ex.skill), stfRep(S, ex)]);
      else ck('experience lifts the rating (7 F1 seasons, 30 wins, 2 titles, good feedback)', leadRating('tp', ex.skill) >= 55, leadRating('tp', ex.skill));
      ck('the principal dossier shows the racing career, season by season', /Racing career/.test(exTPCareerHTML(ex)) && (exTPCareerHTML(ex).match(/<tr><td>S/g) || []).length === 7);
      let mine = 0, tries = 20; for (let k = 0; k < tries; k++) { seedRnd(500 + k); const other = Object.assign({}, ex, { name: 'Other ' + k, exd: null, exBond: null, exTeam: null, skill: leadMul('tp', leadRating('tp', ex.skill) + 6) }); const pool = [{ p: ex, from: ex.exTeam }, { p: other, from: -1 }]; pool.forEach(c => delete c.done); const open = {}; open[S.teams[2].id] = 1; const rk = {}; S.teams.forEach((t, i) => rk[t.id] = i + 1); const res = leadFill(S, N, 'tp', pool, open, rk); if (res[0] && res[0].c.p === ex) mine++; }
      { const N2 = S.season + 1; S.retired.push({ name: 'Old Champ', nat: 'DE', age: 36, exitSeason: S.season - 4, league: 'f1', cs: { starts: 196, wins: 47, titles: 3 }, sh: [{ s: 1, league: 'f1', t: S.teams[0].short, pos: 1, wins: 10 }], fb: 60, cons: 90, pace: 88, race: 85, wet: 84, tyre: 86 });
        const S0 = JSON.parse(JSON.stringify(S.foc)); delete S.foc.backDone; let g2 = []; for (let k = 0; k < 6 && !g2.some(p => p.exd.st === 196); k++) { delete S.foc.backDone; S.retired[S.retired.length - 1].name = 'Old Champ ' + k; g2 = exTPJoin(S, N2); }
        const oc = g2.find(p => p.exd.st === 196);
        ck('the first winter gives a driver who retired before the feature one chance, counting his career starts as seasons', oc && oc.exd.ns >= 9, oc && oc.exd);
        S.retired.push({ name: 'Too Late', nat: 'DE', age: 36, exitSeason: S.season - 4, league: 'f1', cs: { starts: 300, wins: 60, titles: 4 }, sh: [] });
        ck('after that first winter only recent retirees can return', exTPJoin(S, N2 + 1).every(p => p.name !== 'Too Late')); S.foc = Object.assign(S0, { backDone: S.foc.backDone }); }
      { const vet = { name: 'Peak Test', age: 38, pace: 84, race: 80, cons: 90, wet: 78, tyre: 82 };
        ck('a principal\'s style comes from the driver at his peak, not the veteran (fast when young, calm when old)', typeOf(vet) === 'calc' && exTPPeakType(vet) === 'speed', [typeOf(vet), exTPPeakType(vet)]);
        let bold = 0; for (let k = 0; k < 200; k++) { if (exTPStyle(Object.assign({}, vet, { name: 'Peak ' + k })) === 2) bold++; }
        ck('mostly bold from raw speed, with room for personality (about 70-80%)', bold > 120 && bold < 175, bold); }
      ck('his old team usually picks him over a slightly better outsider', mine >= 14, mine + ' of ' + tries);
      return rows;
    });
    for (const r of rows) console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d)));
    assert.deepEqual(rows.filter(r => !r.p).map(r => r.n), []);
    console.log('ERRS', errors); assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
