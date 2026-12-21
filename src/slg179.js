/* ===== 2.79.2: the pit wall weekend is recorded for the story pack, and a bigger part is worth its hours =====
   1. Race log. The race weekend you run from the pit wall (mwk125: practice, Q1-Q3, the race) ended in pwFinish, which
      called finishRace only. The story pack then had the classification and nothing else: "Qualifying: times not
      recorded", "Race log: not recorded", no tyres or stops. pwFinish now hands the full race to storyRecord, the same
      record the Race button gets (svw162): the Q1/Q2/Q3 times from the weekend's own qualifying, the grid, tyres and
      stops, the race log, held-up battles, the radio.
      Player: "dalam story pack, ada tak race log?" (S26: not one round recorded).
   2. Package cap. devCap (atr56) squeezes any in-season package above +8 towards +14, whatever its size. A floor
      (2.0 units of design work) came out at +11.9 against a rear wing's +11.0 (1.0 unit): twice the hours for +0.9.
      The cap now grows with the package: the knee and the ceiling scale with the size over a standard package
      (never below it), for every team, the AI included. Over a season (3 seeds) a team building only big parts now
      ends level with one building only small ones (before: about 2 pace behind); the AI field moves by under 0.5.
      Small parts still come sooner (more races with them), big parts need fewer builds and fail less.
      Player: "aku nak yang tu sebab dia bagi gain paling besar". ===== */
var SLG = { on: true, cap: true };
(function () {
  /* --- 1. the weekend's qualifying, kept on the weekend until the race is over --- */
  if (typeof mwQRun === 'function') {
    var q0 = mwQRun;
    mwQRun = function (S, M) {
      var out = q0.apply(this, arguments);
      try { if (M && M.qn >= 3 && !M.slgQ && typeof P2 !== 'undefined') M.slgQ = { qr: P2._qres ? P2._qres.slice() : null, q: P2._qrows ? P2._qrows.slice() : null }; } catch (e) { }
      return out;
    };
  }
  if (typeof pwFinish === 'function') {
    var f0 = pwFinish;
    pwFinish = function (S, R) {
      var last0 = S && S.rr ? S.rr[S.rr.length - 1] : null, out = f0.apply(this, arguments);
      try {
        if (SLG.on && R && R.cls && S.rr && S.rr.length && S.rr[S.rr.length - 1] !== last0 && typeof storyRecord === 'function' && typeof oldShape === 'function') {
          var fl = null; R.cars.forEach(function (f) { if (!f.dnf && f.best < 900 && (!fl || f.best < fl.best)) fl = f; });
          if (fl) R.fl = { di: fl.di, t: fl.best };
          var M = typeof UI !== 'undefined' && UI.mw && UI.mw.R === R ? UI.mw : null, sq = M && M.slgQ;
          storyRecord(S, { R: R, old: oldShape(R), qr: sq ? sq.qr : null, q: sq ? sq.q : null });
        }
      } catch (e) { }
      return out;
    };
  }
  /* --- 2. the cap follows the size of the package --- */
  if (typeof devPackage === 'function' && typeof devCap === 'function') {
    var sizeF = 1, dp0 = devPackage, dc0 = devCap;
    devPackage = function (S, t, size, ranks, tops, log, opt) {
      var was = sizeF; sizeF = opt && !opt.winter && SLG.cap ? Math.max(1, (size || 0) / DEV.pkg) : 1;
      try { return dp0.apply(this, arguments); } finally { sizeF = was; }
    };
    devCap = function (S, g, winter) {
      if (winter || sizeF <= 1 || !atrOn(S)) return dc0.apply(this, arguments);
      var k = DEVCAP.knee * sizeF, c = DEVCAP.cap * sizeF;
      return g <= k ? g : k + (c - k) * Math.tanh((g - k) / (c - k));
    };
  }
})();
