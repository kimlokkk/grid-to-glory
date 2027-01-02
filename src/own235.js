'use strict';
/* ===== 3.16 (own235.js): the owner's year: shares, decisions, big projects =====
   Shares    You start with 100%. A sale (one a season) brings its price into the team's bank: that part of what the team would sell for
             (own3Worth). Three investors, each with one wish: Corvell a profit, the Varga family a place, Quillon a better place every
             time (and 15% more money). They get their part of every profit. After the last race each one's mood moves, by the wish alone.
   The vote  With OWN3.half or more you cannot lose it. With less, everybody under OWN3.out of 100 votes against you; more than half of all
             shares against you, and you are out: your part is paid at own3Worth, OWN3.fall points less rating, and the team races on.
   Decisions five a season, one at a time, open for OWN3.wait rounds; no answer is the second answer. Every effect is an entry of a list
             (fx), and the page writes its lines from the same list: nothing happens that is not on the page.
   Projects  one at a time, paid season by season; stopping loses what is paid. Wind tunnel or simulator to 5 and half the ageing, your own
             engine (no customer fee, the maker belongs to the team), a race school (two more juniors, better coaching).
   No dice: hashes of the career's team and season decide which question comes when. */
var OWN3 = { v: 1, half: 50, out: 40, min: 20, start: 60, fall: 4, wait: 3, sizes: [5, 10, 20, 30], extra: 0.15, at: [3, 7, 11, 15, 19], keep: 9 };
var OWN3_INV = { C: { n: 'Corvell Partners', a: 'Corvell', d: 'Lives off the profit', c: '#33416e' }, V: { n: 'Varga family', a: 'Varga', d: 'Loves racing', c: '#c2307a' }, Q: { n: 'Quillon Group', a: 'Quillon', d: 'Wants to win, pays 15% more', c: '#151a33' } };
var OWN3_PJ = {
  wt: { n: 'New wind tunnel', ic: 'wt', c: 60, y: 3, g: ['Wind tunnel 5.0 of 5', 'It ages half as fast'] },
  sim: { n: 'Driver centre', ic: 'sim', c: 45, y: 2, g: ['Simulator 5.0 of 5', 'It ages half as fast'] },
  eng: { n: 'Your own engine', ic: 'bolt', c: 160, y: 4, g: ['No more $15M a year', 'Your engine, your progress'] },
  sch: { n: 'Race school', ic: 'grad', c: 30, y: 2, g: ['Two more junior places', 'They learn a third faster'] }
};
function own3(S) { var o = ownb(S); if (o && !o.sh) { o.sh = []; o.dq = { s: S.round > 0 ? S.season : 0, L: S.round > 0 ? OWN3.at.map(function () { return { a: 1, skip: 1 }; }) : [], old: [] };   /* a season that runs already stays as it is */ o.rec = []; } return o; }
function own3Me(S) { var o = own3(S); return o ? 100 - o.sh.reduce(function (a, x) { return a + x.p; }, 0) : 100; }
function own3Inv(S, k) { var o = own3(S); return o && o.sh.filter(function (x) { return x.k === k; })[0] || null; }
/* the last place that counts: this season's once it is over */
function own3Pos(S, t) { if (ownbOver(S)) return teamStandings(S).indexOf(t) + 1; var h = (t.sh || []).filter(function (x) { return x.s === S.season - 1; })[0]; return h ? h.pos : S.teams.length; }
function own3Worth(S) { var t = S.teams[ownb(S).t]; return ownbVal(S, t) * (own3Pos(S, t) > S.teams.length - TK2.bot ? OWNB.sellLow : OWNB.sell); }

/* ---------- shares ---------- */
function own3Price(S, k, p) { return Math.round(own3Worth(S) * p / 100 * (k === 'Q' ? 1 + OWN3.extra : 1)); }
function own3SellWhy(S, p) { var o = own3(S); return !ownbTeam(S) ? 'no' : o.sold === S.season ? 'One sale a season' : own3Me(S) - p < OWN3.min ? 'You keep ' + OWN3.min + '% at least' : ''; }
function own3Want(S, k) { var t = S.teams[ownb(S).t], r = own3Pos(S, t), n = S.teams.length; return k === 'V' ? Math.min(n - 1, r) : k === 'Q' ? Math.max(1, r - 2) : 0; }
function own3Sell(S, k, p) {
  if (!OWN3_INV[k] || OWN3.sizes.indexOf(p) < 0 || own3SellWhy(S, p)) return false; var o = own3(S), t = ownbTeam(S), v = own3Price(S, k, p), x = own3Inv(S, k);
  if (x) { x.p += p; x.paid += v; } else o.sh.push({ k: k, p: p, m: OWN3.start, s: S.season, w: own3Want(S, k), paid: v });
  o.bank += v; o.sold = S.season; ownbCheck(S);
  pushNews(S, { k: 'garage', kick: 'OWNERS', t: t.id, head: OWN3_INV[k].n + ' buys ' + p + '% of ' + t.name, sub: S.mgr.name + ' keeps ' + own3Me(S) + '%. $' + v + 'M goes into the team.' }); return true;
}
function own3BackV(S, k) { var x = own3Inv(S, k), t = ownbTeam(S); return x && t ? Math.round(ownbVal(S, t) * OWNB.sell * x.p / 100) : 0; }
function own3Back(S, k) { var o = own3(S), x = own3Inv(S, k), v = own3BackV(S, k); if (!x || !ownbTeam(S) || ownbCash(S) < v) return false; ownbPost(S, 'back' + k, -v, 'Your shares back from ' + OWN3_INV[k].n); o.put += v; o.sh = o.sh.filter(function (y) { return y !== x; }); return true; }
function own3Div(S, net) { var o = own3(S); if (!(net > 0)) return 0; return o.sh.reduce(function (a, x) { x.got = ownbR(net * x.p / 100); return a + x.got; }, 0); }
function own3WantT(S, x) { return x.k === 'C' ? 'A season with a profit' : p3Ord(x.w) + (x.w > 1 ? ' or better' : ' place'); }
/* what a finished season does to a mood: place pos, profit net */
function own3Move(S, x, pos, net) {
  if (x.k === 'C') return net >= 1 ? 12 : -12 - Math.min(13, Math.round(Math.max(0, -net) / 2));
  var d = pos - x.w; return d <= 0 ? (x.k === 'V' ? 10 : 12) : -Math.min(x.k === 'V' ? 24 : 30, (x.k === 'V' ? 8 : 10) * d);
}
function own3NetNow(S) { var t = S.teams[ownb(S).t]; return ownbSeason(S) + (ownbOver(S) ? t.fin.cash : 0); }
function own3Agm(S) {   /* after the last race: the moods, then the vote */
  var o = own3(S), t = S.teams[o.t]; if (o.agm && o.agm.s === S.season || !o.sh.length) return; var pos = teamStandings(S).indexOf(t) + 1, net = own3NetNow(S), me = own3Me(S), no = 0;
  var L = o.sh.map(function (x) { var m0 = x.m, w = own3WantT(S, x); x.m = clamp(x.m + own3Move(S, x, pos, net), 0, 100); var vote = x.m < OWN3.out; if (vote) no += x.p; if (x.k === 'Q' && pos <= x.w) x.w = Math.max(1, x.w - 1); return { k: x.k, p: x.p, m0: m0, m: x.m, w: w, g: x.k === 'C' ? net >= 1 ? 'A profit of ' + ownbM(net) : net <= -1 ? 'A loss of ' + ownbM(-net) : 'No profit' : p3Ord(pos) + ' place', no: vote }; });
  o.agm = { s: S.season, me: me, no: no, L: L, out: me < OWN3.half && no > 50, val: ownbR(own3Worth(S)) }; if (o.agm.out) o.voted = { s: S.season };
}
function own3Oust(S) {
  var m = S.mgr, o = m && m.own; if (!o || !o.voted) return false; var t = S.teams[o.t], me = mgrPerson(S), N = S.season, st = tprState(S), r0 = st ? st.r : 0, x = Math.max(0, own3Worth(S) + o.bank - o.loan) * o.agm.me / 100, top = o.sh.slice().sort(function (a, b) { return b.p - a.p; })[0];
  var page = Object.assign({ out: 1, t: t.id, n: t.name, sum: ownbR(x), seasons: N - o.s + 1, best: Math.min.apply(null, [teamStandings(S).indexOf(t) + 1].concat(o.hist.filter(function (h) { return h.pos; }).map(function (h) { return h.pos; }))) }, o.agm);
  var only = !!o.me; if (o.next) own4Undo(S); if (only) own4Out(S);
  o.out += x; ownbPost(S, 'vote', x, 'Your ' + o.agm.me + '% of ' + t.name); own3Unpaint(S, t, o, 1); ownbEnd(S, 'vote'); t.tko = { s: N, owner: OWN3_INV[top.k].n, kind: 'fund', left: 0, paid: N, own: 1, inv: 1 }; t.fin.cash = Math.max(5, t.fin.cash); t.fin.fund = Math.max(RD2.floor, t.fin.fund);
  if (st) { st.r = +clamp(st.r - OWN3.fall, TPR.lo, TPR.hi).toFixed(1); st.log.push({ s: N, rank: teamStandings(S).indexOf(t) + 1, tg: t.dev.target, pace: null, d: +(st.r - r0).toFixed(1), r: st.r, vote: 1 }); }
  var alt = me && !only ? ownbLeave(S, t, me) : null; if (only && t.dev.tp) t.dev.tp.con = Object.assign(t.dev.tp.con, { end: N + 1 }); if (me) { if (!only) leadPool(S).tp.push(me); tprSync(S); } m.stage = 'pool'; m.since = N; m.log.push({ s: N, k: 'voted', t: t.id }); ownbFresh(S); m.pat = null; m.bd = null; page.r0 = Math.round(r0); page.r1 = st ? Math.round(st.r) : 0; m.vote = page; mgrGhost(S);
  pushNews(S, { k: 'garage', kick: 'OWNERS', t: t.id, head: 'The investors of ' + t.name + ' vote ' + m.name + ' out', sub: page.no + '% of the shares are against.' + (alt ? ' ' + alt.name + ' is the new team principal.' : '') }); return true;
}

/* ---------- big projects ---------- */
function own3PjCan(S, k) {
  var o = own3(S), t = ownbTeam(S), P = OWN3_PJ[k], b = t && t.fac && t.fac.big || {}; if (!t || !P) return 'No';
  if (b[k]) return 'You have it'; if (k === 'eng' && (!engOn(S) || !t.eng || t.eng.works)) return 'Your engine is made for you already'; if (o.pj) return 'One at a time'; if (!ownbOver(S) && S.round > 0) return 'After the last race';
  var y = P.c / P.y, n = ownbYear(S, t, own3Pos(S, t)); n.car = o.car; var net = ownbNet(n, 0) - (o.loan ? o.pay : 0); return o.bank + Math.min(0, net) < y ? 'You need ' + ownbM(y - Math.min(0, net)) + ' in the bank' : '';
}
function own3PjStart(S, k) { if (own3PjCan(S, k)) return false; var o = own3(S), P = OWN3_PJ[k]; o.pj = { k: k, s: ownbOver(S) ? S.season + 1 : S.season, y: P.y, done: 0, paid: 0 }; if (!ownbOver(S) && o.y) { o.y.tot.proj = own3PjYear(S); ownbCheck(S); } return true; }
function own3PjStop(S) { var o = own3(S); if (!ownbTeam(S) || !o.pj) return false; if (o.y && o.y.s === S.season) o.y.tot.proj = o.y.got.proj || 0; delete o.pj; ownbCheck(S); return true; }
function own3PjYear(S) { var o = own3(S), p = o.pj; return p && p.s <= S.season && p.done < p.y ? OWN3_PJ[p.k].c / p.y : 0; }
function own3PjPaid(S) { var o = own3(S), p = o.pj; return p ? p.done * OWN3_PJ[p.k].c / p.y + (p.s <= S.season && !p.closed && o.y && o.y.s === S.season ? o.y.got.proj || 0 : 0) : 0; }
function own3Build(S, t, k) {
  var P = OWN3_PJ[k]; t.fac.big = t.fac.big || {}; t.fac.big[k] = S.season;
  if (k === 'wt' || k === 'sim') { var p = facParts(t); p[k] = 5; t.fac.p = p; t.fac.lvl = (p.wt + p.sim + p.fab) / 3; }
  if (k === 'eng') { var nm = p3Short(t).split(' ')[0]; if (S.mfr.m[nm]) nm += ' Power'; S.mfr.m[nm] = { name: nm, pu: t.car.engine, c: 1, since: S.season, exit: null, home: t.id }; t.eng = { sup: nm, works: true, since: S.season }; ownb(S).engnew = S.season; mfrSync(S); }
  pushNews(S, { k: 'garage', kick: 'FACTORY', t: t.id, s: S.season, r: 0, head: t.name + ': ' + (k === 'eng' ? 'the first engine of its own' : P.n.toLowerCase() + ' opens'), sub: P.g.join('. ') + '.' });
}
function own3Rec(S) { var o = own3(S); return o.rec.reduce(function (a, x) { return a + (x.from <= S.season && x.to >= S.season ? x.v : 0); }, 0); }
function own3Winter(S) {   /* round 0, before the season's sums */
  var o = own3(S), t = ownbTeam(S), p = o.pj; if (!t) return;
  if (p && p.s < S.season) { p.done = S.season - p.s; if (p.done >= p.y) { delete o.pj; own3Build(S, t, p.k); } }
  own3Unpaint(S, t, o); o.rec = o.rec.filter(function (x) { return x.to >= S.season; });
}

/* ---------- the five decisions ---------- */
function own3Drv(S, u) { return S.drivers.filter(function (d) { return d.uid === u; })[0] || null; }
function own3Title(t) { return t.spxP && t.spxP.title || null; }
var OWN3_ORG = [['orange', '#e0672b'], ['blue', '#2456a6'], ['purple', '#6a4bc4'], ['pink', '#c2307a'], ['yellow', '#ffb300']];
/* every question: can it come up (and with whom), then its words and the effects of both answers */
var OWN3_Q = {
  paint: { ic: 'horn', can: function (S, t, u) { var d = own3Title(t), o = own3(S); if (!d || o.paint) return null; var L = OWN3_ORG.filter(function (c) { return p3eDist(c[1], t.color) > 110; }), c = L[Math.floor(u * L.length) % L.length]; return { sp: d.n, c: c[0], cc: c[1], v: Math.max(3, Math.round(d.v * 0.2)) }; },
    w: function (S, t, x) { var a = x.sp.split(' ')[0]; return ['Your title sponsor wants the car in ' + x.c, a + ' pay more for it. Your colours go.', ['Paint it ' + x.c, 'For three seasons', 'Say yes'], ['Keep your colours', a + ' will expect more', 'Say no']]; },
    fx: function (S, t, x) { return [[['spon', x.v], ['paint', S.season + 2], ['mood', 'V', -15]], [['tgt', -2], ['mood', 'V', 5]]]; }, ok: function (S, t, x) { var d = own3Title(t); return d && d.n === x.sp; } },
  star: { ic: 'wheel', can: function (S, t) { var d = mhqMyDrivers(S, t).slice().sort(function (a, b) { return ovr(b) - ovr(a); })[0]; return d ? { d: d.uid } : null; },
    w: function (S, t, x) { var n = p3Last(own3Drv(S, x.d)); return [n + ' wants a bonus', 'Your lead driver says the results deserve it.', ['Pay the bonus', 'Your lead driver smiles', 'Pay'], ['Say no', 'A contract is a contract', 'Say no']]; },
    fx: function (S, t, x) { return [[['bank', -4], ['drv', x.d, 10]], [['drv', x.d, -10]]]; } },
  storm: { ic: 'fac', can: function (S, t, u) { var p = facParts(t), L = ['wt', 'sim', 'fab'].filter(function (k) { return p[k] >= 1.8; }), k = L[Math.floor(u * L.length) % L.length]; return k ? { p: k } : null; },
    w: function (S, t, x) { return ['A storm hits the ' + OWN3_PN[x.p].toLowerCase(), 'The roof is open. It has to be repaired now.', ['Build it better', 'New roof, new tools', 'Pay for it'], ['Only a repair', 'It works, but it is not the same', 'Repair it']]; },
    fx: function (S, t, x) { return [[['bank', -9], ['part', x.p, 0.2]], [['bank', -2], ['part', x.p, -0.4]]]; } },
  rent: { ic: 'wt', can: function (S, t) { return facParts(t).wt >= 1.6 ? {} : null; },
    w: function () { return ['A junior team wants to rent your wind tunnel', 'They pay well, but the tunnel wears out.', ['Rent it out', 'Until the end of the season', 'Rent it out'], ['Keep it for yourself', 'Your engineers like that', 'Say no']]; },
    fx: function () { return [[['bank', 7], ['part', 'wt', -0.2], ['mood', 'C', 6]], [['mood', 'V', 4]]]; } },
  crew: { ic: 'gun', can: function (S, t) { return crwOf(t) ? {} : null; },
    w: function () { return ['The pit crew asks for more money', 'Another team has called some of them.', ['Give them more', 'They all stay', 'Pay them'], ['Say no', 'The best two leave', 'Say no']]; },
    fx: function () { return [[['bank', -3], ['crew', 6]], [['crew', -6]]]; } },
  film: { ic: 'watch', can: function (S, t) { return mhqMyDrivers(S, t).length === 2 ? { L: mhqMyDrivers(S, t).map(function (d) { return d.uid; }) } : null; },
    w: function () { return ['A film crew wants to follow your team', 'Cameras everywhere, for the rest of the season.', ['Let them in', 'The drivers will not like it', 'Let them in'], ['Keep the doors shut', 'Quiet in the garage', 'Say no']]; },
    fx: function (S, t, x) { return [[['bank', 6], ['drv', x.L[0], -6], ['drv', x.L[1], -6]], [['drv', x.L[0], 2], ['drv', x.L[1], 2]]]; } },
  day: { ic: 'deal', can: function (S, t) { var d = own3Title(t); return d && d.tgt < S.teams.length ? { sp: d.n } : null; },
    w: function (S, t, x) { var a = x.sp.split(' ')[0]; return [a + ' want a big day at your factory', 'Guests, a show, a good dinner. You pay.', ['Give them the day', a + ' will remember it', 'Pay for it'], ['No time for that', 'You race, they pay', 'Say no']]; },
    fx: function () { return [[['bank', -3], ['tgt', 1]], []]; }, ok: function (S, t, x) { var d = own3Title(t); return d && d.n === x.sp; } },
  debt: { ic: 'cash', can: function (S, t) { var o = own3(S); return o.loan >= 14 && o.bank >= 16 ? {} : null; },
    w: function () { return ['The bank offers a deal on your loan', 'Pay a part now, and it takes off more than you pay.', ['Pay now', 'Less to pay every year', 'Take the deal'], ['Keep the money', 'The loan stays as it is', 'Say no']]; },
    fx: function () { return [[['bank', -10], ['loan', -13]], []]; } },
  pre: { ic: 'bolt', can: function (S, t) { return t.eng && !t.eng.works && S.round >= 7 && !(own3(S).pj && own3(S).pj.k === 'eng') ? { m: t.eng.sup } : null; },
    w: function (S, t, x) { return [x.m + ' want next year\'s engine money now', 'Pay early and it is cheaper.', ['Pay now', 'Nothing to pay next season', 'Pay early'], ['Pay next year', 'The normal price', 'Say no']]; },
    fx: function () { return [[['bank', -11], ['engpre']], []]; } },
  corv: { ic: 'coin', can: function (S) { return own3Inv(S, 'C') ? {} : null; },
    w: function () { return ['Corvell want money now', 'They do not want to wait for the end of the season.', ['Pay them early', 'It is not part of the profit', 'Pay'], ['They can wait', 'Like everybody else', 'Say no']]; },
    fx: function () { return [[['bank', -5], ['mood', 'C', 15]], [['mood', 'C', -12]]]; } },
  quil: { ic: 'up', can: function (S) { return own3Inv(S, 'Q') && own3(S).car <= OWNB.maxCar - 10 ? {} : null; },
    w: function () { return ['Quillon want a faster car now', 'They ask you to spend more this season.', ['Spend more', 'Upgrades for the rest of the year', 'Spend it'], ['Stay with the plan', 'You decide about the money', 'Say no']]; },
    fx: function () { return [[['car', 10], ['mood', 'Q', 14]], [['mood', 'Q', -10]]]; } },
  cheap: { ic: 'cal', can: function (S, t) { return mhqMyDrivers(S, t).length === 2 ? { L: mhqMyDrivers(S, t).map(function (d) { return d.uid; }) } : null; },
    w: function () { return ['Cheaper flights and hotels?', 'Your office found a way to save money on travel.', ['Save the money', 'Long nights, small rooms', 'Save it'], ['Leave it as it is', 'Tired people make mistakes', 'Say no']]; },
    fx: function (S, t, x) { return [[['bank', 5], ['crew', -4], ['drv', x.L[0], -4], ['drv', x.L[1], -4]], []]; } },
  old: { ic: 'star', can: function (S) { return own3Inv(S, 'V') ? {} : null; },
    w: function () { return ['A museum wants to buy your first car', 'The one you started with as an owner.', ['Sell it', 'It is only a car', 'Sell it'], ['Keep it', 'It stands in the hall', 'Keep it']]; },
    fx: function () { return [[['bank', 4], ['mood', 'V', -10]], [['mood', 'V', 6]]]; } },
  shop: { ic: 'suit', can: function (S) { return own3(S).rec.length ? null : {}; },
    w: function () { return ['Open a team shop?', 'Shirts and caps with your badge on them.', ['Open it', 'It earns from next season', 'Open it'], ['Not now', 'You build cars', 'Say no']]; },
    fx: function (S) { return [[['bank', -7], ['rec', 3, S.season + 1, S.season + 4]], []]; } },
  vip: { ic: 'people', can: function (S, t) { return crwOf(t) ? {} : null; },
    w: function () { return ['Rich guests want to stand in your garage', 'They pay a lot to be close to the cars.', ['Let them in', 'They stand in the way', 'Let them in'], ['The garage is for work', 'The crew is happy', 'Say no']]; },
    fx: function () { return [[['bank', 5], ['crew', -5]], [['crew', 2]]]; } }
};
var OWN3_PN = { wt: 'Wind tunnel', sim: 'Simulator', fab: 'Factory' };
function own3Open(S) { var o = own3(S); return ownbTeam(S) && o.dq.s === S.season ? o.dq.L.filter(function (x) { return x.a == null; })[0] || null : null; }
function own3At(S, i) { var n = seasonRounds(S), r = OWN3.at[i] + (hashS('own3|' + ownb(S).t + '|' + S.season + '|' + i) < 0.5 ? 0 : 1); return Math.max(1, Math.min(n - 1, Math.round(r * n / 22))); }
function own3Ask(S) {   /* after a race: the next question, if this is its round */
  var o = own3(S), t = ownbTeam(S), q = o.dq; if (!t || ownbOver(S)) return null; if (q.s !== S.season) { if (S.round > OWN3.at[0] + 2) return null; o.dq = q = { s: S.season, L: [], old: q.old || [] }; }
  var i = q.L.length; if (i >= OWN3.at.length || S.round < own3At(S, i) || own3Open(S)) return null;
  var L = Object.keys(OWN3_Q).filter(function (k) { return q.old.indexOf(k) < 0; }).map(function (k) { var h = hashS('own3q|' + S.season + '|' + i + '|' + t.id + '|' + k); return { k: k, h: h }; }).sort(function (a, b) { return a.h - b.h; }), hit = null;
  L.some(function (x) { var c = null; try { c = OWN3_Q[x.k].can(S, t, hashS('own3u|' + S.season + '|' + i + '|' + x.k)); } catch (e) { } if (c) hit = { k: x.k, r: S.round, by: Math.min(seasonRounds(S), S.round + OWN3.wait), x: c }; return !!c; });
  if (!hit) return null; q.L.push(hit); q.old = [hit.k].concat(q.old).slice(0, OWN3.keep); return hit;
}
/* the effects of an answer as they are now; empty ones (an investor who is not there) fall away */
function own3Fx(S, q, i) { var t = S.teams[ownb(S).t]; return OWN3_Q[q.k].fx(S, t, q.x)[i].filter(function (f) { return f[0] === 'mood' ? !!own3Inv(S, f[1]) : f[0] === 'drv' ? !!own3Drv(S, f[1]) : true; }); }
function own3Do(S, f, q) {
  var o = ownb(S), t = S.teams[o.t], n = seasonRounds(S), left = (n - S.round) / n, k = f[0], v = f[1], d;
  if (k === 'bank') { o.bank += v; o.y.fx = (o.y.fx || 0) + v; }
  else if (k === 'spon') { d = own3Title(t); d.v = ownbR(d.v + v); d.end = Math.max(d.end, S.season + 2); t.fin.spon += v; t.fin.rev += v; o.y.tot.spon = ownbR(o.y.tot.spon + v * left); }
  else if (k === 'tgt') { d = own3Title(t); d.tgt = clamp(d.tgt + v, 1, S.teams.length); }
  else if (k === 'paint') { o.paint = { to: v, liv: t.liv || null, c: q.x.cc }; t.liv = { b: q.x.cc, s: '#ffffff', a: '#151a33', p: 'duo', pod: 's', halo: 'a', own: 1 }; }
  else if (k === 'mood') { d = own3Inv(S, v); d.m = clamp(d.m + f[2], 0, 100); }
  else if (k === 'drv') moodAdd(S, own3Drv(S, v), f[2], 'owner', 'what the owner decided');
  else if (k === 'crew') { d = crwOf(t); d.r = clamp(d.r + v, CRW.lo, CRW.hi); }
  else if (k === 'part') { d = facParts(t); d[v] = clamp(d[v] + f[2], 1, 5); t.fac.p = d; t.fac.lvl = (d.wt + d.sim + d.fab) / 3; }
  else if (k === 'car') { o.car += v; t.fin.cash += v; t.fin.fund += v; o.y.tot.car += v; }
  else if (k === 'loan') { var l1 = Math.max(0, o.loan + v), p1 = o.pay * l1 / o.loan; o.y.tot.loan = ownbR(o.y.got.loan + (o.y.tot.loan - o.y.got.loan) * l1 / o.loan); o.loan = l1; o.pay = p1; }
  else if (k === 'engpre') o.engpre = S.season + 1;
  else if (k === 'rec') o.rec.push({ v: v, from: f[2], to: f[3], n: q.k });
}
function own3Answer(S, i, auto) {
  var q = own3Open(S), t = ownbTeam(S); if (!q || i !== 0 && i !== 1) return false; var Q = OWN3_Q[q.k]; q.a = i; q.w = Q.w(S, t, q.x)[i ? 3 : 2][0]; q.h = Q.w(S, t, q.x)[0]; if (auto) q.auto = 1;
  if (!Q.ok || Q.ok(S, t, q.x)) own3Fx(S, q, i).forEach(function (f) { own3Do(S, f, q); }); ownbCheck(S); return true;
}
function own3Unpaint(S, t, o, now) { var p = o.paint; if (!p || !now && p.to >= S.season) return; if (t.liv && t.liv.own && t.liv.b === p.c) { if (p.liv) t.liv = p.liv; else delete t.liv; } delete o.paint; }
function own3Race(S) {
  var o = own3(S), q = own3Open(S); if (!ownbTeam(S)) return; if (q && S.round >= q.by) own3Answer(S, 1, true);
  if (ownbOver(S)) { if (!(o.bank < 0)) own3Agm(S); return; } own3Ask(S);
}
(function () {
  if (typeof e4Winter === 'function') { var e0 = e4Winter; e4Winter = function (S) {   /* a building of a big project ages half as fast, whoever owns the team */
    var r = e0.apply(this, arguments); try { (S.teams || []).forEach(function (t) { var b = t.fac && t.fac.big, v = t.fac && t.fac.inv, p = t.fac && t.fac.p; if (!b || !p || !v || !v.parts || v.s !== S.season + 1) return; ['wt', 'sim'].forEach(function (k) { if (b[k]) { p[k] = Math.min(5, p[k] + v.parts.dep[k] / 2); } }); t.fac.lvl = (p.wt + p.sim + p.fab) / 3; }); } catch (e) { } return r;
  }; }
  if (typeof mfrWinter === 'function') { var w0 = mfrWinter; mfrWinter = function (S) { var pin = function () { mfrList(S).forEach(function (m) { if (m.home != null) { m.c = 1; m.exit = null; } }); }; try { pin(); } catch (e) { } var r = w0.apply(this, arguments); try { pin(); } catch (e) { } return r; }; }
  if (typeof ACD !== 'undefined') { var sl = ACD.slots, gr = ACD.grow, sch = function () { try { var t = typeof S !== 'undefined' && S && S.mgr ? mgrTeam(S) : null; return !!(t && t.fac && t.fac.big && t.fac.big.sch); } catch (e) { return false; } };
    Object.defineProperty(ACD, 'slots', { get: function () { return sl + (sch() ? 2 : 0); }, set: function (v) { sl = v; }, enumerable: true }); Object.defineProperty(ACD, 'grow', { get: function () { return gr * (sch() ? 4 / 3 : 1); }, set: function (v) { gr = v; }, enumerable: true }); }
})();
