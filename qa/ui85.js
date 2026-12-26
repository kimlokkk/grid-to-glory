require('./oldpages');
/* UI audit phase 2 (2.10.5): News shows a page at a time; Calendar puts the next race first, compact rows after */
const { chromium } = require('playwright');
const { assert } = require('./flow');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [];
  try {
    const pg = await browser.newPage({ viewport: { width: 390, height: 844 } });
    pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForTimeout(500);
    const rows = await pg.evaluate(() => {
      const rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
      seedRnd(61); S = newProCareer('Ui', 'pace', 7, 'f1');
      const play = k => { for (let i = 0; i < k && S.round < seasonRounds(S); i++) { const ci = S.cal[S.round], R = runRace2(S, ci, qualiGrid2(S, ci), {}); let fl = null; R.cars.forEach(f => { if (!f.dnf && f.best < 900 && (!fl || f.best < fl.best)) fl = f; }); R.fl = { di: fl.di, t: fl.best }; finishRace(S, { ci: R.ci, c: R.c, fl: R.fl, cls: R.cls.map(f => ({ car: { d: f.d, di: f.di, isP: f.isP, grid: f.grid, dnf: f.dnf }, pos: f.pos, dnf: !!f.dnf })) }, 4); } };
      play(99); endSeason(S); startNewSeason(S, S.drivers[S.pi].team, 1, null, {}); play(4);
      UI.screen = 'hub'; UI.tab = 'musim'; UI.nwN = 0; UI.nwF = 'all'; A['hub-section']({ v: 'news' }); render();
      const cards = () => document.querySelectorAll('.pn-feed > .pn-story, .pn-feed > .pn-bundle').length, total = pnGroups('all').length - 1;
      ck('news shows one page', cards() === Math.min(UI85.news, total), [cards(), total]);
      ck('a show-more button when there is more', total > UI85.news ? !!document.querySelector('[data-act="u85-news-more"]') : true);
      A['u85-news-more'](); ck('show more adds a page', cards() === Math.min(UI85.news + UI85.more, total), cards());
      A['nw-f']({ v: 'all' }); ck('a filter starts from the top', cards() === Math.min(UI85.news, total), cards());
      A['hub-section']({ v: 'calendar' }); render();
      ck('the next race comes first', !!document.querySelector('.u85-next') && document.querySelector('.u85-next').textContent.includes(circuitFor(S, S.cal[S.round]).name));
      ck('races still to come are rows', document.querySelectorAll('.u85-list:not(details) .u85-row').length === seasonRounds(S) - S.round - 1);
      ck('finished races show your result', document.querySelectorAll('details.u85-list .u85-row').length === S.round && /P\d|DNF|BAN/.test(document.querySelector('details.u85-list').textContent));
      ck('the page has no horizontal scroll', document.documentElement.scrollWidth <= innerWidth + 1);
      return rows;
    });
    for (const r of rows) console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d)));
    assert.deepEqual(rows.filter(r => !r.p).map(r => r.n), []);
    console.log('ERRS', errors); assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
