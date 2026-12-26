'use strict';
/* ===== 2.89.0 Team orders he can live with (on top of mood167.js) =====
   Player: "bila shawn pit dia betul betul belakang wuttichai, wuttichai 5 lap older, bila aku swap, dia marah ... trust ni macam
   lebih buruk pada baik, susah nak dorang happy". He was right twice: the tyres were 4 laps newer where the rule asked for 5 and
   the compound never counted, so it was -7 "cannot see a reason"; and nearly every call could only take trust away.
   1. Tyres: laps newer + TRU.comp for each step softer (hard, medium, soft); TRU.edge or more is a reason he accepts (-2, was -3).
      No reason costs -5 (was -7). The title-fight rules stay.
   2. Afterwards the result is judged: the one let through finished higher than the place he was given, or got TRU.gap s clear, so it
      worked: a tyre call is forgiven, a call without a reason costs 2 in the end. The one who gave way finished ahead: all forgiven.
   3. Give the place back in the same race and the loss is gone (and so is the thanks).
   4. Good days count: a finish TRU.beat places better than the car +1, a podium +3, up to TRU.top. Trust below zero heals TRU.heal a race.
      These two do not move his form (his result already did).
   5. The swap button says beforehand how he will take it.
   6. Load repair: a swap of the current season booked under the old rule is judged again from the race record. */
var TRU = { v: 1, on: true, comp: 3, edge: 4, gap: 3, beat: 3, good: 1, podium: 3, top: 12, heal: 0.5 };
MOOD.swap.tyre = -2; MOOD.swap.none = -5;
function truSoft(c) { return { H: 0, M: 1, S: 2 }[c]; }
/* how many laps better b's tyres are than a's */
function truEdge(ageA, compA, ageB, compB) { var x = truSoft(compA), y = truSoft(compB); return ageA - ageB + (x != null && y != null ? (y - x) * TRU.comp : 0); }
function truWhy(ageA, compA, ageB, compB) {
  var n = ageA - ageB, x = truSoft(compA), y = truSoft(compB), p = []; if (n > 0) p.push(n + ' lap' + (n === 1 ? '' : 's') + ' newer'); if (x != null && y != null && y > x) p.push('softer');
  return p.join(' and ');
}
/* the call before it is made: what it costs and why */
function truView(S, R, a, b) {
  var fa = moodFight(S, a.d), fb = moodFight(S, b.d), e = truEdge(moodTyre(R, a), a.comp, moodTyre(R, b), b.comp);
  if (fa || fb) return { k: fa && fb ? 'both' : fa ? 'rival' : 'title' };
  return e >= TRU.edge ? { k: 'tyre', why: truWhy(moodTyre(R, a), a.comp, moodTyre(R, b), b.comp) } : { k: 'none' };
}
function truHint(S, R) {
  if (!TRU.on || !moodTeam(S) || !R || !R.pw) return ''; var p = pwPair(R); if (!p) return ''; var A = lastName(p.a.d), B = lastName(p.b.d);
  var back = truBack(S, p.a, p.b); if (back) return A + ' gives the place back: ' + B + '\'s lost trust returns.';
  var v = truView(S, R, p.a, p.b), n = MOOD.swap[v.k];
  return 'Trust: ' + A + ' ' + n + (v.k === 'tyre' ? ', he can see why (' + B + '\'s tyres are ' + v.why + '). Forgiven if it works.' : v.k === 'title' ? ', ' + B + ' is in the title fight.' : v.k === 'none' ? ', he will not see a reason. Less if it works.' : ', he is in the title fight himself.');
}
function truBack(S, a, b) { return (moodState(S).sw || []).filter(function (x) { return x.r === S.round && x.s === S.season && x.a === b.d.uid && x.b === a.d.uid; })[0] || null; }
/* trust only: his form is left alone */
function truAdd(S, d, dv, k, why) {
  var st = moodState(S), v = st.t[d.uid] || 0, n = Math.round((dv > 0 && k === 'good' ? Math.max(v, Math.min(TRU.top, v + dv)) : clamp(v + dv, -MOOD.max, MOOD.max)) * 10) / 10; if (n === v) return;
  st.t[d.uid] = n; if (k) { st.log.push({ s: S.season, r: S.round, u: d.uid, n: d.name, k: k, dv: Math.round((n - v) * 10) / 10, why: why }); if (st.log.length > 40) st.log.shift(); }
}
/* a race record: place (99 = out), seconds behind the winner */
function truRow(rec, name) { for (var i = 0; i < rec.c.length; i++) if (rec.c[i][0] === name) return { p: rec.c[i][2] || 99, g: rec.x && rec.x[i] ? rec.x[i][2] : null, x: rec.x && rec.x[i] }; return null; }
/* how much of the loss comes back */
function truRefund(x, a, b) {
  if (x.k !== 'tyre' && x.k !== 'none' || !a || !b) return null; var ln = x.bn;
  if (a.p < b.p && b.p < 99) return { dv: -x.dv, why: 'he finished ahead of ' + ln + ' after all' };
  if (b.p < x.pb || b.p < 99 && a.p < 99 && a.g != null && b.g != null && a.g - b.g >= TRU.gap) return { dv: x.k === 'tyre' ? -x.dv : -x.dv - 2, why: 'the swap worked: ' + ln + ' finished P' + b.p };
  return null;
}
function truRace(S) {
  var t = moodTeam(S), st = moodState(S), rec = (S.rr || [])[(S.rr || []).length - 1]; if (!t || !rec || rec.s !== S.season || st.trR === rec.key) return; st.trR = rec.key;
  var ds = mwMine(S, t), by = function (u) { return ds.filter(function (d) { return d.uid === u; })[0]; };
  (st.sw || []).forEach(function (x) { if (x.s !== rec.s || x.r !== rec.r) return; var A = by(x.a), B = by(x.b); if (!A || !B) return; var f = truRefund(x, truRow(rec, A.name), truRow(rec, B.name)); if (f && f.dv > 0) { moodAdd(S, A, f.dv, 'worked', f.why); st.log[st.log.length - 1].r = S.round; } });
  st.sw = [];
  var rk = typeof teamPaceRank === 'function' ? teamPaceRank(S, t.id) : null;
  ds.forEach(function (d) {
    var y = truRow(rec, d.name); if ((st.t[d.uid] || 0) < 0) truAdd(S, d, Math.min(TRU.heal, -st.t[d.uid]));
    if (!y || y.p === 99) return;
    if (y.p <= 3) truAdd(S, d, TRU.podium, 'good', 'a podium together: P' + y.p); else if (rk && y.p <= rk * 2 - TRU.beat) truAdd(S, d, TRU.good, 'good', 'P' + y.p + ' with the #' + rk + ' car');
  });
}
/* the old rule's -7: this season's swaps judged again from the race record */
function truRepair(g) {
  var st = g && g.mgr && g.mgr.mood; if (!st || st.tru) return; st.tru = 1;
  (st.log || []).filter(function (x) { return x.k === 'swap' && (x.dv === -7 || x.dv === -3) && x.s === g.season; }).forEach(function (x) {
    var rec = (g.rr || []).filter(function (r) { return r.s === x.s && r.r === x.r - 1 && (r.league || 'f1') === 'f1'; })[0], a = rec && truRow(rec, x.n); if (!a) return;
    var L = st.log.filter(function (y) { return y.k === 'gain' && y.s === x.s && y.r === x.r && y.u !== x.u; })[0], b = L && truRow(rec, L.n); if (!b) return;
    var last = function (y) { var s = y.x && y.x[5] || []; return s.length ? s[s.length - 1] : [0, y.x ? y.x[4] : null]; }, p = last(a), q = last(b), k = x.dv === -3 || truEdge(q[0] - p[0], p[1], 0, q[1]) >= TRU.edge ? 'tyre' : 'none';
    var dv = MOOD.swap[k], f = truRefund({ k: k, dv: dv, pb: 0, bn: String(L.n).split(' ').slice(-1)[0] }, a, b), end = dv + (f ? f.dv : 0), old = x.dv;
    st.t[x.u] = clamp((st.t[x.u] || 0) - old + end, -MOOD.max, MOOD.max); x.dv = end; x.why = 'judged again: ' + (f ? f.why : k === 'tyre' ? 'the other car had better tyres' : 'he cannot see a reason');
  });
}
(function () {
  if (typeof moodSwap === 'function') { var s0 = moodSwap; moodSwap = function (S, R, a, b) {
    if (!TRU.on) return s0.apply(this, arguments);
    var st = moodState(S), A = a.d, B = b.d, bk = truBack(S, a, b);
    if (bk) { st.sw = st.sw.filter(function (x) { return x !== bk; }); moodAdd(S, B, -bk.dv, 'back', 'you gave him the place back'); moodAdd(S, A, -MOOD.swap.gain, 'back', 'gave the place back to ' + lastName(B)); return lastName(B) + ': Thank you. That is fair. (you gave him the place back)'; }
    var v = truView(S, R, a, b), txt;
    if (v.k === 'tyre' || v.k === 'none') {
      var why = v.k === 'tyre' ? 'he accepts it: ' + lastName(B) + ' had tyres ' + v.why : 'he cannot see a reason: no title fight, no better tyres behind him';
      moodAdd(S, A, MOOD.swap[v.k], 'swap', why); moodAdd(S, B, MOOD.swap.gain, 'gain', 'let through by ' + lastName(A)); txt = lastName(A) + ': ' + (v.k === 'tyre' ? 'OK, understood. Make it count. ' : 'Seriously?! ') + '(' + why + ')';
    } else txt = s0.apply(this, arguments);
    var ps = R && R.cars ? Math.min(raceOrderPos(R, a), raceOrderPos(R, b)) : 0;
    (st.sw = st.sw || []).push({ s: S.season, r: S.round, a: A.uid, b: B.uid, bn: lastName(B), pb: ps, k: v.k, dv: MOOD.swap[v.k] }); return txt;
  }; }
  if (typeof finishRace === 'function') { var f0 = finishRace; finishRace = function (S) { var r = f0.apply(this, arguments); try { if (TRU.on && S && S.mgr && moodTeam(S)) truRace(S); } catch (e) { } return r; }; }
  if (typeof migrate === 'function') { var m0 = migrate; migrate = function () { var g = m0.apply(this, arguments); try { if (TRU.on) truRepair(g); } catch (e) { } return g; }; }
  /* how he will take it, before you press */
  if (typeof mwpOrders === 'function') { var o0 = mwpOrders; mwpOrders = function (S, M) { var h = o0.apply(this, arguments), t = truHint(S, M && M.R); return t ? h.replace('They must be nose to tail.', 'They must be nose to tail. ' + esc(t)) : h; }; }
  if (typeof mwrRadioCard === 'function') { var c0 = mwrRadioCard; mwrRadioCard = function (S, M, x, big, extra) {
    var t = extra && extra.indexOf('to|swap') >= 0 ? truHint(S, M && M.R) : ''; return c0.call(this, S, M, x, big, t ? '<p class="dim" style="margin:6px 0">' + esc(t) + '</p>' + extra : extra);
  }; }
  if (typeof moodSection === 'function') { var n0 = moodSection; moodSection = function () { return n0.apply(this, arguments).replace('Team orders and a new part on one car first cost trust, unless he can see why: a team-mate in the title fight, fresher tyres, the championship order.', 'Team orders and a new part on one car first cost trust, less when he can see why: a team-mate in the title fight, newer or softer tyres, the championship order. A swap that works is forgiven. Strong results build trust, and a bad mood fades race by race.'); }; }
  /* 2.89.0: the summer break news named the retired player's own target ("Target P8, you are P0"); a principal's target is his team's */
  if (typeof driverStandings === 'function' && typeof pushNews === 'function') {
    var RX = / ?Target P\d+, you are P\d+\./, w0 = pushNews; pushNews = function (S, n) {
      try { var t = n && n.head === 'Summer break: the factories close' && S.mgr ? moodTeam(S) : null, tx = t ? ' Target P' + t.dev.target + ' in the constructors\', you are P' + (teamStandings(S).indexOf(t) + 1) + '.' : '';
        if (t) [n, n.story].forEach(function (x) { if (x && x.sub) x.sub = x.sub.replace(RX, '').replace(' Factories close for the break', tx + ' Factories close for the break'); }); } catch (e) { }   /* 3.5.0: the copy for the story pack too */
      return w0.apply(this, arguments); };
    /* a save that already has the wrong line: take it out, the place at that moment is not known any more */
    if (typeof migrate === 'function') { var m1 = migrate; migrate = function () { var g = m1.apply(this, arguments); try { if (g && g.mgr) (function f(x, d) { if (!x || typeof x !== 'object' || d > 4) return; Object.keys(x).forEach(function (k) { if (k === 'sub' && typeof x[k] === 'string' && / you are P0\./.test(x[k])) x[k] = x[k].replace(/ ?Target P\d+, you are P0\./, ''); else f(x[k], d + 1); }); })([g.news, g.events], 0); } catch (e) { } return g; }; }
  }
})();
