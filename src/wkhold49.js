'use strict';
/* ===== Weekend hold (2.6.5): leaving qualifying or the strategy page keeps the weekend as it was =====
   Before this, Exit during qualifying threw the session away and a new start ran qualifying again with a new result, so a bad
   grid could be re-rolled. Now the weekend (qualifying progress, grid and strategy) is kept in the save until the race starts;
   Exit still goes back to Home, and Start weekend continues exactly where the player left. The race itself was already locked. */
function wkHoldKey(S) { return S.season + ':' + S.round + ':' + (typeof leagueOf === 'function' ? leagueOf(S) : ''); }
function wkHoldSnap() {
  var w = UI.wk; if (!w || (w.step !== 'quali' && w.step !== 'strat' && w.step !== 'prac')) return null;
  var o = {}; Object.keys(w).forEach(function (k) { if (k !== 'c' && typeof w[k] !== 'function') o[k] = w[k]; });
  try { return JSON.parse(JSON.stringify(o)); } catch (e) { return null; }
}
function wkHoldSave() {
  if (!S || S.mode !== 'pro' || !UI.wk) return;
  var w = UI.wk, started = w.q || (w.Q && ((w.Q.s || 0) > 0 || (w.Q.res && w.Q.res.length) || (w.Q.log && w.Q.log.length)));
  if (w.step === 'prac') started = w.set && (w.set.runs.length || w.set.mine);
  if (!started && (w.step === 'quali' || w.step === 'prac')) return;   /* nothing run yet: nothing to protect */
  var snap = wkHoldSnap(); if (!snap) return;
  var fp = JSON.stringify(snap).length + ':' + snap.step + ':' + (snap.q ? snap.q.length : 0) + ':' + (snap.Q ? snap.Q.s : '');
  if (S.wkHold && S.wkHold.key === wkHoldKey(S) && S.wkHold.fp === fp) return;
  S.wkHold = { key: wkHoldKey(S), fp: fp, wk: snap };
  if (typeof save === 'function') save();
}
/* 2.16.2: the hold used to deep-copy the weekend (the prepared race included), stringify it twice and write the whole save on EVERY
   render: about 40 ms a click on a computer, 150+ ms on a phone. Now a cheap fingerprint of what matters (step, qualifying session and
   results, grid, practice runs, the lock) saves at once when it changes, so a result can never be re-rolled by a reload; anything else
   (a slider, a plan chip) saves once the player pauses, and on leaving the page. */
var WKH = { wait: 700, t: 0 };
function wkHoldKeyFp(w) { var Q = w.Q || {}, st = w.set || {}; return [w.step, w.q ? w.q.length : 0, Q.s || 0, Q.res ? Q.res.length : 0, Q.log ? Q.log.length : 0, st.runs ? st.runs.length : 0, st.lock ? 1 : 0, st.mine || 0].join(':'); }
function wkHoldFlush() { if (WKH.t) { clearTimeout(WKH.t); WKH.t = 0; } try { if (S && UI.screen === 'wk' && UI.wk && (UI.wk.step === 'quali' || UI.wk.step === 'strat' || UI.wk.step === 'prac')) wkHoldSave(); } catch (e) { } }
function wkHoldQueue() {
  var k = wkHoldKeyFp(UI.wk);
  if (k !== WKH.k) { WKH.k = k; wkHoldFlush(); return; }
  if (WKH.t) clearTimeout(WKH.t);
  WKH.t = setTimeout(function () { WKH.t = 0; wkHoldFlush(); }, WKH.wait);
}
if (typeof window !== 'undefined') { window.addEventListener('pagehide', wkHoldFlush); document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') wkHoldFlush(); }); }
(function () {
  var render0 = render;
  render = function () {
    var r = render0.apply(this, arguments);
    try {
      if (S && UI.screen === 'wk' && UI.wk) { if (UI.wk.step === 'quali' || UI.wk.step === 'strat' || UI.wk.step === 'prac') wkHoldQueue(); else if (S.wkHold) { if (WKH.t) { clearTimeout(WKH.t); WKH.t = 0; } delete S.wkHold; } }
      if (S && S.wkHold && S.wkHold.key !== wkHoldKey(S)) delete S.wkHold;
    } catch (e) { }
    return r;
  };
  if (A['wk-quit']) { var quit0 = A['wk-quit']; A['wk-quit'] = function () { wkHoldFlush(); return quit0.apply(this, arguments); }; }
  var start0 = A['wk-start'];
  A['wk-start'] = function () {
    if (S && S.wkHold && S.wkHold.key === wkHoldKey(S) && S.wkHold.wk && S.wkHold.wk.ci === S.cal[S.round]) {
      var w = JSON.parse(JSON.stringify(S.wkHold.wk)); w.c = circuitFor(S, w.ci); UI.wk = w; UI.screen = 'wk'; render(); window.scrollTo(0, 0);
      if (typeof toast === 'function') toast(w.step === 'strat' ? 'Back to your strategy. Qualifying is done.' : w.step === 'prac' ? 'Practice continues where you left it.' : 'Qualifying continues where you left it.');
      return;
    }
    return start0.apply(this, arguments);
  };
})();
