/* 2.79.3 (src/awm180.js): the annual awards for a team principal: the gala opens once when the season is over, Season >
   Awards has the gala and the team's trophy cabinet, the winter puts the team's awards in the news. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    for (const [w, tag] of [[430, 'phone'], [1440, 'PC']]) {
      const pg = await browser.newPage({ viewport: { width: w, height: 900 } }); pg.on('pageerror', e => errors.push(e.message));
      await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready); await pg.evaluate(() => { P3.on = false; });   /* the older console: it stands in when the 3.0 screens cannot be used (qa/p3.js, qa/p3w.js test those) */
      const r = await pg.evaluate(() => {
        const o = {};
        seedRnd(23); S = mgrNewCareer('QA Awards', 'eng'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]); const t = offMyTeam(S);
        UI.screen = 'hub'; UI.mtab = 'hq'; render(); o.early = !!document.querySelector('#modal .awm-gala');
        while (S.round < seasonRounds(S)) mgrRace(S);
        /* make sure the team wins something: the team-award check reads the live list */
        const live = awList(S); o.mineLive = live.filter(a => a.team === t.short && a.k !== 'under').map(a => a.k);
        render(); const m = document.querySelector('#modal .awm-gala');
        o.modal = { open: !!m, cards: m ? m.querySelectorAll('.aw-c').length : 0, mine: m ? m.querySelectorAll('.aw-c.mine').length : 0, n: live.length, seen: S.mgr.awSeen === S.season };
        closeModal(); render(); o.again = !!document.querySelector('#modal .awm-gala');
        A['awm-sea'](); o.view = { tab: UI.mtab, nav: [...document.querySelectorAll('.u87-nav button')].map(b => b.textContent + (b.classList.contains('on') ? '*' : '')).join(','), gala: !!document.querySelector('.awm-view .awm-gala'), cab: !!document.querySelector('.awm-view .awm-cab'), wide: document.documentElement.scrollWidth <= innerWidth };
        A['hub-section']({ v: 'standings' }); o.back = !document.querySelector('.awm-view') && UI.musimView === 'standings';
        const s0 = S.season; A['mgr-winter']();
        const a = (S.awards || []).filter(x => x.s === s0)[0], mine = a ? a.list.filter(x => x.t === t.short && x.k !== 'under').length : -1;
        o.winter = { season: S.season, granted: !!a, mine, news: (S.news || []).filter(n => n.kick === 'ANNUAL AWARDS' && n.s === S.season).length };
        UI.mtab = 'sea'; A['hub-section']({ v: 'awards' }); o.next = { title: (document.querySelector('.awm-gala small') || {}).textContent || '', cab: (document.querySelector('.awm-cab .tg-tag') || {}).textContent || '' };
        /* 3.9.1: the story pack after the last race has this season's awards, also with an old season summary in the save */
        o.pack0 = awPackText(S); S.lastSummary = S.lastSummary || { rec: {} }; while (S.round < seasonRounds(S)) { S.mgr.hh = null; mgrRace(S); }
        o.pack = awPackText(S); o.packN = 'Annual awards S' + S.season + ' '; o.page = (p3AwOf(S, S.season) || { list: [] }).list.every(x => o.pack.indexOf(x.n + ' ' + x.w) >= 0);
        return o;
      });
      ck(tag + ': no gala before the season is over', !r.early, r);
      ck(tag + ': the gala opens once when the season is over, with every award and your team\'s marked', r.modal.open && r.modal.cards === r.modal.n && r.modal.mine === r.mineLive.length && r.modal.seen && !r.again, r);
      ck(tag + ': Season > Awards shows the gala and the trophy cabinet, the page fits', r.view.tab === 'sea' && /Awards\*/.test(r.view.nav) && r.view.gala && r.view.cab && r.view.wide && r.back, r.view);
      ck(tag + ': the winter gives the awards and puts them in the news (one item per team award, or one line)', r.winter.season > 0 && r.winter.granted && r.winter.news === Math.max(1, r.winter.mine), r.winter);
      ck(tag + ': next season, Awards shows last season\'s gala', /Season \d+/.test(r.next.title) && /awards/.test(r.next.cab), r.next);
      ck(tag + ': the story pack has the awards of the season that just ended, the same as the page', /^Annual awards S/.test(r.pack0) && r.pack.indexOf(r.packN) === 0 && r.page, [r.pack0.slice(0, 40), r.pack.slice(0, 60), r.page]);
      await pg.close();
    }
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 700))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
