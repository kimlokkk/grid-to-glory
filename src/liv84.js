'use strict';
/* ===== Liveries 2.0: more patterns, hand-made liveries for new owners (2.10.2) =====
   Before: 10 patterns. A team whose colour no longer matched its original livery (new owners, other leagues) got one
   made from a hash of the colour, often a plain white centre stripe.
   Now: 9 more patterns, which the made-up liveries also use; each of the 10 takeover owners has its own livery
   (worked out from the owner each time, so older saves and a later second takeover show the right one). Vantor is copper now, so it is not a second blue next to Fairlane.
   Cosmetic only. */
var LIVNEW = ['split', 'fade', 'pin', 'block', 'spear', 'hoops', 'ribbon', 'duo', 'shard'];
LIVNEW.forEach(function (p) { if (LIVPATS.indexOf(p) < 0) LIVPATS.push(p); });
var TKO_LIV = {
  KES: { s: '#141414', a: '#ffffff', p: 'spear', pod: 's', halo: 's' },
  HAL: { s: '#e9eef3', a: '#f2a900', p: 'pin', pod: 'b', halo: 's' },
  ORS: { s: '#f4efe6', a: '#c9a646', p: 'ribbon', pod: 'b', halo: 'a' },
  COR: { s: '#12161f', a: '#c8f169', p: 'block', pod: 's', halo: 'a' },
  ARC: { s: '#0f1330', a: '#9fe8ff', p: 'fade', pod: 'b', halo: 's' },
  TES: { s: '#1b2340', a: '#ffffff', p: 'split', pod: 's', halo: 'c' },
  NVK: { s: '#ffffff', a: '#0f1330', p: 'hoops', pod: 'b', halo: 's' },
  MER: { s: '#1b2340', a: '#f5c518', p: 'duo', pod: 'b', halo: 'a' },
  SOL: { s: '#ffffff', a: '#1b2340', p: 'sweep', pod: 's', halo: 'a' },
  VTR: { s: '#141414', a: '#ffc078', p: 'shard', pod: 'b', halo: 's' }
};
if (typeof TKO_OWNERS !== 'undefined') TKO_OWNERS.forEach(function (o) { if (o.sh === 'VTR') o.c = '#8a5a2b'; });
function livOwner(t) { return t && t.tko && t.short && TKO_LIV[t.short] ? Object.assign({ b: t.color }, TKO_LIV[t.short]) : null; }
(function () {
  var cl0 = carLivery;
  carLivery = function (t) {
    if (t && typeof t === 'object' && !t.liv) { var o = livOwner(t); if (o) return o; }
    return cl0.apply(this, arguments);
  };
  var cp0 = carPattern;
  carPattern = function (L) {
    var a = L.a, s = L.s, i, h;
    switch (L.p) {
      case 'split': return '<path d="M0 0H360L290 274H0z" fill="' + s + '"/><path d="M360 0H376L306 274H290z" fill="' + a + '"/>';
      case 'fade': h = ''; for (i = 0; i < 16; i++) for (var j = 0; j < 11; j++) { var r = 9 - i * 0.55; if (r > 0.8) h += '<circle cx="' + (12 + i * 26) + '" cy="' + (12 + j * 25 + (i % 2) * 12) + '" r="' + r.toFixed(1) + '" fill="' + s + '"/>'; } return h + '<rect x="0" y="133" width="700" height="8" fill="' + a + '"/>';
      case 'pin': return '<rect x="0" y="98" width="700" height="4" fill="' + s + '"/><rect x="0" y="172" width="700" height="4" fill="' + s + '"/><rect x="0" y="134" width="700" height="6" fill="' + a + '"/><rect x="0" y="0" width="120" height="274" fill="' + s + '"/>';
      case 'block': return '<rect x="140" y="96" width="210" height="82" fill="' + s + '"/><rect x="140" y="132" width="560" height="10" fill="' + s + '"/><rect x="150" y="128" width="190" height="18" fill="' + a + '"/>';
      case 'spear': return '<path d="M0 104L680 137L0 170z" fill="' + s + '"/><path d="M0 126L640 137L0 148z" fill="' + a + '"/>';
      case 'hoops': return '<rect x="180" y="0" width="30" height="274" fill="' + s + '"/><rect x="222" y="0" width="12" height="274" fill="' + a + '"/><rect x="246" y="0" width="30" height="274" fill="' + s + '"/><rect x="560" y="0" width="16" height="274" fill="' + s + '"/>';
      case 'ribbon': return '<path d="M0 60C150 60 220 137 350 137S560 214 700 214" fill="none" stroke="' + s + '" stroke-width="26"/><path d="M0 214C150 214 220 137 350 137S560 60 700 60" fill="none" stroke="' + s + '" stroke-width="26"/><path d="M0 60C150 60 220 137 350 137S560 214 700 214" fill="none" stroke="' + a + '" stroke-width="6"/><path d="M0 214C150 214 220 137 350 137S560 60 700 60" fill="none" stroke="' + a + '" stroke-width="6"/>';
      case 'duo': return '<rect x="0" y="137" width="700" height="137" fill="' + s + '"/><rect x="0" y="133" width="700" height="8" fill="' + a + '"/>';
      case 'shard': return '<path d="M0 0H220L330 137L220 274H0z" fill="' + s + '"/><path d="M220 0H236L346 137L236 274H220L330 137z" fill="' + a + '"/><path d="M430 112L560 137L430 162L470 137z" fill="' + a + '"/>';
    }
    return cp0.apply(this, arguments);
  };
})();
