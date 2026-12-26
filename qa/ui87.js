require('./oldpages');
/* UI audit phase 4 (2.10.7): Season nav slimmed, History folded into Records, free staff only in World > Staff */
const { chromium } = require('playwright');
const { assert } = require('./flow');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [];
  try {
    for (const W of [390, 1280]) {
      const pg = await browser.newPage({ viewport: { width: W, height: 844 } });
      pg.on('pageerror', e => errors.push(e.message));
      await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForTimeout(500);
      const rows = await pg.evaluate(() => {
        const rows = [], ck = (n, p, d) => rows.push({ n: innerWidth + ' ' + n, p: !!p, d });
        seedRnd(72); S = newProCareer('Rec', 'pace', 7, 'f1'); UI.screen = 'hub'; UI.tab = 'musim';
        const navs = () => [...document.querySelectorAll('.hub-sections')];
        const labels = () => [...document.querySelectorAll('.hub-sections .btn')].map(b => b.textContent);
        ['calendar', 'results', 'standings', 'news', 'world', 'archive'].forEach(v => {
          A['hub-section']({ v });
          ck(v + ': one nav bar', navs().length === 1, navs().length);
          ck(v + ': no History or Archive button, Records there', !labels().includes('History') && !labels().includes('Archive') && labels().includes('Records'), labels());
          ck(v + ': at most 7 buttons', labels().length <= 7, labels());
          ck(v + ': its button is on', document.querySelector('.hub-sections .on') && document.querySelector('.hub-sections .on').dataset.v === v);
          ck(v + ': no horizontal scroll', document.documentElement.scrollWidth <= innerWidth + 1);
        });
        A['hub-section']({ v: 'history' }); ck('an old History link opens Records', UI.musimView === 'archive' && !!document.querySelector('.ar47'));
        UI.musimView = 'history'; render(); ck('a save left on History opens Records', UI.musimView === 'archive' && !!document.querySelector('.ar47'));
        ck('no trophy cabinet in Season', !document.querySelector('.sh-cab'));
        S.hist = [{ season: 1, league: 'f1', team: 'AAA', pos: 1, pts: 400, wins: 9 }, { season: 2, league: 'f1', team: 'AAA', pos: 4, pts: 150, wins: 1 }];
        D3.on = false; UI.tab = 'kerjaya'; render();
        const ps = [...document.querySelectorAll('.cv-seasons .p')].map(x => x.textContent);
        ck('career rows show wins, newest first', ps[0] === '150 pts1 win' && ps[1] === '400 pts9 wins', ps);
        const fa = leadFreeAgentsHTML(S);
        S.mkt = { s: S.season, moves: [], staff: [], seen: false };
        const card = mktCard('');
        ck('silly season card has no free staff list', card.indexOf('Free technical directors</') < 0 && card.indexOf('Free principals') < 0, fa.length);
        ck('silly season card links to World > Staff when there are free staff', !fa || !S.world || card.indexOf('u87-staff') > 0);
        ck('the World staff list still has them', leadFreeAgentsHTML(S) === fa);
        A['u87-staff'](); ck('the link opens World > Staff', UI.musimView === 'world' && UI.pwKind === 'staff');
        return rows;
      });
      for (const r of rows) console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d)));
      assert.deepEqual(rows.filter(r => !r.p).map(r => r.n), []);
      await pg.close();
    }
    console.log('ERRS', errors); assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
