/* 2.77.0: the Season tab on PC (src/pcs173.js). Each view gets a console layout instead of the phone page stretched wide:
   Results (race cards + the full result beside them), Standings (drivers and teams side by side), News (top story + a feed grid),
   World (hero and spotlights + the roster browser), Records (archive hero + a grid of seasons). Phones keep the old pages. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const url = pathToFileURL(path.resolve(__dirname, '../index.html')).href;
    const pg = await browser.newPage({ viewport: { width: 1440, height: 900 } }); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(url); await pg.waitForFunction(() => STORE.ready); await pg.evaluate(() => { P3.on = false; });   /* the older console: it stands in when the 3.0 screens cannot be used (qa/p3.js, qa/p3w.js test those) */
    const r = await pg.evaluate(() => {
      const o = {}, q = s => document.querySelector(s), qa = s => [...document.querySelectorAll(s)], bx = e => e.getBoundingClientRect();
      const fits = () => document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight + 1;
      const go = v => { A['hub-section']({ v }); };
      seedRnd(17); S = mgrNewCareer('QA Season PC', 'eng'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]); save();
      UI.screen = 'hub'; UI.mtab = 'sea'; render();
      /* empty season: one column, no result panel */
      go('results'); A['season-league']({ v: 'f3' });
      o.empty = { pcs: !!q('.pcs-results'), one: qa('.pcs-col').length === 1, noPanel: !q('.pcs-rr'), fits: fits() };
      A['season-league']({ v: 'f1' });
      for (let i = 0; i < 4; i++) mgrRace(S); try { closeModal(); } catch (e) { } render();
      /* calendar keeps its own two columns */
      go('calendar'); o.cal = { old: !q('.pcs') && qa('.pcx-col').length >= 1 };
      /* results */
      go('results'); const cards = qa('.sr-card'), cols = qa('.pcs-col');
      o.res = { two: cols.length === 2, cards: cards.length === 4 && cards.every(c => cols[0].contains(c)), panel: !!q('.pcs-col.b .pcs-rr'), rows: qa('.pcs-rr tbody tr').length >= 10,
        last: (q('.sr-card.pcs-on') || {}).dataset?.v === cards[3].dataset.v, grid: new Set(cards.map(c => Math.round(bx(c).left))).size >= 2, fits: fits() };
      A['season-race']({ v: cards[1].dataset.v }); o.res.pick = !q('.modal') && UI.pcsRace === cards[1].dataset.v && q('.sr-card.pcs-on').dataset.v === cards[1].dataset.v && /R2\b/.test(q('.pcs-rr').textContent);
      /* standings: both tables, side by side, names on one line */
      go('standings'); const tc = qa('.season-table-card');
      const nm = qa('.season-table-card td:nth-child(2)').slice(0, 6);
      o.std = { two: tc.length === 2 && Math.abs(bx(tc[0]).top - bx(tc[1]).top) < 2 && bx(tc[0]).right <= bx(tc[1]).left, wide: tc.every(t => bx(t).width > 420), names: nm.length > 0 && nm.every(td => bx(td).height < 70), fits: fits() };
      /* news: the top story on the left, a feed grid on the right */
      go('news'); const st = qa('.pcs-col.b .pn-feed .pn-story');
      o.news = { feature: !!q('.pcs-col.a .pn-feature'), feed: st.length >= 2, grid: new Set(st.slice(0, 4).map(s => Math.round(bx(s).left))).size >= 2, bar: !!q('.pcs-bar .pn-filters'), fits: fits() };
      /* world: hero and spotlights on the left, the browser on the right, headline inside the hero */
      go('world'); const hero = q('.pcs-col.a .pw-hero'), h2 = hero && hero.querySelector('h2');
      o.world = { hero: !!hero, spots: !!q('.pcs-col.a .pw-spots'), browser: !!q('.pcs-col.b .pw-browser'), head: !!h2 && bx(h2).right <= bx(hero).right && bx(h2).top >= bx(hero).top, fits: fits() };
      /* records: archive hero left, seasons in a grid right */
      go('archive'); const li = qa('.pcs-col.b .ar-list > *');
      o.rec = { hero: !!q('.pcs-col.a .ar-hero'), list: li.length >= 1 || !!q('.pcs-col.b > .ar-note'), fits: fits() };
      /* columns keep their scroll across re-renders */
      go('news'); const cb = qa('.pcs-col')[1]; cb.scrollTop = 200; const y0 = cb.scrollTop; render(); o.scroll = y0 > 0 && Math.abs(qa('.pcs-col')[1].scrollTop - y0) < 2;
      return o;
    });
    ck('empty season: one column, no result panel', Object.values(r.empty).every(Boolean), r.empty);
    ck('calendar keeps its console columns', r.cal.old, r.cal);
    ck('results: race cards left, full result right, pick a race in place', Object.values(r.res).every(Boolean), r.res);
    ck('standings: drivers and teams side by side, names on one line', Object.values(r.std).every(Boolean), r.std);
    ck('news: top story left, feed grid right, filters in the bar', Object.values(r.news).every(Boolean), r.news);
    ck('world: hero and spotlights left, roster browser right', Object.values(r.world).every(Boolean), r.world);
    ck('records: archive hero left, seasons right', Object.values(r.rec).every(Boolean), r.rec);
    ck('columns keep their scroll on re-render', r.scroll, r);
    /* phones keep the old pages and the race modal */
    const ph = await browser.newPage({ viewport: { width: 390, height: 844 } }); ph.on('pageerror', e => errors.push(e.message));
    await ph.goto(url); await ph.waitForFunction(() => STORE.ready); await ph.evaluate(() => { P3.on = false; });
    const p = await ph.evaluate(() => {
      const q = s => document.querySelector(s);
      seedRnd(17); S = mgrNewCareer('QA Season Phone', 'eng'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]); for (let i = 0; i < 2; i++) mgrRace(S); try { closeModal(); } catch (e) { }
      UI.screen = 'hub'; UI.mtab = 'sea'; render(); const o = {};
      ['results', 'standings', 'news', 'world', 'archive'].forEach(v => { A['hub-section']({ v }); o[v] = !q('.pcs') && !q('.pcs-col'); });
      A['hub-section']({ v: 'results' }); const c = q('.sr-card'); A['season-race']({ v: c.dataset.v }); o.modal = !!q('.modal'); try { closeModal(); } catch (e) { }
      o.fits = document.documentElement.scrollWidth <= innerWidth;
      return o;
    });
    ck('phone: Season pages unchanged, race opens in a modal', Object.values(p).every(Boolean), p);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 500))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
