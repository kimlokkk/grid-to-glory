/* Random taps through a pro driver career on a phone (3.4): every page, sheet, weekend and winter. Looks for page errors, a fall back to an old page, NaN text, sideways scroll and dead ends. node qa/d3mk.js [seconds] [seeds] [index.html] */
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const secs = +process.argv[2] || 60, seeds = (process.argv[3] || '1,2,3').split(',').map(Number), b = await chromium.launch(); const bad = new Map(), acts = {}; let taps = 0, seasons = 0, weekends = 0;
  await Promise.all(seeds.map(async (seed, k) => {
    const pg = await b.newPage({ viewport: k % 2 ? { width: 360, height: 640 } : { width: 390, height: 844 }, isMobile: true, hasTouch: true }); const last = () => pg.evaluate(() => (window.__t || []).slice(-6).join(' > ')).catch(() => '');
    pg.on('pageerror', async e => { const m = 'error ' + e.message + ' ' + (e.stack || '').split('\n')[1]; if (!bad.has(m)) bad.set(m, seed + ': ' + await last()); }); pg.on('download', d => d.cancel().catch(() => {})); pg.on('filechooser', () => {});
    await pg.goto('file://' + path.resolve(process.argv[4] || 'index.html')); await pg.waitForFunction(() => STORE.ready);
    await pg.evaluate(async seed => {
      save = function () {}; DGO.on = false; window.open = () => null; let r = seed * 7919; const R = n => (r = (r * 48271) % 2147483647) % n; window.__t = []; window.__a = {}; window.__f = {}; window.__w = 0;
      seedRnd(seed); S = newProCareer('Test Driver', ['race', 'pace', 'cons'][seed % 3], 7, seed % 2 ? 'f3' : 'f2'); A['onb-style']({ v: ['casual', 'std', 'expert'][seed % 3] }); closeModal(); UI.screen = 'hub'; UI.tab = 'utama'; render();
      const NO = /^(wipe|wipe-go|new-go|successor-world|successor-new|mgr-enter|export|import|import-go|hall-import|hall-export|hof-export|sp-open|menu|wk-quit|retire|new|load|sp-.*|f-.*)$/, note = (k, d) => { if (!__f[k]) __f[k] = seed + ': ' + __t.slice(-6).join(' > ') + (d ? ' | ' + d : ''); };
      const race = () => { const ci = S.cal[S.round]; trainingPrepare(S); evaluationPrepare(S, ci); const X = runRace2(S, ci, qualiGrid2(S, ci), {}); let fl = null; X.cars.forEach(f => { if (!f.dnf && f.best < 900 && (!fl || f.best < fl.best)) fl = f; }); X.fl = { di: fl.di, t: fl.best }; finishRace(S, { ci: X.ci, c: X.c, fl: X.fl, cls: X.cls.map(f => ({ car: { d: f.d, di: f.di, isP: f.isP, grid: f.grid, dnf: f.dnf }, pos: f.pos, dnf: !!f.dnf })) }, 4); };
      const vis = e => { const q = e.getBoundingClientRect(); return !e.disabled && q.width > 0 && q.height > 0 && getComputedStyle(e).visibility !== 'hidden'; }; let same = 0, prev = '';
      window.__run = () => {
        const M = document.querySelector('#modal > *') ? document.querySelector('#modal') : null, ov = document.querySelector('.qov,.dwe .qov'), live = typeof RUN !== 'undefined' && RUN && RUN.R && !RUN.R.done && UI.screen === 'wk' && UI.wk && UI.wk.step === 'race';
        P3.err.splice(0).forEach(e => note('fell back: ' + String(e).slice(0, 200))); const t = document.body.innerText, m = t.match(/.{0,24}(\bNaN\b|undefined|\[object).{0,24}/); if (m) note('text ' + m[0]); if (document.documentElement.scrollWidth > innerWidth + 1) note('sideways ' + UI.screen + '/' + UI.tab);
        if (!M && ['hub', 'review', 'season', 'wk'].includes(UI.screen) && !document.querySelector('.d3:not(.tvs)')) note('old page ' + UI.screen + '/' + UI.tab + '/' + (UI.wk ? UI.wk.step : ''));
        if (!M && UI.screen === 'hub' && S.round < seasonRounds(S) && !R(60)) { __t.push('RACES'); for (let i = 0; i < 6 && S.round < seasonRounds(S); i++) race(); render(); return; }
        if (!R(25)) { S.xp += 40; S.wallet.balance += 0.2; }
        if (live && !M && !R(8)) { __t.push('r-ff'); A['r-ff'](); return; }
        const tv = document.getElementById('tvs'); if (tv && !M) { if (R(3)) return; const q = [...tv.querySelectorAll('button')].filter(vis), e = q[R(q.length || 1)] || tv; if (e.dataset.act) { __a[e.dataset.act] = (__a[e.dataset.act] || 0) + 1; __t.push(e.dataset.act); } e.click(); return; }   /* a scene covers the page */
        let L = [...(M || ov || document).querySelectorAll('[data-act]')].filter(e => vis(e) && !NO.test(e.dataset.act)); if (M) { const X = L.filter(e => e.closest('#modal')); if (X.length) L = X; }
        const tp = M && [...M.querySelectorAll('[data-tap]')].filter(vis); if (tp && tp.length && (!L.length || !R(3))) { const q = tp[R(tp.length)]; __t.push('tap ' + q.dataset.tap); __a['tap ' + q.dataset.tap] = 1; q.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerType: 'touch' })); return; }
        if (M && !L.length) { window.__c = (window.__c || 0) + 1; if (window.__c > 400) { note('a dialog with no way out: ' + M.innerText.slice(0, 60)); window.__c = 0; closeModal(); } return; } window.__c = 0;   /* a player cannot close a mini game by force either */
        if (!L.length) { same++; if (same > 40) { note('no buttons ' + UI.screen + '/' + UI.tab); same = 0; UI.screen = 'hub'; UI.tab = 'utama'; D3.st.sh = ''; render(); } return; } same = 0;
        const go = L.filter(e => /^(season-end|rev-done|season-start|next-season|market-sign|wk-start|set-go|q-fin|q-next|s-go|r-done|r-next)$/.test(e.dataset.act)), e = go.length && !R(9) ? go[R(go.length)] : L[R(L.length)], a = e.dataset.act; if (a === 'wk-start') __w++;
        __a[a] = (__a[a] || 0) + 1; __t.push(a + (e.dataset.v ? ':' + e.dataset.v : '')); if (__t.length > 40) __t.shift(); e.click(); if (a === 'comeback-go' || a === 'retire') return;
        if (S.playerRetired || UI.screen === 'retire' || UI.screen === 'menu' || UI.screen === 'new') { seedRnd(++seed); S = newProCareer('Test Driver', 'race', 7, 'f3'); closeModal(); UI.screen = 'hub'; UI.tab = 'utama'; render(); }
      };
    }, seed);
    const T0 = Date.now(); while (Date.now() - T0 < secs * 1000) { await pg.evaluate(async () => { for (let i = 0; i < 25; i++) { __run(); await new Promise(r => setTimeout(r, 12)); if (document.querySelector('#modal > *')) await new Promise(r => setTimeout(r, 25)); } }); taps += 25; }
    const r = await pg.evaluate(() => ({ f: __f, a: __a, s: S.season, w: __w })); Object.keys(r.f).forEach(x => { if (!bad.has(x)) bad.set(x, r.f[x]); }); Object.keys(r.a).forEach(x => { acts[x] = (acts[x] || 0) + r.a[x]; }); seasons += r.s; weekends += r.w; await pg.close();
  }));
  bad.forEach((v, x) => console.log('  FAIL ' + x + ' <= ' + v.slice(0, 260))); console.log(taps + ' steps, ' + Object.keys(acts).length + ' kinds of button, ' + seasons + ' seasons, ' + weekends + ' weekends; ' + JSON.stringify(acts));
  const n = 3, ok = +!bad.size + +(Object.keys(acts).length > 45) + +(weekends > 0); console.log('RESULT ' + ok + '/' + n); await b.close();
})();
