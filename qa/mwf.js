/* 2.76.0: the manager race weekend, F1 Manager style (src/mwf172.js): graded practice feedback per driver, an engine pick for both
   drivers, pit stops only on your call, tyre life per compound, race modes as a button with three dots (the race waits for the choice). Phone and PC. */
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
      o.tyre = { order: L.every(a => a[0] < a[1] && a[1] < a[2]), rows: qa('.sg-wall .mwf-tl').length === 2, save: mwfLaps(R, mine[0], 'M', 0) > mwfLaps(R, mine[0], 'M', 2), text: /You make the stops/.test(q('.app').textContent) };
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
      /* modes: a button per mode with three dots; tapping it stops the race for the choice */
      const f = mine.find(x => pwLive(x)), live = mine.filter(pwLive).length; render(); stop();
      const dots = qa('.mwf-row').every(b => b.querySelectorAll('i').length === 3 && b.querySelectorAll('i.on').length === 1);
      M.run.pause = false; A['mwf-open']({ v: f.di + '|push' }); const ch = { pause: M.run.pause === true, ch: !!q('.mwf-ch') && qa('.mwf-ch .mwf-op').length === 4 };
      A['mwf-md']({ v: f.di + '|push|0' }); const rs = M.run.pause === false; stop(); const card = qa('.mwr-card')[mine.indexOf(f)], row = card && card.querySelector('.mwf-row.set');
      o.modes = { rows: qa('.mwf-row').length === 3 * live, dots, pause: ch.pause, ch: ch.ch, set: f.bot.push === 0, closed: !q('.mwf-ch'), resumed: rs, lit: !!row && [...row.querySelectorAll('i')].findIndex(x => x.classList.contains('on')) === 0, life: /laps/.test(q('.mwr-card').textContent) };
      M.run.pause = true; A['mwf-open']({ v: f.di + '|push' }); A['mwf-md']({ v: f.di + '|push|-1' }); stop(); o.modes.back = f.bot.push == null && !q('.mwf-row.set');
      A['mwf-open']({ v: f.di + '|energyMode' }); A['mwf-x'](); stop(); o.modes.x = !q('.mwf-ch');
      const rf = q('.mwr.rfull').getBoundingClientRect(), cb = q('.mwr-cards').getBoundingClientRect(); o.modes.fit = document.documentElement.scrollWidth <= 390 && cb.bottom <= innerHeight + 1 && rf.height <= innerHeight + 1;
      o.guide = { tab: !q('[data-act="mw-shtab"][data-v="guide"]'), card: !q('.mwf-guide') };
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
    ck('tyre life per compound on strategy', Object.values(r.tyre).every(Boolean), r.tyre);
    ck('pit call: asks with the tyres, the rejoin, box or stay; race waits', r.race.ask && Object.values(r.race.ask).every(Boolean), r.race);
    ck('no stop for your cars without your call', r.race.asks && r.race.own, r.race);
    ck('box and stay answers work', r.boxOk && (r.race.stayed === 0 || r.stayOk), { box: r.boxOk, stay: r.stayOk, n: r.race.stayed });
    ck('race modes: a button and three dots per mode, the race waits for the choice', Object.values(r.modes).every(Boolean), r.modes);
    ck('no pit wall guide (tab or card)', Object.values(r.guide).every(Boolean), r.guide);
    ck('engineers finish and simulate still make the stops', r.fin.res && r.fin.eng && r.sim.res && r.sim.stops, { fin: r.fin, sim: r.sim });
    /* Play through the narrow layout using visible controls and rotate during strategy. */
    pg.setDefaultTimeout(3500);
    await pg.evaluate(() => {
      seedRnd(11); S = mgrNewCareer('QA Session', 'eng'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]); mgrRace(S);
      S.mgr.mww = { s: S.season, r: S.round, w: { type: 'kering', start: 999, end: 999, int: 0 } };
      UI.screen = 'hub'; UI.mtab = 'hq'; render(); A['mw-go0']();
    });
    const actionFits = () => pg.evaluate(() => {
      const b = document.querySelector('.mwv-acts .btn.pri'), r = b.getBoundingClientRect();
      return r.bottom <= innerHeight && b.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2));
    });
    await pg.click('.wk-switch button:last-child');
    await pg.click('.mwf-dr:visible .mwv-seg button:last-child');
    await pg.click('.pcx-thm');
    ck('phone: second driver and programme survive theme change', await pg.evaluate(() =>
      document.querySelector('.wk-switch button:last-child[aria-pressed="true"] small').textContent === 'Race trim' &&
      document.querySelectorAll('.mwf-dr:not([hidden])').length === 1));
    await pg.click('[data-act="mw-fp"]');
    ck('phone: practice action stays in view', await actionFits());
    await pg.click('[data-act="mw-q0"]');
    await pg.click('.wk-switch button:last-child');
    await pg.click('.qv-plan:visible .qv-opt:nth-child(2)');
    ck('phone: qualifying keeps the right driver and engine together', await pg.evaluate(() => {
      const id = document.querySelector('.wk-switch button:last-child').dataset.v;
      return document.querySelector('.qv-plan:not([hidden])').dataset.driver === id &&
        document.querySelector('.mwf-pu:not([hidden])').dataset.driver === id;
    }));
    for (let i = 0; i < 3; i++) await pg.click('[data-act="mw-q"]');
    ck('phone: one strategy action on the grid', await pg.locator('[data-act="mw-strat"]').count() === 1 && await actionFits());
    await pg.click('[data-act="mw-strat"]');
    await pg.click('.wk-switch button:last-child');
    await pg.click('.sg-wall:visible .sg-plan:last-child');
    const plan = await pg.locator('.sg-wall:visible .sg-plan.on').getAttribute('data-v');
    ck('phone: selected plan and start button accessible', !plan.endsWith('|eng') && await actionFits());
    await pg.setViewportSize({ width: 768, height: 1024 });
    await pg.waitForSelector('.wk-switch', { state: 'detached' });
    ck('tablet: both plans visible after resize, choice retained', await pg.evaluate(v => {
      const cards = [...document.querySelectorAll('.sg-wall')].map(c => c.getBoundingClientRect());
      return cards.length === 2 && cards[0].right <= cards[1].left && cards[0].top === cards[1].top &&
        [...document.querySelectorAll('.sg-plan.on')].some(b => b.dataset.v === v);
    }, plan) && await actionFits());
    await pg.setViewportSize({ width: 1440, height: 900 });
    await pg.waitForSelector('.pcx-col .sg-wall');
    await pg.click('[data-act="mw-go"]');
    ck('desktop: start the race after rotating through tablet view', await pg.evaluate(() => UI.mw.step === 'race' && !!document.querySelector('.mwr.mwx')));
    await pg.close();
    /* PC console: the bays and the guide sit in the columns, the race cards fit */
    const pc = await browser.newPage({ viewport: { width: 1440, height: 900 } }); pc.on('pageerror', e => errors.push(e.message));
    await pc.goto(url); await pc.waitForFunction(() => STORE.ready);
    const p = await pc.evaluate(() => {
      const o = {}, qa = s => [...document.querySelectorAll(s)];
      seedRnd(11); S = mgrNewCareer('QA Wall PC', 'eng'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]); mgrRace(S); if (!S.pu) S.pu = { v: PU.v, from: S.season, d: {} };
      S.mgr.mww = { s: S.season, r: S.round, w: { type: 'kering', start: 999, end: 999, int: 0 } }; UI.screen = 'hub'; render(); A['mw-go0'](); A['mw-fp']();
      o.fp = qa('.pcx-col .mwf-dr').length === 2 && document.documentElement.scrollHeight <= innerHeight + 1;
      const th = getComputedStyle(document.querySelector('.mwf-bar i')); o.thumb = th.backgroundColor !== 'rgba(0, 0, 0, 0)' && parseFloat(th.width) >= 20;
      A['mw-q0'](); const cols = qa('.pcx-col'); const dc = qa('.pcx-col .qx-drv'); o.q = !puOn(S) || (qa('.pcx-col .mwf-pu').length === 2 && dc.length === 2 && dc.every(c => c.querySelector('.mwf-pu')) && dc[0].closest('.pcx-col') !== dc[1].closest('.pcx-col'));
      A['mw-q'](); A['mw-q'](); A['mw-q'](); A['mw-strat'](); o.strat = qa('.pcx-col .mwf-tl').length === 2;
      A['mw-go'](); if (UI.mwRaf) { cancelAnimationFrame(UI.mwRaf); UI.mwRaf = 0; } UI.mw.run.pause = true; for (let i = 0; i < 60; i++) mwTick(S, UI.mw); render();
      o.race = qa('.mwr-card .mwf-row').length === 6 && document.documentElement.scrollWidth <= 1440 && document.documentElement.scrollHeight <= innerHeight + 1;
      return o;
    });
    ck('PC console: practice, engine bays, tyre life, race modes fit', Object.values(p).every(Boolean), p);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 500))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
