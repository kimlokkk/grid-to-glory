'use strict';
/* ===== 3.15 (own233.js): buy a team =====
   After the last race a principal with money of their own can buy a team that is for sale under the takeover rule (tko147: bottom
   three in 7 of 8 seasons with little money or old buildings, or investors who left). From the next season they are its owner
   and its principal. Nobody can sack them. An empty bank can.
   Price     OWNB.price of what the team is worth (ownbVal). You choose how much of your own money goes in, at most OWNB.maxIn;
             the rest stays at home and is never touched. The bank lends up to OWNB.debt of the team's worth, OWNB.rate over OWNB.years.
   The bank  is the team's own account. Every race it gets its part of the sponsors and prize money and pays its part of the wages,
             the engine, factory and travel, the loan and the car. The money for the car (t.fin) is what you decide to put in:
             no gift from the game (RD2.floor), no money lost over the winter. Drivers cost what is in their contracts, a better factory
             costs more to run (OWNB.ops).
   Empty     when the bank will not last, a warning with the round and the sum. Still empty at that round: the bank takes the team,
             it is for sale in the winter (tko147), and you look for a job with OWNB.fall points less rating.
   Moves     put in your own money (OWNB.topUp a season), borrow, take money out (half of last season's profit, once a season,
             OWNB.keep must stay), sell after the last race (from the third season).
   Wages     a principal now keeps OWNB.net of the salary: the way for somebody who never drove to save for a team.
   Heritage teams keep their name and colours (her159). No dice anywhere in this file. */
var OWNB = { v: 1, on: true, price: 0.6, maxIn: 150, pot: 20, debt: 0.35, rate: 0.05, years: 12, topUp: 25, keep: 20, minCar: 30, maxCar: 80, step: 5, sell: 0.85, sellLow: 0.6, sellFrom: 3, fall: 7, net: 0.55, low: 4, grace: 3, ops: [40, 5], shock: 10, bonus: [150, 0.6] };
/* factory and travel: more for a better factory */
function ownbOps(t) { return Math.round(OWNB.ops[0] + OWNB.ops[1] * (t.fac ? t.fac.lvl : 3)); }
function ownb(S) { var o = S && S.mgr && S.mgr.own; return o && S.mode === 'pro' ? o : null; }
/* the team you own (null while you do not run one) */
function ownbTeam(S) { var o = ownb(S); return o && !o.bust && !o.voted ? S.teams[o.t] || null : null; }
function ownbIs(S, t) { return !!(t && ownbTeam(S) === t); }
function ownbR(v) { return Math.round(v * 10) / 10; }
function ownbVal(S, t) { return Math.round(0.7 * ((t.fin && t.fin.rev) || 140) + 12 * (t.prestige || 5) + 8 * (t.fac ? t.fac.lvl : 3)); }
function ownbPrice(S, t) { return Math.round(ownbVal(S, t) * OWNB.price); }
function ownbLoanMax(S, t) { return Math.floor(ownbVal(S, t) * OWNB.debt); }
/* one year's payment on a loan of v */
function ownbPay(v) { var r = OWNB.rate; return v > 0 ? v * r / (1 - Math.pow(1 + r, -OWNB.years)) : 0; }
function ownbCash(S) { return S.wallet ? S.wallet.balance : 0; }
function ownbPost(S, k, v, l) { if (!S.wallet || !Number.isFinite(v) || Math.abs(v) < 0.05) return; walletPost(S, 'own:' + S.season + ':' + S.round + ':' + k + ':' + S.wallet.ledger.length, ownbR(v), l); }
function ownbOver(S) { return S.round >= seasonRounds(S); }

/* ---------- which teams are for sale after the last race: the takeover rule, with this season's table ---------- */
function ownbSeas(S, t) {
  var n = S.teams.length, since = t.tko ? t.tko.s : 0, L = [];
  for (var s = S.season - TK2.win + 1; s <= S.season; s++) {
    var r = s === S.season ? { s: s, pos: teamStandings(S).indexOf(t) + 1 } : (t.sh || []).filter(function (x) { return x.s === s; })[0];
    if (r) L.push({ s: s, pos: r.pos, low: s >= since && r.pos >= n - TK2.bot + 1 });
  }
  return L;
}
function ownbSale(S) {
  if (!OWNB.on || TK2.off || !tkoOn(S) || !ownbOver(S) || S.season < TKO.from || S.season < S.tko.from) return [];
  var open = S.season - (S.tko.last || -99) >= TK2.gap, cash = S.teams.map(function (t) { return t.fin ? t.fin.cash : 0; }), fac = S.teams.map(function (t) { return t.fac ? t.fac.lvl : 3; });
  var low = function (a, i) { return a.filter(function (v) { return v < a[i]; }).length < TKO.low; };
  var L = S.teams.map(function (t, i) {
    if (ownbIs(S, t)) return null; if (t.tko && t.tko.quit && t.tko.quit <= S.season) return { t: t, k: 99, sum: 0 };
    var q = ownbSeas(S, t).filter(function (x) { return x.low; }); return open && q.length >= TK2.need && (low(cash, i) || low(fac, i)) ? { t: t, k: q.length, sum: q.reduce(function (a, x) { return a + x.pos; }, 0) } : null;
  }).filter(Boolean);
  return L.sort(function (a, b) { return b.k - a.k || b.sum - a.sum; }).slice(0, TK2.max);
}
/* may this principal buy now? */
function ownbCan(S) { var m = S && S.mgr; return !!(OWNB.on && m && mgrOn(S) && !m.own && !m.buy && !m.offer && !m.open && (m.stage === 'tp' || m.stage === 'pool') && ownbOver(S) && mgrPerson(S)); }
function ownbList(S) { return ownbCan(S) ? ownbSale(S) : []; }

/* when a lot of money comes in, the people who earn it want their part */
function ownbExtra(inc) { return Math.max(0, inc - OWNB.bonus[0]) * OWNB.bonus[1]; }
/* ---------- what a season costs and brings, at place p ---------- */
function ownbYear(S, t, p) {
  var f = t.fin, py = teamPayroll(S, t), tp = t.dev.tp, st = py.st - (tp && tp.con && !tp.con.own4 ? tp.con.pay : 0), eng = t.eng && !t.eng.works ? MFR.fee : 0, pz = FIN.prize[clamp(p, 1, FIN.prize.length) - 1];
  var car = ((f.bd && f.bd.fund) || f.fund) + ((f.bd && f.bd.fac) || 0) + LEAD.prizeIn * (f.pz || 22);   /* what the team spends in a year: its fund and the prize money paid during the season */
  return { spon: f.spon, pz: pz, pay: py.dr + st + finAcad(S, t) + ownbExtra(f.spon + pz), eng: eng, ops: ownbOps(t) + (own4(S) && ownbIs(S, t) ? own4(S).fm || 0 : 0), car: clamp(Math.round(car / 5) * 5, OWNB.minCar, OWNB.maxCar) };
}
function ownbNet(y, loan) { return y.spon + y.pz - y.pay - y.eng - y.ops - y.car - ownbPay(loan || 0); }
/* how long the pot lasts at 9th place when a sponsor worth OWNB.shock leaves */
function ownbRisk(S, t, put, loan) {
  var pot = put + loan - ownbPrice(S, t), n = ownbNet(ownbYear(S, t, S.teams.length - 1), loan) - OWNB.shock, y = n >= 0 ? 99 : pot / -n;
  return { pot: pot, net: n, y: y, k: pot < OWNB.pot ? 'no' : y < 3 ? 'high' : y < 6 ? 'mid' : 'low' };
}
/* the sum you must bring at least */
function ownbLeast(S, t, loan) { return Math.max(0, ownbPrice(S, t) + OWNB.pot - loan); }

/* ---------- names ---------- */
function ownbNames(S) { var n = {}, c = {}; S.teams.forEach(function (t) { [t].concat(t.was || []).forEach(function (w) { if (w.name) n[w.name.toLowerCase()] = 1; if (w.short) c[w.short] = 1; }); }); return { n: n, c: c }; }
function ownbNameBad(S, t, nm, sh) {
  var U = ownbNames(S); nm = String(nm || '').trim(); sh = String(sh || '').toUpperCase();
  if (nm.length < 3) return ['Give the team a name', 'Three letters or more.']; if (U.n[nm.toLowerCase()]) return ['That name is taken', 'A team races or raced under it.'];
  if (!/^[A-Z]{3}$/.test(sh)) return ['Three letters for the short name', 'It stands in the timing tower.']; if (U.c[sh]) return [sh + ' is taken', 'Another team has these three letters.'];
  return null;
}
function ownbShort(S, nm) {
  var U = ownbNames(S).c, w = String(nm || '').normalize('NFD').toUpperCase().replace(/[^A-Z]/g, ''), a = w[0] || 'X';
  for (var i = 1; i < w.length; i++) for (var j = i + 1; j < w.length; j++) if (!U[a + w[i] + w[j]]) return a + w[i] + w[j];
  for (var k = 0; k < 676; k++) { var c = a + String.fromCharCode(65 + Math.floor(k / 26)) + String.fromCharCode(65 + k % 26); if (!U[c]) return c; } return a + 'XX';
}

/* ---------- buy: the money goes now, the team is yours when the new season starts ---------- */
function ownbBuy(S, id, d) {
  var x = ownbList(S).filter(function (q) { return q.t.id === id; })[0]; if (!x) return false;
  var t = x.t, her = herOf(t), keep = her || !!d.keep, put = Math.round(d.put), loan = Math.round(d.loan || 0), price = ownbPrice(S, t);
  if (!(put >= 0) || put > OWNB.maxIn || put > ownbCash(S) + 1e-6 || !(loan >= 0) || loan > ownbLoanMax(S, t) || put + loan < price + OWNB.pot) return false;
  if (!keep && ownbNameBad(S, t, d.name, d.short)) return false;
  S.mgr.buy = { t: id, s: S.season + 1, put: put, loan: loan, price: price, val: ownbVal(S, t), keep: keep, name: keep ? t.name : String(d.name).trim().slice(0, 22), short: keep ? t.short : String(d.short).toUpperCase(), b: d.b, s2: d.s, a: d.a, sh: d.sh };
  ownbPost(S, 'buy', -put, 'Your money for ' + S.mgr.buy.name);
  pushNews(S, { k: 'garage', kick: 'TAKEOVER TALK', t: id, head: S.mgr.name + ' agrees to buy ' + t.name, sub: 'The deal is done when the new season starts. ' + S.mgr.name + ' will be the owner and the team principal.' });
  return true;
}
function ownbUndo(S) { var b = S.mgr && S.mgr.buy; if (!b || !ownbOver(S)) return false; delete S.mgr.buy; ownbPost(S, 'undo', b.put, 'You did not buy ' + S.teams[b.t].name); S.news = (S.news || []).filter(function (n) { return !(n.kick === 'TAKEOVER TALK' && n.t === b.t && n.s === S.season); }); return true; }
/* a principal who goes, and the best free one in their place */
function ownbLeave(S, X, me) {
  var N = S.season, pool = leadPool(S); leadRelease(S, me, N, false); me.status = 'free'; me.idle = 0; pool.tp = pool.tp.filter(function (q) { return q !== me; });
  var alt = pool.tp.filter(function (q) { return q.status !== 'retired' && !q.me; }).sort(function (a, b) { return b.skill - a.skill; })[0] || leadNewPerson(S, 'tp', {}, false);
  pool.tp = pool.tp.filter(function (q) { return q !== alt; }); alt.con = staffCon(S, alt.skill, false); alt.con.end = N + alt.con.len - 1; X.dev.tp = alt; leadHire(S, alt, X, N, 'tp'); return alt;
}
function ownbCon(S, me) { me.con = { len: 50, end: S.season + 50, pay: 0, own: 1 }; }
function ownbFresh(S) { var m = S.mgr; m.pat = 100; m.bd = { s: S.season, adj: 0, hist: [] }; delete m.prt; if (m.fbl) { m.fbl.q = {}; m.fbl.team = null; m.fbl.a = null; } if (m.off) { m.off.td = null; m.off.drv = null; } if (m.gol) m.gol.ob = null; m.hh = null; m.offer = null; delete m.p3w; }
function ownbTake(S) {
  var m = S.mgr, b = m && m.buy; if (!b || b.s !== S.season) return false; delete m.buy;
  var t = S.teams[b.t], me = mgrPerson(S), N = S.season;
  if (!t || !me || m.stage === 'done') { ownbPost(S, 'back', b.put, 'The sale did not happen'); return false; }
  var from = t.name, X = mgrTeam(S), pool = leadPool(S), gone = null;
  if (!b.keep) {
    t.was = (t.was || []).concat([{ name: t.name, short: t.short, color: t.color, until: N - 1 }]); t.name = b.name; t.short = b.short; t.color = b.b; t.liv = { b: b.b, s: b.s2, a: b.a, p: 'duo', pod: 's', halo: 'a', own: 1 };
    S.bdg = S.bdg || {}; S.bdg[t.name] = { sh: b.sh, a: b.a }; ownbBdg(S);
    var P = t.spxP && t.spxP.partners; if (P && P.length) { gone = P.slice().sort(function (p, q) { return p.v - q.v; })[0]; t.spxP.partners = P.filter(function (p) { return p !== gone; }); t.fin.spon -= gone.v; t.fin.rev -= gone.v; if (t.fin.bd) t.fin.bd.spon -= gone.v; }
  }
  t.tko = { s: N, owner: m.name, kind: 'me', left: 0, paid: N, own: 1, me: 1 }; if (S.tko) { S.tko.last = Math.max(S.tko.last || -99, N - 1); S.tko.list.push({ s: N, id: t.id, from: from, fromSh: b.keep ? t.short : t.was[t.was.length - 1].short, to: t.name, sh: t.short, owner: m.name, kind: 'me', td: null, tp: m.name }); }
  if (X !== t) {
    var old = t.dev.tp; if (X) ownbLeave(S, X, me); if (old && old !== me) { leadRelease(S, old, N, false); old.status = 'free'; old.idle = 0; pool.tp.push(old); }
    pool.tp = pool.tp.filter(function (q) { return q !== me; }); t.dev.tp = me; ownbCon(S, me); leadHire(S, me, t, N, 'tp'); m.log.push({ s: N, k: 'in', t: t.id });
  }
  ownbCon(S, me); m.stage = 'tp'; ownbFresh(S);
  var y = ownbYear(S, t, 9), f = t.fin, more = Math.max(0, ownbR(y.car - f.fund - ((f.bd && f.bd.fac) || 0))); f.fund += more; f.cash += more; f.loan = 0; f.debt = 0; f.bonus = 0; f.paidPz = 0; f.paidSp = 0;
  m.own = { v: 1, t: t.id, s: N, from: from, price: b.price, put: b.put, home: ownbR(ownbCash(S)), bank: b.put + b.loan - b.price, loan: b.loan, pay: ownbPay(b.loan), car: y.car, inS: { s: N, v: 0 }, out: 0, tookS: 0, hist: [{ s: N - 1, val: b.val }] };
  ownbOpen(S); mgrGhost(S); if (typeof tprSync === 'function') tprSync(S); if (typeof brdTarget === 'function') t.dev.target = brdTarget(S, t);
  pushNews(S, { k: 'garage', kick: 'TAKEOVER', t: t.id, s: N, r: 0, own: 1, opf: 1, her: 1, head: m.name + ' buys ' + from + (b.keep ? '' : ': it races as ' + t.name), sub: 'Owner and team principal in one. Drivers and staff keep their contracts.' + (gone ? ' ' + gone.n + ' leaves with the old name.' : '') });
  return true;
}
function ownbBdg(S) { if (typeof OWNB_LG === 'undefined') return; var B = S && S.bdg; if (B) Object.keys(B).forEach(function (k) { OWNB_LG[k] = B[k]; }); }
var OWNB_LG = {};

/* ---------- the season's money ---------- */
var OWNB_IN = ['spon', 'pz'], OWNB_OUT = ['pay', 'eng', 'ops', 'loan', 'car', 'proj'];
function ownbOpen(S) {   /* round 0: what this season brings and costs, as the contracts stand */
  var o = ownb(S), t = ownbTeam(S); if (!t) return; var f = t.fin, py = teamPayroll(S, t), eng = f.bd && f.bd.s === S.season ? f.bd.eng || 0 : 0;
  if (o.ask != null && o.ask !== eng) { f.fund += eng - o.ask; f.cash += eng - o.ask; } delete o.ask;
  o.y = { s: S.season, tot: { spon: ownbR(f.spon + own3Rec(S)), pz: ownbR(f.pz), pay: ownbR(py.dr + py.st + finAcad(S, t) + (o.wb || 0) + ownbExtra(f.spon + f.pz + own3Rec(S))), eng: o.engpre === S.season || o.engnew === S.season ? 0 : ownbR(eng), ops: ownbOps(t) + (own4(S) ? o.fy || 0 : 0), loan: ownbR(o.pay), car: o.car, proj: own3PjYear(S) }, got: {}, bon: 0, seen: f.paidSp || 0 };
  OWNB_IN.concat(OWNB_OUT).forEach(function (k) { o.y.got[k] = 0; }); o.wb = 0; delete o.warn; ownbWarn(S);
}
function ownbLeft(S) { var o = ownb(S), y = o.y, v = 0; if (!y || y.s !== S.season) return 0; OWNB_IN.forEach(function (k) { v += y.tot[k] - y.got[k]; }); OWNB_OUT.forEach(function (k) { v -= y.tot[k] - y.got[k]; }); return v; }
function ownbSeason(S) { var y = ownb(S).y, v = y ? y.bon + (y.fx || 0) : 0; if (!y) return 0; OWNB_IN.forEach(function (k) { v += y.tot[k]; }); OWNB_OUT.forEach(function (k) { v -= y.tot[k]; }); return v; }
/* how the bank stands: the race it runs dry, and what is missing to the end of the season */
function ownbState(S) {
  var o = ownb(S), n = seasonRounds(S), left = n - S.round, rem = ownbLeft(S), per = left > 0 ? rem / left : 0, end = o.bank + rem, races = per < 0 ? Math.max(0, Math.floor(o.bank / -per + 1e-9)) : 99;
  return { bank: o.bank, end: end, per: per, races: races, need: Math.ceil(Math.max(0, -Math.min(o.bank, end))), low: o.bank < 0 || end < 0 && races < OWNB.low };
}
function ownbWarn(S) {
  var o = ownb(S), t = ownbTeam(S); if (!t || ownbOver(S)) return false; var x = ownbState(S);
  if (!x.low) { delete o.warn; return false; }
  if (o.warn && o.warn.s === S.season) return false;
  o.warn = { s: S.season, by: Math.min(seasonRounds(S), S.round + Math.max(OWNB.grace, x.races + 1)) };
  pushNews(S, { k: 'garage', kick: 'MONEY', t: t.id, head: 'The money at ' + t.name + ' is running out', sub: '$' + x.need + 'M is needed before the end of round ' + o.warn.by + ', or the bank takes the team.' });
  return true;
}
function ownbRace(S) {   /* after every race: 1/n of everything, and the sponsors' bonuses */
  var o = ownb(S), t = ownbTeam(S); if (!t || !o.y || o.y.s !== S.season) return; var y = o.y, left = seasonRounds(S) - S.round + 1, f = t.fin, b = (f.paidSp || 0) - y.seen;
  if (left < 1) return;
  OWNB_IN.concat(OWNB_OUT).forEach(function (k) { var d = (y.tot[k] - y.got[k]) / left; y.got[k] += d; o.bank += OWNB_IN.indexOf(k) >= 0 ? d : -d; });
  if (b > 0) { y.bon += b; y.seen = f.paidSp; f.cash -= b; o.bank += b; }
  if (f.paidPz) { f.cash -= f.paidPz; f.paidPz = 0; }   /* the prize comes with next season's money, not twice */
  o.hist[0] && (o.val = ownbVal(S, t)); ownbWarn(S);
  own3Race(S);
  if (o.bank < 0 && o.warn && S.round >= o.warn.by) o.bust = { s: S.season, r: S.round };
}
/* ---------- your moves ---------- */
function ownbInLeft(S) { var o = ownb(S), u = o.inS && o.inS.s === S.season ? o.inS.v : 0; return Math.max(0, Math.floor(Math.min((own4(S) ? OWN4.top : OWNB.topUp) - u, ownbCash(S)))); }
function ownbPut(S, v) { var o = ownb(S); if (!ownbTeam(S) || !(v > 0) || v > ownbInLeft(S)) return false; if (!o.inS || o.inS.s !== S.season) o.inS = { s: S.season, v: 0 }; o.inS.v += v; o.put += v; o.bank += v; ownbPost(S, 'in', -v, 'Into your team'); ownbCheck(S); return true; }
function ownbLoanLeft(S) { var t = ownbTeam(S); return t ? Math.max(0, Math.floor(ownbLoanMax(S, t) - ownb(S).loan)) : 0; }
function ownbBorrow(S, v) {
  var o = ownb(S), y = o && o.y; if (!ownbTeam(S) || !(v > 0) || v > ownbLoanLeft(S)) return false;
  o.loan += v; o.bank += v; var p = ownbPay(v), n = seasonRounds(S); o.pay += p; if (y && y.s === S.season && !ownbOver(S)) y.tot.loan = ownbR(y.tot.loan + p * (n - S.round) / n); ownbCheck(S); return true;
}
function ownbOutMax(S) { var o = ownb(S), h = o.hist[o.hist.length - 1]; if (!h || !(h.net > 0) || o.tookS === S.season || h.s !== S.season - 1) return 0; return Math.max(0, Math.floor(Math.min(h.net / 2 * own3Me(S) / 100, Math.min(o.bank, ownbState(S).end) - OWNB.keep))); }
function ownbOut(S, v) { var o = ownb(S); if (!ownbTeam(S) || !(v > 0) || v > ownbOutMax(S)) return false; o.bank -= v; o.out += v; o.tookS = S.season; ownbPost(S, 'out', v, 'Out of your team'); ownbWarn(S); return true; }
/* money for the car: this season's until the last race, then next season's */
function ownbCarOk(S, d) { var o = ownb(S), t = ownbTeam(S), v = o ? o.car + d : 0; if (!t || v < OWNB.minCar || v > OWNB.maxCar) return false; return ownbOver(S) || d > 0 || t.fin.cash >= -d; }
function ownbCar(S, d) { var o = ownb(S), t = ownbTeam(S); if (!ownbCarOk(S, d)) return false; o.car += d; if (!ownbOver(S)) { t.fin.cash += d; t.fin.fund += d; if (o.y) o.y.tot.car += d; ownbCheck(S); } return true; }
function ownbCheck(S) { var o = ownb(S); if (o.warn && !ownbState(S).low) delete o.warn; else ownbWarn(S); }
/* selling: after the last race, from the third season */
function ownbSellWhy(S) { var o = ownb(S); return S.season - o.s + 1 < OWNB.sellFrom ? 'From S' + (o.s + OWNB.sellFrom - 1) : !ownbOver(S) ? 'After the last race' : ''; }
function ownbSellSum(S) { var o = ownb(S), t = ownbTeam(S), low = teamStandings(S).indexOf(t) >= S.teams.length - TK2.bot, k = low ? OWNB.sellLow : OWNB.sell, v = Math.round(ownbVal(S, t) * k), me = own3Me(S); return { k: k, low: low, team: v, bank: o.bank, loan: o.loan, me: me, sum: ownbR(Math.max(0, v + o.bank - o.loan) * me / 100) }; }
function ownbEnd(S, k) {   /* the books of your time as an owner */
  var m = S.mgr, o = m.own, t = S.teams[o.t]; own3Unpaint(S, t, o, 1); (m.ownLog = m.ownLog || []).push({ t: o.t, n: t.name, c: t.color, s: o.s, e: S.season, k: k, put: ownbR(o.put), out: ownbR(o.out), h: o.hist.filter(function (x) { return x.pos; }).map(function (x) { return x.pos; }) }); delete m.own;
}
function ownbSell(S) {
  if (!ownbTeam(S) || ownbSellWhy(S)) return false; var m = S.mgr, o = m.own, t = S.teams[o.t], x = ownbSellSum(S), me = mgrPerson(S);
  var only = !!o.me; if (o.next) own4Undo(S); if (only) own4Out(S); o.out += x.sum; ownbPost(S, 'sell', x.sum, 'You sold ' + t.name); ownbEnd(S, 'sold'); t.tko.quit = S.season; t.tko.sold = 1; t.fin.cash = Math.max(0, t.fin.cash);
  if (only) { t.dev.tp.con = Object.assign(t.dev.tp.con, { end: S.season + 2 }); m.keep = S.season + 1; ownbFresh(S); m.pat = null; m.bd = null; mgrGhost(S); pushNews(S, { k: 'garage', kick: 'OWNERS', t: t.id, head: m.name + ' sells ' + t.name, sub: 'New owners take over in the winter. ' + t.dev.tp.name + ' stays as team principal.' }); return true; }
  me.con = staffCon(S, me.skill, false); me.con.end = S.season + 2; me.con.len = 2; m.keep = S.season + 1; m.pat = null; m.bd = null; brdState(S);
  pushNews(S, { k: 'garage', kick: 'OWNERS', t: t.id, head: m.name + ' sells ' + t.name, sub: 'New owners take over in the winter. ' + m.name + ' stays as team principal, with a contract to S' + me.con.end + '.' }); return true;
}
/* the bank takes the team */
function ownbBust(S) {
  var m = S.mgr, o = m && m.own; if (!o || !o.bust) return false; var t = S.teams[o.t], me = mgrPerson(S), st = typeof tprState === 'function' ? tprState(S) : null, r0 = st ? st.r : 0, N = S.season;
  var W = m.hist.filter(function (h) { return h.s >= o.s && h.t === t.id; }), page = { t: t.id, n: t.name, s: N, r: o.bust.r, put: ownbR(o.put - o.out), home: ownbR(ownbCash(S)), seasons: N - o.s + 1, best: Math.min.apply(null, [teamStandings(S).indexOf(t) + 1].concat(o.hist.filter(function (x) { return x.pos; }).map(function (x) { return x.pos; }))), pods: W.reduce(function (a, h) { return a + (h.pd || 0); }, 0) + S.drivers.reduce(function (a, d) { return a + (d.team === t.id ? d.pods || 0 : 0); }, 0) };
  var only = !!o.me; if (only) own4Out(S); ownbEnd(S, 'bust'); t.tko.quit = N; t.tko.bust = 1; t.fin.cash = Math.max(5, t.fin.cash); t.fin.fund = Math.max(RD2.floor, t.fin.fund);
  if (st) { st.r = +clamp(st.r - OWNB.fall, TPR.lo, TPR.hi).toFixed(1); st.log.push({ s: N, rank: teamStandings(S).indexOf(t) + 1, tg: t.dev.target, pace: null, d: +(st.r - r0).toFixed(1), r: st.r, bust: 1 }); }
  var alt = me && !only ? ownbLeave(S, t, me) : null; if (only && t.dev.tp) t.dev.tp.con = Object.assign(t.dev.tp.con, { end: N + 1 }); if (me) { delete me.con; if (!only) leadPool(S).tp.push(me); if (typeof tprSync === 'function') tprSync(S); }
  m.stage = 'pool'; m.since = N; m.pat = null; m.bd = null; m.log.push({ s: N, k: 'bust', t: t.id }); ownbFresh(S); m.pat = null; m.bd = null; page.r0 = Math.round(r0); page.r1 = st ? Math.round(st.r) : 0; m.bust = page; mgrGhost(S);
  pushNews(S, { k: 'garage', kick: 'OWNERS', t: t.id, head: t.name + ' runs out of money', sub: 'The bank takes the team from ' + m.name + '. It races on' + (alt ? ' with ' + alt.name + ' in charge' : '') + ' and is for sale in the winter.' }); return true;
}
(function () {
  if (typeof startNewSeason !== 'function' || typeof tkoCandidate !== 'function' || typeof mgrOn !== 'function') return;
  /* a team you own, or have just bought, is not sold over your head */
  var hide = function (f0) { return function (S) {
    var id = S && S.mgr ? S.mgr.buy ? S.mgr.buy.t : S.mgr.own ? S.mgr.own.t : null : null, t = id == null ? null : S.teams[id]; if (!t) return f0.apply(this, arguments);
    var k = t.tko; t.tko = { s: 1e6 }; try { return f0.apply(this, arguments); } finally { if (k) t.tko = k; else delete t.tko; }
  }; };
  tkoCandidate = hide(tkoCandidate); if (typeof tk2Watch === 'function') tk2Watch = hide(tk2Watch);
  /* the next owners bring their own colours; the news says why it was for sale */
  var ap0 = tkoApply; tkoApply = function (S) {
    var P = S.tko && S.tko.pend, t = P && P.s === S.season ? S.teams[P.id] : null, k = t && t.tko, n = t && t.name, r = ap0.apply(this, arguments);
    if (t && t.tko && t.tko !== k) { if (t.liv && t.liv.own && t.name !== n) delete t.liv; if (k && (k.sold || k.bust)) (S.news || []).forEach(function (x) { if (x && x.t === t.id && x.s === S.season && (x.kick === 'TAKEOVER' || x.kick === 'RESCUE') && x.sub) x.why9 = k.sold ? 'the owner sold it' : 'the bank took it from its owner'; }); }
    return r;
  };
  /* the winter: the market first (an owner's job is safe), then the money */
  var lm0 = leadMarket; leadMarket = function (S, N) {
    if (own4(S)) { var T4 = ownbTeam(S); S.mgr.own.me.age++; T4.dev.target = 99; return lm0.apply(this, arguments); }   /* own240: you are not on the market, and nobody sacks your principal */
    var t = ownbTeam(S), me = (t || S.mgr && (S.mgr.buy || S.mgr.keep >= S.season)) && mgrPerson(S), g = me && me.age; if (me) { if (t) ownbCon(S, me); me.age = 40; } var r; try { r = lm0.apply(this, arguments); } finally { if (me) me.age = g + me.age - 40; }   /* an owner decides when to stop */
    if (t) { S.mgr.pat = 100; if (mgrTeam(S) !== t) { var o = S.mgr.own, x = Math.max(0, ownbVal(S, t) * OWNB.sell + o.bank - o.loan) * own3Me(S) / 100; o.out += x; ownbPost(S, 'end', x, 'You retired and sold ' + t.name); ownbEnd(S, 'retired'); t.tko.quit = S.season; t.tko.sold = 1; } }
    return r;
  };
  var fs0 = finSeason; finSeason = function (S) {
    var t = ownbTeam(S), o = ownb(S), f = t && t.fin, left = 0, wb = 0; if (!f || S.worldAI) return fs0.apply(this, arguments);
    left = f.cash - (f.paidPz || 0); wb = f.bonus || 0; f.cash = 0; f.debt = 0; f.bonus = 0; f.paidPz = 0; f.loan = 0; var r = fs0.apply(this, arguments);
    o.bank += left; var pos = teamStandings(S).indexOf(t) + 1; o.wb = wb;
    var it = o.loan * OWNB.rate, pr = Math.min(o.loan, Math.max(0, o.y ? o.y.got.loan - it : 0)); o.loan = o.loan - pr < 0.5 ? 0 : o.loan - pr; if (!o.loan) o.pay = 0;
    var net = ownbSeason(S) + left, div = own3Div(S, net); o.bank -= div;
    o.hist.push({ s: S.season, pos: pos, net: ownbR(net), div: ownbR(div), left: ownbR(left), bank: ownbR(o.bank), val: ownbVal(S, t) }); if (o.hist.length > 12) o.hist.splice(1, 1);
    o.ask = t.eng && !t.eng.works ? MFR.fee : 0; f.fund = f.cash = o.car + o.ask; f.lrep = 0; if (f.bd) { f.bd.fund = f.fund; f.bd.debt = 0; f.bd.carry = 0; f.bd.raw = f.fund; } var h = f.hist && f.hist[f.hist.length - 1]; if (h) h.fund = f.fund;
    return r;
  };
  var sn0 = startNewSeason; startNewSeason = function (S) {
    if (S && S.mgr && S.mgr.own) { if (S.mgr.own.bust) ownbBust(S); else if (S.mgr.own.voted) own3Oust(S); }
    var n0 = S && S.season, r = sn0.apply(this, arguments); if (!S || !S.mgr || S.season === n0) return r;
    if (S.mgr.buy) ownbTake(S); else if (own4(S)) { own4Winter(S); own3Winter(S); ownbOpen(S); if (ownbTeam(S).tko) ownbTeam(S).tko.left = 0; } else if (ownbTeam(S)) { var t = ownbTeam(S); ownbCon(S, mgrPerson(S)); own4Start(S); if (own4(S)) own4Winter(S); S.mgr.pat = 100; S.mgr.bd = { s: S.season, adj: 0, hist: [] }; S.mgr.hh = null; own3Winter(S); ownbOpen(S); if (t.tko) t.tko.left = 0; }
    (S.news || []).forEach(function (x) { if (x && x.why9) { x.sub = x.sub.replace('its investors walked away', x.why9).replace(/after \d+ seasons in the bottom two/, 'after ' + x.why9); delete x.why9; } });
    return r;
  };
  var fr0 = finishRace; finishRace = function (S) {
    var q = S && S.mgr && S.mode === 'pro' && !S.worldAI ? S.round : null, r = fr0.apply(this, arguments);
    if (q != null && S.round > q) { if (ownb(S)) ownbRace(S); else if (S.mgr.stage === 'tp' && S.round >= seasonRounds(S) && S.season >= (S.mgr.sal || 0)) { var me = mgrPerson(S), p = me && me.con ? me.con.pay * OWNB.net : 0; if (p > 0 && S.wallet) walletPost(S, 'tp-pay:' + S.season, ownbR(p), 'Team principal, after tax and living'); } }
    return r;
  };
  if (typeof mgrRace === 'function') { var mr0 = mgrRace; mgrRace = function (S) { if (S.mgr && S.mgr.own) { if (S.mgr.own.bust) ownbBust(S); else if (S.mgr.own.voted) own3Oust(S); } return mr0.apply(this, arguments); }; }
  /* an owner has no board, no goals from it, and no calls from other teams */
  var ba0 = brdAsk; brdAsk = function (S) { return ownbTeam(S) ? false : ba0.apply(this, arguments); };
  var go0 = golOb; golOb = function (S) { return ownbTeam(S) ? null : go0.apply(this, arguments); };
  var tw0 = tprWatch; tprWatch = function (S) { return ownbTeam(S) ? [] : tw0.apply(this, arguments); };
  var ht0 = hhTarget; hhTarget = function (S) { var me = !own4(S) && ownbTeam(S) && mgrPerson(S), c = me && me.con; if (!me) return ht0.apply(this, arguments); me.con = null; try { return ht0.apply(this, arguments); } finally { me.con = c; } };
  if (typeof opfOf === 'function') { var op0 = opfOf; opfOf = function (t) { return t && t.tko && (t.tko.me || t.tko.inv) ? null : op0.apply(this, arguments); }; }
  if (typeof ownStyle === 'function') { var os0 = ownStyle; ownStyle = function (k) { return k === 'me' ? 'The owner runs the team from the pit wall.' : os0.apply(this, arguments); }; }
  if (typeof spoFund === 'function') { var sf0 = spoFund; spoFund = function (S, t) { return ownbIs(S, t) ? { raw: S.mgr.own.car, fund: S.mgr.own.car } : sf0.apply(this, arguments); }; }
  /* a running season stays as it is: wages are saved from the next one */
  var mig = migrate; migrate = function () { var g = mig.apply(this, arguments); if (g) ownbBdg(g); if (g && g.mgr && g.mgr.sal == null) g.mgr.sal = g.round > 0 ? g.season + 1 : g.season; return g; };
  /* your badge */
  if (typeof teamLogo === 'function') { var tl0 = teamLogo; teamLogo = function (name, color, size) { var b = OWNB_LG[name]; return b ? ownbLogo(name, color, size || 24, b) : tl0.apply(this, arguments); }; }
})();
