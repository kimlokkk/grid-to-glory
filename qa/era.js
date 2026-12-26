require('./oldpages');
/* Era rating (2.53, era149.js): the car numbers on screen add the time the whole grid has found over the winters (S.chn.sec / P2.carK).
   Display only: the sim, bars, gaps and ranks use the raw values; reliability never carries the era. Plays two seasons with real races
   and reports the grid's shown car pace before and after each winter (it used to drop every winter, from the mean reset). */
const { chromium } = require('playwright');
const { assert } = require('./flow');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [];
  try {
    const pg = await browser.newPage({ viewport: { width: 390, height: 844 } });
    pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready);
    const out = await pg.evaluate(() => {
      const rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d }), log = [];
      const race = () => { const ci = S.cal[S.round], R = runRace2(S, ci, qualiGrid2(S, ci), {}); let fl = null; R.cars.forEach(f => { if (!f.dnf && f.best < 900 && (!fl || f.best < fl.best)) fl = f; }); R.fl = { di: fl.di, t: fl.best }; finishRace(S, { ci: R.ci, c: R.c, fl: R.fl, cls: R.cls.map(f => ({ car: { d: f.d, di: f.di, isP: f.isP, grid: f.grid, dnf: f.dnf }, pos: f.pos, dnf: !!f.dnf })) }, 4); };
      const mean = (f) => S.teams.reduce((a, t) => a + f(t), 0) / S.teams.length;
      const ladder = () => { closeModal(); UI.screen = 'hub'; UI.tab = 'team'; UI.teamSub = 'overview'; render(); return document.querySelector('.cp-card'); };
      seedRnd(7); S = newProCareer('Era', 'pace', 7, 'f1'); if (A['onb-style']) A['onb-style']({ v: 'casual' });
      ck('a new career shows the raw numbers (no era yet)', eraPts(S) === 0 && eraPace(myTeam()) === teamPace(myTeam()) && eraLine(S) === '');
      for (let s = 0; s < 2; s++) {
        while (S.round < seasonRounds(S)) race();
        const end = { raw: mean(teamPace), shown: mean(t => eraPace(t)), sec: S.chn.sec || 0, me: eraPace(myTeam()) };
        endSeason(S); startNewSeason(S, myTeam().id, 1);
        const start = { raw: mean(teamPace), shown: mean(t => eraPace(t)), sec: S.chn.sec || 0, me: eraPace(myTeam()), reg: S.regLast && S.regLast.season === S.season ? S.regLast.kind : '' };
        log.push({ season: S.season, end, start });
      }
      /* the winter: the raw mean is pulled back, the shown number keeps the time the field found (unless major rules came in) */
      const w = log[0];
      ck('the era points are the field\'s lap time in car points', Math.abs(eraPts(S) - S.chn.sec / P2.carK) < 1e-9 && S.chn.sec !== 0, [S.chn.sec, eraPts(S)]);
      ck('the first winter (no new rules) adds the time found to the shown number', w.start.reg === 'major' || w.start.shown - w.end.shown > w.start.raw - w.end.raw + 10, w);
      /* screens */
      const t = myTeam(), ep = eraPts(S), card = ladder();
      const rowsL = [...card.querySelectorAll('.cp-slide[data-k="pace"] .cp-row')], list = S.teams.slice().sort((a, b) => teamPace(b) - teamPace(a));
      ck('the pace ladder shows car pace plus the era', rowsL.every((r, i) => r.querySelector('b').textContent === (teamPace(list[i]) + ep).toFixed(1)), rowsL.map(r => r.querySelector('b').textContent));
      ck('the gaps in the ladder are unchanged (raw differences)', rowsL.every((r, i) => list[i] === t || r.querySelector('.cp-d').textContent === ((teamPace(list[i]) - teamPace(t) > 0 ? '+' : '') + (teamPace(list[i]) - teamPace(t)).toFixed(1))));
      const aero = card.querySelector('.cp-slide[data-k="aero"] .cp-row.on b'), rel = card.querySelector('.cp-slide[data-k="rel"] .cp-row.on b');
      ck('part tabs carry the era, reliability does not', aero.textContent === (t.car.aero + ep).toFixed(1) && rel.textContent === (typeof relEff === 'function' ? relEff(S, t) : t.car.rel).toFixed(1), [aero.textContent, rel.textContent]);
      ck('the ladder says what the era adds, and explains it', /Era [+-][\d.]+: the whole grid laps [\d.]+ s (faster|slower) than in S\d+/.test(card.textContent) && /carry the era/.test(card.innerHTML));
      UI.teamSub = 'car'; render(); const bp = document.querySelector('.tg-bp');
      const tile = bp && [...bp.querySelectorAll('.tg-bp-tile-v b')].map(b => +b.textContent), want = TG_PARTS.map(k => k[0] === 'rel' && typeof relEff === 'function' ? Math.round(relEff(S, t)) : Math.round(eraShow(t.car[k[0]], k[0])));   /* 2.62: the reliability tile is the race number (rel158) */
      ck('the blueprint shows the era rating and the same car pace', bp && JSON.stringify(tile.sort()) === JSON.stringify(want.sort()) && bp.querySelector('.tg-bp-pace b').textContent === eraPace(t).toFixed(1), [tile, want]);
      ck('the blueprint bars stay on the raw values', [...bp.querySelectorAll('.tg-bp-tile > i u')].every(u => parseFloat(u.style.width) <= 100));
      const sp = storyPackText('latest'), m = sp.match(/Your car: .* car pace ([\d.]+) \(#\d+ of 10\)/);
      ck('the Story pack uses the same number as the screen', m && m[1] === eraPace(t).toFixed(1), m && m[1]);
      return { rows, log };
    });
    for (const w of out.log) console.log('S' + (w.season - 1) + ' end → S' + w.season + ' start' + (w.start.reg ? ' (' + w.start.reg + ' rules)' : '') + ': grid raw ' + w.end.raw.toFixed(1) + ' → ' + w.start.raw.toFixed(1) + ', shown ' + w.end.shown.toFixed(1) + ' → ' + w.start.shown.toFixed(1) + ' (era ' + (w.start.sec / 0.045).toFixed(1) + '), your car shown ' + w.end.me.toFixed(1) + ' → ' + w.start.me.toFixed(1));
    for (const r of out.rows) console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d)));
    assert.deepEqual(out.rows.filter(r => !r.p).map(r => r.n), []);
    console.log('ERRS', errors); assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
