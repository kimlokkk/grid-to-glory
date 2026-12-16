/* Lineage (2.56, lin152.js): a bought team keeps its factory, not its records. Checks: the profile counts titles, wins and history only
   under the current name, Founded is the season the name began, the base stays, a Formerly card shows the old name with its own records
   (including the ones from before the career), the story pack names it, and a team never sold is untouched. */
const { chromium } = require('playwright');
const { assert } = require('./flow');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [];
  try {
    const pg = await browser.newPage({ viewport: { width: 390, height: 844 } });
    pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForTimeout(500);
    const out = await pg.evaluate(() => {
      const rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
      seedRnd(31); S = newProCareer('Lin', 'pace', 7, 'f1'); S.season = 5; tkoMigrate(S);
      const t = S.teams[8], m = TEAMS[8], oldName = t.name, N = S.season;
      t.sh = [{ s: N - 2, pos: 1, wins: 7, pods: 12, pts: 410 }, { s: N - 1, pos: 4, wins: 1, pods: 4, pts: 190 }];
      const other = S.teams[2], h0 = teamProfileHTML(other.id);
      S.tko.pend = { id: t.id, o: TKO_OWNERS[0].sh, s: N }; tkoApply(S);
      ck('the takeover renamed the team and kept the old name', t.name !== oldName && t.was && t.was[0].name === oldName && t.was[0].until === N - 1, t.was);
      t.sh.push({ s: N, pos: 3, wins: 2, pods: 6, pts: 250 });
      const h = teamProfileHTML(t.id), txt = h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
      const rec = /All-time record Titles (\S+) Wins (\S+) Founded (\S+)/.exec(txt) || [], tile = k => rec[{ Titles: 1, Wins: 2, Founded: 3 }[k]];
      ck('titles count only under the current name', tile('Titles') === '0', tile('Titles'));
      ck('wins count only under the current name', tile('Wins') === '2', tile('Wins'));
      ck('Founded is the season the name began', tile('Founded') === 'S' + N, tile('Founded'));
      ck('the factory base stays', m.base && txt.includes(m.base), m.base);
      const fi = txt.indexOf('Formerly'), card = fi >= 0 ? txt.slice(fi) : '';
      ck('a Formerly card names the old team', card.includes(oldName), card.slice(0, 200));
      const t0 = (m.titles || 0) + 1, w0 = (m.wins0 || 0) + 8;
      ck('the old name keeps its titles and wins, from before the career too', card.includes(t0 + ' title') && card.includes(w0 + ' win'), [t0, w0, card.slice(0, 200)]);
      ck('the old seasons sit under the old name, not in the new history', /S\d+ P1/.test(card) && !txt.slice(0, fi).includes('S' + (N - 2) + ' P1'), txt.slice(0, fi).slice(-200));
      ck('the profile still has its close button after the card', h.lastIndexOf('data-act="mclose"') > h.indexOf('Formerly'));
      const pk = sprTeams(S);
      ck('the story pack names the lineage', pk.includes('formerly ' + oldName + ' (to S' + (N - 1) + ')'), pk.split('\n').slice(-3));
      ck('a team never sold is untouched', teamProfileHTML(other.id) === h0 && !h0.includes('Formerly'));
      return rows;
    });
    for (const r of out) console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d)));
    console.log('RESULT ' + out.filter(r => r.p).length + '/' + out.length);
    console.log('ERRS', errors); assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
