'use strict';
/* ===== Contracts by negotiation, and a fairer driver market (2.11.0) =====
   1) Pay drivers. Small teams (prestige 5 or less) gave a driver with sponsor money up to +11 points over pure talent,
      when the gap between candidates is usually 3-6. A 22-year-old who finished P6 could sit out three seasons while a
      P20 driver with backing took the seat. Backing is now a tie-breaker: at most PAYB.cap points.
      (Simulated from a 12-season save, 5 seeds x 6 seasons: good drivers left without a seat each winter 2.6 -> 1.4.)
   2) Contract length. Every F1 deal used to be 1 or 2-3 years from age and dice. Now both sides want something and the
      better the driver, the more he gets his way:
        driver  star in a car outside the top 3: 1 year, to stay free for a better seat
                star in a top-3 car: 3 years, security
                rising talent: 3 in a top-4 car, 1 in a weaker one
                33 and older, or below 82: as long as possible
        team    rising talent: 3-4 years, lock him in;  star: 3;  below 80 or 33+: 1;  others 2
                a small team (prestige 3 or less) commits one year less, except to rising talent
        say     the driver's share of the decision grows with his rating (0.15 at 74 or less, 0.85 at 94+)
      The result is rounded by a hash of driver, team and season: no dice, the same in every replay.
   3) You choose your term. A seat offer lets you pick 1 season up to the longest the team will commit to you,
      within the seasons your age allows. Short keeps you free for the next market; long keeps the seat. */
var PAYB = { cap: 3, k: 0.8 };
var CONN = { max: 4 };

if (typeof worldPayBonus === 'function') worldPayBonus = function (t, d) { return t.prestige <= 5 ? Math.min(PAYB.cap, (d.pay || 0) * (6 - t.prestige) * PAYB.k) : 0; };

function conRank(teams, t) { var l = (teams || []).slice().sort(function (a, b) { return teamPower(b) - teamPower(a); }); var i = l.indexOf(t); return i < 0 ? 5 : i + 1; }
function conRising(d) { var o = ovr(d); return d.age <= 24 && (d.pot || o) >= o + 4; }
function conDriverWant(d, rank) {
  var o = ovr(d);
  if (d.age >= 35) return 1;
  if (d.age >= 33) return 3;
  if (o >= 88) return rank > 3 ? 1 : 3;
  if (conRising(d)) return rank <= 4 ? 3 : 1;
  if (o < 82) return 3;
  return 2;
}
function conTeamWant(d, t) {
  var o = ovr(d), lock = d.age <= 24 && (d.pot || o) >= 86, w;
  if (d.age >= 35) return 1;
  if (d.age >= 33) w = o >= 88 ? 2 : 1;
  else if (lock) w = o >= 85 ? 4 : 3;
  else if (o >= 88) w = 3;
  else if (o < 80) w = 1;
  else w = 2;
  if (t && t.prestige <= 3 && !lock) w = Math.max(1, w - 1);
  return w;
}
function conSay(d) { return clamp(0.5 + (ovr(d) - 84) / 14, 0.15, 0.85); }
function conNego(d, t, teams, N) {
  var rank = conRank(teams, t), dw = conDriverWant(d, rank), tw = conTeamWant(d, t), w = conSay(d), v = w * dw + (1 - w) * tw;
  var base = Math.floor(v), frac = v - base, roll = ((h32('con|' + (d.uid || d.name) + '|' + (t ? t.id : '') + '|' + N) >>> 0) % 1000) / 1000;
  var len = clamp(base + (frac > roll ? 1 : 0), 1, CONN.max);
  if (d.age >= 35) len = 1; else if (d.age >= 34) len = Math.min(len, 2);
  return { len: len, driver: dw, team: tw, say: w, rank: rank };
}
/* the terms a team offers the player: 1 season up to what it will commit, within the seasons the player's age allows */
function conPlayerTerms(g, o) {
  if (!o || o.league !== 'f1' || o.program) return [o ? o.years : 1];
  var p = progressionPlayer(g), t = worldView(g, 'f1').teams[o.team], left = typeof careerNextYears === 'function' ? careerNextYears(g) : CONN.max;
  var max = Math.min(CONN.max, Math.max(conTeamWant(p, t), o.years), Math.max(1, left)), out = [];
  for (var i = 1; i <= max; i++) out.push(i);
  return out;
}

(function () {
  /* the market rounds during the season: AI deals get a negotiated length */
  if (typeof marketApplyAI === 'function') {
    var ma0 = marketApplyAI;
    marketApplyAI = function (g) {
      try {
        var w = g.market8 && g.market8.window, v = worldView(g, 'f1');
        if (w && w.season === g.season) (w.aiDeals || []).forEach(function (x) {
          var d = v.drivers.concat(v.reserves).filter(function (d) { return d.uid === x.uid; })[0], t = v.teams[x.team];
          if (d && t) x.years = conNego(d, t, v.teams, g.season + 1).len;
        });
      } catch (e) { }
      return ma0.apply(this, arguments);
    };
  }
  /* the winter: every new F1 contract is negotiated */
  if (typeof worldAssign === 'function') {
    var wa0 = worldAssign;
    worldAssign = function (game, league, drivers, teams, startYear) {
      var before = {}; (drivers || []).forEach(function (d) { before[d.uid] = d.con; });
      var r = wa0.apply(this, arguments);
      if (league !== 'f1') return r;
      var N = startYear == null ? game.season + 1 : startYear;
      (drivers || []).forEach(function (d) {
        if (d.uid === game.playerUid || !d.con || d.con === before[d.uid] || !teams[d.team]) return;
        var n = conNego(d, teams[d.team], teams, N); d.con.len = n.len; d.con.end = N + n.len - 1;
      });
      return r;
    };
  }
  if (typeof A === 'undefined') return;
  /* the contract document: pick the term */
  function termHTML(o, terms) {
    return '<span class="c89-pick" role="group" aria-label="Contract length">' + terms.map(function (n) { var on = n === o.years; return '<button class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '" data-act="c89-term" data-o="' + esc(o.id) + '" data-v="' + n + '">' + n + (n === 1 ? ' season' : ' seasons') + '</button>'; }).join('') + '</span>' +
      '<em class="c89-note">From Season ' + (S.season + 1) + ' to ' + (S.season + o.years) + '. ' + (o.years === 1 ? 'Free to move again next market.' : o.years === terms[terms.length - 1] ? 'The longest the team will commit to you: your seat is safe.' : 'Your seat is safe until then.') + '</em>';
  }
  function offerOf(id) { var w = S.market8 && S.market8.window; return w && w.offers.filter(function (o) { return o.id === id && o.status === 'open'; })[0]; }
  var rv0 = A['market-review'];
  if (rv0) A['market-review'] = function (d) {
    var r = rv0.apply(this, arguments);
    try {
      var o = offerOf(d.v), terms = conPlayerTerms(S, o), li = document.querySelector('#modal .cv-clauses li');
      if (o && li && terms.length > 1) { li.classList.add('c89-term'); li.querySelector('b').innerHTML = termHTML(o, terms); }
    } catch (e) { }
    return r;
  };
  A['c89-term'] = function (d) {
    var o = offerOf(d.o); if (!o) return;
    var terms = conPlayerTerms(S, o); if (terms.indexOf(+d.v) < 0) return;
    o.years = +d.v; save();
    var b = document.querySelector('#modal .cv-clauses li.c89-term b'); if (b) b.innerHTML = termHTML(o, terms);
  };
})();
