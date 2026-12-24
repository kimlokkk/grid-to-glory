'use strict';
/* ===== 2.90.0 Your engineer does the sums (manager career, after rd150)
   Before: in the manager career nobody drives for the player (S.pi is -1), so the engine took his two cars for AI cars: the engineer
     planned with the rivals' planning error (a start plan 1 s off the best on average, up to 3.7 s) and carried a fixed bias for or
     against each compound through the race. The crew's stop was rolled again every lap, so one lap in 14 a stop looked 2 to 6 s dearer.
   Now, for the manager's cars only:
     the start plan is the fastest one on the Strategy page
     in the race he works the stops out again every lap without that error, with the crew's normal stop
     with rain on its way he no longer spends a stop on dry tyres just before it
     he knows which sets are left: a used set starts with wear on it, a compound with no set left is no option
   The rivals plan as before (aipit80), and so does the engineer in the driver career. A plan of your own is kept (ste188). ===== */
var EPL = { off: false, near: 2 };   /* near: plans this close on paper (s) come out the same in the race (800 simulated grids) */
function eplOn(f) { return !!(f && f.eng1 && !EPL.off); }
/* wear on the nth set of a compound he would take from here; null when there is none left */
function eplAge(R, f, k, nth) {
  var s = R.ty && f.sets && f.sets[k]; if (!s || nth < s.n) return 0;
  return nth < s.n + s.u ? QL.usedEff * (R.L || 20) * raceDistance(R) : null;
}
/* engine2's planFrom without the error, on the sets that are left */
function eplFrom(f, R, comp, eff0, rem, needMand, pitC) {
  var pw = plannedWear(f, R), cum0 = [0], t = 0, C = {}, n;
  for (n = 0; n < rem; n++) { t += lossAt(f, R, comp, eff0 + (n + 0.5) * pw); cum0.push(t); }
  KS.forEach(function (k) {
    C[k] = [0, 1].map(function (nth) {
      var a = eplAge(R, f, k, nth); if (a == null) return null;
      var c = [0], s = 0; for (var m = 0; m < rem; m++) { s += lossAt(f, R, k, a + (m + 0.5) * pw); c.push(s); } return c;
    });
  });
  var best = needMand ? { cost: 1e9, stops: [] } : { cost: cum0[rem], stops: [] };
  KS.forEach(function (b) {
    var B = C[b][0]; if (!B) return;
    if (!(needMand && b === comp)) for (var x = 1; x <= rem - 2; x++) { var c1 = cum0[x] + pitC + B[rem - x]; if (c1 < best.cost) best = { cost: c1, stops: [{ x: x, comp: b }] }; }
    if (rem >= 8) KS.forEach(function (d) {
      var D = C[d][d === b ? 1 : 0]; if (!D || (needMand && b === comp && d === comp)) return;
      for (var x1 = 2; x1 <= rem - 6; x1++) for (var y = x1 + 3; y <= rem - 3; y++) {
        var c2 = cum0[x1] + B[y - x1] + D[rem - y] + 2 * pitC; if (c2 < best.cost) best = { cost: c2, stops: [{ x: x1, comp: b }, { x: y, comp: d }] };
      }
    });
  });
  return best;
}
/* his cars on slicks, a track still dry enough for them, and rain in his forecast before the flag */
function eplRain(R, f, rem) {
  if (!eplOn(f) || f.mine || !SLICK[f.comp] || R.wet > 0.28 || R.w.type === 'kering' || f.lap < 2 || rem < 2) return false;
  return Math.max.apply(null, wetPath(R, f, Math.min(rem, 24))) > 0.28;
}
/* what he says about his plan on the Strategy page */
function eplWhy(opts) {
  var a = opts.slice().sort(function (x, y) { return x.t - y.t; })[0], b = a && opts.filter(function (o) { return o.seq.length !== a.seq.length; })[0];
  if (!b) return 'The fastest plan on paper.';
  var two = b.seq.length === 3, n = two ? 'Two stops ' : 'One stop ', is = two ? 'are ' : 'is ', d = b.t - a.t;
  return 'The fastest plan on paper. ' + n + (d < 0.05 ? (two ? 'take' : 'takes') + ' the same time.' : d <= EPL.near ? is + 'only ' + d.toFixed(1) + 's behind, so both work.' : is + d.toFixed(1) + 's slower.');
}
(function () {
  if (typeof makeRace2 !== 'function' || typeof mwPlans !== 'function' || typeof mwPick !== 'function') return;
  var m0 = makeRace2;
  makeRace2 = function (S) {
    var R = m0.apply(this, arguments);
    try {
      var t = EPL.off || typeof offMyTeam !== 'function' ? null : offMyTeam(S);
      if (t) R.cars.forEach(function (f) {
        if (f.isP || f.team !== t.id) return;
        f.eng1 = true; if (!SLICK[f.comp] || R.wet > 0.28) return;
        var p = mwPlans(R, f).sort(function (a, b) { return a.t - b.t; })[0]; if (!p) return;
        mwPick(R, f, p); f.mine = null; delete f.mwPlan;
      });
    } catch (e) { }
    return R;
  };
  var f0 = planFrom;
  planFrom = function (f) { return eplOn(f) ? eplFrom.apply(this, arguments) : f0.apply(this, arguments); };
  /* rain on its way and still on slicks: engine2's dry plan does not know about it and spent a stop just before the rain. wetEval works
     out every stop to the flag on the forecast, dry tyres too, so its answer is the plan until the track is wet. */
  var b0 = brainPit;
  brainPit = function (R, f, rem) {
    if (!eplRain(R, f, rem)) return b0.apply(this, arguments);
    var k = wetEval(R, f, rem); if (k) { f.pitReq = k; f.plan = []; f.why = R.sc ? 'sc' : SLICK[k] ? 'worn' : 'cuaca'; } else f.plan = f.plan.filter(function (p) { return p.lap > f.lap; });
  };
  if (typeof MWF !== 'undefined') MWF.why.worn = 'these tyres will not last until the rain';
  if (typeof WHYS !== 'undefined') WHYS.worn = 'worn tyres';
  if (typeof SP_EN !== 'undefined') SP_EN.worn = 'worn tyres';
  var s0 = brainSC;
  brainSC = function (R, f, rem) {
    if ((typeof mwfLive === 'function' && mwfLive(R, f)) || !eplRain(R, f, rem)) return s0.apply(this, arguments);
    var k = wetEval(R, f, rem); if (k) { f.pitReq = k; f.plan = []; f.why = 'sc'; }
  };
  var l0 = pitLossOf;
  pitLossOf = function (f, R, real) { return !real && eplOn(f) ? pitNorm(f, R) : l0.apply(this, arguments); };
})();
