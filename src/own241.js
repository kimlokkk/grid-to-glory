'use strict';
/* ===== 3.18 (own241.js): the pages of own240: hire, your home as an owner, what happened since, the end of a season =====
   The shell stays (p3a194, p3p205) with three parts: Home, Season, You. OWN4.view is on only while a page is drawn. Styles: src/p3/o4.css.
   UI.p3pg: hire, o4s (since your last decision, or the winter: UI.o4j), o4r (keep, another one, yourself). */
var OWN4_STY = { builder: ['fac', 'A builder', 'Good with the factory and next year\'s car'], racer: ['wheel', 'A racer', 'Good at races, drivers and sponsors'], bal: ['target', 'An all-rounder', 'No strong side, no weak side'] };
function own4Sty(p) { var s = OWN4_STY[tpsStyle(p)] || OWN4_STY.bal; return ownbLn(p3I(s[0]), s[1], s[2], ''); }
function own4Fa(p, t) { return '<span class="fa4">' + p3Staff(p, t, '') + '</span>'; }
function own4M(v) { return '$' + (Math.round(v * 10) / 10) + 'M'; }
function own4Top(p, t, tag) { return '<div class="pp4">' + (tag ? '<u>' + tag + '</u>' : '') + own4Fa(p, t) + '<em>' + leadR('tp', p) + '</em></div>'; }
function own4Nm(p) { return '<h3>' + p3Flag(p.nat, 'class="fg"') + esc(p.name) + '</h3>'; }
function own4Ph(h) { return h.replace('class="by bp"', 'class="by bp o4"'); }
function own4Pg(t, a, b, g, pc, ph, f1, f2, B) { return p3qOn() ? own4Ph(ownbPh(t, a, b, ph, [f1, f2], B)) : ownbPc(t, a, b, g + ' o4', pc, f1, f2, B); }
/* ---------- hire ---------- */
function own4HirePg(S) {
  var o = own3(S), t = ownbTeam(S), L = own4List(S), q = own4(S), fee = own4Fee(S), old = q && own4P(S);
  var c = L.map(function (p) { return '<section class="cdx tp4">' + own4Top(p, t, p.age + ' years') + '<div class="bd4">' + own4Nm(p) + own4Sty(p) + ownbLn(p3I('coin'), 'Pay a season', 'From the team\'s bank', own4M(own4Pay(p)), 'r') + ownbBt('Hire ' + esc(p.name.split(' ')[0]), 'o4-hire', p.pid, 'rd', o.bank < fee) + '</div></section>'; }).join('');
  var y = '<section class="cdx"><h3>They do</h3>' + ownbLn(p3I('wheel'), 'The races', 'Tyres, orders, setup', '') + ownbLn(p3I('helm'), 'The drivers', 'Your kart club\'s drivers first', '') + ownbLn(p3I('wt'), 'The car', 'Parts, factory, sponsors', '') + '<div style="height:12px"></div><h3>You still do</h3>' + ownbLn(p3I('coin'), 'The money', 'For car, factory and drivers', '') + ownbLn(p3I('target'), 'The goal', 'What you ask from them', '') + ownbLn(p3I('horn'), 'Your decisions', 'And shares and projects', '') + '</section>';
  return own4Pg(t, 'Your team', 'Hire a principal', 'h4a', c + y, c + y, q ? esc(old.name) + ' has to go' : 'You become only the owner', q ? fee ? 'It costs ' + own4M(fee) + ', one season of pay.' : 'Two goals missed: it costs nothing.' : 'They start with the new season. You can come back after any season.', [[q ? 'Keep ' + esc(old.name.split(' ')[0]) : 'Stay the principal', 'ownb-x', '']]);
}
/* ---------- what they did, from the news ---------- */
function own4Did(S, t, n0, max) {
  var L = [], me = S.mgr.name; (S.news || []).forEach(function (n) {
    if (!n || n.t !== t.id || n.id <= n0 || L.length >= max) return; var at = n.r > 0 ? 'After round ' + n.r : 'In the winter', h = n.head || '', k = n.kick || '';
    if (n.k === 'upg') L.push(['wt', 'New ' + esc(n.pn || 'part'), at, '+' + n.g, 'g']); else if (n.k === 'rumd') L.push(['deal', 'Talks with ' + esc(n.n), at, '']); else if (n.k === 'broke') L.push(['coin', 'The money for the car is spent', at, '']);
    else if (n.k === 'garage' && !/KART|OWNER|TAKEOVER|MONEY/.test(k) && h.indexOf(me) < 0 && h.indexOf('is the new team principal of') < 0) L.push([/PENALTY/.test(k) ? 'warn' : /FACTORY/.test(k) ? 'fac' : /MARKET|ACADEMY/.test(k) ? 'helm' : 'horn', esc(p3Names(S, h)), at, '']);
  }); return L.map(function (x) { return ownbLn(p3I(x[0]), x[1], x[2], x[3] || '', x[4]); }).join('');
}
function own4Drv(S, t) { var R = driverStandings(S); return S.drivers.filter(function (d) { return d.team === t.id; }).map(function (d) { return ownbLn('<span class="fc9">' + p3Fc(d) + '</span>', esc(d.name) + (d.krt ? ' <i class="kc4">Kart club</i>' : ''), ovr(d) + ' rating, ' + d.age + ' years' + (d.con ? ', to S' + d.con.end : ''), S.round ? p3Ord(R.indexOf(d) + 1) : ''); }).join(''); }
function own4Next(S) { var o = own3(S), i = o.dq.s === S.season ? o.dq.L.length : 0; return i < OWN3.at.length ? Math.max(S.round + 1, own3At(S, i)) : 0; }
function own4Step(a, b, v, act, ok) { return '<div class="st9">' + ownbBt('−', act, -OWN4.step, '', !ok(-OWN4.step)).replace('<button', '<button aria-label="' + a + '"') + '<em class="r">' + ownbM(v) + '</em>' + ownbBt('+', act, OWN4.step, '', !ok(OWN4.step)).replace('<button', '<button aria-label="' + b + '"') + '</div>'; }
/* ---------- home ---------- */
function own4Home(S, ph) {
  var o = own4(S), t = ownbTeam(S), p = own4P(S), n = seasonRounds(S), over = ownbOver(S), T = teamStandings(S), i = T.indexOf(t), w = ownbState(S), q = own3Open(S), nx = own4Next(S), kn = krtNeed(S), rv = over && o.tp.done !== S.season, ms = '', N = S.season, nm = esc(p.name.split(' ')[0]);
  for (var k = 1; k <= n; k++) ms += '<i class="' + (k <= S.round ? 'd' : k === nx ? 'q' : '') + '"></i>';
  var tx = over ? rv ? 'All races are done. Say how you go on with ' + nm + '.' : 'All races are done. ' + nm + ' takes care of the winter.' : q ? 'The season waits for your decision.' : w.low ? 'The bank runs out. Find ' + ownbM(w.need) + '.' : esc(p.name) + ' runs the team. ' + (nx ? 'Your next decision can come after round ' + nx + '.' : 'No more decisions this season.');
  var b = over ? kn ? ownbBt(kn === 'kgo' ? 'A child is ready for F3' : 'Three children at your kart club', 'krt-go', '', 'rd') : rv ? ownbBt('Your principal', 'o4-pg', 'o4r', 'rd') : ownbBt('Go to the winter', 'mgr-winter', '', 'rd') : q ? ownbBt('Decide now', 'own3-dec', '', 'rd') : ownbBt(nx ? 'To your next decision' : 'To the end of the season', 'o4-go', '', 'rd'), b2 = over ? kn && rv ? ownbBt('Your principal', 'o4-pg', 'o4r') : '' : q ? '' : ownbBt('Watch round ' + (S.round + 1), 'o4-watch', '');
  var h = '<section class="hr4" style="grid-area:a">' + p3Img('bg_track', '') + '<div class="t"><small>Season ' + N + ', ' + (S.round ? S.round + ' of ' + n + ' races done' : 'before the first race') + '</small><h2>' + (S.round ? p3Ord(i + 1) + ' in the world' : 'A new season') + '</h2><small class="l">' + tx + '</small><div class="ms4">' + ms + '</div><div class="b">' + b + b2 + '</div></div></section>';
  var gl = o.tp.goal, ok = S.round && gl ? i + 1 <= gl : null;
  var pc = '<section class="cdx" style="grid-area:b"><div class="pr4">' + own4Fa(p, t) + '<div><h3>' + esc(p.name) + '</h3><small>Your principal since S' + o.tp.s + '</small></div><em>' + leadR('tp', p) + '</em></div>' + ownbLn(p3I('target'), 'You ask for', gl ? p3Ord(gl) + ' place' + (gl > 1 ? ' or better' : '') : 'The goal comes with the new season', gl ? ok == null ? p3Ord(gl) : p3Ord(i + 1) : '', ok == null ? '' : ok ? 'g' : 'r') + ownbLn(p3I('wt'), 'The car', over ? 'Set the money before the winter' : ownbM(Math.max(0, t.fin.cash)) + ' not spent yet', own4Step('Less for the car', 'More for the car', o.car, 'ownb-car', function (d) { return ownbCarOk(S, d); })) + ownbLn(p3I('fac'), 'Factory and people', 'Level ' + t.fac.lvl.toFixed(1) + ' of 5, engineers ' + p3StaffV(t), own4Step('Less for the factory', 'More for the factory', o.fm || 0, 'o4-fm', function (d) { var v = (o.fm || 0) + d; return v >= 0 && v <= OWN4.fmax; })) + ownbLn(p3I('helm'), 'Drivers, at most', 'They cost ' + own4M(teamPayroll(S, t).dr) + ' now', own4Step('Less for the drivers', 'More for the drivers', o.dcap, 'o4-cap', function (d) { return o.dcap + d >= OWN4.dmin && o.dcap + d <= OWN4.dmax; })) + '</section>';
  var ds = '<section class="cdx" style="grid-area:c"><h3>Your drivers</h3>' + own4Drv(S, t) + '<div style="height:8px"></div><h3>' + nm + ' did this</h3>' + (own4Did(S, t, 0, ph ? 3 : window.innerHeight > 820 ? 3 : 1) || '<small class="e">Nothing yet this season.</small>') + '</section>';
  var f = clamp(i - 1, 0, T.length - 4), r = '<section class="cdx sd4" style="grid-area:d"><h3>In the bank</h3><b class="bn4 ' + (w.low && !over ? 'r' : '') + '">' + ownbM(o.bank) + '</b><small>' + (over ? 'S' + N + ' brought ' + ownbSg(ownbSeason(S)) : ownbM(w.end) + ' at the end of the season') + '</small><div style="height:10px"></div>' + T.slice(f, f + 4).map(function (x, j) { return '<div class="pl9 ' + (x === t ? 'me' : '') + '"><b>' + p3Ord(f + j + 1) + '<small>' + esc(p3Short(x)) + '</small></b><em>' + p3Pl(x.pts || 0, 'point') + '</em></div>'; }).join('') + '<div class="bt4">' + ownbBt('Money, shares, project', 'ownb-go', 'money') + (S.round ? ownbBt('Story pack', 'sp-open', 'latest') : '') + '</div></section>';
  return ph ? '<div class="by bp o4">' + h + pc + ds + r + '</div>' : '<div class="cg"><div class="by o4 hm4">' + h + pc + ds + r + '</div></div>';
}
/* ---------- since your last decision ---------- */
function own4Snap(S) { var t = ownbTeam(S); return { s: S.season, r: S.round, p: teamStandings(S).indexOf(t) + 1, pts: t.pts || 0, b: ownb(S).bank, n: S.newsId || 0, d: S.drivers.filter(function (d) { return d.team === t.id; }).map(function (d) { return d.uid; }) }; }
function own4Run(S) {   /* to your next decision, a warning from the bank, or the end */
  var o = own3(S), w0 = o.warn; if (own3Open(S)) return; do { mgrRace(S); o = ownb(S); } while (o && !o.bust && !o.voted && !own3Open(S) && !(o.warn && !w0) && S.round < seasonRounds(S));
}
function own4Since(S) {
  var o = own3(S), t = ownbTeam(S), p = own4P(S), J = UI.o4j, nm = esc(p.name.split(' ')[0]), q = own3Open(S), over = ownbOver(S), pos = teamStandings(S).indexOf(t) + 1, big = window.innerHeight > 820;
  var b = '<section class="cdx"><div class="sp4 f">' + own4Fa(p, t) + '</div><h3>' + nm + ' did this</h3>' + (own4Did(S, t, J.n, big ? 5 : 4) || '<small class="e">Nothing new at the team.</small>') + '</section>', a, c, hd;
  var nxt = function (ic, T, s, l, act, v) { return '<section class="cdx nx4"><div class="sp4 i">' + p3I(ic) + '</div><h3>' + T + '</h3><small>' + s + '</small>' + ownbBt(l, act, v, 'rd') + '</section>'; };
  if (J.w) {
    var D = S.drivers.filter(function (d) { return d.team === t.id; }), cr = p3Rank(S, t, function (x) { return p3PaceV(S, x); }), g = o.tp.goal;
    a = '<section class="cdx"><div class="sp4" style="' + ownbC2(t) + '">' + p3Car(t, 'side', '') + '</div><h3>Your team in S' + S.season + '</h3>' + D.map(function (d) { var nw = J.d.indexOf(d.uid) < 0; return ownbLn('<span class="fc9">' + p3Fc(d) + '</span>', esc(d.name) + (d.krt ? ' <i class="kc4">Kart club</i>' : ''), ovr(d) + ' rating, ' + d.age + ' years' + (d.con ? ', ' + own4M(d.con.pay) + ' a year' : ''), nw ? 'New' : 'Stays', nw ? 'g' : ''); }).join('') + ownbLn(p3I('wt'), 'The new car', 'Before the first race', cr === 1 ? 'Fastest' : p3Ord(cr)) + ownbLn(p3I('target'), 'Your goal', 'For ' + esc(p.name), p3Ord(g)) + '</section>';
    c = nxt('flag', 'The new season', o.tp.from ? esc(o.tp.from) + ' has stopped. ' + esc(p.name) + ' takes over.' : esc(p.name) + ' is ready.', 'Go on', 'o4-pg', ''); hd = ['Season ' + S.season, 'The winter', 'The new season can start', 'You can change the money at any time.'];
  } else {
    var R = p3Races(S).filter(function (r) { return r.r >= J.r; }), sh = R.slice(big ? -6 : -4), up = J.r ? J.p - pos : 0;
    a = '<section class="cdx"><div class="sp4" style="' + ownbC2(t) + '">' + p3Car(t, 'side', '') + '</div><h3>' + p3Pl(R.length, 'race') + '<small>' + (R.length > sh.length ? 'The last ' + sh.length : '') + '</small></h3>' + sh.map(function (r) { var L = r.c.filter(function (x) { return x[1] === t.id; }); return '<div class="rs4"><s>R' + (r.r + 1) + '</s><b>' + esc(p3Gp((circuitFor(S, r.ci) || CIRCUITS[r.ci]).name)) + '</b>' + L.map(function (x) { return '<em class="' + (x[2] && x[2] <= 3 ? 'g' : '') + '">' + (x[2] ? p3Ord(x[2]) : 'Out') + '</em>'; }).join('') + '</div>'; }).join('') + '<div class="two4"><div><small>In the world</small><b class="' + (up > 0 ? 'g' : up < 0 ? 'r' : '') + '">' + (J.r && up ? p3Ord(J.p) + ' to ' : '') + p3Ord(pos) + '</b></div><div><small>Points</small><b>+' + ((t.pts || 0) - J.pts) + '</b></div><div><small>Bank</small><b class="' + (o.bank >= J.b ? 'g' : 'r') + '">' + (ownbSg(o.bank - J.b) || '$0M') + '</b></div><div><small>Your goal</small><b>' + (o.tp.goal ? p3Ord(o.tp.goal) : '–') + '</b></div></div></section>';
    c = q ? nxt(OWN3_Q[q.k].ic, esc(OWN3_Q[q.k].w(S, t, q.x)[0]), 'Your decision ' + o.dq.L.length + ' of ' + OWN3.at.length + '. Answer before the end of round ' + q.by + '.', 'Decide', 'own3-dec', '') : over ? nxt('cup', 'Season ' + S.season + ' is over', 'Your team finished ' + p3Ord(pos) + '.', 'Go on', 'o4-pg', 'o4r') : o.warn ? nxt('warn', 'The bank is running out', 'Find ' + ownbM(ownbState(S).need) + ' before the end of round ' + o.warn.by + '.', 'See the money', 'ownb-go', 'money') : nxt('flag', 'Nothing for you now', 'The season goes on.', 'Go on', 'o4-pg', '');
    hd = ['Season ' + S.season, J.r ? 'Since round ' + J.r : 'Since the start', q ? 'The season waits for you' : over ? 'All races are done' : 'Back to your team', q ? 'No answer in time means the second one.' : esc(p.name) + ' is the principal.'];
  }
  return own4Pg(t, hd[0], hd[1], 'h4c', a + b + c, c + a + b, hd[2], hd[3], [[q ? 'Later' : 'Home', 'o4-pg', '']]);
}
/* ---------- the end of a season ---------- */
function own4End(S) {
  var o = own4(S), t = ownbTeam(S), p = own4P(S), q = o.tp, x = q.rs[q.rs.length - 1] || {}, fee = own4Fee(S), nm = esc(p.name.split(' ')[0]), poor = o.bank < fee, left = Math.max(0, t.fin.cash - (t.fin.paidPz || 0)), best = 99; p3Races(S).forEach(function (r) { r.c.forEach(function (c) { if (c[1] === t.id && c[2] && c[2] < best) best = c[2]; }); });
  var a = '<section class="cdx tp4">' + own4Top(p, t, 'Since S' + q.s) + '<div class="bd4">' + own4Nm(p) + ownbLn(p3I('target'), 'You asked for', x.goal ? p3Ord(x.goal) + ' place' : 'Nothing yet', p3Ord(x.pos || 1), x.ok ? 'g' : 'r') + ownbLn(p3I('coin'), 'Money for the car', 'Not spent, back to the bank', ownbM(left), left >= 1 ? 'g' : '') + ownbLn(p3I('cup'), 'Best race', 'This season', best < 99 ? p3Ord(best) : '–') + '</div></section>';
  var bx = function (i, T, s, L, b) { return '<section class="cdx nx4"><div class="sp4 i">' + p3I(i) + '</div><h3>' + T + '</h3><small>' + s + '</small>' + L + b + '</section>'; }, pr = ownbLn(p3I('coin'), fee ? 'One season of pay' : 'It costs nothing', fee ? 'The price to end it' : 'Two goals missed in a row', fee ? '−' + own4M(fee) : '$0', fee ? 'r' : 'g');
  var k = bx('shield', 'Keep them', 'The team knows how they work', '<div class="lab">Your next goal<small>Easy or hard for this car</small></div><div class="sg">' + OWN4.gn.map(function (g, i) { return '<button class="' + (i === q.gm ? 'on' : '') + '" aria-pressed="' + (i === q.gm) + '" data-act="o4-goal" data-v="' + i + '">' + g + '</button>'; }).join('') + '</div>' + ownbLn(p3I('coin'), 'Pay', q.rise ? 'Goal reached, a bit more' : 'As before', own4M(q.pay + (q.rise || 0)), 'r'), ownbBt('Keep ' + nm, 'o4-keep', '', 'rd'));
  var c = k + bx('people', 'Somebody else', nm + ' leaves now', pr + ownbLn(p3I('star'), 'Three new names', 'You choose again', ''), ownbBt(poor ? 'Not enough in the bank' : 'Look for another', 'o4-pg', 'k', poor).replace('data-v="k"', 'data-v="hire"')) + bx('wheel', 'Do it yourself', 'Races, drivers and car are yours again', pr + ownbLn(p3I('up'), 'You save the pay', 'Every season after', own4M(q.pay), 'g'), ownbBt(poor ? 'Not enough in the bank' : 'Be the principal', 'o4-back', '', 'k', poor));
  return own4Pg(t, 'Season ' + S.season + ' is over', 'Your principal', 'h4d', a + c, a + c, q.miss >= 2 ? 'Two goals missed in a row' : x.ok ? 'They reached your goal' : 'They missed your goal', 'Without an answer they stay, with the same goal.', [['Later', 'o4-pg', '']]);
}
/* ---------- a race to watch: the weekend screen of mwk125 with the engineers on the pit wall, and nothing to press but time ---------- */
function own4Watch(S) {
  var M = null; if (!own4(S) || ownbOver(S) || own3Open(S)) return null; OWN4.view = 1;
  try { M = mwStart(S); M.watch = 1; M.auto = false; M.set = false; mwQStart(S, M); while (M.qn < 3) mwQRun(S, M); mwRaceStart(S, M); M.R.pw.eng = 1; } finally { OWN4.view = 0; } return M;
}
function own4Look() { return typeof UI !== 'undefined' && !!(UI.mw && UI.mw.watch); }
(function () {
  if (typeof A === 'undefined' || typeof P3 === 'undefined') return;
  var css = document.createElement('style'); css.textContent = '.wt4 [id^=p3r-m],.wt4 [id^=p3r-b],.wt4 [id^=p3v-m],.wt4 [id^=p3v-b],.wt4 .vmd,.wt4 #p3r-to,.wt4 .kbo,.wt4 [data-v="vr|m"],.wt4 #p3r-idle{display:none!important}.wt4 .vcb,.wt4 [data-act="ste-o"],.wt4 [data-act="mw-pick"],.wt4 [data-act="mw-box"],.wt4 [data-act="mw-to"],.wt4 [data-act="mw-mode"]{pointer-events:none}'; css.textContent += '.wn4 [data-act="p3-go"][data-v^="drv|"],.wn4 [data-act="p3-go"][data-v^="car|"]{display:none!important}.wn4 nav.ptb{grid-template-columns:repeat(3,1fr)}'; document.head.appendChild(css);
  ['mw-box', 'mw-stay', 'mw-to', 'mw-mode', 'mw-cyc', 'mw-cb', 'mw-auto', 'mw-next', 'mw-pick', 'mw-sheet', 'mwx-sel', 'ste-o', 'mw-plan', 'mwf-pu', 'mw-go0'].forEach(function (k) { var a0 = A[k]; if (a0) A[k] = function (d) { if (own4Look() && !(k === 'mw-sheet' && !(d && d.v)) && !(k === 'mw-pick' && d && +d.v < 0)) return; return a0.apply(this, arguments); }; });
  var vs0 = A['p3-vs']; if (vs0) A['p3-vs'] = function (d) { if (own4Look() && /^[dp]/.test(d && d.v || '')) return; return vs0.apply(this, arguments); };
  var vw0 = vMw; vMw = function () { var h = vw0.apply(this, arguments); return own4Look() ? h.replace(/data-act="mw-sheet" data-v="menu">Pit wall/, 'data-act="mw-fin">To the flag').replace(/data-act="mw-sheet" data-v="menu" aria-label="Pit wall"><svg[\s\S]*?<\/svg>/, 'data-act="mw-fin" aria-label="To the flag"><svg viewBox="0 0 24 24" fill="none"><path d="M5 6l7 6-7 6zM12 6l7 6-7 6z"/></svg>') : h; };
  A['o4-watch'] = function () { var M = own4Watch(S); if (!M) return; UI.mw = M; UI.screen = 'mw'; A['mw-go']({}); };
  var top = function () { try { window.scrollTo(0, 0); } catch (e) { } }, NAV = P3_NAV, SUB = [P3.pages.you.subs, P3.ph.you.subs], few = function (L) { return L.filter(function (x) { return x[0] !== 'job'; }); };
  ['hq'].forEach(function (k) { var a = P3.pages[k].html, b = P3.ph[k].html; P3.pages[k].html = function (S) { return own4(S) ? own4Home(S, 0) : a.apply(this, arguments); }; P3.ph[k].html = function (S) { return own4(S) ? [own4Home(S, 1), ''] : b.apply(this, arguments); }; });
  var hc = P3.pages.hq.css; P3.pages.hq.css = function () { return own4(S) ? P3.pages.you.css : hc; };
  var ps0 = p3Style; p3Style = function (L) { return ps0.call(this, (L.indexOf('by') >= 0 || L.indexOf('ph') >= 0) && L.indexOf('o4') < 0 ? L.concat('o4') : L); };
  var tb0 = p3Tab; p3Tab = function () { var k = tb0.apply(this, arguments); return OWN4.view && /^(car|drv|staff)$/.test(k) ? UI.mtab = 'hq' : k; };
  var td0 = p3Todo; p3Todo = function (S, t) { return own4(S) ? { need: [], run: [] } : td0.apply(this, arguments); };
  var tp0 = p3Top; p3Top = function (S) { var h = tp0.apply(this, arguments); return own4(S) ? h.replace('Team principal, ', 'Owner, ') : h; };
  var mv0 = ownbMoves; ownbMoves = function (S) {
    var h = mv0.apply(this, arguments), o = ownb(S), p = o && o.next; if (own4(S)) return h.replace('You stay as team principal for two years.', 'After that you look for a job as principal.'); if (UI.ownm) return h; if (p) return h + '<div class="nw4">' + ownbLn(p3I('people'), esc(p.name), 'Your principal from the new season', ownbBt('Undo', 'o4-undo', '')) + '</div>';
    return h + '<div class="nw4">' + ownbBt('Hire a principal', 'o4-pg', 'hire', '', !ownbOver(S)) + (ownbOver(S) ? '' : '<small>After the last race</small>') + '</div>';
  };
  var m1 = own3Money; own3Money = function (S) { var h = m1.apply(this, arguments), p = own4P(S); return p ? h.replace('You are the owner and the principal', 'You are the owner').replace(/(You own \d+%) and you are the principal/, '$1').replace('Nobody can sack you. An empty bank can.', esc(p.name) + ' is the principal.') : h; };
  var r0 = render; render = function () {
    var q = S && typeof mgrOn === 'function' && mgrOn(S) && own4(S); document.documentElement.classList.toggle('wt4', UI.screen === 'mw' && own4Look()); document.documentElement.classList.toggle('wn4', !!q); OWN4.view = q ? 1 : 0; P3_NAV = q ? NAV.filter(function (x) { return /^(hq|sea|you)$/.test(x[0]); }) : NAV; P3.pages.you.subs = q ? few(SUB[0]) : SUB[0]; P3.ph.you.subs = q ? few(SUB[1]) : SUB[1];
    try {
      if (q && ownbOver(S)) S.mgr.awSeen = S.season; var g = UI.p3pg;
      if (S && UI.screen === 'hub' && p3eOn(S) && !UI.mw && /^(hire|o4s|o4r)$/.test(g || '')) try {
        var f = g === 'hire' && ownb(S) && own4List(S).length ? own4HirePg : g === 'o4s' && q && UI.o4j ? own4Since : g === 'o4r' && q && ownbOver(S) ? own4End : null;
        if (f && !S.mgr.own.bust && !S.mgr.own.voted && !S.mgr.bust && !S.mgr.vote) { var m = document.querySelector('.qm'), k = m && m.dataset.k, y = m ? m.scrollTop : 0; mgrGhost(S); applyTheme(); var h = f(S); $app.innerHTML = '<div class="app">' + h + '</div>'; m = document.querySelector('.qm'); if (m && m.dataset.k === k) m.scrollTop = y; return; }
        UI.p3pg = '';
      } catch (e) { p3Fail('the owner', e); UI.p3pg = ''; }
      return r0.apply(this, arguments);
    } finally { OWN4.view = 0; }
  };
  var go0 = A['p3-go']; A['p3-go'] = function (d) { if (S && S.mgr && own4(S) && /^staff\|/.test(d && d.v || '')) { A['ownb-go']({ v: 'money' }); return; } return go0.apply(this, arguments); };
  var pg = function (v) { UI.p3pg = v || ''; UI.ownm = ''; P3.st.sh = ''; if (!v) UI.mtab = 'hq'; render(); top(); };
  A['o4-pg'] = function (d) { pg(d.v); }; A['o4-undo'] = function () { if (own4Undo(S)) save(); render(); };
  A['o4-hire'] = function (d) { var q = own4(S); if (!own4Hire(S, +d.v)) return; save(); if (q) pg(''); else { UI.ownt = 'money'; pg('own'); } toast(q ? 'Your new principal is here.' : 'They start with the new season.'); };
  A['o4-fm'] = function (d) { if (own4Fm(S, +d.v)) save(); render(); }; A['o4-cap'] = function (d) { if (own4Cap(S, +d.v)) save(); render(); }; A['o4-goal'] = function (d) { if (own4Mode(S, +d.v)) save(); render(); }; A['o4-keep'] = function () { if (own4Keep(S)) save(); pg(''); };
  A['o4-back'] = function () { if (own4Back(S)) { save(); UI.p3pg = ''; UI.mtab = 'hq'; render(); top(); toast('You are the principal again.'); } };
  A['o4-go'] = function () { if (!own4(S) || ownbOver(S)) return; UI.o4j = own4Snap(S); own4Run(S); save(); pg(own4(S) ? 'o4s' : ''); };
  var w0 = A['mgr-winter']; A['mgr-winter'] = function () { var q = S && own4(S), J = q && own4Snap(S), n = S && S.season, r = w0.apply(this, arguments); if (q && S.season === n + 1 && own4(S)) { J.w = 1; UI.o4j = J; pg('o4s'); } return r; };
  /* the kart club pages draw with the team that is there */
  var c0 = p3mCar; p3mCar = function (sv) { var c = c0.apply(this, arguments), o = sv && sv.mgr && sv.mgr.own, t = c && c.m && o && o.me && sv.teams[o.t]; if (t) { c.t = t; c.rk = teamStandings(sv).indexOf(t) + 1; c.role = 'Team owner'; c.next = sv.round >= seasonRounds(sv) ? 'Season ' + sv.season + ' is over' : 'Round ' + (sv.round + 1) + ' of ' + seasonRounds(sv); } return c; };
})();
