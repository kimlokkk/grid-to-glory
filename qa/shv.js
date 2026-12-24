/* 2.89.1 (src/shv192.js): no Shelve button while research runs, a shelved season reopened, the rank text */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    for (const w of [390, 1440]) {
      const pg = await browser.newPage({ viewport: { width: w, height: 844 } }); pg.on('pageerror', e => errors.push(e.message)); await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready); await pg.evaluate(() => { P3.on = false; }); /* the older console: it stands in when the 3.0 screens cannot be used (qa/p3.js, qa/p3w.js test those) */
      const r = await pg.evaluate(() => {
        const o = {}; seedRnd(7); S = mgrNewCareer('QA Shelve', 'eng'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]); while (S.round < 6) { mgrRace(S); closeModal(); }
        const t = offMyTeam(S), app = () => document.getElementById('app').innerHTML; UI.screen = 'hub'; UI.mtab = 'car'; render();
        o.rsh = rshOn(S); o.gone = !/mhq-shelve/.test(app()) && /data-act="off-rs"/.test(app());
        const G = uxRsGrid(S), me = rshEst(S, t); o.txt = G[0].t === t ? /most research banked/.test(app()) : app().includes(G[0].t.short + ' lead with ' + G[0].e.toFixed(3) + 's, ' + (G[0].e - me).toFixed(3) + 's more than you');
        o.wide = document.documentElement.scrollWidth <= window.innerWidth + 1;
        UI.mhqSure = true; A['mhq-shelve'](); o.act = !t.dev.banked; UI.mhqSure = false;
        SHV.on = false; render(); o.old = /mhq-shelve/.test(app()); SHV.on = true;
        const g = JSON.parse(JSON.stringify(S)); offMyTeam(g).dev.banked = true; S = migrate(g); const u = offMyTeam(S), p0 = rshState(S, u).pts; o.open = !u.dev.banked && S.mgr.off.rs === 'all'; mgrRace(S); closeModal(); o.runs = rshState(S, u).pts > p0; return o;
      });
      ck(w + ': button gone, the split stays', r.rsh && r.gone && r.wide, r); ck(w + ': the action does nothing', r.act, r); ck(w + ': the rank says the lead and the gap', r.txt, r); ck(w + ': switched off, the old button', r.old, r); ck(w + ': a shelved season runs again on All in', r.open && r.runs, r); await pg.close();
    }
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 700))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + Math.max(10, rows.length)); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
