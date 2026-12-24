/* 2.44.0: staff and operations facilities (src/ops139.js): builds, allowance, mentality, scouting, marketing, the screens. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage({ viewport: { width: 390, height: 844 } }); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready); await pg.evaluate(() => { P3.on = false; });   /* the older phone screens: they stand in when the 3.1 ones cannot be used (qa/p3p.js has the new ones) */
    const r = await pg.evaluate(() => {
      const o = {};
      seedRnd(44); S = mgrNewCareer('QA Ops', 'eng'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]); const t = offMyTeam(S); t.fin.fund = 70; t.fin.cash = 70; S.mgr.fbl = null; t.ops = null;
      const a = fblAllow(S, t);
      /* winter: ready at once, money from the fund and the shared allowance */
      o.w = opsStart(S, 'mkt') && t.ops.mkt === 1 && t.fin.fund === 70 - OPS.cost[1] && a.used === OPS.cost[1] && (S.news || []).some(n => /marketing/i.test(n.head || ''));
      /* in the season: a build counts down */
      mgrRace(S); const c0 = t.fin.cash; o.s = opsStart(S, 'men') && !!t.ops.q.men && t.ops.men === 0 && Math.abs(c0 - t.fin.cash - OPS.cost[1]) < 1e-9;
      o.dup = opsCan(S, t, 'men') === 'Being built';
      for (let i = 0; i < OPS.races[1] - 1; i++) mgrRace(S); o.wait = !!t.ops.q.men; mgrRace(S); o.done = !t.ops.q.men && t.ops.men === 1;
      o.over = (() => { const k = fblAllow(S, t); k.used = k.cap; const w = opsCan(S, t, 'sco'); k.used = 0; return w === 'Over this season\'s allowance'; })();
      /* marketing pays every race */
      const p0 = t.fin.spxBonus || 0; t.ops.mkt = 2; opsRace(S); const add = (t.fin.spxBonus || 0) - p0; o.mkt = spxOn(S) ? Math.abs(add - Math.round(spxSum(S, t) * OPS.mkt * 2 / seasonRounds(S) * 100) / 100) < 1e-9 && add > 0 : true;
      /* mentality: a fall is softer */
      const d = mhqMyDrivers(S, t)[0], fo = foState(S, d), res = { ci: S.cal[S.round], cls: [{ car: { d: d, di: S.drivers.indexOf(d) }, pos: 20, dnf: false }] };
      t.ops.men = 0; fo.f = 70; foAfterRace(S, res, null); const f0 = fo.f; t.ops.men = 3; fo.f = 70; foAfterRace(S, res, null); const f3 = fo.f;
      o.men = f0 < 70 && Math.abs((70 - f3) - (70 - f0) * (1 - 3 * OPS.men)) < 0.02; o.menV = [f0, f3];
      /* scouting: nothing at 0, a range at 1, exact at 3 */
      const y = drvMarket(S).find(x => x.age <= 25 && x.pot != null); t.ops.sco = 0; o.p0 = opsPot(S, y) === null; t.ops.sco = 1; const r1 = opsPot(S, y); t.ops.sco = 3; const r3 = opsPot(S, y);
      o.pot = !!r1 && r1.lo <= Math.round(y.pot) && r1.hi >= Math.round(y.pot) && r1.hi - r1.lo <= OPS.sco[1] && r3.x && r3.lo === Math.round(y.pot);
      t.ops.sco = 2; const mk = drvMarket(S), best = mk.filter(x => x.age <= 23 && x.pot != null).sort((a, b) => b.pot - a.pot)[0]; o.list = !best || mk.slice(0, 10).indexOf(best) >= 0;
      o.pure = (() => { seedRnd(9); opsPot(S, y); drvMarket(S); const x = rnd(); seedRnd(9); return rnd() === x; })();
      /* the screens */
      UI.screen = 'hub'; UI.mtab = 'staff'; render(); const h = document.getElementById('app').innerHTML; o.staff = /Operations/.test(h) && document.querySelectorAll('.ops-c').length === 3 && /Winter money/.test(h);
      UI.mtab = 'drv'; render(); o.drv = document.querySelectorAll('.ops-pot').length >= 1;
      /* winter: a build still running lands in the new season; the team keeps its buildings */
      t.ops.q.sco = { to: 3, left: 99, s: S.season }; while (S.round < seasonRounds(S)) mgrRace(S); endSeason(S); startNewSeason(S, null, null);
      o.next = offMyTeam(S) === t ? (opsOf(S, t), t.ops.sco === 3 && !t.ops.q.sco && t.ops.men === 3) : true;
      return o;
    });
    ck('a winter build is ready at once and uses the facility allowance', r.w, r);
    ck('a build in the season takes the money and counts down', r.s && r.wait && r.done, r);
    ck('one build at a time per building', r.dup, r);
    ck('the shared allowance stops a build', r.over, r);
    ck('marketing pays sponsor money every race', r.mkt, r);
    ck('mentality softens a fall in form', r.men, r);
    ck('scouting: no read at 0, a range at 1, exact at 3', r.p0 && r.pot, r);
    ck('scouting 2+: the best young prospect is on the list', r.list, r);
    ck('scouting does not use the race dice', r.pure, r);
    ck('Staff tab: the Operations cards', r.staff, r);
    ck('Drivers tab: potential on market cards', r.drv, r);
    ck('a build running at season end is ready in the winter', r.next, r);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 500))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
