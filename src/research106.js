'use strict';
/* ===== The balance chain, phase 2b (2.17.0): research for next year's car =====
   Before: a principal could only "shelve" the season (lead48.js leadShelve): all in-season work stopped once the team was 3+ places behind
   its target after about a third of the season, and the winter package got a small fixed bonus. No research, not really a decision.
   Now, Pro F1 careers: every team splits its R&D between this car and next year's.
     the split   15% research is normal; late in the season every team moves more over (up to 40%); a team that judges its season lost
                 writes it off (80-100% research) and keeps that commitment; new rules next year make research worth more and pull the split up
     judgement   "lost" = constructors' place well behind the target, measured as the season goes on; the principal sees it through his own
                 eyes: a weak one sees it late and with errors (he can write off a season that could be saved, or chase one that is gone),
                 a good one sees it early and clearly
     research    the work moved over is banked (scaled by the director and the wind tunnel) and becomes part of the winter package; under new
                 rules it also counts as preparation for the new car (regPrep)
     story       the write-off is news, and S.rsh keeps the season's write-offs so the story pack can ask next year whether it paid off
   Replaces leadShelve while on. Gated by S.rsh: new careers at once, older saves from their next season. */
var RSH = { v: 1, off: false, floor: 0.2, even: false, base: 0.15, late: 0.40, lateFrom: 0.7, wo: 0.8, conv: 1.7, costK: 0.1, estK: 0.024, broke: [0.5, 1.0], chase: 0.6, rulesMul: 1.5, regK: 0.03, regCap: 0.12,
  lag: [0.25, 0.0], noise: [0.45, 0.08], step: 0.3 };
function rshOn(S, yr) { return !!(!RSH.off && S && S.mode === 'pro' && S.rsh && S.rsh.v >= 1 && (yr != null ? yr : S.season) >= S.rsh.from && S.teams && S.teams[0] && !S.teams[0].spec && !S.worldAI && typeof leadOn === 'function' && leadOn(S)); }
function rshMigrate(g, fresh) {
  if (!g || g.mode !== 'pro' || !g.teams || (g.teams[0] && g.teams[0].spec) || g.rsh) return g;
  g.rsh = { v: RSH.v, from: fresh || (g.round || 0) === 0 ? (g.season || 1) : (g.season || 1) + 1, wo: [] };
  return g;
}
function rshState(S, t) { var d = t.dev, r = d.rs; if (!r || r.s !== S.season) r = d.rs = { s: S.season, sh: RSH.base, pts: 0, wo: null }; return r; }
/* how lost is the season, as the principal sees it after the given round: 0 = fine, 1 = gone */
function rshLost(S, t, ranks, round) {
  var total = seasonRounds(S), tr = typeof leadTPRating === 'function' ? (typeof tpsR === 'function' ? tpsR(t, 'b') : leadTPRating(t)) : 50;
  var seen = clamp(round / total - (RSH.lag[0] + (RSH.lag[1] - RSH.lag[0]) * tr / 100), 0, 1);               /* a weak principal reads the season late */
  var behind = ranks[t.id] - (t.dev.target || ranks[t.id]);
  var truth = clamp((behind - 1) / 3, 0, 1) * clamp((seen - 0.2) / 0.35, 0, 1);
  /* can it still catch the team one place up? the points gap against what is left to score */
  var st = typeof teamStandings === 'function' ? teamStandings(S) : null, pos = st ? st.indexOf(t) + 1 : ranks[t.id];
  if (st && pos > 1) { var gap = st[pos - 2].pts - t.pts, left = total - round, ppr = round > 0 ? t.pts / round : 0, reach = left * Math.max(ppr, 4) * RSH.chase;
    truth *= 1 - 0.8 * clamp(1 - gap / Math.max(1, reach), 0, 1); }
  if (pos <= 3) truth = 0;                                                                                     /* a team in the top three is still fighting for something */
  var err = (RSH.noise[0] + (RSH.noise[1] - RSH.noise[0]) * tr / 100) * hgauss(t.id + '|rsh|' + S.season + '|' + Math.floor(round / 3));
  return clamp(truth + err * (pos <= 3 ? 0.2 : 0.3 + truth), 0, 1);
}
/* this round's split */
function rshShare(S, t, ranks, round, last) {
  var r = rshState(S, t), total = seasonRounds(S);
  if (r.wo) { if (r.h && round >= 1 && round <= total) r.h[round - 1] = Math.round(r.sh * 100); return r.sh; }   /* a write-off is a commitment */
  var lost = rshLost(S, t, ranks, round), rules = typeof leadRulesNext === 'function' && leadRulesNext(S);
  var want = RSH.base + (round / total >= RSH.lateFrom ? (RSH.late - RSH.base) * (round / total - RSH.lateFrom) / (1 - RSH.lateFrom) : 0);
  if (rules) { want += 0.15 + 0.2 * clamp(round / total, 0, 1); if (typeof rgwWant === 'function') want = rgwWant(S, t, want); }   /* 3.3: rgw211.js */
  want = Math.max(want, lost >= 0.6 ? 0.85 + 0.15 * lost : RSH.base + lost * 0.6);
  r.sh = clamp(r.sh + clamp(want - r.sh, -RSH.step, RSH.step), RSH.base, 1);
  if (!r.h) r.h = []; if (round >= 1 && round <= total) r.h[round - 1] = Math.round(r.sh * 100);   /* the split race by race, for the R&D programme card */
  if (r.sh >= RSH.wo && !last) rshWriteOff(S, t, r, round);
  return r.sh;
}
function rshWriteOff(S, t, r, round) {
  r.wo = { r: round }; var L = S.rsh.wo || (S.rsh.wo = []);
  L.push({ s: S.season, t: t.id, r: round, pos: typeof teamStandings === 'function' ? teamStandings(S).indexOf(t) + 1 : null });
  if (L.length > 40) L.splice(0, L.length - 40);
  if (typeof pushNews === 'function') pushNews(S, { k: 'garage', kick: 'GARAGE', t: t.id, s: S.season, r: round, head: t.name + ' write off ' + S.season + ' and turn to the ' + (S.season + 1) + ' car',
    sub: (t.dev.tp && t.dev.tp.name ? t.dev.tp.name : 'The principal') + ' moves the wind tunnel time to next year\'s car after ' + round + ' rounds. This year\'s car gets what is already built.' });
}
/* the work moved to research: banked, scaled by the director and the wind tunnel */
function rshAdd(S, t, x) {
  var r = rshState(S, t), tdR = typeof leadRating === 'function' ? leadRating('td', t.dev.td) : 50;
  var wt = typeof chnFac === 'function' ? chnFac(S, t, 'aero') : 1;
  r.pts += x * (0.8 + 0.4 * tdR / 100) * wt * (typeof leadRulesNext === 'function' && leadRulesNext(S) ? RSH.rulesMul : 1);
}
/* winter: research becomes part of the new car */
function rshWinter(S) {
  S.teams.forEach(function (t) { var r = t.dev && t.dev.rs; if (!r || r.s !== S.season) return; t.dev.rbank = (t.dev.rbank || 0) + r.pts * RSH.conv; r.done = +(r.pts * RSH.conv).toFixed(2); });
}
/* 2.18.0: a team that cannot pay for its next package used to lose the factory's work above the finished package (prog capped at 3.4).
   Now the principal moves it to next year's car: half with a weak principal, all of it with a strong one. */
function rshBroke(S, t, x) {
  if (!rshOn(S) || !(x > 0) || !t || !t.dev) return 0;
  var tr = typeof leadTPRating === 'function' ? (typeof tpsR === 'function' ? tpsR(t, 'b') : leadTPRating(t)) : 50, k = RSH.broke[0] + (RSH.broke[1] - RSH.broke[0]) * tr / 100, r = rshState(S, t), p0 = r.pts;
  rshAdd(S, t, x * k); r.brk = +((r.brk || 0) + (r.pts - p0)).toFixed(3);
  return x * k;
}
/* what the banked research should be worth on next year's car, in seconds a lap (measured over 24 careers: about 0.024 s a unit at the front, 0.036 at the back) */
function rshEst(S, t) {
  var r = t.dev && t.dev.rs; if (!r || r.s !== S.season) return 0;
  var n = S.teams.length, back = n > 1 && typeof teamPaceRank === 'function' ? (teamPaceRank(S, t.id) - 1) / (n - 1) : 0.5;
  return r.pts * RSH.conv * RSH.estK * (1 + 0.55 * back);
}
/* 2.17.1: the research is its own winter package, brought after the normal one. It cannot fail (the work is already proven in the tunnel)
   and it has its own soft cap, so it is not lost to the normal package's fail roll (before this, research was worth about a tenth of the same work on this year's car) */
/* 2.18.0: how the research is split between the parts. The same weights as the part choice (lead48 leadPickPart): R&D philosophy x
   (3 + gap to the best car in that part), ^1.4, seen through the director's judgement (sTD: a good director reads the gaps right).
   A floor of RSH.floor a part keeps it a whole new car. A customer team leaves the engine to its supplier: aero and chassis only. */
function rshSplit(S, t, tops, plan) {
  var ks = (typeof engCustomer === 'function' && engCustomer(t)) ? ['aero', 'chassis'] : ['aero', 'engine', 'chassis'];
  if (RSH.even) { var e = {}; ks.forEach(function (k) { e[k] = 1 / ks.length; }); return e; }
  var ph = t.dev && t.dev.phil || {}, sg = 0.35; if (!plan) try { if (typeof leadOdds === 'function' && typeof leadOn === 'function' && leadOn(S)) sg = leadOdds(S, t).sTD; } catch (e) { }
  var det = typeof rd3Now === 'function' && rd3Now(S);   /* R&D 3: no judgement dice; a strong director focuses on the right parts, a weak one spreads the work evenly */
  var w = ks.map(function (k) { var top = tops && tops[k] != null ? tops[k] : t.car[k]; return Math.pow((ph[k] || 1) * (3 + Math.max(0, top - t.car[k])), 1.4) * (plan || det ? 1 : Math.exp(sg * gauss())); });
  if (det) { var tw = w.reduce(function (a, b) { return a + b; }, 0), fo = 0.4 + 0.6 * leadRating('td', t.dev.td) / 100; w = w.map(function (x) { return (1 - fo) * tw / w.length + fo * x; }); }   /* plan: no judgement noise, for the R&D card (no random numbers on screen) */
  var tot = w.reduce(function (a, b) { return a + b; }, 0), fl = RSH.floor, free = 1 - fl * ks.length, o = {};
  ks.forEach(function (k, i) { o[k] = +(fl + free * w[i] / tot).toFixed(3); });
  return o;
}
function rshPackage(S, t, ranks, tops, log) {
  var x = t.dev && t.dev.rbank; t.dev.rbank = 0; if (!(x > 0)) return null;
  if (t.fin && RSH.costK > 0 && typeof finCostOf === 'function') {   /* research is mostly design work the team already pays for; only building the parts costs extra, and never into debt */
    var cost = finCostOf(x * RSH.costK, false, false) * (typeof chnCostMul === 'function' ? chnCostMul(S, S.season + 1) : LEAD.costMul), pay = Math.min(cost, Math.max(0, t.fin.cash));
    t.fin.cash -= pay; t.fin.spent += pay; if (cost > 0) x *= 0.5 + 0.5 * pay / cost;
  }
  /* next year's car is a whole new car: every performance part gets research, the weak ones and the director's favourites more (rshSplit) */
  var sp = rshSplit(S, t, tops), g = 0; if (t.dev.rs) t.dev.rs.sp = sp;
  Object.keys(sp).forEach(function (k) { var r = devPackage(S, t, x * sp[k], ranks, tops, log, { winter: 1, fm: 0, rsh: 1, k: k }); if (r) g += r.g; });
  if (t.dev.rs) t.dev.rs.got = +(g / 3).toFixed(2);   /* car pace points */
  t.dev.rsp = { s: S.season + 1, sp: sp, got: +(g / 3).toFixed(2), brk: t.dev.rs && t.dev.rs.brk || 0 };   /* the story pack: what research went into this car (devWinter runs before S.season++) */
  return { g: g };
}
(function () {
  if (typeof leadShelve === 'function') { var sh0 = leadShelve; leadShelve = function (S, t, ranks, round, last) {
    if (!rshOn(S)) return sh0.apply(this, arguments);
    /* the season is never shelved now (research takes over), but the principal still decides whether to prepare for next year's rules */
    if (!last && t && t.dev && !t.dev.regDecided && typeof leadRulesNext === 'function' && leadRulesNext(S) && round >= seasonMilestone(S, 5)) { t.dev.regDecided = true; t.dev.regReady = rnd() < leadLerp(LEAD.regAlert, (typeof tpsR === 'function' ? tpsR(t, 'b') : leadTPRating(t))); }
    return false;
  }; }
  if (typeof regPrep === 'function') { var rp0 = regPrep; regPrep = function (t) { var v = rp0.apply(this, arguments); try { if (typeof S !== 'undefined' && rshOn(S) && t && t.dev && t.dev.rs && t.dev.rs.s === S.season) v = clamp(v + Math.min(RSH.regCap, RSH.regK * t.dev.rs.pts), -0.2, 0.47); } catch (e) { } return v; }; }
  if (typeof devWinter === 'function') { var w0 = devWinter; devWinter = function (S) { try { if (rshOn(S)) rshWinter(S); } catch (e) { } return w0.apply(this, arguments); }; }
  if (typeof devPackage === 'function') { var dp0 = devPackage; devPackage = function (S, t, size, ranks, tops, log, opt) {
    var r = dp0.apply(this, arguments);
    if (opt && opt.winter && !opt.rsh && t && t.dev && t.dev.rbank > 0) { try { rshPackage(S, t, ranks, tops, log); } catch (e) { t.dev.rbank = 0; } }
    return r;
  }; }
  if (typeof newProCareer === 'function') { var n0 = newProCareer; newProCareer = function () { var g = n0.apply(this, arguments); try { rshMigrate(g, true); } catch (e) { } return g; }; }
  if (typeof newCareer === 'function') { var c0 = newCareer; newCareer = function () { var g = c0.apply(this, arguments); try { rshMigrate(g, true); } catch (e) { } return g; }; }
  if (typeof migrate === 'function') { var m0 = migrate; migrate = function () { var g = m0.apply(this, arguments); try { rshMigrate(g); } catch (e) { } return g; }; }
})();
(function () {
  if (typeof tkoPackText !== 'function') return; var tp0 = tkoPackText;
  tkoPackText = function (S) { var t = tp0.apply(this, arguments); try { if (!RSH.off && !(typeof ST !== 'undefined' && ST.compact) && typeof rshOn === 'function' && rshOn(S)) t += (t ? '\n' : '') + 'Research rule: research for next year\'s car becomes a no-fail winter package, at least 20% to each performance part and more to the parts furthest behind the best car and what the director favours (customers leave the engine to their supplier). A team out of money moves its unpaid work there instead of losing it.'; } catch (e) { } return t; };
})();

