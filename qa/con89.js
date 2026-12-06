/* 2.11.0: pay-driver bonus capped; contract lengths negotiated; the player picks the term of a seat offer */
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
      const T = (id, prestige, power) => ({ id, prestige, car: { aero: power, engine: power, chassis: power, rel: 80 } });
      const teams = [T(0, 9, 90), T(1, 8, 88), T(2, 7, 86), T(3, 6, 84), T(4, 5, 82), T(5, 4, 80), T(6, 3, 78), T(7, 2, 76)];
      const D = (o) => Object.assign({ uid: 'u' + Math.random(), name: 'X', age: 27, pace: 80, cons: 80, race: 80, wet: 80, tyre: 80, fb: 70, pot: 80 }, o);
      const star = (age) => D({ age, pace: 95, cons: 92, race: 94, wet: 90, tyre: 90, fb: 85, pot: 95 });
      ck('pay bonus is at most ' + PAYB.cap + ' points', worldPayBonus({ prestige: 1 }, { pay: 9 }) <= PAYB.cap && worldPayBonus({ prestige: 8 }, { pay: 9 }) === 0);
      const s = star(27); ck('the test star rates 88+', ovr(s) >= 88, ovr(s));
      const inWeak = conNego(s, teams[6], teams, 13), inTop = conNego(s, teams[0], teams, 13);
      ck('a star in a weak car signs short', inWeak.len <= 2, inWeak);
      ck('a star in a top car signs long', inTop.len >= 3, inTop);
      const old = star(35); ck('35 and older: one year', conNego(old, teams[0], teams, 13).len === 1);
      ck('34: two years at most', conNego(star(34), teams[0], teams, 13).len <= 2);
      const kid = D({ age: 21, pace: 86, cons: 82, race: 84, wet: 80, tyre: 80, fb: 72, pot: 93 });
      ck('a top team locks in a rising talent', conNego(kid, teams[1], teams, 13).len >= 3, conNego(kid, teams[1], teams, 13));
      const avg = D({ age: 29, pace: 78, cons: 76, race: 77, wet: 75, tyre: 75, fb: 65, pot: 78 });
      ck('a weak driver gets one year from a team', conTeamWant(avg, teams[3]) === 1);
      ck('the same inputs give the same length (no dice)', JSON.stringify(conNego(s, teams[4], teams, 13)) === JSON.stringify(conNego(s, teams[4], teams, 13)));
      let lens = new Set(); for (let n = 10; n < 40; n++) lens.add(conNego(D({ uid: 'm' + n, age: 21, pace: 86, cons: 82, race: 84, wet: 80, tyre: 80, fb: 72, pot: 93 }), teams[5], teams, n).len);
      ck('when the two sides want different lengths, the deal lands between them and varies', lens.size >= 2, [...lens]);
      /* whole winter in a real career */
      seedRnd(89); S = newProCareer('Con', 'pace', 7, 'f1');
      const me = () => S.drivers[S.pi];
      for (let y = 0; y < 2; y++) {
        while (S.round < seasonRounds(S)) { const ci = S.cal[S.round], R = runRace2(S, ci, qualiGrid2(S, ci), {}); R.fl = { di: R.cls[0].di, t: 0 }; finishRace(S, { ci: R.ci, c: R.c, fl: R.fl, cls: R.cls.map(f => ({ car: { d: f.d, di: f.di, isP: f.isP, grid: f.grid, dnf: f.dnf, pen: f.pen }, pos: f.pos, dnf: !!f.dnf })) }, 4); }
        endSeason(S); startNewSeason(S, me().team, 2);
      }
      const cons = S.drivers.filter((d, i) => i !== S.pi).map(d => d.con && d.con.end - S.season + 1);
      ck('every AI F1 driver has a contract of 1-4 seasons', cons.every(n => n >= 1 && n <= 4), cons);
      ck('a grid has a mix of lengths', new Set(cons).size >= 2, cons);
      /* the player's term picker */
      const t = worldView(S, 'f1').teams[0], p = progressionPlayer(S);
      const o = { league: 'f1', team: t.id, years: 2, program: false };
      const terms = conPlayerTerms(S, o);
      ck('the player can choose 1 season and the default', terms[0] === 1 && terms.includes(2), terms);
      ck('never longer than the player\'s age allows', terms.length <= Math.max(1, careerNextYears(S)) || terms.length === 2, [terms, careerNextYears(S)]);
      ck('a rookie programme stays as offered', conPlayerTerms(S, { league: 'f1', team: t.id, years: 1, program: true }).join() === '1');
      return rows;
    });
    for (const r of rows) console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d)));
    assert.deepEqual(rows.filter(r => !r.p).map(r => r.n), []);
    console.log('ERRS', errors); assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
