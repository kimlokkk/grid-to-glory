'use strict';
/* ===== 2.48.0: the paddock years, in the story pack =====
   A story pack was one season deep: the car-pace trend inside this season, this winter's staff moves, the current lineups.
   Between principal jobs the player skips whole seasons, so the story needs the years in one place:
   constructors and drivers by season (the season archive S.arcv), each team's car pace at the start and end of every
   season with its parts, every winter's staff moves and retirements, and the lineups now.
   Car pace and staff moves were not kept past one season, so from this version the game records them (S.spl):
   car pace at each season's start (after the winter) and end, and every winter's staff moves and retirements.
   Earlier staff moves are rebuilt from each person's job record (hist); earlier car pace cannot be. */
var SPL = { v: 1, off: false, keep: 16, years: 5 };
function splInit(S) { if (!S.spl || S.spl.v !== 1) S.spl = { v: 1, pace: [], moves: [], ret: [] }; return S.spl; }
function splPace(S, at) {
  if (SPL.off || !S || !S.teams || S.mode !== 'pro') return;
  var L = splInit(S), row = { s: S.season, at: at, p: S.teams.map(function (t) { var c = t.car || {}; return [t.id, Math.round(teamPace(t) * 10) / 10, Math.round(c.aero || 0), Math.round(c.engine || 0), Math.round(c.chassis || 0), Math.round(c.rel || 0), Math.round(eraPts(S) * 10) / 10]; }) };   /* [6]: the era points at the time (2.53, era149.js); rows before 2.53 have none and show raw */
  L.pace = L.pace.filter(function (x) { return !(x.s === row.s && x.at === at); }).concat([row]).filter(function (x) { return x.s > S.season - SPL.keep; });
}
function splWinter(S) {
  if (SPL.off || !S || S.mode !== 'pro') return;
  var L = splInit(S), N = S.season;
  if (S.mkt && S.mkt.s === N && S.mkt.staff && S.mkt.staff.length) { L.moves = L.moves.filter(function (x) { return x.s !== N; }); L.moves.push({ s: N, list: JSON.parse(JSON.stringify(S.mkt.staff)) }); }
  var P = S.lead && S.lead.pool; if (P && P.ret) { L.ret = L.ret.filter(function (x) { return x.s !== N; }).concat(P.ret.filter(function (x) { return x.s === N; }).map(function (x) { return { s: N, n: x.n, k: x.k, age: x.age, t: x.t }; })); }
  L.moves = L.moves.filter(function (x) { return x.s > N - SPL.keep; }); L.ret = L.ret.filter(function (x) { return x.s > N - SPL.keep; });
}
(function () {
  if (typeof endSeason === 'function') { var e0 = endSeason; endSeason = function (S) { try { if (S && S.round >= seasonRounds(S)) splPace(S, 'end'); } catch (e) { } return e0.apply(this, arguments); }; }
  if (typeof startNewSeason === 'function') { var s0 = startNewSeason; startNewSeason = function (S) { var r = s0.apply(this, arguments); try { splPace(S, 'start'); splWinter(S); } catch (e) { } return r; }; }
  /* a save from before: what it still has (this season's start, this winter's moves) */
  if (typeof migrate === 'function') { var m0 = migrate; migrate = function () { var g = m0.apply(this, arguments); try { if (g && g.mode === 'pro' && g.teams && !g.spl) { splInit(g); if (g.round === 0) splPace(g, 'start'); splWinter(g); } } catch (e) { } return g; }; }
})();

/* ---------- the story pack section ---------- */
function splRole(k) { return /^td/.test(k) ? 'technical director' : 'team principal'; }
function splTeamN(S, id) { return id != null && id >= 0 && S.teams[id] ? S.teams[id].name : 'free agent'; }
function splMove(S, x) {
  var tn = function (id) { return splTeamN(S, id); };
  if (x.k === 'td' || x.k === 'tp') return x.n + ' joins ' + tn(x.t) + ' as ' + splRole(x.k) + (x.f != null && x.f >= 0 ? ' (from ' + tn(x.f) + ')' : ' (from the free-agent pool)') + (x.old ? ', replacing ' + x.old : '');
  if (x.k === 'tdre' || x.k === 'tpre') return x.n + ' re-signs with ' + tn(x.t) + ' (' + splRole(x.k) + ')';
  if (x.k === 'tdfire' || x.k === 'tpfire') return tn(x.t) + ' let ' + splRole(x.k) + ' ' + x.n + ' go';
  if (x.k === 'tdout' || x.k === 'tpout') return x.n + ' leaves ' + tn(x.t) + (x.why === 'retires' ? ' (retires)' : ' (walked out)');
  if (x.k === 'tdpoach') return tn(x.t) + ' buy out ' + x.n + ' from ' + tn(x.f);
  return null;
}
/* every principal and director the game knows, with their job records */
function splPeople(S) {
  var out = [], seen = {};
  var add = function (p, k) { if (!p || !p.name || seen[p.name + k]) return; seen[p.name + k] = 1; out.push({ p: p, k: k }); };
  S.teams.forEach(function (t) { if (t.dev) { add(t.dev.tp, 'tp'); add(t.dev.tdp, 'td'); } });
  var P = S.lead && S.lead.pool; if (P) { (P.tp || []).forEach(function (p) { add(p, 'tp'); }); (P.td || []).forEach(function (p) { add(p, 'td'); }); }
  return out;
}
/* moves rebuilt from job records for a winter the game did not log */
function splRebuilt(S, s) {
  var L = [];
  splPeople(S).forEach(function (x) { (x.p.hist || []).forEach(function (h, i, a) { if (h.s !== s || !S.teams[h.t]) return; var prev = i > 0 ? a[i - 1] : null; L.push(x.p.name + ' joins ' + S.teams[h.t].name + ' as ' + splRole(x.k) + (prev && S.teams[prev.t] && prev.t !== h.t ? ' (from ' + S.teams[prev.t].name + ')' : '')); }); });
  return L;
}
function splFrom(S) { return typeof mgrOn === 'function' && mgrOn(S) && S.mgr && S.mgr.since != null ? Math.min(S.mgr.since - 1, S.season - 1) : S.season - SPL.years; }
function splYearsText(S) {
  var L = [], from = Math.max(1, splFrom(S)), N = S.season, lg = leagueOf(S), sp = splInit(S);
  var arc = (S.arcv || []).filter(function (x) { return (x.lg || 'f1') === lg && x.s >= from && x.s < N; });
  var mgr = typeof mgrOn === 'function' && mgrOn(S) && S.mgr;
  L.push('Seasons S' + from + ' to S' + N + (mgr ? ' (the player left the cockpit after S' + (S.mgr.since - 1) + ')' : '') + '. One line per season; no race-by-race detail.');
  /* constructors and drivers by season */
  L.push(''); L.push('CONSTRUCTORS BY SEASON (position, team, points, wins):');
  arc.forEach(function (e) { L.push('S' + e.s + ': ' + (e.t || []).map(function (t) { return t.p + ' ' + t.sh + ' ' + t.pts + (t.w ? ' (' + t.w + 'W)' : ''); }).join(' · ')); });
  if (S.round > 0) L.push('S' + N + ' after ' + S.round + ' of ' + seasonRounds(S) + ' rounds: ' + teamStandings(S).map(function (t, i) { return (i + 1) + ' ' + t.short + ' ' + t.pts; }).join(' · '));
  L.push(''); L.push('DRIVERS BY SEASON (champion first, then the top 6):');
  arc.forEach(function (e) { L.push('S' + e.s + ': ' + (e.d || []).slice(0, 6).map(function (d) { return d.p + ' ' + d.n + ' (' + d.tm + ') ' + d.pts + (d.w ? ', ' + d.w + 'W' : ''); }).join(' · ')); });
  if (S.round > 0) L.push('S' + N + ' so far: ' + driverStandings(S).slice(0, 6).map(function (d, i) { return (i + 1) + ' ' + d.name + ' (' + S.teams[d.team].short + ') ' + d.pts; }).join(' · '));
  /* car pace */
  L.push(''); L.push('CAR PACE JOURNEY (pace on the 0-100 car scale, rank in brackets; start = after the winter, end = last race):');
  var rows = sp.pace.filter(function (x) { return x.s >= from; }).sort(function (a, b) { return a.s - b.s || (a.at === 'start' ? -1 : 1); });
  if (!rows.length) L.push('(car pace is recorded from this version on; earlier seasons were not kept)');
  else {
    var first = rows[0].s; if (first > from) L.push('(recorded from S' + first + '; earlier seasons were not kept)');
    var rk = function (row) { var o = {}; row.p.slice().sort(function (a, b) { return b[1] - a[1]; }).forEach(function (x, i) { o[x[0]] = i + 1; }); return o; };
    var ranks = rows.map(rk);
    S.teams.slice().sort(function (a, b) { return teamPace(b) - teamPace(a); }).forEach(function (t) {
      var bits = rows.map(function (row, i) { var x = row.p.filter(function (y) { return y[0] === t.id; })[0]; return x ? 'S' + row.s + ' ' + row.at + ' ' + (Math.round((x[1] + (x[6] || 0)) * 10) / 10) + ' (#' + ranks[i][t.id] + ')' : null; }).filter(Boolean);
      var c = t.car || {};
      L.push('- ' + t.short + ': ' + bits.join(' → ') + ' · now ' + eraPace(t).toFixed(1) + ' (aero ' + Math.round(eraShow(c.aero, 'aero')) + ', engine ' + Math.round(eraShow(c.engine, 'engine')) + ', chassis ' + Math.round(eraShow(c.chassis, 'chassis')) + ', reliability ' + Math.round(c.rel) + ')');
    });
  }
  /* staff moves */
  L.push(''); L.push('STAFF MOVES BY WINTER (principals and technical directors):');
  for (var s = from + 1; s <= N; s++) {
    var rec = sp.moves.filter(function (x) { return x.s === s; })[0], lines = rec ? rec.list.map(function (x) { return splMove(S, x); }).filter(Boolean) : splRebuilt(S, s);
    var ret = sp.ret.filter(function (x) { return x.s === s; }).map(function (x) { return x.n + ' (' + splRole(x.k) + (x.t != null && S.teams[x.t] ? ', last at ' + S.teams[x.t].short : '') + ') leaves the sport'; });
    var all = lines.concat(ret);
    L.push('Before S' + s + (rec ? '' : ' (rebuilt from job records; who was replaced is not known)') + ': ' + (all.length ? all.join('; ') : 'no changes'));
  }
  /* lineups now */
  L.push(''); L.push('STAFF AND DRIVER LINEUPS NOW (S' + N + '):');
  S.teams.forEach(function (t) {
    var d = t.dev || {}, pr = function (p, k) { if (!p) return 'none'; var since = (p.hist || []).filter(function (h) { return h.t === t.id; }).slice(-1)[0]; return p.name + (p.me ? ' (the player)' : '') + ' ' + leadRating(k, p.skill) + (since ? ', since S' + since.s : '') + (p.con && p.con.end != null ? ', to S' + p.con.end : ''); };
    var drv = S.drivers.filter(function (x) { return x.team === t.id; }).map(function (x) { return x.name + ' ' + ovr(x); }).join(', ');
    L.push('- ' + t.short + ': principal ' + pr(d.tp, 'tp') + ' · technical director ' + pr(d.tdp, 'td') + ' · technical staff ' + Math.round((d.staff || 0) * 100) + ' · drivers ' + drv);
  });
  return L.join('\n');
}
(function () {
  if (typeof spPeople === 'function') { var p0 = spPeople; spPeople = function (S) { var t = p0.apply(this, arguments); if (typeof mgrOn === 'function' && mgrOn(S) && S.mgr) { var tm = mgrTeam(S); t = t.replace('Note: the player is a driver only. Teams hire and fire principals and directors; the player gives feedback and drives.', 'Note: the player is a former driver' + (tm ? ', now team principal of ' + tm.name + '.' : ', now waiting for a job as a team principal; he does not run a team.')); } return t; }; }
  if (typeof storyPackText === 'function') {
    var t0 = storyPackText;
    storyPackText = function (scope) {
      if (SPL.off) return t0.apply(this, arguments);
      var yrs = scope === 'years', t = t0.call(this, yrs ? 'latest' : scope);
      if (yrs) { var a = t.indexOf('\n## RACES\n'), b = a >= 0 ? t.indexOf('\n## ', a + 10) : -1; if (a >= 0) t = t.slice(0, a) + (b >= 0 ? t.slice(b) : ''); t = t.replace('scope: latest race', 'scope: the paddock years (no race-by-race detail)'); }
      var sec = '## THE PADDOCK YEARS\n' + (function () { try { return splYearsText(S); } catch (e) { return '(the paddock years unavailable)'; } })() + '\n\n';
      var i = t.indexOf('\n## STANDINGS\n'), j = i >= 0 ? t.indexOf('\n## ', i + 14) : -1;
      return j >= 0 ? t.slice(0, j + 1) + sec + t.slice(j + 1) : t + '\n' + sec;
    };
  }
  if (typeof spModalHTML === 'function') { var h0 = spModalHTML; spModalHTML = function () { var h = h0.apply(this, arguments); var k = 'data-act="sp-scope" data-v="season">Whole season</button>'; return h.replace(k, k + '<button class="btn sm ' + (SPK.scope === 'years' ? 'on' : '') + '" data-act="sp-scope" data-v="years">Paddock years</button>'); }; }
})();
