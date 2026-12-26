require('./oldpages');
/* Practice and setup (2.13.0): the ideal, the hints, parc fermé, the engineer, the pit crew queue, an old save */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [];
  try {
    const pg = await browser.newPage({ viewport: { width: 390, height: 844 } });
    pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready);
    const rows = await pg.evaluate(() => {
      const rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
      const race = () => { const ci = S.cal[S.round], R = runRace2(S, ci, qualiGrid2(S, ci), {}); let fl = null; R.cars.forEach(f => { if (!f.dnf && f.best < 900 && (!fl || f.best < fl.best)) fl = f; }); R.fl = { di: fl.di, t: fl.best }; finishRace(S, { ci: R.ci, c: R.c, fl: R.fl, cls: R.cls.map(f => ({ car: { d: f.d, di: f.di, isP: f.isP, grid: f.grid, dnf: f.dnf }, pos: f.pos, dnf: !!f.dnf })) }, 4); };
      seedRnd(31); S = newProCareer('Set', 'pace', 7, 'f1'); facInit(S);
      if (A['onb-style']) A['onb-style']({ v: 'casual' }); if (typeof closeModal === 'function') closeModal();
      const me = S.drivers[S.pi], t = S.teams[me.team], ci = S.cal[S.round];
      const i1 = setIdeal(S, t, ci, 'q', 0), i2 = setIdeal(S, t, ci, 'q', 0);
      ck('the ideal is the same on a reload', JSON.stringify(i1) === JSON.stringify(i2));
      S.season++; const i3 = setIdeal(S, t, ci, 'q', 0); S.season--;
      ck('and different next season', JSON.stringify(i1) !== JSON.stringify(i3), [i1, i3]);
      const ir = setIdeal(S, t, ci, 'r', 0), iw = setIdeal(S, t, ci, 'r', 0.8);
      ck('one ideal for qualifying and the race; rain wants more wing', JSON.stringify(ir) === JSON.stringify(i1) && iw.w > ir.w, [i1, ir, iw]);
      const c = circuitFor(S, ci), sl = { w: Math.round(i1.w), b: Math.round(i1.b), s: Math.round(i1.s) };
      ck('on the ideal the setup is about 100%', setPctOf(c, i1, sl) >= 95 && Math.abs(setTime(100) + 0.132) < 0.001);
      const engs = S.drivers.map(d => setEng(S, S.teams[d.team], d, 'q')), avg = engs.reduce((a, b) => a + b, 0) / engs.length;
      ck('the engineers average close to 78%', Math.abs(avg - 78) < 8 && Math.min(...engs) >= 40 && Math.max(...engs) <= 98, engs.map(Math.round));
      /* the weekend: practice first */
      UI.screen = 'hub'; A['wk-start']();
      ck('a weekend starts with practice', UI.wk.step === 'prac' && !!document.querySelector('[data-act="set-run"]'));
      ck('the practice page fits a phone', document.documentElement.scrollWidth <= 391);
      const wk = UI.wk, Wt = setWetOf(wk.w), id = setIdeal(S, t, wk.ci, 'q', Wt.q), d0 = Math.abs(id.w - 10) + Math.abs(id.b - 10) + Math.abs(id.s - 10);
      A['set-prog']({ v: 'q' }); A['set-run']();
      const r1 = wk.set.runs[0], within = r1.lines.every(l => l.g >= 0 && l.g <= 4 && Math.abs(l.g - setGrade(Math.abs(id[l.k] - r1.sl[l.k]))) <= 2);
      ck('FP1: every slider gets a grade close to the truth, no click counts', within && !/click/.test(document.querySelector('.set-run').textContent) && /FP1/.test(document.querySelector('.set-run summary').textContent) && !!document.querySelector('.set-ts tr.me'), r1.lines);
      for (const l of r1.lines) wk.set.sl[l.k] = clamp(Math.round(wk.set.sl[l.k] + l.mid), 1, 20);
      A['set-run'](); const r2 = wk.set.runs[1];
      for (const l of r2.lines) wk.set.sl[l.k] = clamp(Math.round(wk.set.sl[l.k] + l.mid), 1, 20);
      A['set-run'](); const r3 = wk.set.runs[2];
      ck('the driver is surer session by session', r3.acc > r1.acc, [r1.acc, r3.acc]);
      for (const l of r3.lines) wk.set.sl[l.k] = clamp(Math.round(wk.set.sl[l.k] + l.mid), 1, 20);
      const pq = setPctOf(wk.c, id, wk.set.sl);
      ck('following the hints gets a good qualifying setup', pq >= 85, [pq, wk.set.sl, id]);
      ck('no fourth run', !document.querySelector('[data-act="set-run"]') && wk.set.runs.length === 3);
      A['set-go']();
      ck('then qualifying, with the setup locked and shown', UI.wk.step === 'quali' && wk.set.lock === true && wk.set.pq >= 85 && !!document.querySelector('.set-note'), { step: UI.wk.step, lock: wk.set.lock, pq: wk.set.pq, pr: wk.set.pr, note: !!document.querySelector('.set-note'), pqBefore: pq, mine: wk.set.mine });
      A['set-mv']({ k: 'w', v: 1 }); ck('the sliders are locked (parc fermé)', wk.set.sl.w === Math.round(wk.set.sl.w) && wk.set.lock);
      const qb = wk.Q.base[me.id], mate = S.drivers.find(d => d.team === me.team && d !== me);
      ck('qualifying uses the setup: the player has his own number, the teammate the engineer\'s', wk.Q.setPct[me.id].q === wk.set.pq && wk.Q.setPct[mate.id].q === Math.round(setEng(S, t, mate, 'q')), wk.Q.setPct);
      A['q-fin'](); A['q-next']();
      const R = UI.wk.R, f = R.cars.find(x => x.isP);
      ck('the race uses the race setup', Math.abs(f.setup - (wk.Q.setupD[me.id] + (typeof teamCharWet === 'function' ? teamCharWet(t, R) : 0))) < 0.2 && !!document.querySelector('.set-note'), [f.setup, wk.Q.setupD[me.id], !!document.querySelector('.set-note'), UI.wk.step, (document.querySelector('.app')||{}).innerHTML.slice(0,300)]);
      setRecord(S, UI.wk); setRecord(S, UI.wk); ck('the weekend\'s setup is kept and in the story pack', S.setLog && S.setLog.length === 1 && commitRace.toString().indexOf('setRecord') >= 0 && /Setup this season: 1 weekends, own setup in 1/.test(storyPackText('season')), S.setLog);
      ck('practice has its own tip', !!TIPS['wk:prac']);
      /* engineer decides */
      UI.wk = null; UI.screen = 'hub'; S.round++; A['wk-start']();
      A['set-eng'](); const e1 = JSON.stringify(UI.wk.set.sl); A['set-go']();
      ck('Engineer decides untouched = the team setup', UI.wk.set.mine === false && UI.wk.Q && UI.wk.set.pq === Math.round(setEng(S, t, me, 'q')), [e1, UI.wk.set]);
      /* exit during practice keeps it */
      UI.wk = null; UI.screen = 'hub'; S.round++; A['wk-start'](); A['set-mv']({ k: 'b', v: 1 }); A['set-run'](); const keepSl = JSON.stringify(UI.wk.set.sl);
      A['wk-quit'](); A['wk-start']();
      ck('Exit in practice keeps the runs and sliders', UI.wk.step === 'prac' && UI.wk.set.runs.length === 1 && JSON.stringify(UI.wk.set.sl) === keepSl);
      UI.wk = null; UI.screen = 'hub';
      /* pit crew queue */
      { let close = 0, waited = 0, far = 0, farWait = 0;
        for (let k = 0; k < 30; k++) { const ci2 = S.cal[k % S.cal.length], Rr = makeRace2(S, ci2, qualiGrid2(S, ci2), {}); const tm = k % S.teams.length, a = Rr.cars.find(x => x.team === tm), b = Rr.cars.find(x => x.team === tm && x !== a);
          let n = 0; while (!Rr.done && Rr.lap < 3 && n++ < 1e5) tick2(Rr);
          a.pitReq = 'M'; b.pitReq = 'M'; a.plan = []; b.plan = [];
          n = 0; while (!Rr.done && Rr.log.filter(e => e.k === 'pit' && (e.b === a.di || e.b === b.di)).length < 2 && n++ < 2e5) tick2(Rr);
          const pa = Rr.log.filter(e => e.k === 'pit' && (e.b === a.di || e.b === b.di)).sort((p, q) => p.t - q.t);
          if (pa.length < 2) continue; const gap = pa[1].t - pa[0].t;
          if (gap < 1.5) { close++; if (pa[1].stack) waited++; } else if (gap > 8) { far++; if (pa[1].stack) farWait++; } }
        ck('teammates arriving together: the second waits; far apart: nobody waits', (close === 0 || waited === close) && farWait === 0 && close + far > 5, { close, waited, far, farWait }); }
      /* an old save in the middle of a season */
      seedRnd(32); S = newProCareer('Old', 'pace', 7, 'f1'); for (let i = 0; i < 2; i++) race(); delete S.set91; S = migrate(S);
      UI.screen = 'hub'; A['wk-start']();
      ck('a career under way keeps the old weekend this season', S.set91.from === S.season + 1 && UI.wk.step === 'quali');
      UI.wk = null; UI.screen = 'hub';
      return rows;
    });
    rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 700))));
    console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length);
  } catch (e) { errors.push(String(e)); }
  console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
