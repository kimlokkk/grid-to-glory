/* ===== Pictures and faces on the driver's phone pages (3.6.0) =====
   Backdrops: eight pictures of a track (sun, night, rain, street, desert, forest, sea, tropics), picked by the circuit and by a wet
     race. Scenes: the podium, the contract on the table, the press room. They come in their own file (art3-scene.js), loaded only by
     the driver's phone pages; until it is in, the old track picture stands there.
   Faces: every driver has one (p3Face), kept in the save (S.p3f; a manager career has its own map in S.mgr.p3f). You pick yours, and
     your helmet, on the You page and in the creator. Only a look: nothing here touches the dice or the race. */
var SCN = { by: ['trop', 'sea', 'street', 'sun', 'des', 'forest', 'forest', 'sun', 'trop', 'sea', 'sun', 'forest', 'sea', 'sun', 'forest', 'sea', 'forest', 'street', 'night', 'des', 'night', 'night', 'night'] };
/* the ground of the replay: grass, its stripes, the trees; the last one = few trees */
var SCN_G = { des: ['#e0bd84', '#d8b378', ['#8f9a5a', '#a08a52', '#7f8a4c'], 1], night: ['#35593f', '#2f5139', ['#1f3d2c', '#264733', '#1b3627'], 0], street: ['#a9b0ba', '#a0a8b3', ['#4b8d4b', '#5a9a55', '#3f7d45'], 1], forest: ['#5f9a4e', '#569147', ['#24532f', '#2d6238', '#1e4829'], 0], sun: ['#93ad56', '#89a44e', ['#4f7a3a', '#5d8742', '#456d34'], 0], trop: ['#63b356', '#59a94d', ['#2f8a45', '#3b9a4e', '#277a3b'], 0], sea: ['#8dbb62', '#83b158', ['#4b8d4b', '#5a9a55', '#3f7d45'], 0] };
function scnLoad() {
  if (P3.packs.scene || typeof document === 'undefined') return; P3.packs.scene = 1;
  var s = document.createElement('script'); s.async = true; s.src = p3ArtUrl('scene'); s.onerror = function () { P3.packs.scene = 0; SCN.dead = true; }; document.head.appendChild(s);
}
function scnKey(ci, wet) { return wet ? 'rain' : SCN.by[ci] || 'sun'; }
/* a picture as a CSS value; the old track picture until it is ready */
function scnCss(k) { if (!SCN.dead) { scnLoad(); p3Url('sc_' + k); } return 'var(--sc-' + k + ',var(--p3race))'; }
/* a race was wet when the track was wet for a good part of it */
function scnWet(R) { if (!R) return false; var F = typeof TVR !== 'undefined' && TVR.R === R ? TVR.F : [], n = F.filter(function (f) { return f.w > 0.28; }).length; return F.length > 12 ? n > F.length * 0.35 : (R.wet || 0) > 0.28; }
function scnWk(wk) { return scnKey(wk.ci, scnWet(wk.R || (wk.old && wk.old.R))); }
/* ---------- faces ---------- */
var SCN_ALL = [11, 12, 13, 15, 16, 71, 72, 73, 74, 75, 76, 81, 82, 83, 84, 85, 86, 21, 22, 23, 24, 25, 26, 14, 31, 32, 33, 34, 35, 36, 41, 43, 45, 46, 42, 44, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 51, 52, 53, 54, 55, 56, 61, 62, 63, 64, 65, 66];
function scnRg(nat) { return P3_DF[P3_RG[String(nat || '').toUpperCase()] || 'W']; }
function scnDef(nat) { var L = scnRg(nat); return L[Math.floor(hashS('look|' + nat) * 7919) % L.length]; }
function scnImg(n, c) { return p3Disc('driver_' + n + '|' + c); }
/* your face first, so nobody else gets it */
function scnMine(S) { var p = me(), M = p3FaceMap(), k = 'd:' + (p.uid || p.name); if (!M[k]) { M[k] = scnDef(p.nat); } return M[k]; }
function scnFace(d, t) { if (S.pi >= 0) scnMine(S); return p3Face(d, t); }
/* you take a face: whoever had it gets another one */
function scnTake(S, n) { var p = me(), M = p3FaceMap(), k = 'd:' + (p.uid || p.name); if (SCN_ALL.indexOf(+n) < 0) return; Object.keys(M).forEach(function (x) { if (x[0] === 'd' && x !== k && M[x] === +n) delete M[x]; }); M[k] = +n; }
function scnGrid(cur, nat, c, act) {
  var A1 = scnRg(nat), L = A1.concat(SCN_ALL.filter(function (n) { return A1.indexOf(n) < 0; }));
  return '<div class="fcg" data-k="fcg">' + L.map(function (n, i) { return '<button class="' + (n === cur ? 'on' : '') + '" aria-pressed="' + (n === cur) + '" aria-label="Face ' + (i + 1) + '" data-act="' + act + '" data-v="' + n + '">' + scnImg(n, c) + '</button>'; }).join('') + '</div>';
}
/* ---------- your look: the face and the helmet in one sheet ---------- */
function scnOpen() { var p = me(); UI.draft = { v8: 1, look: 1, step: 2, first: p.name, last: '', name: p.name, nat: p.nat, num: p.num, age: p.age, team: 7, arch: 'pace', helm: Object.assign({}, p.helm || helmetLivery(p)), face: scnMine(S) }; D3.st.sh = 'look'; D3.st.lt = D3.st.lt || 'f'; D3.st.ct = 'd'; }
function scnSheet(S, t) {
  var d = UI.draft; if (!d || !d.look) { scnOpen(); d = UI.draft; } var f = D3.st.lt !== 'h', col = p3Ink(t.color);
  return p3qSheet('<div class="qhh1"><h2>Your look</h2><button class="qx" data-act="d3-qx" aria-label="Close"></button></div><section class="lkv" style="--tc:' + col + '"><i class="la">' + scnImg(d.face, t.color) + '</i><i class="lb">' + helmetSVG({ name: '', num: d.num, helm: d.helm, id: -9 }, 120, false) + '</i></section>' + d3Seg([['f', 'Face'], ['h', 'Helmet']], f ? 'f' : 'h', 'lt') +
    (f ? scnGrid(d.face, d.nat, t.color, 'lk-face') : '<div class="lkh">' + d3eHelm(d) + '</div>'), 'lks', '<button class="qgo" data-act="lk-save">Save your look</button>').replace(/p3-qx/g, 'd3-qx');
}
/* ---------- the podium and the champion on the picture ---------- */
function scnPod(C, S) {
  var m = function (i, k) { var f = C[i].car, t = S.teams[f.d.team]; return '<div class="p' + (i + 1) + (f.isP ? ' me' : '') + '"><s>' + p3Cup(k) + '</s><i>' + scnFace(f.d, t) + '</i><u>' + (i + 1) + '</u><span><b>' + esc(p3Last(f.d)) + '</b><small>' + esc(p3Short(t)) + '</small></span></div>'; };
  return '<div class="pdx">' + m(1, 'silver') + m(0, 'gold') + m(2, 'bronze') + '</div>';
}
/* ---------- the contract ---------- */
function scnSign(t, name, mv, ren, yrs, pay, next) {
  var pen = function (c, d) { return '<svg class="' + c + '" viewBox="0 0 200 60" aria-hidden="true"><path pathLength="100" d="' + d + '"/></svg>'; }, sn = tvScene('sign', t, '<div class="sgnx" style="--bgs:' + scnCss('sign') + '">' + pen('sg1', 'M8 40C28 4 38 62 58 26S98 6 118 34s42 18 74-16') + pen('sg2', 'M8 34c14-30 26 26 38-4s16-22 26 6 22 10 34-10 20-10 30 6 26 8 52-8') + '</div><div class="tvt"><small>Official</small><h1>' + (mv ? 'A new team' : ren ? 'You stay' : 'Signed') + '</h1><p>' + esc(p3Short(t)) + '</p></div><section class="sgc"><i>' + scnFace(me(), t) + '</i><span><b>' + esc(name) + '</b>' + d3eNums([[yrs, yrs === 1 ? 'Season' : 'Seasons'], [payTxt(pay), 'A season']]) + '</span><s>' + p3Logo(t, 46) + '</s></section><div class="vft"><button class="yes" data-act="tv-skip">Continue</button></div>', next);
  tvLater(900, function () { tvVib(40); }); return sn;
}
(function () {
  if (typeof A === 'undefined' || typeof document === 'undefined') return;
  var s0 = p3Set; p3Set = function (key, url) { if (/^sc_/.test(key)) document.documentElement.style.setProperty('--' + key.replace('_', '-'), 'url(' + url + ')'); return s0.apply(this, arguments); };
  A['lk-open'] = function () { scnOpen(); render(); };
  A['lk-face'] = function (d) { if (UI.draft) UI.draft.face = +d.v; render(); };
  A['lk-save'] = function () { var d = UI.draft; if (d && d.look) { me().helm = Object.assign({}, d.helm); scnTake(S, d.face); UI.draft = null; save(); } D3.st.sh = ''; render(); };
  var q0 = A['d3-qx']; A['d3-qx'] = function () { if (D3.st.sh === 'look' && UI.draft && UI.draft.look) UI.draft = null; return q0.apply(this, arguments); };
  /* the creator: the face you picked goes into the new save */
  var g0 = A['new-go']; A['new-go'] = function () { var d = UI.draft, f = d && (d.face || scnDef(d.nat)), old = S, r = g0.apply(this, arguments); try { if (r !== false && f && S && S !== old && S.pi >= 0) { scnTake(S, f); save(); } } catch (e) { p3Fail('your face', e); } return r; };
  var y0 = ceremonyModal; ceremonyModal = function (t, name, mv, ren, yrs, pay) { if (d3ePro() && tvOn()) { try { closeModal(); scnSign(t, name, mv, ren, yrs, pay, function () { render(); }); return; } catch (e) { p3Fail('contract scene', e); if (TVS.el) { TVS.next = null; tvShut(); } } } return y0.apply(this, arguments); };
})();
