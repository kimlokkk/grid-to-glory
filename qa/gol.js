/* 2.40.0: board objectives and sponsor race goals (src/gol133.js): goals for every team, the bonus, the board objective, the winter verdict, the UI. */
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
      seedRnd(41); S = mgrNewCareer('QA Goals', 'biz'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]); const t = offMyTeam(S);
      const G = golGoals(S); o.all = S.teams.every(x => G[x.id] && ['top', 'both', 'grid', 'beat'].indexOf(G[x.id].k) >= 0);
      o.fixed = JSON.stringify(golGoals(S)) === JSON.stringify(G);
      o.pure = (() => { const a = rnd(); seedRnd(41); const b0 = rnd(); seedRnd(41); S.golx = null; golGoals(S); return rnd() === b0; })();
      /* the met test */
      const car = (pos, grid, dnf) => ({ pos, dnf: !!dnf, car: { grid } });
      o.met = golMet({ k: 'top', n: 5 }, [car(4, 9), car(12, 12)]) && !golMet({ k: 'top', n: 3 }, [car(4, 9), car(12, 12)]) &&
        golMet({ k: 'both', n: 10 }, [car(4, 9), car(8, 12)]) && !golMet({ k: 'both', n: 10 }, [car(4, 9), car(8, 12, 1)]) &&
        golMet({ k: 'grid', n: 3 }, [car(9, 3), car(8, 12)]) && golMet({ k: 'beat' }, [car(6, 9), car(9, 9)], [car(7, 1), car(11, 2)]) && !golMet({ k: 'beat' }, [car(8, 9)], [car(7, 1)]);
      /* a race pays met goals and logs mine */
      const ob = golOb(S); o.ob = !!ob && ob.n == null === (ob.k === 'beat');
      const cash = S.teams.map(x => x.fin.cash); S.golx = null; const g1 = golGoals(S)[t.id], v1 = golValue(S, t, g1);
      mgrRace(S); const st = S.mgr.gol; o.log = st.log.length === 1 && st.log[0].sp === g1.sp && st.log[0].r === 0;
      o.value = v1 > 0.2 && v1 < 3;
      UI.screen = 'hub'; UI.mtab = 'hq'; render(); o.hq = [...document.querySelectorAll('.hqx-q')].some(e => /Sponsor mission/i.test(e.textContent) && /\+\$/.test(e.textContent));
      UI.mtab = 'fin'; render(); const fin = document.getElementById('app').innerHTML; o.fin = /Board objective/.test(fin) && /Sponsor race goals/.test(fin) && document.querySelectorAll('.gol-dots i').length === seasonRounds(S);
      /* deals: fresh ones are cut by dealK, renewals are not cut twice */
      const keepK = GOL.dealK; GOL.dealK = 1; const full = spxDeal(S, t, ['Test Brand', 'tech', 2], SPX.title, true, 2).v; GOL.dealK = keepK; const cut = spxDeal(S, t, ['Test Brand', 'tech', 2], SPX.title, true, 2).v;
      const ren = spxDeal(S, t, ['Test Brand', 'tech', 2], 0.1234, false, 2).v; GOL.dealK = 1; const ren1 = spxDeal(S, t, ['Test Brand', 'tech', 2], 0.1234, false, 2).v; GOL.dealK = keepK;
      o.deal = Math.abs(cut / full - GOL.dealK) < 0.02 && ren === ren1;
      /* the winter verdict: met objective gives patience and cash before the board's own move */
      while (S.round < seasonRounds(S)) mgrRace(S);
      o.rounds = [seasonRounds(S), S.mgr.gol.log.map(e => e.r).join(',')]; const st2 = S.mgr.gol; st2.ob.k = 'pts'; st2.ob.n = 1; st2.ob.have = 5; S.mgr.pat = 50; const c0 = t.fin.cash;
      golWinter(S); o.win = st2.ob.done === 1 && S.mgr.pat === 50 + GOL.patUp && Math.abs(t.fin.cash - c0 - GOL.cash) < 1e-6 && st2.hist.length === 1;
      golWinter(S); o.once = S.mgr.pat === 50 + GOL.patUp;
      st2.ob.done = null; st2.ob.have = 0; st2.hist = []; S.mgr.pat = 50; golWinter(S); o.miss = S.mgr.pat === 50 - GOL.patDn && st2.ob.done === 0;
      st2.ob.done = null; st2.hist = [];
      endSeason(S); startNewSeason(S, null, null);
      golOb(S); o.nx = { s: S.mgr.gol.s, S: S.season, h: S.mgr.gol.hist.length, l: S.mgr.gol.log.length, mine: !!offMyTeam(S) }; o.next = S.mgr.gol.s === S.season && S.mgr.gol.hist.length === 1 && S.mgr.gol.log.length === 0 && !!golOb(S);
      return o;
    });
    ck('every team gets a sponsor goal for the race', r.all, r);
    ck('the goals stay fixed for the round', r.fixed, r);
    ck('picking goals does not use the race dice', r.pure, r);
    ck('goal tests: top K, both cars, grid, beat the rival', r.met, r);
    ck('the board sets one objective with a count (or a rival)', r.ob, r);
    ck('a race logs my sponsor goal', r.log, r);
    ck('the bonus is a sensible size', r.value, r);
    ck('HQ shows this weekend’s sponsor goal', r.hq, r);
    ck('Money tab: board objective and sponsor goals with one dot per round', r.fin, r);
    ck('new deals are cut to pay for the goals, renewals not twice', r.deal, r);
    ck('winter: an objective met adds patience and cash', r.win, r);
    ck('the verdict is given once', r.once, r);
    ck('a missed objective costs patience', r.miss, r);
    ck('every round logs one goal', r.rounds[1].split(',').length === r.rounds[0], r.rounds);
    ck('a new season brings a new objective and keeps the history', r.next, r);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 500))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
