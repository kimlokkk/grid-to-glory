/* ===== Team principal sack: decided in the winter market, not after it (2.61, sk157.js) =====
   With Leadership the winter runs the staff market (leadMarket, from drvNewSeason) BEFORE the development winter (devWinter).
   devWinter's sack rule only flagged the principal (tp._fire) and posted "X part ways with Y, the team will search for a
   successor in the winter market", but that market had already run: the principal stayed a whole season (often re-signed the
   same winter) and was let go a year late. Seen in S22: Lumiere "parted ways" with Stefan Gruber, who then gave the season
   interview as their principal.
   Now the same rule (final constructors' position against the target, DEV.sackGap, DEV.sack) runs at the start of the market,
   so the principal is released and replaced in that same market (the market's own fee, pool and "appoint" news). devWinter
   skips its sack in Leadership saves (sk2Skip). A save already carrying a flagged AI principal at round 0 is repaired on load:
   he is let go and the team appoints from the pool, as the market would have done. SK2.off = true restores the old order. */
var SK2 = { v: 1, off: false };
function sk2Skip(S) { return !SK2.off && typeof leadOn === 'function' && leadOn(S, S.season + 1); }
/* the market's principal hiring, for one or more open teams (same steps as leadMarket's principal section) */
function sk2Appoint(S, N, open, fired) {
  var pool = leadPool(S), used = {}, rankP = {};
  S.teams.forEach(function (t) { used[t.dev.tdp && t.dev.tdp.name] = 1; used[t.dev.tp && t.dev.tp.name] = 1; });
  pool.tp.concat(pool.td).forEach(function (q) { used[q.name] = 1; });
  S.teams.slice().sort(function (a, b) { return teamPower(b) - teamPower(a); }).forEach(function (t, i) { rankP[t.id] = i + 1; });
  var tpPool = pool.tp.map(function (q) { return { p: q, from: q.exTeam != null ? q.exTeam : -1 }; }); pool.tp = [];
  fired.forEach(function (f) { tpPool.push({ p: f.p, from: f.t.id }); });
  while (tpPool.length < Math.max(LEADP.pool.tp, Object.keys(open).length + 3)) tpPool.push({ p: leadNewPerson(S, 'tp', used, false), from: -1 });
  var got = {};
  leadFill(S, N, 'tp', tpPool, open, rankP).forEach(function (a) {
    var p = a.c.p, f = fired.filter(function (x) { return x.t === a.t; })[0];
    p.con = staffCon(S, p.skill, false); p.con.end = N + p.con.len - 1; a.t.dev.tp = p; leadHire(S, p, a.t, N, 'tp'); got[a.t.id] = p;
    pushNews(S, { k: 'garage', kick: 'GARAGE', t: a.t.id, s: N, r: 0, head: a.t.name + ' appoint ' + p.name + ' as team principal', sub: p.name + ' replaces ' + (f ? f.p.name : 'the old principal') + '.' + (typeof tpsNewsLine === 'function' ? tpsNewsLine(S, a.t, p, N) : '') });
    if (S.mkt && S.mkt.staff) S.mkt.staff.push({ k: 'tp', n: p.name, f: a.c.from === a.t.id ? -1 : a.c.from, t: a.t.id, old: f ? f.p.name : '' });
  });
  tpPool.forEach(function (c) { if (!c.done && c.p.status !== 'retired') { c.p.status = 'free'; pool.tp.push(c.p); } });
  return got;
}
/* load repair: an AI principal still flagged at round 0 was sacked by the old order after the market; finish it now */
function sk2Repair(g) {
  if (SK2.off || !g || g.mode !== 'pro' || g.round !== 0 || g.live || !g.teams || typeof leadOn !== 'function' || !leadOn(g, g.season)) return;
  var N = g.season, fired = [], open = {};
  g.teams.forEach(function (t) {
    var p = t.dev && t.dev.tp; if (!p || !p._fire || p.me) return;
    var fee = t.fin && p.con ? Math.round(LEADP.fireShare * p.con.pay * Math.max(0, p.con.end - N + 1) * 10) / 10 : 0;
    fired.push({ t: t, p: p, con: p.con, fee: fee }); open[t.id] = 1;
  });
  if (!fired.length) return;
  var S0 = typeof S !== 'undefined' ? S : null; S = g;
  try {
    fired.forEach(function (f) { delete f.p._fire; leadRelease(g, f.p, N, true); if (f.t.fin) f.t.fin.cash -= f.fee; if (g.mkt && g.mkt.staff) g.mkt.staff.push({ k: 'tpfire', n: f.p.name, t: f.t.id, fee: f.fee }); });
    var got = sk2Appoint(g, N, open, fired);
    fired.forEach(function (f) {
      if (got[f.t.id]) { g.news = (g.news || []).filter(function (n) { return !(n.k === 'tp' && n.t === f.t.id && n.s === N && n.n === f.p.name); }); return; }
      /* nobody would come: he stays, as before (the market lets him go next winter) */
      var pool = leadPool(g); pool.tp = pool.tp.filter(function (q) { return q !== f.p; });
      f.p.con = f.con; delete f.p.fired; f.p._fire = 1; leadHire(g, f.p, f.t, N, 'tp'); if (f.t.fin) f.t.fin.cash += f.fee;
    });
    if (typeof setTargets === 'function' && Object.keys(got).length) { var tg = {}; g.teams.forEach(function (t) { tg[t.id] = t.dev.target; }); setTargets(g); g.teams.forEach(function (t) { if (!got[t.id]) t.dev.target = tg[t.id]; }); }
  } finally { S = S0; }
}
(function () {
  /* the sack rule at the start of the winter market, on the final standings and the season's target */
  if (typeof leadMarket === 'function') {
    var l0 = leadMarket;
    leadMarket = function (S, N) {
      if (!SK2.off && leadOn(S, N) && typeof devRank === 'function') {
        var ranks = devRank(S);
        S.teams.forEach(function (t) {
          var p = t.dev && t.dev.tp; if (!p || p.me || p._fire) return;
          if (ranks[t.id] - t.dev.target >= DEV.sackGap && rnd() < DEV.sack) { p._fire = 1; pushNews(S, { k: 'sack', t: t.id, o: p.name, n: null, s: N, r: 0 }); }
        });
      }
      return l0.apply(this, arguments);
    };
  }
  if (typeof migrate === 'function') { var m0 = migrate; migrate = function (g) { var r = m0.apply(this, arguments); try { sk2Repair(r || g); } catch (e) { } return r; }; }
})();
