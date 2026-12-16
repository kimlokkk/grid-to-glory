'use strict';
/* ===== R&D 3 (2.54): Develop this year's car, Research next year's, no dice, no wall at 99 =====
   Before: next year's car was decided in the winter. A free winter package for every team, then the research banked during the
   season, both rolled with dice (x0.55 to x1.45, breakthroughs x3, director hit or miss, failed parts) and both measured against a
   fixed ceiling of 99 (room = (99 - part) / 24). Through a season the field's average climbs about 10, so by the winter the front
   cars sat at 97 to 99 and got almost nothing from their new car while the midfield got full packages: a dominant car lost most of
   its margin in one winter, and the order then came down to the dice (player, S19: Valerio far ahead, level again by round 1).
   Now, Pro careers with Leadership:
     develop    the work on this year's car (in-season packages), as before, but without dice: a package is worth its expected value
                (the director's hit / miss odds and the failure risk become a steady multiplier, so a rushed part is a smaller part,
                never a coin flip), and no breakthroughs
     research   the share the principal moves to next year's car (research106: 15% normal, up to 40% late, 80-100% when he writes
                the season off) IS next year's car: in the winter it is built on top of the old car, after the field has been moved
                back to its average level (so nothing is lost to the wall), with no dice. There is no free winter package any more:
                the unfinished in-season project goes into the new car with the research
     no wall    aero, engine and chassis develop against a ceiling that moves with the field (its average + RD3.gap), not a fixed 99;
                the hard limit is RD3.hi. Reliability keeps its 0-99 scale (it is a chance to finish, not speed)
     engines    the manufacturers' power units: the same moving ceiling, no luck in the rate
   What still moves at random: the regulation re-roll of a new rules era (real uncertainty), people (staff drift, the director
   market) and the principal's judgement of the season. Gated by S.rd3: new careers at once, older saves from their next winter. */
var RD3 = { v: 1, off: false, gap: 24, hi: 140, failK: 1.0, sdCap: 1.0, mfrGap: 24, carryK: 1.0, wCatch: 0, wAtr: 0, regK: 1.22 };   /* regK: the regulation trigger spread (rdw140) x this. The field after the winter is wider (fastest to average 6.9 against 5.3); x1.39 made major rules rare (1.1 in 12 seasons) and dynasties long, x1.15 kept them as before (1.9); with the part choice and timing also dice-free (2.54.0) x1.15 gave 2.5, x1.22 gives 2.1 */   /* wCatch, wAtr: share of the in-season catch-up and wind tunnel allowance effect that the winter research gets */
var RD3_W = 0;   /* > 0 while the winter runs (devWinter), so the gates read the coming season */
function rd3On(G, yr) {
  return !!(!RD3.off && G && G.rd3 && G.rd3.v >= 1 && (yr != null ? yr : G.season) >= G.rd3.from && typeof rshOn === 'function' && rshOn(G, yr) && typeof chnOn === 'function' && chnOn(G, yr));
}
function rd3Now(G) { G = G || (typeof S !== 'undefined' ? S : null); return !!G && rd3On(G, RD3_W ? G.season + 1 : null); }
function rd3Migrate(g, fresh) {
  if (!g || g.mode !== 'pro' || !g.teams || (g.teams[0] && g.teams[0].spec) || g.rd3) return g;
  g.rd3 = { v: RD3.v, from: fresh || (g.round || 0) === 0 ? (g.season || 1) : (g.season || 1) + 1 };
  return g;
}
/* the hard limit of a part, and the ceiling its development is measured against */
function partHi(k, G) { return k !== 'rel' && rd3Now(G) ? RD3.hi : 99; }
function rd3Ceil(G, k) { return k !== 'rel' && rd3Now(G) ? leagueMean(G, k) + RD3.gap : DEV.ceil; }
/* the director's build quality as a steady multiplier: hit x1.65, miss x0.4, by his odds (rating 0: x0.72, 50: x1.02, 100: x1.32) */
function rd3Q(t) { var r = leadRating('td', t.dev.td), hit = leadLerp(LEAD.hit, r), miss = leadLerp(LEAD.miss, r); return hit * LEAD.hitMul + miss * LEAD.missMul + (1 - hit - miss); }
/* the manufacturers' ceiling: their average power unit + the gap */
/* the R&D card: the unfinished project and banked package that go into next year's car, as seconds a lap (same scale as rshEst) */
function rd3Carry(G, t) {
  if (!t || !t.dev) return 0; var c = ((t.dev.bank || 0) + (t.dev.prog || 0) * 0.5 / DEV.std) * RD3.carryK; if (!(c > 0)) return 0;
  var n = G.teams.length, back = n > 1 && typeof teamPaceRank === 'function' ? (teamPaceRank(G, t.id) - 1) / (n - 1) : 0.5;
  return c * RSH.estK * (1 + 0.55 * back);
}
function rd3MfrCeil(G) { var ms = typeof mfrLive === 'function' ? mfrLive(G) : []; if (!ms.length) return MFR.ceil; return ms.reduce(function (a, m) { return a + m.pu; }, 0) / ms.length + RD3.mfrGap; }
(function () {
  if (typeof devWinter === 'function') { var w0 = devWinter; devWinter = function () { RD3_W++; try { return w0.apply(this, arguments); } finally { RD3_W--; } }; }
  if (typeof newProCareer === 'function') { var n0 = newProCareer; newProCareer = function () { var g = n0.apply(this, arguments); try { rd3Migrate(g, true); } catch (e) { } return g; }; }
  if (typeof newCareer === 'function') { var c0 = newCareer; newCareer = function () { var g = c0.apply(this, arguments); try { rd3Migrate(g, true); } catch (e) { } return g; }; }
  if (typeof migrate === 'function') { var m0 = migrate; migrate = function () { var g = m0.apply(this, arguments); try { rd3Migrate(g); } catch (e) { } return g; }; }
})();
