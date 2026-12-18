/* 2.21.1: AI qualifying: a single mid-session run only with 0.6 s in hand over the last safe car (not just five places);
   cars expected in the top five rarely go out before Q3. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage(); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready);
    const r = await pg.evaluate(() => {
      seedRnd(41); S = newProCareer('QA', 'pace', 7, 'f1'); closeModal();
      const st = { bad: 0, mid: 0, top5: 0, out: 0 };
      for (let k = 0; k < 300; k++) {
        const ci = S.cal[k % S.cal.length], Q = qkInit(S, ci, 0), exp = Q.alive.slice().sort((a, b) => Q.base[a].t - Q.base[b].t);
        for (let si = 0; si < 3; si++) {
          const al = Q.alive.slice().sort((a, b) => Q.base[a].t - Q.base[b].t);
          if (si < 2) al.forEach(di => { if (qlAiPlan(Q, di, si).runs === 'mid') { st.mid++; const cut = al[QK.cut[si] - 1]; if (Q.base[cut].t - Q.base[di].t < QL.midGap) st.bad++; } });
          qkSession(Q, null);
          if (si === 1) exp.slice(0, 5).forEach(di => { st.top5++; if (!Q.alive.includes(di)) st.out++; });
        }
      }
      st.rate = st.out / st.top5; return st;
    });
    ck('no single mid-session run without 0.6 s in hand over the last safe car', r.bad === 0 && r.mid > 0, r);
    /* one career, one pre-season test, 300 sessions: the rate moves with the seed. 2.61 over seeds 41-45: 6.0 6.8 5.5 7.4 7.5%
       (mean 6.6); 2.62: 6.3 6.9 7.3 7.3 5.5% (mean 6.7). The line sits at 8%, well under the 9.6% before the fix. */
    ck('cars expected in the top five go out before Q3 in under 8% of sessions (was 9.6%)', r.rate < 0.08, r);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 400))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
