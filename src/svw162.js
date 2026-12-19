'use strict';
/* ===== 2.66.0: the spectator years in the driver's hub style =====
   Between principal jobs (a year away, in the pool, an offer on the table) the game showed one long page (spc144): a status card,
   a row of text tabs and lists. The player asked for the driver's look: the same frame (side menu on a computer, bottom bar on a
   phone, the top bar) and the same pieces (broadcast race hero with the start lights, a licence card, the TV timing tower,
   coming up), with what a principal-in-waiting can see:
     Home      the next race (watch it, or skip to the end; the winter when the season is over), the offer when there is one,
               the paddock pass (principal rating, reputation, age, seasons away, the call deadline), the drivers' timing tower
               with the constructors' leader, the jobs to watch (weakest pit walls), the last race podium, coming up, news
     Season    drivers and constructors (every row opens the dossier), the calendar with each round's winner
     Cars      car pace by part, the pace at the start of each season
     Pit walls every team's principal and director, weakest first
     Career    your record as a driver, your seasons away, ties to your old teams, champions by year, story pack, Hall of Fame
   The data and actions are spc144's and mgr116's. SVW.off restores the spc144 page. */
var SVW = { v: 1, off: false };
var SVWT = [['home', 'Home', 'utama'], ['season', 'Season', 'musim'], ['cars', 'Cars', 'team'], ['staff', 'Pit walls', 'aku'], ['career', 'Career', 'kerjaya']];
function svwOn(S) { return !SVW.off && typeof spcHTML === 'function' && !SPC.off && mgrOn(S) && !(mgrTeam(S) && !S.mgr.offer); }
function svwCtx() {
  var pace = S.teams.slice().sort(function (a, b) { return spcPace(b) - spcPace(a); });
  return { pace: pace, hiP: spcPace(pace[0]), loP: spcPace(pace[pace.length - 1]), last: (S.rr || []).filter(function (e) { return e.s === S.season && (e.league || leagueOf(S)) === leagueOf(S); }).slice(-1)[0] };
}
function svwAway(S) { return Math.max(1, spcOut(S) + 1); }
/* the F1 record from the archive: the career totals (S.career) also count the junior years */
function svwF1(S) {
  var m = S.mgr, f = { s: 0, w: 0, pd: 0, pl: 0, ti: 0 }, L = typeof arAll === 'function' ? arAll(S, 'f1').filter(function (x) { return x.src !== 'live'; }) : [];
  L.forEach(function (x) { var d = (x.d || []).filter(function (q) { return q.n === m.name; })[0]; if (!d) return; f.s++; f.w += d.w || 0; f.pd += d.pd || 0; f.pl += d.pl || 0; if (x.ch === m.name) f.ti++; });
  if (!f.s) { f = { s: m.ns || 0, w: (m.sh || []).reduce(function (a, r) { return a + (r.wins || 0); }, 0), pd: m.pods || 0, pl: 0, ti: (m.sh || []).filter(function (r) { return r.pos === 1; }).length }; }
  return f;
}
/* ties to the old teams, as mgrMakePerson will set them when he joins the list */
function svwBond(S) { var b = {}; (S.mgr.sh || []).forEach(function (h) { var t = typeof tkoTeamBy === 'function' ? tkoTeamBy(S, h.t) : null; if (t) b[t.id] = Math.min(20, (b[t.id] || 0) + 3 + (h.pos === 1 ? 5 : 0)); }); return b; }
/* ---------- home ---------- */
function svwHero() {
  var n = seasonRounds(S), t = S.teams[S.mgr.home != null ? S.mgr.home : 0] || S.teams[0], tc = t ? t.color : '#c9a646';
  if (S.round >= n) return '<section class="hp-hero done" style="--tc:' + tc + '"><div class="hp-hero-main"><span class="hp-eyebrow"><i class="hp-chq"></i>Season ' + S.season + ' · chequered flag</span><h1>Season over</h1><p class="hp-loc">Staff moves, driver deals and the teams that need a principal: it all happens over the winter.</p></div>' +
    '<button class="hp-go plain" data-act="mgr-winter"><span class="hp-go-t">Go to the winter<small>The market, then season ' + (S.season + 1) + '</small></span><span class="hp-go-arrow">→</span></button></section>';
  var ci = S.cal[S.round], c = circuitFor(S, ci), rain = Math.round(c.rain * 100), lights = ''; for (var i = 0; i < 5; i++) lights += '<i></i>';
  return '<section class="hp-hero svw-hero" style="--tc:' + tc + '"><div class="hp-hero-main"><span class="hp-eyebrow"><i class="hp-live"></i>Round ' + (S.round + 1) + ' / ' + n + ' · from the stands</span>' +
    '<div class="hp-title">' + flagSVG(ci, 44) + '<h1>' + c.name + '</h1></div><p class="hp-loc">' + c.loc + ' · ' + laps2(c) + ' laps × ' + c.km.toFixed(1) + ' km</p>' +
    '<div class="hp-fcs">' + hpFc('Rain', rain + '%', rain >= 45 ? 3 : rain >= 20 ? 2 : 1) + hpFc('Tyre wear', c.wear < 0.95 ? 'Low' : c.wear < 1.15 ? 'Medium' : 'High', c.wear < 0.95 ? 1 : c.wear < 1.15 ? 2 : 3) +
    hpFc('Overtaking', c.ot < 0.5 ? 'Easy' : c.ot < 0.7 ? 'Medium' : 'Hard', c.ot < 0.5 ? 1 : c.ot < 0.7 ? 2 : 3) + hpFc('Engine', c.pw >= 0.55 ? 'Key' : c.pw <= 0.4 ? 'Minor' : 'Medium', c.pw >= 0.55 ? 3 : c.pw <= 0.4 ? 1 : 2) + '</div></div>' +
    '<div class="hp-hero-art">' + hpTrackSVG(ci) + '</div>' +
    (S.mgr.offer ? '<p class="svw-hold">Answer the offer first: the season waits for you.</p>' :
      '<button class="hp-go" data-act="mgr-race" data-lights="1"><span class="hp-lights" aria-hidden="true">' + lights + '</span><span class="hp-go-t">Watch the race<small>Lights out, then the result</small></span><span class="hp-go-arrow">→</span></button>' +
      '<button class="svw-skip" data-act="mgr-ff">Skip to the end of the season ›</button>') + '</section>';
}
function svwPass() {
  var m = S.mgr, p = S.bench || S.drivers[-1], me = mgrPerson(S), home = S.teams[m.home] || S.teams[0], out = svwAway(S);
  var stage = m.offer ? 'Offer on the table' : m.stage === 'gap' ? 'A year away' : 'In the candidates\' pool';
  var f1 = svwF1(S), r = me ? leadR('tp', me) : null, rep = me && typeof stfRep === 'function' ? Math.round(stfRep(S, me)) : null, due = m.since + SPC.cap;
  var box = r != null ? '<div class="hp-lic-ovr"><small>TP</small><b>' + r + '</b><em>rating</em></div>' : '<div class="hp-lic-ovr"><small>Titles</small><b>' + f1.ti + '</b><em>F1 titles</em></div>';
  var s1 = rep != null ? '<div class="hp-stat"><small>Reputation</small><b>' + rep + '</b><span>titles, wins, your name</span></div>' : '<div class="hp-stat"><small>F1 wins</small><b>' + f1.w + '</b><span>' + f1.s + ' F1 seasons</span></div>';
  return '<article class="hp-lic svw-lic" style="--tc:' + (home ? home.color : '#c9a646') + '"><span class="hp-lic-num" aria-hidden="true">TP</span>' +
    '<header><span>Paddock pass</span><span>' + esc(stage) + '</span></header>' +
    '<div class="hp-lic-id">' + (p ? helmetSVG(p, 104, false) : '') +
    '<span class="hp-lic-name"><b>' + esc(m.name) + '</b><span>' + (typeof flagE === 'function' ? flagE(m.nat) + ' ' + natName(m.nat) : esc(m.nat || '')) + ' · age ' + (me ? me.age : (m.age || 0) + spcOut(S)) + '</span><span class="hp-lic-team"><i></i>' + (me ? 'Principal candidate' : 'Joins the list S' + m.joinAt) + '</span></span></div>' + box +
    '<div class="hp-lic-stats">' + s1 +
    '<div class="hp-stat"><small>Away</small><b>Year ' + out + '</b><span>since S' + m.since + '</span></div>' +
    '<div class="hp-stat"><small>The call</small><b>' + (m.offer ? 'Now' : SPC.off ? 'Open' : 'By S' + due) + '</b><span>' + (m.offer ? 'answer above' : SPC.off ? 'no guarantee' : 'at the latest') + '</span></div></div></article>';
}
function svwTower() {
  var ds = driverStandings(S), ts = teamStandings(S), L = ds.slice(0, 6), ld = ds[0], p2 = ds[1], tl = ts[0];
  var h = '<article class="hp-tower"><header><span>Drivers’ championship</span><span>' + (S.round ? 'After R' + S.round : 'Pre-season') + '</span></header><ol>';
  L.forEach(function (d, i) { var g = ld.pts - d.pts; h += '<li style="--tc:' + S.teams[d.team].color + '"><span class="pos">' + (i + 1) + '</span><i></i><b>' + esc(d.code || d.name.slice(0, 3).toUpperCase()) + '</b><span class="nm">' + esc(d.name.split(' ').slice(-1)[0]) + '</span><span class="pts">' + d.pts + '</span><span class="gap">' + (i === 0 ? 'LEAD' : g ? '−' + g : '–') + '</span></li>'; });
  h += '</ol><p class="hp-chase">' + (S.round === 0 ? 'Everyone starts on zero. You watch this one from the stands.' : p2 && ld.pts - p2.pts > 0 ? '<b>' + esc(ld.name.split(' ').slice(-1)[0]) + '</b> leads by <b>' + (ld.pts - p2.pts) + ' pts</b> with ' + (seasonRounds(S) - S.round) + ' rounds to go.' : 'Level at the top. Every point counts.') + '</p>';
  if (tl) h += '<button class="hp-cons" data-act="svw-tab" data-v="season" style="--tc:' + tl.color + '">' + carSVG(tl, 74) + '<span><small>Constructors leader</small><b>' + esc(tl.short) + ' · ' + tl.pts + ' pts</b></span><em>Standings →</em></button>';
  return h + '</article>';
}
function svwJobs() {
  var r = function (t) { return t.dev && t.dev.tp ? leadR('tp', t.dev.tp) : 0; }, L = S.teams.filter(function (t) { return !(t.dev && t.dev.tp && t.dev.tp.me); }).sort(function (a, b) { return r(a) - r(b); }).slice(0, 3);
  if (!L.length) return '';
  return '<article class="hp-mission svw-jobs"><header><span>Jobs to watch</span><span class="hp-badge">Weakest pit walls</span></header><h2>' + esc(L[0].name) + '</h2>' +
    '<div class="svw-jl">' + L.map(function (t) { var p = t.dev && t.dev.tp; return '<button class="svw-j" style="--tc:' + t.color + '" ' + spcTeamA(t) + '><b>' + esc(t.short) + '</b><span>' + (p ? esc(p.name) : '—') + (p && p.con && p.con.end != null ? '<i>contract to S' + p.con.end + '</i>' : '') + '</span><em>' + (p ? r(t) : '—') + '</em></button>'; }).join('') + '</div>' +
    '<p>A team that needs a principal looks at the list every winter. The slower half with the weakest pit wall calls first.</p></article>';
}
function svwPodium(c) {
  var last = c.last; if (!last) return '';
  var li = S.rr.indexOf(last);
  return '<article class="spc-card svw-pod"><small>Last race · round ' + (last.r + 1) + '</small><h3>' + esc(CIRCUITS[last.ci].name) + '</h3><div class="spc-podium">' + last.c.slice(0, 3).map(function (r, k) { var t = S.teams[r[1]]; return '<div class="p' + (k + 1) + '" style="--tc:' + (t ? t.color : '#888') + '"><b>' + (k + 1) + '</b><span>' + esc(r[0]) + '</span><i>' + (t ? t.short : '') + '</i></div>'; }).join('') + '</div><button class="btn sm" data-act="rr-open" data-v="' + li + '">Full result</button></article>';
}
function svwNext() { var h = typeof hpNext === 'function' ? hpNext() : ''; return h.replace('data-act="tab" data-v="kal"', 'data-act="svw-tab" data-v="season"'); }
function svwOffer(c) {
  var m = S.mgr; if (!m.offer) return '';
  var ot = S.teams[m.offer.team], osh = (ot.sh || [])[(ot.sh || []).length - 1], oi = osh && osh.s === S.season - 1 ? osh.pos : 0, prk = c.pace.indexOf(ot) + 1, od = S.drivers.filter(function (d) { return d.team === ot.id; });
  return '<section class="spc-card spc-offer svw-offer" style="--tc:' + ot.color + '"><small>The offer</small><h3>' + esc(ot.name) + ' want you as team principal</h3>' +
    '<div class="spc-tiles"><div><small>Car pace</small><b>#' + prk + '</b><i>of ' + S.teams.length + '</i></div><div><small>Last season</small><b>' + (oi ? 'P' + oi : '—') + '</b><i>constructors</i></div><div><small>Prestige</small><b>' + (ot.prestige != null ? ot.prestige.toFixed(1) : '—') + '</b><i>of 10</i></div></div>' +
    '<p class="spc-dr">' + od.map(function (d) { return '<button ' + spcDrvA(d) + '>' + esc(d.name) + ' <b>' + ovr(d) + '</b></button>'; }).join('') + '</p>' +
    '<div class="row"><button class="btn pri" data-act="mgr-accept">Accept</button><button class="btn" data-act="mgr-decline">Turn it down</button><button class="btn" ' + spcTeamA(ot) + '>Team dossier</button></div></section>';
}
function svwHome(c) {
  var seen = HP.seen === 'svw:' + S.season + ':' + S.round; HP.seen = 'svw:' + S.season + ':' + S.round;   /* the entry animations once per round, as on the driver's home */
  return '<div class="hp svw' + (seen ? ' seen' : '') + '">' + svwOffer(c) + svwHero() +
    '<div class="hp-cols"><div class="hp-col">' + svwPass() + svwJobs() + '</div><div class="hp-col">' + svwTower() + '</div><div class="hp-col">' + svwPodium(c) + svwNext() + '</div></div>' +
    (typeof newsCard === 'function' ? newsCard('', 4) : '') + '</div>';
}
/* ---------- season ---------- */
function svwCalendar() {
  var n = seasonRounds(S), rr = (S.rr || []).filter(function (e) { return e.s === S.season && (e.league || leagueOf(S)) === leagueOf(S); }), rows = '';
  for (var i = 0; i < n; i++) {
    var ci = S.cal[i], cc = circuitFor(S, ci), e = rr.filter(function (x) { return x.r === i; })[0], w = e && e.c && e.c[0], t = w ? S.teams[w[1]] : null, cur = i === S.round;
    rows += '<div class="krow svw-k' + (cur ? ' cur' : '') + '">' + flagSVG(ci, 24) + '<span class="mono dim">R' + (i + 1) + '</span><span>' + cc.name + '</span>' +
      (w ? '<button class="svw-win" style="--tc:' + (t ? t.color : '#888') + '" data-act="rr-open" data-v="' + S.rr.indexOf(e) + '">' + esc(String(w[0]).split(' ').slice(-1)[0]) + '</button>' : '<span class="dim">' + (cur ? 'next' : laps2(cc) + ' laps') + '</span>') + '</div>';
  }
  return '<section class="spc-card"><small>Calendar · S' + S.season + ' · ' + S.round + ' / ' + n + ' done · tap a winner for the result</small><div class="krows">' + rows + '</div></section>';
}
function svwSeason(c) { return '<div class="stack spc svw-page">' + spcTabDrivers(c) + spcTabTeams(c) + svwCalendar() + '</div>'; }
function svwCars(c) {
  var y = typeof spcTabYears === 'function' ? spcTabYears(c) : '', i = y.indexOf('<section class="spc-card"><small>Car pace at the start'), j = i >= 0 ? y.indexOf('</section>', i) : -1;
  return '<div class="stack spc svw-page">' + spcTabCars(c) + (i >= 0 && j > i ? y.slice(i, j + 10) : '') + '</div>';
}
function svwStaff(c) { return '<div class="stack spc svw-page">' + spcTabStaff(c) + '</div>'; }
function svwCareer(c) {
  var m = S.mgr, me = mgrPerson(S), bond = me && me.exBond || svwBond(S), h = '<div class="stack spc svw-page">';
  var f1 = svwF1(S);
  h += '<section class="spc-card svw-rec"><small>The driver you were · F1</small><div class="spc-tiles svw-t4"><div><small>Titles</small><b>' + f1.ti + '</b><i>world</i></div><div><small>Wins</small><b>' + f1.w + '</b><i>' + f1.s + ' seasons</i></div><div><small>Podiums</small><b>' + f1.pd + '</b><i>top three</i></div><div><small>Poles</small><b>' + f1.pl + '</b><i>pole positions</i></div></div>' +
    '<div class="svw-sh">' + (m.sh || []).map(function (r) { var t = typeof tkoTeamBy === 'function' ? tkoTeamBy(S, r.t) : null; return '<span style="--tc:' + (t ? t.color : '#888') + '" title="S' + r.s + ' ' + esc(r.t) + '"><b>' + (r.pos === 1 ? '★' : 'P' + r.pos) + '</b><i>S' + r.s + '</i></span>'; }).join('') + '</div></section>';
  var bl = Object.keys(bond).map(function (k) { return { t: S.teams[+k], v: bond[k] }; }).filter(function (x) { return x.t; }).sort(function (a, b) { return b.v - a.v; });
  if (bl.length) h += '<section class="spc-card"><small>Teams that remember you · a tie helps when they need a principal</small><div class="spc-list">' + bl.map(function (x) { return spcRow(x.t, spcTeamA(x.t), '<b class="n">' + esc(x.t.short) + '</b><span class="nm">' + esc(x.t.name) + spcBar(x.v, 0, 20, x.t.color) + '</span><b class="v">' + x.v + '</b>'); }).join('') + '</div></section>';
  if ((m.hist || []).length) h += '<section class="spc-card"><small>Your seasons since you stopped</small><div class="spc-list">' + m.hist.slice().reverse().map(function (r) { return '<div class="spc-row svw-hr"><b class="n">S' + r.s + '</b><span class="nm">' + (r.t != null ? esc(r.tn) + ' · P' + r.wcc : r.stage === 'gap' ? 'A year away' : 'In the pool') + '<i>champion ' + esc(r.champ || '?') + (r.champT ? ' · ' + esc(r.champT) : '') + '</i></span><b class="v">' + (r.r != null ? r.r : '—') + '</b></div>'; }).join('') + '</div></section>';
  h += (typeof spcTabYears === 'function' ? spcTabYears(c) : '');
  return h + '</div>';
}
/* ---------- the frame: the driver hub's ---------- */
function svwHub() {
  mgrGhost(S);
  var tab = SVWT.some(function (x) { return x[0] === UI.svwTab; }) || UI.svwTab === 'settings' ? UI.svwTab : 'home', c = svwCtx(), n = seasonRounds(S), done = S.round >= n;
  var items = SVWT.map(function (x) { return '<button class="' + (tab === x[0] ? 'on' : '') + '" data-act="svw-tab" data-v="' + x[0] + '">' + ico(x[2]) + '<span>' + x[1] + '</span></button>'; }), set = '<button class="' + (tab === 'settings' ? 'on' : '') + '" data-act="svw-tab" data-v="settings">' + ico('settings') + '<span>Settings</span></button>';
  var body = '';
  try {
    body = tab === 'season' ? svwSeason(c) : tab === 'cars' ? svwCars(c) : tab === 'staff' ? svwStaff(c) : tab === 'career' ? svwCareer(c) : tab === 'settings' ? (typeof hSettings === 'function' ? hSettings() : '') : svwHome(c);
  } catch (e) { body = svwHome(c); }
  var meta = 'F1 · S' + S.season + ' ' + (done ? 'over' : 'R' + (S.round + 1) + '/' + n);
  return '<div class="hub6 svw-hub"><aside class="snav"><div class="brand">Grid to <b>Glory</b></div><nav>' + items.join('') + set + '</nav><button class="btn sm" data-act="menu">Main menu</button></aside>' +
    '<main class="hmain"><div class="top htop"><div class="brand">Grid to <b>Glory</b></div><div class="meta"><span>' + meta + '</span><button class="btn sm hub-settings" data-act="svw-tab" data-v="settings" aria-label="Settings" title="Settings">⚙</button><button class="btn sm" data-act="menu">Menu</button></div></div>' + body + '</main>' +
    '<nav class="bnav">' + items.join('') + '</nav></div>';
}
(function () {
  if (typeof vMgr !== 'function') return;
  var v0 = vMgr;
  vMgr = function () { if (S && svwOn(S)) { try { return svwHub(); } catch (e) { } } return v0.apply(this, arguments); };
  if (typeof A === 'undefined') return;
  A['svw-tab'] = function (d) { UI.svwTab = d.v; render(); window.scrollTo(0, 0); };
  /* the same five red lights as the driver's start button; a second tap skips them */
  var r0 = A['mgr-race'];
  if (r0) A['mgr-race'] = function (d, b) {
    var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!d || !d.lights || !b || still || navigator.webdriver || HP.run) { hpStop(); return r0(d, b); }
    HP.run = true; b.classList.add('run');
    var L = b.querySelectorAll('.hp-lights i');
    for (var i = 0; i < 5; i++) (function (i) { HP.timers.push(setTimeout(function () { if (L[i]) L[i].classList.add('on'); snd('light'); }, 60 + i * 210)); })(i);
    HP.timers.push(setTimeout(function () { b.classList.add('out'); snd('go'); }, 60 + 5 * 210 + 240));
    HP.timers.push(setTimeout(function () { hpStop(); r0(d, b); }, 60 + 5 * 210 + 240 + 320));
  };
})();
