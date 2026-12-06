'use strict';
/* ===== Car damage: front wing and floor (2.9.0) =====
   Before: a contact cost a few seconds and the cars were as good as new afterwards.
   Now a contact has a kind, from what was happening (no dice for the kind):
     lap1     the lap-one crush                                   wing for both
     squeeze  an aggressive defender (risk 72+) pushes him wide    the attacker's floor (kerbs)
     dive     a late lunge into the hairpin or turn 1 (risk 65+ or wet)  attacker's wing, defender's floor
     rear     a much quicker car or DRS runs into the gearbox      attacker's wing
     wheel    side by side at the chicane                         small floor damage for either
   Who is damaged follows skill: the chance is scaled by each driver's racecraft (a 95 about half a 70), and the one at fault keeps
   more of it; Strategic Calm, Composure and the rivals' skills lower it too (their mistake-risk factor). A good defender is in fewer
   contacts in the first place. A spin can break the front wing too.
   Front wing: 0.15-0.25 s a lap (endplate), 0.45-0.6 (wing) or 1.0-1.3 (wing gone, may bring a VSC); a new nose at any stop costs
   DMG.nose s more. AI teams box for it at once when laps left x loss is more than a stop; otherwise at the next stop.
   Floor: 0.15-0.45 s a lap, more on downforce tracks, and it cannot be fixed in the race. */
var DMG = { off: false, nose: 6, k: { lap1: [0.45, 0.25], squeeze: [0.35, 0.10], dive: [0.55, 0.35], rear: [0.60, 0.12], wheel: [0.15, 0.15] },
  part: { lap1: ['wing', 'wing'], squeeze: ['floor', 'floor'], dive: ['wing', 'floor'], rear: ['wing', 'floor'], wheel: ['floor', 'floor'] },
  spin: 0.2, vscMajor: 0.35, hope: 0.25 };
var DMG_TXT = { lap1: 'in the lap-one crush', squeeze: 'squeezed wide', dive: 'a late lunge', rear: 'ran into the back', wheel: 'side by side' };
function dmgOn(R) { return !DMG.off && R && R.v === 2; }
function dmgSkill(f) { return clamp(1 - ((f.d && f.d.race || 75) - 75) / 50, 0.5, 1.3) * (f.ability && f.ability.risk ? f.ability.risk : 1); }
/* a good defender is in fewer contacts; calm drivers on both sides too */
function dmgContactK(R, b, a) {
  if (!dmgOn(R)) return 1;
  if (R.dmgMean == null) { var n = 0, t = 0; R.cars.forEach(function (f) { if (f.d && f.d.race) { n++; t += f.d.race; } }); R.dmgMean = n ? t / n : 85; }
  /* against the grid's own average, so the number of contacts stays as it was; who is in them changes */
  return clamp(1 + (R.dmgMean - (a.d && a.d.race || R.dmgMean)) / 30, 0.5, 1.5) * Math.sqrt((a.ability && a.ability.risk || 1) * (b.ability && b.ability.risk || 1));
}
/* heavy braking: every zone but the chicane (the circuits name them turn 1, hairpin, tight corner or braking zone) */
var DMG_HEAVY = { 'turn 1': 1, 'hairpin': 1, 'tight corner': 1, 'braking zone': 1 };
/* a dive-bomb is a hopeless move (the pass had under DMG.hope chance) by a risky driver or in the wet, into a heavy braking zone */
function dmgKind(R, b, a, z, p) {
  if (b.lap <= 1) return 'lap1';
  var heavy = !!DMG_HEAVY[z.n];
  if (heavy && p != null && p < DMG.hope && ((b.a && b.a.risk > 60) || R.wet > 0.3)) return 'dive';
  if (a.a && a.a.risk > 72 && z.n !== 'hairpin') return 'squeeze';
  if (b.drs || (a.pF - b.pF) > 0.5 || (heavy && z.n !== 'hairpin')) return 'rear';
  return 'wheel';
}
function dmgHit(R, f, part, cause, other) {
  if (f.dnf || f.fin) return null;
  var r = rnd(), lv, loss;
  if (part === 'wing') { lv = r < 0.5 ? 1 : r < 0.85 ? 2 : 3; loss = lv === 1 ? rr(0.15, 0.25) : lv === 2 ? rr(0.45, 0.6) : rr(1.0, 1.3); if (loss <= (f.dmgW || 0)) return null; f.dmgW = +loss.toFixed(2); f.dmgWL = lv; }
  else { lv = r < 0.6 ? 1 : 2; loss = lv === 1 ? rr(0.15, 0.28) : rr(0.3, 0.45); f.dmgF = +Math.min(0.6, (f.dmgF || 0) + loss).toFixed(2); }
  var e = { t: R.t, lap: f.lap, k: 'dmg', b: f.di, a: other != null ? other.di : null, part: part, lv: lv, loss: +loss.toFixed(2), cause: cause, tags: ['damage'] };
  R.log.push(e);
  if (part === 'wing' && lv === 3 && typeof maybeSC === 'function' && rnd() < DMG.vscMajor) maybeSC(R, 0, 1);   /* debris */
  return e;
}
function dmgContact(R, b, a, z, ce) {
  if (!dmgOn(R)) return;
  var fl = R.log[R.log.length - 2], p = fl && fl.k === 'fail' && fl.b === b.di ? fl.p : null;   /* how likely the pass was */
  var kd = dmgKind(R, b, a, z, p), k = DMG.k[kd], pt = DMG.part[kd];
  ce.ct = kd; ce.tags = ['sentuhan', kd];
  var fault = kd === 'squeeze' ? 'a' : kd === 'wheel' || kd === 'lap1' ? null : 'b';
  var pb = k[0] * (fault === 'b' ? Math.sqrt(dmgSkill(b)) : dmgSkill(b)), pa = k[1] * (fault === 'a' ? Math.sqrt(dmgSkill(a)) : dmgSkill(a));
  if (rnd() < pb) dmgHit(R, b, pt[0], kd, a);
  if (rnd() < pa) dmgHit(R, a, pt[1], kd, b);
}
function dmgSpin(R, f) { if (dmgOn(R) && !f.dnf && rnd() < DMG.spin * dmgSkill(f)) dmgHit(R, f, 'wing', 'spin', null); }
/* any stop: the crew fits a new nose */
function dmgPit(R, f) {
  if (!dmgOn(R) || !f.dmgW) return;
  f.hold += DMG.nose; R.log.push({ t: R.t, lap: f.lap, k: 'nose', b: f.di, sec: DMG.nose, was: f.dmgW, tags: ['damage'] });
  f.dmgW = 0; f.dmgWL = 0;
}
function dmgLive(R) { return typeof RUN !== 'undefined' && RUN && RUN.R === R; }
/* is a stop for the nose worth it now? laps left x loss against the time of a stop */
function dmgWorth(R, f) { var rem = R.L - f.lap; return f.dmgW > 0 && rem * f.dmgW > pitLossOf(f, R) + DMG.nose + 2; }
(function () {
  if (typeof decidePit === 'function') {
    var d0 = decidePit;
    decidePit = function (R, f) {
      d0.apply(this, arguments);
      try {
        if (!dmgOn(R) || f.pitReq || f.hold > 0 || !f.dmgW || (f.isP && dmgLive(R))) return;
        var rem = R.L - f.lap + 1; if (rem < 2) return;
        if (dmgWorth(R, f)) { f.pitReq = chooseComp(f, R, rem); f.plan = []; f.why = 'nose'; }
      } catch (e) { }
    };
  }
  /* the engineer: what broke and what to do */
  if (typeof readLog === 'function') {
    var r0 = readLog;
    readLog = function (R) {
      try {
        var p = R.p;
        for (var i = RUN.logI; i < R.log.length; i++) {
          var e = R.log[i]; if (e.b !== p.di || (e.k !== 'dmg' && e.k !== 'nose')) continue;
          if (e.k === 'nose') { radio(R, 'New nose fitted. Car is back to full pace.', 'e', 1); continue; }
          var other = e.a != null ? S.drivers[e.a] : null, who = other ? other.code : '';
          var what = e.part === 'wing' ? (e.lv === 3 ? 'Front wing is gone' : e.lv === 2 ? 'Front wing damage' : 'Endplate damage on the front wing') : 'Floor damage';
          var why = e.cause === 'spin' ? '' : who ? ' from the contact with ' + who : '';
          var adv = e.part === 'floor' ? 'We can\'t fix that in a stop. Manage it.' : R.sc ? 'Safety car: cheap stop, box for a new nose.' : dmgWorth(R, p) ? 'Box this lap for a new nose (' + DMG.nose + 's on top of the stop).' : 'Stay out, we change the nose at the next stop.';
          radio(R, what + why + ': about ' + e.loss.toFixed(1) + 's a lap. ' + adv, e.lv >= 2 ? 'x' : 'e', 1);
          if (typeof cap === 'function') cap(e.part === 'wing' ? 'Front wing damage' : 'Floor damage', 'lost');
        }
      } catch (x) { }
      return r0.apply(this, arguments);
    };
  }
})();
function dmgSCWorth(R, f, rem) { return !!R.sc && (typeof aipReach !== 'function' || aipReach(R, f)) && f.dmgW > 0 && rem * f.dmgW > pitLossOf(f, R) * (R.sc === 'SC' ? 0.5 : 0.7) + DMG.nose + P2.stopTraffic; }
/* under a safety car a stop costs about half: an AI car with a broken wing counts the nose too when it decides whether to stop */
(function () {
  if (typeof scEval !== 'function') return;
  var s0 = scEval;
  scEval = function (R, f, rem) {
    var k = s0.apply(this, arguments);
    try {
      if (k || !dmgOn(R) || !f.dmgW || (f.isP && dmgLive(R))) return k;
      if (dmgSCWorth(R, f, rem)) { f.why = 'sc+nose'; return chooseComp(f, R, rem); }
    } catch (e) { }
    return k;
  };
})();
