/* 3.7.0: the manager race tells you what is broken on your car (radio, driver card, pit options, result), and the team radio can be
   scrolled and stays where you are reading while new lines come in. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d }), SH = process.env.SHOTS;
  try {
    const url = pathToFileURL(path.resolve(__dirname, '../index.html')).href;
    for (const [W, H, ph] of (process.argv[2] ? JSON.parse(process.argv[2]) : [[1440, 900], [1366, 768], [390, 844, 1], [360, 640, 1]])) {
      const nm = W + 'x' + H + ' ', ctx = await browser.newContext({ viewport: { width: W, height: H }, hasTouch: !!ph, isMobile: !!ph }), pg = await ctx.newPage(); pg.on('pageerror', e => errors.push(nm + e.message));
      const shot = async n => { if (SH) { await pg.waitForTimeout(400); await pg.screenshot({ path: SH + '/rdo_' + W + n + '.png' }); } };
      await pg.goto(url); await pg.waitForFunction(() => STORE.ready);
      const a = await pg.evaluate(async () => {
        seedRnd(11); S = mgrNewCareer('QA Radio', 'eng'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]); mgrRace(S); UI.screen = 'hub'; render(); await p3Load(); A['mw-go0'](); if (UI.dgo) A['dgo-go'](); A['mw-q0'](); A['mw-q'](); A['mw-q'](); A['mw-q'](); A['mw-strat'](); A['mw-go']();
        window.hold = () => { if (UI.mwRaf) { cancelAnimationFrame(UI.mwRaf); UI.mwRaf = 0; } UI.mw.run.pause = true; }; const M = UI.mw, R = M.R; hold(); M.run.lights = false; window.step = n => { for (let i = 0; i < n && !R.done; i++) { const c = mwTick(S, M); if (c) A['mw-cb']({ v: c.k === 'pit' ? 'pstay|' + c.di : 'stay' }); hold(); } };
        while (R.lap < 4) step(1); const c = pwCars(R), o = R.cars.find(x => x.team !== M.team); window.F = c;
        const put = (f, part, lv, loss) => { f[part === 'wing' ? 'dmgW' : 'dmgF'] = loss; R.log.push({ t: R.t, lap: f.lap, k: 'dmg', b: f.di, a: o.di, part, lv, loss, cause: 'lap1', tags: ['damage'] }); }, s0 = _s;
        const g = () => p3rGaps(R).filter(x => x.f === c[0])[0].g, p0 = p3rAfter(R, p3rGaps(R), c[0]).g; c.forEach(f => { f.dmgW = 0; f.dmgF = 0; }); const clean = p3rAfter(R, p3rGaps(R), c[0]).g;
        put(c[0], 'wing', 2, 0.54); put(c[1], 'floor', 1, 0.23); const after = p3rAfter(R, p3rGaps(R), c[0]).g; mwReadLog(S, M); const dice = _s === s0; render(); mwPaint(S, M, true);
        const rad = M.radio.map(x => x.t).join('\n'), chips = [...document.querySelectorAll('.dmc')].map(e => ({ t: e.innerText, ok: e.scrollWidth <= e.clientWidth + 1 && e.getBoundingClientRect().width > 30 && e.getBoundingClientRect().right <= innerWidth }));
        return { dice, nose: Math.abs(after - clean - DMG.nose) < 1e-9, wing: /front wing broken, 0\.5s a lap slower\. Contact with/.test(rad), floor: /floor damaged, 0\.2s a lap slower\..*cannot fix the floor/.test(rad), chips };
      });
      ck(nm + 'damage: the radio says what broke, how much it costs and who did it', a.wing && a.floor, a);
      ck(nm + 'damage: both cards show it', a.chips.length === 2 && a.chips.every(x => x.ok) && /ing −0\.5s/.test(a.chips[0].t) && /Floor −0\.2s/.test(a.chips[1].t), a.chips);
      ck(nm + 'damage: a stop counts the new wing; showing it rolls no race dice', a.nose && a.dice, a);
      await shot('a');
      const p = await pg.evaluate(() => { const M = UI.mw, R = M.R, f = F[0], l = f.lap; A['mw-pick']({ v: String(f.di) }); hold(); mwPaint(S, M, true); const t = document.querySelector('#p3r,#p3v').innerText.replace(/\s+/g, ' '); return { t: /new wing too/i.test(t) && t.includes((pitEst(f, R) + DMG.nose).toFixed(1) + 's') }; });
      ck(nm + 'pit options: the time lost has the new wing in it', p.t, p); await shot('b');
      /* the radio on the pit wall: scroll it for real, let the race go on, it must stay */
      await pg.evaluate(() => { A['mw-pick']({ v: '-1' }); hold(); while (UI.mw.radio.length < 32 && UI.mw.R.lap < 14) step(1); A['mw-sheet']({ v: 'menu' }); hold(); mwPaint(S, UI.mw, true); }); await pg.waitForTimeout(350);
      const sel = ph ? '#p3v-ov .qsb' : '#p3r-wr', bx = await pg.evaluate(s => { const e = document.querySelector(s), b = e.getBoundingClientRect(); window.E0 = e; return { x: b.x + b.width / 2, y: b.y + b.height * 0.7, more: e.scrollHeight - e.clientHeight, h: b.height }; }, sel);
      const swipe = async dy => { if (!ph) { await pg.mouse.move(bx.x, bx.y); await pg.mouse.wheel(0, dy); await pg.waitForTimeout(250); return; } const c = await ctx.newCDPSession(pg); await c.send('Input.synthesizeScrollGesture', { x: bx.x, y: bx.y, yDistance: -dy, speed: 1600 }); await pg.waitForTimeout(200); };
      await swipe(ph ? 620 : 160); await shot('c');
      const w = await pg.evaluate(s => { const e = document.querySelector(s), L = e.querySelector('.rdl') || e, t0 = e.scrollTop, y = e.getBoundingClientRect().y + 30, at = () => { const p = [...L.querySelectorAll('p')].find(q => q.getBoundingClientRect().top >= y); return p && [p.innerText, Math.round(p.getBoundingClientRect().top)]; }, a = at(), n = UI.mw.radio.length;
        let same = true; for (let i = 0; i < 300 && UI.mw.radio.length < n + 3; i++) { step(1); mwPaint(S, UI.mw, true); same = same && document.querySelector(s) === e; } const b = at(); return { t0, a, b, same, n, lap: UI.mw.R.lap, added: UI.mw.radio.length - n }; }, sel);
      ck(nm + 'pit wall radio: it scrolls', bx.more > 100 && w.t0 > 60, { bx, w });
      ck(nm + 'pit wall radio: new lines do not move what you read', w.same && w.added > 0 && w.a && w.b && w.a[0] === w.b[0] && Math.abs(w.a[1] - w.b[1]) <= 2, w);
      await pg.evaluate(() => { A['mw-sheet']({ v: '' }); hold(); mwPaint(S, UI.mw, true); }); await pg.waitForTimeout(150);
      if (!ph) {
        const b = await pg.evaluate(() => { const e = document.querySelector('#p3r-rl'), r = e.getBoundingClientRect(); window.E1 = e; return { x: r.x + 60, y: r.y + r.height / 2, h: r.height }; }); await pg.mouse.move(b.x, b.y); await pg.mouse.wheel(0, 200); await pg.waitForTimeout(250);
        const q = await pg.evaluate(() => { const t = E1.scrollTop; step(20); mwPaint(S, UI.mw, true); return { t, now: E1.scrollTop, same: document.querySelector('#p3r-rl') === E1, n: E1.children.length, wide: E1.scrollWidth <= E1.clientWidth }; });
        ck(nm + 'radio beside the map: all the lines, it scrolls and stays', b.h > 40 && q.t > 100 && q.now >= q.t && q.same && q.n > 12 && q.wide, { b, q });
      }
      /* a stop fits the wing: the card is clean again, the result remembers */
      const e = await pg.evaluate(() => { const M = UI.mw, R = M.R, f = F[0]; M.auto = false; if (f.dmgW && !f.dnf) { f.pitReq = 'H'; for (let i = 0; i < 400 && f.dmgW; i++) step(1); } const o = { lap: R.lap, dnf: f.dnf, req: f.pitReq, w: f.dmgW, fixed: !f.dmgW, say: /New front wing for/.test(M.radio.map(x => x.t).join()) }; M.auto = true; mwPaint(S, M, true); o.chip = document.querySelectorAll('.dmc').length <= 1;
        while (!R.done) step(50); hold(); A['mw-res'](); render(); if (document.querySelector('.vrs')) { P3.st.vs = 'r0'; render(); } o.res = /damaged on lap/.test(document.body.innerText); return o; });
      ck(nm + 'a stop fits the wing, the card is clean, the result still says it', e.fixed && e.say && e.chip && e.res, e); await shot('d');
      await ctx.close();
    }
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 600))));
  ck('no page errors', !errors.length, errors); console.log(errors.length ? 'FAIL errors ' + errors.join(' | ').slice(0, 800) : 'PASS no page errors');
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); await browser.close();
})();
