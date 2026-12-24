/* 2.39.0: pit crew rating for every F1 team (src/crw132.js): stop times, training, money, the AI rule, the Staff card. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage({ viewport: { width: 390, height: 844 } }); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready); await pg.evaluate(() => { P3.on = false; });   /* the older phone screens: they stand in when the 3.1 ones cannot be used (qa/p3p.js has the new ones) */
    const r = await pg.evaluate(() => {
      const o = {};
      seedRnd(31); S = mgrNewCareer('QA Crew', 'eng'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]); const t = offMyTeam(S);
      o.all = S.teams.every(x => crwOf(x) && x.crew.r >= 20 && x.crew.r <= 95);
      const hi = S.teams.slice().sort((a, b) => b.prestige - a.prestige)[0], lo = S.teams.slice().sort((a, b) => a.prestige - b.prestige)[0];
      o.base = crwBase(hi) > crwBase(lo);
      /* a better crew is quicker and goes wrong less */
      const samp = (rv) => { const c = { r: rv, n: 0, sum: 0, best: 0, bad: 0, hist: [] }, tt = { id: 99, prestige: 5, crew: c }; seedRnd(9); let s = 0, bad = 0; for (let i = 0; i < 4000; i++) { const v = crewTime({ t: tt }); s += v; if (v > 4.2) bad++; } return { m: s / 4000, bad: bad / 4000 }; };
      const g = samp(90), b = samp(20), m = samp(50); o.time = { g: +g.m.toFixed(3), b: +b.m.toFixed(3), m: +m.m.toFixed(3), gb: +g.bad.toFixed(3), bb: +b.bad.toFixed(3) };
      o.faster = g.m < m.m && m.m < b.m && b.m - g.m > 0.2 && g.bad < b.bad;
      o.old = Math.abs(m.m - 2.83) < 0.08;
      /* training moves the rating and costs money */
      const c = t.crew, cash = t.fin ? t.fin.cash : 0, r0 = c.r; S.mgr.crw = 'high'; crwRound(S); const d1 = c.r - r0, paid = t.fin ? cash - t.fin.cash : 0.35;
      const r1 = c.r; S.mgr.crw = 'low'; crwRound(S); const d2 = c.r - r1; S.mgr.crw = 'auto';
      o.train = { up: d1 > 0.2, down: d2 < -0.1, paid: Math.abs(paid - 0.35) < 1e-6 };
      /* the AI rule: short of money cuts the crew */
      const ai = S.teams.find(x => x !== t && x.fin); const keep = ai.fin.cash; ai.fin.cash = -50; o.aiLow = crwPlan(S, ai) === 'low'; ai.fin.cash = keep;
      /* a race records the stops */
      mgrRace(S); o.stats = S.teams.reduce((a, x) => a + x.crew.n, 0) > 5;
      UI.screen = 'hub'; UI.mtab = 'staff'; render();
      o.card = !!document.querySelector('.crw') && document.querySelectorAll('[data-act="crw-set"]').length === 4;
      A['crw-set']({ v: 'high' }); o.pick = S.mgr.crw === 'high' && document.querySelector('.crw-pl button.on') && /Intensive/.test(document.querySelector('.crw-pl button.on').textContent);
      /* winter: the season goes into the history and the stats restart */
      while (S.round < seasonRounds(S)) mgrRace(S); const n0 = t.crew.n; endSeason(S); startNewSeason(S, null, null);
      o.winter = n0 > 0 && t.crew.hist.length >= 1 && t.crew.n === 0 && t.crew.hist[t.crew.hist.length - 1].avg > 1.9;
      return o;
    });
    ck('every F1 team has a crew rating', r.all, r);
    ck('the starting rating follows prestige', r.base, r);
    ck('a better crew is quicker and goes wrong less', r.faster, r.time);
    ck('a middle crew stops like the old prestige-5 team', r.old, r.time);
    ck('intensive training raises the crew and costs $0.35M; low budget lets it slip', Object.values(r.train).every(Boolean), r.train);
    ck('an AI team short of money cuts the crew', r.aiLow, r);
    ck('race stops are counted', r.stats, r);
    ck('Staff tab: crew card with the three plans and auto', r.card, r);
    ck('picking a plan sets it', r.pick, r);
    ck('winter: history kept, stats restart', r.winter, r);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 500))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
