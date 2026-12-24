/* 2.79.0: the manager race on a computer, laid out like F1 Manager (src/mwx175.js): tower left, circuit centre, race view /
   weather / track / radio right, a panel per driver along the bottom with pause and speed over the map, Pit Options on BOX. */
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
      await pg.evaluate(() => { seedRnd(11); S = mgrNewCareer('QA Race PC', 'eng'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]); mgrRace(S); UI.screen = 'hub'; render(); A['mw-go0'](); if (UI.dgo) A['dgo-go'](); A['mw-q0'](); A['mw-q'](); A['mw-q'](); A['mw-q'](); A['mw-strat'](); A['mw-go']();
        const M = UI.mw; if (UI.mwRaf) { cancelAnimationFrame(UI.mwRaf); UI.mwRaf = 0; } M.run.lights = false; const l = document.querySelector('.mwr-lights'); if (l) l.remove(); M.run.pause = true;
        for (let i = 0; i < 100; i++) { const c = mwTick(S, M); if (c) A['mw-cb']({ v: c.k === 'pit' ? 'pstay|' + c.di : 'stay' }); if (UI.mwRaf) { cancelAnimationFrame(UI.mwRaf); UI.mwRaf = 0; } M.run.pause = true; } mwPaint(S, M, true); });
      return pg;
    };
    const pg = await start(1440, 900);
    const L = await pg.evaluate(() => {
      const q = s => document.querySelector(s), b = s => { const e = q(s); return e ? e.getBoundingClientRect() : null; }, cs = [...document.querySelectorAll('.mwx .mwr-card')];
      const tw = b('.mwx-tw'), mp = b('.mwx>.rmapc'), sd = b('.mwx-side'), c0 = cs[0] && cs[0].getBoundingClientRect(), c1 = cs[1] && cs[1].getBoundingClientRect();
      return { mwx: !!q('.mwr.mwx'), cols: !!(tw && mp && sd && tw.right <= mp.left && mp.right <= sd.left), tower: !!q('.mwx-tw #mw-tower .pcx-twr'), towerFull: tw && c0 && tw.bottom >= c0.bottom - 2,
        cards: cs.length === 2 && c0.top >= mp.bottom - 1 && c1.left >= c0.right && Math.abs(c0.top - c1.top) < 2, strip: cs.every(c => c.querySelector('.pcx-trs')), tl: cs.every(c => c.querySelector('.mwx-tl .mwp-tl')),
        modes: cs.every(c => c.querySelectorAll('.mwf-row').length === 3 && c.querySelector('.mwr-box')), ctl: !!q('.mwx>.rmapc #mwx-ctl .mwx-pp') && !!q('#mwx-ctl .mwx-sp'),
        trk: /Surface/.test(q('#mwx-trk').textContent) && /Laps left/.test(q('#mwx-trk').textContent), feed: !!q('#mwx-feed p.new'), menu: !!q('.mwx-sb [data-act="mw-sheet"]'), wx: !!q('.mwx-side #mwr-wx .wx'),
        fits: document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight + 1 };
    });
    ck('layout: tower left full height, circuit centre, race view right, two driver panels below', Object.values(L).every(Boolean), L);
    const sp = await pg.evaluate(() => { const o = { a: UI.mw.run.spd }; document.querySelector('#mwx-ctl .mwx-sp button:last-child').click(); o.b = UI.mw.run.spd; document.querySelector('#mwx-ctl .mwx-sp button:first-child').click(); o.c = UI.mw.run.spd; document.querySelector('#mwx-ctl .mwx-pp').click(); o.pp = UI.mw.run.pause; if (UI.mwRaf) { cancelAnimationFrame(UI.mwRaf); UI.mwRaf = 0; } UI.mw.run.pause = true; mwPaint(S, UI.mw, true); return o; });
    ck('‹ speed › and pause under the map', sp.a === 2 && sp.b === 6 && sp.c === 2, sp);
    const call = await pg.evaluate(() => { const M = UI.mw; let n = 0; while (!M.R.done && n++ < 30000) { const c = mwTick(S, M); if (c) { M.call = c; break; } } mwPaint(S, M, true);
      const r = document.querySelector('#mw-callbox .mwr-call').getBoundingClientRect(), m = document.querySelector('.mwx>.rmapc').getBoundingClientRect(); const o = { k: M.call && M.call.k, in: r.height > 40 && r.top >= m.top - 1 && r.bottom <= m.bottom + 1 }; A['mw-cb']({ v: M.call.k === 'pit' ? 'pstay|' + M.call.di : 'stay' }); if (UI.mwRaf) { cancelAnimationFrame(UI.mwRaf); UI.mwRaf = 0; } M.run.pause = true; return o; });
    ck('a call comes up over the circuit, inside it', call.k && call.in, call);
    const po = await pg.evaluate(() => { const M = UI.mw, f = pwCars(M.R).filter(pwLive)[0]; M.run.pause = false; document.querySelectorAll('.mwx .mwr-box')[pwCars(M.R).indexOf(f)].click(); if (UI.mwRaf) { cancelAnimationFrame(UI.mwRaf); UI.mwRaf = 0; }
      const t = [...document.querySelectorAll('.mwx-cd td')].map(x => x.textContent); return { di: f.di, open: M.pick === f.di && !!document.querySelector('.mwx .mwx-po'), paused: M.run.pause && M.mwxWas, tys: document.querySelectorAll('.mwx-ty').length === 5, eng: !!document.querySelector('.mwx-ty i'), whole: t.filter(x => /~/.test(x)).every(x => /^~\d+( s)?$|^~\d+\.\d s$/.test(x.trim())), sel: M.mwxSel }; });
    await pg.keyboard.press('3'); po.h = await pg.evaluate(() => UI.mw.mwxSel); await pg.keyboard.press('Escape');
    po.esc = await pg.evaluate(() => { const o = { closed: UI.mw.pick == null && !document.querySelector('.mwx-po'), going: !UI.mw.run.pause }; if (UI.mwRaf) { cancelAnimationFrame(UI.mwRaf); UI.mwRaf = 0; } UI.mw.run.pause = true; return o; });
    await pg.evaluate(di => { A['mw-pick']({ v: String(di) }); }, po.di); await pg.keyboard.press('1'); await pg.keyboard.press('Enter');
    po.box = await pg.evaluate(di => { const f = UI.mw.R.cars.find(x => x.di === di); return { req: f.pitReq, closed: UI.mw.pick == null }; }, po.di);
    ck('Pit Options: BOX opens it and the race waits; 5 compounds, fitted vs new; keys pick, Esc cancels and goes on', po.open && po.paused && po.tys && po.eng && po.whole && po.h === 'H' && po.esc.closed && po.esc.going, po);
    ck('Pit Options: Enter boxes him for the compound picked', po.box.req === 'S' && po.box.closed, po.box);
    /* 2.89.2: the price of a stop on the screen: steady, near the real one, cheaper under a safety car, and it rolls no race dice */
    const pe = await pg.evaluate(() => { const M = UI.mw, R = M.R, f = pwCars(R).filter(pwLive)[0], sc0 = R.sc, o = {}; if (UI.mwRaf) { cancelAnimationFrame(UI.mwRaf); UI.mwRaf = 0; } M.run.pause = true;
      const s0 = _s; R.sc = null; o.n = pitEst(f, R); o.same = pitEst(f, R) === o.n; const g = mwfRejoin(R, f), h = mwxTrkHTML(M), p0 = M.pick; M.pick = f.di; const pit = mwxPitHTML(S, M); R.sc = 'SC'; o.half = Math.abs(pitEst(f, R) - o.n * 0.5) < 1e-9; o.rj = mwfRejoin(R, f) <= g;
      o.pitSc = /safety car: half price/.test(mwxPitHTML(S, M)); R.sc = 'VSC'; o.vsc = Math.abs(pitEst(f, R) - o.n * 0.7) < 1e-9; R.sc = sc0; M.pick = p0; o.shown = h.includes('~' + o.n.toFixed(1) + ' s') && pit.includes('~' + o.n.toFixed(1) + ' s'); o.dice = _s === s0;
      const xs = []; for (let i = 0; i < 2001; i++) xs.push(pitLossOf(f, R)); xs.sort((a, b) => a - b); o.med = xs[1000]; o.near = Math.abs(o.med - o.n) < 0.25; _s = s0; return o; });
    ck('the price of a stop: steady, near the real one, half under a safety car, 0.7 under a VSC, no race dice', pe.same && pe.half && pe.vsc && pe.rj && pe.pitSc && pe.shown && pe.dice && pe.near, pe);
    const fl = await pg.evaluate(() => { const M = UI.mw; if (UI.mwRaf) { cancelAnimationFrame(UI.mwRaf); UI.mwRaf = 0; } M.run.pause = true; const sc0 = M.R.sc; M.R.sc = 'SC'; mwPaint(S, M, true); const o = { sc: document.getElementById('mwr').classList.contains('sc') && document.getElementById('mwr').classList.contains('mwx') }; M.R.sc = sc0; mwPaint(S, M, true);
      let n = 0; while (!M.R.done && n++ < 40000) { const c = mwTick(S, M); if (c) A['mw-cb']({ v: c.k === 'pit' ? 'pstay|' + c.di : 'stay' }); if (UI.mwRaf) { cancelAnimationFrame(UI.mwRaf); UI.mwRaf = 0; } M.run.pause = true; } M.run.done = false; mwLoop(performance.now());
      o.end = !!document.querySelector('.mwr.mwx .mwx-tw') && !!document.querySelector('.mwr-done [data-act="mw-res"]') && !document.querySelector('#mwx-ctl .mwx-pp'); return o; });
    ck('layout holds through a safety car and the chequered flag', fl.sc && fl.end, fl);
    const sm = await start(1366, 768);
    const s2 = await sm.evaluate(() => ({ mwx: !!document.querySelector('.mwr.mwx'), fits: document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight + 1, cards: [...document.querySelectorAll('.mwx .mwr-card')].every(c => c.getBoundingClientRect().bottom <= innerHeight) }));
    ck('1366x768: fits, no scroll', Object.values(s2).every(Boolean), s2);
    const ph = await start(390, 844, { hasTouch: true, isMobile: true });
    const p = await ph.evaluate(() => ({ none: !document.querySelector('.mwx') && !document.querySelector('.mwx-tw'), cards: document.querySelectorAll('.mwr-card').length === 2, fits: document.documentElement.scrollWidth <= innerWidth }));
    ck('phone: the race screen it had', Object.values(p).every(Boolean), p);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 600))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
