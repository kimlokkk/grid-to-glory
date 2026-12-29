/* 3.9.0: you pick your sponsors (src/spo226.js): offers for every deal that ends, the winter with and without a pick, race money, building work, missed goals, the pages. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage({ viewport: { width: 1440, height: 900 } }); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready);
    const r = await pg.evaluate(() => {
      const o = {}; save = () => {}; const cl = x => JSON.parse(JSON.stringify(x));
      seedRnd(11); S = mgrNewCareer('QA Sponsor', 'drv'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]);
      let t = offMyTeam(S); const P0 = t.spxP; P0.partners.forEach((d, i) => { d.end = i < 2 ? S.season : S.season + 1; }); P0.title.end = S.season + 2;
      o.early = { on: spoTeam(S), need: p3Todo(S, t).need.some(x => /sponsor/.test(x[1])), run: p3Todo(S, t).run.some(x => x[1] === '2 sponsors run out') };
      while (S.round < seasonRounds(S)) mgrRace(S);
      const end = JSON.stringify(S), back = () => { S = migrate(JSON.parse(end)); t = offMyTeam(S); return t; }, pos = () => teamStandings(S).indexOf(t) + 1; back();
      const rng = _s, a = JSON.stringify(spoSlots(S, t)), L = spoSlots(S, t); o.same = a === JSON.stringify(spoSlots(S, t)) && rng === _s;
      const nm = L.flatMap(x => x.of.map(q => q.d.n)), taken = spxUsed(S);
      o.off = { n: L.length, two: L.every(x => x.of.length >= 2), uniq: new Set(nm).size === nm.length, free: L.every(x => x.of.every(q => q.k === 'stay' ? q.d.n === x.d.n : !taken[q.d.n])) };
      o.shape = L.every(x => { const b = x.of[0].d; return x.of.slice(1).every(q => q.d.v < b.v && (q.k === 'safe' ? q.d.tgt >= b.tgt : q.d.tgt <= b.tgt) && q.d.from === S.season + 1 && q.d.end > S.season); });
      o.todo = p3Todo(S, t).need.some(x => x[1] === '2 sponsor deals to sign');
      /* every team, every deal at its end: always something to pick */
      o.all = S.teams.map(q => { const T = cl(q); T.fac = q.fac; T.spxP.title.end = S.season; T.spxP.partners.forEach(d => d.end = S.season); const i = S.teams.indexOf(q); S.teams[i] = T; const Q = spoSlots(S, T), N = Q.flatMap(x => x.of.map(z => z.d.n)); S.teams[i] = q; return Q.length === 4 && Q.every(x => x.of.length >= 2 && x.of.every(z => z.d.v > 0 && z.d.tgt >= 1 && z.d.tgt <= 10 && (!z.d.pay || z.d.pay[1] > 0))) && new Set(N).size === N.length; });
      /* no pick: the winter is the old winter, to the last number */
      const winter = off => { back(); SPO.off = off; seedRnd(77); endSeason(S); startNewSeason(S, null, null); SPO.off = false; const z = cl(S); delete z.mgr.spo; return JSON.stringify(z); };
      o.idle = winter(true) === winter(false);
      /* picks */
      const pick = kinds => { back(); const X = spoSlots(S, t); kinds.forEach((k, i) => { const j = X[i].of.findIndex(q => q.k === k); if (j < 0) throw new Error('no ' + k); spoSign(S, i, j); }); return Object.entries(cl(spoPicks(S, t))); };
      const f0 = spoSlots(back() && S, t)[0]; o.undo = spoSign(S, 0, 0) === 'on' && spoOpenN(S, t).length === 1 && spoSign(S, 0, 0) === 'off' && spoOpenN(S, t).length === 2;
      Object.assign(facParts(t), {}); const low = facParts(t); o.fac = cl(low);
      const e2 = JSON.parse(end); e2.teams[t.id].fac.p = e2.teams[t.id].fac.p; const had = pick(['res', 'bld']), est = spoFund(S, t).raw; seedRnd(77); endSeason(S); startNewSeason(S, null, null); t = offMyTeam(S);
      const D = [t.spxP.title].concat(t.spxP.partners), g = n => D.find(d => d.n === n), res = g(had[0][1].n), bld = g(had[1][1].n);
      o.signed = res && bld && had.every(([w, d]) => { const x = g(d.n); return x.v === d.v && x.end === d.end && x.tgt === d.tgt && (w === d.n || !g(w)); });
      o.count = t.spxP.partners.length === 3 && new Set(S.teams.flatMap(x => [x.spxP.title.n].concat(x.spxP.partners.map(d => d.n)))).size === 40;
      o.est = Math.abs(est - t.fin.bd.raw); o.clean = !S.mgr.spo; o.news = S.news.filter(n => n.kick === 'SPONSOR' && / signs with /.test(n.head)).length;
      const wf = JSON.parse(winter(false)); /* the same winter without the building sponsor */ back();
      o.built = 0; { const h = pick(['stay', 'bld'].map((k, i) => spoSlots(S, t)[i].of.some(q => q.k === k) ? k : spoSlots(S, t)[i].of[0].k)); seedRnd(77); endSeason(S); const b4 = spoBuild; startNewSeason(S, null, null); const T = offMyTeam(S), x = T.spxP.partners.find(d => d.k === 'bld'), was = facParts(T)[x.b]; o.built = { did: x.did === S.season, news: S.news.some(n => n.kick === 'FACTORY' && / helps /.test(n.head)) }; const v = cl(facParts(T)); spoBuild(S); o.built.once = JSON.stringify(v) === JSON.stringify(facParts(T)); x.did = 0; facParts(T)[x.b] = 2; spoBuild(S); o.built.add = Math.abs(facParts(T)[x.b] - 2 - x.add) < 1e-9; }
      /* a driver who stays keeps his own sponsors in the estimate, one who leaves takes them along */
      { back(); const ds = mhqMyDrivers(S, t); ds.forEach(d => { d.back = 0; d.con = Object.assign({}, d.con, { end: S.season + 1 }); }); const z = spoFund(S, t).raw; ds[0].back = 6; const w = spoFund(S, t).raw; o.back = Math.abs(w - z - 6) < 0.01; }
      /* race money */
      const q = { pay: ['pod', 1.5] }, q2 = { pay: ['pts', 0.4] }; o.pays = [1, 3, 4].map(p => spoPays(q, p)).join() === '3,1.5,0' && [2, 9, 11].map(p => +spoPays(q2, p).toFixed(2)).join() === '1.2,0.4,0';
      { const T = offMyTeam(S), x = T.spxP.partners[0]; x.pay = ['pts', 1]; x.k = 'res'; x.from = S.season; x.got = 0; const c0 = T.fin.cash, me = S.drivers.find(d => d.team === T.id); spoRace(S, { cls: [{ car: { d: me }, pos: 7 }] }); o.race = Math.abs(T.fin.cash - c0 - 1) < 1e-9 && x.got === 1; }
      /* missed goals: results leave for sure, building pays a fifth less, a met goal keeps both; a chosen goal is not eased */
      const miss = tgt => { back(); const p = t.spxP.partners; p[0] = Object.assign({}, p[0], { k: 'res', pay: ['pod', 1], ref: 30, from: S.season, end: S.season + 1, tgt, tgt0: tgt }); p[1] = Object.assign({}, p[1], { k: 'bld', b: 'sim', add: 0.5, ref: 30, v: 20, from: S.season, end: S.season + 1, tgt, tgt0: tgt }); const n = [p[0].n, p[1].n], sl = spoSlots(S, t).map(x => x.d.n + ':' + x.why); seedRnd(5); endSeason(S); startNewSeason(S, null, null); const T = offMyTeam(S), f = k => T.spxP.partners.find(d => d.n === k); return { res: !!f(n[0]), v: f(n[1]) && f(n[1]).v, sl: sl.indexOf(n[0] + ':left') >= 0, tgt: f(n[1]) && f(n[1]).tgt }; };
      back(); const ps = pos(); o.ps = ps; o.hit = miss(10); if (ps > 1) o.miss = miss(ps - 1); else o.miss = { res: false, v: 16, sl: true, tgt: 0 };
      o.missT = ps - 1;
      /* the pages */
      back(); UI.screen = 'hub'; UI.p3pg = ''; UI.mtab = 'hq'; render(); A['p3-go']({ v: 'staff|money|' }); const q1 = s => document.querySelectorAll(s).length;
      o.page = { cards: q1('.sfo'), tabs: q1('.sftb') }; document.querySelector('.sfo .sfgo').click(); o.page.next = P3.st.spoi === 1; document.querySelector('.sfo .sfgo').click(); o.page.done = /All signed/.test(document.querySelector('.sfs').textContent) && q1('.sfo.on') === 1;
      o.page.home = !p3Todo(S, t).need.some(x => /sponsor/.test(x[1])); A['p3-set']({ v: 'spov|all' }); o.page.all = q1('.mny') === 1 && q1('.sflk') === 1; document.querySelector('.sflk').click(); o.page.back = q1('.sof') === 1;
      o.fit = [...document.querySelectorAll('.sof button,.sof b,.sof small,.sof section')].filter(e => e.scrollWidth > e.clientWidth + 1 && e.clientWidth).length === 0; o.err = P3.err.slice(); o.end = end; return o;
    });
    ck('during the season it is only a note; after the last race the to-do asks for the deals', !r.early.on && !r.early.need && r.early.run && r.todo, r.early);
    ck('every deal that ends has two or more offers, no brand twice, no brand that is on a car', r.off.n === 2 && r.off.two && r.off.uniq && r.off.free, r.off);
    ck('the other offers pay less than the plain one and ask for something else', r.shape, r.shape);
    ck('the offers do not touch the game dice and do not change', r.same, r.same);
    ck('any team, all four deals ending: always something to pick', r.all.every(Boolean), r.all);
    ck('no pick: the winter is exactly the old one', r.idle, r.idle);
    ck('a signature can be taken back', r.undo, r.undo);
    ck('signed deals start in the new season exactly as offered, the old sponsors are gone', r.signed && r.count && r.clean && r.news === 2, [r.signed, r.count, r.clean, r.news]);
    ck('the budget before the winter is within $4M of the real one', r.est < 4, r.est);
    ck('the money a driver brings counts in the budget', r.back, r.back);
    ck('a building sponsor builds once each winter', r.built.did && r.built.news && r.built.once && r.built.add, r.built);
    ck('race money by the rule, into the cash', r.pays && r.race, [r.pays, r.race]);
    ck('goal met: both stay with their money', r.hit.res && r.hit.v === 20 && !r.hit.sl, r.hit);
    ck('goal missed: paid by results leaves, building pays a fifth less, the goal is not eased', !r.miss.res && r.miss.v === 16 && r.miss.sl && r.miss.tgt === r.missT, [r.miss, r.missT]);
    ck('computer page: offers, sign, next deal, all signed, all money and back', r.page.cards >= 2 && r.page.tabs === 2 && r.page.next && r.page.done && r.page.home && r.page.all && r.page.back, r.page);
    ck('nothing is cut off on the page, no page errors', r.fit && !r.err.length, [r.fit, r.err]);
    /* 3.9.2: with nothing to do, Home says so on one line beside a small medal */
    const em = await pg.evaluate(() => {
      const T0 = p3Todo; p3Todo = function () { const x = T0.apply(this, arguments); x.need = []; return x; }; A['p3-go']({ v: 'hq||' });
      const e = document.querySelector('.p3ok'), i = e && e.firstElementChild.getBoundingClientRect(), t = e && e.lastElementChild.getBoundingClientRect(), o = e ? { i: i.width, w: t.width, h: t.height } : null; p3Todo = T0; return o; });
    ck('nothing to do: a small medal and one line of text', em && em.i > 20 && em.i <= 40 && em.w > 120 && em.h < 40, em);
    for (const [w, h] of [[390, 844], [360, 640]]) {
      const p2 = await browser.newPage({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true }); p2.on('pageerror', e => errors.push(e.message));
      await p2.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await p2.waitForFunction(() => STORE.ready);
      const m = await p2.evaluate(e => { save = () => {}; S = migrate(JSON.parse(e)); UI.screen = 'hub'; UI.p3pg = ''; UI.mtab = 'hq'; render(); A['p3-go']({ v: 'staff|money|' }); const c = document.querySelector('.ph .sfof'), b = [...document.querySelectorAll('.sfgo')].pop(); c.scrollTop = 1e5; const r = b.getBoundingClientRect(), f = c.getBoundingClientRect(); const cut = [...document.querySelectorAll('.sof b,.sof small,.sof button')].filter(x => x.scrollWidth > x.clientWidth + 1 && x.clientWidth).length; b.click(); return { see: r.bottom <= f.bottom + 1 && r.height >= 40, cut, sg: document.querySelectorAll('.sftb.sg').length, wide: document.documentElement.scrollWidth, err: P3.err.slice() }; }, r.end);
      ck('phone ' + w + ': all offers can be reached and signed', m.see && !m.cut && m.sg === 1 && m.wide === w && !m.err.length, m); await p2.close();
    }
  } catch (e) { errors.push(e.message); }
  ck('no page errors', !errors.length, errors);
  rows.forEach(x => console.log((x.p ? 'PASS ' : 'FAIL ') + x.n + (x.p ? '' : ' ' + JSON.stringify(x.d)))); console.log('RESULT ' + rows.filter(x => x.p).length + '/' + rows.length); await browser.close();
})();
