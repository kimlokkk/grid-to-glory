/* 2.20.0: story pack incidents for every driver: qualifying traffic and mistakes per run, being held up in the race,
   and one line per driver with what cost or helped him (spins, contact, damage, stops under a safety car, retirements). */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage({ viewport: { width: 390, height: 900 } }); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready);
    const r = await pg.evaluate(() => {
      const out = {};
      /* qlNote: traffic and a mistake, on named runs */
      const n1 = qlNote({ runs: 2, r1: { tl: 0.31, ev: 'trafik' }, r2: { tl: 0, ev: 'kuning' } }), n2 = qlNote({ runs: 'mid', r1: { tl: 0.12, ev: 'trafik' }, r2: { none: true } });
      out.note = { n1, n2, ok: /traffic on the first run \(lost 0\.31 s\)/.test(n1) && /mistake on the final run \(lap ruined\)/.test(n1) && /traffic on the only run \(lost 0\.12 s\)/.test(n2) };
      /* a real weekend: qualifying v3, race, recorded the way the live game records it */
      seedRnd(33); S = newProCareer('QA', 'pace', 7, 'f1'); closeModal();
      const kt = QL.traffic, km = QL.mistake; QL.traffic = 0.5; QL.mistake = 0.08;
      const ci = S.cal[S.round], Q = qkInit(S, ci, 0); qkSession(Q, null); qkSession(Q, null); qkSession(Q, null); qkGrid(Q);
      QL.traffic = kt; QL.mistake = km;
      const wk = { q: P2._qrows.slice(), qr: P2._qres, mg: { q: 0, s: 0, pn: [], bq: [] } };
      const grid = wk.q.map(x => x.di != null ? x.di : x[0]).filter(x => x != null);
      wk.R = runRace2(S, ci, qualiGrid2(S, ci), {}); let fl = null; wk.R.cars.forEach(f => { if (!f.dnf && f.best < 900 && (!fl || f.best < fl.best)) fl = f; }); wk.R.fl = { di: fl.di, t: fl.best };
      /* make sure a hold-up exists to check its line */
      const a = wk.R.cars[0], b = wk.R.cars[1]; for (let i = 0; i < 4; i++) wk.R.log.push({ t: 0, lap: 5 + i, k: 'fail', b: b.di, a: a.di });
      wk.old = oldShape(wk.R); finishRace(S, wk.old, 4); storyRecord(S, wk);
      const rec = S.rr[S.rr.length - 1];
      out.qs = (rec.qs || []).some(rows => rows.some(x => /traffic on the/.test(x[2] || '')));
      out.hu = (rec.hu || []).some(h => h[0] === S.drivers[b.di].code && h[1] === S.drivers[a.di].code && h[2] >= 4);
      const txt = storyPackText('latest');
      out.held = /Held up \(3 or more failed attempts/.test(txt) && /stuck behind/.test(txt);
      out.inc = /Incidents by driver \(what cost or helped each one\):/.test(txt) && /Q\d traffic on the/.test(txt) && /held up by/.test(txt);
      out.player = (() => { const m = txt.match(/Incidents by driver[^\n]*\n(  [^\n]*\n?)/); return m ? /\(PLAYER\)/.test(m[1]) : false; })();
      out.size = txt.length;
      return out;
    });
    ck('qualifying notes name traffic (seconds lost) and mistakes for each run', r.note.ok, r.note);
    ck('a real weekend records qualifying traffic for the cars it hit', r.qs, r);
    ck('being held up is recorded (who behind whom, attempts, laps)', r.hu && r.held, r);
    ck('the story pack lists incidents by driver, the player first', r.inc && r.player, r);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 600))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
