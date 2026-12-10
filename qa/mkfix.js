/* Builds the legacy fixture saves the older tests load (qa/fixtures/). The original ones lived outside the repo and were lost.
   Classic careers in several states, stripped back to an old save (no mode / saveVer / app version, none of the later fields),
   plus a Pro F1 start (pro-f1-start.json). Run: node qa/mkfix.js   (rewrites qa/fixtures/) */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const { chooseStyle, signOffer } = require('./flow');
(async () => {
  const out = path.resolve(__dirname, 'fixtures/baseline/saves'); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(require('url').pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => typeof STORE === 'undefined' || STORE.ready);
  await pg.evaluate(() => {
    window.fxRun = n => { for (let r = 0; r < n; r++) { const ci = S.cal[S.round], R = runRace2(S, ci, qualiGrid2(S, ci), {}); let fl = null; R.cars.forEach(f => { if (!f.dnf && f.best < 900 && (!fl || f.best < fl.best)) fl = f; }); R.fl = { di: fl.di, t: fl.best }; finishRace(S, { ci: R.ci, c: R.c, fl: R.fl, cls: R.cls.map(f => ({ car: { d: f.d, di: f.di, isP: f.isP, grid: f.grid, dnf: f.dnf }, pos: f.pos, dnf: !!f.dnf })) }, 4); } };
    /* an old save: only what the first Classic builds wrote */
    window.fxOld = () => { const o = JSON.parse(JSON.stringify(S));
      ['mode', 'saveVer', 'appVer', 'league', 'meta', 'rep', 'fame', 'spons', 'sponOffers', 'paddock', 'pbuy', 'mkt', 'fired', 'world', 'people', 'events', 'career9', 'tps', 'tst', 'lead', 'spx'].forEach(k => delete o[k]);
      (o.drivers || []).forEach(d => { ['con', 'obj', 'miss', 'sk', 'hy', 'uid'].forEach(k => delete d[k]); });
      (o.teams || []).forEach(t => { delete t.plan; delete t.fin; if (t.dev) { delete t.dev.tdp; delete t.dev.acad; if (t.dev.tp) delete t.dev.tp.con; } });
      (o.juniors || []).forEach(j => { delete j.acad; delete j.hy; });
      return JSON.stringify(o, null, 0); };
    window.fxNew = seed => { seedRnd(seed); S = newCareer('Fixture Driver', 'pace', 7); S.settings = { style: 'casual', mini: false, ask: false, tips: false, v: 3 }; UI.wk = null; closeModal(); };
  });
  const put = async (name) => fs.writeFileSync(path.join(out, name), await pg.evaluate(() => fxOld()) + '\n');
  const made = [];
  const step = async (name, js) => { await pg.evaluate(js); await put(name); made.push(name); };
  await step('01-classic-new.json', "fxNew(101)");
  await step('02-classic-mid.json', "fxNew(102); fxRun(5)");
  await step('03-classic-f1-market.json', "fxNew(103); fxRun(10); S.contract = 1; endSeason(S)");
  /* the reserve year: sign the reserve offer through the real flow */
  await pg.evaluate("fxNew(104); fxRun(10); S.contract = 1; endSeason(S); save(); UI.screen = 'hub'; UI.tab = 'utama'; render()");
  if (await pg.locator('[data-act=onb-style]').count()) await chooseStyle(pg, true);
  await pg.click('[data-act=season-end]'); await pg.waitForTimeout(300);
  if (await pg.$('[data-sit="1"]')) { await signOffer(pg, true); await put('04-classic-reserve.json'); made.push('04-classic-reserve.json'); }
  await step('05-classic-junior-new.json', "fxNew(105); jrBuild(S)");
  await step('06-classic-season2.json', "fxNew(106); fxRun(10); S.contract = 2; endSeason(S); startNewSeason(S, null, null); fxRun(3)");
  await step('07-classic-season-end.json', "fxNew(107); fxRun(10)");
  fs.writeFileSync(path.join(out, 'manifest.json'), JSON.stringify({ made: made, note: 'built by qa/mkfix.js from the current game, then stripped back to the old save shape' }, null, 1) + '\n');
  /* the Pro F1 start (same shape the old phase-4 fixture had: a fresh Pro save) */
  const pro = await pg.evaluate(() => { seedRnd(111); S = newProCareer('Fixture', 'pace', 7, 'f1'); closeModal(); return JSON.stringify(S); });
  fs.writeFileSync(path.resolve(__dirname, 'fixtures/pro-f1-start.json'), pro + '\n');
  console.log('made', made.join(' '), '+ pro-f1-start.json'); console.log('ERRS', JSON.stringify(errs)); await b.close();
})();
