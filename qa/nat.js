require('./oldpages');
/* National helmet designs (2.59, nat155.js): Malaysia's "Jalur Gemilang" and "Harimau Malaya".
   Checks: both designs draw (flag art, number, no NaN); AI helmets are untouched (HPAT still 21, an AI driver's SVG is the same
   with and without the module's wrapper path); the pre-season editor lists them first, a click selects one and Save keeps
   helm.nat; a classic design or "Surprise me" clears it; career creation (w8-nat) works the same; a save round-trip keeps it. */
const { chromium } = require('playwright');
const { assert } = require('./flow');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [];
  try {
    const pg = await browser.newPage({ viewport: { width: 390, height: 844 } });
    pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForTimeout(500);
    const rows = await pg.evaluate(() => {
      const rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
      seedRnd(7); S = newProCareer('Nat Test', 'pace', 7, 'f1'); UI.screen = 'hub';
      const me = S.drivers[S.pi];
      ck('two Malaysian designs exist', HNAT.length === 2 && HNAT.every(n => n.country === 'Malaysia'), HNAT.map(n => n.k));
      const svg = k => helmetSVG(Object.assign({}, me, { helm: Object.assign({}, me.helm, { nat: k }) }), 120, false);
      const f = svg('MY1'), t = svg('MY2');
      ck('Jalur Gemilang draws its stripes, crescent and the number', /#cc0001/i.test(f) && /#ffcc00/i.test(f) && f.includes('>' + me.num + '<') && !/NaN/.test(f), f.length);
      ck('Harimau Malaya draws its own art, different from the flag', t !== f && /#ffcc00/i.test(t) && t.includes('>' + me.num + '<') && !/NaN/.test(t), t.length);
      ck('an unknown design key falls back to the classic helmet', svg('XX') === helmetSVG(Object.assign({}, me, { helm: Object.assign({}, me.helm) }), 120, false));
      ck('the classic design list is unchanged (21), so AI helmets stay the same', HPAT.length === 21, HPAT.length);
      const ai = S.drivers.find(d => d !== me);
      ck('AI drivers have no national design', S.drivers.every(d => d === me || !(d.helm && d.helm.nat)) && !/#cc0001/i.test(helmetSVG(ai, 60, false)));
      return rows;
    });
    /* pre-season editor, with real clicks (the modal ignores clicks for 650 ms after it opens) */
    await pg.evaluate(() => { S.round = 0; render(); A['hx-open'](); });
    await pg.waitForTimeout(750);
    const ed = await pg.evaluate(() => {
      const heads = [...document.querySelectorAll('#modal .nat-head')].map(e => e.textContent);
      const first = document.querySelector('#modal .hx-pats button, #modal [data-act="hx-nat"], #modal [data-act="hx-pat"]');
      return { heads, natBtns: document.querySelectorAll('#modal [data-act="hx-nat"]').length, pats: document.querySelectorAll('#modal [data-act="hx-pat"]').length, firstAct: first && first.dataset.act };
    });
    rows.push({ n: 'the editor shows "Malaysia · national designs" first, then the classic ones', p: ed.heads.length === 2 && /Malaysia/.test(ed.heads[0]) && /Classic/.test(ed.heads[1]) && ed.natBtns === 2 && ed.pats === 21 && ed.firstAct === 'hx-nat', d: ed });
    await pg.click('#modal [data-act="hx-nat"][data-v="MY1"]'); await pg.waitForTimeout(750);
    const sel = await pg.evaluate(() => ({ nat: UI.hx.nat, on: document.querySelectorAll('#modal .nat-pat.on').length, classicOn: document.querySelectorAll('#modal [data-act="hx-pat"].on').length, note: !!document.querySelector('#modal .nat-note') }));
    rows.push({ n: 'clicking Jalur Gemilang selects it and only it, with the colour note', p: sel.nat === 'MY1' && sel.on === 1 && sel.classicOn === 0 && sel.note, d: sel });
    await pg.click('#modal [data-act="hx-save"]'); await pg.waitForTimeout(300);
    const saved = await pg.evaluate(() => S.drivers[S.pi].helm.nat);
    rows.push({ n: 'Save keeps it on the driver', p: saved === 'MY1', d: saved });
    const rt = await pg.evaluate(async () => { const g = migrate(JSON.parse(JSON.stringify(S))); return g.drivers[g.pi].helm.nat; });
    rows.push({ n: 'a save round-trip keeps it', p: rt === 'MY1', d: rt });
    const clr = await pg.evaluate(() => {
      A['hx-open'](); const a = UI.hx.nat; A['hx-pat']({ v: '4' }); const b = UI.hx.nat, p = UI.hx.p;
      A['hx-nat']({ v: 'MY2' }); const c = UI.hx.nat; A['hx-rand'](); const d = UI.hx.nat; A['hx-cancel'] ? A['hx-cancel']() : closeModal();
      return { a, b: b || null, p, c, d: d || null, kept: S.drivers[S.pi].helm.nat };
    });
    rows.push({ n: 'a classic design or "Surprise me" clears the national design; Cancel keeps the saved one', p: clr.a === 'MY1' && clr.b === null && String(clr.p) === '4' && clr.c === 'MY2' && clr.d === null && clr.kept === 'MY1', d: clr });
    /* career creation */
    const cr = await pg.evaluate(() => {
      A['new'](); const d = draft(); d.first = 'Nat'; d.step = 2; render();
      const n = document.querySelectorAll('[data-act="w8-nat"]').length;
      A['w8-nat']({ v: 'MY2' }); const a = draft().helm.nat, prev = /#ffcc00/i.test((document.querySelector('.c43-helmet') || {}).innerHTML || '');
      A['w8-pat']({ v: '2' }); const b = draft().helm.nat;
      return { n, a, prev, b: b || null };
    });
    rows.push({ n: 'career creation offers both and the preview follows; a classic pick clears it', p: cr.n === 2 && cr.a === 'MY2' && cr.prev && cr.b === null, d: cr });
    rows.push({ n: 'no page errors', p: errors.length === 0, d: errors });
    let pass = 0; rows.forEach(r => { if (r.p) pass++; console.log((r.p ? '  ok   ' : '  FAIL ') + r.n + (r.p ? '' : '  ' + JSON.stringify(r.d))); });
    console.log('RESULT ' + pass + '/' + rows.length);
    assert(pass === rows.length, 'national helmet checks failed');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
