'use strict';
/* ===== Title clinched (2.6.9): the moment a championship can no longer be lost, the game says so =====
   After every race: if the leader's margin is larger than what the second can still score (26 a race for a driver: win plus fastest lap;
   44 for a team: one-two plus fastest lap), the title is decided. Shown on the race result, on Home for the rest of the season, in the news
   and in the story pack. Pro and classic careers; the player's own league. */
var CL = { drv: 26, team: 44 };
/* 3.16.1: nobody can pass the first any more. The table breaks a tie on points by wins, so a lead of exactly what is left is a title too
   when a rival who wins every race left still has fewer wins. Every rival counts, not only the second. After the last race the table is final. */
function clinchDone(L, max, left) {
  var a = L[0]; if (!a || L.length < 2) return false; if (!left) return true;
  return L.slice(1).every(function (b) { var g = a.pts - b.pts; return g > max * left || g === max * left && (b.wins || 0) + left < (a.wins || 0); });
}
/* where it is kept. A manager career never had the check (S.sit is always set there): its own place S.mgr.clinch, because the team orders read
   S.clinch and a season under way must race as before; from S.mgr.clFrom both are the same */
function clinchOf(S) { var c = S && S.mgr && S.mgr.clinch; return c && c.s === S.season ? c : S && S.clinch; }
function clinchCheck(S, late) {
  var n = seasonRounds(S), left = n - S.round; if (left < 0) return;
  var mgr = typeof mgrOn === 'function' && mgrOn(S), old = mgr ? S.mgr.clinch : S.clinch;
  var ds = driverStandings(S), ts = teamStandings(S), c = old && old.s === S.season && old.lg === leagueOf(S) ? old : { s: S.season, lg: leagueOf(S) };
  if (mgr) { S.mgr.clinch = c; if (S.season >= (S.mgr.clFrom || 0)) S.clinch = c; } else S.clinch = c;
  var me = mgr ? null : S.drivers[S.pi], myT = mgr ? mgrTeam(S) : me ? S.teams[me.team] : null;
  if (!c.d && clinchDone(ds, CL.drv, left)) {
    c.d = { n: ds[0].name, me: ds[0] === me ? 1 : 0, r: S.round, left: left, pts: ds[0].pts, by: ds[0].pts - ds[1].pts, t: S.teams[ds[0].team] ? S.teams[ds[0].team].name : '' }; if (mgr) { c.d.my = myT && ds[0].team === myT.id ? 1 : 0; if (late) c.d.late = 1; }
    if (typeof pushNews === 'function') pushNews(S, { k: 'garage', kick: 'CHAMPION', t: ds[0].team, s: S.season, r: S.round, head: ds[0].name + (late ? ' is champion' : left ? ' is ' + leagueOf(S).toUpperCase() + ' champion with ' + left + (left === 1 ? ' race' : ' races') + ' to spare' : ' is ' + leagueOf(S).toUpperCase() + ' champion'), sub: (left ? 'Nobody can catch ' + ds[0].name.split(' ')[0] + ' now: a lead of ' + c.d.by + ' points with at most ' + CL.drv * left + ' left to win.' : 'The title is decided at the final round.') });
    c.fresh = S.round;
  }
  if (!c.c && clinchDone(ts, CL.team, left)) {
    c.c = { n: ts[0].name, me: myT === ts[0] ? 1 : 0, r: S.round, left: left, by: ts[0].pts - ts[1].pts }; if (late) c.c.late = 1;
    if (typeof pushNews === 'function') pushNews(S, { k: 'garage', kick: 'CHAMPIONS', t: ts[0].id, s: S.season, r: S.round, head: ts[0].name + ' win the constructors’ title' + (left && !late ? ' with ' + left + (left === 1 ? ' race' : ' races') + ' to go' : ''), sub: left ? 'A lead of ' + c.c.by + ' points that cannot be overturned.' : 'The title is decided at the final round.' });
    c.fresh = S.round;
  }
}
function clinchBannerHTML(where) {
  var c = S && S.clinch; if (!c || c.s !== S.season || c.lg !== leagueOf(S) || (!c.d && !c.c)) return '';
  var now = where === 'result' ? c.fresh === S.round : true; if (!now) return '';
  var dMe = c.d && c.d.me, cMe = c.c && c.c.me, justD = c.d && c.d.r === S.round, justC = c.c && c.c.r === S.round;
  if (where === 'result' && !justD && !justC) return '';
  if (!dMe && !cMe) {
    if (where !== 'result') return '';
    return '<section class="cl-note"><b>TITLE DECIDED</b><span>' + esc(justD ? c.d.n + ' has clinched the drivers’ title' : c.c.n + ' have clinched the constructors’ title') + (((justD ? c.d : c.c).left) ? ' with ' + (justD ? c.d : c.c).left + ' to go.' : '.') + '</span></section>';
  }
  var lines = [];
  if (dMe) lines.push('<div><small>Drivers’ championship</small><b>WORLD CHAMPION</b><em>' + (c.d.left ? 'Clinched in round ' + c.d.r + ' with ' + c.d.left + (c.d.left === 1 ? ' race' : ' races') + ' to spare · lead ' + c.d.by + ' pts' : 'Decided at the final round') + '</em></div>');
  if (cMe) lines.push('<div><small>Constructors’ championship</small><b>' + esc(c.c.n.toUpperCase()) + '</b><em>' + (c.c.left ? 'Clinched in round ' + c.c.r + ' with ' + c.c.left + ' to go · lead ' + c.c.by + ' pts' : 'Decided at the final round') + '</em></div>');
  var t = S.teams[S.drivers[S.pi].team];
  return '<section class="cl-ban ' + (where === 'result' && (justD || justC) ? 'burst' : 'calm') + '" style="--tc:' + (t ? t.color : '#ffd24a') + '"><span class="cl-crown" aria-hidden="true">♛</span><div class="cl-head"><small>Season ' + S.season + ' · ' + leagueOf(S).toUpperCase() + '</small><h2>' + (dMe && cMe ? 'Double champions' : dMe ? 'You are the champion' : 'Constructors’ champions') + '</h2></div><div class="cl-lines">' + lines.join('') + '</div>' + (where === 'result' && (justD && dMe) && c.d.left ? '<p class="cl-sub">Mathematically decided: nobody can catch you in the ' + c.d.left + ' race' + (c.d.left === 1 ? '' : 's') + ' left.</p>' : '') + '</section>';
}
function clinchPackText(S) {
  var c = clinchOf(S); if (!c || c.s !== S.season || (!c.d && !c.c)) return '';
  return 'Titles decided this season: ' + [c.d ? 'drivers’ title ' + c.d.n + (c.d.me ? ' (THE PLAYER)' : '') + ' in round ' + c.d.r + (c.d.left ? ' with ' + c.d.left + ' left, lead ' + c.d.by + ' pts' : ' at the final round') : '', c.c ? 'constructors’ title ' + c.c.n + (c.c.me ? ' (THE PLAYER’S TEAM)' : '') + ' in round ' + c.c.r + (c.c.left ? ' with ' + c.c.left + ' left' : ' at the final round') : ''].filter(Boolean).join('; ');
}
(function () {
  if (typeof finishRace === 'function') { var f0 = finishRace; finishRace = function (S) { var r = f0.apply(this, arguments); try { if (!S.sit || S.sit.ban || mgrOn(S) && !S.worldAI && leagueOf(S) === 'f1') clinchCheck(S); } catch (e) { } return r; }; }
  if (typeof vResult === 'function') { var v0 = vResult; vResult = function () { var h = v0.apply(this, arguments), b = clinchBannerHTML('result'); if (!b) return h; var k = h.indexOf('<section class="rv-hero'); if (k < 0) return b + h; var e = h.indexOf('</section>', k); return e >= 0 ? h.slice(0, e + 10) + b + h.slice(e + 10) : b + h; }; }
  if (typeof hUtama === 'function') { var h0 = hUtama; hUtama = function () { var h = h0.apply(this, arguments), b = clinchBannerHTML('home'); return b ? h.replace('<div class="hp', b + '<div class="hp') : h; }; }
})();

/* at the flag, before the race is scored: would this result decide a title? (for the engineer's call) */
function clinchWouldDecide(R) {
  var out = { d: false, c: false }; if (!R || !R.cars) return out;
  var cur = S.clinch && S.clinch.s === S.season && S.clinch.lg === leagueOf(S) ? S.clinch : {}, left = seasonRounds(S) - S.round - 1;
  var order = R.cars.filter(function (f) { return f.fin && !f.dnf; }).sort(function (a, b) { return (a.tFin + (a.pen || 0) + (a.penQ || 0)) - (b.tFin + (b.pen || 0) + (b.penQ || 0)); });
  var add = {}; order.forEach(function (f, i) { if (i < 10) add[f.di] = (add[f.di] || 0) + PTS[i]; });
  var dpts = S.drivers.map(function (d, i) { return { d: d, p: d.pts + (add[i] || 0), pts: d.pts + (add[i] || 0), wins: (d.wins || 0) + (order[0] && order[0].di === i ? 1 : 0) }; }).sort(function (a, b) { return b.p - a.p; });
  var tp = {}; S.drivers.forEach(function (d, i) { tp[d.team] = (tp[d.team] == null ? S.teams[d.team].pts : tp[d.team]) + (add[i] || 0); });
  var tl = Object.keys(tp).map(function (k) { return { t: +k, p: tp[k], pts: tp[k], wins: (S.teams[k].wins || 0) + (order[0] && S.drivers[order[0].di].team === +k ? 1 : 0) }; }).sort(function (a, b) { return b.p - a.p; });
  var me = S.drivers[S.pi];
  if (!cur.d && dpts[0].d === me && clinchDone(dpts, CL.drv, left)) out.d = true;
  if (!cur.c && tl[0].t === me.team && clinchDone(tl, CL.team, left)) out.c = true;
  return out;
}

