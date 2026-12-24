/* 2.70.0: your own academy (src/acd166.js): sign, refuse, slots, fees, coaching in the winter, loyalty, release. */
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
      seedRnd(5); S = mgrNewCareer('QA Academy', 'drv'); closeModal();
      mgrTakeOpen(S, S.mgr.open[0]);
      const t = acdTeam(S); o.on = !!t;
      /* start from an empty academy */
      acdPool(S).forEach(d => { if (d.acad === t.id) d.acad = null; });
      UI.screen = 'hub'; UI.mtab = 'drv'; render();
      let html = document.getElementById('app').innerHTML;
      o.section = /hqx-sec">Academy/.test(html) && /No juniors yet/.test(html);
      /* a modest free junior says yes */
      const free = acdPool(S).filter(d => acdCan(S, d) && d.acad == null).sort((a, b) => a.pot - b.pot);
      const j = free[0], cash0 = t.fin.cash; const a = acdSign(S, j.uid);
      o.sign = a && a.yes && j.acad === t.id && Math.abs(t.fin.cash - (cash0 - ACD.cost)) < 0.01 && S.news.some(n => n.kick === 'ACADEMY' && n.head.indexOf(j.name) >= 0);
      o.level = sctLevel(S, j) === 3;
      UI.sctF = 'ac'; render(); html = document.getElementById('app').innerHTML;
      o.filter = sctList(S, 'ac').length === 1 && /Your junior|sct-from">🎓/.test(html) && /\b1\/6\b/.test(html);
      o.noSide = document.documentElement.scrollWidth <= window.innerWidth + 1;
      /* a star wants a bigger team */
      const star = free[free.length - 1], p0 = star.pot; star.pot = 99; const b = acdAnswer(S, t, star); o.star = !b.yes && /bigger team/.test(b.why); star.pot = p0;
      /* another academy's junior stays when his team appeals more */
      const big = S.teams.slice().sort((x, y) => drvAppeal(S, y) - drvAppeal(S, x))[0];
      const other = free.find(d => d !== j && d !== star); if (big.id !== t.id) { other.acad = big.id; const c = acdAnswer(S, t, other); o.stays = !c.yes && /stays with/.test(c.why); other.acad = null; } else o.stays = true;
      /* six places */
      let n = 1; free.slice(1).forEach(d => { if (n < ACD.slots && d !== star) { d.acad = t.id; n++; } });
      const extra = free.find(d => d.acad == null); o.full = !!extra && /full/.test(acdAnswer(S, t, extra).why || '');
      /* loyalty when offered a race seat */
      const raw = drvAnswer.call(null, S, t, j, 'sign', 'fair', 1); o.loyal = raw.app != null;
      /* release frees a place */
      const k = acdJuniors(S, t)[1]; o.drop = acdDrop(S, k.uid) && k.acad == null && acdJuniors(S, t).length === ACD.slots - 1;
      /* the winter: fees, coaching, the report */
      const L = acdJuniors(S, t), before = L.map(d => [d, rating(d), d.pot]);
      while (S.round < seasonRounds(S)) mgrRace(S); endSeason(S); const ok = startNewSeason(S, null, null);
      const st = acdState(S), still = acdJuniors(S, t);
      o.winter = ok !== false && still.length >= 1 && still.every(d => st.paid[d.uid] === S.season) && S.news.some(n => n.kick === 'ACADEMY' && /Academy report/.test(n.head));
      o.cap = still.every(d => d.acdG != null && d.acdG <= Math.max(0, d.pot - (rating(d) - d.acdG)) + 0.05);
      o.grow = still.some(d => d.acdG > 0);
      /* off switch */
      ACD.off = true; render(); o.off = !/hqx-sec">Academy/.test(document.getElementById('app').innerHTML); ACD.off = false;
      /* survives a reload */
      const back = migrate(JSON.parse(JSON.stringify(S))); o.reload = acdJuniors(back, back.teams[t.id]).length === still.length;
      return o;
    });
    ck('Academy on for the principal', r.on, r);
    ck('Academy section on the Drivers tab', r.section);
    ck('A modest free junior signs and is paid for', r.sign);
    ck('Your juniors are a Full file', r.level);
    ck('Academy filter lists him', r.filter);
    ck('No sideways scroll', r.noSide);
    ck('A star wants a bigger team', r.star);
    ck('Another academy keeps its junior', r.stays);
    ck('Six places at most', r.full);
    ck('Seat offer to a junior works', r.loyal);
    ck('Release frees a place', r.drop);
    ck('Winter: fees and the academy report', r.winter);
    ck('Coaching never passes potential', r.cap);
    ck('Coaching adds rating', r.grow);
    ck('ACD.off hides it', r.off);
    ck('Survives a reload', r.reload);
  } catch (e) { errors.push(String(e)); }
  rows.forEach(x => console.log((x.p ? 'PASS ' : 'FAIL ') + x.n + (x.p ? '' : ' ' + JSON.stringify(x.d || '').slice(0, 400))));
  if (errors.length) console.log('ERRS ' + JSON.stringify(errors));
  console.log('RESULT ' + rows.filter(x => x.p).length + '/' + rows.length);
  await browser.close();
})();
