'use strict';
/* ===== Reliability after breakdowns (2.16.8) =====
   A team whose cars keep breaking down turns some of its R&D towards reliability, but only when both are true:
   - 2 or more mechanical DNFs (its two cars together) in its last 5 races, and
   - its reliability is below the grid average.
   Then the reliability weight in the part choice (DEV.relW, 0.6: reliability counts less than pace) is multiplied by REL.boost for that
   team. It is a lean, not an order: the principal and director still choose, and a team with reliable cars that had bad luck does nothing.
   Pro and classic careers alike; older saves from their next season. No new random numbers. */
var REL = { v: 1, n: 5, need: 2, boost: 1.6 };
function relOn(S, season) { return !!(S && S.relf && (season != null ? season : S.season) >= S.relf.from && S.teams && S.teams[0] && !S.teams[0].spec); }
/* mechanical DNFs of a team in its last REL.n races */
function relMech(S, t) { var L = S.relLog && S.relLog.t && S.relLog.t[t.id]; return L ? L.slice(-REL.n).reduce(function (a, x) { return a + x; }, 0) : 0; }
function relAvg(S) { return S.teams.reduce(function (a, t) { return a + t.car.rel; }, 0) / S.teams.length; }
function relFlag(S, t) { return !!(relOn(S) && t && t.car && relMech(S, t) >= REL.need && t.car.rel < relAvg(S)); }
/* after each race: how many of the team's cars broke down */
function relRecord(S, R) {
  if (!S || !S.teams || !R || !R.cls) return;
  var lg = S.relLog || (S.relLog = { t: {} }), key = S.season + ':' + S.round;
  if (lg.k === key) return; lg.k = key;
  var n = {}; S.teams.forEach(function (t) { n[t.id] = 0; });
  R.cls.forEach(function (x) { var car = x.car || x, d = car.d; if (d && n[d.team] != null && car.dnf === 'Mechanical failure') n[d.team]++; });
  S.teams.forEach(function (t) { var L = lg.t[t.id] || (lg.t[t.id] = []); L.push(n[t.id]); if (L.length > REL.n) L.splice(0, L.length - REL.n); });
}
/* the part choice with the lean: DEV.relW raised for this one call */
function relLean(f) {
  return function (S, t) {
    /* pickPart calls leadPickPart inside: lean once, not twice */
    if (REL.inside || !relFlag(S, t) || typeof DEV === 'undefined') return f.apply(this, arguments);
    var w0 = DEV.relW; DEV.relW = w0 * REL.boost; REL.inside = true;
    try { return f.apply(this, arguments); } finally { DEV.relW = w0; REL.inside = false; }
  };
}
(function () {
  if (typeof leadPickPart === 'function') leadPickPart = relLean(leadPickPart);
  if (typeof pickPart === 'function') pickPart = relLean(pickPart);
  if (typeof finishRace === 'function') { var fr0 = finishRace; finishRace = function (S, R) { var r = fr0.apply(this, arguments); try { relRecord(S, R); } catch (e) { } return r; }; }
  if (typeof newProCareer === 'function') { var n0 = newProCareer; newProCareer = function () { var g = n0.apply(this, arguments); try { if (g && !g.relf) g.relf = { v: REL.v, from: g.season || 1 }; } catch (e) { } return g; }; }
  if (typeof newCareer === 'function') { var c0 = newCareer; newCareer = function () { var g = c0.apply(this, arguments); try { if (g && !g.relf) g.relf = { v: REL.v, from: g.season || 1 }; } catch (e) { } return g; }; }
  if (typeof migrate === 'function') { var m0 = migrate; migrate = function () { var g = m0.apply(this, arguments); try { if (g && g.teams && !g.relf) g.relf = { v: REL.v, from: (g.round || 0) === 0 ? (g.season || 1) : (g.season || 1) + 1 }; } catch (e) { } return g; }; }
})();
