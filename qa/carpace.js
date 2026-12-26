require('./oldpages');
/* Car pace (2.6.13): every screen shows the same car pace rank (Team HQ header, blueprint, ladder, regulation outlook); the ladder shows
   the trend since the first race; every package is logged; the Story pack has your car, each team's pace trend and upgrades. */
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
    const rows = await pg.evaluate(() => {
      const rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
      seedRnd(7); S = newProCareer('Pace', 'pace', 7, 'f1');
      for (let i = 0; i < 10; i++) { const ci = S.cal[S.round], R = runRace2(S, ci, qualiGrid2(S, ci), {}); let fl = null; R.cars.forEach(f => { if (!f.dnf && f.best < 900 && (!fl || f.best < fl.best)) fl = f; }); R.fl = { di: fl.di, t: fl.best }; finishRace(S, { ci: R.ci, c: R.c, fl: R.fl, cls: R.cls.map(f => ({ car: { d: f.d, di: f.di, isP: f.isP, grid: f.grid, dnf: f.dnf }, pos: f.pos, dnf: !!f.dnf })) }, 4); }
      if (A['onb-style']) A['onb-style']({ v: 'casual' }); closeModal(); UI.screen = 'hub'; UI.tab = 'team'; UI.teamSub = 'car'; render(); const txtCar = document.querySelector('#app').innerText.replace(/\s+/g, ' '); UI.teamSub = 'overview'; render();
      const t = myTeam(), want = teamPaceRank(S, t.id), txt = document.querySelector('#app').innerText.replace(/\s+/g, ' ') + ' ' + txtCar;
      const head = (txt.match(/CAR PACE #(\d+)/i) || [])[1], bp = (txt.match(/#(\d+) of 10 · reliability/i) || [])[1], lad = document.querySelector('.cp-card .f1g-per b');
      ck('Team HQ header, blueprint and ladder show the same car pace rank', +head === want && +bp === want && lad && lad.textContent === '#' + want, [head, bp, lad && lad.textContent, want]);
      const ex = rgExposure(S, 'minor'), L = Array.isArray(ex) ? ex : ex.rows;
      ck('the regulation outlook uses the same car pace rank for every team', S.teams.every(x => L.find(r => r.id === x.id).rank === teamPaceRank(S, x.id)));
      ck('the ladder shows the trend since the first race', !!document.querySelector('.cp-rows.cp-trend .cp-row em.cp-up, .cp-rows.cp-trend .cp-row em.cp-dn, .cp-rows.cp-trend .cp-row em.cp-eq') && S.paceS && S.paceS.r === 0);
      ck('every package is logged, small', S.upg && S.upg.cur.s === S.season && S.upg.cur.L.length > 5 && JSON.stringify(S.upg).length < 4000, S.upg && S.upg.cur.L.length);
      const sp = storyPackText('latest');
      ck('the Story pack has your car, its trend and its upgrades in MY DRIVER', /Your car: .* car pace [\d.]+ \(#\d+ of 10\)/.test(sp) && /Car pace trend: [\d.]+ \(#\d+\) at round 1/.test(sp));
      ck('the Story pack lists each team\'s upgrades this season', (sp.match(/Upgrades in S1 \(\d+ packages/g) || []).length >= 5);
      ck('the help text no longer counts reliability in car pace', /Reliability is shown on its own/.test(document.querySelector('.cp-card').innerHTML) && !/Chassis and Reliability/.test(document.querySelector('.cp-card').innerHTML));
      /* a contract offer from every F1 team names that team's car pace rank */
      const bad = S.teams.filter(t => { const o = { league: 'f1', team: t.id, pay: 5, years: 2, reason: 'test', package: { academy: 0, grant: 0, own: 0, cost: 0 } }; const h = marketOfferHTML(o), m = h.match(/Car pace<\/small><b>#(\d+)/) || h.match(/>Car<\/[^>]*>\s*<[^>]*>#(\d+)/); return !m || +m[1] !== teamPaceRank(S, t.id); });
      ck('a contract offer from every F1 team shows its car pace rank', bad.length === 0, bad.map(t => t.short));
      ck('the offer card (older layout) and the pre-season news use the car pace rank too', typeof f1Rank !== 'function' || TEAMS.every((t, i) => f1Rank(t.id) === TEAMS.slice().sort((a, b) => (b.car.aero + b.car.engine + b.car.chassis) - (a.car.aero + a.car.engine + a.car.chassis)).indexOf(t) + 1));
      return rows;
    });
    for (const r of rows) console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d)));
    assert.deepEqual(rows.filter(r => !r.p).map(r => r.n), []);
    console.log('ERRS', errors); assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
