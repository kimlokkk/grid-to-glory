/* 3.11.0: a new deal for your technical director (src/tdk229.js): when it is open, the answer, the signed deal in the winter, no offer = the old winter, the pages on a computer and a phone. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  const open = async (w, h, ph) => { const pg = await browser.newPage({ viewport: { width: w, height: h }, ...(ph ? { isMobile: true, hasTouch: true } : {}) }); pg.on('pageerror', e => errors.push(w + ' ' + e.message)); await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready); return pg; };
  try {
    const pg = await open(1440, 900);
    const r = await pg.evaluate(() => {
      const o = {}, cl = x => JSON.parse(JSON.stringify(x)), $ = q => document.querySelector(q), $a = q => [...document.querySelectorAll(q)]; save = () => {};
      seedRnd(21); S = mgrNewCareer('QA Director', 'drv'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]); let t = offMyTeam(S), p = t.dev.tdp;
      const other = S.teams.find(x => x !== t); p.con = { len: 2, end: S.season + 1, pay: 6 }; p.age = 48; p.loy = 0.5; p.over = 0; o.closed = tdkOpen(S) === null && tdkOffer(S) === null;
      p.con.end = S.season; other.dev.tdp.con.end = S.season; o.open = tdkOpen(S) === t;
      const rng = _s, pts = S.teams.map(x => x.pts), put = (a) => S.teams.forEach((x, i) => { x.pts = x === t ? a : 100 - i * 8; });
      const lv = ['fair', 'plus', 'max'], sc = () => lv.map(l => tdkAnswer(S, t, l, 2));
      put(300); t.prestige = 9; p.loy = 1; const good = sc(); put(0); t.prestige = 1; p.loy = 0; const bad = sc(); p.loy = 1; const loy = sc();
      o.ruleD = [good, bad, loy].map(z => z.map(a => a.app + '/' + a.dem + (a.yes ? 'Y' : 'n'))); o.rule = good[0].yes && !bad[0].yes && good[0].app > bad[0].app && loy[0].app > bad[0].app; o.pay = good[0].app < good[1].app && good[1].app < good[2].app; o.dice = rng === _s && JSON.stringify(bad) === (p.loy = 0, JSON.stringify(sc()));
      p.over = 99; o.over = !tdkAnswer(S, t, 'max', 1).yes; p.over = 0; p.age = 61; o.age = !tdkAnswer(S, t, 'max', 3).yes; p.age = 48;
      p.con.pay = 20; const k0 = tdkPay(S, p, 'fair'); o.cut = k0 >= 20; o.block = !!tdkBlock(S, Object.assign({}, t), 'max') === (tdkPay(S, p, 'max') > leadRoom(S, t, 'td')); p.con.pay = 6;
      tdkState(S).lvl = 'fair'; const no = tdkOffer(S); o.no = no && !no.yes && !tdkDeal(S, t);
      put(300); t.prestige = 9; p.loy = 0.5; S.teams.forEach((x, i) => { x.pts = x === t ? 300 : pts[i]; });
      /* the page */
      UI.screen = 'hub'; A['p3-go']({ v: 'staff|staff|' }); o.side = !!$('.inf .tdk') && /Ends this year/.test($('.ppl:nth-child(2)').textContent) && !$('.mkl .sel');
      A['p3-set']({ v: 'tdq|' + leadPool(S).td[0].name }); o.vs = !!$('.vsf') && $a('.inf .cta').some(b => /new deal/.test(b.textContent)); A['p3-set']({ v: 'tdq|' });
      o.todo = p3Todo(S, t).run.some(x => /contract ends/.test(x[1])); $a('.tdk .fcs')[1].children[2].click(); $a('.tdk .fcs')[0].children[1].click(); const st = tdkState(S); o.set = st.y === 3 && st.lvl === 'plus';
      const want = tdkPay(S, p, 'plus'); $('.inf .p3ft .cta').click(); const d = tdkDeal(S, t); o.go = !!d && d.y === 3 && d.pay === want && /Signed to S/.test($('.inf').textContent) && !p3Todo(S, t).run.some(x => x[1] === p3Last(p) + "'s contract ends"); o.pack = /new deal signed to S\d+, \$/.test([].concat(spTeams(S)).join('\n'));
      A['off-td']({ v: leadPool(S).td[0].name }); o.swap = !tdkDeal(S, t) && !!offState(S).td; A['off-td']({ v: '' }); A['tdk-go']({}); o.back = !!tdkDeal(S, t) && !offState(S).td; A['tdk-undo']({}); o.undo = !tdkDeal(S, t);
      /* winters: no offer is the old winter to the last number; a signed deal is always honoured */
      while (S.round < seasonRounds(S)) mgrRace(S); endSeason(S); const base = JSON.stringify(S), y0 = S.season, nm = p.name;
      const win = (seed, deal) => { S = migrate(JSON.parse(base)); const T = offMyTeam(S); if (deal) offState(S).tdk = { s: S.season, lvl: 'fair', y: 2, deal: { n: nm, y: 2, pay: 7.7, lvl: 'fair' }, ans: null }; else offState(S).tdk = deal === null ? { s: S.season, lvl: 'fair', y: 2, deal: null, ans: { n: nm, yes: false } } : null; T.dev.tdp.age = 60; T.dev.tdp.skill = T.dev.td = 1.15; seedRnd(seed); startNewSeason(S, null, null); return offMyTeam(S); };
      win(5); const a1 = JSON.stringify(S.teams.map(x => [x.dev.tdp.name, x.dev.tdp.con, x.fin.cash])), r1 = _s; win(5, null); o.same = a1 === JSON.stringify(S.teams.map(x => [x.dev.tdp.name, x.dev.tdp.con, x.fin.cash])) && r1 === _s;
      let kept = 0, con = 0, news = 0, log = 0, hist = 0, left = 0; for (let i = 0; i < 25; i++) { const T = win(100 + i, 1), q = T.dev.tdp; kept += q.name === nm; con += q.con.end === y0 + 2 && q.con.pay === 7.7; news += S.news.some(n => n.head === nm + ' stays at ' + T.name); log += S.mkt.staff.filter(x => x.n === nm).length === 1; hist += q.hist[q.hist.length - 1].t === T.id && q.hist[q.hist.length - 1].e == null; left += !q.keepS && !S.mgr.off.tdk; }
      o.win = [kept, con, news, log, hist, left]; return o;
    });
    ck('closed before the last year', r.closed); ck('open in the last year', r.open); ck('a good team keeps him, a bad one does not, loyalty helps', r.rule, r.ruleD); ck('more pay, better answer', r.pay); ck('no dice', r.dice);
    ck('overruled too often says no', r.over); ck('no long deal near retirement', r.age); ck('fair pay is never a pay cut', r.cut); ck('pay budget', r.block); ck('a no signs nothing', r.no);
    ck('the panel on the Staff page', r.side); ck('compare and back', r.vs); ck('Home reminds you', r.todo); ck('pay and years', r.set); ck('the deal is signed', r.go); ck('approaching another ends it', r.swap); ck('and the other way round', r.back); ck('undo', r.undo); ck('story pack says it', r.pack);
    ck('no offer, the same winter', r.same); ck('a signed deal is honoured in 25 winters', r.win.every(x => x === 25), r.win);
    await pg.close();
    for (const [w, h] of [[390, 844], [360, 640], [820, 1100]]) {
      const q = await open(w, h, 1);
      const m = await q.evaluate(() => { save = () => {}; seedRnd(21); S = mgrNewCareer('QA Director', 'drv'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]); const t = offMyTeam(S); t.dev.tdp.con.end = S.season; UI.screen = 'hub'; A['p3-go']({ v: 'staff|staff|' }); document.querySelector('.qsf.rd').click();
        const s = document.querySelector('.qsh'), c = s && s.querySelector('.p3ft .cta'), z = s && s.querySelector('.tdka'), f = c && c.getBoundingClientRect(), g = z && z.getBoundingClientRect(); return { on: !!(s && s.querySelector('.tdk')), btn: !!f && f.bottom <= innerHeight && f.width > 200, ans: !!g && g.bottom <= f.top + 1, wide: document.documentElement.scrollWidth <= innerWidth }; });
      ck('phone sheet ' + w, m.on && m.btn && m.ans && m.wide, m); await q.close();
    }
  } catch (e) { errors.push(String(e.stack || e)); }
  await browser.close(); rows.forEach(x => console.log((x.p ? 'ok   ' : 'FAIL ') + x.n + (x.d && !x.p ? ' ' + JSON.stringify(x.d) : '')));
  console.log('ERRS ' + JSON.stringify(errors)); console.log('RESULT ' + (rows.filter(x => x.p).length - errors.length) + '/' + Math.max(rows.length, 1)); process.exit(errors.length || rows.some(x => !x.p) ? 1 : 0);
})();
