/* ===== Takeovers: a looser rule (2.50.0) =====
   Before (tko82): bottom two of the constructors TKO.run (6) seasons IN A ROW. One P7 or P8 reset the count, so a team could
   be last 11 times in 16 seasons and never be sold (Alpenwerk in a real save: P10 P8 P7 P10 P10 P8 P10, S12-S18).
   Now: bottom three in TK2.need (6) of the last TK2.win (8) seasons since any earlier takeover of that team, with the least
   money or the weakest facilities (bottom TKO.low), as before, from season TKO.from; the worst candidate first (most seasons
   down, then the worse places). The sale itself (name, owner, staff, money) is tko82's, unchanged.
   Up to TK2.max (2) teams in the same winter when both qualify (F1 2005: Jordan, Minardi, Sauber and BAR all changed hands),
   and the grid-wide gap is TK2.gap (5) seasons, was TKO.gap 10.
   Sim, fresh careers 8 x 20 seasons, takeovers a career: old rule 0.5; 6/8 one at a time gap 10: 2.0; gap 5: 2.9; 6/8 two
   a winter gap 5: 4.5; 7/8 two a winter gap 5: 2.9 (this); gap 8: 2.75. Real F1 1999-2010 had about ten changes of owner.
   The S19 save: Ashgrove (8/8) and Alpenwerk (7/8) are both sold that winter in 3 of 3 seeds (with need 6).
   TK2.off restores the old rule. */
var TK2 = { v: 1, off: false, win: 8, need: 7, bot: 3, max: 2, gap: 5 };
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
    if (!tkoOn(S) || S.season < TKO.from || S.season < S.tko.from) return null;
    var open = S.season - (S.tko.last || -99) >= TK2.gap;
    var cash = S.teams.map(function (t) { return t.fin ? t.fin.cash : 0; }), fac = S.teams.map(function (t) { return t.fac ? t.fac.lvl : 3; });
    var low = function (a, i) { return a.filter(function (v) { return v < a[i]; }).length < TKO.low; };
    /* 2.52: a team whose investors walked away is for sale at once, gap or not (own148 sets t.tko.quit) */
    var D = S.teams.filter(function (t) { return t.tko && t.tko.quit && t.tko.quit <= S.season; }).map(function (t) { return { t: t, k: 99, sum: 0, why: 'its investors walked away' }; });
    var c = !open ? [] : S.teams.map(function (t, i) { if (D.some(function (d) { return d.t === t; })) return null; var q = tk2Count(S, t); return q.k >= TK2.need && (low(cash, i) || low(fac, i)) ? { t: t, k: q.k, sum: q.sum } : null; }).filter(Boolean);
    c.sort(function (a, b) { return b.k - a.k || b.sum - a.sum; });
    c = D.concat(c);
    if (!c.length) return null;
    c.forEach(function (x) { if (!x.why) x.why = x.k + ' of the last ' + TK2.win + ' seasons in the bottom three'; });
    S.tko.why = c[0].why;
    S.tko.pend2 = null;
    if (TK2.max > 1 && c[1]) { var t2 = c[1].t; S.tko.pend2 = { id: t2.id, s: S.season + 1, why: c[1].why }; if (t2.fac) t2.fac.push = Math.max(t2.fac.push || 0, TKO.fac[TKO.years - 1]); }
    /* a forced sale does not start the five-season gap for the normal ones */
    S.tko.lastPrev = S.tko.last; S.tko.distOnly = c.slice(0, TK2.max).every(function (x) { return x.k === 99; }) ? S.season + 1 : 0;
    return c[0].t;
  };
  /* the news line said "after 6 seasons in the bottom two" */
  if (typeof startNewSeason === 'function') {
    var s0 = startNewSeason;
    startNewSeason = function (S) {
      var r = s0.apply(this, arguments);
      try {
        /* the second team of the same winter: tko82 handles one pending sale, so apply this one after it */
        var p2 = S && S.tko && S.tko.pend2;
        if (!TK2.off && p2 && p2.s === S.season && tkoOn(S)) {
          S.tko.pend2 = null;
          var t2 = S.teams[p2.id], o2 = t2 ? tkoPickOwner(S, t2) : null;
          if (t2 && o2) { S.tko.pend = { id: t2.id, o: o2.sh, s: S.season }; tkoApply(S);
            (S.news || []).forEach(function (x) { if (x && x.kick === 'TAKEOVER' && x.t === t2.id && x.s === S.season && x.sub) x.sub = x.sub.replace('after ' + TKO.run + ' seasons in the bottom two', 'after ' + p2.why); }); }
        }
      } catch (e) { }
      try { if (S && S.tko && S.tko.distOnly === S.season) { S.tko.last = S.tko.lastPrev; S.tko.distOnly = 0; } } catch (e) { }
      try {
        if (!TK2.off && S && S.tko && S.tko.why && S.news) S.news.forEach(function (x) { if (x && x.kick === 'TAKEOVER' && x.s === S.season && x.sub) x.sub = x.sub.replace('after ' + TKO.run + ' seasons in the bottom two', 'after ' + S.tko.why); });
      } catch (e) { }
      return r;
    };
  }
})();
if (typeof tkoPackText === 'function') { (function () { var p0 = tkoPackText; tkoPackText = function (S) { var t = p0.apply(this, arguments); try {
  if (!TK2.off) t = t.replace(/Takeover rule: [^\n]*/, 'Takeover rule: a team in the bottom three of the constructors in ' + TK2.need + ' of the last ' + TK2.win + ' seasons, with the least money or facilities, or a team whose investors walked away, gets new owners (from S' + TKO.from + '; up to ' + TK2.max + ' teams in one winter, then none for ' + TK2.gap + ' seasons' + (S.tko && S.tko.last > 0 ? '; last in S' + (S.tko.last + 1) : '') + ').' + (function () { var c = S.teams.map(function (x) { var q = tk2Count(S, x); return q.k >= TK2.need - 2 ? x.short + ' ' + q.k + '/' + TK2.win : null; }).filter(Boolean); return c.length ? ' Bottom-three seasons now: ' + c.join(', ') + '.' : ''; })());
} catch (e) { } return t; }; })(); }
/* 2.51.0: a warning before the sale. With TK2.warn rounds or fewer left, a team that would qualify if the season ended now
   (this season's place from the constructors' table) gets a news item, once a season: "could be sold" when it still hangs on
   the final table, "up for sale" when this season no longer matters. The buyer is not named until the winter. */
TK2.warn = 4;
function tk2Watch(S) {
  if (TK2.off || !tkoOn(S) || S.season < TKO.from || S.season < S.tko.from) return [];
  var open = S.season - (S.tko.last || -99) >= TK2.gap;
  var n = S.teams.length, tab = teamStandings(S), cash = S.teams.map(function (t) { return t.fin ? t.fin.cash : 0; }), fac = S.teams.map(function (t) { return t.fac ? t.fac.lvl : 3; });
  var low = function (a, i) { return a.filter(function (v) { return v < a[i]; }).length < TKO.low; };
  var L = S.teams.filter(function (t) { return t.tko && t.tko.quit && t.tko.quit <= S.season; }).map(function (t) { return { t: t, k: 99, sure: true, dist: true }; });
  S.teams.forEach(function (t, i) {
    if (!open || L.some(function (x) { return x.t === t; }) || !(low(cash, i) || low(fac, i))) return;
    var past = tk2Count(S, t).k, pos = tab.indexOf(t) + 1, now = pos >= n - TK2.bot + 1 ? 1 : 0;   /* the season under way is not in t.sh yet */
    if (past + now >= TK2.need) L.push({ t: t, k: past + now, sure: past >= TK2.need, pos: pos });
  });
  L.sort(function (a, b) { return b.k - a.k; });
  return L.slice(0, TK2.max);
}
(function () {
  if (typeof finishRace !== 'function') return;
  var f0 = finishRace;
  finishRace = function (S) {
    var r = f0.apply(this, arguments);
    try {
      if (!TK2.off && S && S.tko && tkoOn(S) && typeof pushNews === 'function') {
        var left = seasonRounds(S) - S.round;
        if (left >= 0 && left <= TK2.warn) {
          var w = S.tko.warn && S.tko.warn.s === S.season ? S.tko.warn : (S.tko.warn = { s: S.season, ids: [] });
          tk2Watch(S).forEach(function (x) {
            if (w.ids.indexOf(x.t.id) >= 0) return; w.ids.push(x.t.id);
            var t = x.t, bot = n3(S);
            pushNews(S, { k: 'garage', kick: 'SALE TALK', t: t.id,
              head: x.sure ? t.name + ' is up for sale' : t.name + ' could be sold this winter',
              sub: x.dist ? t.name + '\'s investors walked away last winter. The team is on the market and a buyer is expected over the winter.' : t.name + ' has spent ' + (x.sure ? x.k : x.k - 1) + ' of the last ' + (x.sure ? TK2.win : TK2.win - 1) + ' seasons in the bottom three' + (x.sure ? '. The owners are talking to buyers; the deal is expected over the winter.' : ' and is P' + x.pos + ' now. Finish in the bottom three (P' + bot + ' or lower) and new owners take over in the winter.') });
          });
        }
      }
    } catch (e) { }
    return r;
  };
  function n3(S) { return S.teams.length - TK2.bot + 1; }
})();
