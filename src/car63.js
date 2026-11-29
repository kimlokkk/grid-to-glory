'use strict';
/* ===== Car performance: upgrade log, pace trend, the pace ladder in the broadcast style, Story pack lines (2.6.13) =====
   S.upg keeps every package of this season and the last one: [round, team, part, gain, flags] (w winter package, r rushed, b major, f failed),
   about 2 KB a season. S.paceS is each team's car pace (aero, engine, chassis) at the first race of the season, for the trend. */
function upgInit(S) { if (!S.upg || !S.upg.cur) S.upg = { cur: { s: S.season, L: [] }, prev: null }; if (S.upg.cur.s !== S.season && S.upg.cur.s < S.season) { S.upg.prev = S.upg.cur; S.upg.cur = { s: S.season, L: [] }; } return S.upg; }
function upgList(S, season) { var u = S.upg; if (!u) return []; if (u.cur && u.cur.s === season) return u.cur.L; if (u.prev && u.prev.s === season) return u.prev.L; return []; }
(function () {
  if (typeof devPackage !== 'function') return;
  var d0 = devPackage;
  devPackage = function (S, t, size, ranks, tops, log, opt) {
    var r = d0.apply(this, arguments);
    try {
      if (S && S.mode === 'pro' && !S.worldAI && r && t && !t.spec) {
        var winter = !!(opt && opt.winter), u = upgInit(S), season = winter ? S.season + 1 : S.season, row = [winter ? 0 : (S.round || 0) + 1, t.id, r.k, +r.g.toFixed(1), (winter ? 'w' : '') + (opt && opt.rush ? 'r' : '') + (opt && opt.big ? 'b' : '') + (r.g < 0 ? 'f' : '')];
        if (season === u.cur.s) u.cur.L.push(row);
        else if (season > u.cur.s) { u.prev = u.cur; u.cur = { s: season, L: [row] }; }
        if (u.cur.L.length > 400) u.cur.L = u.cur.L.slice(-400);
      }
    } catch (e) { }
    return r;
  };
})();
function paceSnap(S) { if (!S || S.mode !== 'pro' || !S.teams || S.teams[0].spec) return; if (S.paceS && S.paceS.s === S.season) return; S.paceS = { s: S.season, r: S.round || 0, p: S.teams.map(function (t) { return +teamPace(t).toFixed(2); }) }; }
(function () { if (typeof finishRace === 'function') { var f0 = finishRace; finishRace = function (S) { try { paceSnap(S); } catch (e) { } return f0.apply(this, arguments); }; } })();
function paceRankOf(list, i) { var v = list[i], n = 1; list.forEach(function (x) { if (x > v) n++; }); return n; }

/* ---------- the pace ladder, broadcast style ---------- */
tgPower = function (t) {
  var list = S.teams.slice().sort(function (a, b) { return teamPace(b) - teamPace(a); }), mine = teamPace(t), top = teamPace(list[0]), low = Math.min(50, teamPace(list[list.length - 1]) - 5);
  var snap = S.paceS && S.paceS.s === S.season ? S.paceS : null, my = list.indexOf(t) + 1;
  var rows = list.map(function (x, i) {
    var v = teamPace(x), d = v - mine, tr = '';
    if (snap) { var r0 = paceRankOf(snap.p, x.id), mv = r0 - (i + 1); tr = mv > 0 ? '<em class="cp-up">▲' + mv + '</em>' : mv < 0 ? '<em class="cp-dn">▼' + (-mv) + '</em>' : '<em class="cp-eq">–</em>'; }
    return '<div class="cp-row' + (x === t ? ' on' : '') + '" style="--c:' + x.color + '"><em class="cp-pos">' + (i + 1) + '</em><span class="cp-tm">' + esc(x.short) + '</span><span class="cp-bar"><i style="width:' + clamp((v - low) / (top - low) * 100, 4, 100) + '%"></i></span><b>' + v.toFixed(1) + '</b><span class="cp-d">' + (x === t ? 'YOU' : (d > 0 ? '+' : '') + d.toFixed(1)) + '</span>' + (snap ? tr : '') + '</div>';
  }).join('');
  var gain = snap ? +(mine - snap.p[t.id]).toFixed(1) : null;
  return '<section class="f1g cp-card tg-power" style="--tc:' + t.color + '"><header class="f1g-h"><span class="f1g-chip">PACE</span><div><small>Grid · aero, engine, chassis</small><h3>Car pace ladder</h3></div><span class="f1g-per"><b>#' + my + '</b><small>OF ' + list.length + '</small></span></header>' +
    '<div class="cp-rows' + (snap ? ' cp-trend' : '') + '">' + rows + '</div>' +
    '<p class="f1g-foot">Gap: each car against yours' + (snap ? ' · arrows: places gained or lost since round ' + (snap.r + 1) + ' · your car ' + (gain >= 0 ? '+' : '') + gain + ' since then' : '') + '</p>' +
    tgHelp('What is car pace?', '<p>The average of Aero, Engine and Chassis: how fast the car is. Reliability is shown on its own in the blueprint, because it decides how often the car breaks, not its speed.</p>') + '</section>';
};

/* ---------- Story pack ---------- */
var UPG_PN = { aero: 'aero', engine: 'engine', chassis: 'chassis', rel: 'reliability' };
function upgText(S, t, season) {
  var L = upgList(S, season).filter(function (x) { return x[1] === t.id; }); if (!L.length) return '';
  var ok = L.filter(function (x) { return x[3] >= 0; }), fail = L.length - ok.length, sum = ok.reduce(function (a, x) { return a + x[3]; }, 0);
  return 'Upgrades in S' + season + ' (' + L.length + ' packages, ' + fail + ' failed, +' + sum.toFixed(1) + ' total): ' + L.map(function (x) { return (x[0] ? 'R' + x[0] : 'winter') + ' ' + (x[3] >= 0 ? '+' + x[3] : x[3]) + ' ' + UPG_PN[x[2]] + (x[4].indexOf('b') >= 0 ? ' (major)' : x[4].indexOf('r') >= 0 ? ' (rushed)' : '') + (x[4].indexOf('f') >= 0 ? ' (failed)' : ''); }).join(', ');
}
function paceTrendText(S, t) {
  var s = S.paceS; if (!s || s.s !== S.season) return '';
  var now = S.teams.map(function (x) { return teamPace(x); }), r0 = paceRankOf(s.p, t.id), r1 = paceRankOf(now, t.id), d = now[t.id] - s.p[t.id];
  return 'Car pace trend: ' + s.p[t.id].toFixed(1) + ' (#' + r0 + ') at round ' + (s.r + 1) + ' → ' + now[t.id].toFixed(1) + ' (#' + r1 + ') now, ' + (d >= 0 ? '+' : '') + d.toFixed(1);
}
function myCarText(S) {
  var p = S.drivers[S.pi], t = S.teams[p.team]; if (!t || t.spec) return '';
  var n = S.teams.length, rk = function (k) { return 1 + S.teams.filter(function (x) { return x.car[k] > t.car[k]; }).length; };
  var parts = ['aero', 'engine', 'chassis', 'rel'].map(function (k) { return UPG_PN[k] + ' ' + Math.round(t.car[k]) + ' (#' + rk(k) + ')'; }).join(', ');
  var L = ['Your car: ' + t.name + ' · car pace ' + teamPace(t).toFixed(1) + ' (#' + teamPaceRank(S, t.id) + ' of ' + n + ') · ' + parts];
  var tr = paceTrendText(S, t); if (tr) L.push('  ' + tr);
  if (typeof atrOn === 'function' && atrOn(S)) L.push('  ' + atrPackLine(S, t));
  var u = upgText(S, t, S.season); if (u) L.push('  ' + u);
  return L.join('\n');
}
