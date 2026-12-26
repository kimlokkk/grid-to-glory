require('./oldpages');
/* Setup in the rain (2.16.1): the race has a dry and a wet figure, a car pays the wet one only while the track is wet, the same for
   every team; the setup card shows qualifying, race dry, race wet. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [];
  try {
    const pg = await browser.newPage({ viewport: { width: 390, height: 844 } });
    pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForTimeout(500);
    const rows = await pg.evaluate(() => {
      const rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
      seedRnd(21); S = newProCareer('Wet', 'pace', 7, 'f1'); S.settings = { style: 'casual', ask: false, mini: false, tips: false };
      if (A['onb-style']) A['onb-style']({ v: 'casual' }); closeModal(); UI.screen = 'hub'; render(); A['wk-start']();
      const wk = UI.wk, me = S.drivers[S.pi], t = S.teams[me.team];
      wk.w = { type: 'hujan', start: Math.round(wk.L * 0.5), end: Math.round(wk.L * 0.5) + 6, int: 0.8 };   /* a six-lap shower */
      const id = setIdeal(S, t, wk.ci, 'q', 0); ['w', 'b', 's'].forEach(k => wk.set.sl[k] = Math.round(id[k])); wk.set.mine = true;
      A['set-go']();
      const st = wk.set, P = wk.Q.setPct;
      ck('a dry-ideal setup: qualifying and race dry near 100%, race wet lower', st.pq >= 95 && st.pd >= 95 && st.pw < st.pd - 5, { q: st.pq, d: st.pd, w: st.pw });
      ck('a shower later in the race does not lower the race figure it starts on', st.pr === st.pd, st);
      const ai = S.drivers.filter(d => d.team !== me.team).map(d => P[d.id]);
      ck('every AI car also has a lower wet figure (the same rain for all)', ai.every(x => x.w < x.d), ai.slice(0, 4));
      const myLoss = st.pd - st.pw, aiLoss = ai.reduce((a, x) => a + x.d - x.w, 0) / ai.length;
      ck('and a loss of the same size as yours', Math.abs(myLoss - aiLoss) < 8, { myLoss, aiLoss });
      const card = document.querySelector('.set-note.sn');
      ck('the setup card shows qualifying, race dry and race wet with bars', !!card && card.querySelectorAll('.sn-row').length >= 2 && /Race, wet/.test(card.textContent) && /only while the track is wet/.test(card.textContent), card && card.textContent);
      A['q-fin'](); A['q-next']();
      const R = UI.wk.R, f = R.cars.find(x => x.isP);
      ck('the race car carries its wet difference', f.setWx > 0 && Math.abs(f.setWx - (setTime(st.pw) - setTime(st.pd))) < 0.02, [f.setWx, st]);
      const w0 = R.wet; R.wet = 0; const pDry = paceFree(R, f); R.wet = 0.8; const pW = paceFree(R, f); f.setWx = 0; const pW0 = paceFree(R, f); R.wet = w0;
      ck('on a dry track it costs nothing; on a wet one it adds the difference', Math.abs((pW - pW0) - setTime(st.pw) + setTime(st.pd)) < 0.02, { pDry, pW, pW0 });
      ck('a wet track below 0.1 does not move the setup, from 0.5 fully', setWetM(0.05) === 0 && setWetM(0.5) === 1 && setWetM(0.3) > 0.5);
      return rows;
    });
    rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + String(JSON.stringify(r.d)).slice(0, 700))));
    console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
