/* 2.79.0: qualifying on a computer (src/qx176.js): the session and the timing on the left, one column per driver (his result,
   his run plan or "out", his engine), Enter runs the session; after Q3 the timing, the starting grid with both engines, the grid. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const url = pathToFileURL(path.resolve(__dirname, '../index.html')).href;
    const start = async (W, H, extra) => {
      const pg = await browser.newPage(Object.assign({ viewport: { width: W, height: H } }, extra || {})); pg.on('pageerror', e => errors.push(e.message));
      await pg.goto(url); await pg.waitForFunction(() => STORE.ready); await pg.evaluate(() => { P3.on = false; });   /* the older console: it stands in when the 3.0 screens cannot be used (qa/p3.js, qa/p3w.js test those) */
      await pg.evaluate(() => { seedRnd(11); S = mgrNewCareer('QA Quali PC', 'eng'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]); mgrRace(S);
        /* a Q1 that splits the two cars: one through, one out */
        const SAVE = JSON.stringify(S), go = sd => { UI.mw = null; S = migrate(JSON.parse(SAVE)); UI.screen = 'hub'; render(); A['mw-go0'](); if (UI.dgo) A['dgo-go'](); A['mw-q0'](); seedRnd(sd); };
        for (let sd = 1; sd <= 40; sd++) { go(sd); A['mw-q'](); const M = UI.mw; if (mwMine(S, S.teams[M.team]).filter(d => M.Q.alive.indexOf(d.id) >= 0).length === 1) { go(sd); break; } } });
      return pg;
    };
    /* what each driver's column holds: the plan and the engine bay must be his */
    const cols = () => {
      const b = e => e.getBoundingClientRect(), ds = mwMine(S, S.teams[UI.mw.team]), cs = [...document.querySelectorAll('.qx-drv')];
      return cs.map((c, i) => {
        const d = ds[i], pl = c.querySelector('.qv-plan [data-act="mw-ql"]'), pu = c.querySelector('.mwf-pu [data-act="mwf-pu"]');
        return { left: Math.round(b(c).left), top: Math.round(b(c).top), plan: pl ? pl.dataset.v.split('|')[0] === String(d.uid) : null, pu: pu ? pu.dataset.v.split('|')[0] === String(d.id) : null,
          out: !!c.querySelector('.qv-verdict.out'), garage: !!c.querySelector('.qx-garage'), vd: c.querySelector('.qv-verdict') ? c.querySelector('.qv-verdict').textContent : '' };
      });
    };
    const pg = await start(1440, 900);
    /* evaluate the column helper in the page */
    await pg.evaluate('window.__cols = ' + cols.toString());
    const Q0 = await pg.evaluate(() => {
      const q = s => document.querySelector(s), b = s => q(s).getBoundingClientRect(), c = __cols();
      return { ses: !!q('.pcx-col .qx-ses') && /Q1 next/i.test(q('.qx-ses h2').textContent) && !!q('.qx-ses .qx-none'), two: c.length === 2 && c[0].plan && c[1].plan && c[0].pu && c[1].pu && c[1].left > c[0].left && Math.abs(c[0].top - c[1].top) < 2,
        left: b('.qx-ses').right <= Math.min.apply(null, c.map(x => x.left)), stray: document.querySelectorAll('.mwf-pu').length === 2 && document.querySelectorAll('.qx-drv .mwf-pu').length === 2,
        kb: !!q('.pcx-abar [data-act="mw-q"] .qx-kb'), fitW: document.documentElement.scrollWidth <= innerWidth };
    });
    ck('before Q1: the session on the left, one column per driver with his own run plan and engine', Object.values(Q0).every(Boolean), Q0);
    /* Enter runs the session */
    await pg.keyboard.press('Enter'); await pg.waitForTimeout(150);
    const Q1 = await pg.evaluate(() => {
      const M = UI.mw, c = __cols(), q = s => document.querySelector(s), ds = mwMine(S, S.teams[M.team]), alive = ds.map(d => M.Q.alive.indexOf(d.id) >= 0);
      return { qn: M.qn === 1, alive, cols: c, tower: !!q('.pcx-col .qx-ses ~ .qv-tower, .pcx-col .qv-tower'), sameCol: q('.qx-ses').closest('.pcx-col') === q('.qv-tower').closest('.pcx-col'),
        done: q('.qx-ses li.done') && /P\d/.test(q('.qx-ses li.done em').textContent), stray: document.querySelectorAll('.mwf-pu').length === document.querySelectorAll('.qx-drv .mwf-pu').length };
    });
    ck('Enter runs Q1; timing under the session; each session lists where your cars finished', Q1.qn && Q1.tower && Q1.sameCol && Q1.done && Q1.stray, Q1);
    const oneOut = Q1.alive.indexOf(false), oneIn = Q1.alive.indexOf(true);
    ck('a driver out in Q1 keeps his column: "out", the garage note and his engine; the other keeps plan and engine, side by side',
      oneOut >= 0 && oneIn >= 0 && Q1.cols[oneOut].out && Q1.cols[oneOut].garage && Q1.cols[oneOut].pu && Q1.cols[oneOut].plan === null &&
      Q1.cols[oneIn].plan && Q1.cols[oneIn].pu && !Q1.cols[oneIn].out && Q1.cols[1].left > Q1.cols[0].left && Math.abs(Q1.cols[0].top - Q1.cols[1].top) < 2, Q1);
    /* Q2 done: the Q1 casualty is still shown out, from his Q1 result */
    const Q2 = await pg.evaluate(() => { A['mw-q'](); const c = __cols(); return { qn: UI.mw.qn, c, n: document.querySelectorAll('.qx-drv').length }; });
    const o2 = Q2.c[oneOut] || {};
    ck('after Q2: the driver out in Q1 still shows "Out in Q1 · Starts P.." with his engine', Q2.qn === 2 && Q2.n === 2 && o2.out && /Out in Q1/.test(o2.vd) && /Starts P1[1-9]|Starts P20/.test(o2.vd) && o2.pu, Q2);
    /* the engine pick still works from its new place */
    const pu = await pg.evaluate(() => { const c = document.querySelectorAll('.qx-drv')[1], t = c.querySelector('.mwf-pu .pu-tile.new'); if (!t) return { none: true }; t.click(); const c2 = document.querySelectorAll('.qx-drv')[1]; return { on: !!c2.querySelector('.mwf-pu .pu-tile.new.on') }; });
    ck('picking an engine in a driver column sticks', pu.on, pu);
    /* after Q3: timing left, the grid with both engines in the middle, the formation right; Enter goes on to the strategy */
    const G = await pg.evaluate(() => {
      A['mw-q'](); const q = s => document.querySelector(s), b = s => q(s).getBoundingClientRect(), st = q('.qv-start'), gc = q('.qv-gridcard'), tw = q('.qv-tower'), pus = q('.qx-pus');
      return { qn: UI.mw.qn === 3, order: !!(st && gc && tw && pus) && b('.qv-tower').right <= b('.qv-start').left && b('.qv-start').right <= b('.qv-gridcard').left && b('.qx-pus').top >= b('.qv-start').bottom - 1,
        bays: pus && pus.querySelectorAll('.mwf-pu').length === 2 && document.querySelectorAll('.mwf-pu').length === 2, oneNext: document.querySelectorAll('[data-act="mw-strat"]').length === 1,
        fitW: document.documentElement.scrollWidth <= innerWidth, h1: Math.round(q('.qv-start h1').getBoundingClientRect().height) };
    });
    ck('after Q3: timing left, starting grid and both engines in the middle, the formation right, one Next button', G.qn && G.order && G.bays && G.oneNext && G.fitW && G.h1 < 180, G);
    await pg.keyboard.press('Enter'); await pg.waitForTimeout(150);
    ck('Enter on the grid goes on to the strategy', await pg.evaluate(() => UI.mw.step === 'strat'), null);
    /* a smaller laptop: no sideways scroll, columns still per driver */
    const sm = await start(1366, 768); await sm.evaluate('window.__cols = ' + cols.toString());
    const s = await sm.evaluate(() => { A['mw-q'](); const c = __cols(); return { n: c.length, side: c.length === 2 && c[1].left > c[0].left, fitW: document.documentElement.scrollWidth <= innerWidth }; });
    ck('1366x768: two driver columns, no sideways scroll', s.n === 2 && s.side && s.fitW, s);
    const ph = await start(390, 844, { hasTouch: true, isMobile: true });
    const p = await ph.evaluate(() => ({ none: !document.querySelector('.qx-ses') && !document.querySelector('.qx-drv'), plans: document.querySelectorAll('.qv-plan').length === 2, fits: document.documentElement.scrollWidth <= innerWidth }));
    ck('phone: the qualifying screen it had', Object.values(p).every(Boolean), p);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 600))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
