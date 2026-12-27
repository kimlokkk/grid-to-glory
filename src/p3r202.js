'use strict';
/* ===== 3.0 The live race on a computer =====
   Same race, same actions (mwk125 and after). Only the screen is new: the page is built once, then every panel is painted into its own
   box and only when what it shows has changed, so a button never goes away under the pointer. Light by default; the moon button makes it dark. */
var P3_SVG = { play: '<svg viewBox="0 0 16 16"><path d="M4 2l10 6-10 6z"/></svg>', pause: '<svg viewBox="0 0 16 16"><path d="M3 2h4v12H3zM9 2h4v12H9z"/></svg>', moon: '<svg viewBox="0 0 16 16"><path d="M13.500 10.200A6 6 0 0 1 5.800 2.500a6 6 0 1 0 7.700 7.700z"/></svg>', sun: '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="3.400"/><path d="M8 1v2M8 13v2M1 8h2M13 8h2M3 3l1.400 1.400M11.600 11.600L13 13M3 13l1.400-1.400M11.600 4.400L13 3" stroke="currentColor" stroke-width="1.600" stroke-linecap="round"/></svg>',
  slk: '<svg class="tyr" viewBox="0 0 40 40" role="img" aria-label="Slicks"><circle cx="20" cy="20" r="19" fill="#0b0e18"/><g fill="none" stroke-width="4" stroke-dasharray="30 67.400"><circle cx="20" cy="20" r="15.500" stroke="#e8303f" transform="rotate(-88 20 20)"/><circle cx="20" cy="20" r="15.500" stroke="#f2be2e" transform="rotate(32 20 20)"/><circle cx="20" cy="20" r="15.500" stroke="#eef1f7" transform="rotate(152 20 20)"/></g></svg>' };
var P3_MD = [['push', 'Tyres', ['Save', 'Normal', 'Push']], ['energyMode', 'Battery', ['Charge', 'Normal', 'Boost']], ['fuelMode', 'Fuel', ['Save', 'Normal', 'Rich']]];
function p3Dark() { if (P3.dk == null) { try { P3.dk = localStorage.getItem('gtg-race-dark') === '1'; } catch (e) { P3.dk = false; } } return P3.dk; }
function p3rCars(R) { return pwCars(R).slice().sort(function (a, b) { return a.grid - b.grid; }); }   /* the cards never change places */
function p3rCmp(k) { return P3_CN[k].toLowerCase() + (k === 'W' ? ' tyres' : 's'); }
function p3rLeft(R) { return Math.max(0, R.L - Math.max(1, Math.min(R.L, R.lap)) + 1); }
/* ---------- the weather the pit wall sees: how wet each lap will be ---------- */
function p3Wx(R) {
  var lp = Math.max(1, Math.min(R.L, R.lap)); if (!R.w || (R.w.type === 'kering' && R.wet < 0.03)) return { k: 'dry', t: 'Dry to the flag', s: 'No rain in the forecast' };
  var f = [], i, H = R.L - lp + 2; for (i = 0; i <= R.L + 9; i++) f.push(0);
  wetPath(R, { fcErr: 0 }, H).forEach(function (v, a) { var l = Math.floor(R.lapPos + a + 0.5) + 1; if (l <= R.L) f[l] = v; }); f[lp] = R.wet;
  var st = null, dry = null, it = null; for (i = lp; i <= R.L; i++) { if (st == null && f[i] > 0.02) st = i; if (it == null && f[i] >= 0.25) it = i; }
  for (i = R.L; i > lp; i--) { if (f[i] >= 0.25) break; if (Math.max.apply(null, f.slice(lp, i)) >= 0.25) dry = i; }
  if (R.wet > 0.02) { var up = f[Math.min(R.L, lp + 1)] >= R.wet && R.wet > 0.02 && f[Math.min(R.L, lp + 1)] > 0.02; return { k: 'wet', f: f, st: st, it: it, dry: dry, rain: up, t: up ? 'Raining now' : 'The track is drying', s: dry ? 'Slicks again about lap ' + dry : R.wet >= 0.25 || it ? 'Wet to the flag' : 'Dry enough for slicks' }; }
  if (st == null) return { k: 'dry', t: 'Dry to the flag', s: 'No more rain in the forecast' };
  return { k: 'inc', f: f, st: st, it: it, dry: dry, n: st - lp, t: 'Rain in ' + p3Pl(Math.max(1, st - lp), 'lap'), s: it ? 'About lap ' + st + (dry ? ' to ' + dry : ' to the flag') : 'Light, slicks should last' };
}
function p3WxB(X, l) { var f = X.f; return f[l] > 0.68 ? 'W' : f[l] >= 0.25 ? 'I' : 'S'; }
/* the order with the time to the leader; cars over the line keep their real gap */
function p3rGaps(R) {
  var o = trackOrder(R), a = o[0], g = 0; return o.map(function (f, i) {
    if (i && !f.dnf) { if (f.fin && a.fin) g = f.tFin + (f.pen || 0) - a.tFin - (a.pen || 0); else if (a.fin) g += o[i - 1].fin ? Math.max(0.3, (R.L - f.s) * (R.c.base || 90)) : f.gA < 90 ? f.gA : 0; else g += f.gA != null && f.gA < 90 ? f.gA : 0; }
    return { f: f, i: i, g: g };
  });
}
/* ---------- the page ---------- */
function p3rView(S, M) {
  var R = M.R, B = function (id, cls) { return '<div id="p3r-' + id + '"' + (cls ? ' class="' + cls + '"' : ' style="display:contents"') + '></div>'; }, P = p3Line(R.ci), mine = pwCars(R), z = R.zones.map(function (q) { return '<path class="zn" d="' + p3Seg(P, q.at - 0.022, q.at + 0.012) + '"/>'; }).join('');
  var s = '<g transform="translate(' + P.L[0] + ')">'; for (var i = 0; i < 3; i++) for (var j = 0; j < 6; j++) s += '<rect x="' + (-3 + 2 * i) + '" y="' + (-5.4 + j * 1.8).toFixed(1) + '" width="2" height="1.8" fill="' + ((i + j) % 2 ? '#fff' : '#12162a') + '"/>'; s += '</g>';
  var dots = trackOrder(R).slice().reverse().sort(function (a, b) { return (mine.indexOf(a) >= 0) - (mine.indexOf(b) >= 0); }).map(function (f) {
    var me = mine.indexOf(f) >= 0, n = esc(p3Last(f.d)), w = n.length * 4 + 10; return '<g class="dot' + (me ? ' me' : '') + '" id="mwc' + f.di + '"><circle r="' + (me ? 5.6 : 4.2) + '" fill="' + f.t.color + '"/><text y="1.500" fill="' + (p3Ink(f.t.color) === f.t.color ? '#fff' : '#12162a') + '"></text>' + (me ? '<g class="rm-tag tag me" transform="translate(0 -17)"><rect x="' + (-w / 2) + '" y="-6" width="' + w + '" height="12" rx="2.500"/><text y="2.400">' + n + '</text></g>' : '') + '</g>'; }).join('');
  M.p3r = {}; mwpStint(M);
  return (p3Dark() ? 'dk' : 'li') + '" id="p3r">' + '<header class="rtp"><div class="lap"><small>Lap</small>' + B('lap') + '</div><div class="rnm"><b>' + esc(p3Gp(M.c.name)) + '</b>' + B('tk') + '</div>' + B('flg') + B('wth') + B('spd', 'spd') + '<button class="pwm dkb" data-act="p3-dark" aria-label="Light or dark">' + P3_SVG[p3Dark() ? 'sun' : 'moon'] + '</button><button class="pwm" data-act="mw-sheet" data-v="menu">Pit wall</button></header>' +
    '<section class="twr"><div class="sgx" id="p3r-gap"></div><div class="tws" id="p3r-tw"></div></section>' +
    '<main class="mpx"><div class="mpw"><svg class="mp" viewBox="' + P.box(24) + '" role="img" aria-label="Where every car is on the track"><path class="m0" d="' + P.d + '"/><path class="m1" d="' + P.d + '"/><path class="m2" d="' + P.d + '"/>' + z + s + '<path class="wsh" d="' + P.d + '"/><g id="p3r-gh"></g>' + dots + '</svg><div class="rn1"></div><div class="rn2"></div><div class="key"><i></i>Easy passing spots</div>' + B('cld') + '</div><div id="mw-callbox" style="display:contents"></div>' + B('idle') + B('pit') + B('ov') + '</main>' +
    '<aside class="sdx">' + B('sd') + B('to') + B('rad') + '</aside><div class="btm">' + p3rCars(R).map(function (f, i) { return '<section class="dc5" data-di="' + f.di + '">' + B('h' + i) + '<div class="stp5" id="p3r-s' + i + '"><i class="ln3"></i></div><div class="ct5" id="p3r-c' + i + '">' + B('t' + i) + B('m' + i) + B('b' + i) + '</div>' + B('l' + i) + '</section>'; }).join('') + '</div>' +
    (M.run && M.run.lights ? '<div class="mwr-lights"><div class="ls"><i></i><i></i><i></i><i></i><i></i></div><b>Lights out</b></div>' : '');
}
/* ---------- the pieces ---------- */
function p3rTicks(R, X) {
  var lp = Math.max(1, Math.min(R.L, R.lap)), h = ''; for (var k = 1; k <= R.L; k++) h += '<i class="' + (k < lp || R.done ? 'd' : k === lp ? 'n' : '') + '">' + (X.f && k >= lp && X.f[k] > 0.02 ? '<u style="height:' + Math.min(100, X.f[k] / 0.75 * 100).toFixed(0) + '%"></u>' : '') + '</i>';
  return '<div class="' + (X.f ? 'tkw' : 'tks') + '">' + h + '</div>';
}
function p3rFlag(R, X) { var x = R.done ? ['fin', 'Race over', 'Chequered flag'] : R.sc === 'SC' ? ['sc', 'Safety car', 'No overtaking'] : R.sc ? ['sc', 'Virtual SC', 'No overtaking'] : ['', 'Green flag', 'Racing']; return '<div class="flg ' + x[0] + '"><b>' + x[1] + '</b><small>' + x[2] + '</small></div>'; }
function p3rWth(X) { return '<div class="wth w-' + X.k + '">' + (X.k === 'dry' ? p3I('sun') : X.k === 'wet' ? p3Cloud('#fff', '#cfe0f7', X.rain ? 3 : 0, !X.rain) : p3Cloud('#fff', '#d5dcec', 2, 1)) + '<span><b>' + X.t + '</b><small>' + X.s + '</small></span></div>'; }
function p3rSpd(M) { var r = M.run || {}; return M.R.done ? '' : '<button class="pp ' + (r.pause ? 'go' : '') + '" data-act="mw-pause" aria-label="' + (r.pause ? 'Go' : 'Pause') + '" title="Space">' + P3_SVG[r.pause ? 'play' : 'pause'] + '</button>' + MW.spd.map(function (x, i) { return '<button class="' + (x[1] === r.spd ? 'on' : '') + '" data-act="mw-spd" data-v="' + x[1] + '" title="Key ' + (i + 1) + '">' + x[0] + '</button>'; }).join(''); }
function p3rTower(M, G) {
  var R = M.R, md = P3.st.gap || 'int', me = R.pw.team;
  return G.map(function (x, j) {
    var f = x.f, t = f.t, i = '<i>' + p3Logo(t, 22) + '</i><strong>' + mwrCode(f) + '</strong>'; if (f.dnf) return '<div class="tw ot"><b></b>' + i + '<span></span><em>Out</em><s></s></div>';
    var g = f.grid - j - 1, ga = f.hold > 0 && !f.fin ? '<u>Pit</u>' : md === 'st' ? p3Pl(f.stops, 'stop') : j === 0 ? 'Leader' : G[0].f.s < 0.15 ? '–' : f.gA >= 90 && !f.fin && md === 'int' && !G[0].f.fin ? '+1 lap' : '+' + (md === 'lead' ? x.g : x.g - G[j - 1].g).toFixed(1);
    return '<div class="tw ' + (f.team === me ? 'me' : '') + '"><b>' + (j + 1) + '</b>' + i + '<span class="' + (g > 0 ? 'up' : g < 0 ? 'dn' : '') + '">' + (g ? P3_AR[g > 0 ? 'up' : 'dn'] + Math.abs(g) : '') + '</span><em>' + ga + '</em>' + p3Ty(f.comp, tyreHealth(f, R)) + '</div>';
  }).join('');
}
function p3rHead(R, G, f) {
  var j = G.map(function (x) { return x.f; }).indexOf(f), A = G[j - 1], B = G[j + 1], g = f.grid - j - 1; if (B && B.f.dnf) B = null;
  var gp = function (x, w, v) { return x && G[0].f.s > 0.15 ? p3Gpk(esc(p3Last(x.f.d)) + ' ' + w, v < 90 ? v.toFixed(1) + 's' : '1 lap') : ''; };
  return p3mHead(f.d, f.dnf ? 'Out' : p3Ord(j + 1), f.dnf ? 'Out: ' + p3Dnf(f) : f.fin ? 'Finished' : p3rDmgS(f) ? '</small>' + p3rDmg(f) + '<small>' : g > 0 ? 'Up ' + p3Pl(g, 'place') + ' from the grid' : g < 0 ? 'Down ' + -g + ' from the grid' : 'Same place as the grid', f.dnf || f.fin ? '' : gp(A, 'ahead', A ? G[j].g - A.g : 0) + gp(B, 'behind', B ? B.g - G[j].g : 0), f.dnf ? 'kout' : '');
}
/* who is around him: cars ahead to the right; the cars slide, they are not drawn again */
function p3rNear(G, f, at, rng) {
  var L = G.filter(function (x) { return x.f !== f && !x.f.dnf && !x.f.fin && x.f.hold <= 0; }), out = [[f, 50, 0]];
  [[1, function (x) { return at - x.g; }], [-1, function (x) { return x.g - at; }]].forEach(function (q) {
    var last = 0; L.map(function (x) { return [x.f, q[1](x)]; }).filter(function (x) { return q[0] > 0 ? x[1] > 0 && x[1] <= rng : x[1] >= 0 && x[1] <= rng; }).sort(function (a, b) { return a[1] - b[1]; }).slice(0, 2).forEach(function (x) { last = Math.max(last + 17.5, x[1] / rng * 41); if (last <= 43) out.push([x[0], 50 + q[0] * last, x[1]]); });
  }); return out;
}
function p3rCr(x, me) { return '<div class="cr' + (me ? ' me' : '') + '" data-c="' + x[0].di + '" style="left:' + x[1].toFixed(1) + '%">' + (me ? '' : '<b>' + esc(p3Last(x[0].d)) + '</b>') + p3CarN(x[0].t) + (me ? '' : '<small>' + x[2].toFixed(1) + 's</small>') + '</div>'; }
function p3rStrip(box, G, f) {
  var x = G.filter(function (q) { return q.f === f; })[0], L = f.dnf || f.fin || G[0].f.s < 0.15 ? [] : p3rNear(G, f, x.g, 3.2), seen = {};
  L.forEach(function (c) { var e = box.querySelector('[data-c="' + c[0].di + '"]'); seen[c[0].di] = 1; if (!e) { box.insertAdjacentHTML('beforeend', p3rCr(c, c[0] === f)); return; } e.style.left = c[1].toFixed(1) + '%'; if (c[0] !== f) { var s = e.querySelector('small'), v = c[2].toFixed(1) + 's'; if (s.textContent !== v) s.textContent = v; } });
  [].slice.call(box.querySelectorAll('.cr')).forEach(function (e) { if (!seen[e.dataset.c]) e.remove(); });
}
function p3rTyre(R, f) {
  if (f.dnf || f.fin) return '<p class="p3x">' + (f.dnf ? 'He is out of the race.' : 'He has taken the flag.') + '</p>';
  var h = tyreHealth(f, R), n = mwfLeft(R, f), fm = fuelMargin(R, f), en = clamp(f.en || 0, 0, 1);
  return '<div class="tyb ' + (h < 0.25 ? 'bad' : h < 0.45 ? 'mid' : '') + '">' + p3Ty(f.comp, h, 'bg') + '<span><b>' + Math.round(h * 100) + '%</b><small>' + (n < 1 ? 'Worn out' : p3Pl(n, 'lap') + ' left') + '</small></span></div><div class="fe"><p>Battery<b>' + Math.round(en * 100) + '%</b></p><u><i style="width:' + Math.round(en * 100) + '%;background:#7b5cf0"></i></u><p>Fuel<b class="' + (fm < 0 ? 'r' : '') + '">' + (fm >= 0 ? '+' : '−') + p3Pl(+Math.abs(fm).toFixed(1), 'lap') + '</b></p><u><i style="width:' + clamp(50 + fm * 16, 4, 96).toFixed(0) + '%;background:' + (fm < 0 ? '#d62839' : '#2fa866') + '"></i></u></div>';
}
function p3rModes(f) {
  if (f.dnf || f.fin) return '';
  return '<div class="mdw">' + P3_MD.map(function (m) { var now = raceMode(f, m[0]), own = !!(f.bot && f.bot[m[0]] != null); return '<div class="mds"><label>' + m[1] + '</label><div>' + m[2].map(function (n, v) { var on = v === now; return '<button class="' + (on ? 'on z' + v + (own ? '' : ' au') : '') + '" aria-pressed="' + on + '" data-act="mw-mode" data-v="' + f.di + '|' + m[0] + '|' + (on && own ? -1 : v) + '" title="' + n + ': ' + mwfEff(m[0], v) + (on ? own ? '. Your choice. Click again to give it back to the engineer' : '. The engineer’s choice' : '') + '">' + n + '</button>'; }).join('') + '</div></div>'; }).join('') + '</div>';
}
/* what is broken on the car, for the driver cards (dmg79): the wing gets fixed in a stop, the floor does not */
function p3rDmgS(f) { return (f.dmgW || 0) + (f.dmgF || 0); }
function p3rDmg(f, short) {
  var v = p3rDmgS(f); if (!v || f.dnf || f.fin) return ''; var w = f.dmgW, n = w && f.dmgF ? (short ? 'Damage' : 'Wing and floor') : w ? (short ? 'Wing' : 'Front wing') : 'Floor';
  return '<small class="dmc" title="' + (w ? 'The next stop also fits a new front wing: ' + DMG.nose + 's more.' : '') + (f.dmgF ? (w ? ' ' : '') + 'The floor cannot be fixed in the race.' : '') + '">' + n + ' −' + v.toFixed(1) + 's' + (short ? '' : ' a lap') + '</small>';
}
function p3rNose(f) { return f && f.dmgW && !f.dnf && !f.fin ? DMG.nose : 0; }
/* a list that is being read stays where it is when new lines come in on top */
function p3rKeep(e, h) { if (!e) return; var t = e.scrollTop, a = e.scrollHeight; e.innerHTML = h; if (t > 4) e.scrollTop = t + Math.max(0, e.scrollHeight - a); }
function p3rBox(R, f) {
  if (f.dnf || f.fin) return '';
  if (f.hold > 0) return '<button class="bxb off" disabled>In<small>the pits</small></button>';
  if (f.pitReq) return '<button class="bxb hot" data-act="mw-stay" data-v="' + f.di + '">Cancel<small>' + P3_CN[f.pitReq] + ' this lap</small></button>';
  return '<button class="bxb ' + (R.sc || tyreHealth(f, R) < 0.25 ? 'hot' : '') + '" data-act="mw-pick" data-v="' + f.di + '">Box<small>' + (R.sc === 'SC' ? 'Costs half now' : R.sc ? 'Cheaper now' : 'This lap') + '</small></button>';
}
function p3rLine(M, R, f, plain) {
  var L = R.L, st = (M.stints && M.stints[f.di]) || [{ c: f.comp, from: 0 }], now = f.fin ? L : f.dnf ? Math.max(0, f.dnfS || 0) : Math.max(0, f.s), pl = f.dnf || f.fin ? [] : steNow(R, f).stops, seg = [];
  st.forEach(function (s, i) { seg.push([s.c, s.from, i + 1 < st.length ? st[i + 1].from : null, i + 1 < st.length ? 'p' : '']); }); var ask = M.call && M.call.k === 'pit' && M.call.di === f.di, nx = f.pitReq || (ask ? M.call.comp : null); if (nx && !f.dnf && !f.fin) { seg[seg.length - 1][2] = Math.ceil(now); seg.push([nx, Math.ceil(now), null, 'f']); }
  var c = seg[seg.length - 1]; c[2] = pl[0] ? pl[0].lap : f.dnf ? Math.max(c[1] + 1, now) : L; pl.forEach(function (p, i) { seg.push([p.comp, p.lap, pl[i + 1] ? pl[i + 1].lap : L, 'f']); }); if (f.dnf && now < L) seg.push(['', now, L, 'q']);
  var ok = !plain && !ask && !f.dnf && !f.fin && !R.done;
  return '<div class="tli' + (ok ? ' ed" data-act="ste-o" data-v="' + f.di + '" title="Change the plan' : '') + '">' + seg.filter(function (x) { return x[2] > x[1]; }).map(function (x) { var w = (x[2] - x[1]) / L; return '<i class="' + x[3] + ' ' + x[0] + '" style="flex:' + (x[2] - x[1]).toFixed(2) + ';--cc:' + (P3_CC[x[0]] || 'transparent') + '"><b>' + (!x[0] ? '' : w > 0.24 ? P3_CN[x[0]] + (x[1] ? ', lap ' + Math.round(x[1]) : '') : w > 0.13 ? P3_CN[x[0]] : x[0]) + '</b></i>'; }).join('') + '<u style="left:' + clamp(now / L * 100, 0, 100).toFixed(1) + '%"></u></div>';
}
function p3rLineKey(M, R, f) { return [Math.round(f.s * 4), f.comp, f.pitReq, f.stops, f.dnf ? 1 : 0, f.fin ? 1 : 0, M.call && M.call.di === f.di ? 1 : 0, JSON.stringify(f.mine || f.plan || [])].join('|'); }
/* ---------- the right side ---------- */
function p3rYet(R) { return R.cars.filter(function (f) { return f.team !== R.pw.team && !f.dnf && !f.fin && !f.stops; }).length; }
function p3rSide(M, X) {
  var R = M.R, my = p3rCars(R).filter(pwLive), h = '', rows = []; if (R.done || !my.length) return '';
  if (X.f) {
    var lp = Math.max(1, Math.min(R.L, R.lap)), p = R.wet * 100, hi = lp, n = Math.min(8, R.L - lp + 1), l; for (l = lp; l < lp + n; l++) if (X.f[l] > X.f[hi] + 0.01) hi = l;
    var nm = p < 8 ? 'Dry' : p < 28 ? 'Damp' : p < 60 ? 'Wet' : 'Very wet', c = ''; for (l = lp; l < lp + n; l++) { var b = p3WxB(X, l); c += '<div class="' + (l === lp ? 'nwl' : '') + '"><small>' + l + '</small><u><i style="height:' + Math.min(100, X.f[l] / 0.75 * 100).toFixed(0) + '%"></i></u>' + (b === 'S' ? P3_SVG.slk : p3Ty(b)) + '</div>'; }
    h += '<section class="pn wxc"><h4>Weather<em>' + nm + ', ' + p.toFixed(0) + '% wet</em></h4><div class="wxg"><p><span style="width:25%">Slicks</span><span style="width:43%">Inters</span><span style="width:32%">Wets</span></p><div><i style="left:' + p.toFixed(0) + '%"></i>' + (hi > lp ? '<s style="left:' + p.toFixed(0) + '%;width:' + Math.max(0, X.f[hi] * 100 - p).toFixed(0) + '%"></s><b style="left:' + clamp(X.f[hi] * 100, 10, 90).toFixed(0) + '%">Lap ' + hi + '</b>' : '') + '</div></div><div class="wxl">' + c + '</div><small>Best tyre for each lap, forecast</small></section>';
  }
  rows.push(['Time lost', pitEst(my[0], R).toFixed(1) + 's', R.sc ? 'g' : '']); if (R.sc) rows.push(['Normal stop', pitNorm(my[0], R).toFixed(1) + 's', '']);
  my.forEach(function (f) { var r = mwfRejoin(R, f); if (r) rows.push([esc(p3Last(f.d)) + ' comes out', p3Ord(r), '']); });
  if (X.f && R.wet > 0.02) rows.push(['Rivals on inters', R.cars.filter(function (f) { return !f.dnf && f.team !== R.pw.team && f.comp === 'I'; }).length, '']); else if (!X.f) rows.push(['Rivals yet to stop', p3rYet(R), '']);
  return h + '<section class="pn fct"><h4>Pit stop now</h4>' + rows.map(function (x) { return '<p><span>' + x[0] + '</span><b class="' + x[2] + '">' + x[1] + '</b></p>'; }).join('') + '</section>';
}
function p3rTo(M, X, G) {
  var R = M.R, my = pwCars(R).filter(pwLive), to = R.pw.to === 'auto' || !R.pw.to ? 'free' : R.pw.to; if (R.done) return ''; if (my.length < 2) return '';
  var o = G.filter(function (x) { return my.indexOf(x.f) >= 0; }), g = o[1].g - o[0].g, bt = '<div class="sgx">' + [['free', 'Race', 'Both are free to fight'], ['hold', 'Hold', 'No passing between them'], ['swap', 'Swap', 'The one ahead lets the other through. They must be nose to tail']].map(function (x) { return '<button class="' + (to === x[0] ? 'on' : '') + '" data-act="mw-to" data-v="' + x[0] + '" title="' + x[2] + '">' + x[1] + '</button>'; }).join('') + '</div>' + (M.toMsg ? '<p class="p3tm">' + esc(M.toMsg) + '</p>' : '');
  if (X.f) return '<section class="pn oneo' + (M.toMsg ? ' ms' : '') + '"><h4>Your cars</h4>' + bt + '</section>';
  return '<section class="pn"><h4>Your two cars</h4><div class="vs5"><i>' + helmetSVG(o[0].f.d, 46) + '</i><span><b>' + (g < 90 ? g.toFixed(1) + 's' : '1 lap') + '</b><small>' + esc(p3Last(o[0].f.d)) + ' leads ' + esc(p3Last(o[1].f.d)) + '</small></span><i>' + helmetSVG(o[1].f.d, 46) + '</i></div>' + bt + '</section>';
}
function p3rRadK(M) { var x = M.radio[M.radio.length - 1]; return M.radio.length + '|' + (x ? x.lap + x.t : ''); }
function p3rRadL(M, n) { return M.radio.slice(-n).reverse().map(function (x) { var k = x.k === 'up' ? 'up' : x.k === 'down' || x.k === 'dn' ? 'dn' : 'ms'; if (k === 'ms' && / (passes|takes|gains) /.test(x.t)) k = 'up'; if (k === 'ms' && /loses a place| is passed /.test(x.t)) k = 'dn'; return '<p class="' + k + '"><em>L' + Math.max(1, x.lap) + '</em><s>' + (k === 'ms' ? p3I('horn') : P3_AR[k]) + '</s><span>' + esc(x.t) + '</span></p>'; }).join('') || '<p class="ms"><em></em><s></s><span>Quiet so far.</span></p>'; }
/* ---------- the calls ---------- */
function p3rGain(R, f, k) { var w = wetPath(R, f, 2)[1]; return lossW(f, R, f.comp, f.eff + 1, w) - lossW(f, R, k, 1, w); }
/* would a stop now pay? the time to the flag, stopping now against going on (dry); the engineer's own answer when it is wet */
function p3rPays(R, f, k) {
  var rem = Math.max(1, R.L - f.lap); if (f.pitReq) return true; if (R.wet > 0.05 || X4(R, f, rem) || !SLICK[f.comp] || !SLICK[k]) { var w = wetEval(R, f, rem); return !!w; }
  var m = mandOf(f), a = pitEst(f, R) + planFrom(f, R, k, 0, rem, m && !!f.used[k], pitNorm(f, R)).cost, b = planFrom(f, R, f.comp, f.eff, rem, m, pitNorm(f, R)).cost;
  if (p3rNose(f)) { var nx = steNow(R, f).stops[0], on = nx ? clamp(nx.lap - f.lap, 0, rem) : rem; a += DMG.nose; b += on * f.dmgW + (nx ? DMG.nose : 0); }   /* a stop also fits the new wing */
  return a < b - 0.3;
  function X4(R, f, r) { return R.w && R.w.type !== 'kering' && Math.max.apply(null, wetPath(R, f, Math.min(r, 24))) > 0.28; }
}
function p3rAfter(R, G, f) {
  var x = G.filter(function (q) { return q.f === f; })[0], at = x.g + pitEst(f, R) + p3rNose(f), A = null, p = 1; G.forEach(function (q) { if (q.f !== f && !q.f.dnf && !q.f.fin && q.g < at) { p++; A = q; } });
  return { g: at, p: p, a: A, now: G.indexOf(x) + 1 };
}
function p3rAftr(R, f) { return Math.max(1, R.L - f.lap); }   /* he stops at the end of this lap */
function p3rLast(R, f, k) { var n = Math.round(mwfLaps(R, f, k)), l = p3rAftr(R, f); return SLICK[k] ? (n >= l ? P3_CN[k] + 's last to the flag. ' : P3_CN[k] + 's last ' + n + ' of the ' + l + ' laps after it. ') : ''; }
function p3rCall(S, M, G) {
  var c = M.call, R = M.R; if (!c || R.done) return ''; var my = p3rCars(R).filter(pwLive), left = p3rLeft(R), nm = function (f) { return esc(p3Last(f.d)); };
  var bt = function (v, t, pri, act) { return '<button class="' + (pri ? 'yes pri' : '') + '" data-act="' + (act || 'mw-cb') + '" data-v="' + v + '">' + t + '</button>'; };
  var eng = function (ic, a, b, bs, cls) { return '<div class="eng mwr-ans ' + (cls || '') + '"><i>' + ic + '</i><span><b>' + a + '</b><small>' + b + '</small></span>' + bs.join('') + '</div>'; };
  if (c.k === 'pit') {
    var f = my.filter(function (x) { return x.di === c.di; })[0]; if (!f) return eng(p3I('horn'), esc(c.t), '', [bt('ok', 'Go on', 1)]);
    var n = mwfLeft(R, f), q = p3rAfter(R, G, f), t = c.why === 'nose' ? nm(f) + ' needs a new front wing' : c.why === 'undercut' ? nm(f) + ' can jump a car with an early stop' : c.why === 'sc' ? 'A cheap stop for ' + nm(f) + ' now' : c.why === 'cuaca' ? nm(f) + ' needs ' + p3rCmp(c.comp) + ' for this track' : c.why === 'worn' ? nm(f) + '’s tyres will not last until the rain' : n < 3 ? nm(f) + ' has ' + (n ? p3Pl(n, 'lap') : 'nothing') + ' left in these tyres' : 'This is ' + nm(f) + '’s planned stop';
    return eng(helmetSVG(f.d, 44), t, (c.why === 'nose' ? 'He loses ' + f.dmgW.toFixed(1) + 's a lap. ' : p3rNose(f) ? 'New front wing too. ' : p3rLast(R, f, c.comp)) + 'He comes out ' + p3Ord(q.p) + (q.a ? ', ' + (q.g - q.a.g).toFixed(1) + 's behind ' + nm(q.a.f) : '') + '.', [bt('pbox|' + f.di + '|' + c.comp, 'Box for ' + p3rCmp(c.comp), 1), bt('pstay|' + f.di, 'Stay out'), bt(f.di, 'Other tyres', 0, 'mw-pick')]);
  }
  if (c.k === 'sc') {
    var full = R.sc === 'SC', cost = pitEst(my[0] || pwCars(R)[0], R), nor = pitNorm(my[0] || pwCars(R)[0], R), out = R.cars.filter(function (x) { return x.dnf; }).sort(function (a, b) { return (b.dnfS || 0) - (a.dnfS || 0); })[0], rec = {};
    var cols = my.map(function (f) {
      var k = mwrSug(R, f), p = rec[f.di] = p3rPays(R, f, k), q = p3rAfter(R, G, f), h = tyreHealth(f, R), n = mwfLeft(R, f), nx = steNow(R, f).stops[0], sv = (nor - cost).toFixed(1);
      var tx = p ? (nx ? 'His next stop was planned for lap ' + nx.lap + '. ' : n < left ? 'These tyres will not last to the flag. ' : 'New tyres are faster to the flag. ') + 'Stopping now for ' + p3rCmp(k) + ' saves ' + sv + 's.' : n >= left && !mandOf(f) ? 'These tyres last past the ' + p3Pl(left, 'lap') + ' to go.' : nx ? 'It is too early. His stop is planned for lap ' + nx.lap + '.' : 'Even a cheap stop costs more than it wins.';
      return '<div class="scc ' + (p ? 'yes' : '') + '"><div class="t5"><i>' + helmetSVG(f.d, 44) + '</i><b>' + nm(f) + '</b><em>' + (p ? 'Stop' : 'Stay out') + '</em></div><div class="r5"><p><small>Tyres now</small><b>' + p3Ty(f.comp, h) + Math.round(h * 100) + '%</b></p><p><small>They last</small><b>' + p3Pl(n, 'lap') + '</b></p><p><small>If he stops</small><b>' + p3Ord(q.now) + ' to ' + p3Ord(q.p) + '</b></p></div><p class="w5">' + tx + '</p></div>';
    }).join(''), two = my.length === 2, both = two && rec[my[0].di] && rec[my[1].di], one = my.filter(function (f) { return rec[f.di]; }), L = [];
    if (two) L.push([both, bt('both', 'Box both', both)]); my.forEach(function (f) { L.push([!both && one[0] === f, bt('one|' + f.di, 'Box ' + nm(f) + (two ? ' only' : ''), !both && one[0] === f)]); }); L.push([!one.length, bt('stay', 'Stay out', !one.length)]); L.sort(function (a, b) { return (b[0] ? 1 : 0) - (a[0] ? 1 : 0); });
    return '<div class="pop scp"><div class="schh"><svg viewBox="0 0 40 40"><path d="M7 3v35" stroke="#151a33" stroke-width="4" stroke-linecap="round"/><path d="M9 5c8-4 14 4 25 0v18c-11 4-17-4-25 0z" fill="#151a33"/><text x="21.5" y="18.5" text-anchor="middle" font-size="11" font-weight="700" fill="#ffd23f">SC</text></svg><span><b>' + (full ? 'Safety car' : 'Virtual safety car') + '</b><small>' + (out && out.dnfS > R.lap - 3 ? esc(p3Last(out.d)) + ' is out. ' : '') + 'A stop costs ' + cost.toFixed(1) + 's now, not ' + nor.toFixed(1) + 's.</small></span></div><div class="sc2"' + (two ? '' : ' style="grid-template-columns:1fr"') + '>' + cols + '</div>' + (both ? '<p class="p3dbl">' + nm(G.filter(function (x) { return my.indexOf(x.f) >= 0; })[1].f) + ' may have to wait behind his team-mate if both stop.</p>' : '') + '<div class="act5 mwr-ans">' + L.map(function (x) { return x[1]; }).join('') + '</div></div>';
  }
  if (c.k === 'rain' || c.k === 'dry') {
    var all0 = my; my = my.filter(function (f) { return !f.pitReq && !(f.hold > 0) && !!SLICK[f.comp] === (c.k === 'rain'); });
    if (!my.length) return eng(p3Cloud('#fff', '#cfe0f7', c.k === 'rain' ? 3 : 0, c.k !== 'rain'), c.k === 'rain' ? 'The rain is here' : 'The track is drying', (all0.length > 1 ? 'Both cars are' : 'Your car is') + ' already on the right tyres, or coming in for them.', [bt('ok', 'Go on', 1)], 'wxb');
    var K = my.map(function (f) { return mwrSug(R, f); }), W = my.filter(function (f, i) { return f.comp !== K[i] && p3rPays(R, f, K[i]); }), gn = my.length ? Math.max.apply(null, my.map(function (f, i) { return p3rGain(R, f, K[i]); })) : 0, w = K[0] ? p3rCmp(K[0]) : 'inters', X = p3Wx(R), all = W.length === my.length, bs = [];
    bs.push(bt('both', 'Box ' + (my.length > 1 ? 'both ' : nm(my[0]) + ' ') + 'for ' + (c.k === 'rain' ? w : 'slicks'), all)); if (my.length > 1) my.forEach(function (f) { bs.push(bt('one|' + f.di, nm(f) + ' first', !all && W[0] === f)); }); bs.push(bt('stay', 'Stay out', !W.length)); if (!all) bs.sort(function (a, b) { return (/yes pri/.test(b) ? 1 : 0) - (/yes pri/.test(a) ? 1 : 0); });
    var a = c.k === 'rain' ? (gn > 0 ? P3_CN[K[0]] + (K[0] === 'W' ? ' tyres' : 's') + ' are faster from now' : 'The rain is here, slicks still work') : (gn > 0 ? 'Slicks are faster from now' : 'The track is drying');
    var s = gn > 0 ? gn.toFixed(1) + 's a lap faster on lap ' + Math.min(R.L, Math.max(1, R.lap) + 1) + '.' + (all && my.length > 1 ? ' If both stop, one may have to wait.' : '') : c.k === 'rain' ? (X.it && X.it > R.lap ? 'Inters are the better tyre from about lap ' + X.it + '.' : 'It should not get much wetter.') : X.dry ? 'Slicks are the better tyre from about lap ' + X.dry + '.' : 'It stays too wet for slicks for now.';
    return eng(p3Cloud('#fff', '#cfe0f7', c.k === 'rain' ? 3 : 0, c.k !== 'rain'), a, s, bs, gn > 0 ? '' : 'wxb');
  }
  if (c.k === 'tyre') { var g = my.filter(function (x) { return c.t.indexOf(lastName(x.d)) === 0; })[0]; return eng(g ? helmetSVG(g.d, 44) : p3I('horn'), esc(c.t), '', (g ? [bt('one|' + g.di, 'Box for ' + p3rCmp(mwrSug(R, g)), 1)] : []).concat(bt('stay', 'Stay out', !g))); }
  if (c.k === 'mates') return eng(p3I('horn'), 'Your cars are nose to tail', 'Let them race, or give an order.', [bt('to|free', 'Let them race', 1), bt('to|hold', 'Hold'), bt('to|swap', 'Swap')]);
  return eng(p3I('horn'), esc(c.t), '', [bt('ok', 'Go on', 1)]);
}
/* no call: what comes next */
function p3rIdle(M, X) {
  var R = M.R, my = p3rCars(R).filter(pwLive); if (R.done || M.call || !my.length) return '';
  var tx = function (f) { var s = steNow(R, f).stops[0]; return f.pitReq ? esc(p3Last(f.d)) + ' stops this lap for ' + p3rCmp(f.pitReq) : f.hold > 0 ? esc(p3Last(f.d)) + ' is in the pits' : s ? esc(p3Last(f.d)) + ' stops on lap ' + s.lap + ' for ' + p3rCmp(s.comp) : esc(p3Last(f.d)) + ' goes to the flag on these tyres'; };
  var wet = X.k === 'inc' && X.n <= 6, on = my.some(function (f) { return !SLICK[f.comp] && !f.pitReq; }), a = X.k === 'wet' && on ? (X.dry ? 'Slicks again from about lap ' + X.dry : 'Wet to the flag') : wet ? 'Rain in about ' + p3Pl(Math.max(1, X.n), 'lap') : tx(my[0]), b = X.k === 'wet' && on ? (X.dry ? 'Your engineer asks you when it is time to change.' : 'He keeps an eye on the tyres and asks you before every stop.') : wet ? (X.it ? 'Slicks stay faster until about lap ' + X.it + '. Save the stop for inters if you can.' : 'It should stay light. Slicks are fine.') : my[1] ? tx(my[1]) + '.' : 'Your other car is out.';
  return '<div class="eng idl ' + (wet ? 'wxb' : '') + '"><i>' + (wet ? p3Cloud('#fff', '#d5dcec', 2, 1) : p3I('horn')) + '</i><span><b>' + a + '</b><small>' + b + '</small></span>' + my.map(function (f) { return '<button data-act="ste-o" data-v="' + f.di + '">' + esc(p3Last(f.d)) + '’s plan</button>'; }).join('') + '</div>';
}
/* ---------- pit options ---------- */
function p3rPit(M, G) {
  var R = M.R, f = M.pick != null ? mwxCar(R, M.pick) : null; if (!f || f.dnf || f.fin || R.done) return '';
  var c = M.call && M.call.k === 'pit' && M.call.di === f.di ? M.call.comp : null, sug = c || mwrSug(R, f), sel = M.mwxSel || sug, left = p3rAftr(R, f), q = p3rAfter(R, G, f), wet = R.wet > PW.wet, sim = p3rNear(G, f, q.g, 3.4);
  var opt = MWX.tys.map(function (x, i) {
    var k = x[0], sl = !!SLICK[k], s = R.ty && f.sets && f.sets[k], no = sl && s && s.n + s.u < 1, n = Math.round(mwfLaps(R, f, k)), cl = '', a, b;
    if (!sl) { a = wet ? n + ' laps' : 'Dry today'; b = 'For a wet track'; if (!wet) cl = 'no'; else if (n >= left) b = 'Lasts to the flag', cl = 'lst'; }
    else if (no) { a = n + ' laps'; b = 'None left'; cl = 'no'; } else if (wet) { a = n + ' laps'; b = 'Too wet for slicks'; cl = 'sht'; }
    else { a = n + ' laps'; cl = n >= left ? 'lst' : 'sht'; b = n >= left ? 'Lasts to the flag' : p3Pl(left - n, 'lap') + ' short'; }
    return '<button class="tpo ' + cl + (k === sel ? ' pkd' : '') + '"' + (no ? ' disabled' : '') + ' aria-pressed="' + (k === sel) + '" data-act="mwx-sel" data-v="' + k + '" title="Key ' + (i + 1) + '">' + p3Ty(k, 1, 'xl') + '<b>' + P3_CN[k] + '</b><strong>' + a + '</strong><small>' + b + '</small><em>' + (sl && s && !no ? s.n ? p3Pl(s.n, 'new set', 'new sets') : 'Used set' : '') + '</em>' + (k === sug ? '<span>Engineer</span>' : '') + '</button>';
  }).join('');
  var y = G.filter(function (x) { return x.g < q.g && x.f.team !== R.pw.team && !x.f.dnf && !x.f.fin && !x.f.stops; }).length;
  return '<div class="pop"><div class="ph5"><div class="hx">' + helmetSVG(f.d, 52) + '</div><span><small>Pit stop</small><b>' + esc(f.d.name) + '</b></span><p>The race waits for you</p></div><div class="tps">' + opt + '</div><div class="aft"><div><h5>Where he comes out</h5><div class="stp5"><i class="ln3"></i>' + sim.map(function (x) { return p3rCr(x, x[0] === f); }).join('') + '</div></div><div class="res5"><p><small>Now</small><b>' + p3Ord(q.now) + '</b></p><s></s><p class="' + (q.p > q.now ? 'r' : '') + '"><small>After the stop</small><b>' + p3Ord(q.p) + '</b></p></div></div>' +
    '<div class="fc5"><span><small>' + (p3rNose(f) ? 'Time lost, new wing too' : 'Time lost') + '</small><b>' + (pitEst(f, R) + p3rNose(f)).toFixed(1) + 's</b></span><span><small>Laps after the stop</small><b>' + left + '</b></span><span><small>Rivals ahead yet to stop</small><b>' + y + '</b></span></div><div class="act5"><button data-act="mw-pick" data-v="-1">Cancel</button><button class="yes" data-act="mw-box" data-v="' + f.di + '|' + sel + '">Box for ' + p3rCmp(sel) + '</button></div></div>';
}
/* ---------- pit wall: the race controls, both plans, the whole radio ---------- */
function p3rWall(M, t) {
  var R = M.R; if (!M.sheet) return '';
  return '<div class="pop pwl"><div class="ph5"><span><small>' + esc(t.name) + '</small><b>Pit wall</b></span><button data-act="mw-sheet" data-v="">Close</button></div><div class="pwg"><div><div class="pwr"><span><b>Stop the race for calls</b><small>On your pit laps, safety cars and rain.</small></span><button class="' + (M.auto ? 'on' : '') + '" data-act="mw-auto" aria-pressed="' + !!M.auto + '">' + (M.auto ? 'On' : 'Off') + '</button></div><div class="pwr"><span><b>Skip to the next call</b><small>Full speed until you are needed.</small></span><button data-act="mw-next">Skip</button></div><div class="pwr"><span><b>Engineers finish the race</b><small>They run both cars to the flag.</small></span><button data-act="mw-fin">Finish</button></div>' +
    p3rCars(R).filter(pwLive).map(function (f) { return '<h5>' + esc(p3Last(f.d)) + '’s plan' + (M.call && M.call.di === f.di ? '' : '<button data-act="ste-o" data-v="' + f.di + '">Change</button>') + '</h5><div id="p3r-wl' + f.di + '"></div>'; }).join('') + '</div><section class="rad"><h5>Team radio</h5><div class="rdl" id="p3r-wr" tabindex="0"></div></section></div></div>';
}
function p3rOver(S, M) {
  var R = M.R; if (!R.done || M.step !== 'race') return ''; var o = trackOrder(R), my = p3rCars(R);
  return '<div class="pop p3dn"><div class="cf"></div><b>' + esc(p3Last(o[0].d)) + ' wins</b><p>' + my.map(function (f) { return esc(p3Last(f.d)) + ' ' + (f.dnf ? 'is out' : p3Ord(o.indexOf(f) + 1)); }).join(', ') + '</p><div class="act5"><button class="yes" data-act="mw-res">See the result</button></div></div>';
}
/* ---------- painting ---------- */
function p3rPaint(S, M, full) {
  var R = M.R, run = M.run || {}, now = Date.now(), k = M.p3r || (M.p3r = {}), el = function (id) { return document.getElementById(id); };
  var put = function (id, key, fn) { if (k[id] === key) return; var e = el(id === 'cb' ? 'mw-callbox' : 'p3r-' + id); if (!e) return; k[id] = key; e.innerHTML = fn(); };
  var sg = [run.pause ? 1 : 0, run.spd, R.done ? 1 : 0, M.call ? M.call.k + M.call.t : '', M.pick, M.mwxSel, M.sheet, R.sc].join('|'); if (!full && sg === k.sg && now - (M._pt || 0) < 250) return; M._pt = now; k.sg = sg;
  var G = p3rGaps(R), X = p3Wx(R), lp = R.done ? R.L : Math.max(1, Math.min(R.L, R.lap)), wk = lp + '|' + Math.round(R.wet * 50) + X.t + X.s, root = el('p3r'), t = S.teams[M.team], cars = p3rCars(R), pop = !!(M.pick != null || M.sheet || R.done || (M.call && M.call.k === 'sc'));
  [['ran', X.k !== 'dry'], ['rwt', X.k === 'wet'], ['rfl', !!X.rain], ['dimd', M.pick != null || !!M.sheet || !!R.done], ['sco', !!R.sc && !R.done]].forEach(function (c) { root.classList.toggle(c[0], c[1]); });
  put('lap', lp, function () { return '<b>' + lp + '</b><em>/' + R.L + '</em>'; }); put('tk', wk, function () { return p3rTicks(R, X); }); put('flg', (R.sc || '') + R.done, function () { return p3rFlag(R, X); }); put('wth', wk, function () { return p3rWth(X); }); put('spd', [run.pause, run.spd, R.done].join(), function () { return p3rSpd(M); });
  put('gap', P3.st.gap || 'int', function () { return [['int', 'Gap ahead'], ['lead', 'To leader'], ['st', 'Stops']].map(function (x) { return '<button class="' + ((P3.st.gap || 'int') === x[0] ? 'on' : '') + '" data-act="p3-gap" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join(''); });
  var tw = p3rTower(M, G); put('tw', tw, function () { return tw; }); G.forEach(function (x, j) { var e = el('mwc' + x.f.di), q = e && e.querySelector('text'); if (q && q.textContent !== String(j + 1)) q.textContent = j + 1; });
  put('cld', X.k === 'inc' && X.n <= 5 ? X.n : '', function () { return X.k === 'inc' && X.n <= 5 ? '<div class="cld">' + p3Cloud('#7d89a3', '#66728d', 3) + '<b>' + (X.n < 1 ? 'Here now' : p3Pl(X.n, 'lap') + ' away') + '</b></div>' : ''; });
  var cb = M.pick != null || M.sheet ? '' : p3rCall(S, M, G); put('cb', cb, function () { return cb; }); var id = p3rIdle(M, X); put('idle', id, function () { return id; });
  var pi = M.pick != null ? p3rPit(M, G) : p3rWall(M, t); put('pit', pi, function () { k.wr = null; cars.forEach(function (f) { k['wl' + f.di] = null; }); return pi; }); var ov = p3rOver(S, M); put('ov', ov, function () { return ov; });
  /* where he would come out, on the map */
  var gf = M.pick != null ? mwxCar(R, M.pick) : M.call && M.call.k === 'pit' ? mwxCar(R, M.call.di) : null, gh = '';
  if (gf && !gf.dnf && !gf.fin && !R.done) { var ld = G[0].f, fr = ld.s - p3rAfter(R, G, gf).g / (ld.pA || R.c.base || 90), a = posAt(M._T || (M._T = buildTrack(R.ci)), ((fr % 1) + 1) % 1), n = esc(p3Last(gf.d)) + ' after a stop', w = n.length * 3.7 + 10, sd = a[0] > 200 ? -1 : 1, dy = a[1] > 130 ? -34 : 16; gh = '<circle class="gho" cx="' + a[0].toFixed(1) + '" cy="' + a[1].toFixed(1) + '" r="7.500"/><g class="tag gt"><path d="M' + a[0].toFixed(1) + ' ' + a[1].toFixed(1) + 'l' + sd * 16 + ' ' + (dy + 6) + '"/><rect x="' + (a[0] + sd * 16 - (sd < 0 ? w : 0)).toFixed(1) + '" y="' + (a[1] + dy).toFixed(1) + '" width="' + w.toFixed(0) + '" height="12" rx="2.500"/><text x="' + (a[0] + sd * 16 - (sd < 0 ? w : 0) + 5).toFixed(1) + '" y="' + (a[1] + dy + 8.4).toFixed(1) + '">' + n + '</text></g>'; }
  put('gh', gh, function () { return gh; });
  var sd2 = p3rSide(M, X); put('sd', sd2, function () { return sd2; }); var to = p3rTo(M, X, G); put('to', to, function () { return to; }); put('rad', 1, function () { k.rl = null; return '<section class="pn rad"><h4>Team radio</h4><div class="rdl" id="p3r-rl" tabindex="0"></div></section>'; });
  var rl = p3rRadK(M); ['rl', 'wr'].forEach(function (id) { var e = k[id] !== rl && el('p3r-' + id); if (e) { k[id] = rl; p3rKeep(e, p3rRadL(M, 60)); } });
  if (M.sheet) cars.filter(pwLive).forEach(function (f) { put('wl' + f.di, p3rLineKey(M, R, f), function () { return p3rLine(M, R, f, 1); }); });
  cars.forEach(function (f, i) {
    var h = p3rHead(R, G, f), ty = p3rTyre(R, f); put('h' + i, h, function () { return h; }); put('t' + i, ty, function () { return ty; }); var s = el('p3r-s' + i); if (s) p3rStrip(s, G, f);
    var md = p3rModes(f); put('m' + i, md, function () { return md; }); var bx = p3rBox(R, f); put('b' + i, bx, function () { return bx; }); put('l' + i, p3rLineKey(M, R, f), function () { return p3rLine(M, R, f); });
  });
}
/* ---------- the plan of a car, opened from the race ---------- */
function p3StePop(R, f) {
  var cur = steNow(R, f), at = Math.max(0, Math.floor(f.lap) - 1), pl = p3Segs(R.L - at, cur.comp, cur.stops.map(function (s) { return { lap: s.lap - at, comp: s.comp }; })), bad = p3PlanBad(R, f, cur, pl, true), d = steDelta(R, f, cur);
  return '<div class="kqb p3ste" id="ste' + f.di + '">' + p3rLine(UI.mw, R, f, 1) + '<h5>' + (f.mwPlan === 'own' && f.mine ? 'Your plan, he follows it' : 'The engineer’s plan') + '<em class="' + (bad ? '' : 'n') + '">' + (bad || (d == null ? '' : d < 0.05 ? 'As fast as the best on paper' : '+' + d.toFixed(1) + 's on paper')) + '</em></h5>' + p3PlanEd(R, f, cur, true) + '</div>';
}
(function () {
  if (typeof mwPaint !== 'function' || typeof A === 'undefined') return;
  var p0 = mwPaint; mwPaint = function (S, M, full) {
    if (!document.getElementById('p3r')) return p0.apply(this, arguments);
    if (!M || !M.R || M.step !== 'race') return;
    try { p3rPaint(S, M, full); } catch (e) { p3Fail('race', e); }
  };
  var sb0 = steBody; steBody = function (R, f) { return (p3mOn() || p3vRc()) && steRace(R) ? p3StePop(R, f) : sb0.apply(this, arguments); };
  var so0 = A['ste-o']; A['ste-o'] = function (d) {
    var M = UI.mw; if (!p3mOn() || !M || !M.R || M.step !== 'race') return so0.apply(this, arguments);
    var f = mwxCar(M.R, parseInt(d.v, 10)); if (!f || !pwLive(f) || M.R.done) return; UI.ste = { was: !!(M.run && !M.run.pause) || !!M.mwxWas }; M.mwxWas = false; if (M.run) M.run.pause = true; M.sheet = null;
    p3Modal('<section class="p3sm rq li"><div class="ph5"><div class="hx">' + helmetSVG(f.d, 52) + '</div><span><small>Race plan</small><b>' + esc(f.d.name) + '</b></span><p>The race waits for you</p></div>' + steBody(M.R, f) + '<div class="act5"><button class="yes" data-act="ste-ok">Done</button></div></section>'); mwPaint(S, M, true);
  };
  /* boxing from Pit options while his own call is up is the answer to that call */
  var bx0 = A['mw-box']; A['mw-box'] = function (d) {
    var M = UI.mw, p = String(d.v).split('|'), c = M && M.call; if (!p3mOn() && !p3vRc() || !c || c.k !== 'pit' || c.di !== +p[0]) return bx0.apply(this, arguments);
    M.pick = null; M.mwxSel = null; M.mwxWas = false; A['mw-cb']({ v: 'pbox|' + p[0] + '|' + p[1] });
  };
  /* Pit options opens on the tyre he asked for in his call */
  var pk0 = A['mw-pick']; A['mw-pick'] = function (d) { var r = pk0.apply(this, arguments), M = UI.mw, c = M && M.call; if (p3mOn() && M.R && M.pick != null && c && c.k === 'pit' && c.di === M.pick && c.comp && M.mwxSel !== c.comp) { M.mwxSel = c.comp; mwPaint(S, M, true); } return r; };
  A['p3-gap'] = function (d) { P3.st.gap = d.v; var M = UI.mw; if (M && M.R) mwPaint(S, M, true); };
  A['p3-dark'] = function () { P3.dk = !p3Dark(); try { localStorage.setItem('gtg-race-dark', P3.dk ? '1' : '0'); } catch (e) { } var r = document.getElementById('p3r'), b = r && r.querySelector('.dkb'); if (r) { r.classList.toggle('dk', P3.dk); r.classList.toggle('li', !P3.dk); b.innerHTML = P3_SVG[P3.dk ? 'sun' : 'moon']; } };
  if (typeof document !== 'undefined') document.addEventListener('keydown', function (e) {
    if (!p3mOn() || UI.mw.step !== 'race' || !UI.mw.R || e.ctrlKey || e.metaKey || e.altKey) return; var M = UI.mw, hit = function (f) { e.preventDefault(); e.stopImmediatePropagation(); f(); };
    if (UI.ste && document.querySelector('.p3sm')) { if (e.key === 'Escape') hit(function () { A['ste-ok']({}); }); return; }
    if (M.sheet && e.key === 'Escape') return hit(function () { A['mw-sheet']({ v: '' }); });
    if (M.R.done && e.key === 'Enter') return hit(function () { A['mw-res']({}); });
  }, true);
})();
