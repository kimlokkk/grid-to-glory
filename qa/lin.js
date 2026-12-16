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
      PD42.tab = 'overview'; const dz = pdTeamHTML({ league: 'f1', index: t.id }).replace(/<[^>]+>/g, ' ');
      ck('the team dossier shows the factory base, not "[object Object]" (2.56.1)', dz.includes(m.base) && !/object Object/.test(dz), dz.slice(0, 200));
      PD42.tab = 'history'; const dh = pdTeamHTML({ league: 'f1', index: t.id }).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
      ck('the dossier history counts the new name and shows Formerly', /0 Titles 2 Wins S\d+ Founded/.test(dh) && dh.includes('Formerly') && dh.includes(oldName), dh.slice(dh.indexOf('All-time'), dh.indexOf('All-time') + 300));
      const tg = tgHistory(t).replace(/<[^>]+>/g, ' ');
      ck('the trophy room shows the lineage', tg.includes(oldName) && !/object Object|NaN/.test(tg), tg.slice(0, 200));
      const hq = teamHQMeta(t);
      ck('the HQ header reads the factory base (a string)', typeof hq.base === 'string' && hq.base === m.base, hq);
      const op = OWN_PROF[t.short];
      ck('the profile tells who the new owner is (2.57)', op && txt.includes(op.hq) && txt.includes(String(op.est)) && txt.includes(op.bio), txt.slice(0, 400));
      ck('the takeover news says who they are', S.news.some(n => n.kick === 'TAKEOVER' && n.t === t.id && /Who they are: /.test(n.sub) && n.sub.includes(op.hq)), S.news.filter(n => n.kick === 'TAKEOVER').map(n => n.sub));
      ck('every takeover owner has a profile', TKO_OWNERS.every(o => OWN_PROF[o.sh] && OWN_PROF[o.sh].hq && OWN_PROF[o.sh].est && OWN_PROF[o.sh].bio && OWN_PROF[o.sh].why), TKO_OWNERS.filter(o => !OWN_PROF[o.sh]).map(o => o.sh));
      const pk = sprTeams(S);
      ck('the story pack names the lineage', pk.includes('formerly ' + oldName + ' (to S' + (N - 1) + ')'), pk.split('\n').slice(-3));
      ck('the story pack says who the owners are', /\nOwners:\n/.test(pk) && pk.includes(op.hq), pk.split('\n').slice(-3));
      ck('a team never sold is untouched', teamProfileHTML(other.id) === h0 && !h0.includes('Formerly'));
      return rows;
    });
    for (const r of out) console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d)));
    console.log('RESULT ' + out.filter(r => r.p).length + '/' + out.length);
    console.log('ERRS', errors); assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
