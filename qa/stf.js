/* 3.0-a part 1 (stf114.js): staff ratings answer to results; former drivers join as rookie principals with a reputation. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage(); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready);
    const r = await pg.evaluate(() => {
      const out = {};
      seedRnd(17); S = newProCareer('QA', 'pace', 7, 'f1'); closeModal();
      out.fresh = S.stf && S.stf.from === S.season;
      const old = JSON.parse(JSON.stringify(S)); delete old.stf; stfMigrate(old, false); out.old = old.stf.from === S.season + 1;
      const race = () => { const ci = S.cal[S.round], R = runRace2(S, ci, qualiGrid2(S, ci), {}); let fl = null; R.cars.forEach(f => { if (!f.dnf && f.best < 900 && (!fl || f.best < fl.best)) fl = f; }); R.fl = { di: fl.di, t: fl.best }; finishRace(S, { ci: R.ci, c: R.c, fl: R.fl, cls: R.cls.map(f => ({ car: { d: f.d, di: f.di, isP: f.isP, grid: f.grid, dnf: f.dnf }, pos: f.pos, dnf: !!f.dnf })) }, 4); };
      for (let y = 0; y < 2; y++) { while (S.round < seasonRounds(S)) race(); endSeason(S); if (y === 1) { const sn = stfSeason(S); out.sum = { td: S.teams.reduce((a, t) => a + stfScore(sn, 'td', t.id), 0), tp: S.teams.reduce((a, t) => a + stfScore(sn, 'tp', t.id), 0) }; } startNewSeason(S, S.drivers[S.pi].team, 1, null, {}); }
      const logs = []; S.teams.forEach(t => [t.dev.tdp, t.dev.tp].forEach(p => (p && p.stfLog || []).forEach(x => logs.push(x.d))));
      out.logs = { n: logs.length, max: Math.max(...logs.map(Math.abs)) };
      out.prev = !!(S.stf.prev && S.stf.prev.end && S.stf.prev.end.length === S.teams.length) && S.stf.snap === null;
      if (typeof EXD !== 'undefined') EXD.on = false;   /* 2.88.0 weighs the reputation again (exd.js) */
      /* a famous former driver: a rookie rating, his titles become reputation */
      const p = { name: 'QA Legend', exd: { ns: 15, ti: 8, w: 120 } }, rr = stfRookie(S, p, { fb: 97, cons: 97 });
      out.rookie = { r: rr, screen: staffShow(rr), rep: p.rep, pot: p.pot, bonus: stfRep(S, p) };
      const q = { name: 'QA Journeyman', exd: { ns: 8, ti: 0, w: 2 } }; stfRookie(S, q, { fb: 72, cons: 74 }); out.rookie.rep2 = q.rep; out.rookie.bonus2 = stfRep(S, q);
      if (typeof EXD !== 'undefined') EXD.on = true;
      /* off: nothing moves */
      STF.off = true; seedRnd(17); S = newProCareer('QA', 'pace', 7, 'f1'); closeModal(); while (S.round < seasonRounds(S)) race(); endSeason(S); startNewSeason(S, S.drivers[S.pi].team, 1, null, {});
      out.off = S.teams.every(t => !(t.dev.tdp && t.dev.tdp.stfLog) && !(t.dev.tp && t.dev.tp.stfLog)); STF.off = false;
      return out;
    });
    ck('a new career has it from season 1; an old save from next season', r.fresh && r.old, r);
    ck('car ranks are zero-sum: the season\'s scores add up to zero for directors and for principals', Math.abs(r.sum.td) < 1e-9 && Math.abs(r.sum.tp) < 1e-9, r.sum);
    /* the count depends on who keeps his job over two winters (seeds 17-22 give 6 to 21; 2.44.1 moved the rules dice and seed 17 went 12 -> 6): the point is that nudges exist and stay small */
    ck('after a winter the people in charge carry a nudge, never more than 5 rating points', r.logs.n >= 4 && r.logs.max <= 5, r.logs);
    ck('the season snapshot is kept for the next regs concept and cleared', r.prev, r);
    ck('an eight-time champion joins as a rookie principal (about 70 on screen), not the best on the grid', r.rookie.screen >= 62 && r.rookie.screen <= 76, r.rookie);
    ck('his record becomes reputation: worth up to 12 points to a team choosing, far more than a journeyman\'s', r.rookie.rep >= 90 && r.rookie.bonus === 12 && r.rookie.bonus2 < 5, r.rookie);
    ck('with the feature off nothing is nudged', r.off, r);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 500))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
