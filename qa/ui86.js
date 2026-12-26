require('./oldpages');
/* UI audit phase 3 (2.10.6): Team HQ in four parts; every panel is on exactly one of them */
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
        seedRnd(71); S = newProCareer('Hq', 'pace', 7, 'f1'); UI.screen = 'hub'; UI.tab = 'team';
        const seen = {}, all = U86.map(x => x[2]).flat();
        U86.forEach(x => { UI.teamSub = x[0]; render();
          ck(x[1] + ': the tab bar marks it', document.querySelector('.u86-sub .on') && document.querySelector('.u86-sub .on').dataset.v === x[0]);
          ck(x[1] + ': no horizontal scroll', document.documentElement.scrollWidth <= innerWidth + 1);
          all.forEach(sel => { if (document.querySelector('.team-hq ' + sel)) (seen[sel] = seen[sel] || []).push(x[0]); });
        });
        ck('every panel shows on exactly one tab', all.every(sel => seen[sel] && seen[sel].length === 1), seen);
        ck('Overview comes first by default', (UI.teamSub = null, render(), document.querySelector('.u86-sub .on').dataset.v === 'overview'));
        A['u86-sub']({ v: 'people' }); ck('switching tabs works', UI.teamSub === 'people' && !!document.querySelector('.team-hq .team-bond'));
        return rows;
      });
      for (const r of rows) console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d)));
      assert.deepEqual(rows.filter(r => !r.p).map(r => r.n), []);
      await pg.close();
    }
    console.log('ERRS', errors); assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
