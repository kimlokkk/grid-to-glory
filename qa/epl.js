/* 2.90.0 (src/epl193.js): the manager's engineer plans without the rivals' error, and knows the sets that are left */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage({ viewport: { width: 1440, height: 900 } }); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready); await pg.evaluate(() => { P3.on = false; }); /* the older console: it stands in when the 3.0 screens cannot be used (qa/p3.js, qa/p3w.js test those) */
    const r = await pg.evaluate(() => {
      const o = {}, DRY = { type: 'kering', start: 999, end: 999, int: 0 }, seq = f => f.comp + f.plan.map(p => p.lap + p.comp).join(), nSets = f => f.sets ? ['S', 'M', 'H'].reduce((a, k) => a + f.sets[k].n + f.sets[k].u, 0) : -1;
      seedRnd(11); S = mgrNewCareer('QA Engineer', 'eng'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]); mgrRace(S); closeModal(); const SAVE = JSON.stringify(S);
      const race = (seed, ci, w) => { S = migrate(JSON.parse(SAVE)); seedRnd(seed); const Q = qkInit(S, ci, 0); for (let i = 0; i < 3; i++) qkSession(Q, null); return makeRace2(S, ci, qkGrid(Q), { weather: w || DRY }); };
      /* the start plan: the best on paper for both cars, the rivals and the dice as they were */
      o.n = 0; o.best = o.same = o.dice = o.sets = o.flag = true; o.moved = 0;
      for (let sd = 1; sd <= 12; sd++) {
        EPL.off = true; const A0 = race(sd, sd % CIRCUITS.length), d0 = _s; EPL.off = false; const R = race(sd, sd % CIRCUITS.length); if (_s !== d0) o.dice = false; const me = mwTeam(S).id;
        R.cars.forEach((f, i) => { const g = A0.cars[i];
          if (f.team !== me) { if (seq(f) !== seq(g) || f.eng1) o.same = false; return; }
          o.n++; if (!f.eng1) o.flag = false; if (seq(f) !== seq(g)) o.moved++; if (nSets(f) !== nSets(g)) o.sets = false;
          if (Object.keys(f.used).join() !== f.comp || f.mine) o.sets = false;
          const best = Math.min(...mwPlans(R, f).map(p => p.t)); if (Math.abs(mwPlanTime(R, f, f.comp, f.plan) - best) > 1e-6) o.best = false; });
      }
      /* in the race: steady, no dice, and what engine2's own sums say when nothing is noisy */
      let R = race(5, 3), f = R.cars.find(x => x.eng1), s0 = _s; f.lap = 5; f.eff = 4;
      const p1 = JSON.stringify(brainPlan(R, f, R.L - 4)), p2 = JSON.stringify(brainPlan(R, f, R.L - 4)); o.steady = p1 === p2 && _s === s0;
      const nz = [P2.aiNoise, R.ty]; P2.aiNoise = 0; R.ty = false; o.sums = true;
      [[f.comp, 4, 18, true], ['H', 9, 12, false], ['M', 2, 7, true], ['S', 5, 3, false]].forEach(a => { EPL.off = true; const x = planFrom(f, R, a[0], a[1], a[2], a[3], 22); EPL.off = false; const y = planFrom(f, R, a[0], a[1], a[2], a[3], 22); if (Math.abs(x.cost - y.cost) > 1e-9 || JSON.stringify(x.stops) !== JSON.stringify(y.stops)) o.sums = false; });
      P2.aiNoise = nz[0]; R.ty = true;
      /* the sets that are left */
      f.sets = { S: { n: 2, u: 0 }, M: { n: 0, u: 0 }, H: { n: 0, u: 0 } }; const fresh = planFrom(f, R, 'M', 8, 9, true, 8), uses = p => p.stops.map(x => x.comp).join('');
      f.sets.S = { n: 0, u: 2 }; const worn = planFrom(f, R, 'M', 8, 9, true, 8); f.sets = { S: { n: 0, u: 0 }, M: { n: 1, u: 0 }, H: { n: 1, u: 0 } }; const none = planFrom(f, R, 'M', 8, 9, true, 8);
      o.fresh = uses(fresh); o.worn = uses(fresh)[0] === 'S' && worn.cost > fresh.cost + 0.05; o.none = !/S/.test(uses(none)) && none.stops.length > 0;
      /* a whole race on his own plan: two dry compounds, both cars home or out */
      R = race(8, 6); let n = 0; while (!R.done && n++ < 60000) tick2(R); o.done = R.done && R.cars.filter(x => x.eng1 && !x.dnf).every(x => Object.keys(x.used).length >= 2);
      R = race(9, 6, { type: 'hujan', start: 8, end: 15, int: 0.8 }); n = 0; while (!R.done && n++ < 60000) tick2(R); o.rain = R.done && R.cars.filter(x => x.eng1 && !x.dnf).every(x => x.used.I || x.used.W);
      /* rain on its way: no stop for dry tyres in the laps before it */
      o.wait = true; o.oldWaste = 0; [true, false].forEach(off => { for (let sd = 1; sd <= 14; sd++) { EPL.off = off; const Rr = race(sd, sd % CIRCUITS.length, { type: 'hujan', start: 11, end: 18, int: 0.7 }), me = Rr.cars.filter(x => x.team === mwTeam(S).id); me.forEach(x => { x.fcErr = 0; }); let k = 0, w = 0; const h = {};
        while (!Rr.done && k++ < 60000 && Rr.lapPos < 13) { me.forEach(x => { h[x.di] = tyreHealth(x, Rr); }); const n0 = Rr.log.length; tick2(Rr); for (const e of Rr.log.slice(n0)) if (e.k === 'pit' && h[e.b] != null && SLICK[e.comp] && !Rr.sc && !/nose|puncture/.test(e.tags.join())) { if (e.lap >= 8 && (e.lap >= 10 || h[e.b] > 0.3)) w++; if (!off && e.lap >= 8 && /worn/.test(e.tags.join())) o.said = MWF.why.worn; } }
        if (off) o.oldWaste += w; else if (w) o.wait = false; } }); EPL.off = false;
      /* the Strategy page */
      UI.mw = null; S = migrate(JSON.parse(SAVE)); seedRnd(3); S.mgr.mww = { s: S.season, r: S.round, w: DRY }; UI.screen = 'hub'; A['mw-go0'](); if (UI.dgo) A['dgo-go'](); A['mw-q0'](); for (let i = 0; i < 3; i++) A['mw-q'](); A['mw-strat']();
      const c = [...document.querySelectorAll('[data-act="mw-plan"][data-v$="|eng"]')]; o.page = c.length === 2 && c.every(e => /Fastest/.test(e.querySelector('.sg-delta').textContent) && /The fastest plan on paper\. (One stop (is|takes)|Two stops (are|take)) /.test(e.textContent)); o.txt = c.map(e => e.querySelector('.sg-why').textContent);
      /* the driver career keeps its engineer */
      const t0 = offMyTeam; offMyTeam = () => null; o.drv = race(4, 2).cars.every(x => !x.eng1); offMyTeam = t0;
      return o;
    });
    ck('start plan: the fastest on paper for both cars', r.flag && r.best && r.n === 24 && r.moved > 0, r);
    ck('start plan: rivals, race dice and tyre sets untouched', r.same && r.dice && r.sets, r);
    ck('in the race: steady, rolls no dice, same sums as the engine', r.steady && r.sums, r);
    ck('sets: a used one costs more, one that is gone is no option', r.worn && r.none, r);
    ck('whole races, dry and wet, on his plan', r.done && r.rain, r);
    ck('rain on its way: no stop on good tyres just before it, and he says why when they are gone', r.wait && r.oldWaste > 0 && /last until the rain/.test(r.said), r);
    ck('Strategy page: his card is the fastest and says how close the other is', r.page, r);
    ck('only the manager\'s cars', r.drv, r);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 1200))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + Math.max(8, rows.length)); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
