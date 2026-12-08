/* New rules in the news (2.15.1): a save that switches gets one REGULATIONS story per new rule, once, in that season's news and story pack */
const { chromium } = require('playwright');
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
      const regs = g => (g.news || []).filter(n => n.story && n.story.kick === 'REGULATIONS' && n.s === g.season);
      seedRnd(11); S = newProCareer('Rules', 'pace', 7, 'f1'); facInit(S);
      ck('a new career starts under every rule and gets no announcement', regs(S).length === 0 && Object.keys(S.ruleNews).length === RULES_NEWS.length);
      /* a save from before 2.12, mid-season: nothing yet, the rules come next season */
      const strip = r => { const o = JSON.parse(JSON.stringify(S)); ['fac3', 'fac4', 'set91', 'ql92', 'eng93', 'heat95', 'brk', 'brkRank0', 'rdyn', 'ruleNews'].forEach(k => delete o[k]); o.news = []; o.round = r; return o; }, old = strip(5), old2 = strip(0);
      const g = migrate(old); ck('mid-season: no announcement yet', regs(g).length === 0 && g.heat95.from === g.season + 1);
      /* the same save at the start of a season: every rule (9 since 2.16.0), once */
      S = migrate(old2);
      const r1 = regs(S); ck('at the season the rules arrive, one REGULATIONS story per change', r1.length === RULES_NEWS.length, r1.map(n => n.story.head));
      ruleNews(S); S = migrate(JSON.parse(JSON.stringify(S))); ck('never twice', regs(S).length === RULES_NEWS.length, regs(S).length);
      ck('the stories say what changed', r1.some(n => /Engine heat/.test(n.story.head)) && r1.some(n => /battery against battery/i.test(n.story.head)) && r1.some(n => /manufacturers/i.test(n.story.head)));
      if (typeof mfrInit === 'function') mfrInit(S);
      const pack = storyPackText('season'); ck('the season\'s story pack carries them', (pack.match(/\[REGULATIONS\]/g) || []).length >= RULES_NEWS.length, pack.slice(pack.indexOf('NEWS'), pack.indexOf('NEWS') + 400));
      ck('the debut season\'s pack also states the heat rule', /Engine heat rule:/.test(pack));
      S.heat95.from = S.season - 1; ck('a later season\'s pack leaves the rule to the news it already had', !/Engine heat rule:/.test(storyPackText('season')));
      { const o3 = strip(0); S = migrate(o3); const o4 = JSON.parse(JSON.stringify(S)); o4.news = []; delete o4.ruleNews; o4.round = 4; S = migrate(o4);
        ck('a save that already played this season\'s first races still hears it, once', regs(S).length === RULES_NEWS.length && regs(S).every(n => n.r === 4), regs(S).map(n => n.r)); }
      /* rolling over into a switching season */
      seedRnd(12); S = newProCareer('Roll', 'pace', 7, 'f1'); facInit(S); delete S.ruleNews; S.heat95 = { from: S.season + 1 }; S.round = seasonRounds(S);
      let ok = true; try { startNewSeason(S, S.drivers[S.pi].team, 1); } catch (e) { ok = String(e); }
      ck('a save rolling into the season the rule arrives gets the story at round 0', ok === true && regs(S).some(n => /Engine heat/.test(n.story.head) && n.r === 0), { ok, h: regs(S).map(n => n.story.head) });
      return rows;
    });
    rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + String(JSON.stringify(r.d)).slice(0, 700))));
    console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
