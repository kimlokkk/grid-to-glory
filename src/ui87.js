'use strict';
/* ===== UI audit phase 4 (2.10.7): one place for each thing =====
   Season had 8 buttons (Calendar, Results, Standings, News, History, World, Regs, Archive), and History and Archive
   both kept records that did not agree (History counted from when the feature arrived, Archive by league).
   Now: Calendar, Results, Standings, News, World, Records (+ Regs only while a rule change is coming).
     Records   the Archive (champions, every season, all-time records). Old History links open it.
     Trophy cabinet  only in Career (it was on History too), and each Career season row now shows its wins.
     Free staff      the free technical directors and principals live in World > Staff; the Silly Season card
                     keeps the moves and links there instead of listing them again. */
var U87_NAV = [['calendar', 'Calendar'], ['results', 'Results'], ['standings', 'Standings'], ['news', 'News'], ['world', 'World'], ['archive', 'Records']];
function u87View(v) { return v === 'history' ? 'archive' : v; }
function u87Nav(view) {
  var regs = typeof rgWatch === 'function' && rgWatch(S).state !== 'none' ? rgWatch(S).state : null;
  var list = U87_NAV.filter(function (x) { return x[0] !== 'world' || S.world; }).filter(function (x) { return x[0] !== 'archive' || typeof arPage === 'function'; });
  if (regs) list = list.concat([['regs', 'Regs']]);
  return '<div class="hub-sections u87-nav" role="group" aria-label="Season">' + list.map(function (x) { var on = x[0] === view; return '<button class="btn sm ' + (on ? 'on' : '') + (x[0] === 'regs' && regs === 'warn' ? ' rg-dot' : '') + '" aria-pressed="' + on + '" data-act="hub-section" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
}
(function () {
  if (typeof hMusim !== 'function' || typeof A === 'undefined') return;
  var m0 = hMusim;
  hMusim = function () {
    if (UI.musimView === 'history') UI.musimView = typeof arPage === 'function' ? 'archive' : 'calendar';
    var h = m0.apply(this, arguments);
    return h.replace(/<div class="hub-sections"[^>]*>[\s\S]*?<\/div>/, u87Nav(UI.musimView || 'calendar'));
  };
  var s0 = A['hub-section'];
  A['hub-section'] = function (d) { var v = u87View(d.v); if (v === 'archive' && typeof arPage !== 'function') v = 'calendar'; return s0(Object.assign({}, d, { v: v })); };
  A['u87-staff'] = function () { UI.tab = 'musim'; UI.screen = 'hub'; UI.musimView = 'world'; UI.pwKind = 'staff'; if (typeof closeModal === 'function') closeModal(); render(); window.scrollTo(0, 0); };
})();

/* Silly Season card: no second copy of the free staff lists */
(function () {
  if (typeof leadFreeAgentsHTML !== 'function' || typeof mktCard !== 'function') return;
  var fa0 = leadFreeAgentsHTML, inCard = false;
  leadFreeAgentsHTML = function (G) {
    if (!inCard) return fa0.apply(this, arguments);
    return fa0.apply(this, arguments) && G && G.world ? '<p class="u87-fa"><span>Free technical directors and principals</span><button class="btn sm" data-act="u87-staff">World › Staff →</button></p>' : '';
  };
  var mk0 = mktCard;
  mktCard = function () { inCard = true; try { return mk0.apply(this, arguments); } finally { inCard = false; } };
})();

/* Career season rows: wins next to the points */
(function () {
  if (typeof cvRecord !== 'function') return;
  var r0 = cvRecord;
  cvRecord = function () {
    var h = r0.apply(this, arguments), hist = S.hist || [];
    if (!hist.length || h.indexOf('<div class="cv-seasons">') < 0) return h;
    var rows = hist.slice().reverse(), i = 0;
    return h.replace(/<span class="p">([^<]*)<\/span>/g, function (all, pts) {
      var r = rows[i++]; if (!r) return all;
      return '<span class="p">' + pts + (r.inactive ? '' : '<em>' + (r.wins || 0) + (r.wins === 1 ? ' win' : ' wins') + '</em>') + '</span>';
    });
  };
})();
