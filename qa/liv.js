/* Liveries 2.0 (2.10.2): new patterns, a hand-made livery for each takeover owner */
const { chromium } = require('playwright');
const { assert } = require('./flow');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [];
  try {
    const pg = await browser.newPage({ viewport: { width: 390, height: 844 } });
    pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForTimeout(500);
    const rows = await pg.evaluate(() => {
      const rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
      seedRnd(51); S = newProCareer('Liv', 'pace', 7, 'f1');
      ck('original teams keep their livery', S.teams.every((t, i) => !LIVDEF[i] || carLivery(t) === LIVDEF[i]));
      ck('every new pattern draws something', LIVNEW.every(p => carPattern({ b: '#123456', s: '#fff', a: '#000', p }).length > 20));
      ck('each owner has its own livery and pattern', TKO_OWNERS.every(o => TKO_LIV[o.sh]) && new Set(Object.values(TKO_LIV).map(x => x.p)).size === 10);
      ck('Vantor is not a second blue', TKO_OWNERS.find(o => o.sh === 'VTR').c === '#8a5a2b');
      const T = S.teams[3], o = TKO_OWNERS[0];
      Object.assign(T, { tko: { s: S.season, owner: o.n }, short: o.sh, color: o.c });
      const L = carLivery(T);
      ck('a takeover team shows the owner livery', L.p === TKO_LIV.KES.p && L.b === o.c && L.s === TKO_LIV.KES.s, L);
      ck('it is worked out, not stored', !T.liv);
      ck('the car draws', /<svg/.test(carSVG(T, 200)) && /<svg/.test(carSVG(T, 200, true)));
      const B = S.teams[0], seen = new Set(); let news = 0;
      for (let s = 1; s <= 15; s++) { S.season = s; const x = carLivery(B); seen.add(JSON.stringify(x)); if (x.b !== B.color) ck('colour kept season ' + s, false, x); }
      S.season = 1; ck('season 1 is the classic look', carLivery(B) === LIVDEF[0]);
      ck('an original team changes design over 15 seasons', seen.size >= 3, seen.size);
      S.season = 7; ck('the same livery all season', JSON.stringify(carLivery(B)) === JSON.stringify(carLivery(B)));
      seedRnd(52); S = newProCareer('Liv2', 'pace', 7, 'f1');
      for (let k = 0; k < 4; k++) { const n0 = (S.news || []).length; S.round = seasonRounds(S); endSeason(S); startNewSeason(S, S.drivers[S.pi].team, 1, null, {}); news += (S.news || []).filter(x => x.kick === 'LIVERY').length; }
      ck('livery launches are in the news', news > 0, news);
      return rows;
    });
    for (const r of rows) console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d)));
    assert.deepEqual(rows.filter(r => !r.p).map(r => r.n), []);
    console.log('ERRS', errors); assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
