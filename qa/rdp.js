require('./oldpages');
/* 2.17.0: the R&D programme card (rdp109.js): research split race by race, write-off, banked work, rules readiness and the principal's plan,
   on the team screen and in every F1 team's paddock dossier. Mobile and desktop, no sideways scroll. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage({ viewport: { width: 390, height: 900 } }); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready);
    const r = await pg.evaluate(() => {
      seedRnd(21); S = newProCareer('QA', 'pace', 7, 'f1'); closeModal();
      const race = () => { const ci = S.cal[S.round], R = runRace2(S, ci, qualiGrid2(S, ci), {}); let fl = null; R.cars.forEach(f => { if (!f.dnf && f.best < 900 && (!fl || f.best < fl.best)) fl = f; }); R.fl = { di: fl.di, t: fl.best }; finishRace(S, { ci: R.ci, c: R.c, fl: R.fl, cls: R.cls.map(f => ({ car: { d: f.d, di: f.di, isP: f.isP, grid: f.grid, dnf: f.dnf }, pos: f.pos, dnf: !!f.dnf })) }, 4); };
      const out = {};
      out.before = rdpHTML(S.teams[0], true).indexOf('Season not started') >= 0;
      for (let s = 0; s < 2; s++) { while (S.round < seasonRounds(S)) race(); endSeason(S); startNewSeason(S, S.drivers[S.pi].team, 1, null, {}); }
      while (S.round < seasonRounds(S) - 4) race(); closeModal();
      const me = S.teams[S.drivers[S.pi].team];
      out.hist = me.dev.rs && me.dev.rs.h && me.dev.rs.h.filter(x => x != null).length === S.round;
      A.tab({ v: 'team' }); const card = document.querySelector('.rdp');
      out.team = !!card && /S\d+ car/.test(card.textContent) && !!card.querySelector('.rdp-chart') && !!card.querySelector('.rdp-plan') && /How does research/.test(card.textContent);
      out.nums = card ? [].map.call(card.querySelectorAll('.rdp-num b'), b => parseInt(b.textContent, 10)) : [];
      const wo = S.teams.find(t => t.dev.rs && t.dev.rs.wo);
      out.wo = wo ? (() => { const h = rdpHTML(wo, true); return /Season written off/.test(h) && /Written off after round/.test(h) && /class="flag"/.test(h); })() : 'none';
      const hunt = S.teams.find(t => t.dev.dx && t.dev.dx.k === 'td');
      out.hunt = hunt ? /Hunting a director/.test(rdpHTML(hunt, true)) && /Weak link/.test(rdpHTML(hunt, true)) : 'none';
      A['pd-team']({ v: 'f1:' + (wo || S.teams[3]).id }); A['pd-tab']({ v: 'performance' });
      out.dossier = !!document.querySelector('#modal .rdp') && !document.querySelector('#modal .rdp .dg-help');
      closeModal();
      const keep = RSH.off; RSH.off = true; out.off = rdpHTML(me, false) === ''; RSH.off = keep;
      return out;
    });
    const sx = [];
    for (const w of [360, 390, 1280]) { await pg.setViewportSize({ width: w, height: 900 }); await pg.evaluate(() => A.tab({ v: 'team' })); await pg.waitForTimeout(150); sx.push(await pg.evaluate(() => { const c = document.querySelector('.rdp'); return document.documentElement.scrollWidth <= innerWidth && c && c.scrollWidth <= c.clientWidth + 1; })); }
    ck('before the first race the card says the season has not started', r.before, r);
    ck('the split is recorded race by race', r.hist, r);
    ck('the team screen shows the card: split, chart, principal\'s plan and the help', r.team, r);
    ck('the two shares add up to 100%', r.nums.length === 2 && r.nums[0] + r.nums[1] === 100, r.nums);
    ck('a written-off season shows the status, the alert and the round on the chart', r.wo === true || r.wo === 'none', r.wo);
    ck('a team hunting a director shows the weak link and the hunt', r.hunt === true || r.hunt === 'none', r.hunt);
    ck('every F1 team\'s dossier shows it (without the help text)', r.dossier, r);
    ck('with research off there is no card', r.off, r);
    ck('no sideways scroll at 360, 390 and 1280 px', sx.every(Boolean), sx);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 600))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
