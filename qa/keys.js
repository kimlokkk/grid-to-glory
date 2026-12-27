/* Keyboard (2.6.17): every mini game can be played to the end with the keyboard only (Space, arrows, Q W A S for the pit wheels),
   result screens continue with Space after a short wait, the wheel keys follow the wheel's corner on screen. */
const { chromium } = require('playwright');
const { assert } = require('./flow');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready);
    await pg.evaluate(() => { seedRnd(2); S = newProCareer('Kb', 'pace', 7, 'f1'); if (A['onb-style']) A['onb-style']({ v: 'casual' }); closeModal(); S.settings.ckp = false; UI.screen = 'hub'; render(); });
    const games = [['lights', 'startGame(cb)', 'tap'], ['clutch', 'clutchStart(cb)', 'clutch'], ['wheels', 'pitGame(cb)', 'tap'], ['torque', 'pitTorque(cb)', 'hold'], ['release', 'pitRelease(cb)', 'tap'],
      ['brake', "brakeGame('Brake','',0.5,cb)", 'tap'], ['timing', "timingGame('T','',0.2,1.2,cb)", 'tap'], ['apex', "apexGame('A','',0.5,cb)", 'hold'], ['read', "readGame('R','atk',0.5,cb)", 'lr'],
      ['traction', "tractionGame('Tr','',2.5,cb)", 'hold'], ['quali', 'qualiGame(cb)', 'tap'], ['lane', 'laneGame(cb)', 'lr'], ['chicane', 'chicaneGame(cb)', 'lr']];
    for (const [k, call, mode] of games) {
      await pg.evaluate(([call]) => { window.__done = false; const cb = function () { window.__done = true; }; eval(call); }, [call]);
      let t = 0; const t0 = Date.now();   /* the budget is real time: the games run on real timers (read waits up to ~1.7 s a round), and counting loop passes ran out on a fast machine */
      while (Date.now() - t0 < 15000 && !(await pg.evaluate(() => window.__done))) {
        const wk = await pg.evaluate(() => { const b = document.querySelector('#modal .pty.lit'); if (!b) return null; const i = [...document.querySelectorAll('#modal .pty')].indexOf(b); const q = document.querySelector('#modal button.pq[data-k="' + i + '"]'); return q && q.dataset.key ? q.dataset.key.toLowerCase() : null; });
        if (k === 'wheels' && wk) { await pg.keyboard.press(wk); await pg.waitForTimeout(120); t += 120; continue; }
        if (mode === 'tap') await pg.keyboard.press('Space');
        else if (mode === 'hold' || mode === 'clutch') { await pg.keyboard.down('Space'); await pg.waitForTimeout(350); await pg.keyboard.up('Space'); if (mode === 'clutch') await pg.keyboard.press('ArrowRight'); }
        else await pg.keyboard.press(t % 600 < 300 ? 'ArrowLeft' : 'ArrowRight');
        await pg.waitForTimeout(250); t += 600;
      }
      ck(k + ': played to the end with the keyboard only', await pg.evaluate(() => window.__done));
      await pg.evaluate(() => { closeModal(); UI.mkey = UI.mkeyDown = UI.mkeyUp = UI.mkeyLR = null; });
    }
    const r = await pg.evaluate(() => { pitGame(function () { }); A['mg-begin'](); const m = kbWheelKeys(), pos = {}; Object.keys(m).forEach(k => { const b = m[k].getBoundingClientRect(); pos[k] = [b.left, b.top]; });
      const fine = matchMedia('(pointer: fine)').matches; A['mg-auto']();   /* ends the game and its pending light-up timer (closeModal alone let it redraw over the next modal) */
      return { ok: pos.q[0] < pos.w[0] && pos.a[0] < pos.s[0] && pos.q[1] < pos.a[1] && pos.w[1] < pos.s[1], fine }; });
    ck('the wheel keys match the corners on screen (Q top left, W top right, A bottom left, S bottom right)', r.ok, r);
    const quick = await pg.evaluate(() => { let n = 0; showModal('<h2>Done</h2><button class="btn" data-act="mg-ok">Continue</button>'); window.__n = 0; A['mg-ok'] = function () { window.__n++; }; document.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', code: 'Space', bubbles: true })); return window.__n; });
    ck('a key pressed the moment the result appears does not skip it', quick === 0);
    await pg.waitForTimeout(700); await pg.keyboard.press('Enter');
    ck('after a moment Enter continues', await pg.evaluate(() => window.__n === 1), await pg.evaluate(() => window.__n));
    for (const x of rows) console.log((x.p ? 'PASS ' : 'FAIL ') + x.n + (x.p ? '' : ' ' + JSON.stringify(x.d)));
    assert.deepEqual(rows.filter(x => !x.p).map(x => x.n), []);
    console.log('ERRS', errors); assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
