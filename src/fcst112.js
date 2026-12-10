'use strict';
/* ===== Next-season forecast on the contract offers (2.20.0) =====
   Before: an offer showed the car's place today. Cars are rebuilt in the winter (the staff market, upgrades, research, new rules),
   so a pick made on today's order could be wrong a few weeks later (player: "kalau pilih last kali salah pun koyak").
   Now, once the season is over, the game plays the coming winter FCS.n times on a copy of the save, each with its own dice,
   and the offer shows where each car is likely to start next season: the middle 80% of those winters and the most common place.
   The copy never touches the real save or the game's dice (the dice state is put back), so the real winter is unchanged.
   Seeds come from the season, so the forecast is the same on every reload. */
var FCS = { v: 1, off: false, n: 30, lo: 0.1, hi: 0.9 };
function fcstOk(S) { return !!(!FCS.off && S && S.mode === 'pro' && S.teams && S.teams[0] && !S.teams[0].spec && typeof leagueOf === 'function' && leagueOf(S) === 'f1' && !S.worldAI && typeof seasonRounds === 'function' && S.round >= seasonRounds(S)); }
function fcstRun(S0) {
  if (!fcstOk(S0)) return null;
  if (S0.fcst && S0.fcst.s === S0.season && S0.fcst.v === FCS.v) return S0.fcst;
  var base = JSON.stringify(S0), keepS = typeof S !== 'undefined' ? S : null, keepR = _s, keepCtx = typeof RG_CTX !== 'undefined' ? RG_CTX : null;
  var ranks = S0.teams.map(function () { return []; }), ok = 0;
  for (var i = 0; i < FCS.n; i++) {
    var c = JSON.parse(base);
    try {
      S = c; seedRnd(Math.floor(hashS('fcst|' + S0.season + '|' + i) * 4294967295));
      delete c.fcst; c.news = []; c.offers = null;
      startNewSeason(c, c.drivers[c.pi].team, 1, null, {});
      c.teams.forEach(function (t) { ranks[t.id].push(teamPaceRank(c, t.id)); }); ok++;
    } catch (e) { } finally { S = keepS; }
  }
  _s = keepR; if (typeof RG_CTX !== 'undefined') RG_CTX = keepCtx;
  if (!ok) return null;
  S0.fcst = { v: FCS.v, s: S0.season, n: ok, r: ranks.map(function (a) { return a.sort(function (x, y) { return x - y; }); }) };
  return S0.fcst;
}
/* one team's forecast: the range that covers the middle 80% of the winters, and the most common place */
function fcstTeam(S, id) {
  var f = fcstRun(S); if (!f || !f.r[id] || !f.r[id].length) return null;
  var a = f.r[id], q = function (p) { return a[Math.min(a.length - 1, Math.max(0, Math.round(p * (a.length - 1))))]; }, cnt = {}, mode = a[0];
  a.forEach(function (x) { cnt[x] = (cnt[x] || 0) + 1; if (cnt[x] > cnt[mode] || (cnt[x] === cnt[mode] && x < mode)) mode = x; });
  var top3 = a.filter(function (x) { return x <= 3; }).length / a.length;
  return { lo: q(FCS.lo), hi: q(FCS.hi), mode: mode, top3: top3, n: a.length, now: teamPaceRank(S, id) };
}
function fcstChip(S, id) {
  var o = fcstTeam(S, id); if (!o) return null;
  var d = o.now - o.mode, cls = d >= 2 ? 'up' : d <= -2 ? 'dn' : '';
  return ['Next season', (o.lo === o.hi ? 'P' + o.lo : 'P' + o.lo + '–' + o.hi), cls, 'Most likely P' + o.mode + (o.top3 >= 0.1 ? ' · top 3 in ' + Math.round(o.top3 * 100) + '%' : '')];
}
