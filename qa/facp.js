/* Facilities in three parts (2.14.0): wind tunnel, simulator, factory */
const { chromium } = require('playwright');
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
      seedRnd(21); S = newProCareer('Fac', 'pace', 7, 'f1'); facInit(S);
      if (A['onb-style']) A['onb-style']({ v: 'casual' }); if (typeof closeModal === 'function') closeModal();
      ck('a new career has three parts', fac4On(S) && S.fac4.from === S.season);
      const old = JSON.parse(JSON.stringify(S)); delete old.fac4; old.round = 4; const g = migrate(old);
      ck('a career under way gets them next season', g.fac4.from === g.season + 1);
      const t = S.teams[S.drivers[S.pi].team], me = S.drivers[S.pi]; facParts(t);
      t.fac.p = { wt: 5, sim: 1, fab: 3 }; t.fac.lvl = 3;
      ck('the wind tunnel drives aero upgrades, the factory the rest', facMul(t, 'aero') > facMul(t, 'chassis') && facMul(t, 'chassis') === facMul(t, 'rel') && facMul(t, 'engine') === facMul(t, 'rel'), [facMul(t, 'aero'), facMul(t, 'chassis')]);
      const a1 = setAcc(S, t, me, 0); t.fac.p.sim = 5; const a5 = setAcc(S, t, me, 0);
      ck('the simulator sharpens practice feedback', a5 > a1, [a1, a5]);
      t.fac.p.fab = 5; const b5 = facBuild(S, t); t.fac.p.fab = 1; const b1 = facBuild(S, t);
      ck('the factory builds packages faster', b5 > 1 && b1 < 1, [b1, b5]);
      t.fac.p = { wt: 3, sim: 3, fab: 3 }; t.fac.lvl = 3;
      /* the board's push: you pick the part */
      S.facLobby = -1; A['fac-lobby']({ k: 'sim' });
      ck('the push remembers the part', t.fac.pushK === 'sim' && t.fac.push > 0);
      const log = []; e4Winter(S, log);
      const v = t.fac.inv;
      ck('the chosen part gets the push', v.pk === 'sim' && v.parts.add.sim > v.parts.add.wt + 0.3, v.parts);
      ck('the level is the average of the parts', Math.abs(t.fac.lvl - (t.fac.p.wt + t.fac.p.sim + t.fac.p.fab) / 3) < 1e-9);
      ck('the money: $10M a part-level', S.teams.every(x => { const w = x.fac.inv; return !w.parts || w.push || Math.abs((w.parts.add.wt + w.parts.add.sim + w.parts.add.fab) * FAC3.partCost - w.spend) < 0.2; }));
      const tilt = S.teams.filter(x => x.fac.p && Math.abs(x.fac.p.wt - x.fac.p.fab) > 0.05).length;
      ck('teams with different philosophies build different parts', tilt >= 2, S.teams.map(x => x.fac.p));
      S.season++; ck('the panel shows the three parts and the winter line', /Wind tunnel/.test(facPanelHTML(t, 'f1')) && /Simulator/.test(facPanelHTML(t, 'f1')) && /on the simulator|simulator \+/.test(fac3Line(t)), fac3Line(t));
      S.facLobby = -1; ck('each of the three bays has its own push button', (facPartsHTML(t).match(/data-act="fac-lobby" data-k=/g) || []).length === 3 && /Tap <b>Push<\/b>/.test(facLobbyHTML(t)));
      ck('every bay shows its grid rank, level gauge and effect', (facPartsHTML(t).match(/class="fac-rk/g) || []).length === 3 && (facPartsHTML(t).match(/class="fac-gauge"/g) || []).length === 3 && /Aero/.test(facPartsHTML(t)));
      ck('the story pack explains the parts', /Three parts/.test(storyPackText('season')));
      return rows;
    });
    rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + String(JSON.stringify(r.d)).slice(0, 600))));
    console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
