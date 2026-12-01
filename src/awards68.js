'use strict';
/* ===== Annual awards (2.6.21) =====
   A gala at the end of every season: named trophies, the winner, the numbers behind it and what the award brings.
   Every count is this season's, read from the race records (S.rr): driver pole and fastest-lap counters are career totals and must not be used.
   Team awards compare the constructors' place with the AVERAGE car pace rank over the season (recorded before every race), so a team that
   climbed the pace ladder during the year is judged on the car it really had, not on its car at the end.
   Prizes: for you, fame (personal sponsors) and morale; for a team, a little prestige. Granted once per season, kept in S.awards. */
var AWD = { fame: 2, fameChamp: 4, morale: 3, giant: 0.15, dev: 0.10, gap: 1.5 };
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
  if (ds[0]) add('wdc', 'World Drivers\' Champion', '🏆', { n: ds[0].name, team: ds[0].team }, ds[0].pts + ' points · ' + ds[0].wins + ' wins', '+' + AWD.fameChamp + ' fame');
  if (ts[0]) add('wcc', 'Constructors\' Champions', '🏛️', ts[0], ts[0].pts + ' points · ' + ts[0].wins + ' wins', 'Top prize money next season', true);
  var po = best('poles'); if (po) add('pole', 'Pole Position Trophy', '⚡', po, po.poles + ' pole' + (po.poles === 1 ? '' : 's') + ' in ' + po.starts + ' races', '+' + AWD.fame + ' fame, +' + AWD.morale + ' morale');
  var fl = best('fl'); if (fl) add('fl', 'Fastest Lap Award', '⏱️', fl, fl.fl + ' fastest lap' + (fl.fl === 1 ? '' : 's'), '+' + AWD.fame + ' fame, +' + AWD.morale + ' morale');
  var ch = best('gain', 5); if (ch) add('charger', 'Charger of the Year', '🚀', ch, '+' + ch.gain + ' places gained from the grid', '+' + AWD.fame + ' fame, +' + AWD.morale + ' morale');
  var cons = best('ptsF', 3); if (cons) add('cons', 'Consistency Award', '🎯', cons, cons.ptsF + ' points finishes of ' + cons.starts, '+' + AWD.fame + ' fame, +' + AWD.morale + ' morale');
  var rk = ds.filter(function (d) { return d.pts > 0 && awRookie(S, d); })[0]; if (rk) add('rookie', 'Rookie of the Year', '🌟', { n: rk.name, team: rk.team }, 'P' + (ds.indexOf(rk) + 1) + ' in a first F1 season · ' + rk.pts + ' points', '+' + AWD.fame + ' fame, +' + AWD.morale + ' morale');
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
  list.forEach(function (a) {
    if (a.mine && a.k !== 'wcc' && a.k !== 'giant' && a.k !== 'dev' && a.k !== 'under') { S.fame = clamp(fameOf(S) + (a.k === 'wdc' ? AWD.fameChamp : AWD.fame), 0, 100); if (a.k !== 'wdc') S.morale = clamp((S.morale == null ? 50 : S.morale) + AWD.morale, 0, 100); }
    if (a.k === 'giant' || a.k === 'dev') { var t = S.teams.filter(function (x) { return x.short === a.team; })[0]; if (t && t.prestige != null) { if (!(t.presPrev && t.presPrev.s === S.season + 1)) t.presPrev = { s: S.season + 1, v: +t.prestige.toFixed(2) }; } if (t && t.prestige != null) t.prestige = clamp(t.prestige + (a.k === 'giant' ? AWD.giant : AWD.dev), PRES.lo, PRES.hi); }
  });
  S.awards.push({ s: S.season, l: leagueOf(S), list: list.map(function (a) { return { k: a.k, n: a.name, w: a.who, t: a.team, v: a.stat, m: a.mine ? 1 : 0 }; }) });
  if (S.awards.length > 30) S.awards = S.awards.slice(-30);
}
(function () { if (typeof endSeason !== 'function') return; var e0 = endSeason; endSeason = function (S) { try { awGrant(S); } catch (e) { } return e0.apply(this, arguments); }; })();
/* the gala on the season review */
function awGalaHTML() {
  var list = awList(S); if (!list.length) return '';
  var head = list.filter(function (a) { return a.k === 'wdc' || a.k === 'wcc'; }), rest = list.filter(function (a) { return a.k !== 'wdc' && a.k !== 'wcc'; }), mine = list.filter(function (a) { return a.mine; }).length;
  var card = function (a, big) { return '<div class="aw-c' + (big ? ' big' : '') + (a.mine ? ' mine' : '') + (a.k === 'under' ? ' under' : '') + '" style="--c:' + a.col + '"><span class="aw-i" aria-hidden="true">' + a.icon + '</span><small>' + esc(a.name) + '</small><b>' + esc(a.who) + (a.mine ? ' <i>YOU</i>' : '') + '</b><span class="aw-t">' + esc(a.team) + ' · ' + esc(a.stat) + '</span><em>' + esc(a.prize) + '</em></div>'; };
  return '<section class="f1g aw-gala" style="--tc:#f0b429"><header class="f1g-h"><span class="f1g-chip">GALA</span><div><small>Season ' + S.season + ' · the paddock\'s night</small><h3>Annual awards</h3></div><span class="f1g-per"><b>' + mine + '</b><small>' + (mine === 1 ? 'AWARD' : 'AWARDS') + ' FOR YOU</small></span></header>' +
    '<div class="aw-head">' + head.map(function (a) { return card(a, true); }).join('') + '</div><div class="aw-grid">' + rest.map(function (a) { return card(a); }).join('') + '</div>' +
    '<p class="f1g-foot">Season counts only · team awards use the average car pace over the whole season · your prizes: fame and morale · team prizes: prestige</p></section>';
}
function awPackText(S) {
  var a = (S.awards || []).filter(function (x) { return x.l === leagueOf(S); }).slice(-1)[0]; if (!a) return '';
  return 'Annual awards S' + a.s + ': ' + a.list.map(function (x) { return x.n + ' ' + x.w + (x.t ? ' (' + x.t + ')' : '') + ', ' + x.v + (x.m ? ' [PLAYER]' : ''); }).join('; ');
}
