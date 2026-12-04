/* QA: driver buy-outs between teams (2.7.9) */
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage(); const ERRS = []; pg.on('pageerror', e => ERRS.push(e.message));
  await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForFunction(() => STORE.ready);
  const r = await pg.evaluate(() => {
    const out = []; const ok = (c, m) => out.push((c ? 'OK   ' : 'FAIL ') + m);
    const race = () => { const ci = S.cal[S.round], R = runRace2(S, ci, qualiGrid2(S, ci), {}); let fl = null; R.cars.forEach(f => { if (!f.dnf && f.best < 900 && (!fl || f.best < fl.best)) fl = f; }); R.fl = { di: fl.di, t: fl.best }; finishRace(S, { ci: R.ci, c: R.c, fl: R.fl, cls: R.cls.map(f => ({ car: { d: f.d, di: f.di, isP: f.isP, grid: f.grid, dnf: f.dnf, pen: f.pen }, pos: f.pos, dnf: !!f.dnf })) }, 4); };
    /* a built case: the weakest driver of the strongest team against a much better driver at the slowest team */
    seedRnd(5); S = newProCareer('Buy', 'pace', 7, 'f1'); S.round = seasonRounds(S);
    const v = worldView(S, 'f1'), rk = buyRank(v), topT = v.teams.find(t => rk[t.id] === 1), lowT = v.teams.find(t => rk[t.id] === v.teams.length);
    const star = v.drivers.find(d => d.team === lowT.id && d.uid !== S.playerUid), pre = {}; v.drivers.forEach(d => pre[d.uid] = d.team);
    ATTRS.forEach(k => { star[k] = 97; }); star.age = 26; star.con = { len: 3, end: S.season + 2, pay: 6 };
    let plan = buyPlan(S, pre); const hit = plan.find(x => x.d === star);
    ok(hit && hit.t === topT.id, 'a much better driver in the slowest car is bought by a top team (' + plan.map(x => x.d.name + '->' + x.t).join(', ') + ')');
    ok(hit && hit.fee === Math.round(BUY.fee * 6 * 2 * 10) / 10, 'release fee = ' + BUY.fee + ' x pay x seasons left (' + (hit && hit.fee) + ')');
    pre[star.uid] = -9; ok(!buyPlan(S, pre).some(x => x.d === star), 'a driver who just joined his team this winter is not bought'); pre[star.uid] = lowT.id;
    star.age = 34; ok(!buyPlan(S, pre).some(x => x.d === star), 'a driver of 34 is not bought'); star.age = 26;
    const me = S.drivers[S.pi]; ok(!buyPlan(S, pre).some(x => x.d.uid === S.playerUid || x.w.uid === S.playerUid), 'the player is never part of a buy-out');
    plan = buyPlan(S, pre); ok(plan.length <= BUY.max && new Set(plan.map(x => x.t)).size === plan.length, 'at most ' + BUY.max + ', one per team');
    /* full winters: line-ups stay whole, money goes through the fund */
    let buys = 0, bad = [], fundOk = true;
    for (const mode of ['on', 'off']) { BUY.off = mode === 'off'; seedRnd(11); S = newProCareer('Buy', 'pace', 7, 'f1'); let n = 0;
      for (let y = 0; y < 4; y++) { for (let i = 0; i < seasonRounds(S); i++) race(); endSeason(S); startNewSeason(S, S.drivers[S.pi].team, 2);
        const per = {}; S.drivers.forEach(d => per[d.team] = (per[d.team] || 0) + 1); if (Object.keys(per).length !== S.teams.length || Object.values(per).some(x => x !== 2)) bad.push(mode + ' S' + S.season + ' ' + JSON.stringify(per));
        if (new Set(S.drivers.map(d => d.uid)).size !== S.drivers.length) bad.push('duplicate driver S' + S.season);
        S.mkt.moves.filter(m => m.k === 'dbuy').forEach(m => { n++; const bt = S.teams[m.t].fin.bd, st = S.teams[m.f].fin.bd; if (!(bt.buy >= m.fee - 0.05) || !(st.buy <= -m.fee + 0.05)) fundOk = false; const d = S.drivers.find(x => x.name === m.n); if (!d || d.team !== m.t) bad.push('bought driver not at buyer ' + m.n); });
      }
      if (mode === 'on') buys = n; else ok(n === 0, 'BUY.off: no buy-outs');
    }
    BUY.off = false;
    ok(buys > 0, 'buy-outs happen over 4 winters (' + buys + ')'); ok(!bad.length, 'every team has 2 drivers, no duplicates ' + bad.slice(0, 3).join(' ')); ok(fundOk, 'fee charged to the buyer\'s fund and paid to the seller\'s, on the balance sheet');
    BUY.off = false; seedRnd(11); S = newProCareer('Buy', 'pace', 7, 'f1'); let news = null;
    for (let y = 0; y < 4 && !news; y++) { for (let i = 0; i < seasonRounds(S); i++) race(); endSeason(S); startNewSeason(S, S.drivers[S.pi].team, 2); news = (S.news || []).map(n => n.story || n).find(n => /buy .* out of his .* contract/.test(n.head || '')); }
    ok(news && /release fee of about \$[\d.]+M .* moves the other way/.test(news.sub), 'news: ' + (news ? news.head + ' / ' + news.sub : 'none'));
    return out;
  });
  r.forEach(x => console.log(x)); if (r.some(x => x.startsWith('FAIL'))) ERRS.push('failed checks'); console.log('ERRS', JSON.stringify(ERRS)); await b.close();
})();
