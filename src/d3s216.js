'use strict';
/* ===== 3.4 The driver career on a phone: Season (Races, Standings, News, History) =====
   D3.st: ks = the open tab (ra, st, nw, hi), rd = the race, sg = the table (d, t or another series), du / tq = the driver / team, nf, np, nid = the news filter, page, story,
   hs, hv, hr = the past season, its view, the record list in a sheet. Old links (calendar, results, standings, news, world, archive, regs) land on these tabs. */
var D3_MUS = { calendar: 'ra', results: 'ra', standings: 'st', world: 'st', news: 'nw', regs: 'nw', history: 'hi', archive: 'hi', awards: 'hi' };
function d3Seg(L, cur, key, cls) { return '<div class="qsg ' + (cls || 'dsg') + '">' + L.map(function (x) { return '<button class="' + (cur === x[0] ? 'on' : '') + '" aria-pressed="' + (cur === x[0]) + '" ' + d3Set(key + '|' + x[0]) + '>' + x[1] + '</button>'; }).join('') + '</div>'; }
function d3Own(x) { return !!x && !!(x[5] || x[7] && x[7] === S.playerUid); }
function d3Mine(e) { return e ? e.c.filter(d3Own)[0] || null : null; }
function d3Pos(p) { return p ? p3Ord(p) : 'Out'; }
/* ---------- races ---------- */
function d3Races(S, t) {
  var n = seasonRounds(S), l = leagueOf(S), R = {}, wins = 0, inp = 0, all = 0, best = 99, cards = '', r;
  p3Rows(S, l, S.season).forEach(function (e) { R[e.r] = e; });
  for (r = 0; r < n; r++) {
    var ci = S.cal[r], c = circuitFor(S, ci) || CIRCUITS[ci], e = R[r], nx = r === S.round, m = d3Mine(e), ft = nx ? 'Next' : '<s>' + p3I(c.rain >= 0.2 ? 'rain' : 'sun') + '</s>' + Math.round(c.rain * 100) + '%';
    if (e) { ft = m ? p3Cel(m[2]) : '<i class="rsx np">–</i>'; if (m) { all++; if (m[2]) { best = Math.min(best, m[2]); if (m[2] === 1) wins++; if (m[3] || m[2] <= 10) inp++; } } }
    cards += '<button class="qrc ' + (e ? '' : nx ? 'nx' : 'up') + '" ' + d3Set('rd|' + r + '|sh|rnd') + ' aria-label="Round ' + (r + 1) + ', ' + esc(c.name) + (m ? ', you: ' + d3Pos(m[2]) : '') + '"><b>' + (r + 1) + p3FlagC(ci) + '</b>' + p3Trk(ci) + '<p>' + ft + '</p></button>';
  }
  var free = Math.ceil(n / 4) * 4 - n, a = '<div class="qrc tt"><b>' + (wins || (best < 99 ? p3Ord(best) : '–')) + '</b><small>' + (wins ? wins === 1 ? 'win' : 'wins' : 'best finish') + '</small></div>', b = '<div class="qrc tt"><b>' + inp + ' of ' + all + '</b><small>in the points</small></div>'; cards += free > 1 ? a + b : free ? a : '';
  var top;
  if (S.round < n) {
    var c2i = S.cal[S.round], c2 = circuitFor(S, c2i) || CIRCUITS[c2i], ly = d3Mine(p3Rows(S, l, S.season - 1).filter(function (x) { return x.ci === c2i; })[0]);
    top = '<button class="qnx" ' + d3Set('rd|' + S.round + '|sh|rnd') + '><span><small>' + p3FlagC(c2i) + 'Next, round ' + (S.round + 1) + ' of ' + n + '</small><h2>' + esc(c2.name) + '</h2><p><span><s>' + p3I('tyre') + '</s>' + (c2.wear >= 1.2 ? 'High' : c2.wear >= 0.95 ? 'Medium' : 'Low') + ' wear</span><span><s>' + p3I(c2.rain >= 0.2 ? 'rain' : 'sun') + '</s>' + Math.round(c2.rain * 100) + '% rain</span></p><small>' + (ly ? 'You last year: ' + (ly[2] ? p3Ord(ly[2]) : 'out') : 'You did not race here last year') + '</small></span>' + p3Trk(c2i) + '</button>';
  } else top = '<div class="qnx"><span><small>' + n + ' of ' + n + ' races done</small><h2>Season ' + S.season + ' is over</h2><p>' + p3Ord(driverStandings(S).indexOf(me()) + 1) + ' place, ' + p3Pl(me().pts || 0, 'point') + '</p></span><s class="cp0">' + p3Cup('gold') + '</s></div>';
  var s = clamp(+D3.st.rd || 0, 0, n - 1);
  return [top + '<div class="qcg">' + cards + '</div>', D3.st.sh === 'rnd' ? R[s] ? d3RaceSheet(S, R[s], S.teams) : d3TrackSheet(S, t, s) : ''];
}
function d3RaceSheet(S, e, teams, back) {
  var c = circuitFor(S, e.ci) || CIRCUITS[e.ci], pole = e.c.filter(function (x) { return x[4] === 1; })[0], m = d3Mine(e), g = m && m[2] && m[4] ? m[4] - m[2] : 0;
  return p3qSheet('<div class="inf"><div class="rph sm"><small>' + p3FlagC(e.ci) + (e.s === S.season ? '' : 'Season ' + e.s + ', ') + 'Round ' + (e.r + 1) + '</small><h2>' + esc(c.name) + '</h2>' + p3Trk(e.ci, 'w') + '</div><div class="pd">' +
    (m ? '<div class="d3u"><b>' + d3Pos(m[2]) + '</b><span>' + (m[2] ? 'You started ' + p3Ord(m[4]) + (g ? ' and ' + (g > 0 ? 'gained ' : 'lost ') + p3Pl(Math.abs(g), 'place') : '') : 'You did not finish') + '</span><em>' + (m[3] ? '+' + m[3] : '0') + ' <small>pts</small></em></div>' : '') +
    '<div class="rr th"><em></em><i></i><b>Driver</b><span>Places</span><strong>Pts</strong></div><div class="rrl">' + e.c.map(function (x) { var k = x[2] && x[4] ? x[4] - x[2] : 0, T = teams[x[1]]; return '<div class="rr ' + (d3Own(x) ? 'me' : '') + '"><em>' + (x[2] || 'Out') + '</em><i>' + (T && T.name ? p3Logo(T, 20) : '') + '</i><b>' + esc(p3SurN(x[0])) + '</b><span class="' + (k > 0 ? 'g' : k < 0 ? 'b' : '') + '">' + (k > 0 ? '+' + k : k < 0 ? '−' + -k : x[2] ? '0' : '') + '</span><strong>' + (x[3] || '') + '</strong></div>'; }).join('') + '</div>' +
    (pole ? '<div class="kv">Pole position<b>' + esc(pole[0]) + '</b></div>' : '') + (e.fl ? '<div class="kv">Fastest lap<b>' + esc(e.fl) + '</b></div>' : '') + '</div></div>', '', back || '<button class="qgo dk" data-act="d3-qx">Close</button>').replace(/p3-qx/g, 'd3-qx');
}
function d3TrackSheet(S, t, r) {
  var ci = S.cal[r], c = circuitFor(S, ci) || CIRCUITS[ci], n = seasonRounds(S), l = leagueOf(S), H = thStats(ci, l), th = H.a.filter(function (x) { return x.w && x.s < S.season; }).slice(-3).reverse(), ot = p3Ot(c), run = H.a.filter(function (x) { return x.me; }).length, last = H.a.filter(function (x) { return x.me && x.s < S.season; }).slice(-1)[0], st = d3Tracks(S).L.filter(function (x) { return x.k === CIRCUITS[ci].key; })[0], s = '';
  for (var i = 0; i < 5; i++) s += '<i class="' + (st && i < st.s ? 'on' : '') + '">★</i>';
  return p3qSheet('<div class="inf"><div class="rph"><small>' + p3FlagC(ci) + 'Round ' + (r + 1) + ' of ' + n + '</small><h2>' + esc(c.name) + '</h2>' + p3Trk(ci, 'w') + '</div><div class="pd"><div class="tri"><div><b>' + laps2(c) + '</b><small>laps</small></div><div><b>' + c.km + '</b><small>km a lap</small></div><div><b>' + Math.round(c.rain * 100) + '%</b><small>rain</small></div></div><div class="lvs">' + p3Lv3('tyre', 'Tyre wear', c.wear >= 1.2 ? 3 : c.wear >= 0.95 ? 2 : 1, '', 1) + p3Lv3('over', 'Overtaking', /easy/i.test(ot) ? 3 : /hard/i.test(ot) ? 1 : 2, ot) + p3Lv3('pu', 'Engine', c.pw >= 0.65 ? 3 : c.pw >= 0.4 ? 2 : 1) + '</div>' +
    '<div class="sb">You here</div>' + (run ? '<div class="d3h"><div><b>' + (H.best ? p3Ord(H.best) : '–') + '</b><small>best</small></div><div><b>' + H.wins + '</b><small>' + (H.wins === 1 ? 'win' : 'wins') + '</small></div><div><b>' + (last ? last.me.p ? p3Ord(last.me.p) : 'Out' : '–') + '</b><small>last time</small></div><div><b class="s">' + s + '</b><small>circuit stars</small></div></div>' : '<p class="mt0">You have not raced here yet.</p>') +
    (th.length ? '<div class="sb">Last winners</div>' + th.map(function (x) { var T = p3TeamBy(S, x.w.t); return '<div class="pw3"><em>S' + x.s + '</em><i>' + (T ? p3Logo(T, 22) : '') + '</i><b>' + esc(x.w.n) + '</b></div>'; }).join('') : '') + '</div></div>', '',
    r === S.round ? '<div class="qbb"><button data-act="th" data-v="' + ci + '">Track history</button><button class="pri" data-act="wk-start">Race weekend</button></div>' : '<button class="qgo dk" data-act="th" data-v="' + ci + '">Track history</button>').replace(/p3-qx/g, 'd3-qx');
}
/* ---------- standings ---------- */
function d3Stand(S, t) {
  var own = leagueOf(S), g = D3.st.sg || 'd', l = g === 'd' || g === 't' ? own : g, tm = g === 't', v = worldView(S, l), sh = '', L, h = '', p = me(), D = driverStandings(S), i = D.indexOf(p), o = D[i ? i - 1 : 1], left = seasonRounds(S) - S.round;
  if (o && l === own && !tm) {
    var F = S.teams[o.team], q = p.pts - o.pts, a = i ? o : p, b = i ? p : o, ta = S.teams[a.team], tb = S.teams[b.team], ca = p3Ink(ta.color), cb = p3Ink(tb.color); if (ta === tb) cb = '#151a33';
    h += '<button class="dtf d3f" style="--tc:' + ca + ';--rc:' + cb + '" ' + d3Set('sh|dr|du|' + o.uid) + '><i>' + helmetSVG(a, 64) + '</i><strong>' + (q ? (q > 0 ? '+' : '−') + Math.abs(q) : 'Level') + '<small>' + (left ? p3Pl(left, 'race') + ' left' : 'Final result') + '</small></strong><i>' + helmetSVG(b, 64) + '</i><p><b>' + esc(p3Last(a)) + ', ' + a.pts + '</b><b>' + esc(p3Last(b)) + ', ' + b.pts + '</b></p></button>';
  }
  h += d3Seg([['d', 'Drivers'], ['t', 'Teams']].concat(['f1', 'f2', 'f3'].filter(function (x) { return x !== own && worldView(S, x); }).map(function (x) { return [x, x.toUpperCase()]; })), g, 'sg', '');
  if (tm) {
    L = teamStandings(S); var mx = Math.max(1, L[0].pts);
    h += '<section class="qc qls">' + L.map(function (x, j) { return '<button class="qcr st ' + (x === t ? 'me' : '') + '" ' + d3Set('sh|tm|tq|' + x.id) + '><em>' + (j + 1) + '</em>' + p3qLogo(x) + '<b>' + esc(p3Short(x)) + '</b>' + p3Car(x, 'side', '') + '<u><i style="width:' + Math.max(2, x.pts / mx * 100).toFixed(0) + '%;background:' + x.color + '"></i></u><strong>' + x.pts + '</strong></button>'; }).join('') + '</section>';
    var X = S.teams[+D3.st.tq]; if (D3.st.sh === 'tm' && X) sh = d3TeamSheet(S, X, L);
  } else {
    L = driverStandings(v);
    h += '<section class="qc qls sc"><div class="qsl" data-k="dsd-' + l + '">' + L.map(function (d, j) { return '<button class="qcr dv ' + (d === p ? 'me' : '') + '" ' + d3Set('sh|dr|du|' + d.uid) + '><em>' + (j + 1) + '</em><i class="hh">' + helmetSVG(d, 36) + '</i><b>' + p3Flag(d.nat, 'class="fg"') + esc(p3Last(d)) + '</b>' + p3qLogo(v.teams[d.team], 22) + '<strong>' + (d.pts || 0) + '</strong></button>'; }).join('') + '</div></section>';
  }
  if (D3.st.sh === 'dr') { var y = L.filter && !tm ? L.filter(function (d) { return d.uid === D3.st.du; })[0] : null; if (y) sh = d3DrvSheet(S, l, v, y); }
  return [h, sh];
}
function d3DrvSheet(S, l, v, d) {
  var T = v.teams[d.team], p = me(), self = d === p, nm = d.name.split(' '), inp = 0, w = 0, lo = 0, both = l === leagueOf(S) && !self;
  p3Rows(S, l, S.season).forEach(function (e) { var x = e.c.filter(function (c) { return c[7] ? c[7] === d.uid : c[0] === d.name; })[0], m = both && d3Mine(e); if (x && x[2] && x[2] <= 10) inp++; if (x && m && (x[2] || m[2])) { if (m[2] && (!x[2] || m[2] < x[2])) w++; else lo++; } });
  return p3qSheet('<div class="inf"><div class="dh2" style="--c:' + p3Ink(T.color) + '"><em class="gn">' + (d.num || '') + '</em><div class="hx fcx">' + scnFace(d, T) + '<i>' + helmetSVG(d, 60) + '</i></div><b class="rt">' + ovr(d) + '</b><div class="dn2"><small>' + p3Flag(d.nat, 'class="fg"') + esc(nm.slice(0, -1).join(' ')) + '</small><h2>' + esc(p3Last(d)) + '</h2><p>' + esc(p3Short(T)) + ', ' + d.age + ' years</p></div></div><div class="pd"><div class="tri"><div><b>' + (d.wins || 0) + '</b><small>' + (d.wins === 1 ? 'win' : 'wins') + '</small></div><div><b>' + (d.pods || 0) + '</b><small>' + (d.pods === 1 ? 'podium' : 'podiums') + '</small></div><div><b>' + inp + '</b><small>in the points</small></div></div>' +
    (both && w + lo ? '<div class="kv">You against ' + esc(p3Last(d)) + '<b>' + w + '–' + lo + '</b></div>' : '') +
    '<div class="ats">' + P3_AT.map(function (a) { var x = Math.round(d[a[0]]), f = self ? 0 : x - Math.round(p[a[0]]); return '<div class="' + (x >= 95 ? 'hi' : x < 75 ? 'lo' : '') + '"><s>' + p3I(a[0]) + '</s><span><p>' + a[1] + '<b>' + x + (f ? ' <small class="' + (f > 0 ? 'up' : 'dn') + '">' + (f > 0 ? '+' : '−') + Math.abs(f) + '</small>' : '') + '</b></p><u><i style="width:' + clamp((x - 50) * 2, 4, 100) + '%"></i></u></span></div>'; }).join('') + '</div>' + (self ? '' : '<p class="dtx">The small number is ' + esc(p3Last(d)) + ' against you.</p>') + '</div></div>', '', '<button class="qgo dk" data-act="pd-driver" data-v="' + l + ':' + v.drivers.indexOf(d) + '">Full profile</button>').replace(/p3-qx/g, 'd3-qx');
}
function d3TeamSheet(S, x, L) {
  var ds = driverStandings(S), H = (x.sh || []).slice(-6), l = leagueOf(S);
  return d3SheetT(x, p3Ord(L.indexOf(x) + 1) + ', ' + p3Pl(x.pts || 0, 'point'), '<div class="qtc">' + p3Car(x, 'angle', '') + '</div>' + ds.filter(function (d) { return d.team === x.id; }).map(function (d) { return '<p class="qkv"><span><i class="hh">' + helmetSVG(d, 30) + '</i>' + esc(d.name) + ', ' + d.age + '</span><b>' + p3Ord(ds.indexOf(d) + 1) + ', ' + (d.pts || 0) + ' pts</b></p>'; }).join('') + '<p class="qkv">Wins this season<b>' + (x.wins || 0) + '</b></p>' + (l === 'f1' ? '<p class="qkv">Car<b>' + p3Ord(teamPaceRank(S, x.id)) + ' fastest</b></p>' : '') + (H.length ? '<div class="qsy l" style="grid-template-columns:repeat(' + Math.max(6, H.length) + ',1fr)">' + H.map(function (h) { return '<div><u class="' + (h.pos === 1 ? 'w' : '') + '">' + h.pos + '</u><small>S' + h.s + '</small></div>'; }).join('') + '</div>' : ''), '<button class="qgo dk" data-act="pd-team" data-v="' + l + ':' + x.id + '">Team file</button>');
}
function d3SheetT(x, small, body, foot) { return p3qSheet('<div class="qst"><s>' + p3Logo(x, 46) + '</s><span><b>' + esc(p3Short(x)) + '</b><small>' + small + '</small></span><button class="qx" data-act="d3-qx" aria-label="Close"></button></div>' + body, '', foot).replace(/p3-qx/g, 'd3-qx'); }
/* ---------- news ---------- */
function d3News(S, t) {
  var l = leagueOf(S), my = p3Last(me()), f = D3.st.nf || 'all';
  var L = newsList(S).map(function (n) { var st = newsStory(n), c = p3NewsCat(n, st, t), k = (st.head || '') + (n.k === 'race' ? '' : ' ' + (st.sub || '')); return { n: n, st: st, c: c, me: k.indexOf(my) >= 0 || n.n === me().name }; }), F = L.filter(function (x) { return f === 'all' ? !/SPONSOR|FACTORY/.test(x.st.kick || '') : f === 'you' ? x.me || x.c === 'mine' : x.c === f; }), H = F.filter(function (x) { return f !== 'all' || x.c === 'race'; })[0] || F[0], rest = F.filter(function (x) { return x !== H; }), show = 6 + 10 * (+D3.st.np || 0);
  var when = function (n) { return n.s !== S.season ? 'S' + n.s + (n.r ? ' R' + n.r : '') : n.r ? 'R' + n.r : 'winter'; }, kick = function (x) { return esc(p3Sen(/PENALTY/.test(x.st.kick || '') ? 'Penalty' : x.st.kick || 'News')); };
  var race = function (n) { return n.k === 'race' ? p3Rows(S, l, n.s).filter(function (x) { return x.r === n.r - 1; })[0] : null; }, go = function (x) { return ' role="button" tabindex="0" ' + d3Set('sh|nw|nid|' + x.n.id); };
  var hero = function (x, big) {
    var e = race(x.n); if (!e) return '<section class="qtn nr1"' + (big ? '' : go(x)) + '><div class="tpq">' + p3NewsPic(S, x.n, x.st, 1) + '</div><small>' + kick(x) + ', ' + when(x.n) + '</small><h2>' + esc(p3Names(S, x.st.head)) + '</h2>' + (big ? '' : '<p>' + esc(p3Pp(p3Names(S, x.st.sub || ''))) + '</p>') + '</section>';
    var m = d3Mine(e);
    return '<section class="qtn"' + (big ? '' : go(x)) + '><small>' + p3FlagC(e.ci) + (x.n.s === S.season ? '' : 'S' + x.n.s + ', ') + 'Round ' + x.n.r + '</small><h2>' + esc(p3Names(S, x.st.head)) + '</h2><p>' + (m ? 'You: ' + (m[2] ? p3Ord(m[2]) : 'out') + (m[3] ? ', ' + p3Pl(m[3], 'point') : '') : '') + '</p><div>' + e.c.filter(function (c) { return c[2] >= 1 && c[2] <= 3; }).map(function (c) { return '<span><em>' + c[2] + '</em><i>' + p3HelmU(S, c[7], c[0], 30) + '</i>' + esc(p3SurN(c[0])) + '</span>'; }).join('') + '</div></section>';
  };
  var w = rgWatch(S), mk = S.mkt && S.mkt.s === S.season && (S.mkt.moves.length || S.mkt.staff.length) ? S.mkt : null, x2 = [], h = '';
  if (f === 'all' && w.state === 'warn') x2.push(d3Row(p3I('news'), w.kind === 'major' ? 'New rules next year' : 'Small rule change next year', 'See which teams it hurts', d3Set('sh|reg')));
  else if ((f === 'tech' || w.recent && f === 'all') && w.last) x2.push(d3Row(p3I('news'), 'Season ' + w.last.season + ' rule change', 'Who gained and who lost', d3Set('sh|reg')));
  if (mk && (f === 'move' || f === 'all' && S.round < 3)) x2.push(d3Row(p3I('deal'), 'Winter moves', 'Drivers and team bosses', d3Set('sh|mov'), ''));
  h = '<div class="qcp" data-k="dnf">' + [['all', 'All'], ['race', 'Races'], ['move', 'Transfers'], ['tech', 'Technical'], ['you', 'About you']].map(function (x) { return '<button class="' + (f === x[0] ? 'on' : '') + '" aria-pressed="' + (f === x[0]) + '" ' + d3Set('nf|' + x[0] + '|np|0') + '>' + x[1] + '</button>'; }).join('') + '</div>' + (H ? hero(H) : p3qNote('news', 'Nothing here yet', 'Stories come after every race.')) + (x2.length ? '<section class="drl">' + x2.join('') + '</section>' : '') +
    '<div class="qnl">' + rest.slice(0, show).map(function (x) { var T = x.st.team && p3TeamBy(S, x.st.team.name), e = race(x.n), q = e && e.c.filter(function (c) { return c[2] === 1; })[0]; return '<button class="qnw" ' + d3Set('sh|nw|nid|' + x.n.id) + '><div style="--c:' + ((T && T.color) || x.st.col || '#33416e') + '">' + (q ? '<u>' + p3HelmU(S, q[7], q[0], 60) + '</u>' : p3NewsPic(S, x.n, x.st)) + '</div><span><small>' + kick(x) + ', ' + when(x.n) + '</small><b>' + esc(p3Names(S, x.st.head)) + '</b></span></button>'; }).join('') + '</div>' + (rest.length > show ? '<button class="qgo lt1" ' + d3Set('np|' + ((+D3.st.np || 0) + 1)) + '>Older news</button>' : '');
  var sh = '', k = D3.st.sh, X = k === 'nw' && L.filter(function (x) { return x.n.id === +D3.st.nid; })[0];
  if (X) { var e = race(X.n), reg = X.n.k === 'reg' || X.n.k === 'regnews', full = e && X.n.s === S.season; sh = p3qSheet(hero(X, 1) + (X.st.sub ? '<p class="qpx">' + esc(p3Pp(p3Names(S, X.st.sub))) + '</p>' : ''), 'nws1', full || reg ? '<div class="qbb"><button data-act="d3-qx">Close</button>' + (full ? '<button class="pri dk" ' + d3Set('ks|ra|rd|' + e.r + '|sh|rnd') + '>Full result</button>' : '<button class="pri dk" data-act="nw-open" data-v="' + X.n.id + '">Read the rules</button>') + '</div>' : '<button class="qgo dk" data-act="d3-qx">Close</button>').replace(/p3-qx/g, 'd3-qx'); }
  else if (k === 'reg') sh = d3RegSheet(S, w); else if (k === 'mov' && mk) sh = d3MovSheet(S, mk);
  return [h, sh];
}
var D3_BAN = { exposed: ['dn', 'Can lose a lot'], watch: ['dn', 'Can lose ground'], steady: ['', 'Little change'], upside: ['up', 'Can gain'], clean: ['up', 'Can gain a lot'] };
function d3RegSheet(S, w) {
  var h = '', l = w.last;
  if (w.state === 'warn') {
    var q = w.rows.filter(function (r) { return r.mine; })[0], b = q && D3_BAN[q.band];
    h += (b ? p3qNote(b[0] === 'dn' ? 'down' : b[0] === 'up' ? 'up' : 'target', 'Your team: ' + b[1].toLowerCase(), 'New rules start in season ' + w.eff + '.', b[0] === 'dn' ? 'am' : b[0] === 'up' ? 'gr' : '') : '') + (w.prof && w.prof.driver ? '<p class="dtx">The driver skill that will count for more: <b class="in">' + esc(rgAttr(w.prof.driver)) + '</b>.</p>' : '') +
      '<div class="d3g">' + w.rows.map(function (r) { var T = r.t || S.teams[r.id], z = D3_BAN[r.band] || ['', '']; return '<div class="' + (r.mine ? 'me' : '') + '">' + p3Logo(T, 24) + '<b>' + esc(p3Short(T)) + '</b><em class="' + z[0] + '">' + z[1] + '</em></div>'; }).join('') + '</div>';
  }
  if (l) h += (h ? '<h4 class="dh4">Last change, season ' + l.season + '</h4>' : '') + '<div class="d3g">' + l.teams.slice().sort(function (a, b) { return a.r1 - b.r1; }).map(function (e) { var d = e.r0 - e.r1, T = S.teams[e.id]; return '<div class="' + (T === myTeam() ? 'me' : '') + '">' + (T ? p3Logo(T, 24) : '<i></i>') + '<b>' + esc(T ? p3Short(T) : e.n) + '</b><em class="' + (d > 0 ? 'up' : d < 0 ? 'dn' : '') + '">' + p3Ord(e.r0) + ' to ' + p3Ord(e.r1) + '</em></div>'; }).join('') + '</div>';
  return d3Sheet(w.state === 'warn' ? w.kind === 'major' ? 'New rules in S' + w.eff : 'Rule change in S' + w.eff : 'Rule changes', h || p3qNote('news', 'No rule change yet', 'You will read about it here first.'), l ? '<button class="qgo dk" data-act="rg-report" data-v="' + l.season + '">Season ' + l.season + ' report</button>' : '');
}
function d3MovSheet(S, m) {
  var T = function (i) { return i != null && i >= 0 && S.teams[i] ? p3Logo(S.teams[i], 24) : '<i class="no">–</i>'; }, row = function (n, sm, f, t) { return '<div class="d3m"><span><b>' + esc(n) + '</b><small>' + sm + '</small></span>' + T(f) + '<u></u>' + T(t) + '</div>'; }, h = '', blk = function (t, L) { if (L.length) h += '<h4 class="dh4">' + t + '</h4>' + L.join(''); }, M = m.moves, st = m.staff;
  blk('New teams', M.filter(function (x) { return x.k === 'move' || x.k === 'sign'; }).sort(function (a, b) { return b.o - a.o; }).map(function (x) { return row(x.n, 'Rating ' + x.o, x.f, x.t); }));
  blk('New faces', M.filter(function (x) { return x.k === 'rookie'; }).map(function (x) { return row(x.n, x.a + ' years old' + (x.ch ? ', junior champion' : ''), null, x.t); }));
  blk('Without a seat', M.filter(function (x) { return x.k === 'retire2' || x.k === 'drop'; }).map(function (x) { return row(x.n, x.k === 'retire2' ? 'Retired at ' + x.a : x.a + ' years old', x.f, null); }));
  blk('Team bosses and directors', st.filter(function (x) { return x.k === 'td' || x.k === 'tp'; }).map(function (x) { return row(x.n, x.k === 'td' ? 'Technical director' : 'Team principal', x.f, x.t); }).concat(st.filter(function (x) { return x.k === 'tdfire' || x.k === 'tpfire'; }).map(function (x) { return row(x.n, (x.k === 'tdfire' ? 'Technical director' : 'Team principal') + ', let go', x.t, null); })));
  return d3Sheet('Winter moves', h || p3qNote('deal', 'Nobody moved this winter', 'Every seat stayed the same.'));
}
/* ---------- history ---------- */
var D3_REC = [['dTitles', 't', 'Titles'], ['dWins', 'w', 'Wins'], ['dPods', 'pd', 'Podiums'], ['dPoles', 'pl', 'Poles'], ['dFl', 'fl', 'Fastest laps'], ['tTitles', 't', 'Teams']];
function d3Hist(S, t) {
  var l = leagueOf(S), E = arAll(S, l).filter(function (e) { return e.src !== 'live' && e.ch; }).sort(function (a, b) { return a.s - b.s; }), T8 = E.slice(-8), sel = E.filter(function (e) { return e.s === +D3.st.hs; })[0] || E[E.length - 1], my = me().name, h = '';
  if (!E.length) return [p3qNote('cup', 'No past seasons yet', 'The first one is kept here when it ends.') + d3RecCard(S, l), D3.st.sh === 'rec' ? d3RecSheet(S, l) : ''];
  var W = arRecords(S, l).dTitles.filter(function (x) { return x.n === my; })[0], a = l === 'f1' ? p3AwOf(S, sel.s) : null, C = p3FindD(S, null, sel.ch), cr = sel.d.filter(function (x) { return x.n === sel.ch; })[0], ct = p3TeamBy(S, sel.cht), mp = sel.me && sel.me.p;
  h += '<button class="d3c" style="--c:' + p3Ink(cr && cr.tc || ct && ct.color || '#33416e') + '" ' + d3Set('sh|sea|hv|s|hs|' + sel.s) + '><small>Season ' + sel.s + ' champion</small><b>' + esc(sel.ch) + '</b><p>' + (cr ? p3Pl(cr.pts, 'point') + ', ' + p3Pl(cr.w, 'win') : '') + '</p><i>' + (C ? helmetSVG(C, 130) : p3Cup('gold')) + '</i><span>' + (ct ? p3Logo(ct, 26) : '') + '<em>Teams<b>' + esc(ct ? p3Short(ct) : sel.cht || '–') + '</b></em></span></button>';
  h += '<section class="qc"><h3 class="qh">Your last ' + p3Pl(T8.length, 'season') + '<small>Champion, then you</small></h3><div class="qsy">' + T8.map(function (e) { var T = p3TeamBy(S, e.cht), D = p3FindD(S, null, e.ch), p = e.me && e.me.p; return '<button class="' + (e === sel ? 'on' : '') + '" aria-label="Season ' + e.s + '" ' + d3Set('hs|' + e.s) + '><i>' + (D ? helmetSVG(D, 24) : T ? p3Logo(T, 22) : '') + '</i><u class="' + (p === 1 ? 'w' : '') + '">' + (p || '–') + '</u><small>S' + e.s + '</small></button>'; }).join('') + '</div></section>';
  if (a) h += '<button class="qc qp0 qaw" ' + d3Set('sh|sea|hv|a|hs|' + sel.s) + '><h3 class="qh">Season ' + sel.s + ' awards<small>See all</small></h3>' + ['dotd', 'pole', 'fl', 'rookie'].map(function (k) { var x = a.list.filter(function (q) { return q.k === k; })[0]; if (!x) return ''; var T = p3TeamBy(S, x.t); return '<div class="qbk aw ' + (x.w === my ? 'me' : '') + '"><s>' + p3Cup(P3_AWN[k][1]) + '</s><span><small>' + P3_AWN[k][0] + '</small><b>' + esc(x.w) + '</b></span><i>' + (T ? p3Logo(T, 24) : '') + '</i></div>'; }).join('') + '</button>';
  else h += '<section class="drl">' + d3Row(p3Cup('gold'), 'Season ' + sel.s, 'Final table and races', d3Set('sh|sea|hv|s|hs|' + sel.s), mp ? p3Ord(mp) : '') + '</section>';
  return [h + d3RecCard(S, l), D3.st.sh === 'sea' ? d3SeaSheet(S, t, sel, a, my, E) : D3.st.sh === 'rec' ? d3RecSheet(S, l) : ''];
}
function d3RecCard(S, l) {
  var R = arRecords(S, l), my = me().name, ln = function (k, c, n) { var L = R[k], x = L[0], i = -1; L.some(function (y, j) { if (y.n === my) { i = j; return true; } return false; }); return x ? d3Row('<i class="hh">' + p3HelmU(S, null, x.n, 34) + '</i>', 'Most ' + n, esc(x.n) + (i > 0 ? ', you ' + p3Ord(i + 1) + ' with ' + L[i][c] : ''), d3Set('sh|rec|hr|' + k), x[c], x.n === my ? 'mine' : '') : ''; }, h = ln('dTitles', 't', 'titles') + ln('dWins', 'w', 'wins');
  return h ? '<section class="drl"><h3>All-time records</h3>' + h + '</section>' : '';
}
function d3RecSheet(S, l) {
  var R = arRecords(S, l), k = D3.st.hr || 'dTitles', q = D3_REC.filter(function (x) { return x[0] === k; })[0] || D3_REC[0], L = (R[q[0]] || []).slice(0, 10), my = q[0] === 'tTitles' ? myTeam().name : me().name, mx = L[0] ? L[0][q[1]] : 1;
  return d3Sheet('All-time records', '<div class="qcp" data-k="drec">' + D3_REC.map(function (x) { return '<button class="' + (x === q ? 'on' : '') + '" aria-pressed="' + (x === q) + '" ' + d3Set('hr|' + x[0]) + '>' + x[2] + '</button>'; }).join('') + '</div><div class="d3r">' + (L.length ? L.map(function (x, j) { return '<div class="' + (x.n === my ? 'me' : '') + '"><em>' + (j + 1) + '</em><span><b>' + esc(x.n) + '</b><u><i style="width:' + (x[q[1]] / mx * 100).toFixed(0) + '%"></i></u></span><strong>' + x[q[1]] + '</strong></div>'; }).join('') : '<p class="mt0">Nobody yet.</p>') + '</div><p class="dtx">' + l.toUpperCase() + ', counted over ' + p3Pl(R.n, 'season') + '.' + (R.covPl < R.n && /Poles|Fl/.test(q[0]) ? ' Older seasons may be missing here.' : '') + '</p>');
}
function d3SeaSheet(S, t, e, a, my, E) {
  var v = D3.st.hv || 's', b = '', i = E.indexOf(e); if (v === 'a' && !a) v = 's';
  var line = function (p, T, n, r, me) { return '<div class="pw3 ' + (me ? 'me' : '') + '"><em>' + p + '</em><i>' + (T ? p3Logo(T, 22) : '') + '</i><b>' + esc(n) + '</b><span>' + r + '</span></div>'; };
  if (v === 'a') b = ['wdc', 'wcc', 'dotd', 'pole', 'fl', 'rookie', 'charger', 'cons', 'giant', 'dev', 'under'].map(function (k) { var x = a.list.filter(function (q) { return q.k === k; })[0]; if (!x) return ''; var T = p3TeamBy(S, x.t); return '<div class="aw3 ' + (x.w === my ? 'me' : '') + '"><s>' + (k === 'under' ? p3I('down') : p3Cup(P3_AWN[k][1])) + '</s><span><small>' + P3_AWN[k][0] + '</small><b>' + esc(x.w) + '</b></span><i>' + (T ? p3Logo(T, 28) : '') + '</i></div>'; }).join('');
  else if (v === 't') b = e.t.slice().sort(function (x, y) { return x.p - y.p; }).map(function (x) { return line(x.p, p3TeamBy(S, x.sh) || p3TeamBy(S, x.n), x.n, x.pts + ' pts', false); }).join('');
  else if (v === 'r') b = e.rc.length ? e.rc.map(function (x) { return line(x.r + 1, p3TeamBy(S, x.wt), x.w || '–', esc(p3Gp(x.c)), x.w === my); }).join('') : '<p class="mt0">No race results on file for this season.</p>';
  else b = e.d.slice().sort(function (x, y) { return x.p - y.p; }).map(function (x) { return line(x.p, p3TeamBy(S, x.tm), x.n, x.pts + ' pts', x.n === my); }).join('') || '<p class="mt0">No table on file for this season.</p>';
  return p3qSheet('<div class="qhh1 d3y"><button ' + d3Set('hs|' + (E[i - 1] || e).s) + (i > 0 ? '' : ' disabled') + ' aria-label="Season before">‹</button><h2>Season ' + e.s + '</h2><button ' + d3Set('hs|' + (E[i + 1] || e).s) + (i < E.length - 1 ? '' : ' disabled') + ' aria-label="Season after">›</button><button class="qx" data-act="d3-qx" aria-label="Close"></button></div>' + d3Seg([['s', 'Drivers'], ['t', 'Teams'], ['r', 'Races']].concat(a ? [['a', 'Awards']] : []), v, 'hv', '') + '<div class="inf d3i">' + b + '</div>').replace(/p3-qx/g, 'd3-qx');
}
/* ---------- the page ---------- */
function d3Season(S, t) {
  if (UI.musimView) { var q = D3_MUS[UI.musimView]; if (q) { D3.st.ks = q; if (UI.musimView === 'regs') D3.st.sh = 'reg'; } UI.musimView = null; }
  var k = D3.st.ks || 'ra', o = k === 'st' ? d3Stand(S, t) : k === 'nw' ? d3News(S, t) : k === 'hi' ? d3Hist(S, t) : d3Races(S, t);
  return [d3Seg([['ra', 'Races'], ['st', 'Standings'], ['nw', 'News'], ['hi', 'History']], k, 'ks') + '<div class="d3p k-' + k + '" data-k="k-' + k + '">' + o[0] + '</div>', o[1]];
}
D3.ph.musim = { html: d3Season };
