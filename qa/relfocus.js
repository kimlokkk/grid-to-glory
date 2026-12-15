/* 2.16.8: reliability lean after breakdowns. 2+ mechanical DNFs in a team's last 5 races AND reliability below the grid average: the
   reliability weight in the part choice goes up (REL.boost) for that team only, and is put back after. Older saves from their next season. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage(); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForTimeout(400);
    const r = await pg.evaluate(() => {
      const out = {};
      seedRnd(9); S = newProCareer('Rel', 'pace', 7, 'f1'); S.relLog = { t: {} };   /* pre-season testing already logs its failures; this test counts race breakdowns from an empty log */
      out.on = relOn(S) && S.relf.from === S.season;
      const a = S.teams[2], b = S.teams[5], avg = relAvg(S);
      a.car.rel = avg - 6; b.car.rel = avg + 6;
      /* fake race results: team a and team b each lose a car to a breakdown twice */
      const dOf = t => S.drivers.find(d => d.team === t.id);
      const res = (mech, rr) => ({ cls: S.drivers.map(d => ({ car: { d, dnf: mech.indexOf(d.team) >= 0 && d === dOf(S.teams[d.team]) ? 'Mechanical failure' : rr && d.team === a.id ? 'Crash' : false } })) });
      S.round = 0; relRecord(S, res([], false)); out.zero = relMech(S, a) === 0 && !relFlag(S, a);
      S.round = 1; relRecord(S, res([a.id, b.id], false));
      out.one = relMech(S, a) === 1 && !relFlag(S, a);
      S.round = 1; relRecord(S, res([a.id, b.id], false)); out.once = relMech(S, a) === 1;   /* the same round is not counted twice */
      S.round = 2; relRecord(S, res([], true)); out.crash = relMech(S, a) === 1;            /* a crash is not a breakdown */
      S.round = 3; relRecord(S, res([a.id, b.id], false));
      out.flagA = relMech(S, a) === 2 && relFlag(S, a);
      out.flagB = relMech(S, b) === 2 && !relFlag(S, b);                                   /* reliable car, bad luck: nothing */
      for (let i = 4; i < 9; i++) { S.round = i; relRecord(S, res([], false)); }
      out.window = relMech(S, a) === 0 && !relFlag(S, a) && S.relLog.t[a.id].length === REL.n;   /* only the last 5 races count */
      /* the lean: same team, same random numbers, flag on vs off */
      for (let i = 9; i < 12; i++) { S.round = i; relRecord(S, res([a.id], false)); }
      const tops = {}; PARTS.forEach(k => tops[k] = Math.max(...S.teams.map(t => t.car[k])));
      const count = () => { let n = 0; seedRnd(77); for (let i = 0; i < 600; i++) if (pickPart(S, a, tops) === 'rel') n++; return n; };
      const w0 = DEV.relW, lo = leadOdds, seen = []; leadOdds = function () { seen.push(DEV.relW); return lo.apply(this, arguments); };
      pickPart(S, a, tops); leadOdds = lo; out.once1 = seen.length > 0 && seen.every(w => Math.abs(w - w0 * REL.boost) < 1e-9);
      const on = count(), wAfter = DEV.relW;
      const keep = S.relLog.t[a.id].slice(); S.relLog.t[a.id] = [0, 0, 0, 0, 0]; const off = count(); S.relLog.t[a.id] = keep;
      out.lean = { on, off, d3: typeof rd3Now === 'function' && rd3Now(S) }; out.restored = wAfter === w0 && DEV.relW === w0;
      /* an older save in the middle of a season: from its next season */
      const o = JSON.parse(JSON.stringify(S)); delete o.relf; o.round = 4; const g = migrate(o);
      out.old = g.relf.from === g.season + 1 && !relOn(g);
      return out;
    });
    ck('a new career has the lean from its first season', r.on, r);
    ck('no breakdowns: no lean', r.zero, r);
    ck('one breakdown is not enough', r.one, r);
    ck('a round is counted once', r.once, r);
    ck('a crash is not a breakdown', r.crash, r);
    ck('two breakdowns in five races with reliability below average: the team leans to reliability', r.flagA, r);
    ck('two breakdowns with reliability above average: nothing (bad luck, not a weak car)', r.flagB, r);
    ck('only the last five races count', r.window, r);
    ck('the lean picks reliability clearly more often, still not always', r.lean.d3 ? r.lean.on > r.lean.off : r.lean.on > r.lean.off * 1.2 && r.lean.on < 600, r.lean);   /* 2.54.0 R&D 3: no dice in the choice, the lean tips it */
    ck('the reliability weight is put back after the choice', r.restored, r);
    ck('the lean is applied once (pickPart calls the principal\'s choice inside)', r.once1, r);
    ck('an older save mid-season gets it from its next season', r.old, r);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 600))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
