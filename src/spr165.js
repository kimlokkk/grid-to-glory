'use strict';
/* ===== Sponsor targets follow the car (2.69.1) =====
   A sponsor's target was fixed for the whole contract, from the car rank in the winter it signed. A team whose car
   fell back (Valerio: signed partners at car #2 asking P3, then built car #8) kept being judged against P3, and a
   partner 3+ places short walks away half the time.
   Now at every season start, once the new car is built, each running deal is reviewed: the target becomes the
   easier of the one it signed and what the new car makes realistic (the board's target for the title sponsor, one
   place more for a partner). It never asks for more than it signed; if the car comes back, it returns toward it. */
var SPR = { v: 1, off: false };
function sprMine(S) { var t = typeof offMyTeam === 'function' ? offMyTeam(S) : null; if (t) return t; if (S.mgr) return null; var me = S.drivers && S.drivers[S.pi]; return me && me.team != null ? S.teams[me.team] : null; }
function sprReal(S, t, d) {
  var b = t.dev && t.dev.target != null ? t.dev.target : typeof teamPaceRank === 'function' ? teamPaceRank(S, t.id) : 5;
  return clamp(Math.round(b) + (d.title ? 0 : 1), 1, 10);
}
function sprReview(S) {
  if (SPR.off || !S || !S.spx || typeof spxOn !== 'function' || !spxOn(S) || (S.round || 0) !== 0 || S.spx.rv === S.season) return;
  S.spx.rv = S.season; var mine = sprMine(S), eased = [];
  S.teams.forEach(function (t) {
    var p = t.spxP; if (!p) return;
    (p.title ? [p.title] : []).concat(p.partners || []).forEach(function (d) {
      if (d.tgt0 == null) d.tgt0 = d.tgt;
      var was = d.tgt, now = Math.max(d.tgt0, sprReal(S, t, d));
      d.tgt = now; d.eased = now > d.tgt0 ? S.season : 0;
      if (mine && t.id === mine.id && now > was) eased.push(d);
    });
  });
  if (eased.length && typeof pushNews === 'function') pushNews(S, { k: 'garage', kick: 'SPONSOR', t: mine.id, s: S.season, r: 0,
    head: eased.length === 1 ? eased[0].n + ' eases its target to P' + eased[0].tgt : 'Sponsors ease their targets for S' + S.season,
    sub: 'They have seen the new car. ' + eased.map(function (d) { return d.n + ': P' + d.tgt0 + ' → P' + d.tgt; }).join(' · ') + '. The money in the contracts stays the same.' });
}
(function () {
  if (typeof startNewSeason === 'function') { var s0 = startNewSeason; startNewSeason = function (S) { var r = s0.apply(this, arguments); try { if (r !== false) sprReview(S); } catch (e) { } return r; }; }
  if (typeof migrate === 'function') { var m0 = migrate; migrate = function () { var g = m0.apply(this, arguments); try { sprReview(g); } catch (e) { } return g; }; }
  if (typeof spxStatus === 'function') { var t0 = spxStatus; spxStatus = function (S, t, d) { var r = t0.apply(this, arguments); try { if (d && d.eased === S.season && (S.round || 0) === 0) return ['new', 'Eased from P' + d.tgt0]; } catch (e) { } return r; }; }
})();
