'use strict';
/* ===== 3.4 The driver's race weekend on a phone =====
   Practice, qualifying, strategy, the live race and the result. Presentation only: UI.wk, RUN, the numbers and the actions are the old ones, and the old
   page runs once per step for what it prepares (the setup, the session, the engineer's plans, the headline). Drawn with the manager phone's weekend
   (src/p3/vw.css, p3v208.js) plus the "Weekend" part of src/p3/d3.css. D3W = the live race on screen: sheet, stints, last painted pieces. */
var D3W = { k: {}, sh: '', was: false, R: null };
var D3W_ST = [['prac', 'Practice'], ['quali', 'Qualifying'], ['strat', 'Strategy'], ['race', 'Race'], ['result', 'Result']];
function d3wOn() { return d3On() && UI.screen === 'wk' && !!UI.wk; }
function d3wRc() { return typeof document !== 'undefined' && !!document.getElementById('d3v') && !!RUN && !!UI.wk && UI.wk.R === RUN.R; }
/* the forecast as the engineer has it (it can be off): [icon, title, detail] */
function d3wWx(wk) {
  var w = wk.w, L = wk.R ? wk.R.L : wk.L, b = sgRain(wk, L), a = b ? Math.max(1, Math.round(b[0])) : 0, z = b ? Math.min(L, Math.round(b[1])) : 0;
  if (!w || w.type === 'kering' || !b) return [p3I('sun'), 'Dry race', 'No rain in the forecast'];
  if (w.type === 'basah') return [p3Cloud('#a9b4c9', '#8d99b3', 3), 'Wet start', z >= L ? 'Rain to the flag' : 'Drying from about lap ' + z];
  return [p3Cloud('#a9b4c9', '#8d99b3', 2, 1), 'Rain likely', 'About lap ' + a + ' to ' + z];
}
/* ---------- the frame ---------- */
function d3wTop(wk) {
  var L = D3W_ST.filter(function (x) { return x[0] !== 'prac' || wk.set; }), i = L.map(function (x) { return x[0]; }).indexOf(wk.step), w = d3wWx(wk);
  return '<header class="pht vht"><div class="ph1"><span><small>Round ' + ((wk.step === 'result' ? S.round - 1 : S.round) + 1) + '</small><b>' + esc(p3Gp(wk.c.name)) + '</b></span></div><div class="vwx"><s>' + w[0] + '</s><b>' + w[1] + '</b></div><button class="phm" ' + d3Set('ws|menu') + ' aria-label="Menu"><svg viewBox="0 0 24 24" fill="none"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button></header>' +
    '<ol class="vst" style="grid-template-columns:repeat(' + L.length + ',auto)">' + L.map(function (x, j) { return '<li class="' + (j < i ? 'd' : j === i ? 'n' : '') + '"' + (j === i ? ' aria-current="step"' : '') + '>' + x[1] + '</li>'; }).join('') + '</ol>';
}
function d3wFoot(bs) { return '<footer class="vft"><div>' + bs.filter(Boolean).map(function (x) { return '<button class="' + (x[2] || '') + '" ' + (/^data-/.test(x[1]) ? x[1] : 'data-act="' + x[1] + '"') + '>' + x[0] + '</button>'; }).join('') + '</div></footer>'; }
function d3wSheet(title, body, cls, foot) { return p3qSheet('<div class="qhh1"><h2>' + title + '</h2><button class="qx" ' + d3Set('ws|') + ' aria-label="Close"></button></div>' + body, cls, foot).replace(/data-act="p3-qx"/g, d3Set('ws|')); }
function d3wHead(ic, a, b, body, cls, foot) { return p3qSheet('<div class="qst"><s>' + ic + '</s><span><b>' + a + '</b><small>' + b + '</small></span><button class="qx" ' + d3Set('ws|') + ' aria-label="Close"></button></div>' + body, cls, foot).replace(/data-act="p3-qx"/g, d3Set('ws|')); }
function d3wRow(ic, a, b, act) { return '<button class="qrw2" ' + act + '><s>' + ic + '</s><span><b>' + a + '</b><small>' + b + '</small></span><u></u></button>'; }
function d3wFocus() { var m = progressionPlayer(S).mind, v = m && m.locked; return v && v.key === trainingKey(S) ? v : null; }
function d3wMenu(wk) {
  var f = d3wFocus(), w = d3wWx(wk), end = wk.step === 'result';
  return d3wHead(p3Logo(myTeam(), 46), esc(p3Gp(wk.c.name)), w[1] + '. ' + w[2], (end ? '' : d3wRow(p3I('target'), 'Goals for this race', wk.obj.length + ' from the team', d3Set('ws|goal'))) + d3wRow(p3I('flag'), 'Track guide', 'Your history here and what counts', 'data-act="th" data-v="' + wk.ci + '"') +
    (f && !end ? d3wRow(p3I('sun'), 'Focus ' + f.focus, 'What is behind it', d3Set('ws|foc')) : '') + (end ? '' : d3wRow(P3_BOX, 'Back to Home', wk.step === 'race' ? 'The race stops where it is' : 'You can come back to this weekend', 'data-act="wk-quit"')));
}
function d3wGoalL(L) { return '<div class="dwg">' + L.map(function (o) { return '<p class="' + (o.protected ? '' : o.ok === true ? 'y' : o.ok === false ? 'x' : '') + '"><i></i><span>' + esc(p3Pp(o.n)) + (o.protected ? '<small>Does not count this time</small>' : '') + '</span><b>+' + o.xp + ' XP</b></p>'; }).join('') + '</div>'; }
function d3wGoals(wk) {
  var r = S.rival, d = r && S.drivers[r.di];
  return d3wSheet('Goals', d3wGoalL(wk.obj) + '<p class="dtx">' + esc(moraleTxt(S.morale == null ? 50 : S.morale)) + '.</p>' + (d ? '<div class="qst dwr1"><s>' + helmetSVG(d, 48) + '</s><span><b>' + esc(p3Last(d)) + '</b><small>Your rival. ' + r.w + '–' + r.l + ' to ' + (r.w >= r.l ? 'you' : 'him') + ' this season</small></span></div>' : '') + (wk.rivIntro ? '<p class="dtx">' + esc(wk.rivIntro) + '</p>' : ''));
}
function d3wFocS(v) {
  return d3wSheet('Focus ' + v.focus, '<div class="dwm"><u><i style="width:' + clamp(v.focus, 0, 100) + '%"></i></u></div>' + d3Kv(v.reasons.map(function (r) { var m = /^(\S+) (.*)$/.exec(r); return [esc(m ? m[1] : r), esc(m ? m[2].replace(/\/(\d+)/, ' of $1') : '')]; })) + '<p class="dtx">' + (v.focus < 40 ? 'You are tired. The car will be a little slower and mistakes come easier. Rest before the next weekend.' : 'Focus helps your pace and keeps mistakes away, most of all when you push.') + '</p>');
}
/* you, today: helmet, a big place, two lines, and what is on the right */
function d3wMe(pos, a, b, r, cls, act) { var T = act ? 'button' : 'section'; return '<' + T + ' class="dwy ' + (cls || '') + '" ' + (act || '') + '>' + p3vH(me()) + '<b class="p">' + pos + '</b><span><strong>' + a + '</strong><small>' + b + '</small></span>' + (r || '') + '</' + T + '>'; }
/* one line of a timing list, with the car on a road: x = how far along, 0 to 1 */
function d3wLn(j, di, x, r, cls) {
  var d = S.drivers[di], t = S.teams[d.team], me1 = di === S.pi;
  return '<div class="vln ' + (me1 ? 'me ' : '') + (cls || '') + '"' + (me1 ? ' data-me="1"' : '') + '><b>' + j + '</b><i>' + p3Logo(t, 18) + '</i><strong>' + esc(p3Last(d)) + '</strong><span>' + (x == null ? '' : '<s style="left:' + (x * 100).toFixed(1) + '%">' + p3CarN(t) + '</s>') + '</span><em>' + r + '</em></div>';
}
function d3wLane(g, i) { var rng = Math.max(0.3, Math.min(g[g.length - 1], g[Math.floor(g.length * 0.8)] * 1.4)); return 1 - Math.min(1, g[i] / rng); }
function d3wTimes(L) { var G = L.map(function (r) { return r.lap - L[0].lap; }); return L.map(function (r, j) { return d3wLn(j + 1, r.di, d3wLane(G, j), j ? '+' + G[j].toFixed(3) : lapTxt(r.lap)); }).join(''); }
/* ---------- practice ---------- */
function d3wSlider(st, k, rd) {
  var b = function (n) { return '<button class="vpm" data-act="set-mv" data-k="' + k + '" data-v="' + n + '" aria-label="' + P3_SL[k][0] + (n > 0 ? ' up' : ' down') + '"' + (n < 0 && st.sl[k] <= 1 || n > 0 && st.sl[k] >= 20 ? ' disabled' : '') + '>' + (n > 0 ? '+' : '−') + '</button>'; };
  return p3Slider(me(), { sl: st.sl }, k, rd, rd).replace('<div class="kr">', '<div class="kr">' + b(-1)).replace('</div></div><p class="kl">', '</div>' + b(1) + '</div><p class="kl">');
}
function d3wPrac(wk) {
  var st = wk.set, n = st.runs.length, rd = st.runs[n - 1], left = SET.runs - n, t = myTeam(), p = me(), ts = rd && rd.ts, j = ts ? ts.map(function (r) { return r.di; }).indexOf(S.pi) : -1, top = rd ? rd.lines.filter(function (l) { return l.k === rd.top && !l.opt; })[0] : null, f = d3wFocus(), li = '';
  var say = rd ? p3Say(rd).replace('Leave it alone.', 'Leave it.') : 'Move the sliders if you like, then do a run. You will feel what the car needs.';
  for (var q = 1; q <= SET.runs; q++) li += '<i class="' + (q <= n ? 'd' : q === n + 1 ? 'n' : '') + '">FP' + q + '</i>';
  var body = d3wMe(j >= 0 ? p3Ord(j + 1) : '–', rd ? 'Setup ' + rd.lo + ' to ' + rd.hi + '% right' : 'No run yet', j >= 0 ? j ? '+' + (ts[j].lap - ts[0].lap).toFixed(3) + 's in FP' + n : 'Fastest in FP' + n : p3Pl(SET.runs, 'practice run') + ' to find the setup', f ? '<em>' + f.focus + '<small>Focus</small></em>' : '', '', f ? d3Set('ws|foc') : '');
  body += '<section class="vcr"><div class="kc">' + p3Car(t, 'topr', '', 'class="c3r"') + SETK.map(function (k) { var l = rd ? rd.lines.filter(function (x) { return x.k === k; })[0] : null; return '<i class="' + p3SlSt(l, st.sl[k], rd ? rd.sl[k] : 0)[2] + '" data-h="' + k + '" style="left:' + P3_SPOT[k][0] + '%;top:' + P3_SPOT[k][1] + '%"></i>'; }).join('') + '</div><div class="vmn">' + p3Mini(wk.ci, top && top.k, top && top.g) + '<small>' + (top ? 'Slow in the ' + P3_LOST[top.k] : wk.L + ' laps') + '</small></div></section>';
  body += '<div class="vsy">' + (rd ? '<i class="dwh">' + helmetSVG(p, 52) + '</i>' : p3I('headset')) + '<p>' + say + '</p></div><section class="vss">' + SETK.map(function (k) { return d3wSlider(st, k, rd); }).join('') + '</section>';
  body += '<div class="vfp"><span>' + li + '</span>' + (ts ? '<button ' + d3Set('ws|times') + '>All times</button>' : '') + '<button class="' + (st.mine === 'eng' ? 'on' : '') + '" data-act="set-eng">Engineer’s setup</button></div>';
  return [body, d3wFoot([left ? ['Skip', 'set-go'] : null, left ? ['Go out, FP' + (n + 1), 'set-run', 'yes'] : ['Go to qualifying', 'set-go', 'yes']]), D3.st.ws === 'times' && ts ? d3wSheet('Practice ' + n, '<div class="vtw">' + d3wTimes(ts) + '</div><p class="dtx">Other cars carry different fuel, so their times say little.</p>', 'vfull') : ''];
}
/* ---------- qualifying ---------- */
function d3wPu(wk) {
  if (!puOn(S) || leagueOf(S) !== 'f1') return null;
  var d = me(), P = puPool(S, d), sug = puPlan(S, d, wk.ci), pk = S.puPick && S.puPick.s === S.season && S.puPick.r === S.round ? S.puPick.i : sug.i, pen = P.units.length >= PU.units, u = P.units[pk];
  return { P: P, sug: sug.i, pick: pk, pen: pen, chip: pk < 0 ? 'New engine' + (pen ? ', ' + PU.pen + ' back' : '') : 'Engine ' + (pk + 1) + (u ? ', ' + Math.round(clamp(1 - u.w, 0, 1) * 100) + '%' : '') };
}
function d3wEng(wk) {
  var X = d3wPu(wk), P = X.P, t = myTeam(), n = P.units.length, c = wk.c, why = X.sug >= 0 ? c.pw >= 0.55 ? 'Power counts here, so your engineer wants a fresh one.' : c.pw <= 0.4 ? 'Power counts little here, so an old one will do.' : 'An average track, so not the best one.' : n < PU.units ? 'A new one is free: ' + (PU.units - n) + ' of ' + PU.units + ' still to use.' : 'Your old engines are worn out.';
  var T = P.units.map(function (u, i) { var v = Math.round(clamp(1 - u.w, 0, 1) * 100), loss = puLossAt(Math.min(PU.maxW, u.w + 1 / puLife(t))) * c.pw / 0.55; return [i, v + '%', v, u.f ? 'Failed' : loss < 0.005 ? 'No loss' : '−' + loss.toFixed(2) + 's a lap', 'Engine ' + (i + 1), '', !!u.f, v > 50 ? '#12805a' : v >= 20 ? '#e39a00' : '#d62839']; });
  T.push([-1, 'New', 100, 'No loss', X.pen ? PU.pen + ' places back' : 'Free', X.pen ? 'r' : '', false, '#12805a']);
  return d3wSheet('Engine', '<div class="ken">' + T.map(function (x) { return '<button class="' + (x[0] === X.pick ? 'pkd' : x[6] ? 'kno' : '') + '"' + (x[6] ? ' disabled' : '') + ' aria-pressed="' + (x[0] === X.pick) + '" data-act="pu-pick" data-v="' + x[0] + '"><div class="kbt"><i style="height:' + x[2] + '%;background:' + x[7] + '"></i><b>' + x[1] + '</b></div><strong>' + x[3] + '</strong><small class="' + x[5] + '">' + x[4] + '</small>' + (x[0] === X.sug ? '<span>Engineer</span>' : '') + '</button>'; }).join('') + '</div><p class="dtx">' + why + ' The engine only changes the race, never qualifying. One lasts about ' + puLife(t).toFixed(0) + ' races.</p>', '', '<button class="qgo dk" ' + d3Set('ws|') + '>Done</button>');
}
function d3wQPlan(wk, Q) {
  var si = Q.s, opt = function (act, v, on, a, b, dis) { return '<button class="' + (on ? 'on' : '') + '" data-act="' + act + '" data-v="' + v + '" aria-pressed="' + !!on + '"' + (dis ? ' disabled' : '') + '>' + a + (b ? '<small>' + b + '</small>' : '') + '</button>'; };
  var row = function (n, h, c) { return '<div class="dqr1"><b>' + n + '</b><div class="dqs ' + (c || '') + '" role="group" aria-label="' + n + '">' + h + '</div></div>'; };
  if (!Q.ql) {
    var ch = wk.qch || 'biasa', T = { awal: ['Slowest', 'High', 'Low'], biasa: ['Normal', 'Normal', 'Normal'], lewat: ['Fastest', 'Low', 'High'] }[ch];
    return '<section class="qc dqp">' + row('Go out', opt('q-ch', 'awal', ch === 'awal', 'Early') + opt('q-ch', 'biasa', ch === 'biasa', 'Middle') + opt('q-ch', 'lewat', ch === 'lewat', 'Late')) + '<div class="dqt"><p><b>' + T[0] + '</b><small>Track</small></p><p><b>' + T[1] + '</b><small>Traffic</small></p><p><b>' + T[2] + '</b><small>Yellow flag risk</small></p></div></section>';
  }
  var one = wk.qrun === 1 || wk.qrun === 'mid', runs = one ? 1 : 2, at = wk.qat == null ? 4 : runs === 2 && QL.at[wk.qat] <= QL.tRun[0] ? 1 : wk.qat, ty = Q.ty[S.pi], comp = wk.qcomp === 'M' && ty.M.n > 0 ? 'M' : 'S', tow = !!wk.qtow, wet = Q.wq > 0.2, st = qlStreet(Q.c), E = QL.evoE + (st ? QL.evoStreet : 0), x = QL.at[at];
  var slow = E * (QL.at[4] - x), traf = Math.round((QL.traffic + (tow ? QL.towTraffic : 0)) * (QL.trafAt[0] + QL.trafAt[1] * x) * 100), yel = x > 0.8 ? Math.round((QL.late + (st ? QL.lateStreet : 0)) * 100) : 0, use = runs === 2 ? 2 : 1;
  return '<section class="qc dqp">' + row('Runs', opt('ql-runs', 1, runs === 1, 'One') + opt('ql-runs', 2, runs === 2, 'Two')) + row(runs === 2 ? 'Last run' : 'Go out', QL.at.map(function (y, i) { var bank = runs === 2 && y <= QL.tRun[0]; return opt('ql-at', i, at === i, Math.round(y * QL.len[si]), '', bank); }).join(''), 'm') +
    (wet ? '' : row('Tyres', opt('ql-comp', 'S', comp === 'S', 'Soft') + opt('ql-comp', 'M', comp === 'M', 'Medium', '', !ty.M.n))) + row('Straights', opt('ql-tow', 0, !tow, 'Alone') + opt('ql-tow', 1, tow, 'Follow a car')) +
    '<div class="dqt"><p><b>' + (slow > 0.005 ? '+' + slow.toFixed(2) + 's' : 'Fastest') + '</b><small>Track</small></p><p class="' + (traf > 12 ? 'w' : '') + '"><b>' + traf + '%</b><small>Traffic</small></p><p class="' + (yel ? 'w' : '') + '"><b>' + (yel ? yel + '%' : 'None') + '</b><small>Yellow flag risk</small></p></div><p class="dqn">' +
    (runs === 2 ? 'A safe lap at minute ' + Math.round(QL.tRun[0] * QL.len[si]) + ' first, then minute ' + Math.round(x * QL.len[si]) + '.' : 'One lap at minute ' + Math.round(x * QL.len[si]) + (yel ? '. A yellow flag leaves you with no time.' : '.')) + (tow ? ' A car in front is worth about ' + (QL.tow0 + QL.towK * Q.c.pw).toFixed(2) + 's.' : '') + (wet ? '' : comp === 'M' ? ' Mediums are ' + QL.medQ.toFixed(1) + 's slower and save a soft.' : ' ' + p3Pl(ty.S.n, 'new soft') + ', ' + Math.max(0, ty.S.n - use) + ' left after.') + '</p></section>';
}
function d3wGridRows(wk) {
  var q = wk.q, cut = {}; q.forEach(function (r) { if (r.sess < 2 && cut[r.sess] == null) cut[r.sess] = r.pos; });
  return '<div class="kgw">' + q.map(function (r) { var d = S.drivers[r.di], t = S.teams[d.team]; return '<div class="kgs' + (r.di === S.pi ? ' me' : '') + '"' + (r.di === S.pi ? ' data-me="1"' : '') + '>' + p3CarN(t) + '<p><b>' + r.pos + '</b>' + esc(p3Last(d)) + '</p></div>'; }).join('') + '</div>';
}
function d3wQuali(wk) {
  var Q = wk.Q, si = Q.s, inn = Q.alive.indexOf(S.pi) >= 0, X = d3wPu(wk), chip = X ? '<u class="' + (X.pick < 0 && X.pen ? 'r' : '') + '">' + X.chip + '</u>' : '', act = X ? d3Set('ws|pu') : '', sheet = X && D3.st.ws === 'pu' ? d3wEng(wk) : '', h = '', body;
  if (wk.q) {
    var q = wk.q, m = q.filter(function (r) { return r.di === S.pi; })[0], mt = q.filter(function (r) { return r.di !== S.pi && S.drivers[r.di].team === me().team; })[0];
    body = '<section class="dwp"><small>You start</small><h1>' + p3Ord(m.pos) + '</h1><p>' + (m.pos === 1 ? 'Pole position' : (m.t - q[0].t < 50 ? (m.t - q[0].t).toFixed(3) + 's from pole' : 'No time set')) + '</p>' + (m.sess < 2 ? '<p>Out in ' + QNAME[m.sess] + '</p>' : '') + (mt ? '<p>' + esc(p3Last(S.drivers[mt.di])) + ' starts ' + p3Ord(mt.pos) + '</p>' : '') + '<div class="c">' + p3Car(myTeam(), 'angle', '') + '</div></section>' +
      '<section class="qc gr1 vqt"><h3 class="qh">The grid<small>' + esc(p3Last(S.drivers[q[0].di])) + ', ' + lapTxt(q[0].lap) + '</small></h3><div class="vtw" data-k="dwg" data-near="1">' + d3wGridRows(wk) + '</div></section>' + (X ? '<button class="dwe" ' + act + '><s>' + p3I('pu') + '</s><span><b>Engine for the race</b><small>' + X.chip + '</small></span><u></u></button>' : '');
    return [body, d3wFoot([['Race strategy', 'q-next', 'yes']]), sheet];
  }
  var last = si ? Q.res[si - 1] : null, cut = si && si < 3 ? QK.cut[si - 1] : 0, me1, ttl, sub, ti = SET && wk.set && wk.set.runs.length ? wk.set.runs[wk.set.runs.length - 1].ts : null;
  if (last) {
    var ok = last.filter(function (r) { return isFinite(r.t) && !r.nt; }), G = ok.map(function (r) { return r.t - ok[0].t; }), i0 = last.map(function (r) { return r.di; }).indexOf(S.pi), r0 = last[i0], c0 = QK.cut[si - 1];
    h = last.map(function (r, j) { var g = ok.indexOf(r); return (cut && j === cut ? '<div class="vct"><b>Out</b></div>' : '') + d3wLn(j + 1, r.di, g < 0 ? null : d3wLane(G, g), g < 0 ? 'No time' : j ? '+' + G[g].toFixed(3) : lapTxt(r.lap), cut && j >= cut ? 'out' : ''); }).join('');
    for (var s = si - 2; s >= 0; s--) h += '<div class="vct g"><b>Out in ' + QNAME[s] + '</b></div>' + Q.res[s].slice(QK.cut[s]).map(function (r, j) { return d3wLn(QK.cut[s] + j + 1, r.di, null, r.nt ? 'No time' : lapTxt(r.lap), 'out'); }).join('');
    ttl = 'After ' + QNAME[si - 1]; sub = si < 3 ? 'Top ' + QK.cut[si - 1] + ' go through' : 'Final order';
    if (r0) { var g0 = si < 3 && c0 < last.length ? inn ? last[c0].t - r0.t : r0.t - last[c0 - 1].t : 0, sf = isFinite(g0) && g0 < 50 && !r0.nt; me1 = d3wMe(p3Ord(i0 + 1), si < 3 ? inn ? 'Through to ' + QNAME[si] : 'Out in ' + QNAME[si - 1] : i0 ? '+' + (r0.t - last[0].t).toFixed(3) + 's from pole' : 'Pole position', (si < 3 && sf ? inn ? 'By ' + g0.toFixed(3) + 's' : g0.toFixed(3) + 's short' : lapTxt(r0.lap)) + '', chip, si < 3 && !inn ? 'bad' : 'ok', act); }
    else { var lo = null; for (s = si - 2; s >= 0; s--) { var k = Q.res[s].map(function (r) { return r.di; }).indexOf(S.pi); if (k >= 0) { lo = [k, s]; break; } } me1 = d3wMe(lo ? p3Ord(lo[0] + 1) : '–', 'Out in ' + QNAME[lo ? lo[1] : 0], 'The rest fight for pole', chip, 'bad', act); }
  } else {
    var fj = ti ? ti.map(function (r) { return r.di; }).indexOf(S.pi) : -1; ttl = ti ? 'Practice times' : 'Ready for Q1'; sub = 'Top ' + QK.cut[0] + ' survive Q1';
    h = ti ? d3wTimes(ti) : Q.alive.map(function (di) { return d3wLn('', di, null, '–'); }).join('');
    me1 = d3wMe(fj >= 0 ? p3Ord(fj + 1) : '–', fj >= 0 ? 'In practice' : 'Ready for Q1', wk.set && wk.set.pq != null ? 'Setup ' + wk.set.pq + '% right' : wk.L + ' laps on race day', chip, '', act);
  }
  var msg = wk.qmsg ? esc(p3Pp(wk.qmsg.replace(/^Engineer:\s*/, ''))) : '';
  body = '<section class="vqt"><h3 class="qh">' + ttl + '<small>' + sub + '</small></h3><div class="vtw" data-k="dq' + si + '" data-near="1">' + h + '</div></section>' + me1 + (msg ? '<p class="dwq"><s>' + p3I('headset') + '</s><span>' + msg + '</span></p>' : '') + (si < 3 && inn ? d3wQPlan(wk, Q) : '');
  return [body, d3wFoot(si < 3 && inn ? S.settings.mini ? [['Drive the lap', 'q-play'], ['Run ' + QNAME[si], 'q-auto', 'yes']] : [['Run ' + QNAME[si], 'q-auto', 'yes']] : [[si < 3 ? 'Finish qualifying' : 'See the grid', 'q-fin', 'yes']]), sheet];
}
/* ---------- strategy ---------- */
function d3wModes(R, pre) {
  var p = R.p, en = Math.round(clamp(p.en || 0, 0, 1) * 100), fm = fuelMargin(R, p), hp = Math.round(tyreHealth(p, R) * 100), ht = tyreHeat(p);
  var v = { push: hp + '%, ' + (ht < 0.35 ? 'cold' : ht > 0.78 ? 'too hot' : 'good heat'), energyMode: en + '%', fuelMode: (fm < 0 ? '−' : '+') + p3Pl(+Math.abs(fm).toFixed(1), 'lap') + (fm < 0 ? ' short' : ' spare') };
  return P3_MD.map(function (m) { var own = !!(p.bot && p.bot[m[0]] != null), now = raceMode(p, m[0]); return '<div class="dwo"><p><b>' + m[1] + '</b><small>' + v[m[0]] + '</small></p><div class="qsg">' + ['Auto'].concat(m[2]).map(function (n, i) { var on = own ? now === i - 1 : i === 0; return '<button class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '" data-act="' + pre + '-mode" data-k="' + m[0] + '" data-v="' + (i - 1) + '">' + n + '</button>'; }).join('') + '</div></div>'; }).join('');
}
function d3wSw(a, b, act, on) { return '<div class="pwr"><span><b>' + a + '</b><small>' + b + '</small></span><button class="' + (on ? 'on' : '') + '" data-act="' + act + '">' + (on ? 'On' : 'Off') + '</button></div>'; }
function d3wOpts() { return d3wSw('I decide the pit stops', 'Off: your engineer calls them', 's-ask', S.settings.ask) + d3wSw('Mini games', 'Starts, duels and pit stops', 's-mini', S.settings.mini); }
function d3wTrk(wk, R) {
  var c = wk.c, w = d3wWx(wk), lv = function (n, a, b) { return '<div class="dwl"><span>' + n + '</span><i class="l' + a + '"><u></u><u></u><u></u></i><b>' + b + '</b></div>'; };
  return d3wHead(w[0], w[1], w[2], lv('Tyre wear', c.wear < 0.95 ? 1 : c.wear < 1.15 ? 2 : 3, c.wear < 0.95 ? 'Low' : c.wear < 1.15 ? 'Medium' : 'High') + lv('Passing', c.ot < 0.5 ? 1 : c.ot < 0.7 ? 2 : 3, c.ot < 0.5 ? 'Easy' : c.ot < 0.7 ? 'Medium' : 'Hard') + lv('Engine power', c.pw >= 0.55 ? 3 : c.pw <= 0.4 ? 1 : 2, c.pw >= 0.55 ? 'Counts a lot' : c.pw <= 0.4 ? 'Counts little' : 'Medium') +
    '<p class="dtx">A pit stop costs about ' + pitEst(R.p, R).toFixed(0) + ' seconds. ' + (c.ot >= 0.7 ? 'Passing is hard here, so your place on the track is worth a lot.' : c.ot < 0.5 ? 'Passing is easy here. Fresh tyres late in the race win places.' : 'Passing takes work. Try to come out of the pits in clear air.') + (R.p.sets ? ' Tyres left: ' + ['S', 'M', 'H'].map(function (k) { var s = R.p.sets[k]; return s && s.n + s.u ? [s.n ? s.n + ' new' : '', s.u ? s.u + ' used' : ''].filter(Boolean).join(' and ') + ' ' + P3_CN[k].toLowerCase() + (s.n + s.u === 1 ? '' : 's') : ''; }).filter(Boolean).join(', ') + '.' : '') + '</p>', '', '<button class="qgo dk" data-act="th" data-v="' + wk.ci + '">Track guide</button>');
}
function d3wStrat(wk) {
  var R = wk.R, p = R.p, dry = dryStrategy(R) && SLICK[p.comp] && wk.opts && wk.opts.length, w = d3wWx(wk), pen = (R.puPens || []).filter(function (x) { return x.di === S.pi; })[0], pl = p3Segs(R.L, p.comp, p.plan), bad = dry ? p3PlanBad(R, p, { comp: p.comp, stops: p.plan }, pl) : '', lf = function (k) { return Math.round(mwfLaps(R, p, k)); }, sheet = '';
  var fin = typeof fnlFinal === 'function' && fnlFinal(), man = P3_MD.filter(function (m) { return p.bot && p.bot[m[0]] != null; }).length;
  var body = d3wMe(p3Ord(p.grid), 'On the grid', pen ? 'Moved back ' + p3Pl(pen.places, 'place') + ', new engine' : fin ? 'Last race of the season' : R.L + ' laps', '<u>' + p3Pl(wk.obj.length, 'goal') + '</u>', pen ? 'bad' : '', d3Set('ws|goal'));
  if (dry) {
    body += '<section class="qc vsp"><h3 class="qh">Tyre life on this plan<small class="' + (bad ? 'red' : '') + '">' + (bad || p3Pl(pl.length - 1, 'stop')) + '</small></h3>' + p3Saw(R, p, pl) + p3Bar(pl, 1) + '<div class="vax"><small>Start</small>' + p.plan.map(function (s) { return '<small style="left:' + (s.lap / R.L * 100).toFixed(1) + '%">Lap ' + s.lap + '</small>'; }).join('') + '<small>Lap ' + R.L + '</small></div></section>';
    body += '<section class="qc gr1 vpl"><h3 class="qh">Pick a plan<small>Time on paper</small></h3><div>' + wk.opts.map(function (x, i) { var on = wk.sel === i; return '<button class="val ' + (on ? 'on' : '') + '" aria-pressed="' + on + '" data-act="s-plan" data-v="' + i + '"><span><b>' + (i ? x.n === 1 ? 'One stop' : 'Two stops' : 'Engineer’s plan') + '</b><em class="' + (x.delta < 0.05 ? 'g' : '') + '">' + (x.delta < 0.05 ? 'Fastest' : '+' + x.delta.toFixed(1) + 's') + '</em></span>' + p3Bar(p3Segs(R.L, x.comp, x.stops)) + '</button>'; }).join('') + '</div></section>';
  } else body += '<section class="qc gr1 vwt dww">' + '<i>' + w[0] + '</i><h2>' + (R.wet > 0.28 ? 'The track is wet' : w[1]) + '</h2><p>' + w[2] + '. ' + (R.wet > 0.28 ? 'Slicks would be very slow. When it dries your engineer calls you in.' : 'Your engineer calls you in when the track changes.') + '</p><h3 class="qh">Start on</h3><div class="tps">' + ['S', 'M', 'H', 'I', 'W'].map(function (k) { return '<button class="tpo ' + (p.comp === k ? 'pkd' : '') + '" aria-pressed="' + (p.comp === k) + '" data-act="s-start" data-v="' + k + '">' + p3Ty(k, 1, 'xl') + '<b>' + P3_CN[k] + '</b><small>' + (SLICK[k] ? lf(k) + ' laps' : k === 'I' ? 'Damp' : 'Heavy rain') + '</small></button>'; }).join('') + '</div></section>';
  body += '<div class="vty">' + ['S', 'M', 'H'].map(function (k) { return '<span>' + p3Ty(k) + '<b>' + lf(k) + '</b><small>laps</small></span>'; }).join('') + '<button ' + d3Set('ws|trk') + '><s>' + w[0] + '</s><small>Track</small></button><button ' + d3Set('ws|grid') + '><s>' + p3I('flag') + '</s><small>Grid</small></button><button ' + d3Set('ws|car') + '><s>' + p3I('wheel') + '</s><small>' + (man ? man + ' set' : 'Car') + '</small></button></div>';
  if (D3.st.ws === 'trk') sheet = d3wTrk(wk, R);
  if (D3.st.ws === 'grid') sheet = d3wSheet('Starting grid', '<div class="kgw">' + R.cars.slice().sort(function (a, b) { return a.grid - b.grid; }).map(function (f) { return '<div class="kgs' + (f.isP ? ' me' : '') + '">' + p3CarN(f.t) + '<p><b>' + f.grid + '</b>' + esc(p3Last(f.d)) + '</p></div>'; }).join('') + '</div>', 'vfull');
  if (D3.st.ws === 'car') sheet = d3wSheet('Car settings', d3wModes(R, 's') + '<p class="dtx">On Auto your engineer picks it lap by lap. You can change all of this during the race.</p>' + d3wOpts(), '', '<button class="qgo dk" ' + d3Set('ws|') + '>Done</button>');
  return [body, d3wFoot([['To the grid', 's-go', 'yes']]), sheet];
}
/* ---------- result ---------- */
function d3wPress(pr) {
  var q = PRESS[pr.kind], c = pr.done == null ? null : q.o[pr.done];
  return d3wHead(p3I('news'), 'Press question', pr.home ? 'Home race, fame counts double' : 'After the race', '<div class="dprs" style="--bgs:' + scnCss('press') + '"><i>' + scnFace(me(), myTeam()) + '</i></div><p class="dwqs">' + esc(p3Pp(q.q)) + '</p>' + (c ? '<div class="dwa"><b>' + esc(c.t) + '</b><p>' + esc(c.r) + '</p><p class="e">' + pressChanges(pr, c).map(function (x) { return '<span class="' + (x[1] > 0 ? 'g' : x[1] < 0 ? 'r' : '') + '">' + x[0] + ' ' + (x[1] > 0 ? '+' : x[1] < 0 ? '−' : '') + Math.abs(x[1]) + '</span>'; }).join('') + '</p></div>' : q.o.map(function (o, i) { return '<button class="dwb1" data-act="press" data-i="' + i + '"><b>' + esc(o.t) + '</b><small>' + esc(o.hint) + '</small></button>'; }).join('')), '', c ? '<button class="qgo dk" ' + d3Set('ws|') + '>Done</button>' : '');
}
function d3wStints(R) { return D3W.R === R && D3W.st ? D3W.st : null; }
function d3wResult(wk) {
  var O = wk.old, P = wk.rep.P, C = O.cls, R = wk.R, tab = D3.st.wr || 'o', t = myTeam(), g = P.car.grid - P.pos, xp = (Number(wk.rep.xp) || 0) + (Number(wk.jr.xp) || 0), sheet = '', F = S.rr && S.rr[S.rr.length - 1], dt = F && F.dotd, c = S.clinch, w = C[0];
  var win = !P.dnf && P.pos === 1, ds = driverStandings(S), rk = ds.indexOf(me()) + 1, now = c && c.s === S.season && c.lg === leagueOf(S), dMe = now && c.d && c.d.me && c.d.r === S.round, note = '';
  var body = '<section class="dwp dwf hb ' + (P.dnf ? 'bad' : '') + '" style="--bgs:' + scnCss(scnWk(wk)) + '"><div class="hl">' + helmetSVG(me(), 150) + '</div><small>' + (P.dnf ? 'You are out' : win ? 'You win' : 'You finish') + '</small><h1>' + (P.dnf ? 'DNF' : p3Ord(P.pos)) + '</h1><p class="' + (P.dnf || !g ? '' : g > 0 ? 'up' : 'dn') + '">' + (P.dnf ? p3Dnf(P.car) : g > 0 ? P3_AR.up + 'Up ' + p3Pl(g, 'place') : g < 0 ? P3_AR.dn + 'Down ' + p3Pl(-g, 'place') : 'Same as the grid') + '</p>' + tvHeroBtns(wk) + '</section>';
  if (dMe) note = p3qNote('cup', 'You are the champion', c.d.left ? 'With ' + p3Pl(c.d.left, 'race') + ' to spare' : 'Won at the last race', 'gr'); else if (now && c.c && c.c.me && c.c.r === S.round) note = p3qNote('cup', 'Your team wins the title', esc(c.c.n), 'gr'); else if (now && c.d && c.d.r === S.round) note = p3qNote('cup', esc(c.d.n) + ' is champion', 'Nobody can catch him now'); else if (dt && dt.n === me().name) note = p3qNote('star', 'Driver of the day', 'The fans picked you', 'gr');
  body += '<div class="dst5x"><div><b>+' + P.pts + '</b><small>Points</small></div><div><b>+' + xp + '</b><small>XP</small></div><div><b>' + p3Ord(rk) + '</b><small>' + p3Pl(me().pts || 0, 'point') + '</small></div><div class="' + (wk.jr.mor < 0 ? 'r' : wk.jr.mor > 0 ? 'g' : '') + '"><b>' + (wk.jr.mor > 0 ? '+' : wk.jr.mor < 0 ? '−' : '') + Math.abs(wk.jr.mor) + '</b><small>Morale</small></div></div>' + note;
  if (wk.press) body += '<button class="dwe ' + (wk.press.done == null ? 'hot' : '') + '" ' + d3Set('ws|press') + '><s>' + p3I('news') + '</s><span><b>' + (wk.press.done == null ? 'The press has a question' : 'You answered the press') + '</b><small>' + esc(p3Pp(PRESS[wk.press.kind].q)) + '</small></span><u></u></button>';
  var sw = R && R.stewOn && ((R.stew || []).filter(function (e) { return e.k !== 'noaction' && e.k !== 'added'; }).length + (R.stewGrid || []).length);
  body += d3Seg([['o', 'Result'], ['p', 'Table'], ['g', 'Goals'], ['m', 'Story']].concat(sw ? [['w', 'Stewards']] : []), tab === 'w' && !sw ? 'o' : tab, 'wr');
  if (tab === 'g') {
    var e = progressionPlayer(S).evaluation, r = e && e.latest, mt = C.filter(function (x) { return x.car.di !== P.car.di && x.car.d.team === P.car.d.team; })[0], es = evaluationSummary(S), kv = [];
    if (r) kv.push(['This car should finish', r.excluded ? 'Not counted' : 'About ' + p3Ord(Math.max(1, Math.round(r.expAdj || r.snapshot.expected)))]); if (r && r.sts != null && !r.excluded) kv.push(['Your drive today', Math.round(r.sts) + ' of 100']); if (es.sts != null) kv.push(['Your season', Math.round(es.sts) + ' of 100']); if (mt) kv.push([esc(p3Last(mt.car.d)), mt.dnf ? 'Did not finish' : p3Ord(mt.pos)]); if (S.rival && S.drivers[S.rival.di]) kv.push(['Rival ' + esc(p3Last(S.drivers[S.rival.di])), S.rival.w + '–' + S.rival.l]);
    body += '<section class="qc gr1 vsc">' + d3wGoalL(wk.obj) + (kv.length ? d3Kv(kv) : '') + (wk.jr.rmsg ? '<p class="dtx">' + esc(p3Pp(wk.jr.rmsg)) + '</p>' : '') + '</section>';
  } else if (tab === 'm') {
    var L = (O.log || []).filter(function (l) { return l.imp; }).slice(-40), hd = wk.headline ? fmtR(wk.headline, { n: me().name.split(' ')[0], r: S.rival && S.drivers[S.rival.di] ? lastName(S.drivers[S.rival.di]) : '' }) : '';
    body += '<section class="qc gr1 vsc">' + (hd ? '<p class="dwn">' + esc(hd) + '</p>' : '') + (fnlPost(P) || '') + (dt ? '<p class="dwd"><s>' + p3I('star') + '</s><span>Driver of the day: <b>' + esc(dt.n) + '</b></span></p>' : '') + '<div class="rdl">' + L.map(function (l) { return '<p><b>Lap ' + l.lap + '</b><span>' + esc(p3Pp(l.t.replace(/^Engineer:\s*/, ''))) + '</span></p>'; }).join('') + '</div></section>';
  } else if (tab === 'p') body += tvTableHtml(S, wk);
  else if (tab === 'w' && sw) body += '<section class="qc gr1 vsc dws">' + d3wStew(R) + '</section>';
  else body += '<section class="qc gr1 vqt"><div class="vtw vr" data-k="dwr" data-near="1">' + C.map(function (x, j) { var f = x.car, q = x.dnf ? 0 : f.grid - x.pos; return '<button class="vln ' + (f.isP ? 'me' : '') + (x.dnf ? ' out' : '') + '"' + (f.isP ? ' data-me="1"' : '') + ' data-act="prof" data-v="d:' + f.di + '"><b>' + (x.dnf ? '' : x.pos) + '</b><i>' + p3Logo(S.teams[f.d.team], 18) + '</i><strong>' + esc(p3Last(f.d)) + '</strong><span class="' + (q > 0 ? 'up' : q < 0 ? 'dn' : '') + '">' + (q ? P3_AR[q > 0 ? 'up' : 'dn'] + Math.abs(q) : '') + '</span><em>' + (x.dnf ? 'Out' : j ? '+' + x.gap.toFixed(1) : 'Winner') + '</em><small>' + (x.pts ? '+' + x.pts : '') + '</small></button>'; }).join('') + '</div><p class="dwv">' + (O.fl.di >= 0 ? 'Fastest lap ' + esc(p3Last(S.drivers[O.fl.di])) + ' ' + lapTxt(O.fl.t) : '') + '<span>' + p3Pl(O.scCount || 0, 'safety car') + '</span></p></section>';
  if (D3.st.ws === 'press' && wk.press) sheet = d3wPress(wk.press);
  return [body, d3wFoot([['Story pack', 'data-act="sp-open" data-v="latest"'], [S.round >= seasonRounds(S) && !S.sit ? 'Season review' : 'Continue', 'r-next', 'yes']]), sheet];
}
/* what the stewards decided, and your licence */
function d3wStew(R) {
  var nm = function (di) { var d = S.drivers[di]; return d ? esc(p3Last(d)) : 'Another car'; }, row = function (t, a, b, m) { return '<p class="' + (m ? 'me' : '') + '"><i>' + t + '</i><span><b>' + a + '</b><small>' + b + '</small></span></p>'; };
  var h = (R.stewGrid || []).map(function (g) { return row('−' + g.places, nm(g.di), 'Started ' + p3Pl(g.places, 'place') + ' back. ' + esc(g.why.charAt(0).toUpperCase() + g.why.slice(1)), g.di === S.pi); }).join('') + (R.stew || []).filter(function (e) { return e.k !== 'noaction' && e.k !== 'added'; }).map(function (e) {
    var sv = (R.log || []).filter(function (x) { return x.k === 'penserve' && x.b === e.b; })[0], ad = (R.stew || []).some(function (x) { return x.k === 'added' && x.b === e.b; }), f = R.cars.filter(function (c) { return c.di === e.b; })[0];
    return row(e.k === 'grid' ? 'Grid' : e.sec + 's', nm(e.b), (e.k === 'jump' ? 'Jump start' : e.a != null ? 'Contact with ' + nm(e.a) : 'Penalty') + (e.lap ? ', lap ' + e.lap : '') + '. ' + (e.k === 'grid' ? 'Grid drop at the next race' : sv ? 'Served in the pits on lap ' + sv.lap : ad ? 'Added at the flag' : f && f.dnf ? 'Not served, he retired' : 'To be served'), e.b === S.pi); }).join('');
  var P = typeof d3Pts === 'function' ? d3Pts(S) : null, b = ''; if (P) for (var i = 0; i < STW.ban; i++) b += '<i class="' + (i < P.t ? 'o' : '') + '"></i>';
  return '<div class="dwst">' + h + '</div>' + (P ? '<div class="dwpp"><p><b>Your penalty points</b><strong>' + P.t + '<small> of ' + STW.ban + '</small></strong></p><u>' + b + '</u><small>' + STW.ban + ' in ' + STW.window + ' races is a one-race ban</small></div>' : '');
}
function fnlPost(P) { return typeof fnlPostText === 'function' && !S.sit && S.round >= seasonRounds(S) ? '<p class="dtx">' + esc(p3Pp(fnlPostText(P))) + '</p>' : ''; }
/* ---------- the view ---------- */
function d3wView(wk) {
  var t = myTeam(); p3Load(); p3Url('bg_track'); p3Style(['dlg', 'ph', 'vw', 'd3']);
  var key = wk.step + (wk.Q && wk.step === 'quali' ? wk.Q.s + (wk.q ? 'g' : '') : '') + (wk.set && wk.step === 'prac' ? wk.set.runs.length : ''); if (D3.st.wS !== key) { D3.st.wS = key; D3.st.ws = ''; if (wk.step !== 'result') D3.st.wr = 'o'; }
  if (wk.step === 'race') return d3wRace(wk, t);
  var o = wk.step === 'prac' ? d3wPrac(wk) : wk.step === 'quali' ? d3wQuali(wk) : wk.step === 'strat' ? d3wStrat(wk) : d3wResult(wk), s = D3.st.ws, f = d3wFocus();
  return '<div class="ph vw d3 dwk v-' + wk.step + '" style="' + p3Vars(t) + '">' + d3wTop(wk) + '<main class="qm kpp">' + o[0] + '</main>' + o[1] + (s === 'menu' ? d3wMenu(wk) : s === 'goal' && wk.step !== 'result' ? d3wGoals(wk) : s === 'foc' && f ? d3wFocS(f) : o[2]) + '</div>';
}
/* ---------- the live race: built once, then painted piece by piece ---------- */
function d3wA(v) { return 'data-act="d3-ws" data-v="' + v + '"'; }
function d3wMap(R) {   /* the circuit stands up to fill a phone */
  var P = p3Line(R.ci), b = P.box(20).split(' ').map(Number), up = b[2] > b[3] * 1.05, vb = up ? [-(b[1] + b[3]), b[0] - 14, b[3], b[2] + 14] : [b[0], b[1] - 14, b[2], b[3] + 14], rot = up ? '<g transform="rotate(-90)">' : '<g>';
  var dots = R.cars.slice().sort(function (a, c) { return (a.isP ? 1 : 0) - (c.isP ? 1 : 0); }).map(function (f) {
    var n = mwrCode(f), w = n.length * 8.4 + 9, rv = S.rival && f.di === S.rival.di;
    return '<g class="dot' + (f.isP ? ' me' : rv ? ' riv' : '') + '" id="dwc' + f.di + '"><circle r="' + (f.isP ? 9.4 : 6) + '" fill="' + f.t.color + '"/>' + rot + '<text y="2.6" fill="' + (p3Ink(f.t.color) === f.t.color ? '#fff' : '#12162a') + '"></text>' + (f.isP ? '<g class="tag me" transform="translate(0 -18)"><rect x="' + (-w / 2) + '" y="-9" width="' + w + '" height="16" rx="4"/><text y="3.2">' + n + '</text></g>' : '') + '</g></g>'; }).join('');
  return '<svg class="mp" viewBox="' + vb.join(' ') + '" role="img" aria-label="Where every car is on the track"><g' + (up ? ' transform="rotate(90)"' : '') + '><path class="m1" d="' + P.d + '"/><path class="m2" d="' + P.d + '"/>' + R.zones.map(function (q) { return '<path class="zn" d="' + p3Seg(P, q.at - 0.022, q.at + 0.012) + '"/>'; }).join('') + '<path class="wsh" d="' + P.d + '"/><circle class="sf" cx="' + P.L[0][0] + '" cy="' + P.L[0][1] + '" r="4"/><g id="dwsc" class="dsc" style="display:none"><circle r="8"/>' + rot + '<text y="3">SC</text></g></g>' + dots + '</g></svg>';
}
/* the steering wheel: rubber grips, carbon plate, buttons; the live pieces sit on top as HTML */
function d3wWheelSvg() {
  return '<svg class="dwb" viewBox="0 0 390 212" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="dwb1" x1="0" x2="1"><stop offset="0" stop-color="#14161d"/><stop offset=".55" stop-color="#343947"/><stop offset="1" stop-color="#1b1e27"/></linearGradient><linearGradient id="dwb2" x1="0" x2="1"><stop offset="0" stop-color="#1b1e27"/><stop offset=".45" stop-color="#343947"/><stop offset="1" stop-color="#14161d"/></linearGradient><linearGradient id="dwb3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a4052"/><stop offset=".12" stop-color="#272b38"/><stop offset="1" stop-color="#171a23"/></linearGradient><pattern id="dwb4" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M0 0h3.500v3.500H0zM3.500 3.500H7V7H3.500z" fill="#fff" opacity=".045"/></pattern></defs>' +
    '<path d="M4 58Q2 14 40 8L84 6v176l-30 24Q12 214 6 160z" fill="url(#dwb1)"/><path d="M386 58Q388 14 350 8l-44-2v176l30 24q42 8 48-46z" fill="url(#dwb2)"/><path d="M9 72h34M8 84h34M8 96h34M8 108h34M8 120h34M9 132h34M10 144h34M381 72h-34M382 84h-34M382 96h-34M382 108h-34M382 120h-34M381 132h-34M380 144h-34" stroke="#000" stroke-width="2.500" opacity=".35"/>' +
    '<path id="dwpl" d="M52 26Q54 2 82 2h226q28 0 30 24l6 116q0 34-28 46l-36 20q-14 6-28 0l-30-8h-54l-30 8q-14 6-28 0l-36-20q-28-12-28-46z" fill="url(#dwb3)"/><path d="M52 26Q54 2 82 2h226q28 0 30 24l6 116q0 34-28 46l-36 20q-14 6-28 0l-30-8h-54l-30 8q-14 6-28 0l-36-20q-28-12-28-46z" fill="url(#dwb4)" stroke="#0009" stroke-width="1.500"/><path d="M53 30Q54 5 82 5h226q27 0 29 25" fill="none" stroke="#fff" stroke-width="1.500" opacity=".28"/><path d="M50 128l-3 14q2 30 28 42l12 6M340 128l3 14q-2 30-28 42l-12 6" fill="none" stroke="var(--tc)" stroke-width="4.500" stroke-linecap="round"/></svg>';
}
function d3wRace(wk, t) {
  var R = wk.R, B = function (id, c) { return '<div id="d3v-' + id + '"' + (c ? ' class="' + c + '"' : ' style="display:contents"') + '></div>'; };
  UI.phone = isPhone(); UI.rtab = 'trek'; D3W.k = {}; D3W.sw = 0; if (RUN) RUN.sig = '';
  if (D3W.R !== R) { D3W.R = R; D3W.sh = ''; D3W.was = false; D3W.ns = R.p.stops; D3W.st = [{ c: R.p.comp, from: R.p.stops ? Math.floor(R.p.s) : 0 }]; }
  setTimeout(function () { if (RUN && UI.wk && UI.wk.R === RUN.R && document.getElementById('d3v')) { drawCars(RUN.R, 1); paintPanels(true); } }, 0);
  return '<div class="ph vw vrc d3 dwk dwx ' + (p3Dark() ? 'dk' : 'li') + '" id="d3v" style="' + p3Vars(t) + '"><header class="vrt">' + B('lap', 'vlp') + '<button class="vfw" ' + d3wA('wx') + '>' + B('fw') + '</button><button class="phm" ' + d3wA('menu') + ' aria-label="Menu"><svg viewBox="0 0 24 24" fill="none"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button></header>' + B('tk', 'vtk') +
    '<main class="vmx"><section class="vto"><button class="vgp" data-act="d3-gap">' + B('gp') + '</button><div class="vtr" id="d3v-tw"></div></section><section class="vmp">' + d3wMap(R) + '<button class="vrd" ' + d3wA('rad') + ' aria-label="Team radio">' + B('rad') + '</button>' + B('al') + B('spd', 'vsd') + '</section></main>' +
    '<section class="dwt"><div class="stp5" id="d3v-st"><i class="ln3"></i></div><div id="cap" class="cap"></div><div id="d3v-tv" class="tvb" aria-live="polite"></div>' + B('ln') + '</section>' +
    '<section class="dwc1"><div class="dwi">' + d3wWheelSvg() + '<div class="leds" id="d3v-led" aria-hidden="true"></div><div class="scr" id="d3v-scr"></div>' +
    '<button class="rb rbo" data-act="r-atk" id="d3v-otb">' + B('ot') + '</button><button class="rb rbb" data-act="r-pitm" id="d3v-bxb">' + B('bx') + '</button><button class="dls" ' + d3wA('car') + ' aria-label="Tyres, battery and fuel">' + B('dl') + '</button></div></section>' +
    '<div id="d3v-cb" class="vcall"></div><div id="d3v-ov" class="vov"></div></div>';
}
function d3wX(R) {   /* the race forecast: how wet the coming laps may be */
  var m = raceWeatherState(R), f = null, l, lp = Math.max(1, Math.min(R.L, R.lap)); if (m.band && (m.phase === 'rain' || m.phase === 'incoming')) { f = []; for (l = 0; l <= R.L + 1; l++) f.push(l > m.band[0] && l <= Math.ceil(m.band[1]) ? Math.max(0.25, R.w.int * 0.7) : 0); }
  if (R.wet > 0.02) { f = f || []; for (l = lp; l <= Math.min(R.L, lp + 1); l++) f[l] = Math.max(f[l] || 0, R.wet); }
  return { m: m, f: f };
}
function d3wIco(m) { return m.phase === 'dry' ? p3I('sun') : p3Cloud('#a9b4c9', '#8d99b3', m.phase === 'rain' ? 3 : m.phase === 'incoming' ? 2 : 0, m.phase !== 'rain'); }
function d3wTower(R, G) {
  var md = D3.st.gap || 'int';
  return G.map(function (x, j) {
    var f = x.f, c = f.isP ? 'me' : S.rival && f.di === S.rival.di ? 'riv' : ''; if (f.dnf) return '<div class="tw ot"><b></b><i>' + p3Logo(f.t, 16) + '</i><strong>' + mwrCode(f) + '</strong><em>Out</em><s></s></div>';
    var ga = f.hold > 0 && !f.fin ? '<u>Pit</u>' : md === 'st' ? p3Pl(f.stops, 'stop') : j === 0 ? 'Leader' : G[0].f.s < 0.15 ? '–' : x.g - (md === 'lead' ? 0 : G[j - 1].g) >= 80 && !f.fin ? '+1 lap' : '+' + (md === 'lead' ? x.g : x.g - G[j - 1].g).toFixed(1);
    return '<div class="tw ' + c + '"><b>' + (j + 1) + '</b><i>' + p3Logo(f.t, 16) + '</i><strong>' + mwrCode(f) + '</strong><em>' + ga + '</em>' + p3Ty(f.comp, tyreHealth(f, R)) + '</div>';
  }).join('');
}
function d3wScr(R, G, j, bst) {
  var p = R.p, a = G[j - 1], b = G[j + 1], alt = raceAlert(R); if (b && b.f.dnf) b = null;
  var st = R.sc ? R.sc === 'SC' ? 'Safety car' : 'Virtual SC' : p.hold > 0 ? 'In the pits' : p.pitReq && p.pitOk ? 'Box this lap' : p.atk > 0 ? 'Overtake on' : alt ? alt.pit ? 'Check tyres' : alt.key === 'push' ? 'Tyres hot' : alt.key === 'fuelMode' ? 'Save fuel' : 'Battery low' : a && G[j].g - a.g < 1 ? 'Attack' : b && b.g - G[j].g < 0.6 ? 'Defend' : 'Clear road', cl = R.sc ? 'y' : p.pitReq && p.pitOk ? 'b' : p.atk > 0 ? 'v' : alt ? 'r' : '';
  var ln = function (x, k, v) { return x && G[0].f.s > 0.15 ? '<p class="' + k + '">' + P3_AR[k] + '<span>' + esc(p3Last(x.f.d)) + '</span><b>' + (v < 90 ? v.toFixed(1) : '1 lap') + '</b>' + p3Ty(x.f.comp, tyreHealth(x.f, R)) + '</p>' : '<p class="n">' + (k === 'up' ? 'Nobody ahead' : 'Nobody behind') + '</p>'; };
  return '<div class="ps"><b>' + (j + 1) + '<sup>' + p3Ord(j + 1).replace(/^\d+/, '') + '</sup></b><small class="' + cl + '">' + st + '</small></div><div class="gs">' + ln(a, 'up', a ? G[j].g - a.g : 0) + ln(b, 'dn', b ? b.g - G[j].g : 0) + '</div><u class="en"><i style="width:' + Math.round(clamp(p.en || 0, 0, 1) * 100) + '%"></i></u>';
}
function d3wAlT(R, al) { return al.key === 'fuelMode' ? 'Not enough fuel' : al.key === 'push' ? 'Tyres too hot' : al.key ? 'Battery low' : R.wet > 0.28 ? SLICK[R.p.comp] ? 'Slicks on a wet track' : 'Wrong tyres for this rain' : 'Tyres worn out'; }
function d3wDials(R) {
  var p = R.p, hp = tyreHealth(p, R), n = mwfLeft(R, p), en = clamp(p.en || 0, 0, 1), fm = fuelMargin(R, p), tk = clamp(p.fuel / (R.L * raceDistance(R) * P2.fuel0), 0, 1), al = raceAlert(R), k = al && (al.key || (al.pit ? 'push' : ''));
  var d = function (key, v, c, a, b, i) { var m = P3_MD[i], own = !!(p.bot && p.bot[key] != null), C = 2 * Math.PI * 19; return '<span class="dl ' + (own ? 'own' : '') + (k === key ? ' al' : '') + '"><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="23" fill="#0a0c12"/><circle cx="24" cy="24" r="19" fill="none" stroke="#ffffff24" stroke-width="5"/><circle cx="24" cy="24" r="19" fill="none" stroke="' + c + '" stroke-width="5" stroke-linecap="round" stroke-dasharray="' + (C * v).toFixed(0) + ' 200" transform="rotate(-90 24 24)"/></svg><b>' + a + '</b><span><strong>' + b + '</strong><em>' + (own ? m[2][raceMode(p, key)] : 'Auto') + '</em></span></span>'; };
  return d('push', hp, hp > 0.45 ? '#34d18c' : hp > 0.25 ? '#ffc93c' : '#ff5a4f', p3Ty(p.comp), n < 1 ? 'Worn' : p3Pl(n, 'lap'), 0) + d('energyMode', en, '#9b7bff', Math.round(en * 100), 'Battery', 1) + d('fuelMode', tk, fm < 0 ? '#ff5a4f' : '#56a8ff', (fm < 0 ? '−' : '+') + Math.abs(fm).toFixed(1), 'Fuel', 2);
}
function d3wLine(R) {   /* the stints so far, now, and the plan */
  var p = R.p, L = R.L, now = p.fin ? L : p.dnf ? Math.max(0, p.dnfS || 0) : clamp(p.s, 0, L), st = D3W.st || [{ c: p.comp, from: 0 }], pl = p.fin || p.dnf ? [] : p.pitReq ? [{ lap: Math.ceil(now), comp: p.pitReq }] : p.plan.filter(function (s) { return s.lap >= now; }), h = '';
  var seg = function (c, a, b, k) { if (b - a > 0.05) h += '<i class="' + c + ' ' + k + '" style="flex:' + (b - a).toFixed(2) + ';--cc:' + P3_CC[c] + '"><b>' + (b - a >= L * 0.09 ? Math.round(b - a) : '') + '</b></i>'; };
  st.forEach(function (s, i) { var e = i + 1 < st.length ? st[i + 1].from : pl.length ? pl[0].lap : L; seg(s.c, s.from, e, i + 1 < st.length ? 'p' : ''); }); pl.forEach(function (s, i) { seg(s.comp, s.lap, i + 1 < pl.length ? pl[i + 1].lap : L, 'f'); });
  return '<div class="tli">' + h + '<u style="left:' + (now / L * 100).toFixed(1) + '%"></u></div>';
}
/* ---------- sheets over the race ---------- */
function d3wPit(R, G) {
  var p = R.p, rem = Math.max(1, R.L - p.lap + 1), q = p.pitReq && p.pitOk, pick = q ? p.pitReq : chooseComp(p, R, rem), sel = UI.pitDraft && UI.pitDraft.run === RUN ? UI.pitDraft.comp : null, left = Math.max(1, R.L - p.lap), af = p3rAfter(R, G, p), x = 'data-act="r-pitm"', wet = R.wet > 0.1, mand = mandOf(p);
  var opt = q ? '' : '<div class="tps">' + ['S', 'M', 'H', 'I', 'W'].map(function (k) {
    var has = typeof qlHas !== 'function' || qlHas(R, p, k), n = Math.round(mwfLaps(R, p, k)), sl = !!SLICK[k], s = R.ty && p.sets && p.sets[k], cl = !has ? 'no' : sl ? wet ? 'sht' : n >= left ? 'lst' : 'sht' : wet ? '' : 'no';
    return '<button class="tpo ' + cl + (k === sel ? ' pkd' : '') + '" data-act="r-pit" data-v="' + k + '" aria-pressed="' + (k === sel) + '"' + (has ? '' : ' disabled') + '>' + p3Ty(k, 1, 'xl') + '<b>' + P3_CN[k] + '</b><small>' + (!has ? 'None left' : sl ? wet ? 'Too wet' : n >= left ? 'To the flag' : n + ' laps' : k === 'I' ? 'Damp' : 'Heavy rain') + '</small><em>' + (sl && s && has ? s.n ? s.n + ' new' : 'Used' : '') + '</em>' + (k === pick ? '<span>Engineer</span>' : '') + '</button>'; }).join('') + '</div>';
  return '<div class="qov"><i class="qbk1" ' + x + '></i><div class="qsh" role="dialog" aria-modal="true" aria-labelledby="dw-pt"><button class="qhn" ' + x + ' aria-label="Close"></button><div class="qsb"><div class="qst"><s>' + p3Ty(p.comp, tyreHealth(p, R), 'bg') + '</s><span><b id="dw-pt">' + (q ? 'Stopping this lap' : 'Pit stop') + '</b><small>' + (q ? P3_CN[p.pitReq] + ' tyres are ready' : 'The race waits for you') + '</small></span><button class="qx" id="rx-pit-close" ' + x + ' aria-label="Close pit menu"></button></div>' + opt +
    '<div class="dqt"><p><b>' + pitEst(p, R).toFixed(0) + 's</b><small>' + (R.sc ? 'Cheaper now' : 'A stop costs') + '</small></p><p><b>' + p3Ord(af.p) + '</b><small>You come out</small></p><p><b>' + left + '</b><small>Laps after it</small></p></div>' + (mand ? '<p class="dtx">You still have to use a second kind of dry tyre.</p>' : '') + (!q && S.settings.mini && !RUN.fast ? '<p class="dtx">The pit stop game starts when you reach the pits.</p>' : '') + '</div><div class="qft">' + (q ? '<button class="qgo dk" data-act="r-pitx">Cancel the stop</button>' : '<button class="qgo" data-act="r-pit-confirm"' + (sel ? '' : ' disabled') + '>' + (sel ? 'Box for ' + p3rCmp(sel) : 'Pick your tyres') + '</button>') + '</div></div></div>';
}
function d3wSh(k, R, G) {
  var wk = UI.wk, back = function (h) { return h.split(d3Set('ws|')).join(d3wA('')); };
  if (k === 'car') return back(d3wHead(p3I('wheel'), 'Car settings', 'The race waits for you', d3wModes(R, 'r') + '<h4>Race plan</h4>' + d3wLine(R) + '<p class="dtx">' + esc(d3wPlanT(R)) + '</p>', '', '<button class="qgo dk" ' + d3wA('') + '>Back to the race</button>'));
  if (k === 'wx') { var m = raceWeatherState(R), wt = Math.round(R.wet * 100); return back(d3wHead(d3wIco(m), m.title, 'Track ' + wt + '% wet', '<div class="wxg"><p><span style="flex:25">Slicks</span><span style="flex:43">Inters</span><span style="flex:32">Wets</span></p><div><i style="left:' + clamp(wt, 0, 99) + '%"></i></div></div><p class="dtx">' + esc(m.summary) + '</p>', '', R.done || R.p.fin || R.p.dnf ? '' : '<button class="qgo dk" data-act="d3-wpit">Pit options</button>')); }
  if (k === 'rad') return back(d3wSheet('Team radio', '<div class="rdl">' + ((R.radio || []).slice(-40).reverse().map(function (l) { return '<p><b>Lap ' + l.lap + '</b><span>' + esc(p3Pp(l.t.replace(/^Engineer:\s*/, ''))) + '</span></p>'; }).join('') || '<p><span>Nothing yet.</span></p>') + '</div>', 'vfull'));
  if (k === 'goal') return back(d3wGoals(wk));
  return back(d3wHead(p3Logo(myTeam(), 46), esc(p3Gp(wk.c.name)), 'The race waits for you', d3wRow(p3I('target'), 'Goals for this race', wk.obj.length + ' from the team', d3wA('goal')) + d3wRow(p3I('horn'), 'Team radio', 'Everything said so far', d3wA('rad')) + d3wSw('Highlights only', 'Skips to the passes, stops and crashes', 'r-highlights', RUN.highlights) + d3wOpts() + d3wSw('Dark screen', 'For the race only', 'd3-dark', p3Dark()) + d3wRow(P3_BOX, 'Leave the race', 'It is settled without you', 'data-act="wk-quit"')));
}
function d3wPlanT(R) { var p = R.p; if (p.pitReq && p.pitOk) return 'You stop this lap for ' + p3rCmp(p.pitReq) + '.'; var L = p.plan.filter(function (s) { return s.lap >= p.lap; }); return L.length ? 'Next stop: lap ' + L[0].lap + ' for ' + p3rCmp(L[0].comp) + '.' + (L[1] ? ' Then lap ' + L[1].lap + ' for ' + p3rCmp(L[1].comp) + '.' : '') : SLICK[p.comp] && R.wet < 0.1 ? 'No more stops planned.' : 'Your engineer calls you in when the track changes.'; }
function d3wEnd(R, G, j) {   /* the flag, or the end of your race */
  var p = R.p, card = function (a, b, act, t, c) { return '<div class="dwz ' + (c || '') + '"><i>' + helmetSVG(me(), 104) + '</i><span><b>' + a + '</b><small>' + b + '</small></span><button class="yes" data-act="' + act + '">' + t + '</button></div>'; };
  if (R.done) { var ps = p.pos || j + 1, g = p.grid - ps; return card(p.dnf ? 'You are out' : ps === 1 ? 'You win!' : 'You finish ' + p3Ord(ps), p.dnf ? p3Dnf(p) : ps <= 3 ? 'On the podium' : g > 0 ? 'Up ' + p3Pl(g, 'place') + ' from the grid' : g < 0 ? 'Down ' + p3Pl(-g, 'place') + ' from the grid' : 'Same as the grid', 'r-done', 'See the result', p.dnf ? 'bad' : 'chq'); }
  if (RUN.auto && RUN.fast && !RUN.pause) return '';
  if (p.dnf) return card('You are out', p3Dnf(p), 'r-ff', 'Go to the finish', 'bad');
  if (p.fin) return card('You cross the line ' + p3Ord(j + 1), 'The others are still racing', 'r-ff', 'Go to the finish', 'chq');
  return '';
}
/* ---------- the painter ---------- */
/* two cars side by side: the one closer to you keeps its name and gap */
function d3wNames(box, p) {
  var w = D3W.sw || (D3W.sw = box.clientWidth) || 316, L = [].slice.call(box.querySelectorAll('.cr')).map(function (e) { var b = e.querySelector('b'); return { e: e, x: parseFloat(e.style.left) / 100 * w, h: b ? b.textContent.length * 3.4 + 3 : 0, me: +e.dataset.c === p.di }; }), me = L.filter(function (c) { return c.me; })[0], done = [];
  L.sort(function (a, b) { return me ? Math.abs(a.x - me.x) - Math.abs(b.x - me.x) : a.x - b.x; }).forEach(function (c) { var hit = !c.me && done.some(function (d) { return Math.abs(d.x - c.x) < d.h + c.h; }); if (c.e.classList.contains('nmx') !== hit) c.e.classList.toggle('nmx', hit); if (!hit && !c.me) done.push(c); });
}
function d3wPaint(R, force) {
  var k = D3W.k, p = R.p, el = function (id) { return document.getElementById(id); }, put = function (id, key, fn) { if (k[id] === key) return; var e = el('d3v-' + id); if (!e) return; k[id] = key; e.innerHTML = fn ? fn() : key; };
  if (p.stops !== D3W.ns) { D3W.ns = p.stops; if (D3W.st) D3W.st.push({ c: p.comp, from: Math.floor(p.s) }); }
  if (R.done || p.fin || p.dnf || document.querySelector('#modal [data-act="pc-yes"]')) UI.pitOpen = false;
  var G = p3rGaps(R), j = G.map(function (x) { return x.f; }).indexOf(p), X = d3wX(R), m = X.m, lp = R.done ? R.L : Math.max(1, Math.min(R.L, R.lap)), root = el('d3v'), out = p.fin || p.dnf || R.done, bst = raceBoost(R), al = out ? null : raceAlert(R);
  [['rwt', R.wet > 0.12], ['sco', !!R.sc && !R.done], ['askd', out]].forEach(function (c) { root.classList.toggle(c[0], c[1]); });
  put('lap', '<small>Lap</small><b>' + lp + '</b><em>/' + R.L + '</em>'); put('tk', p3rTicks(R, { f: X.f }));
  put('fw', '<i class="' + (R.done ? 'fin' : R.sc ? 'sc' : '') + '">' + (R.done ? 'Race over' : R.sc === 'SC' ? 'Safety car' : R.sc ? 'Virtual SC' : 'Green flag') + '</i><s>' + d3wIco(m) + '</s><b>' + (m.phase === 'dry' ? 'Dry' : m.phase === 'rain' ? 'Raining' : m.phase === 'drying' ? 'Drying' : 'Rain soon') + (p.penQ > 0 && !p.dnf ? '<small class="r">' + p.penQ + 's penalty to serve</small>' : p.pen ? '<small class="r">+' + p.pen + 's penalty</small>' : '') + '</b>');
  put('spd', R.done || RUN.auto && RUN.fast ? '' : '<button class="pp" data-act="' + (RUN.pause ? 'r-go' : 'r-pause') + '" aria-label="' + (RUN.pause ? 'Go' : 'Pause') + '">' + P3_SVG[RUN.pause ? 'play' : 'pause'] + '</button>' + [1, 2, 4].map(function (v) { return '<button class="' + (RUN.spd === v && !RUN.fast ? 'on' : '') + '" data-act="r-spd" data-v="' + v + '">' + v + '×</button>'; }).join('') + '<button class="' + (RUN.fast ? 'on' : '') + '" data-act="r-fast">' + (RUN.highlights ? 'High.' : 'Max') + '</button>');
  put('gp', { int: 'Gap ahead', lead: 'To leader', st: 'Stops' }[D3.st.gap || 'int'] + '<u></u>'); put('tw', d3wTower(R, G));
  G.forEach(function (x, i) { var e = el('dwc' + x.f.di), q = e && e.querySelector('text'); if (q && q.textContent !== String(i + 1)) q.textContent = i + 1; });
  if (k.pos !== j) { k.pos = j; var tw = el('d3v-tw'), row = tw && tw.children[j]; if (row && tw.scrollHeight > tw.clientHeight + 2) tw.scrollTop = row.offsetTop - tw.offsetTop - tw.clientHeight * 0.45; }
  var r1 = (R.radio || []).filter(function (x) { return x.k !== 'i'; }).slice(-1)[0]; put('rad', r1 ? '<p><s>' + p3I(r1.k === 'sc' ? 'yflag' : r1.k === 'w' ? 'rain' : 'headset') + '</s><span>' + esc(p3Pp(r1.t.replace(/^Engineer:\s*/, ''))) + '</span></p>' : '<p><s>' + p3I('headset') + '</s><span>Red lights. Focus.</span></p>');
  put('al', al ? '<button class="dal ' + (al.cls === 'danger' ? 'x' : '') + '" ' + (al.pit ? 'data-act="r-pitm"' : 'data-act="r-mode" data-k="' + al.key + '" data-v="' + al.value + '"') + '><b>' + d3wAlT(R, al) + '</b><span>' + (al.pit ? 'Pit options' : { push: 'Save the tyres', fuelMode: 'Save fuel', energyMode: 'Charge it' }[al.key]) + '</span></button>' : '');
  p3rStrip(el('d3v-st'), G, p); d3wNames(el('d3v-st'), p); el('d3v-st').classList.toggle('empt', out || G[0].f.s < 0.15); put('ln', d3wLine(R));
  if (!out) {
    var a = G[j - 1], gap = a ? G[j].g - a.g : 99, lit = R.sc ? 15 : G[0].f.s < 0.15 ? 0 : clamp(Math.round((2.5 - gap) / 2.5 * 15), 0, 15), h = ''; for (var i = 0; i < 15; i++) h += '<i class="' + (i < 5 ? 'a' : i < 10 ? 'b' : 'c') + (i < lit ? ' o' : '') + '"></i>'; put('led', h);
    put('scr', d3wScr(R, G, j, bst)); put('dl', d3wDials(R));
    var ot = p.atk > 0 ? ['Go!', Math.ceil(p.atk) + 's'] : R.sc ? ['Overtake', 'Not now'] : p.lap < 2 ? ['Overtake', 'From lap 2'] : p.atkCd > 0 ? ['Overtake', Math.ceil(p.atkCd) + 's'] : p.en < 0.2 ? ['Overtake', 'Low battery'] : ['Overtake', p.hold > 0 ? 'In the pits' : 'Ready'], can = canBoost(R, p), ob = el('d3v-otb'), bb = el('d3v-bxb'), q = p.pitReq && p.pitOk;
    put('ot', '<b>' + ot[0] + '</b><small>' + ot[1] + '</small>'); ob.disabled = !can; ob.className = 'rb rbo' + (p.atk > 0 ? ' on' : can ? ' rgo1' : '');
    put('bx', '<b>Box</b><small>' + (p.hold > 0 ? 'In the pits' : q ? P3_CN[p.pitReq] + ' now' : R.sc ? 'Cheap now' : 'Pit stop') + '</small>'); bb.disabled = p.hold > 0; bb.className = 'rb rbb' + (q ? ' on' : R.sc || tyreHealth(p, R) < 0.2 ? ' hot' : '');
  }
  put('cb', d3wEnd(R, G, j));
  var sk = R.done ? '' : UI.pitOpen ? 'pit' : D3W.sh, sh = !sk ? '' : sk === 'pit' ? d3wPit(R, G) : d3wSh(sk, R, G);
  if (k.ov !== sh) { var ob2 = el('d3v-ov'), sb = ob2.querySelector('.qsb'), tp = sb && k.ovk === sk ? sb.scrollTop : 0; ob2.innerHTML = sh; ob2.classList.toggle('still', k.ovk === sk); k.ov = sh; k.ovk = sk; if (tp) ob2.querySelector('.qsb').scrollTop = tp; }
}
function d3wDraw(R, al) {
  var T = D3W.T && D3W.T.ci === R.ci ? D3W.T : (D3W.T = Object.assign({ ci: R.ci }, buildTrack(R.ci)));
  R.cars.forEach(function (f) {
    var g = document.getElementById('dwc' + f.di); if (!g) return; if (f.dnf || f.fin && !f.isP) { if (g.style.display !== 'none') g.style.display = 'none'; return; }
    var s = sAt(R, f, al), a = posAt(T, s - Math.floor(s)); g.setAttribute('transform', 'translate(' + a[0].toFixed(1) + ' ' + a[1].toFixed(1) + ')'); var pit = f.hold > 0 && !f.fin; if (g._p !== pit) { g._p = pit; g.classList.toggle('pit', pit); }
  });
  var sc = document.getElementById('dwsc'), ld = R.sc === 'SC' && typeof scLeader === 'function' ? scLeader(R) : null, on = !!(ld && scQueued(R, ld)); if (sc) { sc.style.display = on ? '' : 'none'; if (on) { var x = sAt(R, ld, al) + 0.014, b = posAt(T, x - Math.floor(x)); sc.setAttribute('transform', 'translate(' + b[0].toFixed(1) + ' ' + b[1].toFixed(1) + ')'); } }
}
/* ---------- wiring ---------- */
(function () {
  if (typeof vWk !== 'function' || typeof A === 'undefined') return;
  var v0 = vWk; vWk = function () {
    var wk = UI.wk; if (!d3wOn() || wk.step === 'race' && !wk.R) return v0.apply(this, arguments);
    /* the old page runs when a step opens: it prepares the setup, the session, the plans, the headline */
    if (wk.step !== 'race') { var need = !D3W.wk || D3W.wk !== wk || D3W.stp !== wk.step, h; if (need) { h = v0.apply(this, arguments); D3W.wk = wk; D3W.stp = wk.step; } }
    try { return d3wView(wk); } catch (e) { p3Fail('driver weekend ' + wk.step, e); return wk.step === 'race' || !h ? v0.apply(this, arguments) : h; }
  };
  /* a list opens at your car */
  var r0 = render; render = function () { var had = document.querySelector('.dwk .vtw[data-near]'), key = had && had.dataset.k, tp = had && had.scrollTop, out = r0.apply(this, arguments), e = document.querySelector('.dwk .vtw[data-near]'), m = e && e.querySelector('[data-me]'); if (e && e.dataset.k === key) e.scrollTop = tp; else if (m && m.offsetTop > e.clientHeight - 60) e.scrollTop = m.offsetTop - e.clientHeight * 0.45; return out; };
  var p0 = paintPanels; paintPanels = function (force) {
    if (!d3wRc()) return p0.apply(this, arguments); var now = performance.now(); if (!force && now - RUN.tSig < 250) return; RUN.tSig = now;
    try { d3wPaint(RUN.R, force); } catch (e) { p3Fail('driver race', e); }
  };
  var c0 = drawCars; drawCars = function (R, al) { c0.apply(this, arguments); if (document.getElementById('d3v')) d3wDraw(R, al); };
  /* a sheet stops the race and lets it go again */
  var shut = function () { D3W.sh = ''; if (D3W.was) { D3W.was = false; if (RUN && !RUN.R.done && RUN.pause) { RUN.pause = false; if (!RUN.wait) { resume(); return; } } } paintPanels(true); };
  var open = function (k) { if (!D3W.sh && RUN && !RUN.pause) { D3W.was = true; stopRace(); } D3W.sh = k; paintPanels(true); };
  A['d3-ws'] = function (d) { if (!d3wRc()) return; if (UI.pitOpen) A['r-pitm'](); if (d.v && !(RUN.R.done && d.v === 'car')) open(d.v); else shut(); };
  A['d3-wpit'] = function () { shut(); if (!UI.pitOpen) A['r-pitm'](); };
  A['d3-gap'] = function () { var g = D3.st.gap || 'int'; D3.st.gap = g === 'int' ? 'lead' : g === 'lead' ? 'st' : 'int'; paintPanels(true); };
  A['d3-dark'] = function () { P3.dk = !p3Dark(); try { localStorage.setItem('gtg-race-dark', P3.dk ? '1' : '0'); } catch (e) { } var r = document.getElementById('d3v'); if (r) { r.classList.toggle('dk', P3.dk); r.classList.toggle('li', !P3.dk); } paintPanels(true); };
  [['r-control', 'car'], ['r-weather', 'wx']].forEach(function (x) { var a0 = A[x[0]]; A[x[0]] = function () { return d3wRc() ? open(x[1]) : a0.apply(this, arguments); }; });
  /* the engineer calls you in: his message and the times are the old card's, in the new clothes */
  var pc0 = pitCard; pitCard = function (R, p) {
    var o = pc0.apply(this, arguments), box = document.querySelector('#modal .mbox'); if (!d3wRc() || !box) return o;
    try {
      var best = {}; [].forEach.call(box.querySelectorAll('.opt'), function (b) { var a = b.dataset.act, m = /(\+[\d.]+s vs best|Best estimate)/.exec(b.textContent); best[a === 'pc-no' ? 'no' : a === 'pc-yes' ? p.pitReq : b.dataset.v] = m ? m[1] === 'Best estimate' ? 'Fastest' : m[1].replace(' vs best', '') : ''; });
      var n = mwfLeft(R, p), ah = nearAhead(R, p), T = { sc: ['Safety car, a cheap stop', 'A stop costs ' + pitEst(p, R).toFixed(0) + ' seconds now, not ' + pitNorm(p, R).toFixed(0) + '.'], 'sc+cuaca': ['A cheap stop, and new weather', 'Change tyres while the race is slow.'], cuaca: ['The track has changed', P3_CN[p.pitReq] + (p.pitReq === 'W' ? ' tyres are' : 's are') + ' faster from here.'], undercut: ['Stop early and jump him', ah ? esc(p3Last(ah.d)) + ' is close ahead. Fresh tyres can get you past.' : 'Fresh tyres can win a place.'] }[p.why] || ['Time for your stop', n < 1 ? 'Your tyres are worn out.' : 'Your ' + p3rCmp(p.comp) + ' have ' + p3Pl(n, 'lap') + ' left.'];
      var bt = function (act, v, ic, a, b, d, c) { return '<button class="dwb1 ' + (c || '') + '" data-act="' + act + '"' + (v ? ' data-v="' + v + '"' : '') + '><s>' + ic + '</s><span><b>' + a + '</b><small>' + b + '</small></span><em class="' + (d === 'Fastest' ? 'g' : '') + '">' + (d || '') + '</em></button>'; }, L = ['S', 'M', 'H', 'I', 'W'].filter(function (k) { return best[k] != null && k !== p.pitReq; }), left = Math.max(1, R.L - p.lap), ls = function (k) { var x = Math.round(mwfLaps(R, p, k)); return SLICK[k] ? x >= left ? 'Lasts to the flag' : 'Lasts ' + x + ' of ' + left + ' laps' : k === 'I' ? 'Damp track' : 'Heavy rain'; };
      box.classList.add('p3b', 'd3b'); box.setAttribute('style', p3Vars(myTeam())); box.innerHTML = '<div class="dwe1"><s>' + p3I(p.why && p.why.indexOf('sc') === 0 ? 'yflag' : p.why === 'cuaca' ? 'rain' : 'headset') + '</s><span><small>Engineer, lap ' + p.lap + '</small><h2 id="active-dialog-title">' + T[0] + '</h2><p>' + T[1] + (mandOf(p) ? ' You still need a second kind of dry tyre.' : '') + '</p></span></div>' +
        bt('pc-yes', '', p3Ty(p.pitReq), 'Box for ' + p3rCmp(p.pitReq), ls(p.pitReq), best[p.pitReq], 'yes1') + L.map(function (k) { return bt('pc-alt', k, p3Ty(k), P3_CN[k] + (k === 'W' ? ' tyres' : 's') + ' instead', ls(k), best[k]); }).join('') + bt('pc-no', '', p3I('lap'), 'Stay out', 'He asks again in 2 laps', best.no);
    } catch (e) { p3Fail('pit call', e); }
    return o;
  };
  /* every other dialog of the driver's career in the light clothes the manager has; the mini games keep their own */
  var s0 = showModal; showModal = function () { var o = s0.apply(this, arguments); try { var b = document.querySelector('.ph.d3') && !UI.mgStrip && document.querySelector('#modal .mbox'); if (b && !b.querySelector('.mx41,[data-tap],.track,.lights,.big')) { b.classList.add('p3b', 'd3b'); b.setAttribute('style', p3Vars(myTeam())); } } catch (e) { } return o; };
  if (typeof document === 'undefined') return;
  /* the setup sliders: drag or tap on the line */
  var drag = null, set = function (T, e) {
    var wk = UI.wk, st = wk && wk.step === 'prac' && wk.set; if (!st || st.lock) return; var b = T.getBoundingClientRect(), k = T.dataset.k, v = clamp(Math.round(1 + (e.clientX - b.left) / b.width * 19), 1, 20); if (v === st.sl[k]) return; st.sl[k] = v; st.mine = true;
    var last = st.runs[st.runs.length - 1], l = last ? last.lines.filter(function (x) { return x.k === k; })[0] : null, s = p3SlSt(l, v, last ? last.sl[k] : v), h = T.querySelector('i'), box = T.closest('.ksl'), dot = document.querySelector('.dwk [data-h="' + k + '"]');
    h.textContent = v; h.style.left = ((v - 1) / 19 * 100).toFixed(1) + '%'; h.setAttribute('aria-valuenow', v); box.className = 'ksl ' + s[0]; box.querySelector('em').textContent = s[1]; if (dot) dot.className = s[2];
  };
  document.addEventListener('pointerdown', function (e) { var T = e.target.closest && e.target.closest('.dwk .kt'); if (!T || e.button) return; drag = T; T.classList.add('dg'); try { T.setPointerCapture(e.pointerId); } catch (x) { } set(T, e); e.preventDefault(); });
  document.addEventListener('pointermove', function (e) { if (drag) set(drag, e); });
  ['pointerup', 'pointercancel'].forEach(function (n) { document.addEventListener(n, function () { if (!drag) return; drag.classList.remove('dg'); drag = null; if (d3wOn()) render(); }); });
  document.addEventListener('keydown', function (e) { if (e.key !== 'Escape' || document.querySelector('#modal > *')) return; if (d3wRc()) { if (UI.pitOpen) A['r-pitm'](); else if (D3W.sh) shut(); } else if (d3wOn() && D3.st.ws) { D3.st.ws = ''; render(); } });
})();
