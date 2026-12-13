/* 2.39.0: named parts in AI upgrade news (src/apn131.js): names only, the cars and the dice are unchanged. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage(); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready);
    const r = await pg.evaluate(() => {
      const run = (named) => {
        const keep = PRT; if (!named) PRT = undefined;
        try {
          seedRnd(21); S = newProCareer('Parts', 'pace', 7, 'f1'); const out = [];
          for (let i = 0; i < 14; i++) { out.push.apply(out, devRound(S) || []); S.round++; }
          const news = (S.news || []).filter(n => n.k === 'upg' || n.k === 'upgf' || n.k === 'rumour');
          return { cars: JSON.stringify(S.teams.map(t => t.car)), news: news.map(n => ({ k: n.k, pn: n.pn || null, p: n.p, text: (newsStory(n, S) || {}).head || '' })), mine: out, r: rnd() };
        } finally { PRT = keep; }
      };
      const a = run(true), b = run(false);
      const names = PRT.parts.map(x => x[1].toLowerCase()), cat = {}; PRT.parts.forEach(x => { cat[x[1].toLowerCase()] = x[2]; });
      return {
        same: a.cars === b.cars && a.r === b.r, n: a.news.length,
        named: a.news.length > 0 && a.news.every(n => n.pn && names.indexOf(n.pn) >= 0),
        match: a.news.every(n => cat[n.pn] === n.p),
        text: a.news.some(n => names.some(x => n.text.toLowerCase().includes(x))),
        old: b.news.every(n => !n.pn),
        mine: a.mine.filter(x => /^\+/.test(x)).every(x => /, new /.test(x)), mineN: a.mine.length, sample: a.news.slice(0, 3).map(n => n.text).concat(a.mine.slice(0, 2))
      };
    });
    ck('cars and dice identical with and without part names', r.same, r);
    ck('every AI upgrade, failure and rumour names a part', r.named, r);
    ck('the part belongs to the rating that moved', r.match, r);
    ck('the headline uses the part name', r.text, r.sample);
    ck('without the list the old words come back', r.old, r);
    ck('your own team\'s report names the part', r.mine, r);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 500))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
