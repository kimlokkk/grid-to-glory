'use strict';
/* ===== The balance chain, phase 2c (2.17.0): the principal reads the team and spends where it hurts =====
   Before: money only bought upgrade packages. Above the $80M cost cap 80% of a rich team's money simply vanished, facilities were built
   towards a target set by prestige alone, staff drifted towards prestige, and a team with a weak director paid him no more than any other.
   So money was worth little (lever audit: +-$15M a season = 0.6 constructors' places over five seasons, less than staff).
   Now, Pro F1 careers, every winter for every team (yours too: the principal runs the team while you drive):
     diagnosis   the principal compares the team's links with the field's top quarter: technical director, staff, facilities, each weighed by
                 what it is worth on the car (the director most, then facilities, then staff). He judges with an error that shrinks with his rating,
                 so a weak principal can fix the wrong link.
     money       what the cost cap does not let the team spend on the car (the 80% that used to vanish) is invested outside it, as F1 teams do
                 with capital spending and senior salaries; a good principal wastes less of it. A team below the cap whose weak link is bad
                 enough moves up to 10% of its car fund to it.
     where       facilities: the money builds the weakest part; staff: it hires engineers (they drift back towards the team's standing,
                 so it has to be paid every year); director: the team goes hunting, offers up to 40% above his asking pay, sets money aside
                 for him, and lets a weaker director go sooner.
   Gated by S.tpd: new careers at once, older saves from their next winter. TPD.off switches it off everywhere. */
var TPD = {
  v: 1, off: false,
  W: { td: 7.3, staff: 2.3, fac: 0.55 },     /* worth on the car per unit (director x1.0 = 0.1, staff x1.0 = 0.1, facilities 1 level), from the lever audit */
  sig: [0.7, 0.1],                           /* the principal's judging error (log-normal sd) at rating 0 and 100 */
  eff: [0.55, 1.0],                          /* share of the money above the cap that is put to work, rating 0 and 100 */
  divMax: 0.10, divSev: 0.6,                  /* a team below the cap moves up to 10% of its car fund when the weak link scores above divSev */
  staffK: 0.0025, staffMax: 1.2,              /* staff multiplier per $1M */
  prem: [1.1, 1.4], tdSave: 0.3, tdSaveMax: 6, fireGap: 10,
  C: { td: 2.0, staff: 1.0, fac: 1.0 },
  none: 0.2                                  /* below this the principal sees no weak link and keeps the money where it is */
};
var TPD_LINKS = ['td', 'staff', 'fac'];
function tpdOn(S, yr) { return !!(!TPD.off && S && S.mode === 'pro' && S.tpd && S.tpd.v >= 1 && (yr != null ? yr : S.season) >= S.tpd.from && S.teams && S.teams[0] && !S.teams[0].spec && !S.worldAI); }
function tpdMigrate(g, fresh) {
  if (!g || g.mode !== 'pro' || !g.teams || (g.teams[0] && g.teams[0].spec) || g.tpd) return g;
  g.tpd = { v: TPD.v, from: fresh ? (g.season || 1) : (g.season || 1) + 1 };
  return g;
}
function tpdTPR(t) { return t.dev && t.dev.tp && typeof leadTPRating === 'function' ? (typeof tpsR === 'function' ? tpsR(t, 'b') : leadTPRating(t)) : 50; }
function tpdLerp(p, r) { return p[0] + (p[1] - p[0]) * clamp(r, 0, 100) / 100; }
function tpdVal(t, k) { return k === 'td' ? (t.dev.td || 1) : k === 'staff' ? (t.dev.staff || 1) : (t.fac ? t.fac.lvl : 3); }
function tpdQ75(S, k) { var v = S.teams.map(function (x) { return tpdVal(x, k); }).sort(function (a, b) { return a - b; }); return v[Math.min(v.length - 1, Math.floor(v.length * 0.75))]; }
/* how much each link holds the team back (car-worth units), the truth */
function tpdGaps(S, t) {
  var g = {};
  TPD_LINKS.forEach(function (k) { var d = Math.max(0, tpdQ75(S, k) - tpdVal(t, k)); g[k] = k === 'fac' ? d * TPD.W.fac : d * TPD.W[k]; });
  return g;
}
function tpdBest(g) { var b = null; TPD_LINKS.forEach(function (k) { if (b == null || g[k] > g[b]) b = k; }); return b; }
/* the principal's reading: the truth with his error; returns the plan */
function tpdDiag(S, t) {
  var tr = tpdTPR(t), sg = tpdLerp(TPD.sig, tr), truth = tpdGaps(S, t), seen = {};
  TPD_LINKS.forEach(function (k) { seen[k] = (truth[k] + 0.05) * TPD.C[k] * Math.exp(sg * gauss()); });   /* weighed by what it costs to fix: a director is a salary, a wind tunnel is years of capital */
  var tc = {}; TPD_LINKS.forEach(function (x) { tc[x] = truth[x] * TPD.C[x]; });
  var k = tpdBest(seen), right = k === tpdBest(tc) || tc[tpdBest(tc)] < 0.1;
  if (seen[k] < TPD.none) { k = 'none'; right = tc[tpdBest(tc)] < 0.3; }   /* nothing clearly behind the best teams */
  return { k: k, seen: seen, truth: truth, right: right, tr: tr };
}
/* winter money: called after finSeason has set the fund */
function tpdWinter(S) {
  var N = S.season + 1;
  S.teams.forEach(function (t) {
    var f = t.fin; if (!f || !t.dev) return;
    var dx = tpdDiag(S, t), raw = f.bd && f.bd.s === N ? f.bd.raw : f.fund, over = Math.max(0, raw - FIN.cap);
    var pool = 0.8 * over * tpdLerp(TPD.eff, dx.tr), div = 0, floor = typeof finFloor === 'function' ? finFloor(S, N) : 8;
    var sev = dx.seen[dx.k];
    if (over <= 0 && dx.k !== 'td' && sev > TPD.divSev && f.fund > floor + 5) {
      div = Math.min(f.fund - floor, f.fund * TPD.divMax * clamp((sev - TPD.divSev) / TPD.divSev + 0.5, 0, 1));
      f.fund -= div; f.cash -= div; pool += div;
    }
    var plan = { s: N, k: dx.k, right: dx.right, pool: +pool.toFixed(1), div: +div.toFixed(1), fac: 0, staff: 0, td: 0 };
    if (dx.k === 'td') { plan.td = Math.min(pool * TPD.tdSave, TPD.tdSaveMax); pool -= plan.td; }
    /* the rest goes to facilities and staff by how much the principal thinks each hurts */
    var roomF = tpdFacRoom(S, t, N), roomS = Math.max(0, (TPD.staffMax - t.dev.staff) / TPD.staffK);   /* a link already at its limit takes nothing */
    var a = roomF > 0.5 ? Math.pow(dx.seen.fac, 2) + 0.01 : 0, b = roomS > 0.5 ? Math.pow(dx.seen.staff, 2) + 0.01 : 0;
    if (dx.k === 'fac') a *= 3; else if (dx.k === 'staff') b *= 3;
    if (a + b > 0) { plan.fac = Math.min(roomF, pool * a / (a + b)); plan.staff = Math.min(roomS, pool - plan.fac); }
    var left = Math.max(0, pool - plan.fac - plan.staff), back = Math.min(left, div);   /* nothing left to buy: money taken from the car goes back, the rest stays unspent as before */
    if (back > 0) { f.fund += back; f.cash += back; plan.div = div - back; plan.pool = pool + plan.td - back; }
    plan.left = +(left - back).toFixed(1);
    ['fac', 'staff', 'td', 'div', 'pool'].forEach(function (x) { plan[x] = +plan[x].toFixed(1); });
    if (f.bd && f.bd.s === N) { f.bd.inv = plan.pool; f.bd.div = plan.div; f.bd.fund = f.fund; }
    var h = f.hist && f.hist[f.hist.length - 1]; if (h && h.s === N) { h.fund = +f.fund.toFixed(1); h.inv = plan.pool; }
    t.dev.dx = plan;
  });
}
/* after the facilities' own winter (e4Winter): the plan's money lands */
function tpdApply(S, log) {
  var N = S.season + 1, mine = S.drivers && S.drivers[S.pi] ? S.drivers[S.pi].team : -1, big = null;
  S.teams.forEach(function (t) {
    var p = t.dev && t.dev.dx; if (!p || p.s !== N || p.done) return; p.done = 1;
    if (p.staff > 0) t.dev.staff = clamp(t.dev.staff + p.staff * TPD.staffK, 0.8, TPD.staffMax);
    if (p.fac > 0 && t.fac) {
      var cost = typeof FAC3 !== 'undefined' ? FAC3.partCost : 10, lv = p.fac / cost;
      if (typeof fac4On === 'function' && fac4On(S, N) && typeof facParts === 'function') {
        var q = facParts(t);
        while (lv > 1e-6) { var lo = ['wt', 'sim', 'fab'].sort(function (x, y) { return q[x] - q[y]; })[0]; if (q[lo] >= 5) break; var st = Math.min(0.05, lv, 5 - q[lo]); q[lo] += st; lv -= st; }
        t.fac.lvl = (q.wt + q.sim + q.fab) / 3;
      } else t.fac.lvl = clamp(t.fac.lvl + lv / 3, 1, 5);
      if (t.fac.inv && t.fac.inv.s === N) t.fac.inv.plan = p.fac;
    }
    if (p.fac >= 12 && (!big || p.fac > big.fac)) big = { t: t, fac: p.fac };
  });
  if (big && typeof pushNews === 'function') pushNews(S, { k: 'garage', kick: 'FACTORY', t: big.t.id, s: N, r: 0, head: big.t.name + ' invest $' + Math.round(big.fac) + 'M in the factory',
    sub: 'Money the cost cap does not let them spend on the car goes into ' + (typeof facParts === 'function' && big.t.fac.p ? 'the ' + tpdLowPart(big.t) : 'new facilities') + '.' });
}
function tpdFacRoom(S, t, N) {
  if (!t.fac) return 0;
  var cost = typeof FAC3 !== 'undefined' ? FAC3.partCost : 10;
  if (typeof fac4On === 'function' && fac4On(S, N) && typeof facParts === 'function') { var q = facParts(t); return ((5 - q.wt) + (5 - q.sim) + (5 - q.fab)) * cost; }
  return (5 - t.fac.lvl) * 3 * cost;
}
function tpdLowPart(t) { var q = facParts(t), k = ['wt', 'sim', 'fab'].sort(function (x, y) { return q[x] - q[y]; })[0]; return { wt: 'wind tunnel', sim: 'simulator', fab: 'factory' }[k]; }
/* the director hunt (staff market): premium on the asking pay, money set aside, a lower bar to let a weaker director go */
function tpdHunt(S, t) { var p = t && t.dev && t.dev.dx; return !!(p && p.k === 'td' && S && tpdOn(S, S.season + 1)); }
function tpdPrem(S, t, kind) { return kind === 'td' && tpdHunt(S, t) ? tpdLerp(TPD.prem, tpdTPR(t)) : 1.1; }
function tpdFireGap(S, t) { return tpdHunt(S, t) ? TPD.fireGap : LEADP.fireGap; }
/* one line for the story pack */
function tpdLine(S, t) {
  var p = t.dev && t.dev.dx; if (!p || p.s !== S.season || !tpdOn(S)) return '';
  if (typeof ST !== 'undefined' && ST.compact) return p.k === 'none' ? '' : 'Plan: fix the ' + { td: 'director', staff: 'staff', fac: 'facilities' }[p.k] + (p.fac + p.staff + p.td >= 1 ? ' ($' + Math.round(p.fac + p.staff + p.td) + 'M)' : '') + '.';
  var s = 'Principal\'s plan: ' + { td: 'the technical director is the weak link', staff: 'the engineering staff is the weak link', fac: 'the facilities are the weak link', none: 'no link clearly behind the best, keep building' }[p.k];
  var inv = p.fac + p.staff + p.td;
  if (inv >= 1) s += '; $' + Math.round(inv) + 'M invested outside the car (' + [p.fac >= 1 ? 'facilities $' + Math.round(p.fac) + 'M' : '', p.staff >= 1 ? 'staff $' + Math.round(p.staff) + 'M' : '', p.td >= 1 ? 'kept for a director $' + Math.round(p.td) + 'M' : ''].filter(Boolean).join(', ') + ')';
  if (p.div >= 1) s += ', $' + Math.round(p.div) + 'M of it taken from the car budget';
  if (p.k === 'td') s += '; hunting a stronger director';
  if (!p.right) s += '. Insiders think he is fixing the wrong thing';
  return s + '.';
}
(function () {
  if (typeof finSeason === 'function') { var f0 = finSeason; finSeason = function (S) { var r = f0.apply(this, arguments); try { if (tpdOn(S, S.season + 1)) tpdWinter(S); } catch (e) { } return r; }; }
  if (typeof e4Winter === 'function') { var e0 = e4Winter; e4Winter = function (S, log) { var r = e0.apply(this, arguments); try { if (tpdOn(S, S.season + 1)) tpdApply(S, log); } catch (e) { } return r; }; }
  if (typeof leadRoom === 'function') { var r0 = leadRoom; leadRoom = function (S, t, kind) { var v = r0.apply(this, arguments); try { if (kind === 'td' && tpdHunt(S, t)) v += t.dev.dx.td || 0; } catch (e) { } return v; }; }
  if (typeof stTeam === 'function') { var t0 = stTeam; stTeam = function (S, t) { var r = t0.apply(this, arguments); try { var l = tpdLine(S, t); if (l) r += ' ' + l; } catch (e) { } return r; }; }
  if (typeof newProCareer === 'function') { var n0 = newProCareer; newProCareer = function () { var g = n0.apply(this, arguments); try { tpdMigrate(g, true); } catch (e) { } return g; }; }
  if (typeof newCareer === 'function') { var c0 = newCareer; newCareer = function () { var g = c0.apply(this, arguments); try { tpdMigrate(g, true); } catch (e) { } return g; }; }
  if (typeof migrate === 'function') { var m0 = migrate; migrate = function () { var g = m0.apply(this, arguments); try { tpdMigrate(g); } catch (e) { } return g; }; }
})();
