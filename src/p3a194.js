'use strict';
/* ===== 3.0 The manager career on a computer: the new screens (p3a194 core, p3b195 and up: the pages) =====
   Only screens: every number comes from the same state and every button uses the same action as before.
   Art     art3-core.js (icons, parts, cars, sponsors, backdrops) and art3-people.js (driver and staff faces) are separate files,
           made by build.sh from src/assets/v3 and loaded only in a manager career on a computer. The game takes team colours on
           cars, parts and shirts by itself (p3Paint). When the files cannot be loaded the older console (pcx171.js) stays.
   Styles  src/p3/*.css, one per area, embedded as text; a page switches on the list it was drawn with (P3.css), so pages do
           not disturb each other or the older screens.
   Scale   --z in core.css makes everything larger on a large monitor.
   Pages   P3.pages[tab] = { css: [...], subs: [[id, name]...], html: function (S, t, sub), after: function (root) }. */
var P3 = { on: true, err: [], pages: {}, st: { sub: {} }, art: {}, url: {}, jobs: {}, queue: [], packs: {}, busy: false, dead: false, stack: '' };
/* ---------- art: packs, colours, placeholders ---------- */
function P3ART(name, o) { for (var k in o) P3.art[k] = o[k]; P3.packs[name] = 2; p3Pump(); p3Keep(name); }
/* keep the picture file for playing without internet (3.3.1; sw.js hands it out); older versions of it go once the new one is in */
function p3ArtUrl(n) { return 'art3-' + n + '.js?v=' + ((typeof P3ART_V !== 'undefined' && P3ART_V[n]) || 0); }
function p3Keep(n) {
  if (typeof caches === 'undefined' || typeof updWeb !== 'function' || !updWeb()) return;
  var u = new URL(p3ArtUrl(n), location.href);
  caches.open('gtg-art-v1').then(function (c) {
    return c.match(u.href).then(function (hit) { return hit || c.add(u.href); }).then(function () { return c.keys(); })
      .then(function (ks) { return Promise.all(ks.filter(function (k) { var x = new URL(k.url); return x.pathname === u.pathname && x.search !== u.search; }).map(function (k) { return c.delete(k); })); });
  }).catch(function () { });
}
function p3Load() {
  if (P3.packs.core || typeof document === 'undefined') return;
  ['core', 'people'].forEach(function (n) {
    P3.packs[n] = 1; var s = document.createElement('script'); s.async = true; s.src = p3ArtUrl(n);
    s.onerror = function () { P3.packs[n] = 0; P3.dead = true; if (typeof render === 'function' && document.querySelector('.h3,.ph')) render(); };
    document.head.appendChild(s);
  });
}
var P3_NO = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
function p3Rgb(h) { h = String(h || '#888888').replace('#', ''); if (h.length === 3) h = h.replace(/(.)/g, '$1$1'); return [0, 2, 4].map(function (i) { return parseInt(h.slice(i, i + 2), 16) / 255; }); }
function p3Hex(c) { return '#' + c.map(function (v) { return ('0' + Math.round(clamp(v, 0, 1) * 255).toString(16)).slice(-2); }).join(''); }
function p3Mix(a, b, k) { var x = p3Rgb(a), y = p3Rgb(b); return p3Hex(x.map(function (v, i) { return v * (1 - k) + y[i] * k; })); }
/* the team colour dark enough for white text on it */
function p3Ink(c) { var o = c, n = 0; while (typeof _con === 'function' && _con(o, '#ffffff') < 3.1 && n++ < 12) o = p3Mix(o, '#151a33', 0.12); return o; }
/* a key names a picture and its colours: 'icon_cup', 'car_side|#d62839|#fff|#f5c518', 'driver_46|#d62839' */
function p3Url(key) {
  if (P3.url[key]) return P3.url[key];
  if (!P3.jobs[key]) { P3.jobs[key] = 1; P3.queue.push(key); setTimeout(p3Pump, 0); }
  return P3_NO;
}
function p3Bytes(b64) { var s = atob(b64), n = s.length, a = new Uint8Array(n); for (var i = 0; i < n; i++) a[i] = s.charCodeAt(i); return a; }
function p3Set(key, url) {
  P3.url[key] = url;
  [].forEach.call(document.querySelectorAll('[data-p3="' + key + '"]'), function (e) { if (e.tagName === 'IMG') e.src = url; else e.setAttribute('href', url); });
  if (key === 'bg_track') document.documentElement.style.setProperty('--p3race', 'url(' + url + ')');
  if (key === 'bg_soft') document.documentElement.style.setProperty('--p3bg', 'url(' + url + ')');
}
function p3Pump() {
  if (P3.busy) return;
  /* the pictures on the page you look at first, then the ones left over from the page before (3.10.0) */
  for (var i = P3.queue.length, j = 0; j < P3.queue.length; j++) if (P3.art[P3.queue[j].split('|')[0].split('@')[0]]) { if (i > j) i = j; if (document.querySelector('[data-p3="' + P3.queue[j] + '"]')) { i = j; break; } }
  if (i >= P3.queue.length) return;
  var key = P3.queue.splice(i, 1)[0], p = key.split('|'), nm = p[0].split('@'), b64 = P3.art[nm[0]];
  if (p.length === 1 && !nm[1]) { p3Set(key, URL.createObjectURL(new Blob([p3Bytes(b64)], { type: 'image/webp' }))); p3Pump(); return; }
  P3.busy = true; var im = new Image(), done = function () { P3.busy = false; setTimeout(p3Pump, 0); };
  im.onerror = done;
  im.onload = function () { try { p3Paint(im, nm[0], nm[1], p.slice(1)).toBlob(function (b) { if (b) p3Set(key, URL.createObjectURL(b)); done(); }, 'image/webp', 0.9); } catch (e) { P3.err.push('art ' + key + ' ' + e.message); done(); } };
  im.src = 'data:image/webp;base64,' + b64;
}
/* paint: pure red, green and blue on a car or part are the team's main, second and accent colour, greys stay as they are;
   on a person only the pure green cloth changes, with a soft light so it does not look flat */
function p3Paint(im, name, mode, cols) {
  var w = im.naturalWidth, h = im.naturalHeight, c = document.createElement('canvas'); c.width = w; c.height = h;
  var x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); var D = x.getImageData(0, 0, w, h), a = D.data, C = cols.map(p3Rgb), i, j, n = a.length;
  if (name === 'crew') {   /* the pit crew: light cloth takes the team colour */
    for (i = 0; i < n; i += 4) { if (!a[i + 3]) continue; var cl = (a[i] + a[i + 1] + a[i + 2]) / 3, ck = clamp((cl - 125) / 40, 0, 1); if (((i >> 2) / w | 0) > 250) ck = 0; for (j = 0; j < 3; j++) a[i + j] = a[i + j] * (1 - ck) + cl / 215 * C[0][j] * 255 * ck; }
  } else if (/^(driver|staff)_/.test(name)) {
    var k = C[0];
    for (i = 0; i < n; i += 4) { if (!a[i + 3]) continue; var g = (a[i + 1] - Math.max(a[i], a[i + 2])) / 255; if (g <= 0.12) continue;
      var px = (i >> 2) % w, py = ((i >> 2) / w) | 0, xx = Math.abs(2 * px / (w - 1) - 1), yy = py / (h - 1), lit = 1.04 - 0.30 * clamp((xx - 0.15) / 0.85, 0, 1) - 0.10 * clamp((yy - 0.8) / 0.2, 0, 1);
      a[i] = a[i] + 255 * g * k[0] * lit; a[i + 1] = a[i + 1] - 255 * g + 255 * g * k[1] * lit; a[i + 2] = a[i + 2] + 255 * g * k[2] * lit; }
  } else {
    for (i = 0; i < n; i += 4) { if (!a[i + 3]) continue; var r = a[i] / 255, gg = a[i + 1] / 255, b = a[i + 2] / 255, lo = Math.min(r, gg, b), q0 = r - lo, q1 = gg - lo, q2 = b - lo, t = clamp((Math.max(q0, q1, q2) - 0.10) / 0.12, 0, 1); if (!t) continue;
      for (j = 0; j < 3; j++) { var o = lo * 0.75 + q0 * C[0][j] + q1 * C[1][j] + q2 * C[2][j], p = a[i + j] / 255; a[i + j] = 255 * clamp(o * t + p * (1 - t), 0, 1); } }
  }
  x.putImageData(D, 0, 0);
  if (mode === 'sq') {   /* parts: cut to the drawing and centred on a square */
    var x0 = w, y0 = h, x1 = 0, y1 = 0; for (i = 3; i < n; i += 4) if (a[i] > 8) { var X = (i >> 2) % w, Y = ((i >> 2) / w) | 0; if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; }
    var bw = x1 - x0 + 1, bh = y1 - y0 + 1, m = Math.max(bw, bh), s = 200, e = document.createElement('canvas'); e.width = e.height = s; var z = s / m, ex = e.getContext('2d'); ex.imageSmoothingQuality = 'high'; ex.drawImage(c, x0, y0, bw, bh, (s - bw * z) / 2, (s - bh * z) / 2, bw * z, bh * z); return e;
  }
  if (mode === 'bp' || mode === 'bpr') {   /* a blueprint: the edges of the drawing in pale blue */
    var lum = new Float32Array(w * h), al = new Float32Array(w * h), Z = w * h, B = new Float32Array(Z), nb = [-1, 1, -w, w]; for (i = 0; i < Z; i++) { al[i] = a[i * 4 + 3]; lum[i] = al[i] ? a[i * 4] * 0.3 + a[i * 4 + 1] * 0.59 + a[i * 4 + 2] * 0.11 : 0; }
    for (i = w + 1; i < Z - w - 1; i++) B[i] = (lum[i] * 4 + (lum[i - 1] + lum[i + 1] + lum[i - w] + lum[i + w]) * 2 + lum[i - w - 1] + lum[i - w + 1] + lum[i + w - 1] + lum[i + w + 1]) / 16;
    for (i = w + 1; i < Z - w - 1; i++) { var gx = (B[i + 1] - B[i - 1]) / 2, gy = (B[i + w] - B[i - w]) / 2, E = al[i] > 40 ? Math.min(255, Math.sqrt(gx * gx + gy * gy) * 9) : 0, O = 0; for (var q = 0; q < 4; q++) O = Math.max(O, al[i] - al[i + nb[q]]); a[i * 4] = 205; a[i * 4 + 1] = 225; a[i * 4 + 2] = 255; a[i * 4 + 3] = Math.max(E, Math.min(255, O * 2), al[i] * 0.13); }
    x.putImageData(D, 0, 0); if (mode === 'bp') return c;
  }
  if (mode === 'r' || mode === 'rs' || mode === 'bpr') { var u = document.createElement('canvas'), k9 = mode === 'rs' ? 0.27 : 1; u.width = Math.round(h * k9); u.height = Math.round(w * k9); var ux = u.getContext('2d'); ux.imageSmoothingQuality = 'high'; ux.translate(0, u.height); ux.rotate(-Math.PI / 2); ux.scale(k9, k9); ux.drawImage(c, 0, 0); return u; }   /* nose to the left; rs = small */
  return c;
}
function p3Img(key, alt, attr) { return '<img data-p3="' + key + '" src="' + p3Url(key) + '" alt="' + esc(alt || '') + '"' + (attr ? ' ' + attr : '') + '>'; }
/* the pit crew picture is already in the page for the pit stop game */
function p3Crew(t, alt, attr) { if (!P3.art.crew) { var v = getComputedStyle(document.documentElement).getPropertyValue('--mx-pit-crew-image'), m = /base64,([^)"']+)/.exec(v); if (m) P3.art.crew = m[1]; } return p3Img('crew|' + p3Ink(t.color), alt, attr); }
function p3Svg(key, cls) { return '<svg class="' + (cls || 'ic') + '" viewBox="0 0 64 64"><image data-p3="' + key + '" href="' + p3Url(key) + '" width="64" height="64"/></svg>'; }
/* icons by the short names the pages use */
var P3_IC = { hq: 'fac', race: 'wheel', pace: 'watch', cons: 'target', wet: 'rain', fb: 'chat', team: 'people' }, P3_PT = { fw: 'fw', rw: 'rw', fl: 'fl', sus: 'su', su: 'su', brk: 'br', br: 'br', cool: 'co', co: 'co', gb: 'gb', pu: 'pu' };
var P3_AERO = '<svg class="ic" viewBox="0 0 32 32"><g fill="none" stroke-width="2.6" stroke-linecap="round"><path d="M2 12h16a4 4 0 1 0-4-4" stroke="#33416e"/><path d="M2 17.500h23a4.500 4.500 0 1 1-4.500 4.500" stroke="#d62839"/><path d="M2 23h10a3.500 3.500 0 1 1-3.500 3.500" stroke="#9aa5bd"/></g></svg>';
var P3_LN = { aero: P3_AERO, over: '<svg class="ic" viewBox="0 0 32 32"><path d="M4 7l9 9-9 9" fill="none" stroke="#9aa5bd" stroke-width="5"/><path d="M15 7l9 9-9 9" fill="none" stroke="#d62839" stroke-width="5"/></svg>', eye: '<svg class="ic" viewBox="0 0 32 32"><path d="M2 16C7 8 25 8 30 16 25 24 7 24 2 16z" fill="#fff" stroke="#1b2f66" stroke-width="2.500"/><circle cx="16" cy="16" r="5" fill="#d62839"/></svg>' };
function p3I(k, team) {
  if (P3_LN[k]) return P3_LN[k];
  if (P3_PT[k]) { var t = team || (S && typeof offMyTeam === 'function' ? offMyTeam(S) : null), L = t ? p3Liv(t) : ['#d62839', '#ffffff', '#f5c518']; return p3Svg('part_' + P3_PT[k] + '@sq|' + L.join('|')); }
  return p3Svg('icon_' + (P3_IC[k] || k));
}
function p3Liv(t) { try { var L = carLivery(t); return [L.b, L.s, L.a].map(function (c) { return /^#[0-9a-f]{3,6}$/i.test(c) ? c : '#888888'; }); } catch (e) { return [t.color || '#888888', '#ffffff', '#222222']; } }
/* view: top (nose up), topr (nose left), side, front, angle */
function p3CarKey(t, view) { return 'car_' + (view === 'topr' ? 'top@r' : view === 'plan' ? 'top@bp' : view === 'planr' ? 'top@bpr' : view) + '|' + p3Liv(t).join('|'); }
function p3Car(t, view, alt, attr) { return p3Img(p3CarKey(t, view), alt, attr); }
function p3Spon(name) { var i = -1; SPX_BRANDS.some(function (b, j) { if (b[0] === name) { i = j; return true; } return false; }); return i < 0 ? '<svg class="sp3" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#e4ddcf"/><text x="32" y="42" text-anchor="middle" font-size="28" font-weight="700" fill="#33416e">' + esc(String(name || '?')[0]) + '</text></svg>' : p3Svg('sponsor_' + ('0' + i).slice(-2), 'sp3'); }
function p3Logo(t, size) { return teamLogo(t.name, t.color, size || 48); }
function p3Flag(nat, attr) { nat = String(nat || '').toUpperCase(); return FLAG_SVGS[nat] ? '<img src="' + FLAG_SVGS[nat] + '" alt="' + esc(natName(nat)) + '"' + (attr ? ' ' + attr : '') + '>' : ''; }
/* ---------- faces: by home region, the least used one first, kept in the save so a person keeps his face ---------- */
var P3_RG = { GB: 'W', DE: 'W', FR: 'W', NL: 'W', BE: 'W', AT: 'W', CH: 'W', FI: 'W', SE: 'W', DK: 'W', IE: 'W', PL: 'W', NO: 'W', US: 'W', CA: 'W', AU: 'W', NZ: 'W', IT: 'S', ES: 'S', MC: 'S', PT: 'S', BG: 'S', TR: 'S', AZ: 'S',
  BR: 'L', AR: 'L', MX: 'L', CO: 'L', JP: 'A', CN: 'A', KR: 'A', SG: 'A', TH: 'E', MY: 'E', ID: 'E', IN: 'M', LK: 'M', AE: 'M', QA: 'M', BH: 'M', ZA: 'B' },
  P3_MIX = { GB: 6, FR: 5, US: 4, NL: 7, BE: 8, BR: 3, CA: 7, CO: 5, PT: 8, DE: 12 },   /* one in so many has the mixed-heritage set */
  P3_DF = { W: [11, 13, 15, 16, 12, 71, 72, 73, 74, 75, 76, 81, 82, 83, 84, 85, 86], S: [21, 22, 23, 24, 25, 26, 14, 36], L: [31, 32, 33, 34, 35, 36, 56], A: [41, 43, 45, 46, 91, 92, 93, 94, 95, 96], E: [42, 44, 46, 97, 98, 99, 100, 101, 102], B: [51, 52, 53, 54, 55, 56], M: [61, 62, 63, 64, 65, 66] },
  P3_SF = { m: { W: [32, 35, 41, 11, 46], S: [46, 11, 34, 32], L: [36, 44, 46], A: [13, 45], E: [33, 13, 45], B: [31, 43, 44], M: [15, 34, 42] }, w: { W: [14, 22, 26], S: [25, 26, 14], L: [16, 25], A: [21, 16], E: [16, 21], B: [12, 24], M: [23, 25] } },
  P3_OLD = { 11: 1, 32: 1, 43: 1, 45: 1, 21: 1, 36: 1 };
var P3_SEED = { 'd:Wuttichai Phromma': 46, 'd:Shawn Ng': 43, 'd:Marco Bellini': 23, 'd:Austin Prescott': 11, 'd:Henrique Azevedo': 36, 'd:Georgi Todorov': 21, 'd:Radoslav Yankov': 24, 'd:Ollie Fenwick': 16 };
/* a driver career keeps its faces in S.p3f; if you go on as a team principal, the drivers keep theirs */
function p3FaceMap() { var m = S.mgr, o = S.p3f; if (!m) return S.pi >= 0 ? o || (S.p3f = {}) : { }; if (!m.p3f) { m.p3f = {}; for (var k in o) if (k[0] === 'd') m.p3f[k] = o[k]; } return m.p3f; }
function p3FaceNo(id, nat, kind, sex, age, name) {
  var M = p3FaceMap(), k = (kind === 'd' ? 'd:' : 's:') + id; if (M[k]) return M[k];
  if (kind === 'd' && name && P3_SEED['d:' + name]) return M[k] = P3_SEED['d:' + name];
  nat = String(nat || '').toUpperCase(); var rg = P3_RG[nat] || 'W', h = hashS(k + '|face'); if (P3_MIX[nat] && Math.floor(h * 9973) % P3_MIX[nat] === 0) rg = 'B';
  var L = kind === 'd' ? P3_DF[rg] : P3_SF[sex === 'w' ? 'w' : 'm'][rg], used = {}, best = null, bs = 1e9;
  for (var x in M) if (x[0] === kind) used[M[x]] = (used[M[x]] || 0) + 1;
  L.forEach(function (n, i) { var s = (used[n] || 0) * 10 + (kind === 's' && age ? ((age >= 52) === !!P3_OLD[n] ? 0 : 4) : 0) + hashS(k + '|' + n) + i * 0.01; if (s < bs) { bs = s; best = n; } });
  M[k] = best; return best;
}
function p3Disc(key, disc) { return disc ? '<svg class="fc3" viewBox="0 0 100 100" style="clip-path:circle(50%)"><circle cx="50" cy="50" r="50" fill="' + disc + '"/><image data-p3="' + key + '" href="' + p3Url(key) + '" x="4" y="8" width="92" height="92"/></svg>' : '<svg class="fc3" viewBox="0 0 100 100" preserveAspectRatio="xMidYMax meet"><image data-p3="' + key + '" href="' + p3Url(key) + '" width="100" height="100"/></svg>'; }
function p3Face(d, team, disc) { var c = team ? team.color : '#6b7290'; return p3Disc('driver_' + p3FaceNo(d.uid || d.name, d.nat, 'd', '', 0, d.name) + '|' + c, disc); }
function p3Staff(p, team, disc) { var w = typeof staffIsF === 'function' && staffIsF(p); return p3Disc('staff_' + p3FaceNo(p.name, p.nat, 's', w ? 'w' : 'm', p.age) + '|' + (team ? team.color : '#6b7290'), disc); }
/* ---------- small helpers ---------- */
function p3Ord(n) { var k = n % 100; return n + (k > 10 && k < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'); }
function p3Rc(n, N) { return n <= 3 ? 'g' : n >= (N || 10) - 1 ? 'b' : ''; }
function p3M(v) { v = +v || 0; return (v < 0 ? '−' : '') + payTxt(Math.abs(v)); }
function p3M1(v) { v = +v || 0; return (v < 0 ? '−' : '') + '$' + Math.abs(v).toFixed(1) + 'M'; }
function p3Pl(n, w, ws) { return n + ' ' + (n === 1 ? w : ws || w + 's'); }
function p3Last(d) { var m = / ((?:van der|van den|van|von|de la|de|da|dos|di|del|della|le|ten) \S+)$/i.exec(d.name || ''); return m ? m[1] : lastName(d); }
function p3Rank(S, t, f) { var v = f(t); return 1 + S.teams.filter(function (x) { return f(x) > v + 1e-9; }).length; }
function p3Go(tab, sub, arg) { return 'data-act="p3-go" data-v="' + tab + '|' + (sub || '') + '|' + (arg == null ? '' : arg) + '"'; }
function p3Card(cls, icon, title, link, body) { return '<section class="cd ' + (cls || '') + '"><h3>' + (icon ? '<span>' + p3I(icon) + '</span>' : '') + title + (link || '') + '</h3>' + body + '</section>'; }
function p3Tg(items, cur, act, style) { return '<div class="tg"' + (style ? ' style="' + style + '"' : '') + '>' + items.map(function (x) { return '<button class="' + (x[0] === cur ? 'on' : '') + '" data-act="' + act + '" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>'; }
function p3Races(S, uid) { return (S.rr || []).filter(function (r) { return r.s === S.season && (r.league || 'f1') === 'f1'; }).sort(function (a, b) { return a.r - b.r; }); }
function p3Short(t) { return t.name.replace(/ (F1 Team|Racing|Motorsport|F1|Grand Prix|GP)$/, '').replace(/^Scuderia /, ''); }
function p3Note(icon, a, b, cls) { return '<div class="wr ' + (cls || '') + '">' + p3I(icon) + '<span><b>' + a + '</b>' + b + '</span></div>'; }
/* a car rating as it is shown: new parts at their wind tunnel number, reliability with the power unit's half; i = one of your two cars */
function p3CarV(S, x, k, i) { var v = x === offMyTeam(S) && prtOn(S) ? prtSeenCar(S, x, prtState(S), k, i) : x.car[k]; return k === 'rel' && typeof relEff === 'function' ? v + relEff(S, x) - x.car.rel : v; }
function p3PaceV(S, x, i) { return (p3CarV(S, x, 'aero', i) + p3CarV(S, x, 'engine', i) + p3CarV(S, x, 'chassis', i)) / 3; }
function p3RankV(S, t, f, v) { if (v == null) v = f(t); return 1 + S.teams.filter(function (x) { return x !== t && f(x) > v + 1e-9; }).length; }
var P3_ARE = [['aero', 'aero', 'Aero'], ['engine', 'pu', 'Power'], ['chassis', 'su', 'Chassis'], ['rel', 'shield', 'Reliability']];
function p3Area(k) { for (var i = 0; i < 4; i++) if (P3_ARE[i][0] === k) return P3_ARE[i]; return P3_ARE[0]; }
/* ---------- the shell ---------- */
var P3_NAV = [['hq', 'Home', '<path d="M3.500 11 12 4l8.500 7M6 9.500V20h12V9.500M10 20v-6h4v6"/>'], ['sea', 'Season', '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8M10 17h4"/>'], ['car', 'Car', '<path d="M3 15l2-5h14l2 5v3H3zM7 18v2M17 18v2M5 13h14"/><circle cx="7.5" cy="15.5" r="1"/><circle cx="16.5" cy="15.5" r="1"/>'],
  ['drv', 'Drivers', '<circle cx="12" cy="8" r="4"/><path d="M4 20c1-4 4-6 8-6s7 2 8 6"/>'], ['staff', 'Team', '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.500"/><path d="M15.500 14.200c3 .2 5.500 2.600 5.500 5.800"/>'], ['you', 'You', '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2.500"/><path d="M5.500 16.500c.5-1.800 1.800-2.500 3.500-2.500s3 .7 3.500 2.500M15 9.500h3.500M15 13h3.500"/>']];
function p3Top(S, t) {
  var n = seasonRounds(S), over = S.round >= n, ci = over ? null : S.cal[S.round], c = ci != null ? (circuitFor(S, ci) || CIRCUITS[ci]) : null, f = t.fin || {};
  return '<header class="pcx-top"><div class="pcx-team"><i class="p3lg">' + p3Logo(t, 30) + '</i><div><b>' + esc(t.name) + '</b><small>Team principal, ' + esc(S.mgr.name || '') + '</small></div></div>' +
    '<div class="pcx-rd"><small>Season ' + S.season + (over ? '' : ', round ' + (S.round + 1) + ' of ' + n) + '</small><b>' + (c ? esc(c.name) : 'Season over') + '</b></div>' +
    '<div class="p3sr"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500 21 21"/></svg><input id="p3q" type="search" placeholder="Search drivers, teams, races" aria-label="Search" autocomplete="off"><div id="p3qr"></div></div>' +
    '<div class="pcx-kpis"><div class="pcx-kpi"><small>' + (ownbIs(S, t) ? 'Bank' : 'Cash') + '</small><b>' + (Number.isFinite(f.cash) ? p3M(ownbIs(S, t) ? S.mgr.own.bank : f.cash) : '–') + '</b></div></div><div class="pcx-act"><button class="pcx-btn gh" data-act="menu">Menu</button></div></header>';
}
function p3Rail(tab) {
  return '<nav class="pcx-rail">' + P3_NAV.map(function (x) { return '<button class="' + (tab === x[0] ? 'on' : '') + '" data-act="mhq-tab" data-v="' + x[0] + '"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + x[2] + '</svg><span>' + x[1] + '</span></button>'; }).join('') + '</nav>';
}
function p3Style(list) {
  var key = list.join(); if (P3.stack === key) return; P3.stack = key;
  var e = document.getElementById('p3style'); if (!e) { e = document.createElement('style'); e.id = 'p3style'; document.head.appendChild(e); }
  e.textContent = list.length ? (list.indexOf('ph') >= 0 ? list : list.concat('core', 'dlg')).map(function (n) { var s = document.getElementById('p3css-' + n); return s ? s.textContent : ''; }).join('\n') : '';
}
function p3Cls(x) { return 'pcx mhq lt h3 ' + (x || ''); }
function p3Vars(t) { var c = p3Ink(t.color); return '--tc:' + c + ';--td:' + p3Mix(c, '#000000', 0.17) + ';--tl:' + p3Mix(c, '#ffffff', 0.9); }
function p3On() { return P3.on && !P3.dead && pcxOn(); }
function p3Tab() { var t = UI.mtab || 'hq'; if (t === 'fin') { P3.st.sub.staff = 'money'; t = UI.mtab = 'staff'; } return t; }
function p3Sub(tab) { var p = P3.pages[tab], s = P3.st.sub[tab]; return p && p.subs && p.subs.some(function (x) { return x[0] === s; }) ? s : p && p.subs ? p.subs[0][0] : ''; }
function p3Tabs(tab) { var p = P3.pages[tab], c = p3Sub(tab); return '<div class="tbs">' + p.subs.map(function (x) { return '<button class="' + (x[0] === c ? 'on' : '') + '" ' + p3Go(tab, x[0]) + '>' + x[1] + '</button>'; }).join('') + '</div>'; }
function p3View() {
  var t = offMyTeam(S), tab = p3Tab(), p = P3.pages[tab], sub = p3Sub(tab);
  if (typeof mgrGhost === 'function') mgrGhost(S);
  p3Load(); p3Url('bg_track'); p3Url('bg_soft');
  var body = p.html(S, t, sub);
  p3Style(typeof p.css === 'function' ? p.css(sub) : p.css);
  return pcxCss() + '<div class="' + p3Cls() + '" style="' + p3Vars(t) + '">' + p3Top(S, t) + p3Rail(tab) + '<main class="pcx-main" data-p="' + tab + '-' + sub + '">' + body + '</main></div>';
}
/* a dialog of the new screens; html is the whole .zdl box */
function p3Modal(html) { showModal(html); var b = document.querySelector('.modal .mbox'); if (!b) return; b.parentNode.className = 'modal p3m'; b.className = 'pcx zz mhq lt h3'; b.setAttribute('style', p3Vars(offMyTeam(S))); b.innerHTML = '<div class="zov">' + html + '</div>'; }
function p3Fail(where, e) { P3.err.push(where + ': ' + (e && e.stack || e)); if (typeof console !== 'undefined') console.error(where, e); }
(function () {
  if (typeof A !== 'undefined') {
    A['p3-go'] = function (d) { var p = String(d.v).split('|'); UI.mtab = p[0]; if (p[1]) P3.st.sub[p[0]] = p[1]; P3.st.arg = p[2] || ''; P3.st.argFor = p[0] + '-' + (p[1] || ''); render(); };
    A['p3-set'] = function (d) { var p = String(d.v).split('|'); P3.st[p[0]] = p[1]; render(); };
  }
  if (typeof document !== 'undefined') document.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.h3 [role=button]')) { e.preventDefault(); e.target.click(); } });
  if (typeof vMhq === 'function') { var v0 = vMhq; vMhq = function () {
    if (p3On() && S && mhqOn(S) && P3.pages[p3Tab()]) { try { return p3View(); } catch (e) { p3Fail('page ' + UI.mtab + ' ' + p3Sub(UI.mtab || 'hq'), e); } }
    p3Style([]); return v0.apply(this, arguments);
  }; }
  if (typeof render === 'function') { var r0 = render; render = function () {
    var K = {}, X = {}; [].forEach.call(document.querySelectorAll('[data-k]'), function (e) { K[e.dataset.k] = e.scrollTop; X[e.dataset.k] = e.scrollLeft; });
    var out = r0.apply(this, arguments), m = document.querySelector('.h3,.ph');
    [].forEach.call(document.querySelectorAll('[data-k]'), function (e) { if (K[e.dataset.k]) e.scrollTop = K[e.dataset.k]; if (X[e.dataset.k]) e.scrollLeft = X[e.dataset.k]; });
    if (!m) { if (P3.stack) p3Style([]); return out; }
    var tab = UI.mtab || 'hq', p = P3.pages[tab]; try { if (p && p.after && document.querySelector('.pcx-main[data-p]')) p.after(m, p3Sub(tab)); } catch (e) { p3Fail('after ' + tab, e); }
    return out;
  }; }
})();
