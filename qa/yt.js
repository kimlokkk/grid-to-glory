/* 2.21.0: young talent (yt113.js): every F1 race scores drivers against the car and the team-mate; young drivers' ceilings move
   with the season; growth bonus follows the score, not a top-3 finish; a rare 95-99 talent; the game's dice untouched. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage({ viewport: { width: 390, height: 900 } }); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready);
    const r = await pg.evaluate(() => {
      const out = {};
      seedRnd(31); S = newProCareer('QA', 'pace', 7, 'f1'); closeModal();
      out.fresh = S.yt && S.yt.from === S.season && ytOn(S);
      const old = JSON.parse(JSON.stringify(S)); delete old.yt; ytMigrate(old, false); out.old = old.yt.from === S.season + 1 && !ytOn(old);
      const race = () => { const ci = S.cal[S.round], R = runRace2(S, ci, qualiGrid2(S, ci), {}); let fl = null; R.cars.forEach(f => { if (!f.dnf && f.best < 900 && (!fl || f.best < fl.best)) fl = f; }); R.fl = { di: fl.di, t: fl.best }; finishRace(S, { ci: R.ci, c: R.c, fl: R.fl, cls: R.cls.map(f => ({ car: { d: f.d, di: f.di, isP: f.isP, grid: f.grid, dnf: f.dnf }, pos: f.pos, dnf: !!f.dnf })) }, 4); };
      while (S.round < seasonRounds(S)) race();
      const ds = S.drivers.filter(d => d.team != null && d.team >= 0), sc = ds.map(d => ytScore(S, d));
      out.scored = S.yt.s === S.season && sc.every(x => x != null && x >= -1 && x <= 1.5);
      /* team-mates: the two head-to-head counts mirror each other */
      const t0 = ds.filter(d => d.team === ds[0].team), a = S.yt.d[ytKey(t0[0])], b = S.yt.d[ytKey(t0[1])];
      out.mirror = a[2] === b[2] && a[3] === -b[3];
      /* the ceiling: a great young season up, a bad one down (never below today's rating), old drivers untouched, cap 99 */
      const mk = (age, pot, s) => { const d = JSON.parse(JSON.stringify(ds[1])); d.uid = 'qa' + age + pot + s; d.age = age; d.pk = 28; d.pot = pot; S.yt.d[d.uid] = [20, s * 20, 20, Math.max(-1, Math.min(1, s)) * 20]; return d; };
      const g = mk(21, 88, 0.8), gb = ytCeiling(S, g), w = mk(21, 88, -0.9), wb = ytCeiling(S, w), o = mk(31, 88, 0.8), ob = ytCeiling(S, o), c = mk(20, 95, 0.8); ytCeiling(S, c); const c2 = mk(20, 98, 0.8); ytCeiling(S, c2);
      const lo = mk(22, Math.round(rating(ds[1])), -0.9); ytCeiling(S, lo);
      out.ceil = { gb, wb, ob, c: c.pot, c2: c2.pot, lo: lo.pot >= Math.round(rating(ds[1])) };
      out.ceilOk = gb === 3 && wb === -2 && ob === 0 && c.pot === 96 && c2.pot === 98 && out.ceil.lo;
      out.news = S.news.some(n => /turns heads/.test(n.head || ''));
      const m = [ytGrowMul(S, g), ytGrowMul(S, w)]; out.grow = m[0] > 1 && m[0] <= 1.12 && m[1] < 1 && m[1] >= 0.88;
      /* the winter runs clean */
      endSeason(S); startNewSeason(S, S.drivers[S.pi].team, 1, null, {}); out.winter = S.round === 0;
      /* the rare talent: about 1 in 200 new drivers, 95-99; none with the feature off; the dice stream unchanged */
      const base = JSON.stringify(S), keep = S;
      S = JSON.parse(base); seedRnd(5); const on = []; for (let i = 0; i < 6000; i++) on.push(newJunior(S, 16)); const sOn = _s;
      YT.off = true; S = JSON.parse(base); seedRnd(5); const offL = []; for (let i = 0; i < 6000; i++) offL.push(newJunior(S, 16)); const sOff = _s; YT.off = false; S = keep;
      const gen = on.filter(j => j.ytGen);
      out.gen = { n: gen.length, pots: [...new Set(gen.map(j => j.pot))].sort(), off98: offL.filter(j => j.pot >= 98).length, same: sOn === sOff && on.every((j, i) => j.name === offL[i].name) };
      out.genOk = gen.length >= 10 && gen.length <= 60 && gen.every(j => j.pot >= 97 && j.pot <= 99) && out.gen.off98 === 0 && out.gen.same;
      return out;
    });
    ck('a new career has it from season 1; an old save from next season', r.fresh && r.old, r);
    ck('every race scores each driver against his car and his team-mate (the two team-mates mirror)', r.scored && r.mirror, r);
    ck('young ceiling: great season +3, bad season -2, never below today\'s rating, 31-year-old untouched, results lift it to 96 at most', r.ceilOk, r.ceil);
    ck('a big jump makes the news', r.news, r);
    ck('growth: beating the car speeds growth (max +12%), falling short slows it (max -12%)', r.grow, r);
    ck('the winter runs with it on', r.winter, r);
    ck('about 1 new driver in 200 is a 97-99 talent; none above 97 with it off; the game\'s dice are not touched', r.genOk, r.gen);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 600))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
