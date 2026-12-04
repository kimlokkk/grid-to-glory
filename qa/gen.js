/* QA: champions inspire the next generation (2.7.9) */
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage(); const ERRS = []; pg.on('pageerror', e => ERRS.push(e.message));
  await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForFunction(() => STORE.ready);
  const r = await pg.evaluate(() => {
    const out = []; const ok = (c, m) => out.push((c ? 'OK   ' : 'FAIL ') + m);
    seedRnd(3); S = newProCareer('Gen', 'pace', 7, 'f1'); S.season = 12; const me = S.drivers[S.pi]; me.nat = 'MY';
    me.worldHistory = [5, 8, 9, 10].map(s => ({ season: s, league: 'f1', pos: 1, starts: 22 }));
    const bst = genBoost(S); ok(bst.MY === 12, '4 titles give Malaysia +12, capped at ' + GEN.max + ' (' + bst.MY + ')');
    me.worldHistory.push({ season: 11, league: 'f1', pos: 1, starts: 22 }); ok(genBoost(S).MY === 12, 'a title last season does not count yet (children need time in karting), and the cap holds');
    me.worldHistory = [{ season: 0, league: 'f1', pos: 1, starts: 22 }]; ok(!genBoost(S).MY, 'a title more than ' + GEN.span + ' seasons ago no longer counts');
    me.worldHistory = [5, 8, 9, 10].map(s => ({ season: s, league: 'f1', pos: 1, starts: 22 }));
    const count = (n) => { const c = {}; for (let i = 0; i < n; i++) { const k = worldPickNation(); c[k] = (c[k] || 0) + 1; } return c; };
    seedRnd(5); GEN.off = true; const a = count(4000); GEN.off = false; seedRnd(5); const z = count(4000);
    ok((z.MY || 0) > 5 * ((a.MY || 0) + 1), 'Malaysian juniors appear with a Malaysian champion (' + (a.MY || 0) + ' -> ' + (z.MY || 0) + ' of 4000)');
    ok((z.MY || 0) / 4000 <= GEN.share * 1.25, 'no more than about ' + GEN.share * 100 + '% of new juniors (' + ((z.MY || 0) / 40).toFixed(1) + '%)');
    me.nat = 'GB'; seedRnd(5); const g = count(4000); const base = WORLD_NATIONS.reduce((s, x) => s + x[1], 0);
    ok((g.GB || 0) / 4000 <= GEN.share * 1.25, 'a big nation is capped too: GB ' + ((g.GB || 0) / 40).toFixed(1) + '% (base ' + (1400 / base).toFixed(1) + '%)');
    /* academies */
    me.nat = 'MY'; const t = S.teams[0]; t.sh = [{ s: 10, pos: 1 }, { s: 11, pos: 1 }, { s: 9, pos: 1 }]; S.teams.forEach((x, i) => { if (i) x.sh = [{ s: 11, pos: 5 }]; });
    ok(genTeamBoost(t, 12) === 6, 'three constructors titles in five seasons: +6 for its academy');
    let on = 0, off = 0; seedRnd(8); for (let i = 0; i < 1500; i++) { const j = newJunior(S, 16); if (j.acad === 0) on++; } GEN.off = true; seedRnd(8); for (let i = 0; i < 1500; i++) { const j = newJunior(S, 16); if (j.acad === 0) off++; } GEN.off = false;
    ok(on > off * 1.2, 'the winning team signs more new juniors (' + off + ' -> ' + on + ' of 1500)');
    let pa = 0, pb = 0; seedRnd(8); for (let i = 0; i < 1500; i++) pa += newJunior(S, 16).pot; GEN.off = true; seedRnd(8); for (let i = 0; i < 1500; i++) pb += newJunior(S, 16).pot; GEN.off = false;
    ok(Math.abs(pa - pb) / 1500 < 1, 'potentials are drawn as before (' + (pb / 1500).toFixed(1) + ' vs ' + (pa / 1500).toFixed(1) + ')');
    return out;
  });
  r.forEach(x => console.log(x)); if (r.some(x => x.startsWith('FAIL'))) ERRS.push('failed checks'); console.log('ERRS', JSON.stringify(ERRS)); await b.close();
})();
