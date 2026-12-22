'use strict';
/* ===== 2.85.0 (dgo187.js): the engineers never cost you wind tunnel hours =====
   When a part leaves the tunnel its spare hours go on, and with no design of yours running the engineers pick the next part.
     1. Hours    taking over from the engineers keeps every hour (it used to halve them, though the switch was never your choice).
                 A design you confirmed is still locked, and cancelling it still loses its hours.
     2. Reminder before the race (weekend or simulate): when a part is waiting to be built, or the engineers picked the design,
                 a sheet says so, with a way to settle it. Once for each part or pick; going on leaves it to the engineers as before. */
var DGO = { on: true };
function dgoOn(S) { return !!(DGO.on && typeof dcfOn === 'function' && dcfOn(S)); }
/* a design you confirmed is locked (dcf182); any other is the engineers' pick, flagged auto or not.
   What is still open: parts nobody ordered, and a design that is not yours */
function dgoOpen(S) {
  if (!dgoOn(S) || S.round >= seasonRounds(S)) return null;
  var t = prtTeam(S), st = prtState(S), left = seasonRounds(S) - S.round;
  var parts = left < 2 ? [] : st.ready.filter(function (it) { return !it.cars[0] && !it.cars[1]; });   /* a build now races two rounds on */
  var pick = !t.dev.banked && st.des && !st.des.lock && st.des.done > 0 ? st.des : null;   /* no hours in yet: nothing to decide before this race */
  if (!parts.length && !pick) return null;
  return { t: t, st: st, parts: parts, pick: pick, key: S.season + '|' + (st.n || 0) };
}
function dgoSheet(S, o) {
  var av = prtAvail(o.t), N = seasonRounds(S), h = dcfCss() + '<style>.dgo ~ .dcf-rs .btn{flex:none;white-space:nowrap}</style>' + '<div class="dcf dgo"><div class="ey">Before round ' + (S.round + 1) + '</div><h2>Your factory is waiting</h2></div>';
  o.parts.forEach(function (it) {
    var p = prtPart(it.p), c = 2 * prtBuildCost(S, o.t, it, false), ok = !o.t.fin || av >= c;
    h += '<div class="dcf-rs"><span><b>' + p.n + ' +' + it.est.toFixed(1) + '</b><small>Order now: on both cars for R' + (S.round + 2) + '. ' + (S.round + 3 <= N ? 'Leave it: the engineers order after this race, for R' + (S.round + 3) + '.' : 'Leave it: too late for this season.') + (ok ? '' : ' Not enough money for both cars.') + '</small></span>' +
      (ok ? '<button class="btn sm pri" data-act="dgo-build" data-v="' + it.id + '">Build both' + (o.t.fin ? ' · ' + payTxt(c) : '') + '</button>' : '<button class="btn sm" data-act="dgo-car">Car tab</button>') + '</div>';
  });
  if (o.pick) h += '<div class="dcf-rs"><span><b>Next design</b><small>The engineers picked the ' + prtPart(o.pick.p).n.toLowerCase() + ' (' + prtH(o.pick.done) + ' in). Pick your own and keep every hour.</small></span><button class="btn sm pri" data-act="dgo-car">Choose</button></div>';
  return h + '<div class="dcf-acts"><button class="btn" data-act="dgo-go">Leave it to the engineers</button></div>';
}
/* a save from before 2.85: the design running now was confirmed over an engineers' pick and lost half its hours; give them back, once.
   Hours at the confirm = hours now less the races since; what was kept equals what was lost. At most one race's hours, the most a
   part can leave behind. */
function dgoRepair(g, ver) {   /* ver: the version that wrote the save (migrate stamps the current one) */
  var m = g && g.mgr, st = m && m.prt, des = st && st.des; if (!m || m.dgoFix || g.mode !== 'pro') return 0;
  m.dgoFix = 1; if (dcfVer(ver) >= dcfVer('2.85.0') || !des || !des.lock || des.at == null || st.s !== g.season || !(st.hrsLast > 0)) return 0;
  var back = clamp(des.done - Math.max(0, g.round - des.at) * st.hrsLast, 0, st.hrsLast); if (back < 0.005) return 0;
  des.done += back; prtSay(st, g, prtPart(des.p).n + ': the ' + prtH(back) + ' lost when you took over from the engineers are back.');
  m.dgoFix = +back.toFixed(4); return back;
}
(function () {
  if (typeof migrate === 'function') { var mg0 = migrate; migrate = function (o) { var ver = o && o.appVer, g = mg0.apply(this, arguments); try { dgoRepair(g, ver); } catch (e) { } return g; }; }
  if (typeof A === 'undefined' || typeof dcfPlan !== 'function' || typeof prtStart !== 'function') return;
  var s0 = prtStart; prtStart = function (S, t, p) {
    var st = prtState(S), all = dgoOn(S) && st.des && !st.des.lock ? st.des.done : null, r = s0.apply(this, arguments);
    if (r && all != null) st.des.done = all; return r;
  };
  var p0 = dcfPlan; dcfPlan = function (S, t, d) {
    var cur = prtState(S).des; if (!dgoOn(S) || !cur || cur.lock || cur.p === d.p) return p0.apply(this, arguments);
    var P = p0.apply(this, arguments); P.keep = cur.done; P.left = Math.max(0, P.need - P.keep); P.out = S.round + Math.max(1, Math.ceil(P.left / Math.max(0.05, P.rate))); P.winter = P.out >= P.N; P.full = true; return P;
  };
  var h0 = dcfSheet; dcfSheet = function () { var h = h0.apply(this, arguments), c = prtState(S).des; return dgoOn(S) && c && !c.lock ? h.replace(/ already in \(half of the [^)]*\)/, ' already in, all kept') : h; };
  var c0 = prtDesignCard; prtDesignCard = function (S, t, st) { var h = c0.apply(this, arguments); return dgoOn(S) && st.des && !st.des.lock ? h.replace('>Switch: keep half<', '>Pick one: hours kept<') : h; };
  /* the reminder */
  ['mw-go0', 'pw-go', 'mgr-race'].forEach(function (k) {
    var a0 = A[k]; if (!a0) return;
    A[k] = function (d, b) {
      var o = null; try { if (S && S.mgr && !S.mgr.offer && !UI.mw) o = dgoOpen(S); } catch (e) { }
      if (!o || o.st.gk === o.key) return a0.apply(this, arguments);
      UI.dgo = { k: k, d: d }; showModal(dgoSheet(S, o));
    };
  });
  A['dgo-go'] = function () { var g = UI.dgo, o = dgoOpen(S); if (o) o.st.gk = o.key; UI.dgo = null; closeModal(); if (g) A[g.k](g.d || {}); };
  A['dgo-car'] = function () { UI.dgo = null; closeModal(); A['mhq-tab']({ v: 'car' }); };
  A['dgo-build'] = function (d) {
    var t = prtTeam(S); if (!t) return; [0, 1].forEach(function (c) { prtBuild(S, t, +d.v, c, false); }); save(); render();
    var o = dgoOpen(S), g = UI.dgo; if (o) showModal(dgoSheet(S, o)); else { closeModal(); UI.dgo = null; if (g) A[g.k](g.d || {}); }
  };
})();
