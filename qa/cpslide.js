require('./oldpages');
/* 2.19.1: the car pace ladder is a slider: Pace, Aero, Engine, Chassis, Reliability; tabs jump, a swipe moves the tab; no sideways page scroll. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage({ viewport: { width: 390, height: 900 } }); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready);
    const r = await pg.evaluate(() => {
      seedRnd(12); S = newProCareer('QA', 'pace', 7, 'f1'); closeModal(); UI.screen = 'hub'; UI.tab = 'team'; render();
      const card = document.querySelector('.cp-card'), t = S.teams[S.drivers[S.pi].team];
      const tabs = [...card.querySelectorAll('.cp-tab')].map(b => b.dataset.v), slides = [...card.querySelectorAll('.cp-slide')].map(s => s.dataset.k);
      const val = (x, k) => k === 'rel' && typeof relEff === 'function' ? relEff(S, x) : x.car[k];   /* 2.62: the reliability tab ranks the race number (rel158) */
      const rank = k => { const L = S.teams.slice().sort((a, b) => val(b, k) - val(a, k)); return L.indexOf(t) + 1; };
      const tabPos = k => +card.querySelector('.cp-tab[data-v="' + k + '"] em').textContent.replace('#', '');
      const sl = k => [...card.querySelectorAll('.cp-slide[data-k="' + k + '"] .cp-row b')].map(b => +b.textContent);
      return { tabs, slides, ranks: ['aero', 'engine', 'chassis', 'rel'].every(k => tabPos(k) === rank(k)), pace: tabPos('pace') === teamPaceRank(S, t.id),
        sorted: ['aero', 'engine', 'chassis', 'rel'].every(k => { const v = sl(k); return v.length === S.teams.length && v.every((x, i) => !i || v[i - 1] >= x); }),
        you: ['aero', 'engine', 'chassis', 'rel'].every(k => card.querySelector('.cp-slide[data-k="' + k + '"] .cp-row.on')) };
    });
    ck('five slides with tabs: pace, aero, engine, chassis, reliability', JSON.stringify(r.tabs) === '["pace","aero","engine","chassis","rel"]' && JSON.stringify(r.slides) === JSON.stringify(r.tabs), r);
    ck('each tab shows your rank for that part; each slide is sorted and marks your car', r.ranks && r.pace && r.sorted && r.you, r);
    await pg.evaluate(() => { S.settings.style = S.settings.style || 'casual'; S.settings.tips = false; closeModal(); });
    await pg.click('.cp-tab[data-v=chassis]'); await pg.waitForTimeout(700);
    const a = await pg.evaluate(() => { const tr = document.querySelector('.cp-track'); return { i: Math.round(tr.scrollLeft / tr.clientWidth), on: document.querySelector('.cp-tab.on').dataset.v }; });
    ck('a tab moves the slider to its part', a.i === 3 && a.on === 'chassis', a);
    await pg.evaluate(() => { const tr = document.querySelector('.cp-track'); tr.scrollLeft = tr.clientWidth; }); await pg.waitForTimeout(400);
    const b = await pg.evaluate(() => document.querySelector('.cp-tab.on').dataset.v);
    ck('a swipe lights the matching tab', b === 'aero', b);
    const sx = [];
    for (const w of [360, 1280]) { await pg.setViewportSize({ width: w, height: 900 }); await pg.waitForTimeout(120); sx.push(await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)); }
    ck('no sideways page scroll at 360 and 1280 px', sx.every(Boolean), sx);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 600))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
