/* Save as a file (2.6.10): export downloads a small .gtg file, importing that file brings back the exact career, the season review has a backup card. */
const { chromium } = require('playwright');
const { assert } = require('./flow');
const { pathToFileURL } = require('node:url');
const path = require('node:path'), fs = require('fs'), os = require('os');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const ctx = await browser.newContext({ acceptDownloads: true }), pg = await ctx.newPage();
    pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready);
    const ref = await pg.evaluate(() => {
      seedRnd(7); S = newProCareer('Hakim Lokman', 'pace', 7, 'f1');
      for (let i = S.round; i < seasonRounds(S); i++) { const ci = S.cal[S.round], R = runRace2(S, ci, qualiGrid2(S, ci), {}); let fl = null; R.cars.forEach(f => { if (!f.dnf && f.best < 900 && (!fl || f.best < fl.best)) fl = f; }); R.fl = { di: fl.di, t: fl.best }; finishRace(S, { ci: R.ci, c: R.c, fl: R.fl, cls: R.cls.map(f => ({ car: { d: f.d, di: f.di, isP: f.isP, grid: f.grid, dnf: f.dnf }, pos: f.pos, dnf: !!f.dnf })) }, 4); }
      if (A['onb-style']) A['onb-style']({ v: 'casual' }); closeModal(); save(); UI.screen = 'hub'; render();
      return JSON.stringify(S);
    });
    await pg.evaluate(() => A['export']()); await pg.waitForSelector('#modal [data-act=sf-save]'); await pg.waitForTimeout(700);   /* the game ignores taps in the first 650 ms of a new window */
    const [dl] = await Promise.all([pg.waitForEvent('download'), pg.click('#modal [data-act=sf-save]')]);
    const file = path.join(os.tmpdir(), 'gtg-test-' + Date.now() + '.gtg'); await dl.saveAs(file);
    const txt = fs.readFileSync(file, 'utf8');
    ck('export saves a .gtg file named after the career and the round', /^grid-to-glory-hakim-lokman-S1R22\.gtg$/.test(dl.suggestedFilename()), dl.suggestedFilename());
    ck('the file is the compressed save code, far smaller than the save', txt.startsWith('GTG2.') && txt.length < ref.length / 4, [txt.length, ref.length]);
    ck('the text code is still offered, folded', await pg.evaluate(() => !!document.querySelector('#modal details.sf-code textarea#exp')));
    /* import the file into a fresh browser */
    const ctx2 = await browser.newContext(), p2 = await ctx2.newPage(); p2.on('pageerror', e => errors.push(e.message));
    await p2.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await p2.waitForFunction(() => STORE.ready);
    await p2.evaluate(() => A['import']()); await p2.setInputFiles('#imp-file', file); await p2.waitForFunction(() => S && S.drivers, null, { timeout: 5000 });
    const back = await p2.evaluate(() => ({ s: S.season, r: S.round, n: S.drivers[S.pi].name, rr: (S.rr || []).length, saved: !!loadSave() }));
    const o = JSON.parse(ref);
    ck('importing the file on another device brings back the same career and saves it', back.s === o.season && back.r === o.round && back.n === o.drivers[o.pi].name && back.rr === (o.rr || []).length && back.saved, back);
    /* backup card on the season review */
    await pg.evaluate(() => { closeModal(); A['season-end'](); if (UI.screen === 'review' && A['rev-done']) A['rev-done'](); if (UI.screen !== 'season') A['season-end'](); });
    ck('the season review shows a backup card', await pg.evaluate(() => !!document.querySelector('.sf-backup [data-act=sf-backup]')));
    const [dl2] = await Promise.all([pg.waitForEvent('download'), pg.evaluate(() => A['sf-backup']())]);
    await pg.waitForTimeout(200);
    ck('one tap saves the backup file and marks the season as backed up', /S1R22\.gtg$/.test(dl2.suggestedFilename()) && await pg.evaluate(() => S.sfBackup === S.season && !!document.querySelector('.sf-backup.done')), dl2.suggestedFilename());
    ck('the main menu save window offers file export and import', await pg.evaluate(() => { UI.screen = 'menu'; render(); A['mm-save'](); return /Export career \(file or code\)/i.test(document.querySelector('#modal').innerText) && /Import a save file or code/i.test(document.querySelector('#modal').innerText); }));
    fs.unlinkSync(file);
  } finally { await browser.close(); }
  for (const r of rows) console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d)));
  assert.deepEqual(rows.filter(r => !r.p).map(r => r.n), []);
  console.log('ERRS', errors); assert.deepEqual(errors, []);
})().catch(e => { console.error(e); process.exit(1); });
