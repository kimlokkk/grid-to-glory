/* Money and R&D logic (2.6.20): the cost cap limits spending (winter car and in-season income included), prestige no longer scales
   upgrade gains, the minimum R&D fund rises; new careers at once, older saves from the next season. */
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
      seedRnd(5); S = newProCareer('Rd', 'pace', 7, 'f1');
      ck('a new career starts on the new money rules', rd2On(S) && S.rd2.from === S.season);
      ck('every team starts with at least the minimum fund', S.teams.every(t => t.fin.fund >= RD2.floor - 0.01), S.teams.map(t => t.fin.fund));
      let over = [];
      for (let y = 0; y < 2; y++) { for (let i = 0; i < seasonRounds(S); i++) { race(); S.teams.forEach(t => { if (t.fin.spent > RD2.cap + 0.01) over.push([S.season, t.short, t.fin.spent]); }); } endSeason(S); startNewSeason(S, S.drivers[S.pi].team, 2); S.teams.forEach(t => { if (t.fin.spent > RD2.cap + 0.01) over.push([S.season, t.short, 'winter', t.fin.spent]); }); }
      ck('no team ever spends more than the cap in a season (winter car and in-season income included)', !over.length, over.slice(0, 4));
      ck('after a winter every fund is at least the minimum (before the facility money and the engine fee)', S.teams.every(t => t.fin.fund + ((t.fin.bd && t.fin.bd.fac) || 0) + ((t.fin.bd && t.fin.bd.eng) || 0) >= RD2.floor - 0.01));   /* 2.14: the engine fee comes after it too */
      const t = S.teams[3], run = p => { const k = t.prestige, car = Object.assign({}, t.car), kn = t.dev.kn ? Object.assign({}, t.dev.kn) : null; t.prestige = p; seedRnd(99); const r = devPackage(S, t, 1, devRank(S), { aero: 99, engine: 99, chassis: 99, rel: 99 }, null, { k: 'aero' }); t.car = car; t.prestige = k; if (kn) t.dev.kn = kn; return r.g; };   /* 2.17: a package adds know-how, so the second draw starts from the same know-how */
      ck('prestige no longer changes the gain of an upgrade', Math.abs(run(2) - run(9)) < 1e-9, [run(2), run(9)]);
      const old = JSON.parse(JSON.stringify(S)); delete old.rd2; old.round = 3; const M = migrate(old);
      ck('an older save in mid-season switches to the new rules from the next season', M.rd2 && M.rd2.from === M.season + 1 && !rd2On(M) && rd2On(M, M.season + 1));
      const old0 = JSON.parse(JSON.stringify(S)); delete old0.rd2; old0.round = 0; old0.teams[5].fin.fund = 30; old0.teams[5].fin.cash = 10; const M0 = migrate(old0);
      ck('an older save before the first race switches at once and lifts a low fund to the minimum', rd2On(M0) && Math.abs(M0.teams[5].fin.fund - RD2.floor) < 0.01 && Math.abs(M0.teams[5].fin.cash - (10 + RD2.floor - 30)) < 0.01, [M0.teams[5].fin.fund, M0.teams[5].fin.cash]);
      const tt = S.teams[0]; tt.fin.spent = RD2.cap - 1; tt.fin.cash = 60; ck('a team at the cap has no money to spend even with cash in the bank', finAvail(tt) <= 1.01, finAvail(tt));
      ck('the balance sheet explains the cap', /Cost cap: at most \$85M on the car this season/.test(finHTML(tt)));
      ck('the Story pack money line shows what is left under the cap', /cost cap \$85M \(\$1M left\)/.test(spTeams(S)));
      return rows;
    });
    for (const r of rows) console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d)));
    assert.deepEqual(rows.filter(r => !r.p).map(r => r.n), []);
    console.log('ERRS', errors); assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
