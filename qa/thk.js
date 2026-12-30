/* 3.10.1: your record at a track keeps every race (src/thk228.js, src/th13.js): nothing is cut, a cut save is repaired once, nothing is invented. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage({ viewport: { width: 1440, height: 900 } }); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready);
    const r = await pg.evaluate(() => {
      const o = {}, cl = x => JSON.parse(JSON.stringify(x)); save = () => {};
      seedRnd(5); S = mgrNewCareer('QA Tracks', 'drv'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]);
      /* a driver of 20 F1 seasons, S3-S22, every start in his reports; retirements without a circuit, as the game writes them */
      const N = S.cal.length, cal = S.cal.slice(), T = {}, reps = [], races = [], uid = 'person-qa', want = {};
      for (let s = 3; s <= 34; s++) for (let i = 0; i < N; i++) {
        const drv = s <= 22, k = (s * 7 + i * 5) % 23, dnf = drv && k === 0, pos = dnf ? 19 : Math.min(20, k || 20), ci = cal[i];
        const me = drv ? { p: dnf ? 0 : pos, g: 1 + (k % 20), d: dnf ? 1 : 0 } : null;
        (T[ci] = T[ci] || []).push({ s, lg: 'f1', w: { n: pos === 1 && drv ? 'QA Tracks' : 'Someone Else', c: 'SOE', t: 'VAL', tc: '#888' }, pl: null, fl: null, me });
        if (!drv) continue;
        const w = want[ci] = want[ci] || { n: 0, w: 0, p: 0 }; w.n++; if (!dnf && pos === 1) w.w++; if (!dnf && pos <= 3) w.p++;
        reps.push(Object.assign({ key: s + ':f1:' + i, season: s, league: 'f1', round: i, pos, dnf }, dnf ? { excluded: 'Mechanical DNF' } : { snapshot: { ci } }));
        if (s >= 5) races.push({ s, r: i, ci, league: 'f1', c: [['Someone Else', 2, pos === 1 ? 2 : 1, 25, 1, 0, 'GB', 'x']].concat([['QA Tracks', 3, me.p, 0, me.g, 0, 'MY', uid]]) });
      }
      const cut = x => { const q = cl(x); Object.keys(q).forEach(c => q[c] = q[c].slice(-25)); return q; };
      const base = cl(S); base.thFix = undefined; base.th = cut(T); base.rr = []; base.career9 = base.career9 || {}; base.career9.retirement = { driver: { name: 'QA Tracks', code: 'QAT', uid, evaluation: { races: reps } }, races };
      const sum = () => cal.map(ci => { const t = thStats(ci, 'f1'); return { n: t.a.filter(x => x.me).length, w: t.wins, p: t.pods }; }), good = L => cal.every((ci, i) => JSON.stringify(L[i]) === JSON.stringify(want[ci]));
      S = cl(base); o.cut = !good(sum());
      S = migrate(cl(base)); o.back = good(sum()); o.sorted = cal.every(ci => S.th[ci].every((x, i, a) => !i || a[i - 1].s < x.s)); o.len = cal.every(ci => S.th[ci].length === T[ci].length);
      const b3 = S.th[cal.find(ci => S.th[ci].some(x => x.s === 3 && x.bk && x.me.p !== 1))].find(x => x.s === 3); o.open = b3.w === null && b3.pl === null && b3.me.g === null;
      o.grid = cal.every(ci => S.th[ci].filter(x => x.bk && x.s >= 5).every(x => x.me.g === T[ci].find(y => y.s === x.s).me.g));
      o.pack = cal.every(ci => { const t = spTrack(S, ci), w = want[ci]; return t.includes('Your record here: ' + w.n + ' races') && !/undefined|null|NaN/.test(t); }); o.page = cal.every(ci => !/undefined|NaN/.test(thHTML(ci)));
      const th1 = JSON.stringify(S.th); S = migrate(cl(S)); o.once = th1 === JSON.stringify(S.th);
      /* a save that lost nothing, and one with no reports, stay as they are */
      const whole = cl(base); whole.th = cl(T); S = migrate(whole); o.whole = JSON.stringify(S.th) === JSON.stringify(T);
      const none = cl(base); delete none.career9.retirement; none.th = cut(T); const t0 = JSON.stringify(none.th); S = migrate(none); o.none = JSON.stringify(S.th) === t0;
      /* the next race adds a season and wipes nothing */
      S = migrate(cl(base)); const c0 = S.cal[S.round], n0 = S.th[c0].length, s0 = S.season; S.season = 40; const rng = _s; thRecord(S, { ci: c0, cls: [{ pos: 1, dnf: null, car: { d: S.drivers[0], grid: 1 } }], fl: { di: -1 } }, null); o.dice = rng === _s; S.season = s0; o.keep = S.th[c0].length === n0 + 1 && S.th[c0][0].s === 3;
      return o;
    });
    ck('the cut save really lost races', r.cut); ck('every race, win and podium is back', r.back); ck('seasons in order', r.sorted); ck('no season missing or double', r.len);
    ck('what no record holds stays open', r.open); ck('grids from the full results', r.grid); ck('story pack line', r.pack); ck('circuit page', r.page);
    ck('repaired once', r.once); ck('a whole save is untouched', r.whole); ck('no reports, no change', r.none); ck('the next race wipes nothing', r.keep); ck('no dice used', r.dice);
  } catch (e) { errors.push(String(e.stack || e)); }
  await browser.close(); rows.forEach(x => console.log((x.p ? 'ok   ' : 'FAIL ') + x.n + (x.d && !x.p ? ' ' + JSON.stringify(x.d) : '')));
  console.log('ERRS ' + JSON.stringify(errors)); console.log('RESULT ' + (rows.filter(x => x.p).length - errors.length) + '/' + Math.max(rows.length, 1)); process.exit(errors.length || rows.some(x => !x.p) ? 1 : 0);
})();
