'use strict';
/* ===== Young talent (2.21.0) =====
   Before: a new driver's ceiling was fixed at birth (72-94; only academy juniors could creep above), and in Pro the only
   reward for a season was +10% growth for a top-3 championship finish, which mostly paid the drivers in the fastest cars.
   Now (player: "reward driver ai yang muda kalau overperform kereta, ceiling naik"):
   1. Every F1 race scores each driver twice: against what his car usually gets (the same yardstick as the driver evaluation),
      and against his team-mate (ahead or behind, both cars at the flag). A season's score is the mean of the two.
   2. Young drivers (25 or under, before their peak) move their ceiling with that score: a great season up to +3, a bad one down to -2;
      at most +6 over a whole career, and never above 96 by results: a 96 prodigy beating his team-mate is expected, not a surprise
      (sim: Leo Castellani, pot 96, went to 99 and won ~1.5 more titles a career). 97-99 is only for the rare born talent.
   3. Growth also follows the score: beating the car speeds it (up to +8%), falling short slows it (down to -8%). The +10% for a
      top-3 championship finish stays (sim: without it the grid had a third fewer 92+ stars).
   4. A rare generational talent: about 1 new driver in 200 is born with a ceiling of 97-99 (Pro already makes 91-97 for 4%, patch31).
   Everything is decided by rules and fixed hashes, never by the game's dice, so it does not shift any other random event. */
var YT = { v: 1, off: false, minN: 8, age: 25, up: [[0.5, 3], [0.3, 2], [0.15, 1]], dn: [[-0.7, -2], [-0.45, -1]], cap: 99, life: 6, upTo: 96, grow: 0.2, growMin: 0.92, growMax: 1.08, gen: 0.005, genLo: 97, genHi: 99 };
function ytOn(S, yr) { return !!(!YT.off && S && S.mode === 'pro' && S.yt && S.yt.v >= 1 && (yr != null ? yr : S.season) >= S.yt.from && !S.worldAI); }
function ytMigrate(g, fresh) {
  if (!g || g.mode !== 'pro' || g.yt) return g;
  g.yt = { v: YT.v, from: fresh ? (g.season || 1) : (g.season || 1) + 1, s: null, d: {} };
  return g;
}
function ytKey(d) { return d.uid || d.name; }
/* one race: score every driver against his car and his team-mate */
function ytRace(S, R) {
  if (!ytOn(S) || !R || !R.cls || (typeof leagueOf === 'function' && leagueOf(S) !== 'f1')) return;
  if (S.yt.s !== S.season) { S.yt.s = S.season; S.yt.d = {}; }
  var rows = R.cls.map(function (x) { return { d: S.drivers[x.car.di], x: x }; }).filter(function (r) { return r.d && r.d.team != null && r.d.team >= 0; });
  var byTeam = {}; rows.forEach(function (r) { (byTeam[r.d.team] = byTeam[r.d.team] || []).push(r); });
  rows.forEach(function (r) {
    var d = r.d, x = r.x, k = ytKey(d), a = S.yt.d[k] || (S.yt.d[k] = [0, 0, 0, 0]);
    var exp = teamRank(S, d.team) * 1.4 + 1.7, car = x.dnf ? (/mechanical|engine|gearbox|hydraul|power/i.test(String(x.car.dnf || '')) ? null : -0.6) : clamp((exp - x.pos) / 6, -1, 1.5);
    if (car != null) { a[0]++; a[1] += car; }
    var mate = (byTeam[d.team] || []).filter(function (o) { return o.d !== d; })[0];
    if (mate && !x.dnf && !mate.x.dnf) { a[2]++; a[3] += x.pos < mate.x.pos ? 1 : -1; }
  });
}
/* the season's score: half against the car, half against the team-mate (null with too few races) */
function ytScore(S, d) {
  var a = S.yt && S.yt.d && S.yt.d[ytKey(d)]; if (!a || a[0] < YT.minN) return null;
  var car = a[1] / a[0], tm = a[2] >= YT.minN / 2 ? a[3] / a[2] : null;
  return tm == null ? car : 0.5 * clamp(car, -1, 1) + 0.5 * tm;
}
function ytYoung(d) { return d.age <= YT.age && d.age < (d.pk || 28); }
/* winter: the young driver's ceiling moves with the season (before he grows, so the new ceiling counts this winter) */
function ytCeiling(S, d) {
  if (!ytOn(S) || d.pot == null || !ytYoung(d)) return 0;
  var p = ytScore(S, d); if (p == null) return 0;
  var dv = 0; YT.up.forEach(function (u) { if (!dv && p >= u[0]) dv = u[1]; }); YT.dn.forEach(function (u) { if (!dv && p <= u[0]) dv = u[1]; });
  if (!dv) return 0;
  /* a ceiling can rise at most YT.life in a whole career, so one great young driver does not run away from the world */
  if (dv > 0) { var had = (d.ytLog || []).reduce(function (a, x) { return a + Math.max(0, x.dv); }, 0); dv = Math.min(dv, YT.life - had, YT.upTo - d.pot); if (dv <= 0) return 0; }
  var o = typeof rating === 'function' ? rating(d) : ovr(d), old = d.pot;
  d.pot = clamp(d.pot + dv, Math.max(50, Math.min(old, Math.round(o))), YT.cap);
  var got = d.pot - old; if (!got) return 0;
  d.ytLog = (d.ytLog || []).concat([{ s: S.season, p: Math.round(p * 100) / 100, dv: got, pot: d.pot }]).slice(-10);
  if (got >= 2 && typeof pushNews === 'function') {
    var t = S.teams[d.team];
    pushNews(S, { k: 'garage', kick: 'PADDOCK', t: t ? t.id : null, s: S.season + 1, r: 0, head: d.name + ' turns heads', sub: 'At ' + d.age + ', ' + d.name.split(' ').slice(-1)[0] + ' did more with the ' + (t ? t.short : '') + ' car than anyone expected' + (ytMateLine(S, d) ? ', ' + ytMateLine(S, d) : '') + '. Scouts now rate his ceiling higher.' });
  }
  return got;
}
function ytMateLine(S, d) { var a = S.yt.d[ytKey(d)]; if (!a || a[2] < 4) return ''; var w = Math.round((a[2] + a[3]) / 2); return 'finishing ahead of his team-mate ' + w + ' times in ' + a[2]; }
/* the growth multiplier that replaces the top-3 bonus */
function ytGrowMul(S, d) {
  var p = ytScore(S, d); if (p == null) return 1;
  return clamp(1 + YT.grow * p, YT.growMin, YT.growMax);
}
(function () {
  if (typeof newProCareer === 'function') { var np0 = newProCareer; newProCareer = function () { var g = np0.apply(this, arguments); try { ytMigrate(g, true); } catch (e) { } return g; }; }
  if (typeof migrate === 'function') { var m0 = migrate; migrate = function () { var g = m0.apply(this, arguments); try { ytMigrate(g, false); } catch (e) { } return g; }; }
  if (typeof finishRace === 'function') { var f0 = finishRace; finishRace = function (S, R) { try { ytRace(S, R); } catch (e) { } return f0.apply(this, arguments); }; }
  /* the rare generational talent: decided by a hash of the name, so the game's dice are not touched */
  if (typeof newJunior === 'function') { var nj0 = newJunior; newJunior = function () { var j = nj0.apply(this, arguments); try { if (ytOn(arguments[0]) && j && !(arguments[2] && arguments[2].pot) && hashS(j.name + '|ytgen|' + j.age) < YT.gen) { var np = Math.round(YT.genLo + hashS(j.name + '|ytpot') * (YT.genHi - YT.genLo)); if (np > j.pot) { j.pot = np; j.ytGen = 1; } } } catch (e) { } return j; }; }
})();
