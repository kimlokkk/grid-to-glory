/* 2.79.1: the research split is for one season (src/rsx178.js): All in / Next year go back to Auto at a new season (news + panel
   note), This year / Balanced stay; the story pack's office line reads the design office and the split. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage({ viewport: { width: 1440, height: 900 } }); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready); await pg.evaluate(() => { P3.on = false; });   /* the older console: it stands in when the 3.0 screens cannot be used (qa/p3.js, qa/p3w.js test those) */
    const r = await pg.evaluate(() => {
      const o = {}, run = (rs) => {
        seedRnd(11); S = mgrNewCareer('QA Research', 'eng'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]);
        const t = offMyTeam(S); A['off-rs']({ v: rs });
        while (S.round < seasonRounds(S)) mgrRace(S);
        const before = { rs: offState(S).rs, wo: !!rshState(S, t).wo };
        A['mgr-winter']();
        const t2 = offMyTeam(S), x = { before, season: S.season, rs: offState(S).rs, news: (S.news || []).filter(n => /research split back on Auto/.test(n.head)).length, h: [] };
        UI.screen = 'hub'; UI.mtab = 'car'; render(); x.note = !!document.querySelector('.rsx-note'); P3.on = true; A['p3-go']({ v: 'car|next|' }); x.note3 = !!document.querySelector('.h3') && /Back on Auto/.test(document.querySelector('.h3').innerText); P3.on = false; render();
        for (let i = 0; i < 4; i++) { mgrRace(S); x.h.push(rshState(S, t2).wo ? 'wo' : Math.round(100 * rshState(S, t2).sh)); } x.major = rgwNext(S);   /* 3.3: Auto itself goes to 60% before a major change */
        x.line = storyPackText('latest').split('\n').filter(l => /^The office/.test(l))[0] || '';
        return x;
      };
      o.all = run('all'); o.next = run('next'); o.bal = run('bal');
      /* the panel says All in is for this season only */
      seedRnd(11); S = mgrNewCareer('QA Research 2', 'eng'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]); A['off-rs']({ v: 'all' }); UI.screen = 'hub'; UI.mtab = 'car'; render();
      o.panel = /For this season only/.test(document.body.textContent);
      return o;
    });
    ck('All in: the season it was set is written off; the next season starts on Auto with a news item and a panel note', r.all.before.rs === 'all' && r.all.before.wo && r.all.rs === 'auto' && r.all.news === 1 && r.all.note && r.all.note3, r.all);
    ck('All in carried over no longer writes the new season off (4 races in, no write-off)', r.all.h.every(x => x !== 'wo' && (r.all.major ? x <= 60 : x < 50)), [r.all.h, r.all.major]);
    ck('Next year goes back to Auto too', r.next.rs === 'auto' && r.next.news === 1 && r.next.h.every(x => x !== 'wo'), r.next);
    ck('Balanced stays as set, no news', r.bal.rs === 'bal' && r.bal.news === 0 && !r.bal.note && !r.bal.note3, r.bal);
    ck('the panel says All in is for this season only', r.panel, null);
    ck('story pack: the office line reads the design office and the split, not "upgrades on auto"', /The office: design office/.test(r.all.line) && /research split auto, \d+% to next year/.test(r.all.line) && !/upgrades on auto/.test(r.all.line), r.all.line);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 700))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
