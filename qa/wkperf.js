require('./oldpages');
/* Weekend responsiveness (2.16.2): renders during practice/qualifying/strategy do not write the save each time, results still save at
   once, a pause saves the rest, and the race view does not measure the train every frame. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [];
  try {
    const pg = await browser.newPage({ viewport: { width: 390, height: 844 } });
    pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForTimeout(500);
    const rows = await pg.evaluate(async () => {
      const rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
      seedRnd(5); S = newProCareer('Perf', 'pace', 7, 'f1'); S.settings = { style: 'casual', ask: false, mini: false, tips: false }; if (A['onb-style']) A['onb-style']({ v: 'casual' }); closeModal(); UI.screen = 'hub'; render();
      let n = 0; const s0 = save; save = function () { n++; return s0.apply(this, arguments); };
      A['wk-start'](); A['set-run'](); n = 0;
      for (let i = 0; i < 10; i++) A['set-mv']({ k: i % 2 ? 'b' : 'w', v: i < 5 ? 1 : -1 }); A['set-mv']({ k: 's', v: 1 });
      ck('eleven slider clicks in practice write the save at most once straight away', n <= 1, n);
      await new Promise(r => setTimeout(r, WKH.wait + 200));
      ck('and once more after a pause', n >= 1 && n <= 2 && S.wkHold && S.wkHold.wk.step === 'prac', n);
      A['set-go'](); n = 0; A['q-fin']();
      ck('a qualifying result saves at once (no re-roll by reload)', n >= 1 && S.wkHold && S.wkHold.wk.q && S.wkHold.wk.q.length > 0, n);
      A['q-next'](); n = 0; for (let i = 0; i < 8; i++) A['s-plan']({ v: String(i % 3) });
      ck('eight strategy clicks write the save at most twice straight away', n <= 2, n);
      A['s-go'](); stopRace && stopRace();
      const tr = document.getElementById('dtrk'); let reads = 0;
      if (tr) { const d = Object.getOwnPropertyDescriptor(Element.prototype, 'clientWidth'); Object.defineProperty(tr, 'clientWidth', { get() { reads++; return d.get.call(this); } });
        for (let i = 0; i < 30; i++) drawCars(RUN.R, 0.5); }
      ck('the race train measures its width once, not every frame', !!tr && reads <= 1, reads);
      save = s0; return rows;
    });
    rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + String(JSON.stringify(r.d)).slice(0, 400))));
    console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
