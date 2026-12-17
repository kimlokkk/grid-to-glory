'use strict';
/* ===== 2.59.0: national helmet designs (player: "design helmet negara ... Malaysia") =====
   Two Malaysian designs in the helmet editor (career creation and the pre-season redesign), above the 21 classic designs:
     Jalur Gemilang   white shell, royal-blue crown with the crescent and the 14-point Federal Star, a gold line under it,
                      fourteen red and white stripes sweeping from the back of the shell to the chin, the number in a blue roundel
     Harimau Malaya   tiger-yellow shell with black tiger blades, the national crest on the crown
   A national design keeps the flag's own colours (the colour studio does not change it); visor, extra detail and finish still apply.
   Stored as helm.nat (a design key); choosing a classic design or "Surprise me" clears it. Kept out of HPAT so AI drivers'
   helmets (picked by hash modulo HPAT.length) do not change. Cosmetic only. */
var NAT_MY = { red: '#cc0001', blue: '#010066', yellow: '#ffcc00', white: '#ffffff', black: '#141414' };
function natStar(cx, cy, R, r, n) {
  var p = '';
  for (var i = 0; i < 2 * n; i++) { var a = -Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r : R; p += (i ? 'L' : 'M') + (cx + q * Math.cos(a)).toFixed(1) + ' ' + (cy + q * Math.sin(a)).toFixed(1); }
  return p + 'Z';
}
function natMyFlag() {
  var C = NAT_MY, s = '';
  for (var i = 0; i < 7; i++) {
    var b0 = 150 + i * 27, b1 = b0 + 13.5, f0 = 232 + i * 14.5, f1 = f0 + 7.25;
    s += '<path d="M372 ' + b0 + 'C260 ' + (b0 + 30) + ' 120 ' + (f0 - 10) + ' -10 ' + f0 + 'L-10 ' + f1 + 'C120 ' + (f1 - 10) + ' 260 ' + (b1 + 30) + ' 372 ' + b1 + 'Z" fill="' + C.red + '"/>';
  }
  s += '<path d="M-10 -10H372V150C300 118 190 104 -10 120Z" fill="' + C.blue + '"/>';
  s += '<path d="M-10 120C190 104 300 118 372 150v8C300 126 190 112 -10 128Z" fill="' + C.yellow + '"/>';
  s += '<circle cx="214" cy="66" r="36" fill="' + C.yellow + '"/><circle cx="224" cy="66" r="30" fill="' + C.blue + '"/>';
  s += '<path d="' + natStar(268, 66, 26, 11, 14) + '" fill="' + C.yellow + '"/>';
  s += '<circle cx="262" cy="280" r="40" fill="' + C.blue + '"/><circle cx="262" cy="280" r="40" fill="none" stroke="' + C.yellow + '" stroke-width="5"/>';
  return s;
}
function natMyTiger() {
  var C = NAT_MY, s = '<path d="M-10 -10H372V351H-10Z" fill="' + C.yellow + '"/>';
  function blade(x0, y0, x1, y1, w, fork) {
    var dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, mx = x0 + dx * 0.45, my = y0 + dy * 0.45, f = function (v) { return v.toFixed(1); };
    var o = '<path d="M' + f(x0 + nx * w) + ' ' + f(y0 + ny * w) + 'Q' + f(mx + nx * w * 0.9) + ' ' + f(my + ny * w * 0.9) + ' ' + x1 + ' ' + y1 + 'Q' + f(mx - nx * w * 0.5) + ' ' + f(my - ny * w * 0.5) + ' ' + f(x0 - nx * w) + ' ' + f(y0 - ny * w) + 'Z" fill="' + C.black + '"/>';
    if (fork) o += '<path d="M' + f(x0 + dx * 0.15) + ' ' + f(y0 + dy * 0.15) + 'L' + f(x0 + dx * 0.4 - nx * w * 2.2) + ' ' + f(y0 + dy * 0.4 - ny * w * 2.2) + 'L' + f(x0 + dx * 0.3) + ' ' + f(y0 + dy * 0.3) + 'Z" fill="' + C.black + '"/>';
    return o;
  }
  s += blade(372, 112, 236, 122, 15, 1) + blade(372, 172, 284, 178, 10, 0) + blade(372, 232, 214, 252, 15, 1) + blade(372, 296, 186, 312, 14, 0);
  s += blade(96, -10, 54, 104, 13, 1) + blade(150, -10, 132, 70, 10, 0) + blade(-10, 286, 104, 262, 11, 1) + blade(60, 350, 150, 296, 10, 0);
  s += '<path d="M206 22h84v48c0 22-20 36-42 44c-22-8-42-22-42-44z" fill="' + C.blue + '" stroke="' + C.black + '" stroke-width="4"/>';
  s += '<circle cx="232" cy="58" r="20" fill="' + C.yellow + '"/><circle cx="238" cy="58" r="16.5" fill="' + C.blue + '"/><path d="' + natStar(266, 56, 14, 6, 14) + '" fill="' + C.yellow + '"/>';
  s += '<path d="M211 84h74c-4 10-12 17-22 22h-30c-10-5-18-12-22-22z" fill="' + C.red + '"/><path d="M215 92h66" stroke="' + C.white + '" stroke-width="3"/>';
  return s;
}
/* k: stored key; country: group label; base: shell colour; num: [fill, outline]; det: colour of the extra detail */
var HNAT = [
  { k: 'MY1', country: 'Malaysia', n: 'Jalur Gemilang', base: NAT_MY.white, num: [NAT_MY.yellow, NAT_MY.blue], det: NAT_MY.yellow, art: natMyFlag },
  { k: 'MY2', country: 'Malaysia', n: 'Harimau Malaya', base: NAT_MY.yellow, num: [NAT_MY.black, NAT_MY.yellow], det: NAT_MY.black, art: natMyTiger }
];
function natOf(L) { if (!L || !L.nat) return null; for (var i = 0; i < HNAT.length; i++) if (HNAT[i].k === L.nat) return HNAT[i]; return null; }
(function () {
  if (typeof helmetSVG !== 'function') return;
  var hs0 = helmetSVG;
  helmetSVG = function (d, size, tile, view) {
    var L = d && d.helm, N = natOf(L);
    if (!N) return hs0.apply(this, arguments);
    ensureHelmSprite(); if (typeof helmSprite2 === 'function') helmSprite2();
    var s = size || 56, num = d.num != null ? d.num : '';
    var deco = N.art() + (typeof HDET !== 'undefined' ? (HDET[L.p2] || HDET[0])[1](N.det) : '');
    var inner = '<g clip-path="url(#hClip)"><use href="#hSil" fill="' + N.base + '"/>' + deco +
      '<text x="262" y="292" text-anchor="middle" font-family="Chakra Petch, sans-serif" font-style="italic" font-weight="700" font-size="44" fill="' + N.num[0] + '" stroke="' + N.num[1] + '" stroke-width="3" paint-order="stroke" transform="rotate(-14 262 292)">' + esc(String(num)) + '</text>' +
      (typeof helmFinish === 'function' ? helmFinish(L.f || 0) : '') + '</g>' +
      '<use href="#hVis" fill="url(#vg' + (L.v || 0) + ')"/><path d="M40 140 L150 128 L140 150 L36 160z" fill="#ffffff" opacity=".22"/>' +
      '<use href="#hLin" fill="#141a2e"/>';
    var bg = tile === false ? '' : '<rect x="-30" y="-30" width="420" height="401" rx="80" fill="' + (S && S.teams && S.teams[d.team] ? S.teams[d.team].color : '#888') + '22"/>';
    return '<svg class="av5 helm5" width="' + s + '" height="' + s + '" viewBox="-30 -30 420 401" aria-hidden="true">' + bg + inner + '</svg>';
  };
  /* the editor: national designs first, then the classic ones */
  if (typeof helmEditorHTML === 'function') {
    var he0 = helmEditorHTML;
    helmEditorHTML = function (L, num, pre) {
      var N = natOf(L), base = Object.assign({}, L); delete base.nat; if (N) base.p = -1;
      var E = he0.call(this, base, num, pre);
      var groups = {}, order = [];
      HNAT.forEach(function (n) { if (!groups[n.country]) { groups[n.country] = []; order.push(n.country); } groups[n.country].push(n); });
      var nat = order.map(function (c) {
        return '<div class="nat-head">' + esc(c) + ' · national designs</div>' + groups[c].map(function (n) {
          var on = !!(N && N.k === n.k);
          return '<button data-act="' + pre + 'nat" data-v="' + n.k + '" aria-label="' + esc(c + ' helmet: ' + n.n) + '" aria-pressed="' + on + '" class="nat-pat' + (on ? ' on' : '') + '">' + helmetSVG({ name: '', num: num, helm: Object.assign({}, base, { nat: n.k }), id: -9 }, 76, false) + '<span>' + esc(n.n.toUpperCase()) + '</span><i>' + (on ? '✓' : '') + '</i></button>';
        }).join('');
      }).join('');
      E.pats = nat + '<div class="nat-head">Classic designs</div>' + E.pats;
      if (N) E.sw = '<p class="c43-note nat-note">' + esc(N.n) + ' keeps the flag\'s own colours. Pick a classic design to use the colour studio.</p>' + E.sw;
      return E;
    };
  }
  if (typeof A !== 'undefined') {
    A['hx-nat'] = function (x) { if (!UI.hx) return; UI.hx.nat = x.v; helmEditOpen(); };
    A['w8-nat'] = function (x) { var d = typeof draft === 'function' ? draft() : null; if (!d || !d.helm) return; d.helm.nat = x.v; d.sure = false; render(); };
    ['hx-pat', 'hx-rand'].forEach(function (k) { var o = A[k]; if (o) A[k] = function () { if (UI.hx) delete UI.hx.nat; return o.apply(this, arguments); }; });
    ['w8-pat', 'w8-rand'].forEach(function (k) { var o = A[k]; if (o) A[k] = function () { var d = typeof draft === 'function' ? draft() : null; if (d && d.helm) delete d.helm.nat; return o.apply(this, arguments); }; });
  }
})();
