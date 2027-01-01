'use strict';
/* ===== 3.0 The manager career on a phone: shell, sheets, Home, Car =====
   Same art, numbers and actions as the computer pages (p3a194 and up). P3.ph[tab] = { subs, html: function (S, t, sub) -> page or [page, sheet] }.
   A sheet slides over the page: P3.st.sh names it. Details already written for the computer's side panel are reused in sheets (p3qSide).
   Styles: src/p3/ph.css and dlg.css (older dialogs). Tablets get the same pages, larger. */
P3.ph = {};
function p3qOn() { return P3.on && !P3.dead && !pcxOn(); }
function p3qSet(s) { return 'data-act="p3-q" data-v="' + s + '"'; }
function p3qH(t, r) { return '<h3 class="qh">' + t + '<small>' + (r || '') + '</small></h3>'; }
function p3qNote(ic, a, b, c) { return '<div class="qwr ' + (c || '') + '"><s>' + (ic === 'ok' ? '<u class="ck"></u>' : p3I(ic)) + '</s><span><b>' + a + '</b><small>' + b + '</small></span></div>'; }
function p3qSeg(L, cur, key) { return '<div class="qsg">' + L.map(function (x) { return '<button class="' + (x[0] === cur ? 'on' : '') + '" aria-pressed="' + (x[0] === cur) + '" ' + p3qSet(key + '|' + x[0]) + '>' + x[1] + '</button>'; }).join('') + '</div>'; }
function p3qSheet(body, cls, foot) { return '<div class="qov"><i class="qbk1" data-act="p3-qx"></i><div class="qsh ' + (cls || '') + '" role="dialog" aria-modal="true"><button class="qhn" data-act="p3-qx" aria-label="Close"></button><div class="qsb" data-k="qsh">' + body + '</div>' + (foot ? '<div class="qft">' + foot + '</div>' : '') + '</div></div>'; }
/* the side panel of a computer page, as the inside of a sheet */
function p3qSide(h) { var i = h.lastIndexOf('<section class="cd inf"'); return i < 0 ? '' : h.slice(i, h.lastIndexOf('</section>') + 10); }
function p3qLogo(t, n) { return '<i>' + p3Logo(t, n || 24) + '</i>'; }
function p3qBar(v, lo, hi, c) { return '<u><i style="width:' + clamp(12 + (v - lo) / Math.max(0.001, hi - lo) * 88, 2, 100).toFixed(0) + '%;background:' + c + '"></i></u>'; }
/* ---------- shell ---------- */
function p3qTop(S, t) {
  var f = t.fin || {}, over = S.round >= seasonRounds(S);
  return '<header class="pht"><button class="ph1" ' + p3Go('hq') + '><i>' + p3Logo(t, 27) + '</i><span><b>' + esc(p3Short(t)) + '</b><small>' + p3Ord(mhqRank(S, t)) + (over ? ' in S' + S.season : '') + ', ' + p3Pl(t.pts || 0, 'point') + '</small></span></button><button class="ph2" ' + p3Go('staff', 'money') + ' aria-label="Cash"><s>' + p3I('coin') + '</s><b>' + (Number.isFinite(f.cash) ? p3M(ownbIs(S, t) ? S.mgr.own.bank : f.cash) : '–') + '</b></button><button class="phm" ' + p3qSet('sh|menu') + ' aria-label="Menu"><svg viewBox="0 0 24 24" fill="none"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button></header>';
}
function p3qNav(S, t, tab) {
  var n = {}; p3Todo(S, t).need.forEach(function (x) { var m = /data-v="(\w+)\|/.exec(x[3]), k = m ? m[1] : 'hq'; n[k] = (n[k] || 0) + 1; });
  return '<nav class="ptb">' + P3_NAV.map(function (x) { return '<button class="' + (tab === x[0] ? 'on' : '') + '" data-act="p3-qt" data-v="' + x[0] + '"' + (tab === x[0] ? ' aria-current="page"' : '') + '><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + x[2] + '</svg><span>' + x[1] + '</span>' + (n[x[0]] && x[0] !== 'hq' ? '<i>' + n[x[0]] + '</i>' : '') + '</button>'; }).join('') + '</nav>';
}
function p3qMenu(S, t) {
  var row = function (ic, a, b, act) { return '<button class="qrw2" ' + act + '><s>' + ic + '</s><span><b>' + a + '</b><small>' + b + '</small></span><u></u></button>'; };
  return p3qSheet('<div class="qst"><s>' + p3Logo(t, 46) + '</s><span><b>' + esc(t.name) + '</b><small>Season ' + S.season + ', ' + esc(S.mgr.name || '') + '</small></span><button class="qx" data-act="p3-qx" aria-label="Close"></button></div><div class="p3sr2"><input id="p3q" type="search" placeholder="Search drivers, teams, races" aria-label="Search" autocomplete="off"><div id="p3qr"></div></div>' +
    (spbOn(S) && (S.rr || []).some(function (r) { return r.s === S.season; }) ? row(p3I('news'), 'Story pack', 'The last race as text, R' + S.round, 'data-act="spb-dl" data-v="latest"') + (S.round >= seasonRounds(S) ? row(p3I('news'), 'Season story pack', 'All of season ' + S.season, 'data-act="spb-dl" data-v="season"') : '') : '') +
    row(P3_BOX, 'Saves and settings', 'Save to a file, sound, look', 'data-act="p3-set-open"') + row(p3I('flag'), 'Main menu', 'Your career is saved', 'data-act="menu"'));
}
function p3qView() {
  var t = offMyTeam(S), tab = p3Tab(), p = P3.ph[tab], sub = p3qSub(tab), st = P3.st; if (typeof mgrGhost === 'function') mgrGhost(S);
  p3Load(); p3Url('bg_track');
  if (st.shT !== tab + sub) { st.shT = tab + sub; if (!/^(todo|obj|menu)$/.test(st.sh || '')) { st.sh = ''; } }
  var o = p.html(S, t, sub), sh = '', body = Array.isArray(o) ? o[0] : o; if (Array.isArray(o)) sh = o[1] || '';
  if (st.sh === 'menu') sh = p3qMenu(S, t); else if (st.sh === 'todo') sh = p3qTodo(S, t); else if (st.sh === 'obj') sh = p3qObj(S, t);
  p3Style(['dlg', 'ph']);
  return '<div class="ph" style="' + p3Vars(t) + '">' + p3qTop(S, t) + '<main class="qm q-' + tab + '" data-p="' + tab + '-' + sub + '" data-k="q-' + tab + '-' + sub + '">' + (p.subs && !(tab === 'drv' && st.qd && sub === 'my') ? '<div class="qs">' + p.subs.map(function (x) { return '<button class="' + (x[0] === sub ? 'on' : '') + '" ' + p3Go(tab, x[0]) + '>' + x[1] + '</button>'; }).join('') + '</div>' : '') + body + '</main>' + p3qNav(S, t, tab) + sh + '</div>';
}
function p3qSub(tab) { var p = P3.ph[tab], s = P3.st.sub[tab]; return p && p.subs ? p.subs.some(function (x) { return x[0] === s; }) ? s : p.subs[0][0] : ''; }
/* ---------- Home ---------- */
function p3qHero(S, t) {
  var n = seasonRounds(S);
  if (S.round >= n) return '<section class="phr"><i class="rc">' + p3Car(t, 'front', '') + '</i><div class="a"><small>' + n + ' of ' + n + ' races done</small><h1>Season ' + S.season + ' is over</h1><p><span>' + p3Ord(mhqRank(S, t)) + ' place, ' + p3Pl(t.pts || 0, 'point') + '</span></p></div><div class="b one"><button class="go" data-act="p3-end" data-v="e1">See your season</button></div></section>';
  var ci = S.cal[S.round], c = circuitFor(S, ci) || CIRCUITS[ci];
  return '<section class="phr"><i class="rc">' + p3Car(t, 'front', '') + '</i><div class="a"><small>' + p3FlagC(ci) + 'Round ' + (S.round + 1) + ' of ' + n + '</small><h1>' + esc(c.name) + '</h1><p><span><s>' + p3I('lap') + '</s>' + laps2(c) + ' laps</span><span><s>' + p3I(c.rain >= 0.2 ? 'rain' : 'sun') + '</s>' + Math.round(c.rain * 100) + '% rain</span></p>' + clinchPill(S) + '</div><button class="pmb" ' + p3Go('sea', 'cal', ci) + ' aria-label="Circuit guide">' + p3Trk(ci, 'pmp') + '</button><div class="b"><button class="go" data-act="mw-go0">Race weekend</button><button class="si" data-act="mgr-race">Simulate</button></div></section>';
}
function p3qPace(S, t) { return p3RankV(S, t, function (x) { return p3PaceV(S, x); }); }
function p3qHome(S, t) {
  var T = p3Todo(S, t), a = T.need[0], b = T.need[1], r = T.run[0], ds = driverStandings(S), ts = teamStandings(S), i = ts.indexOf(t), pn = p3qPace(S, t), N = S.teams.length, from = clamp(i - 1, 0, N - 3);
  var tile = function (c, act, h, body, n) { return '<button class="tl2 ' + c + '" ' + act + '><h3>' + h + (n ? '<i>' + n + '</i>' : '') + '</h3>' + body + '</button>'; }, mid = function (ic, x, y) { return '<div class="mid"><s>' + ic + '</s><span><b>' + x + '</b><small>' + y + '</small></span></div>'; };
  var g = golOn(S) && S.round < seasonRounds(S) ? golGoals(S)[t.id] : null, pat = clamp(brdState(S).pat, 0, 100), nw = null, st = null; (S.news || []).some(function (x) { var q = newsStory(x, S); if (q && q.head) { nw = x; st = q; return true; } return false; });
  var nt = st && st.team && S.teams[st.team.id] && S.teams[st.team.id].name === st.team.name ? S.teams[st.team.id] : null;
  return '<div class="pgr">' + p3qHero(S, t) +
    tile(a ? 't1' : '', p3qSet('sh|todo'), 'To do', a ? mid(p3I(a[0]), esc(a[1]), esc(b ? T.need.length > 2 ? 'and ' + (T.need.length - 1) + ' more' : b[1] : a[2])) : mid(p3I('medal'), 'All done', r ? esc(r[1]) + ', ' + esc(r[2].charAt(0).toLowerCase() + r[2].slice(1)) : 'Nothing is waiting'), T.need.length) +
    tile('t2', p3Go('drv', 'my'), 'Drivers', '<div class="qhd">' + mhqMyDrivers(S, t).slice(0, 2).map(function (d) { return '<span>' + p3Face(d, t) + '<b>' + p3Ord(ds.indexOf(d) + 1) + '</b></span>'; }).join('') + '</div>') +
    tile('t3', p3Go('car', 'garage'), 'Car', '<p><b>' + (pn === 1 ? 'Fastest' : p3Ord(pn) + '</b> fastest<b>') + '</b></p>' + p3Car(t, 'angle', '')) +
    (g ? tile('t4', p3qSet('sh|obj'), 'Goal', mid(p3I('coin'), esc(p3qGoal(S, g)), '+' + p3M(golValue(S, t, g)))) : ownbIs(S, t) ? tile('t4', 'data-act="ownb-go"', 'Your team', mid(p3I('coin'), p3M(S.mgr.own.bank), 'In the bank')) : tile('t4', p3qSet('sh|obj'), 'Board', mid(p3I('board'), p3Mood(pat)[0], Math.round(pat) + ' of 100'))) +
    tile('t5', p3Go('sea', 'stand'), 'Teams', '<div class="pst m">' + ts.slice(from, from + 3).map(function (x, j) { return '<div class="' + (x === t ? 'me' : '') + '"><span>' + (from + j + 1) + '</span>' + p3Logo(x, 18) + '<b>' + esc(p3Short(x)) + '</b><em>' + (x.pts || 0) + '</em></div>'; }).join('') + '</div>') +
    tile('t6', p3Go('sea', 'news'), 'News', st ? '<div class="mid">' + (nt ? p3Logo(nt, 34) : '<s>' + p3I('horn') + '</s>') + '<span><b class="c3">' + esc(p3Names(S, st.head)) + '</b></span></div>' : mid(p3I('horn'), 'No news yet', '')) + '</div>';
}
function p3qGoal(S, g) { return golText(S, g).replace(/^A car (on the grid )?in the top (\d+)$/, function (m, q, x) { return q ? 'Top ' + x + ' on the grid' : 'Top ' + x + ' finish'; }); }
function p3qTodo(S, t) {
  var T = p3Todo(S, t), e = function (x) { return '<button class="qrw2 ' + (x[4] ? 'red' : '') + '" ' + x[3] + '><s>' + p3I(x[0]) + '</s><span><b>' + esc(x[1]) + '</b><small>' + esc(x[2]) + '</small></span><u></u></button>'; };
  return p3qSheet('<div class="qhh1"><h2>To do</h2><button class="qx" data-act="p3-qx" aria-label="Close"></button></div>' + (T.need.length ? '<h4>Needs you</h4>' + T.need.map(e).join('') : p3qNote('medal', 'Nothing is waiting for you', 'You can go to the race.', 'gr')) + (T.run.length ? '<h4>In progress</h4>' + T.run.map(e).join('') : ''));
}
function p3qObj(S, t) { var h = p3HomeObj(S, t), i = h.indexOf('<div class="pd ob">'); return p3qSheet('<div class="qhh1"><h2>Objectives</h2><button class="qx" data-act="p3-qx" aria-label="Close"></button></div>' + h.slice(i, h.lastIndexOf('</section>')) + '<button class="qgo dk" ' + p3Go('you', 'job') + '>Your job</button>'); }
P3.ph.hq = { html: p3qHome };
/* ---------- Car ---------- */
function p3qPart(S, t, st, id) {
  var p = prtPart(id), c = '', big = '', z = 'z', ln = '', f = [p3Fits(S, st, id, 0), p3Fits(S, st, id, 1)].sort(function (a, b) { return b.g - a.g; })[0];
  if (p.k === 'engine' && prtCust(t)) { c = 'own'; z = ''; big = p3Ord(p3RankV(S, t, function (u) { return p3CarV(S, u, 'engine'); })); ln = dcfWorks(S, t) ? 'Priority: ' + DCF.pu[dcfPf(S)].n : p3PuWho(S, t); }
  else {
    if (f.n) { z = f.g < 0 ? 'n' : ''; big = (f.g < 0 ? '−' : '+') + Math.abs(f.g).toFixed(1); }
    var it = p3Wait(st, id), q = p3Made(st, id), des = st.des && st.des.p === id ? st.des : null;
    if (it) { c = 'rdy'; ln = 'Ready to build, +' + it.est.toFixed(1); } else if (q) { c = 'fac'; ln = 'New one for R' + (q.q[0].at + 1) + ', +' + q.it.est.toFixed(1); } else if (des) { c = 'tun'; ln = 'In the tunnel, ' + Math.round(100 * clamp(des.done / prtNeed(S, des), 0, 1)) + '%'; }
    else if (S.round >= seasonRounds(S)) ln = 'Season over'; else { var e = slgEst(S, t, id, 'bal', false); ln = e ? 'Next one +' + e.g.toFixed(1) : ''; }
  }
  return '<button class="qpt ' + c + '" ' + p3qSet('sh|part|part|' + id) + '><s>' + p3I(id) + '</s><span><b>' + p.n + '</b><small>' + ln + '</small></span><em class="' + z + '">' + big + '</em></button>';
}
function p3qGarage(S, t) {
  var s = P3.st; if (s.argFor === 'car-garage' && s.arg) { s.part = s.arg; s.sh = 'part'; s.arg = ''; }
  var st = prtState(S), N = S.teams.length, pn = p3qPace(S, t), p0 = p3PaceThen(S, t), kr = function (k) { return p3RankV(S, t, function (x) { return p3CarV(S, x, k); }); };
  var h = '<section class="qch"><div><b>' + (pn === 1 ? 'Fastest car' : p3Ord(pn) + ' fastest') + '</b><small>' + (p0 ? p3Ord(p0) + ' at round 1' : '') + '</small></div>' + (t.fin ? '<div class="r"><b>' + p3M1(Math.max(0, prtAvail(t))) + '</b><small>for parts</small></div>' : '') + p3Car(t, 'angle', 'Your car') + '<div class="q4">' + P3_ARE.map(function (a) { var n = kr(a[0]); return '<div><s>' + p3I(a[1]) + '</s><b class="' + p3Rc(n, N) + '">' + p3Ord(n) + '</b><small>' + a[2] + '</small></div>'; }).join('') + '</div></section><div class="qg2 gr1">' + ['fw', 'brk', 'cool', 'gb', 'sus', 'fl', 'pu', 'rw'].map(function (id) { return p3qPart(S, t, st, id); }).join('') + '</div>';
  return [h, s.sh === 'part' && prtPart(s.part) ? p3qPanel(p3GarPart(S, t, st, mwMine(S, t), s.part)) : ''];
}
function p3qCompare(S, t) {
  var k = P3.st.ck || 'pace', V = function (x) { return k === 'pace' ? p3PaceV(S, x) : p3CarV(S, x, k); }, L = S.teams.slice().sort(function (a, b) { return V(b) - V(a); }), hi = V(L[0]), lo = V(L[L.length - 1]);
  var h = p3qSeg([['pace', 'Pace'], ['aero', 'Aero'], ['engine', 'Power'], ['chassis', 'Chassis'], ['rel', 'Reliab.']], k, 'ck') + '<section class="qc qls">' + L.map(function (x, j) { return '<button class="qcr ' + (x === t ? 'me' : '') + '" ' + p3qSet('sh|vs|vs|' + (x === t ? '' : x.id)) + '><em>' + (j + 1) + '</em>' + p3qLogo(x) + '<b>' + esc(p3Short(x)) + '</b>' + p3Car(x, 'side', '') + p3qBar(V(x), lo, hi, x.color) + '<strong>' + Math.round(eraShow(V(x), k === 'pace' ? 'aero' : k)) + '</strong></button>'; }).join('') + '</section>';
  return [h, P3.st.sh === 'vs' ? p3qPanel(p3Compare(S, t)) : ''];
}
function p3qNext(S, t) {
  var x = p3NyData(S, t), N = S.season + 1; if (!x) return '<section class="qbl"><b class="ny">S' + N + ' car</b>' + p3Car(t, 'planr', '') + '</section>' + p3qNote('wt', 'Research starts next season', 'Until then the factory splits the hours for you.');
  var mo = function (k, ic, a, b) { return '<button class="' + (x.o.rs === k ? 'on' : '') + '" data-act="off-rs" data-v="' + k + '"' + (x.over ? ' disabled' : '') + '><s>' + (ic || P3_CUBE) + '</s><b>' + a + '</b><small>' + b + '</small></button>'; }, me = x.G.map(function (g) { return g.t; }).indexOf(t), a = clamp(me - 1, 1, x.G.length - 2), show = [0, a, a + 1];
  if (nyfCan(S, t)) {   /* 3.3 (nyf212.js) */
    var mf = function (k, ic, b) { return '<button class="' + (x.o.rs === k ? 'on' : '') + '" data-act="off-rs" data-v="' + k + '"' + (x.over ? ' disabled' : '') + '><s>' + (ic || P3_CUBE) + '</s>' + nyfSlot('ps', k, '', 'b') + '<small>' + b + '</small></button>'; }; nyfKick();
    return '<section class="qbl"><div><b>' + x.est.toFixed(3) + 's</b><small>a lap faster so far</small></div><div class="r"><b>' + (x.dl == null ? '–' : '+' + x.dl.toFixed(3) + 's') + '</b><small>from the last race</small></div>' + p3Car(t, 'planr', 'Drawing of the S' + N + ' car') + '</section>' +
      '<section class="qc"><div class="qsp"><span style="width:' + clamp(100 - x.sh, 0, 100) + '%' + (x.sh >= 100 ? ';padding:0' : '') + '">' + (x.sh <= 68 ? '<b>' + (100 - x.sh) + '%</b> This year' : x.sh <= 84 ? '<b>' + (100 - x.sh) + '%</b>' : '') + '</span><span style="width:' + x.sh + '%">' + (x.sh >= 38 ? '<b>' + x.sh + '%</b> Next year' : x.sh >= 16 ? '<b>' + x.sh + '%</b>' : '') + '</span></div><div class="qmo">' + mf('auto', p3I('brain'), 'Auto') + mf('now', p3I('flag'), 'This year') + mf('bal', '', 'Balanced') + mf('next', p3I('cal'), 'Next year') + mf('all', p3I('wt'), 'All in') + '</div>' + (rdyBand(S, t) || p3qNote('wt', x.go[0], x.go[1], 'am')) + '</section>' +
      '<section class="qc"><h3 class="qh">The S' + N + ' car if you keep this' + nyfSlot('pt', x.o.rs, '', 'small') + '</h3>' + nyfSlot('car', x.o.rs, 'nyc') + nyfLeg(S) + '</section><section class="qc"><h3 class="qh">Where S' + N + ' could start' + nyfSlot('low', x.o.rs, '', 'small') + '</h3>' + nyfSlot('bars', x.o.rs, 'nyh') + '</section>';
  }
  return '<section class="qbl"><div><b>' + x.est.toFixed(3) + 's</b><small>a lap faster so far</small></div><div class="r"><b>' + (x.dl == null ? '–' : '+' + x.dl.toFixed(3) + 's') + '</b><small>from the last race</small></div>' + p3Car(t, 'planr', 'Drawing of the S' + N + ' car') + '</section>' +
    '<section class="qc"><div class="qsp"><span style="width:' + clamp(100 - x.sh, 0, 100) + '%' + (x.sh >= 100 ? ';padding:0' : '') + '">' + (x.sh <= 68 ? '<b>' + (100 - x.sh) + '%</b> This year' : x.sh <= 84 ? '<b>' + (100 - x.sh) + '%</b>' : '') + '</span><span style="width:' + x.sh + '%">' + (x.sh >= 38 ? '<b>' + x.sh + '%</b> Next year' : x.sh >= 16 ? '<b>' + x.sh + '%</b>' : '') + '</span></div><div class="qmo">' + mo('auto', p3I('brain'), 'Auto', 'Engineers') + mo('now', p3I('flag'), x.pct('now') + '%', 'This year') + mo('bal', '', x.pct('bal') + '%', 'Balanced') + mo('next', p3I('cal'), x.pct('next') + '%', 'Next year') + mo('all', p3I('wt'), '100%', 'All in') + '</div>' + (rdyBand(S, t) || p3qNote('wt', x.go[0], x.go[1], 'am')) + '</section>' +
    '<section class="qc gr1 qba">' + p3qH('Sent to next year', 'Race 1 to ' + x.H.length) + '<div class="qb7">' + x.H.map(function (q) { return '<i class="' + q[1] + '" style="height:' + clamp(q[0] || 0, 3, 100) + '%"></i>'; }).join('') + '</div></section><section class="qc qp0">' + p3qH('Banked so far', p3Ord(me + 1) + ' of ' + x.G.length) + show.map(function (j) { var g = x.G[j]; return '<div class="qbk ' + (g.t === t ? 'me' : '') + '"><em>' + (j + 1) + '</em>' + p3qLogo(g.t, 22) + '<b>' + esc(p3Short(g.t)) + '</b><strong>' + g.e.toFixed(3) + 's</strong></div>'; }).join('') + '</section>';
}
P3.ph.car = { subs: [['garage', 'Garage'], ['compare', 'Compare'], ['next', 'Next year']], html: function (S, t, s) { return s === 'compare' ? p3qCompare(S, t) : s === 'next' ? p3qNext(S, t) : p3qGarage(S, t); } };
/* ---------- wiring ---------- */
(function () {
  if (typeof A !== 'undefined') {
    A['p3-q'] = function (d) { var p = String(d.v).split('|'); for (var i = 0; i < p.length; i += 2) P3.st[p[i]] = p[i + 1]; if (P3.st.sh !== 'part') { P3.st.des = null; } render(); };
    A['p3-qx'] = function () { P3.st.sh = ''; P3.st.part = ''; P3.st.des = null; UI.p3o = null; render(); };
    A['p3-qt'] = function (d) { P3.st.sh = ''; P3.st.part = ''; P3.st.qd = ''; UI.mtab = d.v; render(); window.scrollTo(0, 0); var m = document.querySelector('.qm'); if (m) m.scrollTop = 0; };
    var g0 = A['p3-go']; A['p3-go'] = function (d) { if (p3qOn()) { P3.st.sh = ''; P3.st.qd = ''; } return g0.apply(this, arguments); };
    /* closing a part sheet uses the computer page's action */
    var pt = A['p3-part']; A['p3-part'] = function (d) { if (p3qOn()) { P3.st.des = null; P3.st.again = ''; P3.st.part = d.v; P3.st.sh = d.v ? 'part' : ''; return render(); } return pt.apply(this, arguments); };
  }
  if (typeof vMhq === 'function') { var v0 = vMhq; vMhq = function () {
    if (p3qOn() && S && mhqOn(S) && P3.ph[p3Tab()]) { try { return p3qView(); } catch (e) { p3Fail('phone ' + UI.mtab + ' ' + p3qSub(UI.mtab || 'hq'), e); } }
    return v0.apply(this, arguments);
  }; }
  if (typeof document !== 'undefined') document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.querySelector('.ph .qov') && !document.querySelector('#modal > *')) A['p3-qx']({}); });
})();
