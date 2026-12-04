/* QA: retirement by reason, and life after F1 (2.7.9) */
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage(); const ERRS = []; pg.on('pageerror', e => ERRS.push(e.message));
  await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForFunction(() => STORE.ready);
  const r = await pg.evaluate(() => {
    const out = []; const ok = (c, m) => out.push((c ? 'OK   ' : 'FAIL ') + m);
    const race = () => { const ci = S.cal[S.round], R = runRace2(S, ci, qualiGrid2(S, ci), {}); let fl = null; R.cars.forEach(f => { if (!f.dnf && f.best < 900 && (!fl || f.best < fl.best)) fl = f; }); R.fl = { di: fl.di, t: fl.best }; finishRace(S, { ci: R.ci, c: R.c, fl: R.fl, cls: R.cls.map(f => ({ car: { d: f.d, di: f.di, isP: f.isP, grid: f.grid, dnf: f.dnf, pen: f.pen }, pos: f.pos, dnf: !!f.dnf })) }, 4); };
    seedRnd(9); S = newProCareer('Ret', 'pace', 7, 'f1');
    const v = worldView(S, 'f1'), ai = v.drivers.filter(d => d.uid !== S.playerUid).sort((a, b) => ovr(b) - ovr(a)), star = ai[0], weak = ai[ai.length - 1];
    const hist = (d, pos) => { d.worldHistory = (d.worldHistory || []).concat([{ season: S.season, league: 'f1', pos, starts: 22 }]); };
    star.age = 36; star.con = { len: 2, end: S.season + 1, pay: 10 }; hist(star, 3);
    ok(!retWill(S, star, v), 'a 36-year-old top-five driver, P3, under contract, races on (' + retScore(S, star, v) + ')');
    weak.age = 37; weak.con = { len: 2, end: S.season, pay: 3 }; hist(weak, 17);
    ok(retWill(S, weak, v), 'a 37-year-old at the back, P17, contract ending, retires (' + retScore(S, weak, v) + ')');
    ok(!retWill(S, S.drivers[S.pi], v), 'the player is never retired by this');
    ok(retWish(star) === retWish(star) && Math.abs(retWish(star)) <= RET.wish, 'his wish is fixed for each driver (' + retWish(star) + ')');
    const parts = retParts(S, weak, v).map(x => x[0]).join(' | '); ok(/Contract ends/.test(parts) && /championship/.test(parts), 'the reasons are listed: ' + parts);
    /* the market leaves a veteran without a seat */
    S.retired = S.retired || []; const vet = JSON.parse(JSON.stringify(weak)); vet.uid = 'vet1'; vet.team = -1; vet.cs = { starts: 200, wins: 9, titles: 1 };
    worldArchive(S, vet, 'Left the GTG ladder', 'f1'); const vc = S.retired.find(x => x.uid === 'vet1');
    ok(vc && vc.exitReason === 'Retired', 'a veteran the market leaves without a seat retires by choice (' + (vc && vc.exitReason) + ')');
    const kid = JSON.parse(JSON.stringify(weak)); kid.uid = 'kid1'; kid.age = 24; kid.team = -1;
    worldArchive(S, kid, 'Left the GTG ladder', 'f1'); const kc = S.retired.find(x => x.uid === 'kid1');
    ok(kc && kc.exitReason !== 'Retired' && faKind(S, kc) === 'fa', 'a 24-year-old without a seat is a free agent, not retired');
    /* life after F1 */
    const n1 = retNext(vc), n2 = retNext(vc); ok(n1 && n2 && n1.k === n2.k, 'the next chapter is the same every time: ' + (n1 && n1.t));
    kc.exitSeason = S.season - 3; kc.noSeat = S.season - 3; const g = retNext(kc);
    ok(faKind(S, kc) === 'gone' && g && !RET_NEXT[g.k].stop, 'a young driver who left F1 keeps racing: ' + (g && g.t));
    ok(/·/.test(faLabel(S, vc)) && faLabel(S, vc).indexOf(n1.t) > 0, 'the label says it: ' + faLabel(S, vc));
    const ks = {}; S.retired.slice(0, 0); for (let i = 0; i < 60; i++) { const x = { uid: 'z' + i, name: 'Z ' + i, nat: ['US', 'JP', 'DE', 'FR', 'AU', 'GB'][i % 6], age: 30 + (i % 10), cs: { starts: 100, titles: i % 7 === 0 ? 1 : 0, wins: i % 3 }, exitReason: 'Retired', exitSeason: 1, pace: 80, cons: 80, wet: 80, fb: 80 }; ks[retNext(x).k] = 1; }
    ok(Object.keys(ks).length >= 8, 'many different paths (' + Object.keys(ks).join(', ') + ')');
    const ph = retPanelHTML(ai[1]); ok(ai[1].age + 1 < RET.from || /Retirement watch/.test(ph), 'profile: retirement watch for older drivers');
    /* full winters */
    let bad = [], rets = 0;
    seedRnd(21); S = newProCareer('Ret', 'pace', 7, 'f1');
    const a0 = worldArchive; worldArchive = function (g, d, reason, l) { if (reason === 'Retired' && l === 'f1' && d.con && d.con.end >= g.season + 1 && g.world.leagues && worldView(g, 'f1').drivers.indexOf(d) >= 0 && d.age < AGEING.retireAt) bad.push('retired under contract: ' + d.name); if (reason === 'Retired' && l === 'f1') rets++; return a0.apply(this, arguments); };
    for (let y = 0; y < 8; y++) { for (let i = 0; i < seasonRounds(S); i++) race(); endSeason(S); startNewSeason(S, S.drivers[S.pi].team, 2); }
    worldArchive = a0;
    ok(!bad.length, 'nobody retires with a contract for next season ' + bad.slice(0, 2).join(', '));
    ok(rets > 0, 'retirements happen over 8 winters (' + rets + ')');
    const ns = (S.news || []).map(n => { try { return newsStory(n); } catch (e) { return null; } }).filter(n => n && n.kick === 'RETIREMENT');
    ok(ns.length && ns.every(n => / Next: /.test(n.sub)), 'retirement news says what he does next: ' + (ns[0] ? ns[0].sub : 'none'));
    return out;
  });
  r.forEach(x => console.log(x)); if (r.some(x => x.startsWith('FAIL'))) ERRS.push('failed checks'); console.log('ERRS', JSON.stringify(ERRS)); await b.close();
})();
