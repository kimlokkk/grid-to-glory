/* 2.79.2 (src/slg179.js): a race weekend run from the pit wall is recorded in full for the story pack (Q1-Q3 times,
   tyres, race log), and the in-season package cap grows with the package (a floor is worth more than a rear wing). */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage({ viewport: { width: 1440, height: 900 } }); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready);
    const r = await pg.evaluate(() => {
      const o = {};
      /* a weekend driven through the pit wall screens: Q1, Q2, Q3 one by one, then the race to the flag */
      seedRnd(11); S = mgrNewCareer('QA Log', 'eng'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]);
      UI.screen = 'hub'; render(); A['mw-go0'](); const M = UI.mw;
      mwQStart(S, M); while (M.qn < 3) mwQRun(S, M);
      const grid = M.grid.map(di => S.drivers[di].code);
      mwSimRest(S, M);
      const rec = S.rr[S.rr.length - 1], txt = storyPackText('latest');
      o.w = { lg: (rec.lg || []).length, qs: (rec.qs || []).map(x => x.length), x: (rec.x || []).length, grid: (rec.q || []).map(q => q[0]).join() === grid.join(),
        log: /Race log:\n  L\d/.test(txt), q1: /Qualifying Q1 \(20 cars/.test(txt), tyres: /tyres: started/.test(txt), none: /not recorded for this race/.test(txt), fl: /Fastest lap: .*\d:\d\d/.test(txt), races: S.rr.filter(x => x.s === S.season).length };
      /* a long career: S.rr is full (400, the oldest dropped), so the list does not grow */
      const pad = JSON.parse(JSON.stringify(S.rr[0])); pad.s = S.season - 3; while (S.rr.length < 400) S.rr.unshift(JSON.parse(JSON.stringify(pad)));
      UI.screen = 'hub'; render(); A['mw-go0'](); mwSimRest(S, UI.mw); const rf = S.rr[S.rr.length - 1];
      o.full = { n: S.rr.length, r: rf.r, lg: (rf.lg || []).length, qs: (rf.qs || []).length };
      /* the Race button still records once */
      mgrRace(S); const r2 = S.rr[S.rr.length - 1]; o.btn = { lg: (r2.lg || []).length, n: S.rr.filter(x => x.s === S.season).length, r: r2.r };
      /* the cap: the same design from the same car, 60 draws */
      seedRnd(11); S = mgrNewCareer('QA Cap', 'eng'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]); for (let i = 0; i < 3; i++) mgrRace(S);
      const t = offMyTeam(S), st = prtState(S), snap = JSON.stringify(t.car), g = p => { let s = 0; for (let i = 0; i < 60; i++) { seedRnd(500 + i); t.car = JSON.parse(snap); st.des = { p, f: 'bal', rush: false, done: prtPart(p).h, auto: false }; st.ready = []; prtFinish(S, t, st); s += st.ready[0].g; } t.car = JSON.parse(snap); return s / 60; };
      o.cap = { fl: g('fl'), rw: g('rw'), fw: g('fw') };
      SLG.cap = false; o.old = { fl: g('fl'), rw: g('rw') }; SLG.cap = true;
      return o;
    });
    ck('pit wall weekend: the story pack has the race log, Q1-Q3 times and tyres, not "not recorded"', r.w.log && r.w.q1 && r.w.tyres && !r.w.none && r.w.lg > 20 && r.w.qs.join() === '20,15,10' && r.w.x === 20, r.w);
    ck('pit wall weekend: the recorded grid is the grid the weekend set, with a fastest lap time', r.w.grid && r.w.fl, r.w);
    ck('a long career (400 races kept, the oldest dropped): the pit wall race is still recorded', r.full.n === 400 && r.full.r === 1 && r.full.lg > 20 && r.full.qs === 3, r.full);
    ck('one record per race (pit wall twice, then the Race button)', r.w.races === 1 && r.btn.n === 3 && r.btn.r === 2 && r.btn.lg > 20, r.btn);
    ck('the package cap grows with the package: a floor now beats a rear wing clearly (it was +0.9)', r.cap.fl - r.cap.rw > 3 && r.old.fl - r.old.rw < 2, { cap: r.cap, old: r.old });
    ck('standard and small parts keep their gain', Math.abs(r.cap.rw - r.old.rw) < 0.01 && r.cap.fw > 8, r.cap);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 700))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
