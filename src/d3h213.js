'use strict';
/* ===== 3.4 The driver career on a phone: shell, sheets, Home =====
   Drawn with the manager phone's kit (src/p3/ph.css) plus src/p3/d3.css. D3.ph[tab] = { html: function (S, t) -> page or [page, sheet] }; a tab without an
   entry keeps its old page. A sheet slides over the page: D3.st.sh names it. A computer, a reserve year and the spectator hub keep the old pages. */
var D3 = { on: true, ph: {}, st: { sh: '' } };
var D3_NAV = [['utama', 'Home', '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>'], ['musim', 'Season', '<path d="M8 4h8v6a4 4 0 0 1-8 0zM8 5H4c0 4 1 6 4 6M16 5h4c0 4-1 6-4 6M12 14v4M8 20h8"/>'], ['aku', 'You', '<path d="M4 15a8 8 0 0 1 16-2v3H11l-1 3H6a2 2 0 0 1-2-2zM11 16v-4h9"/>'],
  ['team', 'Team', '<path d="M3 15h2l2-4h7l3 4h4v3h-2M9.500 18h5M3 15v3h2"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>'], ['kerjaya', 'Career', '<path d="M4 8h16v11H4zM9 8V5h6v3M4 13h16"/>']];
function d3On() { return D3.on && P3.on && !P3.dead && !pcxOn() && !!S && S.mode === 'pro' && S.pi >= 0 && !S.sit && !S.playerRetired && !!me() && !!myTeam(); }
function d3Set(s) { return 'data-act="d3-q" data-v="' + s + '"'; }
function d3Tab(v) { return 'data-act="tab" data-v="' + v + '"'; }
function d3Go(v) { return 'data-act="d3-go" data-v="' + v + '"'; }   /* a tab on one of its views, d3y214.js */
function d3Row(ic, a, b, act, r, cls) { return '<button class="drw ' + (cls || '') + '" ' + act + '><s>' + ic + '</s><span><b>' + a + '</b><small>' + b + '</small></span><em>' + (r || '') + '</em><u></u></button>'; }
/* the cheapest skill that can still grow: { k, n, v, cost, ok } */
function d3Next(S) {
  var p = me(), L = PROGRESSION.stats.filter(function (k) { return p[k] < statCap(S, k); }).map(function (k) { return { k: k, n: (P3_AT.filter(function (x) { return x[0] === k; })[0] || [k, k])[1], v: p[k], cost: skillCost(p[k], S, k) }; }).sort(function (a, b) { return a.cost - b.cost; });
  if (!L.length) return null; L[0].ok = S.xp >= L[0].cost; return L[0];
}
/* what waits for you, the most important first: [icon, title, detail, action, urgent, tab] */
function d3Todo(S) {
  var L = [], w = S.market8 && S.market8.window, of = w && w.season === S.season ? w.offers.filter(function (o) { return o.status === 'open'; }).length : 0, sp = S.round === 0 ? (S.sponOffers || []).length : 0, over = S.round >= seasonRounds(S);
  if (of) L.push(['deal', p3Pl(of, 'contract offer'), 'Read ' + (of === 1 ? 'it' : 'them') + ' before they expire', d3Go('kerjaya|kt|co'), 1, 'kerjaya']);
  var ac = S.market8 && leagueOf(S) !== 'f1' && !S.market8.academy ? S.market8.academyOffers.filter(function (o) { return o.status === 'open' && o.season === S.season; }).length : 0;
  if (ac) L.push(['grad', p3Pl(ac, 'academy offer'), 'An F1 team will help pay your seat', d3Go('kerjaya|kt|co|sh|aca'), 1, 'kerjaya']);
  if (sp) L.push(['shake', p3Pl(sp, 'sponsor') + (sp === 1 ? ' wants' : ' want') + ' you', 'Pick before the first race', d3Go('kerjaya|kt|mo'), 1, 'kerjaya']);
  var c = S.clinch; if (c && c.s === S.season && c.lg === leagueOf(S) && c.d && c.d.me && !over) L.push(['cup', 'You are the champion', c.d.left ? 'With ' + p3Pl(c.d.left, 'race') + ' to spare' : 'Won at the last race', d3Set('sh|mis'), 0, '']);
  if (S.contract === 1 && !of && !over) L.push(['deal', 'Your contract ends this year', 'See which teams want you', d3Go('kerjaya|kt|co'), 0, 'kerjaya']);
  var g = rgWatch(S); if (g.state === 'warn') { var m = g.rows.filter(function (r) { return r.mine; })[0]; L.push(['news', g.kind === 'major' ? 'New rules next year' : 'Small rule change next year', m ? 'Your team: ' + RG_BANDS[m.band].t.charAt(0).toLowerCase() + RG_BANDS[m.band].t.slice(1) : 'See who it hurts', 'data-act="rg-open"', 0, '']); }
  var r = S.tst && S.tst.r; if (r && r.s === S.season && S.round === 0 && r.rows && r.rows.length) { var i = -1; r.rows.forEach(function (x, k) { if (x.t === me().team) i = k; }); L.push(['watch', 'Testing is done', i >= 0 ? 'Your team was ' + p3Ord(i + 1) + ' fastest' : 'See the times', 'data-act="tst-open"', 0, '']); }
  return L;
}
/* ---------- shell ---------- */
function d3Top(S, t) {
  var p = me(), n = driverStandings(S).indexOf(p) + 1;
  return '<header class="pht"><button class="ph1" ' + d3Tab('utama') + '><i>' + p3Logo(t, 27) + '</i><span><b>' + esc(p3Last(p)) + '</b><small>' + (S.round ? p3Ord(n) + ', ' + p3Pl(p.pts || 0, 'point') : leagueOf(S).toUpperCase() + ', season ' + S.season) + '</small></span></button><button class="ph2" ' + d3Go('aku|yt|sk') + ' aria-label="' + S.xp + ' XP"><s>' + p3I('star') + '</s><b>' + S.xp + ' XP</b></button><button class="phm" ' + d3Set('sh|menu') + ' aria-label="Menu"><svg viewBox="0 0 24 24" fill="none"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button></header>';
}
function d3Nav(S, tab) {
  var n = {}, x = d3Next(S); d3Todo(S).forEach(function (q) { if (q[4]) n[q[5]] = (n[q[5]] || 0) + 1; }); if (x && x.ok) n.aku = 1;
  return '<nav class="ptb">' + D3_NAV.map(function (q) { return '<button class="' + (tab === q[0] ? 'on' : '') + '" ' + d3Tab(q[0]) + (tab === q[0] ? ' aria-current="page"' : '') + '><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + q[2] + '</svg><span>' + q[1] + '</span>' + (n[q[0]] ? '<i>' + n[q[0]] + '</i>' : '') + '</button>'; }).join('') + '</nav>';
}
function d3Menu(S, t) {
  var row = function (ic, a, b, act) { return '<button class="qrw2" ' + act + '><s>' + ic + '</s><span><b>' + a + '</b><small>' + b + '</small></span><u></u></button>'; };
  return p3qSheet('<div class="qst"><s>' + p3Logo(t, 46) + '</s><span><b>' + esc(me().name) + '</b><small>' + esc(p3Short(t)) + ', season ' + S.season + '</small></span><button class="qx" data-act="d3-qx" aria-label="Close"></button></div>' +
    row(p3I('you'), 'Your profile', 'Career numbers and history', 'data-act="prof" data-v="d:' + me().id + '"') + row(P3_BOX, 'Saves and settings', 'Save to a file, sound, look', 'data-act="hub-settings"') + row(p3I('flag'), 'Main menu', 'Your career is saved', 'data-act="menu"')).replace(/p3-qx/g, 'd3-qx');
}
function d3Sheet(title, body, foot) { return p3qSheet('<div class="qhh1"><h2>' + title + '</h2><button class="qx" data-act="d3-qx" aria-label="Close"></button></div>' + body, '', foot).replace(/p3-qx/g, 'd3-qx'); }
function d3View() {
  if (typeof ensureDev === 'function') ensureDev(S);   /* as the old Home did: a new career gets its team plans on the first page */
  var t = myTeam(), tab = UI.tab, o; p3Load(); p3Url('bg_track');
  if (D3.st.tab !== tab) { D3.st.tab = tab; D3.st.sh = ''; }
  o = D3.ph[tab].html(S, t); var body = Array.isArray(o) ? o[0] : o, sh = Array.isArray(o) ? o[1] || '' : ''; if (D3.st.sh === 'menu') sh = d3Menu(S, t);
  p3Style(['dlg', 'ph', 'd3']);
  return '<div class="ph d3" style="' + p3Vars(t) + '">' + d3Top(S, t) + '<main class="qm d-' + tab + '" data-p="' + tab + '" data-k="d-' + tab + '">' + body + '</main>' + d3Nav(S, tab) + sh + '</div>';
}
/* ---------- Home ---------- */
function d3Hero(S, t) {
  var n = seasonRounds(S), p = me(), ds = driverStandings(S), i = ds.indexOf(p), bg = '<i class="bgi" style="--bgs:' + scnCss(scnKey(S.cal[Math.min(S.round, n - 1)])) + '"></i>', hel = '<button class="dhm" data-act="prof" data-v="d:' + p.id + '" aria-label="Your profile">' + helmetSVG(p, 232) + '</button>';
  var st = function (a, b) { return '<div><b>' + a + '</b><small>' + b + '</small></div>'; }, dl = hpOvrDelta(p), o = ds[i ? i - 1 : 1], gap = o ? Math.abs(p.pts - o.pts) : 0, fc = S.round < n ? d3Plan(S).focus : 0;
  var stats = '<div class="dst">' + (S.round ? st(p3Ord(i + 1), !gap ? 'Level on points' : i ? p3Pl(gap, 'point') + ' behind' : p3Pl(gap, 'point') + ' clear') : st('S' + S.season, 'New season')) + st(ovr(p), 'Rating' + (dl ? ', ' + (dl > 0 ? 'up ' : 'down ') + Math.abs(dl) : '')) + (S.round < n ? st(fc, 'Focus') : st(p.wins || 0, p.wins === 1 ? 'Win' : 'Wins')) + '</div>';
  if (S.round >= n) {
    var rev = S.revSeen === S.season && !S.lastSummary;
    return '<section class="dhr">' + bg + '<div class="a"><small>' + n + ' of ' + n + ' races done</small><h1>' + (rev ? 'Season ' + (S.season + 1) + ' is next' : 'Season ' + S.season + ' is over') + '</h1><p>' + (rev ? '<button class="dlk" data-act="rev-open">Season ' + S.season + ' review</button>' : '<span>' + p3Ord(i + 1) + ', ' + p3Pl(p.pts || 0, 'point') + '</span>') + '</p></div>' + hel + stats + '<button class="dgo" data-act="' + (rev ? 'season-start">Start season ' + (S.season + 1) : 'season-end">See your season') + '</button></section>';
  }
  var ci = S.cal[S.round], c = circuitFor(S, ci), hold = S.wkHold && S.wkHold.key === wkHoldKey(S);
  return '<section class="dhr">' + bg + '<div class="a"><small>' + p3FlagC(ci) + 'Round ' + (S.round + 1) + ' of ' + n + '</small><h1' + (c.name.length > 13 ? ' class="' + (c.name.length > 16 ? 'l2' : 'l1') + '"' : '') + '>' + esc(c.name) + '</h1><p><span><s class="w">' + p3I('lap') + '</s>' + laps2(c) + ' laps</span><span><s>' + p3I(c.rain >= 0.2 ? 'rain' : 'sun') + '</s>' + Math.round(c.rain * 100) + '% rain</span></p></div><button class="pmb" data-act="th" data-v="' + ci + '" aria-label="Circuit guide">' + p3Trk(ci, 'pmp') + '</button>' + hel + stats +
    '<button class="dgo" data-act="wk-start" data-lights="1"><span class="hp-lights" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><b>' + (hold ? 'Back to the weekend' : 'Race weekend') + '</b></button></section>';
}
function d3Mis(S) { var p = me(), o = p.obj, s = o && objStatus(S, p); return o ? { t: esc(o.txt.charAt(0).toUpperCase() + o.txt.slice(1)).replace(/\bP(\d+)\b/g, function (m, x) { return p3Ord(+x); }), k: s ? s.k : 'new', s: s ? p3Pp(S.round >= seasonRounds(S) ? s.txt.replace(/^(On track|Close|Behind): (.*) now$/, 'You finished $2') : s.txt) : '' } : null; }
function d3Rival(S) { var r = S.rival, d = r && r.season === S.season ? S.drivers[r.di] : null; return d ? { d: d, w: r.w, l: r.l } : null; }
function d3Rows(S) {
  var T = d3Todo(S), p = me(), h = '', x = d3Next(S), f = p.training && p.mind ? effectiveTraining(p) : null, m = d3Mis(S), r = d3Rival(S), l = leagueOf(S), a = T[0], over = S.round >= seasonRounds(S);
  if (a) h += d3Row(p3I(a[0]), esc(a[1]), T.length > 1 ? 'and ' + (T.length - 1) + ' more' : esc(a[2]), T.length > 1 ? d3Set('sh|todo') : a[3], '', a[4] ? 'hot' : '');
  if (f && !over) h += d3Row(p3I('gym'), 'Training', f.slots.map(function (k) { return TRAINING.focuses[k].replace(' / Tyre', ''); }).filter(function (k, i, L) { return L.indexOf(k) === i; }).join(' and '), d3Go('aku|yt|tr'), p.mind.fatigue >= 55 ? '<i class="bad">Tired</i>' : TRAINING.intensity[f.intensity].n);
  h += x ? d3Row(p3I('up'), 'Skills', x.ok ? 'You can raise ' + x.n + ' to ' + (x.v + 1) : (x.cost - S.xp) + ' more XP for ' + x.n + ' ' + (x.v + 1), d3Go('aku|yt|sk'), x.ok ? '<i class="gd">Ready</i>' : S.xp + ' XP') : d3Row(p3I('up'), 'Skills', 'Every skill is at its limit', d3Go('aku|yt|sk'), S.xp + ' XP');
  if (m) h += d3Row(p3I('target'), 'Mission', m.t.replace(/ in the (drivers’ )?championship$/, ''), d3Set('sh|mis'), m.k === 'ok' ? '<i class="gd">' + (S.round >= seasonRounds(S) ? 'Done' : 'On track') + '</i>' : m.k === 'mid' ? (S.round >= seasonRounds(S) ? 'Missed' : 'Close') : m.k === 'bad' ? '<i class="bad">' + (S.round >= seasonRounds(S) ? 'Missed' : 'Behind') + '</i>' : '');
  if (l !== 'f1') { var q = S.market8.license; h += d3Row(p3I('grad'), 'Road to F1', q.earned ? 'You have your F1 licence' : 'F1 licence points', d3Go('kerjaya|kt|co'), q.earned ? '<i class="gd">Done</i>' : clamp(q.points, 0, 40) + ' of 40'); }
  if (r) h += d3Row('<i class="hh">' + helmetSVG(r.d, 36) + '</i>', 'Rival: ' + esc(p3Last(r.d)), r.w + r.l ? r.w > r.l ? 'You are ahead' : r.w < r.l ? 'He is ahead' : 'It is level' : 'The duel starts at the next race', d3Set('sh|riv'), r.w + '–' + r.l);
  return h;
}
function d3Home(S, t) {
  var sh = '', k = D3.st.sh;
  if (k === 'todo') sh = d3Sheet('For you', d3Todo(S).map(function (x) { return '<button class="qrw2 ' + (x[4] ? 'red' : '') + '" ' + x[3] + '><s>' + p3I(x[0]) + '</s><span><b>' + esc(x[1]) + '</b><small>' + esc(x[2]) + '</small></span><u></u></button>'; }).join(''));
  if (k === 'mis') sh = d3MisSheet(S); if (k === 'riv' && d3Rival(S)) sh = d3RivSheet(S, t);
  return [d3Hero(S, t) + '<section class="drl"><h3>' + (S.round >= seasonRounds(S) ? 'Before the winter' : 'Before the race') + '</h3>' + d3Rows(S) + '</section>', sh];
}
function d3MisSheet(S) {
  var p = me(), m = d3Mis(S), ds = driverStandings(S), i = ds.indexOf(p), a = clamp(i - 2, 0, Math.max(0, ds.length - 5));
  return d3Sheet(m ? 'Mission' : 'Championship', (m ? p3qNote('target', m.t, m.k === 'new' ? 'The team set this for the season.' : m.s + '.', m.k === 'bad' ? 'am' : 'gr') : '') + '<div class="pst dst5">' + ds.slice(a, a + 5).map(function (d, j) { return '<div class="' + (d === p ? 'me' : '') + '"><span>' + (a + j + 1) + '</span>' + p3Logo(S.teams[d.team], 24) + '<b>' + esc(p3Last(d)) + '</b><em>' + (d.pts || 0) + '</em></div>'; }).join('') + '</div>' + (m ? '<p class="dtx">Do it and the team will want to keep you. Miss it and your seat is in danger.</p>' : ''), '<button class="qgo dk" data-act="tab" data-v="kej">Full standings</button>');
}
function d3RivSheet(S, t) {
  var r = d3Rival(S), p = me(), d = r.d, F = S.teams[d.team], bar = function (n, a, b) { return '<div class="dvs"><b class="' + (a >= b ? 'w' : '') + '">' + a + '</b><span>' + n + '</span><b class="' + (b >= a ? 'w' : '') + '">' + b + '</b></div>'; };
  return d3Sheet('Your rival', '<section class="dtf" style="--rc:' + p3Ink(F.color) + '"><i>' + scnFace(p, t) + '</i><strong>' + r.w + '–' + r.l + '</strong><i>' + scnFace(d, F) + '</i><p><b>' + esc(p3Last(p)) + '</b><b>' + esc(p3Last(d)) + '</b></p></section>' + bar('Points', p.pts || 0, d.pts || 0) + bar('Rating', ovr(p), ovr(d)) + bar('Wins', p.wins || 0, d.wins || 0) + bar('Podiums', p.pods || 0, d.pods || 0) +
    '<p class="dtx">The score counts who finished ahead in each race this season.</p>', '<button class="qgo dk" data-act="prof" data-v="d:' + d.id + '">His profile</button>');
}
D3.ph.utama = { html: d3Home };
/* ---------- wiring ---------- */
(function () {
  if (typeof A === 'undefined' || typeof vHub !== 'function') return;
  A['d3-q'] = function (d) { var p = String(d.v).split('|'); for (var i = 0; i < p.length; i += 2) D3.st[p[i]] = p[i + 1]; render(); };
  A['d3-qx'] = function () { D3.st.sh = ''; render(); };
  var t0 = A.tab; A.tab = function () { D3.st.sh = ''; return t0.apply(this, arguments); };
  var h0 = vHub; vHub = function () {
    if (S && S.mode === 'pro') selectHubTab(UI.tab);
    if (d3On() && D3.ph[UI.tab]) { try { return d3View(); } catch (e) { p3Fail('driver ' + UI.tab, e); } }
    return h0.apply(this, arguments);
  };
  if (typeof document !== 'undefined') document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.querySelector('.d3 .qov') && !document.querySelector('#modal > *')) A['d3-qx'](); });
})();
