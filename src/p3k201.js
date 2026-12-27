'use strict';
/* ===== 3.0 The race weekend: practice, qualifying, strategy, result (the live race is p3r202) =====
   The state (UI.mw) and the actions are those of mwk125 and the modules after it. These pages take the place of the older
   weekend console (pcx171) when the new screens are on; phones keep their own. */
var P3_CC = { S: '#e8303f', M: '#f2be2e', H: '#eef1f7', I: '#2fa866', W: '#2d7fe0' }, P3_CN = { S: 'Soft', M: 'Medium', H: 'Hard', I: 'Inter', W: 'Wet' };
var P3_STEPS = [['fp', 'Practice'], ['q', 'Qualifying'], ['strat', 'Strategy'], ['race', 'Race'], ['res', 'Result']];
var P3_TICK = '<svg viewBox="0 0 12 12" width="11" height="11"><path d="M2 6.500l2.700 2.700L10 3.500" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>';
var P3_AR = { up: '<svg viewBox="0 0 12 12"><path d="M6 2l5 8H1z"/></svg>', dn: '<svg viewBox="0 0 12 12"><path d="M6 10L1 2h10z"/></svg>' };
function p3mOn() { return p3On() && UI.screen === 'mw' && !!UI.mw && !!S && !!S.teams[UI.mw.team]; }
function p3Ty(k, h, cls) { var C = 2 * Math.PI * 15.5, c = P3_CC[k] || '#888'; return '<svg class="tyr ' + (cls || '') + '" viewBox="0 0 40 40" role="img" aria-label="' + (P3_CN[k] || k) + '"><circle cx="20" cy="20" r="19" fill="#0b0e18"/><circle cx="20" cy="20" r="15.500" fill="none" stroke="#3a4058" stroke-width="4"/><circle cx="20" cy="20" r="15.500" fill="none" stroke="' + c + '" stroke-width="4" stroke-dasharray="' + (C * clamp(h == null ? 1 : h, 0, 1)).toFixed(1) + ' ' + C.toFixed(1) + '" transform="rotate(-90 20 20)"/><text x="20" y="25.500" text-anchor="middle" fill="' + c + '">' + k + '</text></svg>'; }
function p3Cloud(a, b, drops, sun) { return '<svg viewBox="0 0 48 44">' + (sun ? '<circle cx="33" cy="13" r="9" fill="#ffc22e"/>' : '') + '<path d="M13 30a9 9 0 0 1-1-17.900A12 12 0 0 1 35 11a9.600 9.600 0 0 1 2 19z" fill="' + a + '"/><path d="M13 30a9 9 0 0 1-6-15c1 8 10 11 32 8a9.600 9.600 0 0 1-2 7z" fill="' + b + '"/>' + [17, 26, 35].slice(0, drops || 0).map(function (x) { return '<path d="M' + x + ' 33l-3 7" stroke="#2d9cff" stroke-width="3.500" stroke-linecap="round"/>'; }).join('') + '</svg>'; }
function p3CarN(t) { return p3Img(p3CarKey(t, 'topr') .replace('@r', '@rs'), '', 'class="c3r"'); }   /* small; the picture has its nose on the left, the style turns it to the right */
function p3Gpk(a, b) { return '<span><small>' + a + '</small>' + b + '</span>'; }
/* ---------- the circuit in 200 points, its corners by kind, a box that fits it ---------- */
function p3Line(ci) {
  var T = buildTrack(ci); if (T._p3) return T._p3;
  var L = [], x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, cv = [], i, W = 4;
  for (i = 0; i < 200; i++) { var a = posAt(T, i / 200); L.push([+a[0].toFixed(1), +a[1].toFixed(1)]); x0 = Math.min(x0, a[0]); x1 = Math.max(x1, a[0]); y0 = Math.min(y0, a[1]); y1 = Math.max(y1, a[1]); }
  for (i = 0; i < 200; i++) { var p = L[(i - W + 200) % 200], q = L[i], r = L[(i + W) % 200], d = Math.atan2(r[1] - q[1], r[0] - q[0]) - Math.atan2(q[1] - p[1], q[0] - p[0]); cv.push(((d + 3 * Math.PI) % (2 * Math.PI)) - Math.PI); }
  var quick = cv.map(function (c, k) { return [4, 5, 6, 7].some(function (q) { return cv[(k + q) % 200] * cv[(k - q + 200) % 200] < -0.12; }); });
  return T._p3 = { d: T.d, L: L, box: function (m) { return (x0 - m).toFixed(0) + ' ' + (y0 - m).toFixed(0) + ' ' + (x1 - x0 + 2 * m).toFixed(0) + ' ' + (y1 - y0 + 2 * m).toFixed(0); },
    k: { w: cv.map(function (c) { return Math.abs(c) > 0.33 && Math.abs(c) <= 0.8; }), b: cv.map(function (c) { return Math.abs(c) > 1; }), s: quick } };
}
function p3Seg(P, a, b) { var s = ''; for (var i = Math.floor(a * 200); i <= Math.floor(b * 200); i++) { var p = P.L[((i % 200) + 200) % 200]; s += (s ? 'L' : 'M') + p[0] + ' ' + p[1]; } return s; }
function p3Mini(ci, k, g) {
  var P = p3Line(ci), z = '', i = 0; if (k) while (i < 200) { if (P.k[k][i]) { var a = i; while (i < 200 && P.k[k][i]) i++; if (i - a >= 5) z += '<path d="' + p3Seg(P, a / 200, i / 200) + '" stroke="' + (g === 3 || g === 4 ? '#d62839' : '#e39a00') + '" stroke-width="13"/>'; } i++; }
  return '<svg class="kmp" viewBox="' + P.box(9) + '"><path d="' + P.d + '" stroke="#3a4468" stroke-width="9"/>' + z + '</svg>';
}
/* ---------- the frame ---------- */
function p3mWx(M) {
  var w = M.w, L = M.R ? M.R.L : laps2(M.c), l = p3Pl(L, 'lap') + ', ' + M.c.km + ' km a lap';
  if (!w || w.type === 'kering') return [p3I('sun'), 'Dry all weekend', l];
  if (w.type === 'basah') return [p3Cloud('#a9b4c9', '#8d99b3', 3), 'Wet at the start', 'Drying from about lap ' + Math.max(1, Math.round(w.end))];
  return [p3Cloud('#a9b4c9', '#8d99b3', 2, 1), 'Rain is likely', 'About lap ' + Math.max(1, Math.round(w.start)) + ' to ' + Math.min(L, Math.round(w.end))];
}
function p3mTop(M, btn) {
  var i = P3_STEPS.map(function (x) { return x[0]; }).indexOf(M.step), w = p3mWx(M);
  return '<header class="rtp"><div class="lap kwl"><small>Round ' + (M.rn + 1) + '</small><b>' + esc(p3Gp(M.c.name)) + '</b></div><ol class="kst">' + P3_STEPS.map(function (x, j) { return '<li class="' + (j < i ? 'dn2' : j === i ? 'nw2' : '') + '"' + (j === i ? ' aria-current="step"' : '') + '><i>' + (j < i ? P3_TICK : j + 1) + '</i>' + x[1] + '</li>'; }).join('') + '</ol><div class="wth">' + w[0] + '<span><b>' + w[1] + '</b><small>' + w[2] + '</small></span></div>' + (btn || '') + '</header>';
}
function p3mAct(l, bs) { return '<footer class="kac"><div>' + l + '</div>' + bs.filter(Boolean).map(function (b) { return '<button class="' + (b[2] || '') + '" data-act="' + b[1] + '" data-v="' + (b[3] == null ? '' : b[3]) + '">' + b[0] + '</button>'; }).join('') + '</footer>'; }
function p3mHead(d, pos, sub, r, cls) { return '<div class="dh5 ' + (cls || '') + '"><div class="hx">' + helmetSVG(d, 52) + '</div><b>' + pos + '</b><div class="nm5"><strong>' + esc(p3Last(d)) + '</strong><small>' + sub + '</small></div><div class="gp">' + r + '</div></div>'; }
function p3mRow(S, M, j, di, ga, x, cls) { var d = S.drivers[di], t = S.teams[d.team]; return '<div class="tw kw ' + (t.id === M.team ? 'me' : '') + ' ' + (cls || '') + '"><b>' + j + '</b><i>' + p3Logo(t, 22) + '</i><strong>' + esc(p3Last(d)) + '</strong><em>' + ga + '</em>' + (x || '') + '</div>'; }
function p3mTower(a, b, rows, cls) { return '<section class="twr ' + (cls || '') + '"><h4 class="kth">' + a + '<small>' + b + '</small></h4><div class="tws">' + rows + '</div></section>'; }
function p3mBtnSim() { return '<button class="pwm" data-act="mw-sim">Simulate the rest</button>'; }
/* ---------- practice ---------- */
var P3_SL = { w: ['Rear wing', 'Less grip, faster', 'More grip, slower', 'Less wing', 'More wing'], b: ['Balance', 'Turns quicker', 'More stable', 'Quicker turn-in', 'More stable'], s: ['Suspension', 'Soft', 'Stiff', 'Softer', 'Stiffer'] };
var P3_SPOT = { w: [9, 50], b: [47, 50], s: [74, 17] }, P3_LOST = { w: 'fast corners', b: 'slow corners', s: 'quick turns' };
var P3_SAY = { 'w1': 'it slides in the fast corners', 'w-1': 'it is slow on the straights', 'b1': 'the rear steps out when I brake', 'b-1': 'the front washes out in the slow corners', 's1': 'it is slow to change direction', 's-1': 'it bounces over the kerbs' };
var P3_PIC = { w: '<svg viewBox="0 0 32 32"><path d="M3 7h26v5H3z" fill="#d62839"/><path d="M3 14h26v4H3z" fill="#1b2440"/><path d="M2 5h3v18H2zM27 5h3v18h-3z" fill="#8b95a8"/><path d="M14 18h4v9h-4z" fill="#5b6478"/></svg>',
  b: '<svg viewBox="0 0 32 32"><path d="M16 6v20" stroke="#1b2440" stroke-width="3"/><path d="M4 10h24" stroke="#d62839" stroke-width="3.500"/><path d="M1 19a5 5 0 0 0 10 0zM21 19a5 5 0 0 0 10 0z" fill="#1b2440"/><path d="M6 10L2 19M6 10l4 9M26 10l-4 9M26 10l4 9" stroke="#8b95a8" stroke-width="1.500"/><path d="M9 27h14" stroke="#1b2440" stroke-width="3.500" stroke-linecap="round"/></svg>',
  s: '<svg viewBox="0 0 32 32"><path d="M16 2v5M16 25v5" stroke="#8b95a8" stroke-width="4"/><path d="M8 8l16 3-16 3 16 3-16 3 16 3" fill="none" stroke="#d62839" stroke-width="3.600" stroke-linejoin="round" stroke-linecap="round"/><path d="M7 5h18M7 27h18" stroke="#1b2440" stroke-width="3.500" stroke-linecap="round"/></svg>' };
function p3Say(rd) {
  if (!rd) return 'No run yet. Send him out and he will tell you how the car feels.';
  if (rd.perfect) return 'The car feels right everywhere. Leave it alone.';
  var good = rd.lines.filter(function (l) { return l.opt; }).map(function (l) { return { w: 'wing', b: 'balance', s: 'suspension' }[l.k]; }), bad = rd.lines.filter(function (l) { return !l.opt && l.dir; }).map(function (l) { return P3_SAY[l.k + l.dir]; });
  var up = function (s) { return s[0].toUpperCase() + s.slice(1); }, a = good.length ? 'The ' + good.join(' and the ') + (good.length > 1 ? ' feel right. ' : ' feels right. ') : '';
  return a + (bad.length ? up(bad.length > 1 ? bad.slice(0, -1).join(', ') + ', and ' + bad[bad.length - 1] : bad[0]) + '.' : 'Hard to say more yet.');
}
/* what the slider says where it stands now; v0 = where it stood in the last run */
function p3SlSt(l, v, v0) {
  if (!l) return ['', 'Not read yet', ''];
  var t = P3_SL[l.k];
  if (v === v0) return l.opt ? ['ok3', 'Spot on', 'g'] : [l.g >= 3 ? 'bd3' : 'md3', l.dir ? t[l.dir > 0 ? 4 : 3] : 'Not sure yet', l.g >= 3 ? 'r' : 'y'];
  var d = v < l.blo ? l.blo - v : v > l.bhi ? v - l.bhi : 0;
  return d === 0 ? ['ok3', 'In the green zone', 'g'] : [d > 2 ? 'bd3' : 'md3', t[v < l.blo ? 4 : 3], d > 2 ? 'r' : 'y'];
}
function p3Slider(d, car, k, rd, last) {
  var v = car.sl[k], l = rd ? rd.lines.filter(function (x) { return x.k === k; })[0] : null, v0 = last ? last.sl[k] : v, st = p3SlSt(l, v, v0), t = P3_SL[k], P = function (x) { return ((x - 1) / 19 * 100).toFixed(1); };
  return '<div class="ksl ' + st[0] + '"><div class="ki">' + P3_PIC[k] + '</div><div class="kb"><p><b>' + t[0] + '</b><em>' + st[1] + '</em></p><div class="kr"><div class="kt" data-di="' + d.id + '" data-k="' + k + '">' + (l ? '<u style="left:' + P(l.blo) + '%;width:' + Math.max(3, P(l.bhi) - P(l.blo)).toFixed(1) + '%"></u>' : '') +
    '<i tabindex="0" role="slider" aria-label="' + esc(p3Last(d)) + ', ' + t[0] + '" aria-valuemin="1" aria-valuemax="20" aria-valuenow="' + v + '" style="left:' + P(v) + '%">' + v + '</i></div></div><p class="kl"><small>' + t[1] + '</small><small>' + t[2] + '</small></p></div></div>';
}
function p3FpCard(S, M, d, t) {
  var car = M.fp.cars[d.id] || { runs: [] }, last = car.runs[car.runs.length - 1], rd = last && last.rd, sh = M.fp.sheet, j = sh ? sh.map(function (r) { return r.di; }).indexOf(d.id) : -1, prog = wkState(S).prog[d.uid] || 'auto', n = M.fp.n;
  var top = rd ? rd.lines.filter(function (l) { return l.k === rd.top && !l.opt; })[0] : null;
  var h = '<section class="dc5 kpp">' + p3mHead(d, j >= 0 ? p3Ord(j + 1) : '–', rd ? 'Setup ' + rd.lo + ' to ' + rd.hi + '% right' : car.sl ? 'The engineer’s setup' : 'Set up by the engineers', j >= 0 ? p3Gpk('Best lap', lapTxt(sh[j].t)) + p3Gpk('To the fastest', j ? '+' + (sh[j].t - sh[0].t).toFixed(3) : 'Fastest') : p3Gpk('Best lap', 'No time'));
  h += '<p class="kq">' + (car.sl ? p3Say(rd) : 'Setup work is not part of this season yet. The engineers set the car.') + '</p><div class="kv"><div class="kc">' + p3Car(t, 'topr', '', 'class="c3r"') + (car.sl ? SETK.map(function (k) { var l = rd ? rd.lines.filter(function (x) { return x.k === k; })[0] : null; return '<i class="' + p3SlSt(l, car.sl[k], last ? last.sl[k] : 0)[2] + '" data-h="' + k + '" style="left:' + P3_SPOT[k][0] + '%;top:' + P3_SPOT[k][1] + '%"></i>'; }).join('') : '') + '</div><div class="km">' + p3Mini(M.ci, top && top.k, top && top.g) + '<div class="kg">' + (top ? '<span class="' + (top.g >= 3 ? 'r' : 'y') + '"><i></i>Most time lost: ' + P3_LOST[top.k] + '</span>' : '') + '</div></div></div>';
  h += '<div class="kss">' + (car.sl ? SETK.map(function (k) { return p3Slider(d, car, k, rd, last); }).join('') : '') + '</div>';
  return h + '<div class="kpr"><h5>Work on</h5><div>' + [['auto', 'Balanced', 'Same for both days'], ['quali', 'Qualifying', 'Faster lap, slower race'], ['race', 'Race', 'Slower lap, faster race']].map(function (x) { return '<button class="' + (prog === x[0] ? 'on' : '') + '" aria-pressed="' + (prog === x[0]) + '" data-act="mw-prog" data-v="' + d.uid + '|' + x[0] + '"><b>' + x[1] + '</b><small>' + x[2] + '</small></button>'; }).join('') + '</div></div></section>';
}
function p3mFp(S, M, t, ds) {
  var n = M.fp.n, sh = M.fp.sheet, left = MW.fp - n;
  var rows = sh ? sh.map(function (r, j) { return p3mRow(S, M, j + 1, r.di, j ? '+' + (r.t - sh[0].t).toFixed(3) : 'Fastest'); }).join('') : driverStandings(S).filter(function (d) { return S.drivers[d.id] === d && d.team != null && S.teams[d.team]; }).map(function (d, j) { return p3mRow(S, M, '', d.id, '–'); }).join('');
  var c = Object.keys(M.fp.cars).some(function (k) { return M.fp.cars[k] && M.fp.cars[k].sl; }), li = ''; for (var i = 1; i <= MW.fp; i++) li += '<li class="' + (i <= n ? 'd' : '') + '">FP' + i + '</li>';
  var note = left ? [left === MW.fp ? 'Three runs before the setup locks' : left === 1 ? 'One run left before the setup locks' : 'Two runs left before the setup locks', n ? 'Every run makes the green zone smaller.' : 'After each run a green zone shows where the best setting is.'] : ['Practice is over', 'Last changes now. The setup locks when qualifying starts.'];
  return 'kg1">' + p3mTop(M, p3mBtnSim()) + p3mTower('Practice ' + Math.max(1, n), sh ? 'Other teams hide their fuel' : 'Nobody has run yet', rows) + ds.map(function (d) { return p3FpCard(S, M, d, t); }).join('') +
    p3mAct('<ol class="kfp">' + li + '</ol><span><b>' + note[0] + '</b><small>' + note[1] + '</small></span>', [c ? ['Engineer sets both cars', 'p3-engs'] : null, left ? ['Skip to qualifying', 'mw-q0'] : null, left ? ['Run practice ' + (n + 1), 'mw-fp', 'yes'] : ['Go to qualifying', 'mw-q0', 'yes']]);
}
/* ---------- qualifying ---------- */
function p3Cut(S, M) {
  var qn = M.qn, rows = M.qrows[qn - 1] || (qn === 0 && M.fp.sheet ? M.fp.sheet.map(function (r) { return { di: r.di, lap: r.t }; }) : null), cut = qn === 0 ? QK.cut[0] : qn < 3 ? QK.cut[qn - 1] : 0, n0 = S.drivers.length;
  var ko = [[QNAME[0], (M.Q.alive.length > QK.cut[0] ? M.Q.alive.length : 20) + ' cars, 5 out'], [QNAME[1], QK.cut[0] + ' cars, ' + (QK.cut[0] - QK.cut[1]) + ' out'], [QNAME[2], QK.cut[1] + ' cars, pole']];
  if (M.qrows[0]) ko[0][1] = M.qrows[0].length + ' cars, ' + (M.qrows[0].length - QK.cut[0]) + ' out'; else ko[0][1] = M.Q.alive.length + ' cars, ' + (M.Q.alive.length - QK.cut[0]) + ' out';
  var head = '<section class="pn kcut"><div class="kch"><h4>' + ['Practice times: who is safe in Q1?', 'Who made it to Q2', 'Who made it to Q3', 'The fight for pole'][qn] + '</h4><ol class="kko">' + ko.map(function (x, i) { return '<li class="' + (i < qn ? 'd' : i === qn ? 'n' : '') + '"><b>' + x[0] + '</b><small>' + x[1] + '</small></li>'; }).join('') + '</ol></div>';
  if (!rows) return head + '<div class="ktr kemp"><p>No times yet. The cars line up here after Q1, slowest on the left.</p></div><div class="kax"></div></section>';
  var qb = rows[0].lap, gaps = rows.map(function (r) { return r.lap - qb; }), rng = Math.max(0.3, Math.min(gaps[gaps.length - 1], gaps[Math.floor(gaps.length * 0.8)] * 1.5)), X = function (g) { return 93.5 - Math.min(1, g / rng) * 87; }, lanes = [999, 999, 999, 999], cars = '';
  rows.forEach(function (r, j) { var x = X(gaps[j]), L = -1; for (var l = 0; l < 4; l++) if (lanes[l] - x > 8.6) { L = l; break; } if (L < 0) L = lanes.indexOf(Math.max.apply(null, lanes)); lanes[L] = x; var d = S.drivers[r.di], t = S.teams[d.team]; cars += '<div class="kcr ' + (t.id === M.team ? 'me' : '') + '" style="left:' + x.toFixed(2) + '%;top:' + L * 25 + '%">' + p3CarN(t) + '<b>' + (j + 1) + ' ' + esc(p3Last(d)) + '</b></div>'; });
  var cx = cut && rows[cut] ? X((gaps[cut - 1] + gaps[cut]) / 2) : null, st = [0.1, 0.2, 0.25, 0.5, 1, 2].filter(function (s) { return rng / s <= 5.2; })[0] || 3, ax = '<em style="left:93.5%">Fastest</em>';
  for (var g = st; g < rng * 0.97; g += st) { var px = X(g); if (px < 90 && (cx == null || Math.abs(px - cx) > 5)) ax += '<em style="left:' + px.toFixed(1) + '%">+' + (+g.toFixed(2)) + 's</em>'; }
  return head + '<div class="ktr">' + (cx == null ? '' : '<div class="krd" style="width:' + cx.toFixed(2) + '%"></div><div class="kgn" style="left:' + cx.toFixed(2) + '%"></div><u style="left:' + cx.toFixed(2) + '%"></u>') + cars + '</div><div class="kax">' + ax + (cx == null ? '' : '<em class="kcl" style="left:' + cx.toFixed(2) + '%">Cut</em>') + '</div></section>';
}
function p3Ses(ts) { return '<svg class="kse" viewBox="0 0 120 44"><path d="M4 40C40 36 70 24 116 8V40z" fill="#cfe9db"/><path d="M4 40C40 36 70 24 116 8" fill="none" stroke="#12805a" stroke-width="2"/><path d="M4 40.500H116" stroke="#b9b2a3" stroke-width="1.500"/>' + ts.map(function (t) { var x = (4 + 112 * t).toFixed(0), y = 40 - 32 * Math.pow(t, 1.6); return '<path d="M' + x + ' 40V' + (y - 3).toFixed(0) + '" stroke="#d62839" stroke-width="2.500"/><circle cx="' + x + '" cy="' + (y - 4).toFixed(0) + '" r="5" fill="#d62839" stroke="#fff" stroke-width="1.500"/>'; }).join('') + '</svg>'; }
/* the engineer's own run plan, without the one you asked for */
function p3QlEng(S, M, d) { var q = wkState(S).ql, keep = q[d.uid], p; delete q[d.uid]; try { p = qlAiPlan(M.Q, d.id, M.qn); } finally { if (keep) q[d.uid] = keep; } return p.runs === 2 ? 'two' : p.runs === 1 ? 'late' : 'mid'; }
function p3QPlan(S, M, d) {
  var ql = wkState(S).ql[d.uid] || {}, eng = p3QlEng(S, M, d), last = M.qn === 2, r = ql.runs && ql.runs !== 'auto' ? ql.runs : eng; if (last && r === 'mid') r = 'two';
  return '<h5>' + esc(d.name) + ' in ' + QNAME[M.qn] + (M.c.pw >= 0.5 ? '<button class="ktow' + (ql.tow ? ' on' : '') + '" data-act="mw-tow" data-v="' + d.uid + '" aria-pressed="' + !!ql.tow + '" title="More speed on the straights, but a bigger chance of traffic">Tow from his team-mate</button>' : '') + '</h5><div class="kpl">' + [['two', 'Two runs', 'Safe lap, then another', [0.3, 0.92]], ['mid', 'One in the middle', last ? 'Only in Q1 and Q2' : 'Saves a set of softs', [0.6]], ['late', 'One at the end', 'Best track, one try', [0.94]]].map(function (x) {
    var off = last && x[0] === 'mid'; return '<button class="' + (x[0] === r ? 'pkd' : off ? 'kno' : '') + '"' + (off ? ' disabled' : '') + ' aria-pressed="' + (x[0] === r) + '" data-act="mw-ql" data-v="' + d.uid + '|' + (x[0] === eng ? 'auto' : x[0]) + '">' + p3Ses(x[3]) + '<b>' + x[1] + '</b><small>' + x[2] + '</small>' + (x[0] === eng ? '<span>Engineer</span>' : '') + '</button>'; }).join('') + '</div>';
}
/* his two runs in a session against the place he needed */
function p3QBars(S, M, d, s) {
  var R = M.qrows[s], me = R.filter(function (r) { return r.di === d.id; })[0], cut = QK.cut[s], ref = s < 2 ? R[cut - 1] : R[0], off = R[0].lap - R[0].t, lab = s < 2 ? p3Ord(cut) + ' place' : 'Pole';
  var L = [['First run', me.r1 && isFinite(me.r1.t) ? off + me.r1.t : null, ''], ['Final run', me.r2 && !me.r2.none && isFinite(me.r2.t) ? off + me.r2.t : null, 'me']].filter(function (x) { return x[1] != null; });
  if (L.length === 1) L[0][0] = 'His run', L[0][2] = 'me'; var mx = Math.max.apply(null, L.map(function (x) { return x[1] - ref.lap; }).concat(0.05));
  return '<h5>' + (s < 2 ? 'How far he was from ' + QNAME[s + 1] : 'How far he was from pole') + '</h5><div class="kbs">' + (L.length ? L.map(function (x) { var g = x[1] - ref.lap; return '<p class="' + x[2] + '"><span>' + x[0] + '</span><u><i style="width:' + clamp(g / mx * 96, 1.2, 96).toFixed(0) + '%"></i></u><b>' + (g <= 0 ? (s < 2 ? '−' + (-g).toFixed(3) + 's' : 'Pole') : '+' + g.toFixed(3) + 's') + '</b></p>'; }).join('') : '<p><span>No time</span><u></u><b>–</b></p>') + '<p class="g"><span>' + lab + '</span><u><i style="width:1.2%"></i></u><b>' + lapTxt(ref.lap) + '</b></p></div>';
}
function p3Eng(S, M, d) {
  if (!mwfPuOn(S, M)) return '';
  var t = S.teams[M.team], P = puPool(S, d), sug = mwfPuEng(S, d, M.ci), pick = M.pu && M.pu[d.id] != null ? M.pu[d.id] : sug.i, n = P.units.length, pen = n >= PU.units;
  var T = P.units.map(function (u, i) { var v = Math.round(Math.max(0, 1 - u.w) * 100), loss = puLossAt(Math.min(PU.maxW, u.w + 1 / puLife(t))) * M.c.pw / 0.55; return [i, v + '%', v, u.f ? 'Failed' : loss < 0.005 ? 'No loss' : '−' + loss.toFixed(2) + 's a lap', 'Engine ' + (i + 1), '', !!u.f, v > 50 ? '#12805a' : v >= 20 ? '#e39a00' : '#d62839']; });
  T.push([-1, 'New', 100, 'No loss', pen ? PU.pen + ' places back' : 'Free, ' + (PU.units - n) + ' left', pen ? 'r' : '', false, '#12805a']);
  return '<h5>Engine for the race</h5><div class="ken" style="grid-template-columns:repeat(' + Math.max(5, T.length) + ',1fr)">' + T.map(function (x) { return '<button class="' + (x[0] === pick ? 'pkd' : x[6] ? 'kno' : '') + '"' + (x[6] ? ' disabled' : '') + ' aria-pressed="' + (x[0] === pick) + '" data-act="mwf-pu" data-v="' + d.id + '|' + x[0] + '"><div class="kbt"><i style="height:' + x[2] + '%;background:' + x[7] + '"></i><b>' + x[1] + '</b></div><strong>' + x[3] + '</strong><small class="' + x[5] + '">' + x[4] + '</small>' + (x[0] === sug.i ? '<span>Engineer</span>' : '') + '</button>'; }).join('') + '</div>';
}
/* one line on why the engineer picks what he picks */
function p3EngWhy(S, M, d) {
  var P = puPool(S, d), sug = mwfPuEng(S, d, M.ci), t = S.teams[M.team], left = seasonRounds(S) - M.rn, life = Math.max(0, Math.floor(P.units.reduce(function (a, u) { return a + (u.f ? 0 : Math.max(0, 1.05 - u.w)); }, 0) * puLife(t)));
  if (sug.i >= 0) return 'Engine ' + (sug.i + 1) + ' for ' + esc(p3Last(d)) + ': ' + (M.c.pw >= 0.55 ? 'power counts here, so the freshest one' : M.c.pw <= 0.4 ? 'power counts little here, so an old one will do' : 'an average track, so not the best one');
  if (P.units.length < PU.units) return 'A new engine for ' + esc(p3Last(d)) + ': it is free, ' + (PU.units - P.units.length) + ' of ' + PU.units + ' still to use';
  return 'Why a new engine: ' + p3Pl(left, 'race') + ' left, about ' + life + ' left in his ' + P.units.length + ' engines';
}
function p3QCard(S, M, d) {
  var qn = M.qn, inn = qn < 3 && M.Q.alive.indexOf(d.id) >= 0, s = Math.max(0, qn - 1), o = qxOut(S, M, d), pos, sub, r = '', mid;
  if (o) { var R = M.qrows[o.s]; pos = p3Ord(o.p); sub = 'Out in ' + QNAME[o.s] + ', ' + (o.lap - R[QK.cut[o.s] - 1].lap).toFixed(3) + 's short'; r = p3Gpk('Best lap', lapTxt(o.lap)); mid = p3QBars(S, M, d, o.s); }
  else if (qn === 0) { var j = M.fp.sheet ? M.fp.sheet.map(function (x) { return x.di; }).indexOf(d.id) : -1; pos = j >= 0 ? p3Ord(j + 1) : '–'; sub = (j >= 0 ? 'In practice' : 'Ready for Q1') + (M.Q.setPct && M.Q.setPct[d.id] ? ', setup ' + M.Q.setPct[d.id].q + '% right' : ''); mid = p3QPlan(S, M, d); }
  else { var Q = M.qrows[s], k = Q.map(function (x) { return x.di; }).indexOf(d.id), c = QK.cut[s]; pos = p3Ord(k + 1); sub = qn === 3 ? (k ? '+' + (Q[k].lap - Q[0].lap).toFixed(3) + 's from pole' : 'Pole position') : 'Through to ' + QNAME[qn] + ' by ' + (Q[c].lap - Q[k].lap).toFixed(3) + 's'; r = p3Gpk('Best lap', lapTxt(Q[k].lap)); mid = qn === 3 ? p3QBars(S, M, d, 2) : p3QPlan(S, M, d); }
  return '<section class="dc5 kqp">' + p3mHead(d, pos, sub, r, o ? 'kout' : '') + '<div class="kqb">' + mid + p3Eng(S, M, d) + '</div></section>';
}
function p3mQ(S, M, t, ds) {
  var qn = M.qn, rows = M.qrows[qn - 1], cut = qn && qn < 3 ? QK.cut[qn - 1] : 99, h = '';
  if (rows) { h = rows.map(function (r, j) { return p3mRow(S, M, j + 1, r.di, r.nt ? 'No time' : j ? '+' + (r.lap - rows[0].lap).toFixed(3) : lapTxt(r.lap), '', j === cut ? 'kct' : ''); }).join(''); for (var s = qn - 2; s >= 0; s--) h += M.qrows[s].slice(QK.cut[s]).map(function (r, j) { return p3mRow(S, M, QK.cut[s] + j + 1, r.di, 'Out in ' + QNAME[s], '', 'kot'); }).join(''); }
  else h = (M.fp.sheet ? M.fp.sheet.map(function (r) { return r.di; }) : M.Q.alive).map(function (di, j) { return p3mRow(S, M, M.fp.sheet ? j + 1 : '', di, M.fp.sheet && j ? '+' + (M.fp.sheet[j].t - M.fp.sheet[0].t).toFixed(3) : M.fp.sheet ? 'Fastest' : '–', '', M.fp.sheet && j === QK.cut[0] ? 'kct' : ''); }).join('');
  var why = mwfPuOn(S, M) ? ds.map(function (d) { return p3EngWhy(S, M, d); }) : [], a = why[0] || (qn < 3 ? 'The slowest cars go out in Q1 and Q2' : 'The grid is set');
  var b = why.length > 1 && why[1] !== why[0] ? why[1] + '.' : why.length ? 'The engine only changes the race.' + (mwfPuEng(S, ds[0], M.ci).i < 0 && puPool(S, ds[0]).units.length >= PU.units ? ' Penalties hurt ' + (M.c.ot >= 0.7 ? 'more here, passing is hard.' : 'less here, passing is not too hard.') : '') : 'The setup is locked from here to the flag.';
  return 'kg2">' + p3mTop(M, p3mBtnSim()) + p3mTower(qn ? 'Qualifying ' + qn : 'Qualifying', qn === 0 ? (M.fp.sheet ? 'Practice times, for a hint' : 'No times yet') : qn < 3 ? 'Top ' + cut + ' go through' : 'The grid, before penalties', h) + p3Cut(S, M) + ds.map(function (d) { return p3QCard(S, M, d); }).join('') +
    p3mAct('<span><b>' + a + '</b><small>' + b + '</small></span>', [qn < 3 ? ['Run ' + QNAME[qn], 'mw-q', 'yes'] : ['Race strategy', 'mw-strat', 'yes']]);
}
/* ---------- strategy ---------- */
function p3Segs(L, comp, stops) { var a = 0, k = comp, out = []; stops.concat([{ lap: L }]).forEach(function (s) { out.push([k, Math.max(0, s.lap - a)]); a = s.lap; k = s.comp; }); return out; }
function p3Bar(pl, big) { var N = pl.reduce(function (a, x) { return a + x[1]; }, 0) || 1; return '<div class="tli ktb">' + pl.map(function (x) { return '<i class="' + x[0] + '" style="flex:' + x[1] + ';--cc:' + P3_CC[x[0]] + '" title="' + P3_CN[x[0]] + ', ' + p3Pl(x[1], 'lap') + '"><b>' + (big ? (x[1] / N > 0.27 ? P3_CN[x[0]] + ', ' + p3Pl(x[1], 'lap') : x[1] / N > 0.2 ? P3_CN[x[0]] + ' ' + x[1] : x[1]) : x[1]) + '</b></i>'; }).join('') + '</div>'; }
function p3Saw(R, f, pl) {
  var a = 0, X = function (l) { return (l / R.L * 400).toFixed(0); }, h = '';
  pl.forEach(function (x, j) { var lf = Math.max(1, mwfLaps(R, f, x[0])), e = (6 + Math.min(1.12, x[1] / lf) * 66).toFixed(0), c = { S: '#e8303f', M: '#e5ab10', H: '#8b93a8' }[x[0]] || P3_CC[x[0]]; h += '<path d="M' + X(a) + ' 6L' + X(a + x[1]) + ' ' + e + 'V84H' + X(a) + 'z" fill="' + c + '" opacity=".22"/><path d="M' + X(a) + ' 6L' + X(a + x[1]) + ' ' + e + '" stroke="' + c + '" stroke-width="3.500" fill="none"/>' + (j ? '<path d="M' + X(a) + ' 2V84" stroke="#151a33" stroke-width="1.500" stroke-dasharray="3 3"/>' : ''); a += x[1]; });
  return '<svg class="ksw" viewBox="0 0 400 92" preserveAspectRatio="none"><rect y="72" width="400" height="12" fill="#fbdcdc"/>' + h + '</svg>';
}
/* the first thing wrong with a plan, in a few words */
function p3PlanBad(R, f, cur, pl, race) {
  if (steRule(f, cur.comp, cur.stops, race)) return 'Needs two kinds of dry tyre';
  for (var i = 0; i < pl.length; i++) if (SLICK[pl[i][0]]) { var life = race && i === 0 && !f.pitReq ? mwfLeft(R, f) : Math.round(mwfLaps(R, f, pl[i][0])); if (pl[i][1] > life + (race ? 1 : 0)) return P3_CN[pl[i][0]] + (race && i === 0 ? ' has ' + life + ' laps left, not ' : ' lasts ' + life + ' laps, not ') + pl[i][1]; }
  if (R.ty && f.sets) { var need = {}; cur.stops.forEach(function (s) { need[s.comp] = (need[s.comp] || 0) + 1; }); for (var k in need) { var s = f.sets[k]; if (s && s.n + s.u < need[k]) return s.n + s.u ? 'Only ' + p3Pl(s.n + s.u, 'set') + ' of ' + P3_CN[k].toLowerCase() + 's left' : 'No ' + P3_CN[k].toLowerCase() + 's left'; if (s && s.n < need[k]) return 'One ' + P3_CN[k].toLowerCase() + ' set is a used one'; } }
  return '';
}
function p3PlanEd(R, f, cur, race) {
  var v = function (x) { return 'data-v="' + f.di + '|' + x + '"'; }, ty = function (i, k) { return '<div class="kty">' + ['S', 'M', 'H'].map(function (c) { return '<button class="' + (c === k ? 'on' : '') + '" data-act="ste-c" ' + v(i + '|' + c) + ' aria-label="' + P3_CN[c] + '" aria-pressed="' + (c === k) + '">' + p3Ty(c) + '</button>'; }).join('') + '</div>'; };
  return '<div class="keb">' + (race ? '<div class="ked"><span>Now</span><div class="kln"><b>Lap ' + Math.max(1, Math.floor(f.lap)) + '</b></div><div class="kty"><button class="on" disabled>' + p3Ty(cur.comp) + '</button></div><s></s></div>' : '<div class="ked"><span>Start</span><s></s>' + ty(-1, cur.comp) + '<s></s></div>') + cur.stops.map(function (s, i) {
    var lm = steLims(R, f, cur.stops, i); return '<div class="ked"><span>Stop ' + (i + 1) + '</span><div class="kln"><button data-act="ste-l" ' + v(i + '|-1') + ' aria-label="A lap earlier"' + (s.lap <= lm[0] ? ' disabled' : '') + '>−</button><b>Lap ' + s.lap + '</b><button data-act="ste-l" ' + v(i + '|1') + ' aria-label="A lap later"' + (s.lap >= lm[1] ? ' disabled' : '') + '>+</button></div>' + ty(i, s.comp) + '<button class="kx" data-act="ste-d" ' + v(i) + ' aria-label="Remove stop ' + (i + 1) + '">×</button></div>'; }).join('') +
    '<button class="kad" data-act="ste-a" ' + v(0) + (steAdd(R, f, cur) ? '' : ' disabled') + '>Add a stop</button>' + (race && f.mine ? '<button class="kad" data-act="ste-e" ' + v(0) + '>Back to the engineer’s plan</button>' : '') + '</div>';
}
function p3StCard(S, M, R, f, T) {
  var q = M.grid ? M.grid.indexOf(f.di) + 1 : f.grid, h = '<section class="dc5 kpp">' + p3mHead(f.d, p3Ord(f.grid), 'Qualified ' + p3Ord(q) + (f.grid > q ? ', moved back ' + p3Pl(f.grid - q, 'place') : ''), T[f.d.uid] ? p3Gpk('Goal', p3Ord(T[f.d.uid])) : '') + '<div class="kqb">';
  if (R.wet > 0.28) return h + '<div class="kwet">' + p3Ty(f.comp, 1, 'xl') + '<b>He starts on ' + P3_CN[f.comp].toLowerCase() + (f.comp === 'W' ? ' tyres' : 's') + '</b><p>The track is wet at the start. When it dries your engineer asks you when to change to slicks. You can also stop him yourself at any time.</p></div></div></section>';
  var cur = steNow(R, f), pl = p3Segs(R.L, cur.comp, cur.stops), opts = mwPlans(R, f), best = opts.reduce(function (a, p) { return Math.min(a, p.t); }, 1e9), sel = f.mwPlan || 'eng', bad = p3PlanBad(R, f, cur, pl), sig = function (c, st) { return c + st.map(function (s) { return s.lap + s.comp; }).join(); }, eS = sig(f.mwEng.comp, f.mwEng.plan);
  var L = [['eng', 'Engineer', p3Segs(R.L, f.mwEng.comp, f.mwEng.plan), mwPlanTime(R, f, f.mwEng.comp, f.mwEng.plan) - best]];
  opts.forEach(function (p) { var st = p.seq.slice(1).map(function (k, i) { return { comp: k, lap: p.cuts[i] }; }); if (sig(p.seq[0], st) === eS) { if (sel === p.k) sel = 'eng'; return; } L.push([p.k, { one: 'Best one-stop', two: 'Best two-stop', alt: 'Other start tyre' }[p.k] || p.n, p3Segs(R.L, p.seq[0], st), p.d]); });
  if (sel === 'own') L.push(['own', 'Your plan', pl, mwPlanTime(R, f, cur.comp, cur.stops) - best]);
  return h + '<h5>Tyre life on this plan<em>' + bad + '</em></h5>' + p3Saw(R, f, pl) + p3Bar(pl, 1) + p3PlanEd(R, f, cur) + '<h5>Pick a plan<em class="n">Time on paper, no traffic</em></h5><div class="kas">' + L.map(function (x) { return '<button class="kal ' + (x[0] === sel ? 'pkd' : '') + '" aria-pressed="' + (x[0] === sel) + '" data-act="' + (x[0] === 'own' ? 'mw-noop' : 'mw-plan') + '" data-v="' + f.di + '|' + x[0] + '"><span><b>' + x[1] + '</b><small>' + p3Pl(x[2].length - 1, 'stop') + '</small></span>' + p3Bar(x[2]) + '<em class="' + (x[3] < 0.05 ? 'g' : '') + '">' + (x[3] < 0.05 ? 'Fastest' : '+' + x[3].toFixed(1) + 's') + '</em></button>'; }).join('') + '</div></div></section>';
}
function p3mStrat(S, M, t) {
  var R = M.R, cars = pwCars(R), G = R.cars.slice().sort(function (a, b) { return a.grid - b.grid; }), T = typeof dtgTargets === 'function' ? dtgTargets(S, t) : {}, w = M.w, dry = !w || w.type === 'kering';
  var grid = '<section class="twr kgd"><h4 class="kth">Starting grid<small>' + esc(p3Last(G[0].d)) + ' on pole</small></h4><div class="kgw" style="grid-template-rows:repeat(' + Math.ceil(G.length / 2) + ',1fr)">' + G.map(function (f) { return '<div class="kgs ' + (f.team === M.team ? 'me' : '') + '">' + p3CarN(f.t) + '<p><b>' + f.grid + '</b>' + esc(p3Last(f.d)) + '</p></div>'; }).join('') + '</div></section>';
  var lf = function (k) { return Math.round(cars.reduce(function (a, f) { return a + mwfLaps(R, f, k); }, 0) / Math.max(1, cars.length)); }, cw = R.c.wear, P = p3Line(M.ci), g = golOn(S) ? golGoals(S)[t.id] : null, lvl = typeof dtgState === 'function' ? dtgState(S).lvl : 'off';
  var side = '<aside class="sdx"><section class="pn"><h4>How long tyres last</h4>' + ['S', 'M', 'H'].map(function (k) { var v = lf(k); return '<div class="klf">' + p3Ty(k) + '<span>' + P3_CN[k] + '</span><u><i style="width:' + clamp(v / R.L * 100, 3, 100).toFixed(0) + '%;background:' + (k === 'H' ? '#9aa2b6' : P3_CC[k]) + '"></i></u><b>' + v + '</b></div>'; }).join('') + '<small>Laps, ' + (cw >= 1.2 ? 'hard track on tyres' : cw >= 0.95 ? 'normal track for tyres' : 'easy track on tyres') + '</small></section>' +
    '<section class="pn fct"><h4>The race</h4><svg class="kmp k2" viewBox="' + P.box(9) + '"><path d="' + P.d + '" stroke="#3a4468" stroke-width="9"/>' + R.zones.map(function (z) { return '<path d="' + p3Seg(P, z.at - 0.022, z.at + 0.012) + '" stroke="#ffd23f" stroke-width="9"/>'; }).join('') + '</svg><p><span>Pit stop cost</span><b>' + pitEst(cars[0] || G[0], R).toFixed(1) + 's</b></p><p><span>Rain</span><b>' + (dry ? 'None' : w.type === 'basah' ? 'To lap ' + Math.round(w.end) : 'Lap ' + Math.max(1, Math.round(w.start)) + ' to ' + Math.min(R.L, Math.round(w.end))) + '</b></p><p><span>Overtaking</span><b>' + p3Ot(M.c) + '</b></p><p><span class="kz"><i></i>Easy passing spots</span><b>' + R.zones.length + '</b></p></section>' +
    '<section class="pn kbo"><h4>Money on this race</h4>' + (g ? '<div class="kb1"><i class="h">' + p3Spon(g.sp) + '</i><span><b>' + esc(golText(S, g)).replace('A car in the top', 'A car in the top').replace('A car on the grid in the top', 'Grid: a car in the top') + '</b><small>' + esc(g.sp) + '</small></span><em class="up">+' + p3M(golValue(S, t, g)) + '</em></div>' : '') + cars.map(function (f) { var K = T[f.d.uid], v = K ? dtgValue(S, f.d, lvl) : 0; return K ? '<div class="kb1"><i class="h">' + helmetSVG(f.d, 36) + '</i><span><b>' + esc(p3Last(f.d)) + ': top ' + K + '</b><small>' + (v ? 'You pay his bonus' : 'No bonus agreed') + '</small></span><em>' + (v ? dtgTxt(v) : '–') + '</em></div>' : ''; }).join('') + '</section></aside>';
  return 'kg3">' + p3mTop(M, p3mBtnSim()) + grid + cars.map(function (f) { return p3StCard(S, M, R, f, T); }).join('') + side + p3mAct('<span><b>You still call every stop in the race</b><small>The engineer asks, the race waits for your answer.</small></span>', [R.wet <= 0.28 && cars.some(function (f) { return (f.mwPlan || 'eng') !== 'eng'; }) ? ['Engineer’s plan for both', 'p3-pleng'] : null, ['Start the race', 'mw-go', 'yes']]);
}
/* ---------- result ---------- */
function p3Laps(R) {
  var L = R.L, C = {}, ps = {}; R.cars.forEach(function (f) { var a = [], t = 0; f.laps.forEach(function (v) { t += v; a.push(t); }); if (!f.dnf && a.length < L) a.push(f.tFin); C[f.di] = a.slice(0, L); ps[f.di] = [f.grid]; });
  for (var k = 0; k < L; k++) R.cars.filter(function (f) { return C[f.di][k] != null; }).sort(function (a, b) { return C[a.di][k] - C[b.di][k]; }).forEach(function (f, j) { ps[f.di][k + 1] = j + 1; });
  R.cls.forEach(function (f, i) { if (!f.dnf) ps[f.di][L] = i + 1; }); return ps;
}
function p3LapChart(S, M, R, ps, my) {
  var L = R.L, n = R.cls.length, X = function (l) { return 34 + l * 560 / L; }, Y = function (p) { return 12 + (p - 1) * 410 / (n - 1); }, HC = ['#0f7f7c', '#d62839'], tk = [1, 5, 10, 15, 20].filter(function (p) { return p <= n; }), h = '', lab = [];
  tk.forEach(function (p) { h += '<path d="M34 ' + Y(p).toFixed(1) + 'H594" stroke="#ebe5d8"/><text x="24" y="' + (Y(p) + 4).toFixed(1) + '" text-anchor="end">' + p + '</text>'; });
  h += '<rect x="34" y="6" width="560" height="' + (Y(10) - Y(1) + 16).toFixed(0) + '" fill="#12805a" opacity=".07"/>';
  var ln = function (di, c, w, o) { return '<path d="M' + ps[di].map(function (p, k) { return p == null ? null : X(k).toFixed(1) + ' ' + Y(p).toFixed(1); }).filter(Boolean).join('L') + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" opacity="' + o + '" stroke-linejoin="round" stroke-linecap="round"/>'; };
  R.cars.forEach(function (f) { if (my.indexOf(f) < 0) h += ln(f.di, f.t.color, 1.8, 0.32); });
  my.forEach(function (f, j) {
    var c = HC[j % 2], a = ps[f.di], e = a.length - 1; h += ln(f.di, '#fff', 7, 1) + ln(f.di, c, 4, 1);
    ((M.stints || {})[f.di] || []).slice(1).forEach(function (s) { var k = Math.min(e, Math.round(s.from)); if (a[k] == null) return; h += '<circle cx="' + X(k).toFixed(1) + '" cy="' + Y(a[k]).toFixed(1) + '" r="7" fill="' + P3_CC[s.c] + '" stroke="#151a33" stroke-width="2"/><text x="' + X(k).toFixed(1) + '" y="' + (Y(a[k]) + 3.5).toFixed(1) + '" text-anchor="middle" class="t">' + s.c + '</text>'; });
    h += '<circle cx="' + X(e).toFixed(1) + '" cy="' + Y(a[e]).toFixed(1) + '" r="4.500" fill="' + c + '"/>'; lab.push([Y(a[e]), esc(p3Last(f.d)) + ' ' + (f.dnf ? 'out' : a[e]), c, f.dnf ? X(e) + 10 : 604]);
  });
  if (my.indexOf(R.cls[0]) < 0) lab.push([Y(1), esc(p3Last(R.cls[0].d)) + ' 1', '', 604]);
  lab.sort(function (a, b) { return a[0] - b[0]; }); for (var i = 1; i < lab.length; i++) if (lab[i][0] - lab[i - 1][0] < 17) lab[i][0] = lab[i - 1][0] + 17;
  h += lab.map(function (x) { return '<text class="' + (x[2] ? 'n' : 'q') + '"' + (x[2] ? ' fill="' + x[2] + '"' : '') + ' x="' + x[3].toFixed(0) + '" y="' + (x[0] + 4.5).toFixed(1) + '">' + x[1] + '</text>'; }).join('');
  for (var l = 0; l <= L; l += 5) if (l === 0 || L - l > 2 || l === L) h += '<text x="' + X(l).toFixed(0) + '" y="443" text-anchor="middle">' + (l || 'Start') + '</text>'; if (L % 5) h += '<text x="' + X(L).toFixed(0) + '" y="443" text-anchor="middle">' + L + '</text>';
  return '<section class="pn klc"><h4>How the race went<small>Lap by lap, green is the points</small></h4><svg viewBox="0 0 700 456">' + h + '</svg></section>';
}
function p3ResCard(S, M, R, f, ps, T) {
  var i = R.cls.indexOf(f), a = ps[f.di].filter(function (p) { return p != null; }), pu = 0, pd = 0, pit = 0, pts = !f.dnf && PTS[i] || 0, L = R.L, st = (M.stints || {})[f.di] || [{ c: f.comp, from: 0 }], end = f.dnf ? Math.max(1, Math.floor(f.dnfS || 0)) : L, g = f.grid - (i + 1), tm = function (x) { return x.tFin + (x.pen || 0); };
  R.log.forEach(function (e) { if (e.k === 'pass' && e.b === f.di) pu++; else if (e.k === 'pass' && e.a === f.di) pd++; else if (e.k === 'pit' && e.b === f.di) pit += e.loss || 0; });
  var pl = st.map(function (s, j) { return [s.c, Math.max(0, Math.round((j + 1 < st.length ? st[j + 1].from : end) - s.from))]; }).filter(function (x) { return x[1] > 0; }), k = T.filter(function (x) { return x.u === f.d.uid; })[0], ten = R.cls[9], el = R.cls[10];
  var third = f.dnf ? ['Out on lap', Math.min(L, Math.floor(f.dnfS || 0) + 1)] : pts ? ['Points', '+' + pts] : ten && !ten.dnf ? ['To 10th place', '+' + (tm(f) - tm(ten)).toFixed(1) + 's'] : ['Points', '0'];
  var goal = k ? 'Goal ' + p3Ord(k.K) + ', ' + (k.ok ? 'done.' + (k.v ? ' You pay him ' + dtgTxt(k.v) + '.' : '') : 'missed.' + (k.l && k.l !== 'off' ? ' No bonus.' : '')) : pts ? p3Pl(pts, 'point') + ' for the team.' : 'No points.', dm = R.log.filter(function (e) { return e.k === 'dmg' && e.b === f.di; }).sort(function (x, y) { return y.loss - x.loss; })[0]; if (dm) goal += ' ' + (dm.part === 'floor' ? 'Floor' : 'Front wing') + ' damaged on lap ' + Math.max(1, dm.lap) + '.';
  var say = f.dnf ? 'Did not finish: ' + p3Dnf(f) : 'Passed ' + p3Pl(pu, 'car') + ', lost ' + p3Pl(pd, 'place') + ' on track', good = !f.dnf && (k ? k.ok : pts);
  return '<section class="dc5 krc">' + p3mHead(f.d, f.dnf ? 'Out' : p3Ord(i + 1), f.dnf ? 'Started ' + p3Ord(f.grid) : g > 0 ? 'Up ' + p3Pl(g, 'place') + ' from ' + p3Ord(f.grid) : g < 0 ? 'Down ' + p3Pl(-g, 'place') + ' from ' + p3Ord(f.grid) : 'Started ' + p3Ord(f.grid) + ' too', p3Gpk('Best place', p3Ord(Math.min.apply(null, a))) + (f.best < 1e4 ? p3Gpk('Best lap', lapTxt(f.best)) : ''), f.dnf ? 'kout' : '') + '<div class="kqb">' + p3Bar(pl, 1) + '<div class="kfx"><span><small>Stops</small><b>' + f.stops + '</b></span><span><small>Lost in the pits</small><b>' + pit.toFixed(1) + 's</b></span><span><small>' + third[0] + '</small><b>' + third[1] + '</b></span></div><div class="kn ' + (good ? 'g' : 'r') + '"><b>' + say + '</b><small>' + goal + '</small></div></div></section>';
}
function p3Dnf(f) { var x = String(f.dnf === true ? 'retired' : f.dnf || 'retired'); try { if (typeof SP_EN !== 'undefined' && SP_EN[x]) x = SP_EN[x]; } catch (e) { } return esc(x); }
function p3mRes(S, M, t) {
  var R = M.R, my = pwCars(R), ps = p3Laps(R), tm = function (x) { return x.tFin + (x.pen || 0); }, w = R.cls[0], rank = teamStandings(S), rk = rank.indexOf(t) + 1, tg = t.dev && t.dev.target, got = my.reduce(function (a, f) { return a + (!f.dnf && PTS[R.cls.indexOf(f)] || 0); }, 0), log = typeof dtgState === 'function' ? dtgState(S).log.filter(function (x) { return x.r === M.rn; }) : [];
  var rows = R.cls.map(function (f, j) { var g = f.dnf ? 0 : f.grid - j - 1; return p3mRow(S, M, f.dnf ? '' : j + 1, f.di, f.dnf ? 'Out' : j ? '+' + (tm(f) - tm(w)).toFixed(1) : 'Winner', '<span class="' + (g > 0 ? 'up' : g < 0 ? 'dn' : '') + '">' + (g ? P3_AR[g > 0 ? 'up' : 'dn'] + Math.abs(g) : '') + '</span>', f.dnf ? 'kot' : ''); }).join('');
  var pod = '<section class="pn kpo"><h4>Podium</h4><div class="kpw">' + [2, 1, 3].map(function (p) { var f = R.cls[p - 1]; return '<div class="kpd p' + p + '"><div>' + helmetSVG(f.d, 86) + '</div><b>' + esc(p3Last(f.d)) + '</b><u style="background:' + p3Ink(f.t.color) + '"><i>' + p + '</i></u></div>'; }).join('') + '</div></section>', mx = Math.max(1, rank[0].pts);
  var gl = golState(S).log.filter(function (x) { return x.r === M.rn; })[0], over = S.round >= seasonRounds(S), nc = over ? null : S.cal[S.round], nx = over ? null : circuitFor(S, nc) || CIRCUITS[nc];
  var side = '<aside class="sdx"><section class="pn"><h4>Teams after ' + p3Pl(M.rn + 1, 'race') + '</h4>' + rank.map(function (x, j) { return '<div class="kc5 ' + (x === t ? 'me' : '') + '"><b>' + (j + 1) + '</b><i>' + p3Logo(x, 22) + '</i><u><s style="width:' + Math.max(1.5, x.pts / mx * 100).toFixed(0) + '%;background:' + x.color + '"></s></u><em>' + x.pts + '</em></div>'; }).join('') + (tg ? '<p class="kgt' + (rk > tg ? ' w' : '') + '">' + (rk < tg ? 'Better than the target, ' + p3Ord(tg) + '.' : rk === tg ? 'On the target, ' + p3Ord(tg) + '.' : 'The target is ' + p3Ord(tg) + '.') + '</p>' : '') + '</section>' +
    '<section class="pn kbo"><h4>Money from this race</h4>' + (gl ? '<div class="kb1"><i class="h">' + p3Spon(gl.sp) + '</i><span><b>' + (gl.met ? 'Goal met' : 'Goal missed') + '</b><small>' + esc(golText(S, gl)) + '</small></span><em class="' + (gl.met ? 'up' : 'mu') + '">' + (gl.met ? '+' + p3M(gl.v) : '$0') + '</em></div>' : '') + log.map(function (x) { var f = my.filter(function (q) { return q.d.uid === x.u; })[0]; return f && x.ok && x.v ? '<div class="kb1"><i class="h">' + helmetSVG(f.d, 36) + '</i><span><b>' + esc(p3Last(f.d)) + ' hit his goal</b><small>His bonus</small></span><em class="dn">−' + dtgTxt(x.v) + '</em></div>' : ''; }).join('') + '</section>' +
    '<section class="pn knx">' + (nx ? '<h4>Next: ' + esc(p3Gp(nx.name)) + '</h4><div><svg class="kmp k3" viewBox="' + p3Line(nc).box(9) + '"><path d="' + p3Line(nc).d + '" stroke="#fff" stroke-width="11"/></svg><span><b>Round ' + (S.round + 1) + '</b><small>' + laps2(nx) + ' laps, ' + Math.round(nx.rain * 100) + '% rain</small><b>Overtaking</b><small>' + p3Ot(nx) + '</small></span></div>' : '<h4>The season is over</h4><div><span><b>' + p3Ord(rk) + ' in the teams’ table</b><small>' + p3Pl(t.pts, 'point') + '</small></span></div>') + '</section></aside>';
  var best = my.filter(function (f) { return !f.dnf; }).sort(function (a, b) { return R.cls.indexOf(a) - R.cls.indexOf(b); })[0], bi = best ? R.cls.indexOf(best) : -1, ten = R.cls[9];
  var a = bi < 0 ? 'Both cars are out' : bi === 0 ? 'You won the race' : bi < 3 ? 'On the podium' : got ? p3Pl(got, 'point') + ' for the team' : 'No points today', b = got ? '+' + p3Pl(got, 'point') + ', ' + p3Ord(rk) + ' in the teams’ table with ' + t.pts + '.' : best && ten && !ten.dnf ? p3Ord(bi + 1) + ' was ' + (tm(best) - tm(ten)).toFixed(1) + ' seconds away from the last point.' : p3Ord(rk) + ' in the teams’ table with ' + p3Pl(t.pts, 'point') + '.';
  return 'kg4">' + p3mTop(M, spbOn(S) ? '<button class="pwm" data-act="spb-dl" data-v="latest">Save story pack</button>' : '') + p3mTower('Race result', 'Places won or lost', rows) + pod + p3LapChart(S, M, R, ps, my) + '<div class="kdu">' + my.map(function (f) { return p3ResCard(S, M, R, f, ps, log); }).join('') + '</div>' + side + p3mAct('<span><b>' + a + '</b><small>' + b + '</small></span>', [['Race report', 'p3-report'], ['Back to Home', 'mw-done', 'yes']]);
}
/* ---------- the view ---------- */
function p3mView(S, M) {
  var t = S.teams[M.team], ds = mwMine(S, t), race = M.step === 'race'; p3Load();
  var h = M.step === 'fp' ? p3mFp(S, M, t, ds) : M.step === 'q' ? p3mQ(S, M, t, ds) : M.step === 'strat' ? p3mStrat(S, M, t) : race ? p3rView(S, M, t) : p3mRes(S, M, t);
  p3Style(['home', 'race', 'wk']);
  return pcxCss() + '<div class="' + p3Cls('rq ') + (race ? '' : 'li ') + h.replace('">', '" style="' + p3Vars(t) + '">') + '</div>';
}
(function () {
  if (typeof vMw !== 'function' || typeof A === 'undefined') return;
  var v0 = vMw; vMw = function () {
    if (p3mOn()) { try { return p3mView(S, UI.mw); } catch (e) { p3Fail('weekend ' + UI.mw.step, e); } }
    p3Style([]); return v0.apply(this, arguments);
  };
  A['p3-engs'] = function () { var M = UI.mw; if (!M || M.step !== 'fp') return; Object.keys(M.fp.cars).forEach(function (id) { if (M.fp.cars[id] && M.fp.cars[id].sl) A['mwf-eng']({ v: id }); }); };
  A['p3-pleng'] = function () { var M = UI.mw; if (!M || !M.R || M.step !== 'strat') return; pwCars(M.R).forEach(function (f) { A['mw-plan']({ v: f.di + '|eng' }); }); };
  A['p3-report'] = function () { var M = UI.mw; if (!M || M.step !== 'res') return; var ci = M.ci; A['mw-done']({}); A['p3-go']({ v: 'sea|cal|' + ci }); };
  if (typeof document === 'undefined') return;
  /* the setup sliders: drag, click on the line, or the arrow keys; the page is not drawn again */
  var set = function (T, v) {
    var M = UI.mw, di = +T.dataset.di, k = T.dataset.k, car = M && M.step === 'fp' && M.fp.cars[di]; if (!car || !car.sl) return; v = clamp(v, 1, 20);
    if (v !== car.sl[k]) { mwSlide(M, di, k, v - car.sl[k]); car.mine = true; } v = car.sl[k];
    var last = car.runs[car.runs.length - 1], l = last && last.rd ? last.rd.lines.filter(function (x) { return x.k === k; })[0] : null, st = p3SlSt(l, v, last ? last.sl[k] : v), h = T.querySelector('i'), box = T.closest('.ksl'), dot = T.closest('.kpp').querySelector('[data-h="' + k + '"]');
    h.textContent = v; h.style.left = ((v - 1) / 19 * 100).toFixed(1) + '%'; h.setAttribute('aria-valuenow', v); box.className = 'ksl ' + st[0]; box.querySelector('em').textContent = st[1]; if (dot) dot.className = st[2];
  }, at = function (T, e) { var b = T.getBoundingClientRect(); set(T, Math.round(1 + (e.clientX - b.left) / b.width * 19)); }, drag = null;
  document.addEventListener('pointerdown', function (e) { var T = e.target.closest && e.target.closest('.h3 .kt,.vw .kt'); if (!T || e.button) return; drag = T; T.classList.add('dg'); try { T.setPointerCapture(e.pointerId); } catch (x) { } at(T, e); T.querySelector('i').focus({ preventScroll: true }); e.preventDefault(); });
  document.addEventListener('pointermove', function (e) { if (drag) at(drag, e); });
  ['pointerup', 'pointercancel'].forEach(function (n) { document.addEventListener(n, function () { if (drag) { drag.classList.remove('dg'); drag = null; } }); });
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || !p3mOn() || UI.mw.step === 'race') return;
    var T = e.target.closest && e.target.closest('.kt'), d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (T && d) { e.preventDefault(); set(T, +T.querySelector('i').textContent + d); return; }
    if (e.key !== 'Enter' || /^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(e.target.tagName) || document.querySelector('#modal .mbox, .modal .pcx')) return;
    var b = document.querySelector('.h3 .kac .yes'); if (b) { e.preventDefault(); b.click(); }
  });
})();
