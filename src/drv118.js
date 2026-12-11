/* ===== 3.0-b2: the office, drivers. The player's calls replace the AI principal's own driver picks for his team only:
     renew     a driver whose contract ends this season, for 1-3 years
     release   let a driver go in the winter (his contract is paid off, half of what is left)
     sign      a driver whose contract ends elsewhere, an F1 reserve, or an F2 driver ready for F1 (needs a free seat)
   The driver answers at once, by rule (no re-roll on reload): the team's standing and prestige, the principal's reputation and
   the pay level against what a driver of his rating expects, and against his own team when he has a good one. The deal is
   recorded now and honoured in the winter market; seats nobody decided are filled by the AI principal as before. ===== */
var DRV = { v: 1, pay: { fair: 1, plus: 1.3, max: 1.6 }, app: { fair: 0, plus: 12, max: 22 }, loyal: 10, noise: 8, rep: 0.3, repMax: 12, own: 0.6, fee: 0.5 };
function drvTeam(S) { return typeof offMyTeam === 'function' ? offMyTeam(S) : null; }
function drvState(S) { var o = offState(S); if (!o.drv || o.drv.s !== S.season) o.drv = { s: S.season, deal: {}, out: {}, ans: {}, lvl: (o.drv && o.drv.lvl) || 'fair' }; if (!o.dlog) o.dlog = []; return o.drv; }
function drvF1(S) { var v = worldView(S, 'f1'); return v.drivers.concat(v.reserves); }
function drvFind(S, uid) { var r = null; ['f1', 'f2'].some(function (l) { var v = worldView(S, l); return v.drivers.concat(v.reserves).some(function (d) { if (d.uid === uid) { r = { d: d, l: l, res: v.reserves.indexOf(d) >= 0 }; return true; } return false; }); }); return r; }
/* the constructors' order as a driver reads it: this season's points once there are any, otherwise the cars */
function drvPos(S, t) {
  var any = S.teams.some(function (x) { return x.pts > 0; });
  var o = S.teams.slice().sort(function (a, b) { return any ? b.pts - a.pts : teamPower(b) - teamPower(a); });
  return o.indexOf(t) + 1;
}
function drvAppeal(S, t) { return (11 - drvPos(S, t)) * 6 + (t.prestige || 5) * 2.5; }
function drvRepEdge(S) { var me = typeof mgrPerson === 'function' ? mgrPerson(S) : null; return me && typeof stfRep === 'function' ? Math.min(DRV.repMax, DRV.rep * stfRep(S, me)) : 0; }
function drvDemand(S, d, own) { var b = (ovr(d) - 72) * 3.2 + (d.age <= 24 && (d.pot || 0) >= 88 ? 6 : 0); return Math.max(b, own ? DRV.own * drvAppeal(S, own) : 0); }
function drvPay(S, t, d, lvl) { return Math.round(payFor(ovr(d), 0.75) * (typeof leadPayMul === 'function' ? leadPayMul(S, t) : 1) * DRV.pay[lvl] * 10) / 10; }
/* who sits in the player's car next season: contracts running on, renewals and signings, minus releases */
function drvNext(S, t) {
  var st = drvState(S), N = S.season + 1, out = [];
  S.drivers.forEach(function (d) { if (d.team === t.id && d.con && d.con.end >= N && !st.out[d.uid]) out.push(d.uid); });
  Object.keys(st.deal).forEach(function (u) { if (out.indexOf(u) < 0) out.push(u); });
  return out;
}
function drvBudget(S, t, extra) {
  if (typeof leadDriverBudget !== 'function') return true;
  var st = drvState(S), N = S.season + 1, sum = 0;
  drvNext(S, t).forEach(function (u) { var x = st.deal[u], f = x ? null : drvFind(S, u); sum += x ? x.pay : f && f.d.con ? f.d.con.pay : 0; });
  return sum + (extra || 0) <= leadDriverBudget(S, t) * 1.1;
}
/* available to sign: contracts ending at other F1 teams, F1 reserves, F2 drivers ready for F1 */
function drvMarket(S) {
  var t = drvTeam(S); if (!t) return [];
  var f1 = worldView(S, 'f1'), f2 = worldView(S, 'f2'), out = [];
  f1.drivers.forEach(function (d) { if (d.team !== t.id && d.con && d.con.end <= S.season && d.uid !== S.playerUid) out.push(d); });
  f1.reserves.forEach(function (d) { if (d.uid !== S.playerUid) out.push(d); });
  f2.drivers.concat(f2.reserves).forEach(function (d) { if (d.uid !== S.playerUid && worldQualifiesF1(d)) out.push(d); });
  return out.filter(function (d) { return d.age < AGEING.retireAt - 1; }).sort(function (a, b) { return worldRankCandidate(b) - worldRankCandidate(a); });
}
/* the answer: appeal + pay + reputation + a fixed personal lean against what he expects */
function drvAnswer(S, t, d, kind, lvl, yrs) {
  var f = drvFind(S, d.uid), own = kind === 'sign' && f && f.l === 'f1' && !f.res && d.team >= 0 && d.team !== t.id ? S.teams[d.team] : null;
  var app = drvAppeal(S, t) + DRV.app[lvl] + drvRepEdge(S) + (kind === 'renew' ? DRV.loyal : 0) + DRV.noise * hgauss(d.uid + '|' + t.id + '|drv|' + S.season);
  var dem = drvDemand(S, d, own), why = null;
  if (yrs > 1 && d.age >= 35) why = 'one year at a time at his age';
  else if (app < dem) why = own && DRV.own * drvAppeal(S, own) > (ovr(d) - 72) * 3.2 ? 'he would rather stay at ' + own.name : 'he expects a better team or more money';
  return { yes: !why, why: why, app: Math.round(app), dem: Math.round(dem) };
}
/* the player's offer (renew or sign): checks seats and budget, asks the driver, records the deal */
function drvOffer(S, uid, kind, yrs, lvl) {
  var t = drvTeam(S); if (!t) return { yes: false, why: 'no team' };
  var st = drvState(S), f = drvFind(S, uid); lvl = lvl || st.lvl || 'fair'; yrs = clamp(yrs || 1, 1, 3);
  if (!f) return { yes: false, why: 'not found' };
  var d = f.d, N = S.season + 1;
  if (kind === 'renew' && !(f.l === 'f1' && !f.res && d.team === t.id && d.con && d.con.end === S.season)) return { yes: false, why: 'not his last year' };
  if (kind === 'sign' && drvMarket(S).indexOf(d) < 0) return { yes: false, why: 'not on the market' };
  if (st.deal[uid]) return { yes: false, why: 'already agreed' };
  var seats = drvNext(S, t).length; if (seats >= 2) return { yes: false, why: 'no free seat for next season' };
  var pay = drvPay(S, t, d, lvl); if (!drvBudget(S, t, pay)) return { yes: false, why: 'over the driver budget' };
  var a = drvAnswer(S, t, d, kind, lvl, yrs); st.ans[uid] = { k: kind, lvl: lvl, y: yrs, yes: a.yes, why: a.why };
  if (a.yes) { st.deal[uid] = { k: kind, t: t.id, y: yrs, pay: pay, n: d.name }; delete st.out[uid]; }
  return a;
}
function drvRelease(S, uid, on) {
  var t = drvTeam(S); if (!t) return false; var st = drvState(S), d = S.drivers.filter(function (x) { return x.uid === uid && x.team === t.id; })[0];
  if (!d) return false; if (on === false) { delete st.out[uid]; return true; }
  delete st.deal[uid]; st.out[uid] = { fee: d.con && d.con.end > S.season ? Math.round(DRV.fee * d.con.pay * (d.con.end - S.season) * 10) / 10 : 0 };
  return true;
}
function drvCancel(S, uid) { var st = drvState(S); delete st.deal[uid]; delete st.out[uid]; }
(function () {
  /* the market itself: the player's deals go in before it runs; the AI principal keeps the seats nobody decided */
  if (typeof worldNewSeason === 'function') { var w0 = worldNewSeason; worldNewSeason = function (g, log) {
    var t = g.world && g.world.advanced !== g.season ? drvTeam(g) : null, st = t ? drvState(g) : null, N = g.season + 1, mark = [];
    if (t) {
      g._drvT = t.id;
      Object.keys(st.out).forEach(function (u) { var d = g.drivers.filter(function (x) { return x.uid === u && x.team === t.id; })[0]; if (!d) return;
        var fee = st.out[u].fee || 0; if (fee && t.fin) t.fin.cash -= fee; if (d.con && d.con.end > g.season) d.con = Object.assign({}, d.con, { end: g.season }); d._drvOut = t.id; mark.push(d);
        g.mgr.off.dlog.push({ s: N, k: 'out', n: d.name, fee: fee }); pushNews(g, { k: 'garage', kick: 'MARKET', t: t.id, s: N, r: 0, head: t.name + ' release ' + d.name, sub: fee ? 'His contract is paid off for about $' + fee + 'M.' : 'His contract is not renewed.' }); });
      Object.keys(st.deal).forEach(function (u) { var x = st.deal[u], f = drvFind(g, u); if (!f) return; var d = f.d;
        if (x.k === 'renew') { if (d.team === t.id) d.con = { len: x.y, end: g.season + x.y, pay: x.pay }; }
        else d._drvSign = t.id;
        d._drvDeal = x; mark.push(d); });
    }
    var r;
    try { r = w0.apply(this, arguments); }
    finally {
      if (t) {
        delete g._drvT;
        mark.forEach(function (d) { var x = d._drvDeal; if (x) { var here = g.drivers.indexOf(d) >= 0 && d.team === t.id;
            if (here) d.con = { len: x.y, end: g.season + x.y, pay: x.pay };
            g.mgr.off.dlog.push({ s: N, k: x.k, n: d.name, y: x.y, pay: x.pay, ok: here });
            if (x.k === 'sign') pushNews(g, { k: 'garage', kick: 'MARKET', t: t.id, s: N, r: 0, head: here ? d.name + ' joins ' + t.name : d.name + ' does not arrive at ' + t.name, sub: here ? x.y + '-year deal, about $' + x.pay + 'M a year.' : 'He left the sport before the season.' }); }
          delete d._drvSign; delete d._drvOut; delete d._drvDeal; });
        g.mgr.off.drv = null;
      }
    }
    return r;
  }; }
  /* each vacancy: the player's signing takes his own seat; nobody else can take a man the player signed; his team will not re-sign a man he let go */
  if (typeof leadPickAffordable === 'function') { var p0 = leadPickAffordable; leadPickAffordable = function (g, t, pool, here) {
    var mt = g._drvT; if (mt == null) return p0.apply(this, arguments);
    if (t.id === mt) for (var i = 0; i < pool.length; i++) if (pool[i]._drvSign === mt) return pool.splice(i, 1)[0];
    var ok = pool.filter(function (d) { return d._drvSign == null && !(t.id === mt && d._drvOut === mt); });
    if (ok.length === pool.length) return p0.apply(this, arguments);
    var d = p0.call(this, g, t, ok.slice(), here) || ok[0]; if (!d) return null;
    pool.splice(pool.indexOf(d), 1); return d;
  }; }
})();
/* ---- the drivers card on the manager screen (plain controls; the full office screen comes with the UI pass) ---- */
function drvCardHTML() {
  var t = drvTeam(S); if (!t) return '';
  var st = drvState(S), N = S.season + 1, mine = S.drivers.filter(function (d) { return d.team === t.id; }), seats = drvNext(S, t).length;
  var ans = function (u) { var a = st.ans[u]; return a ? '<small class="' + (a.yes ? '' : 'dim') + '">' + (a.yes ? 'Agreed: ' + a.y + ' yr' + (a.y > 1 ? 's' : '') + ', ' + ({ fair: 'fair pay', plus: 'pay +30%', max: 'pay +60%' })[a.lvl] : 'Said no (' + a.lvl + ', ' + a.y + ' yr): ' + esc(a.why)) + '</small>' : ''; };
  var h = '<div class="card stack"><h3>Drivers</h3><p class="dim" style="margin:0">Seats taken for season ' + N + ': ' + seats + ' of 2. Seats you leave open are filled by your judgement as principal in the winter.</p>';
  h += '<div class="row" style="flex-wrap:wrap;gap:6px"><small class="dim">Offer pay:</small>' + [['fair', 'Fair'], ['plus', '+30%'], ['max', '+60%']].map(function (x) { return '<button class="btn sm ' + (st.lvl === x[0] ? 'pri' : '') + '" data-act="drv-lvl" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
  mine.forEach(function (d) {
    var last = d.con && d.con.end === S.season, deal = st.deal[d.uid], out = st.out[d.uid];
    h += '<div class="stack" style="gap:6px"><b>' + esc(d.name) + ' <span class="dim">' + ovr(d) + ' · age ' + d.age + ' · ' + (d.con ? 'to S' + d.con.end + ', ' + payTxt(d.con.pay) : '') + '</span></b><div class="row" style="flex-wrap:wrap;gap:6px">' +
      (last && !deal && !out ? [1, 2, 3].map(function (y) { return '<button class="btn sm" data-act="drv-renew" data-v="' + d.uid + '|' + y + '">Renew ' + y + ' yr</button>'; }).join('') : '') +
      (deal ? '<button class="btn sm" data-act="drv-cancel" data-v="' + d.uid + '">Undo renewal</button>' : '') +
      (out ? '<button class="btn sm pri" data-act="drv-keep" data-v="' + d.uid + '">Released' + (out.fee ? ' ($' + out.fee + 'M)' : '') + ' · undo</button>' : '<button class="btn sm" data-act="drv-out" data-v="' + d.uid + '">' + (last ? 'Let go' : 'Release (pay off)') + '</button>') +
      '</div>' + ans(d.uid) + '</div>';
  });
  var mk = drvMarket(S).slice(0, 8);
  if (mk.length) h += '<details><summary>On the market (' + mk.length + ' best)</summary><div class="stack" style="gap:8px;margin-top:8px">' + mk.map(function (d) {
    var f = drvFind(S, d.uid), from = f.l === 'f2' ? 'F2' : f.res ? 'F1 reserve' : S.teams[d.team] ? S.teams[d.team].name : '', deal = st.deal[d.uid];
    return '<div class="stack" style="gap:4px"><span>' + esc(d.name) + ' <span class="dim">' + ovr(d) + ' · age ' + d.age + ' · ' + esc(from) + ' · asks ~' + payTxt(drvPay(S, t, d, 'fair')) + '</span></span><div class="row" style="flex-wrap:wrap;gap:6px">' +
      (deal ? '<button class="btn sm pri" data-act="drv-cancel" data-v="' + d.uid + '">Signed for S' + N + ' · undo</button>' : [1, 2, 3].map(function (y) { return '<button class="btn sm" data-act="drv-sign" data-v="' + d.uid + '|' + y + '">Offer ' + y + ' yr</button>'; }).join('')) + '</div>' + ans(d.uid) + '</div>';
  }).join('') + '</div></details>';
  return h + '</div>';
}
(function () {
  if (typeof A === 'undefined') return;
  var go = function (f) { return function (d) { if (!drvTeam(S)) return; f(d); save(); render(); }; };
  A['drv-lvl'] = go(function (d) { drvState(S).lvl = d.v; });
  A['drv-renew'] = go(function (d) { var p = String(d.v).split('|'); drvOffer(S, p[0], 'renew', +p[1]); });
  A['drv-sign'] = go(function (d) { var p = String(d.v).split('|'); drvOffer(S, p[0], 'sign', +p[1]); });
  A['drv-out'] = go(function (d) { drvRelease(S, d.v); });
  A['drv-keep'] = go(function (d) { drvRelease(S, d.v, false); });
  A['drv-cancel'] = go(function (d) { drvCancel(S, d.v); });
  if (typeof vMgr === 'function') { var v0 = vMgr; vMgr = function () { var h = v0.apply(this, arguments); try { var c = drvCardHTML(); if (c) h = h.replace('<div class="card"><h3 style="margin-bottom:8px">Constructors</h3>', c + '<div class="card"><h3 style="margin-bottom:8px">Constructors</h3>'); } catch (e) { } return h; }; }
})();
