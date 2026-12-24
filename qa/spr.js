/* 2.69.1: sponsor targets follow the car (src/spr165.js): eased at the season start, never harder than signed, once a season, in the winter. */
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
      seedRnd(11); S = mgrNewCareer('QA Sponsor', 'drv'); closeModal();
      mgrTakeOpen(S, S.mgr.open[0]);
      const t = offMyTeam(S), p = t.spxP; o.on = spxOn(S) && !!p && !!p.title && p.partners.length === 3;
      /* a team whose sponsors signed for P1/P2 but whose new car is the 8th best */
      const all = [p.title].concat(p.partners); all.forEach(d => { d.tgt = d.title ? 1 : 2; delete d.tgt0; d.eased = 0; });
      t.dev.target = 8; S.spx.rv = null; sprReview(S);
      o.eased = p.title.tgt === 8 && p.partners.every(d => d.tgt === 9) && p.title.tgt0 === 1 && p.partners.every(d => d.tgt0 === 2);
      const nw = S.news.filter(n => n && n.kick === 'SPONSOR' && /ease/i.test(n.head || '')); o.news = nw.length === 1 && /P2 → P9/.test(nw[0].sub) && nw[0].t === t.id;
      o.status = spxStatus(S, t, p.title)[1] === 'Eased from P1';
      UI.screen = 'hub'; UI.mtab = 'fin'; render(); o.tile = /P8 wanted/.test(document.getElementById('app').innerHTML);
      /* once a season */
      t.dev.target = 10; sprReview(S); o.once = p.title.tgt === 8;
      /* the car comes back: the target goes back toward the signed one, never past it */
      S.spx.rv = null; t.dev.target = 1; sprReview(S); o.back = p.title.tgt === 1 && p.partners.every(d => d.tgt === 2) && !p.title.eased;
      /* never harder than signed: a deal signed for P9 stays P9 with a P2 car */
      p.partners[0].tgt = 9; p.partners[0].tgt0 = 9; S.spx.rv = null; t.dev.target = 2; sprReview(S); o.easyStays = p.partners[0].tgt === 9;
      /* the winter: after a full season the new season's deals are reviewed against the new car */
      while (S.round < seasonRounds(S)) mgrRace(S); endSeason(S); o.winter = startNewSeason(S, null, null) !== false && S.spx.rv === S.season && S.round === 0;
      const t2 = offMyTeam(S) || t; o.rule = S.teams.every(x => !x.spxP || [x.spxP.title].concat(x.spxP.partners).filter(Boolean).every(d => d.tgt === Math.max(d.tgt0, sprReal(S, x, d))));
      /* off switch */
      SPR.off = true; S.spx.rv = null; const b = p.title.tgt; t.dev.target = 10; sprReview(S); o.off = p.title.tgt === b; SPR.off = false;
      /* survives a reload */
      const back = migrate(JSON.parse(JSON.stringify(S))); o.reload = back.teams[t.id].spxP.title.tgt0 != null;
      return o;
    });
    ck('Sponsors on in the manager career', r.on, r);
    ck('A car that fell back eases the targets', r.eased);
    ck('News for the player team', r.news);
    ck('Status shows the eased target', r.status);
    ck('Money tab tile shows the new target', r.tile);
    ck('Reviewed once a season', r.once);
    ck('Back toward the signed target when the car returns', r.back);
    ck('Never harder than signed', r.easyStays);
    ck('Runs in the winter', r.winter);
    ck('Every team follows the rule', r.rule);
    ck('SPR.off keeps the old targets', r.off);
    ck('Survives a reload', r.reload);
  } catch (e) { errors.push(String(e)); }
  rows.forEach(x => console.log((x.p ? 'PASS ' : 'FAIL ') + x.n + (x.p ? '' : ' ' + JSON.stringify(x.d || '').slice(0, 400))));
  if (errors.length) console.log('ERRS ' + JSON.stringify(errors));
  console.log('RESULT ' + rows.filter(x => x.p).length + '/' + rows.length);
  await browser.close();
})();
