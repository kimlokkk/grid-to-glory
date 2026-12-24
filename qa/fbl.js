/* 2.41.0: facilities you build yourself (src/fbl134.js): allowance, winter work, in-season projects, the winter plan, the Staff card. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage({ viewport: { width: 390, height: 844 } }); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready); await pg.evaluate(() => { P3.on = false; });   /* the older phone screens: they stand in when the 3.1 ones cannot be used (qa/p3p.js has the new ones) */
    const r = await pg.evaluate(() => {
      const o = {}, P = t => JSON.parse(JSON.stringify(facParts(t)));
      seedRnd(41); S = mgrNewCareer('QA Fac', 'eng'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]); const t = offMyTeam(S); t.fin.fund = 70; t.fin.cash = 70; S.mgr.fbl = null;
      const a = fblAllow(S, t); o.allow = Math.abs(a.cap - FAC3.maxShare * 70) < 0.11 && a.used === 0;
      /* before round 1: the work is done over the winter */
      const p0 = P(t); o.w = fblStart(S, 'wt', 'b'); const p1 = P(t);
      o.winter = o.w && Math.abs(p1.wt - Math.min(5, p0.wt + 1)) < 1e-9 && t.fin.fund === 60 && t.fin.cash === 60 && fblAllow(S, t).used === 10;
      /* in the season: lower while rebuilt, then the gain */
      mgrRace(S); const q0 = P(t); o.s = fblStart(S, 'fab', 's'); const q1 = P(t);
      o.dis = o.s && Math.abs(q1.fab - (q0.fab - Math.min(FBL.dis, q0.fab - 1))) < 1e-9 && !!S.mgr.fbl.q.fab;
      o.dup = fblCan(S, t, 'fab', 's') === 'Already being built';
      o.over = fblCan(S, t, 'sim', 'b') === 'Over this season\'s allowance' || fblAllow(S, t).cap - fblAllow(S, t).used >= 10;
      for (let i = 0; i < FBL.sz.s.races - 1; i++) mgrRace(S); o.wait = !!S.mgr.fbl.q.fab;
      mgrRace(S); const q2 = P(t); o.done = !S.mgr.fbl.q.fab && Math.abs(q2.fab - Math.min(5, q0.fab + 0.5)) < 1e-6 && (S.news || []).some(n => /rebuilt factory/.test(n.head || ''));
      /* the Staff card */
      UI.screen = 'hub'; UI.mtab = 'staff'; render(); const html = document.getElementById('app').innerHTML;
      o.card = /Build facilities/.test(html) && document.querySelectorAll('[data-act="fbl-go"]').length === 6 && document.querySelectorAll('[data-act="fbl-plan"]').length === 2 && !/<b>Wind tunnel<\/b><span class="mono">/.test(html);
      A['fbl-plan']({ v: 'manual' }); o.plan = S.mgr.fbl.plan === 'manual';
      /* a project running at the end of the season lands in the winter; a manual plan spends nothing by rule */
      while (S.round < seasonRounds(S) - 1) mgrRace(S); fblAllow(S, t).used = 0; const r0 = P(t); fblStart(S, 'sim', 's'); mgrRace(S);
      o.carry = !!S.mgr.fbl.q.sim;
      endSeason(S); const fundBefore = t.fin.fund; startNewSeason(S, null, null);
      const inv = t.fac.inv; o.manual = inv && inv.s === S.season && inv.spend === 0;
      o.landed = !S.mgr.fbl.q.sim && (S.news || []).some(n => /rebuilt simulator/.test(n.head || ''));
      o.newAllow = fblAllow(S, t).s === S.season && fblAllow(S, t).used === 0;
      return o;
    });
    ck('the allowance is 40% of the R&D fund', r.allow, r);
    ck('ordered before round 1: built over the winter, paid from fund and cash', r.winter, r);
    ck('in the season the part works lower while it is rebuilt', r.dis, r);
    ck('one project per part', r.dup, r);
    ck('the allowance limits what you can order', r.over, r);
    ck('the gain lands after the races count down, with news', r.wait && r.done, r);
    ck('Staff tab: build card with 6 order buttons and the winter plan; old level rows gone', r.card, r);
    ck('the winter plan can be set', r.plan, r);
    ck('a project still running at the end of the season carries over', r.carry, r);
    ck('manual plan: no winter spending by rule', r.manual, r);
    ck('the carried project lands in the winter; a new allowance', r.landed && r.newAllow, r);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 500))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
