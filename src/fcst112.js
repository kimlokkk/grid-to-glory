'use strict';
/* ===== Next-season forecast on the contract offers (2.20.0) =====
   Before: an offer showed the car's place today. Cars are rebuilt in the winter (the staff market, upgrades, research, new rules),
   so a pick made on today's order could be wrong a few weeks later (player: "kalau pilih last kali salah pun koyak").
   Now, once the season is over, the game plays the coming winter FCS.n times on a copy of the save, each with its own dice,
   and the offer shows where each car is likely to start next season: the middle 80% of those winters and the most common place.
   The copy never touches the real save or the game's dice (the dice state is put back), so the real winter is unchanged.
   Seeds come from the season, so the forecast is the same on every reload. */
var FCS = { v: 2, off: false, n: 30, lo: 0.1, hi: 0.9 };
function fcstOk(S) { return !!(!FCS.off && S && S.mode === 'pro' && S.teams && S.teams[0] && !S.teams[0].spec && typeof leagueOf === 'function' && leagueOf(S) === 'f1' && !S.worldAI && typeof seasonRounds === 'function' && S.round >= seasonRounds(S)); }
function fcstRun(S0) {
  if (!fcstOk(S0)) return null;
  if (S0.fcst && S0.fcst.s === S0.season && S0.fcst.v === FCS.v) return S0.fcst;
  var base = JSON.stringify(S0), keepS = typeof S !== 'undefined' ? S : null, keepR = _s, keepCtx = typeof RG_CTX !== 'undefined' ? RG_CTX : null;
  var ranks = S0.teams.map(function () { return []; }), ok = 0, rg = 0, kind = null;
  for (var i = 0; i < FCS.n; i++) {
    var c = JSON.parse(base);
    try {
      S = c; seedRnd(Math.floor(hashS('fcst|' + S0.season + '|' + i) * 4294967295));
      delete c.fcst; c.news = []; c.offers = null;
      startNewSeason(c, c.drivers[c.pi].team, 1, null, {});
      c.teams.forEach(function (t) { ranks[t.id].push(teamPaceRank(c, t.id)); }); ok++;
      if (c.regLast && c.regLast.season === c.season) { rg++; kind = c.regLast.kind; }
    } catch (e) { } finally { S = keepS; }
  }
  _s = keepR; if (typeof RG_CTX !== 'undefined') RG_CTX = keepCtx;
  if (!ok) return null;
  S0.fcst = { v: FCS.v, s: S0.season, n: ok, reg: rg * 2 >= ok ? kind || 'major' : null, r: ranks.map(function (a) { return a.sort(function (x, y) { return x - y; }); }) };
  return S0.fcst;
}
/* one team's forecast: the range that covers the middle 80% of the winters, and the most common place */
function fcstTeam(S, id) {
  var f = fcstRun(S); if (!f || !f.r[id] || !f.r[id].length) return null;
  var a = f.r[id], q = function (p) { return a[Math.min(a.length - 1, Math.max(0, Math.round(p * (a.length - 1))))]; }, cnt = {}, mode = a[0];
  a.forEach(function (x) { cnt[x] = (cnt[x] || 0) + 1; if (cnt[x] > cnt[mode] || (cnt[x] === cnt[mode] && x < mode)) mode = x; });
  var top3 = a.filter(function (x) { return x <= 3; }).length / a.length;
  return { lo: q(FCS.lo), hi: q(FCS.hi), mode: mode, mid: q(0.5), top3: top3, n: a.length, now: teamPaceRank(S, id), reg: f.reg || null };
}
function fcstChip(S, id) {
  var o = fcstTeam(S, id); if (!o) return null;
  var pin = o.reg ? o.mid : o.mode, d = o.now - pin, cls = d >= 2 ? 'up' : d <= -2 ? 'dn' : '', t3 = o.top3 >= 0.1 ? ' · top 3 in ' + Math.round(o.top3 * 100) + '%' : '';
  /* 2.20.1: with new rules the most likely place says little (off by 2 places, no better than today's order), so the card says so */
  if (o.reg) return ['Next season', (o.lo === o.hi ? 'P' + o.lo : 'P' + o.lo + '–' + o.hi), cls, 'New rules: anywhere in this range' + t3];
  return ['Next season', (o.lo === o.hi ? 'P' + o.lo : 'P' + o.lo + '–' + o.hi), cls, 'Most likely P' + o.mode + t3];
}
/* 2.20.1: under new rules, what the team's new car rests on (the same inputs as regConcept in dev2.js); the rest is luck */
function fcstRegWhy(S, id) {
  var f = fcstRun(S), t = S.teams[id]; if (!f || !f.reg || !t || typeof regRatings !== 'function') return '';
  var r = regRatings(t), funds = S.teams.map(function (o) { return o.fin ? o.fin.fund : 0; }), mf = funds.reduce(function (a, x) { return a + x; }, 0) / funds.length || 1;
  var fund = t.fin ? (t.fin.fund - mf) / mf : 0, w = function (v) { return v >= 65 ? ' (strong)' : v <= 40 ? ' (weak)' : ''; };
  var bits = ['technical director ' + Math.round(r.td) + w(r.td), 'principal ' + Math.round(r.tp) + w(r.tp), r.ready ? 'prepared early' : 'not prepared early', 'money ' + (fund >= 0.15 ? 'above' : fund <= -0.15 ? 'below' : 'about') + ' average'];
  return 'New ' + (f.reg === 'minor' ? 'minor' : 'major') + ' rules next season, so the range is wide. Their new car rests on: ' + bits.join(', ') + '; the rest is luck.';
}
