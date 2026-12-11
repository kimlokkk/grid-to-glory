/* ===== 3.0-c2: the pit wall, the weekend plan for both cars (practice programme and qualifying runs).
   Practice   Auto: the engineers' setup (as any AI team). One-lap: the runs go on qualifying trim, about 6% better setup for
              qualifying (0.036 s) and 3% worse for the race (0.018 s). Long runs: about 4% worse for qualifying (0.024 s) and 5%
              better for the race (0.03 s). Small on purpose: a choice for the track, not a shortcut.
   Qualifying the same rules every team runs under (qual92): two runs (a banker, then the final), one run mid-session (a soft
              set saved for the race, a slower track, safe from a late yellow; Q1 and Q2 only), or one late run (the fastest
              track, but a yellow in the last minute leaves no time). The tow: on or off.
   The plan is kept for the round it was made for; Auto everywhere is exactly the AI team's weekend. ===== */
var WK = { prog: { quali: { q: -0.036, r: 0.018 }, race: { q: 0.024, r: -0.03 } } };
function wkTeam(S) { return typeof offMyTeam === 'function' ? offMyTeam(S) : null; }
function wkState(S) { var m = S.mgr; if (!m.wk || m.wk.s !== S.season || m.wk.r !== S.round) m.wk = { s: S.season, r: S.round, prog: {}, ql: {} }; return m.wk; }
function wkMine(S, d) { var t = wkTeam(S); return !!(t && d && d.team === t.id); }
function wkSetProg(S, uid, v) { if (!wkTeam(S)) return false; var w = wkState(S); if (v === 'auto') delete w.prog[uid]; else if (WK.prog[v]) w.prog[uid] = v; else return false; return true; }
function wkSetQl(S, uid, runs, tow) { if (!wkTeam(S)) return false; var w = wkState(S), q = w.ql[uid] || {}; if (runs != null) q.runs = runs; if (tow != null) q.tow = !!tow; if (q.runs === 'auto' && q.tow == null) delete w.ql[uid]; else w.ql[uid] = q; return true; }
(function () {
  /* practice: after the engineers' setup is scored (set91), the programme moves the car's qualifying and race figures */
  if (typeof qkInit === 'function') { var q0 = qkInit; qkInit = function (S, ci) {
    var Q = q0.apply(this, arguments);
    try {
      var t = wkTeam(S); if (!t || !S.mgr.wk || S.mgr.wk.s !== S.season || S.mgr.wk.r !== S.round) return Q;
      var w = S.mgr.wk; Q.wkProg = {};
      S.drivers.forEach(function (d) { var p = w.prog[d.uid]; if (d.team !== t.id || !p || !WK.prog[p]) return; var e = WK.prog[p];
        if (Q.base && Q.base[d.id]) Q.base[d.id].t += e.q;
        if (Q.setupD) Q.setupD[d.id] = (Q.setupD[d.id] || 0) + e.r; else { Q.setupD = {}; Q.setupD[d.id] = e.r; }
        Q.wkProg[d.id] = p; });
    } catch (e) { }
    return Q;
  }; }
  /* qualifying: the player's plan replaces the AI team's plan for his two cars */
  if (typeof qlAiPlan === 'function') { var a0 = qlAiPlan; qlAiPlan = function (Q, di, si) {
    var plan = a0.apply(this, arguments);
    try {
      var g = Q.g || S, d = g.drivers[di], t = wkTeam(g); if (!t || !d || d.team !== t.id || !g.mgr.wk || g.mgr.wk.s !== g.season || g.mgr.wk.r !== g.round) return plan;
      var q = g.mgr.wk.ql[d.uid]; if (!q) return plan;
      var out = { runs: plan.runs, tow: plan.tow };
      if (q.runs === 'two') out.runs = 2; else if (q.runs === 'mid') out.runs = si < 2 ? 'mid' : 2; else if (q.runs === 'late') out.runs = 1;
      if (q.tow != null) out.tow = q.tow;
      (Q.wkLog = Q.wkLog || []).push({ di: di, si: si, runs: out.runs, tow: out.tow });
      return out;
    } catch (e) { return plan; }
  }; }
})();
/* ---- the weekend plan card on the manager screen ---- */
function wkCardHTML() {
  var t = wkTeam(S); if (!t || S.round >= seasonRounds(S)) return '';
  var w = wkState(S), cars = S.drivers.filter(function (d) { return d.team === t.id; }), ci = S.cal[S.round], c = circuitFor(S, ci);
  var btn = function (act, v, on, lab) { return '<button class="btn sm ' + (on ? 'pri' : '') + '" data-act="' + act + '" data-v="' + v + '">' + lab + '</button>'; };
  var h = '<div class="card stack"><h3>Weekend plan · ' + esc(c.name || '') + '</h3><p class="dim" style="margin:0">Auto is the engineers\' plan. One-lap trim is quicker in qualifying and slower in the race; long runs the other way. A late qualifying run gets the fastest track but a yellow at the end leaves no time.</p>';
  cars.forEach(function (d) {
    var p = w.prog[d.uid] || 'auto', q = w.ql[d.uid] || {}, r = q.runs || 'auto';
    h += '<div class="stack" style="gap:6px"><b>' + esc(d.name) + '</b><div class="row" style="flex-wrap:wrap;gap:6px"><small class="dim">Practice:</small>' +
      [['auto', 'Auto'], ['quali', 'One-lap trim'], ['race', 'Long runs']].map(function (x) { return btn('wk-prog', d.uid + '|' + x[0], p === x[0], x[1]); }).join('') + '</div>' +
      '<div class="row" style="flex-wrap:wrap;gap:6px"><small class="dim">Qualifying:</small>' +
      [['auto', 'Auto'], ['two', 'Two runs'], ['mid', 'Mid-session (save softs)'], ['late', 'One late run']].map(function (x) { return btn('wk-ql', d.uid + '|' + x[0], r === x[0], x[1]); }).join('') +
      btn('wk-tow', d.uid + '|' + (q.tow ? 0 : 1), !!q.tow, 'Tow ' + (q.tow ? 'on' : 'off')) + '</div></div>';
  });
  return h + '</div>';
}
(function () {
  if (typeof A === 'undefined') return;
  var go = function (f) { return function (d) { if (!wkTeam(S)) return; var p = String(d.v).split('|'); f(p[0], p[1]); save(); render(); }; };
  A['wk-prog'] = go(function (u, v) { wkSetProg(S, u, v); });
  A['wk-ql'] = go(function (u, v) { wkSetQl(S, u, v, null); });
  A['wk-tow'] = go(function (u, v) { wkSetQl(S, u, null, v === '1'); });
  if (typeof vMgr === 'function') { var v0 = vMgr; vMgr = function () { var h = v0.apply(this, arguments); try { var c = wkCardHTML(); if (c) h = h.replace('<div class="card"><h3 style="margin-bottom:8px">Constructors</h3>', c + '<div class="card"><h3 style="margin-bottom:8px">Constructors</h3>'); } catch (e) { } return h; }; }
})();
