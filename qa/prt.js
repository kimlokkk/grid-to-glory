/* 2.38.0: car parts for the manager (src/prt129.js): design, wind tunnel, build per car, fit, truth after a race, winter. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage({ viewport: { width: 390, height: 844 } }); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready); await pg.evaluate(() => { P3.on = false; });   /* the older phone screens: they stand in when the 3.1 ones cannot be used (qa/p3p.js has the new ones) */
    const r = await pg.evaluate(() => {
      const o = {}, q = s => document.querySelectorAll(s);
      seedRnd(11); S = mgrNewCareer('QA Parts', 'eng'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]); const t = offMyTeam(S), ds = mwMine(S, t);
      if (t.fin) t.fin.cash += 200;
      o.on = prtOn(S);
      mgrRace(S); const st = prtState(S);
      o.hours = { des: !!st.des, done: st.des.done > 0, prog0: !t.dev.prog, rc: st.rc === S.round };
      UI.screen = 'hub'; UI.mtab = 'car'; render();
      o.tab = { tiles: q('.prv-pt').length === 8, cars: q('.prv-car').length === 2, des: !!q('.prv-tun')[0], grid: /against the grid/.test(document.body.textContent) };
      /* switching from the engineers' pick keeps every hour (2.85) */
      const d0 = st.des.done, other = st.des.p === 'sus' ? 'brk' : 'sus'; A['prt-p']({ v: other }); A['dcf-go'](); o.swap = Math.abs(st.des.done - d0) < 1e-9 && st.des.p === other;
      /* 2.80: focus and rush are set in the confirm sheet; a confirmed design is locked, so cancel it and start again */
      st.des.lock = false; A['prt-f']({ v: 'safe' }); A['dcf-rush'](); A['dcf-go'](); o.opts = st.des.f === 'safe' && st.des.rush === true; st.des.lock = false; A['prt-p']({ v: st.des.p }); A['dcf-f']({ v: 'bal' }); A['dcf-rush'](); A['dcf-go']();
      /* finish the design on the next race */
      st.des.done = prtNeed(S, st.des); const nr = st.ready.length; mgrRace(S);
      const it = st.ready[st.ready.length - 1]; o.tunnel = { one: st.ready.length === nr + 1, est: it && it.est > 0, cars: it && !it.cars[0] && !it.cars[1] };
      /* force a working part for the checks */
      it.g = Math.abs(it.g) || 1; const k = it.k, before = t.car[k], cash = t.fin ? t.fin.cash : 0, cost = prtBuildCost(S, t, it, true);
      render(); o.buildBtns = q('[data-act="prt-b"]').length >= 4;
      A['prt-b']({ v: it.id + '|0|1' });
      o.express = { fit: it.cars[0] === 'fit', mean: Math.abs(t.car[k] - before - it.g / 2) < 1e-9, paid: !t.fin || Math.abs(cash - t.fin.cash - cost) < 1e-6,
        off: Math.abs(prtOff(S, t, ds[0], k) - it.g / 2) < 1e-9 && Math.abs(prtOff(S, t, ds[1], k) + it.g / 2) < 1e-9 };
      const c = circuitFor(S, S.cal[S.round]), p0 = carPerf3(t, c, P2.v3, ds[0]), p1 = carPerf3(t, c, P2.v3, ds[1]), pm = carPerf3(t, c, P2.v3);
      o.perf = k === 'rel' ? true : p0.r > pm.r && p1.r < pm.r && Math.abs((p0.r + p1.r) / 2 - pm.r) < 1e-9;
      const R = makeRace2(S, S.cal[S.round], S.drivers.map(d => d.id), {}); const fr = R.cars.filter(f => f.t === t);
      o.relOff = fr.length === 2 && fr.every(f => typeof f.relOff === 'number');
      render(); o.hidden = !!q('.prv-car')[0].querySelector('.prv-mk i.new') && !st.fit[st.fit.length - 1].seen;
      /* car 2 normal build: on the car after the next race; the first car's part shows its truth after that race */
      A['prt-b']({ v: it.id + '|1|0' }); o.queued = st.q.length === 1 && it.cars[1] === 'q';
      mgrRace(S); o.after1 = { fitted: it.cars[1] === 'fit', seen: st.fit.filter(f => f.id === it.id && f.car === 0)[0].seen, even: Math.abs(prtOff(S, t, ds[0], k)) < 1e-9, said: st.msg.some(m => /works on track|slower on track/.test(m.t)) };
      /* undecided: the engineers build after one race */
      st.des.done = prtNeed(S, st.des); mgrRace(S); const it2 = st.ready[st.ready.length - 1]; mgrRace(S);
      o.auto = !!it2 && !!it2.cars[0] && !!it2.cars[1];
      /* the AI's own package never fires for your team */
      o.noAi = devThresholdLead(S, t, 5, null) > 1e6;
      /* old screen when the design office is off */
      S.mgr.noPrt = true; render(); o.off = /Upgrade project/.test(document.body.textContent) && !q('.prv-pt').length; S.mgr.noPrt = false;
      /* winter: everything resets, both cars equal */
      while (S.round < seasonRounds(S)) mgrRace(S); endSeason(S); startNewSeason(S, null, null);
      const st2 = prtState(S); o.winter = st2.s === S.season && !st2.ready.length && !st2.q.length && PARTS.every(k => !st2.inst[0][k] && !st2.inst[1][k]);
      UI.screen = 'hub'; UI.mtab = 'car'; render(); o.render2 = q('.prv-pt').length === 8;
      return o;
    });
    ck('design office is on for a manager save', r.on, r);
    ck('race hours go into the design (not the AI package)', Object.values(r.hours).every(Boolean), r.hours);
    ck('Car tab: two cars, the design office, eight parts, the grid', Object.values(r.tab).every(Boolean), r.tab);
    ck('another part keeps the hours of an engineers\' pick', r.swap, r);
    ck('focus and rush are set', r.opts, r);
    ck('a finished design comes out of the tunnel with an estimate', Object.values(r.tunnel).every(Boolean), r.tunnel);
    ck('build buttons for both cars', r.buildBtns, r);
    ck('express: fitted now, paid, team mean +half, cars apart', Object.values(r.express).every(Boolean), r.express);
    ck('race pace: the car with the part is faster, the mean is the team rating', r.perf, r);
    ck('race cars carry their reliability offset', r.relOff, r);
    ck('a new part shows "?" until it has raced', r.hidden, r);
    ck('normal build waits in the factory', r.queued, r);
    ck('after the race: second car fitted, truth told, cars even', Object.values(r.after1).every(Boolean), r.after1);
    ck('undecided parts: the engineers build both after one race', r.auto, r);
    ck('the AI package timing never fires for your team', r.noAi, r);
    ck('old screen when the office is off', r.off, r);
    ck('winter: parts cleared, both cars equal, tab renders', r.winter && r.render2, r);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 500))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
