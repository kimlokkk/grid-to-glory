'use strict';
/* ===== 2.81.0 (tpr183.js): your rating as a principal is what you do, not a roll of the dice =====
   Before: as a team principal you had a rating like an AI principal: a rookie number (base 28 + feedback, consistency, years
   raced, a dice roll on your name) that grew with age towards a potential set by a second roll on your name. A champion
   driver started in the 40s and could top out at 63. Worse, that number also made your car develop slower, your drivers
   grow slower and your auto strategist worse, on top of your own decisions.
   Now (like F1 Manager's team principal rating):
   Rating     45 + your driver legacy (1.5 a world title, 0.04 a win, 0.3 a season raced up to 15; at most +20), then every
              season you run a team: 2 a place above (or below) the board's target (-8..+8), 1 a place above (or below) where
              your car was on pace (start and end of the season averaged; -3..+3), 4 for the constructors' title. A gain
              counts less near the top (x (100 - rating) / 40, at least x 0.35). No ceiling but 99, no age curve, no dice.
   Effect     the rating is your standing in the paddock: headhunting (hh168) and your salary read it. It no longer touches
              the car, the drivers or the strategist: for those your team counts the grid's average principal (your
              decisions are the skill). AI principals are unchanged.
   Contract   the winter your contract runs out (the board renews it, brd119), other teams may call too: no buy-out, the
              2-season rule waived, a 3-point edge is enough (instead of 6) and the call is sure (instead of 70%).
   HQ         a card with the rating, where it came from, each season, and every bigger team: its principal and the rating
              you need. The story pack has the same. */
var TPR = { on: true, base: 45, leg: { ti: 1.5, w: 0.04, ns: 0.3, nsMax: 15, max: 20 }, tg: 2, tgMax: 8, car: 1, carMax: 3, champ: 4, slow: 40, slowMin: 0.35, lo: 20, hi: 99, endMargin: 3, floor: [20, 7] };
/* the least a team of that prestige takes, whoever its principal is (a top team, prestige 9.5: about 86) */
function tprFloor(B) { return TPR.floor[0] + TPR.floor[1] * (B.prestige || 5); }
var tprBuyer = null;
function tprMe(S) { return S && S.mgr && typeof mgrPerson === 'function' ? mgrPerson(S) : null; }
function tprOn(S) { return !!(TPR.on && S && S.mode === 'pro' && S.mgr && S.lead && tprMe(S)); }
function tprLegacy(me) {
  var x = me && me.exd; if (!x) return 0; var L = TPR.leg;
  return +Math.min(L.max, (x.ti || 0) * L.ti + (x.w || 0) * L.w + Math.min(L.nsMax, x.ns || 0) * L.ns).toFixed(1);
}
/* one season as a principal: the move it makes at rating r */
function tprDelta(r, rank, tg, pace) {
  var a = clamp((tg - rank) * TPR.tg, -TPR.tgMax, TPR.tgMax), b = pace != null ? clamp((pace - rank) * TPR.car, -TPR.carMax, TPR.carMax) : 0, c = rank === 1 ? TPR.champ : 0, d = a + b + c;
  if (d > 0) d *= clamp((100 - r) / TPR.slow, TPR.slowMin, 1);
  return { a: a, b: b, c: c, d: +d.toFixed(1) };
}
function tprState(S) {
  if (!tprOn(S)) return null;
  var m = S.mgr; if (m.tpr && m.tpr.v === 1) return m.tpr;
  var me = tprMe(S), leg = tprLegacy(me), st = { v: 1, base: TPR.base, leg: leg, r: TPR.base + leg, log: [], offers: [], from: S.season };
  /* the seasons you already ran a team: the board's record (no car pace kept for them) */
  (m.patLog || []).forEach(function (x) { if (x && x.rank && x.tg) { var D = tprDelta(st.r, x.rank, x.tg, null); st.r = clamp(st.r + D.d, TPR.lo, TPR.hi); st.log.push({ s: x.s, rank: x.rank, tg: x.tg, pace: null, d: D.d, r: +st.r.toFixed(1), old: 1 }); } });
  st.r = +st.r.toFixed(1); st.last = st.log.length ? st.log[st.log.length - 1].s : null;
  m.tpr = st; tprSync(S); return st;
}
function tprR(S) { var st = tprState(S); return st ? st.r : null; }
/* the average AI principal: what your team counts for the car, the drivers and the strategist */
function tprNeutral(S) {
  var me = tprMe(S), v = S.teams.filter(function (t) { return t.dev && t.dev.tp && t.dev.tp !== me && t.dev.tp.skill != null; }).map(function (t) { return t.dev.tp.skill; });
  return v.length ? v.reduce(function (a, b) { return a + b; }, 0) / v.length : 1;
}
/* your record's skill is your rating (salary, lists, the story pack read it) */
function tprSync(S) { var st = S && S.mgr && S.mgr.tpr, me = tprMe(S); if (!st || !me || typeof leadMul !== 'function') return; me.skill = leadMul('tp', st.r); me.pot = Math.max(me.pot || 0, Math.round(st.r)); st.nr = tprNeutral(S); }
/* the car rank on pace over the season: start (paceS) and end averaged */
function tprPace(S, t) {
  var end = typeof teamPaceRank === 'function' ? teamPaceRank(S, t.id) : null, snap = S.paceS && S.paceS.s === S.season ? S.paceS : null;
  var st = snap && typeof paceRankOf === 'function' ? paceRankOf(snap.p, t.id) : null;
  return end == null ? null : st ? (st + end) / 2 : end;
}
/* the winter your contract ran out (the board renewed it this winter) */
function tprEnd(S) { var m = S && S.mgr; return !!(m && (m.log || []).some(function (x) { return x.s === S.season && x.k === 'renew'; })); }
/* every bigger team: its principal, the rating you need, and if it is in reach */
function tprWatch(S) {
  var t = typeof offMyTeam === 'function' ? offMyTeam(S) : null, r = tprR(S); if (!t || r == null || typeof hhVal !== 'function') return [];
  var mg = typeof HH !== 'undefined' ? HH.margin : 6, pr = (t.prestige || 5) + (typeof HH !== 'undefined' ? HH.prestige : 1);
  return S.teams.filter(function (B) { return B !== t && (B.prestige || 5) >= pr && B.dev && B.dev.tp && !B.dev.tp.me; })
    .sort(function (a, b) { return (b.prestige || 5) - (a.prestige || 5); })
    .map(function (B) { var p = B.dev.tp, v = hhVal(S, p), fl = tprFloor(B), need = Math.max(v + mg, fl), needEnd = Math.max(v + TPR.endMargin, fl); return { t: B, p: p, v: +v.toFixed(1), fl: +fl.toFixed(1), need: +need.toFixed(1), needEnd: +needEnd.toFixed(1), ok: r >= need, okEnd: r >= needEnd }; });
}
/* the first winter you could be called: 2 seasons at the team (or the end of your contract) */
function tprFirst(S) {
  var me = tprMe(S); if (!me) return null; var h = me.hist && me.hist[me.hist.length - 1], since = h && h.e == null ? h.s : S.season;
  var tn = typeof HH !== 'undefined' ? HH.tenure : 2; return Math.max(S.season + 1, since + tn);
}
/* 2.82: the card lives on the You tab (you184.js); HQ shows a strip to it in the winter (round 0) and with an offer waiting */
function tprStrip(S) {
  var st = tprState(S); if (!st || !offMyTeam(S)) return '';
  var last = st.log[st.log.length - 1], w = tprWatch(S).filter(function (x) { return x.ok; })[0];
  return '<style>.tpr-strip{display:grid;grid-template-columns:auto 1fr auto;gap:12px;align-items:center;width:100%;margin:0 0 12px;padding:11px 14px;border:0;border-radius:14px;cursor:pointer;text-align:left;background:linear-gradient(135deg,#141a33,#0d1120);color:#e8ecf6;font:inherit}' +
    '.tpr-strip b{font:900 italic 28px/1 var(--disp);color:#ffd24a}.tpr-strip small{display:block;font:700 9.5px var(--mono);letter-spacing:.08em;text-transform:uppercase;color:#a9b3cc}.tpr-strip span{font-size:12.5px;line-height:1.35;min-width:0}.tpr-strip em{font-style:normal;font:700 11px var(--mono)}.tpr-strip .up{color:#4fd18b}.tpr-strip .dn{color:#ff7a74}.tpr-strip i{font:800 12px var(--disp);font-style:normal;text-transform:uppercase;color:#ffd24a;white-space:nowrap}</style>' +
    '<button class="tpr-strip" data-act="mhq-tab" data-v="you"><b>' + Math.round(st.r) + '</b><span><small>Your rating as principal' + (last ? ' · <em class="' + (last.d >= 0 ? 'up' : 'dn') + '">' + (last.d >= 0 ? '▲' : '▼') + Math.abs(last.d).toFixed(1) + '</em>' : '') + '</small>' +
    (w ? esc(w.t.name) + ' would call for you.' : 'No bigger team would call for you yet.') + '</span><i>You →</i></button>';
}
/* the HQ strip shows in the winter (round 0, when calls come) and with an offer waiting */
function tprTop(S) { return !!(S && ((S.round || 0) === 0 || (S.mgr && S.mgr.hh))); }
/* the story pack lines */
function tprPack(S) {
  var st = tprState(S); if (!st) return '';
  var L = ['Rating as principal (2.81): ' + Math.round(st.r) + ' = rookie ' + st.base + ' + driver legacy ' + st.leg.toFixed(1) + ' + seasons run ' + (st.r - st.base - st.leg).toFixed(1) + '. It counts for headhunting and salary only; the car, drivers and strategist use the grid\'s average principal.'];
  st.log.forEach(function (x) { L.push('  S' + x.s + ': P' + x.rank + ' against a target of P' + x.tg + (x.pace != null ? ', car #' + (Math.round(x.pace * 10) / 10) + ' on pace' : '') + ': ' + (x.d >= 0 ? '+' : '') + x.d.toFixed(1) + ' → ' + x.r.toFixed(1)); });
  var w = tprWatch(S); if (w.length) L.push('Bigger teams (rating needed to be called; the higher of their principal + ' + (typeof HH !== 'undefined' ? HH.margin : 6) + ' and what their prestige asks): ' + w.map(function (x) { return x.t.short + ' ' + Math.ceil(x.need) + (x.ok ? ' (in reach)' : '') + ' [' + x.p.name + ' ' + x.v.toFixed(0) + ', prestige floor ' + x.fl.toFixed(0) + ']'; }).join(', ') + '. From the winter before S' + tprFirst(S) + ', board target met.');
  var me = tprMe(S); if (me && me.con) L.push('Contract until S' + me.con.end + ': at its end a bigger team needs only ' + TPR.endMargin + ' points over its principal, no buy-out.');
  (st.offers || []).forEach(function (o) { L.push('Headhunted S' + o.s + ': ' + o.n + (o.end ? ' (contract up)' : '') + ' · ' + (o.k === 'take' ? 'took the job' : o.auto ? 'no answer, stayed' : 'stayed')); });
  return L.join('\n');
}
(function () {
  /* --- the rating: on load, and after each winter --- */
  if (typeof migrate === 'function') { var mg0 = migrate; migrate = function () { var g = mg0.apply(this, arguments); try { if (g && g.mgr && g.lead) { tprState(g); tprSync(g); } } catch (e) { } return g; }; }
  if (typeof leadMarket === 'function') { var lm0 = leadMarket; leadMarket = function (S, N) {
    var on = tprOn(S), t = on && typeof offMyTeam === 'function' ? offMyTeam(S) : null, st = on ? tprState(S) : null, rank = 0, tg = 0, pace = null;
    if (t && st) { rank = teamStandings(S).indexOf(t) + 1; tg = t.dev.target; pace = tprPace(S, t); }
    var r = lm0.apply(this, arguments);
    try {
      if (t && st && rank && tg && st.last !== N - 1) {
        var D = tprDelta(st.r, rank, tg, pace), r0 = st.r; st.r = +clamp(st.r + D.d, TPR.lo, TPR.hi).toFixed(1); st.last = N - 1;
        st.log.push({ s: N - 1, rank: rank, tg: tg, pace: pace != null ? +pace.toFixed(1) : null, d: D.d, r: st.r }); if (st.log.length > 30) st.log = st.log.slice(-30);
        if (typeof pushNews === 'function') pushNews(S, { k: 'garage', kick: 'TP RATING', t: t.id, s: N, r: 0, head: S.mgr.name + '\'s rating as principal ' + (D.d >= 0 ? 'rises' : 'falls') + ': ' + Math.round(r0) + ' → ' + Math.round(st.r),
          sub: 'P' + rank + ' against a target of P' + tg + (pace != null ? ', with the #' + Math.round(pace) + ' car on pace' : '') + (rank === 1 ? '. Champions.' : '.') });
      }
      tprSync(S);
    } catch (e) { }
    return r;
  }; }
  if (typeof startNewSeason === 'function') { var sn0 = startNewSeason; startNewSeason = function (S) { var r = sn0.apply(this, arguments); try { if (tprOn(S)) tprSync(S); } catch (e) { } return r; }; }
  /* --- your decisions are the skill: the grid's average principal for your team's car, drivers and strategist --- */
  var depth = 0;
  var neutral = function (f0) { return function () {
    var G = typeof S !== 'undefined' ? S : null, me = depth === 0 && G && G.mgr && G.mgr.tpr && TPR.on ? tprMe(G) : null, k = me ? me.skill : null;
    if (me) me.skill = G.mgr.tpr.nr || tprNeutral(G);
    depth++;
    try { return f0.apply(this, arguments); } finally { depth--; if (me) me.skill = k; }
  }; };
  if (typeof devPackage === 'function') devPackage = neutral(devPackage);
  if (typeof devRound === 'function') devRound = neutral(devRound);
  if (typeof devWinter === 'function') devWinter = neutral(devWinter);
  if (typeof pickPart === 'function') pickPart = neutral(pickPart);
  if (typeof leadPickPart === 'function') leadPickPart = neutral(leadPickPart);
  if (typeof envMult === 'function') envMult = neutral(envMult);
  if (typeof aipQ === 'function') aipQ = neutral(aipQ);
  /* --- headhunting reads the rating; the end of your contract lowers the bar --- */
  if (typeof hhVal === 'function') { var hv0 = hhVal; hhVal = function (S, p) { if (p && p.me && tprOn(S)) { var r = tprR(S); if (tprBuyer && r < tprFloor(tprBuyer)) return -1e9; return r + (tprEnd(S) ? HH.margin - TPR.endMargin : 0); } return hv0.apply(this, arguments); }; }
  /* a buyer also wants the rating its prestige asks for */
  if (typeof hhTarget === 'function') { var hg0 = hhTarget; hhTarget = function (S, B) { var was = tprBuyer; tprBuyer = B; try { return hg0.apply(this, arguments); } finally { tprBuyer = was; } }; }
  if (typeof hhTenure === 'function') { var ht0 = hhTenure; hhTenure = function (p, N) { var v = ht0.apply(this, arguments); try { if (p && p.me && typeof S !== 'undefined' && tprOn(S) && tprEnd(S)) return Math.max(v, HH.tenure); } catch (e) { } return v; }; }
  if (typeof hhFee === 'function') { var hf0 = hhFee; hhFee = function (p, N) { try { if (p && p.me && typeof S !== 'undefined' && tprOn(S) && tprEnd(S)) return 0; } catch (e) { } return hf0.apply(this, arguments); }; }
  if (typeof hhWinter === 'function') { var hw0 = hhWinter; hhWinter = function (S) {
    var end = tprOn(S) && tprEnd(S), k = HH.me; if (end) HH.me = 1;
    try { var r = hw0.apply(this, arguments); } finally { HH.me = k; }
    try { if (end && S.mgr.hh && S.mgr.hh.s === S.season) { S.mgr.hh.end = 1; (S.news || []).forEach(function (n) { if (n.s === S.season && n.kick === 'PADDOCK' && n.t === S.mgr.hh.b && /want .* as team principal/.test(n.head || '')) n.sub = 'Your contract was up this winter: they would sign you with no buy-out. The answer is yours, before the first race.'; }); } } catch (e) { }
    return r;
  }; }
  if (typeof hhCard === 'function') { var hc0 = hhCard; hhCard = function (S) { var h = hc0.apply(this, arguments); try { if (h && S.mgr.hh && S.mgr.hh.end) h = h.replace(/They would buy you out of your [^.]*?contract \(about \$[\d.]+M, their money\)\./, 'Your contract was up this winter: they would sign you with no buy-out.'); } catch (e) { } return h; }; }
  var logOffer = function (S, k, auto) { try { var st = tprState(S), o = S.mgr.hh; if (st && o) st.offers.push({ s: S.season, b: o.b, n: (S.teams[o.b] || {}).name || '', k: k, auto: !!auto, end: !!o.end }); } catch (e) { } };
  if (typeof hhTake === 'function') { var tk0 = hhTake; hhTake = function (S) { logOffer(S, 'take'); var r = tk0.apply(this, arguments); try { tprSync(S); } catch (e) { } return r; }; }
  if (typeof hhStay === 'function') { var hs0 = hhStay; hhStay = function (S, auto) { logOffer(S, 'stay', auto); return hs0.apply(this, arguments); }; }
  /* --- HQ (phone: mhqHQ; PC: pcxHQ): a strip to the You tab in the winter and with an offer; the story pack --- */
  if (typeof pcxHQ === 'function') { var px0 = pcxHQ; pcxHQ = function (S, t) {
    var h = px0.apply(this, arguments);
    try { if (!tprOn(S) || !tprTop(S)) return h; var c = tprStrip(S), k = h.indexOf('<div class="pcx-hq"'); if (!c) return h; return k >= 0 ? h.slice(0, k) + c + h.slice(k) : c + h; } catch (e) { return h; }
  }; }
  if (typeof mhqHQ === 'function') { var mq0 = mhqHQ; mhqHQ = function (S, t) {
    var h = mq0.apply(this, arguments);
    try { if (!tprOn(S) || !tprTop(S)) return h; var c = tprStrip(S); if (!c) return h; var hc = typeof hhCard === 'function' ? hhCard(S) : ''; return hc && h.indexOf(hc) === 0 ? hc + c + h.slice(hc.length) : c + h; } catch (e) { return h; }
  }; }
  if (typeof spManager === 'function') { var sp0 = spManager; spManager = function (S) {
    var x = sp0.apply(this, arguments);
    try { if (!tprOn(S)) return x; var p = tprPack(S); if (!p) return x; x = x.replace(/^Rating as principal \d+( · reputation \d+)?/m, 'Rating as principal ' + Math.round(tprR(S))); return x + '\n' + p; } catch (e) { return x; }
  }; }
})();
