/* The driver career on a phone: Home and You (3.4). node qa/d3you.js [index.html] */
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); let ok = 0, n = 0;
  const T = (w, x, d) => { n++; if (x) ok++; else console.log('  FAIL ' + w, d === undefined ? '' : JSON.stringify(d).slice(0, 300)); };
  pg.on('pageerror', e => T('page error ' + e.message, false));
  await pg.goto('file://' + path.resolve(process.argv[2] || 'index.html')); await pg.waitForFunction(() => STORE.ready);
  await pg.evaluate(() => { save = function () {}; if (typeof DGO !== 'undefined') DGO.on = false; seedRnd(11); S = newProCareer('Test Driver', 'race', 7, 'f3'); if (A['onb-style']) A['onb-style']({ v: 'casual' }); closeModal(); UI.screen = 'hub'; UI.tab = 'utama'; S.xp = 40; render(); closeModal(); });
  await pg.waitForTimeout(500); await pg.evaluate(() => closeModal()); pg.setDefaultTimeout(20000);
  /* looking never trains */
  const look = await pg.evaluate(() => {
    const st = () => { const p = me(); return JSON.stringify([S.xp, p.mind, p.training, p.abilities, p.body, SKILLS.map(s => p[s[0]])]); }, a = st(), c = typeof rndState === 'function' ? rndState() : 0, bad = [];
    const go = (o, t) => { Object.assign(D3.st, { sh: '' }, o); UI.tab = D3.st.tab = t || 'aku'; render(); if (!document.querySelector('.d3')) bad.push('no page ' + JSON.stringify(o)); if ([...document.querySelector('.d3').children].some(x => !/^(pht|qm|ptb|qov)\b/.test(x.className))) bad.push('outside the sheet ' + JSON.stringify(o)); if (/NaN|undefined|null/.test(document.querySelector('.d3').innerText)) bad.push('text ' + JSON.stringify(o)); };
    go({}, 'utama'); ['sk', 'tr', 'ab'].forEach(y => go({ yt: y })); ['skill', 'rate', 'foc', 'tier', 'abi', 'abs', 'trk', 'pts'].forEach(k => go({ sh: k }));
    P3.err.forEach(e => bad.push(String(e))); return { same: st() === a, bad };
  });
  T('looking at Home and You changes nothing', look.same); T('every view and sheet draws', !look.bad.length, look.bad);
  /* the forecast is what the training does */
  const fc = await pg.evaluate(() => {
    const bad = [], K = Object.keys(TRAINING.focuses), G = Object.keys(TRAINING.goals), I = Object.keys(TRAINING.intensity), base = JSON.stringify(S); let r = 7; const R = m => (r = (r * 16807) % 2147483647) % m; let hit = 0, short = 0;
    for (let i = 0; i < 240; i++) {
      S = JSON.parse(base); S.round = R(seasonRounds(S)); const p = me(); S.xp = R(4) ? R(45) : R(9); p.training.mode = R(3) ? 'manual' : 'auto'; p.training.goal = G[R(G.length)]; p.training.intensity = I[R(3)]; p.training.slots = [K[R(6)], K[R(6)], K[R(6)]];
      if (!R(4)) p.training.slotSources = { x: 1 }; p.mind.fatigue = R(101); p.body.fitness = 40 + R(61); p.pts = R(80); if (p.fo) p.fo.f = R(101); SKILLS.forEach(s => { if (!R(3)) p[s[0]] = statCap(S, s[0]); });
      const F = d3Plan(S), x0 = S.xp, L = trainingPrepare(S);
      if (F.focus !== L.focus || F.spend !== L.spent || F.spend !== x0 - S.xp || Math.abs(F.fat - p.mind.fatigue) > 1e-6 || F.gains.join() !== L.gains.filter(g => !/^Fitness/.test(g)).join()) bad.push([F, L]);
      hit += F.spend > 0; short += !!F.short; const D = d3Plan(S); if (!D.done || D.focus !== L.focus) bad.push('done');
    }
    S = JSON.parse(base); return { bad: bad.length, first: bad[0], hit, short };
  });
  T('the forecast equals the real training, 240 plans', !fc.bad, fc.first); T('the sample spends XP and runs short', fc.hit > 40 && fc.short > 20, fc);
  /* taps */
  const go = o => pg.evaluate(o => { Object.assign(D3.st, { sh: '', ts: 0 }, o); UI.tab = D3.st.tab = 'aku'; render(); }, o), q = f => pg.evaluate(f);
  await pg.evaluate(() => { D3.st.sh = ''; UI.tab = D3.st.tab = 'utama'; render(); });
  await pg.click('.drw:has-text("Training")'); T('Home opens Training', await q(() => UI.tab === 'aku' && D3.st.yt === 'tr'));
  await pg.click('.dtg button:has-text("Wet")'); await pg.click('.dtg button:has-text("Recovery")'); T('two taps fill two sessions', await q(() => me().training.slots.slice(0, 2).join() === 'wet,recovery'));
  await pg.click('.dse .qsg button:has-text("Hard")'); T('workload', await q(() => me().training.intensity === 'hard'));
  await pg.click('.dse .qsg button:has-text("Coach")'); await pg.click('.dtg button:has-text("Technical")'); T('the coach gets a goal', await q(() => me().training.mode === 'auto' && me().training.goal === 'technical' && me().training.slots[0] === 'wet'));
  await go({ yt: 'sk' }); const b0 = await q(() => [me().cons, S.xp, skillCost(me().cons, S, 'cons')]); await pg.click('.dsk [data-k=cons].bt'); const b1 = await q(() => [me().cons, S.xp]);
  T('a skill costs what the button says', b1[0] === b0[0] + 1 && b1[1] === b0[1] - b0[2], [b0, b1]);
  await pg.click('.dsk .i >> nth=3'); T('a skill opens its sheet', await q(() => /Wet/.test(document.querySelector('.qsh h2').innerText))); await pg.keyboard.press('Escape'); T('Escape closes it', await q(() => !document.querySelector('.d3 .qov')));
  /* abilities */
  await q(() => { const a = me().abilities; a.owned = ['racer', 'qualifier', 'ironman']; a.priority = ['racer']; me().evaluation.tier = 0; render(); });
  await go({ yt: 'ab' }); await pg.click('.drw:has-text("All abilities")'); await pg.click('.dar:has-text("Ironman")'); await pg.click('.qgo:has-text("Use it")');
  T('a new pick takes the full slot', await q(() => activeAbilityIds(S).join() === 'ironman'), await q(() => activeAbilityIds(S)));
  await pg.click('.dar:has-text("Ironman")'); await pg.click('.qgo:has-text("Stop using it")'); T('stopping frees it', await q(() => activeAbilityIds(S).indexOf('ironman') < 0));
  T('no change once the weekend is set', await q(() => { trainingPrepare(S); const x = me().abilities.priority.join(); A['d3-ab']({ v: 'on|ironman' }); D3.st.sh = ''; render(); return abilityEditable(S) || x === me().abilities.priority.join(); }));
  T('the page says so, and opens after the race', await q(() => { const t = () => { render(); return document.querySelector('.dab h3 small').innerText; }, a = t(), r = S.round; S.round++; const b = t(); S.round = r; render(); return /until this race is over/.test(a) && /change these now/.test(b); }));
  /* the unlock texts are the real numbers */
  const nd = await pg.evaluate(() => { const bad = [], K = Object.keys(ABILITY_NEED); K.forEach(id => { const n = ABILITY_NEED[id], a = me().abilities, set = v => { a.owned = []; a.ext = {}; ['f1', 'f2'].forEach(l => { abilityExt(a, l); }); a.ext[n[3] ? 'f2' : 'f1'][n[0]] = v; if (id === 'raincraft') a.ext.f1.wetWins = 3; abilityUnlock(S); return a.owned.indexOf(id) >= 0; }; if (set(n[1] - 1) || !set(n[1]) || ABILITIES[id].need.indexOf(n[1] + ' ') !== 0) bad.push(id); }); return { bad, all: Object.keys(ABILITIES).filter(id => id !== 'legend' && !ABILITY_NEED[id]) }; });
  T('every unlock text is the real rule', !nd.bad.length && !nd.all.length, nd);
  /* sizes */
  for (const [w, h] of [[390, 844], [360, 640], [820, 1100]]) {
    await pg.setViewportSize({ width: w, height: h });
    const c = await pg.evaluate(() => { const e = []; ['sk', 'tr', 'ab'].forEach(y => { Object.assign(D3.st, { sh: '', yt: y }); render(); document.querySelectorAll('.dsk b,.dsl b,.dtg b,.ag b,.drw b,.bt,.dti em').forEach(x => { if (x.scrollWidth > x.clientWidth + 1) e.push(y + ' ' + x.textContent); }); const m = document.querySelector('.d3 .qm'); if (m.scrollWidth > m.clientWidth + 1) e.push(y + ' wide'); if (m.scrollHeight > m.clientHeight + 24) e.push(y + ' tall ' + m.scrollHeight + '/' + m.clientHeight); }); return e; });
    T('nothing is cut at ' + w + 'x' + h, !c.length, c);
  }
  await pg.setViewportSize({ width: 1920, height: 940 }); T('a computer keeps the old page', await q(() => { render(); return !document.querySelector('.d3') && !!document.querySelector('.driver-page'); }));
  console.log('RESULT ' + ok + '/' + n); await b.close(); process.exit(ok === n ? 0 : 1);
})();
