/* 3.0-c1 (2.28.0): the pit wall (src/pw120.js). Both cars under the player's calls through the engine's own controls. */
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
      seedRnd(5); S = mgrNewCareer('QA Wall', 'eng'); closeModal(); o.none = pwStart(S) === null;
      mgrTakeOpen(S, S.mgr.open[0]); const t = mgrTeam(S); UI.screen = 'hub'; render();
      o.btn = !!document.querySelector('[data-act="mw-go0"]') && !!document.querySelector('[data-act="mgr-race"]');
      const R = pwStart(S), cars = pwCars(R);
      o.start = { two: cars.length === 2, free: !R.toSt || (R.toSt[t.id] && R.toSt[t.id].mode === 'free') };
      /* modes: push for one car, back to auto */
      const a = cars[0], b = cars[1]; pwSet(R, a, 'push', 2); refreshRaceModes(R, a); const p2 = a.push; pwSet(R, a, 'push', -1); o.mode = { p2, auto: a.bot.push == null };
      /* calls: run to the first call, then box one car on a chosen tyre */
      const e1 = pwRun(R); o.e1 = e1.k;
      let g0 = 0; while (!R.done && !cars.some(f => pwLive(f) && !(f.hold > 0) && !f.pitReq) && g0++ < 5) pwRun(R, 1);   /* a car already in the pit lane cannot be called in */
      const live = cars.filter(f => pwLive(f) && !(f.hold > 0) && !f.pitReq)[0], st0 = live.stops || 0, k = live.comp === 'H' ? 'M' : 'H', bx = pwBox(R, live, k);
      let guard = 0; while (!R.done && (live.stops || 0) === st0 && guard++ < 50) pwRun(R, 1);
      o.box = { bx, comp: live.comp, stops: live.stops, want: k, why: R.pw.log.some(x => x.k === 'box') };
      /* team orders: hold blocks passing inside the team; the senior man ahead in the championship refuses a swap */
      pwOrder(S, R, 'hold'); o.hold = !!(R.toHold && R.toHold[t.id]); pwOrder(S, R, 'free'); o.free = !(R.toHold && R.toHold[t.id]);
      const sa = { d: { age: 34, name: 'A' } }, sb = { d: { age: 22, name: 'B' } }; const ds0 = driverStandings;
      sa.d = S.drivers.find(d => d.team === t.id); sb.d = S.drivers.find(d => d.team === t.id && d !== sa.d);
      const keep = [sa.d.age, sb.d.age, sa.d.pts, sb.d.pts]; sa.d.age = 34; sb.d.age = 22; sa.d.pts = 50; sb.d.pts = 10;
      const hi = ovr(sa.d) >= ovr(sb.d); o.obey = { senior: pwObeys(S, sa, sb) === !hi ? true : false, junior: pwObeys(S, sb, sa) === true };
      [sa.d.age, sb.d.age, sa.d.pts, sb.d.pts] = keep;
      /* the flag: the result goes in like any race */
      let n = 0; while (!R.done && n++ < 400) { const e = pwRun(R); if (e.k === 'end') break; }
      o.done = R.done; const r0 = S.round; pwFinish(S, R); o.fin = { round: S.round === r0 + 1, races: S.mgr.pw && S.mgr.pw.races === 1, pts: S.drivers.some(d => d.pts > 0), valid: worldValidate(S) };
      /* the screen */
      UI.pwR = pwStart(S); UI.pwE = { k: 'start' }; UI.screen = 'pw'; render(); const txt = document.querySelector('.app').innerText;
      o.screen = pwCars(UI.pwR).every(f => txt.includes(f.d.name)) && /RUN TO THE NEXT CALL/i.test(txt) && /SWAP THEM/i.test(txt);
      UI.pwR = null; UI.screen = 'hub';
      return o;
    });
    ck('the pit wall opens only once the player runs a team; the hub offers it next to the engineers\' race', r.none && r.btn, r);
    ck('a pit wall race: both cars, the AI team orders off for the player\'s team', r.start.two && r.start.free, r.start);
    ck('modes: push is set for the car, -1 hands it back to the engineer', r.mode.p2 === 2 && r.mode.auto, r.mode);
    ck('box: the car stops for the chosen tyre', r.box.bx === r.box.want && r.box.comp === r.box.want && r.box.why, r.box);
    ck('team orders: hold and release; the senior man ahead in the championship refuses a swap, the junior obeys', r.hold && r.free && r.obey.senior && r.obey.junior, [r.hold, r.free, r.obey]);
    ck('the flag: the race counts like any other and the world stays valid', r.done && r.fin.round && r.fin.races && r.fin.pts && r.fin.valid, r.fin);
    ck('the pit wall screen shows both drivers, the calls and the team orders', r.screen, r);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 500))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
