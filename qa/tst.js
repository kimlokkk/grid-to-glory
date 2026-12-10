/* 2.18.0: pre-season testing (tst110.js): after the winter, three days at the first circuit; hash-based (no dice, same on reload);
   mileage teaches the engineers the car (zero on average, fades by round 4); stoppages feed the reliability log; news, timesheet, story pack. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage({ viewport: { width: 390, height: 900 } }); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready);
    const r = await pg.evaluate(() => {
      seedRnd(31); S = newProCareer('QA', 'pace', 7, 'f1'); closeModal();
      const race = () => { const ci = S.cal[S.round], R = runRace2(S, ci, qualiGrid2(S, ci), {}); let fl = null; R.cars.forEach(f => { if (!f.dnf && f.best < 900 && (!fl || f.best < fl.best)) fl = f; }); R.fl = { di: fl.di, t: fl.best }; finishRace(S, { ci: R.ci, c: R.c, fl: R.fl, cls: R.cls.map(f => ({ car: { d: f.d, di: f.di, isP: f.isP, grid: f.grid, dnf: f.dnf }, pos: f.pos, dnf: !!f.dnf })) }, 4); };
      const out = {}, t0 = S.tst && S.tst.r;
      out.first = !!t0 && t0.s === S.season && t0.rows.length === S.teams.length && S.tst.from === S.season && (S.news || []).some(n => n.k === 'test' && n.s === S.season);
      out.circuit = t0 && t0.ci === S.cal[0];
      /* same on reload, and the race dice are untouched */
      const keep = JSON.stringify(t0.rows); seedRnd(77); const a = rnd(); seedRnd(77); S.tst.r = null; tstRun(S); const b = rnd();
      out.same = JSON.stringify(S.tst.r.rows) === keep; out.dice = a === b;
      /* zero on average; fades */
      const bon = () => S.teams.map(t => tstSetBonus(S, t)); const b0 = bon();
      out.zero = Math.abs(b0.reduce((x, y) => x + y, 0) / b0.length) < 0.05 && b0.some(x => Math.abs(x) > 0.5);
      out.order = (() => { const most = S.tst.r.rows.slice().sort((x, y) => y.laps - x.laps)[0], least = S.tst.r.rows.slice().sort((x, y) => x.laps - y.laps)[0]; return tstSetBonus(S, S.teams[most.t]) > 0 && tstSetBonus(S, S.teams[least.t]) < 0; })();
      const tm = S.teams[S.tst.r.rows.slice().sort((x, y) => y.laps - x.laps)[0].t], d = S.drivers.find(x => x.team === tm.id);
      const keepK = TST.setK; TST.setK = 0; const e0 = setEng(S, tm, d, 'q'), a0 = setAcc(S, tm, d, 0); TST.setK = keepK; const e1 = setEng(S, tm, d, 'q'), a1 = setAcc(S, tm, d, 0);
      out.eng = { e0, e1, a0, a1, ok: e1 > e0 && a1 > a0 };
      /* stoppages in the reliability log */
      out.log = S.tst.r.rows.every(x => { const L = S.relLog && S.relLog.t[x.t]; return L && L[L.length - 1] === Math.min(2, x.fails); });
      /* new rules: more trouble (same hash, higher rate) */
      const f0 = S.tst.r.rows.reduce((x, y) => x + y.fails, 0); const rl = S.regLast; S.regLast = { season: S.season, kind: 'major' }; S.tst.r = null; S.relLog = { t: {} }; tstRun(S);
      out.major = { f0, f1: S.tst.r.rows.reduce((x, y) => x + y.fails, 0), maj: S.tst.r.major }; S.regLast = rl; S.tst.r = null; S.relLog = { t: {} }; tstRun(S);
      /* story pack at round 0 only, and not in the season review */
      out.pack = /## PRE-SEASON TESTING/.test(storyPackText('latest')); out.strip0 = /tst-strip/.test(tstStripHTML()) && /tst-strip/.test(hUtama());
      for (let i = 0; i < 4; i++) race();
      out.fade = S.teams.every(t => tstSetBonus(S, t) === 0) && !/## PRE-SEASON TESTING/.test(storyPackText('latest'));
      out.review = !/## PRE-SEASON TESTING/.test(storyPackText('review')); out.strip4 = tstStripHTML() === '';
      while (S.round < seasonRounds(S)) race(); endSeason(S); startNewSeason(S, S.drivers[S.pi].team, 1, null, {});
      out.next = S.tst.r && S.tst.r.s === S.season && S.round === 0;
      /* an older save in mid-season: testing from its next season */
      const o = JSON.parse(JSON.stringify(S)); delete o.tst; o.round = 5; const g = migrate(o); out.old = g.tst && g.tst.from === g.season + 1 && !tstOn(g);
      const k2 = TST.off; TST.off = true; out.off = tstSetBonus(S, S.teams[0]) === 0 && !tstOn(S); TST.off = k2;
      return out;
    });
    /* the news opens the timesheet; no sideways scroll */
    const ui = await pg.evaluate(() => { const n = (S.news || []).filter(x => x.k === 'test' && x.s === S.season)[0]; A['nw-open']({ v: n.id }); const m = document.querySelector('#modal .tst-art'); return { open: !!m, rows: m ? m.querySelectorAll('.tst-ts tbody tr').length : 0, you: !!(m && m.querySelector('.tst-you')) }; });
    const sx = [];
    for (const w of [360, 1280]) { await pg.setViewportSize({ width: w, height: 900 }); await pg.waitForTimeout(120); sx.push(await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)); }
    ck('a new career tests at round 0 of its first season, every team, with news', r.first, r);
    ck('the test is at the first race\'s circuit', r.circuit, r);
    ck('the same test on a reload (hash, not dice), and the race dice are untouched', r.same && r.dice, r);
    ck('mileage moves the engineers\' setup: zero on average, more mileage +, less -', r.zero && r.order, r);
    ck('the engineers\' setup and the driver\'s feedback both use it', r.eng.ok, r.eng);
    ck('stoppages go into the reliability log (at most 2)', r.log, r);
    ck('new rules bring more stoppages', r.major.f1 > r.major.f0 && r.major.maj, r.major);
    ck('the story pack has the test at round 0', r.pack, r);
    ck('by round 4 the effect is gone and the pack drops the test; never in the season review', r.fade && r.review, r);
    ck('Home shows a testing strip before round 1 and drops it once racing starts', r.strip0 && r.strip4, r);
    ck('the next season tests again after the winter', r.next, r);
    ck('an older save in mid-season tests from its next season; TST.off switches it off', r.old && r.off, r);
    ck('the news opens the timesheet: every team and your team\'s summary', ui.open && ui.rows >= 10 && ui.you, ui);
    ck('no sideways scroll at 360 and 1280 px', sx.every(Boolean), sx);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 600))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
