/* Summer break (2.16.0): the story at the halfway round, rest for the player, the factory shutdown for one race, older saves from the next season. */
const { chromium } = require('playwright');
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
      const play = n => { for (let i = 0; i < n; i++) { const ci = S.cal[S.round], R = runRace2(S, ci, qualiGrid2(S, ci), {}); let fl = null; R.cars.forEach(f => { if (!f.dnf && f.best < 900 && (!fl || f.best < fl.best)) fl = f; }); R.fl = { di: fl.di, t: fl.best }; finishRace(S, { ci: R.ci, c: R.c, fl: R.fl, cls: R.cls.map(f => ({ car: { d: f.d, di: f.di, isP: f.isP, grid: f.grid, dnf: f.dnf }, pos: f.pos, dnf: !!f.dnf })) }, 4); } };
      seedRnd(11); S = newProCareer('Brk', 'pace', 7, 'f1');
      ck('a new career has the break from its first season, with the start order saved', brkOn(S) && S.brk.from === S.season && S.brkRank0 && S.brkRank0.o.length === S.teams.length, S.brk);
      const H = brkHalf(S); play(H - 1);
      ck('no break story before the halfway round', !S.news.some(n => n.kick === 'SUMMER BREAK'));
      const pl = progressionPlayer(S); pl.mind.fatigue = 40; play(1);
      const st = S.news.filter(n => n.kick === 'SUMMER BREAK' && n.s === S.season);
      ck('one break story at the halfway round', st.length === 1 && st[0].r === H, st.length);
      ck('it gives your car rank, the allowance and your target', st[0] && /Your .* car is #\d+ \(#\d+ at the start\)/.test(st[0].sub) && /allowance for the second half: \d+%/.test(st[0].sub) && /Target P\d+, you are P\d+/.test(st[0].sub), st[0] && st[0].sub);
      ck('you rest: fatigue back to zero', progressionPlayer(S).mind.fatigue === 0, progressionPlayer(S).mind.fatigue);
      const snap = () => JSON.stringify({ d: S.teams.map(t => [t.dev.prog, t.dev.next, t.car.aero, t.car.chassis, t.car.engine, t.car.rel]), m: S.mfr && Object.values(S.mfr.m).map(m => m.pu) });
      const a = snap(); play(1); const b = snap();
      ck('the race after the break moves no project, part or power unit', a === b);
      ck('the rates are back after the shutdown', DEV.rate > 0 && MFR.roundK > 0 && (typeof LEAD === 'undefined' || LEAD.rate > 0));
      play(1); ck('development resumes the race after', snap() !== b);
      play(seasonRounds(S) - S.round); ck('still one story at the end of the season', S.news.filter(n => n.kick === 'SUMMER BREAK' && n.s === S.season).length === 1);
      const pt = S.drivers[S.pi].team; endSeason(S); startNewSeason(S, pt, 1, null, {});
      ck('the new season saves its start order', S.brkRank0.s === S.season);
      /* an older save mid-season: from the next season */
      const o = JSON.parse(JSON.stringify(S)); delete o.brk; o.round = 3; const g = migrate(o);
      ck('an older save mid-season gets the break next season', g.brk.from === g.season + 1 && !brkOn(g));
      const o0 = JSON.parse(JSON.stringify(S)); delete o0.brk; delete o0.brkRank0; o0.round = 0; const g0 = migrate(o0);
      ck('an older save before its first race gets it now', g0.brk.from === g0.season && g0.brkRank0 && g0.brkRank0.s === g0.season);
      return rows;
    });
    rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + String(JSON.stringify(r.d)).slice(0, 700))));
    console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
