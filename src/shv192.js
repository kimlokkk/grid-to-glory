'use strict';
/* ===== 2.89.1 No Shelve button where research runs (manager) =====
   Player: "ada button shelve, kena tekan ke". Shelve (mhq124) is from before research106: it threw away the design in hand but 30%,
   and devInSeason then skips a shelved team, so its research for next year stopped too. On the player's S27 save (14 runs each):
   All in = next car #5.6, All in + Shelve = #10. All in does what the button promised, so the button goes while research is on.
   A season already shelved this way opens again on load, with the split on All in. */
var SHV = { on: true };
function shvOff(S) { return SHV.on && typeof rshOn === 'function' && rshOn(S); }
(function () {
  if (typeof mhqCar === 'function') { var c0 = mhqCar; mhqCar = function (S, t) { var h = c0.apply(this, arguments); return shvOff(S) ? h.replace(/<button[^>]*data-act="mhq-shelve"[^>]*>[^<]*<\/button>/g, '') : h; }; }
  if (typeof A !== 'undefined' && A['mhq-shelve']) { var a0 = A['mhq-shelve']; A['mhq-shelve'] = function () { if (!shvOff(S)) return a0.apply(this, arguments); }; }
  if (typeof migrate === 'function') { var m0 = migrate; migrate = function () {
    var g = m0.apply(this, arguments);
    try { var t = g && g.mgr && g.mgr.off && shvOff(g) ? offMyTeam(g) : null; if (t && t.dev && t.dev.banked && g.round < seasonRounds(g)) { t.dev.banked = false; g.mgr.off.rs = 'all'; } } catch (e) { }
    return g; }; }
})();
