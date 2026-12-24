/* 2.43.0: driver race targets and bonuses (src/dtg138.js): targets, paid hits, Off, form lift, loyalty in renewals, the screens. */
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
      seedRnd(43); S = mgrNewCareer('QA Dtg', 'eng'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]); const t = offMyTeam(S), L = mhqMyDrivers(S, t), a = L[0], b = L[1];
      const K = dtgTargets(S, t); o.K = K; o.targets = L.length === 2 && L.every(d => K[d.uid] >= 1 && K[d.uid] <= S.drivers.length);
      const K1 = dtgTargets(S, t); seedRnd(7); dtgState(S).t = null; const K2 = dtgTargets(S, t); const x1 = rnd(); seedRnd(7); o.pure = rnd() === x1 && K1 === K && K2[a.uid] === K[a.uid];
      /* Standard: a hit pays and builds loyalty, a miss does not */
      const fake = (pa, pb) => ({ cls: [{ car: { d: a }, pos: pa, dnf: false }, { car: { d: b }, pos: pb, dnf: pb === 0 }] });
      dtgState(S).lvl = 'std'; const c0 = t.fin.cash, va = dtgValue(S, a, 'std'); const lift = dtgJudge(S, fake(1, 0));
      o.std = va > 0 && Math.abs(t.fin.cash - (c0 - va)) < 1e-9 && lift.length === 1 && lift[0] === a && dtgState(S).loy[a.uid] === DTG.loy.std && !dtgState(S).loy[b.uid];
      o.log = dtgState(S).log.length === 2 && dtgState(S).log[1].ok === 0 && dtgState(S).log[1].p === 0;
      o.size = Math.abs(va - Math.max(DTG.min.std, dtgPay(S, a) * DTG.k.std)) < 0.01;
      /* Off: nothing paid, no lift */
      dtgState(S).lvl = 'off'; const c1 = t.fin.cash, l1 = dtgJudge(S, fake(1, 1)); o.off = t.fin.cash === c1 && l1.length === 0 && dtgState(S).loy[a.uid] === DTG.loy.std;
      /* Big: double the pay, form lift on top */
      dtgState(S).lvl = 'big'; const c2 = t.fin.cash; dtgJudge(S, fake(1, 30)); o.big = Math.abs(c2 - t.fin.cash - dtgValue(S, a, 'big')) < 1e-9 && dtgValue(S, a, 'big') > va;
      const fo = foState(S, a); fo.f = 50; dtgLift(S, [a]); o.form = focOn(S) ? Math.abs(fo.f - (50 + DTG.form.big)) < 1e-6 : true;
      /* loyalty helps a renewal */
      const st = dtgState(S); st.loy[a.uid] = 0; const n0 = drvAnswer(S, t, a, 'renew', 'fair', 1); st.loy[a.uid] = 10; const n1 = drvAnswer(S, t, a, 'renew', 'fair', 1);
      o.loyal = n1.app - n0.app === 10 && n1.loy === 10; st.loy[a.uid] = 0;
      /* a real race logs both drivers */
      st.log = []; st.lvl = 'std'; const rn = S.round; mgrRace(S); o.race = st.log.filter(x => x.r === rn).length === 2;
      /* the screens */
      UI.screen = 'hub'; UI.mtab = 'hq'; render(); const hq = document.getElementById('app').innerHTML; o.hq = /Race targets/.test(hq) && document.querySelectorAll('.dtg-t').length === 2;
      UI.mtab = 'drv'; render(); o.drv = /Race bonuses/.test(document.getElementById('app').innerHTML) && document.querySelectorAll('[data-act="dtg-lvl"]').length === 3 && /Driver market|hqx-sec">Scouting/.test(document.getElementById('app').innerHTML);
      A['dtg-lvl']({ v: 'big' }); o.set = st.lvl === 'big' && document.querySelector('[data-act="dtg-lvl"].on').dataset.v === 'big'; A['dtg-lvl']({ v: 'nope' }); o.bad = st.lvl === 'big';
      o.res = /dtg-res/.test(dtgCss() + dtgResHTML(S, t, rn)) && /target P\d+/.test(dtgResHTML(S, t, rn));
      /* next season: log reset, half the loyalty carried, level kept */
      st.loy[a.uid] = 8; while (S.round < seasonRounds(S)) mgrRace(S); const keep = st.loy[a.uid]; endSeason(S); startNewSeason(S, null, null);
      if (offMyTeam(S)) { const s2 = dtgState(S); o.next = s2.s === S.season && s2.log.length === 0 && s2.lvl === 'big' && Math.abs((s2.loy[a.uid] || 0) - +(keep * DTG.carry).toFixed(1)) < 1e-9; } else o.next = true;
      return o;
    });
    ck('each of my drivers gets a finishing target', r.targets, r);
    ck('targets are fixed and do not use the race dice', r.pure, r);
    ck('Standard: a hit pays from cash and adds loyalty', r.std, r);
    ck('the log has both drivers, a DNF is a miss', r.log, r);
    ck('the bonus is the set share of his pay', r.size, r);
    ck('Off pays nothing and adds nothing', r.off, r);
    ck('Big pays more', r.big, r);
    ck('a paid hit lifts form', r.form, r);
    ck('loyalty counts in his renewal talks', r.loyal, r);
    ck('a real race judges both drivers', r.race, r);
    ck('HQ shows this race’s targets', r.hq, r);
    ck('Drivers tab: the bonus card above the market', r.drv, r);
    ck('the bonus level can be set (and only to a real level)', r.set && r.bad, r);
    ck('the race result shows the targets', r.res, r);
    ck('a new season resets the log and carries half the loyalty', r.next, r);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 500))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
