'use strict';
/* ===== 3.10.1 (thk228.js): your record at a track keeps every race =====
   Before: each circuit kept its last 25 seasons (th13.js), so from the 26th season on every race wiped the oldest one there and
   "Your record here", your wins and "most wins here" shrank by the week.
     1. th13.js now keeps TH_KEEP seasons.
     2. A save that already lost some gets them back once, on load: your finish comes from the season reports of the driver
        (evaluation.races, which holds every start with its circuit), the winner, pole and grid from the full results where the
        save still has them (S.rr and the races kept at retirement). What no record holds stays unknown; nothing is invented. */
function thkFix(g) {
  if (!g || g.thFix || g.mode !== 'pro' || !g.th) return 0; g.thFix = 1;
  var end = g.career9 && g.career9.retirement, p = end && end.driver || (typeof progressionPlayer === 'function' ? progressionPlayer(g) : null), n = 0, full = {}, team = {};
  var L = p && p.evaluation && p.evaluation.races; if (!L || !L.length) return 0;
  (g.teams || []).forEach(function (t) { team[t.id] = t; });
  (end && end.races || []).concat(g.rr || []).forEach(function (r) { full[(r.league || 'f1') + ':' + r.s + ':' + r.r] = r; });
  /* a retirement has no circuit in its report: the full result, else the circuit that round had the season before or after */
  var key = function (e, d) { return (e.league || 'f1') + ':' + (e.season + (d || 0)) + ':' + e.round; }, at = {}, used = {};
  L.forEach(function (e) { var ci = e.snapshot ? e.snapshot.ci : (full[key(e)] || {}).ci; if (ci != null && CIRCUITS[ci]) { at[key(e)] = ci; used[e.season + ':' + ci] = 1; } });
  L.forEach(function (e) {
    var ci = at[key(e)]; if (ci == null) { ci = at[key(e, -1)] != null ? at[key(e, -1)] : at[key(e, 1)]; if (ci == null || used[e.season + ':' + ci]) return; }
    var a = g.th[ci] = g.th[ci] || []; if (a.some(function (r) { return r.s === e.season; })) return;
    var lg = e.league || 'f1', R = full[key(e)], pk = function (x) { var t = x && lg === 'f1' ? team[x[1]] : null; return x ? { n: x[0], c: x[0].split(' ').slice(-1)[0].slice(0, 3).toUpperCase(), t: t ? t.short : '', tc: t ? t.color : '#888' } : null; };
    var by = function (i, v) { return R ? (R.c || []).filter(function (x) { return x[i] === v; })[0] : null; }, me = R ? (R.c || []).filter(function (x) { return x[7] === p.uid || !x[7] && x[5] === 1; })[0] : null, won = !e.dnf && e.pos === 1;
    a.push({ s: e.season, lg: lg, w: pk(by(2, 1)) || (won ? { n: p.name, c: p.code, t: '', tc: '#888' } : null), pl: pk(by(4, 1)), fl: null, me: { p: e.dnf ? 0 : e.pos, g: me ? me[4] : null, d: e.dnf ? 1 : 0 }, bk: 1 });
    a.sort(function (x, y) { return x.s - y.s; }); n++;
  });
  return n;
}
(function () {
  if (typeof migrate !== 'function') return;
  var m0 = migrate; migrate = function () { var g = m0.apply(this, arguments); try { thkFix(g); } catch (e) { } return g; };
})();
