/* 2.87.0 (src/aib189.js): the rivals' packages are built and fitted a race later, at your price; driver careers unchanged */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage(); pg.on('pageerror', e => errors.push(e.message)); await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready);
    const r = await pg.evaluate(() => {
      const o = {}, near = (a, b) => Math.abs(a - b) < 1e-9; render = function () { }; save = function () { };
      seedRnd(5); S = mgrNewCareer('QA Factory', 'eng'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]); mgrRace(S); closeModal();
      const me0 = prtTeam(S).id; let t = S.teams.find(x => x.id !== me0); const rk = devRank(S), tops = {}; PARTS.forEach(k => tops[k] = Math.max(...S.teams.map(x => x.car[k])));
      S.teams.forEach(x => { delete x.dev.fbq; if (x.id !== me0) { x.dev.prog = 0; x.dev.thN = 0; x.dev.banked = false; } });
      const round = (n, team, target) => { S.teams.forEach(x => { if (x.id !== me0 && x !== team) x.dev.prog = 0; }); if (team) { team.dev.prog = 1.7; team.dev.target = target; team.dev.next = 'aero'; } S.round = n - 1; const log = []; devInSeason(S, n, log); return log; };
      /* normal: nothing on the car, then it goes on after the next race */
      t.fin.cash = 500; const c0 = t.car.aero, m0 = t.fin.cash, l1 = round(5, t, rk[t.id]), q = t.dev.fbq && t.dev.fbq[0]; const paid = m0 - t.fin.cash;
      o.wait = !!q && q.at === 7 && near(t.car.aero, c0) && !l1.some(e => e.t === t.id && e.g != null) && !upgList(S, S.season).some(x => x[1] === t.id && x[0] >= 5); o.pack = /In the factory \(not on the car yet\).*R7/.test(upgText(S, t, S.season));
      const g = q.g, l2 = round(6, null); o.fit = near(t.car.aero, c0 + g) && !t.dev.fbq && l2.filter(e => e.t === t.id && e.g === g).length === 1 && upgList(S, S.season).filter(x => x[1] === t.id && x[0] === 7).length === 1;
      /* express: well short of the target, on the car at once, and dearer */
      const c1 = t.car.aero, m1 = t.fin.cash, l3 = round(8, t, rk[t.id] - 3), paid2 = m1 - t.fin.cash; o.exp = !t.dev.fbq && t.car.aero > c1 && l3.some(e => e.t === t.id && e.g != null) && upgList(S, S.season).some(x => x[1] === t.id && x[0] === 9);
      o.cost = [paid, paid2];
      /* your price: the same package with the change off costs a tenth less */
      const G = JSON.stringify(S), ti = t.id, buy = v => { S = JSON.parse(G); const x = S.teams[ti]; AIB.on = v; x.fin.cash = 500; seedRnd(1); round(10, x, rk[ti]); AIB.on = true; return 500 - x.fin.cash; }; const off = buy(false), on = buy(true); S = JSON.parse(G); t = S.teams[ti]; round(10, t, rk[ti]); o.price = [off, on, on / off];
      /* the winter puts the rest on the car; your own team is not touched */
      const c2 = t.car.aero, g2 = t.dev.fbq[0].g; aibDue(S, null, null); o.win = near(t.car.aero, c2 + g2) && !t.dev.fbq; o.mine = !aibOn(S, prtTeam(S));
      /* a whole season: no race sees a package the round after it was designed unless express; nothing is lost; the save survives */
      seedRnd(8); S = mgrNewCareer('QA Season', 'eng'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]); let seen = 0, bad = 0, max = 0; while (S.round < seasonRounds(S)) { mgrRace(S); closeModal(); if (S.round === 9) S = migrate(JSON.parse(JSON.stringify(S))); S.teams.forEach(x => (x.dev.fbq || []).forEach(z => { seen++; if (z.at !== S.round + 2 - 0 && z.at !== S.round + 1) bad++; max = Math.max(max, x.dev.fbq.length); })); }
      const L = upgList(S, S.season), ai = L.filter(x => x[1] !== prtTeam(S).id && x[0] > 0); o.season = { seen, bad, max, n: ai.length, late: ai.every(x => x[0] >= 2) }; A['mgr-winter']({}); closeModal(); o.empty = S.teams.every(x => !x.dev.fbq);
      /* a driver career: no factory for anyone */
      seedRnd(4); S = newProCareer('QA Driver', 'pace', 3); o.drv = S.teams.every(x => !aibOn(S, x)); return o;
    });
    ck('a rival\'s package waits a race: not on the car, in the news or logged', r.wait && r.pack, r); ck('it goes on after the next race, once, logged for the race it runs', r.fit, r);
    ck('express when well short of the target: next race, dearer', r.exp && r.cost[1] > r.cost[0] * 1.3, r); ck('they pay your price for two cars', Math.abs(r.price[2] - 1.1) < 0.02, r.price);
    ck('the winter fits what is left; your team is not touched', r.win && r.mine && r.empty, r); ck('a season: every wait is one race, one save and load on the way', r.season.seen > 10 && !r.season.bad && r.season.max <= 2 && r.season.n > 20 && r.season.late, r.season); ck('driver careers unchanged', r.drv, r);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 900))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + Math.max(7, rows.length)); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
