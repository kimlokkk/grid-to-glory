'use strict';
/* ===== 2.78.0 The race is yours: fewer calls, the keyboard, the old speed (manager race weekend, after mwf172)
   Calls that stop the race: the pit window (the engineer asks once per stint per driver), a safety car, rain or a drying
   track. Worn tyres, two of your cars nose to tail (team orders) and a retirement are radio lines only: the race keeps going;
   the tyre % sits on each card, team orders are in the Orders tab, BOX is on each card.
   Stay out means stay out: once the engineer has asked for a stint (or you said Wait to the rain), he does not ask again until
   that driver has stopped. Ignore the call (Go / Space) and it counts as stay out.
   Keys on the race screen: Space pause / go, 1 2 3 the speed, and when a call is up 1-9 answer it (Enter takes the highlighted
   answer), Esc closes the mode chooser.
   Race speed back to what it was before 2.76.0: 1x, 3x, 8x. */
var MWC = { quiet: { tyre: 1, mates: 1, dnf: 1 } };
if (typeof MW !== 'undefined') MW.spd = [['1x', 2], ['3x', 6], ['8x', 16]];
function mwcMute(R) { return (R.pw.mwcMute = R.pw.mwcMute || {}); }
function mwcMuted(R, f) { var m = R.pw && R.pw.mwcMute; return !!m && m[f.di] === f.stops; }
/* the engineer's pit request is dropped while the stint is muted */
(function () {
  if (typeof engineerLap !== 'function') return; var e0 = engineerLap;
  engineerLap = function (R, f) {
    var r = e0.apply(this, arguments);
    if (R.pw && R.pw.ask && R.pw.ask[f.di] && mwcMuted(R, f)) delete R.pw.ask[f.di];
    return r;
  };
})();
/* the quiet calls become radio lines; a pit call mutes the rest of that stint */
(function () {
  if (typeof mwCall !== 'function') return; var c0 = mwCall;
  mwCall = function (S, M) {
    var R = M.R;
    for (var n = 0; n < 16; n++) {
      var c = c0.apply(this, arguments); if (!c) return null;
      if (c.k === 'pit') { var f = R.cars.filter(function (x) { return x.di === c.di; })[0]; if (f) mwcMute(R)[f.di] = f.stops; return c; }
      if (MWC.quiet[c.k]) { if (c.k !== 'mates') mwSay(M, c.t, c.k === 'dnf' ? 1 : 0, ''); continue; }
      return c;
    }
    return null;
  };
})();
(function () {
  if (typeof A === 'undefined') return;
  /* Wait on the rain or the drying track: no pit calls for the rest of the stint either */
  var cb0 = A['mw-cb'];
  A['mw-cb'] = function (d) {
    var M = UI.mw, c = M && M.call, p = String(d && d.v).split('|');
    if (M && M.R && c && (c.k === 'rain' || c.k === 'dry') && p[0] === 'stay') pwCars(M.R).filter(pwLive).forEach(function (f) { mwcMute(M.R)[f.di] = f.stops; if (M.R.pw.ask) delete M.R.pw.ask[f.di]; });
    return cb0(d);
  };
  var go0 = A['mw-go'];
  if (go0) A['mw-go'] = function (d) { var r = go0.apply(this, arguments), M = UI.mw; if (M && M.run) M.run.spd = MW.spd[0][1]; return r; };
})();
/* the toggle text */
(function () {
  if (typeof mwpOrders !== 'function') return; var o0 = mwpOrders;
  mwpOrders = function () { return String(o0.apply(this, arguments)).replace(/The race waits for you on [^<]*/, 'The race waits for you on your pit window, a safety car or rain. Off: the engineer makes the stops.'); };
})();
/* ---------- keyboard ---------- */
function mwcFine() { try { return window.matchMedia && matchMedia('(pointer: fine)').matches; } catch (e) { return false; } }
function mwcBtns() { return [].slice.call(document.querySelectorAll('#mw-callbox .mwr-ans button[data-act]')).filter(function (b) { return b.offsetParent !== null && !b.disabled; }); }
function mwcKey(e) {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  var M = UI.mw; if (UI.screen !== 'mw' || !M || M.step !== 'race' || !M.R || !M.run) return;
  var t = e.target; if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return;
  if (document.querySelector('#modal .mbox')) return;
  var k = e.key || '', sp = e.code === 'Space' || k === ' ';
  if (M.mwfMd && k === 'Escape' && A['mwf-x']) { e.preventDefault(); A['mwf-x']({}); return; }
  if (M.call && !M.R.done) {
    var bs = mwcBtns();
    if (/^[1-9]$/.test(k) && bs[+k - 1]) { e.preventDefault(); bs[+k - 1].click(); return; }
    if (k === 'Enter' && bs.length) { e.preventDefault(); (bs.filter(function (b) { return b.classList.contains('pri'); })[0] || bs[0]).click(); return; }
  }
  if (sp) { e.preventDefault(); if (!e.repeat && !M.R.done && A['mw-pause']) A['mw-pause']({}); return; }
  if (/^[1-3]$/.test(k) && !M.R.done && A['mw-spd']) { e.preventDefault(); A['mw-spd']({ v: String(MW.spd[+k - 1][1]) }); }
}
if (typeof document !== 'undefined') document.addEventListener('keydown', mwcKey);
/* the keys, shown on a computer: a number on each answer, a line under the speed buttons */
(function () {
  if (typeof mwrCall !== 'function') return; var r0 = mwrCall;
  mwrCall = function () {
    var h = r0.apply(this, arguments); if (!h || !mwcFine()) return h;
    var i = 0, a = h.indexOf('<div class="mwr-ans">'); if (a < 0) return h;
    return h.slice(0, a) + h.slice(a).replace(/(<button class="btn[^"]*"[^>]*data-act="mw-cb"[^>]*>)/g, function (m) { i++; return i <= 9 ? m + '<kbd class="mwc-k">' + i + '</kbd>' : m; });
  };
  if (typeof mwPaint !== 'function') return; var p0 = mwPaint;
  mwPaint = function (S, M) {
    var r = p0.apply(this, arguments);
    try { var sp = document.getElementById('mw-spd'); if (sp && mwcFine() && M && M.R && !M.R.done && !sp.querySelector('.mwc-kb')) sp.insertAdjacentHTML('beforeend', '<span class="mwc-kb"><kbd>Space</kbd> ' + (M.run && M.run.pause ? 'go' : 'pause') + ' · <kbd>1</kbd><kbd>2</kbd><kbd>3</kbd> speed</span>' + mwcCss()); } catch (e) { }
    return r;
  };
})();
function mwcCss() {
  return '<style>.mwc-k{display:inline-block;min-width:16px;margin-right:6px;padding:0 4px;border-radius:4px;background:#0002;font:700 10px var(--mono);line-height:16px;text-align:center;vertical-align:1px}.btn.pri .mwc-k{background:#fff4}' +
    '.mwc-kb{display:inline-flex;align-items:center;gap:3px;margin-left:8px;font:10px var(--mono);color:var(--dim);white-space:nowrap}.mwc-kb kbd{display:inline-block;padding:0 4px;border:1px solid currentColor;border-radius:3px;font:700 9px var(--mono);line-height:14px;opacity:.85}</style>';
}
