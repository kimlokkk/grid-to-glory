/* Customer teams do not develop the engine (2.7.8): their engine follows the supplier only; works teams still develop it. */
const { chromium } = require('playwright');
const { assert } = require('./flow');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [];
  try {
    const pg = await browser.newPage(); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready);
    const rows = await pg.evaluate(() => {
      const rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
      seedRnd(6); S = newProCareer('Eng', 'pace', 7, 'f1'); delete S.eng93;   /* the 2.7.8 rule, as a career still has it until its 2.14 winter (qa/eng93.js covers manufacturers) */
      const cust = S.teams.filter(t => engCustomer(t)), works = S.teams.filter(t => !engCustomer(t));
      ck('a new career already knows which teams are customers (before the first winter)', cust.length === 6 && works.length === 4, [cust.map(t => t.short), works.map(t => t.short)]);
      const tops = engTops(S), c = cust[0]; let eng = 0; for (let i = 0; i < 300; i++) { c.car.engine = 50; if (pickPart(S, c, tops) === 'engine') eng++; }
      ck('a customer never picks the engine for an upgrade, even with a weak engine', eng === 0, eng);
      const w = works[0]; let weng = 0; for (let i = 0; i < 300; i++) { w.car.engine = 50; if (pickPart(S, w, tops) === 'engine') weng++; }
      ck('a works team still develops its engine', weng > 0, weng);
      const e0 = c.car.engine; const r = devPackage(S, c, 1, devRank(S), tops, null, { k: 'engine' }); ck('an engine package ordered for a customer goes to another part', r.k !== 'engine' && c.car.engine === e0, r);
      c.dev.next = 'engine'; devInSeason(S, 1, []); ck('a customer project already on the engine moves to another part', c.dev.next !== 'engine');
      facInit(S); const sup = c.eng.sup, wt = engWorks(S, sup), ce0 = c.car.engine; engShare(S, wt, 4); ck('a customer gets 70% of each works engine upgrade', Math.abs(c.car.engine - ce0 - 2.8) < 1e-9, c.car.engine - ce0);
      return rows;
    });
    for (const r of rows) console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d)));
    assert.deepEqual(rows.filter(r => !r.p).map(r => r.n), []);
    console.log('ERRS', errors); assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
