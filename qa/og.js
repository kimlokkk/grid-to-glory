/* QA: story pack OFF THE GRID section (2.7.10) */
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage(); const ERRS = []; pg.on('pageerror', e => ERRS.push(e.message));
  await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForFunction(() => STORE.ready);
  const r = await pg.evaluate(() => {
    const out = []; const ok = (c, m) => out.push((c ? 'OK   ' : 'FAIL ') + m);
    const race = () => { const ci = S.cal[S.round], R = runRace2(S, ci, qualiGrid2(S, ci), {}); let fl = null; R.cars.forEach(f => { if (!f.dnf && f.best < 900 && (!fl || f.best < fl.best)) fl = f; }); R.fl = { di: fl.di, t: fl.best }; finishRace(S, { ci: R.ci, c: R.c, fl: R.fl, cls: R.cls.map(f => ({ car: { d: f.d, di: f.di, isP: f.isP, grid: f.grid, dnf: f.dnf, pen: f.pen }, pos: f.pos, dnf: !!f.dnf })) }, 4); };
    seedRnd(12); S = newProCareer('Og', 'pace', 7, 'f1');
    for (let y = 0; y < 3; y++) { for (let i = 0; i < seasonRounds(S); i++) race(); endSeason(S); startNewSeason(S, S.drivers[S.pi].team, 2); }
    const t = storyPackText('latest'), a = t.indexOf('## OFF THE GRID'), n = t.indexOf('## NEWS'), e = t.indexOf('\n## ', a + 5);
    ok(a > 0 && a < n, 'the story pack has OFF THE GRID before the news');
    const og = t.slice(a, e);   /* up to the next section (PRE-SEASON TESTING can sit between it and the news) */ ok(/F1 reserve drivers/.test(og) && /first in line/.test(og), 'it names the reserves and who stands in first');
    ok(!/ 1 F1 wins/.test(og), 'singular win');
    const v = worldView(S, 'f1'), old = v.drivers.filter(d => d.uid !== S.playerUid && d.age + 1 >= RET.from);
    ok(!old.length || /Retirement watch/.test(og) || old.every(d => { const dd = Object.create(d); dd.age = d.age + 1; return retParts(S, dd, v).reduce((s, x) => s + x[1], 0) < -10; }), 'older drivers are on the retirement watch');
    ok(og.split('\n').length <= 20, 'it stays short (' + og.split('\n').length + ' lines, ' + og.length + ' characters)');
    for (let i = 0; i < seasonRounds(S); i++) race(); const rv = storyPackText('review'), ra = rv.indexOf('## OFF THE GRID'), rh = rv.indexOf('## HEADLINES');
    ok(ra > 0 && ra < rh && rv.length < 20000, 'the season review has it too, before the headlines, still under 20K (' + rv.length + ')');
    return out;
  });
  r.forEach(x => console.log(x)); if (r.some(x => x.startsWith('FAIL'))) ERRS.push('failed checks'); console.log('ERRS', JSON.stringify(ERRS)); await b.close();
})();
