'use strict';
/* ===== F1 experience counts in the market (2.16.8) =====
   Free agents (drivers who lost an F1 seat, 2.7.9) could come back by rule but almost never did: about once in 48 seasons. The market
   ranked them against F2 graduates on rating, potential and last finishing position only, so a driver with five seasons in F1 had no edge
   over a rookie of the same rating, and the graduate's F2 position bonus (up to +4) settled it. In F1 a proven driver often gets the seat
   (Hulkenberg, Albon, Magnussen, Ocon, Bottas): about one comeback every season or two.
   Now F1 starts count: + FAX.exp x min(1, starts / FAX.full) in the candidate ranking, for every driver with F1 starts (free agents,
   reserves, drivers out of contract). Pro careers; older saves from their next winter. No random numbers. */
var FAX = { v: 1, exp: 2, full: 40 };
function faxOn(S) { return !!(S && S.mode === 'pro' && S.fax && S.season >= S.fax.from); }
function faxStarts(d) {
  if (!d) return 0;
  var hs = (d.worldHistory || []).reduce(function (a, h) { return a + (h.league === 'f1' ? (h.starts || 0) : 0); }, 0);
  return Math.max(hs, d.cs && d.cs.starts || 0);
}
function faxBonus(d) { var n = faxStarts(d); return n > 0 ? FAX.exp * Math.min(1, n / FAX.full) : 0; }
(function () {
  if (typeof worldRankCandidate === 'function') { var w0 = worldRankCandidate; worldRankCandidate = function (d) { var r = w0.apply(this, arguments); try { if (typeof S !== 'undefined' && faxOn(S)) r += faxBonus(d); } catch (e) { } return r; }; }
  if (typeof newProCareer === 'function') { var n0 = newProCareer; newProCareer = function () { var g = n0.apply(this, arguments); try { if (g && g.mode === 'pro' && !g.fax) g.fax = { v: FAX.v, from: g.season || 1 }; } catch (e) { } return g; }; }
  if (typeof migrate === 'function') { var m0 = migrate; migrate = function () { var g = m0.apply(this, arguments); try { if (g && g.mode === 'pro' && !g.fax) g.fax = { v: FAX.v, from: (g.round || 0) === 0 ? (g.season || 1) : (g.season || 1) + 1 }; } catch (e) { } return g; }; }
})();
