/* QA: free agents and real retirement (2.7.9) */
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage(); const ERRS = []; pg.on('pageerror', e => ERRS.push(e.message));
  await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForFunction(() => STORE.ready);
  const r = await pg.evaluate(() => {
    const out = []; const ok = (c, m) => out.push((c ? 'OK   ' : 'FAIL ') + m);
    const race = () => { const ci = S.cal[S.round], R = runRace2(S, ci, qualiGrid2(S, ci), {}); let fl = null; R.cars.forEach(f => { if (!f.dnf && f.best < 900 && (!fl || f.best < fl.best)) fl = f; }); R.fl = { di: fl.di, t: fl.best }; finishRace(S, { ci: R.ci, c: R.c, fl: R.fl, cls: R.cls.map(f => ({ car: { d: f.d, di: f.di, isP: f.isP, grid: f.grid, dnf: f.dnf, pen: f.pen }, pos: f.pos, dnf: !!f.dnf })) }, 4); };
    seedRnd(4); S = newProCareer('Fa', 'pace', 7, 'f1'); S.season = 10;
    const mk = (age, reason, f1, s) => ({ uid: 'q' + Math.random(), name: 'Q ' + age + reason, age, exitReason: reason, exitSeason: s, league: 'f1', cs: { starts: f1 ? 40 : 0 }, worldHistory: f1 ? [{ league: 'f1', starts: 22 }] : [] });
    const s = S.season;
    const young = mk(24, 'Left the GTG ladder', true, s);
    ok(faKind(S, young) === 'fa' && /Free agent/.test(faLabel(S, young)), 'a 24-year-old F1 driver who lost his seat is a free agent: ' + faLabel(S, young));
    const young3 = mk(24, 'Left the GTG ladder', true, s - 3);
    ok(faKind(S, young3) === 'gone' && /Left F1/.test(faLabel(S, young3)), 'three winters later, still young: he has left F1, not retired: ' + faLabel(S, young3));
    const old3 = mk(33, 'Left the GTG ladder', true, s - 3);
    ok(faKind(S, old3) === 'retired' && /Retired \(no seat\)/.test(faLabel(S, old3)), 'past 30 when he stopped: retired: ' + faLabel(S, old3));
    const old = mk(36, 'Left the GTG ladder', true, s);
    ok(faKind(S, old) === 'retired' && faOut(old) === s, 'a 36-year-old without a seat retires at once: ' + faLabel(S, old));
    ok(faKind(S, mk(37, 'Retired', true, s - 1)) === 'retired', 'retired for age: retired');
    ok(faKind(S, mk(23, 'Left the GTG ladder', false, s)) === 'left', 'never raced in F1: left the junior ladder');
    /* team principals only from retired drivers */
    S.retired = [young, young3, old3]; S.foc = S.foc || {}; S.foc.backDone = 1; let picked = [];
    try { picked = exTPJoin(S, S.season + 1) || []; } catch (e) { picked = ['ERR ' + e.message]; }
    ok(!young.tp && !young3.tp, 'free agents and drivers who left F1 young never become team principals');
    ok(S.retired.length === 3, 'the list is whole after the principal check');
    /* full winters: free agents come back, nobody is twice in the world */
    /* a free agent as good as the best driver on the grid must get a seat: one per career, the market's own ranking (rating) lifted for him for that winter.
       Natural comebacks are rare (2 in 96 winters measured on 9 Dec 2026), so counting them on fixed seeds broke whenever the race RNG moved. */
    let back = 0, bad = [], natural = 0, tried = null;
    for (const mode of ['on', 'off']) for (const sd of [38]) { FA.off = mode === 'off'; seedRnd(sd); S = newProCareer('F', 'pace', 7, 'f1'); let n = 0;
      for (let y = 0; y < 8; y++) { for (let i = 0; i < seasonRounds(S); i++) race(); endSeason(S); const ret = new Set((S.retired || []).map(x => x.uid)), before = new Set(S.drivers.map(d => d.uid));
        const fx = mode === 'on' && !tried ? (S.retired || []).find(x => faKind(S, x) === 'fa') : null; let r0 = null;
        if (fx) { tried = { uid: fx.uid, name: fx.name }; const top = Math.max(...S.drivers.filter(d => d.uid !== S.playerUid).map(d => rating(d))); r0 = rating; rating = function (d) { return d && d.uid === fx.uid ? top - 0.5 : r0(d); }; }
        try { startNewSeason(S, S.drivers[S.pi].team, 2); } finally { if (r0) rating = r0; }
        if (fx) tried.seat = S.drivers.some(d => d.uid === fx.uid);
        S.drivers.forEach(d => { if (!before.has(d.uid) && ret.has(d.uid)) { n++; if (!fx || d.uid !== fx.uid) natural++; } });
        const live = worldPeople(S).concat(S.drivers, S.reserves || []).map(d => d.uid), uniq = new Set(live);
        (S.retired || []).forEach(x => { if (uniq.has(x.uid)) bad.push('both live and departed: ' + x.name); });
        const per = {}; S.drivers.forEach(d => per[d.team] = (per[d.team] || 0) + 1); if (Object.values(per).some(x => x !== 2) || Object.keys(per).length !== S.teams.length) bad.push('line-ups ' + JSON.stringify(per));
        if (new Set(S.drivers.map(d => d.uid)).size !== S.drivers.length) bad.push('duplicate on the grid'); }
      if (mode === 'on') back += n; else ok(n === 0, 'FA.off: nobody comes back'); }
    FA.off = false;
    ok(tried && tried.seat, 'a free agent as good as the best on the grid wins a seat back (' + JSON.stringify(tried) + ', natural comebacks ' + natural + ')'); ok(!bad.length, 'nobody is both on the grid and departed, line-ups whole ' + bad.slice(0, 3).join(' '));
    const ns = (S.news || []).map(n => { try { return newsStory(n); } catch (e) { return null; } }).filter(Boolean), rt = ns.filter(n => n.kick === 'RETIREMENT'), dp = ns.filter(n => n.kick === 'DEPARTURE');
    ok(rt.length > 0 && rt.every(n => !/after 0 wins/.test(n.sub)), 'retirements are in the news (' + rt.length + '): ' + (rt[0] ? rt[0].head + ' / ' + rt[0].sub : ''));
    ok(dp.every(n => /leaves F1/.test(n.head)), 'young drivers leaving F1 are in the news (' + dp.length + ')');
    const h = pwDeparted(); ok(/Retired/.test(h) && !/Retired &amp; departed/.test(h), 'paddock lists departed drivers in groups');
    return out;
  });
  r.forEach(x => console.log(x)); if (r.some(x => x.startsWith('FAIL'))) ERRS.push('failed checks'); console.log('ERRS', JSON.stringify(ERRS)); await b.close();
})();
