/* 3.13.0: four career slots (src/store60.js, src/slt231.js). An older save is slot 1 as it is; new and loaded careers go to a free slot;
   pick, delete, save a file; emergency copies per slot; full; the same career loaded twice; phone. node qa/slots.js */
const { chromium } = require('playwright'), { pathToFileURL } = require('node:url'), path = require('node:path'), fs = require('fs');
const URL0 = pathToFileURL(path.resolve(__dirname, '../index.html')).href;
(async () => {
  const b = await chromium.launch(); let ok = 0, n = 0; const T = (w, x, d) => { n++; if (x) { ok++; console.log('  ok   ' + w); } else console.log('  FAIL ' + w, d === undefined ? '' : JSON.stringify(d).slice(0, 600)); };
  const open = async (w, h, init) => { const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 700, hasTouch: w < 700, acceptDownloads: true }); if (init) await c.addInitScript(init); const p = await c.newPage(); p.setDefaultTimeout(6000); p.on('pageerror', e => T('page error ' + e.message, false)); await p.goto(URL0); await p.waitForFunction(() => STORE.ready); return p; };
  const again = async p => { await p.reload(); await p.waitForFunction(() => STORE.ready); await p.waitForTimeout(250); };
  /* what is really in the database: slot -> name */
  const db = p => p.evaluate(() => new Promise(res => { const o = {}, os = storeTx('readonly'), k = os.getAllKeys(); k.onsuccess = () => { const g = os.getAll(); g.onsuccess = () => { k.result.forEach((x, i) => { const s = JSON.parse(g.result[i]); o[x] = (s.mgr ? s.mgr.name : s.drivers[s.pi].name) + ' R' + s.round; }); res(o); }; }; }));
  const K = 'apex-karier-v1', settle = p => p.waitForFunction(() => !STORE.pend), rows = p => p.evaluate(() => [...document.querySelectorAll('.zsn .slw')].map(x => x.innerText.replace(/\s+/g, ' ').trim()));
  const mgr = async (p, name) => { await p.evaluate(() => { closeModal(); UI.screen = 'menu'; render(); }); await p.click('[data-act=mgr-new]'); await p.fill('#mgr-name', name); await p.evaluate(() => A['mgr-new-go']()); await p.waitForFunction(x => S && S.mgr && S.mgr.name === x, name); };
  const go = async p => { await p.locator('.zsn [data-act=continue]').click(); await p.waitForFunction(() => typeof STORE !== 'undefined' && STORE.ready && S && S.drivers && UI.screen === 'hub'); };
  try {
    /* 1. an older save, from the days of one slot */
    let p = await open(1440, 900);
    const old = await p.evaluate(() => new Promise(res => { seedRnd(5); S = newProCareer('Old One', 'pace', 7, 'f1'); S.round = 3; foundationInit(S); const j = JSON.stringify(S); S = null; localStorage.removeItem('gtg-slots'); const os = storeTx('readwrite'); os.put(j, 'apex-karier-v1'); os.transaction.oncomplete = () => res(j); }));
    await again(p);
    T('an older save is slot 1, not one letter changed', await p.evaluate(j => STORE.cur === 1 && STORE.cache === j, old));
    T('the menu: Continue, three free slots, both new careers', await p.evaluate(() => !!document.querySelector('.zsn [data-act=continue]') && /3 free slots/.test(document.querySelector('.zhl').textContent) && !!document.querySelector('[data-act=new]') && !!document.querySelector('[data-act=mgr-new]')));
    /* 2. a new manager next to it, without a question */
    await mgr(p, 'New Boss'); await settle(p); let d = await db(p);
    T('a new manager goes to slot 2 at the first press, slot 1 is untouched', d[K] === 'Old One R3' && d[K + ':2'] === 'New Boss R0' && await p.evaluate(j => new Promise(r => storeGet(1, t => r(t === j))), old), d);
    await p.evaluate(() => { S.round = 1; save(); }); await settle(p); d = await db(p); T('and saves only there', d[K] === 'Old One R3' && d[K + ':2'] === 'New Boss R1', d);
    await p.evaluate(() => A['menu']()); await p.waitForFunction(() => document.querySelectorAll('.zsn .slw .rwb b').length === 1);
    let L = await rows(p); T('the menu shows the other career with its season and round', L.length === 1 && /driver, S1, round 4 of 22/.test(L[0]), L);
    /* 3. pick and continue */
    await p.locator('.slw .rwb').click(); await p.waitForFunction(() => STORE.cur === 1); T('a click makes it the big card and unloads the other one', await p.evaluate(() => S === null && /season 1/.test(document.querySelector('.zco').textContent) && document.querySelectorAll('.slw').length === 1));
    await p.evaluate(() => { save(); }); d = await db(p); T('saving with no career loaded writes nothing', d[K] === 'Old One R3' && d[K + ':2'] === 'New Boss R1', d);
    await p.evaluate(() => { window.oldPage = 1; }); await go(p);
    T('Continue on another career starts a fresh page and goes straight in', await p.evaluate(() => !window.oldPage && me().name === 'Old One' && S.round === 3 && !STORE.mix));
    await settle(p); await p.evaluate(() => { S.round = 4; save(); }); await settle(p); d = await db(p); T('and saves in its own slot', d[K] === 'Old One R4' && d[K + ':2'] === 'New Boss R1', d);
    await again(p); T('a reload opens the career played last', await p.evaluate(() => STORE.cur === 1) && (await rows(p)).length === 1);
    /* 4. emergency copies belong to their slot */
    const e1 = await p.evaluate(() => { S = migrate(loadSave()); S.round = 5; for (let i = 0; i < 4; i++) save(); storeFlush(); return Object.keys(localStorage).filter(k => /^apex/.test(k)); }); await settle(p); await p.waitForTimeout(60);
    T('the emergency copy is written for this slot and removed when the database has it', e1.join() === K && await p.evaluate(() => !Object.keys(localStorage).some(k => /^apex/.test(k))), e1);
    await p.evaluate(() => new Promise(r => storeGet(2, t => { const o = JSON.parse(t); o.round = 9; localStorage.setItem('apex-karier-v1:2', lzPack(JSON.stringify(o))); r(); }))); await again(p); d = await db(p);
    T('a localStorage copy of slot 2 wins at start, slot 1 stays', d[K + ':2'] === 'New Boss R9' && d[K] === 'Old One R5' && await p.evaluate(() => !localStorage.getItem('apex-karier-v1:2') && STORE.cur === 1), d);
    /* 5. the dots: a file, delete */
    await p.locator('.slw .sldt').click(); T('the dots open three choices', await p.locator('.slo button').count() === 3);
    const [dl] = await Promise.all([p.waitForEvent('download'), p.locator('.slo [data-act=slot-file]').click()]), file = await dl.path(), txt = fs.readFileSync(file, 'utf8');
    T('the file is that career, named after it', /new-boss-S1R9\.gtg$/.test(dl.suggestedFilename()) && await p.evaluate(() => STORE.cur === 1 && !document.querySelector('.slo')), dl.suggestedFilename());
    /* 6. load: the same career asks, another one takes a free slot */
    await p.evaluate(t => { UI.screen = 'p3set'; render(); p3mLoad(t); }, txt); await p.waitForSelector('.zask'); let q = await p.innerText('.zask');
    T('loading a career you have asks: replace or keep both', /You have this career already/.test(q) && await p.locator('.zask button').count() === 3, q); await p.waitForTimeout(700);
    await p.locator('.zask [data-act=mclose]').click(); T('Cancel changes nothing', Object.keys(await db(p)).length === 2);
    await p.evaluate(t => p3mLoad(t), txt); await p.waitForSelector('.zask'); await p.waitForTimeout(700); await p.locator('.zask .go2').click(); await p.waitForFunction(() => S && S.mgr); await settle(p); d = await db(p); T('Replace puts it back in its own slot', Object.keys(d).length === 2 && d[K + ':2'] === 'New Boss R9' && await p.evaluate(() => STORE.cur === 2), d);
    const other = await p.evaluate(() => { const s = S, r = _s; seedRnd(8); const o = newProCareer('File Kid', 'wet', 7, 'f3'); S = s; seedRnd(r); foundationInit(o); return JSON.stringify(o); });
    await p.evaluate(t => { UI.screen = 'menu'; render(); return expZip(t).then(p3mLoad); }, other); await p.waitForFunction(() => S && S.pi >= 0 && me().name === 'File Kid'); await settle(p); d = await db(p); T('another career goes to slot 3 without a question', d[K + ':3'] === 'File Kid R0' && Object.keys(d).length === 3, d);
    /* 7. full */
    await mgr(p, 'Fourth'); await settle(p); await p.evaluate(() => A['menu']()); await p.waitForFunction(() => document.querySelectorAll('.zsn .slw .rwb b').length === 3 && !/\u00a0/.test(document.querySelector('.zsn').textContent)); T('four careers: the menu says so and offers no new one', await p.evaluate(() => /All 4 slots are used/.test(document.querySelector('.zhl').textContent) && !document.querySelector('[data-act=new],[data-act=mgr-new]')));
    for (const [w, h] of [[1440, 900], [1280, 720], [1366, 625]]) { await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(80); const f = await p.evaluate(() => { A['slot-open']({ v: '' + sltOrder()[2] }); const r = s => document.querySelector(s).getBoundingClientRect(), a = [r('.zsl h1').top, r('.slo').top, r('.zmm').bottom, r('.slo').bottom]; A['slot-x'](); return { a, in: a[0] >= 0 && a[1] >= 0 && a[2] <= innerHeight && a[3] <= innerHeight }; }); T(w + 'x' + h + ': all four fit, the choices too', f.in, f.a); }
    await p.setViewportSize({ width: 1440, height: 900 });
    T('with no free slot a new career asks before it takes the selected one', await p.evaluate(() => { const c = slotClash(); UI.mgrName = 'Fifth'; UI.mgrSure = false; UI.screen = 'mgrnew'; render(); A['mgr-new-go'](); const o = !!c && c.mgr.name === 'Fourth' && UI.mgrSure === true && S && S.mgr.name === 'Fourth'; UI.screen = 'menu'; render(); return o; }));
    await p.evaluate(t => expZip(t.replace(/world-\d+/g, 'world-1')).then(p3mLoad), other); await p.waitForSelector('.zask'); q = await p.innerText('.zask'); T('and so does loading', /All 4 slots are used. It replaces/.test(q), q); await p.waitForTimeout(700); await p.locator('.zask [data-act=mclose]').click();
    /* 8. delete */
    await p.evaluate(() => A['slot-ask']({ v: '3' })); await p.waitForSelector('.zask'); T('delete asks first and shows which one', /Your other careers stay/.test(await p.innerText('.zask')) && Object.keys(await db(p)).length === 4); await p.waitForTimeout(700);
    await p.locator('.zask [data-act=slot-del]').click(); await p.waitForTimeout(200); d = await db(p); T('only that slot is gone', !d[K + ':3'] && Object.keys(d).length === 3 && await p.evaluate(() => STORE.cur === 4 && slotFree() === 3), d);
    await p.evaluate(() => A['slot-del']({ v: '4' })); await p.waitForFunction(() => STORE.cur !== 4 && !!loadSave()); T('delete the selected one: the career played before is selected', await p.evaluate(() => STORE.cur === 2 && S === null && loadSave().mgr.name === 'New Boss'));
    await again(p); d = await db(p); T('and it is still so after a reload', Object.keys(d).length === 2 && await p.evaluate(() => STORE.cur === 2 && slotN() === 2), d);
    /* 9. the Saves page */
    await p.evaluate(() => { UI.screen = 'p3set'; render(); }); await p.waitForFunction(() => document.querySelectorAll('.zst9t button').length === 2 && !/Slot \d/.test(document.querySelector('.zst9t').textContent)); await p.locator('.zst9t button:not(.on)').click(); await p.waitForFunction(() => STORE.cur === 1); T('the Saves page has a tab for each career', await p.evaluate(() => UI.screen === 'p3set' && /Old One/.test(document.querySelector('.zcu').textContent)));
    T('the Saves page is not drawn again when the other careers are read: a code you paste stays', await p.evaluate(async () => { SLT.mini = {}; UI.screen = 'menu'; render(); UI.screen = 'p3set'; render(); const e = document.getElementById('p3-paste'), f = document.getElementById('p3-in'); e.value = 'abc'; await new Promise(r => setTimeout(r, 400)); return !!SLT.mini[2] && document.getElementById('p3-paste') === e && document.getElementById('p3-in') === f && e.value === 'abc' && !/Slot/.test(document.querySelector('.zst9t').textContent); }));
    /* 10. a database that cannot be opened hides no slot */
    p = await open(1440, 900, () => { try { Object.defineProperty(window, 'indexedDB', { value: undefined }); localStorage.getItem('gtg-slots') || localStorage.setItem('gtg-slots', '{"cur":1,"t":{"1":5}}'); } catch (e) { } });
    T('without the database slot 1 still counts as used', await p.evaluate(() => STORE.mode === 'ls' && slotFree() === 2 && /Cannot be opened now/.test(document.querySelector('.zsn').textContent)));
    await mgr(p, 'No Db'); T('a new career goes next to it, never over it', await p.evaluate(() => !localStorage.getItem('apex-karier-v1') && !!localStorage.getItem('apex-karier-v1:2')));
    /* 11. the phone */
    p = await open(390, 844); await p.evaluate(() => { seedRnd(5); S = newProCareer('Phone Kid', 'pace', 7, 'f3'); S.settings.style = 'casual'; save(); }); await settle(p); await mgr(p, 'Phone Boss'); await settle(p); await p.evaluate(() => A['menu']()); await p.waitForFunction(() => document.querySelectorAll('.ph .slw .rwb b').length === 1);
    for (const [w, h] of [[390, 844], [360, 640]]) { await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(80); const f = await p.evaluate(() => { const r = [...document.querySelectorAll('.wmu,.wmu *')].filter(x => x.getBoundingClientRect().bottom > innerHeight + 1 || x.getBoundingClientRect().right > innerWidth + 1); return r.map(x => x.className).slice(0, 4); }); T('phone ' + w + ': the menu fits', !f.length, f); }
    await p.locator('.slw .sldt').tap(); T('phone: the dots open a sheet with four choices', await p.locator('.qsh .qrw2').count() === 4); await p.waitForTimeout(300); await p.locator('[data-act=slot-ask]').tap(); T('phone: delete asks first', /You cannot get it back/.test(await p.innerText('.qsh')) && /Phone|F3/.test(await p.innerText('.qsh'))); await p.locator('.qsh .qx').tap(); T('phone: close goes back', await p.locator('.qsh').count() === 0 && Object.keys(await db(p)).length === 2);
    await p.locator('.slw .sldt').tap(); await p.waitForTimeout(300); await p.locator('[data-act=slot-go]').tap(); await p.waitForFunction(() => typeof STORE !== 'undefined' && STORE.ready && S && S.pi >= 0 && UI.screen === 'hub'); T('phone: Continue from the sheet opens that career', await p.evaluate(() => me().name === 'Phone Kid')); await settle(p);
    d = await db(p); T('phone: both careers are there', Object.keys(d).length === 2, d);
    T('no page failed to draw', await p.evaluate(() => !P3.err.length), await p.evaluate(() => P3.err));
  } catch (e) { T('stopped: ' + e.message, false); }
  console.log('RESULT ' + ok + '/' + n); await b.close(); process.exit(ok === n ? 0 : 1);
})();
