/* ===== Takeovers: a looser rule (2.50.0) =====
   Before (tko82): bottom two of the constructors TKO.run (6) seasons IN A ROW. One P7 or P8 reset the count, so a team could
   be last 11 times in 16 seasons and never be sold (Alpenwerk in a real save: P10 P8 P7 P10 P10 P8 P10, S12-S18).
   Now: bottom three in TK2.need (6) of the last TK2.win (8) seasons since any earlier takeover of that team, with the least
   money or the weakest facilities (bottom TKO.low), as before. The rest of tko82 is unchanged: from season TKO.from, at most
   one takeover every TKO.gap seasons in the whole grid, the worst candidate first (most seasons down, then the worse last place).
   TK2.off restores the old rule. */
var TK2 = { v: 1, off: false, win: 8, need: 6, bot: 3 };
function tk2Count(S, t) {
  var n = S.teams.length, since = t.tko ? t.tko.s : 0, k = 0, last = null, sum = 0;
  for (var s = S.season - TK2.win + 1; s <= S.season; s++) {
    var r = (t.sh || []).filter(function (x) { return x.s === s; })[0];
    if (!r || s < since) continue;
    if (r.pos >= n - TK2.bot + 1) { k++; sum += r.pos; }
    if (s === S.season) last = r.pos;
  }
  return { k: k, last: last, sum: sum };
}
(function () {
  if (typeof tkoCandidate !== 'function') return;
  var c0 = tkoCandidate;
  tkoCandidate = function (S) {
    if (TK2.off) return c0.apply(this, arguments);
    if (!tkoOn(S) || S.season < TKO.from || S.season < S.tko.from || S.season - (S.tko.last || -99) < TKO.gap) return null;
    var cash = S.teams.map(function (t) { return t.fin ? t.fin.cash : 0; }), fac = S.teams.map(function (t) { return t.fac ? t.fac.lvl : 3; });
    var low = function (a, i) { return a.filter(function (v) { return v < a[i]; }).length < TKO.low; };
    var c = S.teams.map(function (t, i) { var q = tk2Count(S, t); return q.k >= TK2.need && (low(cash, i) || low(fac, i)) ? { t: t, k: q.k, sum: q.sum } : null; }).filter(Boolean);
    if (!c.length) return null;
    c.sort(function (a, b) { return b.k - a.k || b.sum - a.sum; });
    S.tko.why = c[0].k + ' of the last ' + TK2.win + ' seasons in the bottom three';
    return c[0].t;
  };
  /* the news line said "after 6 seasons in the bottom two" */
  if (typeof startNewSeason === 'function') {
    var s0 = startNewSeason;
    startNewSeason = function (S) {
      var r = s0.apply(this, arguments);
      try {
        if (!TK2.off && S && S.tko && S.tko.why && S.news) S.news.forEach(function (x) { if (x && x.kick === 'TAKEOVER' && x.s === S.season && x.sub) x.sub = x.sub.replace('after ' + TKO.run + ' seasons in the bottom two', 'after ' + S.tko.why); });
      } catch (e) { }
      return r;
    };
  }
})();
