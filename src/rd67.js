'use strict';
/* ===== Money and R&D logic (2.6.20) =====
   1. The cost cap limits what a team SPENDS on the car in a season (winter car included), not only the fund it starts with:
      prize instalments and sponsor bonuses earned during the season can no longer be spent beyond the cap.
   2. Prestige no longer multiplies every upgrade's gain: money already decides how many upgrades a team buys, people (director,
      staff, principal, feedback) decide how good each one is. Prestige still brings sponsors, staff and a quicker pit crew.
   3. Help for the teams at the back moves from the gain of each package (they could not buy packages) to money: a higher minimum
      R&D fund, with a smaller catch-up bonus on each package.
   Gated by S.rd2: new careers and saves loaded before the first race of a season at once, others from the next season. Numbers tuned by simulation (see the 2.6.20 notes). */
var RD2 = { v: 1, cap: 85, bud: 0.9, catchUp: 0.5, floor: 45 };
function rd2On(S, yr) { return !!(S && S.mode === 'pro' && S.rd2 && S.rd2.v >= 1 && (yr != null ? yr : S.season) >= S.rd2.from && S.teams && S.teams[0] && !S.teams[0].spec); }
function rd2CapLeft(t) { return t && t.fin ? RD2.cap - (t.fin.spent || 0) : Infinity; }
(function () {
  if (typeof finAvail === 'function') { var a0 = finAvail; finAvail = function (t) { var a = a0.apply(this, arguments); return typeof S !== 'undefined' && rd2On(S) ? Math.min(a, rd2CapLeft(t)) : a; }; }
  if (typeof finWinter === 'function') { var w0 = finWinter; finWinter = function (t, size, cm) {
    if (!(typeof S !== 'undefined' && rd2On(S, S.season + 1) && t.fin)) return w0.apply(this, arguments);
    var cost = finCostOf(size, false, size >= 3) * (cm || 1), a = clamp(Math.min(t.fin.cash, rd2CapLeft(t)) / cost, 0.5, 1);
    t.fin.cash -= cost * a; t.fin.spent += cost * a; return a;
  }; }
  /* new careers start on the new rules; the first season's fund gets the floor too */
  if (typeof newProCareer === 'function') { var n0 = newProCareer; newProCareer = function () { var g = n0.apply(this, arguments); try { if (g && g.mode === 'pro' && !g.rd2) { g.rd2 = { v: RD2.v, from: g.season }; rd2Floor(g); } } catch (e) { } return g; }; }
  if (typeof migrate === 'function') { var m0 = migrate; migrate = function () { var g = m0.apply(this, arguments); try { if (g && g.mode === 'pro' && !g.rd2) { g.rd2 = { v: RD2.v, from: (g.round || 0) === 0 ? (g.season || 1) : (g.season || 1) + 1 }; rd2Floor(g); } } catch (e) { } return g; }; }
})();
function rd2Floor(S) {
  if (!rd2On(S) || (S.round || 0) !== 0) return;
  S.teams.forEach(function (t) { var f = t.fin; if (!f || f.fund >= RD2.floor) return; var d = RD2.floor - f.fund; f.fund += d; f.cash += d; if (f.bd && f.bd.s === S.season) { f.bd.fund = f.fund; } var h = f.hist && f.hist[f.hist.length - 1]; if (h && h.s === S.season) h.fund = +f.fund.toFixed(1); });
}
