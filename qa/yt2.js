/* Young talent, the team-mate duel against expectation (2.58, yt154.js): each finish ahead of or behind the team-mate is scored
   against the chance the rating gap gives (2 x (won - expected)). Checks: the gate (new careers, old saves); equal team-mates score
   +1 / -1 as before; losing to a much better team-mate costs little and beating him pays a lot; the two team-mates' counts mirror;
   the news line still counts real finishes; a young driver who loses every duel to a 99-rated team-mate keeps his ceiling
   (the old rule took one point); YT2.off puts the old rule back. */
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
      seedRnd(31); S = newProCareer('Yt Two', 'pace', 7, 'f1'); const snap = JSON.stringify(S);
      ck('a new Pro career has the fair duel from its first season', S.yt2 && S.yt2.from === S.season && yt2On(S), S.yt2);
      { const g = JSON.parse(snap); delete g.yt2; g.round = 5; migrate(g); const h = JSON.parse(snap); delete h.yt2; h.round = 0; migrate(h);
        ck('an older save gets it next season, or this one before its first race', g.yt2 && g.yt2.from === g.season + 1 && h.yt2 && h.yt2.from === h.season, [g.yt2, h.yt2]); }
      /* two team-mates and a race with only them in it */
      const setR = (d, v) => ATTRS.concat(PROGRESSION.stats).forEach(k => { d[k] = v; });
      const pair = G => { const t = G.drivers[G.pi].team, o = G.drivers.filter(d => d.team !== t && d.team >= 0); const a = o[0], b = o.find(d => d.team === a.team && d !== a); return [a, b]; };
      const race = (G, first, second) => ytRace(G, { cls: [{ car: { di: first.id, dnf: null }, pos: 1, dnf: false }, { car: { di: second.id, dnf: null }, pos: 2, dnf: false }] });
      const fresh = () => { const G = JSON.parse(snap); S = G; G.yt.s = null; G.yt.d = {}; return G; };
      { const G = fresh(), [a, b] = pair(G); setR(a, 85); setR(b, 85); race(G, a, b);
        const A = G.yt.d[ytKey(a)], B = G.yt.d[ytKey(b)];
        ck('equal team-mates: +1 and -1, as before', Math.abs(A[3] - 1) < 1e-9 && Math.abs(B[3] + 1) < 1e-9 && A[4] === 1 && B[4] === -1, [A, B]); }
      { const G = fresh(), [a, b] = pair(G); setR(a, 99); setR(b, 80); race(G, a, b);
        const A = G.yt.d[ytKey(a)], B = G.yt.d[ytKey(b)];
        ck('losing to a much better team-mate costs little (between -1 and 0), beating a much weaker one pays little', B[3] > -0.5 && B[3] < 0 && A[3] > 0 && A[3] < 0.5, [A[3], B[3]]);
        race(G, b, a);
        const A2 = G.yt.d[ytKey(a)], B2 = G.yt.d[ytKey(b)];
        ck('the two team-mates\' duel counts mirror exactly', A2[2] === B2[2] && A2[3] === -B2[3] && A2[4] === -B2[4], [A2, B2]); }
      { const G = fresh(), [a, b] = pair(G); setR(a, 99); setR(b, 80); const B0 = (() => { race(G, a, b); return G.yt.d[ytKey(b)][3]; })(); race(G, b, a);
        ck('an upset win over the 99 is worth more than +1', G.yt.d[ytKey(b)][3] - B0 > 1.5, G.yt.d[ytKey(b)][3] - B0); }
      { const G = fresh(), [a, b] = pair(G); setR(a, 90); setR(b, 84); race(G, a, b); race(G, a, b); race(G, b, a); race(G, a, b);
        ck('the news line still counts real finishes ahead', ytMateLine(G, b) === 'finishing ahead of his team-mate 1 times in 4', ytMateLine(G, b)); }
      /* a young driver loses all 20 duels to a 99-rated team-mate; his car score is level (0) */
      const season = off => { YT2.off = off; const G = fresh(), [a, b] = pair(G); setR(a, 99); setR(b, 84); b.age = 22; b.pk = 28; b.pot = 88;
        for (let i = 0; i < 20; i++) race(G, a, b); const B = G.yt.d[ytKey(b)]; B[0] = 20; B[1] = 0;
        const sc = ytScore(G, b), got = ytCeiling(G, b); YT2.off = false; return { sc, got, pot: b.pot }; };
      const nw = season(false), old = season(true);
      ck('next to a 99: the young driver keeps his ceiling (score near 0)', nw.got === 0 && nw.pot === 88 && nw.sc > -0.3, nw);
      ck('YT2.off: the old rule takes a point (score -0.5)', old.got === -1 && Math.abs(old.sc + 0.5) < 1e-9, old);
      return rows;
    });
    for (const r of out) console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d)));
    console.log('RESULT ' + out.filter(r => r.p).length + '/' + out.length);
    console.log('ERRS', errors); assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
