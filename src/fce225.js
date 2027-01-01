/* ===== One face, one driver (3.8.0) =====
   42 more drivers' faces (111-176, by country), so there is one for everybody on the F1, F2 and F3 grids and the reserves.
   Rule: a face that an active driver has is not given to anybody else; it is free again when he is gone from the grids. A face stays
   with its driver. Twins from older saves are put right once: you keep yours, then the known names, your own cars, then the order of the
   grid. If a region ever runs out, a driver from a lower series is doubled, never somebody in F1.
   In the car a helmet, out of the car a face: p3Fc (small, round) and p3Fb (big, head and shoulders). Only a look: no game dice. */
var FCE_N = { GB: [111, 112, 113, 114, 115, 116], IE: [111, 113, 116, 114], DE: [121, 125, 124], NL: [122, 126, 124], AT: [125, 121], CH: [123, 126], BE: [126, 124, 123], FI: [131, 133, 135], SE: [132, 133, 136], DK: [135, 134, 131], NO: [133, 134, 132, 136], PL: [131, 125],
  FR: [142, 141, 145, 123], US: [144, 141, 143, 146], CA: [142, 136, 143], AU: [144, 142, 145], NZ: [144, 116], IT: [151, 152, 153, 154, 155, 156], MC: [152, 156, 123], ES: [161, 162, 165, 146], PT: [162, 166, 161], BG: [163, 164, 161], TR: [162, 153, 161],
  BR: [171, 174, 175, 166], AR: [172, 176, 165], MX: [173, 174, 162], CO: [176, 173, 171], KR: [143], SG: [143], JP: [143, 175], IN: [115], LK: [115] };
var FCE_R = { W: [111, 113, 114, 116, 121, 122, 123, 125, 126, 131, 132, 133, 134, 135, 142, 144, 145, 146], S: [151, 152, 153, 155, 156, 161, 162, 163, 164, 165, 145, 146], L: [171, 172, 173, 174, 176, 166, 162], B: [112, 124, 136, 141, 154, 166, 171], A: [143, 175], M: [115] };
var FCE_NEAR = { W: ['S', 'L'], S: ['L', 'W'], L: ['S', 'B'], A: ['E'], E: ['A'], B: ['L'], M: [] };
/* faces that look about 30 and over, and about 20: a little push, not a rule */
var FCE_OLD = { 14: 1, 114: 1, 121: 1, 125: 1, 132: 1, 134: 1, 135: 1, 145: 1, 151: 1, 155: 1, 162: 1, 164: 1, 172: 1, 175: 1 }, FCE_YOUNG = { 111: 1, 116: 1, 122: 1, 133: 1, 136: 1, 142: 1, 152: 1, 165: 1, 173: 1 }, FCE_GREY = { 151: 1, 164: 1 };   /* grey hair: not on a boy */
Object.keys(FCE_R).forEach(function (r) { P3_DF[r] = P3_DF[r].concat(FCE_R[r]); });
(function () { var L = {}; SCN_ALL.forEach(function (n) { L[n] = 1; }); [11, 12, 13, 14, 15, 16, 17].forEach(function (s) { for (var i = 1; i < 7; i++) if (!L[s * 10 + i]) SCN_ALL.push(s * 10 + i); }); })();
/* everybody on a grid now: { uid: [place in line, colour of his team] } */
function fceAct(S) {
  var g = [S.season, S.round, S.pi, (S.drivers || []).map(function (d) { return d.uid + '.' + d.team; }).join(), (S.reserves || []).length].join('|');
  if (FCE.S === S && FCE.g === g) return FCE.a;
  var a = {}, n = 0; ['f1', 'f2', 'f3'].forEach(function (l, li) {
    var v = null; try { v = worldView(S, l); } catch (e) { } if (!v) return;
    (v.drivers || []).concat(v.reserves || []).forEach(function (d) { var k = d.uid || d.name, t = d.team >= 0 && v.teams ? v.teams[d.team] : null; if (!a[k]) a[k] = { i: n++, l: li, c: t && t.color || '#6b7290', d: d }; });
  });
  FCE.S = S; FCE.g = g; FCE.a = a; FCE.fix = true; return a;
}
var FCE = { S: null, g: '', a: {}, fix: false };
/* which faces are taken: 1 = in F2 or F3, 2 = in F1 */
function fceUsed(M, A, not) { var u = {}; for (var k in A) { var n = k !== not && M['d:' + k]; if (n) u[n] = Math.max(u[n] || 0, A[k].l ? 1 : 2); } return u; }
function fceTiers(nat, k) {
  nat = String(nat || '').toUpperCase(); var rg = P3_RG[nat] || 'W', mix = P3_MIX[nat] && Math.floor(hashS(k + '|face') * 9973) % P3_MIX[nat] === 0, T = [FCE_N[nat] || [], P3_DF[rg]];
  if (mix) T = [P3_DF.B].concat(T); return T.concat((FCE_NEAR[rg] || []).map(function (r) { return P3_DF[r]; }));
}
/* 3.16.2: a driver who is away for a season or two comes back with his own face, and nobody has to give it up. 'g:' + id = the last season on a
   grid: his face is kept for him for FCE_KEEP seasons while there is another one (fceGone). 'h:' + face = who has it: he keeps it (fceFix). */
var FCE_KEEP = 4;
function fceGone(M, A) { var o = {}, s = S.season; for (var x in M) if (x[0] === 'g' && x[1] === ':') { var id = x.slice(2); if (!A[id] && M['d:' + id] && s - M[x] <= FCE_KEEP) o[M['d:' + id]] = 1; } return o; }
function fceNote(S, M, A) { for (var k in A) if (M['d:' + k]) { M['g:' + k] = S.season; M['h:' + M['d:' + k]] = k; } Object.keys(M).forEach(function (x) { if (x[0] === 'g' && x[1] === ':' && S.season - M[x] > FCE_KEEP) delete M[x]; }); }
function fcePick(M, A, id, nat, age) {
  var k = 'd:' + id, u = fceUsed(M, A, id), gone = fceGone(M, A), seen = {}, best = null, bs = 1e9;
  fceTiers(nat, k).forEach(function (L, t) { L.forEach(function (n) { if (seen[n]) return; seen[n] = 1; var s = (u[n] ? u[n] * 1000 : 0) + (gone[n] ? 90 : 0) + t * 3 + (t > 1 ? 40 : 0) + (age ? age >= 29 && FCE_YOUNG[n] || age <= 22 && FCE_OLD[n] ? 7 : 0 : 0) + (age && age <= 27 && FCE_GREY[n] ? 60 : 0) + hashS(k + '|' + n) * 4; if (s < bs) { bs = s; best = n; } }); });
  return { n: best, free: !u[best] };
}
/* twins: the one lower in the line gets a new face, when there is a free one */
function fceFix(S, M, A) {
  FCE.fix = false; var me0 = S.pi >= 0 && S.drivers[S.pi] ? S.drivers[S.pi].uid || S.drivers[S.pi].name : null, mt = S.mgr && typeof offMyTeam === 'function' ? offMyTeam(S) : null, seen = {};
  Object.keys(A).filter(function (k) { return M['d:' + k]; }).map(function (k) { var x = A[k]; return [k === me0 ? -4 : M['h:' + M['d:' + k]] === k ? -3 : P3_SEED['d:' + x.d.name] === M['d:' + k] ? -2 : mt && !x.l && S.teams[x.d.team] === mt ? -1 : x.i, k]; }).sort(function (a, b) { return a[0] - b[0]; }).forEach(function (q) {
    var k = q[1], n = M['d:' + k]; if (!seen[n]) { seen[n] = 1; return; }
    var p = fcePick(M, A, k, A[k].d.nat, A[k].d.age); if (p.free) { M['d:' + k] = p.n; seen[p.n] = 1; }
  });
}
/* everybody gets his face in one go, known names first and then in grid order: it must not matter which page you open first */
function fceAll(S, M, A) {
  var L = Object.keys(A).filter(function (k) { return !M['d:' + k]; });
  L.forEach(function (k) { var sd = P3_SEED['d:' + A[k].d.name]; if (sd && !fceUsed(M, A, k)[sd]) M['d:' + k] = sd; });
  L.sort(function (a, b) { return A[a].i - A[b].i; }).forEach(function (k) { if (!M['d:' + k]) M['d:' + k] = fcePick(M, A, k, A[k].d.nat, A[k].d.age).n; });
}
function fceTeamC(S, d) { var x = fceAct(S)[d.uid || d.name]; return x ? x.c : '#6b7290'; }
function fceN(S, d) { if (S.pi >= 0) scnMine(S); return p3FaceNo(d.uid || d.name, d.nat, 'd', '', d.age, d.name); }
function p3Fc(d) { return d ? p3Disc('driver_' + fceN(S, d) + '|' + fceTeamC(S, d), '#e4ddcf') : ''; }
function p3Fb(d) { return d ? p3Disc('driver_' + fceN(S, d) + '|' + fceTeamC(S, d)) : ''; }
(function () {
  var f0 = p3FaceNo; p3FaceNo = function (id, nat, kind, sex, age, name) {
    if (kind !== 'd' || !S || !S.teams) return f0.apply(this, arguments);
    var M = p3FaceMap(), k = 'd:' + id, A = fceAct(S); if (FCE.fix || FCE.M !== M) { FCE.M = M; FCE.fix = false; if (S.pi >= 0) scnMine(S); fceFix(S, M, A); fceAll(S, M, A); fceNote(S, M, A); }
    if (M[k]) return M[k]; var sd = name && P3_SEED['d:' + name];
    if (sd && !fceUsed(M, A, id)[sd]) return M[k] = sd;
    return M[k] = fcePick(M, A, id, nat, age || (A[id] ? A[id].d.age : 0)).n;
  };
  scnRg = function (nat) { nat = String(nat || '').toUpperCase(); var N = FCE_N[nat] || []; return N.concat(P3_DF[P3_RG[nat] || 'W'].filter(function (n) { return N.indexOf(n) < 0; })); };
})();
