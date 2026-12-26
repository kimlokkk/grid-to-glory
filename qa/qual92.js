require('./oldpages');
/* Qualifying v3 (2.13.0): track evolution, banker laps, the tow, 13 tyre sets carried into the race, an old save */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [];
  try {
    const pg = await browser.newPage({ viewport: { width: 390, height: 844 } });
    pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready);
    const rows = await pg.evaluate(() => {
      const rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
      seedRnd(41); S = newProCareer('Qual', 'pace', 7, 'f1'); facInit(S);
      if (A['onb-style']) A['onb-style']({ v: 'casual' }); if (typeof closeModal === 'function') closeModal();
      ck('a new career has the new qualifying', qlOn(S) && S.ql92.from === S.season);
      const old = JSON.parse(JSON.stringify(S)); delete old.ql92; old.round = 3; const g = migrate(old);
      ck('a career under way gets it next season', g.ql92 && g.ql92.from === g.season + 1);
      const ci = S.cal[0];
      /* the tyres: 6 new softs into qualifying, two runs take two */
      let Q = qkInit(S, ci, 0);
      ck('every car starts qualifying with 6 new softs, 2 mediums, 2 hards', Object.values(Q.ty).every(t => t.S.n === 6 && t.M.n === 2 && t.H.n === 2), Q.ty[S.pi]);
      const r1 = qkSession(Q, { di: S.pi, runs: 2, tow: false }), me1 = r1.find(r => r.di === S.pi);
      ck('two runs take two soft sets and give a banker lap', Q.ty[S.pi].S.n === 4 && me1.r1 && me1.r2 && !me1.r2.none, Q.ty[S.pi]);
      ck('the final run sees a faster track than the banker (on average)', (() => { let a = 0, b = 0; r1.forEach(r => { if (r.r2 && !r.r2.none && isFinite(r.r1.t) && isFinite(r.r2.t) && r.r1.ev == null && r.r2.ev == null) { a += r.r1.t; b += r.r2.t; } }); return b < a; })());
      /* a spoiled end: a late single run has no time, a banker keeps you in */
      const rnd0 = rnd; let k = 0;
      seedRnd(7); Q = qkInit(S, ci, 0); QL.late = 1; QL.lateStreet = 0;
      const mate = S.drivers.findIndex((d, i) => i !== S.pi && d.team === S.drivers[S.pi].team);
      const r2 = qkSession(Q, { di: S.pi, runs: 1, tow: false }), me2 = r2.find(r => r.di === S.pi);
      QL.late = 0.12; QL.lateStreet = 0.08;
      ck('one late run on a spoiled end: no time, at the back', me2.nt && me2.pos >= r2.length - 3 && /no time/.test(qlNote(me2)), { pos: me2.pos, nt: me2.nt, note: qlNote(me2) });
      ck('every car with two runs kept its banker', r2.filter(r => r.runs === 2).length >= 5 && r2.filter(r => r.runs === 2).every(r => !r.nt || r.yDel), r2.map(r => [r.runs, r.nt]));
      ck('one late run took only one soft set', Q.ty[S.pi].S.n === 5, Q.ty[S.pi]);
      /* the tow */
      seedRnd(9); Q = qkInit(S, ci, 0); const base = Q.base[S.pi].t; QL.traffic = 0; QL.towTraffic = 0; QL.mistake = 0;
      let a0 = 0, b0 = 0; for (let i = 0; i < 300; i++) { a0 += qlRun(Q, S.pi, 0, 0.92, false, true, null).t; b0 += qlRun(Q, S.pi, 0, 0.92, true, true, null).t; } a0 /= 300; b0 /= 300;
      QL.traffic = 0.09; QL.towTraffic = 0.1; QL.mistake = 0.03;
      ck('a tow is worth what the straights give', Math.abs((a0 - b0) - (QL.tow0 + QL.towK * Q.c.pw)) < 0.06, { a0, b0, pw: Q.c.pw });
      /* into the race: the sets left */
      seedRnd(11); const grid = qualiGrid2(S, ci), R = runRace2(S, ci, grid, {});
      const cars = R.cars.filter(f => f.sets);
      ck('every race car carries its tyres from qualifying', cars.length === R.cars.length && cars.every(f => { const n = f.sets.S.n + f.sets.S.u; return n === 8 || (n === 7 && (f.c0 || f.comp) === 'S') || n < 8; }), cars.slice(0, 2).map(f => f.sets));
      const used = { S: { n: 0, u: 3 }, M: { n: 0, u: 0 }, H: { n: 0, u: 0 } }, f0 = { sets: used };
      ck('a used set starts the stint worn, a new one fresh', qlTakeSet(R, f0, 'S') > 0 && qlTakeSet(R, { sets: { S: { n: 1, u: 0 } } }, 'S') === 0);
      /* 2.15.2: only a set that is left can go on */
      { const p = R.cars.find(f => f.isP) || R.cars[0]; p.sets = { S: { n: 0, u: 0 }, M: { n: 1, u: 0 }, H: { n: 1, u: 0 } }; p.used = { S: 1 };
        ck('with no softs left, neither the engineer nor the AI picks softs', !qlHas(R, p, 'S') && qlHas(R, p, 'M') && chooseComp(p, R, 3) !== 'S', chooseComp(p, R, 3));
        ck('wet tyres are not in the allocation, so always there', qlHas(R, p, 'I') && qlHas(R, p, 'W'));
        R.p = p; UI.pitOpen = true; const sheet = racePitSheet(R); UI.pitOpen = false;
        ck('the pit wall greys out a compound with no set left and shows what is left', /data-v="S"[^>]*disabled/.test(sheet) && /None left/.test(sheet) && /1 new/.test(sheet), (sheet.match(/data-v="S"[^>]*>/) || [''])[0]); }
      /* 2.15.2: the player picks the minute and the tyre */
      { const Qx = qkInit(S, ci, 0), me = S.pi, m0 = Qx.ty[me].M.n, s0 = Qx.ty[me].S.n; const rows = qkSession(Qx, { di: me, runs: 1, at: 0.45, comp: 'M' }), r = rows.find(x => x.di === me);
        ck('one run at minute 8 on mediums: a medium set used, the softs saved', Qx.ty[me].M.n === m0 - (r.r2 && !r.r2.none ? 2 : 1) && Qx.ty[me].S.n === s0 && Math.abs(r.at - (r.r2 && !r.r2.none ? QL.tRun[1] : 0.45)) < 1e-9, { M: Qx.ty[me].M, S: Qx.ty[me].S, at: r.at });
        let late = 0, early = 0; for (let i = 0; i < 400; i++) { seedRnd(700 + i); const Qy = qkInit(S, ci, 0), a = qkSession(Qy, { di: me, runs: 1, at: 0.92 }).find(x => x.di === me); seedRnd(700 + i); const Qz = qkInit(S, ci, 0), b = qkSession(Qz, { di: me, runs: 1, at: 0.45 }).find(x => x.di === me); if (a.ev === 'trafik') late++; if (b.ev === 'trafik' || (b.r1 && b.r1.ev === 'trafik')) early++; }
        ck('later in the session, more traffic', late > early, { late, early }); }
      /* the page */
      UI.screen = 'hub'; A['wk-start'](); if (UI.wk.step === 'prac') A['set-go']();
      const html = document.body.innerHTML;
      ck('the run plan: two runs, one mid-session, one late, tow', /Two runs/.test(html) && /mid-session/.test(html) && /One late run/.test(html) && /Find a tow/.test(html) && /Softs: 6 new/.test(html), [UI.wk.step, (html.match(/Softs:[^<]*<\/b>/) || [''])[0], html.length]);
      A['ql-runs']({ v: 'mid' }); A['ql-tow']({ v: 1 }); A['q-auto']();
      ck('a session runs with the plan and the radio talks', UI.wk.Q.s === 1 && !!UI.wk.qmsg && UI.wk.Q.res[0].find(r => r.di === S.pi).runs === 'mid', UI.wk.qmsg);
      ck('the page fits a phone', document.documentElement.scrollWidth <= 391);
      A['q-fin'](); A['q-next']();
      ck('strategy shows the tyres left', /Tyres left/.test(document.body.textContent));
      ck('the story pack data has the session notes', UI.wk.qr && UI.wk.qr[0].some(r => typeof r[2] === 'string'));
      /* the old way stays for other careers */
      delete S.ql92; const Q2 = qkInit(S, ci, 0); ck('a career without it keeps the old qualifying', !Q2.ql && !Q2.ty);
      return rows;
    });
    rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + String(JSON.stringify(r.d)).slice(0, 700))));
    console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
