'use strict';
/* ===== Driver buy-outs between teams (2.7.9) =====
   Before: a driver under contract could never leave, so a strong driver whose contract ran out in the wrong winter stayed in a slow car
   while the top teams kept, or signed, weaker drivers. Now, right after the winter F1 market, when the line-ups are known, a top team
   can buy a driver out of his contract at a slower team. The driver it lets go takes his seat there (a swap), and the slower team keeps
   the release fee. No dice: it happens when all of these hold.
   - the buyer is one of the BUY.top strongest teams and the driver's team is at least BUY.paceGap places behind (he wants the move);
   - he beats the buyer's weakest driver by BUY.gap or more on the market's own rating (worldRankCandidate);
   - he was already at that team before this winter, is under 34, and neither of the two is the player (the player has his own market);
   - the buyer can pay: a release fee (BUY.fee x his pay x seasons left), no more than BUY.cash of its R&D fund, taken from next
     season's fund; with Leadership his new pay must also fit the team's driver budget.
   At most BUY.max a winter, the strongest teams first. */
var BUY = { off: false, top: 4, paceGap: 2, gap: 4, fee: 0.5, pay: 1.1, cash: 0.35, max: 2 };
function buyRank(v) { var r = {}; v.teams.slice().sort(function (a, b) { return teamPower(b) + b.prestige * 0.2 - teamPower(a) - a.prestige * 0.2; }).forEach(function (t, i) { r[t.id] = i + 1; }); return r; }
/* the swaps this winter; changes nothing. pre: uid -> team before the market */
function buyPlan(game, pre) {
  var N = game.season + 1, v = worldView(game, 'f1'); if (!v || !v.teams || !v.drivers) return [];
  var rk = buyRank(v), rc = worldRankCandidate, me = game.playerUid, out = [], used = {}, lead = typeof leadOn === 'function' && leadOn(game, N);
  v.teams.slice().sort(function (a, b) { return rk[a.id] - rk[b.id]; }).forEach(function (t) {
    if (out.length >= BUY.max || rk[t.id] > BUY.top) return;
    var w = v.drivers.filter(function (d) { return d.team === t.id && d.uid !== me && !used[d.uid]; }).sort(function (a, b) { return rc(a) - rc(b); })[0];
    if (!w) return;
    var best = null;
    v.drivers.forEach(function (d) {
      if (d.uid === me || used[d.uid] || d.team === t.id || d.age >= 34 || !d.con || d.con.end < N || pre[d.uid] !== d.team || rk[d.team] - rk[t.id] < BUY.paceGap) return;
      var gain = rc(d) - rc(w); if (gain < BUY.gap) return;
      var fee = Math.round(BUY.fee * d.con.pay * Math.max(1, d.con.end - N + 1) * 10) / 10, pay = Math.round(Math.max(d.con.pay * BUY.pay, payFor(ovr(d), 0.75)) * 10) / 10;
      if (t.fin && fee > BUY.cash * (t.fin.fund || 80)) return;
      if (lead && typeof leadDriverBudget === 'function' && t.dev && t.dev.tp) {
        var other = v.drivers.filter(function (x) { return x.team === t.id && x !== w; }).reduce(function (a, x) { return a + (x.uid === me ? 0 : (x.con ? x.con.pay : 0)); }, 0);
        if (other + pay > leadDriverBudget(game, t)) return;
      }
      if (!best || gain > best.gain) best = { d: d, gain: gain, fee: fee, pay: pay };
    });
    if (!best) return;
    used[best.d.uid] = 1; used[w.uid] = 1;
    out.push({ t: t.id, d: best.d, from: best.d.team, w: w, fee: best.fee, pay: best.pay, gain: Math.round(best.gain * 10) / 10 });
  });
  return out;
}
function buyApply(game, pre) {
  if (BUY.off || game.mode !== 'pro') return [];
  var N = game.season + 1, plan = buyPlan(game, pre);
  plan.forEach(function (x) {
    var d = x.d, w = x.w, v = worldView(game, 'f1'), t = v.teams[x.t], s = v.teams[x.from], yrs = d.age >= 32 ? 2 : 3;
    if (t.fin) t.fin.buyF = (t.fin.buyF || 0) + x.fee; if (s.fin) s.fin.buyF = (s.fin.buyF || 0) - x.fee;   /* next season's R&D fund (finSeason runs after the market) */
    w.team = x.from; w.teamKey = 'f1:' + x.from; w.sk = { s: N, why: 'buyout' };   /* he keeps his contract: the other team takes it over */
    d.team = x.t; d.teamKey = 'f1:' + x.t; d.con = { len: yrs, end: game.season + yrs, pay: x.pay };
    x.n = d.name; x.wn = w.name; x.o = ovr(d);
  });
  return plan;
}
(function () {
  if (typeof worldNewSeason !== 'function') return;
  var w0 = worldNewSeason;
  worldNewSeason = function (game) {
    var pre = {}, Ns = game.season + 1, adv = game.world && game.world.advanced === game.season;
    try { var v0 = worldView(game, 'f1'); (v0.drivers || []).forEach(function (d) { pre[d.uid] = d.team; }); } catch (e) { }
    var r = w0.apply(this, arguments), done = [];
    if (!adv) { try { done = buyApply(game, pre); } catch (e) { done = []; } }
    if (done.length) {
      done.forEach(function (x) { if (game.mkt) game.mkt.moves.push({ k: 'dbuy', n: x.n, o: x.o, t: x.t, f: x.from, fee: x.fee, wn: x.wn }); });
      if (typeof pushNews === 'function' && leagueOf(game) === 'f1') done.forEach(function (x) {
        var v = worldView(game, 'f1'), t = v.teams[x.t], s = v.teams[x.from];
        pushNews(game, { k: 'garage', kick: 'TRANSFER', t: t.id, s: Ns, r: 0, head: t.name + ' buy ' + x.n + ' out of his ' + s.short + ' contract',
          sub: 'A release fee of about $' + x.fee + 'M goes to ' + s.name + ', and ' + x.wn + ' moves the other way to take the seat.' });
      });
    }
    return r;
  };
})();
/* the fees go through next season's fund, with their own line on the balance sheet */
(function () {
  if (typeof finSeason !== 'function') return;
  var f0 = finSeason;
  finSeason = function (S) {
    var keep = (S.teams || []).map(function (t) { var f = t.fin, b = f && f.buyF ? f.buyF : 0; if (b) { f.bonus = (f.bonus || 0) + b; f.buyF = 0; } return b; });
    var r = f0.apply(this, arguments);
    (S.teams || []).forEach(function (t, i) { var b = keep[i], bd = t.fin && t.fin.bd; if (bd) { bd.buy = b ? Math.round(b * 10) / 10 : 0; if (b) bd.bonus = Math.round(((bd.bonus || 0) - b) * 10) / 10; } });
    return r;
  };
})();
