/* Real circuits: lap records from older saves are converted once to the new circuit lengths; new careers and a second load are left alone; circuit history and mastery keys are kept. */
const { chromium } = require('playwright');
const { assert } = require('./flow');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [];
  try {
    const pg = await browser.newPage();
    pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForTimeout(500);
    const rows = await pg.evaluate(() => {
      const rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
      seedRnd(4); S = newProCareer('Conv', 'pace', 7, 'f1');
      ck('a new career is marked as converted at once', S.trkV === 2, S.trkV);
      const G = JSON.parse(JSON.stringify(S)); delete G.trkV; G.round = 5;
      G.th = { 13: [{ s: 1, lg: 'f1', w: { n: 'A' }, fl: { n: 'A', c: 'AAA', t: 92.0 }, me: { p: 2, g: 3, d: 0 } }], 14: [{ s: 1, lg: 'f1', fl: { n: 'B', t: 76.0 } }], 10: [{ s: 1, lg: 'f1', fl: { n: 'C', t: 99.5 } }] };
      const o = migrate(JSON.parse(JSON.stringify(G)));
      ck('an old Sol de Vega record (circuit 10% shorter) is converted by the base lap ratio', Math.abs(o.th[13][0].fl.t - 92 * 83 / 92) < 0.01, o.th[13][0].fl.t);
      ck('a record on a longer circuit gets slower (Falkenring)', Math.abs(o.th[14][0].fl.t - 76 * 78 / 76) < 0.01, o.th[14][0].fl.t);
      ck('a circuit whose length did not change keeps its record (Longwei)', o.th[10][0].fl.t === 99.5, o.th[10][0].fl.t);
      ck('the rest of the circuit history is kept', o.th[13][0].w.n === 'A' && o.th[13][0].me.p === 2);
      const o2 = migrate(JSON.parse(JSON.stringify(o)));
      ck('loading again does not convert twice', o2.th[13][0].fl.t === o.th[13][0].fl.t, o2.th[13][0].fl.t);
      ck('track mastery is kept (same circuit keys)', CIRCUITS[13].key === 'sol-de-vega' && CIRCUITS[16].key === 'velocera');
      /* 2.6.10: Seri Mutiara retires, Durrat Sands (Losail) takes its place */
      seedRnd(5); const N = newProCareer('New', 'pace', 7, 'f1');
      ck('a new calendar has Durrat Sands and no Seri Mutiara', N.cal.indexOf(22) >= 0 && N.cal.indexOf(8) < 0, N.cal);
      ck('Durrat Sands is Qatar on the Losail outline, Seri Mutiara is Indonesia on its own outline', trackNat(22) === 'QA' && trackNat(8) === 'ID' && TRACK_REAL[22] && !TRACK_REAL[8] && buildTrack(8).pts.length > 20 && CIRCUITS[8].guide.type === 'Wide tropical circuit');
      ck('Seri Mutiara keeps its own numbers (tropical, 50% rain), Durrat Sands has the desert ones', CIRCUITS[8].pro.rain === 0.5 && CIRCUITS[8].pro.km === 5.5 && CIRCUITS[22].pro.rain === 0.02 && CIRCUITS[22].key === 'durrat-sands');
      const H = JSON.parse(JSON.stringify(N)); H.trkV = 1; H.cal = N.cal.map(c => c === 22 ? 8 : c); const pos = H.cal.indexOf(8);
      H.th = { 8: [{ s: 1, lg: 'f1', fl: { n: 'S', t: 94.0, cv: 1 } }] };
      const early = JSON.parse(JSON.stringify(H)); early.round = pos - 2; const late = JSON.parse(JSON.stringify(H)); late.round = pos + 2;
      const m = migrate(JSON.parse(JSON.stringify(early))), m2 = migrate(JSON.parse(JSON.stringify(late)));
      ck('a 2.6.9 career: Seri Mutiara records converted to the Losail length go back', Math.abs(m.th[8][0].fl.t - 96) < 0.01 && !m.th[8][0].fl.cv, m.th[8][0].fl);
      ck('this season: a Seri Mutiara round not raced yet becomes Durrat Sands', m.cal[pos] === 22, m.cal[pos]);
      ck('a Seri Mutiara round already raced stays Seri Mutiara, and the save is still valid', m2.cal[pos] === 8 && (() => { try { foundationInit(m2); return true; } catch (e) { return e.message; } })() === true, m2.cal[pos]);
      ck('Seri Mutiara mastery stays and is listed as retired', (() => { const g = S; S = JSON.parse(JSON.stringify(N)); const p = progressionPlayer(S); p.abilities.mastery['seri-mutiara'] = 4; const h = typeof abilitiesHTML === 'function' ? abilitiesHTML(true) : ''; S = g; return /Seri Mutiara \(retired\)/.test(h); })());
      return rows;
    });
    for (const r of rows) console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d)));
    assert.deepEqual(rows.filter(r => !r.p).map(r => r.n), []);
    console.log('ERRS', errors); assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
