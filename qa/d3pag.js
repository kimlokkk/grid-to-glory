/* The driver career on a phone: Season, Team and Settings (3.4). node qa/d3pag.js [index.html] */
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); let ok = 0, n = 0;
  const T = (w, x, d) => { n++; if (x) ok++; else console.log('  FAIL ' + w, d === undefined ? '' : JSON.stringify(d).slice(0, 500)); };
  pg.on('pageerror', e => T('page error ' + e.message, false)); pg.setDefaultTimeout(20000);
  await pg.goto('file://' + path.resolve(process.argv[2] || 'index.html')); await pg.waitForFunction(() => STORE.ready);
  await pg.evaluate(() => {
    save = function () {}; if (typeof DGO !== 'undefined') DGO.on = false;
    window.race = () => { const ci = S.cal[S.round]; trainingPrepare(S); evaluationPrepare(S, ci); const R = runRace2(S, ci, qualiGrid2(S, ci), {}); let fl = null; R.cars.forEach(f => { if (!f.dnf && f.best < 900 && (!fl || f.best < fl.best)) fl = f; }); R.fl = { di: fl.di, t: fl.best }; finishRace(S, { ci: R.ci, c: R.c, fl: R.fl, cls: R.cls.map(f => ({ car: { d: f.d, di: f.di, isP: f.isP, grid: f.grid, dnf: f.dnf }, pos: f.pos, dnf: !!f.dnf })) }, 4); };
    seedRnd(21); S = newProCareer('Test Driver', 'race', 7, 'f3'); A['onb-style']({ v: 'casual' }); closeModal();
    window.go = (tab, o) => { closeModal(); D3.st = Object.assign({ sh: '', tab }, o); UI.screen = 'hub'; UI.tab = tab; render(); };
    window.views = () => { const L = [], o = S.teams[0], d = driverStandings(S)[1], nid = (newsList(S)[0] || {}).id;
      for (const r of [0, S.round, seasonRounds(S) - 1]) L.push(['musim', { ks: 'ra', rd: r, sh: 'rnd' }]);
      for (const sg of ['d', 't', 'f1', 'f2']) L.push(['musim', { ks: 'st', sg }]);
      L.push(['musim', { ks: 'ra' }], ['musim', { ks: 'st', sh: 'dr', du: d.uid }], ['musim', { ks: 'st', sg: 't', sh: 'tm', tq: o.id }]);
      for (const nf of ['all', 'race', 'move', 'tech', 'you']) L.push(['musim', { ks: 'nw', nf }]);
      L.push(['musim', { ks: 'nw', sh: 'nw', nid }], ['musim', { ks: 'nw', sh: 'reg' }], ['musim', { ks: 'hi' }], ['musim', { ks: 'hi', sh: 'rec', hr: 'dWins' }]); for (const hv of ['s', 't', 'r', 'a']) L.push(['musim', { ks: 'hi', sh: 'sea', hv, hs: S.season - 1 }]);
      for (const tt of ['ca', 'pe', 'bu']) for (const sh of ['', 'bld', 'boss', 'club', 'cons', 'dev', 'eng', 'fnd', 'mate', 'par', 'spt', 'tdr', 'acd']) L.push(['team', { tt, sh, cp: 'aero', fk: 'tun' }]);
      L.push(['settings', { xt: 'g' }], ['settings', { xt: 's' }], ['settings', { xt: 's', sh: 'ret' }], ['settings', { xt: 's', sh: 'del' }], ['utama', { sh: 'menu' }]); return L; };
    window.sweep = () => { const bad = [], q = () => JSON.stringify(Object.assign({ p3f: 0 }, S, { hp: 0, atrP: 0, p3f: 0 /* the faces, kept once somebody was seen */ })), a = q(), c = typeof _s === 'undefined' ? 0 : _s; P3.err.length = 0;
      views().forEach(([tab, o]) => { go(tab, o); const R = document.querySelector('.d3'), w = tab + JSON.stringify(o); if (!R) { bad.push(w + ' no page ' + P3.err.join().slice(0, 200)); return; }
        if ([...R.children].some(x => !/^(pht|qm|ptb|qov)\b/.test(x.className))) bad.push(w + ' outside');
        const m = R.innerText.match(/.{0,20}(NaN|undefined|null|\[object).{0,20}/); if (m) bad.push(w + ' ' + m[0]); if (document.documentElement.scrollWidth > innerWidth) bad.push(w + ' wide'); });
      return { bad: [...new Set(bad)].slice(0, 6), same: q() === a, dice: (typeof _s === 'undefined' ? 0 : _s) === c }; };
  });
  const look = async w => { for (const [x, y] of [[390, 844], [360, 640], [820, 1100]]) { await pg.setViewportSize({ width: x, height: y }); await pg.waitForTimeout(100); const r = await pg.evaluate(() => sweep()); T(w + ' ' + x + ': every view draws', !r.bad.length, r.bad); T(w + ' ' + x + ': looking changes nothing', r.same && r.dice, r.dice); } await pg.setViewportSize({ width: 390, height: 844 }); };
  const tap = s => pg.locator(s).first().click();
  await pg.evaluate(() => go('utama', {})); await look('new F3 career'); await pg.evaluate(() => { race(); race(); race(); }); await look('F3, three races');
  await pg.evaluate(() => { for (let y = 0; y < 8 && leagueOf(S) !== 'f1'; y++) { closeModal(); S.wallet.balance = 9; S.market8.license.earned = true; me().age = Math.max(me().age, 19); PROGRESSION.stats.forEach(k => { me()[k] = 90; }); S.round = seasonRounds(S); S.drivers.forEach((d, i) => { d.pts = d === me() ? 300 : 50 - i; }); endSeason(S); const L = d3Offers(S).sort((a, b) => (b.league === 'f1') - (a.league === 'f1') || (b.league === 'f2') - (a.league === 'f2')); A['market-sign']({ v: L[0].id }); } closeModal(); race(); race(); });
  T('reached F1', await pg.evaluate(() => leagueOf(S) === 'f1')); await look('F1');
  /* the numbers on the page are the game's */
  const st = await pg.evaluate(() => { go('musim', { ks: 'st', sg: 'd' }); const a = [...document.querySelectorAll('.qsl .qcr strong')].map(x => +x.textContent), b = driverStandings(S).map(d => d.pts || 0); go('musim', { ks: 'st', sg: 't' }); return { d: a.join() === b.join(), t: [...document.querySelectorAll('.qls .qcr strong')].map(x => +x.textContent).join() === teamStandings(S).map(x => x.pts).join(), me: document.querySelectorAll('.qcr.me').length }; });
  T('the tables equal the standings', st.d && st.t && st.me === 1, st);
  await pg.evaluate(() => go('utama', {})); for (const [i, t] of [[2, 'musim'], [3, 'aku'], [4, 'team'], [5, 'kerjaya'], [1, 'utama']]) { await tap('.ptb button:nth-child(' + i + ')'); T('the bar opens ' + t, await pg.evaluate(t => UI.tab === t && !!document.querySelector('.d3 .d-' + t), t)); }
  T('a career record without old starts and poles still counts', await pg.evaluate(() => { const d = driverStandings(S)[3], c = d.cs; d.cs = { wins: 1, pods: 2, titles: 0 }; const r = careerOf(d); d.cs = c; return r.starts === (d.starts || 0) && r.poles === (d.poles || 0); }));
  /* settings */
  await tap('.phm'); await tap('.qov [data-act="hub-settings"]'); T('the menu opens Settings', await pg.evaluate(() => UI.tab === 'settings' && !!document.querySelector('.d9g')));
  for (const [i, k] of [[1, 'ask'], [2, 'mini'], [4, 'tips']]) { const a = await pg.evaluate(k => S.settings[k] !== false && !!(k === 'tips' || S.settings[k]), k); await tap('.d9g .d9s:nth-child(' + i + ') .d9t'); T('the switch turns ' + k, await pg.evaluate(k => S.settings[k] !== false && !!(k === 'tips' || S.settings[k]), k) !== a); }
  await tap('.d9h1 .qsg button:nth-child(3)'); T('Expert sets its switches', await pg.evaluate(() => S.settings.style === 'expert' && S.settings.ask && S.settings.mini && S.settings.tips === false && document.querySelectorAll('.d9t.on').length >= 3));
  await tap('.dsg button:nth-child(2)'); await tap('[data-v="sh|del"]'); T('delete asks first', await pg.evaluate(() => !!S && UI.screen === 'hub' && !!document.querySelector('.qft [data-act="wipe-go"]'))); await tap('.qft .off'); T('back keeps the career', await pg.evaluate(() => !!S && !document.querySelector('.qov')));
  await pg.setViewportSize({ width: 1366, height: 768 }); await pg.waitForTimeout(150); T('the computer keeps the old pages', await pg.evaluate(() => ['musim', 'team', 'settings'].every(t => { go(t, {}); return !document.querySelector('.d3'); })));
  console.log('RESULT ' + ok + '/' + n); await b.close();
})();
