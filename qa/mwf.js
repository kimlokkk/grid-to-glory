/* 2.76.0: the manager race weekend, F1 Manager style (src/mwf172.js): graded practice feedback per driver, an engine pick for both
   drivers, pit stops only on your call, tyre life per compound, plain race modes, the Guide tab. Phone and PC. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const url = pathToFileURL(path.resolve(__dirname, '../index.html')).href;
    const pg = await browser.newPage({ viewport: { width: 390, height: 844 } }); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(url); await pg.waitForFunction(() => STORE.ready);
    const r = await pg.evaluate(() => {
      const o = {}, q = s => document.querySelector(s), qa = s => [...document.querySelectorAll(s)];
      seedRnd(11); S = mgrNewCareer('QA Wall', 'eng'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]); mgrRace(S); save();
      if (!S.pu) S.pu = { v: PU.v, from: S.season, d: {} };
      S.mgr.mww = { s: S.season, r: S.round, w: { type: 'kering', start: 999, end: 999, int: 0 } };
      UI.screen = 'hub'; UI.mtab = 'hq'; render(); A['mw-go0'](); const M = UI.mw, ids = Object.keys(M.fp.cars).map(Number), t = S.teams[M.team];
      /* practice */
      const before = /Confidence|CONFIDENCE/.test(q('.app').textContent);
      A['mw-fp'](); const run = M.fp.cars[ids[0]].runs[0];
      o.fp = { rd: !!run.rd && run.rd.lines.length === 3 && run.rd.lines.every(l => l.g >= 0 && l.g <= 4 && l.blo <= l.bhi), range: run.rd && run.rd.lo <= run.rd.hi, meters: qa('.mwf-dr .set-m').length === 6, bands: qa('.mwf-band').length === 6, say: qa('.mwf-say').length === 2, noScore: !before && !/CONFIDENCE/.test(q('.app').textContent), two: qa('.mwv-dr').length === 2 };
      const c0 = M.fp.cars[ids[0]], eng = setEngSliders(S, t, S.drivers[ids[0]], M.ci, M.W);
      A['mw-sl']({ v: ids[0] + '|w|1' }); o.eng = { mine: c0.mine === true && /Your setup/.test(q('.mwf-dr').textContent) };
      A['mwf-eng']({ v: String(ids[0]) }); o.eng.back = c0.mine === false && SETK.every(k => c0.sl[k] === eng[k]) && /Engineer's setup/.test(q('.mwf-dr').textContent);
      A['mw-fp'](); A['mw-fp'](); o.fp.three = M.fp.n === 3 && c0.runs.every(x => x.rd);
      /* engines */
      A['mw-q0'](); const on = puOn(S), d1 = S.drivers[ids[1]];
      o.pu = { on, bays: qa('.mwf-pu').length === (on ? 2 : 0), eng: on ? qa('.mwf-pu .pu-tag.sug').length === 2 : true };
      if (on) { A['mwf-pu']({ v: ids[1] + '|-1' }); o.pu.pick = M.pu[ids[1]] === -1 && qa('.mwf-pu')[1].querySelector('.pu-tile.new.on') !== null; }
      A['mw-q'](); A['mw-q'](); A['mw-q'](); o.pu.grid = !on || qa('.mwf-pu').length === 2;
      A['mw-strat'](); const R = M.R, mine = pwCars(R);
      if (on) { const x = S.puRun.cars[ids[1]]; o.pu.used = !!x && x.fresh === true; o.pu.gone = qa('.mwf-pu').length === 0; }
      /* tyres: how long each lasts, and why */
      const L = mine.map(f => ['S', 'M', 'H'].map(k => mwfLaps(R, f, k)));
      o.tyre = { order: L.every(a => a[0] < a[1] && a[1] < a[2]), rows: qa('.sg-wall .mwf-tl').length === 2, guide: !!q('.mwf-guide') && /chassis/.test(q('.mwf-guide').textContent), save: mwfLaps(R, mine[0], 'M', 0) > mwfLaps(R, mine[0], 'M', 2), text: /You make the stops/.test(q('.app').textContent) };
      /* the race: nobody boxes your cars but you */
      A['mw-go'](); const stop = () => { if (UI.mwRaf) { cancelAnimationFrame(UI.mwRaf); UI.mwRaf = 0; } M.run.pause = true; M.run.lights = false; }; stop();
      const pits = () => R.log.filter(e => e.k === 'pit' && ids.includes(e.b)).length;
      let asks = 0, boxed = 0, stayed = 0, firstUI = null, other = 0, n = 0;
      while (!R.done && R.lap < R.L - 3 && n++ < 20000) {
        const c = mwTick(S, M); if (!c) continue; M.call = c; render(); stop();
        if (c.k === 'pit') {
          asks++; const f = R.cars.find(x => x.di === c.di);
          if (!firstUI) firstUI = { box: !!q('.mwf-pit') && qa('[data-act="mw-cb"][data-v^="pbox|"]').length >= 3 && !!q('[data-act="mw-cb"][data-v^="pstay|"]'), sug: !!q('.mwf-tb.pri'), paused: M.run.pause, noReq: !f.pitReq };
          if (boxed === 0 || stayed > 0) { A['mw-cb']({ v: 'pbox|' + c.di + '|' + c.comp }); boxed++; o.boxOk = o.boxOk !== false && f.pitReq === c.comp; }
          else { A['mw-cb']({ v: 'pstay|' + c.di }); stayed++; o.stayOk = !f.pitReq && f.noPitUntil > f.lap && !(R.pw.ask || {})[f.di]; }
        } else { other++; A['mw-cb']({ v: c.k === 'mates' ? 'to|free' : c.k === 'dnf' ? 'ok' : 'stay' }); }
        stop();
      }
      o.race = { asks: asks >= 1, own: pits() === boxed, boxed, stayed, ask: firstUI, laps: R.lap };
      /* modes: plain buttons, tap again to hand back */
      const f = mine.find(x => pwLive(x)); A['mwf-md']({ v: f.di + '|push|0' }); const b0 = f.bot.push;
      const card = qa('.mwr-card')[mine.indexOf(f)], onBtn = card && card.querySelector('.mwf-seg button.on');
      A['mwf-md']({ v: f.di + '|push|0' }); o.modes = { set: b0 === 0, lit: !!onBtn && onBtn.textContent === 'Save', back: f.bot.push == null, segs: qa('.mwf-seg').length === 3 * mine.filter(pwLive).length, fx: /s\/lap/.test((q('.mwf-fx') || {}).textContent || ''), life: /laps left|fresh/.test(q('.mwr-card').textContent) };
      A['mwf-md']({ v: f.di + '|energyMode|2' }); A['mwf-eng-all']({ v: String(f.di) }); o.modes.all = MWF.md.every(m => f.bot[m[0]] == null);
      const segFit = qa('.mwf-seg button').every(b => b.scrollWidth <= b.clientWidth + 1); o.modes.fit = segFit; o.modes.page = document.documentElement.scrollWidth <= 390;
      /* guide tab */
      A['mwf-guide'](); o.guide = { open: !!q('.mwr-sheet .mwf-guide'), tab: (q('.rtabs button.on') || {}).dataset ? q('.rtabs button.on').dataset.v === 'guide' : false, laps: qa('.mwr-sheet .mwf-tl').length >= 1 };
      A['mw-sheet']({ v: '' });
      /* engineers finish: the stops are theirs again */
      A['mw-fin'](); o.fin = { res: M.step === 'res', eng: R.pw.eng === 1 };
      /* simulate a weekend from practice: the engineers still make the stops */
      A['mw-done'](); S.mgr.mww = { s: S.season, r: S.round, w: { type: 'kering', start: 999, end: 999, int: 0 } }; A['mw-go0'](); const M2 = UI.mw; A['mw-sim']();
      o.sim = { res: M2.step === 'res', stops: pwCars(M2.R).every(x => x.dnf || x.stops >= 1) };
      return o;
    });
    ck('practice: graded read per driver, ideal band, quote, no exact score', Object.values(r.fp).every(Boolean), r.fp);
    ck('engineer decides puts his setup back', r.eng.mine && r.eng.back, r.eng);
    ck('engine bay for both drivers; the pick reaches the race', Object.values(r.pu).every(v => v !== false), r.pu);
    ck('tyre life per compound and the guide on strategy', Object.values(r.tyre).every(Boolean), r.tyre);
    ck('pit call: asks with the tyres, the rejoin, box or stay; race waits', r.race.ask && Object.values(r.race.ask).every(Boolean), r.race);
    ck('no stop for your cars without your call', r.race.asks && r.race.own, r.race);
    ck('box and stay answers work', r.boxOk && (r.race.stayed === 0 || r.stayOk), { box: r.boxOk, stay: r.stayOk, n: r.race.stayed });
    ck('race modes: plain buttons, tap again for the engineer', Object.values(r.modes).every(Boolean), r.modes);
    ck('Guide tab in the pit wall', Object.values(r.guide).every(Boolean), r.guide);
    ck('engineers finish and simulate still make the stops', r.fin.res && r.fin.eng && r.sim.res && r.sim.stops, { fin: r.fin, sim: r.sim });
    /* PC console: the bays and the guide sit in the columns, the race cards fit */
    const pc = await browser.newPage({ viewport: { width: 1440, height: 900 } }); pc.on('pageerror', e => errors.push(e.message));
    await pc.goto(url); await pc.waitForFunction(() => STORE.ready);
    const p = await pc.evaluate(() => {
      const o = {}, qa = s => [...document.querySelectorAll(s)];
      seedRnd(11); S = mgrNewCareer('QA Wall PC', 'eng'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]); mgrRace(S); if (!S.pu) S.pu = { v: PU.v, from: S.season, d: {} };
      S.mgr.mww = { s: S.season, r: S.round, w: { type: 'kering', start: 999, end: 999, int: 0 } }; UI.screen = 'hub'; render(); A['mw-go0'](); A['mw-fp']();
      o.fp = qa('.pcx-col .mwf-dr').length === 2 && document.documentElement.scrollHeight <= innerHeight + 1;
      A['mw-q0'](); const cols = qa('.pcx-col'); o.q = !puOn(S) || (qa('.pcx-col .mwf-pu').length === 2 && !!cols[0].querySelector('.mwf-pu') && !!cols[1].querySelector('.mwf-pu'));
      A['mw-q'](); A['mw-q'](); A['mw-q'](); A['mw-strat'](); o.strat = !!document.querySelector('.pcx-col .mwf-guide') && qa('.pcx-col .mwf-tl').length === 2;
      A['mw-go'](); if (UI.mwRaf) { cancelAnimationFrame(UI.mwRaf); UI.mwRaf = 0; } UI.mw.run.pause = true; for (let i = 0; i < 60; i++) mwTick(S, UI.mw); render();
      o.race = qa('.mwr-card .mwf-seg').length === 6 && qa('.mwf-seg button').every(b => b.scrollWidth <= b.clientWidth + 1) && document.documentElement.scrollWidth <= 1440;
      return o;
    });
    ck('PC console: practice, engine bays, strategy guide, race modes fit', Object.values(p).every(Boolean), p);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 500))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
