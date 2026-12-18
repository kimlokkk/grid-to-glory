/* R&D 3 (2.54, rd150.js): Develop (this car) and Research (next year's car), no dice in car development, no 99 wall.
   Checks: the gate (new careers at once, older saves from the next season), parts past 99 (reliability stays at 99), the same car
   whatever the random seed (winter and in-season), a leader keeps most of its gap over the winter, the R&D card names Develop/Research,
   and RD3.off puts the old rules back. */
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
    const out = await pg.evaluate(() => {
      const rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
      const P = ['aero', 'engine', 'chassis'], pace = t => (t.car.aero + t.car.engine + t.car.chassis) / 3;
      const cars = () => S.teams.map(t => [t.car.aero, t.car.engine, t.car.chassis, t.car.rel].map(v => +v.toFixed(6)));
      const winter = () => { S.round = seasonRounds(S); const pt = S.drivers[S.pi].team; endSeason(S); startNewSeason(S, pt, 1, null, {}); };
      seedRnd(11); S = newProCareer('Rd3', 'pace', 7, 'f1'); const s0 = S.season;
      ck('a new career has R&D 3 from its first season', S.rd3 && S.rd3.from === s0 && rd3Now(S), S.rd3);
      /* the gate for older saves */
      const o1 = JSON.parse(JSON.stringify(S)); delete o1.rd3; o1.round = 5; const g1 = migrate(o1);
      ck('an older save mid-season gets it from the next season', g1.rd3.from === g1.season + 1 && !rd3On(g1) && rd3On(g1, g1.season + 1), g1.rd3);
      const o2 = JSON.parse(JSON.stringify(S)); delete o2.rd3; o2.round = 0; const g2 = migrate(o2);
      ck('an older save before the first race gets it this season', g2.rd3.from === g2.season, g2.rd3);
      /* no wall at 99 for performance parts; reliability keeps its 99 */
      ck('performance parts can pass 99, reliability cannot', partHi('aero', S) > 99 && partHi('engine', S) > 99 && partHi('rel', S) === 99, [partHi('aero', S), partHi('rel', S)]);
      /* a runaway leader: 8 points clear in every part */
      const L = S.teams[2]; P.forEach(k => { L.car[k] = Math.max(...S.teams.map(x => x.car[k])) + 4; });
      L.car.rel = 99;
      const gap0 = pace(L) - S.teams.reduce((a, t) => a + pace(t), 0) / S.teams.length;
      const snap = JSON.stringify(S);
      seedRnd(1); S = JSON.parse(snap); winter(); const A = cars(), gapA = pace(S.teams[2]) - S.teams.reduce((a, t) => a + pace(t), 0) / S.teams.length, rank = teamPaceRank(S, 2), relMax = Math.max(...S.teams.map(t => t.car.rel));
      seedRnd(2); S = JSON.parse(snap); winter(); const B = cars();
      /* aero and chassis: the research build. The engine is left out: a customer's engine follows its supplier, and supplier
         switches and the manufacturers' budgets follow people and money (principal ambition, funds), which do move by seed
         (0.25 between seeds 1 and 6 before 2.61 as well). */
      const diff = Math.max(...A.map((r, i) => Math.max(...[0, 2].map(j => Math.abs(r[j] - B[i][j])))));
      ck('the winter builds the same cars whatever the seed (no dice)', diff < 0.15, diff);
      ck('the leader is still the fastest car after the winter', rank === 1, rank);
      ck('and keeps most of its gap (at least 60%)', gapA >= 0.6 * gap0, [gap0, gapA]);
      ck('reliability never passes 99', relMax <= 99, relMax);
      /* in season: the rate and the director are steady, the same work brings the same package */
      const run = sd => { S = JSON.parse(snap); seedRnd(sd); for (let r = 1; r <= 6; r++) { S.round = r; devInSeason(S, r, []); } return cars().map(c => c.slice(0, 3)); };
      const x1 = run(3).flat(), x2 = run(4).flat(), moved = run(3).flat().some((v, i) => Math.abs(v - JSON.parse(snap).teams.map(t => [t.car.aero, t.car.engine, t.car.chassis]).flat()[i]) > 0.01);
      ck('in season the same work brings the same upgrades whatever the seed', moved && x1.every((v, i) => Math.abs(v - x2[i]) < 0.05), [moved, Math.max(...x1.map((v, i) => Math.abs(v - x2[i])))]);
      /* a car can go past 99 and the clamps keep it */
      S = JSON.parse(snap); P.forEach(k => { S.teams[2].car[k] = 112; }); winter();
      ck('a part past 99 is not cut back to 99 in the winter', Math.max(...P.map(k => S.teams[2].car[k])) > 99, P.map(k => S.teams[2].car[k].toFixed(1)));
      /* the R&D card */
      S = JSON.parse(snap); S.round = 4; const card = rdpHTML(S.teams[S.drivers[S.pi].team], false);
      ck('the R&D card splits Develop (this car) and Research (next car)', /Develop · S\d+ car/.test(card) && /Research · S\d+ car/.test(card) && /No free winter package and no luck/.test(card), card.slice(0, 300));
      /* switched off: the old rules */
      RD3.off = true; try { ck('RD3.off: the old 99 wall and the old winter are back', !rd3Now(S) && partHi('aero', S) === 99 && rd3Ceil(S, 'aero') === DEV.ceil); } finally { RD3.off = false; }
      return { rows, gap0, gapA };
    });
    console.log('leader gap before the winter ' + out.gap0.toFixed(2) + ', after ' + out.gapA.toFixed(2));
    for (const r of out.rows) console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d)));
    console.log('RESULT ' + out.rows.filter(r => r.p).length + '/' + out.rows.length);
    console.log('ERRS', errors); assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
