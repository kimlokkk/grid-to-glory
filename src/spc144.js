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

/* ---------- the spectator screen ---------- */
function spcPace(t) { return teamPace(t); }
function spcTeamA(t) { return 'data-act="pd-team" data-v="' + leagueOf(S) + ':' + t.id + '"'; }
function spcDrvA(d) { return 'data-act="pd-driver" data-v="' + leagueOf(S) + ':' + S.drivers.indexOf(d) + '"'; }
function spcBar(v, lo, hi) { return '<i class="spc-bar"><b style="width:' + Math.round(clamp((v - lo) / Math.max(1, hi - lo), 0.04, 1) * 100) + '%"></b></i>'; }
function spcHTML() {
  mgrGhost(S);
  var m = S.mgr, me = mgrPerson(S), n = seasonRounds(S), done = S.round >= n, ts = teamStandings(S), ds = driverStandings(S), out = spcOut(S) + (S.round > 0 ? 1 : 0);   /* the season under way counts once it has started */
  var pace = S.teams.slice().sort(function (a, b) { return spcPace(b) - spcPace(a); }), hiP = spcPace(pace[0]), loP = spcPace(pace[pace.length - 1]);
  var h = '<div class="top"><div class="brand">Grid to <b>Glory</b></div><div class="meta"><span>Season ' + S.season + ' · ' + (done ? 'Season over' : 'Round ' + (S.round + 1) + '/' + n) + '</span><button class="btn sm" data-act="menu">Menu</button></div></div><div class="stack spc">';
  /* who you are */
  var stage = m.offer ? 'Offer on the table' : m.stage === 'gap' ? 'A year away' : 'Waiting for a team';
  h += '<section class="spc-me"><small>Manager career · ' + stage + '</small><h2>' + esc(m.name) + '</h2>' +
    '<div class="spc-chips">' + (me ? '<span><b>' + leadR('tp', me) + '</b>Principal rating</span><span><b>' + Math.round(typeof stfRep === 'function' ? stfRep(S, me) : 0) + '</b>Reputation</span><span><b>' + me.age + '</b>Age</span>' : '') + '<span><b>' + Math.max(0, out) + '</b>' + (out === 1 ? 'Season' : 'Seasons') + ' away</span></div>' +
    '<p>' + (m.stage === 'gap' ? 'A year away from the paddock. When this season ends you join the list of principal candidates.' : m.offer ? 'A team has made you an offer. Look at what you would take over before you answer.' : 'Teams that need a principal choose from the list every winter.') +
    (!SPC.off && !m.offer ? ' If nobody calls, a team that needs a principal will by the winter before S' + (m.since + SPC.cap) + '.' : '') + '</p></section>';
  /* the offer, with what the team is */
  if (m.offer) {
    var ot = S.teams[m.offer.team], osh = (ot.sh || [])[(ot.sh || []).length - 1], oi = osh && osh.s === S.season - 1 ? osh.pos : 0, prk = pace.indexOf(ot) + 1, od = S.drivers.filter(function (d) { return d.team === ot.id; });
    h += '<section class="spc-card spc-offer" style="--tc:' + ot.color + '"><small>The offer</small><h3>' + esc(ot.name) + ' want you as team principal</h3>' +
      '<div class="spc-tiles"><div><small>Car pace</small><b>#' + prk + '</b><i>of ' + S.teams.length + '</i></div><div><small>Last season</small><b>' + (oi ? 'P' + oi : '—') + '</b><i>constructors</i></div><div><small>Prestige</small><b>' + (ot.prestige != null ? ot.prestige.toFixed(1) : '—') + '</b><i>of 10</i></div></div>' +
      '<p class="spc-dr">' + od.map(function (d) { return '<button ' + spcDrvA(d) + '>' + esc(d.name) + ' <b>' + ovr(d) + '</b></button>'; }).join('') + '</p>' +
      '<div class="row"><button class="btn pri" data-act="mgr-accept">Accept</button><button class="btn" data-act="mgr-decline">Turn it down</button><button class="btn" ' + spcTeamA(ot) + '>Team dossier</button></div></section>';
  }
  /* the race */
  var last = (S.rr || []).filter(function (e) { return e.s === S.season && (e.league || leagueOf(S)) === leagueOf(S); }).slice(-1)[0], li = last ? S.rr.indexOf(last) : -1;
  if (!m.offer) {
    var ci = !done ? S.cal[S.round] : null, c = ci != null ? CIRCUITS[ci] : null;
    h += '<section class="spc-card spc-race"><small>' + (done ? 'Season ' + S.season + ' is over' : 'Next · round ' + (S.round + 1) + ' of ' + n) + '</small><h3>' + (c ? esc(c.name) : 'The winter is next') + '</h3>' +
      (done ? '<button class="btn pri wide" data-act="mgr-winter">Go to the winter</button>' : '<div class="row"><button class="btn pri" data-act="mgr-race">Run the race</button><button class="btn" data-act="mgr-ff">Skip to the end</button></div>') + '</section>';
  }
  if (last) {
    var pod = last.c.slice(0, 3);
    h += '<section class="spc-card"><small>Last race · round ' + (last.r + 1) + '</small><h3>' + esc(CIRCUITS[last.ci].name) + '</h3><ol class="spc-pod">' + pod.map(function (r, k) { var t = S.teams[r[1]]; return '<li><b>P' + (k + 1) + '</b><span>' + (t ? tagT(t) : '') + ' ' + esc(r[0]) + '</span></li>'; }).join('') + '</ol><button class="btn sm" data-act="rr-open" data-v="' + li + '">Full result</button></section>';
  }
  /* constructors with car pace */
  h += '<section class="spc-card"><small>Constructors · tap a team for its dossier</small><table class="t spc-t"><thead><tr><th></th><th>Team</th><th class="r">Car</th><th class="r">Pts</th></tr></thead><tbody>' + ts.map(function (t, i) {
    return '<tr ' + spcTeamA(t) + '><td class="mono dim">' + (i + 1) + '</td><td>' + tagT(t) + ' ' + esc(t.name) + '</td><td class="r mono">#' + (pace.indexOf(t) + 1) + '</td><td class="r mono">' + t.pts + '</td></tr>'; }).join('') + '</tbody></table></section>';
  /* car pace by part */
  h += '<section class="spc-card"><small>Car pace · the package on track</small><table class="t spc-t spc-pace"><thead><tr><th></th><th>Team</th><th class="r">Pace</th><th class="r">Aero</th><th class="r">Eng</th><th class="r">Chas</th><th class="r">Rel</th></tr></thead><tbody>' + pace.map(function (t, i) {
    var k = t.car || {}; return '<tr ' + spcTeamA(t) + '><td class="mono dim">' + (i + 1) + '</td><td>' + tagT(t) + spcBar(spcPace(t), loP - 1, hiP) + '</td><td class="r mono"><b>' + spcPace(t).toFixed(1) + '</b></td><td class="r mono">' + Math.round(k.aero || 0) + '</td><td class="r mono">' + Math.round(k.engine || 0) + '</td><td class="r mono">' + Math.round(k.chassis || 0) + '</td><td class="r mono">' + Math.round(k.rel || 0) + '</td></tr>'; }).join('') + '</tbody></table></section>';
  /* drivers */
  h += '<section class="spc-card"><small>Drivers · tap a driver for the ratings</small><table class="t spc-t"><thead><tr><th></th><th>Driver</th><th class="r">OVR</th><th class="r">Pts</th></tr></thead><tbody>' + ds.map(function (d, i) {
    return '<tr ' + spcDrvA(d) + '><td class="mono dim">' + (i + 1) + '</td><td>' + tagD(d) + ' ' + esc(d.name) + ' <span class="dim">' + d.age + '</span></td><td class="r mono"><b>' + ovr(d) + '</b></td><td class="r mono">' + d.pts + '</td></tr>'; }).join('') + '</tbody></table></section>';
  /* pit walls */
  h += '<section class="spc-card"><small>Pit walls · the jobs you are after</small><table class="t spc-t"><thead><tr><th>Team</th><th>Principal</th><th class="r">Rating</th><th class="r">Until</th></tr></thead><tbody>' + S.teams.slice().sort(function (a, b) { return (a.dev && a.dev.tp ? leadR('tp', a.dev.tp) : 0) - (b.dev && b.dev.tp ? leadR('tp', b.dev.tp) : 0); }).map(function (t) {
    var p = t.dev && t.dev.tp; return '<tr ' + spcTeamA(t) + '><td>' + tagT(t) + '</td><td>' + (p ? esc(p.name) + (p.me ? ' <b>(you)</b>' : '') : '—') + '</td><td class="r mono">' + (p ? leadR('tp', p) : '—') + '</td><td class="r mono dim">' + (p && p.con && p.con.end != null ? 'S' + p.con.end : '—') + '</td></tr>'; }).join('') + '</tbody></table></section>';
  if (m.hist.length) h += '<section class="spc-card"><small>Your seasons</small><table class="t spc-t"><tbody>' + m.hist.slice().reverse().map(function (r) { return '<tr><td class="mono dim">S' + r.s + '</td><td>' + (r.t != null ? esc(r.tn) + ' · P' + r.wcc : r.stage === 'gap' ? 'Year away' : 'Without a team') + '</td><td class="r mono">' + (r.r != null ? r.r : '') + '</td></tr>'; }).join('') + '</tbody></table></section>';
  h += (typeof newsCard === 'function' ? newsCard('', 4) : '');
  return h + '</div>';
}
(function () {
  if (typeof vMgr !== 'function') return;
  var v0 = vMgr;
  vMgr = function () { if (SPC.off || !mgrOn(S) || (mgrTeam(S) && !S.mgr.offer)) return v0.apply(this, arguments); return spcHTML(); };
})();
