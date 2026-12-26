require('./oldpages');
/* 2.64.0: the Hall of Fame book, one HTML file (src/hof160.js). */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage({ viewport: { width: 390, height: 844 } }); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready);
    const r = await pg.evaluate(() => {
      const o = {};
      seedRnd(160); S = newProCareer('QA Hof', 'pace', 7, 'f1'); closeModal(); S.lead.from = Math.min(S.lead.from, S.season);
      while (S.round < seasonRounds(S)) sitRace(S);
      const N = S.season; endSeason(S);
      /* the grid's people are stored with the season */
      const e = (S.arcv || []).filter(x => x.s === N)[0];
      o.snap = !!(e && e.st && e.st.length === S.teams.length && e.st.every(x => x.tp && x.td && x.eng && x.sh));
      const wt = e && S.teams.filter(t => t.short === (e.d[0] || {}).tm)[0];
      o.champTP = wt && wt.dev.tp ? wt.dev.tp.name : null;
      /* the book */
      const h = hofHTML(S);
      o.doc = /^<!doctype html>/.test(h) && /<\/html>$/.test(h) && h.indexOf('QA Hof') > 0 && h.indexOf(e.ch) > 0 && !!o.champTP && h.indexOf(o.champTP) > 0;
      o.clean = !/undefined|NaN|\[object/.test(h);
      o.sections = /The driver/.test(h) && /World champions/.test(h) && /Records/.test(h) && /Technical director/.test(h);
      /* without the stored snapshot: rebuilt from the job records; a retired person fills his last team's earlier seasons */
      const st = e.st; delete e.st;
      const M = hofStaff(S); o.rebuilt = S.teams.every(t => M['tp|' + N + '|' + t.id] && M['tp|' + N + '|' + t.id].n === t.dev.tp.name);
      o.noEngine = !M['eng|' + N + '|0']; e.st = st;
      const P = leadPool(S); P.ret = (P.ret || []).concat([{ n: 'Old Hand', k: 'td', nat: 'GB', age: 66, s: N - 1, r: 60, t: 3, why: 'retires' }]);
      const sv = S.lead.from; S.lead.from = N - 3; const M2 = hofStaff(S); S.lead.from = sv;
      o.guess = M2['td|' + (N - 2) + '|3'] && M2['td|' + (N - 2) + '|3'].guess && M2['td|' + (N - 2) + '|3'].n === 'Old Hand' && M2['td|' + N + '|3'].n !== 'Old Hand';
      P.ret.pop();
      /* the button on the archive page saves a file */
      let got = null; const d0 = sfDownload; sfDownload = (b, n) => { got = { n, t: b.type, sz: b.size }; };
      UI.screen = 'hub'; UI.tab = 'musim'; UI.musimView = 'archive'; render();
      const btn = document.querySelector('#app [data-act="hof-export"]'); o.btn = !!btn;
      A['hof-export']();
      const ta = document.querySelector('#modal #exp'), pb = document.querySelector('#modal #hof-page');
      o.pack = !!ta && /^GRID TO GLORY · HALL OF FAME/.test(ta.value) && /## WORLD CHAMPIONS/.test(ta.value) && /principal /.test(ta.value) && !/undefined|NaN|\[object/.test(ta.value) && pb && !pb.hidden;
      A['sp-dl'](); o.txt = got && /^grid-to-glory-hall-of-fame-qa-hof-S\d+\.txt$/.test(got.n);
      A['hof-page'](); sfDownload = d0;
      o.file = got && /^grid-to-glory-hall-of-fame-qa-hof-S\d+\.html$/.test(got.n) && got.t === 'text/html' && got.sz > 5000; o.got = got;
      A['sp-scope']({ v: 'latest' }); o.hideBtn = document.querySelector('#modal #hof-page').hidden && !/HALL OF FAME/.test(document.querySelector('#modal #exp').value); closeModal();
      /* a rules-change report names a principal seen nowhere else: placed around it at that team, marked */
      const keepRP = S.regReports; S.regReports = [{ season: N - 2, teams: [{ id: 5, pp: { tp: 'Report Person', tpr: 77 } }] }];
      const svF = S.lead.from; S.lead.from = N - 4; const M3 = hofStaff(S); S.lead.from = svF; S.regReports = keepRP;
      o.report = M3['tp|' + (N - 2) + '|5'].n === 'Report Person' && !M3['tp|' + (N - 2) + '|5'].guess && M3['tp|' + (N - 4) + '|5'].guess && M3['tp|' + (N - 1) + '|5'].n === 'Report Person' && M3['tp|' + N + '|5'].n !== 'Report Person';
      /* the spectator Years tab and the manager career */
      startNewSeason(S, S.drivers[S.pi].team, 1, null, {}); while (S.round < seasonRounds(S)) sitRace(S);
      mgrEnter(S); o.years = /hof-export/.test(spcTabYears());
      endSeason(S); startNewSeason(S, null, null); while (S.round < seasonRounds(S)) mgrRace(S); const N2 = S.season; endSeason(S);
      const e2 = (S.arcv || []).filter(x => x.s === N2)[0]; o.mgrSnap = !!(e2 && e2.st && e2.st.length === S.teams.length);
      const h2 = hofHTML(S); o.mgrBook = /The pit wall/.test(h2) && !/undefined|NaN|\[object/.test(h2);
      const RT = (leadPool(S).ret || []).filter(x => x.s > N && x.n !== 'Old Hand'); o.retH = RT.every(x => Array.isArray(x.h)); o.retN = RT.length;
      HOF.off = true; o.off = hofButton() === ''; HOF.off = false;
      return o;
    });
    ck('every finished season stores the grid\'s principals, directors and engines', r.snap, r);
    ck('the book is one HTML page with your career, the champions and their principal, the records', r.doc && r.sections && r.clean, r);
    ck('older seasons are rebuilt from job records; engines only when recorded', r.rebuilt && r.noEngine, r);
    ck('a retired person is placed at his last team before he retired, marked', r.guess, r);
    ck('archive button opens the Hall of Fame story pack: copy, .txt, or save as page (.html)', r.btn && r.pack && r.txt && r.file && r.hideBtn, r);
    ck('a principal named only in a rules-change report is placed around it, marked', r.report, r);
    ck('the spectator Years tab has the button; the manager career is stored and in the book', r.years && r.mgrSnap && r.mgrBook, r);
    ck('staff who retire keep their job record', r.retH, r);
    ck('off switch', r.off, r);
  } catch (e) { errors.push(e.message); }
  finally { await browser.close(); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors));
})();
