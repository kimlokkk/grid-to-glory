/* Team orders with a reason (2.7.7): what is at stake decides who gets priority; swap back; hold position; every team. */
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
      seedRnd(4); S = newProCareer('To', 'pace', 7, 'f1'); const n = seasonRounds(S);
      const team = S.teams[2], [m1, m2] = S.drivers.filter(d => d.team === team.id), others = S.drivers.filter(d => d.team !== team.id);
      const setPts = (a, b, rest) => { S.drivers.forEach(d => d.pts = 0); others.forEach((d, i) => d.pts = Math.max(0, rest - i * 10)); m1.pts = a; m2.pts = b; S.teams.forEach(t => t.pts = S.drivers.filter(d => d.team === t.id).reduce((x, d) => x + d.pts, 0)); };
      S.clinch = { s: S.season, lg: leagueOf(S) };
      S.round = Math.round(n * 0.8); setPts(300, 120, 290);
      let st = toStakes(S, team.id); ck('late season, one driver still in the title fight: he gets priority', st.mode === 'title' && st.fav === m1, st);
      setPts(300, 295, 290); st = toStakes(S, team.id); ck('two contenders in one team race each other', st.mode === 'free', st);
      setPts(400, 205, 200); S.clinch.d = { n: m1.name }; st = toStakes(S, team.id); ck('the title decided: no priority for the champion, his teammate\'s championship place counts', st.mode === 'place' && st.fav === m2, st);
      S.clinch.d = null; S.round = Math.round(n * 0.5); setPts(60, 50, 300); team.pts = 110; const t2 = S.teams.find(t => t !== team); S.teams.forEach(t => { if (t !== team) t.pts = 500 - t.id * 37; }); t2.pts = 125;
      st = toStakes(S, team.id); ck('mid-season with a close constructors\' fight: team mode', st.mode === 'team', st);
      S.round = 2; setPts(10, 8, 30); S.teams.forEach(t => t.pts = t.id * 40); st = toStakes(S, team.id); ck('early season, nothing at stake: only the lead-driver rule', st.mode === 'lead', st);
      S.round = 0; const ci = S.cal[0], R = makeRace2(S, ci, qualiGrid2(S, ci), {}); R.cars.forEach(f => engineerLap(R, f));
      const ca = R.cars.find(c => c.d === m1), cb = R.cars.find(c => c.d === m2); R.toHold = {}; R.toHold[team.id] = 1;
      ck('hold position: teammates do not try to pass each other', attemptPass(R, cb, ca, { q: 0.5, n: 'T1' }) === false);
      toRaceInit(S, R); ca.s = 5.30; cb.s = 5.28; ca.lap = cb.lap = 6; const ah = R.cars.find(c => c.team !== team.id); ah.s = 5.33;
      toDoSwap(S, R, cb, ca, 'team', true); ck('a team swap with a promise to give it back', cb.s > ca.s && R.toBack.length === 1);
      cb.lap = 6 + TO.back; ca.lap = cb.lap; ah.s = cb.s + 0.02; toTick(S, R); ck('no pass within 3 laps: the places are swapped back', ca.s > cb.s && R.log.some(e => e.k === 'teamorder' && e.why === 'swap back'));
      { toRaceInit(S, R); const x = R.cars.filter(c => !c.dnf); const A0 = x[0], B0 = x[1]; A0.team = B0.team = team.id; A0.lap = B0.lap = 18; R.L = 24;
        A0.s = 18.30; B0.s = 18.29; R.cars.forEach(c => { if (c !== A0 && c !== B0) c.s = Math.min(c.s, 18.0); }); A0.pF = B0.pF = 90; R.toFight = {};
        const stT = { mode: 'title', fav: B0.d, gap: 10, left: 3 }; let nd = toNeed(S, R, A0, B0, stT);
        ck('title: leading the race in P1/P2, the contender behind gets the order (points between the places, not slower)', nd.why === 'title' && nd.need >= TO.need, nd);
        R.cars.forEach(c => { if (c !== A0 && c !== B0) c.s = 18.5; }); nd = toNeed(S, R, A0, B0, stT);
        ck('no points between the two places: no order, however big the stakes', nd.need === 0, nd);
        R.cars.forEach(c => { if (c !== A0 && c !== B0) c.s = 18.0; });
        const stM = { mode: 'team' }; nd = toNeed(S, R, A0, B0, stM); ck('hold position is not needed when they have not fought', nd.need < TO.need, nd);
        R.toFight[team.id] = { n: 2, c: 0, laps: [17, 18] }; R.toClose = {}; R.toClose[team.id] = { lap: 18, n: 2 }; const tp = team.dev.tp, amb0 = tp.amb;
        tp.amb = 1; nd = toNeed(S, R, A0, B0, stM); ck('two fights in three laps, nose to tail, in the points: the principal orders hold position before any contact', nd.why === 'hold' && nd.need >= TO.need, nd);
        R.toFight[team.id] = { n: 1, c: 0, laps: [9] }; R.toClose[team.id] = { lap: 9, n: 2 }; A0.lap = B0.lap = 9;
        tp.amb = 0; const nCaut = toNeed(S, R, A0, B0, stM).need; tp.amb = 3; const nBold = toNeed(S, R, A0, B0, stM).need; tp.amb = amb0;
        ck('a cautious principal steps in earlier than a bold one (one fight, two laps nose to tail: cautious yes, bold no)', nCaut >= TO.need && nBold < TO.need, [nCaut, nBold]);
        R.toFight[team.id] = { n: 2, c: 0, laps: [17, 18] }; R.toClose[team.id] = { lap: 18, n: 2 }; A0.lap = B0.lap = 18; tp.amb = 1;
        A0.pF = 90.4; B0.pF = 90.0; nd = toNeed(S, R, A0, B0, stM); ck('fighting, and the car behind is clearly quicker: let him through instead of holding', nd.why === 'pace' && nd.need >= TO.need, nd);
        A0.pF = 90.0; B0.pF = 90.2; nd = toNeed(S, R, A0, B0, stM); ck('fighting, the car in front is as quick or quicker: hold position', nd.why === 'hold', nd);
        A0.pF = 90.4; B0.pF = 90.0; nd = toNeed(S, R, A0, B0, { mode: 'title', fav: A0.d, gap: 5, left: 3 }); ck('the title contender in front is protected even when slower: hold', nd.why === 'hold', nd);
        A0.pF = B0.pF = 90; tp.amb = amb0;
        R.toFight[team.id] = { n: 3, c: 0, laps: [10, 11, 12] }; A0.lap = B0.lap = 18; nd = toNeed(S, R, A0, B0, stM); ck('fights long ago do not count', nd.need < TO.need, nd); A0.lap = B0.lap = 18; }
      { seedRnd(21); const R3 = makeRace2(S, S.cal[0], qualiGrid2(S, S.cal[0]), {}); R3.cars.forEach(f => engineerLap(R3, f)); toRaceInit(S, R3);
        const tid3 = S.teams[1].id, xs = R3.cars.filter(c => c.team === tid3); R3.toSt[tid3] = { mode: 'team' }; xs[0].s = 10.5; xs[1].s = 10.1; xs[0].lap = xs[1].lap = 11; R3.L = 24;
        xs[0].s = 10.5; xs[1].s = 10.48; xs[0].hold = xs[1].hold = 0; toAfterContact(S, R3, xs[1], xs[0]); xs[0].lap = xs[1].lap = 12; toPendCheck(S, R3);
        ck('teammates still close a lap after touching: hold position', R3.toHold[tid3] === 1 && R3.log.some(e => e.k === 'teamorder' && e.why === 'hold'));
        const tid5 = S.teams[5].id, zs = R3.cars.filter(c => c.team === tid5); R3.toSt[tid5] = { mode: 'team' }; zs[0].s = 10.5; zs[1].s = 10.3; zs[0].lap = zs[1].lap = 11; zs[0].hold = zs[1].hold = 0;
        toAfterContact(S, R3, zs[1], zs[0]); zs[0].lap = zs[1].lap = 12; toPendCheck(S, R3);
        ck('one car dropped well back after the contact: no order, nothing left to hold', !R3.toHold[tid5]);
        const tid4 = S.teams[3].id, ys = R3.cars.filter(c => c.team === tid4); R3.toSt[tid4] = { mode: 'free' }; toAfterContact(S, R3, ys[1], ys[0]);
        ck('two title contenders are still left to race after contact', !R3.toHold[tid4]); }
      const race = () => { const ci2 = S.cal[S.round], R2 = runRace2(S, ci2, qualiGrid2(S, ci2), {}); let fl = null; R2.cars.forEach(f => { if (!f.dnf && f.best < 900 && (!fl || f.best < fl.best)) fl = f; }); R2.fl = { di: fl.di, t: fl.best }; finishRace(S, { ci: R2.ci, c: R2.c, fl: R2.fl, cls: R2.cls.map(f => ({ car: { d: f.d, di: f.di, isP: f.isP, grid: f.grid, dnf: f.dnf }, pos: f.pos, dnf: !!f.dnf })) }, 4); return R2; };
      seedRnd(7); S = newProCareer('To2', 'pace', 7, 'f1'); let orders = 0; for (let i = 0; i < seasonRounds(S); i++) { const R2 = race(); orders += R2.log.filter(e => e.k === 'teamorder').length; }
      ck('over a season teams use orders (several, not every lap)', orders >= 10 && orders <= 90, orders);
      const rec = S.rr[S.rr.length - 1]; rec.lg = (rec.lg || []).concat([[12, 'teamorder', 'CAS', 'BYR', 'title', 0], [15, 'teamorder', 'BYR', 'CAS', 'swap back', 0], [18, 'teamorder', 'LOK', 'MAR', 'team refused', 0]]);
      const sp = storyPackText('latest'); ck('the Story pack tells the team orders, swaps back and refusals', /team order: BYR lets CAS through \(title\)/.test(sp) && /CAS gives the place back to BYR/.test(sp) && /LOK refused to let MAR through \(team\)/.test(sp), sp.split('\n').filter(l => /team order/.test(l)));
      return rows;
    });
    for (const r of rows) console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d)));
    assert.deepEqual(rows.filter(r => !r.p).map(r => r.n), []);
    console.log('ERRS', errors); assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
