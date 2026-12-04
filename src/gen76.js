'use strict';
/* ===== Champions inspire the next generation (2.7.9) =====
   Before: a new junior's nationality came from fixed weights, so four titles for a Malaysian changed nothing (Malaysia: 0.4 of ~160).
   Now, as with Schumacher's Germany or Verstappen's Netherlands:
   - every F1 drivers' title adds GEN.per to the weight of the champion's nation for new juniors, from GEN.lag to GEN.span seasons
     after it (children need a few years in karting first), at most GEN.max for one nation, and never past GEN.share of all the
     weight (a big nation that already has many drivers gains little; a small one like Malaysia gains most): one nation never takes over;
   - every constructors' title in the last GEN.teamSpan seasons adds GEN.team to that team's chance of signing a new junior into its
     academy (at most GEN.teamMax), and GEN.starK times that for a junior of GEN.star potential or more: the best kids want the winning team.
   It changes who comes, not how good a generation is: potentials are drawn as before. */
var GEN = { off: false, per: 3, lag: 2, span: 11, max: 12, share: 0.1, team: 2, teamMax: 6, teamSpan: 5, star: 88, starK: 1.5 };
/* drivers' titles by season: [{ s, nat, name }] from everybody's F1 record (the player included) */
function genTitles(S) {
  var seen = {}, out = [];
  (S.drivers || []).concat(typeof worldPeople === 'function' ? worldPeople(S) : [], S.reserves || [], S.retired || [], S.bench ? [S.bench] : []).forEach(function (d) {
    if (!d || seen[d.uid]) return; seen[d.uid] = 1;
    (d.worldHistory || []).forEach(function (h) { if (h.league === 'f1' && h.pos === 1) out.push({ s: h.season, nat: d.nat, name: d.name }); });
  });
  return out;
}
/* the extra weight each nation gets this season */
function genBoost(S, N) {
  N = N == null ? S.season : N; var b = {};
  genTitles(S).forEach(function (x) { var age = N - x.s; if (age >= GEN.lag && age <= GEN.span) b[x.nat] = Math.min(GEN.max, (b[x.nat] || 0) + GEN.per); });
  return b;
}
function genTeamBoost(t, N) {
  var n = (t.sh || []).filter(function (h) { return h.pos === 1 && h.s != null && N - h.s >= 0 && N - h.s < GEN.teamSpan; }).length;
  return Math.min(GEN.teamMax, n * GEN.team);
}
(function () {
  if (typeof worldPickNation === 'function') {
    var p0 = worldPickNation;
    worldPickNation = function () {
      if (GEN.off || typeof S === 'undefined' || !S || S.mode !== 'pro') return p0.apply(this, arguments);
      var b = genBoost(S), base = WORLD_NATIONS.reduce(function (s0, x) { return s0 + x[1]; }, 0), cap = GEN.share * base, list = WORLD_NATIONS.map(function (x) { return [x[0], b[x[0]] ? Math.max(x[1], Math.min(x[1] + b[x[0]], cap)) : x[1]]; });
      Object.keys(b).forEach(function (k) { if (!list.some(function (x) { return x[0] === k; })) list.push([k, Math.min(b[k], cap)]); });   /* a champion from a nation not on the list */
      var total = list.reduce(function (s, x) { return s + x[1]; }, 0), r = rnd() * total;
      for (var i = 0; i < list.length; i++) { r -= list[i][1]; if (r <= 0) return list[i][0]; }
      return 'GB';
    };
  }
  if (typeof newJunior === 'function') {
    var j0 = newJunior;
    newJunior = function (S0) {
      var j = j0.apply(this, arguments);
      try {
        if (!GEN.off && S0 && S0.mode === 'pro' && j && j.acad != null && S0.teams) {
          var N = S0.season, k = j.pot >= GEN.star ? GEN.starK : 1, w = S0.teams.map(function (t) { return t.prestige + 2 + k * genTeamBoost(t, N); });
          if (w.some(function (x, i) { return x !== S0.teams[i].prestige + 2; })) {   /* a recent constructors' champion: the academy choice is made again with the pull */
            var tot = w.reduce(function (a, x) { return a + x; }, 0), r = rnd() * tot;
            for (var i = 0; i < w.length; i++) { r -= w[i]; if (r <= 0) { j.acad = i; break; } }
          }
        }
      } catch (e) { }
      return j;
    };
  }
})();
