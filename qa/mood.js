/* 2.71.0: drivers answer to your calls (src/mood167.js): swaps, holds and parts judged with the title fight, tyres and the standings. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage({ viewport: { width: 390, height: 844 } }); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready); await pg.evaluate(() => { P3.on = false; });   /* the older phone screens: they stand in when the 3.1 ones cannot be used (qa/p3p.js has the new ones) */
    const r = await pg.evaluate(() => {
      const o = {};
      seedRnd(7); S = mgrNewCareer('QA Mood', 'eng'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]);
      const t = moodTeam(S), [A, B] = mwMine(S, t); o.on = !!t && !!A && !!B;
      S.round = 10; S.drivers.forEach(d => { d.pts = 20; });
      const reset = () => { S.mgr.mood = null; }, tr = d => moodOf(S, d);
      const car = (d, s, pit) => ({ d, s, lap: 20, lastPit: pit });
      /* swap: the team-mate let through fights for the title, he does not */
      reset(); B.pts = 200; A.pts = 30; let txt = moodSwap(S, {}, car(A, 20.5, 2), car(B, 20.49, 2)); o.title = tr(A) === MOOD.swap.title && tr(B) === MOOD.swap.gain && /title/.test(txt);
      /* swap: he is the one in the fight */
      reset(); A.pts = 200; B.pts = 30; moodSwap(S, {}, car(A, 20.5, 2), car(B, 20.49, 2)); o.rival = tr(A) === MOOD.swap.rival;
      /* both in the fight */
      reset(); A.pts = 200; B.pts = 190; moodSwap(S, {}, car(A, 20.5, 2), car(B, 20.49, 2)); o.both = tr(A) === MOOD.swap.both;
      /* neither: fresher tyres explain it, nothing else does */
      reset(); A.pts = 30; B.pts = 25; S.drivers.filter(d => d.team !== t.id).slice(0, 4).forEach(d => { d.pts = 300; });
      moodSwap(S, {}, car(A, 20.5, 2), car(B, 20.49, 15)); o.tyre = tr(A) === MOOD.swap.tyre;
      reset(); moodSwap(S, {}, car(A, 20.5, 2), car(B, 20.49, 2)); o.none = tr(A) === MOOD.swap.none;
      /* the title fight ends when too far behind */
      S.round = seasonRounds(S) - 1; const far = S.drivers.filter(d => d.team !== t.id)[0]; far.pts = 400; A.pts = 300; o.mathsOut = !moodFight(S, A); S.round = 10; far.pts = 300;
      /* hold: only the contender behind minds */
      reset(); B.pts = 500; A.pts = 30; let h = moodHold(S, {}, car(A, 20.5, 2), car(B, 20.49, 2)); o.hold = tr(B) === MOOD.hold.rival && /title/.test(h);
      reset(); B.pts = 25; h = moodHold(S, {}, car(A, 20.5, 2), car(B, 20.49, 2)); o.holdOk = tr(B) === 0 && /bring them home/.test(h);
      /* form moves with trust */
      if (typeof focOn === 'function' && focOn(S)) { reset(); const f0 = foState(S, A).f; A.pts = 200; B.pts = 30; moodSwap(S, {}, car(A, 20.5, 2), car(B, 20.49, 2)); o.form = foState(S, A).f < f0; } else o.form = true;
      /* a new part on one car: the championship order decides */
      reset(); prtState(S); S.mgr.prt.fit = [{ id: 'q1', p: 'fw', car: 0, g: 1, est: 1, fr: 10, seen: true }]; const [P0, P1] = mwMine(S, t);
      P0.pts = 120; P1.pts = 60; moodParts(S); o.partLead = tr(P1) === MOOD.part.lead;
      reset(); S.mgr.prt.fit = [{ id: 'q2', p: 'rw', car: 0, g: 1, est: 1, fr: 10, seen: true }]; P0.pts = 60; P1.pts = 120; moodParts(S); o.partAhead = tr(P1) <= MOOD.part.ahead;
      reset(); S.mgr.prt.fit = [{ id: 'q3', p: 'fl', car: 0, g: 1, est: 1, fr: 10, seen: true }, { id: 'q3', p: 'fl', car: 1, g: 1, est: 1, fr: 10, seen: true }]; moodParts(S); o.partBoth = tr(P1) === 0 && tr(P0) === 0;
      moodParts(S); o.partOnce = Object.keys(moodState(S).pj).length === 0;
      /* renewal talks */
      reset(); const a1 = drvAnswer(S, t, A, 'renew', 'fair', 1).app; moodState(S).t[A.uid] = -30; const a2 = drvAnswer(S, t, A, 'renew', 'fair', 1).app; o.renew = Math.round(a1 - a2) === Math.round(30 * MOOD.renew);
      /* the live race: a hold through the pit wall order */
      reset(); const R = pwStart(S), cs = pwCars(R); cs[0].s = 3.50; cs[1].s = 3.495; cs[0].lap = cs[1].lap = 3; cs[0].lastPit = cs[1].lastPit = 0;
      const ahead = cs[0], behind = cs[1]; behind.d.pts = 500; ahead.d.pts = 10; S.round = 10;
      const ok = pwOrder(S, R, 'hold'); o.live = ok === true && !!R.pw.moodTxt && tr(behind.d) === MOOD.hold.rival;
      /* the Drivers tab */
      UI.screen = 'hub'; UI.mtab = 'drv'; render(); const html = document.getElementById('app').innerHTML;
      o.tab = /Dressing room/.test(html) && /mood-bar/.test(html) && (html.indexOf('Dressing room') < html.indexOf('hqx-sec">Scouting'));
      o.noSide = document.documentElement.scrollWidth <= window.innerWidth + 1;
      /* winter fade */
      if (typeof TRU !== 'undefined') TRU.on = false; /* 2.89: a bad mood also heals race by race; here the winter alone */
      moodState(S).t[A.uid] = -20; S.drivers.forEach(d => { d.pts = 0; }); S.round = 0;
      while (S.round < seasonRounds(S)) mgrRace(S); endSeason(S); startNewSeason(S, null, null); o.fade = Math.abs((moodState(S).t[A.uid] || 0) - (-20 * MOOD.fade)) < 0.11;
      /* off switch */
      MOOD.off = true; render(); o.off = !/Dressing room/.test(document.getElementById('app').innerHTML); MOOD.off = false;
      const back = migrate(JSON.parse(JSON.stringify(S))); o.reload = !!back.mgr.mood;
      return o;
    });
    ck('Trust on for the principal', r.on, r);
    ck('Swap understood: team-mate in the title fight', r.title);
    ck('Swap against the title contender hurts most', r.rival);
    ck('Swap between two contenders hurts', r.both);
    ck('Swap on fresher tyres is accepted', r.tyre);
    ck('Swap with no reason hurts', r.none);
    ck('Out of the fight when too far behind late on', r.mathsOut);
    ck('Hold against the contender behind', r.hold);
    ck('Hold otherwise understood', r.holdOk);
    ck('Trust moves form', r.form);
    ck('Part to the car ahead: understood', r.partLead);
    ck('Part to the car behind: he minds', r.partAhead);
    ck('Part on both cars: nothing', r.partBoth);
    ck('Renewal answer follows trust', r.renew);
    ck('Live pit wall order gets a reaction', r.live);
    ck('Dressing room on the Drivers tab', r.tab);
    ck('No sideways scroll', r.noSide);
    ck('Trust fades in the winter', r.fade);
    ck('MOOD.off hides it', r.off);
    ck('Survives a reload', r.reload);
  } catch (e) { errors.push(String(e)); }
  rows.forEach(x => console.log((x.p ? 'PASS ' : 'FAIL ') + x.n + (x.p ? '' : ' ' + JSON.stringify(x.d || '').slice(0, 400))));
  if (errors.length) console.log('ERRS ' + JSON.stringify(errors));
  console.log('RESULT ' + rows.filter(x => x.p).length + '/' + rows.length);
  await browser.close();
})();
