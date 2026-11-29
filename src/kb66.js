'use strict';
/* ===== Keyboard for every mini game (2.6.17) =====
   Most games already took Space (tap or hold) and the arrow keys. Two gaps, found by playing each game with the keyboard only:
   - the result screens (Continue, Leave the pit) needed a click: Space or Enter now continues, once the screen has been up 0.6 s,
     so a key still being pressed for the game does not skip the result;
   - the pit stop wheels had no keys: Space starts, then Q W / A S hit the wheel in that corner of the screen
     (top left, top right, bottom left, bottom right), read from where each wheel is drawn. */
var KB = { wait: 600 };
function kbFine() { try { return window.matchMedia && matchMedia('(pointer: fine)').matches; } catch (e) { return false; } }
function kbVisible(el) { return !!(el && el.offsetParent !== null && !el.disabled); }
/* the corner key of each wheel button, from its place on screen */
function kbWheelKeys() {
  var bs = [].slice.call(document.querySelectorAll('#modal button.pq[data-tap="mg-w"]')); if (!bs.length) return null;
  var R = bs.map(function (b) { return b.getBoundingClientRect(); }), cx = 0, cy = 0;
  R.forEach(function (r) { cx += r.left + r.width / 2; cy += r.top + r.height / 2; }); cx /= R.length; cy /= R.length;
  var map = {}; bs.forEach(function (b, i) { var r = R[i], x = r.left + r.width / 2, y = r.top + r.height / 2, k = y < cy ? (x < cx ? 'q' : 'w') : (x < cx ? 'a' : 's'); map[k] = b; b.dataset.key = k.toUpperCase(); });
  return map;
}
document.addEventListener('keydown', function (e) {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || !document.querySelector('#modal .mbox')) return;
  var key = (e.key || '').toLowerCase(), space = e.code === 'Space' || e.key === ' ', enter = e.key === 'Enter';
  /* pit stop wheels */
  var begin = document.querySelector('#modal [data-act="mg-begin"]');
  if (space && kbVisible(begin) && document.querySelector('#modal .pcar') && A['mg-begin']) { e.preventDefault(); e.stopImmediatePropagation(); A['mg-begin'](); return; }
  if ('qwas'.indexOf(key) >= 0 && key.length === 1 && A['mg-w']) { var m = kbWheelKeys(); if (m && m[key]) { e.preventDefault(); A['mg-w'](m[key].dataset, m[key], e); return; } }
  /* result screens */
  if (space || enter) {
    var ok = document.querySelector('#modal [data-act="mg-ok"]');
    if (kbVisible(ok) && !UI.mkey && !UI.mkeyDown && performance.now() - (UI.modalT || 0) >= KB.wait) { e.preventDefault(); e.stopImmediatePropagation(); ok.click(); }
  }
}, true);
/* show the keys on a computer: letters on the wheels, a line under the pit car */
(function () {
  if (typeof MutationObserver === 'undefined') return;
  var root = document.getElementById('modal'); if (!root) return;
  new MutationObserver(function () {
    if (!kbFine()) return;
    var car = root.querySelector('.pcar'); if (!car) return;
    kbWheelKeys();
    if (!root.querySelector('.kb-hint')) {
      var p = document.createElement('p'); p.className = 'dim kb-hint'; p.textContent = 'Keyboard: Space to start, then Q W / A S for the wheel in that corner';
      var at = root.querySelector('[data-act="mg-auto"]') || root.querySelector('[data-act="mg-begin"]');   /* beside the buttons, away from the car picture */
      if (at && !at.closest('.mx-scene')) at.parentNode.insertBefore(p, at); else car.parentNode.insertBefore(p, car.nextSibling);
    }
  }).observe(root, { childList: true, subtree: true });
})();
