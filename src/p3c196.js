'use strict';
/* ===== 3.0 Car: the garage (parts, design office, factory), the grid compared, next year's car ===== */
var P3_LAY = { l: [['fw', 0.2, 0.07], ['brk', 0.13, 0.2], ['cool', 0.19, 0.52], ['gb', 0.47, 0.83]], r: [['sus', 0.7, 0.2], ['fl', 0.8, 0.7], ['pu', 0.55, 0.6], ['rw', 0.7, 0.955]] };
/* what this season's parts of one kind did on one car, and the races they came in */
function p3Fits(S, st, p, car) { var L = (st.fit || []).filter(function (f) { return f.p === p && f.car === car; }), g = 0, nw = false; L.forEach(function (f) { g += f.seen ? f.g : f.est; if (!f.seen) nw = true; }); return { g: g, n: L.length, nw: nw, r: L.map(function (f) { return 'R' + f.fr; }) }; }
function p3Wait(st, p) { return st.ready.filter(function (x) { return x.p === p && (!x.cars[0] || !x.cars[1]); })[0] || null; }
function p3Made(st, p) { var q = st.q.filter(function (x) { var it = (st.made || {})[x.id]; return it && it.p === p; }); return q.length ? { it: st.made[q[0].id], q: q } : null; }
function p3PuWho(S, t) { var m = typeof dcfWorks === 'function' ? dcfWorks(S, t) : null; return m ? m.name + ' builds it' : t.eng && t.eng.sup ? 'From ' + t.eng.sup : 'You build it'; }
function p3PartCard(S, t, st, x, car) {
  var p = prtPart(x[0]), cust = p.k === 'engine' && prtCust(t), f = p3Fits(S, st, p.id, car), big, ln, foot, c = '';
  if (cust) { var rk = p3RankV(S, t, function (u) { return p3CarV(S, u, 'engine'); }), w = dcfWorks(S, t); big = '<em>' + p3Ord(rk) + '</em>'; ln = p3PuWho(S, t); foot = w ? '<div class="ft2"><span>Priority</span><b>' + DCF.pu[dcfPf(S)].n + '</b></div>' : '<div class="ft2"><span>Customer unit</span></div>'; c = 'own'; }
  else {
    big = '<em class="' + (f.n ? '' : 'z') + '">' + (f.g < 0 ? '−' : '+') + (f.n ? Math.abs(f.g).toFixed(1) : '0') + '</em>'; ln = !f.n ? 'Not new yet' : f.nw ? 'Not raced yet' : 'New in ' + f.r.join(', ');
    var it = p3Wait(st, p.id), q = p3Made(st, p.id), des = st.des && st.des.p === p.id ? st.des : null;
    if (it) { c = 'rdy'; foot = '<div class="ft2 gr"><span>Ready to build</span><b>+' + it.est.toFixed(1) + '</b></div>'; }
    else if (q) { c = 'fac'; foot = '<div class="ft2 bl"><span>New one, R' + (q.q[0].at + 1) + '</span><b>+' + q.it.est.toFixed(1) + '</b></div>'; }
    else if (des) { var pc = Math.round(100 * clamp(des.done / prtNeed(S, des), 0, 1)); c = 'tun'; foot = '<div class="ft2 am"><span>In the tunnel</span><b>' + pc + '%</b><i style="width:' + pc + '%"></i></div>'; }
    else if (S.round >= seasonRounds(S)) foot = '<div class="ft2"><span>Season over</span></div>';
    else { var e = slgEst(S, t, p.id, 'bal', false); foot = '<div class="ft2"><span>Next one</span><b>' + (e ? '+' + e.g.toFixed(1) : '') + '</b></div>'; }
  }
  return '<button class="pc2 ' + c + (P3.st.part === p.id ? ' sel' : '') + '" data-act="p3-part" data-v="' + p.id + '" data-x="' + x[1] + '" data-y="' + x[2] + '"><div class="tp2"><s>' + p3I(p.id) + '</s><span><b>' + p.n + '</b><small>' + p3Area(p.k)[2] + '</small></span></div><div class="gn2">' + big + '<small>' + ln + '</small></div>' + foot + '</button>';
}
function p3Bars(S, t, car) {
  var N = S.teams.length;
  return '<div class="sts">' + P3_ARE.map(function (a) {
    var v = p3CarV(S, t, a[0], car), n = p3RankV(S, t, function (x) { return p3CarV(S, x, a[0]); }, v), c = p3Rc(n, N), h = ''; for (var j = 0; j < 10; j++) h += '<i class="' + (j < Math.round((N - n + 1) * 10 / N) ? 'on ' + c : '') + '"></i>';
    return '<div class="s2"><s>' + p3I(a[1]) + '</s><span><p><b>' + a[2] + '</b><em class="' + c + '">' + p3Ord(n) + '</em></p><u>' + h + '</u></span><strong>' + Math.round(eraShow(v, a[0])) + '</strong></div>';
  }).join('') + '</div>';
}
function p3Row(icon, a, b, e, act) { return '<' + (act ? 'button ' + act : 'div') + ' class="or"><s>' + p3I(icon) + '</s><span><b>' + a + '</b><small>' + b + '</small></span>' + (e || '') + '</' + (act ? 'button' : 'div') + '>'; }
function p3PuSeg(S) { return '<div class="tg" style="margin:0">' + ['pow', 'bal', 'rel'].map(function (k) { return '<button class="' + (dcfPf(S) === k ? 'on' : '') + '" data-act="dcf-pu" data-v="' + k + '">' + DCF.pu[k].n + '</button>'; }).join('') + '</div>'; }
function p3GarInfo(S, t, st, ds, car) {
  var N = S.teams.length, mine = p3PaceV(S, t, car), n = p3RankV(S, t, function (x) { return p3PaceV(S, x); }, mine), best = Math.max.apply(null, S.teams.filter(function (x) { return x !== t; }).map(function (x) { return p3PaceV(S, x); })), gap = mine - best, over = S.round >= seasonRounds(S);
  var run = '', seen = {};
  st.q.forEach(function (x) { if (seen[x.id]) return; seen[x.id] = 1; var it = st.made[x.id], k = st.q.filter(function (y) { return y.id === x.id; }).length; run += p3Row(it.p, prtPart(it.p).n + ', ' + (k === 2 ? 'both cars' : ds[x.car] ? p3Last(ds[x.car]) : 'one car'), 'Fits for R' + (x.at + 1), '<em>+' + it.est.toFixed(1) + '</em>'); });
  st.ready.forEach(function (it) { run += p3Row(it.p, prtPart(it.p).n, 'Out of the tunnel, not built', '<em class="lt">Build</em>', 'data-act="p3-part" data-v="' + it.p + '"'); });
  if (st.des && !over && !t.dev.banked) { var need = prtNeed(S, st.des), eta = Math.max(1, Math.ceil((need - st.des.done) / Math.max(0.05, prtRate(S, t, st)))), out = S.round + eta; run += p3Row('wt', prtPart(st.des.p).n, (out >= seasonRounds(S) ? 'Not out before the winter' : 'Out of the tunnel after R' + out), '<em style="color:#a56a00">' + Math.round(100 * clamp(st.des.done / need, 0, 1)) + '%</em>', 'data-act="p3-part" data-v="' + st.des.p + '"'); }
  return '<section class="cd inf">' + '<div class="tg" style="margin:12px 16px 0">' + ds.map(function (d, i) { return '<button class="' + (i === car ? 'on' : '') + '" data-act="p3-set" data-v="gcar|' + i + '">' + esc(p3Last(d)) + '</button>'; }).join('') + '</div>' +
    '<div class="who"><div class="hl2">' + (ds[car] ? helmetSVG(ds[car], 104) : '') + '</div><div><small>Car pace</small><b>' + p3Ord(n) + '</b><small>' + (gap >= 0 ? gap.toFixed(1) + ' ahead of the next' : (-gap).toFixed(1) + ' off the best') + '</small></div></div>' +
    '<div class="pd">' + p3Bars(S, t, car) + '<div class="sb">' + (run ? 'In progress' : over ? 'Season over' : 'Nothing in progress') + '</div>' + (run || '<p class="p3p">' + (over ? 'Design hours carry into the winter car.' : 'Pick a part to design.') + '</p>') +
    (t.fin ? '<div class="kv" style="margin-top:auto">Money for parts<b>' + p3M1(Math.max(0, prtAvail(t))) + '</b></div>' : '') + (dcfWorks(S, t) ? '<div class="sb">Engine priority</div>' + p3PuSeg(S) : '') + '</div></section>';
}
/* one part: build it, or design the next one */
function p3GarPart(S, t, st, ds, pid) {
  var p = prtPart(pid), a = p3Area(p.k), n = p3RankV(S, t, function (x) { return p3CarV(S, x, p.k); }), over = S.round >= seasonRounds(S), it = p3Wait(st, pid), des = st.des, cta = '', h = '';
  var head = '<div class="shd"><s>' + p3I(pid) + '</s><span><b>' + p.n + '</b><small class="' + (p3Rc(n, S.teams.length) || 'n') + '">' + a[2] + ', you are ' + p3Ord(n) + '</small></span><button class="cl" data-act="p3-part" data-v="" aria-label="Close"></button></div>';
  if (p.k === 'engine' && prtCust(t)) {
    var m = dcfWorks(S, t);
    if (m) { var L = mfrLive(S), cs = mfrCust(S, m); h = '<div class="sb">Engine priority</div>' + p3PuSeg(S) + '<p class="p3p">' + { pow: 'The unit develops about 25% faster. Its reliability drifts down, about 1.5 a season.', bal: 'The usual split between power and reliability.', rel: 'Reliability climbs about 3.5 a season. The unit develops about 30% slower.' }[dcfPf(S)] + '</p>' +
      '<div class="kv">Power<b>' + eraShow(m.pu, 'engine').toFixed(1) + ', ' + p3Ord(1 + L.filter(function (x) { return x.pu > m.pu; }).length) + ' of ' + L.length + '</b></div>' + (m.rr != null ? '<div class="kv">Reliability<b>' + m.rr.toFixed(1) + ', ' + p3Ord(1 + L.filter(function (x) { return x.rr > m.rr; }).length) + ' of ' + L.length + '</b></div>' : '') +
      p3Note('pu', esc(m.name) + ' engine division', 'It has its own money, not yours.' + (cs.length ? ' ' + cs.map(function (x) { return esc(x.short); }).join(', ') + ' get' + (cs.length === 1 ? 's' : '') + ' the same unit.' : '')); }
    else h = p3Note('pu', esc(p3PuWho(S, t)), 'You buy this power unit. The supplier develops it for every team that uses it.');
  } else if (over || t.dev.banked) h = p3Note('wt', over ? 'The season is over' : 'This year is written off', over ? 'Design hours carry into the winter car.' : 'Every hour goes into next year\'s car.');
  else if (it && P3.st.again !== it.id + '') {
    var av = prtAvail(t), nc = prtBuildCost(S, t, it, false), ec = prtBuildCost(S, t, it, true), both = !it.cars[0] && !it.cars[1], R = S.round, NR = seasonRounds(S), s = P3.st.xp ? 1 : 0;
    PRT._pair = true; try { var bn = 2 * prtBuildCost(S, t, it, false), be = 2 * prtBuildCost(S, t, it, true); } finally { PRT._pair = false; }
    h = '<div class="sb">Out of the wind tunnel</div><div class="bgn"><em>+' + it.est.toFixed(1) + '</em><small>' + a[2] + ', the tunnel number</small></div><div class="sb">When</div><div class="fcs two2">' +
      [[0, 'Build', bn, nc, R + 2], [1, 'Express', be, ec, R + 1]].map(function (x) { return '<button class="' + (s === x[0] ? 'on' : '') + '" data-act="p3-set" data-v="xp|' + (x[0] || '') + '"><b>' + x[1] + '</b><em>' + (x[4] > NR ? 'Too late' : 'R' + x[4]) + '</em><small>' + p3M1(both ? x[2] : x[3]) + (both ? ' both' : '') + '</small></button>'; }).join('') + '</div><div class="sb">Which car</div>' +
      ds.map(function (d, i) { var c = it.cars[i], cost = s ? ec : nc; return c ? p3Row(pid, esc(p3Last(d)), c === 'fit' ? 'On the car' : 'In the factory', '<u class="ok"></u>') : p3Row(pid, esc(p3Last(d)), p3M1(cost) + ' for one car', '<em class="lt">' + (t.fin && av < cost ? 'No money' : 'Build') + '</em>', 'data-act="prt-b" data-v="' + it.id + '|' + i + '|' + s + '"' + (t.fin && av < cost ? ' disabled' : '')); }).join('') +
      '<div class="kv">Money for parts<b class="' + (t.fin && av < (both ? (s ? be : bn) : (s ? ec : nc)) ? 'b' : '') + '">' + p3M1(Math.max(0, av)) + '</b></div>' + p3Note('board', 'Leave it and the engineers decide', 'They build it for both cars after the next race.') + '<button class="lnk" data-act="p3-set" data-v="again|' + it.id + '">Design another ' + p.n.toLowerCase() + '</button>';
    if (both) { var bc = s ? be : bn, no = t.fin && av < bc - 1e-9; cta = '<button class="cta" data-act="prt-b2" data-v="' + it.id + '|' + s + '"' + (no ? ' disabled' : '') + '>' + (no ? p3M1(bc - av) + ' short for both' : 'Build for both cars') + '</button>'; }
  } else if (des && des.lock && des.p === pid) {
    var need = prtNeed(S, des), pc = clamp(des.done / need, 0, 1), out = S.round + Math.max(1, Math.ceil((need - des.done) / Math.max(0.05, prtRate(S, t, st)))), e = slgEst(S, t, pid, des.f, des.rush);
    h = '<div class="sb">In the wind tunnel</div><div class="bgn am"><em>' + Math.round(pc * 100) + '%</em><small>' + prtH(des.done).replace('h', '') + ' of ' + prtH(need).replace('h', ' hours') + '</small><i style="width:' + (pc * 100) + '%"></i></div><div class="kv" style="margin-top:12px">Focus<b>' + PRT.focus[des.f].n + (des.rush ? ', rushed' : '') + '</b></div><div class="kv">Out of the tunnel<b>' + (out >= seasonRounds(S) ? 'In the winter' : 'After R' + out) + '</b></div>' + (e ? '<div class="kv">Expected gain<b class="g">+' + e.g.toFixed(1) + '</b></div><div class="kv">To build, both cars<b>' + p3M1(e.cost) + '</b></div>' : '') +
      p3Note('lock', 'The design is locked', 'No other part until this one is out.'); cta = '<button class="cta gh" data-act="dcf-cancel">Cancel the design</button>';
  } else {
    var D = P3.st.des && P3.st.des.p === pid ? P3.st.des : (P3.st.des = { p: pid, f: des && des.p === pid && des.f || 'bal', rush: !!(des && des.p === pid && des.rush) }), P = dcfPlan(S, t, D), lk = des && des.lock, av2 = prtAvail(t);
    h = '<div class="sb">Focus</div><div class="fcs">' + ['safe', 'bal', 'agg'].map(function (k, j) { var e2 = slgEst(S, t, pid, k, D.rush); return '<button class="' + (D.f === k ? 'on' : '') + '" data-act="p3-des" data-v="f|' + k + '"><b>' + PRT.focus[k].n + '</b><em>+' + (e2 ? e2.g.toFixed(1) : '0') + '</em><small>' + (e2 && t.fin ? p3M1(e2.cost) : '') + '</small><u>Risk ' + [0, 1, 2].map(function (q) { return '<i class="' + (q <= j ? 'on' : '') + '"></i>'; }).join('') + '</u></button>'; }).join('') + '</div>' +
      '<div class="kv" style="margin-top:12px">Most likely gain<b>' + (P.hi - P.lo < 0.05 ? '+' + P.g.toFixed(1) + ' exactly' : '+' + P.lo.toFixed(1) + ' to +' + P.hi.toFixed(1)) + '</b></div><div class="kv">Time in the tunnel<b>' + prtH(P.need).replace('h', ' h') + (P.keep > 0 ? ', ' + prtH(Math.min(P.keep, P.need)).replace('h', '') + ' done' : '') + '</b></div><div class="kv">Out of the tunnel<b>' + (P.winter ? 'Not this season' : 'After R' + P.out) + '</b></div>' + (t.fin ? '<div class="kv">Money for parts<b class="' + (av2 < P.cost ? 'b' : '') + '">' + p3M1(Math.max(0, av2)) + '</b></div>' : '') +
      '<div class="rs"><span><b>Rush it</b><small>75% of the hours, about 25% less gain</small></span><button class="p3sw ' + (D.rush ? 'on' : '') + '" data-act="p3-des" data-v="rush" aria-pressed="' + !!D.rush + '" aria-label="Rush it"></button></div>' +
      (P.det ? '' : p3Note('warn', 'It can fail', 'A failed part is slower on track.', 'am')) + (t.fin && av2 < P.cost && !lk ? p3Note('coin', 'You can design it now', 'You are ' + p3M1(P.cost - av2) + ' short to build it today.') : '') +
      (lk ? p3Note('lock', prtPart(des.p).n + ' is in the tunnel', 'It is locked until it is out. Then you can start this one.', 'am') : des && des.p !== pid && des.done > 0 ? p3Note('wt', prtPart(des.p).n + ' stops', 'It is ' + Math.round(100 * des.done / prtNeed(S, des)) + '% done. ' + (P.full ? 'The hours are kept.' : 'Half the hours are kept.'), 'am') : p3Note('lock', 'You cannot change it later', 'It stays in the tunnel until it is done.'));
    cta = lk ? '<button class="cta" disabled>Tunnel is busy</button>' : '<button class="cta" data-act="p3-des" data-v="go">Design the ' + p.n.toLowerCase() + '</button>';
  }
  return '<section class="cd inf"><div class="pd p3sc" style="padding-top:14px">' + head + h + '</div>' + (cta ? '<div class="p3ft">' + cta + '</div>' : '') + '</section>';
}
function p3Garage(S, t) {
  if (P3.st.argFor === 'car-garage' && P3.st.arg) { P3.st.part = P3.st.arg; P3.st.arg = ''; }
  var st = prtState(S), ds = mwMine(S, t), car = clamp(+P3.st.gcar || 0, 0, 1), one = function (x) { return p3PartCard(S, t, st, x, car); };
  if (P3.st.part && !prtPart(P3.st.part)) P3.st.part = '';
  return '<div class="cgm"><section class="cd stg"><svg class="wires"></svg><div class="col">' + P3_LAY.l.map(one).join('') + '</div><div class="cw"><div class="cb">' + p3Car(t, 'top', 'Your car from above') + '</div></div><div class="col">' + P3_LAY.r.map(one).join('') + '</div></section>' + (P3.st.part ? p3GarPart(S, t, st, ds, P3.st.part) : p3GarInfo(S, t, st, ds, car)) + '</div>';
}
function p3Wires() {
  var s = document.querySelector('.stg'), c = s && s.querySelector('.cb'); if (!c) return; var v = s.querySelector('.wires'), r = s.getBoundingClientRect(), z = r.width / s.offsetWidth, k = c.getBoundingClientRect(), h = '';
  [].forEach.call(s.querySelectorAll('.pc2'), function (e) { var b = e.getBoundingClientRect(), l = b.left < k.left, x = (k.left - r.left + k.width * e.dataset.x) / z, y = (k.top - r.top + k.height * e.dataset.y) / z, x0 = ((l ? b.right : b.left) - r.left) / z, y0 = (b.top + b.height / 2 - r.top) / z, o = e.classList.contains('sel') ? 'on' : ''; h += '<path class="' + o + '" d="M' + x0 + ' ' + y0 + 'H' + (x0 + (l ? 14 : -14)) + 'L' + x + ' ' + y + '"/><circle class="' + o + '" cx="' + x + '" cy="' + y + '" r="' + (o ? 8 : 5) + '"/>'; });
  v.innerHTML = h;
}
/* ---------- the grid compared ---------- */
function p3Compare(S, t) {
  var L = S.teams.slice().sort(function (a, b) { return p3PaceV(S, b) - p3PaceV(S, a); }), N = L.length, V = L.map(function (x) { return p3PaceV(S, x); }), hi = V[0], lo = V[N - 1], me = L.indexOf(t), pick = S.teams[+P3.st.vs]; if (P3.st.vs == null || P3.st.vs === '' || !pick || pick === t) pick = L[me ? me - 1 : 1];
  var rk = function (x, k) { return p3RankV(S, x, function (u) { return p3CarV(S, u, k); }); }, sh = function (x, k) { return Math.round(eraShow(p3CarV(S, x, k), k)); };
  var rows = L.map(function (x, j) {
    var p0 = p3PaceThen(S, x), m = p0 ? p0 - (j + 1) : 0;
    return '<button class="tr ' + (x === t ? 'me' : x === pick ? 'sel' : '') + '" data-act="p3-set" data-v="vs|' + (x === t ? '' : x.id) + '"><em>' + (j + 1) + '</em><i>' + p3Logo(x, 32) + '</i><b class="n">' + esc(p3Short(x)) + '</b>' + p3Car(x, 'side', '') + '<span class="pb"><u><i style="width:' + (12 + (V[j] - lo) / Math.max(0.1, hi - lo) * 88).toFixed(0) + '%;background:' + x.color + '"></i></u><b>' + Math.round(eraShow(V[j], 'aero')) + '</b></span>' +
      P3_ARE.map(function (a) { var n = rk(x, a[0]); return '<span class="cl2 ' + (n <= 3 ? 'hi2' : n >= N - 2 ? 'lo2' : '') + '"><b>' + sh(x, a[0]) + '</b><small>' + p3Ord(n) + '</small></span>'; }).join('') + '<span class="mv ' + (m > 0 ? 'up' : m < 0 ? 'dn' : '') + '">' + Math.abs(m) + '</span></button>';
  }).join('');
  var worst = null; P3_ARE.forEach(function (a) { var g = p3CarV(S, pick, a[0]) - p3CarV(S, t, a[0]); if (!worst || g > worst.g) worst = { g: g, a: a }; });
  var du = P3_ARE.map(function (a) { var A0 = p3CarV(S, t, a[0]), B0 = p3CarV(S, pick, a[0]), all = S.teams.map(function (x) { return p3CarV(S, x, a[0]); }), mi = Math.min.apply(null, all), ma = Math.max.apply(null, all), q = function (v) { return (10 + (v - mi) / Math.max(0.1, ma - mi) * 90).toFixed(0); };
    return '<div class="du"><b class="' + (A0 > B0 ? 'w' : '') + '">' + sh(t, a[0]) + '</b><span><p>' + p3I(a[1]) + a[2] + '</p><u><i style="width:' + q(A0) + '%"></i></u><u class="r"><i style="width:' + q(B0) + '%;background:' + pick.color + '"></i></u></span><b class="' + (B0 > A0 ? 'w' : '') + '">' + sh(pick, a[0]) + '</b></div>'; }).join('');
  var nm = esc(p3Short(pick)), wr = worst.g > 0.5 ? p3Note(worst.a[1], worst.a[2] + ' is the biggest gap', Math.round(worst.g) + ' behind ' + nm + ', ' + p3Ord(rk(t, worst.a[0])) + ' on the grid.', 'am') : p3Note('medal', 'You are ahead of ' + nm, 'Better or level in all four.');
  return '<div class="cgm"><section class="cd cmp"><div class="tr th"><span></span><span></span><span>Team</span><span></span><span>Pace</span>' + P3_ARE.map(function (a) { return '<span>' + p3I(a[1]) + a[2] + '</span>'; }).join('') + '<span>Since R1</span></div>' + rows + '</section>' +
    '<section class="cd inf"><div class="vsh"><div>' + p3Car(t, 'front', '') + '<b>You</b><small>' + p3Ord(me + 1) + '</small></div><em>VS</em><div>' + p3Car(pick, 'front', '') + '<b>' + nm + '</b><small>' + p3Ord(L.indexOf(pick) + 1) + '</small></div></div><div class="pd"><div class="dus">' + du + '</div>' + wr + '</div></section></div>';
}
/* ---------- next year's car ---------- */
var P3_CUBE = '<svg class="ic" viewBox="0 0 32 32"><path d="M16 3 29 9.500v13L16 29 3 22.500v-13z" fill="#d62839"/><path d="M16 3 29 9.500 16 16 3 9.500z" fill="#ffd23f"/><path d="M16 16v13L3 22.500v-13z" fill="#33416e"/></svg>';
/* the numbers behind next year's car: hours sent race by race, what is banked, what the setting does */
function p3NyData(S, t) {
  var N = S.season + 1, n = seasonRounds(S), over = S.round >= n, r = rshOn(S) ? rshState(S, t) : null, o = offState(S); if (!r) return null;
  var sh = Math.round(100 * r.sh), tg = uxRsTarget(S, t, r), est = rshEst(S, t), G = uxRsGrid(S), mx = Math.max(0.0001, G[0].e), eh = r.eh || [], prev = null, i; for (i = S.round - 2; i >= 0 && prev == null; i--) if (eh[i] != null) prev = eh[i];
  var dl = prev != null ? Math.max(0, est - prev) : null, step = RSH.step * 100, cur = sh, H = [], pct = function (k) { return Math.round(100 * (OFF.research[k] || RSH.base)); };
  for (i = 0; i < n; i++) { if (i < S.round) H.push([r.h && r.h[i] != null ? r.h[i] : null, i === S.round - 1 ? 'hi' : '']); else { if (tg.v != null) cur = cur < tg.v ? Math.min(tg.v, cur + step) : Math.max(tg.v, cur - step); H.push([Math.round(cur), 'n']); } }
  var steps = tg.v != null ? Math.ceil(Math.abs(tg.v - sh) / step - 1e-9) : 0;
  var go = over ? ['The season is over', 'What is banked goes into the S' + N + ' car this winter.'] : r.wo ? ['This year is written off', 'Every hour goes to next year\'s car.'] : tg.k === 'auto' && o.rsReset && o.rsReset.s === S.season && o.rs === 'auto' ? ['Back on Auto', (o.rsReset.was === 'all' ? 'All in' : 'Next year') + ' was for last season only.'] : tg.k === 'auto' ? ['The engineers decide', 'More to next year late in the season, or when it is lost.'] : steps ? ['Moving to ' + tg.v + '%, there ' + (steps === 1 ? 'after the next race' : 'in ' + steps + ' races'), o.rs === 'all' ? 'All in writes this year off. It is back on Auto next season.' : 'The factory moves up to ' + step + ' points a race.'] : ['At your setting, ' + sh + '%', o.rs === 'all' ? 'No new parts this year. It is back on Auto next season.' : 'This year\'s parts get ' + (100 - sh) + '% of the hours.'];
  return { N: N, over: over, o: o, sh: sh, tg: tg, est: est, dl: dl, G: G, mx: mx, H: H, pct: pct, go: go };
}
function p3NextYear(S, t) {
  var N = S.season + 1, X = p3NyData(S, t);
  if (!X) return '<div class="cgm ny"><section class="cd s28"><h2>S' + N + ' car</h2>' + p3Car(t, 'plan', '') + '</section><section class="cd"><h3><span>' + p3I('wt') + '</span>Wind tunnel hours</h3><div class="pd">' + p3Note('wt', 'Research starts next season', 'Until then the factory splits the hours for you.') + '</div></section><section class="cd inf"></section></div>';
  var sh = X.sh, tg = X.tg, est = X.est, dl = X.dl, G = X.G, mx = X.mx, H = X.H, go = X.go, o = X.o, over = X.over, pct = X.pct;
  var lab = function (j) { return H[j][0] != null && (j === 0 || H[j][1] === 'hi' || (H[j][1] === 'n' && j === S.round && H[j][0] !== sh) || (j > 0 && H[j - 1][0] !== H[j][0] && Math.abs((H[j - 1][0] || 0) - H[j][0]) >= 8)); };
  var mo = function (k, ic, a, b, c) { return '<button class="mo ' + (o.rs === k ? 'on' : '') + '" data-act="off-rs" data-v="' + k + '"' + (over ? ' disabled' : '') + '><s>' + (ic ? p3I(ic) : P3_CUBE) + '</s><b>' + a + '</b><em>' + b + '</em><small>' + c + '</small></button>'; };
  if (nyfCan(S, t)) {   /* 3.3 (nyf212.js): what each setting brings, instead of the hours race by race and the list of banked hours */
    var mf = function (k, ic, a, b) { return '<button class="mo ' + (o.rs === k ? 'on' : '') + '" data-act="off-rs" data-v="' + k + '"' + (over ? ' disabled' : '') + '><s>' + (ic ? p3I(ic) : P3_CUBE) + '</s><b>' + a + (b ? ' ' + b : '') + '</b>' + nyfSlot('pl', k, '', 'em') + nyfSlot('pt', k, '', 'small') + '</button>'; }; nyfKick();
    return '<div class="cgm ny"><section class="cd s28"><h2>S' + N + ' car</h2>' + p3Car(t, 'plan', 'Drawing of next year\'s car') + '<div class="s28f"><div><b>' + est.toFixed(3) + 's</b><small>a lap faster so far</small></div><div><b>' + (dl == null ? '–' : '+' + dl.toFixed(3) + 's') + '</b><small>from the last race</small></div></div></section>' +
      '<section class="cd"><h3><span>' + p3I('wt') + '</span>Wind tunnel hours</h3><div class="pd"><div class="spl"><div style="width:' + clamp(100 - sh, 0, 100) + '%' + (sh >= 100 ? ';padding:0' : '') + '">' + (sh <= 78 ? '<b>' + (100 - sh) + '%</b>This year' : '') + '</div><div style="width:' + sh + '%">' + (sh >= 22 ? '<b>' + sh + '%</b>Next year' : sh >= 9 ? '<b>' + sh + '%</b>' : '') + '</div></div>' +
      '<div class="mos nyo5">' + mf('auto', 'brain', 'Auto', '') + mf('now', 'flag', 'This year', pct('now') + '%') + mf('bal', '', 'Balanced', pct('bal') + '%') + mf('next', 'cal', 'Next year', pct('next') + '%') + mf('all', 'wt', 'All in', '100%') + '</div>' + (rdyBand(S, t) || p3Note('wt', go[0], go[1], 'am')) +
      '<div class="sb">The S' + N + ' car if you keep this' + nyfLeg(S) + '</div>' + nyfSlot('car', o.rs, 'nyc') + '</div></section>' +
      '<section class="cd inf"><h3><span>' + p3I('cup') + '</span>Where S' + N + ' could start</h3>' + nyfSlot('odds', o.rs, 'nyd') + '</section></div>';
  }
  return '<div class="cgm ny"><section class="cd s28"><h2>S' + N + ' car</h2>' + p3Car(t, 'plan', 'Drawing of next year\'s car') + '<div class="s28f"><div><b>' + est.toFixed(3) + 's</b><small>a lap faster so far</small></div><div><b>' + (dl == null ? '–' : '+' + dl.toFixed(3) + 's') + '</b><small>from the last race</small></div></div></section>' +
    '<section class="cd"><h3><span>' + p3I('wt') + '</span>Wind tunnel hours</h3><div class="pd"><div class="spl"><div style="width:' + clamp(100 - sh, 0, 100) + '%' + (sh >= 100 ? ';padding:0' : '') + '">' + (sh <= 78 ? '<b>' + (100 - sh) + '%</b>This year' : '') + '</div><div style="width:' + sh + '%">' + (sh >= 22 ? '<b>' + sh + '%</b>Next year' : sh >= 9 ? '<b>' + sh + '%</b>' : '') + '</div></div>' +
    '<div class="mos">' + mo('auto', 'brain', 'Auto', 'Varies', 'Engineers decide') + mo('now', 'flag', 'This year', pct('now') + '%', 'Most new parts') + mo('bal', '', 'Balanced', pct('bal') + '%', 'A bit of both') + mo('next', 'cal', 'Next year', pct('next') + '%', 'Few new parts') + mo('all', 'wt', 'All in', '100%', 'No new parts') + '</div>' + (rdyBand(S, t) || p3Note('wt', go[0], go[1], 'am')) +
    '<div class="sb">Sent to next year, race by race<span class="lgd"><i></i>Done<i class="p"></i>' + (tg.v == null ? 'Engineers decide' : 'Planned') + '</span></div><div class="hb">' + H.map(function (x, j) { return '<div class="' + x[1] + '"><b>' + (lab(j) ? x[0] + '%' : '') + '</b><i style="height:calc((100% - 38px)*' + (x[0] || 0) / 100 + ')"></i><small>' + (j + 1) + '</small></div>'; }).join('') + '</div></div></section>' +
    '<section class="cd inf"><h3><span>' + p3I('cup') + '</span>Banked so far</h3><div class="pd bks">' + G.map(function (x, j) { return '<div class="bk ' + (x.t === t ? 'me' : '') + '"><em>' + (j + 1) + '</em><i>' + p3Logo(x.t, 28) + '</i><span><b>' + esc(p3Short(x.t)) + '</b><u><i style="width:' + (x.e / mx * 100).toFixed(0) + '%;background:' + x.t.color + '"></i></u></span><strong>' + x.e.toFixed(3) + 's</strong></div>'; }).join('') + '</div></section></div>';
}
P3.pages.car = { subs: [['garage', 'Garage'], ['compare', 'Compare teams'], ['next', 'Next year']], css: function (s) { return s === 'garage' ? ['home', 'car'] : ['home', 'car', 'cartabs']; },
  html: function (S, t, s) { return '<div class="cg">' + p3Tabs('car') + (s === 'compare' ? p3Compare(S, t) : s === 'next' ? p3NextYear(S, t) : p3Garage(S, t)) + '</div>'; }, after: function (m, s) { if (s === 'garage') p3Wires(); } };
if (typeof A !== 'undefined') {
  A['p3-part'] = function (d) { P3.st.part = d.v && P3.st.part !== d.v ? d.v : ''; P3.st.des = null; P3.st.again = ''; render(); };
  A['p3-des'] = function (d) {
    var D = P3.st.des; if (!D) return; if (d.v === 'rush') D.rush = !D.rush; else if (d.v === 'go') { UI.dcf = { p: D.p, f: D.f, rush: D.rush }; P3.st.des = null; P3.st.part = ''; A['dcf-go'](); return; } else D.f = d.v.split('|')[1]; render();
  };
}
if (typeof window !== 'undefined') window.addEventListener('resize', function () { if (document.querySelector('.stg')) p3Wires(); });
