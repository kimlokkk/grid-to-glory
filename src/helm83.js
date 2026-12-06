'use strict';
/* ===== Helmets 2.0: more designs, finishes, a look that evolves (2.10.1) =====
   Before: 9 designs, 3 details, 4 visors. An AI driver's design came from a hash of the name and never changed;
   only one colour followed the team. The player's helmet was fixed at career creation.
   Now:
     12 more designs (21), 8 details, 6 visors, 4 finishes (gloss, matte, chrome, pearl)
     AI drivers keep their colours (their identity) but refresh details, finish and visor every season, and redesign
       the main pattern about once every 5 seasons (half the time), like real drivers do
     the player can redesign their helmet in pre-season (before round 1), from the career page
   Old saves: new fields default to the old look (finish gloss). Cosmetic only, no effect on racing. */
var HELM = { era: 5, eraP: 0.5 };
HPAT.push(
  /* 10 split two-tone */
  function (a, b) { return '<path d="M0 0h215L95 341H0z" fill="' + a + '"/><path d="M215 0h10L105 341h-10z" fill="' + b + '"/>'; },
  /* 11 crown cap with band */
  function (a, b) { return '<path d="M0 0h360v62C250 30 110 40 0 84z" fill="' + a + '"/><path d="M0 92C110 48 250 38 360 70v-10C250 28 110 38 0 82z" fill="' + b + '"/>'; },
  /* 12 halftone fade */
  function (a) { var s = ''; for (var i = 0; i < 13; i++) for (var j = 0; j < 7; j++) { var r = 11 - i * 0.8; if (r > 1) s += '<circle cx="' + (360 - i * 26 - (j % 2) * 13) + '" cy="' + (238 + j * 15) + '" r="' + r.toFixed(1) + '" fill="' + a + '"/>'; } return '<path d="M210 236h150v105H260z" fill="' + a + '" opacity=".0"/>' + s; },
  /* 13 lightning bolt */
  function (a, b) { return '<path d="M360 20L250 120l40 8-120 90 50 4L60 341h40l150-110-48-4 120-86-38-8L360 60z" fill="' + a + '"/><path d="M360 60l-60 66 38 8-120 86 48 4L100 341h-8l140-118-48-4 120-86-38-8L360 52z" fill="' + b + '"/>'; },
  /* 14 claw streaks */
  function (a) { return '<path d="M300 0q10 120-70 230l-14-4Q290 110 270 0z" fill="' + a + '"/><path d="M350 30q0 140-90 250l-14-6q80-110 74-244z" fill="' + a + '"/><path d="M360 140q-20 110-80 180l-12-8q50-70 70-172z" fill="' + a + '"/>'; },
  /* 15 swept wings */
  function (a, b) { return '<path d="M372 20C280 40 220 100 196 240l52-8c18-90 60-140 124-160z" fill="' + a + '"/><path d="M372 96c-60 14-100 60-118 136l34-6c14-56 40-86 84-98z" fill="' + b + '"/><path d="M372 150c-36 10-58 38-70 80l22-4c10-30 24-46 48-54z" fill="' + a + '"/>'; },
  /* 16 hex grid chin */
  function (a, b) { var s = '<path d="M0 252L360 222V341H0z" fill="' + a + '"/>', h = 'l10-6 10 6v12l-10 6-10-6z'; for (var i = 0; i < 18; i++) for (var j = 0; j < 4; j++) if ((i * 7 + j * 3) % 5 < 2) s += '<path d="M' + (i * 21 + (j % 2) * 10) + ' ' + (262 + j * 18 - i * 1.6) + h + '" fill="none" stroke="' + b + '" stroke-width="2.5" opacity=".8"/>'; return s; },
  /* 17 front V */
  function (a, b) { return '<path d="M70 0l118 150L306 0h-56l-62 86-62-86z" fill="' + a + '"/><path d="M126 0l62 86 62-86h-12l-50 70-50-70z" fill="' + b + '"/>'; },
  /* 18 orbit rings */
  function (a, b) { return '<ellipse cx="300" cy="150" rx="150" ry="60" transform="rotate(-50 300 150)" fill="none" stroke="' + a + '" stroke-width="22"/><ellipse cx="300" cy="150" rx="110" ry="40" transform="rotate(-50 300 150)" fill="none" stroke="' + b + '" stroke-width="8"/>'; },
  /* 19 tricolour band */
  function (a, b) { return '<path d="M0 60L360 20v40L0 100z" fill="' + a + '"/><path d="M0 100L360 60v22L0 122z" fill="' + b + '"/><path d="M0 248L360 214v36L0 284z" fill="' + a + '"/>'; },
  /* 20 flames: tongues licking forward from the back of the shell */
  function (a, b) { var f = function (c, sc) { var o = ''; for (var i = 0; i < 6; i++) { var y = 40 + i * 50, L = (i % 2 ? 120 : 170) * sc; o += '<path d="M372 ' + y + 'C' + (372 - L * 0.5) + ' ' + (y - 6) + ' ' + (372 - L * 0.8) + ' ' + (y + 4) + ' ' + (372 - L) + ' ' + (y - 22) + 'C' + (372 - L * 0.7) + ' ' + (y + 26) + ' ' + (372 - L * 0.4) + ' ' + (y + 40) + ' 372 ' + (y + 52) + 'z" fill="' + c + '"/>'; } return o; }; return f(a, 1) + f(b, 0.55); },
  /* 21 digital camo */
  function (a, b) { var s = '', k = 7; for (var i = 0; i < 18; i++) for (var j = 0; j < 17; j++) { k = (k * 1103515245 + 12345) & 0x7fffffff; var r = k % 9; if (r < 2) s += '<rect x="' + (i * 20) + '" y="' + (j * 20) + '" width="20" height="20" fill="' + (r ? a : b) + '"/>'; } return s; }
);
var HDET = [
  ['Clean', function () { return ''; }],
  ['Pinstripe', function (c) { return '<path d="M0 238L360 204v6L0 244z" fill="' + c + '"/>'; }],
  ['Rear flash', function (c) { return '<path d="M300 40l60 0v80l-60-30z" fill="' + c + '" opacity=".9"/>'; }],
  ['Chin stripes', function (c) { return '<path d="M0 300L360 262v7L0 307zM0 314L360 276v4L0 318z" fill="' + c + '"/>'; }],
  ['Top star', function (c) { return '<path d="M240 26l8 17 19 3-14 13 4 19-17-9-17 9 4-19-14-13 19-3z" fill="' + c + '"/>'; }],
  ['Side dots', function (c) { var s = ''; for (var i = 0; i < 5; i++) s += '<circle cx="' + (306 + i * 9) + '" cy="' + (134 + i * 16) + '" r="' + (6 - i) + '" fill="' + c + '"/>'; return s; }],
  ['Crown line', function (c) { return '<path d="M20 108C110 50 250 34 360 66" fill="none" stroke="' + c + '" stroke-width="5"/>'; }],
  ['Number ring', function (c) { return '<circle cx="262" cy="280" r="38" fill="none" stroke="' + c + '" stroke-width="5"/>'; }]
];
var HVIS = ['Dark', 'Gold', 'Blue', 'Red', 'Iridium', 'Silver'];
var HFIN = ['Gloss', 'Matte', 'Chrome', 'Pearl'];
function helmSprite2() {
  if (document.getElementById('helmsprite2')) return;
  var d = document.createElement('div'); d.id = 'helmsprite2'; d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  d.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0"><defs>' +
    '<linearGradient id="vg4" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7a8ff"/><stop offset=".35" stop-color="#7b3fd6"/><stop offset=".65" stop-color="#127a6a"/><stop offset="1" stop-color="#5de0b0"/></linearGradient>' +
    '<linearGradient id="vg5" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".4" stop-color="#9aa6b8"/><stop offset=".7" stop-color="#3b4558"/><stop offset="1" stop-color="#c9d2de"/></linearGradient>' +
    '<linearGradient id="hfC" x1="0" y1="0" x2="1" y2=".6"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".25" stop-color="#fff" stop-opacity="0"/><stop offset=".45" stop-color="#000" stop-opacity=".25"/><stop offset=".55" stop-color="#fff" stop-opacity=".45"/><stop offset=".7" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>' +
    '<linearGradient id="hfP" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe6f6" stop-opacity=".35"/><stop offset=".5" stop-color="#d6f3ff" stop-opacity=".12"/><stop offset="1" stop-color="#e9ddff" stop-opacity=".3"/></linearGradient>' +
    '</defs></svg>';
  document.body.appendChild(d);
}
function helmFinish(f) {
  if (f === 1) return '<use href="#hSil" fill="#000" opacity=".16"/><ellipse cx="130" cy="62" rx="90" ry="30" transform="rotate(-24 130 62)" fill="#fff" opacity=".07"/>';
  if (f === 2) return '<use href="#hSil" fill="url(#hfC)"/><ellipse cx="120" cy="60" rx="80" ry="18" transform="rotate(-24 120 60)" fill="#fff" opacity=".45"/>';
  if (f === 3) return '<use href="#hSil" fill="url(#hfP)"/><ellipse cx="120" cy="60" rx="80" ry="22" transform="rotate(-24 120 60)" fill="#fff" opacity=".3"/>';
  return '<ellipse cx="120" cy="60" rx="80" ry="22" transform="rotate(-24 120 60)" fill="#ffffff" opacity=".28"/>';
}
/* AI look: colours from the old identity; pattern by era; details, finish, visor by season */
(function () {
  var hl0 = helmetLivery;
  helmetLivery = function (d, view) {
    var L = hl0.apply(this, arguments), game = view || S, s = game && game.season != null ? game.season : 1;
    if (game && d.id === game.pi) return L;   /* the player's look changes only when they redesign it */
    var g = h32('helm' + d.name + d.id) >>> 0, off = g % HELM.era, era = Math.floor((s + off) / HELM.era);
    L.p = g % HPAT.length;
    for (var e = 1; e <= era; e++) { var x = h32('helmE' + d.id + '|' + e) >>> 0; if ((x % 100) / 100 < HELM.eraP) L.p = (x >>> 8) % HPAT.length; }
    var y = h32('helmS' + d.id + '|' + s) >>> 0;
    L.p2 = y % HDET.length;
    L.f = [0, 0, 1, 1, 2, 3][(y >>> 4) % 6];
    if ((y >>> 8) % 10 < 3) L.v = (y >>> 12) % HVIS.length;
    if ((y >>> 16) % 4 === 0) { var c = HPAL[(y >>> 18) % HPAL.length]; if (c !== L.c1 && c !== L.c2) L.c3 = c; }
    return L;
  };
})();
helmetSVG = function (d, size, tile, view) {
  ensureHelmSprite(); helmSprite2();
  var L = d.helm || helmetLivery(d, view), s = size || 56, num = d.num != null ? d.num : '';
  var deco = (HPAT[L.p] || HPAT[0])(L.c2, L.c3) + (HDET[L.p2] || HDET[0])[1](L.c3);
  var inner = '<g clip-path="url(#hClip)"><use href="#hSil" fill="' + L.c1 + '"/>' + deco +
    '<text x="262" y="292" text-anchor="middle" font-family="Chakra Petch, sans-serif" font-style="italic" font-weight="700" font-size="44" fill="' + L.c3 + '" stroke="#141a2e" stroke-width="2" paint-order="stroke" transform="rotate(-14 262 292)">' + num + '</text>' +
    helmFinish(L.f || 0) + '</g>' +
    '<use href="#hVis" fill="url(#vg' + (L.v || 0) + ')"/><path d="M40 140 L150 128 L140 150 L36 160z" fill="#ffffff" opacity=".22"/>' +
    '<use href="#hLin" fill="#141a2e"/>';
  var bg = tile === false ? '' : '<rect x="-30" y="-30" width="420" height="401" rx="80" fill="' + (S && S.teams && S.teams[d.team] ? S.teams[d.team].color : '#888') + '22"/>';
  return '<svg class="av5 helm5" width="' + s + '" height="' + s + '" viewBox="-30 -30 420 401" aria-hidden="true">' + bg + inner + '</svg>';
};
avatarSVG = function (d, size) { return helmetSVG(d, size); };

/* ---- the editor: career creation and the pre-season redesign share it ---- */
function helmEditorHTML(L, num, pre) {
  var pats = HPAT.map(function (_, i) { var on = L.p === i; return '<button data-act="' + pre + 'pat" data-v="' + i + '" aria-label="Helmet design ' + (i + 1) + '" aria-pressed="' + on + '" class="' + (on ? 'on' : '') + '">' + helmetSVG({ name: '', num: num, helm: Object.assign({}, L, { p: i }), id: -9 }, 76, false) + '<span>DESIGN ' + String(i + 1).padStart(2, '0') + '</span><i>' + (on ? '✓' : '') + '</i></button>'; }).join('');
  var sw = [['c1', 'Base', 'The main shell'], ['c2', 'Design', 'Make the pattern pop'], ['c3', 'Detail & number', 'The finishing touches']].map(function (x) { return '<div class="c43-swatch-row"><div><b>' + x[1] + '</b><small>' + x[2] + '</small></div><div class="w8-sw">' + HPAL.map(function (c) { var on = L[x[0]] === c; return '<button style="--swatch:' + c + '" data-act="' + pre + 'col" data-k="' + x[0] + '" data-v="' + c + '" aria-label="' + x[1] + ' colour ' + c + '" aria-pressed="' + on + '" class="' + (on ? 'on' : '') + '"><span></span></button>'; }).join('') + '</div></div>'; }).join('');
  function ch(act, names, key) { return '<div class="c43-finish">' + names.map(function (n, i) { var on = (L[key] || 0) === i; return '<button data-act="' + pre + act + '" data-v="' + i + '" class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '">' + n + '</button>'; }).join('') + '</div>'; }
  return { pats: pats, sw: sw, fin: '<label class="c43-control-label">Visor tint</label>' + ch('vis', HVIS, 'v') + '<label class="c43-control-label">Extra detail</label>' + ch('p2', HDET.map(function (x) { return x[0]; }), 'p2') + '<label class="c43-control-label">Finish</label>' + ch('fin', HFIN, 'f') };
}
/* Math.random, not the game's rnd(): a cosmetic click must not shift the race simulation */
function helmRandom(H) { var R = Math.random, c = HPAL.slice().sort(function () { return R() - 0.5; }); H.c1 = c[0]; H.c2 = c[1]; H.c3 = c[2]; H.p = Math.floor(R() * HPAT.length); H.v = Math.floor(R() * HVIS.length); H.p2 = Math.floor(R() * HDET.length); H.f = Math.floor(R() * HFIN.length); }
if (typeof c43Helmet === 'function') {
  c43Helmet = function (d) {
    var E = helmEditorHTML(d.helm, d.num, 'w8-');
    return c43Section('01 / YOUR SIGNATURE', 'Choose a design.', '<div class="c43-section-tools"><p class="c43-note">Same helmet. Completely your style.</p><button class="btn sm" data-act="w8-rand">↻ Surprise me</button></div><div class="w8-pats c43-patterns">' + E.pats + '</div>') + c43Section('02 / COLOUR STUDIO', 'Make it unmistakable.', E.sw) + c43Section('03 / FINISHING TOUCHES', 'Visor, details & finish.', E.fin);
  };
}
if (typeof A !== 'undefined') {
  var helmRand0 = A['w8-rand'];
  A['w8-rand'] = function () { if (typeof draft === 'function' && draft() && draft().helm) { helmRandom(draft().helm); render(); return; } if (helmRand0) return helmRand0.apply(this, arguments); };
  A['w8-fin'] = function (x) { draft().helm.f = +x.v; draft().sure = false; render(); };
}

/* pre-season redesign for the player */
function helmCanEdit() { var p = S && S.drivers && S.drivers[S.pi]; return !!(p && (S.round || 0) === 0); }
function helmEditOpen() {
  var p = S.drivers[S.pi], L = UI.hx, E = helmEditorHTML(L, p.num, 'hx-');
  showModal('<div class="hx"><div class="hx-top"><div class="hx-prev">' + helmetSVG(Object.assign({}, p, { helm: L }), 150, false) + '</div><div><h2>New season, new look</h2><p class="c43-note">Redesign your helmet before the first race. Fans know you by it, so change as much or as little as you like.</p><div class="hx-btns"><button class="btn sm" data-act="hx-rand">↻ Surprise me</button><button class="btn sm" data-act="hx-reset">Undo changes</button></div></div></div>' +
    '<h3>Design</h3><div class="w8-pats c43-patterns hx-pats">' + E.pats + '</div><h3>Colours</h3>' + E.sw + '<h3>Visor, details & finish</h3>' + E.fin +
    '<div class="hx-foot"><button class="btn" data-act="mclose">Cancel</button><button class="btn pri" data-act="hx-save">Save helmet</button></div></div>');
}
if (typeof A !== 'undefined') {
  A['hx-open'] = function () { if (!helmCanEdit()) return; var p = S.drivers[S.pi]; UI.hx = Object.assign({ f: 0 }, p.helm || helmetLivery(p)); UI.hx0 = Object.assign({}, UI.hx); helmEditOpen(); };
  ['pat', 'vis', 'p2', 'fin'].forEach(function (k) { A['hx-' + k] = function (x) { UI.hx[{ pat: 'p', vis: 'v', p2: 'p2', fin: 'f' }[k]] = +x.v; helmEditOpen(); }; });
  A['hx-col'] = function (x) { UI.hx[x.k] = x.v; helmEditOpen(); };
  A['hx-rand'] = function () { helmRandom(UI.hx); helmEditOpen(); };
  A['hx-reset'] = function () { UI.hx = Object.assign({}, UI.hx0); helmEditOpen(); };
  A['hx-save'] = function () { if (!helmCanEdit()) { closeModal(); return; } S.drivers[S.pi].helm = Object.assign({}, UI.hx); closeModal(); if (typeof save === 'function') save(); render(); };
}
/* the button on the career page, only in pre-season */
(function () {
  if (typeof cvHero !== 'function') return;
  var h0 = cvHero;
  cvHero = function () {
    var h = h0.apply(this, arguments);
    try { if (helmCanEdit()) h = h.replace('<div class="cv-chips">', '<div class="cv-chips"><button class="btn sm hx-cta" data-act="hx-open">🎨 Redesign helmet</button>'); } catch (e) { }
    return h;
  };
})();
