'use strict';
/* ===== 3.10.0: pages for a driver, a team and a scout report (manager career, computer and phone) =====
   Before: a tap on a driver or team opened an old popup, and that popup showed every number of every driver, so scouting had no use.
   Now: a race driver of F1 has an open page (he is on television every week) that also says if you can sign him. A driver of F2 or F3,
   or a reserve, has a scouting file: black bars cover what nobody has seen, and scouts take them away (SCT.need races a step).
   P3.st.pg is the way back: a list of { k: 'd', u: uid }, { k: 't', l: league, i: team id } or { k: 's' ... } (stp230.js). The popups stay for the driver career.
   Nothing here touches the game's dice. Styles: src/p3/pg.css, prefix q7. ===== */
function pgOn() { return !!(typeof S !== 'undefined' && S && S.mgr && S.world && S.mode === 'pro' && (offMyTeam(S) || typeof mgrOn === 'function' && mgrOn(S)) && (p3On() || p3qOn()) && ['hub', 'wk', 'season', 'review'].indexOf(UI.screen) >= 0); }
function pgTrail() { return P3.st.pg || (P3.st.pg = []); }
/* the driver of a uid: on a grid, a reserve, or no longer racing */
function pgWho(u) { var d = sctFind(S, u), r; if (d) return d; r = pdFind(u); return r && r.driver || null; }
/* is his page the open one, or the scouting file */
function pgOpenBook(S, d) { var w = sctWhere(S, d); return !w || (w.l === 'f1' && !w.res) || !sctOn(S); }
function pgGo(r) {
  if (r.k === 's' && !stpFind(S, r.r, r.n) || r.k === 'd' && !pgWho(r.u) || r.k === 't' && !(worldView(S, r.l).teams || [])[r.i]) return;
  var T = pgTrail(), a = T[T.length - 1];
  if (!T.length) { P3.pgK = {}; [].forEach.call(document.querySelectorAll('[data-k]'), function (e) { if (e.scrollTop) P3.pgK[e.dataset.k] = e.scrollTop; }); }
  if (!a || JSON.stringify(a) !== JSON.stringify(r)) T.push(r); if (T.length > 30) T.shift();
  P3.st.pgy = ''; if (document.querySelector('#modal > *')) closeModal(); render(); pgTop();
}
function pgTop() { try { window.scrollTo(0, 0); } catch (e) { } var m = document.querySelector('.q7m'), t = document.querySelector('.q7b'); if (m) m.scrollTop = 0; if (t) t.focus({ preventScroll: true }); }
function pgBack() {
  pgTrail().pop(); P3.st.pgy = ''; render(); if (pgTrail().length) return pgTop();
  var K = P3.pgK || {}; [].forEach.call(document.querySelectorAll('[data-k]'), function (e) { if (K[e.dataset.k]) e.scrollTop = K[e.dataset.k]; });
}
function pgA(d) { return 'data-act="pg-d" data-v="' + d.uid + '"'; }
function pgT(l, t) { return 'data-act="pg-t" data-v="' + l + ':' + t.id + '"'; }
function pgLnk(d, body, cls) { return '<button class="q7lk ' + (cls || '') + '" ' + pgA(d) + '>' + body + '</button>'; }
function pgV(t) { var c = p3Ink(t ? t.color : '#4a5170'); return '--c:' + c + ';--d:' + p3Mix(c, '#000000', 0.2); }
/* the button to the next one in the standings; before the first race there is no order yet, so only the name */
function pgNx(k, n, a) { return S.round ? p3Ord(k) + '<u>, ' + n + '</u>' : '<u>' + n + '</u><s>' + (a ? 'Prev' : 'Next') + '</s>'; }
function pgCard(st, ic, h, r, body, cls) { return '<section class="cd ' + (cls || '') + '"' + (st ? ' style="' + st + '"' : '') + '><h3>' + (ic ? '<span>' + p3I(ic) + '</span>' : '') + h + (r ? '<div class="q7lg">' + r + '</div>' : '') + '</h3><div class="q7p">' + body + '</div></section>'; }
function pgKv(L) { return '<div class="q7kv">' + L.filter(Boolean).map(function (x) { return '<p>' + x[0] + '<b' + (x[2] ? ' class="' + x[2] + '"' : '') + '>' + x[1] + '</b></p>'; }).join('') + '</div>'; }
function pgNo(t) { return '<p class="q7none">' + t + '</p>'; }
function pgSay(k, a, b) { return '<div class="q7sg2 q7' + ({ no: 'no2' }[k] || k) + '"><s>' + ({ ok: '&#10003;', no: '&times;', wt: '!' })[k] + '</s><span><b>' + a + '</b><small>' + b + '</small></span></div>'; }
/* a line of places: L = [{ v: place, c: colour, x: label, b: second label }] */
function pgLine(L, w, h, max, r, two) {
  var n = L.length, top = r + 2, bot = h - (two ? 34 : 20) - r, X = function (i) { return n < 2 ? w / 2 : 12 + r + i * (w - 24 - 2 * r) / (n - 1); }, Y = function (p) { return top + (Math.min(p || max, max) - 1) / Math.max(1, max - 1) * (bot - top); }, g = '';
  (max > 12 ? [1, 10, 20] : [1, 5, 10]).forEach(function (p) { if (p <= max) g += '<path d="M0 ' + Y(p).toFixed(1) + 'H' + w + '" stroke="#ece7dc"/>'; });
  g += '<polyline fill="none" stroke="#151a3340" stroke-width="2" points="' + L.map(function (x, i) { return X(i).toFixed(1) + ',' + Y(x.v).toFixed(1); }).join(' ') + '"/>';
  L.forEach(function (x, i) { var a = X(i).toFixed(1), b = Y(x.v); g += '<circle cx="' + a + '" cy="' + b.toFixed(1) + '" r="' + r + '" fill="' + x.c + '"/><text class="w" x="' + a + '" y="' + (b + 4.2).toFixed(1) + '">' + (x.v || '&times;') + '</text>' + (x.x ? '<text x="' + a + '" y="' + (h - (two ? 20 : 5)) + '">' + x.x + '</text>' : '') + (x.b ? '<text class="t" x="' + a + '" y="' + (h - 5) + '">' + esc(x.b) + '</text>' : ''); });
  return '<svg viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="xMidYMid meet">' + g + '</svg>';
}
function pgBars(d) { return '<div class="q7at">' + P3_AT.map(function (a) { var x = Math.round(d[a[0]]); return '<div class="' + (x >= 95 ? 'hi' : x < 75 ? 'lo' : '') + '"><s>' + p3I(a[0]) + '</s><span><p>' + a[1] + '<b>' + x + '</b></p><u><i style="width:' + clamp((x - 50) * 2, 4, 100) + '%"></i></u></span></div>'; }).join('') + '</div>'; }
function pgOver(S) { return S.round >= seasonRounds(S); }
/* ---------- a driver ---------- */
/* the season to show: this one once a race is run, else the last one */
function pgSeason(S, d) {
  var s = S.round > 0 && S.drivers.indexOf(d) >= 0 ? S.season : S.season - 1, is = function (c) { return c[7] ? c[7] === d.uid : c[0] === d.name; }, R = [], M = {}, o;
  p3Rows(S, 'f1', s).forEach(function (e) { var c = e.c.filter(is)[0]; if (!c) return; var m = e.c.filter(function (x) { return x !== c && x[1] === c[1]; })[0] || null; R.push({ r: e.r, c: c, m: m }); if (m) { var k = m[7] || m[0]; M[k] = (M[k] || 0) + 1; } });
  var mk = Object.keys(M).sort(function (a, b) { return M[b] - M[a]; })[0], h = (d.worldHistory || []).filter(function (x) { return x.season === s && x.league === 'f1'; })[0];
  o = { s: s, R: R, now: s === S.season, mate: mk || null, pos: s === S.season ? driverStandings(S).indexOf(d) + 1 : h ? h.pos : 0, pts: s === S.season ? d.pts || 0 : h ? h.points : 0, wins: 0, pods: 0, poles: 0, w: [0, 0], q: [0, 0], mp: 0, mw: 0 };
  R.forEach(function (x) { var p = x.c[2]; if (p === 1) o.wins++; if (p && p <= 3) o.pods++; if (x.c[4] === 1) o.poles++; if (!x.m || (x.m[7] || x.m[0]) !== mk) return; if ((p || 99) !== (x.m[2] || 99)) o.w[(p || 99) < (x.m[2] || 99) ? 0 : 1]++; o.q[x.c[4] < x.m[4] ? 0 : 1]++; if (x.m[2] === 1) o.mw++; o.mp += x.m[3] || 0; });
  if (s === S.season) { o.wins = d.wins || 0; o.pods = d.pods || 0; var y = mk && S.drivers.filter(function (x) { return x.uid === mk; })[0]; if (y) { o.mp = y.pts || 0; o.mw = y.wins || 0; } }
  return o;
}
function pgSeaCard(S, d) {
  var o = pgSeason(S, d), C = [['#c98a00', 'Win'], ['#8a93ad', 'Podium'], ['#12805a', 'Points'], ['#6b7085', 'No points'], ['#d62839', 'Out']], n = seasonRounds(S), box = function (v, t, c) { return '<div class="' + (c || '') + '"><b>' + v + '</b><small>' + t + '</small></div>'; };
  if (!o.R.length) return pgCard('flex:1.25', 'cup', 'Season ' + S.season, '', pgNo(S.drivers.indexOf(d) < 0 ? 'He does not race in F1 this season.' : 'His F1 results stand here after the first race.'));
  var L = [], by = {}; o.R.forEach(function (x) { by[x.r] = x; });
  for (var i = 0; i < Math.max(n, o.R[o.R.length - 1].r + 1); i++) { var x = by[i]; L.push(x ? { r: i, v: x.c[2] || 0, c: !x.c[2] ? C[4][0] : x.c[2] === 1 ? C[0][0] : x.c[2] <= 3 ? C[1][0] : x.c[3] > 0 ? C[2][0] : C[3][0] } : { r: i, e: 1 }); }
  var W = 740, X = function (k) { return 32 + k * (W - 52) / Math.max(1, L.length - 1); }, Y = function (p) { return 14 + (p - 1) * 9.4; }, D = L.filter(function (x) { return !x.e; }), last = L.length - 1;
  var g = '<svg viewBox="0 0 740 218" preserveAspectRatio="xMidYMid meet">' + [1, 5, 10, 15, 20].map(function (p) { return '<path d="M20 ' + Y(p) + 'H740" stroke="#ece7dc"/><text x="8" y="' + (Y(p) + 4) + '">' + p + '</text>'; }).join('') + '<polyline fill="none" stroke="#151a3340" stroke-width="2" points="' + D.map(function (x) { return X(x.r).toFixed(1) + ',' + Y(x.v || 20); }).join(' ') + '"/>' +
    D.map(function (x) { return '<circle cx="' + X(x.r).toFixed(1) + '" cy="' + Y(Math.min(20, x.v || 20)) + '" r="10.5" fill="' + x.c + '"/><text class="w" x="' + X(x.r).toFixed(1) + '" y="' + (Y(Math.min(20, x.v || 20)) + 4.2) + '">' + (x.v || '&times;') + '</text>'; }).join('') + L.filter(function (x) { return x.r === 0 || x.r === last || (x.r % 5 === 4 && last - x.r > 1); }).map(function (x) { return '<text x="' + X(x.r).toFixed(1) + '" y="215">' + (x.r + 1) + '</text>'; }).join('') + '</svg>';
  return pgCard('flex:1.25', 'cup', 'Season ' + o.s, C.map(function (c) { return '<em><i style="background:' + c[0] + '"></i>' + c[1] + '</em>'; }).join(''), '<div class="q7s">' + (o.pos ? box(p3Ord(o.pos), o.pos === 1 && (!o.now || pgOver(S)) ? 'Champion' : 'Place', o.pos <= 3 ? 't' : '') : box('–', 'Place')) + box(o.pts, 'Points') + box(o.wins, o.wins === 1 ? 'Win' : 'Wins') + box(o.pods, o.pods === 1 ? 'Podium' : 'Podiums') + box(o.poles, o.poles === 1 ? 'Pole' : 'Poles') + '</div>' + (p3qOn() ? '<div class="q7rs">' + L.map(function (x) { return x.e ? '<i class="e">' + (x.r + 1) + '</i>' : '<i style="background:' + x.c + '" title="Race ' + (x.r + 1) + '">' + (x.v || '&times;') + '</i>'; }).join('') + '</div>' : '<div class="q7ch">' + g + '</div>'));
}
function pgPast(S, d) {
  var H = (d.worldHistory || []).filter(function (x) { return x.pos; }).map(function (x) { var h = (d.sh || []).filter(function (y) { return y.s === x.season && (!y.league || y.league === x.league); })[0], t = x.league === 'f1' ? S.teams[+String(x.teamKey || '').split(':')[1]] : null; return { s: x.season, l: x.league, p: x.pos, t: h && h.t || t && t.short || '', c: h && h.tc || t && t.color || '#6b7085' }; });
  if (S.round > 0 && S.drivers.indexOf(d) >= 0 && !H.some(function (x) { return x.s === S.season; })) { var t = S.teams[d.team]; H.push({ s: S.season, l: 'f1', p: driverStandings(S).indexOf(d) + 1, t: t.short, c: t.color, now: !pgOver(S) }); }
  var F = H.filter(function (x) { return x.l === 'f1'; }), all = F.length < 4, ph = p3qOn(), B = (all ? H : F).slice(ph ? -8 : -13), c = careerByLeague(d).filter(function (x) { return x.l === 'f1'; })[0], ti = F.filter(function (x) { return x.p === 1 && !x.now; }).length;
  if (!B.length) return pgCard('flex:.92', 'watch', 'Career', '', pgNo('His first season is still running.'));
  return pgCard('flex:.92', 'watch', all ? 'Career' : 'F1 career', c ? '<em>' + p3Pl(F.length, 'F1 season') + '</em>' + (ti ? '<em>' + p3Pl(ti, 'title') + '</em>' : '') + '<em>' + p3Pl(c.wins, 'win') + '</em><em>' + p3Pl(c.pods, 'podium') + '</em>' : '', '<div class="q7ch" style="margin:0">' + pgLine(B.map(function (x) { return { v: x.p, c: x.p === 1 ? '#c98a00' : x.l === 'f1' ? p3Ink(x.c) : '#6b7085', x: 'S' + x.s, b: x.l === 'f1' ? x.t : x.l.toUpperCase() }; }), ph ? 360 : 740, 148, 20, 11.5, true) + '</div>');
}
function pgMate(S, d) {
  var o = pgSeason(S, d), m = o.mate ? pgWho(o.mate) || p3FindD(S, null, o.mate) : null, vr = function (a, n, b) { return '<div class="q7vr"><b class="' + (a > b ? 'g' : '') + '">' + a + '</b>' + n + '<b class="' + (b > a ? 'g' : '') + '">' + b + '</b></div>'; };
  if (!m) return '';
  return pgCard('flex:none', 'over', 'Against his team-mate', o.now ? '' : '<em>S' + o.s + '</em>', '<div class="q7vs"><i>' + p3Fb(d) + '</i><b>' + o.w[0] + '<u>to</u>' + o.w[1] + '</b>' + pgLnk(m, p3Fb(m)).replace('<button', '<button aria-label="' + esc(m.name) + '"') + '</div><p class="q7vn"><span>' + esc(p3Last(d)) + '</span><span>' + esc(p3Last(m)) + '</span></p>' + vr(o.q[0], 'Qualifying', o.q[1]) + vr(o.pts, 'Points', o.mp) + vr(o.wins, 'Wins', o.mw));
}
var PG_AW = { wdc: 'cup', wcc: 'cup', pole: 'watch', fl: 'lap', dotd: 'horn', charger: 'aero', cons: 'target', rookie: 'star', giant: 'medal', dev: 'wt' };
function pgAwards(S, name, team) {
  var L = awCabinet(name, team).map(function (x) { return { k: x.k, s: x.s.slice() }; }), a = p3AwOf(S, S.season);
  if (a) a.list.forEach(function (x) { if (x.k === 'under' || !!AW_TEAM[x.k] !== !!team || (team ? x.t : x.w) !== name) return; var o = L.filter(function (y) { return y.k === x.k; })[0]; if (!o) L.push(o = { k: x.k, s: [] }); if (o.s.indexOf(S.season) < 0) o.s.push(S.season); });
  return L.sort(function (x, y) { return (y.k === 'wdc' || y.k === 'wcc') - (x.k === 'wdc' || x.k === 'wcc') || y.s.length - x.s.length; });
}
function pgAwH(L, n) { return '<div class="q7aw">' + L.slice(0, n).map(function (x) { return '<div>' + p3I(PG_AW[x.k] || 'medal') + '<span>' + (P3_AWN[x.k] || [x.k])[0] + '<small>' + (x.s.length > 3 ? x.s.length + ' times' : x.s.map(function (s) { return 'S' + s; }).join(', ')) + '</small></span></div>'; }).join('') + '</div>'; }
var PG_YR = ['', 'one year', 'two years', 'three years'], PG_LV = { fair: 'fair pay', plus: '30% over fair pay', max: '60% over fair pay' };
/* the first offer he takes: the cheapest pay, then two years, one, three */
function pgBest(S, me, d) { var o = null; ['fair', 'plus', 'max'].some(function (l) { return [2, 1, 3].some(function (y) { var a = drvAnswer(S, me, d, 'sign', l, y); if (a && a.yes) { o = { l: l, y: y }; return true; } return false; }); }); return o; }
function pgSign(S, me, d) {
  if (!me) return ''; var st = drvState(S), N = S.season + 1, deal = st.deal[d.uid], mine = sctMine(S, d), h, b = '';
  if (mine) {
    var out = st.out && st.out[d.uid]; h = deal ? pgSay('ok', 'He stays', p3Pl(deal.y, 'more year') + ' at ' + p3M1(deal.pay)) : out ? pgSay('no', 'He leaves', 'You let him go after this season') : d.con && d.con.end <= S.season ? pgSay('wt', 'His contract ends', 'Renew it before the winter') : pgSay('ok', 'He is yours', 'Contract to S' + (d.con ? d.con.end : N));
    return pgCard('flex:none', 'deal', 'His contract', '', h + '<button class="q7bn" ' + p3Go('drv', 'my') + '>My drivers</button>');
  }
  if (S.drivers.indexOf(d) < 0 && (h = exTPOf(d)) && stpFind(S, 'tp', h.p.name)) return pgCard('flex:none', 'deal', 'After racing', '', pgSay('ok', 'Team principal', h.t ? 'Runs ' + esc(h.t.name) : 'Looking for a team') + '<button class="q7bn" ' + stpA('tp', h.p) + '>As team principal</button>');
  if (S.drivers.indexOf(d) < 0) return pgCard('flex:none', 'deal', 'Not racing', '', pgSay('no', 'He is not in F1', esc(S.retired && S.retired.indexOf(d) >= 0 ? d.exitReason === 'Retired' || !d.exitReason ? 'He retired' + (d.exitSeason ? ' after S' + d.exitSeason : '') : 'He left' + (d.exitSeason ? ' after S' + d.exitSeason : '') : 'He has no race seat')));
  var can = drvMarket(S).indexOf(d) >= 0, left = 2 - drvNext(S, me).length, pay = 'fair';
  if (deal) h = pgSay('ok', 'Signed for S' + N, p3Pl(deal.y, 'year') + ' at ' + p3M1(deal.pay) + ' a year');
  else if (!can) h = pgSay('wt', 'Not yet', 'Under contract to S' + (d.con ? d.con.end : N));
  else { var a = pgBest(S, me, d); if (a) pay = a.l; h = a ? pgSay('ok', 'He would say yes', 'At ' + PG_LV[a.l] + ', for ' + PG_YR[a.y]) : pgSay('no', 'He would say no', esc(p3Why(drvAnswer(S, me, d, 'sign', 'max', 1)) || 'Not to your team.')); }
  var f = can && !deal ? ofrBlock(S, d.uid, pay) : null;
  h += pgKv([['Fair pay', p3M1(drvPay(S, me, d, 'fair')) + ' a year'], ['On the market', can || deal ? 'Now' : 'In S' + d.con.end, can || deal ? 'g' : ''], ['Your seats in S' + N, left > 0 ? left === 2 ? 'Both free' : 'One free' : 'Both full', left > 0 ? 'g' : 'b']]);
  if (deal || (can && left > 0)) b = '<button class="q7bn" ' + p3Go('drv', 'market', d.uid) + '>' + (deal ? 'See the deal' : f && f.k === 'pay' ? 'Over budget, see why' : 'Make an offer') + '</button>';
  else if (can) b = '<button class="q7bn q" ' + p3Go('drv', 'my') + '>Release a driver first</button>';
  return pgCard('flex:none', 'deal', 'Can you sign him?', '', h + b);
}
function pgDriver(S, me, d) {
  var t = S.drivers.indexOf(d) >= 0 ? S.teams[d.team] : null, nm = p3qName(d), st = t ? driverStandings(S) : [], i = st.indexOf(d), pv = st[i - 1], nx = t ? st[i + 1] : null, mine = me && t === me, r = d.age <= 25 ? p3ReachT(S, d) : '', aw = pgAwards(S, d.name, false), bk = t ? spxBack(S, d) : 0;
  var nb = function (x, a, k) { return x ? '<button class="q7nx" ' + pgA(x) + ' aria-label="' + esc(x.name) + '">' + (a ? '&#8249;&nbsp; ' : '') + pgNx(k, esc(p3Last(x)), a) + (a ? '' : ' &nbsp;&#8250;') + '</button>' : ''; };
  return { tab: 'drv', bar: nb(pv, 1, i) + nb(nx, 0, i + 2) + (me && t && !mine ? '<button ' + p3Go('drv', 'market', d.uid) + '><u>Compare with your drivers</u><s>Compare</s></button>' : ''), body: '<div class="q7g q7z1"><section class="cd q7h1" style="' + pgV(t) + '"><div class="top"><em>' + (d.num || '') + '</em><div class="f">' + p3Face(d, t) + '</div><b class="r">' + ovr(d) + '</b><i class="h">' + helmetSVG(d, 74) + '</i></div><div class="q7n"><small>' + p3Flag(d.nat, 'class="fg"') + esc(nm[0]) + '</small><h2>' + esc(nm[1]) + '</h2></div><div class="q7k">' +
    (t ? '<p>Team<button ' + pgT('f1', t) + '>' + p3Logo(t, 20) + esc(p3Short(t)) + '</button></p>' : '') + '<p>Age<b>' + d.age + '</b></p>' + (/\d/.test(r) ? '<p>Can reach<b>' + r + '</b></p>' : '') + '<p>Style<b>' + esc((DTYPES[typeOf(d)] || DTYPES.all).n) + '</b></p>' + (t && d.con ? '<p>Contract<b>' + (d.con.end <= S.season ? 'Ends this year' : 'To S' + d.con.end) + '</b></p>' + (d.con.pay ? '<p>Pay<b>' + p3M1(d.con.pay) + ' a year</b></p>' : '') + (bk > 0 ? '<p>Brings<b>' + p3M1(bk) + ' from sponsors</b></p>' : '') : '') + '</div></section>' +
    '<div class="q7c">' + pgSeaCard(S, d) + pgCard('flex:none', 'target', 'What he is good at', '', pgBars(d)) + pgPast(S, d) + '</div><div class="q7c">' + pgSign(S, me, d) + pgMate(S, d) + pgCard('flex:1', 'medal', 'Awards', aw.length > 2 ? aw.reduce(function (n, x) { return n + x.s.length; }, 0) + ' in all' : '', aw.length ? pgAwH(aw, 6) : pgNo('No award yet. They are given after every season.'), 'q7cs') + '</div></div>' };
}
/* ---------- a team ---------- */
function pgTeam(S, me, l, t) {
  var v = worldView(S, l), st = teamStandings(v), pos = st.indexOf(t) + 1, spec = l !== 'f1', mine = me && t === me, op = spec ? null : mine ? st.filter(function (x) { return x !== t; })[0] : me, m = spec ? t : teamMeta(t) || t, live = l !== 'f1' || S.round > 0, over = pgOver(S), H = t.sh || [];
  var ds = v.drivers.filter(function (d) { return d.team === t.id; }).sort(function (a, b) { return (b.pts || 0) - (a.pts || 0); }), D = driverStandings(v), N = v.teams.length, pods = ds.reduce(function (a, d) { return a + (d.pods || 0); }, 0), ink = p3Ink(t.color), nm = spec ? t.name : t.name, on = op === me ? 'You' : op ? esc(p3Short(op)) : '';
  var champ = pos === 1 && over, q = [[pos === 1 && !live ? '–' : live ? p3Ord(pos) : '–', champ ? 'Champions S' + S.season : 'Place S' + S.season], [t.pts || 0, 'Points'], [t.wins || 0, t.wins === 1 ? 'Win' : 'Wins'], [pods, pods === 1 ? 'Podium' : 'Podiums']];
  var hero = '<section class="cd q7th"><div class="l"><i>' + p3Logo(t, 44) + '</i><h2>' + esc(nm) + '</h2><p>' + (m.base ? esc(m.base) : l.toUpperCase() + ' team') + (m.founded ? ', since ' + m.founded : '') + '.' + (spec ? ' Every ' + l.toUpperCase() + ' car is the same.' : t.eng && t.eng.sup ? ' Power from ' + esc(t.eng.sup) + '.' : '') + '</p><div class="q">' + q.map(function (x) { return '<span><b>' + x[0] + '</b><small>' + x[1] + '</small></span>'; }).join('') + '</div></div><div class="car">' + p3Car(t, 'side', '') + '</div></section>';
  var ar = function (ic, n, a, b) { return '<div class="q7ar"><s>' + p3I(ic) + '</s>' + n + '<b class="' + (b != null && a < b ? 'g' : '') + '">' + p3Ord(a) + '</b>' + (b == null ? '' : '<b class="' + (b < a ? 'g' : '') + '">' + p3Ord(b) + '</b>') + '</div>'; }, car, ppl = '', mon;
  if (spec) {
    var ok = function (x, k) { return x.ops && x.ops[k] || 0; }, rk = function (k) { return 1 + v.teams.filter(function (x) { return ok(x, k) > ok(t, k) + 1e-9; }).length; };
    car = pgCard('', 'team', 'How good they are', '<em>Of ' + N + ' teams</em>', '<div class="q7a1">' + ar('su', 'Setup', rk('setup')) + ar('gun', 'Pit stops', rk('crew')) + ar('grad', 'Coaching', rk('coaching')) + '</div>');
  } else {
    var fr = function (x, k) { return p3RankV(S, x, function (y) { return p3CarV(S, y, k); }); }, cr = function (x) { return p3Rank(S, x, function (y) { return y.crew ? y.crew.r : 0; }); };
    car = pgCard('', 'su', 'The car', '', '<div class="q7ar h' + (op ? '' : ' o') + '"><span></span><span></span><span>' + (mine ? 'You' : esc(t.short)) + '</span>' + (op ? '<span>' + (op === me ? 'You' : esc(op.short)) + '</span>' : '') + '</div>' + '<div class="q7a1' + (op ? '' : ' o') + '">' + P3_ARE.map(function (a) { return ar(a[1], a[2], fr(t, a[0]), op ? fr(op, a[0]) : null); }).join('') + ar('watch', 'Pit stops', cr(t), op ? cr(op) : null) + '</div>');
    var F = t.fac && facParts(t), G = op && op.fac && facParts(op), P = [];
    if (mine) P.push('<button class="q7pe" ' + p3Go('you', 'job') + '><i>' + p3I('you') + '</i><span><b>' + esc(S.mgr.name || 'You') + '</b><small>Team principal</small></span><em></em></button>');
    [['tp', 'Team principal'], ['tdp', 'Technical director']].forEach(function (k) { var x = t.dev && t.dev[k[0]]; if (!x || mine && k[0] === 'tp') return; P.push('<button class="q7pe" data-act="pd-staff" data-v="' + (k[0] === 'tp' ? 'tp' : 'td') + ':t:' + t.id + '"><i>' + p3Staff(x, t) + '</i><span><b>' + esc(x.name) + '</b><small>' + k[1] + '</small></span><em>' + leadR(k[0] === 'tp' ? 'tp' : 'td', x) + '</em></button>'); });
    ppl = pgCard('', 'team', 'People and factory', '', P.join('') + (F ? ['wt', 'sim', 'fab'].map(function (k) { return '<div class="q7fa">' + p3I(P3_BLD[k][0]) + '<span><p>' + P3_BLD[k][1] + '<b>' + (F[k] || 0).toFixed(1) + '</b></p><u class="' + (G ? '' : 'n') + '" style="--y:' + (G ? clamp((G[k] || 0) * 20, 0, 98) : 0) + '%"><i style="width:' + clamp((F[k] || 0) * 20, 2, 100) + '%"></i></u></span></div>'; }).join('') + (G ? '<div class="q7lg q7le"><em><i></i>' + (op === me ? 'Your building' : on) + '</em></div>' : '') : ''));
  }
  var dr = pgCard('', 'helm', 'Drivers', '', ds.slice(0, 3).map(function (d) { return '<button class="q7dr" ' + pgA(d) + '><span class="f">' + p3Face(d, t) + '</span><b>' + (spec ? p3Rate(S, d) : ovr(d)) + '</b><div><h4>' + esc(p3Last(d)) + '</h4><small>' + (live ? p3Ord(D.indexOf(d) + 1) + ', ' + p3Pl(d.pts || 0, 'point') : d.age + ' years') + '<br>' + (spec ? d.age + ' years' + (d.acad != null && S.teams[d.acad] ? ', ' + esc(S.teams[d.acad].short) + ' junior' : '') : d.con ? d.con.end <= S.season ? 'Contract ends now' : 'To S' + d.con.end : '') + '</small></div></button>'; }).join(''));
  var hl = H.map(function (x) { return [x.s, x.pos]; }).filter(function (x) { return x[1]; }); if (live && S.round > 0 && !hl.some(function (x) { return x[0] === S.season; })) hl.push([S.season, pos]); hl = hl.slice(-13);
  var ch = hl.length > (spec ? 2 : 1) ? '<div class="q7ch">' + pgLine(hl.map(function (x, i) { return { v: x[1], c: x[1] === 1 ? '#c98a00' : ink, x: (hl.length - 1 - i) % 3 === 0 ? 'S' + x[0] : '' }; }), 300, 180, 10, 10) + '</div>' : '';
  if (spec) {
    var A1 = (t.academyLinks || []).map(function (i) { return S.teams[i]; }).filter(Boolean);
    mon = pgCard('', 'flag', 'Works with', '', (A1.length ? A1.map(function (x) { return '<button class="q7pe" ' + pgT('f1', x) + '><i>' + p3Logo(x, 40) + '</i><span><b>' + esc(p3Short(x)) + '</b><small>F1 team</small></span><em></em></button>'; }).join('') : pgNo('No F1 team yet.')) + pgKv([['A seat costs', p3M1(t.seasonCost || 0) + ' a year']]) + ch);
  } else {
    var ti = (m.titles || 0) + H.filter(function (x) { return x.pos === 1; }).length + (champ && !H.some(function (x) { return x.s === S.season; }) ? 1 : 0), wi = (m.wins0 || 0) + H.reduce(function (a, x) { return a + (x.wins || 0); }, 0) + (H.some(function (x) { return x.s === S.season; }) ? 0 : t.wins || 0), f = t.fin || {}, end = ds.concat(mine ? [] : [t.dev && t.dev.tp], [t.dev && t.dev.tdp]).filter(function (x) { return x && x.con && x.con.end <= S.season; }).map(function (x) { return esc(p3Last(x)); });
    mon = pgCard('', 'coin', 'Money and history', '', pgKv([f.fund != null ? ['Car budget', p3M(Math.round(f.fund))] : 0, f.spon != null ? ['Sponsors', p3M(Math.round(f.spon))] : 0, t.spxP && t.spxP.title ? ['Title sponsor', esc(t.spxP.title.n)] : 0, ['Contracts ending', end.length ? end.length > 2 ? end.length + ' people' : end.join(', ') : 'None'], ['All time', p3Pl(ti, 'title') + ', ' + p3Pl(wi, 'win')]]) + ch);
  }
  var pv = st[pos - 2], nx = st[pos], nb = function (x, a, k) { return x ? '<button class="q7nx" ' + pgT(l, x) + ' aria-label="' + esc(x.name) + '">' + (a ? '&#8249;&nbsp; ' : '') + pgNx(k, esc(p3Short(x)), a) + (a ? '' : ' &nbsp;&#8250;') + '</button>' : ''; };
  return { tab: 'sea', bar: nb(pv, 1, pos - 1) + nb(nx, 0, pos + 1) + (me && !spec && !mine ? '<button data-act="pg-cmp" data-v="' + t.id + '">Compare cars</button>' : ''), body: '<div class="q7g q7t' + (spec ? ' q7sp' : '') + '" style="' + pgV(t) + '">' + hero + car + dr + ppl + mon + '</div>' };
}
/* ---------- the scouting file ---------- */
var PG_GOOD = { pace: 'Quick over one lap. The time is there from the first run.', cons: 'Makes very few mistakes. Brings the car home.', race: 'Strong wheel to wheel. Picks his moment well.', wet: 'Loves the rain. Gains places when others lift.', tyre: 'Kind to his tyres. Still fast late in a stint.', fb: 'Tells the engineers what the car needs.' },
  PG_BAD = { pace: 'Not quick enough yet over one lap.', cons: 'Still makes mistakes under pressure.', race: 'Loses places in close fights.', wet: 'Careful in the rain. Loses time there.', tyre: 'Uses his tyres up too early.', fb: 'Cannot explain the car well yet.' };
/* races a scout needs for a full file, from what he starts with, and how many are done */
function pgSeen(S, d) { var b = sctBase(S, d), all = b >= 3 ? 0 : SCT.need[2 - b]; return { all: all, n: Math.min(all, sctState(S).p[d.uid] || 0) }; }
/* the F1 driver whose strong and weak points look most like his */
function pgLike(S, d) {
  var vec = function (x) { var v = P3_AT.map(function (a) { return x[a[0]]; }), u = v.reduce(function (s, y) { return s + y; }, 0) / v.length; return v.map(function (y) { return y - u; }); }, a = vec(d), len = function (v) { return Math.sqrt(v.reduce(function (s, y) { return s + y * y; }, 0)) || 1; }, best = null, top = -9;
  S.drivers.forEach(function (x) { if (x === d || !x) return; var b = vec(x), c = a.reduce(function (s, y, i) { return s + y * b[i]; }, 0) / len(a) / len(b); if (c > top + 1e-9) { top = c; best = x; } }); return best;
}
/* what the scouts say: the stamp and a line, from what the file holds */
function pgVerdict(S, me, d, lv, k) {
  var w = sctWatched(S, d.uid), nx = sctToNext(S, d), mine = acdMine(S, d), hi = k.r ? k.r[1] : ovr(d), n = S.drivers.length, up = S.drivers.filter(function (x) { return ovr(x) < Math.max(hi, ovr(d)); }).length, good = up >= n * 0.6, fair = up >= n * 0.3, yes = k.an && k.an.yes || k.mk;
  if (lv < 2) return w ? ['#b06a00', 'KEEP<br>WATCHING', (lv ? 'Not enough seen yet. ' : 'We hardly know him. ') + p3Pl(nx || 1, 'more race') + (lv ? ' and we can tell you his strengths.' : ' and we can rate him.')] : ['#b06a00', 'SEND<br>A SCOUT', lv ? 'Nobody is watching him now. ' + p3Pl(nx || 1, 'more race') + ' would show his strengths.' : 'Nobody has a real picture of him. A scout needs ' + p3Pl(nx || 2, 'race') + ' to rate him.'];
  var c = d.age <= 25 ? (hi > ovr(d) ? 'At his best he could beat ' + up + ' of the ' + n + ' drivers in F1 today.' : 'He is as good as he will get, better than ' + up + ' of the ' + n + ' in F1.') : 'Today he is better than ' + up + ' of the ' + n + ' drivers in F1.';
  if (mine) return good || fair ? ['#12805a', 'KEEP HIM', c + ' Keep his place.'] : ['#c81e30', 'LET HIM<br>GO', c + ' Use the place for someone else.'];
  if (good) return yes ? ['#12805a', 'SIGN HIM', c + ' Take him before he costs real money.'] : ['#1b2f66', 'ONE FOR<br>LATER', c + ' You cannot get him now.'];
  return fair ? ['#b06a00', 'MAYBE', c + ' Good, but not special.'] : ['#c81e30', 'PASS', c + ' Spend the money elsewhere.'];
}
function pgFiles(S) {
  var st = sctState(S), L = [], add = function (d) { if (d && L.indexOf(d) < 0 && !pgOpenBook(S, d)) L.push(d); };
  st.w.forEach(function (u) { add(sctFind(S, u)); }); var n = L.length; acdJuniors(S).forEach(add); Object.keys(st.p).map(function (u) { return sctFind(S, u); }).filter(Boolean).sort(function (a, b) { return st.p[b.uid] - st.p[a.uid]; }).forEach(add);
  return L.slice(0, n).concat(L.slice(n).filter(function (d) { return sctLevel(S, d) > 0; }));
}
function pgFile(S, me, d) {
  sctTidy(S);
  var w = sctWhere(S, d), v = worldView(S, w.l), t = w.t, lv = sctLevel(S, d), sn = pgSeen(S, d), r = p3Reach(S, d), P = P3_AT.slice().sort(function (a, b) { return d[b[0]] - d[a[0]] || (a[0] < b[0] ? -1 : 1); }), mine = acdMine(S, d), jr = acdCan(S, d), an = jr && !mine ? acdAnswer(S, me, d) : null, own = d.acad != null ? S.teams[d.acad] : null, mk = drvMarket(S).indexOf(d) >= 0, st = drvState(S), deal = st.deal[d.uid], nm = p3qName(d), pos = w.res ? 0 : driverStandings(v).indexOf(d) + 1, on = sctWatched(S, d.uid), busy = sctState(S).w.length, U = w.l.toUpperCase(), cost = p3M1(ACD.cost + (own && !mine ? ACD.fee : 0));
  var bk = function (n) { return '<span class="q7bk" style="width:' + n + 'px"></span>'; }, V = pgVerdict(S, me, d, lv, { r: r, an: an, mk: mk && !deal }), like = lv >= 3 ? pgLike(S, d) : null, row = function (a, b) { return '<p>' + a + '<b>' + b + '</b></p>'; };
  var bar = (lv >= 3 ? '' : on ? '<button data-act="sct-watch" data-v="' + d.uid + '">Stop watching</button>' : busy >= SCT.slots ? '<button disabled>All ' + SCT.slots + ' scouts are busy</button>' : '<button class="' + (lv < 2 || !(an && an.yes) ? 'k' : '') + '" data-act="sct-watch" data-v="' + d.uid + '">Send a scout</button>') +
    (mine ? '<button class="' + (P3.st.pgy === d.uid ? 'k' : '') + '" data-act="pg-drop" data-v="' + d.uid + '">' + (P3.st.pgy === d.uid ? 'Sure? Release him' : 'Release him') + '</button>' : an && an.yes ? '<button class="' + (lv < 2 ? '' : 'k') + '" data-act="pg-acad" data-v="' + d.uid + '"><u>Academy place, ' + cost + '</u><s>Academy, ' + cost + '</s></button>' : '') + (deal ? '<button class="k" ' + p3Go('drv', 'market', d.uid) + '>See the deal</button>' : mk ? '<button ' + p3Go('drv', 'market', d.uid) + '><u>F1 seat offer</u><s>F1 offer</s></button>' : '');
  var W = pgFiles(S), H = (d.worldHistory || []).slice(-3).reverse(), log = mine ? (acdState(S).log || []).filter(function (x) { return x.k === 'in' && x.n === d.name; }).pop() : null;
  var files = '<section class="cd q7fl"><h3><span>' + p3I('scope') + '</span>Your files</h3><div class="q7wl"><div class="q7ws" data-k="pgf">' + (W.length ? W.map(function (x) { var l = sctLevel(S, x), e = sctWatched(S, x.uid), k = pgSeen(S, x); return '<button class="w ' + (x === d ? 'on' : '') + '" data-act="pg-f" data-v="' + x.uid + '"><i>' + p3Fc(x) + '</i><span><b>' + esc(x.name) + '</b><small>' + (acdMine(S, x) ? 'Your academy' : l >= 3 ? 'File complete' : 'Seen ' + k.n + ' of ' + k.all + ' races') + '</small></span>' + (e ? '<u>' + p3I('eye') + '</u>' : '') + '</button>'; }).join('') : pgNo('No file yet. Send a scout to a young driver.')) + '</div><button class="q7bn q" ' + p3Go('drv', 'acad') + '>Find young drivers</button><div class="q7us"><b>' + busy + ' of ' + SCT.slots + '</b> scouts busy<span>' + Array.apply(null, { length: SCT.slots }).map(function (_, i) { return '<i class="' + (i < busy ? 'on' : '') + '"></i>'; }).join('') + '</span></div></div></section>';
  var seen = sn.all ? '<h5>How often we saw him<span>' + sn.n + ' of ' + sn.all + ' races</span></h5><div class="q7cl">' + Array.apply(null, { length: sn.all }).map(function (_, i) { return '<i class="' + (i < sn.n ? '' : 'n') + '"></i>'; }).join('') + '</div>' : '<h5>How often we saw him<span>' + (log ? 'Yours since S' + log.s : 'Every day') + '</span></h5><p class="q7ty">He trains with us, so we know him well.</p>';
  var a1 = '<div class="q7pg a"><div class="q7id"><div class="q7ph"><div class="im">' + p3Fb(d) + '</div><small>' + esc(t ? t.name : U + ' reserve') + '</small></div><div><h2>' + esc(nm[0]) + '<br>' + esc(nm[1]) + '</h2><div class="q7fm">' + row('Born in', esc(natName(d.nat))) + row('Age', d.age) + row('Races in', 'Formula ' + w.l[1]) + row('This year', w.res ? 'Reserve' : v.drivers.some(function (x) { return x.pts; }) ? p3Ord(pos) + ', ' + (d.pts || 0) + ' pts' : 'Not started') + row('Academy', mine ? 'Yours' : own ? esc(p3Short(own)) : 'None') + '</div></div></div>' +
    '<div class="q7gr"><div><small>Today</small><b>' + p3Rate(S, d) + '</b></div><div><small>Can reach</small><b>' + (r ? r[0] === r[1] ? r[0] : r[0] + '–' + r[1] : bk(62)) + '</b></div><div><small>Drives like</small><b class="s">' + (like ? esc(p3Last(like)) : bk(76)) + '</b></div></div>' +
    '<h5>Season by season</h5><table class="q7tb">' + (H.length ? H.map(function (x) { return '<tr><td>S' + x.season + '</td><td>' + x.league.toUpperCase() + '</td><td>' + (x.pos ? p3Ord(x.pos) : '–') + '</td><td>' + p3Pl(x.points || 0, 'point') + '</td><td>' + (x.wins ? p3Pl(x.wins, 'win') : '') + '</td></tr>'; }).join('') : '<tr><td>This is his first season.</td></tr>') + '</table>' + seen + '<div class="q7vd"><p class="q7ty">' + V[2] + '</p><div class="q7st1" style="--s:' + V[0] + '">' + V[1] + '</div></div></div>';
  var sa = mk ? pgBest(S, me, d) : null, a2 = '<div class="q7pg z"><h5>What he can do<span>' + (lv >= 2 ? '50 to 99' : 'Opens after ' + p3Pl(sctBase(S, d) ? SCT.need[0] : SCT.need[1], 'race')) + '</span></h5>' + P3_AT.map(function (a) { return '<div class="q7ln">' + a[1] + (lv >= 2 ? '<u><i style="left:' + clamp((d[a[0]] - 50) * 2, 0, 100) + '%"></i></u><b>' + Math.round(d[a[0]]) + '</b>' : '<span class="x"></span><b>?</b>') + '</div>'; }).join('') +
    '<h5 class="s">Notes from the track</h5><ul class="q7no q7ty"><li>' + (lv >= 1 ? PG_GOOD[P[0][0]] : bk(230)) + '</li><li>' + (lv >= 2 ? PG_GOOD[P[1][0]] : bk(200)) + '</li><li class="m">' + (lv >= 2 ? PG_BAD[P[5][0]] : bk(240)) + '</li></ul><h5 class="e">If you want him</h5><div class="q7fm l">' +
    row('Academy place', mine ? 'He is yours' : an ? an.yes ? 'Yes, he would come' : own && /stays with/.test(an.why) ? 'No, he stays with ' + esc(p3Short(own)) : 'No, ' + esc(an.why) : d.age > ACD.maxAge ? 'No, too old for it' : 'No') + (an || mine ? row('Cost', mine ? p3M1(ACD.cost) + ' a year' : cost + ' the first year') : row('Fair pay', p3M1(drvPay(S, me, d, 'fair')) + ' a year')) + row('Race in F1', deal ? 'Signed for S' + (S.season + 1) : !mk ? 'Not ready yet' : lv < 2 ? 'Allowed. Answer not known' : sa ? 'Yes, at ' + PG_LV[sa.l] : 'He would say no') + '</div></div>';
  return { tab: 'drv', bar: bar, body: '<div class="q7g q7r">' + files + '<div class="q7dk">' + a1 + a2 + '</div></div>' };
}
/* ---------- the shell ---------- */
function pgView() {
  var T = pgTrail(), r = T[T.length - 1], me = offMyTeam(S), o, d, ph = p3qOn(); if (typeof mgrGhost === 'function') mgrGhost(S);
  if (r.k === 's') { d = stpFind(S, r.r, r.n); if (!d) { P3.st.pg = []; return null; } o = stpPage(S, me, r.r, d.p, d.t); } else if (r.k === 't') o = pgTeam(S, me, r.l, worldView(S, r.l).teams[r.i]); else { d = pgWho(r.u); if (!d) { P3.st.pg = []; return null; } o = pgOpenBook(S, d) ? pgDriver(S, me, d) : pgFile(S, me, d); }
  p3Load(); p3Url('bg_track'); p3Url('bg_soft');
  var t = me || p3eVT(S), c = '<div class="cg' + (ph ? ' mb h3' : '') + '"><div class="q7b" tabindex="-1"><button data-act="pg-back">&#8249;&nbsp; Back</button><span>' + o.bar + '</span></div>' + o.body + '</div>';
  if (ph) { p3Style(['dlg', 'ph', 'pg']); return '<div class="ph" style="' + p3Vars(t) + '">' + (me ? p3qTop(S, t) : '') + '<main class="qm q7m">' + c + '</main>' + (me ? p3qNav(S, t, o.tab) + (P3.st.sh === 'menu' ? p3qMenu(S, t) : '') : '') + '</div>'; }
  p3Style(['home', 'car', 'cartabs', 'team', 'drv', 'xt', 'pg']);
  return pcxCss() + '<div class="' + p3Cls(me ? '' : 'q7x') + '" style="' + p3Vars(t) + '">' + (me ? p3Top(S, t) + p3Rail(o.tab) : '') + '<main class="pcx-main q7m">' + c + '</main></div>';
}
(function () {
  if (typeof A === 'undefined' || typeof render !== 'function') return;
  var show = function (old) { return function () { if (pgTrail().length) { if (pgOn()) { try { var h = pgView(); if (h) return h; } catch (e) { p3Fail('page of a driver or team', e); } } P3.st.pg = []; } return old.apply(this, arguments); }; };
  if (typeof vMhq === 'function') vMhq = show(vMhq);
  if (typeof vMgr === 'function') vMgr = show(vMgr);
  var r0 = render; render = function () { if (pgTrail().length && (!S || !S.mgr || ['hub', 'wk', 'season', 'review'].indexOf(UI.screen) < 0)) P3.st.pg = []; return r0.apply(this, arguments); };
  A['pg-back'] = pgBack;
  A['pg-d'] = function (d) { pgGo({ k: 'd', u: d.v }); };
  A['pg-t'] = function (d) { var p = String(d.v).split(':'); pgGo({ k: 't', l: p[0], i: +p[1] }); };
  A['pg-f'] = function (d) { var T = pgTrail(); T[T.length - 1] = { k: 'd', u: d.v }; P3.st.pgy = ''; render(); };
  A['pg-cmp'] = function (d) { P3.st.vs = d.v; A['p3-go']({ v: 'car|compare|' }); };
  A['pg-acad'] = function (d) { var a = acdSign(S, d.v); if (!a) return; save(); toast(a.yes ? 'He joins your academy' : 'No: ' + a.why); render(); };
  A['pg-drop'] = function (d) { if (P3.st.pgy !== d.v) { P3.st.pgy = d.v; return render(); } P3.st.pgy = ''; if (acdDrop(S, String(d.v))) { save(); toast('He left your academy'); } render(); };
  /* every old way to a driver or a team ends on the new pages */
  var way = function (k, f) { var a0 = A[k]; if (a0) A[k] = function (d) { if (pgOn()) { var r = f(String(d.v)); if (r) return pgGo(r); } return a0.apply(this, arguments); }; };
  var dr = function (l, i) { var x = (worldView(S, l).drivers || [])[i]; return x && x.uid ? { k: 'd', u: x.uid } : null; };
  way('pd-driver', function (v) { v = v.split(':'); return dr(v[0], +v[1]); });
  way('prof', function (v) { v = v.split(':'); return v[0] === 'j' ? null : dr(leagueOf(S), +v[1]); });
  way('pd-team', function (v) { v = v.split(':'); return { k: 't', l: v[0], i: +v[1] }; });
  way('tprof', function (v) { return { k: 't', l: leagueOf(S), i: +v }; });
  way('season-team', function (v) { return { k: 't', l: seasonBrowseLeague(), i: +v }; });
  way('world-driver', function (v) { return pgWho(v) ? { k: 'd', u: v } : null; });
  way('sct-open', function (v) { return pgWho(v) ? { k: 'd', u: v } : null; });
  /* leaving by the menu, a tab or a link closes the page */
  ['p3-go', 'mhq-tab', 'p3-qt', 'p3-end', 'p3-report'].forEach(function (k) { var a0 = A[k]; if (a0) A[k] = function () { P3.st.pg = []; return a0.apply(this, arguments); }; });
  if (typeof document !== 'undefined') document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.querySelector('.q7m') && !document.querySelector('#modal > *,.ph .qov')) pgBack(); });
})();
