'use strict';
/* ===== 3.16.1: a manager career hears about a decided title too: on Home, in the news, in the story pack =====
   A save in the middle of a season catches up when it is loaded (3.18.1: the round comes from the results). */
function clinchMine(S) {   /* the titles of your team this season, for Home */
  var c = S && S.mgr && S.mgr.clinch, L = []; if (!c || c.s !== S.season || S.round >= seasonRounds(S)) return L; var left = function (x) { return x.late ? 'Nobody can catch you any more' : x.left === 1 ? 'With one race to go' : 'With ' + x.left + ' races to go'; };
  if (c.c && mgrTeam(S) && c.c.n === mgrTeam(S).name) L.push(['Your team is champion', left(c.c)]); if (c.d && c.d.my) L.push([c.d.n.split(' ').pop() + ' is world champion', left(c.d).replace('you', c.d.n.split(' ').pop())]); return L;
}
function clinchPill(S) { var L = clinchMine(S); return L.length ? '<div class="chp9"><s>' + p3Cup('gold') + '</s><span>' + L.map(function (x) { return '<b>' + esc(x[0]) + '</b>'; }).join('') + '<small>' + esc(L[0][1]) + '</small></span></div>' : ''; }
/* 3.18.1: the round a title was decided in, from the results of the season (S.rr), not from the day the game first looked. Null when the
   results do not add up to the table (then the old answer stays). */
function clinchWhen(S) {
  var n = seasonRounds(S), R = (S.rr || []).filter(function (x) { return x.s === S.season && (x.league || 'f1') === 'f1'; }).sort(function (a, b) { return a.r - b.r; }), D = {}, T = {}, out = {}, sort = function (a, b) { return b.pts - a.pts || b.wins - a.wins; };
  if (!R.length || R.length !== S.round) return null; S.teams.forEach(function (t) { T[t.id] = { n: t.name, pts: 0, wins: 0 }; }); S.drivers.forEach(function (d) { D[d.uid] = { n: d.name, pts: 0, wins: 0 }; });
  R.forEach(function (x, i) {
    x.c.forEach(function (c) { var d = D[c[7]] || (D[c[7]] = { n: c[0], pts: 0, wins: 0 }), t = T[c[1]]; d.pts += c[3] || 0; if (t) t.pts += c[3] || 0; if (c[2] === 1) { d.wins++; if (t) t.wins++; } });
    [['d', D, CL.drv], ['c', T, CL.team]].forEach(function (q) { if (out[q[0]]) return; var L = Object.keys(q[1]).map(function (k) { return q[1][k]; }).sort(sort), left = n - i - 1; if (clinchDone(L, q[2], left)) out[q[0]] = { n: L[0].n, r: i + 1, left: left, by: L[0].pts - L[1].pts, pts: L[0].pts }; });
  });
  return S.teams.every(function (t) { return T[t.id].pts === t.pts; }) && S.drivers.every(function (d) { return D[d.uid].pts === d.pts; }) ? out : null;
}
function clinchFix(S) {
  var c = S && S.mgr && S.mgr.clinch, W; if (!c || c.s !== S.season || !c.d && !c.c) return false; W = clinchWhen(S); if (!W) return false; var ch = false;
  ['d', 'c'].forEach(function (k) {
    var x = c[k], w = W[k]; if (!x || !w || x.n !== w.n || x.r === w.r && !x.late) return; var old = x.r, sp = w.left === 1 ? ' race' : ' races'; x.r = w.r; x.left = w.left; x.by = w.by; if (k === 'd') x.pts = w.pts; delete x.late; ch = true;
    (S.news || []).forEach(function (q) { if (!q || q.s !== S.season || q.kick !== (k === 'd' ? 'CHAMPION' : 'CHAMPIONS') || q.r !== old || !w.left) return; q.r = w.r;
      var h = k === 'd' ? w.n + ' is F1 champion with ' + w.left + sp + ' to spare' : w.n + ' win the constructors’ title with ' + w.left + sp + ' to go', s = k === 'd' ? 'Nobody can catch ' + w.n.split(' ')[0] + ': a lead of ' + w.by + ' points with at most ' + CL.drv * w.left + ' left to win.' : 'A lead of ' + w.by + ' points that cannot be overturned.'; q.head = h; q.sub = s; if (q.story) { q.story.head = h; q.story.sub = s; } });
  }); return ch;
}
(function () {
  if (typeof finishRace === 'function') { var fr0 = finishRace; finishRace = function (S) { var r = fr0.apply(this, arguments); try { if (S && S.mgr && !S.worldAI) clinchFix(S); } catch (e) { } return r; }; }
  if (typeof migrate === 'function') { var m0 = migrate; migrate = function () {
    var g = m0.apply(this, arguments); try { if (g && g.mgr && mgrOn(g) && leagueOf(g) === 'f1') { var c = g.mgr.clinch; if (g.round > 0 && g.round < seasonRounds(g) && !(c && c.s === g.season)) clinchCheck(g, 1); clinchFix(g); } } catch (e) { } return g;
  }; }
  if (typeof spManager === 'function') { var s0 = spManager; spManager = function (S) { var t = s0.apply(this, arguments), x = ''; try { x = clinchPackText(S); } catch (e) { } return x ? t + '\n' + x : t; }; }
})();
