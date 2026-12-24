/* 2.78.0: the manager race is yours (src/mwc174.js). Only the pit window, a safety car and rain stop the race; worn tyres,
   team orders and a retirement are radio lines. Stay out means stay out for the stint. Keys: Space, 1 2 3, numbers answer a
   call, Enter takes the highlighted answer. Race speed back to 1x 3x 8x. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const url = pathToFileURL(path.resolve(__dirname, '../index.html')).href;
    const pg = await browser.newPage({ viewport: { width: 1440, height: 900 } }); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(url); await pg.waitForFunction(() => STORE.ready); await pg.evaluate(() => { P3.on = false; });   /* the older console: it stands in when the 3.0 screens cannot be used (qa/p3.js, qa/p3w.js test those) */
    const race = (seed, mode) => pg.evaluate(([seed, mode]) => {
      seedRnd(seed); S = mgrNewCareer('QA Calls', 'eng'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]); mgrRace(S);
      S.mgr.mww = { s: S.season, r: S.round, w: { type: 'hujan', start: 9, end: 15, int: .7 } };
      UI.screen = 'hub'; render(); A['mw-go0'](); if (UI.dgo) A['dgo-go'](); A['mw-q0'](); A['mw-q'](); A['mw-q'](); A['mw-q'](); A['mw-strat'](); A['mw-go']();
      const M = UI.mw, R = M.R, stop = () => { if (UI.mwRaf) { cancelAnimationFrame(UI.mwRaf); UI.mwRaf = 0; } M.run.pause = true; M.run.lights = false; }; stop();
      const ids = pwCars(R).map(f => f.di), kinds = {}, per = {}; let n = 0, boxes = 0, again = 0;
      while (!R.done && n++ < 30000) {
        const c = mwTick(S, M); if (!c || !M.auto) continue; M.call = c; kinds[c.k] = (kinds[c.k] || 0) + 1;
        if (c.k === 'pit') { const f = R.cars.find(x => x.di === c.di), key = c.di + '|' + f.stops; if (per[key]) again++; per[key] = 1;
          if (mode === 'box') { boxes++; A['mw-cb']({ v: 'pbox|' + c.di + '|' + c.comp }); } else A['mw-cb']({ v: 'pstay|' + c.di }); }
        else if (c.k === 'rain' || c.k === 'dry') { if (mode === 'box') { boxes += 2; A['mw-cb']({ v: 'both' }); } else A['mw-cb']({ v: 'stay' }); }
        else A['mw-cb']({ v: c.k === 'sc' ? 'stay' : 'ok' });
        stop();
      }
      return { kinds, again, boxes, pits: R.log.filter(e => e.k === 'pit' && ids.includes(e.b)).length, done: R.done, radio: M.radio.length };
    }, [seed, mode]);
    const st = [], bx = [];
    for (const s of [11, 12, 13]) { st.push(await race(s, 'stay')); bx.push(await race(s, 'box')); }
    const loud = st.concat(bx).filter(r => ['tyre', 'mates', 'dnf'].some(k => r.kinds[k]));
    ck('only the pit window, safety car and rain stop the race', loud.length === 0 && st.every(r => r.done), { st, bx });
    ck('stay out: one pit call per driver per stint, no stop you did not make', st.every(r => r.again === 0 && r.pits === 0 && (r.kinds.pit || 0) <= 2), st);
    ck('box: the engineer asks again in the next stint, every stop is yours', bx.every(r => r.again === 0 && r.pits > 0 && r.pits <= r.boxes) && bx.some(r => (r.kinds.pit || 0) > 2), bx);
    /* speed and keys */
    await pg.evaluate(() => { seedRnd(11); S = mgrNewCareer('QA Keys', 'eng'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]); mgrRace(S); UI.screen = 'hub'; render(); A['mw-go0'](); if (UI.dgo) A['dgo-go'](); A['mw-q0'](); A['mw-q'](); A['mw-q'](); A['mw-q'](); A['mw-strat'](); A['mw-go'](); });
    const s = () => pg.evaluate(() => ({ pause: UI.mw.run.pause, spd: UI.mw.run.spd, call: UI.mw.call && UI.mw.call.k, hint: !!document.querySelector('#mw-spd .mwc-kb') }));
    const k = { spd: await pg.evaluate(() => MW.spd.map(x => x[0] + ':' + x[1]).join(' ')), start: await s() };
    await pg.keyboard.press('Space'); k.go = await s(); await pg.keyboard.press('Space'); k.pause = await s();
    await pg.keyboard.press('3'); k.s3 = await s(); await pg.keyboard.press('2'); k.s2 = await s(); await pg.keyboard.press('1'); k.s1 = await s();
    ck('speeds 1x 3x 8x as before, the race starts at 1x', k.spd === '1x:2 3x:6 8x:16' && k.start.spd === 2, k);
    ck('Space pauses and goes, 1 2 3 set the speed, keys shown', !k.go.pause && k.pause.pause && k.s3.spd === 16 && k.s2.spd === 6 && k.s1.spd === 2 && k.start.hint, k);
    const c = await pg.evaluate(() => { const M = UI.mw; if (UI.mwRaf) { cancelAnimationFrame(UI.mwRaf); UI.mwRaf = 0; } M.run.pause = true; let n = 0; while (!M.R.done && n++ < 30000) { const c = mwTick(S, M); if (c && c.k === 'pit') { M.call = c; break; } } mwPaint(S, M, true);
      const b = [...document.querySelectorAll('#mw-callbox .mwr-ans button')]; return { k: M.call && M.call.k, n: b.length, kbd: b.every((x, i) => (x.querySelector('kbd') || {}).textContent === String(i + 1)), last: b.length && b[b.length - 1].dataset.v }; });
    await pg.keyboard.press(String(c.n)); c.after = await s(); c.stayed = await pg.evaluate(() => /no more pit calls/.test(UI.mw.radio[UI.mw.radio.length - 1].t || UI.mw.radio[UI.mw.radio.length - 1].txt || JSON.stringify(UI.mw.radio[UI.mw.radio.length - 1])));
    ck('a number answers the call (numbers on the buttons)', c.k === 'pit' && c.kbd && /^pstay/.test(c.last) && !c.after.call && !c.after.pause && c.stayed, c);
    const e = await pg.evaluate(() => { const M = UI.mw; if (UI.mwRaf) { cancelAnimationFrame(UI.mwRaf); UI.mwRaf = 0; } M.run.pause = true; let n = 0; while (!M.R.done && n++ < 30000) { const c = mwTick(S, M); if (c) { M.call = c; break; } } mwPaint(S, M, true); return { k: M.call && M.call.k, pri: (document.querySelector('#mw-callbox .mwr-ans button.pri') || {}).dataset?.v || null }; });
    await pg.keyboard.press('Enter'); e.after = await s();
    ck('Enter takes the highlighted answer', !!e.k && !e.after.call && e.pri !== null, e);
    /* phone: no key hints */
    const ph = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }); ph.on('pageerror', e => errors.push(e.message));
    await ph.goto(url); await ph.waitForFunction(() => STORE.ready);
    const p = await ph.evaluate(() => { seedRnd(11); S = mgrNewCareer('QA Phone', 'eng'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]); mgrRace(S); UI.screen = 'hub'; render(); A['mw-go0'](); if (UI.dgo) A['dgo-go'](); A['mw-q0'](); A['mw-q'](); A['mw-q'](); A['mw-q'](); A['mw-strat'](); A['mw-go']();
      return { hint: !!document.querySelector('.mwc-kb'), kbd: !!document.querySelector('#mw-callbox kbd'), fits: document.documentElement.scrollWidth <= innerWidth }; });
    ck('phone: no key hints, still fits', !p.hint && !p.kbd && p.fits, p);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 600))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
