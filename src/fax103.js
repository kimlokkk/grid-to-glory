'use strict';
/* ===== Free agents get their chance (2.16.8) =====
   Free agents (drivers who lost an F1 seat, 2.7.9) are back in the F1 market for two winters, but they came back about once in 48 seasons
   (F1 since 2015: about one comeback every season or two, e.g. Kvyat, Kubica, Ocon, Albon, Magnussen, Hulkenberg). The market ranks on
   rating, potential and the last finishing position, and a driver who lost his seat is, by that ranking, among the weakest: an F2
   graduate with potential and an F2 position bonus beat him almost every time.
   1. A free agent with F1 starts is a known quantity: + FAX.fa in the candidate ranking while he is a free agent. Measured in 6 careers x
      10 seasons: +2 gives 0.58 comebacks a season (was 0.03), rookies 2.3 a season (was 2.4), grid rating 86.9 (was 87.1); +4 gave 1.18.
   2. When the season's market runs (the player's own market window), eligible free agents stand in its pool with the reserves; before,
      they joined only at the winter, when just the unsigned seats were left. One a team signs is a reserve until the winter (and the
      comeback news); the others go back to the departed list as they were.
   A bonus for F1 experience for everyone (FAX.exp) was tried: it kept incumbents in their seats (fewer rookies) and brought no free agent
   back, so it is 0. Pro careers; older saves from their next winter. No random numbers. */
var FAX = { v: 1, exp: 0, full: 40, fa: 2 };
function faxOn(S) { return !!(S && S.mode === 'pro' && S.fax && S.season >= S.fax.from); }
function faxStarts(d) {
  if (!d) return 0;
  var hs = (d.worldHistory || []).reduce(function (a, h) { return a + (h.league === 'f1' ? (h.starts || 0) : 0); }, 0);
  return Math.max(hs, d.cs && d.cs.starts || 0);
}
function faxBonus(d) { var n = faxStarts(d); return (n > 0 && FAX.exp ? FAX.exp * Math.min(1, n / FAX.full) : 0) + (FAX.fa && d && d.noSeat != null && n > 0 ? FAX.fa : 0); }
(function () {
  if (typeof worldRankCandidate === 'function') { var w0 = worldRankCandidate; worldRankCandidate = function (d) { var r = w0.apply(this, arguments); try { if (typeof S !== 'undefined' && faxOn(S)) r += faxBonus(d); } catch (e) { } return r; }; }
  /* the season's F1 market: eligible free agents stand with the reserves while the AI teams choose */
  if (typeof marketAI === 'function') { var ma0 = marketAI; marketAI = function (g) {
    var moved = [], v = null;
    try {
      if (faxOn(g) && typeof FA !== 'undefined' && !FA.off && g.retired && typeof faKind === 'function') {
        v = worldView(g, 'f1'); var live = {}; worldPeople(g).concat(g.drivers || [], g.reserves || []).forEach(function (d) { live[d.uid] = 1; });
        g.retired.filter(function (x) { return !live[x.uid] && faKind(g, x) === 'fa' && x.age + 1 < AGEING.retireAt; }).forEach(function (x) {
          moved.push({ x: x, team: x.team, id: x.id, vac: x.vac }); g.retired.splice(g.retired.indexOf(x), 1); x.team = -1; x.id = -1; x.vac = false; v.reserves.push(x);
        });
      }
    } catch (e) { }
    var r = ma0.apply(this, arguments);
    try {
      if (moved.length) {
        var w = g.market8 && g.market8.window, deal = {}; ((w && w.aiDeals) || []).forEach(function (x) { if (x.league === 'f1') deal[x.uid] = 1; });
        moved.forEach(function (m) {
          var x = m.x;
          if (deal[x.uid]) {   /* signed: a reserve until the winter, then in the line-up; the comeback news at the winter */
            x.noSeat = faSince(x); delete x.exitReason; delete x.exitSeason; delete x.league; (g.faSigned = g.faSigned || []).push(x.uid);
          } else { var i = v.reserves.indexOf(x); if (i >= 0) v.reserves.splice(i, 1); x.team = m.team; x.id = m.id; x.vac = m.vac; g.retired.push(x); }
        });
      }
    } catch (e) { }
    return r; }; }
  if (typeof newProCareer === 'function') { var n0 = newProCareer; newProCareer = function () { var g = n0.apply(this, arguments); try { if (g && g.mode === 'pro' && !g.fax) g.fax = { v: FAX.v, from: g.season || 1 }; } catch (e) { } return g; }; }
  if (typeof migrate === 'function') { var m0 = migrate; migrate = function () { var g = m0.apply(this, arguments); try { if (g && g.mode === 'pro' && !g.fax) g.fax = { v: FAX.v, from: (g.round || 0) === 0 ? (g.season || 1) : (g.season || 1) + 1 }; } catch (e) { } return g; }; }
})();
