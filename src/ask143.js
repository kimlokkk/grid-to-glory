'use strict';
/* ===== 2.47.0: ask for a lower salary =====
   An F1 salary is set by OVR (payFor, up to $48M) and a team can only offer when it fits 30% of its revenue (finPayCap).
   A 98-rated driver asks the maximum, so half the grid cannot afford him; and the market only publishes the 4 most
   prestigious teams' offers, so a team priced out is never asked again.
   In the driver market you can now tell your agent to ask less: ASK.levels of the full salary. New F1 offers use it.
   A team that wants you (its scouts pass you) but could not pay your full salary, and now can, makes an offer on top of
   the usual 4: it was only the money that kept it out. Offers you already hold stay as they are. The choice is for this
   market only. */
var ASK = { v: 1, off: false, levels: [1, 0.85, 0.7, 0.55, 0.4] };
function askOf(g) { var w = g && g.market8 && g.market8.window; return !ASK.off && w && w.season === g.season && w.ask > 0 && w.ask < 1 ? w.ask : 1; }
function askFull(g) { return payFor(ovr(progressionPlayer(g)), 0.75); }
function askPay(g, k) { return Math.max(0.5, Math.round(askFull(g) * (k == null ? askOf(g) : k) * 10) / 10); }
/* could this team pay this much under its salary limit */
function askFits(t, pay) { return !(t.fin && pay > finPayCap(t)); }
/* every new F1 offer is priced at the asked salary */
(function () {
  if (typeof marketOffer !== 'function') return;
  var o0 = marketOffer;
  marketOffer = function (g, l, t, guaranteed, program) {
    var k = askOf(g); if (k >= 1 || l !== 'f1' || program) return o0.apply(this, arguments);
    var pf = payFor; payFor = function (o, m) { var v = pf(o, m); return m === 0.75 ? Math.max(0.5, Math.round(v * k * 10) / 10) : v; };
    var o; try { o = o0.apply(this, arguments); } finally { payFor = pf; }
    if (o) o.ask = k;
    return o;
  };
})();
/* teams priced out at full salary that can pay the asked one */
function askExtra(g) {
  var m = g.market8, w = m && m.window; if (!w || w.signed || w.season !== g.season || askOf(g) >= 1 || marketTargets(g).indexOf('f1') < 0) return [];
  var p = progressionPlayer(g), full = askFull(g), pay = askPay(g), add = [];
  worldView(g, 'f1').teams.slice().sort(function (a, b) { return b.prestige - a.prestige; }).forEach(function (t) {
    if (askFits(t, full) || !askFits(t, pay)) return;
    if (w.offers.some(function (o) { return o.league === 'f1' && o.team === t.id; })) return;   /* one offer per team per market, as before */
    if (leagueOf(g) === 'f1' && t.id === p.team && g.fired) return;
    var s = m.scouts['seat:f1:' + t.id];
    if (!s || s.score < s.threshold + (w.round === 1 ? 2 : w.round === 2 ? 0 : -2) - (m.agent === g.season ? 1 : 0) - (typeof spxOn === 'function' && spxOn(g) ? Math.min(2, spxBack(g, p) / 5) : 0)) return;
    var o = marketOffer(g, 'f1', t, false, false); if (!o) return;
    o.priced = true; o.reason = 'Your full salary was beyond their budget; at ' + marketCash(o.pay) + ' they can make room for you.';
    w.offers.push(o); add.push(o);
    marketNews(g, t.name + ' make a contract offer', 'Your lower salary demand brings ' + t.name + ' into the market for you at ' + marketCash(o.pay) + ' a season.');
  });
  g.offers = w.offers.filter(function (o) { return o.status === 'open'; });
  return add;
}
(function () {
  if (typeof marketPublish !== 'function') return;
  var p0 = marketPublish;
  marketPublish = function (g) { p0.apply(this, arguments); try { askExtra(g); } catch (e) { } };
})();
function askSet(g, k) {
  var w = g.market8 && g.market8.window; if (!w || w.signed || w.season !== g.season || ASK.levels.indexOf(k) < 0) return null;
  w.ask = k; return askExtra(g);
}
/* ---------- the market panel ---------- */
function askHTML() {
  var w = S.market8 && S.market8.window; if (ASK.off || !w || w.signed || w.season !== S.season || marketTargets(S).indexOf('f1') < 0) return '';
  var cur = askOf(S), teams = worldView(S, 'f1').teams;
  var lv = ASK.levels.map(function (k) { var pay = askPay(S, k), n = teams.filter(function (t) { return askFits(t, pay); }).length;
    return '<button class="ask-l' + (k === cur ? ' on' : '') + '" data-act="ask-set" data-v="' + k + '"><b>' + (k === 1 ? 'Full' : Math.round(k * 100) + '%') + '</b><span>' + marketCash(pay) + '</span><i>' + n + '/' + teams.length + ' teams</i></button>'; }).join('');
  return '<div class="ask-box"><div class="ask-h"><b>Salary demand</b><span>Your agent asks ' + marketCash(askPay(S)) + ' a season</span></div><div class="ask-row">' + lv + '</div>' +
    '<p class="ask-note">Teams can only spend 30% of their revenue on a driver. Asking less lets smaller budgets make an offer, if they have a seat. New offers use this salary; offers you already hold stay as they are.</p></div>';
}
(function () {
  if (typeof marketWindowHTML !== 'function') return;
  var h0 = marketWindowHTML;
  marketWindowHTML = function () {
    var h = h0.apply(this, arguments); if (!h) return h;
    var x = askHTML(), k = '<div class="cv-offers"'; var i = h.indexOf(k);
    return x && i >= 0 ? h.slice(0, i) + x + h.slice(i) : h;
  };
})();
if (typeof A !== 'undefined') A['ask-set'] = function (d) {
  var add = askSet(S, +d.v); if (add == null) return;
  save(); render();
  if (add.length) toast(add.length + (add.length === 1 ? ' new team makes an offer: ' : ' new teams make offers: ') + add.map(function (o) { return worldView(S, 'f1').teams[o.team].short; }).join(', '));
};
