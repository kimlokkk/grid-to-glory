require('./oldpages');
/* Annual awards (2.6.21): season counts (not career totals), team awards judged on the average car pace of the season,
   prizes granted once, the gala fits a phone, the Story pack lists the awards. */
const { chromium } = require('playwright');
const { assert } = require('./flow');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [];
  try {
    const pg = await browser.newPage({ viewport: { width: 390, height: 844 } });
    pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready);
    const rows = await pg.evaluate(() => {
      const rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
      const race = () => { const ci = S.cal[S.round], R = runRace2(S, ci, qualiGrid2(S, ci), {}); let fl = null; R.cars.forEach(f => { if (!f.dnf && f.best < 900 && (!fl || f.best < fl.best)) fl = f; }); R.fl = { di: fl.di, t: fl.best }; finishRace(S, { ci: R.ci, c: R.c, fl: R.fl, cls: R.cls.map(f => ({ car: { d: f.d, di: f.di, isP: f.isP, grid: f.grid, dnf: f.dnf }, pos: f.pos, dnf: !!f.dnf })) }, 4); };
      seedRnd(8); S = newProCareer('Aw', 'pace', 7, 'f1'); if (A['onb-style']) A['onb-style']({ v: 'casual' }); closeModal();
      for (let i = 0; i < seasonRounds(S); i++) race(); endSeason(S); startNewSeason(S, S.drivers[S.pi].team, 2);
      for (let i = 0; i < seasonRounds(S); i++) race();
      const st = Object.values(awStats(S)), n = seasonRounds(S);
      ck('season pole and fastest-lap counts add up to the races of this season', st.reduce((a, o) => a + o.poles, 0) === n && st.reduce((a, o) => a + o.fl, 0) === n);
      const po = awList(S).find(a => a.k === 'pole'), d = S.drivers.find(x => x.name === po.who);
      const fromRec = S.rr.filter(r => r.s === S.season && r.c.some(x => x[0] === d.name && x[4] === 1)).length;
      ck('the pole trophy counts this season\'s poles from the race records, not the career counter', +po.stat.split(' ')[0] === fromRec && d.poles >= fromRec, [d.poles, fromRec, po.stat]);
      ck('the average car pace rank is recorded every race', S.paceA && S.paceA.s === S.season && S.paceA.n === n);
      const t = S.teams[2], keep = S.paceA.sum.slice(); S.paceA.sum[t.id] = 9 * n;
      ck('a team judged on its average car, not its car at the end', Math.abs(awAvgPaceRank(S, t) - 9) < 1e-9);
      S.paceA.sum = keep;
      if (A['onb-style']) A['onb-style']({ v: 'casual' }); UI.screen = 'review'; render();
      const g = document.querySelector('.aw-gala');
      const rv = storyPackText('review'); ck('the Season review story pack stays reasonable (under 40K characters) and has every section', rv.length < 40000 && ['MY DRIVER', 'ANNUAL AWARDS', 'FINAL STANDINGS', 'THE SEASON, RACE BY RACE', 'THE TITLE FIGHT', 'TEAMS', 'HEADLINES'].every(k => rv.indexOf('## ' + k) >= 0) && (rv.match(/^R\d+ /gm) || []).length >= seasonRounds(S), [rv.length, storyPackText('season').length]);
      ck('the season review has a button for it', !!document.querySelector('[data-act="sp-open"][data-v="review"]'));
      ck('the gala is on the season review and fits a phone', g && g.scrollWidth <= g.clientWidth + 1 && document.documentElement.scrollWidth <= 391 && g.querySelectorAll('.aw-c').length >= 6);
      const list = awList(S), mine = list.filter(a => a.mine && ['wcc', 'giant', 'dev', 'under'].indexOf(a.k) < 0), f0 = progressionPlayer(S).mind.momentum, gk = list.find(a => a.k === 'giant'), gt = gk && S.teams.find(x => x.short === gk.team), p0 = gt && gt.prestige;
      ck('the Story pack lists the awards already at the season review, before the season closes', new RegExp('## ANNUAL AWARDS\\nAnnual awards S' + S.season + ' \\(prizes are given').test(storyPackText(S)));
      endSeason(S);
      ck('the awards are kept once for the season', S.awards.filter(a => a.s === S.season).length === 1);
      ck('your awards add momentum for next season (+3 each, at most +10)', !mine.length || Math.abs(progressionPlayer(S).mind.momentum - clamp(f0 + Math.min(10, 3 * mine.length), -20, 20)) < 1e-9, [mine.length, f0, progressionPlayer(S).mind.momentum]);
      const dv = gt && list.find(a => a.k === 'dev' && a.team === gt.short); ck('the Giant Killer gains prestige (plus the development award when the same team wins both; capped at the top)', !gt || Math.abs(gt.prestige - Math.min(PRES.hi, p0 + AWD.giant + (dv ? AWD.dev : 0))) < 1e-6, [gt && gt.short, p0, gt && gt.prestige, AWD.giant, !!dv]);
      const f1 = progressionPlayer(S).mind.momentum; awGrant(S); ck('granting again changes nothing', S.awards.filter(a => a.s === S.season).length === 1 && progressionPlayer(S).mind.momentum === f1);
      const w0 = S.awards[S.awards.length - 1].list.find(x => x.k === 'pole'), cab = awCabinet(w0.w, false);
      ck('the winner has the trophy in the cabinet', cab.some(o => o.k === 'pole' && o.s.indexOf(S.season) >= 0));
      const wc = S.awards[S.awards.length - 1].list.find(x => x.k === 'wcc'); ck('a team keeps its team trophies', awCabinet(wc.t, true).some(o => o.k === 'wcc'));
      startNewSeason(S, S.drivers[S.pi].team, 2); UI.screen = 'hub'; UI.tab = 'kerjaya'; render(); ck('the Career tab shows your annual awards', /Annual awards since season/.test(document.body.innerHTML));
      UI.tab = 'team'; render(); ck('the pit wall shows the technical director rating', /Technical director · /.test(document.body.innerHTML));
      const tp = trackProfileHTML(S.cal[0]); ck('the track profile bars have one colour per factor', ['wear', 'ot', 'eng', 'rain'].every(k => tp.indexOf('data-k="' + k + '"') >= 0));
      ck('the Story pack lists the annual awards', /## ANNUAL AWARDS/.test(storyPackText(S)));
      return rows;
    });
    for (const r of rows) console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d)));
    assert.deepEqual(rows.filter(r => !r.p).map(r => r.n), []);
    console.log('ERRS', errors); assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
