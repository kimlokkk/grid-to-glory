'use strict';
/* ===== Story pack: Season review (2.7.6) =====
   A compact pack for writing the story of a whole season (about 12-15K characters instead of about 100K for "whole season"):
   the player, the awards, the final standings, one line a race, the title fight round by round, one line a team (car pace through the year,
   upgrades, money, staff), the headlines and what comes next. No qualifying sheets or race logs. */
function sprRaces(S) {
  var L = leagueOf(S), recs = (S.rr || []).filter(function (r) { return r.s === S.season && (r.league || L) === L; }).sort(function (a, b) { return a.r - b.r; });
  return recs.map(function (r) {
    var c = r.c || [], win = c.filter(function (x) { return x[2] === 1; })[0], pole = c.filter(function (x) { return x[4] === 1; })[0], me = c.filter(function (x) { return x[5]; })[0];
    var circ = CIRCUITS[r.ci] ? CIRCUITS[r.ci].name : 'Round ' + (r.r + 1), m = r.m || {}, dt = typeof dotdOf === 'function' ? dotdOf(r) : null;
    var bits = ['winner ' + (win ? win[0] : '-'), 'pole ' + (pole ? pole[0] : '-'), 'you ' + (me ? (me[2] ? 'P' + me[4] + ' -> P' + me[2] + (me[3] ? ' (' + me[3] + ' pts)' : '') : 'P' + me[4] + ' -> DNF') : '-')];
    if (r.fl) bits.push('fastest lap ' + r.fl); if (dt) bits.push('Driver of the Day ' + dt.n);
    if (m.w && m.w !== 'kering') bits.push('rain'); if (m.sc) bits.push(m.sc + ' safety car' + (m.sc > 1 ? 's' : ''));
    return 'R' + (r.r + 1) + ' ' + circ + ': ' + bits.join(' · ');
  }).join('\n');
}
/* the points of the final top three after each round */
function sprTitleFight(S) {
  var L = leagueOf(S), recs = (S.rr || []).filter(function (r) { return r.s === S.season && (r.league || L) === L; }).sort(function (a, b) { return a.r - b.r; });
  var top = driverStandings(S).slice(0, 3).map(function (d) { return d.name; }), sum = {}, rows = [];
  top.forEach(function (n) { sum[n] = 0; });
  recs.forEach(function (r) { (r.c || []).forEach(function (x) { if (sum[x[0]] != null) sum[x[0]] += x[3] || 0; }); rows.push('R' + (r.r + 1) + ' ' + top.map(function (n) { return n.split(' ').slice(-1)[0] + ' ' + sum[n]; }).join(', ')); });
  return 'Points after each round (final top three): ' + rows.join(' | ');
}
function sprTeams(S) {
  return teamStandings(S).map(function (t, i) {
    var p0 = S.paceS && S.paceS.s === S.season ? S.paceS.p[t.id] : null, f = t.fin || {}, L = typeof upgList === 'function' ? upgList(S, S.season).filter(function (x) { return x[1] === t.id && x[0]; }) : [];
    var parts = ['P' + (i + 1) + ' ' + (typeof spxDisp === 'function' ? spxDisp(t) : t.name) + ' (' + t.short + ') ' + t.pts + ' pts, ' + t.wins + ' wins',
      'car pace ' + (p0 != null ? (p0 + eraPts(S)).toFixed(1) + ' -> ' : '') + eraPace(t).toFixed(1) + ' (#' + teamPaceRank(S, t.id) + ')',
      L.length + ' upgrade' + (L.length === 1 ? '' : 's') + (L.length ? ' (+' + L.filter(function (x) { return x[3] >= 0; }).reduce(function (a, x) { return a + x[3]; }, 0).toFixed(1) + ')' : ''),
      'spent $' + Math.round(f.spent || 0) + 'M of $' + Math.round(f.fund || 0) + 'M'];
    if (t.dev && t.dev.tp) parts.push('principal ' + t.dev.tp.name + (t.dev.tp.exd ? ' (former driver)' : ''));
    if (t.dev && t.dev.tdp) parts.push('director ' + t.dev.tdp.name);
    if (t.prestige != null) parts.push('prestige ' + t.prestige.toFixed(1));
    return parts.join(' · ');
  }).join('\n');
}
function sprStandings(S) {
  var ds = driverStandings(S), me = S.drivers[S.pi];
  var d = ds.map(function (x, i) { return (i + 1) + '. ' + x.name + (x === me ? ' [YOU]' : '') + ' (' + (S.teams[x.team] ? S.teams[x.team].short : '') + ') ' + x.pts + ' pts, ' + x.wins + ' wins, ' + x.pods + ' podiums' + (typeof focOn === 'function' && focOn(S) && x.fo ? ', form ' + Math.round(x.fo.f) : ''); }).join('\n');
  var t = teamStandings(S).map(function (x, i) { return (i + 1) + '. ' + x.name + ' ' + x.pts + ' pts'; }).join('\n');
  return 'DRIVERS\n' + d + '\n\nCONSTRUCTORS\n' + t;
}
function sprHeadlines(S) {
  var items = (S.news || []).filter(function (n) { return n && n.s === S.season && n.story; }).sort(function (a, b) { return a.r - b.r || a.id - b.id; });
  if (!items.length) return '(no stories recorded)';
  var seen = {}; items = items.filter(function (n) { var k = n.story.head; if (seen[k]) return false; seen[k] = 1; return true; });
  if (items.length > 45) items = items.filter(function (n, i) { return i % Math.ceil(items.length / 45) === 0; });
  return items.map(function (n) { return 'R' + n.r + ' [' + n.story.kick + '] ' + n.story.head; }).join('\n');
}
function sprPlayerSeason(S) {
  var p = S.drivers[S.pi], res = S.results || [], fin = res.filter(function (r) { return !r.dnf; }), mate = mateOf(S, p), sm = typeof evaluationSummary === 'function' ? evaluationSummary(S) : null;
  var st = typeof awStats === 'function' ? (awStats(S)[personId(S, p)] || {}) : {};
  var L = ['Season ' + S.season + ': P' + (driverStandings(S).indexOf(p) + 1) + ' · ' + p.pts + ' pts · ' + p.wins + ' wins · ' + p.pods + ' podiums · ' + (st.poles || 0) + ' poles · ' + res.filter(function (r) { return r.dnf; }).length + ' DNFs' + (fin.length ? ' · average finish P' + (fin.reduce(function (a, r) { return a + r.pos; }, 0) / fin.length).toFixed(1) : '')];
  if (sm && sm.sts != null) L.push('Season score (STS): ' + Math.round(sm.sts) + ' over ' + sm.n + ' graded races');
  if (mate) L.push('Teammate ' + mate.name + ': ' + mate.pts + ' pts (' + (p.pts >= mate.pts ? 'you ahead by ' + (p.pts - mate.pts) : 'he was ahead by ' + (mate.pts - p.pts)) + ')');
  if (typeof focOn === 'function' && focOn(S) && p.fo) L.push('Form at the end: ' + Math.round(p.fo.f) + '/100 (' + foLabel(p.fo.f) + ')');
  return L.join('\n');
}
function storyReviewText(S) {
  var sec = function (t, body) { return body ? '## ' + t + '\n' + body + '\n' : ''; }, safe = typeof spSafe === 'function' ? spSafe : function (k, f) { try { return f(); } catch (e) { return ''; } };
  var head = ['GRID TO GLORY · STORY PACK · SEASON REVIEW', spLead(S) + ' Season ' + S.season + ' · ' + S.round + '/' + seasonRounds(S) + ' rounds', '',
    'HOW TO USE: The whole season in a compact form, for a season story. Everything below is fact from the game: keep names, numbers and results exact; invent only dialogue, personalities and small details, and say which parts are invented.'].join('\n');
  return head + '\n\n' + sec('MY DRIVER', safe('player', function () { return spPlayer(S) + '\n\n' + sprPlayerSeason(S); })) + '\n' +
    sec('ANNUAL AWARDS', safe('awards', function () { return typeof awPackText === 'function' ? awPackText(S) : ''; })) + '\n' +
    sec('FINAL STANDINGS', safe('standings', function () { return sprStandings(S); })) + '\n' +
    sec('THE SEASON, RACE BY RACE', safe('races', function () { return sprRaces(S); })) + '\n' +
    sec('THE TITLE FIGHT', safe('title', function () { return sprTitleFight(S); })) + '\n' +
    sec('TEAMS', safe('teams', function () { return sprTeams(S); })) + '\n' +
    sec('HEADLINES', safe('news', function () { return sprHeadlines(S); })) + '\n' +
    sec('REGULATIONS', safe('regs', function () { if (typeof rdLine === 'function' && rdLine(S)) return rdLine(S); return S.regYear ? 'Next major regulation change: season ' + S.regYear + (S.regMinor ? ' · next minor change: season ' + S.regMinor : '') : ''; }));
}
/* the scope button in the Story pack window, and a button on the season review */
(function () {
  if (typeof storyPackText === 'function') { var t0 = storyPackText; storyPackText = function (scope) { return scope === 'review' ? storyReviewText(S) : t0.apply(this, arguments); }; }
  if (typeof spModalHTML === 'function') { var m0 = spModalHTML; spModalHTML = function () { var h = m0.apply(this, arguments); if (S.mode !== 'pro') return h; var b = '<button class="btn sm ' + (SPK.scope === 'review' ? 'on' : '') + '" data-act="sp-scope" data-v="review">Season review</button>'; var k = h.indexOf('data-act="sp-scope"'); if (k < 0) return h; var s0 = h.lastIndexOf('<button', k); return h.slice(0, s0) + b + h.slice(s0); }; }
  if (typeof vReview === 'function') { var r0 = vReview; vReview = function () { var h = r0.apply(this, arguments); if (S.mode !== 'pro') return h; var btn = '<button class="btn wide" data-act="sp-open" data-v="review">Copy the season story pack</button>'; var k = h.lastIndexOf('<button class="btn pri wide" data-act="rev-done"'); return k >= 0 ? h.slice(0, k) + btn + h.slice(k) : h; }; }
})();
