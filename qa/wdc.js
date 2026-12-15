/* 2.45.0: a smaller winter catch-up (src/wdc141.js): winter packages are WDC.size of their old size, in-season packages untouched. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage({ viewport: { width: 390, height: 844 } }); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready);
    const r = await pg.evaluate(() => {
      const o = {};
      seedRnd(45); S = newProCareer('QA Wdc', 'pace', 7, 'f1'); closeModal(); while (S.round < seasonRounds(S)) sitRace(S); endSeason(S);
      const base = JSON.stringify(S);
      /* the size each winter package is asked for */
      const sizes = off => { S = JSON.parse(base); WDC.off = off; const L = []; const p = devPackage; devPackage = function (S2, t, size, a, b, l, opt) { if (opt && opt.winter) L.push(size); return p.apply(this, arguments); };
        seedRnd(7); try { startNewSeason(S, S.drivers[S.pi].team, 1, null, {}); } finally { devPackage = p; WDC.off = false; } return L; };
      /* one winter package on the same state: the inner gain sees WDC.size of the size (spy on chnGain, which gets the final size) */
      const one0 = off => { S = JSON.parse(base); const t = S.teams[3]; let got = null; const g = chnGain; chnGain = function (S2, t2, k, size, back, lp, opt) { got = size; return g.apply(this, arguments); };
        WDC.off = off; seedRnd(11); try { devPackage(S, t, 3, powerRank(S), { aero: 99, engine: 99, chassis: 99, rel: 99 }, null, { winter: 1, k: 'aero', fm: 0 }); } finally { chnGain = g; WDC.off = false; } return got; };
      const a = one0(true), b = one0(false); o.sz = [a, b]; o.scaled = a > 0 && Math.abs(b / a - WDC.size) < 1e-9;
      /* the winter moves the field less */
      const moved = off => { S = JSON.parse(base); const p0 = S.teams.map(t => teamPace(t)); WDC.off = off; seedRnd(7); try { startNewSeason(S, S.drivers[S.pi].team, 1, null, {}); } finally { WDC.off = false; }
        const p1 = S.teams.map(t => teamPace(t)), m0 = p0.reduce((x, y) => x + y) / p0.length, m1 = p1.reduce((x, y) => x + y) / p1.length; return p0.reduce((s, v, i) => s + Math.abs((p1[i] - m1) - (v - m0)), 0) / p0.length; };
      o.mv = [+moved(true).toFixed(2), +moved(false).toFixed(2)]; o.less = o.mv[1] < o.mv[0];
      /* in-season packages are untouched */
      S = JSON.parse(base); startNewSeason(S, S.drivers[S.pi].team, 1, null, {}); const t = S.teams[4], snap = JSON.stringify(S.teams.map(x => x.car)), kn0 = JSON.stringify(t.dev.kn || null);
      const one = off => { S.teams.forEach((x, i) => x.car = JSON.parse(snap)[i]); t.dev.kn = JSON.parse(kn0) || undefined; WDC.off = off;   /* knowledge too: a package teaches the team, and R&D 3 has no failure roll to hide that */ seedRnd(9); try { devPackage(S, t, 1.6, powerRank(S), { aero: 99, engine: 99, chassis: 99, rel: 99 }, null, { k: 'aero' }); } finally { WDC.off = false; } return t.car.aero; };
      o.inSeason = one(true) === one(false);
      return o;
    });
    ck('every winter package runs at WDC.size of its old size', r.scaled, r);
    ck('the winter reshuffles the field less', r.less, r);
    ck('in-season packages are unchanged', r.inSeason, r);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 500))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
