/* Team principal sack in the winter market (2.61, sk157.js). The market used to run before the development winter's sack rule,
   so a "sacked" principal stayed a season (or the man just hired was flagged). Checks: a team far below its target with the
   sack certain loses its principal in that winter and has a new one for the new season, with the news; nobody is left flagged;
   the development winter no longer runs its own sack; a principal flagged by an old save at round 0 is replaced on load, and
   his stale interview goes; SK2.off brings the old order back (still flagged after the winter). */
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
      seedRnd(41); const G0 = newProCareer('Sk Two', 'pace', 7, 'f1'); ensureDev(G0);
      ck('a new Pro career has Leadership (the market hires principals)', leadOn(G0, G0.season + 1));
      const snap = JSON.stringify(G0), sack0 = DEV.sack;
      /* the season is over; team 2 finished last against a target of P1 */
      const endOf = G => { G.round = seasonRounds(G); G.teams.forEach((t, i) => { t.pts = 300 - i * 20; }); const v = G.teams.find(t => t.id !== G.drivers[G.pi].team && t.id !== 0); v.pts = 0; v.dev.target = 1; return v; };
      const run = off => { SK2.off = off; DEV.sack = 1; S = JSON.parse(snap); const v = endOf(S), old = v.dev.tp.name; seedRnd(7);
        try { startNewSeason(S, null, null); } finally { DEV.sack = sack0; SK2.off = false; }
        const t = S.teams[v.id]; return { old, now: t.dev.tp.name, flag: !!t.dev.tp._fire, flagged: S.teams.filter(x => x.dev.tp._fire && !x.dev.tp.me).length,
          sack: S.news.filter(n => n.k === 'sack' && n.t === v.id && n.s === S.season).length, appoint: S.news.filter(n => n.t === v.id && /appoint/.test(n.head || '')).length, season: S.season }; };
      const a = run(false);
      ck('the sacked principal is gone the same winter, a new one takes over', a.now !== a.old && !a.flag, a);
      ck('the news says he was let go and who replaces him', a.sack === 1 && a.appoint === 1, a);
      ck('nobody is left flagged for next winter', a.flagged === 0, a);
      const b = run(true);
      ck('SK2.off: the old order (he stays, flagged for a year later)', b.flag && b.now === b.old || b.flagged > 0, b);
      { SK2.off = false; S = JSON.parse(snap); S.round = seasonRounds(S); ck('the development winter leaves the sack to the market', sk2Skip(S)); }
      /* an old save at round 0 with a flagged principal */
      { const G = JSON.parse(snap); const t = G.teams.find(x => x.id !== G.drivers[G.pi].team), old = t.dev.tp.name; t.dev.tp._fire = 1;
        G.news = G.news || []; G.news.unshift({ k: 'tp', t: t.id, n: old, x: 3, am: 2, s: G.season, r: 0, id: 9e6 });
        const H = migrate(G), u = H.teams[t.id];
        ck('an old save at round 0: the flagged principal is replaced on load', u.dev.tp.name !== old && !u.dev.tp._fire, { old, now: u.dev.tp.name });
        ck('his stale season interview is removed', !H.news.some(n => n.k === 'tp' && n.t === t.id && n.n === old));
        ck('he is a free agent, marked as fired', leadPool(H).tp.some(q => q.name === old && q.fired === H.season)); }
      { const G = JSON.parse(snap); G.round = 3; const t = G.teams.find(x => x.id !== G.drivers[G.pi].team), old = t.dev.tp.name; t.dev.tp._fire = 1;
        const H = migrate(G); ck('mid-season saves are left alone (the market handles it at the end of the season)', H.teams[t.id].dev.tp.name === old && H.teams[t.id].dev.tp._fire); }
      return rows;
    });
    rows.push({ n: 'no page errors', p: errors.length === 0, d: errors });
    let pass = 0; rows.forEach(r => { if (r.p) pass++; console.log((r.p ? '  ok   ' : '  FAIL ') + r.n + (r.p ? '' : '  ' + JSON.stringify(r.d))); });
    console.log('RESULT ' + pass + '/' + rows.length);
    assert(pass === rows.length, 'principal sack checks failed');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
