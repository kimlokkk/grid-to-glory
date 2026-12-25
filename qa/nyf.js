/* 3.3.0 (src/rgw211.js, src/nyf212.js): research for major new rules, and the forecast on the Next year page. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  const open = async (w, h) => { const pg = await browser.newPage({ viewport: { width: w, height: h }, isMobile: w < 800, hasTouch: w < 800 }); pg.on('pageerror', e => errors.push(e.message)); pg.on('console', m => m.type() === 'error' && errors.push(m.text().slice(0, 200)));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready);
    await pg.evaluate(() => { DGO.on = false; window.NEW = (major) => { seedRnd(11); S = mgrNewCareer('QA Next', 'eng'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]); S.regYear = S.season + (major ? 1 : 3); S.regMinor = null; NYF.c = null; };
      window.RUN = (n) => { for (let i = 0; i < n; i++) { S.mgr.hh = null; mgrRace(S); } }; }); return pg; };
  const ready = () => new Promise(async (ok) => { for (let i = 0; i < 400; i++) { await new Promise(r => setTimeout(r, 50)); if (P3.packs.core == 2 && P3.packs.people == 2 && !P3.busy && !P3.queue.length && NYF.keys.every(k => nyfGet(S, offMyTeam(S), k))) break; } ok(); });
  const look = async ([w, h]) => { const p = await open(w, h), x = await p.evaluate(async (rd) => { const ready = eval(rd), o = [];
      for (const [major, n, rs] of [[1, 0, 'auto'], [1, 3, 'all'], [0, 2, 'next'], [1, 99, 'now']]) { NEW(major); offState(S).rs = rs; RUN(Math.min(n, seasonRounds(S))); S.mgr.hh = null; UI.screen = 'hub'; UI.p3pg = null; UI.mtab = 'hq'; render(); A['p3-go']({ v: 'car|next|' });
        const wait = document.querySelectorAll('[data-nyf]').length > 5; await ready(); const q = document.querySelector('.qm'), d = [...document.querySelectorAll('.nyo strong,.nyh small')].map(e => parseInt(e.textContent)), pl = [...document.querySelectorAll('.mos em,.qmo b')].map(e => e.textContent), hs = [...document.querySelectorAll('.nyh i')].map(e => e.offsetHeight);
        o.push({ rs, wait, on: NYF.on, sum: d.reduce((a, v) => a + v, 0), nd: d.length, pl, rows: document.querySelectorAll('.nyp').length, note: (document.querySelector('.nyn') || {}).textContent, order: hs.every((v, i) => hs.every((u, j) => d[i] <= d[j] || v >= u)),
          fits: document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('[data-nyf],.nyp *,.mo *,.qmo *')].every(e => e.closest('svg') || e.matches('.sm') || !e.clientWidth || e.scrollWidth <= e.clientWidth + 2) && [...document.querySelectorAll('.ny .pd,.nyc,.nyd')].every(e => e.scrollHeight <= e.clientHeight + 1), old: document.querySelectorAll('.hb,.qb7,.bk,.qbk').length }); }
      return o; }, '(' + ready.toString() + ')'); await p.close();
    ck(w + 'x' + h + ': every setting has a place and the odds add up', x.every(q => q.wait && q.on && q.nd === 10 && Math.abs(q.sum - 100) <= 5 && q.pl.length === 5 && q.pl.every(t => /^P\d/.test(t)) && q.rows === 3 && q.note), x);
    ck(w + 'x' + h + ': nothing cut off, the old chart is gone, bars in proportion', x.every(q => q.fits && !q.old && q.order), x); };
  const jobs = [[1920, 940], [1280, 665], [1366, 625], [390, 844], [360, 640]].reduce((p, x, i) => { p[i % 2] = p[i % 2].then(() => look(x)); return p; }, [Promise.resolve(), Promise.resolve()]);
  const pg = await open(1280, 665);
  const r = await pg.evaluate(() => {
    const o = {}; save = function () { o.saved = true; }; NEW(true); RUN(3); o.saved = false; const J = JSON.stringify(S), d = _s, s = S, id = offMyTeam(S).id;
    /* the forecast leaves no trace, and says the same twice */
    const X = nyfAll(S), sum = JSON.stringify(NYF.keys.map(k => X[k].d)); o.pure = JSON.stringify(S) === J && _s === d && S === s && !o.saved && !NYF_REC; NYF.c = null; o.same = JSON.stringify(NYF.keys.map(k => nyfAll(S)[k].d)) === sum;
    o.n = NYF.keys.every(k => X[k].d.reduce((a, v) => a + v, 0) === NYF.n); o.parts = NYF.keys.map(k => X[k].parts); o.res = ['now', 'bal', 'next', 'all'].map(k => X[k].got.aero + X[k].got.chassis);
    o.win = NYF.keys.every(k => { const x = X[k]; return x.d.slice(x.a - 1, x.z).reduce((a, v) => a + v, 0) >= 0.6 * NYF.n; });
    /* a changed plan is a new forecast; the race dice of the season are not part of it */
    const k0 = nyfKey(S, offMyTeam(S)); RUN(1); o.key = k0 !== nyfKey(S, offMyTeam(S)) && nyfGet(S, offMyTeam(S), 'all') === null;
    /* the factory work it foresees is the factory work that comes */
    S = migrate(JSON.parse(J)); offState(S).rs = 'next'; const F = nyfSeason(S, 'next').teams[id].dev.rs.pts; RUN(seasonRounds(S) - S.round); o.pts = [F, offMyTeam(S).dev.rs.pts];
    /* major winters: the wider limit and the allowance; the limits are put back */
    const lim = [DEVCAP.wKnee, DEVCAP.wCap], end = JSON.stringify(S), win = (off, at, bank) => { S = migrate(JSON.parse(end)); RGW.off = off; const a0 = RGW.atr; RGW.atr = at; S.teams.forEach(t => { t.dev.rs.pts = bank; if (t.fin) t.fin.cash = 200; }); const R = nyfWinter(S, {}, S, 77); RGW.off = false; RGW.atr = a0; return R; };
    const big = win(false, 0, 90).got, old = win(true, 0, 90).got; o.big = [big.aero, old.aero]; o.lim = DEVCAP.wKnee === lim[0] && DEVCAP.wCap === lim[1];
    const L = teamStandings(S); o.atr = [rgwAtr(S, L[0]), rgwAtr(S, L[4]), rgwAtr(S, L[9])];
    /* auto: 60% before a major change, as before otherwise */
    S = migrate(JSON.parse(J)); const T = offMyTeam(S), other = S.teams.find(t => t !== T); o.auto = [rgwWant(S, T, 0.4), rgwWant(S, other, 0.4)]; S.regYear = S.season + 3; o.auto.push(rgwWant(S, T, 0.4)); o.cap = rgwCap(S).cap;
    /* an ordinary winter is untouched */
    const wn = (off) => { S = migrate(JSON.parse(end)); S.regYear = S.season + 3; S.regMinor = null; RGW.off = off; const H = nyfWinter(S, {}, S, 5).H; RGW.off = false; return JSON.stringify(H.teams.map(t => t.car)); }; o.plain = wn(false) === wn(true);
    /* a save from before: from the next season; before the first race: at once */
    const g = JSON.parse(J); delete g.rgw; const q = migrate(g); o.old = q.rgw.from === q.season + 1 && !rgwOn(q); const g2 = JSON.parse(J); delete g2.rgw; g2.round = 0; o.fresh = rgwMigrate(g2).rgw.from === g2.season; return o;
  });
  ck('the forecast changes neither the save nor the dice, and saves nothing', r.pure, r); ck('asked twice, the same answer; every winter counted; the range holds 60% of them', r.same && r.n && r.win, r);
  ck('more hours: more research, no more new parts', r.res[0] < r.res[1] && r.res[1] < r.res[2] && r.res[2] < r.res[3] && r.parts[1] >= r.parts[3] && r.parts[4] === 0, r);
  ck('a new forecast once the season moves on', r.key, r); ck('the research it foresees is what the season brings', Math.abs(r.pts[0] - r.pts[1]) < 0.05 * r.pts[1], r.pts);
  ck('major rules: research goes past the old limit, up to 42', r.big[1] <= 30.01 && r.big[0] > 32 && r.big[0] <= 42.01 && r.lim, r); ck('the champion gets the least out of it, the last team the most', r.atr[0] < 0.85 && r.atr[1] > r.atr[0] && r.atr[2] > r.atr[1] && r.atr[2] > 1.15, r.atr);
  ck('Auto aims for 60% before major rules, for your team only', r.auto[0] === 0.6 && r.auto[1] === 0.4 && r.auto[2] === 0.4 && r.cap === 30, r); ck('an ordinary winter is exactly as before', r.plain, r); ck('older saves start next season, new ones at once', r.old && r.fresh, r);
  await pg.close(); await Promise.all(jobs);
  await browser.close(); ck('no page errors', !errors.length, errors.slice(0, 5));
  let ok = 0; rows.forEach(q => { if (q.p) ok++; console.log((q.p ? 'ok   ' : 'BAD  ') + q.n + (q.p ? '' : ' ' + JSON.stringify(q.d || null).slice(0, 1500))); });
  console.log('RESULT ' + ok + '/' + rows.length); process.exit(ok === rows.length ? 0 : 1);
})();
