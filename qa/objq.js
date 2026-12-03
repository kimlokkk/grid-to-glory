/* Race objectives (2.7.1): "gain 3 places" chosen before qualifying becomes "finish at your grid place or better" from the front rows. */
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
      seedRnd(3); S = newProCareer('Obj', 'pace', 7, 'f1');
      const q = S.drivers.map((d, i) => ({ di: i, sess: 2 })); const mk = pos => { const qq = q.filter(r => r.di !== S.pi); qq.splice(pos - 1, 0, q[S.pi]); return { q: qq, obj: [{ k: 'naik', n: OBJT.naik.n, xp: 1, ok: null }, { k: 'tamat', n: OBJT.tamat.n, xp: 1, ok: null }] }; };
      const w1 = mk(1); judgeQuali(w1); ck('from pole the objective becomes converting the pole', w1.obj[0].k === 'jaga' && w1.obj[0].g === 1 && /Convert pole/.test(w1.obj[0].n), w1.obj[0]);
      const w3 = mk(3); judgeQuali(w3); ck('from P3: finish P3 or better', w3.obj[0].k === 'jaga' && /Finish P3 or better/.test(w3.obj[0].n));
      const w9 = mk(9); judgeQuali(w9); ck('from P9 it stays: gain 3 places', w9.obj[0].k === 'naik');
      const R = { p: { pos: 1, grid: 1, dnf: false, team: S.drivers[S.pi].team }, cars: [] }; judgeRace(w1, R); ck('winning from pole meets it', w1.obj[0].ok === true);
      const R2 = { p: { pos: 2, grid: 1, dnf: false, team: S.drivers[S.pi].team }, cars: [] }; const w1b = mk(1); judgeQuali(w1b); judgeRace(w1b, R2); ck('P2 from pole misses it', w1b.obj[0].ok === false);
      return rows;
    });
    for (const r of rows) console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d)));
    assert.deepEqual(rows.filter(r => !r.p).map(r => r.n), []);
    console.log('ERRS', errors); assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
