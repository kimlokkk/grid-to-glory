'use strict';
/* ===== 2.45.0: less dice in the winter car =====
   The winter keeps its catch-up (the balance chain: diminishing returns, the back-of-grid bonus, wind tunnel time), so the field still
   closes up over a winter. What goes is part of the luck on top: a winter package now has WDC.dice of the outcome spread
   (chnDice), WDC.brk of the breakthrough chance and WDC.fail of the failure chance. The in-season packages are unchanged.
   Player (S17 -> S18, no rule change): FAI fell P5 -> P9 with a better director, KAZ rose P6 -> P2; replaying that winter gave FAI
   anywhere from 73 to 78. "We want movement, not a new landscape every winter, or the field never spreads enough for new rules."
   The same number of random draws as before (only their effect is narrower), so nothing else in the winter moves. ===== */
var WDC = { v: 1, off: false, dice: 0.5, brk: 0.5, fail: 0.5, size: 1, on: 0 };
(function () {
  if (typeof chnDice === 'function') { var c0 = chnDice; chnDice = function (t) { var v = c0.apply(this, arguments); return WDC.on ? 1 + (v - 1) * WDC.dice : v; }; }
  if (typeof devPackage === 'function') { var p0 = devPackage; devPackage = function (S, t, size, ranks, tops, log, opt) {
    if (WDC.off || !opt || !opt.winter || typeof chnOn !== 'function' || !chnOn(S, S.season + 1)) return p0.apply(this, arguments);
    var a = Array.prototype.slice.call(arguments), brk = CHN.brk; a[6] = Object.assign({}, opt, { fm: (opt.fm != null ? opt.fm : 1) * WDC.fail }); a[2] = size * WDC.size;
    WDC.on = 1; CHN.brk = brk * WDC.brk;
    try { return p0.apply(this, a); } finally { WDC.on = 0; CHN.brk = brk; }
  }; }
})();
