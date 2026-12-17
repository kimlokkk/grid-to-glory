'use strict';
/* ===== 2.58.0: young talent, the team-mate duel measured against what was expected =====
   Before (yt113): every finish ahead of the team-mate scored +1 and every finish behind -1, whoever the team-mate was. Half of a young
   driver's season score is that duel, so a 24-year-old next to a 99-rated world champion lost 19 duels in 20, scored about -0.95 and
   lost a point of ceiling for doing what anybody would do (player, S21: "Ruben van Dam ... boleh mould tak budak ni?").
   Now each duel is scored against the chance the rating gap gives him: 2 x (won - expected), expected = 1 / (1 + e^(-gap / YT2.k)).
   Equal team-mates score as before (+1 / -1). Losing to a much better team-mate costs little, beating him pays a lot, and beating a
   much weaker one is worth little. k fitted on 2,767 AI team-mate duels (log loss): a 4-point gap wins about 58%, 8 points 66%.
   The news line still counts real finishes ahead (kept in slot 4). Gated by S.yt2: new careers at once, older saves from the
   next season (or this one, before its first race). */
var YT2 = { v: 1, off: false, k: 11.75 };
function yt2On(S) { return !!(!YT2.off && S && S.yt2 && S.yt2.v >= 1 && S.season >= S.yt2.from); }
function yt2Exp(d, m) {
  var r = typeof rating === 'function' ? rating : ovr;
  return 1 / (1 + Math.exp(-(r(d) - r(m)) / YT2.k));
}
/* 1 - 2 x expected, written as -tanh so the two team-mates' corrections are exact opposites (their duel counts mirror) */
function yt2Fix(d, m) { var r = typeof rating === 'function' ? rating : ovr; return -Math.tanh((r(d) - r(m)) / (2 * YT2.k)); }
function yt2Migrate(g, fresh) {
  if (!g || g.mode !== 'pro' || g.yt2) return g;
  g.yt2 = { v: YT2.v, from: fresh || (g.round || 0) === 0 ? (g.season || 1) : (g.season || 1) + 1 };
  return g;
}
(function () {
  /* after the old scoring has added +1 / -1, move each duel to its expected value: +1 - 2e when won, -1 - 2e + 2 when lost, so add 1 - 2e */
  if (typeof ytRace === 'function') { var r0 = ytRace; ytRace = function (S, R) {
    var out = r0.apply(this, arguments);
    try {
      if (!ytOn(S) || !R || !R.cls || (typeof leagueOf === 'function' && leagueOf(S) !== 'f1') || S.yt.s !== S.season) return out;
      var on = yt2On(S);
      var rows = R.cls.map(function (x) { return { d: S.drivers[x.car.di], x: x }; }).filter(function (r) { return r.d && r.d.team != null && r.d.team >= 0; });
      var byTeam = {}; rows.forEach(function (r) { (byTeam[r.d.team] = byTeam[r.d.team] || []).push(r); });
      rows.forEach(function (r) {
        var mate = (byTeam[r.d.team] || []).filter(function (o) { return o.d !== r.d; })[0], a = S.yt.d[ytKey(r.d)];
        if (!a || !mate || r.x.dnf || mate.x.dnf) return;
        a[4] = (a[4] || 0) + (r.x.pos < mate.x.pos ? 1 : -1);
        if (on) a[3] += yt2Fix(r.d, mate.d);
      });
    } catch (e) { }
    return out;
  }; }
  /* the news line counts real finishes ahead, not the weighted duel */
  if (typeof ytMateLine === 'function') { var l0 = ytMateLine; ytMateLine = function (S, d) {
    var a = S && S.yt && S.yt.d && S.yt.d[ytKey(d)];
    if (!a || a[4] == null) return l0.apply(this, arguments);
    if (a[2] < 4) return '';
    return 'finishing ahead of his team-mate ' + Math.round((a[2] + a[4]) / 2) + ' times in ' + a[2];
  }; }
  if (typeof newProCareer === 'function') { var n0 = newProCareer; newProCareer = function () { var g = n0.apply(this, arguments); try { yt2Migrate(g, true); } catch (e) { } return g; }; }
  if (typeof migrate === 'function') { var m0 = migrate; migrate = function () { var g = m0.apply(this, arguments); try { yt2Migrate(g); } catch (e) { } return g; }; }
})();
