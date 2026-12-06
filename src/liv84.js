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

/* ===== Original teams refresh their livery every few seasons (2.10.3) =====
   Each original team keeps its colour (the colour is the team in every table) but launches a new design every
   LIVE.every seasons, at a different winter for each team. Season 1 of a career shows the classic look, and now and then
   (LIVE.heritage) a team goes back to it. Decided from the team and the era only: no random numbers, the same in every save. */
var LIVE = { every: 3, heritage: 0.25 };
function livEra(id, season) { return Math.floor(((season || 1) - 1 + (h32('livoff' + id) >>> 0) % LIVE.every) / LIVE.every); }
function livEvolve(L, id, season) {
  var era = livEra(id, season); if (era <= 0) return L;
  var g = h32('livE' + id + '|' + era) >>> 0; if ((g % 100) / 100 < LIVE.heritage) return L;
  var pick = function (list, k, not) { list = list.filter(function (c) { return not.indexOf(c) < 0; }); return list[k % list.length]; };
  var pats = LIVPATS.filter(function (p) { return p !== L.p; }), s = pick([L.s, L.a, '#ffffff', '#1b2340'], g >>> 7, [L.b]);
  return { b: L.b, s: s, a: pick([L.a, L.s, '#f5c518', '#ffffff', '#e2342b', '#1b2340', '#9fe8ff'], g >>> 11, [L.b, s]), p: pats[(g >>> 15) % pats.length], pod: (g >>> 19) % 2 ? 's' : 'b', halo: 'sac'[(g >>> 21) % 3], era: era };
}
function livIsHeritage(id, season) { var e = livEra(id, season); return e > 0 && ((h32('livE' + id + '|' + e) >>> 0) % 100) / 100 < LIVE.heritage; }
(function () {
  var cl1 = carLivery;
  carLivery = function (t) {
    var L = cl1.apply(this, arguments);
    try { if (t && typeof t === 'object' && t.id != null && L === LIVDEF[t.id] && typeof S !== 'undefined' && S && S.season) return livEvolve(L, t.id, S.season); } catch (e) { }
    return L;
  };
  if (typeof startNewSeason !== 'function') return;
  var sn0 = startNewSeason;
  startNewSeason = function (S0) {
    var r = sn0.apply(this, arguments);
    try {
      var G = S0 || S;
      if (G && G.teams && typeof pushNews === 'function') G.teams.forEach(function (t) {
        if (cl1(t) !== LIVDEF[t.id] || livEra(t.id, G.season) === livEra(t.id, G.season - 1)) return;
        var back = livIsHeritage(t.id, G.season), wasClassic = livEra(t.id, G.season - 1) <= 0 || livIsHeritage(t.id, G.season - 1);
        if (back && wasClassic) return;   /* still the classic look: no news */
        pushNews(G, { k: 'garage', kick: 'LIVERY', t: t.id, s: G.season, r: 0, head: back ? t.name + ' bring back their classic livery' : t.name + ' unveil a new livery', sub: back ? 'The fans asked, the team listened: the original design returns for ' + LIVE.every + ' seasons.' : 'Same colours, a new design for the next ' + LIVE.every + ' seasons.' });
      });
    } catch (e) { }
    return r;
  };
})();
