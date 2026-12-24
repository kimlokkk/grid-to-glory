/* 3.0-d1 (2.30.0): the principal's story (src/st122.js): story pack, legacy, Hall of Fame, season review. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage(); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready); await pg.evaluate(() => { P3.on = false; });   /* the older console: it stands in when the 3.0 screens cannot be used (qa/p3.js, qa/p3w.js test those) */
    const r = await pg.evaluate(() => {
      const o = {}; localStorage.removeItem(STP.key);
      seedRnd(4); S = mgrNewCareer('QA Story', 'eng'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]); const t = mgrTeam(S);
      const R = pwStart(S); let e, n = 0; while ((e = pwRun(R)).k !== 'end' && n++ < 300) { if (e.k === 'tyre') pwBox(R, e.f, 'H'); }
      pwFinish(S, R); o.pw = (S.mgr.pwLog || []).length === 1 && /boxed for H/.test(S.mgr.pwLog[0].t || '') || (S.mgr.pwLog || []).length === 0 && !R.pw.log.some(x => x.k === 'box');
      const pack = storyPackText('season'); o.pack = { me: pack.includes('## ME, THE TEAM PRINCIPAL') && !pack.includes('## MY DRIVER'), role: pack.includes('Team principal of ' + t.name), board: /The board: target P\d+/.test(pack), mastery: !/Your mastery here/.test(pack) };
      while (S.round < seasonRounds(S)) mgrRace(S); endSeason(S); startNewSeason(S, null, null);
      const rec = S.mgr.hist.filter(x => x.stage === 'tp').slice(-1)[0];
      o.rec = rec && Number.isFinite(rec.w) && Number.isFinite(rec.pd) && typeof rec.wdc === 'boolean';
      const L = stpLegacy(S); o.leg = L && L.seasons === 1 && L.teams[0] === t.short && L.score >= 2;
      o.news = S.news.some(x => x.kick === 'REVIEW' && x.head.includes(t.name));
      const h = stpHallRead(); o.hall = h.length === 1 && h[0].name === 'QA Story' && /Principals/.test(careerHallHTML([]));
      UI.screen = 'hub'; UI.mgrTab = 'board'; UI.mtab = 'fin'; render(); o.hub = /record as principal/i.test(document.querySelector('.app').innerText);
      return o;
    });
    ck('the story pack: the principal instead of the driver (role, board, no driver-only lines)', r.pack.me && r.pack.role && r.pack.board && r.pack.mastery, r.pack);
    ck('pit wall calls are kept for the story pack', r.pw, r);
    ck('the season record counts wins, podiums and a drivers\' title in the team\'s car', r.rec, r);
    ck('the legacy: seasons, teams, score', r.leg, r);
    ck('the winter: a season review in the news', r.news, r);
    ck('the Hall of Fame keeps principals beside drivers; the hub shows the record', r.hall && r.hub, r);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 500))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
