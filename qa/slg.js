/* 2.79.2 (src/slg179.js): a race weekend run from the pit wall is recorded in full for the story pack (Q1-Q3 times,
   tyres, race log), the in-season package cap grows with the package (a part is worth its hours), and Focus and Rush in the design office
   are honest trade-offs (no option that costs more and gives less), and the Car tab has the car pace ladder. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage({ viewport: { width: 1440, height: 900 } }); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready); await pg.evaluate(() => { P3.on = false; });   /* the older console: it stands in when the 3.0 screens cannot be used (qa/p3.js, qa/p3w.js test those) */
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
      /* the cap, focus and rush: the same design from the same car, 80 draws each */
      seedRnd(11); S = mgrNewCareer('QA Cap', 'eng'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]); for (let i = 0; i < 3; i++) mgrRace(S);
      const t = offMyTeam(S), st = prtState(S), snap = JSON.stringify(t.car), run = (p, f, rush) => { const g = []; for (let i = 0; i < 80; i++) { seedRnd(500 + i); t.car = JSON.parse(snap); st.des = { p, f, rush, done: prtNeed(S, { p, rush }), auto: false }; st.ready = []; prtFinish(S, t, st); g.push(st.ready[0].g); } t.car = JSON.parse(snap);
        const e = slgEst(S, t, p, f, rush); return { avg: g.reduce((a, b) => a + b, 0) / g.length, min: Math.min(...g), max: Math.max(...g), below: 0, est: e.g, cost: e.cost, h: e.h }; };
      o.d = {}; [['fl', 'bal', false], ['rw', 'bal', false], ['fw', 'bal', false], ['sus', 'bal', false], ['fl', 'bal', true], ['rw', 'bal', true], ['rw', 'safe', false], ['rw', 'agg', false], ['fl', 'agg', false]].forEach(x => { o.d[x[0] + '-' + x[1] + (x[2] ? '-rush' : '')] = run(...x); });
      const s0 = _s; slgEst(S, t, 'fl', 'agg', true); o.pure = _s === s0 && JSON.stringify(t.car) === snap;
      SLG.cap = false; SLG.fx = false; o.old = { fl: run('fl', 'bal', false).avg, rw: run('rw', 'bal', false).avg, rwAgg: run('rw', 'agg', false).avg }; SLG.cap = true; SLG.fx = true;
      /* the panel: each part tile shows the gain and the build cost, the rush line says what rush costs */
      UI.screen = 'hub'; UI.mtab = 'car'; st.des = { p: 'fl', f: 'bal', rush: false, done: 0, auto: false }; render();
      const lad = document.querySelector('.slg-lad'); o.lad = lad ? { rows: lad.querySelectorAll('.cp-slide[data-k="pace"] .cp-row').length, me: (lad.querySelector('.cp-slide[data-k="pace"] .slg-me') || {}).textContent, tabs: lad.querySelectorAll('.cp-tab').length, my: t.short } : null;
      const tiles = [...document.querySelectorAll('[data-act="prt-p"]')]; o.ui = { tiles: tiles.length, est: tiles.filter(b => b.disabled || /≈ \+\d/.test(b.textContent)).length, rush: /no extra risk; each point of gain costs 25% more to build/.test(document.body.textContent), agg: /1 in 4 lands below Balanced/.test(PRT.focus.agg.d) };
      return o;
    });
    ck('pit wall weekend: the story pack has the race log, Q1-Q3 times and tyres, not "not recorded"', r.w.log && r.w.q1 && r.w.tyres && !r.w.none && r.w.lg > 20 && r.w.qs.join() === '20,15,10' && r.w.x === 20, r.w);
    ck('pit wall weekend: the recorded grid is the grid the weekend set, with a fastest lap time', r.w.grid && r.w.fl, r.w);
    ck('a long career (400 races kept, the oldest dropped): the pit wall race is still recorded', r.full.n === 400 && r.full.r === 1 && r.full.lg > 20 && r.full.qs === 3, r.full);
    ck('one record per race (pit wall twice, then the Race button)', r.w.races === 1 && r.btn.n === 3 && r.btn.r === 2 && r.btn.lg > 20, r.btn);
    const d = r.d, ph = x => x.avg / x.h;
    ck('a part is worth its hours: floor, rear wing, front wing, suspension within 12% per hour (a floor was +0.9 on a rear wing)', [d['rw-bal'], d['fw-bal'], d['sus-bal']].every(x => Math.abs(ph(x) / ph(d['fl-bal']) - 1) < 0.12) && r.old.fl - r.old.rw < 2 && d['fl-bal'].avg > 1.8 * d['rw-bal'].avg, { d, old: r.old });
    ck('rush buys time with money: same gain per hour, each point of gain dearer to build', [['fl-bal-rush', 'fl-bal'], ['rw-bal-rush', 'rw-bal']].every(([a, b]) => Math.abs(ph(d[a]) / ph(d[b]) - 1) < 0.12 && d[a].cost / d[a].avg > 1.15 * d[b].cost / d[b].avg && d[a].h < d[b].h), d);
    ck('focus: Safe < Balanced < Aggressive on average, Safe exact and cheapest, Aggressive wide and dearest (it used to give less than Balanced)', d['rw-safe'].avg < d['rw-bal'].avg && d['rw-bal'].avg < d['rw-agg'].avg && d['rw-safe'].max - d['rw-safe'].min < 0.01 && d['rw-agg'].min < d['rw-bal'].avg && d['rw-safe'].cost < d['rw-bal'].cost && d['rw-bal'].cost < d['rw-agg'].cost && r.old.rwAgg < r.old.rw, { d, old: r.old });
    ck('the estimate on the tile is the average a part gives (within 3%), and estimating changes nothing', Object.values(d).every(x => Math.abs(x.est / x.avg - 1) < 0.03) && r.pure, d);
    ck('every part tile shows its gain and build cost; the rush and Aggressive texts say what they do', r.ui.tiles >= 7 && r.ui.est === r.ui.tiles && r.ui.rush && r.ui.agg, r.ui);
    ck('the Car tab has the car pace ladder: every team, yours marked, Pace / Aero / Engine / Chassis / Reliability', r.lad && r.lad.rows === 10 && r.lad.me === r.lad.my && r.lad.tabs === 5, r.lad);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 700))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
