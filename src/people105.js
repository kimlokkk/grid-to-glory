'use strict';
/* ===== The balance chain, phase 2a (2.17.0): the people market with logic =====
   Before (lead48.js leadScore): a technical director chose a team by pay, prestige x0.03, the team's current rank x0.35 and loyalty.
   The principal did not count at all, so the best directors always went to the teams already on top, and the yearly buy-out went to the most
   prestigious team with a weak director.
   Now, Pro F1 careers:
     pull        a director wants to work under a strong principal (reputation, vision): up to +/-PPL.pull for a principal at rating 100 / 0
     trajectory  a team on the rise (constructors' place better than two seasons ago), with new owners' money, or with new rules close and a
                 principal who prepares, is attractive: up to PPL.traj; the current rank counts less (PPL.rankW instead of 0.35)
     buy-out     the team that goes hunting for a stronger director is the one whose principal is best at it, not the most prestigious
   Gated by S.ppl: new careers at once, older saves from their next winter market. */
var PPL = { v: 1, off: false, pull: 0.30, traj: 0.20, rankW: 0.20, kind: null };
function pplOn(S, yr) { return !!(!PPL.off && S && S.mode === 'pro' && S.ppl && S.ppl.v >= 1 && (yr != null ? yr : S.season) >= S.ppl.from && S.teams && S.teams[0] && !S.teams[0].spec && !S.worldAI); }
function pplMigrate(g, fresh) {
  if (!g || g.mode !== 'pro' || !g.teams || (g.teams[0] && g.teams[0].spec) || g.ppl) return g;
  g.ppl = { v: PPL.v, from: fresh ? (g.season || 1) : (g.season || 1) + 1 };   /* the market runs in the winter: an older save joins at its next one */
  return g;
}
/* is the team going places? -1 (falling) .. 1 (rising, money, rules) */
function pplTrajectory(S, t, N) {
  var sh = t.sh || [], last = sh[sh.length - 1], prev = sh[sh.length - 3] || sh[sh.length - 2];
  var v = last && prev ? clamp((prev.pos - last.pos) / 4, -1, 1) : 0;
  if (t.tko && t.tko.left > 0) v += 0.5;                                                     /* new owners, new money */
  var rulesSoon = S.regYear != null && S.regYear - N <= 1;
  if (rulesSoon && t.dev && t.dev.tp && typeof leadTPRating === 'function') v += 0.3 * ((typeof tpsR === 'function' ? tpsR(t, 'b') : leadTPRating(t)) - 50) / 50;   /* a principal who prepares for the new rules sells the project */
  return clamp(v, -1, 1);
}
/* what a candidate thinks of a team's offer: the old score, with less weight on the current rank, plus the principal's pull and the trajectory */
function pplScore(base, S, t, rankP, n, N) {
  var rk = 1 - (rankP - 1) / Math.max(1, n - 1), tpR = t.dev && t.dev.tp && typeof leadTPRating === 'function' ? (typeof tpsR === 'function' ? tpsR(t, 'b') : leadTPRating(t)) : 50;
  return base - (0.35 - PPL.rankW) * rk + PPL.pull * (tpR - 50) / 50 + PPL.traj * pplTrajectory(S, t, N);
}
/* the team that goes hunting for a director in the winter: its principal's rating decides, prestige only breaks ties */
function pplHunterOrder(S, list) {
  if (!pplOn(S, S.season + 1)) return list.sort(function (a, b) { return b.prestige - a.prestige; });
  return list.sort(function (a, b) { return ((typeof tpsR === 'function' ? tpsR(b, 'b') : leadTPRating(b)) + b.prestige) - ((typeof tpsR === 'function' ? tpsR(a, 'b') : leadTPRating(a)) + a.prestige); });
}
(function () {
  if (typeof leadFill === 'function') { var f0 = leadFill; leadFill = function (S, N, kind) { var k0 = PPL.kind; PPL.kind = kind; try { return f0.apply(this, arguments); } finally { PPL.kind = k0; } }; }
  if (typeof leadScore === 'function') { var s0 = leadScore; leadScore = function (S, t, c, offer, ask, rankP, n, N) { var b = s0.apply(this, arguments); try { if (PPL.kind !== 'tp' && pplOn(S, N)) return pplScore(b, S, t, rankP, n, N); } catch (e) { } return b; }; }
  if (typeof newProCareer === 'function') { var n0 = newProCareer; newProCareer = function () { var g = n0.apply(this, arguments); try { pplMigrate(g, true); } catch (e) { } return g; }; }
  if (typeof newCareer === 'function') { var c0 = newCareer; newCareer = function () { var g = c0.apply(this, arguments); try { pplMigrate(g, true); } catch (e) { } return g; }; }
  if (typeof migrate === 'function') { var m0 = migrate; migrate = function () { var g = m0.apply(this, arguments); try { pplMigrate(g); } catch (e) { } return g; }; }
})();
