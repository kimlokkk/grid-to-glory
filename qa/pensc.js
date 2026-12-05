const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const pg = await b.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message)); await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForFunction(() => STORE.ready);
  const r = await pg.evaluate(() => { const out = [], f = { di: 0, lap: 12, hold: 10, penQ: 5, d: { name: 'A B' } }, R = { t: 1, sc: 'SC', log: [] };
    stewServe(R, f); out.push(['SC: not served', f.penQ === 5 && f.hold === 10 && R.log.some(e => e.k === 'pendefer')]);
    R.sc = 'VSC'; f.lap = 13; stewServe(R, f); out.push(['VSC: not served', f.penQ === 5 && f.hold === 10]);
    R.sc = null; stewServe(R, f); out.push(['green: served', f.penQ === 0 && f.hold === 15 && R.log.some(e => e.k === 'penserve')]);
    return out; });
  let fail = 0; r.forEach(([m, ok]) => { if (!ok) { fail++; console.log('FAIL ' + m); } });
  console.log(fail ? fail + ' FAILED' : 'pensc: all passed'); console.log('ERRS ' + JSON.stringify(errs)); await b.close(); process.exit(fail ? 1 : 0); })();
