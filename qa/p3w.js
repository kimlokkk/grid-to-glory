/* 3.0.0: a whole race weekend on the new screens (src/p3k201.js, src/p3r202.js), clicked with the mouse and the keyboard: practice with the
   sliders, qualifying, strategy, the live race with calls, pit options and modes, the result, the story pack, back to Home. Three window sizes. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path'), fs = require('node:fs');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  const url = pathToFileURL(path.resolve(__dirname, '../index.html')).href;
  const week = async ([w, h]) => {
    const T = w + 'x' + h + ': ', pg = await browser.newPage({ viewport: { width: w, height: h }, acceptDownloads: true }); pg.on('pageerror', e => errors.push(T + e.message)); await pg.goto(url); await pg.waitForFunction(() => STORE.ready);
    await pg.evaluate(async () => {
      seedRnd(11); DGO.on = false; S = mgrNewCareer('QA Weekend', 'eng'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]); mgrRace(S); closeModal();
      S.mgr.mww = { s: S.season, r: S.round, w: { type: 'kering', start: 999, end: 999, int: 0 } }; UI.screen = 'hub'; UI.mtab = 'hq'; render();
      for (let i = 0; i < 80; i++) { await new Promise(r => setTimeout(r, 100)); if (P3.packs.core == 2 && P3.packs.people == 2 && !P3.busy && !P3.queue.length) break; }
      window.FIT = (sel) => { const o = P3.err.splice(0).map(e => e.slice(0, 160)); if (!document.querySelector('.h3')) o.push('old look'); if (document.documentElement.scrollHeight > innerHeight + 2 || document.documentElement.scrollWidth > innerWidth + 2) o.push('page too big'); document.querySelectorAll(sel || '.kac button,.pwm').forEach(b => { const r = b.getBoundingClientRect(); if (r.width && (r.bottom > innerHeight + 2 || r.right > innerWidth + 2 || r.top < -2)) o.push('cut: ' + b.innerText); }); return o; };
      window.HOLD = () => { if (UI.mwRaf) { cancelAnimationFrame(UI.mwRaf); UI.mwRaf = 0; } const M = UI.mw; M.run.pause = true; M.run.lights = false; };
      window.TICK = kind => { const M = UI.mw; HOLD(); let n = 0; while (!M.R.done && n++ < 30000) { const c = mwTick(S, M); if (!c) continue; if (!kind || c.k === kind) { M.call = c; break; } M.call = c; A['mw-cb']({ v: c.k === 'pit' ? 'pstay|' + c.di : c.k === 'mates' ? 'to|free' : c.k === 'dnf' ? 'ok' : 'stay' }); HOLD(); } mwPaint(S, M, true); return M.call && M.call.k; };
    });
    const st = () => pg.evaluate(() => { const M = UI.mw; return { step: M && M.step, call: M && M.call && M.call.k, pause: M && M.run && M.run.pause, spd: M && M.run && M.run.spd, pick: M && M.pick }; }), fit = s => pg.evaluate(s => FIT(s), s), bad = {};
    const note = async k => { const f = await fit(); if (f.length) bad[k] = f; };
    /* practice */
    await pg.click('.nr [data-act="mw-go0"]'); await note('practice');
    const sl = pg.locator('.kt').first(), bx = await sl.boundingBox(), v0 = await sl.locator('i').innerText(); await pg.mouse.move(bx.x + bx.width * 0.5, bx.y + 4); await pg.mouse.down(); await pg.mouse.move(bx.x + bx.width * 0.82, bx.y + 4, { steps: 5 }); await pg.mouse.up(); const v1 = await sl.locator('i').innerText();
    await pg.keyboard.press('ArrowLeft'); const v2 = await sl.locator('i').innerText(), mine = await pg.evaluate(() => Object.values(UI.mw.fp.cars).map(c => !!c.mine));
    ck(T + 'practice: a slider moves with the mouse and the arrow keys, only his car becomes your setup', v1 !== v0 && +v2 === +v1 - 1 && mine.filter(Boolean).length === 1, { v0, v1, v2, mine });
    const seen = []; for (let i = 0; i < 12; i++) { const s = await st(); if (s.step === 'race') break; seen.push(s.step); await pg.evaluate(() => document.activeElement && document.activeElement.blur()); await pg.keyboard.press('Enter'); await pg.waitForTimeout(80); await note(i + ' after ' + s.step); }
    ck(T + 'Enter goes through practice, qualifying and strategy to the race', (await st()).step === 'race' && ['fp', 'q', 'strat'].every(k => seen.includes(k)), seen); ck(T + 'every weekend page is in the new look and fits', !Object.keys(bad).length, bad);
    /* the race: speeds, pause, the call answers by number and by Enter */
    await pg.evaluate(() => { HOLD(); mwPaint(S, UI.mw, true); }); const k = {}; await pg.keyboard.press('3'); k.s3 = (await st()).spd; await pg.keyboard.press('2'); k.s2 = (await st()).spd; await pg.keyboard.press('1'); k.s1 = (await st()).spd; await pg.evaluate(() => { HOLD(); mwPaint(S, UI.mw, true); }); await pg.keyboard.press('Space'); k.go = (await st()).pause; await pg.keyboard.press('Space'); k.stop = (await st()).pause; await pg.evaluate(() => HOLD());
    ck(T + 'race keys: 1 2 3 set the speed, Space goes and pauses', k.s3 === 16 && k.s2 === 6 && k.s1 === 2 && k.go === false && k.stop === true, k);
    const c = { k: await pg.evaluate(() => TICK('pit')) }; c.fit = await fit('#p3r button'); c.txt = await pg.locator('.mwr-ans button').allInnerTexts(); await pg.keyboard.press('3'); c.pick = (await st()).pick != null; await pg.keyboard.press('Escape'); c.back = (await st()).pick == null && (await st()).call === 'pit'; const di = await pg.evaluate(() => UI.mw.call.di); await pg.keyboard.press('2'); c.stay = await pg.evaluate(d => { const f = UI.mw.R.cars.find(x => x.di === d); const q = UI.mw.call; return !(q && q.k === 'pit' && q.di === d) && !f.pitReq; }, di);   /* the race goes on at once, so the other car may already have a call of its own */
    ck(T + 'a pit call: three answers; 3 opens the other tyres, Esc goes back, 2 stays out', c.k === 'pit' && !c.fit.length && c.txt.length === 3 && c.pick && c.back && c.stay, c);
    /* box from the driver's own panel, a mode, the race plan */
    const b = await pg.evaluate(() => { HOLD(); const M = UI.mw, f = pwCars(M.R).filter(x => pwLive(x) && !x.pitReq)[0]; mwPaint(S, M, true); window.DI = f.di; const x = document.querySelector('[data-act="mw-pick"][data-v="' + f.di + '"],[data-act="mw-box"][data-v^="' + f.di + '"]'); if (!x) return { no: 1 }; x.click(); HOLD(); mwPaint(S, M, true); return { open: M.pick === f.di, tys: document.querySelectorAll('[data-act="mwx-sel"]').length, err: FIT('#p3r button') }; });
    await pg.keyboard.press('3'); await pg.keyboard.press('Enter'); b.req = await pg.evaluate(() => { HOLD(); const f = UI.mw.R.cars.find(x => x.di === DI); return f.pitReq; });
    ck(T + 'Box on his panel: five tyres, a key picks, Enter boxes him', b.open && b.tys === 5 && !b.err.length && b.req === 'H', b);
    const m = await pg.evaluate(() => { HOLD(); const M = UI.mw, f = pwCars(M.R).filter(pwLive)[0], o = {}; mwPaint(S, M, true); const v = raceMode(f, 'push') === 2 ? 0 : 2; document.querySelector('[data-act="mw-mode"][data-v="' + f.di + '|push|' + v + '"]').click(); o.set = raceMode(f, 'push') === v && f.bot.push === v; HOLD(); mwPaint(S, M, true); const dk0 = document.getElementById('p3r').classList.contains('dk'); document.querySelector('.dkb').click(); o.dark = document.getElementById('p3r').classList.contains('dk') !== dk0; document.querySelector('.dkb').click();
      const tl = document.querySelector('.tli.ed'); if (tl) { tl.click(); HOLD(); o.plan = !!document.querySelector('.p3sm'); A['ste-ok']({}); HOLD(); } else o.plan = 'none'; return o; });
    ck(T + 'race modes, the moon button and the race plan work', m.set && m.dark && m.plan, m);
    /* the rest of the race: Enter takes the suggested answer every time */
    let calls = 0; for (let i = 0; i < 60; i++) { const x = await pg.evaluate(() => TICK()); if (!x || await pg.evaluate(() => UI.mw.R.done)) break; calls++; const p = await pg.locator('.mwr-ans button').count(); if (!p) { ck(T + 'every call has an answer', false, x); break; } const e = await fit('#p3r button'); if (e.length) bad['call ' + x] = e; await pg.keyboard.press('Enter'); await pg.evaluate(() => HOLD()); if ((await st()).call) { ck(T + 'Enter answers the call', false, x); break; } }
    const over = await pg.evaluate(() => UI.mw.R.done); await pg.waitForTimeout(150); await pg.evaluate(() => mwPaint(S, UI.mw, true)); await pg.keyboard.press('Enter'); await pg.waitForTimeout(150);
    ck(T + 'Enter answers every call to the flag, then opens the result; nothing is cut', over && calls > 0 && (await st()).step === 'res' && !Object.keys(bad).length && !(await fit()).length, { over, calls, st: await st(), bad });
    const [dl] = await Promise.all([pg.waitForEvent('download', { timeout: 15000 }), pg.click('[data-act="spb-dl"]')]), txt = fs.readFileSync(await dl.path(), 'utf8'); ck(T + 'the story pack downloads from the result', /-r2-story-pack\.txt$/.test(dl.suggestedFilename()) && /2\/\d+ rounds completed/.test(txt), dl.suggestedFilename());
    await pg.click('.h3 .kac .yes'); await pg.waitForTimeout(150); const hm = await pg.evaluate(() => ({ r: S.round, scr: UI.screen, tab: UI.mtab, nr: !!document.querySelector('.h3 .nr'), fit: FIT() })); ck(T + 'back to Home, one race later', hm.r === 2 && hm.scr === 'hub' && hm.nr && !hm.fit.length, hm); await pg.close();
  };
  try { await Promise.all([[1920, 940], [1280, 665], [1366, 625]].map(week)); } catch (e) { ck('no crash', false, String(e && e.stack || e).slice(0, 500)); }
  await browser.close(); ck('no page errors', !errors.length, errors.slice(0, 5));
  let ok = 0; rows.forEach(r => { if (r.p) ok++; console.log((r.p ? 'ok   ' : 'BAD  ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d || null).slice(0, 700))); });
  console.log('RESULT ' + ok + '/' + rows.length); process.exit(ok === rows.length ? 0 : 1);
})();
