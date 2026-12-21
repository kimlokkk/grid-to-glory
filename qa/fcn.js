/* 2.79.4 (src/fcn181.js): the winter's facilities news for your team tells the year with the numbers: the level at the
   start of the season, what you built, the ageing, each part now (it used to say "down" after a year of building). */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage({ viewport: { width: 430, height: 900 } }); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready);
    const r = await pg.evaluate(() => {
      const run = (build) => {
        seedRnd(31); S = mgrNewCareer('QA Fac', 'eng'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]); const t = offMyTeam(S); if (t.fin) { t.fin.fund += 40; t.fin.cash += 40; }
        mgrRace(S); const p0 = Object.assign({}, facParts(t)), l0 = t.fac.lvl, ok = [];
        if (build) { ok.push(fblStart(S, 'wt', 'b')); for (let i = 0; i < 4; i++) mgrRace(S); ok.push(fblStart(S, 'sim', 's')); }
        while (S.round < seasonRounds(S)) mgrRace(S);
        const n0 = S.newsId; A['mgr-winter'](); closeModal();
        const mine = (S.news || []).filter(n => n.id > n0 && n.t === t.id), f = mine.filter(n => n.kick === 'FACTORY' && /facilities/.test(n.head));
        return { ok, l0, p0, start: S.mgr.fcn && S.mgr.fcn.start, end: Object.assign({}, t.fac.p), lvl: t.fac.lvl, n: f.length, old: mine.filter(n => n.k === 'fac').length, head: f[0] && f[0].head, sub: f[0] && f[0].sub };
      };
      return { b: run(true), n: run(false) };
    });
    const near = (a, b) => Math.abs(a - b) < 0.06, b = r.b, n = r.n;
    ck('with projects: one FACTORY item, no rounded "fac" item for your team', b.ok.every(Boolean) && b.n === 1 && b.old === 0, b);
    ck('the start of the season is worked back right (each part within 0.06 of round 1)', b.start && ['wt', 'sim', 'fab'].every(k => near(b.start[k], b.p0[k])), b);
    ck('the item names what you built and every part now, and the level from start to end', /Built this year: wind tunnel \+1\.0, simulator \+0\.5/.test(b.sub) && /wind tunnel \d\.\d · simulator \d\.\d · factory \d\.\d \(level \d\.\d of 5\)/.test(b.sub) && b.head.includes(b.l0.toFixed(1)) && b.head.includes(b.lvl.toFixed(1)) && /climb/.test(b.head), b);
    ck('without projects: the item says nothing was built and the ageing', n.n === 1 && n.old === 0 && /Nothing built this year/.test(n.sub) && /aged every part/.test(n.sub), n);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 700))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
