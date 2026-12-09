'use strict';
/* ===== Free agents in the season's market (2.16.8) =====
   Free agents (drivers who lost an F1 seat, 2.7.9) are meant to be back in the F1 market "like a reserve driver" for two winters, but they
   came back about once in 48 seasons. Why: most F1 seats are signed in the market during the season (marketAI), and a free agent was not
   in that pool; he was put back only at the winter, when just the seats nobody had signed were left.
   Now an eligible free agent is in the season's market pool with the reserves. One a team signs joins the F1 reserves until the winter (and
   the comeback news); the others go back to the departed list as they were.
   F1 experience can also count in the candidate ranking (+ FAX.exp x min(1, starts / FAX.full)); FAX.exp is 0 unless the balance says
   otherwise. Pro careers; older saves from their next winter. No random numbers. */
var FAX = { v: 1, exp: 0, full: 40, fa: 0 };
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
