'use strict';
/* ===== The balance chain, phase 1 (2.17.0): people, money and knowledge build the car; less free catch-up, less dice =====
   Measured before (BALANCE-CHAIN-DESIGN.md): a back-of-grid team got about 8x the gain of a leader from every package
   (diminishing returns x catch-up x wind tunnel allowance), then dice of x0.5 to x1.6 on top; the best director against the worst was worth
   about one constructors' place over five seasons, less than luck, and facilities nothing measurable.
   Now, for an upgrade package (in season and the winter car), Pro F1 careers:
     people     director (hit / normal / miss as before, and his rating), staff and principal weigh more
     knowledge  every team keeps a know-how per area (aero, engine, chassis, reliability, 0 to 1.5): good packages add to it, it fades
                a little every winter, major new rules halve it, a minor change cuts the areas it touches. It makes the next package better.
                This is heritage that has to be earned again: a great team stays strong for a while after a bad year, but not for ever.
     facilities wind tunnel (aero) and factory (the rest) count about twice as much as before
     catch-up   softer diminishing returns, a small back-of-grid bonus, half the wind tunnel effect; help for the back comes from money
                (the R&D floor) and takeovers, not from free pace
     dice       x0.55-1.45 (weak director) to x0.8-1.2 (top director) instead of x0.5 to x1.6+
     era        car numbers rise a little every winter through a rules era (the field gets faster) and fall back with major new rules
   Gated by S.chn: new careers at once, older saves from their next season. CHN.off restores the old formula everywhere. */
var CHN = {
  v: 1, off: false,
  room: 1.0, catchUp: 0.15, atrK: 1.5, diceW: [0.45, 0.2],   /* dice x(1 - w) to x(1 + w); w falls from diceW[0] at director rating 0 to diceW[1] at 100 */
  fac0: 0.85, facK: 0.06,
  td: 1.0, staff: 0.9, tp: 1.1, sd: 5.8,                         /* sd: target spread of car power after the winter (0 = leave DEV.sdTarget alone) */
  kW: 0.5, kGain: 0.015, kFail: 0.02, kKeep: 0.85, kMajor: 0.5, kMinor: 0.7, kMax: 1.5,
  era: 0.8, inK: 1.6, winK: 1.0,
  drvMul: 0.6,                    /* driver pace weight on lap time (P2.drvK x drvMul) */
  brk: 0.025, brkG: 2.5, brkMul: 3.0   /* breakthrough: chance per package (x brkG for a team gambling behind its target, x0.5 to x1.5 by director rating), gain x brkMul */
};
var CHN_PARTS = ['aero', 'engine', 'chassis', 'rel'];
function chnOn(S, yr) { return !!(!CHN.off && S && S.mode === 'pro' && S.chn && S.chn.v >= 1 && (yr != null ? yr : S.season) >= S.chn.from && S.teams && S.teams[0] && !S.teams[0].spec && !S.worldAI); }
function chnMigrate(g, fresh) {
  if (!g || g.mode !== 'pro' || !g.teams || (g.teams[0] && g.teams[0].spec) || g.chn) return g;
  g.chn = { v: CHN.v, from: fresh || (g.round || 0) === 0 ? (g.season || 1) : (g.season || 1) + 1 };
  return g;
}
/* knowledge per area, seeded from where the team stands now (car part against the grid) and its prestige */
function chnKnow(S, t) {
  var d = t.dev || (t.dev = {});
  if (d.kn) return d.kn;
  d.kn = {};
  CHN_PARTS.forEach(function (k) {
    var v = S.teams.map(function (x) { return x.car[k]; }), m = v.reduce(function (a, b) { return a + b; }, 0) / v.length;
    var sd = Math.sqrt(v.reduce(function (a, b) { return a + (b - m) * (b - m); }, 0) / v.length) || 1;
    d.kn[k] = +clamp(0.5 + (t.car[k] - m) / (3 * sd) + ((t.prestige || 5) - 5) * 0.04, 0.1, 1.2).toFixed(3);
  });
  return d.kn;
}
/* lap time per point of driver pace: the car is king in this formula */
function chnDrvK() { return P2.drvK * (typeof S !== 'undefined' && S && chnOn(S) ? CHN.drvMul : 1); }
function chnFac(S, t, k) {
  if (!t.fac) return 1;
  var lv = t.fac.lvl;
  if (typeof fac4On === 'function' && fac4On(S) && typeof facParts === 'function') { var p = facParts(t); lv = k === 'aero' ? p.wt : p.fab; }
  return CHN.fac0 + CHN.facK * lv;
}
function chnAtr(S, t, winter) {
  if (typeof atrOn !== 'function' || !atrOn(S, winter ? S.season + 1 : null) || typeof atrPct !== 'function') return 1;
  return 1 + CHN.atrK * (atrPct(S, t, winter) - (ATR.top + ATR.bot) / 2);
}
/* R&D is uncertain (a wind tunnel can mislead); a good director narrows the spread of outcomes */
function chnDice(t) { var r = typeof leadRating === 'function' ? leadRating('td', t.dev.td) : 50, w = CHN.diceW[0] + (CHN.diceW[1] - CHN.diceW[0]) * clamp(r, 0, 100) / 100; return rr(1 - w, 1 + w); }
/* the gain of one successful package (before the Leadership in-season / winter scale and the feedback factor, which stay as they were) */
function chnGain(S, t, k, size, back, lp, opt) {
  var winter = !!(opt && opt.winter), d = t.dev, kn = chnKnow(S, t);
  var bud = typeof rd2On === 'function' && rd2On(S, winter ? S.season + 1 : null) ? RD2.bud : DEV.budA + DEV.budB * t.prestige;
  var people = (lp ? lp.q : 1) * Math.pow(d.td, CHN.td) * Math.pow(d.staff, CHN.staff) * Math.pow(d.tp.skill, CHN.tp);
  var room = Math.pow(Math.max(0.5, DEV.ceil - t.car[k]) / DEV.div, CHN.room);
  var eff = 1 + CHN.catchUp * back;
  var know = 1 + CHN.kW * ((kn[k] == null ? 0.5 : kn[k]) - 0.5);
  var g = size * bud * people * room * eff * chnAtr(S, t, winter) * chnFac(S, t, k) * know * chnDice(t) * (winter ? CHN.winK : CHN.inK);
  if (CHN.brk > 0) {
    var n = S.teams.length, rk = Math.round(back * (n - 1)) + 1, gamble = d.target != null && rk - d.target >= 2;
    var tdR = typeof leadRating === 'function' ? leadRating('td', d.td) : 50;
    if (rnd() < CHN.brk * (gamble ? CHN.brkG : 1) * (0.5 + tdR / 100)) { g *= CHN.brkMul; t._brk = { s: winter ? S.season + 1 : S.season, r: winter ? 0 : (S.round || 0) + 1, k: k }; }
  }
  return g;
}
/* after a package: a good one adds to the know-how of that area, a failed one costs a little */
function chnLearn(S, t, r) {
  if (!r || !r.k || !t || !t.dev) return;
  var kn = chnKnow(S, t);
  kn[r.k] = +clamp((kn[r.k] || 0) + (r.g > 0 ? CHN.kGain * r.g : -CHN.kFail), 0, CHN.kMax).toFixed(4);
}
/* winter, after the new car is built: knowledge fades, new rules cut it, and the era moves on (or starts again) */
function chnWinter(S) {
  var N = S.season + 1, major = !!(S.regLast && S.regLast.season === N && S.regLast.kind === 'major'), minor = !!(S.regLast && S.regLast.season === N && S.regLast.kind === 'minor');
  var mp = minor && typeof regMinorParts === 'function' ? regMinorParts(S) : [];
  S.teams.forEach(function (t) {
    var kn = chnKnow(S, t);
    CHN_PARTS.forEach(function (k) { var v = kn[k] * CHN.kKeep; if (major) v *= CHN.kMajor; else if (mp.indexOf(k) >= 0) v *= CHN.kMinor; kn[k] = +clamp(v, 0, CHN.kMax).toFixed(4); });
  });
  /* spread: pull the field's car power towards CHN.sd (aero and chassis), never more than 10% a winter */
  if (CHN.sd > 0) {
    var pw = S.teams.map(function (t) { return teamPower(t); }), mu = pw.reduce(function (a, b) { return a + b; }, 0) / pw.length;
    var sdv = Math.sqrt(pw.reduce(function (a, b) { return a + (b - mu) * (b - mu); }, 0) / pw.length), f = clamp(CHN.sd / Math.max(0.5, sdv), 0.9, 1);
    if (f < 1) ['aero', 'chassis'].forEach(function (k) { var m = leagueMean(S, k); S.teams.forEach(function (t) { t.car[k] = clamp(m + (t.car[k] - m) * f, 45, 99); }); });
  }
  /* era: aero and chassis only (the engine follows its manufacturer, reliability is not pace) */
  var base = S.chn.base || (S.chn.base = {}), era = S.chn.era || 0;
  ['aero', 'chassis'].forEach(function (k) { if (base[k] == null) base[k] = S.target && S.target[k] != null ? S.target[k] : leagueMean(S, k); });
  var shift = major ? -era : CHN.era;
  if (major) S.chn.era = 0; else S.chn.era = era + CHN.era;
  if (shift) ['aero', 'chassis'].forEach(function (k) {
    if (S.target && S.target[k] != null) S.target[k] = major ? base[k] : S.target[k] + shift;
    S.teams.forEach(function (t) { t.car[k] = clamp(t.car[k] + shift, 45, 99); });
  });
}
(function () {
  /* abilities and focus are the driver's too: they follow the same weight */
  if (typeof combinedPace === 'function') { var cp0 = combinedPace; combinedPace = function () { var v = cp0.apply(this, arguments); try { if (typeof S !== 'undefined' && S && chnOn(S)) v *= CHN.drvMul; } catch (e) { } return v; }; }
  if (typeof devPackage === 'function') { var p0 = devPackage; devPackage = function (S, t, size, ranks, tops, log, opt) { var r = p0.apply(this, arguments); try { if (chnOn(S, opt && opt.winter ? S.season + 1 : null)) chnLearn(S, t, r); } catch (e) { } return r; }; }
  if (typeof devWinter === 'function') { var w0 = devWinter; devWinter = function (S) { var r = w0.apply(this, arguments); try { if (chnOn(S, S.season + 1)) chnWinter(S); } catch (e) { } return r; }; }
  if (typeof newProCareer === 'function') { var n0 = newProCareer; newProCareer = function () { var g = n0.apply(this, arguments); try { chnMigrate(g, true); } catch (e) { } return g; }; }
  if (typeof newCareer === 'function') { var c0 = newCareer; newCareer = function () { var g = c0.apply(this, arguments); try { chnMigrate(g, true); } catch (e) { } return g; }; }
  if (typeof migrate === 'function') { var m0 = migrate; migrate = function () { var g = m0.apply(this, arguments); try { chnMigrate(g); } catch (e) { } return g; }; }
})();
