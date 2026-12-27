'use strict';
/* ===== 3.0 The race weekend on a phone =====
   Practice, qualifying, strategy, the live race and the result. Same state (UI.mw), numbers and actions as the computer pages (p3k201, p3r202);
   the pieces that already say the right thing (calls, pit options, plan editor, engines) are reused in sheets. Styles: src/p3/vw.css. */
function p3vOn() { return p3qOn() && UI.screen === 'mw' && !!UI.mw && !!S && !!S.teams[UI.mw.team]; }
function p3vRc() { return p3vOn() && UI.mw.step === 'race' && !!UI.mw.R; }
/* ---------- the frame ---------- */
function p3vTop(M) {
  var i = P3_STEPS.map(function (x) { return x[0]; }).indexOf(M.step), w = p3mWx(M);
  return '<header class="pht vht"><div class="ph1"><span><small>Round ' + (M.rn + 1) + '</small><b>' + esc(p3Gp(M.c.name)) + '</b></span></div><div class="vwx"><s>' + w[0] + '</s><b>' + w[1] + '</b></div><button class="phm" ' + p3qSet('vs|menu') + ' aria-label="Menu"><svg viewBox="0 0 24 24" fill="none"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button></header>' +
    '<ol class="vst">' + P3_STEPS.map(function (x, j) { return '<li class="' + (j < i ? 'd' : j === i ? 'n' : '') + '"' + (j === i ? ' aria-current="step"' : '') + '>' + x[1] + '</li>'; }).join('') + '</ol>';
}
function p3vAct(a, b, bs) { return '<footer class="vft">' + (a ? '<p><b>' + a + '</b><small>' + b + '</small></p>' : '') + '<div>' + bs.filter(Boolean).map(function (x) { return '<button class="' + (x[2] || '') + '" data-act="' + x[1] + '" data-v="' + (x[3] == null ? '' : x[3]) + '">' + x[0] + '</button>'; }).join('') + '</div></footer>'; }
function p3vH(d) { return '<i class="vh">' + helmetSVG(d, 44) + '</i>'; }
function p3vI(ds) { return clamp(+P3.st.vd || 0, 0, Math.max(0, ds.length - 1)); }
/* one driver at a time: L = [driver, big text, small text] */
function p3vSw(L, cur) { return L.length < 2 ? '' : '<div class="vsw">' + L.map(function (x, j) { return '<button class="' + (j === cur ? 'on' : '') + '" aria-pressed="' + (j === cur) + '" ' + p3qSet('vd|' + j) + '>' + p3vH(x[0]) + '<span><b>' + esc(p3Last(x[0])) + '</b><small>' + x[2] + '</small></span><em>' + x[1] + '</em></button>'; }).join('') + '</div>'; }
function p3vMenu(S, M, t) {
  var row = function (ic, a, b, act) { return '<button class="qrw2" ' + act + '><s>' + ic + '</s><span><b>' + a + '</b><small>' + b + '</small></span><u></u></button>'; }, w = p3mWx(M);
  return p3qSheet('<div class="qst"><s>' + p3Logo(t, 46) + '</s><span><b>' + esc(p3Gp(M.c.name)) + '</b><small>' + w[1] + '. ' + w[2] + '</small></span><button class="qx" ' + p3qSet('vs|') + ' aria-label="Close"></button></div>' +
    (M.step !== 'res' ? row(p3I('flag'), 'Simulate the rest', 'Engineers run the weekend from here', 'data-act="mw-sim"') : '') + (M.step === 'res' && spbOn(S) ? row(p3I('news'), 'Story pack', 'This race as text', 'data-act="spb-dl" data-v="latest"') : '') + row(P3_BOX, 'Main menu', 'Your career is saved', 'data-act="menu"'));
}
/* ---------- practice ---------- */
function p3vSl(d, car, k, rd, last) {
  var b = function (n) { return '<button class="vpm" data-act="mw-sl" data-v="' + d.id + '|' + k + '|' + n + '" aria-label="' + P3_SL[k][0] + (n > 0 ? ' up' : ' down') + '">' + (n > 0 ? '+' : '−') + '</button>'; };
  return p3Slider(d, car, k, rd, last).replace('<div class="kr">', '<div class="kr">' + b(-1)).replace('</div></div><p class="kl">', '</div>' + b(1) + '</div><p class="kl">');
}
function p3vTimes(S, M, sh) {
  return p3qSheet('<div class="qhh1"><h2>Practice ' + M.fp.n + '</h2><button class="qx" ' + p3qSet('vs|') + ' aria-label="Close"></button></div><div class="vtw">' + sh.map(function (r, j) { return p3vLn(S, M, j + 1, r.di, null, j ? '+' + (r.t - sh[0].t).toFixed(3) : lapTxt(r.t)); }).join('') + '</div>', 'vfull');
}
function p3vFp(S, M, t, ds) {
  var n = M.fp.n, sh = M.fp.sheet, left = MW.fp - n, i = p3vI(ds), d = ds[i], at = function (x) { return sh ? sh.map(function (r) { return r.di; }).indexOf(x.id) : -1; };
  if (!d) return '';
  var car = M.fp.cars[d.id] || { runs: [] }, last = car.runs[car.runs.length - 1], rd = last && last.rd, prog = wkState(S).prog[d.uid] || 'auto', top = rd ? rd.lines.filter(function (l) { return l.k === rd.top && !l.opt; })[0] : null, any = Object.keys(M.fp.cars).some(function (k) { return M.fp.cars[k] && M.fp.cars[k].sl; });
  var body = p3vSw(ds.map(function (x) { var j = at(x), c = M.fp.cars[x.id] || { runs: [] }, l = c.runs[c.runs.length - 1]; return [x, j >= 0 ? p3Ord(j + 1) : '–', l && l.rd ? l.rd.lo + '–' + l.rd.hi + '%<i> right</i>' : 'No run yet']; }), i);
  body += '<section class="vcr"><div class="kc">' + p3Car(t, 'topr', '', 'class="c3r"') + (car.sl ? SETK.map(function (k) { var l = rd ? rd.lines.filter(function (x) { return x.k === k; })[0] : null; return '<i class="' + p3SlSt(l, car.sl[k], last ? last.sl[k] : 0)[2] + '" data-h="' + k + '" style="left:' + P3_SPOT[k][0] + '%;top:' + P3_SPOT[k][1] + '%"></i>'; }).join('') : '') + '</div><div class="vmn">' + p3Mini(M.ci, top && top.k, top && top.g) + '<small>' + (top ? 'Slow in the ' + P3_LOST[top.k] : laps2(M.c) + ' laps') + '</small></div></section>';
  body += '<div class="vsy">' + p3Face(d, t) + '<p>' + (car.sl ? p3Say(rd) : 'The engineers set the car this season.') + '</p></div>';
  if (car.sl) body += '<section class="vss">' + SETK.map(function (k) { return p3vSl(d, car, k, rd, last); }).join('') + '</section>';
  body += '<div class="vpr"><b>Work on</b><div class="qsg">' + [['auto', 'Balanced'], ['quali', 'Qualifying'], ['race', 'Race']].map(function (x) { return '<button class="' + (prog === x[0] ? 'on' : '') + '" aria-pressed="' + (prog === x[0]) + '" data-act="mw-prog" data-v="' + d.uid + '|' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div></div>';
  var li = ''; for (var q = 1; q <= MW.fp; q++) li += '<i class="' + (q <= n ? 'd' : q === n + 1 ? 'n' : '') + '">FP' + q + '</i>';
  body += '<div class="vfp"><span>' + li + '</span>' + (sh ? '<button ' + p3qSet('vs|times') + '>All times</button>' : '') + (any ? '<button data-act="p3-engs">Engineer’s setup</button>' : '') + '</div>';
  return [body, p3vAct('', '', [left ? ['Skip', 'mw-q0'] : null, left ? ['Run practice ' + (n + 1), 'mw-fp', 'yes'] : ['Go to qualifying', 'mw-q0', 'yes']]), P3.st.vs === 'times' && sh ? p3vTimes(S, M, sh) : ''];
}
/* ---------- qualifying ---------- */
function p3vLn(S, M, j, di, x, r, cls) {   /* x = how far along the line his car stands, 0 to 1 */
  var d = S.drivers[di], t = S.teams[d.team];
  return '<div class="vln ' + (t.id === M.team ? 'me ' : '') + (cls || '') + '"' + (t.id === M.team ? ' data-me="1"' : '') + '><b>' + j + '</b><i>' + p3Logo(t, 18) + '</i><strong>' + esc(p3Last(d)) + '</strong><span>' + (x == null ? '' : '<s style="left:' + (x * 100).toFixed(1) + '%">' + p3CarN(t) + '</s>') + '</span><em>' + r + '</em></div>';
}
function p3vQ(S, M, t, ds) {
  var qn = M.qn, rows = M.qrows[qn - 1], cut = qn && qn < 3 ? QK.cut[qn - 1] : 0, h = '', ttl, sub;
  var lane = function (g, i) { var rng = Math.max(0.3, Math.min(g[g.length - 1], g[Math.floor(g.length * 0.8)] * 1.4)); return 1 - Math.min(1, g[i] / rng); };
  if (rows) {
    var G = rows.map(function (r) { return r.lap - rows[0].lap; });
    h = rows.map(function (r, j) { return (cut && j === cut ? '<div class="vct"><b>Out</b></div>' : '') + p3vLn(S, M, j + 1, r.di, r.nt ? null : lane(G, j), r.nt ? 'No time' : j ? '+' + G[j].toFixed(3) : lapTxt(r.lap), cut && j >= cut ? 'out' : ''); }).join('');
    for (var s = qn - 2; s >= 0; s--) h += '<div class="vct g"><b>Out in ' + QNAME[s] + '</b></div>' + M.qrows[s].slice(QK.cut[s]).map(function (r, j) { return p3vLn(S, M, QK.cut[s] + j + 1, r.di, null, lapTxt(r.lap), 'out'); }).join('');
    ttl = qn < 3 ? 'After ' + QNAME[qn - 1] : 'The grid'; sub = qn < 3 ? 'Top ' + cut + ' go through' : 'Before penalties';
  } else {
    var sh = M.fp.sheet; ttl = sh ? 'Practice times' : 'Ready for Q1'; sub = 'Top ' + QK.cut[0] + ' survive Q1';
    var F = sh ? sh.map(function (r) { return r.t - sh[0].t; }) : null;
    h = (sh || M.Q.alive.map(function (di) { return { di: di }; })).map(function (r, j) { return (sh && j === QK.cut[0] ? '<div class="vct"><b>Danger</b></div>' : '') + p3vLn(S, M, sh ? j + 1 : '', r.di, sh ? lane(F, j) : null, sh ? j ? '+' + F[j].toFixed(3) : lapTxt(r.t) : '–', sh && j >= QK.cut[0] ? 'out' : ''); }).join('');
  }
  var body = '<section class="vqt"><h3 class="qh">' + ttl + '<small>' + sub + '</small></h3><div class="vtw" data-k="vq' + qn + '" data-near="1">' + h + '</div></section><div class="vqd">' + ds.map(function (d, i) { return p3vQCard(S, M, d, i); }).join('') + '</div>';
  var sd = /^q(\d)$/.exec(P3.st.vs || ''), dd = sd && ds[+sd[1]], sheet = '';
  if (dd) { var inn = qn < 3 && M.Q.alive.indexOf(dd.id) >= 0; sheet = p3qSheet('<div class="qst"><s>' + helmetSVG(dd, 48) + '</s><span><b>' + esc(dd.name) + '</b><small>' + (inn ? 'Plan for ' + QNAME[qn] : 'Qualifying is over for him') + '</small></span><button class="qx" ' + p3qSet('vs|') + ' aria-label="Close"></button></div>' + (inn ? p3QPlan(S, M, dd) : qn ? p3QBars(S, M, dd, (qxOut(S, M, dd) || { s: 2 }).s) : '') + p3Eng(S, M, dd) + (mwfPuOn(S, M) ? '<p class="vwh">' + p3EngWhy(S, M, dd) + '. The engine only changes the race.</p>' : ''), 'vqs'); }
  return [body, p3vAct('', '', [qn < 3 ? ['Run ' + QNAME[qn], 'mw-q', 'yes'] : ['Race strategy', 'mw-strat', 'yes']]), sheet];
}
function p3vQCard(S, M, d, i) {
  var qn = M.qn, o = qxOut(S, M, d), s = qn - 1, pos, a, b, chips = '', cls = '';
  if (o) { pos = p3Ord(o.p); a = 'Out in ' + QNAME[o.s]; b = (o.lap - M.qrows[o.s][QK.cut[o.s] - 1].lap).toFixed(3) + 's short'; cls = 'bad'; }
  else if (qn) { var Q = M.qrows[s], k = Q.map(function (x) { return x.di; }).indexOf(d.id), c = QK.cut[s]; pos = p3Ord(k + 1); a = qn === 3 ? k ? '+' + (Q[k].lap - Q[0].lap).toFixed(3) + 's from pole' : 'Pole position' : 'Through to ' + QNAME[qn]; b = qn === 3 ? lapTxt(Q[k].lap) : 'by ' + (Q[c].lap - Q[k].lap).toFixed(3) + 's'; cls = 'ok'; }
  else { var j = M.fp.sheet ? M.fp.sheet.map(function (x) { return x.di; }).indexOf(d.id) : -1; pos = j >= 0 ? p3Ord(j + 1) : '–'; a = j >= 0 ? 'In practice' : 'Ready for Q1'; b = M.Q.setPct && M.Q.setPct[d.id] ? 'Setup ' + M.Q.setPct[d.id].q + '% right' : ''; }
  if (qn < 3 && !o) { var ql = wkState(S).ql[d.uid] || {}, r = ql.runs && ql.runs !== 'auto' ? ql.runs : p3QlEng(S, M, d); if (qn === 2 && r === 'mid') r = 'two'; chips += '<u>' + { two: 'Two runs', mid: 'One in the middle', late: 'One at the end' }[r] + (ql.tow ? ', tow' : '') + '</u>'; }
  if (mwfPuOn(S, M)) { var P = puPool(S, d), pk = M.pu && M.pu[d.id] != null ? M.pu[d.id] : mwfPuEng(S, d, M.ci).i, u = P.units[pk]; chips += '<u class="' + (pk < 0 && P.units.length >= PU.units ? 'r' : '') + '">' + (pk < 0 ? 'New engine' + (P.units.length >= PU.units ? ', ' + PU.pen + ' back' : '') : 'Engine ' + (pk + 1) + (u ? ', ' + Math.round(Math.max(0, 1 - u.w) * 100) + '%' : '')) + '</u>'; }
  return '<button class="vq1 ' + cls + '" ' + p3qSet('vs|q' + i) + '>' + p3vH(d) + '<b>' + pos + '</b><span><strong>' + esc(p3Last(d)) + '</strong><small>' + a + (b ? ', ' + b : '') + '</small></span><p>' + chips + '</p></button>';
}
/* ---------- strategy ---------- */
function p3vPlans(S, M, R, f) {
  var cur = steNow(R, f), opts = mwPlans(R, f), best = opts.reduce(function (a, p) { return Math.min(a, p.t); }, 1e9), sel = f.mwPlan || 'eng', sig = function (c, st) { return c + st.map(function (s) { return s.lap + s.comp; }).join(); }, eS = sig(f.mwEng.comp, f.mwEng.plan);
  var L = [['eng', 'Engineer', p3Segs(R.L, f.mwEng.comp, f.mwEng.plan), mwPlanTime(R, f, f.mwEng.comp, f.mwEng.plan) - best]];
  opts.forEach(function (p) { var st = p.seq.slice(1).map(function (k, i) { return { comp: k, lap: p.cuts[i] }; }); if (sig(p.seq[0], st) === eS) { if (sel === p.k) sel = 'eng'; return; } L.push([p.k, { one: 'Best one-stop', two: 'Best two-stop', alt: 'Other start tyre' }[p.k] || p.n, p3Segs(R.L, p.seq[0], st), p.d]); });
  if (sel === 'own') L.push(['own', 'Your plan', p3Segs(R.L, cur.comp, cur.stops), mwPlanTime(R, f, cur.comp, cur.stops) - best]);
  return { L: L, sel: sel, cur: cur };
}
function p3vStrat(S, M, t) {
  var R = M.R, cars = pwCars(R), ds = cars.map(function (f) { return f.d; }), i = p3vI(ds), f = cars[i], T = typeof dtgTargets === 'function' ? dtgTargets(S, t) : {}, w = M.w, dry = !w || w.type === 'kering', sheet = '', pc = p3mStrat(S, M, t), lf = function (k) { return Math.round(mwfLaps(R, f, k)); };
  var body = p3vSw(cars.map(function (x) { var q = M.grid ? M.grid.indexOf(x.di) + 1 : x.grid; return [x.d, p3Ord(x.grid), x.grid > q ? (x.grid - q) + ' back' : T[x.d.uid] ? 'Goal: ' + p3Ord(T[x.d.uid]) : 'On the grid']; }), i);
  if (R.wet > 0.28) body += '<section class="qc gr1 vwt">' + p3Ty(f.comp, 1, 'xl') + '<h2>Starts on ' + p3rCmp(f.comp) + '</h2><p>The track is wet. When it dries your engineer asks you when to change to slicks.</p></section>';
  else {
    var P = p3vPlans(S, M, R, f), pl = p3Segs(R.L, P.cur.comp, P.cur.stops), bad = p3PlanBad(R, f, P.cur, pl);
    body += '<section class="qc vsp"><h3 class="qh">Tyre life on this plan<small class="' + (bad ? 'red' : '') + '">' + (bad || p3Pl(pl.length - 1, 'stop')) + '</small></h3>' + p3Saw(R, f, pl) + p3Bar(pl, 1) + '<div class="vax"><small>Start</small>' + P.cur.stops.map(function (s) { return '<small style="left:' + (s.lap / R.L * 100).toFixed(1) + '%">Lap ' + s.lap + '</small>'; }).join('') + '<small>Lap ' + R.L + '</small></div></section>';
    body += '<section class="qc gr1 vpl"><h3 class="qh">Pick a plan<small>Time on paper</small></h3><div>' + P.L.map(function (x) { return '<button class="val ' + (x[0] === P.sel ? 'on' : '') + '" aria-pressed="' + (x[0] === P.sel) + '" data-act="' + (x[0] === 'own' ? 'mw-noop' : 'mw-plan') + '" data-v="' + f.di + '|' + x[0] + '"><span><b>' + x[1] + '</b><em class="' + (x[3] < 0.05 ? 'g' : '') + '">' + (x[3] < 0.05 ? 'Fastest' : '+' + x[3].toFixed(1) + 's') + '</em></span>' + p3Bar(x[2]) + '</button>'; }).join('') + '</div><button class="vch" ' + p3qSet('vs|plan') + '>Change the laps or tyres yourself</button></section>';
    if (P3.st.vs === 'plan') sheet = p3qSheet('<div class="qst"><s>' + helmetSVG(f.d, 48) + '</s><span><b>' + esc(p3Last(f.d)) + '’s plan</b><small>' + (bad || 'Pick the laps and the tyres') + '</small></span><button class="qx" ' + p3qSet('vs|') + ' aria-label="Close"></button></div>' + p3Saw(R, f, pl) + p3Bar(pl, 1) + p3PlanEd(R, f, P.cur), '', '<button class="qgo dk" ' + p3qSet('vs|') + '>Done</button>');
  }
  body += '<div class="vty">' + ['S', 'M', 'H'].map(function (k) { return '<span>' + p3Ty(k) + '<b>' + lf(k) + '</b><small>laps</small></span>'; }).join('') + '<button ' + p3qSet('vs|info') + '><b>' + pitEst(f, R).toFixed(1) + 's</b><small>a stop</small></button><button ' + p3qSet('vs|info') + '><s>' + p3I(dry ? 'sun' : 'rain') + '</s><small>' + (dry ? 'Dry' : 'Rain') + '</small></button><button ' + p3qSet('vs|grid') + '><s>' + p3I('flag') + '</s><small>Grid</small></button></div>';
  if (P3.st.vs === 'info') sheet = p3qSheet('<div class="qhh1"><h2>This race</h2><button class="qx" ' + p3qSet('vs|') + ' aria-label="Close"></button></div>' + pc.slice(pc.indexOf('<aside class="sdx">'), pc.indexOf('</aside>') + 8));
  if (P3.st.vs === 'grid') sheet = p3qSheet('<div class="qhh1"><h2>Starting grid</h2><button class="qx" ' + p3qSet('vs|') + ' aria-label="Close"></button></div>' + pc.slice(pc.indexOf('<div class="kgw"'), pc.indexOf('</section>')), 'vfull');
  return [body, p3vAct('', '', [['Start the race', 'mw-go', 'yes']]), sheet];
}
/* ---------- result ---------- */
function p3vRes(S, M, t) {
  var R = M.R, my = p3rCars(R), ps = p3Laps(R), tm = function (x) { return x.tFin + (x.pen || 0); }, w = R.cls[0], log = typeof dtgState === 'function' ? dtgState(S).log.filter(function (x) { return x.r === M.rn; }) : [], tab = P3.st.vr || 'o', pc = p3mRes(S, M, t), side = pc.slice(pc.indexOf('<aside class="sdx">'), pc.indexOf('</aside>') + 8), sheet = '';
  var body = '<section class="vpd">' + [2, 1, 3].map(function (p) { var f = R.cls[p - 1]; return '<div class="p' + p + (f.team === M.team ? ' me' : '') + '">' + helmetSVG(f.d, 70) + '<b>' + esc(p3Last(f.d)) + '</b><u style="background:' + p3Ink(f.t.color) + '">' + p + '</u></div>'; }).join('') + '</section>';
  body += '<div class="vrs">' + my.map(function (f, i) {
    var j = R.cls.indexOf(f), g = f.grid - j - 1, pts = !f.dnf && PTS[j] || 0, k = log.filter(function (x) { return x.u === f.d.uid; })[0], st = (M.stints || {})[f.di] || [{ c: f.comp, from: 0 }], end = f.dnf ? Math.max(1, Math.floor(f.dnfS || 0)) : R.L, pl = st.map(function (s, q) { return [s.c, Math.max(0, Math.round((q + 1 < st.length ? st[q + 1].from : end) - s.from))]; }).filter(function (x) { return x[1] > 0; });
    return '<button class="vr1" ' + p3qSet('vs|r' + i) + '><span class="a">' + p3vH(f.d) + '<b class="' + (f.dnf ? 'x' : '') + '">' + (f.dnf ? 'Out' : p3Ord(j + 1)) + '</b></span><strong>' + esc(p3Last(f.d)) + '</strong><small class="' + (g > 0 && !f.dnf ? 'up' : g < 0 && !f.dnf ? 'dn' : '') + '">' + (f.dnf ? 'Started ' + p3Ord(f.grid) : g > 0 ? 'Up ' + p3Pl(g, 'place') : g < 0 ? 'Down ' + p3Pl(-g, 'place') : 'Same as the grid') + '</small>' + p3Bar(pl) + '<p><em class="' + (pts ? 'g' : '') + '">' + (pts ? '+' + p3Pl(pts, 'point') : 'No points') + '</em>' + (k ? '<em class="' + (k.ok ? 'g' : 'r') + '">Goal ' + p3Ord(k.K) + '</em>' : '') + '</p></button>';
  }).join('') + '</div>' + p3qSeg([['o', 'Result'], ['l', 'Lap by lap'], ['t', 'Teams'], ['m', 'Money']], tab, 'vr');
  var pn = side.split('<section class="pn').slice(1).map(function (x) { return '<section class="pn' + x.slice(0, x.lastIndexOf('</section>') + 10); });
  if (tab === 'l') body += '<section class="qc gr1 vlc">' + p3LapChart(S, M, R, ps, my).replace('0 0 700 456', '0 0 722 456') + '</section>';
  else if (tab === 't') body += '<section class="qc gr1 vsc" data-k="vrt">' + pn[0] + '</section>';
  else if (tab === 'm') body += '<section class="qc gr1 vsc" data-k="vrm">' + pn[1] + (pn[2] || '') + '</section>';
  else body += '<section class="qc gr1 vqt"><div class="vtw vr" data-k="vro">' + R.cls.map(function (f, j) { var g = f.dnf ? 0 : f.grid - j - 1; return '<div class="vln ' + (f.team === M.team ? 'me' : '') + (f.dnf ? ' out' : '') + '"><b>' + (f.dnf ? '' : j + 1) + '</b><i>' + p3Logo(f.t, 18) + '</i><strong>' + esc(p3Last(f.d)) + '</strong><span class="' + (g > 0 ? 'up' : g < 0 ? 'dn' : '') + '">' + (g ? P3_AR[g > 0 ? 'up' : 'dn'] + Math.abs(g) : '') + '</span><em>' + (f.dnf ? 'Out' : j ? '+' + (tm(f) - tm(w)).toFixed(1) : 'Winner') + '</em><small>' + (!f.dnf && PTS[j] ? '+' + PTS[j] : '') + '</small></div>'; }).join('') + '</div></section>';
  var m = /^r(\d)$/.exec(P3.st.vs || ''), f = m && my[+m[1]]; if (f) sheet = p3qSheet(p3ResCard(S, M, R, f, ps, log), 'vrc');
  return [body, p3vAct('', '', [['Race report', 'p3-report'], ['Back to Home', 'mw-done', 'yes']]), sheet];
}
/* ---------- the live race: built once, then painted piece by piece ---------- */
function p3vMap(R) {   /* the circuit stands up to fill a phone */
  var P = p3Line(R.ci), b = P.box(20).split(' ').map(Number), up = b[2] > b[3] * 1.05, vb = up ? [-(b[1] + b[3]), b[0], b[3], b[2]] : b, mine = pwCars(R), rot = up ? '<g transform="rotate(-90)">' : '<g>';
  var dots = trackOrder(R).slice().reverse().sort(function (a, c) { return (mine.indexOf(a) >= 0) - (mine.indexOf(c) >= 0); }).map(function (f) {
    var me = mine.indexOf(f) >= 0, n = mwrCode(f), w = n.length * 8.4 + 9;
    return '<g class="dot' + (me ? ' me' : '') + '" id="mwc' + f.di + '"><circle r="' + (me ? 8.6 : 6) + '" fill="' + f.t.color + '"/>' + rot + '<text y="2.6" fill="' + (p3Ink(f.t.color) === f.t.color ? '#fff' : '#12162a') + '"></text>' + (me ? '<g class="rm-tag tag me" transform="translate(0 -17)"><rect x="' + (-w / 2) + '" y="-9" width="' + w + '" height="16" rx="4"/><text y="3.2">' + n + '</text></g>' : '') + '</g></g>'; }).join('');
  return '<svg class="mp" viewBox="' + vb.join(' ') + '" role="img" aria-label="Where every car is on the track"><g' + (up ? ' transform="rotate(90)"' : '') + ' data-up="' + (up ? 1 : 0) + '" id="p3v-g"><path class="m1" d="' + P.d + '"/><path class="m2" d="' + P.d + '"/>' + R.zones.map(function (q) { return '<path class="zn" d="' + p3Seg(P, q.at - 0.022, q.at + 0.012) + '"/>'; }).join('') + '<path class="wsh" d="' + P.d + '"/><circle class="sf" cx="' + P.L[0][0] + '" cy="' + P.L[0][1] + '" r="4"/><g id="p3v-gh"></g>' + dots + '</g></svg>';
}
function p3vRace(S, M) {
  var R = M.R, B = function (id, c) { return '<div id="p3v-' + id + '"' + (c ? ' class="' + c + '"' : ' style="display:contents"') + '></div>'; }; M.p3v = {}; mwpStint(M);
  return '<div class="ph vw vrc ' + (p3Dark() ? 'dk' : 'li') + '" id="p3v" style="' + p3Vars(S.teams[M.team]) + '"><header class="vrt">' + B('lap', 'vlp') + '<button class="vfw" data-act="p3-vs" data-v="wx">' + B('fw') + '</button><button class="phm" data-act="mw-sheet" data-v="menu" aria-label="Pit wall"><svg viewBox="0 0 24 24" fill="none"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button></header>' + B('tk', 'vtk') +
    '<main class="vmx"><section class="vto"><button class="vgp" data-act="p3-vgap">' + B('gp') + '</button><div class="vtr" id="p3v-tw"></div></section><section class="vmp">' + p3vMap(R) + B('rad', 'vrd') + B('spd', 'vsd') + '</section></main>' +
    '<div class="vcs">' + p3rCars(R).map(function (f, i) { return '<section class="vc" data-di="' + f.di + '"><button class="vcb" data-act="p3-vs" data-v="d' + f.di + '" aria-label="' + esc(p3Last(f.d)) + '">' + B('h' + i) + '</button><div class="vc2">' + B('t' + i, 'vt') + '<button class="vmd" data-act="p3-vs" data-v="d' + f.di + '">' + B('m' + i) + '</button>' + B('b' + i, 'vb') + '</div>' + B('l' + i) + '</section>'; }).join('') + '</div>' +
    '<div id="p3v-cb" class="vcall"></div><div id="p3v-ov" class="vov"></div>' + (M.run && M.run.lights ? '<div class="mwr-lights"><div class="ls"><i></i><i></i><i></i><i></i><i></i></div><b>Lights out</b></div>' : '') + '</div>';
}
function p3vTower(M, G) {
  var R = M.R, md = P3.st.gap || 'int', me = R.pw.team;
  return G.map(function (x, j) {
    var f = x.f; if (f.dnf) return '<div class="tw ot"><b></b><i>' + p3Logo(f.t, 16) + '</i><strong>' + mwrCode(f) + '</strong><em>Out</em><s></s></div>';
    var ga = f.hold > 0 && !f.fin ? '<u>Pit</u>' : md === 'st' ? p3Pl(f.stops, 'stop') : j === 0 ? 'Leader' : G[0].f.s < 0.15 ? '–' : f.gA >= 90 && !f.fin && md === 'int' && !G[0].f.fin ? '+1 lap' : '+' + (md === 'lead' ? x.g : x.g - G[j - 1].g).toFixed(1);
    return '<div class="tw ' + (f.team === me ? 'me' : '') + '"><b>' + (j + 1) + '</b><i>' + p3Logo(f.t, 16) + '</i><strong>' + mwrCode(f) + '</strong><em>' + ga + '</em>' + p3Ty(f.comp, tyreHealth(f, R)) + '</div>';
  }).join('');
}
function p3vHead(R, G, f) {
  var j = G.map(function (x) { return x.f; }).indexOf(f), a = G[j - 1], b = G[j + 1], g = f.grid - j - 1; if (b && b.f.dnf) b = null;
  var gp = function (x, k, v) { return x && G[0].f.s > 0.15 ? '<span class="' + k + '"><small>' + esc(p3Last(x.f.d)) + '</small><b>' + P3_AR[k] + (v < 90 ? v.toFixed(1) + 's' : '1 lap') + '</b></span>' : '<span></span>'; };
  return p3vH(f.d) + '<b class="p">' + (f.dnf ? 'Out' : p3Ord(j + 1)) + '</b><span class="n"><strong>' + esc(p3Last(f.d)) + '</strong>' + (p3rDmg(f, 1) || '<small class="' + (f.dnf || !g ? '' : g > 0 ? 'up' : 'dn') + '">' + (f.dnf ? p3Dnf(f) : f.fin ? 'Finished' : g > 0 ? 'Up ' + g : g < 0 ? 'Down ' + -g : 'Same as grid') + '</small>') + '</span>' + (f.dnf || f.fin ? '' : gp(a, 'up', a ? G[j].g - a.g : 0) + gp(b, 'dn', b ? b.g - G[j].g : 0));
}
function p3vTy(R, f) {
  if (f.dnf || f.fin) return ''; var h = tyreHealth(f, R), n = mwfLeft(R, f);
  return '<div class="' + (h < 0.25 ? 'bad' : h < 0.45 ? 'mid' : '') + '">' + p3Ty(f.comp, h, 'bg') + '<span><b>' + Math.round(h * 100) + '%</b><small>' + (n < 1 ? 'Worn out' : p3Pl(n, 'lap')) + '</small></span></div>';
}
function p3vMd(R, f) {
  if (f.dnf || f.fin) return ''; var en = Math.round(clamp(f.en || 0, 0, 1) * 100), fm = fuelMargin(R, f), x = { push: '', energyMode: en + '%', fuelMode: (fm < 0 ? '−' : '+') + Math.abs(fm).toFixed(1) };
  return P3_MD.map(function (m) { var v = raceMode(f, m[0]); return '<span class="z' + v + '"><small>' + m[1] + (x[m[0]] ? ' <i' + (m[0] === 'fuelMode' && fm < 0 ? ' class="r"' : '') + '>' + x[m[0]] + '</i>' : '') + '</small><b>' + m[2][v] + '</b></span>'; }).join('');
}
/* a sheet over the race: a driver, the weather and the pit window, the pit wall */
function p3vSheet(S, M, G, X) {
  var R = M.R, t = S.teams[M.team], m = /^([dp])(\d+)$/.exec(M.vs || ''), f = m ? mwxCar(R, +m[2]) : null, x = '<button class="qx" data-act="p3-vs" data-v="" aria-label="Close"></button>';
  var sh = function (b, foot) { return '<div class="qov"><i class="qbk1" data-act="p3-vs" data-v=""></i><div class="qsh" role="dialog" aria-modal="true"><button class="qhn" data-act="p3-vs" data-v="" aria-label="Close"></button><div class="qsb">' + b + '</div>' + (foot ? '<div class="qft">' + foot + '</div>' : '') + '</div></div>'; };
  if (M.sheet) {
    var sw = function (a, b, act, on, tx) { return '<div class="pwr"><span><b>' + a + '</b><small>' + b + '</small></span><button class="' + (on ? 'on' : '') + '" data-act="' + act + '">' + tx + '</button></div>'; };
    return ['wall', sh('<div class="qhh1"><h2>Pit wall</h2><button class="qx" data-act="mw-sheet" data-v="" aria-label="Close"></button></div><div id="p3v-to">' + p3rTo(M, { f: null }, G) + '</div>' + sw('Stop the race for calls', 'Pit laps, safety cars and rain', 'mw-auto', M.auto, M.auto ? 'On' : 'Off') + sw('Skip to the next call', 'Full speed until you are needed', 'mw-next', 0, 'Skip') + sw('Engineers finish the race', 'They run both cars to the flag', 'mw-fin', 0, 'Finish') + sw(p3Dark() ? 'Light screen' : 'Dark screen', 'For the race only', 'p3-dark', p3Dark(), p3Dark() ? 'Light' : 'Dark') + '<h4>Team radio</h4><div class="rdl" id="p3v-rl">' + p3rRadL(M, 60) + '</div>').replace(/data-act="p3-vs" data-v=""/g, 'data-act="mw-sheet" data-v=""'), [M.auto, R.pw.to, M.toMsg, p3Dark()].join('|')];
  }
  if (M.vs === 'wx') { var h = p3rSide(M, X); return h ? ['wx', sh('<div class="qst"><s>' + (X.k === 'dry' ? p3I('sun') : p3Cloud('#a9b4c9', '#8d99b3', 3)) + '</s><span><b>' + X.t + '</b><small>' + X.s + '</small></span>' + x + '</div>' + h), h] : null; }
  if (!f || R.done) return null;
  if (m[1] === 'p') return ['p' + f.di, sh('<div class="qst"><s>' + helmetSVG(f.d, 48) + '</s><span><b>' + esc(p3Last(f.d)) + '’s plan</b><small>The race waits for you</small></span></div>' + steBody(R, f), '<button class="qgo dk" data-act="ste-ok">Done</button>'), 'plan'];
  if (!pwLive(f)) return null;
  var rad = M.radio.filter(function (r) { return r.t.indexOf(lastName(f.d)) >= 0; }), en = Math.round(clamp(f.en || 0, 0, 1) * 100), fm = fuelMargin(R, f), j = G.map(function (q) { return q.f; }).indexOf(f);
  return ['d' + f.di, sh('<div class="qst"><s>' + helmetSVG(f.d, 48) + '</s><span><b>' + p3Ord(j + 1) + ', ' + esc(p3Last(f.d)) + '</b><small>' + Math.round(tyreHealth(f, R) * 100) + '% tyres, battery ' + en + '%, fuel ' + (fm < 0 ? '−' : '+') + Math.abs(fm).toFixed(1) + '</small>' + p3rDmg(f) + '</span>' + x + '</div><div class="stp5" id="p3v-st"><i class="ln3"></i></div>' + p3rModes(f) + '<h4>Race plan</h4>' + p3rLine(M, R, f) + '<button class="vch" data-act="ste-o" data-v="' + f.di + '">Change the plan</button>' + (rad.length ? '<h4>Radio</h4><div class="rdl">' + p3rRadL({ radio: rad }, 3) + '</div>' : '')), [raceMode(f, 'push'), raceMode(f, 'energyMode'), raceMode(f, 'fuelMode'), JSON.stringify(f.bot || {}), p3rLineKey(M, R, f), j, en, fm.toFixed(1), Math.round(tyreHealth(f, R) * 100), rad.length].join('|')];
}
function p3vPaint(S, M, full) {
  var R = M.R, run = M.run || {}, now = Date.now(), k = M.p3v || (M.p3v = {}), el = function (id) { return document.getElementById(id); };
  var put = function (id, key, fn) { if (k[id] === key) return; var e = el('p3v-' + id); if (!e) return; k[id] = key; e.innerHTML = fn(); };
  var sg = [run.pause ? 1 : 0, run.spd, R.done ? 1 : 0, M.call ? M.call.k + M.call.t : '', M.pick, M.mwxSel, M.sheet, M.vs, R.sc].join('|'); if (!full && sg === k.sg && now - (M._pt || 0) < 250) return; M._pt = now; k.sg = sg;
  var G = p3rGaps(R), X = p3Wx(R), lp = R.done ? R.L : Math.max(1, Math.min(R.L, R.lap)), wk = lp + '|' + Math.round(R.wet * 50) + X.t + X.s, root = el('p3v'), cars = p3rCars(R);
  [['rwt', X.k === 'wet'], ['sco', !!R.sc && !R.done], ['askd', !!M.call || M.pick != null || R.done]].forEach(function (c) { root.classList.toggle(c[0], c[1]); });
  put('lap', lp, function () { return '<small>Lap</small><b>' + lp + '</b><em>/' + R.L + '</em>'; }); put('tk', wk, function () { return p3rTicks(R, X); });
  put('fw', (R.sc || '') + R.done + wk, function () { return '<i class="' + (R.done ? 'fin' : R.sc ? 'sc' : '') + '">' + (R.done ? 'Race over' : R.sc === 'SC' ? 'Safety car' : R.sc ? 'Virtual SC' : 'Green flag') + '</i><s>' + (X.k === 'dry' ? p3I('sun') : X.k === 'wet' ? p3Cloud('#a9b4c9', '#8d99b3', X.rain ? 3 : 0, !X.rain) : p3Cloud('#a9b4c9', '#8d99b3', 2, 1)) + '</s><b>' + X.t + '</b>'; });
  put('spd', [run.pause, run.spd, R.done].join(), function () { return p3rSpd(M); }); put('gp', P3.st.gap || 'int', function () { return { int: 'Gap ahead', lead: 'To leader', st: 'Stops' }[P3.st.gap || 'int'] + '<u></u>'; });
  var tw = p3vTower(M, G); put('tw', tw, function () { return tw; }); G.forEach(function (x, j) { var e = el('mwc' + x.f.di), q = e && e.querySelector('text'); if (q && q.textContent !== String(j + 1)) q.textContent = j + 1; });
  var r1 = M.radio[M.radio.length - 1], inc = X.k === 'inc' && X.n <= 6; put('rad', inc ? 'w' + X.n : r1 ? M.radio.length + r1.t : '', function () { return inc ? '<p class="w"><s>' + p3Cloud('#fff', '#d5dcec', 2, 1) + '</s><b>' + X.t + '</b></p>' : r1 ? '<p><s>' + p3I('horn') + '</s><span>' + esc(r1.t) + '</span></p>' : ''; });
  cars.forEach(function (f, i) {
    var h = p3vHead(R, G, f), ty = p3vTy(R, f), md = p3vMd(R, f), bx = p3rBox(R, f); put('h' + i, h, function () { return h; }); put('t' + i, ty, function () { return ty; }); put('m' + i, md, function () { return md; }); put('b' + i, bx, function () { return bx; }); put('l' + i, p3rLineKey(M, R, f), function () { return p3rLine(M, R, f, 1); });
    var c = root.querySelector('.vc[data-di="' + f.di + '"]'); if (c) c.classList.toggle('x', !!(f.dnf || f.fin));
  });
  var cb = M.pick != null ? p3rPit(M, G) : p3rCall(S, M, G) || p3rOver(S, M); put('cb', cb, function () { return cb; });
  var sh = M.pick != null || M.call && !/^p/.test(M.vs || '') && !M.sheet || R.done ? null : p3vSheet(S, M, G, X), sk = sh ? sh[0] + '|' + sh[2] : '';
  if (k.ov !== sk) { var ob = el('p3v-ov'), sb = ob.querySelector('.qsb'), tp = sb && k.ov0 === (sh && sh[0]) ? sb.scrollTop : 0; k.ov = sk; k.ov0 = sh && sh[0]; ob.innerHTML = sh ? sh[1] : ''; ob.classList.toggle('still', !!tp || k.ov1 === k.ov0); k.ov1 = k.ov0; if (tp) ob.querySelector('.qsb').scrollTop = tp; }
  var rk = p3rRadK(M), rb = el('p3v-rl'); if (rb && rb.dataset.k !== rk) { var qs = rb.closest('.qsb'), t0 = qs.scrollTop, h0 = rb.offsetHeight; if (rb.dataset.k) { rb.innerHTML = p3rRadL(M, 60); if (t0 > rb.offsetTop - qs.offsetTop) qs.scrollTop = t0 + Math.max(0, rb.offsetHeight - h0); } rb.dataset.k = rk; }
  var sb2 = el('p3v-st'), fd = /^d(\d+)$/.exec(M.vs || ''); if (sb2 && fd) p3rStrip(sb2, G, mwxCar(R, +fd[1]));
  /* where he would come out */
  var gf = M.pick != null ? mwxCar(R, M.pick) : M.call && M.call.k === 'pit' ? mwxCar(R, M.call.di) : null, gh = '';
  if (gf && !gf.dnf && !gf.fin && !R.done) { var ld = G[0].f, fr = ld.s - p3rAfter(R, G, gf).g / (ld.pA || R.c.base || 90), a = posAt(M._T || (M._T = buildTrack(R.ci)), ((fr % 1) + 1) % 1), up = el('p3v-g').dataset.up === '1', vb = document.querySelector('#p3v .mp').getAttribute('viewBox').split(' ').map(Number), sx = up ? -a[1] : a[0], dx = clamp(sx, vb[0] + 42, vb[0] + vb[2] - 42) - sx; gh = '<g transform="translate(' + a[0].toFixed(1) + ' ' + a[1].toFixed(1) + ')"><circle class="gho" r="11"/><g class="tag gt"' + ' transform="' + (up ? 'rotate(-90) ' : '') + 'translate(' + dx.toFixed(1) + ' 0)"><rect x="-38" y="14" width="76" height="16" rx="4"/><text y="26">After a stop</text></g></g>'; }
  put('gh', gh, function () { return gh; });
}
/* ---------- the view and its actions ---------- */
function p3vView(S, M) {
  var t = S.teams[M.team], ds = mwMine(S, t); p3Load(); p3Url('bg_track'); p3Style(['dlg', 'ph', 'vw']);
  if (P3.st.vS !== M.step + M.qn) { P3.st.vS = M.step + M.qn; P3.st.vs = ''; }
  if (M.step === 'race') return p3vRace(S, M);
  var o = M.step === 'fp' ? p3vFp(S, M, t, ds) : M.step === 'q' ? p3vQ(S, M, t, ds) : M.step === 'strat' ? p3vStrat(S, M, t) : p3vRes(S, M, t);
  return '<div class="ph vw v-' + M.step + '" style="' + p3Vars(t) + '">' + p3vTop(M) + '<main class="qm kpp">' + o[0] + '</main>' + o[1] + (P3.st.vs === 'menu' ? p3vMenu(S, M, t) : o[2]).replace(/data-act="p3-qx"/g, p3qSet('vs|')) + '</div>';
}
(function () {
  if (typeof vMw !== 'function' || typeof A === 'undefined') return;
  var v0 = vMw; vMw = function () { if (p3vOn()) { try { return p3vView(S, UI.mw); } catch (e) { p3Fail('phone weekend ' + UI.mw.step, e); } } return v0.apply(this, arguments); };
  /* a list opens at your first car */
  var r0 = render; render = function () { var had = document.querySelector('.vtw[data-near]'), key = had && had.dataset.k, out = r0.apply(this, arguments), e = document.querySelector('.vtw[data-near]'), m = e && e.dataset.k !== key && e.querySelector('[data-me]'); if (m && m.offsetTop > e.clientHeight - 60) { var at = m.offsetTop - e.clientHeight * 0.45, top = [].filter.call(e.children, function (x) { return x.offsetTop <= at; }).pop(); if (top) e.scrollTop = top.offsetTop; } return out; };
  var p0 = mwPaint; mwPaint = function (S, M, full) {
    if (!document.getElementById('p3v')) return p0.apply(this, arguments);
    if (!M || !M.R || M.step !== 'race') return;
    try { p3vPaint(S, M, full); } catch (e) { p3Fail('phone race', e); }
  };
  A['p3-vgap'] = function () { var g = P3.st.gap || 'int'; A['p3-gap']({ v: g === 'int' ? 'lead' : g === 'lead' ? 'st' : 'int' }); };
  A['p3-vs'] = function (d) { var M = UI.mw; if (!M || !M.R) return; if (/^p/.test(M.vs || '')) return A['ste-ok']({}); M.vs = d.v || ''; M.sheet = null; mwPaint(S, M, true); };
  var go = function (M) { if (M.mwxWas) { M.mwxWas = false; if (M.run && !M.R.done && M.run.pause && !M.call && !M.run.lights) mwGo(M); } }, stop = function (M) { if (M.run && !M.run.pause) { M.run.pause = true; M.mwxWas = true; } };
  /* Pit options: the race waits, as on a computer */
  var pk0 = A['mw-pick']; A['mw-pick'] = function (d) {
    if (!p3vRc()) return pk0.apply(this, arguments); var M = UI.mw, v = +d.v, f = v >= 0 ? mwxCar(M.R, v) : null; M.vs = '';
    if (v >= 0) { if (!f || f.dnf || f.fin) return; M.mwxSel = M.call && M.call.k === 'pit' && M.call.di === f.di ? M.call.comp : mwrSug(M.R, f); M.pick = v; stop(M); } else { M.pick = null; M.mwxSel = null; go(M); } mwPaint(S, M, true);
  };
  var bx0 = A['mw-box']; A['mw-box'] = function () { var r = bx0.apply(this, arguments), M = UI.mw; if (p3vRc()) { M.mwxSel = null; go(M); mwPaint(S, M, true); } return r; };
  var so0 = A['ste-o']; A['ste-o'] = function (d) {
    if (!p3vRc()) return so0.apply(this, arguments); var M = UI.mw, f = mwxCar(M.R, parseInt(d.v, 10)); if (!f || !pwLive(f) || M.R.done) return;
    UI.ste = { was: !!(M.run && !M.run.pause) || !!M.mwxWas }; M.mwxWas = false; if (M.run) M.run.pause = true; M.sheet = null; M.vs = 'p' + f.di; mwPaint(S, M, true);
  };
  var sk0 = A['ste-ok']; A['ste-ok'] = function () { if (UI.mw) UI.mw.vs = ''; return sk0.apply(this, arguments); };
  var dk0 = A['p3-dark']; A['p3-dark'] = function () { var r = document.getElementById('p3v'); if (!r) return dk0.apply(this, arguments); P3.dk = !p3Dark(); try { localStorage.setItem('gtg-race-dark', P3.dk ? '1' : '0'); } catch (e) { } r.classList.toggle('dk', P3.dk); r.classList.toggle('li', !P3.dk); mwPaint(S, UI.mw, true); };
})();
