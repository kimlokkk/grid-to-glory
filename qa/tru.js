/* 2.89.0 (src/tru191.js): swaps judged with compound and result, trust that can grow, the hint, the load repair, the summer break news */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage({ viewport: { width: 390, height: 844 } }); pg.on('pageerror', e => errors.push(e.message)); await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready);
    const r = await pg.evaluate(() => {
      const o = {}, r0 = render; render = function () { }; save = function () { };
      seedRnd(7); S = mgrNewCareer('QA Orders', 'eng'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]); while (S.round < 10) { mgrRace(S); closeModal(); }
      const t = moodTeam(S), [A, B] = mwMine(S, t), tr = d => moodOf(S, d), others = S.drivers.filter(d => d.team !== t.id); others.slice(0, 4).forEach(d => d.pts = 900); A.pts = 36; B.pts = 25;
      const reset = () => { S.mgr.mood = null; moodState(S).tru = 1; }, car = (d, s, pit, comp) => ({ d, s, lap: 18, lastPit: pit, comp });
      /* the reported case: hard from lap 13 in front, medium from lap 17 behind */
      reset(); let a = car(A, 18.5, 13, 'H'), b = car(B, 18.49, 17, 'M'), txt = moodSwap(S, { cars: [] }, a, b); o.case = [tr(A), tr(B), txt];
      const J = [[13, 'H', 15, 'H'], [13, 'M', 17, 'H'], [13, 'H', 13, 'M'], [13, 'H', 13, 'S']].map(x => { reset(); moodSwap(S, { cars: [] }, car(A, 18.5, x[0], x[1]), car(B, 18.49, x[2], x[3])); return tr(A); }); o.J = J;
      /* giving the place back */
      reset(); moodSwap(S, { cars: [] }, a, b); moodSwap(S, { cars: [] }, b, a); o.back = [tr(A), tr(B), moodState(S).sw.length];
      /* judged after the race */
      const race = (k, pa, pb, ga, gb) => { reset(); moodSwap(S, { cars: [] }, k ? a : car(A, 18.5, 13, 'H'), k ? b : car(B, 18.49, 13, 'H')); moodState(S).sw[0].pb = 8; const ti = S.teams.indexOf(t), c = [], x = []; const row = (n, p, g) => { c.push([n, ti, p, 0, 5, 0]); x.push(['H', 1, g, '', 'H', []]); }; row(A.name, pa, ga); row(B.name, pb, gb);
        const keep = S.rr; S.rr = keep.concat({ key: 'qa' + Math.random(), s: S.season, r: S.round, c, x }); const tp = teamPaceRank; teamPaceRank = () => 5; try { truRace(S); const v = tr(A); truRace(S); return [v, tr(A) === v]; } finally { S.rr = keep; teamPaceRank = tp; } };
      o.worked = race(1, 9, 8, 18, 11); o.gained = race(1, 9, 7, 11.5, 11); o.not = race(1, 9, 8, 12, 11); o.none = race(0, 9, 8, 18, 11); o.ahead = race(0, 8, 9, 11, 12); o.out = race(1, 9, 0, 12, 0);
      /* good days, and the ceiling */
      const good = (v, p) => { reset(); moodState(S).t[A.uid] = v; const f = typeof foState === 'function' ? foState(S, A).f : 0, keep = S.rr, tp = teamPaceRank; teamPaceRank = () => 6; S.rr = [{ key: 'g' + v + p, s: S.season, r: S.round, c: [[A.name, 0, p]], x: [['H', 1, 9, '', 'H', []]] }]; truRace(S); S.rr = keep; teamPaceRank = tp; return [tr(A), (typeof foState === 'function' ? foState(S, A).f : 0) === f]; };
      o.good = [good(0, 9), good(0, 10), good(0, 3), good(11.5, 3), good(20, 3), good(-6, 15), good(-0.2, 15)];
      /* a live race: the hint, the order, the pending swap and the flag */
      reset(); S.mgr.mww = null; const M = mwStart(S), R = mwRaceStart(S, M), cs = pwCars(R); UI.mw = M; M.R = R; cs.forEach(f => { f.d.age = 25; f.lap = 5; f.lastPit = 2; f.hold = 0; }); R.cars.forEach((f, i) => { f.s = 4 - i * 0.02; f.lap = 5; }); const fr = cs[0], bh = cs[1]; fr.s = 4.6; bh.s = 4.598; fr.comp = 'H'; bh.comp = 'M'; bh.lastPit = 4;
      o.hint = truHint(S, R); M.sheet = '1'; M.shTab = 'ord'; M.radio = []; o.pane = mwpOrders(S, M).includes(esc(o.hint)) && mwrSheet(S, M).includes(esc(o.hint)); o.ok = pwOrder(S, R, 'swap'); o.txt = R.pw.moodTxt; o.pend = JSON.stringify(moodState(S).sw); o.hint2 = truHint(S, R);
      let n = 0; while (!R.done && n++ < 3e5) mwTick(S, M); const nr = S.rr.length; pwFinish(S, R); const lr = S.rr[S.rr.length - 1], ra = truRow(lr, fr.d.name); o.live = [R.done, S.rr.length - nr, moodState(S).sw.length, moodState(S).trR === lr.key, !!(ra && ra.x), S.round];
      /* load repair: the old -7 booked at R11 */
      const g = JSON.parse(JSON.stringify(S)), ti = S.teams.indexOf(t); g.mgr.mood = { v: 1, t: { [A.uid]: -7, [B.uid]: 2 }, log: [{ s: g.season, r: 11, u: A.uid, n: A.name, k: 'swap', dv: -7, why: 'he cannot see a reason' }, { s: g.season, r: 11, u: B.uid, n: B.name, k: 'gain', dv: 2, why: '' }], pj: {}, low: {} };
      g.rr = [{ key: 'z', s: g.season, r: 10, league: 'f1', c: [[B.name, ti, 7], [A.name, ti, 9]], x: [['H', 1, 11.1, '', 'H', [[17, 'M', 7.3]]], ['H', 1, 18, '', 'M', [[13, 'H', 7.4]]]] }]; truRepair(g); o.rep = [g.mgr.mood.t[A.uid], g.mgr.mood.t[B.uid], g.mgr.mood.log[0].why]; g.mgr.mood.log[0].dv = -7; truRepair(g); o.once = g.mgr.mood.log[0].dv === -7;
      /* the news */
      const nw = { k: 'x', head: 'Summer break: the factories close', sub: 'Your car is #6. Target P8, you are P0. Factories close for the break: x', story: { head: 'x', sub: 'Your car is #6. Target P8, you are P0. Factories close for the break: x' } }; pushNews(S, nw); o.news = nw.sub; o.story = nw.story.sub; const sv = JSON.parse(JSON.stringify(S)); sv.news.push({ k: 'x', sub: 'A. Target P8, you are P0. Factories close', story: { sub: 'A. Target P8, you are P0. Factories close' } }); sv.events.push({ id: 'zz', data: { sub: 'A. Target P8, you are P0. Factories close' } }); const mg = JSON.stringify(migrate(sv)); o.old = !/you are P0\./.test(mg) && mg.split('A. Factories close').length === 4; o.tg = 'Target P' + t.dev.target + ' in the constructors\', you are P' + (teamStandings(S).indexOf(t) + 1) + '.';
      TRU.on = false; reset(); moodSwap(S, { cars: [] }, a, b); o.off = !moodState(S).sw; TRU.on = true; return o;
    });
    ck('hard 4 laps older in front, medium behind: accepted, -2', r.case[0] === -2 && r.case[1] === 2 && /4 laps newer and softer/.test(r.case[2]), r.case); ck('laps and compound weighed: small edges are no reason', r.J.join() === '-5,-5,-5,-2', r.J); ck('the place given back: nothing lost', r.back.join() === '0,0,0', r.back);
    ck('it worked (3 s clear or a place gained): a tyre call is forgiven, once', r.worked[0] === 0 && r.gained[0] === 0 && r.worked[1], r); ck('it brought nothing: the loss stays (healing 0.5)', r.not[0] === -1.5 && r.out[0] === -1.5, r); ck('no reason but it worked: -2; he finished ahead: nothing', Math.abs(r.none[0] + 1.5) < 1.01 && r.ahead[0] >= 0, r);
    ck('good days: +1 beating the car, +3 podium, up to 12, bad mood heals, form untouched', JSON.stringify(r.good.map(x => x[0])) === '[1,0,3,12,20,-5.5,0]' && r.good.every(x => x[1]), r.good); ck('the pit wall says it first; the order books it; then it offers the place back', /can see why/.test(r.hint) && r.pane && r.ok === true && /understood/.test(r.txt) && JSON.parse(r.pend).length === 1 && /gives the place back/.test(r.hint2), r);
    ck('the live race to the flag: judged from its record', r.live[0] && r.live[1] === 1 && r.live[2] === 0 && r.live[3] && r.live[4], r.live);
    ck('a swap booked at -7 is judged again, once', r.rep[0] === 0 && r.rep[1] === 2 && r.once, r.rep); ck('summer break: the team target and place', r.news.includes(r.tg) && !/P0/.test(r.news), r.news); ck('the same in the story pack, and an old save loses the wrong line', r.story.includes(r.tg) && !/P0/.test(r.story) && r.old, [r.story, r.old]); ck('switched off: the old rule', r.off, r);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 1100))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + Math.max(12, rows.length)); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
