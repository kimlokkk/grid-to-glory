/* ===== 3.5: watch the race again, and a picture to share (driver's phone pages). Reads the race, never changes it; no game random numbers.
   TVR        what every car did, second by second, kept only until the next race
   tvRep()    the replay: a camera above your car, with the moments of your race
   tvCard()   the share picture, made on the phone and sent only when the player taps Share */
var TVR = { R: null, F: [], M: [], im: {}, raf: 0 };
function tvRec(R, from) {   /* one frame: where each car is; 9 = in the pits, 8 = gone */
  var n = R.cars.length, s = new Float32Array(n), h = new Uint8Array(n), i, f; for (i = 0; i < n; i++) { f = R.cars[i]; s[i] = f.dnf ? f.dnfS : f.fin ? R.L : f.s; h[i] = f.dnf ? 8 : f.fin ? 7 : f.hold > 0 ? 9 : 0; }
  TVR.F.push({ s: s, h: h, w: R.wet || 0, sc: R.sc ? 1 : 0, lap: R.lap }); for (i = from; i < R.log.length; i++) TVR.M.push({ i: TVR.F.length - 1, e: R.log[i], pos: posOf(R, R.p) });
  if (R.p.fin && !R.p.dnf && TVR.fin !== R) { TVR.fin = R; TVR.M.push({ i: TVR.F.length - 1, e: { k: 'flag' }, pos: posOf(R, R.p) }); }
}
/* the best moments: yours first, then who led */
function tvMoms(R) {
  if (TVR.R !== R || TVR.F.length < 12) return []; var p = R.p, L = function (di) { return esc(p3Last(S.drivers[di])); }, o = [], rv = S.rival ? S.rival.di : -9;
  o.push({ i: 1, z: 9, st: 1, c: 'go', h: 'The start', s: 'You start ' + p3Ord(p.grid), n: 'Start' });
  TVR.M.forEach(function (m) {
    var e = m.e, me = e.b === p.di, x = null; if (m.i < 3) return;
    if (e.k === 'pass' && me) x = { z: 5 + (m.pos <= 3 ? 2 : m.pos <= 10 ? 1 : 0) + (e.a === rv ? 1 : 0), c: 'up', h: 'You pass ' + L(e.a), n: 'Overtake', d: e.a };
    else if (e.k === 'pass' && e.a === p.di) x = { z: 3 + (e.b === rv ? 1 : 0), c: 'dn', h: L(e.b) + ' passes you', n: 'Place lost', d: e.b };
    else if (e.k === 'contact' && (me || e.a === p.di)) x = { z: 8, c: 'bad', h: 'Contact with ' + L(me ? e.a : e.b), n: 'Contact' };
    else if (e.k === 'spin' && me) x = { z: 8, c: 'bad', h: 'You spin', n: 'Spin' }; else if (e.k === 'dnf' && me) x = { z: 9, c: 'bad', h: 'You are out', n: 'Out' };
    else if (e.k === 'flag') x = { z: 9, c: 'fin', h: 'You finish ' + p3Ord(m.pos), n: 'Finish', end: 1 };
    if (x) { x.i = m.i; x.s = 'Now ' + p3Ord(m.pos); x.pos = m.pos; if (e.k === 'flag' || e.k === 'dnf') x.s = 'From ' + p3Ord(p.grid); o.push(x); }
  });
  for (var k = 1; k < o.length; k++) if (o[k].i - o[k - 1].i < 2 && !o[k].end && !o[k - 1].st) o[o[k].z > o[k - 1].z ? k - 1 : k].z = 0;   /* two in the same seconds: one clip */
  o = o.filter(function (x) { return x.z > 0; }).sort(function (a, b) { return b.z - a.z || a.i - b.i; }).slice(0, 10).sort(function (a, b) { return a.i - b.i; });
  o.forEach(function (x) { x.a = x.st ? 0 : Math.max(0, x.i - 8 / TVR.dt); x.b = Math.min(TVR.F.length - 1, x.i + (x.end ? 0 : x.st ? 7 / TVR.dt : 3.6 / TVR.dt)); x.lap = Math.max(1, Math.min(R.L, TVR.F[x.i].lap)); }); return o;
}
/* the circuit in metres, smooth, with its bends */
function tvWorld(ci) {
  if (TVR.W && TVR.W.ci === ci) return TVR.W; var T = buildTrack(ci), len = (CIRCUITS[ci].km || 5) * 1000, k = len / T.total, n = Math.round(len / 6), P = [], i, j, q;
  for (i = 0; i < n; i++) { var a = posAt(T, i / n); P.push([a[0] * k, a[1] * k]); }
  for (q = 0; q < 6; q++) P = P.map(function (p, i) { var a = P[(i + n - 1) % n], b = P[(i + 1) % n]; return [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4]; });
  var N = P.map(function (p, i) { var a = P[(i + n - 1) % n], b = P[(i + 1) % n], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]; });
  var C = P.map(function (p, i) { var a = P[(i + n - 5) % n], b = P[(i + 5) % n]; var x = Math.atan2(b[1] - p[1], b[0] - p[0]) - Math.atan2(p[1] - a[1], p[0] - a[0]); return Math.atan2(Math.sin(x), Math.cos(x)); });
  var path = new Path2D(); P.forEach(function (p, i) { path[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); path.closePath();
  var bend = [], r = 0; while (r < n) { if (Math.abs(C[r]) > 0.2) { var b0 = r; while (r < n && Math.abs(C[r]) > 0.14) r++; if (r - b0 > 2) { var z = new Path2D(); for (j = b0 - 2; j <= r + 2; j++) { var g = P[(j + n) % n]; z[j === b0 - 2 ? 'moveTo' : 'lineTo'](g[0], g[1]); } bend.push(z); } } r++; }
  var trees = []; for (i = 0; i < 900; i++) { var h = Math.floor(hashS(ci + 'tr' + i) * n), side = hashS(ci + 'ts' + i) < 0.5 ? -1 : 1, o = 34 + hashS(ci + 'to' + i) * 95, x = P[h][0] + N[h][0] * o * side, y = P[h][1] + N[h][1] * o * side, ok = true; for (j = 0; j < n && ok; j += 3) if (Math.hypot(P[j][0] - x, P[j][1] - y) < 31) ok = false; if (ok) trees.push([x, y, 4 + hashS(ci + 'tz' + i) * 5, i % 3]); }
  var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; P.forEach(function (p) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
  return (TVR.W = { ci: ci, P: P, N: N, C: C, n: n, len: len, path: path, bend: bend, trees: trees, box: [x0 - 260, y0 - 260, x1 + 260, y1 + 260] });
}
function tvAt(W, s) { var f = s - Math.floor(s), u = f * W.n, i = Math.floor(u) % W.n, j = (i + 1) % W.n, k = u - Math.floor(u), m = function (A) { return [A[i][0] + (A[j][0] - A[i][0]) * k, A[i][1] + (A[j][1] - A[i][1]) * k]; }, p = m(W.P), q = m(W.N); return { x: p[0], y: p[1], nx: q[0], ny: q[1], a: Math.atan2(-q[0], q[1]), c: W.C[i] + (W.C[j] - W.C[i]) * k }; }
function tvSprite(t) {   /* the small painted car, or a plain one until the picture is there */
  var key = p3CarKey(t, 'topr').replace('@r', '@rs'), x = TVR.im[key]; if (x) return x.ok ? x.im : null; var u = p3Url(key); if (u === P3_NO) return null;
  x = TVR.im[key] = { im: new Image() }; x.im.onload = function () { x.ok = 1; }; x.im.src = u; return null;
}
function tvS(k, t) {   /* car k at time t, smooth between two frames */
  var F = TVR.F, i = Math.max(0, Math.min(F.length - 1, Math.floor(t))), j = Math.min(F.length - 1, i + 1), x = t - i, a = F[Math.max(0, i - 1)].s[k], b = F[i].s[k], c = F[j].s[k], d = F[Math.min(F.length - 1, j + 1)].s[k], m0 = (c - a) / 2, m1 = (d - b) / 2, x2 = x * x, x3 = x2 * x;
  if (m0 < 0 || m1 < 0 || c - b > 0.1) return b + (c - b) * x; return b * (2 * x3 - 3 * x2 + 1) + m0 * (x3 - 2 * x2 + x) + c * (3 * x2 - 2 * x3) + m1 * (x3 - x2);
}
function tvFrame(cv, R, t, st) {
  var W = tvWorld(R.ci), F = TVR.F[Math.max(0, Math.min(TVR.F.length - 1, Math.floor(t)))], g = cv.getContext('2d'), w = cv.width, h = cv.height, z = w / 122, cars = R.cars, me = cars.indexOf(R.p), wet = F.w > 0.12, L = [], i;
  for (i = 0; i < cars.length; i++) { var hh = F.h[i]; if ((hh === 8 || hh === 7 || hh === 9) && i !== me) continue; L.push({ i: i, f: cars[i], s: tvS(i, t) }); }
  var ms = L.filter(function (x) { return x.i === me; })[0].s, near = L.filter(function (x) { return Math.abs(x.s - ms) * W.len < 330; }).sort(function (a, b) { return b.s - a.s; });
  st.o = st.o || {}; near.forEach(function (x) {
    var want = 0; near.forEach(function (y) { if (y === x) return; var d = Math.abs(y.s - x.s) * W.len; if (d < 21) want += (x.i < y.i ? 1 : -1) * 3.6 * Math.min(1, (21 - d) / 8); });
    if (t < 1.6) want += (x.f.grid % 2 ? 1 : -1) * 4.4 * (1 - t / 1.6); want = clamp(want, -6.6, 6.6); x.q = tvAt(W, x.s); var bend = clamp(x.q.c * 9, -3.4, 3.4); st.o[x.i] = st.o[x.i] == null || st.cut ? want + bend : st.o[x.i] + (want + bend - st.o[x.i]) * Math.min(1, st.dt * 3.4); x.o = clamp(st.o[x.i], -7.2, 7.2);
  });
  var m = near.filter(function (x) { return x.i === me; })[0], q = m.q, ang = -q.a - Math.PI / 2; if (st.ang == null || st.cut) { st.ang = ang; } else { var da = Math.atan2(Math.sin(ang - st.ang), Math.cos(ang - st.ang)); st.ang += da * Math.min(1, st.dt * 2.6); } st.cut = false;
  var cx = q.x, cy = q.y;
  g.setTransform(1, 0, 0, 1, 0, 0); var gd = SCN_G[scnKey(R.ci)] || ['#79b35c', '#6ea852', ['#3f7d45', '#4b8d4b', '#376f43'], 0]; g.fillStyle = gd[0]; g.fillRect(0, 0, w, h); if (wet) { g.fillStyle = '#1f3350'; g.globalAlpha = 0.24; g.fillRect(0, 0, w, h); g.globalAlpha = 1; } g.translate(w / 2, h * 0.56); g.scale(z, z); g.rotate(st.ang); g.translate(-cx, -cy);
  var r = Math.hypot(w, h) / z * 0.62; g.fillStyle = wet ? p3Mix(gd[1], '#1f3350', 0.24) : gd[1]; for (var x0 = Math.floor((cx - r) / 24) * 24; x0 < cx + r; x0 += 24) if (Math.round(x0 / 24) & 1) g.fillRect(x0, cy - r, 24, 2 * r);
  g.lineJoin = g.lineCap = 'round'; W.bend.forEach(function (b) { g.strokeStyle = '#e6d5a8'; g.lineWidth = 46; g.stroke(b); });
  g.lineWidth = 25; g.strokeStyle = '#fff'; g.stroke(W.path); g.lineCap = 'butt'; W.bend.forEach(function (b) { g.strokeStyle = '#fff'; g.lineWidth = 28; g.setLineDash([]); g.stroke(b); g.strokeStyle = '#d62839'; g.setLineDash([5, 5]); g.stroke(b); }); g.setLineDash([]); g.strokeStyle = '#fff'; g.lineWidth = 24.4; g.stroke(W.path);
  g.strokeStyle = wet ? '#3b4256' : '#525a6e'; g.lineWidth = 23; g.stroke(W.path); g.strokeStyle = wet ? '#6f86ad33' : '#0000001f'; g.lineWidth = 8; g.stroke(W.path);
  var sf = tvAt(W, 0); g.save(); g.translate(sf.x, sf.y); g.rotate(sf.a); for (i = 0; i < 8; i++) for (var j = 0; j < 2; j++) { g.fillStyle = (i + j) & 1 ? '#151a33' : '#fff'; g.fillRect(-2.9 + j * 2.9, -11.5 + i * 2.9, 2.9, 2.9); } g.restore();
  for (i = 0; i < 20; i++) { var gs = tvAt(W, 1 - (12 + i * 9) / W.len), sd = i % 2 ? 1 : -1; g.save(); g.translate(gs.x + gs.nx * 4.6 * sd, gs.y + gs.ny * 4.6 * sd); g.rotate(gs.a); g.fillStyle = '#ffffffb0'; g.fillRect(6, -3.2, 0.8, 6.4); g.fillRect(2, -3.2, 4, 0.6); g.fillRect(2, 2.6, 4, 0.6); g.restore(); }
  W.trees.forEach(function (e, ti) { if (gd[3] && ti % 3 || Math.abs(e[0] - cx) > r || Math.abs(e[1] - cy) > r) return; g.fillStyle = '#00000026'; g.beginPath(); g.arc(e[0] + 2, e[1] + 2.4, e[2], 0, 7); g.fill(); g.fillStyle = gd[2][e[3]]; g.beginPath(); g.arc(e[0], e[1], e[2], 0, 7); g.fill(); g.fillStyle = '#ffffff1c'; g.beginPath(); g.arc(e[0] - e[2] * 0.25, e[1] - e[2] * 0.25, e[2] * 0.55, 0, 7); g.fill(); });
  near.slice().reverse().forEach(function (x) {
    if (F.h[x.i] === 9) return; var im = tvSprite(x.f.t), X = x.q.x + x.q.nx * x.o, Y = x.q.y + x.q.ny * x.o; g.save(); g.translate(X, Y); g.rotate(x.q.a); g.fillStyle = '#0000003d'; g.fillRect(-7, -2.4, 14, 6); if (wet) { g.fillStyle = '#ffffff30'; g.beginPath(); g.moveTo(-6, -2); g.lineTo(-26, -6); g.lineTo(-26, 6); g.lineTo(-6, 2); g.fill(); }
    if (im) { var l = 15.5, b = l * im.naturalHeight / im.naturalWidth; g.rotate(Math.PI); g.drawImage(im, -l / 2, -b / 2, l, b); }   /* the picture has its nose on the left */
    else { g.fillStyle = x.f.t.color; g.fillRect(-7, -1.6, 14, 3.2); g.fillRect(4.5, -2.8, 1.8, 5.600); g.fillRect(-7, -2.6, 1.6, 5.2); g.fillStyle = '#151a33'; [[2.4, -3], [2.4, 1.8], [-5, -3], [-5, 1.8]].forEach(function (k) { g.fillRect(k[0], k[1], 2.6, 1.3); }); } g.restore(); x.X = X; x.Y = Y;
  });
  g.setTransform(1, 0, 0, 1, 0, 0); var ca = Math.cos(st.ang), sa = Math.sin(st.ang), k = w / 390; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (wet) { g.strokeStyle = '#dfe9ff66'; g.lineWidth = 1.4 * k; g.beginPath(); for (i = 0; i < 70; i++) { var rx = Math.random() * w, ry = Math.random() * h; g.moveTo(rx, ry); g.lineTo(rx - 5 * k, ry + 17 * k); } g.stroke(); }
  var put = []; near.slice().sort(function (a, b) { return (b.i === me) - (a.i === me) || Math.abs(a.s - ms) - Math.abs(b.s - ms); }).forEach(function (x) { if (F.h[x.i] === 9) return; var dx = x.X - cx, dy = x.Y - cy, sx = w / 2 + (dx * ca - dy * sa) * z, sy = h * 0.56 + (dx * sa + dy * ca) * z, t2 = x.i === me ? 'You' : String(x.f.d.code || p3Last(x.f.d).slice(0, 3)).toUpperCase(), sd = x.o >= 0 ? 1 : -1; g.font = 'italic 700 ' + 14 * k + "px 'Chakra Petch', sans-serif"; var tw = g.measureText(t2).width + 12 * k, tx = clamp(sx + sd * 34 * k, tw / 2 + 2, w - tw / 2 - 2); if (sy < -20 || sy > h + 20 || put.some(function (o) { return Math.abs(o[0] - tx) < (o[2] + tw) / 2 && Math.abs(o[1] - sy) < 20 * k; })) return; put.push([tx, sy, tw]); g.fillStyle = x.i === me ? '#ffd23f' : p3Ink(x.f.t.color); g.beginPath(); if (g.roundRect) g.roundRect(tx - tw / 2, sy - 10 * k, tw, 20 * k, 5 * k); else g.rect(tx - tw / 2, sy - 10 * k, tw, 20 * k); g.fill(); g.fillStyle = x.i === me ? '#151a33' : '#fff'; g.fillText(t2, tx, sy + k); });
  return { L: L, ms: ms, F: F };
}
/* ---------- the replay screen ---------- */
function tvRep(from) {
  var wk = UI.wk, R = wk && wk.R, M = R ? tvMoms(R) : []; if (!M.length) { toast('No replay for this race.'); return; }
  var e = tvScene('rep', myTeam(), '<header class="tvh"><small id="rpl"></small><b id="rph"></b><button class="rpx" data-act="tv-close" aria-label="Close">' + '<svg viewBox="0 0 16 16"><path d="M3 3l10 10M13 3L3 13"/></svg></button></header><div class="rpw"><canvas id="rpc" role="img" aria-label="Replay from above your car"></canvas><div class="rpt" id="rpt"></div><div class="rpb" id="rpb"></div></div><div class="rpn" id="rpn">' + M.map(function (m, i) { return '<button data-act="rp-go" data-v="' + i + '" class="rk-' + m.c + '"><small>Lap ' + m.lap + '</small><b>' + m.n + '</b></button>'; }).join('') + '</div><div class="rpf"><button data-act="rp-step" data-v="-1">Back</button><button class="yes" data-act="rp-play" id="rpp"></button><button data-act="rp-step" data-v="1">Next</button></div>');
  e.removeAttribute('data-act'); var c = document.getElementById('rpc'), q = c.parentNode.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1); c.width = Math.round(q.width * dpr); c.height = Math.round(q.height * dpr);
  TVR.V = { M: M, R: R, k: -1, st: {}, play: true }; tvRepGo(from || 0); cancelAnimationFrame(TVR.raf); TVR.last = 0; TVR.raf = requestAnimationFrame(tvRepLoop);
}
function tvRepGo(k) {
  var V = TVR.V, m = V.M[k]; if (!m) return; V.k = k; V.t = m.a; V.hit = false; V.hold = 0; V.st.cut = true; V.st.o = {}; V.play = true; V.sig = '';
  document.getElementById('rpl').textContent = 'Lap ' + m.lap + ' of ' + V.R.L; document.getElementById('rph').innerHTML = m.h; document.getElementById('rpb').className = 'rpb';
  [].forEach.call(document.querySelectorAll('#rpn button'), function (b, i) { b.setAttribute('aria-pressed', i === k); if (i === k) { var p = b.parentNode; p.scrollTo({ left: b.offsetLeft - (p.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' }); } }); tvRepBtn();
}
function tvRepBtn() { var b = document.getElementById('rpp'), V = TVR.V; if (b) b.textContent = V.play ? 'Pause' : V.end ? 'Watch again' : 'Play'; }
function tvRepLoop(now) {
  var V = TVR.V, c = document.getElementById('rpc'); if (!c || !V || !TVS.el) { TVR.V = null; TVS.rp = null; return; } TVR.raf = requestAnimationFrame(tvRepLoop);
  var dt = TVR.last ? Math.min(0.1, (now - TVR.last) / 1000) : 0, m = V.M[V.k]; TVR.last = now; if (document.hidden) return;
  if (V.play) {
    V.t = Math.min(m.b, V.t + dt * (m.st ? 1.5 : 1.7) / TVR.dt); if (!V.hit && V.t >= m.i - (m.st ? 0.9 : m.end ? 0.15 : 0.4)) { V.hit = true; var b = document.getElementById('rpb'); b.className = 'rpb on rk-' + m.c; b.innerHTML = (m.d != null ? '<i>' + helmetSVG(S.drivers[m.d], 40) + '</i>' : '') + '<span><b>' + m.n + '</b><small>' + m.s + '</small></span>'; if (m.c === 'up') { snd('pass'); tvVib([30, 40, 60]); } else if (m.c === 'bad') { snd('crash'); tvVib(160); } else if (m.c === 'fin') { snd('crowd'); } else if (m.c === 'go') snd('go'); }
    if (V.t >= m.b) { V.hold += dt; if (V.hold > 0.9) { if (V.M[V.k + 1]) { tvRepGo(V.k + 1); return; } V.play = false; V.end = true; tvRepBtn(); } }
  }
  V.st.dt = V.play ? dt : 0.0001; var X = tvFrame(c, V.R, V.t, V.st); TVS.rp = V.play ? X.ms - Math.floor(X.ms) : null; if (SND.on && TVS.amb) tvAmb();
  if (now - (V.tw || 0) > 200) { V.tw = now;
    var A2 = X.L.slice().sort(function (a, b) { return b.s - a.s; }), i = A2.map(function (x) { return x.f.isP; }).indexOf(true), z = Math.max(0, Math.min(A2.length - 5, i - 2)), off = V.R.cars.filter(function (f, j) { return X.F.h[j] === 7 && !f.isP; }).length, sig = A2.slice(z, z + 5).map(function (x, j) { return (z + j + 1 + off) + x.f.di; }).join();
    if (sig !== V.sig) { V.sig = sig; document.getElementById('rpt').innerHTML = A2.slice(z, z + 5).map(function (x, j) { return '<p class="' + (x.f.isP ? 'me' : '') + '"><b>' + (z + j + 1 + off) + '</b><i>' + p3Logo(x.f.t, 16) + '</i>' + mwrCode(x.f) + '</p>'; }).join(''); }
  }
}
/* ---------- the share picture ---------- */
function tvSvgAlone(svg, s) {   /* the helmet with the shapes it points at, so it can be drawn on its own */
  var seen = {}, defs = '', add = function (h) { (h.match(/#[A-Za-z][\w-]*/g) || []).forEach(function (r) { var id = r.slice(1); if (seen[id]) return; seen[id] = 1; var e = document.getElementById(id); if (!e || !/svg/i.test(e.namespaceURI)) return; var x = new XMLSerializer().serializeToString(e); defs += x; add(x); }); };
  add(svg); return svg.replace(/^<svg /, '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" ').replace(/width="[^"]*" height="[^"]*"/, 'width="' + s + '" height="' + s + '"').replace(/>/, '><defs>' + defs + '</defs>');
}
function tvImg(u) { return new Promise(function (ok) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = u; }); }
function tvPic(wk) {
  var P = wk.rep.P, t = myTeam(), ds = driverStandings(S), rk = ds.indexOf(me()) + 1, w = 1080, h = 1350, c = document.createElement('canvas'), g = c.getContext('2d'), col = p3Ink(t.color); c.width = w; c.height = h;
  var hs = new XMLSerializer().serializeToString(new DOMParser().parseFromString('<div>' + helmetSVG(me(), 560, false) + '</div>', 'text/html').querySelector('svg')), url = URL.createObjectURL(new Blob([tvSvgAlone(hs.replace(/ xmlns(:xlink)?="[^"]*"/g, ''), 560)], { type: 'image/svg+xml' }));
  return Promise.all([tvImg(p3Url('sc_' + scnWk(wk)) !== P3_NO ? p3Url('sc_' + scnWk(wk)) : p3Url('bg_track')), tvImg(p3Url(p3CarKey(t, 'angle'))), tvImg(url), document.fonts && document.fonts.load ? document.fonts.load("italic 700 60px 'Chakra Petch'").catch(function () { }) : 0]).then(function (I) {
    URL.revokeObjectURL(url); var cover = function (im, y, hh) { var k = Math.max(w / im.naturalWidth, hh / im.naturalHeight), a = im.naturalWidth * k, b = im.naturalHeight * k; g.drawImage(im, (w - a) / 2, y + (hh - b) * 0.42, a, b); }, T = function (s, x, y, z, al, f, max) { var F = function () { g.font = 'italic 700 ' + z + "px 'Chakra Petch', 'Arial Narrow', sans-serif"; }; F(); while (max && g.measureText(s).width > max && z > 20) { z -= 2; F(); } g.textAlign = al || 'left'; g.fillStyle = f || '#fff'; g.fillText(s, x, y); };
    g.fillStyle = '#151a33'; g.fillRect(0, 0, w, h); if (I[0]) cover(I[0], 560, 790); var gr = g.createLinearGradient(0, 560, 0, 1350); gr.addColorStop(0, '#151a33'); gr.addColorStop(0.28, '#151a3300'); gr.addColorStop(0.7, '#151a3300'); gr.addColorStop(1, '#151a33f5'); g.fillStyle = gr; g.fillRect(0, 556, w, 794);
    g.fillStyle = col; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, 520); g.lineTo(0, 690); g.fill(); g.fillStyle = p3Mix(col, '#000000', 0.17); g.beginPath(); g.moveTo(w, 0); g.lineTo(w, 520); g.lineTo(560, 594); g.lineTo(790, 0); g.fill();
    var raw = function (s) { var e = document.createElement('textarea'); e.innerHTML = s; return e.value; }; T(raw(tvGp(S, wk.ci)) + ', season ' + S.season, 64, 100, 44, 'left', '#fff', 600); T(P.dnf ? 'DNF' : P.pos === 1 ? 'Winner' : p3Ord(P.pos), 58, 320, 210, 'left', '#fff', 560); T(me().name, 64, 412, 60, 'left', '#fff', 540); T(raw(p3Short(t)), 64, 476, 42, 'left', '#fff', 500);
    if (I[2]) { g.shadowColor = '#0009'; g.shadowBlur = 40; g.shadowOffsetY = 22; g.drawImage(I[2], 575, 70, 500, 500); g.shadowColor = 'transparent'; g.shadowBlur = g.shadowOffsetY = 0; }
    if (I[1]) { var cw = 940, ch = cw * I[1].naturalHeight / I[1].naturalWidth; g.shadowColor = '#000a'; g.shadowBlur = 40; g.shadowOffsetY = 26; g.drawImage(I[1], 70, 1085 - ch, cw, ch); g.shadowColor = 'transparent'; g.shadowBlur = g.shadowOffsetY = 0; }
    [[p3Ord(P.car.grid), 'Start'], ['+' + P.pts, 'Points'], [p3Ord(rk), 'Championship']].forEach(function (x, i) { var X = 64 + i * 324; g.fillStyle = '#0b0f22d9'; g.beginPath(); if (g.roundRect) g.roundRect(X, 1112, 304, 142, 22); else g.rect(X, 1112, 304, 142); g.fill(); T(x[0], X + 152, 1192, 72, 'center', '#fff', 270); g.font = "600 30px 'Chakra Petch', sans-serif"; g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText(x[1], X + 152, 1234); });
    T('Grid to Glory', w / 2, 1318, 38, 'center'); return new Promise(function (ok) { c.toBlob(function (b) { ok(b); }, 'image/png'); });
  });
}
function tvCard() {
  var wk = UI.wk; if (!wk || !wk.rep) return; var e = tvScene('card', myTeam(), '<header class="tvh"><small>Share your race</small><b>' + tvGp(S, wk.ci) + '</b><button class="rpx" data-act="tv-close" aria-label="Close"><svg viewBox="0 0 16 16"><path d="M3 3l10 10M13 3L3 13"/></svg></button></header><div class="crd" id="crd"><p>Making the picture</p></div><div class="rpf"><button data-act="crd-save">Save</button><button class="yes" data-act="crd-share">Share</button></div>'); e.removeAttribute('data-act'); TVR.pic = null;
  tvPic(wk).then(function (b) { var d = document.getElementById('crd'); if (!d || !b) { if (d) d.innerHTML = '<p>Could not make the picture.</p>'; return; } TVR.pic = b; if (TVR.pu) URL.revokeObjectURL(TVR.pu); TVR.pu = URL.createObjectURL(b); d.innerHTML = '<img src="' + TVR.pu + '" alt="Your race result as a picture">'; }).catch(function (x) { p3Fail('share picture', x); var d = document.getElementById('crd'); if (d) d.innerHTML = '<p>Could not make the picture.</p>'; });
}
/* the two buttons on the result */
function tvHeroBtns(wk) {
  var r = TVR.R === wk.R && TVR.F.length > 12; return '<div class="hbt">' + (r ? '<button data-act="rp-open"><i>' + P3_SVG.play + '</i>Replay</button>' : '') + '<button data-act="crd-open"><i><svg viewBox="0 0 16 16"><path d="M8 1l4 4-1.300 1.300L9 4.600V10H7V4.600L5.300 6.300 4 5zM2 8h2v5h8V8h2v7H2z"/></svg></i>Share</button></div>';
}
(function () {
  if (typeof A === 'undefined' || typeof document === 'undefined') return;
  var s0 = stepOne; stepOne = function (R) {
    var n = R.log.length, t = R.t, rec = S.pi >= 0 && R.p && d3On(); if (rec && TVR.R !== R) { TVR.R = R; TVR.F = []; TVR.M = []; TVR.ci = R.ci; TVR.dt = R.dt || 5; tvRec(R, n); }   /* the cars on the grid */
    var o = s0.apply(this, arguments); if (rec && R.t !== t) tvRec(R, n); return o;
  };
  var i0 = initRun; initRun = function () { var o = i0.apply(this, arguments); TVR.R = null; TVR.F = []; TVR.M = []; return o; };
  A['rp-open'] = function () { try { tvRep(0); } catch (e) { p3Fail('replay', e); tvShut(); } }; A['rp-go'] = function (d) { if (TVR.V) { TVR.V.end = false; tvRepGo(+d.v); } };
  A['rp-step'] = function (d) { var V = TVR.V; if (V) { V.end = false; tvRepGo(clamp(V.k + +d.v, 0, V.M.length - 1)); } };
  A['rp-play'] = function () { var V = TVR.V; if (!V) return; if (V.end) { V.end = false; tvRepGo(0); return; } V.play = !V.play; tvRepBtn(); };
  A['tv-close'] = function () { TVS.rp = null; cancelAnimationFrame(TVR.raf); TVR.V = null; tvShut(); }; A['crd-open'] = function () { tvCard(); };
  var nm = function () { return 'grid-to-glory-season-' + S.season + '-round-' + S.round + '.png'; };
  A['crd-save'] = function () { if (TVR.pic) { sfDownload(TVR.pic, nm()); toast('Picture saved.'); } };
  A['crd-share'] = function () { if (!TVR.pic) return; var f = null; try { f = new File([TVR.pic], nm(), { type: 'image/png' }); } catch (e) { } if (f && sfCanShare(f)) navigator.share({ files: [f], title: 'Grid to Glory' }).catch(function (e) { if (!e || e.name !== 'AbortError') A['crd-save'](); }); else A['crd-save'](); };
})();
