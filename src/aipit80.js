'use strict';
/* ===== Smarter AI pit calls: rain, safety car, VSC (2.9.2) =====
   Before: every AI team read the rain radar with the same large error (2.2 laps), planned with the same noise, wanted 4 s of
   gain before using a safety car, and could decide to stop under a VSC that ended before it reached the pit lane (full price).
   Now:
     the strategist is the team principal: a better principal reads the radar and plans better (AIP.fc / AIP.nz by rating);
       the best teams read the rain about as well as the player's engineer, the weakest a little worse than before
     a cheap stop under the safety car needs AIP.scMargin s of gain (was P2.scMargin)
     a stop counts as cheap only when the car reaches the pit entry before the SC or VSC is expected to end (everyone,
       the player's engineer too); otherwise the normal plan decides */
var AIP = { off: false, fc: 1.2, fcK: [1.3, 0.6], nz: [0.8, 0.6], scMargin: 1, reach: 0.85 };
function aipOn() { return !AIP.off; }
/* the strategist's quality 0..1: the principal's rating (50 when unknown) */
function aipQ(f) {
  var t = f.t, r = t && t.dev && t.dev.tp && t.dev.tp.skill != null && typeof leadRating === 'function' ? (typeof tpsR === 'function' ? tpsR(t, 'r') : leadRating('tp', t.dev.tp.skill)) : 50;
  return clamp(r / 100, 0, 1);
}
/* will the car reach the pit entry while the SC / VSC is still out? */
function aipReach(R, f) {
  if (!R.sc || AIP.off || f.aipOld) return !!R.sc;   /* aipOld: the old logic, for tests */
  if (f.lap >= R.L) return false;
  var d = pitEntryS(f.s) - f.s, lt = f.pA || R.c.base * (R.sc === 'SC' ? P2.scSpeed : 1.4);
  return d * lt < R.scT * AIP.reach;
}
(function () {
  if (typeof makeRace2 !== 'function') return;
  var m0 = makeRace2;
  makeRace2 = function () {
    var R = m0.apply(this, arguments);
    try {
      if (aipOn()) R.cars.forEach(function (f) {
        if (f.isP) return;
        var q = aipQ(f); f.aipQ = q;
        f.fcErr = gauss() * AIP.fc * (AIP.fcK[0] - AIP.fcK[1] * q);
        f.nzK = AIP.nz[0] - AIP.nz[1] * q;
      });
    } catch (e) { }
    return R;
  };
})();
