'use strict';
/* ===== 2.74.0 The manager on a computer (1100px and wider; phones keep their layout):
   HQ tabs     The hub's two-column flow (style.css .hmain > .stack) put each manager tab, one big block, in its left column only.
               Each tab now flows its own cards into two columns. The big lists (Scouting, the Academy, the Director market) run
               the full width under them. The Season tab gets the full width. The team name is back in the header.
   Weekend     Practice, qualifying plans, strategy: your two drivers side by side. The result next to the classification.
   Race        The map large on the left with your two drivers under it, the whole timing tower on the right with the radio. ===== */
var PC = { w: 1100, h: 600 };
function pcOn() { try { return window.matchMedia('(min-width:' + PC.w + 'px) and (min-height:' + PC.h + 'px)').matches; } catch (e) { return false; } }
function pcCss() {
  var R = '.mhq .hmain>.stack>', T = [R + '.hqx', R + '.prt', R + '.stf'];
  var kids = T.map(function (x) { return x + '>*'; }).join(',');
  var wide = ['.hqx-sec:has(+.sct)', '.sct', '.hqx-sec:has(+.acd)', '.acd', '.hqx-sec:has(+.stf-mk)', '.stf-mk', '.stf-mk+.stf-note'].map(function (s) { return R + '.stf>' + s; }).join(',');
  return '<style>@media (min-width:' + PC.w + 'px){' +
    '.mhq .hmain>.stack{column-count:1!important;display:block}.mhq .htop .brand{visibility:visible}' +
    T.join(',') + '{display:block;column-count:2;column-gap:18px}' +
    kids + '{break-inside:avoid;margin:0 0 14px}' +
    T.map(function (x) { return x + '>.hqx-sec'; }).join(',') + '{break-after:avoid;margin:10px 2px 12px}' +
    T.map(function (x) { return x + '>.hqx-sec:first-child'; }).join(',') + '{margin-top:2px}' +
    wide + '{column-span:all}' +
    R + '.stf>.sct .sct-rail{grid-template-columns:repeat(auto-fill,minmax(170px,1fr))}' +
    '.mhq .ux-sea .u85-cols>.u85-list:only-child{grid-column:1/-1;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 14px;align-items:start}.mhq .ux-sea .u85-list:only-child>h3{grid-column:1/-1}.mhq .ux-sea .u85-list:only-child>*{margin:0}' +
    /* the race weekend pages */
    '.mwv{max-width:1400px;margin:0 auto;display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px;align-items:start}.mwv>*{grid-column:1/-1;min-width:0}' +
    '.mwv>.mwv-dr,.mwv>.qv-plan,.mwv>.sg-wall{grid-column:auto}' +
    '.mwv:has(>.mwv-res)>.mwv-res{grid-column:1;grid-row:1/span 3}.mwv:has(>.mwv-res)>.gol-strip,.mwv:has(>.mwv-res)>.dtg-res{grid-column:1}.mwv:has(>.mwv-res)>.qv-tower{grid-column:2;grid-row:1/span 6}' +
    '.mwv:has(>.qv-start)>.qv-start{grid-column:1}.mwv:has(>.qv-start)>.qv-gridcard{grid-column:2;grid-row:2/span 6}.mwv>.qv-banner{grid-row:1}' +
    '}' +
    /* the race itself */
    '@media (min-width:' + PC.w + 'px) and (min-height:' + PC.h + 'px){' +
    '.mw .stack:has(>.mwr){max-width:none!important}' +
    '.mwr.rfull{display:grid;max-width:1500px;margin:0 auto;grid-template-columns:minmax(0,1.55fr) minmax(340px,1fr);grid-template-rows:auto minmax(0,1fr) auto auto;gap:10px 14px;padding:10px 22px 14px}' +
    '.mwr .rtop5{grid-column:1/-1;grid-row:1}.mwr .rmapc{grid-column:1;grid-row:2;min-height:0;display:flex;flex-direction:column}.mwr-cards{grid-column:1;grid-row:3/5}' +
    '.mwr-strip{grid-column:2;grid-row:2/4;grid-template-columns:1fr!important;align-content:start;overflow:auto;min-height:0;padding:8px 12px}' +
    '.mwr #mw-radio,.mwr .frad{grid-column:2;grid-row:4}' +
    '}</style>';
}
(function () {
  if (typeof mhqCss === 'function') { var c0 = mhqCss; mhqCss = function () { return c0.apply(this, arguments) + pcCss(); }; }
  if (typeof mwCss === 'function') { var c1 = mwCss; mwCss = function () { return c1.apply(this, arguments) + pcCss(); }; }
  if (typeof mwvCss === 'function') { var c2 = mwvCss; mwvCss = function () { return c2.apply(this, arguments) + pcCss(); }; }
  /* the whole order in the tower on a computer (the phone shows six cars around yours) */
  if (typeof mwrStrip === 'function') { var s0 = mwrStrip; mwrStrip = function (S, M) {
    if (!pcOn() || typeof mwrGaps !== 'function' || typeof mwrRow !== 'function') return s0.apply(this, arguments);
    try { var R = M.R, mine = {}; pwCars(R).forEach(function (f) { mine[f.di] = 1; }); return mwrGaps(R).map(function (x) { return mwrRow(R, x, mine); }).join(''); } catch (e) { return s0.apply(this, arguments); }
  }; }
})();
