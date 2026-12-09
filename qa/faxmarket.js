/* 2.16.8: eligible free agents stand in the season's F1 market with the reserves. One a team signs is a reserve until the winter, then on
   the grid with the comeback news; the others go back to the departed list unchanged. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage(); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForTimeout(400);
    const r = await pg.evaluate(() => {
      const race = () => { const ci = S.cal[S.round], R = runRace2(S, ci, qualiGrid2(S, ci), {}); let fl = null; R.cars.forEach(f => { if (!f.dnf && f.best < 900 && (!fl || f.best < fl.best)) fl = f; }); R.fl = { di: fl.di, t: fl.best }; finishRace(S, { ci: R.ci, c: R.c, fl: R.fl, cls: R.cls.map(f => ({ car: { d: f.d, di: f.di, isP: f.isP, grid: f.grid, dnf: f.dnf, pen: f.pen }, pos: f.pos, dnf: !!f.dnf })) }, 4); };
      const out = { on: null };
      seedRnd(3); S = newProCareer('Fx', 'pace', 7, 'f1'); out.on = faxOn(S);
      /* play until a winter leaves free agents behind, then into the next season's end */
      let fas = [];
      for (let y = 0; y < 6 && !fas.length; y++) {
        for (let i = 0; i < seasonRounds(S); i++) race();
        endSeason(S); startNewSeason(S, S.drivers[S.pi].team, 2);
        fas = (S.retired || []).filter(x => faKind(S, x) === 'fa');
      }
      out.found = fas.length;
      if (!fas.length) return out;
      for (let i = 0; i < seasonRounds(S); i++) race();
      endSeason(S);
      fas = (S.retired || []).filter(x => faKind(S, x) === 'fa' && x.age + 1 < AGEING.retireAt);
      const star = fas[0], snap = JSON.stringify(fas.slice(1).map(x => [x.uid, x.exitReason, x.exitSeason, x.team])), v = worldView(S, 'f1');
      /* the market: one free agent made as good as the best on the grid, by the market's own ranking */
      const top = Math.max(...S.drivers.filter(d => d.uid !== S.playerUid).map(d => rating(d))), r0 = rating;
      rating = function (d) { return d && d.uid === star.uid ? top + 1 : r0(d); };
      let deals = [];
      try {
        S.offers = S.offers || []; marketOpen(S); const w = S.market8.window; w.signed = null;
        for (let k = 0; k < 3; k++) marketAdvance(S, true);
        deals = (w.aiDeals || []).filter(x => x.league === 'f1').map(x => x.uid);
      } finally { rating = r0; }
      out.signed = deals.indexOf(star.uid) >= 0;
      out.reserve = v.reserves.indexOf(star) >= 0 && star.exitReason == null && !S.retired.some(x => x.uid === star.uid) && (S.faSigned || []).indexOf(star.uid) >= 0;
      const rest = fas.slice(1).filter(x => deals.indexOf(x.uid) < 0);
      out.restBack = rest.every(x => S.retired.indexOf(x) >= 0 && v.reserves.indexOf(x) < 0 && x.exitReason) && JSON.stringify(fas.slice(1).filter(x => deals.indexOf(x.uid) < 0).map(x => [x.uid, x.exitReason, x.exitSeason, x.team])) === JSON.stringify(JSON.parse(snap).filter(a => deals.indexOf(a[0]) < 0));
      /* the winter: on the grid, the news, nobody twice */
      startNewSeason(S, S.drivers[S.pi].team, 2);
      out.grid = S.drivers.some(d => d.uid === star.uid);
      out.news = (S.news || []).some(n => n.head && n.head.indexOf(star.name + ' is back in F1') === 0);
      const live = new Set(worldPeople(S).concat(S.drivers, S.reserves || []).map(d => d.uid));
      out.clean = !(S.retired || []).some(x => live.has(x.uid)) && new Set(S.drivers.map(d => d.uid)).size === S.drivers.length;
      out.name = star.name;
      /* an older save mid-season: from its next season */
      const o = JSON.parse(JSON.stringify(S)); delete o.fax; o.round = 3; const g = migrate(o); out.old = g.fax.from === g.season + 1 && !faxOn(g);
      return out;
    });
    ck('a new career has it from the start', r.on, r);
    ck('free agents exist to test with', r.found > 0, r);
    ck('a free agent as good as the best is signed in the season\'s market', r.signed, r);
    ck('he waits as a reserve until the winter, no longer on the departed list, marked for the news', r.reserve, r);
    ck('free agents nobody signed go back to the departed list as they were', r.restBack, r);
    ck('at the winter he is on the grid', r.grid, r);
    ck('and the news says he is back in F1', r.news, r);
    ck('nobody is both on the grid and departed, no duplicates', r.clean, r);
    ck('an older save mid-season gets it from its next season', r.old, r);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 600))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
