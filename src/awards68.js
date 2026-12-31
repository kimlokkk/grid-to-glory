'use strict';
/* ===== Annual awards (2.6.21) =====
   A gala at the end of every season: named trophies, the winner, the numbers behind it and what the award brings.
   Every count is this season's, read from the race records (S.rr): driver pole and fastest-lap counters are career totals and must not be used.
   Team awards compare the constructors' place with the AVERAGE car pace rank over the season (recorded before every race), so a team that
   climbed the pace ladder during the year is judged on the car it really had, not on its car at the end.
   Prizes: for you, momentum for the first races of next season (+3 per award, up to +10); for a team, a little prestige. Granted once per season, kept in S.awards. */
var AWD = { mom: 3, momMax: 10, giant: 0.15, dev: 0.10, gap: 1.5 };   /* 2.6.22: your awards give momentum for the start of next season (focus), not fame or morale (both were already maxed for a top driver) */
/* average car pace rank, recorded before each race */
(function () {
  if (typeof finishRace !== 'function') return; var f0 = finishRace;
  finishRace = function (S) {
    try { if (S && S.mode === 'pro' && S.teams && S.teams[0] && !S.teams[0].spec) {
      if (!S.paceA || S.paceA.s !== S.season) S.paceA = { s: S.season, sum: S.teams.map(function () { return 0; }), n: 0 };
      var p = S.teams.map(function (t) { return teamPace(t); }); S.teams.forEach(function (t, i) { S.paceA.sum[i] += paceRankOf(p, i); }); S.paceA.n++;
    } } catch (e) { }
    return f0.apply(this, arguments);
  };
})();
function awAvgPaceRank(S, t) {
  if (S.paceA && S.paceA.s === S.season && S.paceA.n) return S.paceA.sum[t.id] / S.paceA.n;
  var now = S.teams.map(function (x) { return teamPace(x); }), r1 = paceRankOf(now, t.id);   /* a season played before 2.6.21: halfway between the first race and now */
  return S.paceS && S.paceS.s === S.season ? (paceRankOf(S.paceS.p, t.id) + r1) / 2 : r1;
}
/* this season's numbers per driver, from the race records */
function awStats(S) {
  var L = leagueOf(S), by = {};
  (S.rr || []).filter(function (r) { return r.s === S.season && (r.league || L) === L; }).forEach(function (r) {
    (r.c || []).forEach(function (x) {
      var k = x[7] || x[0], o = by[k] || (by[k] = { n: x[0], team: x[1], starts: 0, poles: 0, fl: 0, gain: 0, ptsF: 0, dnf: 0 });
      o.starts++; o.team = x[1]; if (x[4] === 1) o.poles++; if (!x[2]) o.dnf++; else { o.gain += (x[4] || 0) - x[2]; if (x[3] > 0) o.ptsF++; }
      if (r.fl && r.fl === x[0]) o.fl++;
    });
  });
  return by;
}
function awDriverOf(S, o) { return S.drivers.filter(function (d) { return d.name === o.n; })[0] || null; }
function awRookie(S, d) { return !(d.sh || []).some(function (x) { return x.s < S.season && (typeof shLeague === 'function' ? shLeague(d, x) : x.league) === 'f1'; }); }
/* the awards of this season (pure: the same before and after the winter starts) */
function awList(S) {
  if (S.mode !== 'pro' || !S.teams || S.teams[0].spec) return [];
  var st = awStats(S), rows = Object.keys(st).map(function (k) { return st[k]; }), ds = driverStandings(S), ts = teamStandings(S), me = S.drivers[S.pi], out = [];
  var best = function (key, min) { var r = rows.filter(function (o) { return o[key] >= (min || 1); }).sort(function (a, b) { return b[key] - a[key] || (awDriverOf(S, b) || {}).pts - (awDriverOf(S, a) || {}).pts; })[0]; return r || null; };
  var add = function (k, name, icon, o, stat, prize, team) { var d = team ? null : awDriverOf(S, o), t = team ? o : S.teams[d ? d.team : o.team]; out.push({ k: k, name: name, icon: icon, who: team ? t.name : o.n, team: t ? t.short : '', col: t ? t.color : '#888', stat: stat, prize: prize, mine: team ? (me && t.id === me.team) : d === me }); var a = out[out.length - 1]; if (!team && !a.mine) a.prize = 'Trophy'; else if (!team) a.prize = 'Trophy · ' + a.prize; };
  if (ds[0]) add('wdc', 'World Drivers\' Champion', '🏆', { n: ds[0].name, team: ds[0].team }, ds[0].pts + ' points · ' + ds[0].wins + ' wins', '+' + AWD.mom + ' momentum');
  if (ts[0]) add('wcc', 'Constructors\' Champions', '🏛️', ts[0], ts[0].pts + ' points · ' + ts[0].wins + ' wins', 'Top prize money next season', true);
  var po = best('poles'); if (po) add('pole', 'Pole Position Trophy', '⚡', po, po.poles + ' pole' + (po.poles === 1 ? '' : 's') + ' in ' + po.starts + ' races', '+' + AWD.mom + ' momentum');
  var fl = best('fl'); if (fl) add('fl', 'Fastest Lap Award', '⏱️', fl, fl.fl + ' fastest lap' + (fl.fl === 1 ? '' : 's'), '+' + AWD.mom + ' momentum');
  var ch = best('gain', 5); if (ch) add('charger', 'Charger of the Year', '🚀', ch, '+' + ch.gain + ' places gained from the grid', '+' + AWD.mom + ' momentum');
  var cons = best('ptsF', 3); if (cons) add('cons', 'Consistency Award', '🎯', cons, cons.ptsF + ' points finishes of ' + cons.starts, '+' + AWD.mom + ' momentum');
  if (typeof dotdOf === 'function') { var dc = {}; (S.rr || []).filter(function (r) { return r.s === S.season && (r.league || leagueOf(S)) === leagueOf(S); }).forEach(function (r) { var x = dotdOf(r); if (x) dc[x.n] = (dc[x.n] || 0) + 1; });
    var dn = Object.keys(dc).sort(function (a, b) { return dc[b] - dc[a] || ((S.drivers.filter(function (d) { return d.name === b; })[0] || {}).pts || 0) - ((S.drivers.filter(function (d) { return d.name === a; })[0] || {}).pts || 0); })[0];
    var dd = dn && S.drivers.filter(function (d) { return d.name === dn; })[0]; if (dd && dc[dn] >= 2) add('dotd', 'Fans\' Favourite', '🗳️', { n: dd.name, team: dd.team }, dc[dn] + ' Driver of the Day awards', '+' + AWD.mom + ' momentum'); }
  var rk = ds.filter(function (d) { return d.pts > 0 && awRookie(S, d); })[0]; if (rk) add('rookie', 'Rookie of the Year', '🌟', { n: rk.name, team: rk.team }, 'P' + (ds.indexOf(rk) + 1) + ' in a first F1 season · ' + rk.pts + ' points', '+' + AWD.mom + ' momentum');
  var gk = null, ua = null;
  ts.forEach(function (t, i) { var d = awAvgPaceRank(S, t) - (i + 1); if (!gk || d > gk.d) gk = { t: t, d: d, i: i }; if (!ua || d < ua.d) ua = { t: t, d: d, i: i }; });
  if (gk && gk.d >= AWD.gap) add('giant', 'Giant Killer', '⚔️', gk.t, 'P' + (gk.i + 1) + ', average car pace rank ' + awAvgPaceRank(S, gk.t).toFixed(1), '+' + AWD.giant + ' prestige', true);
  if (S.paceS && S.paceS.s === S.season) { var dv = null; S.teams.forEach(function (t) { var avg0 = S.paceS.p.reduce(function (a, x) { return a + x; }, 0) / S.paceS.p.length, avg1 = S.teams.reduce(function (a, x) { return a + teamPace(x); }, 0) / S.teams.length, g = (teamPace(t) - avg1) - (S.paceS.p[t.id] - avg0); if (!dv || g > dv.g) dv = { t: t, g: g }; });   /* gain against the league: every car develops, the award goes to the one that closed most ground */
    if (dv && dv.g >= 1) add('dev', 'Development Award', '🔧', dv.t, '+' + dv.g.toFixed(1) + ' car pace against the field since round ' + (S.paceS.r + 1) + ' (#' + paceRankOf(S.paceS.p, dv.t.id) + ' → #' + teamPaceRank(S, dv.t.id) + ')', '+' + AWD.dev + ' prestige', true); }
  if (ua && ua.d <= -AWD.gap) add('under', 'Under-achievers', '📉', ua.t, 'P' + (ua.i + 1) + ', average car pace rank ' + awAvgPaceRank(S, ua.t).toFixed(1), 'No prize: questions from the board', true);
  return out;
}
/* granted once, when the season ends */
function awGrant(S) {
  if (S.sit || S.mode !== 'pro') return; S.awards = S.awards || [];
  if (S.awards.some(function (a) { return a.s === S.season && a.l === leagueOf(S); })) return;
  var list = awList(S); if (!list.length) return;
  var mineN = list.filter(function (a) { return a.mine && ['wcc', 'giant', 'dev', 'under'].indexOf(a.k) < 0; }).length;
  if (mineN && typeof progressionPlayer === 'function' && !(typeof focOn === 'function' && focOn(S, S.season + 1))) {   /* with Form for everyone the awards go into the season carry-over instead */ var m = progressionPlayer(S).mind; if (m) { var add = Math.min(AWD.momMax, mineN * AWD.mom); m.momentum = clamp((m.momentum || 0) + add, -20, 20); S.awMom = { s: S.season + 1, v: add }; } }
  list.forEach(function (a) {
    if (a.k === 'giant' || a.k === 'dev') { var t = typeof tkoTeamBy === 'function' ? tkoTeamBy(S, a.team) : S.teams.filter(function (x) { return x.short === a.team; })[0]; if (t && t.prestige != null) { if (!(t.presPrev && t.presPrev.s === S.season + 1)) t.presPrev = { s: S.season + 1, v: +t.prestige.toFixed(2) }; } if (t && t.prestige != null) t.prestige = clamp(t.prestige + (a.k === 'giant' ? AWD.giant : AWD.dev), PRES.lo, PRES.hi); }
  });
  S.awards.push({ s: S.season, l: leagueOf(S), list: list.map(function (a) { return { k: a.k, n: a.name, w: a.who, t: a.team, v: a.stat, m: a.mine ? 1 : 0 }; }) });
  if (S.awards.length > 100) S.awards = S.awards.slice(-100);
}
(function () { if (typeof endSeason !== 'function') return; var e0 = endSeason; endSeason = function (S) { try { awGrant(S); } catch (e) { } return e0.apply(this, arguments); }; })();
/* the gala on the season review */
function awGalaHTML() {
  var list = awList(S); if (!list.length) return '';
  var head = list.filter(function (a) { return a.k === 'wdc' || a.k === 'wcc'; }), rest = list.filter(function (a) { return a.k !== 'wdc' && a.k !== 'wcc'; }), mine = list.filter(function (a) { return a.mine; }).length;
  var card = function (a, big) { return '<div class="aw-c' + (big ? ' big' : '') + (a.mine ? ' mine' : '') + (a.k === 'under' ? ' under' : '') + '" style="--c:' + a.col + '"><span class="aw-i" aria-hidden="true">' + a.icon + '</span><small>' + esc(a.name) + '</small><b>' + esc(a.who) + (a.mine ? ' <i>YOU</i>' : '') + '</b><span class="aw-t">' + esc(a.team) + ' · ' + esc(a.stat) + '</span><em>' + esc(a.prize) + '</em></div>'; };
  return '<section class="f1g aw-gala" style="--tc:#f0b429"><header class="f1g-h"><span class="f1g-chip">GALA</span><div><small>Season ' + S.season + ' · the paddock\'s night</small><h3>Annual awards</h3></div><span class="f1g-per"><b>' + mine + '</b><small>' + (mine === 1 ? 'AWARD' : 'AWARDS') + ' FOR YOU</small></span></header>' +
    '<div class="aw-head">' + head.map(function (a) { return card(a, true); }).join('') + '</div><div class="aw-grid">' + rest.map(function (a) { return card(a); }).join('') + '</div>' +
    '<p class="f1g-foot">Season counts only · team awards use the average car pace over the whole season · your prizes: momentum for the start of next season (up to +' + AWD.momMax + ') · team prizes: prestige</p></section>';
}
function awPackText(S) {
  var a = (S.awards || []).filter(function (x) { return x.l === leagueOf(S); }).slice(-1)[0];
  /* 3.9.1: a manager career is stored as a year out for the driver (S.sit), but its season has awards all the same */
  /* 2.7.5: the season is over but not closed yet (the review, before Start season): the awards as the review shows them */
  if (S.mode === 'pro' && (S.mgr || !S.sit) && S.round >= seasonRounds(S) && !S.lastSummary && !(a && a.s === S.season)) {
    var live = awList(S); if (live.length) a = { s: S.season, list: live.map(function (x) { return { n: x.name, w: x.who, t: x.team, v: x.stat, m: x.mine ? 1 : 0 }; }), open: 1 };
  }
  if (!a) return '';
  return 'Annual awards S' + a.s + (a.open ? ' (prizes are given when the next season starts)' : '') + ': ' + a.list.map(function (x) { return x.n + ' ' + x.w + (x.t ? ' (' + x.t + ')' : '') + ', ' + x.v + (x.m ? ' [PLAYER]' : ''); }).join('; ');
}

/* ---------- trophy cabinet (2.6.22): every award a driver or a team has won, from S.awards ---------- */
var AW_ICON = { dotd: '🗳️', wdc: '🏆', wcc: '🏛️', pole: '⚡', fl: '⏱️', charger: '🚀', cons: '🎯', rookie: '🌟', giant: '⚔️', dev: '🔧' };
var AW_TEAM = { wcc: 1, giant: 1, dev: 1, under: 1 };
function awCabinet(name, team) {
  var by = {}; (S.awards || []).forEach(function (a) { a.list.forEach(function (x) { if (x.k === 'under' || !!AW_TEAM[x.k] !== !!team) return; if (team ? x.t !== name : x.w !== name) return; var o = by[x.k] || (by[x.k] = { k: x.k, n: x.n, s: [] }); o.s.push(a.s); }); });
  return Object.keys(by).map(function (k) { return by[k]; }).sort(function (a, b) { return b.s.length - a.s.length; });
}
function awCabinetHTML(name, team, title) {
  var L = awCabinet(name, team), first = (S.awards || []).length ? S.awards[0].s : null;
  var body = L.length ? '<div class="aw-cab">' + L.map(function (o) { return '<div class="aw-tr"><span aria-hidden="true">' + (AW_ICON[o.k] || '🏅') + '</span><b>' + esc(o.n) + (o.s.length > 1 ? ' <i>×' + o.s.length + '</i>' : '') + '</b><small>' + o.s.map(function (s) { return 'S' + s; }).join(' · ') + '</small></div>'; }).join('') + '</div>'
    : '<p class="tg-empty">' + (first ? 'No annual award yet. Awards are given at the end of every season.' : 'The first annual awards are given at the end of this season.') + '</p>';
  return (title ? '<h4 class="aw-cab-h">' + title + '</h4>' : '') + body + (first ? '<p class="aw-cab-n">Annual awards since season ' + first + '</p>' : '');
}
(function () {
  if (typeof cvRecord === 'function') { var r0 = cvRecord; cvRecord = function () { var h = r0.apply(this, arguments); try { if (S.mode === 'pro') { var k = h.lastIndexOf('</section>'); if (k > 0) h = h.slice(0, k) + awCabinetHTML(S.drivers[S.pi].name, false, 'Annual awards') + h.slice(k); } } catch (e) { } return h; }; }
})();
