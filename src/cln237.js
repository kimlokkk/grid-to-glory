'use strict';
/* ===== 3.16.1: a manager career hears about a decided title too: on Home, in the news, in the story pack =====
   A save in the middle of a season catches up when it is loaded (the round is not known then, so no count of races). */
function clinchMine(S) {   /* the titles of your team this season, for Home */
  var c = S && S.mgr && S.mgr.clinch, L = []; if (!c || c.s !== S.season || S.round >= seasonRounds(S)) return L; var left = function (x) { return x.late ? 'Nobody can catch you any more' : x.left === 1 ? 'With one race to go' : 'With ' + x.left + ' races to go'; };
  if (c.c && mgrTeam(S) && c.c.n === mgrTeam(S).name) L.push(['Your team is champion', left(c.c)]); if (c.d && c.d.my) L.push([c.d.n.split(' ').pop() + ' is world champion', left(c.d).replace('you', c.d.n.split(' ').pop())]); return L;
}
function clinchPill(S) { var L = clinchMine(S); return L.length ? '<div class="chp9"><s>' + p3Cup('gold') + '</s><span>' + L.map(function (x) { return '<b>' + esc(x[0]) + '</b>'; }).join('') + '<small>' + esc(L[0][1]) + '</small></span></div>' : ''; }
(function () {
  if (typeof migrate === 'function') { var m0 = migrate; migrate = function () {
    var g = m0.apply(this, arguments); try { if (g && g.mgr && mgrOn(g) && leagueOf(g) === 'f1') { if (g.mgr.clFrom == null) g.mgr.clFrom = g.round > 0 ? g.season + 1 : g.season; var c = g.mgr.clinch; if (g.round > 0 && g.round < seasonRounds(g) && !(c && c.s === g.season)) clinchCheck(g, 1); } } catch (e) { } return g;
  }; }
  if (typeof spManager === 'function') { var s0 = spManager; spManager = function (S) { var t = s0.apply(this, arguments), x = ''; try { x = clinchPackText(S); } catch (e) { } return x ? t + '\n' + x : t; }; }
})();
