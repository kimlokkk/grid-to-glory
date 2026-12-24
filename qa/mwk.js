/* 2.35.0: the manager race weekend (src/mwk125.js): practice with sliders, qualifying plans, strategy, live race, result. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage({ viewport: { width: 390, height: 844 } }); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready); await pg.evaluate(() => { P3.on = false; });   /* the older phone screens: they stand in when the 3.1 ones cannot be used (qa/p3p.js has the new ones) */
    const r = await pg.evaluate(() => {
      const o = {}, txt = () => document.querySelector('.app').textContent;
      seedRnd(7); S = mgrNewCareer('QA Weekend', 'eng'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]); const t = mgrTeam(S); mgrRace(S); save();
      UI.screen = 'hub'; UI.mtab = 'hq'; render(); o.btn = !!document.querySelector('[data-act="mw-go0"]') && !document.querySelector('[data-act="pw-go"]');
      const rn = S.round; S.mgr.mww = { s: S.season, r: S.round, w: { type: 'kering', start: 999, end: 999, int: 0 } };   /* a dry weekend, so the strategy step has plans to pick */
      A['mw-go0'](); if (UI.dgo) A['dgo-go'](); const M = UI.mw, ids = Object.keys(M.fp.cars).map(Number);
      o.open = { screen: UI.screen === 'mw', two: ids.length === 2, sl: ids.every(i => M.fp.cars[i].sl && SETK.every(k => M.fp.cars[i].sl[k] >= 1)) };
      /* weather is kept for the round: a second start draws the same */
      o.wx = JSON.stringify(mwStart(S).w) === JSON.stringify(M.w);
      /* practice: a run gives feedback and confidence; moving the sliders toward the ideal raises the setup % */
      A['mw-fp'](); const c0 = M.fp.cars[ids[0]], ideal = setIdeal(S, t, M.ci, 'q', M.W.q), p1 = setPctOf(M.c, ideal, c0.sl);
      o.fp1 = { runs: c0.runs.length === 1, fb: SETK.every(k => c0.runs[0].fb[k] && typeof c0.runs[0].fb[k].est === 'number'), sheet: M.fp.sheet.length >= 20, page: /Practice/.test(txt()) };
      const look = o.look = {}; look.fp = !!document.querySelector('.mwv .qv-banner .qv-steps') && document.querySelectorAll('.mwv-dr').length === 2 && document.querySelectorAll('.qv-tower .qv-row.me').length >= 1;
      SETK.forEach(k => { const d = Math.round(ideal[k] - c0.sl[k]); A['mw-sl']({ v: ids[0] + '|' + k + '|' + d }); });
      const p2 = setPctOf(M.c, ideal, c0.sl); o.slide = { p1: Math.round(p1), p2: Math.round(p2), ok: p2 >= p1 && p2 >= 95 };
      A['mw-fp'](); A['mw-fp'](); A['mw-fp'](); o.fpCap = M.fp.n === 3;
      /* qualifying: the sliders reach the session, the run plan is stored per driver */
      A['mw-q0'](); const Q = M.Q; o.q = { step: M.step === 'q', pct: Q.setPct[ids[0]].q, near: Math.abs(Q.setPct[ids[0]].q - p2) < 2 };
      const uid = S.drivers[ids[1]].uid; A['mw-ql']({ v: uid + '|late' }); A['mw-tow']({ v: uid }); const ql = wkState(S).ql[uid]; o.ql = { runs: ql.runs, tow: !!ql.tow, ok: ql.runs === 'late' && !!ql.tow };
      A['mw-q'](); A['mw-q'](); A['mw-q'](); o.grid = { n: M.qn, len: (M.grid || []).length };
      look.grid = document.querySelectorAll('.qv-grid .qv-slot').length >= 20 && document.querySelectorAll('.qv-slot.me').length === 2 && !!document.querySelector('.qv-start');
      /* strategy: the options, and a pick sets the plan */
      A['mw-strat'](); const R = M.R, f = R.cars.find(x => x.di === ids[0]), pl = mwPlans(R, f);
      o.plans = { n: pl.length, best0: pl.some(p => p.d === 0), page: /Strategy/i.test(txt()) };
      look.strat = [...document.querySelectorAll('.sg-wall')].every(w => w.querySelectorAll('.sg-plan').length >= 3 && w.querySelectorAll('.sg-delta.best').length === 1) && document.querySelectorAll('.sg-wall').length === 2;
      const two = pl.find(p => p.k === 'two'); A['mw-plan']({ v: ids[0] + '|two' }); o.pick = { comp: f.comp === two.seq[0], stops: f.plan.length === 2, laps: f.plan[0].lap === two.cuts[0] };
      A['mw-plan']({ v: ids[0] + '|eng' }); o.back = f.comp === f.mwEng.comp && f.plan.length === f.mwEng.plan.length;
      /* race: runs to a call, a box order works, then the flag */
      A['mw-go'](); if (UI.mwRaf) { cancelAnimationFrame(UI.mwRaf); UI.mwRaf = 0; } M.run.pause = true;
      /* pit wall sheet (2.49: at the start, before running to a call: a seed can run to the flag with no stop left): four tabs, move the next stop, change its tyre */
      A['mw-sheet']({ v: 'menu' }); const tabs = [...document.querySelectorAll('[data-act="mw-shtab"]')].map(b => b.dataset.v).join(',');
      const fs = R.cars.find(x => ids.includes(x.di) && x.plan && x.plan.some(p => p.lap > x.lap + 2) && !x.dnf), nx = () => fs ? fs.plan.filter(p => p.lap > fs.lap).sort((a, b) => a.lap - b.lap)[0] : null;
      let pq = null; if (fs) { const l0 = nx().lap, c0 = nx().comp; A['mw-plap']({ v: fs.di + '|1' }); const l1 = nx().lap; A['mw-pcomp']({ v: String(fs.di) }); pq = { later: l1 === l0 + 1, comp: nx().comp !== c0 }; }
      const tt = {}; ['ord', 'tim', 'rad', 'strat'].forEach(k => { A['mw-shtab']({ v: k }); tt[k] = document.querySelector('.mwp .mwr-sh').textContent.length > 50; });
      o.sheet = { tabs: tabs === 'strat,ord,tim,rad', pl: pq ? pq.later && pq.comp : true, had: !!pq, tt: Object.values(tt).every(Boolean), stints: !!(M.stints && M.stints[ids[0]]) };
      A['mw-sheet']({ v: '' }); o.sheet.closed = !document.querySelector('.mwr-sheet');
      A['mw-next'](); o.race = { lap: R.lap > 1, radio: M.radio.length >= 2, map: !!document.querySelector('.app svg'), tower: document.querySelectorAll('#mw-tower .mwr-row').length >= 4 };
      const g = R.cars.find(x => x.di === ids[1] && !x.dnf && !x.fin && !(x.hold > 0)) || R.cars.find(x => ids.includes(x.di) && !x.dnf && !x.fin && !(x.hold > 0)); if (g) {   /* a car already in the pit lane cannot be called in */
         A['mw-box']({ v: g.di + '|M' }); o.box = g.pitReq === 'M' || g.pitComp === 'M' || /box box/.test(M.radio.slice(-1)[0].t); } else o.box = true;
      A['mw-fin'](); o.res = { step: M.step === 'res', round: S.round === rn + 1, page: /Result|Classification/i.test(txt()) };
      look.res = !!document.querySelector('.mwv-res') && document.querySelectorAll('.qv-tower .qv-row.me').length === 2;
      A['mw-done'](); o.back2 = UI.screen === 'hub' && !UI.mw;
      /* simulate the whole weekend from practice */
      A['mw-go0'](); if (UI.dgo) A['dgo-go'](); A['mw-sim'](); o.sim = { round: S.round === rn + 2, step: UI.mw.step === 'res' }; A['mw-done']();
      return o;
    });
    ck('HQ button opens the race weekend (not the old pit wall)', r.btn, r);
    ck('weekend opens with both cars and their setup sliders', Object.values(r.open).every(Boolean), r.open);
    ck('weekend weather is kept for the round', r.wx, r);
    ck('practice run: feedback per slider, timing sheet', Object.values(r.fp1).every(Boolean), r.fp1);
    ck('sliders toward the ideal raise the setup %', r.slide.ok, r.slide);
    ck('three practice sessions at most', r.fpCap, r);
    ck('qualifying scores the practice setup', r.q.step && r.q.near, r.q);
    ck('quali run plan and tow stored for the driver', r.ql.ok, r.ql);
    ck('Q1-Q3 give a full grid', r.grid.n === 3 && r.grid.len >= 20, r.grid);
    ck('strategy options with the best at zero', r.plans.n >= 2 && r.plans.best0 && r.plans.page, r.plans);
    ck('picking two stops sets start tyre and both stops', Object.values(r.pick).every(Boolean), r.pick);
    ck('back to the engineer\'s plan', r.back, r);
    ck('live race: laps, radio, map, timing', Object.values(r.race).every(Boolean), r.race);
    ck('pit wall: four tabs, next stop later and tyre change, stints kept, closes', Object.values(r.sheet).every(Boolean), r.sheet);
    ck('box call accepted', r.box, r);
    ck('flag: result screen, round advances', Object.values(r.res).every(Boolean), r.res);
    ck('weekend pages in the driver weekend look: banner, timing rows, grid, plans, result hero', Object.values(r.look).every(Boolean) && Object.keys(r.look).length === 4, r.look);
    ck('done returns to HQ', r.back2, r);
    ck('simulate weekend from practice', r.sim.round && r.sim.step, r.sim);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 500))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
