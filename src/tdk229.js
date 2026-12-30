'use strict';
/* ===== 3.11.0 (tdk229.js): a new deal for your technical director =====
   Before: a principal could buy a director out, but not keep one. In the last year of his contract he went to the winter market
   with everybody else and stayed about one winter in six, whatever the player wanted.
   Now, in the last year of his contract, the principal offers him a new deal (pay and years), like a driver:
     he compares the offer with the best one he could get in the winter: the teams whose own director's contract ends this year,
     scored exactly as the winter market scores an offer (pay against his asking pay, prestige, the constructors' order, the
     principal, where the team is heading), and loyalty speaks for staying. No dice: the same offer gets the same answer.
     A signed deal is honoured: he does not go to the market, and nobody buys him out in that winter.
   Nothing offered, or a no: the winter market runs as before, to the last number. */
var TDK = { v: 1, fair: 1.1, pay: { fair: 1, plus: 1.2, max: 1.4 }, n: { fair: 'Fair', plus: '+20%', max: '+40%' }, sure: 0.12, floor: [1.2, 0.35], age: 63 };
function tdkTeam(S) { return typeof offMyTeam === 'function' && typeof leadOn === 'function' && leadOn(S, S.season + 1) ? offMyTeam(S) : null; }
function tdkState(S) { var o = offState(S); if (!o.tdk || o.tdk.s !== S.season) o.tdk = { s: S.season, lvl: 'fair', y: 2, deal: null, ans: null }; return o.tdk; }
/* the last year of his contract */
function tdkLast(S, t) { var p = t && t.dev.tdp; return !!(p && p.con && p.con.end <= S.season); }
function tdkOpen(S) { var t = tdkTeam(S); return t && tdkLast(S, t) ? t : null; }
function tdkDeal(S, t) { var k = tdkState(S), p = t && t.dev.tdp; return k.deal && p && k.deal.n === p.name ? k.deal : null; }
/* fair pay: what the winter market would pay him, and never less than he has now */
function tdkPay(S, p, lvl) { return Math.round(Math.max(leadAsk(leadRating('td', p.skill)) * TDK.fair, p.con ? p.con.pay : 0) * TDK.pay[lvl || 'fair'] * 10) / 10; }
function tdkScore(S, t, p, from, pay) {
  var k0 = typeof PPL !== 'undefined' ? PPL.kind : null; if (typeof PPL !== 'undefined') PPL.kind = 'td';
  try { return leadScore(S, t, { p: p, from: from }, pay, leadAsk(leadRating('td', p.skill)), drvPos(S, t), S.teams.length, S.season + 1); } finally { if (typeof PPL !== 'undefined') PPL.kind = k0; }
}
/* the best offer he could wait for */
function tdkRival(S, t, p) {
  var ask = leadAsk(leadRating('td', p.skill)), best = null;
  S.teams.forEach(function (x) {
    var q = x.dev.tdp; if (x.id === t.id || !q || !q.con || q.con.end > S.season) return;
    var pay = Math.min(ask * 1.1, Math.max(leadRoom(S, x, 'td'), 0)); if (pay < ask * 0.8) return;
    var v = tdkScore(S, x, p, -1, pay); if (!best || v > best.v) best = { t: x, v: v };
  });
  return best;
}
function tdkAnswer(S, t, lvl, yrs) {
  var p = t.dev.tdp, r = tdkRival(S, t, p), pay = tdkPay(S, p, lvl), base = tdkScore(S, t, p, -1, 0), loy = tdkScore(S, t, p, t.id, 0) - base, wage = pay / leadAsk(leadRating('td', p.skill));
  var fl = TDK.floor[0] + TDK.floor[1] * clamp((leadRating('td', p.skill) - 50) / 50, 0, 1), rv = r ? r.v - TDK.sure : 0, dem = Math.max(fl, rv), app = base + loy + wage, why = null;
  if ((p.over || 0) >= LEAD.quitOver) why = 'tired of being overruled';
  else if (p.age + yrs > TDK.age) why = yrs > 1 && p.age + 1 <= TDK.age ? 'wants a shorter deal at this age' : 'plans to retire';
  else if (app < dem) why = rv >= fl && r ? 'expects more from ' + p3Short(r.t) : 'expects a better team or more money';
  return { yes: !why, why: why, app: Math.round(app * 100), dem: Math.round(dem * 100), team: Math.round(base * 100), loy: Math.round(loy * 100), wage: Math.round(wage * 100), rival: r ? r.t.id : null };
}
function tdkBlock(S, t, lvl) { return tdkPay(S, t.dev.tdp, lvl) > leadRoom(S, t, 'td') ? 'Over the pay budget' : ''; }
function tdkOffer(S) {
  var t = tdkOpen(S); if (!t || S._tdkBusy) return null; var k = tdkState(S), p = t.dev.tdp; if (tdkDeal(S, t) || tdkBlock(S, t, k.lvl)) return null;
  var a = tdkAnswer(S, t, k.lvl, k.y); k.ans = { n: p.name, lvl: k.lvl, y: k.y, yes: a.yes };
  if (a.yes) { k.deal = { n: p.name, y: k.y, pay: tdkPay(S, p, k.lvl), lvl: k.lvl }; offState(S).td = null; }
  return a;
}
/* ---------- the winter ---------- */
(function () {
  if (typeof leadMarket !== 'function') return;
  var m0 = leadMarket; leadMarket = function (S, N) {
    var t = typeof offMyTeam === 'function' ? offMyTeam(S) : null, k = t && S.mgr.off && S.mgr.off.tdk, d = k && k.s === N - 1 ? k.deal : null, p = d && t.dev.tdp && t.dev.tdp.name === d.n ? t.dev.tdp : null;
    if (p) {
      p.con = { len: d.y, end: N - 1 + d.y, pay: d.pay }; p.keepS = N; p.over = 0;
      var h = p.hist && p.hist[p.hist.length - 1]; if (h && h.t === t.id) h.pay = d.pay;
    }
    var r = m0.apply(this, arguments);
    if (p) {
      delete p.keepS; var st = S.mkt && S.mkt.staff; if (st) st.push({ k: 'tdre', n: p.name, t: t.id });
      offState(S).log.push({ s: N, k: 'tdnew', n: p.name, y: d.y, pay: d.pay });
      pushNews(S, { k: 'garage', kick: 'GARAGE', t: t.id, s: N, r: 0, head: p.name + ' stays at ' + t.name, sub: 'A new deal to S' + p.con.end + ' for the technical director.' });
    }
    if (k) S.mgr.off.tdk = null;
    return r;
  };
})();
/* ---------- the panel on the Staff page (computer: the side; phone: the sheet) ---------- */
function tdkNm(p) { return esc(p.name.split(' ').slice(1).join(' ') || p.name); }
function tdkCon(S, t) { var d = tdkDeal(S, t); return d ? 'New deal to S' + (S.season + d.y) : '<u class="tdkw">Ends this year</u>'; }
function tdkSide(S, t) {
  var p = t.dev.tdp, k = tdkState(S), d = tdkDeal(S, t), nm = tdkNm(p), q = p3TdQ(t, p), N = S.season + 1;
  var h = '<section class="cd inf"><div class="tdkh"><b>' + leadR('td', p) + '</b><i>' + p3Staff(p, t, '#dfe5f3') + '</i><div><small>Technical director</small><h3>' + nm + '</h3><small>' + p.age + ' years, loyalty ' + (p.loy >= 0.66 ? 'high' : p.loy <= 0.33 ? 'low' : 'normal') + '</small></div></div><div class="pd tdk">';
  if (d) {
    return h + p3Note('deal', 'Signed to S' + (S.season + d.y), p3M1(d.pay) + ' a year. Stays in the winter.', 'tdkg') + '<div class="kv">Pay now<b>' + p3M1(p.con.pay) + '</b></div><div class="kv">New pay<b>' + p3M1(d.pay) + '</b></div>' + (q != null ? '<div class="kv">Upgrade gains<b>' + p3Pct(q) + '</b></div>' : '') +
      '</div><div class="p3ft"><div class="tdkb"><button class="cta gh" data-act="tdk-undo">Undo the deal</button><button class="cta gh" ' + leadLink('td', t, p) + '>Full profile</button></div></div></section>';
  }
  var ks = ['fair', 'plus', 'max'], an = {}; ks.forEach(function (x) { an[x] = tdkAnswer(S, t, x, k.y); }); var a = an[k.lvl], yes = ks.filter(function (x) { return an[x].yes; })[0], b = tdkBlock(S, t, k.lvl), ed = a.app - a.dem, top = Math.max(a.app, a.dem) * 1.06;
  h += '<div class="kv">Contract<b class="b">Ends this year</b></div><div class="kv">Pay now<b>' + p3M1(p.con.pay) + '</b></div>' + (q != null ? '<div class="kv tdkx">Upgrade gains<b>' + p3Pct(q) + '</b></div>' : '') + (a.rival != null ? '<div class="kv tdkx">Could go to<b>' + esc(p3Short(S.teams[a.rival])) + '</b></div>' : '') + '<div class="sb">Pay a year</div><div class="fcs">' + ks.map(function (x) { return '<button class="' + (k.lvl === x ? 'on' : '') + (an[x].yes ? '' : ' no') + '" data-act="tdk-set" data-v="lvl|' + x + '" aria-pressed="' + (k.lvl === x) + '"><b>' + TDK.n[x] + '</b><em>' + p3M1(tdkPay(S, p, x)) + '</em><small>' + (an[x].yes ? 'Says yes' : 'Says no') + '</small></button>'; }).join('') + '</div>' +
    '<div class="sb">How long</div><div class="fcs">' + [1, 2, 3].map(function (n) { return '<button class="' + (k.y === n ? 'on' : '') + '" data-act="tdk-set" data-v="y|' + n + '" aria-pressed="' + (k.y === n) + '"><b>' + p3Pl(n, 'year') + '</b><small>To S' + (S.season + n) + '</small></button>'; }).join('') + '</div>';
  h += '<div class="tdka ' + (a.yes ? 'y' : 'n') + '"><b>' + (a.yes ? 'The answer is yes' : 'The answer is no') + '</b><small>' + (a.yes ? ed < 6 ? 'Just enough. A bad run could change it.' : 'With some to spare.' : a.why.charAt(0).toUpperCase() + a.why.slice(1) + '.' + (yes ? ' ' + TDK.n[yes] + ' would be enough.' : '')) + '</small><div class="tdkz"><i style="width:' + (a.team / top * 100).toFixed(1) + '%;background:#33416e"></i><i style="width:' + (a.loy / top * 100).toFixed(1) + '%;background:#8a94b8"></i><i style="width:' + (a.wage / top * 100).toFixed(1) + '%;background:var(--tc)"></i><u style="left:' + clamp(a.dem / top * 100, 3, 97).toFixed(1) + '%"></u></div><p><span><i style="background:#33416e"></i>Team</span><span><i style="background:#8a94b8"></i>Loyalty</span><span><i style="background:var(--tc)"></i>Pay</span><span><i class="l"></i>Asks for</span></p></div>';
  return h + '</div><div class="p3ft"><button class="cta' + (b || !a.yes ? ' off' : '') + '" data-act="tdk-go"' + (b || !a.yes ? ' disabled' : '') + '>' + (b || (a.yes ? 'Offer ' : 'Says no to ') + p3M1(tdkPay(S, p, k.lvl)) + (a.yes ? ' a year' : '')) + '</button><p class="tdkl"><button ' + leadLink('td', t, p) + '>Full profile</button><span>You can undo it until the winter.</span></p></div></section>';
}
if (typeof A !== 'undefined') (function () {
  A['tdk-set'] = function (d) { if (!tdkOpen(S)) return; var v = String(d.v).split('|'), k = tdkState(S); if (v[0] === 'lvl' && TDK.pay[v[1]]) k.lvl = v[1]; if (v[0] === 'y') k.y = clamp(+v[1] || 2, 1, 3); save(); render(); };
  A['tdk-go'] = function () { if (tdkOffer(S)) { save(); render(); } };
  A['tdk-undo'] = function () { var t = tdkOpen(S); if (!t) return; tdkState(S).deal = null; save(); render(); };
  /* going after somebody else ends the new deal */
  var o0 = A['off-td']; if (o0) A['off-td'] = function (d) { if (d.v && tdkOpen(S)) tdkState(S).deal = null; return o0.apply(this, arguments); };
})();
