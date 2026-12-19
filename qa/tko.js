/* Takeovers (2.10.0): a team six seasons in the bottom two with the least money gets new owners, a new name, people and money */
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
    const rows = await pg.evaluate(() => {
      const rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
      seedRnd(31); S = newProCareer('Tko', 'pace', 7, 'f1');
      ck('a new career has the takeover rule', S.tko && S.tko.from === S.season && tkoOn(S), S.tko);
      const mine = S.drivers[S.pi].team, T = S.teams.find(t => t.id !== mine && !(typeof herOf === 'function' && herOf(t))),   /* 2.63: heritage teams are rescued (qa/her.js) */ n = S.teams.length;
      S.season = 9; S.round = seasonRounds(S);
      S.teams.forEach((t, i) => { t.pts = t === T ? 0 : 100 + i * 10; t.wins = 0; t.sh = []; for (let s = 1; s <= 8; s++) t.sh.push({ s, pos: t === T ? n : 1 + (i % (n - 2)) }); if (t.fin) t.fin.cash = t === T ? -5 : 30; });
      ck('the bottom team for six seasons with the least money qualifies', (() => { T.sh.push({ s: 9, pos: n }); const c = tkoCandidate(S); T.sh.pop(); return c === T; })());
      const old = { name: T.name, short: T.short, pres: T.prestige, staff: T.dev.staff }, snap = JSON.stringify(S), S1 = S;
      /* the same winter without the takeover, for the prestige comparison */
      S = JSON.parse(snap); TKO.off = true; seedRnd(40); endSeason(S); startNewSeason(S, mine, 1, null, {}); const presNo = S.teams[T.id].prestige; TKO.off = false;
      S = S1; seedRnd(40); endSeason(S); startNewSeason(S, mine, 1, null, {});
      ck('the team has a new name, code and colour', T.name !== old.name && T.short !== old.short && T.was && T.was[0].short === old.short, { name: T.name, was: T.was });
      ck('the owners are recorded with money for five seasons (one paid)', T.tko && T.tko.left === TKO.years - 1 && T.fin.owner && T.fin.owner.v === (typeof OWN !== 'undefined' && !OWN.off && T.tko.kind !== 'maker' ? (T.tko.kind === 'fund' ? OWN.fundMoney : OWN.raceMoney)[T.tko.left] : TKO.money[TKO.years - 1]), T.tko);   /* own148: funds and racing outfits pay their own amounts */
      ck('prestige is higher than the same winter without new owners', T.prestige >= Math.min(PRES.hi, presNo + TKO.pres) - 0.01, { p: T.prestige, no: presNo });
      ck('director and principal at least the minimum', leadRating('td', T.dev.td) >= TKO.td - 1 && leadRating('tp', T.dev.tp.skill) >= TKO.tp - 1, [leadRating('td', T.dev.td), leadRating('tp', T.dev.tp.skill)]);
      ck('a TAKEOVER news item', (S.news || []).some(x => x.kick === 'TAKEOVER' && x.t === T.id));
      ck('the old code still finds the team (history)', tkoTeamBy(S, old.short) === T);
      ck('no second takeover within ten seasons', (() => { S.tko.chk = null; return tkoCandidate(S) === null; })());
      ck('the story pack lists owners and the former name', /## OWNERS AND FACTORIES[\s\S]*Formerly/.test(storyPackText('season')));
      ck('the team profile shows the former name', /Formerly/.test(facPanelHTML(T, 'f1')));
      seedRnd(32); const G = newProCareer('Old', 'pace', 7, 'f1'); delete G.tko; G.round = 3; const r = migrate(JSON.parse(JSON.stringify(G)));
      ck('an older save mid-season gets the rule from the next season', r.tko && r.tko.from === r.season + 1, r.tko);
      TKO.off = true; ck('switched off', !tkoOn(S)); TKO.off = false;
      return rows;
    });
    for (const r of rows) console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d)));
    assert.deepEqual(rows.filter(r => !r.p).map(r => r.n), []);
    console.log('ERRS', errors); assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
