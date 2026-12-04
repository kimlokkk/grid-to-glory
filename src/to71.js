'use strict';
/* ===== Team orders with a reason (2.7.7) =====
   Before a race each team works out what is at stake (standings before the race), then may order its two cars when they run together:
   - title: late in the season one driver can still win the drivers' title and the other cannot: the contender gets priority;
   - place: late in the season (title decided or out of reach) a driver fights for a top-5 place in the drivers' standings: priority;
   - team: the constructors' fight is close: a faster teammate behind (better pace or fresher tyres) is let through to attack the car ahead,
     and gets 3 laps; if he has not passed it, the places are swapped back. Late in the race, with no faster car, "hold position";
   - lead: no stakes: the lead driver by rating (the old rule, rarer).
   A driver who has the title already is not favoured. Two contenders in the same team race each other.
   Every team does it (AI teams obey), with a radio line, the race log and the Story pack. Your H2H and STS stay protected as before.
   Same gate as Form for everyone (S.foc). */
var TO = { need: 70, paceSwap: 0.25, holdWin: 0.25, win: 0.4, last: 2, gap: 0.05, back: 3, holdFrom: 0.7, leadFrom: 0.3, teamGap: 20, placeGap: 15, placeTop: 5 };
function toStakes(S, tid) {
  var mates = S.drivers.filter(function (d) { return d.team === tid; }); if (mates.length < 2) return { mode: 'none' };
  var n = seasonRounds(S), left = n - S.round, ds = driverStandings(S), ts = teamStandings(S), lead = ds[0], maxD = (typeof CL !== 'undefined' ? CL.drv : 26) * left;
  var decided = S.clinch && S.clinch.s === S.season && S.clinch.d;
  if (!decided && S.round >= n * 0.6) {
    var cont = mates.filter(function (d) { return d === lead ? !!ds[1] : (lead.pts - d.pts <= maxD * 0.6 && ds.indexOf(d) <= 2); });
    if (cont.length === 1) return { mode: 'title', fav: cont[0], gap: lead === cont[0] ? 0 : lead.pts - cont[0].pts, left: left };
    if (cont.length === 2) return { mode: 'free' };   /* two contenders: they race */
  }
  if (S.round >= n * 0.75) {
    var champ = decided ? S.drivers.filter(function (d) { return d.name === S.clinch.d.n; })[0] : null;
    var pb = mates.filter(function (d) { return d !== champ; }).map(function (d) { var i = ds.indexOf(d), nb = [ds[i - 1], ds[i + 1]].filter(function (x) { return x && x.team !== tid; }); return { d: d, i: i, gap: nb.length ? Math.min.apply(null, nb.map(function (x) { return Math.abs(x.pts - d.pts); })) : 999 }; })
      .filter(function (x) { return x.i > 0 && x.i < TO.placeTop && x.gap <= TO.placeGap; }).sort(function (a, b) { return a.i - b.i; })[0];
    if (pb) return { mode: 'place', fav: pb.d, place: pb.i + 1 };
  }
  var ti = -1; ts.forEach(function (t, i) { if (t.id === tid) ti = i; });
  var near = [ts[ti - 1], ts[ti + 1]].filter(Boolean), cg = near.length ? Math.min.apply(null, near.map(function (t) { return Math.abs(t.pts - ts[ti].pts); })) : 999;
  var settled = ti === 0 && S.clinch && S.clinch.s === S.season && S.clinch.c;
  if (S.round >= n * 0.4 && cg <= TO.teamGap && !settled) return { mode: 'team', pos: ti + 1 };
  return { mode: 'lead' };
}
function toStakesText(st, d) {
  if (!st) return '';
  return st.mode === 'title' ? (st.gap ? 'fighting for the title, ' + st.gap + ' pts behind with ' + st.left + ' races left' : 'leading the championship') : st.mode === 'place' ? 'fighting for P' + st.place + ' in the championship' : st.mode === 'team' ? 'constructors\' points' : 'the lead driver';
}
function toCarAhead(R, f) { var best = null; R.cars.forEach(function (c) { if (c !== f && !c.dnf && !c.fin && c.s > f.s && (!best || c.s < best.s)) best = c; }); return best; }
/* the race: stakes per team once, then each pair checked at most once a lap */
function toRaceInit(S, R) {
  if (R.toInit) return; R.toInit = true; R.toSt = {}; R.toDone = {}; R.toSeen = {}; R.toBack = []; R.toHold = {};
  S.teams.forEach(function (t) { R.toSt[t.id] = toStakes(S, t.id); });
}
function toLog(R, f, g, why, need) { R.log.push({ t: R.t, lap: g.lap, k: 'teamorder', b: f.di, a: g.di, why: why, need: need, tags: ['team'] }); }
function toSay(R, t, k) { if (typeof RUN !== 'undefined' && RUN && RUN.R === R && typeof radio === 'function') radio(R, t, k || 'i', 1); }
/* g lets f through (f behind g) */
function toDoSwap(S, R, f, g, why, back, need) {
  toSwap(g, f); R.toDone[f.team] = 1; toLog(R, f, g, why, need);
  if (back) { var ah = toCarAhead(R, f); R.toBack.push({ f: f, g: g, due: f.lap + TO.back, ah: ah ? ah.di : null }); }
}
function toPairs(R) { var by = {}; R.cars.forEach(function (c) { if (c.fin || c.dnf || c.hold > 0) return; (by[c.team] = by[c.team] || []).push(c); }); return by; }
function toTick(S, R) {
  if (!R.toInit) toRaceInit(S, R);
  toPendCheck(S, R);
  /* swap back after 3 laps when the attack did not work */
  R.toBack = R.toBack.filter(function (b) {
    if (b.f.dnf || b.g.dnf || b.f.fin || b.g.fin) return false; if (b.f.lap < b.due) return true;
    var ah = b.ah != null ? R.cars.filter(function (c) { return c.di === b.ah; })[0] : null, passed = !ah || ah.dnf || b.f.s > ah.s;
    if (!passed && b.g.s < b.f.s && b.f.s - b.g.s < TO.gap * 2 && raceOrderPos(R, b.g) === raceOrderPos(R, b.f) + 1) { toSwap(b.f, b.g); toLog(R, b.g, b.f, 'swap back'); toSay(R, (b.g.isP ? 'Places swapped back: ' : 'Team swap back: ') + b.f.d.code + ' could not get past, ' + b.g.d.code + ' has the place again.', b.g.isP ? 'me' : 'i'); }
    return false;
  });
  var pairs = toPairs(R), L = R.L;
  Object.keys(pairs).forEach(function (tid) {
    var P = pairs[tid]; if (P.length !== 2 || R.toDone[tid]) return;
    var a = P[0].s > P[1].s ? P[0] : P[1], b = a === P[0] ? P[1] : P[0], st = R.toSt[tid]; if (!st || st.mode === 'none' || st.mode === 'free') return;
    if (a.lap < Math.round(L * TO.holdWin) || a.lap > L - TO.last || a.lap !== b.lap || a.s - b.s > TO.gap) return;   /* the principal watches from a quarter distance */
    if (raceOrderPos(R, a) + 1 !== raceOrderPos(R, b) || raceOrderPos(R, b) > 12) return;
    if (R.toSeen[tid] === a.lap) return; R.toClose = R.toClose || {}; var cl = R.toClose[tid]; R.toClose[tid] = { lap: a.lap, n: cl && cl.lap === R.toSeen[tid] && R.toSeen[tid] === a.lap - 1 ? cl.n + 1 : 1 }; R.toSeen[tid] = a.lap;   /* laps running nose to tail in a row */
    /* 2.7.8: no dice. Each case works out how much the order is needed (0-100%); the team gives it at 70% or more */
    var n = toNeed(S, R, a, b, st);
    if (n.need >= TO.need) { if (n.why === 'hold') toHoldOrder(S, R, a, b, n.need); else toOrder(S, R, b, a, n.why, n.why === 'team', st, n.need); }
  });
}
/* how much an order is needed: a behind b? no: b is behind a. Returns { why, need } */
function toNeed(S, R, a, b, st) {
  var sw = a.lap / R.L >= TO.win ? toSwapNeed(S, R, a, b, st) : { why: st.mode, need: 0 };
  if (sw.need >= TO.need) return sw;
  var h = toHoldNeed(S, R, a, b, st); if (h.need < TO.need) return sw;
  /* 2.7.8: race pace decides what to do with the fight. Holding a slower car in front costs the team time, so a clearly quicker
     car behind (0.25 s a lap or more) is let through instead; a little quicker makes holding less attractive. A title or
     championship-place driver in front is protected whatever the pace. */
  var adv = a.pF - b.pF, protect = (st.mode === 'title' || st.mode === 'place') && st.fav === a.d;
  if (!protect && adv >= TO.paceSwap) return { why: 'pace', need: h.need, adv: adv };
  if (!protect && adv > 0.1) { h.need = Math.round(h.need - adv * 100); if (h.need < TO.need) return sw; }
  return h;
}
/* 2.7.8: the principal gets nervous when his drivers keep fighting: avoid the contact, do not repair it.
   20% for each passing attempt between them in the last 3 laps, 8% for each lap running nose to tail (up to 5), 15% in the points,
   10% with something at stake, 10% late in the race; a cautious principal +15%, a bold one -10%. Order at 70%. */
function toHoldNeed(S, R, a, b, st) {
  if (R.toHold[a.team]) return { why: 'hold', need: 0 };
  var f = (R.toFight && R.toFight[a.team]) || { laps: [] }, recent = (f.laps || []).filter(function (l) { return l >= a.lap - 2; }).length;
  var close = R.toClose && R.toClose[a.team] ? Math.min(5, R.toClose[a.team].n) : 0, tp = S.teams[a.team] && S.teams[a.team].dev ? S.teams[a.team].dev.tp : null;
  var style = !tp ? 0 : tp.amb <= 0 ? 15 : tp.amb >= 2 ? -10 : 0, pb = raceOrderPos(R, a) + 1;
  if (!recent) return { why: 'hold', need: 0 };   /* running together without a fight is not a worry */
  return { why: 'hold', need: Math.round(Math.max(0, Math.min(100, 20 * recent + 8 * close + (pb <= 10 ? 15 : 0) + (st.mode !== 'lead' ? 10 : 0) + (a.lap / R.L >= 0.6 ? 10 : 0) + style))) };
}
function toSwapNeed(S, R, a, b, st) {
  var pa = raceOrderPos(R, a), pb = pa + 1, L = R.L, late = a.lap / L, ptsGain = (PTS[pa - 1] || 0) - (PTS[pb - 1] || 0);
  var slower = b.pF - a.pF;   /* lap time: positive = the car behind is slower */
  if ((st.mode === 'title' || st.mode === 'place') && st.fav === b.d) {
    if (ptsGain <= 0) return { why: st.mode, need: 0 };   /* no points between the two places: nothing to gain */
    var tight = st.mode === 'title' ? clamp(1 - (st.gap || 0) / Math.max(1, 26 * (st.left || 1)), 0, 1) : 0.6;
    return { why: st.mode, need: Math.round(50 + (slower <= 0.1 ? 20 : slower <= 0.3 ? 10 : 0) + 15 * clamp((late - TO.win) / (1 - TO.win), 0, 1) + 15 * tight) };
  }
  if (st.mode === 'title' || st.mode === 'place') return { why: st.mode, need: 0 };
  if (st.mode === 'team') {
    var ah = toCarAhead(R, a), /* points only go to the top 10, so the car to attack must be in it (pa <= 11) */ reach = ah && ah.team !== a.team && ah.s - a.s < 0.025,   /* the car ahead within about 2 s */ lapsLeft = L - a.lap;
    var adv = Math.max(0, a.pF - b.pF), tyre = Math.max(0, a.eff - b.eff);
    if (reach && pa <= 11 && lapsLeft >= TO.back && (adv >= 0.12 || tyre >= 5)) return { why: 'team', need: Math.round(Math.min(100, 5 + Math.min(60, adv * 100) + (pb <= 10 ? 15 : 0) + (tyre >= 8 ? 5 : 0))) };   /* pace already includes the tyres: about 0.5 s a lap quicker in the points = 70% */
    return { why: 'team', need: 0 };
  }
  if (st.mode === 'lead' && S.round >= seasonRounds(S) * TO.leadFrom) {
    var dv = ovr(b.d) - ovr(a.d), adv2 = a.pF - b.pF;
    if (dv >= 4 && adv2 >= 0.1 && pb <= 10) return { why: 'lead', need: Math.round(Math.min(100, 20 + dv * 3 + Math.min(25, adv2 * 80))) };   /* e.g. 10 OVR better and 0.3 s a lap quicker: 74%; rare by design */
  }
  return { why: st.mode, need: 0 };
}
/* f (behind) is favoured over g (ahead) */
function toOrder(S, R, f, g, why, back, st, need) {
  var who = st && st.mode === why ? toStakesText(st) : why === 'team' ? 'faster now' : why === 'pace' ? 'quicker, no point fighting' : 'lead driver';
  if (g.isP) { if (typeof toCardWhy === 'function' && typeof RUN !== 'undefined' && RUN && RUN.R === R && !RUN.fast && typeof asking === 'function' && asking()) toCardWhy(R, g, f, why, back, st, need); else { toDoSwap(S, R, f, g, why, back, need); toPlayerObeyed(S, why); } return; }
  toDoSwap(S, R, f, g, why, back, need);
  if (f.isP) { toSay(R, 'Team order: ' + g.d.name.split(' ').slice(-1)[0] + ' lets you through (' + who + ').' + (back ? ' If you cannot pass in ' + TO.back + ' laps you give it back.' : ''), 'me'); if (typeof cap === 'function') cap('Team order: positions swapped', 'sc'); if (typeof tmAdd === 'function') tmAdd(S, TM.favour); }
  else toSay(R, S.teams[f.team].short + ' team orders: ' + g.d.code + ' lets ' + f.d.code + ' through (' + who + ').', 'i');
}
function toHoldOrder(S, R, a, b, need) {
  R.toHold[a.team] = 1; R.toDone[a.team] = 1; R.log.push({ t: R.t, lap: a.lap, k: 'teamorder', b: a.di, a: b.di, why: 'hold', need: need, tags: ['team'] });
  if (a.isP || b.isP) toSay(R, 'Hold position. No racing your teammate: we need both cars home.', 'e'); else if (raceOrderPos(R, a) <= 6) toSay(R, S.teams[a.team].short + ': hold position between ' + a.d.code + ' and ' + b.d.code + '.', 'i');   /* other teams' holds outside the top 6 go to the race log only */
}
/* rewards and costs by reason, for the player */
var TOW = { pace: [1.5, 2, 0.5, -2, -3, -1], title: [2, 3, 1, -4, -5, -2], place: [2, 2, 0.8, -3, -4, -1.5], team: [1.5, 2, 0.5, -2, -3, -1], lead: [1.5, 2, 0.5, -2, -3, -1] };
function toPlayerObeyed(S, why) { var w = TOW[why] || TOW.lead, t = tmInit(S); t.yes++; tmAdd(S, w[0]); S.morale = clamp((S.morale == null ? 50 : S.morale) + w[1], 0, 100); var r = repInit(S), tid = S.drivers[S.pi].team; r.rel[tid] = clamp((r.rel[tid] || 0) + w[2], -10, 10); }
function toPlayerRefused(S, why) { var w = TOW[why] || TOW.lead, t = tmInit(S); t.no++; tmAdd(S, w[3]); S.morale = clamp((S.morale == null ? 50 : S.morale) + w[4], 0, 100); var r = repInit(S), tid = S.drivers[S.pi].team; r.rel[tid] = clamp((r.rel[tid] || 0) + w[5], -10, 10); }
function toCardWhy(R, p, mc, why, back, st, need) {
  RUN.wait = true; RUN.toMate = mc; RUN.toWhy = why; RUN.toBackOn = back; RUN.toNeed = need;
  var sn = mc.d.name.split(' ').slice(-1)[0], ah = toCarAhead(R, p), txt =
    why === 'title' ? 'He is ' + toStakesText(st) + '. The team needs every point for him.' :
    why === 'place' ? 'He is ' + toStakesText(st) + ', and the team wants it.' :
    why === 'pace' ? 'You two keep fighting and he is clearly quicker right now. Better to let him go than to lose time, or both cars.' :
    why === 'team' ? 'He is faster right now' + (ah ? ' and can attack ' + esc(ah.d.code) : '') + '. Constructors\' points matter. If he cannot pass within ' + TO.back + ' laps, you get the place back.' :
    'He is the lead driver and has the pace to attack the cars ahead.';
  var w = TOW[why] || TOW.lead;
  showModal('<div><span class="badge">Radio · Lap ' + p.lap + '</span></div><h2>Team order</h2><p>The pit wall wants you to let <b>' + esc(sn) + '</b> through. ' + txt + '</p>' + (need ? '<p class="dim" style="font-size:12.5px;margin-top:-4px">Pit wall call: ' + need + '% needed (orders go out at ' + TO.need + '%)</p>' : '') + '<div class="opts">' +
    '<button class="opt" data-act="to-yes"><div class="t">“Understood. Let him by.”</div><div class="s">Lose a place' + (back ? ' (for now)' : '') + ' · teammate bond up · the team trusts you</div></button>' +
    '<button class="opt" data-act="to-no"><div class="t">“No. I will fight for it.”</div><div class="s">Keep the place · ' + (why === 'title' ? 'the team will not forget this' : 'teammate bond down · morale drops') + '</div></button></div>');
}
(function () {
  if (typeof A === 'undefined') return;
  var y0 = A['to-yes'], n0 = A['to-no'];
  A['to-yes'] = function () {
    if (!(typeof RUN !== 'undefined' && RUN && RUN.toWhy)) return y0 && y0.apply(this, arguments);
    var R = RUN.R, p = R.p, mc = RUN.toMate, why = RUN.toWhy, back = RUN.toBackOn; closeModal(); RUN.toWhy = null;
    if (mc && !mc.fin && !mc.dnf) { toDoSwap(S, R, mc, p, why, back, RUN.toNeed); radio(R, 'Position swapped. Thank you.' + (back ? ' You get it back if he cannot pass.' : ''), 'e', 1); cap('Team order obeyed', 'lost'); }
    toPlayerObeyed(S, why); RUN.wait = false; resume();
  };
  A['to-no'] = function () {
    if (!(typeof RUN !== 'undefined' && RUN && RUN.toWhy)) return n0 && n0.apply(this, arguments);
    var R = RUN.R, why = RUN.toWhy; closeModal(); RUN.toWhy = null; R.toDone[R.p.team] = 1;
    radio(R, why === 'title' ? 'Copy. This will be discussed at the highest level.' : 'Copy that. We will talk about this later.', 'x', 1); toLog(R, R.p, RUN.toMate, why + ' refused');
    toPlayerRefused(S, why); RUN.wait = false; resume();
  };
})();
/* hooks: every race tick (live and simulated), the player's old check replaced, hold position blocks passes between teammates */
(function () {
  if (typeof tick2 === 'function') { var t0 = tick2; tick2 = function (R) { var r = t0.apply(this, arguments); try { if (typeof S !== 'undefined' && focOn(S) && !R.done && R.cars) toTick(S, R); } catch (e) { } return r; }; }
  if (typeof toCheck === 'function') { var c0 = toCheck; toCheck = function (R, p) { if (typeof S !== 'undefined' && focOn(S)) return; return c0.apply(this, arguments); }; }
  if (typeof attemptPass === 'function') { var a0 = attemptPass; attemptPass = function (R, b, a, z) {
    if (R.toHold && b.team === a.team && R.toHold[b.team]) return false;
    var n0 = R.log.length, ok = a0.apply(this, arguments);
    if (b.team === a.team) { R.toFight = R.toFight || {}; var f = R.toFight[b.team] = R.toFight[b.team] || { n: 0, c: 0, laps: [] }; f.n++; f.laps = (f.laps || []).concat([b.lap]).slice(-12); var hit = false; for (var i = n0; i < R.log.length; i++) if (R.log[i].k === 'contact') { f.c++; hit = true; }
      /* 2.7.8: teammates touched: the cars rarely stay side by side after it, so the pit wall reacts at once, wherever they are now */
      if (hit && typeof S !== 'undefined' && focOn(S)) toAfterContact(S, R, b, a); }   /* a fight between teammates: attempts and contacts */
    return ok;
  }; }
})();

/* teammates collided: the time lost in a contact usually drops one car back, so the pit wall waits a lap and only orders "hold position"
   if they are still close (about 3-4 s, at most two places apart); far apart there is nothing left to hold. The contact itself is unchanged. */
function toAfterContact(S, R, b, a) {
  if (!R.toInit) toRaceInit(S, R); var st = R.toSt[a.team];
  if (!st || st.mode === 'free' || st.mode === 'none' || R.toHold[a.team] || b.dnf || a.dnf || b.fin || a.fin) return;   /* two title contenders are left to race; a retired car needs no order */
  R.toPend = R.toPend || {}; R.toPend[a.team] = { lap: Math.max(a.lap, b.lap) + 1, a: a, b: b };
}
function toPendCheck(S, R) {
  if (!R.toPend) return;
  Object.keys(R.toPend).forEach(function (tid) {
    var q = R.toPend[tid], a = q.a, b = q.b; if (Math.max(a.lap, b.lap) < q.lap) return; delete R.toPend[tid];
    if (a.dnf || b.dnf || a.fin || b.fin || R.toHold[tid] || a.hold > 0 || b.hold > 0) return;
    var pa = raceOrderPos(R, a), pb = raceOrderPos(R, b), close = Math.abs(a.s - b.s) <= 0.04 && Math.abs(pa - pb) <= 2;
    if (!close) return;   /* one of them has dropped back: nothing to hold */
    var st = R.toSt[tid], need = Math.min(100, 60 + (Math.min(pa, pb) <= 10 ? 20 : 0) + (a.lap / R.L >= TO.holdFrom ? 10 : 0) + (st && st.mode !== 'lead' ? 10 : 0));
    if (need < TO.need) return;
    var front = a.s >= b.s ? a : b, back = front === a ? b : a; R.toDone[tid] = 0;
    toHoldOrder(S, R, front, back, need);
    if (a.isP || b.isP) toSay(R, 'That was too close. Hold position from here, no more racing your teammate.', 'x');
  });
}
