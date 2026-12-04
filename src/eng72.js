'use strict';
/* ===== Customer teams do not develop the engine (2.7.8) =====
   A customer buys its power unit: its engine moves only with its supplier (70% of each works upgrade, and a 50% pull towards the works
   engine every winter, fac12.js). Its own R&D goes into aero, chassis and reliability. Applies at once: nothing in a save changes;
   a customer's project that was on the engine is moved to another part (the progress is kept). ENG2.off restores the old way (tests). */
var ENG2 = { off: false, share: 0.7, pull: 0.5 };
function engCustomer(t) {
  if (ENG2.off || !t || t.spec) return false;
  if (t.eng) return !t.eng.works;
  /* before the first winter a new career has no engine deal recorded yet: read it from the team's data, as facInit will */
  var m = typeof TEAMS !== 'undefined' ? TEAMS[t.id] : null, s0 = (m && m.engine) || '', sup = typeof SUPS !== 'undefined' ? SUPS.filter(function (x) { return s0.indexOf(x) === 0; })[0] : null;
  if (!sup) return false;
  return !(s0.indexOf('(works)') >= 0 || (typeof SUPW !== 'undefined' && SUPW[sup] === t.id));
}
/* the part a customer develops instead of the engine: the furthest behind the best on the grid, reliability counting less */
function engAltPart(t, tops) {
  var best = 'aero', bv = -1;
  ['aero', 'chassis', 'rel'].forEach(function (k) { var top = tops && tops[k] != null ? tops[k] : 99, v = (3 + Math.max(0, top - t.car[k])) * (k === 'rel' ? (typeof DEV !== 'undefined' ? DEV.relW : 0.6) : 1) * (t.dev && t.dev.phil ? t.dev.phil[k] : 1); if (v > bv) { bv = v; best = k; } });
  return best;
}
function engTops(S) { var tops = {}; ['aero', 'engine', 'chassis', 'rel'].forEach(function (k) { tops[k] = Math.max.apply(null, S.teams.map(function (t) { return t.car[k]; })); }); return tops; }
(function () {
  if (typeof pickPart === 'function') { var p0 = pickPart; pickPart = function (S, t, tops) { var k = p0.apply(this, arguments); return k === 'engine' && engCustomer(t) ? engAltPart(t, tops || engTops(S)) : k; }; }
  if (typeof leadPickPart === 'function') { var l0 = leadPickPart; leadPickPart = function (S, t, tops) { var k = l0.apply(this, arguments); return k === 'engine' && engCustomer(t) ? engAltPart(t, tops || engTops(S)) : k; }; }
  if (typeof devPackage === 'function') { var d0 = devPackage; devPackage = function (S, t, size, ranks, tops, log, opt) {
    if (engCustomer(t)) { var o = Object.assign({}, opt || {}); if (!o.k) o.k = pickPart(S, t, tops); if (o.k === 'engine') o.k = engAltPart(t, tops); return d0.call(this, S, t, size, ranks, tops, log, o); }
    return d0.apply(this, arguments);
  }; }
  /* the supplier deal carries more weight now that it is a customer's only engine development: 70% of each works upgrade (was 50%)
     and a 50% pull towards the works engine every winter (was 20%), so a customer runs close to the works spec, as in F1 */
  if (typeof engShare === 'function') { var e0 = engShare; engShare = function () { var keep = FAC.share; if (!ENG2.off) FAC.share = ENG2.share; try { return e0.apply(this, arguments); } finally { FAC.share = keep; } }; }
  if (typeof e4Winter === 'function') { var w0 = e4Winter; e4Winter = function () { var keep = FAC.pull; if (!ENG2.off) FAC.pull = ENG2.pull; try { return w0.apply(this, arguments); } finally { FAC.pull = keep; } }; }
  /* a project already on the engine moves to another part before the next round */
  if (typeof devInSeason === 'function') { var s0 = devInSeason; devInSeason = function (S) { try { var tops = engTops(S); S.teams.forEach(function (t) { if (engCustomer(t) && t.dev && t.dev.next === 'engine') t.dev.next = engAltPart(t, tops); }); } catch (e) { } return s0.apply(this, arguments); }; }
})();
