'use strict';
/* ===== 2.45.0: a smaller winter catch-up =====
   Player (S17 -> S18, no rule change): KAZ P6 -> P2, FAI P5 -> P9 with a better director; the champion's winter package was worth
   nothing. "We want movement, not a new landscape every winter, or the field never spreads enough for new rules."
   Measured, 4 careers x 8 seasons, rank correlation of car pace step by step through the winter: the market and staff 1.00, the
   winter packages 0.75, the engines and the spread control 0.96, the rest 1.00. Almost all the shuffle is the winter packages:
   the balance chain's catch-up (diminishing returns towards the ceiling, the back-of-grid bonus, wind tunnel time) gave the bottom
   three about +7.5 and the top three about +1.9, against 1 to 3 points between neighbours. Less dice did nothing measurable
   (outcome spread, breakthroughs and failures at half and a quarter: rank correlation 0.64-0.69 against 0.73, noise).
   Now the winter package is WDC.size (60%) of its old size for every team. The catch-up keeps its shape (the back still gains more
   than the front), it is just smaller; in-season development is unchanged, so the leaders' season work carries over more.
   Sim, 5 careers x 9 seasons, winters without a rule change:      size 100%   60%    40%
     rank correlation end of season -> new car                     0.73        0.87   0.90
     teams moving three places or more a winter                    2.0         0.8    0.6
     spread after the winter (median / p90)                        4.9/7.3     5.2/7.8 6.5/8.1
     longest title run                                             5           9      6
   With 60%, 6 careers x 12 seasons (rules judged after the winter, 2.44.1 thresholds unchanged): 10 majors and 9 minors (was 11 / 7),
   changes 3 to 5 seasons apart, 16 of them because the field had spread (was 10) and 5 because one was due (was 8); longest run 6.
   No random numbers added or removed. WDC.off restores the old size. ===== */
var WDC = { v: 1, off: false, size: 0.6 };
(function () {
  if (typeof devPackage === 'function') { var p0 = devPackage; devPackage = function (S, t, size, ranks, tops, log, opt) {
    if (WDC.off || !opt || !opt.winter || typeof chnOn !== 'function' || !chnOn(S, S.season + 1)) return p0.apply(this, arguments);
    var a = Array.prototype.slice.call(arguments); a[2] = size * WDC.size;
    return p0.apply(this, a);
  }; }
})();
