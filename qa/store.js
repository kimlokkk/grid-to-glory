/* Save storage (2.6.10): IndexedDB with a one-time move from localStorage, reload keeps the career, fallback to localStorage when
   IndexedDB is missing, wipe clears both, and saving is much faster than the packed localStorage path. */
const { chromium } = require('playwright');
const { assert } = require('./flow');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const URL0 = pathToFileURL(path.resolve(__dirname, '../index.html')).href;
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const ctx = await browser.newContext(), pg = await ctx.newPage();
    pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(URL0); await pg.waitForFunction(() => STORE.ready);
    ck('a fresh browser uses IndexedDB', await pg.evaluate(() => STORE.mode === 'idb'));
    /* an older version's save in localStorage (packed) */
    const made = await pg.evaluate(() => {
      seedRnd(5); S = newProCareer('Store', 'pace', 7, 'f1');
      const play = () => { for (let i = S.round; i < seasonRounds(S); i++) { const ci = S.cal[S.round], R = runRace2(S, ci, qualiGrid2(S, ci), {}); let fl = null; R.cars.forEach(f => { if (!f.dnf && f.best < 900 && (!fl || f.best < fl.best)) fl = f; }); R.fl = { di: fl.di, t: fl.best }; finishRace(S, { ci: R.ci, c: R.c, fl: R.fl, cls: R.cls.map(f => ({ car: { d: f.d, di: f.di, isP: f.isP, grid: f.grid, dnf: f.dnf }, pos: f.pos, dnf: !!f.dnf })) }, 4); } };
      for (let y = 0; y < 2; y++) { play(); endSeason(S); startNewSeason(S, S.offers && S.offers[0] ? S.offers[0].team : null, S.offers && S.offers[0] ? S.offers[0].years : null); }
      const json = JSON.stringify(S); localStorage.setItem(KEY, lzPack(json));
      let t = performance.now(); for (let i = 0; i < 5; i++) saveStore(json); const lsMs = (performance.now() - t) / 5;
      return { season: S.season, round: S.round, len: json.length, lsMs };
    });
    await pg.reload(); await pg.waitForFunction(() => STORE.ready);
    const a = await pg.evaluate(() => ({ mode: STORE.mode, moved: STORE.moved, ls: localStorage.getItem(KEY), sv: loadSave() }));
    ck('an older localStorage save is moved into IndexedDB at start', a.mode === 'idb' && a.moved && a.sv && a.sv.season === made.season && a.sv.round === made.round, [a.mode, a.moved, a.sv && a.sv.season]);
    ck('and the old localStorage copy is removed after it was read back', a.ls === null);
    const sp = await pg.evaluate(() => { S = migrate(loadSave()); S.round = 3; let t = performance.now(); for (let i = 0; i < 5; i++) save(); return { ms: (performance.now() - t) / 5, round: S.round }; });
    ck('saving to IndexedDB is much faster than the packed localStorage path', sp.ms < made.lsMs / 2, [Math.round(sp.ms), Math.round(made.lsMs)]);
    await pg.waitForTimeout(300); await pg.reload(); await pg.waitForFunction(() => STORE.ready);
    const b = await pg.evaluate(() => ({ sv: loadSave(), ls: localStorage.getItem(KEY) }));
    ck('a reload keeps the latest save, nothing written to localStorage', b.sv && b.sv.round === 3 && b.ls === null, [b.sv && b.sv.round, !!b.ls]);
    ck('the menu offers Continue after a reload', await pg.evaluate(() => !!document.querySelector('[data-act=continue]')));
    await pg.evaluate(() => { A['wipe-go'](); }); await pg.waitForTimeout(200); await pg.reload(); await pg.waitForFunction(() => STORE.ready);
    ck('wiping the career clears it for good', await pg.evaluate(() => loadSave() === null && !document.querySelector('[data-act=continue]')));
    /* closing or reloading right after saving: the write still in flight is kept through the emergency copy */
    await pg.evaluate(() => { seedRnd(9); S = newProCareer('Quick', 'pace', 7, 'f1'); for (let i = 0; i < 6; i++) { S.round = i; save(); } });
    await pg.reload(); await pg.waitForFunction(() => STORE.ready);
    const q = await pg.evaluate(() => ({ sv: loadSave(), ls: localStorage.getItem(KEY) }));
    ck('a reload straight after saving keeps the latest save', q.sv && q.sv.drivers[q.sv.pi].name === 'Quick' && q.sv.round === 5 && q.ls === null, [q.sv && q.sv.round, !!q.ls]);
    const h = await pg.evaluate(() => new Promise(res => { S = migrate(loadSave()); S.round = 7; save(); const f0 = STORE.pend; storeFlush(); const dirty = !!localStorage.getItem(KEY); setTimeout(() => res({ f0, dirty, after: localStorage.getItem(KEY), pend: STORE.pend }), 400); }));
    ck('going to the background with a write in flight leaves an emergency copy, removed once the database has it', h.f0 > 0 && h.dirty && h.after === null && h.pend === 0, h);
    /* a browser with no IndexedDB keeps working on localStorage */
    const ctx2 = await browser.newContext(); await ctx2.addInitScript(() => { try { Object.defineProperty(window, 'indexedDB', { value: undefined }); } catch (e) { } });
    const p2 = await ctx2.newPage(); p2.on('pageerror', e => errors.push(e.message)); await p2.goto(URL0); await p2.waitForFunction(() => STORE.ready);
    const c = await p2.evaluate(() => { seedRnd(2); S = newProCareer('NoIdb', 'pace', 7, 'f1'); save(); return { mode: STORE.mode, ls: (localStorage.getItem(KEY) || '').slice(0, 3), back: loadSave() && loadSave().pi === S.pi }; });
    ck('without IndexedDB the game saves to localStorage as before', c.mode === 'ls' && c.ls === 'z1:' && c.back, c);
    await p2.reload(); await p2.waitForFunction(() => STORE.ready);
    ck('and the career is still there after a reload', await p2.evaluate(() => !!loadSave()));
    console.log('save time: packed localStorage ' + Math.round(made.lsMs) + ' ms, IndexedDB ' + Math.round(sp.ms) + ' ms (career of ' + Math.round(made.len / 1000) + ' KB)');
  } finally { await browser.close(); }
  for (const r of rows) console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d)));
  assert.deepEqual(rows.filter(r => !r.p).map(r => r.n), []);
  console.log('ERRS', errors); assert.deepEqual(errors, []);
})().catch(e => { console.error(e); process.exit(1); });
