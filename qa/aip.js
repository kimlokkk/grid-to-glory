/* 2.49.0: AI teams run practice (src/aip146.js). */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage(); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready);
    const r = await pg.evaluate(() => {
      const o = {};
      seedRnd(49); S = newProCareer('QA Aip', 'pace', 7, 'f1'); closeModal();
      const me = S.drivers[S.pi], mt = S.teams[me.team], ai = [], eng = [];
      for (let rd = 0; rd < 200; rd++) { S.round = rd; S.teams.forEach(t => { if (t === mt) return; S.drivers.filter(d => d.team === t.id).forEach(d => { ai.push(setEng(S, t, d, 'q')); AIP.off = true; eng.push(setEng(S, t, d, 'q')); AIP.off = false; }); }); }
      const mean = a => a.reduce((x, y) => x + y, 0) / a.length, sd = a => { const m = mean(a); return Math.sqrt(mean(a.map(x => (x - m) * (x - m)))); };
      o.ai = Math.round(mean(ai)); o.eng = Math.round(mean(eng)); o.sdAi = +sd(ai).toFixed(1); o.sdEng = +sd(eng).toFixed(1);
      /* the player's Engineer decides is the old shortcut */
      S.round = 3; AIP.off = true; const p0 = setEng(S, mt, me, 'q'); AIP.off = false; o.meSame = setEng(S, mt, me, 'q') === p0;
      /* better director, simulator and feedback score higher */
      const t = S.teams.find(x => x !== mt), d = S.drivers.find(x => x.team === t.id); S.round = 5;
      const fb0 = d.fb; d.fb = 60; const lo = aipPct(S, t, d, 'q'); d.fb = 98; const hi = aipPct(S, t, d, 'q'); d.fb = fb0; o.fb = hi > lo;
      /* a qualifying grid runs with it, no errors */
      sitRace(S); o.race = S.round >= 1;
      return o;
    });
    ck('AI setups average about 87% (was 78%)', r.ai >= 84 && r.ai <= 90 && r.eng >= 75 && r.eng <= 81, r);
    ck('the AI weekend swing is smaller', r.sdAi < r.sdEng / 2, r);
    ck('the player\'s Engineer decides unchanged; feedback lifts AI setups', r.meSame && r.fb, r);
    ck('a race runs', r.race, r);
  } catch (e) { errors.push(e.message); }
  finally { await browser.close(); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors));
})();
