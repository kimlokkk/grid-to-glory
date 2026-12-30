'use strict';
/* ===== Leadership (2.6.0): rating scale, principal and director decisions, feedback for every team, staff market =====
   Design: MAJOR-UPDATE-DESIGN.md Part B5 to B8.
   Gate: S.lead = { v: 1, from: <season> }. Until the gate is on, none of this runs and the old code path (and its random numbers) is untouched. */
var LEAD = {
  v: 1,
  rng: { td: [0.8, 1.2], tp: [0.75, 1.25], staff: [0.8, 1.2] },   /* multiplier range that rating 0 to 100 maps onto (same scales the screens already used) */
  poolSd: 15, poolMin: 6, poolMax: 94,                               /* new directors: rating spread, no clamp pile-up at 0 and 100 */
  /* A decision is the part with the most to gain. Each person judges the parts with some error (log-normal noise, sd = sigma), so a mistake is a near miss
     (engine instead of chassis), almost never a part that is already maxed. Sigma falls with rating; calibrated so the chance of the right call matches the design. */
  eps: 0.25,                                                         /* real uncertainty in what pays off, shared by principal and director */
  sTP: [1.0, 0.15], sTD: [0.8, 0.07], fbSig: 0.004,                  /* judgement error at rating 0 and 100; feedback above 75 lowers the director's error */
  consBase: 0.77, consSlope: 0.24,                                   /* principal leans on advice: 77% at rating 0 to 53% at 100 */
  fbGain: 55, fbFail: 200, fbRate: 125, setupFb: 0.05,                             /* team feedback: gain 1 + (feedback - 70) / fbGain (was the player's driver only), failure x(1 - (feedback - 70) / fbFail), progress per round x(1 + (feedback - 70) / fbRate) */
  fitFb: 0.10, payFb: 0.003,                                            /* a good principal values feedback when choosing drivers (OVR points per feedback point) and pays for it (share of pay per point) */
  budShare: { win: 0.30, build: 0.27, rebuild: 0.23, cut: 0.20 }, budErr: [0.20, 0.03], /* driver budget as a share of revenue by plan, and how far a principal at rating 0 / 100 is off it */
  drift: 1.5, retireAge: 62,
  ask: [2, 10],                                                      /* asking salary ($M) at rating 0 and 100 */
  poach: 0.25, quitOver: 3,
  keepTP: 0.78,                                                      /* principals re-signed without a market */
  /* Director: build quality by probability, never by certainty. A package can be a hit (bigger gain) or a miss (smaller), and fails more or less often. */
  hit: [0.06, 0.54], miss: [0.54, 0.06], hitMul: 1.65, missMul: 0.4, // chance of a hit / a miss at rating 0 and 100
  failTD: [1.35, 0.65],                                              /* failure chance multiplier at rating 0 and 100 */
  staffK: 0.8,                                                       /* how much a weak staff raises the failure chance (old value 2.5) */
  staffG: 0.8,                                                         /* staff effect on gain (old value 2); tuned so the director matters most, then the principal, then staff */
  tpG: 1.1,                                                          /* the principal's direct grip on the programme (old value 1.5). Tuned with the director (hit and miss), staff and money so that the director matters most, then the principal, then staff (B12) */
  /* Principal: when to stop and when to bring the package. Chance of the right call at rating 0 and 100. */
  stopRight: [0.25, 0.95], stopFalse: [0.12, 0.01],                  /* shelves the project when he should / when he should not */
  timeSd: [0.55, 0.10], suitSee: [0.4, 0.9],                         /* sd of his sense of timing; chance he notices a circuit that suits the part */
  regAlert: [0.2, 0.95], regBonus: 0.10,                             /* chance he prepares for next year's rules; effect on the team's readiness */
  judgeRating: 25,                                                   /* rating points of error when he judges a candidate, at the weakest principal */
  /* Principal choosing drivers and managing the money (draft in mkt12.js). */
  eyeOvr: [3.0, 0.5], eyePot: [1.7, 0.7],                            /* error in judging a driver's ability / potential, at rating 0 and 100 (OVR points, multiplier on the potential error) */
  planMiss: 0.30,                                                    /* chance a rating-0 principal misreads the team's situation (win now / build / rebuild) */
  capBias: [0.08, 0.0], capSd: [0.14, 0.03], strict: [0.45, 1.5],    /* payroll limit: a weak principal overspends and is lax about it; a good one sticks to it */
  payMul: [1.10, 0.92],                                              /* what he pays a driver relative to the going rate: a good negotiator saves money, a weak one overpays */
  /* Money through the season (Economy). Prize money and sponsor bonuses arrive race by race on the live standings, so a team that climbs can afford more upgrades,
     and the winter package is smaller so the budget lasts the year. Winter size 2.2 was the old value. */
  costMul: 0.8, gainIn: 2.6, gainWin: 2.0, rate: 0.45,              /* package cost and gain scale (in-season gain, winter gain) and progress per round; tuned by simulation (see MAJOR-UPDATE-DESIGN.md B11) */
  winterSize: 3.0, prizeIn: 0.7, sponPoint: 0.04,                    /* winter package size (was 2.2, but it now costs x0.65 and gains x2, so about as large as the old one in cost and much larger in effect); share of the annual prize paid race by race; sponsor bonus ($M) per championship point */
  winterErr: [0.30, 0.05]                                            /* how far off the right winter size a principal is at rating 0 and 100 */
};

function leadRating(kind, m) { var r = LEAD.rng[kind]; return Math.round(clamp((m - r[0]) / (r[1] - r[0]) * 100, 0, 100)); }
function leadMul(kind, rating) { var r = LEAD.rng[kind]; return r[0] + (r[1] - r[0]) * clamp(rating, 0, 100) / 100; }
function leadAsk(rating) { return Math.round((LEAD.ask[0] + (LEAD.ask[1] - LEAD.ask[0]) * clamp(rating, 0, 100) / 100) * 10) / 10; }
/* year: the season the question is about (defaults to the current one) */
function leadOn(S, year) { return !!(S && S.lead && S.lead.v >= 1 && (year == null ? S.season : year) >= S.lead.from && S.teams && S.teams[0] && !S.teams[0].spec); }   /* F1 and Classic teams only, not the junior series */

/* Existing saves: nothing played yet this season -> use it from now; otherwise from the next new season. */
function leadMigrate(S) {
  if (S && S.lead && !(S.lead.reg >= 2)) S.lead.reg = 2;   /* regulations: phase A (minor targets areas) and phase B (the new car comes from the people), from the next change */
  if (!S || S.lead || !S.teams || !S.drivers) return;
  S.lead = { v: LEAD.v, from: (S.round || 0) === 0 ? S.season : S.season + 1, ev: {}, reg: 2 };
  /* the director's rating becomes the person's, equal to what the team has right now: nobody changes strength on the day */
  S.teams.forEach(function (t) { var dv = t.dev; if (!dv) return; if (dv.tdp) { dv.tdp.skill = dv.td; if (dv.tdp.loy == null) dv.tdp.loy = hash01(t.id + 3, 11); } if (dv.tp && dv.tp.loy == null) dv.tp.loy = hash01(t.id + 5, 13); });
}

/* team feedback: the better of the two drivers counts a little more */
function leadFeedback(S, t) {
  var fb = S.drivers.filter(function (d) { return d.team === t.id; }).map(function (d) { return Number.isFinite(d.fb) ? d.fb : 70; }).sort(function (a, b) { return b - a; });
  if (!fb.length) return 70;
  return fb.length > 1 ? 0.6 * fb[0] + 0.4 * fb[1] : fb[0];
}
/* weekend setup: a bad setup day costs less when the drivers give good feedback (good days unchanged) */
function leadSetup(t, g) {
  if (g >= 0 || typeof S === 'undefined' || !S || !leadOn(S, S.season)) return g;
  return g * clamp(1 - (leadFeedback(S, t) - 70) * LEAD.setupFb, 0.5, 1.5);
}
function leadFbGain(S, t) { return 1 + (leadFeedback(S, t) - 70) / LEAD.fbGain; }
function leadFbRate(S, t) { return 1 + (leadFeedback(S, t) - 70) / LEAD.fbRate; }
function leadLerp(pair, rating) { return pair[0] + (pair[1] - pair[0]) * clamp(rating, 0, 100) / 100; }
/* the director's effect on one package: a gain factor (hit / normal / miss) and a failure multiplier */
function leadPackage(S, t) {
  if (typeof rd3Now === 'function' && rd3Now(S)) return { q: rd3Q(t), fail: leadLerp(LEAD.failTD, leadRating('td', t.dev.td)) };   /* R&D 3: the odds as a steady multiplier, no dice (rd150.js); wrappers (owners) still apply */
  var r = leadRating('td', t.dev.td), hit = leadLerp(LEAD.hit, r), miss = leadLerp(LEAD.miss, r), u = rnd();
  return { q: u < hit ? LEAD.hitMul : u < hit + miss ? LEAD.missMul : 1, fail: leadLerp(LEAD.failTD, r) };
}
function leadTPRating(t) { return leadRating('tp', t.dev.tp.skill); }
/* does a good principal make the call? chance by rating */
function leadCall(pair, t) { return rnd() < leadLerp(pair, (typeof tpsR === 'function' ? tpsR(t, 'r') : leadTPRating(t))); }

/* what the principal and the director each get right, as probabilities (also shown in the story pack) */
/* chance of picking the best part for a given judgement error (measured: 400 draws over 160 real team states) */
var LEAD_PC = [[0.05, 0.967], [0.1, 0.935], [0.15, 0.903], [0.2, 0.872], [0.3, 0.813], [0.4, 0.761], [0.5, 0.713], [0.7, 0.633], [1.0, 0.548], [1.3, 0.50]];
function leadPc(sg) { var T = LEAD_PC; if (sg <= T[0][0]) return T[0][1]; for (var i = 1; i < T.length; i++) if (sg <= T[i][0]) return T[i - 1][1] + (T[i][1] - T[i - 1][1]) * (sg - T[i - 1][0]) / (T[i][0] - T[i - 1][0]); return T[T.length - 1][1]; }
function leadOdds(S, t) {
  var tpR = typeof tpsR === 'function' ? tpsR(t, 'b', S) : leadRating('tp', t.dev.tp.skill), tdR = leadRating('td', t.dev.td), fb = leadFeedback(S, t);
  var sTP = LEAD.sTP[0] + (LEAD.sTP[1] - LEAD.sTP[0]) * tpR / 100, sTD = clamp((LEAD.sTD[0] + (LEAD.sTD[1] - LEAD.sTD[0]) * tdR / 100) * (1 - (fb - 75) * LEAD.fbSig), 0.04, 1.3);
  var pick = leadPc(sTP), adv = leadPc(sTD), cons = LEAD.consBase - LEAD.consSlope * tpR / 100;
  return { pick: pick, cons: cons, adv: adv, right: (1 - cons) * pick + cons * adv, tpR: tpR, tdR: tdR, fb: fb, sTP: sTP, sTD: sTD };
}

function leadBest(a) { var b = 0; for (var i = 1; i < a.length; i++) if (a[i] > a[b]) b = i; return b; }

/* Which part to work on. Both the winter package and the in-season project call this.
   The part with the most to gain is found from the team's weak spots and R&D philosophy plus some uncertainty nobody can remove. The principal and the director
   each judge the parts with their own error (it falls with rating, and the director also benefits from good driver feedback). The principal leans on the
   director's advice with some probability, otherwise follows his own judgement. So a weak principal is wrong more often but not stupid:
   he mixes up two parts that are close, he does not pour a package into a part that is already maxed. */
/* 2.54.0 R&D 3: the part choice without dice. A judge with error sg sees only part of the gap to the best car (1 - sg of it, at least 10%),
   so a weak one falls back on the team's habits (R&D philosophy) and a strong one goes for the part that is really slowest */
function leadSee(t, tops, sg) {
  var d = t.dev, c = clamp(1 - sg, 0.1, 1);
  return leadBest(PARTS.map(function (k) { return Math.pow(d.phil[k] * (3 + c * Math.max(0, tops[k] - t.car[k])) * (k === 'rel' ? DEV.relW : 1), 1.4); }));
}
function leadPickPart(S, t, tops) {
  if (typeof rd3Now === 'function' && rd3Now(S)) {   /* the principal goes with the director unless they clearly read the car better */
    var o3 = leadOdds(S, t), best3 = leadSee(t, tops, 0), own3 = leadSee(t, tops, o3.sTP), adv3 = leadSee(t, tops, o3.sTD), k3 = o3.sTP * 1.25 < o3.sTD ? own3 : adv3;
    if (k3 !== adv3) leadOverrule(S, t, PARTS[adv3], PARTS[k3], adv3 === best3);
    return PARTS[k3];
  }
  var d = t.dev, o = leadOdds(S, t), w = PARTS.map(function (k) { return d.phil[k] * (3 + Math.max(0, tops[k] - t.car[k])) * (k === 'rel' ? DEV.relW : 1); });
  var base = w.map(function (x) { return Math.pow(x, 1.4) * Math.exp(LEAD.eps * gauss()); }), best = leadBest(base);
  var judge = function (sg) { return leadBest(base.map(function (x) { return x * Math.exp(sg * gauss()); })); };
  var own = judge(o.sTP), advice = judge(o.sTD), follows = rnd() < o.cons, ki = follows ? advice : own;
  if (!follows && own !== advice) leadOverrule(S, t, PARTS[advice], PARTS[own], advice === best);
  return PARTS[ki];
}

/* The principal went against the director. When the director was right, that costs: it is remembered and may be reported. */
function leadOverrule(S, t, adv, own, advRight) {
  var tdp = t.dev.tdp; if (!tdp || !advRight) return;
  tdp.over = (tdp.over || 0) + 1;
  var key = t.id + ':' + S.season; S.lead.ev = S.lead.ev || {};
  if (S.lead.ev[key]) return;
  var big = leadRating('td', t.dev.td) >= 55 || (S.drivers[S.pi] && S.drivers[S.pi].team === t.id);
  if (!big || hash01(S.season * 13 + t.id, 7) > 0.65) return;
  S.lead.ev[key] = 1;
  pushNews(S, { k: 'garage', kick: 'GARAGE', t: t.id, s: S.season, r: S.round + 1, head: t.dev.tp.name + ' overrules ' + tdp.name + ' at ' + t.name,
    sub: 'The technical director wanted the next package on the ' + adv + '. The principal chose the ' + own + '. The weakness stays for now.' });
}

/* ---------- staff market ---------- */
function leadRoom(S, t, kind) {
  var p = typeof teamPayroll === 'function' ? teamPayroll(S, t) : { dr: 0, st: 0 }, cap = typeof finPayCap === 'function' ? finPayCap(t) : 45;
  var other = (kind === 'td' ? (t.dev.tp && t.dev.tp.con ? t.dev.tp.con.pay : 0) : (t.dev.tdp && t.dev.tdp.con ? t.dev.tdp.con.pay : 0));
  return cap - p.dr - other;
}
/* how much a person likes a team's offer */
function leadScore(S, t, c, offer, ask, rankP, n, N) {
  return offer / ask + 0.03 * t.prestige + 0.35 * (1 - (rankP - 1) / Math.max(1, n - 1)) + (c.from === t.id ? 0.25 * (c.p.loy == null ? 0.5 : c.p.loy) : 0) + (c.p.exBond && c.p.exBond[t.id] ? 0.015 * c.p.exBond[t.id] : 0) + hgauss(t.id + c.p.name + N) * 0.08;
}
/* Two-sided matching (like a draft where both sides choose).
   Each open team ranks the candidates by what it thinks their rating is: its own principal's eye is not perfect (a weak principal can rank a mediocre
   director above a great one). The team proposes to its favourite it can afford; a candidate keeps the offer he likes best (pay, prestige, competitiveness,
   loyalty) and turns the rest down; those teams try their next choice. A second pass fills any vacancy that is left, at a lower pay if it must. */
function leadFill(S, N, kind, pool, open, rankP) {
  var n = S.teams.length, out = [];
  var rate = function (c) { return leadRating(kind, c.p.skill); };
  pool.forEach(function (c, i) { c.id = i; });
  var openIds = Object.keys(open).filter(function (k) { return open[k]; }).map(Number);
  var judge = function (t) { return kind === 'td' && t.dev.tp ? LEAD.judgeRating * leadOdds(S, t).sTP : 8; };
  var offerFor = function (t, c, relaxed) {
    if (c.p.fired === N && c.from === t.id) return null;
    var ask = leadAsk(rate(c)), room = leadRoom(S, t, kind), offer = Math.min(ask * (typeof tpdPrem === 'function' ? tpdPrem(S, t, kind) : 1.1), Math.max(room, 0));   /* 2.17: a principal hunting a director pays more (tpd108.js) */
    if (!relaxed && offer < ask * 0.8) return null;
    if (relaxed) offer = Math.max(offer, ask * 0.7);
    return { ask: ask, offer: offer };
  };
  [false, true].forEach(function (relaxed) {
    var free = openIds.filter(function (id) { return open[id]; });
    if (!free.length) return;
    var avail = pool.filter(function (c) { return !c.done; }), prefs = {}, idx = {}, held = {};
    free.forEach(function (id) {
      var sd = judge(S.teams[id]);
      prefs[id] = avail.map(function (c) { return { c: c, v: rate(c) + gauss() * sd + (c.p.exBond && c.p.exBond[id] ? c.p.exBond[id] : 0) + (kind === 'tp' && typeof tpsFit === 'function' ? tpsFit(S, S.teams[id], c.p, N) : 0) + (typeof stfRep === 'function' ? stfRep(S, c.p) : 0) }; })   /* 2.7.2: a team leans towards its own former driver */.sort(function (a, b) { return b.v - a.v; }).map(function (x) { return x.c; });
      idx[id] = 0;
    });
    var queue = free.slice();
    while (queue.length) {
      var id = queue.shift(), t = S.teams[id];
      while (idx[id] < prefs[id].length) {
        var c = prefs[id][idx[id]++], o = offerFor(t, c, relaxed); if (!o) continue;
        var sc = leadScore(S, t, c, o.offer, o.ask, rankP[id], n, N), h = held[c.id];
        if (!h) { held[c.id] = { id: id, s: sc, o: o.offer }; break; }
        if (sc > h.s) { queue.push(h.id); held[c.id] = { id: id, s: sc, o: o.offer }; break; }
      }
    }
    Object.keys(held).forEach(function (cid) { var h = held[cid], c = pool[cid]; c.done = true; open[h.id] = 0; out.push({ c: c, t: S.teams[h.id], pay: Math.round(h.o * 10) / 10 }); });
  });
  return out;
}

/* ===== principals and directors as people (design B14): a persistent pool, ageing, new generations, hire and fire ===== */
var LEADP = { peak: { td: 48, tp: 50 }, decline: 58, retire: { td: 62, tp: 66 }, pool: { td: 10, tp: 8 }, fireGap: 18, fireShare: 0.5, maxFire: 2, idleQuit: 4, young: { td: [34, 41], tp: [38, 45] }, mixed: [36, 60] };
/* lives in S.lead (S.mkt is rebuilt every winter) */
function leadPool(S) { var m = S.lead; if (!m.pool) m.pool = { td: [], tp: [], ret: [], fresh: true, n: 0 }; return m.pool; }
var LEAD_NAT = {"Adrian Whitlock": "GB", "Matteo Brandolini": "IT", "Kaito Fujimoto": "JP", "Henrik Solberg": "DK", "Lucas Beaumont": "FR", "Arjun Mehta": "IN", "Tobias Kreuz": "DE", "Elena Marchetti": "IT", "Dominic Hargreave": "GB", "Yusuf Demir": "DE", "Camille Roussel": "FR", "Niklas Bergström": "SE", "Ravi Subramaniam": "IN", "Oliver Dunmore": "GB", "Isabelle Fournier": "FR", "Marco Zanetti": "IT", "Pieter van Dijk": "NL", "Graham Ashworth": "GB", "Sven Lindgren": "SE", "Daniel Okafor": "GB", "Julien Marchand": "FR", "Takumi Hayashi": "JP", "Rhys Pemberton": "GB", "Anders Kjellberg": "SE", "Rafael Ostrowski": "PL", "Mei Lin Teoh": "MY", "Gunnar Holm": "DK", "Aziz Rahman": "MY", "Claire Dubois": "FR", "Paolo Ferretti": "IT", "Hana Kobayashi": "JP", "Marcus Webb": "GB", "Sofia Lindqvist": "SE", "Tomas Novak": "AT", "Farah Ismail": "MY", "Diego Arrieta": "ES", "Ingrid Vos": "NL", "Kenji Mori": "JP", "Leila Haddad": "FR", "Owen Pryde": "GB", "Rosa Câmara": "PT", "Stefan Brauer": "DE", "Konrad Seidel": "DE", "Andrew Calloway": "GB", "Stefan Gruber": "AT", "James Hartley": "GB", "Mike Rennick": "GB", "Céline Garnier": "FR", "Hiroshi Kanda": "JP", "Beat Zellweger": "CH", "Dale Mercer": "US"};
/* nationality for a name: the known staff names first, then the surname in the name lists the drivers use, then a stable guess */
function leadGuessNat(name) {
  if (LEAD_NAT[name]) return LEAD_NAT[name];
  var w = String(name).split(' '), first = w[0], last = w.slice(1).join(' '), hit = null, tabs = [typeof NAMEGEN !== 'undefined' ? NAMEGEN : {}, typeof WORLD_NAMES !== 'undefined' ? WORLD_NAMES : {}];
  [1].forEach(function (k) { if (hit) return; tabs.forEach(function (T) { if (hit) return; Object.keys(T).some(function (nat) { var g = T[nat]; if (g && g[k] && g[k].indexOf(k ? last : first) >= 0 && NATS.some(function (x) { return x[0] === nat; })) { hit = nat; return true; } return false; }); }); });
  return hit || NATS[Math.floor(hashS(name + '|nat') * NATS.length) % NATS.length][0];
}
function leadPersonOf(t, kind) { return kind === 'td' ? t.dev.tdp : t.dev.tp; }
/* fill in what an older record lacks (nationality, potential, history): the person keeps today's rating */
function leadPerson(S, p, kind, t) {
  if (!p) return p;
  if (p.pid) { if (!p.nv) { if (!p.gen) p.nat = leadGuessNat(p.name); p.nv = 1; } return p; }   /* records from the first 2.6.0 dev build: nationality guessed again from the name */
  p.nv = 1;
  var pool = leadPool(S); pool.n = (pool.n || 0) + 1; p.pid = pool.n; p.kind = kind;
  if (!p.nat) p.nat = leadGuessNat(p.name);
  if (p.age == null) p.age = Math.round(rr(40, 60));
  var pk = LEADP.peak[kind] + Math.round((hashS(p.name + '|pk') - 0.5) * 6), r = leadRating(kind, p.skill);
  p.peak = pk; p.pot = p.pot || clamp(Math.round(r + Math.max(0, pk - p.age) * 1.0 + hgauss(p.name + '|pot') * 3), r, 96);
  if (kind === 'tp' && p.amb == null) p.amb = 0;
  if (p.loy == null) p.loy = hashS(p.name + '|loy');
  p.status = p.status || (t ? 'employed' : 'free');
  p.hist = p.hist || (t ? [{ s: S.season, t: t.id, r: r, pay: p.con ? p.con.pay : null }] : []);
  return p;
}
/* a new person: mixed ages when the pool is first built, young when a new generation arrives */
function leadNewPerson(S, kind, used, mixed) {
  var age = Math.round(mixed ? rr(LEADP.mixed[0], LEADP.mixed[1]) : rr(LEADP.young[kind][0], LEADP.young[kind][1]));
  var nat = NATS[Math.floor(rnd() * NATS.length)][0], nm = null, k = 0;
  do { nm = genName(S, nat); } while (used[nm] && k++ < 12); used[nm] = 1;
  var pot = typeof stPot === 'function' && stPot(S) != null ? stPot(S) : clamp(Math.round(50 + gauss() * LEAD.poolSd), LEAD.poolMin, LEAD.poolMax), pk = LEADP.peak[kind] + Math.round(gauss() * 2);
  var r = clamp(Math.round(pot - Math.max(0, pk - age) * 1.8 - (age > LEADP.decline ? (age - LEADP.decline) * 1.2 : 0) + gauss() * 2), 8, pot);
  var p = { gen: 1, name: nm, nat: nat, age: age, skill: leadMul(kind, r), loy: rnd(), pot: pot, peak: pk, status: 'free', hist: [], idle: 0 };
  if (kind === 'tp') p.amb = Math.round(clamp(gauss() * 1.2 + 0.4, -1, 3));
  leadPerson(S, p, kind, null); return p;
}
/* one winter of ageing: grow towards the potential until the peak age, then slowly lose it */
function leadAgeP(p, kind, N) {
  var r = leadRating(kind, p.skill), nz = gauss() * LEAD.drift * 0.6;
  if (p.age < p.peak) r += (p.pot - r) * 0.35 + nz; else if (p.age > LEADP.decline) r -= 0.9 + (p.age - LEADP.decline) * 0.25 - nz; else r += nz;
  r = clamp(r, 4, 96); p.skill = leadMul(kind, r);
  if (N != null) { p.rh = p.rh || []; p.rh.push({ s: N, r: Math.round(r) }); if (p.rh.length > 30) p.rh = p.rh.slice(-30); }
  return r;
}
function leadHire(S, p, t, N, kind) {
  p.status = 'employed'; p.idle = 0; p.team = t.id; p.hist = p.hist || [];
  var h = p.hist[p.hist.length - 1]; if (h && h.t === t.id && h.e === N - 1) { delete h.e; h.pay = p.con ? p.con.pay : h.pay; return; }   /* re-signed by the same team: one unbroken spell */
  p.hist.push({ s: N, t: t.id, r: leadRating(kind, p.skill), pay: p.con ? p.con.pay : null });
}
function leadRelease(S, p, N, fired) { p.status = 'free'; p.team = null; p.idle = 0; if (fired) p.fired = N; var h = p.hist && p.hist[p.hist.length - 1]; if (h && h.e == null) h.e = N - 1; p.con = null; }

/* ===== the people on screen: portrait, dossier (same Paddock frame as a driver), Paddock cards, free-agent rows ===== */
function leadFind(S, kind, tid, pid) {
  if (pid) { var L = leadPool(S)[kind] || [], i; for (i = 0; i < L.length; i++) if (L[i].pid === pid) return { p: L[i], t: null }; return null; }
  var t = S.teams[tid]; return t && t.dev && leadPersonOf(t, kind) ? { p: leadPersonOf(t, kind), t: t } : null;
}
function leadR(kind, p) { var r = Math.round(leadRating(kind, p.skill)); return typeof staffShow === 'function' ? staffShow(r) : r; }   /* display only (2.7.0: the 50-99 scale) */
function leadPick5(p, key, list) { return list[Math.floor(hashS(p.name + '|' + key) * list.length) % list.length]; }
/* a portrait badge in the team colours: a technical director wears a headset, a principal a jacket and tie */
function leadAvatarSVG(p, kind, col, size) {
  var id = 'la' + (p.pid || 0) + kind + size, skin = leadPick5(p, 'skin', ['#f1c7a5', '#e0ac85', '#c48a63', '#9a6544', '#6f4630']);
  var hair = p.age >= 56 ? '#c9c4bb' : leadPick5(p, 'hair', ['#2b2118', '#5a3b23', '#8a6a45', '#1a1a1a', '#3d2c1e']);
  var long = hashS(p.name + '|hl') > 0.72, dark = '#151b2c';
  var hairPath = long ? 'M39 54 C36 28 50 24 60 24 C72 24 84 30 81 54 L83 74 C78 70 77 60 78 50 C74 40 68 37 60 37 C52 37 46 40 42 50 C43 60 42 70 37 74 Z' : 'M41 50 C40 30 52 25 60 25 C71 25 81 31 79 50 C76 40 68 36 60 36 C52 36 45 40 41 50 Z';
  var body = kind === 'tp'
    ? '<path d="M12 124 C15 92 36 81 60 81 C84 81 105 92 108 124 Z" fill="' + dark + '"/><path d="M49 82 L60 106 L71 82 Z" fill="#eef0f4"/><path d="M58 85 L62 85 L64 101 L60 108 L56 101 Z" fill="' + col + '"/><path d="M47 82 L60 106 L42 92 Z M73 82 L60 106 L78 92 Z" fill="#0d1220"/>'
    : '<path d="M12 124 C15 92 36 81 60 81 C84 81 105 92 108 124 Z" fill="' + col + '"/><path d="M12 124 C15 96 30 86 44 83 L52 124 Z M108 124 C105 96 90 86 76 83 L68 124 Z" fill="#0004"/><path d="M46 82 L60 95 L74 82 L70 80 L60 89 L50 80 Z" fill="#fff9"/>';
  var gear = kind === 'td' ? '<path d="M37 54 C36 24 84 24 83 54" fill="none" stroke="#1d2233" stroke-width="5" stroke-linecap="round"/><rect x="32" y="46" width="10" height="17" rx="4" fill="#1d2233"/><rect x="78" y="46" width="10" height="17" rx="4" fill="#1d2233"/><path d="M38 61 C39 71 47 74 55 72" stroke="#1d2233" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="56" cy="72" r="2.6" fill="#1d2233"/>' : '';
  return '<svg class="lp-av" viewBox="0 0 120 120" width="' + size + '" height="' + size + '" role="img" aria-label="Portrait of ' + esc(p.name) + '"><defs><radialGradient id="' + id + 'g" cx="50%" cy="30%" r="75%"><stop offset="0" stop-color="' + col + '"/><stop offset="1" stop-color="#0b1020"/></radialGradient><clipPath id="' + id + 'c"><circle cx="60" cy="60" r="55"/></clipPath></defs>' +
    '<circle cx="60" cy="60" r="58" fill="#0b1020" stroke="' + col + '" stroke-width="4"/><g clip-path="url(#' + id + 'c)"><rect width="120" height="120" fill="url(#' + id + 'g)"/><path d="M0 120 L120 40 L120 54 L0 134 Z" fill="#ffffff10"/>' + body +
    '<rect x="53" y="66" width="14" height="18" rx="6" fill="' + skin + '"/><ellipse cx="60" cy="51" rx="19" ry="22" fill="' + skin + '"/><path d="' + hairPath + '" fill="' + hair + '"/>' + gear + '</g></svg>';
}
function leadSeasons(p) { var n = 0; (p.hist || []).forEach(function (h) { n += (h.e != null ? h.e : S.season) - h.s + 1; }); return Math.max(0, n); }
function leadTeams(p) { var u = {}; (p.hist || []).forEach(function (h) { u[h.t] = 1; }); return Object.keys(u).length; }
function leadPhase(p) { return p.age < p.peak - 3 ? 'Rising talent' : p.age > LEADP.decline ? 'Veteran' : 'In prime'; }
function leadStars(p) { var n = clamp(Math.round(p.pot / 20), 1, 5); return '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5 - n); }
function leadRoute(kind, tid, pid) { return { kind: 'staff', k: kind, team: tid, pid: pid }; }
function leadLink(kind, t, p) { return 'data-act="pd-staff" data-v="' + kind + ':' + (t ? 't:' + t.id : 'p:' + p.pid) + '"'; }
function leadStaffHTML(r) {
  var f = leadFind(S, r.k, r.team, r.pid); if (!f) return '';
  var kind = r.k, p = leadPerson(S, f.p, kind, f.t), t = f.t, col = t ? t.color : '#7d8799', rt = leadR(kind, p), ri = Math.round(leadRating(kind, p.skill)), first = p.name.split(' ')[0];
  var role = kind === 'td' ? 'Technical director' : 'Team principal', status = t ? 'F1 ' + role.toLowerCase() : 'Free agent' + (p.fired ? ' · let go in S' + p.fired : '');
  var hero = '<section class="pd-driver-hero"><div class="pd-helmet lp-hero-av">' + leadAvatarSVG(p, kind, col, 138) + '</div><div class="pd-identity"><small class="pd-eyebrow">' + esc(status) + '</small><h2>' + esc(p.name) + '</h2><p>' + flagE(p.nat) + ' ' + esc(natName(p.nat)) + ' <span>· Age ' + p.age + '</span></p>' + (t ? '<button class="pd-team-link" ' + pdTeamLink(t, leagueOf(S)) + '>' + esc(t.name) + ' ↗</button>' : '<span class="lp-free">Available to hire</span>') + '</div><div class="pd-rating"><b>' + rt + '</b><small>RATING</small></div></section>';
  var phase = leadPhase(p), bio = first + ' is a ' + p.age + '-year-old ' + role.toLowerCase() + ' from ' + natName(p.nat) + '. ' +
    (phase === 'Rising talent' ? 'Still improving; the best years should come around age ' + p.peak + '. ' : phase === 'Veteran' ? 'Past the peak years now: experience counts for more than new ideas. ' : 'At the height of a career. ') +
    (p.exd ? 'A former F1 driver: ' + p.exd.st + ' starts, ' + p.exd.w + ' wins' + (p.exd.ti ? ', ' + p.exd.ti + ' world title' + (p.exd.ti === 1 ? '' : 's') : '') + (p.exd.tm ? ', last raced for ' + p.exd.tm : '') + '. ' : '') + (kind === 'tp' && typeof tpsOn === 'function' && tpsOn(S, tpsYear(S)) ? 'A ' + TPS_NAME[tpsStyle(p)].toLowerCase() + ': ' + TPS_WHAT[tpsStyle(p)] + '. ' : '') + (kind === 'tp' ? (p.amb >= 2 ? 'Bold: sets high targets and pushes development hard.' : p.amb <= 0 ? 'Cautious: protects the budget and the team’s position.' : 'Balanced: steady targets and steady spending.') : ((p.over || 0) >= 2 ? 'Has been overruled ' + p.over + ' times recently and may not stay quiet.' : 'Leads the factory and advises the principal on each upgrade.'));
  var tags = '<div class="pd-tags"><span>' + phase + '</span>' + (kind === 'tp' ? '<span>' + tpStyle(p.amb) + ' approach</span>' : '<span>Factory leader</span>') + '<span>Loyalty ' + (p.loy >= 0.66 ? 'high' : p.loy <= 0.33 ? 'low' : 'normal') + '</span>' + (phase === 'Rising talent' ? '<span>Potential ' + leadStars(p) + '</span>' : '') + '</div>';
  var overview = pdPanel(role, 'Meet ' + first, '<p>' + esc(bio) + '</p>' + tags + pdStats([['Seasons', leadSeasons(p)], ['Teams', leadTeams(p)], ['Rating', rt]]));
  if (kind === 'td') overview += pdPanel('In the factory', 'Upgrade odds', pdStats([['Big hit', Math.round(leadLerp(LEAD.hit, ri) * 100) + '%'], ['Miss', Math.round(leadLerp(LEAD.miss, ri) * 100) + '%'], ['Failures', 'x' + leadLerp(LEAD.failTD, ri).toFixed(2)]]) + '<p class="pd-note">Chances for each package, never a certainty. A big hit adds about ' + Math.round((LEAD.hitMul - 1) * 100) + '% to the gain; a miss keeps only ' + Math.round(LEAD.missMul * 100) + '%.</p>');
  else overview += pdPanel('On the pit wall', 'Judgement', pdStats([['Right calls', t && t.dev.tdp ? Math.round(leadOdds(S, t).right * 100) + '%' : '—'], ['Driver eye', '±' + leadLerp(LEAD.eyeOvr, ri).toFixed(1) + ' OVR'], ['Budget', '±' + Math.round(leadLerp(LEAD.budErr, ri) * 100) + '%']]) + '<p class="pd-note">How often the principal picks the right part, how far off a driver’s real level the principal can be, and how far the budget can miss.</p>');
  var rh = (p.rh || []).slice(-8), vals = rh.map(function (x) { return typeof staffShow === 'function' ? staffShow(x.r) : x.r; }).concat([rt]);
  if (typeof exTPCareerHTML === 'function') overview += exTPCareerHTML(p);
  if (vals.length > 1) overview += pdPanel('Development', 'Rating over time', '<div style="--tc:' + col + '">' + rateSpark(vals, rh) + '</div>', 'pd-span');
  var hist = (p.hist || []).reduce(function (a, h) { var l = a[a.length - 1]; if (l && l.t === h.t && l.e != null && l.e === h.s - 1) { a[a.length - 1] = Object.assign({}, l, { e: h.e, pay: h.pay }); if (h.e == null) delete a[a.length - 1].e; } else a.push(h); return a; }, []).reverse(), career = pdPanel('Career record', 'Every move', pdStats([['Seasons', leadSeasons(p)], ['Teams', leadTeams(p)], ['Peak rating', Math.max.apply(null, vals)]]), 'pd-span');
  career += pdPanel('Season archive', 'Where ' + esc(first) + ' worked', hist.length ? '<div class="pd-scroll"><table class="t"><thead><tr><th>Seasons</th><th>Team</th><th>Rating</th><th>Pay</th></tr></thead><tbody>' + hist.map(function (h) { var tt = S.teams[h.t]; return '<tr><td>S' + h.s + (h.e == null ? '–now' : h.e !== h.s ? '–S' + h.e : '') + '</td><td><span class="lp-dot" style="background:' + (tt ? tt.color : '#999') + '"></span>' + esc(tt ? tt.name : 'Team') + '</td><td>' + (typeof staffShow === 'function' ? staffShow(h.r) : Math.round(h.r)) + '</td><td>' + (h.pay != null ? payTxt(h.pay) : '—') + '</td></tr>'; }).join('') + '</tbody></table></div>' : pdEmpty('No F1 job yet. A new name in the paddock.'), 'pd-span');
  var contract = t && p.con ? pdPanel('Contract', 'With ' + esc(t.name), pdStats([['Until', 'S' + p.con.end], ['Per year', payTxt(p.con.pay)], ['Years left', Math.max(0, p.con.end - S.season + 1)]]) + '<p class="pd-note">' + (kind === 'td' ? 'The principal can let a director go early; the team pays half of what is left on the contract.' : 'The team can sack a principal who misses the board target by four places or more; half of the rest of the contract is paid.') + '</p>', 'pd-span')
    : pdPanel('Contract', 'Free to sign', pdStats([['Asking', payTxt(leadAsk(ri))], ['Status', 'Available'], ['Winters out', p.idle || 0]]) + '<p class="pd-note">Teams look at the pool every winter. Those who stay out too long, or reach retirement age, leave the sport.</p>', 'pd-span');
  var tabs = [['overview', 'Overview'], ['career', 'Career'], ['contract', 'Contract']], body = PD42.tab === 'career' ? career : PD42.tab === 'contract' ? contract : overview;
  return pdFrame(r, tabs, hero, '<div class="pd-grid">' + body + '</div>', col);
}
if (typeof A !== 'undefined') {
  A['pd-staff'] = function (x) { var v = String(x.v).split(':'); pdOpen(v[1] === 't' ? leadRoute(v[0], +v[2], null) : leadRoute(v[0], null, +v[2]), true); };
  A['sprof'] = function (x) { var v = String(x.v).split(':'); A['pd-staff']({ v: v[1] === 'p' ? x.v : v[0] + ':t:' + v[1] }); };
}
/* every principal and director, employed and free, as Paddock cards */
function leadStaffList(S) {
  var L = [];
  S.teams.forEach(function (t) { if (t.dev.tp) L.push({ k: 'tp', p: leadPerson(S, t.dev.tp, 'tp', t), t: t }); if (t.dev.tdp) L.push({ k: 'td', p: leadPerson(S, t.dev.tdp, 'td', t), t: t }); });
  if (S.lead && S.lead.pool) ['td', 'tp'].forEach(function (k) { S.lead.pool[k].forEach(function (p) { L.push({ k: k, p: leadPerson(S, p, k, null), t: null }); }); });
  return L;
}
function leadStaffCards(o) {
  var q = o.query.trim().toLowerCase(), ts = teamStandings(S);
  var list = leadStaffList(S).filter(function (x) { return [x.p.name, x.t ? x.t.name + ' ' + x.t.short : 'free agent', natName(x.p.nat), x.k === 'td' ? 'technical director' : 'team principal'].join(' ').toLowerCase().indexOf(q) >= 0; });
  list.sort(function (a, b) { if (o.sort === 'name') return a.p.name.localeCompare(b.p.name); if (o.sort === 'age') return a.p.age - b.p.age; if (o.sort === 'rating') return b.p.skill - a.p.skill || 0; var ra = a.t ? ts.indexOf(a.t) : 99, rb = b.t ? ts.indexOf(b.t) : 99; return ra - rb || (a.k === 'tp' ? -1 : 1) || leadR(b.k, b.p) - leadR(a.k, a.p); });
  var free = list.filter(function (x) { return !x.t; }).length;
  return '<p class="pw-count" role="status">' + list.length + ' people · ' + free + ' free agent' + (free === 1 ? '' : 's') + (q ? ' matching “' + esc(o.query) + '”' : '') + '</p><div class="pw-grid">' + (list.length ? list.map(function (x) {
    var col = x.t ? x.t.color : '#7d8799', rt = leadR(x.k, x.p);
    return '<button class="pw-driver lp-card' + (x.t ? '' : ' is-free') + '" ' + leadLink(x.k, x.t, x.p) + ' style="--tc:' + col + '"><span class="pw-card-top"><span>' + esc(x.t ? x.t.short : 'FREE AGENT') + '</span><b>' + (x.k === 'td' ? 'TECH DIRECTOR' : 'PRINCIPAL') + '</b></span><span class="pw-driver-art">' + leadAvatarSVG(x.p, x.k, col, 104) + '<span class="pw-ovr"><b>' + rt + '</b><small>RTG</small></span></span><span class="pw-name">' + esc(x.p.name) + '</span><span class="pw-sub">' + flagE(x.p.nat) + ' ' + esc(natName(x.p.nat)) + ' · Age ' + x.p.age + ' · ' + leadPhase(x.p) + '</span><span class="pw-card-stats"><span><b>' + leadSeasons(x.p) + '</b> SEASONS</span><span>' + (x.t && x.p.con ? '<b>S' + x.p.con.end + '</b> CONTRACT' : '<b>' + payTxt(leadAsk(Math.round(leadRating(x.k, x.p.skill)))) + '</b> ASKING') + '</span><span>PROFILE ↗</span></span></button>';
  }).join('') : pdEmpty('No matches. Try another name, nationality or team.')) + '</div>';
}
function leadStaffTab(o) { return typeof leadOn === 'function' && leadOn(S) && o.league === leagueOf(S) && S.teams[0] && !S.teams[0].spec; }
/* winter recap: the best free agents as small cards */
function leadFreeAgentsHTML(S) {
  if (!leadOn(S, S.season + 1) || !S.lead || !S.lead.pool) return '';
  var out = '';
  [['td', 'Free technical directors'], ['tp', 'Free principals']].forEach(function (k) {
    var L = (S.lead.pool[k[0]] || []).slice().sort(function (a, b) { return b.skill - a.skill; }).slice(0, 5); if (!L.length) return;
    out += '<h5>' + k[1] + '</h5><div class="lp-fa-list">' + L.map(function (p) { var rt = leadR(k[0], p); return '<button class="lp-fa" ' + leadLink(k[0], null, p) + '>' + leadAvatarSVG(p, k[0], '#7d8799', 44) + '<span><b>' + esc(p.name) + '</b><em>' + flagE(p.nat) + ' Age ' + p.age + ' · ' + leadPhase(p) + ' · asks ' + payTxt(leadAsk(Math.round(leadRating(k[0], p.skill)))) + '</em></span><strong>' + rt + '<small>RTG</small></strong></button>'; }).join('') + '</div>';
  });
  return out;
}

function leadMarket(S, N, ord) {
  var n = S.teams.length, st = S.mkt && S.mkt.staff ? S.mkt.staff : (S.mkt.staff = []);
  var rankP = {}; S.teams.slice().sort(function (a, b) { return teamPower(b) - teamPower(a); }).forEach(function (t, i) { rankP[t.id] = i + 1; });
  var used = {}; S.teams.forEach(function (t) { used[t.dev.tdp && t.dev.tdp.name] = 1; used[t.dev.tp && t.dev.tp.name] = 1; });
  /* people: records filled in, the pool of free agents ages one winter (some retire), a first pool is built for old saves */
  var pool = leadPool(S), firedTP = {};
  S.teams.forEach(function (t) { leadPerson(S, t.dev.tdp, 'td', t); leadPerson(S, t.dev.tp, 'tp', t); });
  ['td', 'tp'].forEach(function (kind) {
    pool[kind] = pool[kind].filter(function (q) {
      q.age++; q.idle = (q.idle || 0) + 1; var r = leadAgeP(q, kind, N);
      var out = (q.age >= LEADP.retire[kind] && rnd() < 0.5) || (q.idle >= LEADP.idleQuit && r < 45);
      if (out) { q.status = 'retired'; pool.ret.push({ n: q.name, k: kind, nat: q.nat, age: q.age, s: N, r: Math.round(r), h: (q.hist || []).map(function (x) { return [x.s, x.e == null ? N - 1 : x.e, x.t]; }) }); }   /* h (2.64): the job record, kept for the Hall of Fame */
      return !out;
    });
    pool[kind].forEach(function (q) { used[q.name] = 1; });
  });
  if (pool.ret.length > 60) pool.ret = pool.ret.slice(-60);
  if (pool.fresh) { pool.fresh = false; for (var q0 = 0; q0 < 8; q0++) pool.td.push(leadNewPerson(S, 'td', used, true)); for (var q1 = 0; q1 < 6; q1++) pool.tp.push(leadNewPerson(S, 'tp', used, true)); }
  var leave = function (p, kind, t, why) { p.status = 'retired'; pool.ret.push({ n: p.name, k: kind, nat: p.nat, age: p.age, s: N, r: leadRating(kind, p.skill), t: t.id, why: why, h: (p.hist || []).map(function (x) { return [x.s, x.e == null ? N - 1 : x.e, x.t]; }) }); var h = p.hist && p.hist[p.hist.length - 1]; if (h && h.e == null) h.e = N - 1; };
  /* directors: rating follows the age curve, the oldest retire, a director who was overruled too often may walk out */
  var tdPool = pool.td.map(function (q) { return { p: q, from: -1 }; }), tdOpen = {}; pool.td = [];
  S.teams.forEach(function (t) {
    var p = t.dev.tdp; if (!p) return;
    p.skill = t.dev.td; var r = leadAgeP(p, 'td', N); t.dev.td = p.skill;
    if (p.loy == null) p.loy = rnd();
    if (p.keepS === N) return;   /* 3.11: he has just signed a new deal with the player (tdk229.js) */
    var quits = (p.over || 0) >= LEAD.quitOver && r >= 55 && rnd() < 0.5, retires = p.age >= LEADP.retire.td && rnd() < 0.5;
    if (retires) { leave(p, 'td', t, 'retires'); p.con = Object.assign({}, p.con || {}, { end: N - 1 }); tdOpen[t.id] = 1; st.push({ k: 'tdout', n: p.name, t: t.id, why: 'retires' }); return; }
    if (quits) { leadRelease(S, p, N, false); p.con = Object.assign({}, p.con || {}, { end: N - 1 }); tdPool.push({ p: p, from: t.id }); tdOpen[t.id] = 1; st.push({ k: 'tdout', n: p.name, t: t.id, why: 'overruled' }); pushNews(S, { k: 'garage', kick: 'GARAGE', t: t.id, s: N, r: 0, head: p.name + ' leaves ' + t.name, sub: 'The technical director has had enough of being overruled and walks out. The seat is open on the market.' }); p.over = 0; return; }
    p.over = 0;
    if (p.con && p.con.end < N) { leadRelease(S, p, N, false); tdPool.push({ p: p, from: t.id }); tdOpen[t.id] = 1; }
  });
  /* a principal who thinks a free agent is clearly better than his director can let him go (pays half the rest of the contract) */
  var nFire = 0;
  shuffle(S.teams.slice()).forEach(function (t) {
    var p = t.dev.tdp; if (nFire >= LEADP.maxFire || !p || tdOpen[t.id] || !t.dev.tp || !p.con || p.con.end < N || p.keepS === N || !t.fin) return;
    var sd = LEAD.judgeRating * leadOdds(S, t).sTP, cur = leadRating('td', p.skill) + gauss() * sd, best = null, bv = -1, fee = Math.round(LEADP.fireShare * p.con.pay * (p.con.end - N + 1) * 10) / 10;
    tdPool.forEach(function (c) { if (c.from !== -1) return; var v = leadRating('td', c.p.skill) + gauss() * sd; if (v > bv) { bv = v; best = c; } });
    if (!best || bv < cur + (typeof tpdFireGap === 'function' ? tpdFireGap(S, t) : LEADP.fireGap) || t.fin.cash < fee * 2 || rnd() >= 0.5) return;
    nFire++; t.fin.cash -= fee; leadRelease(S, p, N, true); tdPool.push({ p: p, from: t.id }); tdOpen[t.id] = 1; st.push({ k: 'tdfire', n: p.name, t: t.id, fee: fee });
    pushNews(S, { k: 'garage', kick: 'GARAGE', t: t.id, s: N, r: 0, head: t.name + ' let technical director ' + p.name + ' go', sub: 'The principal wants a stronger technical director. The contract is paid off for about $' + fee + 'M.' });
  });
  /* one poaching attempt per winter at most: a stronger director is bought out of his contract by a team that scores better with him */
  if (rnd() < LEAD.poach) {
    var buyers = S.teams.filter(function (t) { return t.dev.tdp && !tdOpen[t.id] && leadRating('td', t.dev.td) < 50 && leadRoom(S, t, 'td') > 5; }); buyers = typeof pplHunterOrder === 'function' ? pplHunterOrder(S, buyers) : buyers.sort(function (a, b) { return b.prestige - a.prestige; });   /* 2.17: the principal hunts (people105.js) */
    var b = buyers[0], target = null;
    if (b) S.teams.forEach(function (t) { var p = t.dev.tdp; if (!p || t.id === b.id || tdOpen[t.id] || !p.con || p.con.end < N + 1 || p.keepS === N) return; if (leadRating('td', t.dev.td) >= leadRating('td', b.dev.td) + 20 && (!target || t.dev.td > target.dev.td)) target = t; });
    if (b && target) {
      var tp0 = target.dev.tdp, c0 = { p: tp0, from: target.id }, ask = leadAsk(leadRating('td', target.dev.td)), offer = Math.min(ask * (typeof tpdPrem === 'function' ? tpdPrem(S, b, 'td') : 1.1), leadRoom(S, b, 'td'));
      var sB = leadScore(S, b, { p: tp0, from: -1 }, offer, ask, rankP[b.id], n, N), sT = leadScore(S, target, c0, tp0.con.pay, ask, rankP[target.id], n, N);
      if (sB > sT + 0.25 && offer >= ask * 0.8) {
        var fee = Math.round(0.8 * tp0.con.pay * (tp0.con.end - N + 1) * 10) / 10, old = b.dev.tdp;
        if (b.fin) b.fin.cash -= fee; if (target.fin) target.fin.cash += fee;
        target.dev.tdp = null; tdOpen[target.id] = 1;
        b.dev.tdp = tp0; b.dev.td = clamp(tp0.skill, LEAD.rng.td[0], LEAD.rng.td[1]); tp0.con = Object.assign({}, tp0.con, { pay: Math.round(offer * 10) / 10 });
        if (old) { old.con = Object.assign({}, old.con || {}, { end: N - 1 }); tdPool.push({ p: old, from: b.id }); tdOpen[b.id] = 1; }
        st.push({ k: 'tdpoach', n: tp0.name, f: target.id, t: b.id, fee: fee });
        pushNews(S, { k: 'garage', kick: 'GARAGE', t: b.id, s: N, r: 0, head: b.name + ' buy out ' + tp0.name + ' from ' + target.name, sub: 'A buy-out fee of about $' + fee + 'M changes hands. ' + target.short + ' now have a vacancy for the technical director.' });
      }
    }
  }
  var vac = Object.keys(tdOpen).length;
  while (tdPool.length < Math.max(LEADP.pool.td, vac + 3)) tdPool.push({ p: leadNewPerson(S, 'td', used, false), from: -1 });
  leadFill(S, N, 'td', tdPool, tdOpen, rankP).forEach(function (a) {
    var p = a.c.p, old = a.t.dev.tdp, len = 2 + Math.floor(rnd() * (leadRating('td', p.skill) >= 70 ? 2 : 3));
    p.con = { len: len, end: N + len - 1, pay: a.pay }; a.t.dev.tdp = p; a.t.dev.td = clamp(p.skill, LEAD.rng.td[0], LEAD.rng.td[1]); leadHire(S, p, a.t, N, 'td');
    st.push(a.c.from === a.t.id ? { k: 'tdre', n: p.name, t: a.t.id } : { k: 'td', n: p.name, f: a.c.from, t: a.t.id, old: old ? old.name : '' });
  });
  tdPool.forEach(function (c) { if (!c.done && c.p.status !== 'retired') { c.p.status = 'free'; pool.td.push(c.p); } });
  /* principals: most are re-signed, some are released, newcomers join the pool; everyone chooses the best offer */
  var tpPool = pool.tp.map(function (q) { return { p: q, from: q.exTeam != null ? q.exTeam : -1 }; }), tpOpen = {}; pool.tp = [];   /* a former driver likes his old team (2.7.0) */
  S.teams.forEach(function (t) {
    var p = t.dev.tp; if (!p || !p.con) return; p.team = t.id; leadAgeP(p, 'tp', N);
    if (p.age >= LEADP.retire.tp && rnd() < 0.5) { leave(p, 'tp', t, 'retires'); p.con = Object.assign({}, p.con, { end: N - 1 }); tpOpen[t.id] = 1; st.push({ k: 'tpout', n: p.name, t: t.id, why: 'retires' }); return; }
    if (p._fire) {
      var fee = t.fin ? Math.round(LEADP.fireShare * p.con.pay * Math.max(0, p.con.end - N + 1) * 10) / 10 : 0; delete p._fire; if (t.fin) t.fin.cash -= fee;
      leadRelease(S, p, N, true); tpPool.push({ p: p, from: t.id }); tpOpen[t.id] = 1; firedTP[t.id] = p.name; st.push({ k: 'tpfire', n: p.name, t: t.id, fee: fee }); return;
    }
    if (p.con.end >= N) return;
    if (rnd() < LEAD.keepTP * (typeof tpsKeep === 'function' ? tpsKeep(S, t, p, N) : 1)) {   /* 2.19: a principal who no longer fits the team's need is kept less often (tps111.js) */ p.con = staffCon(S, p.skill, false); p.con.end = N + p.con.len - 1; st.push({ k: 'tpre', n: p.name, t: t.id }); }
    else { leadRelease(S, p, N, false); tpPool.push({ p: p, from: t.id }); tpOpen[t.id] = 1; }
  });
  var vacT = Object.keys(tpOpen).length;
  while (tpPool.length < Math.max(LEADP.pool.tp, vacT + 3)) tpPool.push({ p: leadNewPerson(S, 'tp', used, false), from: -1 });
  leadFill(S, N, 'tp', tpPool, tpOpen, rankP).forEach(function (a) {
    var p = a.c.p, old = a.t.dev.tp; p.con = staffCon(S, p.skill, false); p.con.end = N + p.con.len - 1; a.t.dev.tp = p; leadHire(S, p, a.t, N, 'tp');
    if (firedTP[a.t.id]) pushNews(S, { k: 'garage', kick: 'GARAGE', t: a.t.id, s: N, r: 0, head: a.t.name + ' appoint ' + p.name + ' as team principal', sub: p.name + ' replaces ' + firedTP[a.t.id] + '.' + (typeof tpsNewsLine === 'function' ? tpsNewsLine(S, a.t, p, N) : '') });
    st.push(old === p ? { k: 'tpre', n: p.name, t: a.t.id } : { k: 'tp', n: p.name, f: a.c.from === a.t.id ? -1 : a.c.from,   /* 2.19.1: a newcomer who once drove for the team is not a re-signing */ t: a.t.id, old: old ? old.name : '', sty: typeof tpsOn === 'function' && tpsOn(S, N) ? tpsStyle(p) : null, need: typeof tpsOn === 'function' && tpsOn(S, N) ? tpsNeed(S, a.t, N) : null });
  });
  tpPool.forEach(function (c) { if (!c.done && c.p.status !== 'retired') { c.p.status = 'free'; pool.tp.push(c.p); } });
  ['td', 'tp'].forEach(function (kind) { if (pool[kind].length > LEADP.pool[kind] + 4) { pool[kind].sort(function (a, b) { return b.skill - a.skill; }); pool[kind].slice(LEADP.pool[kind] + 4).forEach(function (q) { q.status = 'retired'; pool.ret.push({ n: q.name, k: kind, nat: q.nat, age: q.age, s: N, r: leadRating(kind, q.skill) }); }); pool[kind] = pool[kind].slice(0, LEADP.pool[kind] + 4); } });
  if (typeof setTargets === 'function') setTargets(S);
}

/* Should the principal shelve this season's project (stop developing the old car)? Two reasons: the season is lost, or new rules arrive next year.
   A good principal makes the right call; a weak one often does not, and sometimes shelves for no reason. */
function leadShelve(S, t, ranks, round, last) {
  if (last || t.dev.banked) return false;
  var behind = round >= seasonMilestone(S, 7) && ranks[t.id] - t.dev.target >= 3;
  var rulesNext = typeof leadRulesNext === 'function' && leadRulesNext(S) && round >= seasonMilestone(S, 5);
  if (rulesNext && !t.dev.regDecided) { t.dev.regDecided = true; t.dev.regReady = rnd() < leadLerp(LEAD.regAlert, (typeof tpsR === 'function' ? tpsR(t, 'b') : leadTPRating(t))); if (t.dev.regReady) return true; }
  if (behind) return leadCall(LEAD.stopRight, t);
  /* a weak principal sometimes pulls the plug when he should not */
  return round >= seasonMilestone(S, 7) && rnd() < leadLerp(LEAD.stopFalse, (typeof tpsR === 'function' ? tpsR(t, 'r') : leadTPRating(t))) * 0.05;
}
/* new rules next season, either a major or a minor change */
function leadRulesNext(S) { return S.regYear === S.season + 1 || (S.mode === 'pro' && S.regMinor === S.season + 1); }

/* the payroll this principal is prepared to carry, relative to the usual limit: weak ones drift above it */
function leadCapMul(t, N, tr) { return 1 + leadLerp(LEAD.capBias, tr) + leadLerp(LEAD.capSd, tr) * hgauss(t.id + '|cap|' + N); }

/* Pro market: how the principal sees a driver (error in OVR points, same for a given team and driver every time) and what he pays him */
function leadEye(g, t, d) { return leadOn(g, g.season + 1) && t.dev && t.dev.tp ? leadLerp(LEAD.eyeOvr, tpsR(t, 'r', g)) * hgauss(t.id + '|' + (d.uid || d.name) + '|' + g.season) : 0; }
function leadPayMul(g, t) { return leadOn(g, g.season + 1) && t.dev && t.dev.tp ? leadLerp(LEAD.payMul, tpsR(t, 'r', g)) : 1; }

/* Economy: prize money and sponsor bonuses paid after each round, on the standings as they are. Called once per round from devInSeason. */
function leadIncome(S, round) {
  var rounds = seasonRounds(S), rk = devRank(S);
  S.teams.forEach(function (t) {
    var f = t.fin; if (!f) return;
    var prize = LEAD.prizeIn * FIN.prize[rk[t.id] - 1] / rounds, dp = t.pts - (t.dev.ptsSeen || 0), spon = typeof spxOn === 'function' && spxOn(S) ? 0 : LEAD.sponPoint * Math.max(0, dp);   /* with team sponsors the bonus comes per podium and win instead */
    t.dev.ptsSeen = t.pts;
    f.cash += prize + spon; f.paidPz = (f.paidPz || 0) + prize; f.paidSp = (f.paidSp || 0) + spon;
  });
}
/* winter package size: smaller than before; a good principal gets it about right and builds more when new rules are coming */
function leadWinterSize(S, t) {
  var tr = (typeof tpsR === 'function' ? tpsR(t, 'b') : leadTPRating(t)), err = leadLerp(LEAD.winterErr, tr) * hgauss(t.id + '|win|' + S.season), mul = 1 + err;
  if (leadRulesNext(S) && t.dev.regReady) mul *= 1.3;
  return LEAD.winterSize * clamp(mul, 0.6, 1.6);
}

/* ---------- Driver budget (separate from the R&D fund) ---------- */
function leadDriverRef(S) { var tot = 0, n = 0; S.teams.forEach(function (t) { if (t.fin && typeof teamPayroll === 'function') { tot += teamPayroll(S, t).dr; n++; } }); return n ? tot / n : 30; }
function leadPlan(g, t) {
  var cash = t.fin ? t.fin.cash : 0, rk = 1 + g.teams.filter(function (o) { return teamPower(o) > teamPower(t); }).length, amb = t.dev && t.dev.tp ? t.dev.tp.amb : 1;
  return cash < -5 ? 'cut' : rk <= 4 || (rk <= 7 && amb >= 2) ? 'win' : rk >= 8 ? 'rebuild' : 'build';
}
/* what the principal is willing to spend on his two drivers next season */
function leadDriverBudget(g, t) {
  var rev = t.fin && t.fin.rev ? t.fin.rev : 140, share = LEAD.budShare[leadPlan(g, t)] || 0.26, tr = tpsR(t, 'b', g);
  return rev * share * clamp(1 + leadLerp(LEAD.budErr, tr) * hgauss(t.id + '|bud|' + g.season), 0.6, 1.4);
}
function leadFbPay(g, t, d) { return leadOn(g, g.season + 1) && t && t.dev && t.dev.tp ? 1 + Math.max(0, (Number.isFinite(d.fb) ? d.fb : 70) - 70) * LEAD.payFb * tpsR(t, 'r', g) / 100 : 1; }
function leadFit(g, t, d) { return leadOn(g, g.season + 1) && t.dev && t.dev.tp ? LEAD.fitFb * tpsR(t, 'r', g) / 100 * ((Number.isFinite(d.fb) ? d.fb : 70) - 70) : 0; }
/* the best candidate he can afford inside the budget (pool is already sorted best first); null when none fits */
function leadPickAffordable(g, t, pool, here) {
  if (!leadOn(g, g.season + 1) || !t.dev || !t.dev.tp) return null;
  var budget = leadDriverBudget(g, t), spent = here.reduce(function (a, d) { return a + (d.con && Number.isFinite(d.con.pay) ? d.con.pay : payFor(ovr(d), 0.75)); }, 0);
  for (var i = 0; i < pool.length; i++) { var d = pool[i], pay = Math.max(0, payFor(ovr(d), 0.75) * leadPayMul(g, t) * leadFbPay(g, t, d) - (typeof spxOn === 'function' && spxOn(g) ? spxBack(g, d) : 0)); if (spent + pay <= budget) { pool.splice(i, 1); return d; } }
  return null;
}
