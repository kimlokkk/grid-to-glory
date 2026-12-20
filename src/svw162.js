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
      '<button class="svw-skip" data-act="mgr-ff" type="button">Skip to the end of the season ›</button>') + '</section>';
}
function svwPass() {
  var m = S.mgr, p = S.bench || S.drivers[-1], me = mgrPerson(S), home = S.teams[m.home] || S.teams[0], out = svwAway(S);
  var stage = m.offer ? 'Offer on the table' : m.stage === 'gap' ? 'A year away' : 'In the candidates\' pool';
  var f1 = svwF1(S), r = me ? leadR('tp', me) : null, rep = me && typeof stfRep === 'function' ? Math.round(stfRep(S, me)) : null, due = m.since + SPC.cap;
  var pv = r == null && typeof svwPreview === 'function' ? svwPreview(S) : null;
  var box = r != null ? '<div class="hp-lic-ovr"><small>TP</small><b>' + r + '</b><em>rating</em></div>' : pv ? '<div class="hp-lic-ovr"><small>TP</small><b>~' + pv.r + '</b><em>from S' + m.joinAt + '</em></div>' : '<div class="hp-lic-ovr"><small>Titles</small><b>' + f1.ti + '</b><em>F1 titles</em></div>';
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
  return '<article class="spc-card svw-pod"><small>Last race · round ' + (last.r + 1) + '</small><h3>' + esc(CIRCUITS[last.ci].name) + '</h3><div class="spc-podium">' + last.c.slice(0, 3).map(function (r, k) { var t = S.teams[r[1]]; return '<div class="p' + (k + 1) + '" style="--tc:' + (t ? t.color : '#888') + '"><b>' + (k + 1) + '</b><span>' + esc(r[0]) + '</span><i>' + (t ? t.short : '') + '</i></div>'; }).join('') + '</div><div class="row"><button class="btn sm" data-act="rr-open" data-v="' + li + '">Full result</button><button class="btn sm pri" data-act="sp-open" data-v="latest">Story pack · this race</button></div></article>';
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
/* Season: the driver's own Season tab (calendar, results, standings, news, world, records), with a spectator's numbers */
function svwSeason(c) {
  var h; try { h = hMusim(); } catch (e) { return '<div class="stack spc svw-page">' + spcTabDrivers(c) + spcTabTeams(c) + svwCalendar() + '</div>'; }
  var a = h.indexOf('<div class="sc-stats">'), b = a >= 0 ? h.indexOf('<div class="sc-prog"', a) : -1;
  if (a >= 0 && b > a) {
    var ds = driverStandings(S), ts = teamStandings(S), d1 = ds[0], d2 = ds[1], t1 = ts[0], gap = d1 && d2 ? d1.pts - d2.pts : 0;
    h = h.slice(0, a) + '<div class="sc-stats svw-ss"><div><small>Leader</small><b>' + (S.round && d1 ? esc(d1.name.split(' ').slice(-1)[0]) : '–') + '</b></div><div><small>Gap to P2</small><b>' + (S.round ? gap + ' pts' : '–') + '</b></div><div><small>Constructors</small><b>' + (S.round && t1 ? esc(t1.short) : '–') + '</b></div></div>' + h.slice(b);
  }
  h = h.replace('<button class="btn pri" data-act="tab" data-v="utama">Go to the race weekend →</button>', S.mgr.offer ? '' : '<button class="btn pri" data-act="mgr-race">Watch the race →</button>');
  h = h.replace(/data-act="tab" data-v="musim"/g, 'data-act="svw-tab" data-v="season"').replace(/data-act="tab" data-v="[a-z]+"/g, 'data-act="svw-tab" data-v="home"');
  return h.replace('Your championship · ', 'Championship · ').replace('Running alongside your season', 'Running alongside the F1 season');
}
/* Cars: the driver's car pace ladder with no car of your own (gaps to the fastest), then every car in the garage */
function svwLadder() {
  var list = S.teams.slice().sort(function (a, b) { return teamPace(b) - teamPace(a); }), top = teamPace(list[0]), low = Math.min(50, teamPace(list[list.length - 1]) - 5);
  var snap = S.paceS && S.paceS.s === S.season ? S.paceS : null, ep = typeof eraPts === 'function' ? eraPts(S) : 0, el = typeof eraLine === 'function' ? eraLine(S) : '', sh = function (v, k) { return typeof eraShow === 'function' ? eraShow(v, k) : v; };
  var rows = list.map(function (x, i) {
    var v = teamPace(x), d = v - top, tr = '';
    if (snap && typeof paceRankOf === 'function') { var mv = paceRankOf(snap.p, x.id) - (i + 1); tr = mv > 0 ? '<em class="cp-up">▲' + mv + '</em>' : mv < 0 ? '<em class="cp-dn">▼' + (-mv) + '</em>' : '<em class="cp-eq">–</em>'; }
    return '<div class="cp-row" style="--c:' + x.color + '"><em class="cp-pos">' + (i + 1) + '</em><span class="cp-tm">' + esc(x.short) + '</span><span class="cp-bar"><i style="width:' + clamp((v - low) / Math.max(0.1, top - low) * 100, 4, 100) + '%"></i></span><b>' + (v + ep).toFixed(1) + '</b><span class="cp-d">' + (i ? d.toFixed(1) : 'TOP') + '</span>' + (snap ? tr : '') + '</div>';
  }).join('');
  var part = function (k) {
    var L = S.teams.slice().sort(function (a, b) { return b.car[k] - a.car[k]; }), hi = L[0].car[k], lo = Math.min(50, L[L.length - 1].car[k] - 5);
    return '<div class="cp-rows">' + L.map(function (x, i) { var v = x.car[k]; return '<div class="cp-row" style="--c:' + x.color + '"><em class="cp-pos">' + (i + 1) + '</em><span class="cp-tm">' + esc(x.short) + '</span><span class="cp-bar"><i style="width:' + clamp((v - lo) / Math.max(0.1, hi - lo) * 100, 4, 100) + '%"></i></span><b>' + sh(v, k).toFixed(1) + '</b><span class="cp-d">' + (i ? (v - hi).toFixed(1) : 'TOP') + '</span></div>'; }).join('') + '</div>';
  };
  var PN = [['aero', 'Aero', 'wings and floor'], ['engine', 'Engine', 'power unit'], ['chassis', 'Chassis', 'suspension and balance'], ['rel', 'Reliability', 'finishing races, not speed']];
  var slides = [{ k: 'pace', n: 'Pace', html: '<div class="cp-rows' + (snap ? ' cp-trend' : '') + '">' + rows + '</div>', foot: 'Gap: each car against the fastest' + (el ? ' · ' + el : '') + (snap ? ' · arrows: places gained or lost since round ' + (snap.r + 1) : '') }]
    .concat(PN.map(function (p) { return { k: p[0], n: p[1], html: part(p[0]), foot: p[1] + ': ' + p[2] + ' · gap to the best' }; }));
  return '<section class="f1g cp-card svw-cp" style="--tc:' + list[0].color + '"><header class="f1g-h"><span class="f1g-chip">PACE</span><div><small>Grid · aero, engine, chassis</small><h3>Car pace ladder</h3></div><span class="f1g-per"><b>' + esc(list[0].short) + '</b><small>FASTEST</small></span></header>' +
    '<div class="cp-tabs" role="tablist">' + slides.map(function (x, i) { return '<button class="cp-tab' + (i ? '' : ' on') + '" data-act="cp-go" data-v="' + x.k + '" role="tab">' + x.n + '</button>'; }).join('') + '</div>' +
    '<div class="cp-track">' + slides.map(function (x) { return '<div class="cp-slide" data-k="' + x.k + '">' + x.html + '<p class="f1g-foot">' + x.foot + '</p></div>'; }).join('') + '</div></section>';
}
function svwGarage(c) {
  var snap = S.paceS && S.paceS.s === S.season ? S.paceS : null, ep = typeof eraPts === 'function' ? eraPts(S) : 0, sh = function (v, k) { return typeof eraShow === 'function' ? eraShow(v, k) : v; };
  var best = {}; ['aero', 'engine', 'chassis', 'rel'].forEach(function (k) { best[k] = Math.max.apply(null, S.teams.map(function (t) { return t.car[k]; })); });
  return '<section class="svw-garage"><header class="svw-gh"><small>The garage · S' + S.season + '</small><h3>Every car on the grid</h3></header><div class="svw-cars">' + c.pace.map(function (t, i) {
    var v = teamPace(t), dv = snap && snap.p[t.id] != null ? +(v - snap.p[t.id]).toFixed(1) : null, ts = teamStandings(S).indexOf(t) + 1;
    var bars = [['aero', 'Aero'], ['engine', 'Engine'], ['chassis', 'Chassis'], ['rel', 'Rel.']].map(function (k) { var x = t.car[k[0]]; return '<span class="svw-cb' + (x >= best[k[0]] ? ' best' : '') + '"><span>' + k[1] + '</span><i><u style="width:' + clamp((x - 45) / 54 * 100, 4, 100) + '%"></u></i><b>' + Math.round(sh(x, k[0])) + (x >= best[k[0]] ? ' ★' : '') + '</b></span>'; }).join('');
    return '<button class="svw-car" style="--tc:' + t.color + '" ' + spcTeamA(t) + '><span class="svw-car-rk">' + (i + 1) + '</span><span class="svw-car-top">' + (typeof teamLogoT === 'function' ? teamLogoT(t, 22) : '') + '<b>' + esc(t.name) + '</b></span>' +
      '<span class="svw-car-art">' + carSVG(t, 230) + '</span><span class="svw-car-k"><span><small>Pace</small><b>' + (v + ep).toFixed(1) + '</b>' + (dv != null && dv !== 0 ? '<em class="' + (dv > 0 ? 'up' : 'dn') + '">' + (dv > 0 ? '▲ +' : '▼ ') + dv + '</em>' : '') + '</span><span><small>Standing</small><b>P' + ts + '</b></span><span><small>Points</small><b>' + t.pts + '</b></span></span>' +
      '<span class="svw-car-bars">' + bars + '</span></button>';
  }).join('') + '</div></section>';
}
function svwCars(c) {
  var y = typeof spcTabYears === 'function' ? spcTabYears(c) : '', i = y.indexOf('<section class="spc-card"><small>Car pace at the start'), j = i >= 0 ? y.indexOf('</section>', i) : -1;
  return '<div class="svw-page svw-carpage">' + svwLadder() + svwGarage(c) + (i >= 0 && j > i ? '<div class="spc">' + y.slice(i, j + 10) + '</div>' : '') + '</div>';
}
/* Pit walls: the ladder of principals, then every team's pit wall as a card */
function svwStaff(c) {
  var r = function (t) { return t.dev && t.dev.tp ? leadR('tp', t.dev.tp) : 0; }, rd = function (t) { return t.dev && t.dev.tdp ? leadR('td', t.dev.tdp) : 0; };
  var L = S.teams.slice().sort(function (a, b) { return r(b) - r(a); }), weak = S.teams.slice().sort(function (a, b) { return r(a) - r(b); }).slice(0, 3), hi = r(L[0]) || 1, lo = Math.min(40, r(L[L.length - 1]) - 5);
  var since = function (p) { var h = (p.hist || []).filter(function (x) { return x.e == null; })[0]; return h ? h.s : null; };
  var ladder = '<section class="f1g cp-card svw-pl" style="--tc:' + L[0].color + '"><header class="f1g-h"><span class="f1g-chip">PIT WALL</span><div><small>Team principals · rating</small><h3>Principal ladder</h3></div><span class="f1g-per"><b>' + r(L[0]) + '</b><small>BEST</small></span></header><div class="cp-rows">' +
    L.map(function (t, i) { var p = t.dev && t.dev.tp, v = r(t); return '<div class="cp-row svw-plr" style="--c:' + t.color + '"><em class="cp-pos">' + (i + 1) + '</em><span class="cp-tm">' + esc(t.short) + '</span><span class="svw-pln">' + (p ? esc(p.name) + (p.me ? ' (you)' : '') : '—') + '<span class="cp-bar"><i style="width:' + clamp((v - lo) / Math.max(1, hi - lo) * 100, 4, 100) + '%"></i></span></span><b>' + (p ? v : '—') + '</b></div>'; }).join('') +
    '</div><p class="f1g-foot">A team that needs a principal looks at the list every winter · the three weakest are the jobs to watch</p></section>';
  var cards = '<section class="svw-garage"><header class="svw-gh"><small>Who runs each team · tap for the dossier</small><h3>The pit walls</h3></header><div class="svw-pws">' + L.map(function (t) {
    var p = t.dev && t.dev.tp, d = t.dev && t.dev.tdp, ps = p ? since(p) : null, w = weak.indexOf(t) >= 0;
    var person = function (q, role, v, k) { return q ? '<span class="svw-pp"><span class="svw-ring" style="--v:' + clamp(v, 0, 100) + '"><b>' + v + '</b></span><span><small>' + role + '</small><b>' + esc(q.name) + (q.me ? ' <em>you</em>' : '') + '</b><i>' + (q.nat && typeof flagE === 'function' ? flagE(q.nat) + ' ' : '') + (q.age ? 'age ' + q.age : '') + (q.con && q.con.end != null ? ' · contract to S' + q.con.end : '') + (k && ps ? ' · since S' + ps : '') + '</i></span></span>' : '<span class="svw-pp empty"><small>' + role + '</small><b>Vacant</b></span>'; };
    return '<button class="svw-pw' + (w ? ' weak' : '') + '" style="--tc:' + t.color + '" ' + spcTeamA(t) + '><span class="svw-pw-h">' + (typeof teamLogoT === 'function' ? teamLogoT(t, 24) : '') + '<b>' + esc(t.name) + '</b>' + (w ? '<em>Job to watch</em>' : '') + '</span>' +
      person(p, 'Team principal', r(t), 1) + person(d, 'Technical director', rd(t), 0) + '</button>';
  }).join('') + '</div></section>';
  return '<div class="svw-page svw-carpage">' + ladder + cards + '</div>';
}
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
  /* skipping the rest of the season takes a second tap: the link sits under the watch button and one stray tap ran the whole season */
  var f0 = A['mgr-ff'];
  if (f0) A['mgr-ff'] = function (d, b) {
    if (!b || !b.classList || !b.classList.contains('svw-skip') || b.getAttribute('data-armed')) return f0(d, b);
    var left = seasonRounds(S) - S.round; b.setAttribute('data-armed', '1'); b.classList.add('armed'); b.textContent = 'Tap again to run all ' + left + ' races ›';
    setTimeout(function () { try { if (b.isConnected) { b.removeAttribute('data-armed'); b.classList.remove('armed'); b.textContent = 'Skip to the end of the season ›'; } } catch (e) { } }, 4000);
  };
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

/* ===== 2.68.0: the story pack between jobs, the rating you will join with, a record of every skip =====
   - The principal section said "(175 wins, 14 titles as a driver)": S.mgr.w counts the junior years too. It now gives the
     F1 record from the archive. "Your record here" at each track becomes "Your record here as a driver".
   - THE WAIT, a section of its own while there is no team (or an offer is open): seasons away, the list, the latest call,
     the rating (before joining: about the one the rookie formula will give, stfRookie with no side effects), the jobs to watch,
     the teams that remember you, the offer.
   - Paddock pass: before the list the big box shows that rating as ~N (player save: 72 before, 75 after the first winter on the list).
   - A season that ran all at once (player, S23) could not be replayed from the save: every race was the manager's own
     race code, no reserve-year sim. S.mgr.acts keeps the last 30 watch/skip/winter calls (season, round, version, time) so
     the next one can be read from the save. The old reserve-year "complete the year" sim is blocked in the manager career. */
function svwPreview(S) {
  var m = S.mgr, me = mgrPerson(S);
  if (me) return { r: leadR('tp', me), pot: typeof staffShow === 'function' ? staffShow(me.pot) : me.pot, now: true };
  if (typeof STF === 'undefined' || !STF.rookie || typeof hgauss !== 'function') return null;
  var R = STF.rookie, fb = m.fb != null ? m.fb : 70, cons = m.cons != null ? m.cons : 70, ns = m.ns || 0;
  var r = clamp(Math.round(R.base + Math.max(0, fb - 70) * R.fb + Math.max(0, cons - 70) * R.cons + Math.min(ns, 15) * R.season + hgauss(m.name + '|tpr2') * R.sd), R.lo, R.hi);
  var pot = clamp(Math.round(r + R.pot[0] + hashS(m.name + '|tpp2') * (R.pot[1] - R.pot[0])), r, R.potHi);
  var show = function (x) { return typeof staffShow === 'function' ? staffShow(x) : x; };
  return { r: show(r), pot: show(pot), now: false };
}
function svwWait(S) {
  var m = S.mgr, me = mgrPerson(S), L = [], out = spcOut(S), pv = svwPreview(S), r = function (t) { return t.dev && t.dev.tp ? leadR('tp', t.dev.tp) : 0; };
  L.push('Status: ' + (m.offer ? 'an offer is on the table' : m.stage === 'gap' ? 'a year away from the paddock; joins the list of principal candidates in the winter before S' + m.joinAt : 'on the list of principal candidates, no team yet') + ' · season ' + (out + 1) + ' away (since S' + m.since + ')');
  if (!SPC.off && !m.offer) L.push('The call: if no team calls first, a team that needs a principal (slower half of the grid, weakest pit wall) calls by the winter before S' + (m.since + SPC.cap) + '. Every winter a team that needs a principal looks at the list.');
  if (pv) L.push((pv.now ? 'Rating as principal: ' + pv.r : 'Rating as principal when he joins the list: about ' + pv.r + ' (a rookie principal: set by his feedback, consistency and F1 seasons; his first winter on the list can add a few points)') + ' · potential about ' + pv.pot + ' · the principals on the grid now rate ' + Math.min.apply(null, S.teams.map(r)) + ' to ' + Math.max.apply(null, S.teams.map(r)));
  var weak = S.teams.slice().sort(function (a, b) { return r(a) - r(b); }).slice(0, 3);
  L.push('Jobs to watch (weakest pit walls): ' + weak.map(function (t) { var p = t.dev && t.dev.tp; return t.name + ' (' + (p ? p.name + ' ' + r(t) + (p.con && p.con.end != null ? ', contract to S' + p.con.end : '') : 'no principal') + ', constructors P' + (teamStandings(S).indexOf(t) + 1) + ')'; }).join('; '));
  var bond = me && me.exBond || svwBond(S), bl = Object.keys(bond).map(function (k) { return { t: S.teams[+k], v: bond[k] }; }).filter(function (x) { return x.t; }).sort(function (a, b) { return b.v - a.v; });
  if (bl.length) L.push('Teams that remember him (a tie helps when they need a principal, 0-20): ' + bl.map(function (x) { return x.t.short + ' ' + x.v; }).join(', '));
  if (m.offer) {
    var ot = S.teams[m.offer.team], prk = S.teams.slice().sort(function (a, b) { return teamPace(b) - teamPace(a); }).indexOf(ot) + 1;
    L.push('The offer: ' + ot.name + ' want him as team principal · car pace #' + prk + ' of ' + S.teams.length + ' · prestige ' + (ot.prestige != null ? ot.prestige.toFixed(1) : '-') + ' · drivers ' + S.drivers.filter(function (d) { return d.team === ot.id; }).map(function (d) { return d.name + ' (' + ovr(d) + ')'; }).join(', '));
  }
  return L.join('\n');
}
(function () {
  if (typeof spManager === 'function') { var sm0 = spManager; spManager = function (S) {
    var x = sm0.apply(this, arguments);
    try { var m = S.mgr; if (!m.fresh) { var f = svwF1(S); x = x.replace(/ \(\d+ wins, \d+ titles as a driver\)/, ' (as a driver in F1: ' + f.ti + ' world titles, ' + f.w + ' wins, ' + f.pd + ' podiums, ' + f.pl + ' poles in ' + f.s + ' seasons)'); } } catch (e) { }
    return x;
  }; }
  if (typeof storyPackText === 'function') { var t0 = storyPackText; storyPackText = function () {
    var x = t0.apply(this, arguments);
    try {
      if (SVW.off || !mgrOn(S) || x.indexOf('## ME, THE TEAM PRINCIPAL') < 0) return x;
      x = x.replace(/^ {2}Your record here: /gm, '  Your record here as a driver: ');
      if (!mgrTeam(S)) x = x.replace(/Lap chart \(top 10, and your place\)/g, 'Lap chart (top 10)');
      if (S.round >= seasonRounds(S)) x = x.replace(new RegExp('^S' + S.season + ' so far: ', 'm'), 'S' + S.season + ' final: ');   /* 2.68.2: the season is over */
      if (!mgrTeam(S) || S.mgr.offer) { var w = svwWait(S), at = x.indexOf('\n## ', x.indexOf('## ME, THE TEAM PRINCIPAL') + 5); if (w && at > 0) x = x.slice(0, at) + '\n## THE WAIT\n' + w + '\n' + x.slice(at); }
    } catch (e) { }
    return x;
  }; }
  if (typeof careerLegacyIdle === 'function') { var li0 = careerLegacyIdle; careerLegacyIdle = function (g) { if (typeof mgrOn === 'function' && mgrOn(g)) return false; return li0.apply(this, arguments); }; }
  if (typeof A === 'undefined') return;
  ['mgr-race', 'mgr-ff', 'mgr-winter'].forEach(function (k) {
    var a0 = A[k]; if (!a0) return;
    A[k] = function (d, b) {
      try { if (S && S.mgr && (k !== 'mgr-ff' || !b || !b.classList || !b.classList.contains('svw-skip') || b.getAttribute('data-armed'))) { var lg = S.mgr.acts = S.mgr.acts || []; lg.push([k.slice(4), S.season, S.round, APEX.ver, Date.now()]); if (lg.length > 30) lg.splice(0, lg.length - 30); } } catch (e) { }
      return a0.apply(this, arguments);
    };
  });
})();

/* ===== 2.68.0: every race you watch is recorded in full for the story pack =====
   A manager's race (mgrRace → sitRace) handed finishRace a slim result, so the story pack had the classification only:
   "Qualifying: times not recorded", "Race log: not recorded". The race is now run the same way (qualiGrid2 → runRace2 →
   finishRace, the same draws) and then storyRecord gets what the driver's weekend gives it: Q1/Q2/Q3 times, the grid,
   tyres and stops, the race log (passes, pit stops, safety cars, contacts, retirements), held-up battles.
   Story pack · this race on the last-race card. SVW.rec false restores the slim record.
   Player: "Aku nak story pack current race kalau aku run each race". */
SVW.rec = true;
(function () {
  if (typeof mgrRace !== 'function' || typeof oldShape !== 'function') return;
  var mr0 = mgrRace;
  mgrRace = function (S) {
    if (!SVW.rec || !mgrOn(S) || S.round >= seasonRounds(S)) return mr0.apply(this, arguments);
    mgrGhost(S);
    var ci = S.cal[S.round]; P2._qres = null; P2._qrows = null;
    var grid = qualiGrid2(S, ci), qr = P2._qres, q = P2._qrows ? P2._qrows.slice() : null;
    var R = runRace2(S, ci, grid, {}), fl = null;
    R.cars.forEach(function (f) { if (!f.dnf && f.best < 900 && (!fl || f.best < fl.best)) fl = f; });
    R.fl = { di: fl ? fl.di : -1, t: fl ? fl.best : 0 };
    var old = oldShape(R);
    finishRace(S, old, 0);
    try { if (typeof storyRecord === 'function') storyRecord(S, { R: R, old: old, qr: qr, q: q }); } catch (e) { }
  };
})();
