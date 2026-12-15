'use strict';
/* ===== 2.48.0: watching the paddock between jobs, and a call within five seasons =====
   After retiring to become a principal, the waiting screen (vMgr) showed points tables and news only, although the world
   keeps a full dossier of every team and driver (paddock42: car parts, staff, money, ratings). Sim from the player's S18
   save, 8 runs: the first offer came 2 to 7 empty seasons later (S21 x3, S23, S24 x2, S25, S26).
   - Spectator screen for the years without a team (year away, waiting, an offer on the table): the next race and the
     buttons to run it, the last race (podium, full result), constructors with car pace, the car-pace ranking by part,
     every driver with rating, who runs each pit wall, news. Every team and driver opens its paddock dossier.
   - A call within SPC.cap seasons: at the winter that would make it SPC.cap + 1 seasons out of the paddock, a team that
     needs a principal (one of the slower half, the weakest pit wall first) offers the job. Turn it down and the next
     winter brings another call. */
var SPC = { v: 1, off: false, cap: 5 };
function spcOut(S, N) { var m = S.mgr; return m && m.since != null ? (N == null ? S.season : N) - m.since : 0; }
/* the team that needs a principal most: slower half of the grid, weakest principal first */
function spcNeedy(S) {
  var ts = S.teams.slice().sort(function (a, b) { return teamPower(a) - teamPower(b); }).slice(0, Math.ceil(S.teams.length / 2));
  var r = function (t) { return t.dev && t.dev.tp ? leadR('tp', t.dev.tp) : 0; };
  return ts.sort(function (a, b) { return r(a) - r(b); })[0] || null;
}
function spcCall(S, N) {
  var m = S.mgr; if (SPC.off || !mgrOn(S) || m.stage !== 'pool' || m.offer || mgrTeam(S) || spcOut(S, N) < SPC.cap) return null;
  var me = mgrPerson(S), t = spcNeedy(S); if (!me || !t) return null;
  var pool = leadPool(S), old = t.dev.tp;
  if (old && !old.me) { leadRelease(S, old, N, false); old.status = 'free'; old.idle = 0; pool.tp.push(old); }
  pool.tp = pool.tp.filter(function (q) { return q !== me; });
  me.con = staffCon(S, me.skill, false); me.con.end = N + me.con.len - 1; t.dev.tp = me; leadHire(S, me, t, N, 'tp');
  m.offer = { team: t.id, s: N, late: 1 };
  pushNews(S, { k: 'garage', kick: 'PADDOCK', t: t.id, s: N, r: 0, head: t.name + ' call ' + m.name, sub: 'After ' + spcOut(S, N) + ' seasons away from the pit wall, a team that needs a principal offers the job.' });
  mgrGhost(S);
  return t;
}
(function () {
  if (typeof mgrAfterMarket !== 'function') return;
  var a0 = mgrAfterMarket;
  mgrAfterMarket = function (S, N) { a0.apply(this, arguments); try { spcCall(S, N); } catch (e) { } };
})();

/* ---------- the spectator screen: a game screen with tabs ---------- */
var SPCT = [['race', 'Race'], ['teams', 'Teams'], ['cars', 'Cars'], ['drivers', 'Drivers'], ['staff', 'Pit walls'], ['years', 'Years']];
function spcPace(t) { return teamPace(t); }
function spcTeamA(t) { return 'data-act="pd-team" data-v="' + leagueOf(S) + ':' + t.id + '"'; }
function spcDrvA(d) { return 'data-act="pd-driver" data-v="' + leagueOf(S) + ':' + S.drivers.indexOf(d) + '"'; }
function spcBar(v, lo, hi, col) { return '<i class="spc-bar"><b style="width:' + Math.round(clamp((v - lo) / Math.max(1, hi - lo), 0.04, 1) * 100) + '%' + (col ? ';background:' + col : '') + '"></b></i>'; }
function spcRow(t, attrs, inner) { return '<button class="spc-row" style="--tc:' + t.color + '" ' + attrs + '>' + inner + '</button>'; }
function spcTabRace(c) {
  var S0 = S, n = seasonRounds(S), done = S.round >= n, h = '';
  var ci = !done ? S.cal[S.round] : null, cc = ci != null ? CIRCUITS[ci] : null;
  if (!S.mgr.offer) h += '<section class="spc-race"><small>' + (done ? 'Season ' + S.season + ' is over' : 'Next · round ' + (S.round + 1) + ' of ' + n) + '</small><h3>' + (cc ? esc(cc.name) : 'The winter is next') + '</h3>' + (cc ? '<p>' + esc(cc.loc || '') + ' · ' + cc.laps + ' laps</p>' : '<p>Staff moves, driver deals and the new cars happen over the winter.</p>') +
    (done ? '<button class="btn pri wide" data-act="mgr-winter">Go to the winter</button>' : '<div class="spc-go"><button class="btn pri" data-act="mgr-race">Run the race</button><button class="btn" data-act="mgr-ff">Skip to the end</button></div>') + '</section>';
  var last = c.last, li = last ? S.rr.indexOf(last) : -1;
  if (last) h += '<section class="spc-card"><small>Last race · round ' + (last.r + 1) + '</small><h3>' + esc(CIRCUITS[last.ci].name) + '</h3><div class="spc-podium">' + last.c.slice(0, 3).map(function (r, k) { var t = S.teams[r[1]]; return '<div class="p' + (k + 1) + '" style="--tc:' + (t ? t.color : '#888') + '"><b>' + (k + 1) + '</b><span>' + esc(r[0]) + '</span><i>' + (t ? t.short : '') + '</i></div>'; }).join('') + '</div><button class="btn sm" data-act="rr-open" data-v="' + li + '">Full result</button></section>';
  var ts = teamStandings(S).slice(0, 3), ds = driverStandings(S).slice(0, 3);
  h += '<section class="spc-card"><small>Title fight · S' + S.season + '</small><div class="spc-two"><div><i>Drivers</i>' + ds.map(function (d, i) { return '<p><b>' + (i + 1) + '</b> ' + esc(d.name.split(' ').pop()) + ' <span>' + d.pts + '</span></p>'; }).join('') + '</div><div><i>Constructors</i>' + ts.map(function (t, i) { return '<p><b>' + (i + 1) + '</b> ' + esc(t.short) + ' <span>' + t.pts + '</span></p>'; }).join('') + '</div></div></section>';
  return h;
}
function spcTabTeams(c) {
  return '<section class="spc-card"><small>Constructors · tap a team for its dossier</small><div class="spc-list">' + teamStandings(S).map(function (t, i) {
    return spcRow(t, spcTeamA(t), '<b class="n">' + (i + 1) + '</b><span class="nm">' + esc(t.name) + '<i>car #' + (c.pace.indexOf(t) + 1) + ' · ' + t.wins + ' wins</i></span><b class="v">' + t.pts + '</b>'); }).join('') + '</div></section>';
}
function spcTabCars(c) {
  return '<section class="spc-card"><small>Car pace · the package on track</small><div class="spc-list">' + c.pace.map(function (t, i) {
    var k = t.car || {};
    return spcRow(t, spcTeamA(t), '<b class="n">' + (i + 1) + '</b><span class="nm">' + esc(t.short) + spcBar(spcPace(t), c.loP - 1, c.hiP, t.color) + '<i>aero ' + Math.round(k.aero) + ' · eng ' + Math.round(k.engine) + ' · chas ' + Math.round(k.chassis) + ' · rel ' + Math.round(k.rel) + '</i></span><b class="v">' + spcPace(t).toFixed(1) + '</b>'); }).join('') + '</div></section>';
}
function spcTabDrivers() {
  return '<section class="spc-card"><small>Drivers · tap a driver for the ratings</small><div class="spc-list">' + driverStandings(S).map(function (d, i) {
    var t = S.teams[d.team]; return spcRow(t, spcDrvA(d), '<b class="n">' + (i + 1) + '</b><span class="nm">' + esc(d.name) + '<i>' + t.short + ' · age ' + d.age + ' · ' + d.pts + ' pts</i></span><b class="v">' + ovr(d) + '<i>OVR</i></b>'); }).join('') + '</div></section>';
}
function spcTabStaff() {
  var r = function (t) { return t.dev && t.dev.tp ? leadR('tp', t.dev.tp) : 0; };
  return '<section class="spc-card"><small>Pit walls · weakest principal first: the jobs you are after</small><div class="spc-list">' + S.teams.slice().sort(function (a, b) { return r(a) - r(b); }).map(function (t) {
    var p = t.dev && t.dev.tp, d = t.dev && t.dev.tdp;
    return spcRow(t, spcTeamA(t), '<b class="n">' + esc(t.short) + '</b><span class="nm">' + (p ? esc(p.name) + (p.me ? ' (you)' : '') : '—') + '<i>' + (p && p.con && p.con.end != null ? 'contract to S' + p.con.end : '') + (d ? ' · director ' + esc(d.name) + ' ' + leadR('td', d) : '') + '</i></span><b class="v">' + (p ? leadR('tp', p) : '—') + '<i>rating</i></b>'); }).join('') + '</div></section>';
}
function spcTabYears() {
  var from = typeof splFrom === 'function' ? Math.max(1, splFrom(S)) : S.season - 5, arc = (S.arcv || []).filter(function (x) { return (x.lg || 'f1') === leagueOf(S) && x.s >= from; });
  var h = '<section class="spc-card"><small>Champions since S' + from + '</small><div class="spc-years">' + (arc.length ? arc.map(function (e) { var d = (e.d || [])[0], t = (e.t || [])[0]; return '<div><b>S' + e.s + '</b><span style="--tc:' + (d ? d.tc : '#888') + '">' + (d ? esc(d.n) + ' <i>' + d.tm + '</i>' : '—') + '</span><span style="--tc:' + (t ? t.c : '#888') + '">' + (t ? esc(t.sh) + ' <i>' + t.pts + ' pts</i>' : '—') + '</span></div>'; }).join('') : '<p class="dim">No finished season since you left yet.</p>') + '</div></section>';
  var sp = S.spl && S.spl.pace ? S.spl.pace.filter(function (x) { return x.s >= from && x.at === 'start'; }) : [];
  if (sp.length) h += '<section class="spc-card"><small>Car pace at the start of each season</small><div class="spc-scroll"><table class="t spc-t"><thead><tr><th>Team</th>' + sp.map(function (x) { return '<th class="r">S' + x.s + '</th>'; }).join('') + '<th class="r">Now</th></tr></thead><tbody>' + S.teams.slice().sort(function (a, b) { return spcPace(b) - spcPace(a); }).map(function (t) {
    return '<tr ' + spcTeamA(t) + '><td>' + tagT(t) + '</td>' + sp.map(function (x) { var y = x.p.filter(function (q) { return q[0] === t.id; })[0]; return '<td class="r mono">' + (y ? y[1].toFixed(1) : '—') + '</td>'; }).join('') + '<td class="r mono"><b>' + spcPace(t).toFixed(1) + '</b></td></tr>'; }).join('') + '</tbody></table></div></section>';
  h += '<section class="spc-card"><small>The whole story in one block</small><p class="dim" style="margin:0">Standings and champions by season, each car\'s pace journey, every winter\'s staff moves and the lineups now, as text for a story.</p><button class="btn pri" data-act="sp-open" data-v="years">Story pack · paddock years</button></section>';
  return h;
}
function spcHTML() {
  mgrGhost(S);
  var m = S.mgr, me = mgrPerson(S), n = seasonRounds(S), done = S.round >= n, out = spcOut(S) + (S.round > 0 ? 1 : 0);   /* the season under way counts once it has started */
  var pace = S.teams.slice().sort(function (a, b) { return spcPace(b) - spcPace(a); });
  var c = { pace: pace, hiP: spcPace(pace[0]), loP: spcPace(pace[pace.length - 1]), last: (S.rr || []).filter(function (e) { return e.s === S.season && (e.league || leagueOf(S)) === leagueOf(S); }).slice(-1)[0] };
  var tab = SPCT.some(function (x) { return x[0] === UI.spcTab; }) ? UI.spcTab : 'race';
  var h = '<div class="top"><div class="brand">Grid to <b>Glory</b></div><div class="meta"><span>Season ' + S.season + ' · ' + (done ? 'Season over' : 'Round ' + (S.round + 1) + '/' + n) + '</span><button class="btn sm" data-act="menu">Menu</button></div></div><div class="stack spc">';
  var stage = m.offer ? 'Offer on the table' : m.stage === 'gap' ? 'A year away' : 'Waiting for a team';
  h += '<section class="spc-me"><small>Manager career · ' + stage + '</small><h2>' + esc(m.name) + '</h2>' +
    '<div class="spc-chips">' + (me ? '<span><b>' + leadR('tp', me) + '</b>Rating</span><span><b>' + Math.round(typeof stfRep === 'function' ? stfRep(S, me) : 0) + '</b>Rep.</span><span><b>' + me.age + '</b>Age</span>' : '') + '<span><b>' + Math.max(0, out) + '</b>' + (out === 1 ? 'Season' : 'Seasons') + ' away</span></div>' +
    '<p>' + (m.stage === 'gap' ? 'A year away from the paddock. When this season ends you join the list of principal candidates.' : m.offer ? 'A team has made you an offer. Look at what you would take over before you answer.' : 'Teams that need a principal choose from the list every winter.') +
    (!SPC.off && !m.offer ? ' If nobody calls, a team that needs a principal will by the winter before S' + (m.since + SPC.cap) + '.' : '') + '</p></section>';
  if (m.offer) {
    var ot = S.teams[m.offer.team], osh = (ot.sh || [])[(ot.sh || []).length - 1], oi = osh && osh.s === S.season - 1 ? osh.pos : 0, prk = pace.indexOf(ot) + 1, od = S.drivers.filter(function (d) { return d.team === ot.id; });
    h += '<section class="spc-card spc-offer" style="--tc:' + ot.color + '"><small>The offer</small><h3>' + esc(ot.name) + ' want you as team principal</h3>' +
      '<div class="spc-tiles"><div><small>Car pace</small><b>#' + prk + '</b><i>of ' + S.teams.length + '</i></div><div><small>Last season</small><b>' + (oi ? 'P' + oi : '—') + '</b><i>constructors</i></div><div><small>Prestige</small><b>' + (ot.prestige != null ? ot.prestige.toFixed(1) : '—') + '</b><i>of 10</i></div></div>' +
      '<p class="spc-dr">' + od.map(function (d) { return '<button ' + spcDrvA(d) + '>' + esc(d.name) + ' <b>' + ovr(d) + '</b></button>'; }).join('') + '</p>' +
      '<div class="row"><button class="btn pri" data-act="mgr-accept">Accept</button><button class="btn" data-act="mgr-decline">Turn it down</button><button class="btn" ' + spcTeamA(ot) + '>Team dossier</button></div></section>';
  }
  h += '<nav class="spc-tabs">' + SPCT.map(function (x) { return '<button class="' + (x[0] === tab ? 'on' : '') + '" data-act="spc-tab" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</nav>';
  h += ({ race: spcTabRace, teams: spcTabTeams, cars: spcTabCars, drivers: spcTabDrivers, staff: spcTabStaff, years: spcTabYears })[tab](c);
  if (tab === 'race') h += (typeof newsCard === 'function' ? newsCard('', 4) : '');
  return h + '</div>';
}
if (typeof A !== 'undefined') A['spc-tab'] = function (d) { UI.spcTab = d.v; render(); };
(function () {
  if (typeof vMgr !== 'function') return;
  var v0 = vMgr;
  vMgr = function () { if (SPC.off || !mgrOn(S) || (mgrTeam(S) && !S.mgr.offer)) return v0.apply(this, arguments); return spcHTML(); };
})();
