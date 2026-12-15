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
  var snap = S.paceS && S.paceS.s === S.season ? S.paceS : null, my = list.indexOf(t) + 1, ep = eraPts(S), el = eraLine(S);   /* 2.53: shown numbers carry the era (era149.js); bars, gaps and ranks stay raw */
  var rows = list.map(function (x, i) {
    var v = teamPace(x), d = v - mine, tr = '';
    if (snap) { var r0 = paceRankOf(snap.p, x.id), mv = r0 - (i + 1); tr = mv > 0 ? '<em class="cp-up">▲' + mv + '</em>' : mv < 0 ? '<em class="cp-dn">▼' + (-mv) + '</em>' : '<em class="cp-eq">–</em>'; }
    return '<div class="cp-row' + (x === t ? ' on' : '') + '" style="--c:' + x.color + '"><em class="cp-pos">' + (i + 1) + '</em><span class="cp-tm">' + esc(x.short) + '</span><span class="cp-bar"><i style="width:' + clamp((v - low) / (top - low) * 100, 4, 100) + '%"></i></span><b>' + (v + ep).toFixed(1) + '</b><span class="cp-d">' + (x === t ? 'YOU' : (d > 0 ? '+' : '') + d.toFixed(1)) + '</span>' + (snap ? tr : '') + '</div>';
  }).join('');
  var gain = snap ? +(mine - snap.p[t.id]).toFixed(1) : null;
  /* 2.19.1: a slider, one ladder per part (player's request: see the rank by component) */
  var part = function (k) {
    var L = S.teams.slice().sort(function (a, b) { return b.car[k] - a.car[k]; }), me = t.car[k], hi = L[0].car[k], lo = Math.min(50, L[L.length - 1].car[k] - 5), pos = L.indexOf(t) + 1;
    var R = L.map(function (x, i) { var v = x.car[k], d = v - me; return '<div class="cp-row' + (x === t ? ' on' : '') + '" style="--c:' + x.color + '"><em class="cp-pos">' + (i + 1) + '</em><span class="cp-tm">' + esc(x.short) + '</span><span class="cp-bar"><i style="width:' + clamp((v - lo) / Math.max(0.1, hi - lo) * 100, 4, 100) + '%"></i></span><b>' + eraShow(v, k).toFixed(1) + '</b><span class="cp-d">' + (x === t ? 'YOU' : (d > 0 ? '+' : '') + d.toFixed(1)) + '</span></div>'; }).join('');
    return { pos: pos, html: '<div class="cp-rows">' + R + '</div>' };
  };
  var PN = [['aero', 'Aero', 'wings and floor'], ['engine', 'Engine', 'power unit'], ['chassis', 'Chassis', 'suspension and balance'], ['rel', 'Reliability', 'finishing races, not speed']];
  var slides = [{ k: 'pace', n: 'Pace', pos: my, html: '<div class="cp-rows' + (snap ? ' cp-trend' : '') + '">' + rows + '</div>', foot: 'Gap: each car against yours' + (el ? ' · ' + el : '') + (snap ? ' · arrows: places gained or lost since round ' + (snap.r + 1) + ' · your car ' + (gain >= 0 ? '+' : '') + gain + ' since then' : '') }]
    .concat(PN.map(function (p) { var r = part(p[0]); return { k: p[0], n: p[1], pos: r.pos, html: r.html, foot: p[1] + ': ' + p[2] + ' · you are #' + r.pos + ' of ' + list.length }; }));
  return '<section class="f1g cp-card tg-power" style="--tc:' + t.color + '"><header class="f1g-h"><span class="f1g-chip">PACE</span><div><small>Grid · aero, engine, chassis</small><h3>Car pace ladder</h3></div><span class="f1g-per"><b>#' + my + '</b><small>OF ' + list.length + '</small></span></header>' +
    '<div class="cp-tabs" role="tablist">' + slides.map(function (x, i) { return '<button class="cp-tab' + (i ? '' : ' on') + '" data-act="cp-go" data-v="' + x.k + '" role="tab">' + x.n + ' <em>#' + x.pos + '</em></button>'; }).join('') + '</div>' +
    '<div class="cp-track">' + slides.map(function (x) { return '<div class="cp-slide" data-k="' + x.k + '">' + x.html + '<p class="f1g-foot">' + x.foot + '</p></div>'; }).join('') + '</div>' +
    tgHelp('What is car pace?', '<p>The average of Aero, Engine and Chassis: how fast the car is. The numbers also carry the era: every tenth of a second the whole grid finds over the winters adds 2.2 to every car, and new rules take it away again, so the number climbs through an era like the lap times do. Every car gets the same, so gaps and places do not change. Swipe or tap a tab to rank the grid by one part. Reliability is shown on its own (the last tab and the blueprint), because it decides how often the car breaks, not its speed.</p>') + '</section>';
};
(function () {
  if (typeof A === 'undefined' || typeof document === 'undefined') return;
  var show = function (card) { var tb = card.querySelector('.cp-tabs'), on = card.querySelector('.cp-tab.on'); if (tb && on) tb.scrollTo({ left: Math.max(0, on.offsetLeft - tb.offsetLeft - 16), behavior: 'smooth' }); };
  var mark = function (tr) { var w = tr.clientWidth || 1, i = Math.round(tr.scrollLeft / w), card = tr.closest('.cp-card'); if (!card) return; card.querySelectorAll('.cp-tab').forEach(function (b, k) { b.classList.toggle('on', k === i); }); show(card); };
  A['cp-go'] = function (d, el) {
    var card = (el && el.closest && el.closest('.cp-card')) || document.querySelector('.cp-card'); if (!card) return;
    var tr = card.querySelector('.cp-track'), sl = card.querySelector('.cp-slide[data-k="' + d.v + '"]'); if (!tr || !sl) return;
    tr.scrollTo({ left: sl.offsetLeft - tr.offsetLeft, behavior: 'smooth' });
    card.querySelectorAll('.cp-tab').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === d.v); }); show(card);
  };
  document.addEventListener('scroll', function (e) { var tr = e.target; if (tr && tr.classList && tr.classList.contains('cp-track')) { clearTimeout(tr._cpT); tr._cpT = setTimeout(function () { mark(tr); }, 80); } }, true);
})();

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
  var ep = eraPts(S); return 'Car pace trend: ' + (s.p[t.id] + ep).toFixed(1) + ' (#' + r0 + ') at round ' + (s.r + 1) + ' → ' + (now[t.id] + ep).toFixed(1) + ' (#' + r1 + ') now, ' + (d >= 0 ? '+' : '') + d.toFixed(1);
}
function myCarText(S) {
  var p = S.drivers[S.pi], t = S.teams[p.team]; if (!t || t.spec) return '';
  var n = S.teams.length, rk = function (k) { return 1 + S.teams.filter(function (x) { return x.car[k] > t.car[k]; }).length; };
  var parts = ['aero', 'engine', 'chassis', 'rel'].map(function (k) { return UPG_PN[k] + ' ' + Math.round(eraShow(t.car[k], k)) + ' (#' + rk(k) + ')'; }).join(', ');
  var L = ['Your car: ' + t.name + ' · car pace ' + eraPace(t).toFixed(1) + ' (#' + teamPaceRank(S, t.id) + ' of ' + n + ') · ' + parts];
  var tr = paceTrendText(S, t); if (tr) L.push('  ' + tr);
  if (typeof atrOn === 'function' && atrOn(S)) L.push('  ' + atrPackLine(S, t));
  var u = upgText(S, t, S.season); if (u) L.push('  ' + u);
  return L.join('\n');
}
