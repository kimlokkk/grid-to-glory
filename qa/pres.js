require('./oldpages');
/* Prestige (2.6.15): the panel is in the team dossier and Team HQ, fits a phone, the effects use the real formulas,
   and the next-winter projection (current constructors' place as the newest season) matches what the winter does, within its noise. */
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
      const race = () => { const ci = S.cal[S.round], R = runRace2(S, ci, qualiGrid2(S, ci), {}); let fl = null; R.cars.forEach(f => { if (!f.dnf && f.best < 900 && (!fl || f.best < fl.best)) fl = f; }); R.fl = { di: fl.di, t: fl.best }; finishRace(S, { ci: R.ci, c: R.c, fl: R.fl, cls: R.cls.map(f => ({ car: { d: f.d, di: f.di, isP: f.isP, grid: f.grid, dnf: f.dnf }, pos: f.pos, dnf: !!f.dnf })) }, 4); };
      const proj = t => { const d = document.createElement('div'); d.innerHTML = presHTML(t); const m = d.textContent.match(/heading to ~([0-9.]+)/); return m ? +m[1] : null; };
      seedRnd(21); S = newProCareer('Pres', 'pace', 7, 'f1');
      ck('every F1 team has a panel with its prestige', S.teams.every(t => presHTML(t).indexOf(t.prestige.toFixed(1) + '<i>/10') >= 0));
      const t0 = S.teams[0], d = document.createElement('div'); d.innerHTML = presHTML(t0);
      ck('sponsor pull uses the sponsor formula', d.textContent.indexOf('~$' + Math.round(spxTotal(t0)) + 'M') >= 0);
      ck('with the new money rules prestige no longer shows an upgrade budget row (it no longer scales upgrades)', rd2On(S) && d.textContent.indexOf('Upgrade budget') < 0);
      let err = [];
      for (let s = 0; s < 3; s++) {
        for (let i = 0; i < seasonRounds(S); i++) race();
        const p = S.teams.map(proj), p0 = S.teams.map(t => t.prestige); endSeason(S); startNewSeason(S, S.drivers[S.pi].team, 2);
        S.teams.forEach((t, i) => err.push(Math.abs(t.prestige - p[i])));
        ck('season ' + (s + 2) + ': last winter shows the change', S.teams.every((t, i) => t.presPrev && Math.abs(t.presPrev.v - p0[i]) < 0.01 && presHTML(t).indexOf('Last winter') >= 0));
      }
      ck('prestige moved at all', err.length && S.teams.some(t => Math.abs(t.prestige - t.presPrev.v) > 0.05));
      ck('the projection matches the winter within its noise (max error under 0.6, mean under 0.2)', Math.max(...err) < 0.6 && err.reduce((a, x) => a + x, 0) / err.length < 0.2, [Math.max(...err), err.reduce((a, x) => a + x, 0) / err.length]);
      { const same = migrate(JSON.parse(JSON.stringify(S))); ck('a career begun on this version keeps its prestige on load', same.teams.every((t, i) => t.prestige === S.teams[i].prestige));
        const old = JSON.parse(JSON.stringify(S)); delete old.presFix; old.atr.from = old.season; old.teams[2].prestige = 2; const tg = (() => { const k = S.teams[2], p0 = k.prestige; k.prestige = 2; const v = prestigeTarget(S, k); k.prestige = p0; return v; })();
        const M = migrate(old); ck('an older save moves half way to its results target, once', Math.abs(M.teams[2].prestige - (2 + (tg - 2) * 0.5)) < 0.01 && M.teams[2].presFixed.from === 2, [M.teams[2].prestige, tg]);
        const M2 = migrate(JSON.parse(JSON.stringify(M))); ck('loading it again changes nothing', M2.teams.every((t, i) => t.prestige === M.teams[i].prestige));
        const k = M.teams[2], keep = S; S = M; delete k.presPrev; ck('the panel says it was set from results', presHTML(k).indexOf('Set from results') >= 0); S = keep; }
      { const keep = S, old = JSON.parse(JSON.stringify(S)); delete old.presFix; old.atr.from = old.season; old.teams.forEach(t => { delete t.presPrev; t.prestige = 2; });
        S = old; save(); UI.screen = 'menu'; const f = sfCareer(); ck('a file saved from the menu carries the updates of the new version', f.presFix === 1 && f.teams.some(t => t.prestige !== 2), f.presFix);
        A['continue'](); const st = loadSave(); ck('continuing writes the updated career back at once', st && st.presFix === 1 && st.teams.some(t => t.prestige !== 2), st && st.presFix);
        S = keep; save(); }
      if (A['onb-style']) A['onb-style']({ v: 'casual' }); closeModal(); UI.screen = 'hub'; UI.tab = 'team'; UI.teamSub = 'business'; render();
      ck('Team HQ shows the panel for your team', document.querySelectorAll('.pr-card').length === 1 && document.documentElement.scrollWidth <= 391);
      const t = S.teams[4]; pdOpen({ kind: 'team', league: 'f1', index: t.id });
      const c = document.querySelector('#modal .pr-card'); ck('the team dossier overview shows it, nothing cut off', c && c.scrollWidth <= c.clientWidth + 1 && c.textContent.indexOf(t.prestige.toFixed(1)) >= 0);
      return rows;
    });
    for (const r of rows) console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d)));
    assert.deepEqual(rows.filter(r => !r.p).map(r => r.n), []);
    console.log('ERRS', errors); assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
