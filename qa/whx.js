/* 2.68.1: the last season as a driver is written to the world record with the player in it (src/whx163.js).
   Before, the seat went to a stand-in first: everyone below the player moved up a place and the runner-up was filed as champion. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage(); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready);
    const r = await pg.evaluate(() => {
      const run = (off, reloadBeforeWinter) => {
        seedRnd(5); S = newProCareer('QA Legend', 'pace', 7, 'f1'); closeModal();
        S.drivers[S.pi].pace = 99; S.drivers[S.pi].race = 99; S.drivers[S.pi].cons = 99;
        while (S.round < seasonRounds(S)) sitRace(S);
        const P = S.drivers[S.pi]; P.pts = driverStandings(S)[0].pts + 40; P.wins += 6;   /* he wins his last season */
        const N = S.season, champ = driverStandings(S)[0], myPos = driverStandings(S).indexOf(S.drivers[S.pi]) + 1;
        endSeason(S);
        WHX.off = off; mgrEnter(S); WHX.off = false;
        if (reloadBeforeWinter) S = migrate(JSON.parse(JSON.stringify(S)));
        startNewSeason(S, null, null);
        const T = migrate(JSON.parse(JSON.stringify(S))), bad = [], seen = {};
        arPeople(T).forEach(d => (d.worldHistory || []).forEach(w => {
          if (w.season !== N || w.league !== 'f1' || w.pos == null) return;
          if (seen[w.pos]) bad.push('dup P' + w.pos); seen[w.pos] = 1;
          const sh = (d.sh || []).find(h => h.s === N && (!h.league || h.league === 'f1'));
          if (d.uid !== T.mgr.uid && (!sh || sh.pos !== w.pos)) bad.push(d.name + ' P' + w.pos + ' vs ' + (sh && sh.pos)); }));
        const me = arPeople(T).find(d => d.uid === T.mgr.uid), mine = me && (me.worldHistory || []).find(w => w.season === N && w.league === 'f1');
        const p1 = arPeople(T).filter(d => (d.worldHistory || []).some(w => w.season === N && w.league === 'f1' && w.pos === 1)).map(d => d.name);
        return { myPos, mine: mine && mine.pos, p1, bad, n: Object.keys(seen).length, champ: champ.name };
      };
      return { fixed: run(false, false), old: run(true, false), oldReload: run(true, true) };
    });
    const ok = x => x.mine === x.myPos && x.bad.length === 0 && x.n === 20 && x.p1.length === 1 && x.p1[0] === x.champ;
    ck('fixed: the last season as a driver is filed with the player in it, no shifted places', ok(r.fixed), JSON.stringify(r.fixed));
    ck('old saves: the shifted season is repaired at the winter', ok(r.old), JSON.stringify(r.old));
    ck('old saves: repaired when loaded before the winter too', ok(r.oldReload), JSON.stringify(r.oldReload));
    ck('the player won his last season in this test (the case that made a phantom champion)', r.fixed.myPos === 1, r.fixed.myPos);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  await browser.close();
  rows.forEach(x => console.log((x.p ? 'PASS ' : 'FAIL ') + x.n + (x.p ? '' : ' :: ' + x.d)));
  console.log('ERRS', JSON.stringify(errors));
  const pass = rows.filter(x => x.p).length; console.log('RESULT ' + pass + '/' + rows.length);
  process.exit(pass === rows.length && !errors.length ? 0 : 1);
})();
