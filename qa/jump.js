/* Jump start (2.6.19): with the stewards a jump start is a 5 s time penalty served at the next pit stop (the car is held), added at the
   flag only when the car never stops again; no penalty points; the Story pack lists it. Without the stewards the old rule stays. */
const { chromium } = require('playwright');
const { assert } = require('./flow');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [];
  try {
    const pg = await browser.newPage({ viewport: { width: 390, height: 844 } });
    pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready);
    const rows = await pg.evaluate(() => {
      const rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
      const go = (sd, stops) => { seedRnd(sd); S = newProCareer('Jump', 'pace', 7, 'f1'); const ci = S.cal[0], R = makeRace2(S, ci, qualiGrid2(S, ci), {}); R.p = R.p || R.cars.find(f => f.isP); UI.wk = { R: R, mg: {} };
        R.cars.forEach(f => engineerLap(R, f)); applyStart(0.2, true, 0); const p = R.p; const q0 = p.penQ, pen0 = p.pen || 0;
        if (!stops) { p.plan = []; p.pitReq = null; }
        let forced = false; while (!R.done) { if (!stops) { p.pitReq = null; p.plan = []; } else if (!forced && !p.stops && p.lap >= Math.round(R.L / 2) && !p.pitReq) { p.pitReq = p.comp === 'H' ? 'M' : 'H'; forced = true; } tick2(R); }   /* make sure there is a stop to serve it in */
        stewFinish(R); return { R, p, q0, pen0 }; };
      const goF = (sd, stops) => { for (let k = 0; k < 12; k++) { const r = go(sd + k, stops); if (!r.p.dnf) return r; } return go(sd, stops); };   /* a race the car finishes (a crash would leave nothing to serve) */
      const a = goF(3, true), sv = a.R.log.find(e => e.k === 'penserve' && e.b === a.p.di), pit = a.R.log.find(e => e.k === 'pit' && e.b === a.p.di);
      ck('a jump start is queued to serve, not added to the time at once', a.q0 === 5 && a.pen0 === 0, [a.q0, a.pen0]);
      ck('the stewards record it', a.R.stew.some(e => e.k === 'jump' && e.b === a.p.di));
      ck('it is served at the first pit stop: held 5 s, nothing added at the flag', pit && sv && sv.sec === 5 && !(a.p.pen > 0) && a.p.penServed === 5, [!!pit, sv, a.p.pen]);
      const b = goF(4, false), pitB = b.R.log.find(e => e.k === 'pit' && e.b === b.p.di);
      ck('with no stop it is added at the flag', !pitB && b.p.pen === 5 && b.R.stew.some(e => e.k === 'added' && e.b === b.p.di), [!!pitB, b.p.pen]);
      const pts0 = JSON.stringify(S.stew.pts || {}); stewCommit(S, b.R); const mine = (S.stew.pts || {})[stewKey(S.drivers[S.pi])] || [];
      const h = stewResultHTML(a.R); ck('the result shows the jump start as served in the pit stop', /Jump start/.test(h) && /Served in the pit stop, lap/.test(h) && /class="sd-r ok me"/.test(h), h.slice(0, 300));
      const hb = stewResultHTML(b.R); ck('and, with no stop, as added at the flag (counted once)', /Added to the race time at the flag/.test(hb) && (hb.match(/class="sd-r /g) || []).length === b.R.stew.filter(e => e.k !== 'noaction' && e.k !== 'added').length + (b.R.stewGrid || []).length);
      ck('no penalty points for a jump start', mine.length === 0, mine);
      const S0 = S; seedRnd(6); S = newProCareer('Old', 'pace', 7, 'f1'); const ci = S.cal[0], R = makeRace2(S, ci, qualiGrid2(S, ci), {}); R.stewOn = false; R.p = R.p || R.cars.find(f => f.isP); UI.wk = { R: R, mg: {} }; applyStart(0.2, true, 0);
      ck('without the stewards (older save before them) the old rule stays: 5 s on the race time', R.p.pen === 5 && !(R.p.penQ > 0));
      return rows;
    });
    for (const r of rows) console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d)));
    assert.deepEqual(rows.filter(r => !r.p).map(r => r.n), []);
    console.log('ERRS', errors); assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
