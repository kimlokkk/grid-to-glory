/* 2.23.0: defending costs time (src/def115.js). The car in front loses time when a quicker car sits within a second of it,
   more where passing is possible, half between team-mates; nothing under the safety car or with a slower car behind. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage(); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready);
    const r = await pg.evaluate(() => {
      seedRnd(5); S = newProCareer('QA', 'pace', 7, 'f1'); closeModal();
      const o = { flag: !!(S.def115 && S.def115.from === S.season && defOn(S)) };
      const ta = { id: 0 }, tb = { id: 1 }, mk = (t, s, gB, pF, pA, push) => ({ t, s, gB, pF, pA, lap: 5, hold: 0, push: push == null ? 2 : push });
      const run = (c, sc, a, b) => { const R = { c, sc }; defCost(R, [a, b]); return a.pA - a.pF; };
      const easy = { ot: 0.5 }, street = { ot: 0.95 };
      o.close = run(easy, 0, mk(ta, 10, 0.2, 90, 90), mk(tb, 9.9, 99, 90, 89.8));
      o.follow = run(easy, 0, mk(ta, 10, 0.2, 90, 90), mk(tb, 9.9, 99, 90, 89.8, 1));
      o.charge = (() => { const B = mk(tb, 9.9, 99, 90, 89.8, 1); B.craft = { ph: 'attack' }; return run(easy, 0, mk(ta, 10, 0.2, 90, 90), B); })();
      o.far = run(easy, 0, mk(ta, 10, 1.2, 90, 90), mk(tb, 9.9, 99, 90, 89.8));
      o.street = run(street, 0, mk(ta, 10, 0.2, 90, 90), mk(tb, 9.9, 99, 90, 89.8));
      o.mate = run(easy, 0, mk(ta, 10, 0.2, 90, 90), mk(ta, 9.9, 99, 90, 89.8));
      o.slow = run(easy, 0, mk(ta, 10, 0.2, 90, 90), mk(tb, 9.9, 99, 91, 91));
      o.sc = run(easy, 'SC', mk(ta, 10, 0.2, 90, 90), mk(tb, 9.9, 99, 90, 89.8));
      { const A = mk(ta, 10, 0.2, 90, 90), B = mk(tb, 9.9, 0.2, 90, 89.8), C = mk({ id: 2 }, 9.8, 99, 90, 89.8); defCost({ c: easy, sc: 0 }, [A, B, C]); o.train = [A.pA - A.pF, B.pA - 89.8]; }
      const a = mk(ta, 10, 0.2, 90, 90); defCost({ c: easy, sc: 0 }, [a, mk(tb, 9.9, 99, 90, 89.8)]); o.wear = a.defW;
      /* same dice, whole race: with the rule the field passes a little more, nothing breaks */
      const race = off => { DEF.off = off; seedRnd(9); const T = JSON.parse(JSON.stringify(S)); const g = S; S = T; let p = 0, c = 0, n = 0; for (let i = 0; i < 6; i++) { const ci = S.cal[i], R = runRace2(S, ci, qualiGrid2(S, ci), {}); p += R.nClean; c += R.nContact; n += R.cls.filter(f => !f.dnf).length; } S = g; DEF.off = false; return { p, c, n }; };
      o.on = race(false); o.off = race(true);
      return o;
    });
    ck('new careers have the rule from the first season', r.flag, r);
    ck('defending a quicker car 0.2 s behind costs time (0.2-0.45 s/lap at an open track)', r.close > 0.2 && r.close <= 0.45, r);
    ck('a car only following (charging, saving tyres) is a smaller threat (35%); an AI in its attack phase is a full one', Math.abs(r.follow - r.close * 0.35) < 1e-9 && Math.abs(r.charge - r.close) < 1e-9, r);
    ck('no cost with the attacker more than a second back, under the safety car or when the car behind is slower', r.far === 0 && r.sc === 0 && r.slow === 0, r);
    ck('almost nothing at a street circuit (under a fifth), half between team-mates', r.street < r.close * 0.2 && Math.abs(r.mate - r.close / 2) < 1e-9, r);
    ck('in a train the car ahead of a car under attack covers half as much', Math.abs(r.train[0] - r.close / 2) < 1e-9 && Math.abs(r.train[1] - r.close) < 1e-9, r);
    ck('defending wears the tyres a little faster (at most 8%)', r.wear > 1 && r.wear <= 1.08, r);
    ck('six races run with the rule on and off; both stay believable (20-80 passes a race, contacts under 5)', [r.on, r.off].every(x => x.n > 60 && x.p / 6 >= 20 && x.p / 6 <= 80 && x.c / 6 < 5), r);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 400))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
