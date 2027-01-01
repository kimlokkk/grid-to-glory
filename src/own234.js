'use strict';
/* ===== 3.15 (own234.js): the pages of own233: the deal, the name and colours, your team, bankrupt; and the ways to them =====
   Same words and numbers on a computer and on a phone. Styles: src/p3/by.css. UI.p3pg: buy, buyn, own, bust. */
var OWNB_COL = ['#d62839', '#e0672b', '#ffb300', '#2f9e44', '#0f7f7c', '#2456a6', '#6a4bc4', '#c2307a', '#5f7480', '#151a33', '#f4f1e8'], OWNB_CN = ['Red', 'Orange', 'Yellow', 'Green', 'Teal', 'Blue', 'Purple', 'Pink', 'Grey', 'Navy', 'White'], OWNB_SH = ['shield', 'circle', 'hex', 'rsq', 'slant', 'diamond', 'crest'];
function ownbLogo(name, color, size, b) { return logoSVG((LOGO_SH[b.sh] || LOGO_SH.shield)(color || '#777') + '<text x="24" y="31" text-anchor="middle" fill="' + (_con(color || '#777', '#ffffff') < 2.2 ? '#151a33' : '#fff') + '" font-family="inherit" font-style="italic" font-weight="900" font-size="25">' + esc((String(name).trim()[0] || 'X').toUpperCase()) + '</text>' + lgS('M15 36.500H33', 2.6, b.a), size, 'tlogo', esc(name)); }
function ownbM(v) { v = Math.round(v); return (v < 0 ? '−' : '') + '$' + Math.abs(v) + 'M'; }
function ownbSg(v) { v = Math.round(v); return (v < 0 ? '−' : v ? '+' : '') + '$' + Math.abs(v) + 'M'; }
function ownbC2(t) { var c = p3Ink(t.color); return '--c:' + c + ';--k:' + p3Mix(c, '#000000', 0.17); }
function ownbLn(ic, a, b, e, c) { return '<div class="ln9"><s>' + ic + '</s><span><b>' + a + '</b><small>' + b + '</small></span>' + (/^</.test(e) ? e : '<em class="' + (c || '') + '">' + e + '</em>') + '</div>'; }
function ownbBt(l, act, v, c, off) { return '<button class="bt9 ' + (c || '') + '" data-act="' + act + '" data-v="' + (v == null ? '' : v) + '"' + (off ? ' disabled' : '') + '>' + l + '</button>'; }
function ownbPc(t, a, b, grid, body, f1, f2, btn) { p3Load(); p3Url('bg_track'); return p3eWrap(t, 'rq li ze', p3eTop(null, null, -1, a, b, '', '<button class="pwm" data-act="ownb-x">Back</button>') + '<div class="zm by ' + grid + '">' + body + '</div>' + p3eFoot(f1, f2, btn), ['by']); }
function ownbPh(t, a, b, body, note, btn) {
  p3Load(); p3Url('bg_track'); p3Style(['dlg', 'ph', 'vw', 'en', 'by']);
  return '<div class="ph vw en b9p" style="' + p3Vars(t) + '"><header class="pht vht"><div class="ph1"><span><small>' + a + '</small><b>' + b + '</b></span></div><div class="vwx" style="flex:1"></div><button class="bk9" data-act="ownb-x">Back</button></header><main class="qm" data-k="b9-' + UI.p3pg + '"><div class="by bp">' + body + '</div></main><footer class="vft">' + (note ? '<p><b id="b9f1">' + note[0] + '</b><small id="b9f2">' + note[1] + '</small></p>' : '') + '<div>' + btn.map(function (x) { return '<button class="' + x[2] + '" data-act="' + x[1] + '" data-v="' + (x[3] || '') + '"' + (x[4] ? ' disabled' : '') + '>' + x[0] + '</button>'; }).join('') + '</div></footer></div>';
}
function ownbCarPic(t, v, st) { return '<div class="car"' + (st ? ' style="' + st + '"' : '') + '>' + p3Car(t, v, '') + '</div>'; }

/* ---------- 1. the deal ---------- */
function ownbU(S) {   /* the deal on the table: always something the rules allow */
  var L = ownbList(S), U = UI.buy, x = L.filter(function (q) { return U && q.t.id === U.id; })[0] || L[0]; if (!x) return null; var t = x.t;
  if (!U || U.id !== t.id || U.season !== S.season) {
    var w = Math.floor(ownbCash(S)), pr = ownbPrice(S, t), mx = Math.min(OWNB.maxIn, w), lm = ownbLoanMax(S, t), ln = ownbLeast(S, t, 0) <= mx ? 0 : ownbLeast(S, t, Math.round(lm / 2)) <= mx ? Math.round(lm / 2) : lm;
    U = UI.buy = { season: S.season, id: t.id, loan: ln, put: Math.max(0, Math.min(mx, Math.max(ownbLeast(S, t, ln), Math.round(Math.min(mx, pr + 45))))), name: '', short: '', auto: true, b: '#0f7f7c', s: '#f4f1e8', a: '#ffb300', sh: 'shield', keep: herOf(t) };
    var nm = String(S.mgr.name || '').trim().split(/\s+/).pop(), g = nm + ' Racing'; if (nm.length > 1 && g.length <= 22 && !ownbNames(S).n[g.toLowerCase()]) { U.name = g; U.short = ownbShort(S, nm); }
  }
  U.t = t; U.x = x; U.L = L; U.max = Math.floor(Math.min(OWNB.maxIn, ownbCash(S))); U.lm = ownbLoanMax(S, t); U.min = Math.min(U.max, ownbLeast(S, t, U.loan)); U.put = clamp(U.put, U.min, U.max); U.ok = U.put + U.loan >= ownbPrice(S, t) + OWNB.pot; return U;
}
function ownbRiskH(S, U) {
  var r = ownbRisk(S, U.t, U.put, U.loan), n = S.teams.length - 1, y = Math.max(1, Math.floor(r.y)), W = { no: ['hi9', 'Not enough money', 'You need ' + ownbM(Math.max(1, ownbLeast(S, U.t, U.loan) - U.put)) + ' more.' + (U.loan < U.lm ? ' The bank can lend you some.' : ' Save, and look again next time.')], high: ['hi9', 'Risk: high', ''], mid: ['', 'Risk: medium', ''], low: ['lo9', 'Risk: low', ''] }[r.k];
  return '<div class="rsk ' + W[0] + '"><s>' + p3I(r.k === 'low' ? 'shield' : 'warn') + '</s><span><b>' + W[1] + '</b><small>' + (W[2] || 'An empty bank costs you the team. ' + p3Ord(n) + ' place and a sponsor gone: ' + (r.y > 20 ? 'the money still lasts.' : 'it lasts about ' + p3Pl(y, 'season') + '.')) + '</small></span></div>';
}
function ownbPot(S, U) { var p = U.put + U.loan - ownbPrice(S, U.t); return '<div><b style="font:700 15px/1.2 var(--body)">In the team\'s bank on day one</b><small>' + ownbM(U.put) + (U.loan ? ' + ' + ownbM(U.loan) : '') + ' − ' + ownbM(ownbPrice(S, U.t)) + '</small></div><b class="' + (p < OWNB.pot ? 'r' : 'g') + '">' + ownbM(p) + '</b>'; }
function ownbDeal(S) {
  var U = ownbU(S), t = U.t, ph = p3qOn(), f = t.fin, her = herOf(t), D = S.drivers.filter(function (d) { return d.team === t.id; }).slice(0, 2), Y = ownbYear(S, t, teamStandings(S).indexOf(t) + 1), my = mgrTeam(S), N = S.season;
  var yrs = '<div class="yr8">' + ownbSeas(S, t).map(function (x) { return '<div class="' + (x.pos > S.teams.length - TK2.bot ? 'lw9' : '') + '"><b>' + p3Ord(x.pos) + '</b><small>S' + x.s + '</small></div>'; }).join('') + '</div>';
  var sw = U.L.length > 1 ? '<div class="b9sw">' + U.L.map(function (x) { return '<button class="' + (x.t === t ? 'on' : '') + '" aria-pressed="' + (x.t === t) + '" data-act="ownb-t" data-v="' + x.t.id + '">' + esc(p3Short(x.t)) + '</button>'; }).join('') + '</div>' : '';
  var why = U.x.k === 99 ? 'Its owners have stopped paying.' : U.x.k + ' of the last ' + TK2.win + ' seasons in the bottom three.<br>The owner wants out.';
  var hero = '<section class="hx9" style="grid-area:a;' + ownbC2(t) + '"><div class="t ' + (ph ? '' : 'w') + '"><small>For sale after season ' + N + '</small><h2>' + esc(p3Short(t)) + '</h2>' + (ph ? '' : '<small class="l">' + why + '</small>' + yrs) + sw + '</div><div class="lg">' + p3Logo(t, ph ? 44 : 66) + '</div>' + ownbCarPic(t, 'angle') + (ph ? yrs : '') + '</section>';
  var fac = p3Ord(1 + S.teams.filter(function (x) { return x.fac && x.fac.lvl > t.fac.lvl; }).length), td = t.dev.tdp;
  var get = D.map(function (d) { return ownbLn('<span class="fc9">' + p3Fc(d) + '</span>', esc(d.name), d.con ? (d.con.end <= N ? 'Contract ends now' : 'Contract to S' + d.con.end) + ', ' + p3M1(d.con.pay) + ' a year' : 'Driver', String(ovr(d))); }).join('') + (td ? ownbLn('<span class="fc9">' + p3Staff(td, t, '#dfe5f3') + '</span>', esc(td.name), 'Technical director', String(leadR('td', td))) : '') + ownbLn(p3I('fac'), 'The factory', fac + ' best on the grid, out of 5', t.fac.lvl.toFixed(1));
  var lf = Y.spon + Y.pz - Y.pay - Y.eng - Y.ops, yr = ownbLn(p3I('coin'), 'Money in', 'Sponsors ' + ownbM(Y.spon) + ', prize ' + ownbM(Y.pz), ownbM(Y.spon + Y.pz), 'g') + ownbLn(p3I('people'), 'Drivers, staff' + (Y.eng ? ', engine' : ''), 'You can change these deals later', ownbM(-Y.pay - Y.eng), 'r') + ownbLn(p3I('flag'), 'Factory and travel', 'More for a better factory', ownbM(-Y.ops), 'r') + ownbLn(p3I('wt'), 'Left to build the car', 'It spent ' + ownbM(Y.car) + ' this year', ownbM(lf), lf < OWNB.minCar ? 'r' : '');
  var lo = [0, Math.round(U.lm / 2), U.lm], deal = '<div class="rw"><div><small>Price</small><div class="big">' + ownbM(ownbPrice(S, t)) + '</div></div><div style="text-align:right"><small>What it is worth</small><b style="font:italic 900 22px/1.2 var(--disp)">' + ownbM(ownbVal(S, t)) + '</b></div></div>' +
    '<div><div class="rw"><span class="lab">Your own money</span><b class="lab" id="b9own">' + ownbM(U.put) + ' of ' + ownbM(ownbCash(S)) + '</b></div><input type="range" id="b9put" aria-label="Your own money" min="' + U.min + '" max="' + U.max + '" step="1" value="' + U.put + '" style="--p:' + ownbPct(U) + '%"' + (U.min >= U.max ? ' disabled' : '') + '><small>' + (ownbCash(S) > OWNB.maxIn ? 'At most ' + ownbM(OWNB.maxIn) + '. ' : '') + 'What you do not bring in stays safe at home.</small></div>' +
    '<div><div class="lab" style="margin-bottom:6px">Loan from the bank</div><div class="sg">' + lo.map(function (v) { return '<button class="' + (U.loan === v ? 'on' : '') + '" aria-pressed="' + (U.loan === v) + '" data-act="ownb-loan" data-v="' + v + '">' + (v ? ownbM(v) + '<small>' + p3M1(ownbPay(v)) + ' a year</small>' : 'None') + '</button>'; }).join('') + '</div></div>' +
    '<div class="rw pay" id="b9pot">' + ownbPot(S, U) + '</div><div id="b9risk">' + ownbRiskH(S, U) + '</div>';
  var a = my === t ? 'You stay, as owner and principal' : my ? 'You leave ' + esc(p3Short(my)) + ' and become owner and principal' : 'You become owner and principal', b = her ? 'A team this old keeps its name and colours.' : 'Nobody can sack you any more. An empty bank can.', go = her ? ['Buy the team', 'ownb-buy', 'yes', '', !U.ok] : ['Next: name and colours', 'ownb-next', 'yes', '', !U.ok];
  if (ph) return ownbPh(t, 'Season ' + N + ' is over', 'Buy a team', hero + '<section class="cdx stk">' + deal + '</section><section class="cdx"><h3>A normal season</h3>' + yr + '</section><section class="cdx"><h3>What you get</h3>' + get + '</section>', null, [['Cancel', 'ownb-x', ''], go]);
  return ownbPc(t, 'Season ' + N + ' is over', 'Buy a team', 'by1', hero + '<section class="cdx" style="grid-area:b"><h3>What you get</h3>' + get + '</section><section class="cdx" style="grid-area:c"><h3>A normal season at this team</h3>' + yr + '</section><section class="cdx stk" style="grid-area:d;gap:' + (window.innerHeight > 820 ? 26 : 13) + 'px"><h3>The deal</h3>' + deal + '</section>', a, b, [['Cancel', 'ownb-x', ''], go]).replace('data-act="' + go[1] + '"', 'id="b9go" data-act="' + go[1] + '"' + (U.ok ? '' : ' disabled'));
}
function ownbPct(U) { return U.max > U.min ? ((U.put - U.min) / (U.max - U.min) * 100).toFixed(1) : 100; }

/* ---------- 2. name and colours ---------- */
function ownbMy(U) { OWNB_LG['~'] = { sh: U.sh, a: U.a }; return Object.assign({}, U.t, { name: U.name || 'Your team', short: U.short, color: U.b, liv: { b: U.b, s: U.s, a: U.a, p: 'duo', pod: 's', halo: 'a' }, tko: null }); }
function ownbName(S) {
  var U = ownbU(S), ph = p3qOn(), T = ownbMy(U), bad = U.keep ? null : ownbNameBad(S, U.t, U.name, U.short), N = S.season + 1, P = U.t.spxP && U.t.spxP.partners || [], w = U.name.trim().split(/\s+/), nm = w.length > 1 ? esc(w.slice(0, -1).join(' ')) + '<br>' + esc(w[w.length - 1]) : esc(U.name || 'Your team');
  var V = U.keep ? U.t : T, big = '<section class="hx9" style="' + ownbC2(V) + '"><div class="t" style="' + (ph ? '' : 'padding:26px 30px') + '"><small>' + (U.keep ? 'As it was' : 'New in season ' + N) + '</small><h2 id="b9nm" style="overflow-wrap:anywhere;' + (ph ? 'max-width:64%' : 'font-size:' + (U.name.length > 16 ? 46 : 58) + 'px;max-width:80%') + '">' + (U.keep ? esc(p3Short(U.t)) : nm) + '</h2></div><div class="lg">' + (U.keep ? p3Logo(U.t, ph ? 52 : 104) : ownbLogo(U.name || 'X', U.b, ph ? 52 : 104, U)) + '</div>' + ownbCarPic(V, 'angle', ph ? 'bottom:4px;width:70%' : 'width:min(74%,108vh);bottom:4%') + '</section>';
  var sw = function (k, l) { return '<div><div class="lab" style="margin-bottom:8px">' + l + '</div><div class="sws9">' + OWNB_COL.map(function (c, i) { return '<button class="' + (U[k] === c ? 'on' : '') + '" aria-pressed="' + (U[k] === c) + '" aria-label="' + OWNB_CN[i] + '" data-act="ownb-c" data-v="' + k + '|' + c + '" style="background:' + c + '"></button>'; }).join('') + '</div></div>'; };
  var form = '<div class="nmr"><label class="lab">Team name<input class="inp" id="b9name" type="text" maxlength="22" autocomplete="off" value="' + esc(U.name) + '"></label><label class="lab">Short<input class="inp" id="b9short" type="text" maxlength="3" autocomplete="off" style="text-transform:uppercase" value="' + esc(U.short) + '"></label></div>' + sw('b', 'Main colour') + sw('s', 'Second colour') + sw('a', 'Details') +
    '<div><div class="lab" style="margin-bottom:8px">Badge</div><div class="bdg">' + OWNB_SH.map(function (s) { return '<button class="' + (U.sh === s ? 'on' : '') + '" aria-pressed="' + (U.sh === s) + '" aria-label="Badge, ' + s + '" data-act="ownb-c" data-v="sh|' + s + '">' + ownbLogo(U.name || 'X', U.b, 40, { sh: s, a: U.a }) + '</button>'; }).join('') + '</div></div>';
  var old = '<div class="ln9" style="border-top:1px solid #ece7dc;padding-top:12px"><s>' + p3Logo(U.t, 36) + '</s><span><b>' + (U.keep ? 'You keep the old name' : 'Or keep the old name') + '</b><small>' + (P.length ? U.keep ? 'All sponsors stay' : 'A new name costs you the smallest sponsor' : 'And its colours') + '</small></span>' + ownbBt(U.keep ? 'New name' : 'Keep', 'ownb-keep') + '</div>';
  var body = (U.keep ? '' : form) + old, F = bad || ['The history stays', 'Records, seasons and old names of the team go on under yours.'], go = ['Buy the team', 'ownb-buy', 'yes', '', !!bad || !U.ok];
  if (ph) return ownbPh(V, 'Buy a team', 'Name, colours', big + '<section class="cdx stk">' + body + '</section>', F, [['Back', 'ownb-deal', ''], go]).replace('class="yes"', 'class="yes" id="b9go"');
  return ownbPc(V, 'Buy a team', 'Name, colours', 'by2', big + '<section class="cdx stk"' + (U.keep ? '' : ' style="justify-content:space-between"') + '>' + body + '</section>', '<span id="b9f1">' + F[0] + '</span>', '<span id="b9f2">' + F[1] + '</span>', [['Back', 'ownb-deal', ''], go]).replace('class="yes"', 'class="yes" id="b9go"' + (go[4] ? ' disabled' : ''));
}

/* ---------- 3. your team ---------- */
function ownbChart(S, px) {
  var o = ownb(S), t = ownbTeam(S), L = o.hist.map(function (x) { return [x.s, x.val]; }); if (!L.length || L[L.length - 1][0] < S.season) L.push([S.season, ownbVal(S, t)]); L = L.slice(px ? -5 : -7); var mx = Math.max.apply(null, L.map(function (x) { return x[1]; }));
  return '<div class="v9">' + L.map(function (x, i) { return '<div class="' + (i === L.length - 1 ? 'me' : '') + '"><b>' + ownbM(x[1]) + '</b><i style="height:' + (x[1] / mx * (px ? 58 : 74)).toFixed(0) + '%"></i><small>S' + x[0] + '</small></div>'; }).join('') + '</div>';
}
function ownbWorth(S) { var o = ownb(S), t = ownbTeam(S), v = ownbVal(S, t), d = v - o.price; return '<h3>What it is worth</h3><div class="rw" style="margin:10px 0 6px"><div class="big">' + ownbM(v) + '</div><b class="' + (d >= 0 ? 'g' : 'r') + '" style="font:italic 900 21px/1 var(--disp)">' + ownbSg(d) + '</b></div><small>' + (d >= 0 ? 'More' : 'Less') + ' than the ' + ownbM(o.price) + ' you paid</small>' + ownbChart(S, p3qOn()); }
function ownbPlaces(S) {   /* what this season's place brings next season */
  var o = ownb(S), t = ownbTeam(S), n = S.teams.length, rk = teamStandings(S).indexOf(t) + 1, a = clamp(rk - 2, 1, n - 4), h = '';
  for (var k = a; k < a + 5; k++) { var y = ownbYear(S, t, k); y.car = o.car; var v = ownbNet(y, 0) - (o.loan ? o.pay : 0); h += '<div class="pl9 ' + (k === rk ? 'me' : '') + '"><b>' + p3Ord(k) + (k === rk ? '<small>' + (ownbOver(S) ? 'You' : 'now') + '</small>' : '') + '</b><em class="' + (v >= 0 ? 'g' : 'r') + '">' + ownbSg(v) + '</em></div>'; }
  return '<h3 style="margin-bottom:4px">Next season, by your place<small>With these deals</small></h3>' + h;
}
function ownbMoves(S) {
  var o = ownb(S), t = ownbTeam(S), k = UI.ownm || '', back = ownbBt('Cancel', 'ownb-m', ''), am = function (mx, act) { var L = [5, 10, 15, 25].filter(function (v) { return v < mx; }).slice(0, 3); L.push(mx); return '<div class="am9">' + L.map(function (v) { return ownbBt(ownbM(v), act, v, 'k'); }).join('') + '</div>'; };
  if (k === 'in' && ownbInLeft(S) >= 1) return '<h3>Put in your own money</h3>' + am(ownbInLeft(S), 'ownb-in') + '<small style="margin-bottom:12px">You have ' + ownbM(ownbCash(S)) + ' at home. If the team fails, what you put in is gone.</small>' + back;
  if (k === 'loan' && ownbLoanLeft(S) >= 1) return '<h3>Borrow from the bank</h3>' + am(ownbLoanLeft(S), 'ownb-bor') + '<small style="margin-bottom:12px">Every $10M costs ' + p3M1(ownbPay(10)) + ' a year for ' + OWNB.years + ' years.</small>' + back;
  if (k === 'out' && ownbOutMax(S) >= 1) return '<h3>Take money out</h3>' + am(ownbOutMax(S), 'ownb-out') + '<small style="margin-bottom:12px">Half of ' + (own3Me(S) < 100 ? 'your part of ' : '') + 'last season\'s profit at most, once a season. It goes home and is safe there.</small>' + back;
  if (k === 'sell' && !ownbSellWhy(S)) { var x = ownbSellSum(S); return '<h3>Sell the team?</h3>' + ownbLn(p3I('cup'), 'The team', Math.round(x.k * 100) + '% of its worth' + (x.low ? ', bottom three' : ''), ownbM(x.team), 'g') + ownbLn(p3I('coin'), 'The bank', 'What is in it', ownbM(x.bank), x.bank < 0 ? 'r' : 'g') + (x.loan ? ownbLn(p3I('deal'), 'The loan', 'Paid back', ownbM(-x.loan), 'r') : '') + '<div class="tt9" style="margin-bottom:12px"><b>' + (x.me < 100 ? 'Your ' + x.me + '%' : 'You get') + '</b><em class="g">' + ownbM(x.sum) + '</em></div><small style="margin-bottom:12px">You stay as team principal for two years. The new owners pick the name.</small><div style="display:flex;gap:8px">' + back + ownbBt('Sell the team', 'ownb-sell', '', 'rd') + '</div>'; }
  var il = ownbInLeft(S), ll = ownbLoanLeft(S), om = ownbOutMax(S), sw = ownbSellWhy(S), h = o.hist[o.hist.length - 1], w = ownbState(S), warn = '';
  if (w.low && !ownbOver(S)) warn = '<div class="rsk hi9" style="margin-bottom:6px"><s>' + p3I('warn') + '</s><span><b>The bank is ' + (w.bank < 0 ? 'empty' : 'almost empty') + '</b><small>Find ' + ownbM(w.need) + ' before the end of round ' + (o.warn ? o.warn.by : S.round + 1) + ' or you lose the team.</small></span></div>';
  return (warn || '<h3 style="margin-bottom:6px">Your moves</h3>') + ownbLn(p3I('coin'), 'Put in your own money', ownbM(ownbCash(S)) + ' at home' + (ownbCash(S) >= 1 ? ', ' + ownbM(il) + ' more this season' : ''), ownbBt('Pay in', 'ownb-m', 'in', '', il < 1)) + ownbLn(p3I('deal'), 'Borrow from the bank', ll >= 1 ? 'Up to ' + ownbM(ll) + (o.loan ? ' more' : '') : 'You owe ' + ownbM(o.loan) + ' already', ownbBt('Borrow', 'ownb-m', 'loan', '', ll < 1)) +
    ownbLn(p3I('cup'), 'Take money out', om >= 1 ? 'Up to ' + ownbM(om) : o.tookS === S.season ? 'Done this season' : h && h.net > 0 ? 'The bank needs ' + ownbM(OWNB.keep) + ' all season' : 'After a season with a profit', ownbBt('Take', 'ownb-m', 'out', '', om < 1)) + ownbLn(p3I('board'), 'Sell the team', sw || 'You get about ' + ownbM(ownbSellSum(S).sum), ownbBt('Sell', 'ownb-m', 'sell', '', !!sw));
}
function ownbOwn(S) {
  var o = ownb(S), t = ownbTeam(S), ph = p3qOn(), n = seasonRounds(S), over = ownbOver(S), w = ownbState(S), y = o.y, rk = teamStandings(S).indexOf(t) + 1, T = y.tot, N = S.season, net = ownbSeason(S);
  var line = over ? 'S' + N + ' is done: ' + ownbSg(net) : w.low ? w.bank < 0 ? 'The bank is empty' : 'Enough for ' + p3Pl(w.races, 'more race') : (S.round ? p3Ord(rk) + ' now. ' : '') + ownbM(w.end) + ' at the end of S' + N;
  var top = '<section class="hx9" style="grid-area:a;' + ownbC2(t) + (ph ? ';height:140px' : '') + '"><div class="t" style="' + (ph ? '' : 'padding:20px 26px') + '"><small>In the bank</small><h2 style="font-size:' + (ph ? 44 : 60) + 'px;margin:2px 0 6px">' + ownbM(o.bank) + '</h2><small style="font-size:14px">' + line + '</small></div><div class="lg">' + p3Logo(t, ph ? 46 : 64) + '</div>' + (ph ? '' : ownbCarPic(t, 'side', 'width:min(42%,520px);right:9%;bottom:8%')) + '</section>';
  var st = '<div class="st9">' + ownbBt('−', 'ownb-car', -OWNB.step, '', !ownbCarOk(S, -OWNB.step)).replace('<button', '<button aria-label="Less for the car"') + '<em class="r">' + ownbM(-o.car) + '</em>' + ownbBt('+', 'ownb-car', OWNB.step, '', !ownbCarOk(S, OWNB.step)).replace('<button', '<button aria-label="More for the car"') + '</div>', sofar = y.got.spon + y.got.pz + y.bon;
  var yr = '<h3>Season ' + N + '<small>' + (over ? 'All races done' : S.round ? 'Round ' + S.round + ' of ' + n : 'Before the first race') + '</small></h3>' + ownbLn(p3I('coin'), 'Sponsors and prize money', over ? 'Bonuses too' : ownbM(sofar) + ' so far', ownbM(T.spon + T.pz + y.bon), 'g') + ownbLn(p3I('people'), 'Drivers, staff' + (T.eng ? ', engine' : ''), 'The whole season', ownbM(-T.pay - T.eng), 'r') + ownbLn(p3I('flag'), 'Factory and travel', 'More for a better factory', ownbM(-T.ops), 'r') + (T.loan ? ownbLn(p3I('deal'), 'Bank loan', ownbM(o.loan) + ' left', ownbM(-T.loan), 'r') : '') +
    ownbLn(p3I('wt'), over ? 'The car in S' + (N + 1) : 'The car', over ? 'Set it before the winter' : ownbM(Math.max(0, t.fin.cash)) + ' not spent yet', st) + (over ? '<div class="tt9"><b>This season</b><em class="' + (Math.round(net) >= 0 ? 'g' : 'r') + '">' + ownbSg(net) + '</em></div>' : '<div class="tt9"><b>Bank at the end of the season</b><em class="' + (w.end >= 0 ? 'g' : 'r') + '">' + ownbM(w.end) + '</em></div>');
  var mv = ownbMoves(S), pl = ownbPlaces(S), a = 'Season ' + N + (over ? ' is over' : S.round ? ', round ' + S.round : '');
  if (ph) return ownbPh(t, a, 'Your team', top + '<section class="cdx">' + mv + '</section><section class="cdx">' + yr + '</section><section class="cdx">' + pl + '</section><section class="cdx">' + ownbWorth(S) + '</section>', null, [['Home', 'ownb-x', 'yes']]);
  return ownbPc(t, a, 'Your team', 'by3', top + '<section class="cdx" style="grid-area:b">' + yr + '</section><section class="cdx" style="grid-area:c;display:flex;flex-direction:column">' + ownbWorth(S) + '</section><section class="cdx" style="grid-area:d">' + mv + (UI.ownm === 'sell' && !ownbSellWhy(S) ? '' : '<div style="height:14px"></div>' + pl) + '</section>', 'You are the owner and the principal', 'Nobody can sack you. An empty bank can.', [['Home', 'ownb-x', 'yes']]);
}

/* ---------- 4. bankrupt ---------- */
function ownbGone(S) {
  var b = S.mgr.bust, t = S.teams[b.t], ph = p3qOn(), me = mgrPerson(S);
  var h = '<section class="hx9" style="' + ownbC2(t) + ';filter:grayscale(.55)' + (ph ? ';height:236px' : '') + '"><div class="t" style="' + (ph ? '' : 'padding:26px 30px') + '"><small>Season ' + b.s + ', round ' + b.r + '</small><h2 style="' + (ph ? '' : 'font-size:54px') + '">The money<br>is gone</h2></div><div class="lg">' + p3Logo(t, ph ? 48 : 90) + '</div>' + ownbCarPic(t, 'angle', ph ? 'width:74%;bottom:8px' : 'width:min(70%,104vh)') + '</section>';
  var r = '<h3>What happens now</h3>' + ownbLn(p3I('board'), 'The bank takes the team', 'It races on. New owners come in the winter.', ' ') + ownbLn(p3I('coin'), 'You lose what you put in', ownbM(b.home) + ' at home is still yours', ownbM(-Math.max(0, b.put)), 'r') + ownbLn('<span class="fc9">' + (me ? p3Staff(me, null, '#dfe5f3') : p3I('you')) + '</span>', 'You look for a job again', b.r0 !== b.r1 ? 'Your rating drops from ' + b.r0 + ' to ' + b.r1 : 'Teams call in the winter', ' ') + ownbLn(p3I('cup'), 'Your team stays in the books', p3Pl(b.seasons, 'season') + ', best place ' + p3Ord(b.best) + (b.pods ? ', ' + p3Pl(b.pods, 'podium') : ''), ' ');
  if (ph) return ownbPh(t, esc(p3Short(t)), 'Bankrupt', h + '<section class="cdx">' + r + '</section>', null, [['Go on', 'ownb-x', 'yes']]);
  return ownbPc(t, esc(p3Short(t)), 'Bankrupt', 'by4', h + '<section class="cdx">' + r + '</section>', 'You can buy a team again one day', 'Save up, and watch who is for sale.', [['Go on', 'ownb-x', 'yes']]);
}

/* ---------- the card on the You page ---------- */
function ownbCard(S) {
  var m = S.mgr, b = m.buy, L = b ? [] : ownbList(S), t = b ? S.teams[b.t] : L.length ? L[0].t : null, bt = function (l, a) { return '<button data-act="' + a + '">' + l + '</button>'; };
  if (b) return '<div class="b9c s" style="' + ownbC2(t) + '"><small>Yours from season ' + b.s + '</small><h4>' + esc(b.name) + '</h4><small>' + ownbM(b.put) + ' of your money is in. Go to the winter to start.</small>' + bt('Undo the deal', 'ownb-undo') + '</div>';
  if (t) return '<div class="b9c" style="' + ownbC2(t) + '"><small>For sale</small><h4>' + (L.length > 1 ? esc(p3Short(t)) + ' and ' + esc(p3Short(L[1].t)) : 'Buy ' + esc(p3Short(t))) + '</h4><small>' + ownbM(ownbPrice(S, t)) + '. You have ' + ownbM(ownbCash(S)) + '.</small>' + ownbCarPic(t, 'angle') + bt('See the deal', 'ownb-deal') + '</div>';
  return '';
}
function ownbHint(S) { return OWNB.on && !ownb(S) && !S.mgr.buy ? ['Your own money: ' + ownbM(ownbCash(S)), ownbOver(S) ? 'No team is for sale this year.' : 'After the last race you can buy a team, if one is for sale.'] : null; }
/* your team, in the place of the board */
function ownbBox(S, small) {
  var o = ownb(S), w = ownbState(S), over = ownbOver(S);
  return '<div class="o9b"><small>In the bank</small><div class="big" style="' + (w.low && !over ? 'color:#d62839' : '') + '">' + ownbM(o.bank) + '</div><small>' + (over ? 'Season ' + S.season + ' is done, ' + ownbSg(ownbSeason(S)) : w.low ? 'It runs out. Find ' + ownbM(w.need) + '.' : ownbM(w.end) + ' at the end of the season') + '</small>' + (small ? '' : ownbChart(S)) + '<button class="go9" data-act="ownb-go">Your team</button></div>';
}
(function () {
  if (typeof A === 'undefined' || typeof render !== 'function' || typeof document === 'undefined') return;
  var top = function () { try { window.scrollTo(0, 0); } catch (e) { } }, open = function (p) { UI.p3pg = p; UI.p3sure = ''; UI.ownm = ''; P3.st.sh = ''; render(); top(); };
  var page = function () {
    var g = UI.p3pg, m = S.mgr; if (m.bust) return ownbGone; if (m.vote) return own3Vote; if (g === 'dec' && own3Open(S)) return own3Dec;
    if (g === 'own' && ownbTeam(S)) return ownbOwn; if (g === 'buy' && ownbList(S).length) return ownbDeal; if (g === 'buyn' && ownbList(S).length && UI.buy) return ownbName;
    if (g === 'own' || g === 'buy' || g === 'buyn' || g === 'dec') UI.p3pg = ''; return null;
  };
  var r0 = render; render = function () {
    if (S && UI.screen === 'hub' && p3eOn(S) && !UI.mw) try {
      if (S.mgr.own && S.mgr.own.bust) { ownbBust(S); UI.p3pg = ''; save(); } else if (S.mgr.own && S.mgr.own.voted) { own3Oust(S); UI.p3pg = ''; save(); }
      var o = ownb(S); if (o && !o.seen && UI.p3pg !== 'e3' && UI.p3pg !== 'e4') { o.seen = 1; UI.p3pg = 'own'; save(); }
      var f = page(); if (f) { var q = document.querySelector('.qm'), k = q && q.dataset.k, y = q ? q.scrollTop : 0; mgrGhost(S); applyTheme(); var h = f(S); $app.innerHTML = '<div class="app">' + h + '</div>'; q = document.querySelector('.qm'); if (q && q.dataset.k === k) q.scrollTop = y; return; }
    } catch (e) { p3Fail('your team', e); UI.p3pg = ''; if (S.mgr.bust) delete S.mgr.bust; if (S.mgr.vote) delete S.mgr.vote; }
    return r0.apply(this, arguments);
  };
  A['ownb-go'] = function (d) { if (ownbTeam(S)) { UI.ownt = d && d.v || 'money'; open('own'); } }; A['own3-dec'] = function () { if (own3Open(S)) open('dec'); }; A['ownb-deal'] = function () { open('buy'); }; A['ownb-next'] = function () { var U = ownbU(S); if (U && U.ok) open('buyn'); };
  A['ownb-x'] = function () { var g = UI.p3pg; if (S.mgr.bust || S.mgr.vote) { delete S.mgr.bust; delete S.mgr.vote; save(); } UI.ownm = ''; UI.p3pg = ''; if (g === 'buyn') { open('buy'); return; } if (g === 'dec') { UI.ownt = 'money'; open('own'); return; } if (!g || g === 'own') UI.mtab = 'hq'; render(); top(); };
  A['ownb-t'] = function (d) { UI.buy = { id: +d.v, season: -1 }; render(); }; A['ownb-loan'] = function (d) { UI.buy.loan = clamp(+d.v, 0, UI.buy.lm); render(); };
  A['ownb-c'] = function (d) { var v = d.v.split('|'); UI.buy[v[0]] = v[1]; render(); }; A['ownb-keep'] = function () { UI.buy.keep = !UI.buy.keep; render(); };
  A['ownb-buy'] = function () { var U = ownbU(S); if (!U || !ownbBuy(S, U.id, U)) { toast('This deal is not possible.'); render(); return; } UI.buy = null; UI.p3pg = ''; UI.mtab = 'you'; P3.st.sub.you = 'job'; save(); render(); top(); toast('You buy the team. It is yours when the new season starts.'); };
  A['ownb-undo'] = function () { if (ownbUndo(S)) { save(); render(); } };
  A['ownb-m'] = function (d) { UI.ownm = d.v || ''; render(); };
  [['ownb-in', ownbPut], ['ownb-bor', ownbBorrow], ['ownb-out', ownbOut]].forEach(function (x) { A[x[0]] = function (d) { if (x[1](S, +d.v)) { UI.ownm = ''; save(); } render(); }; });
  A['ownb-car'] = function (d) { if (ownbCar(S, +d.v)) save(); render(); };
  A['ownb-sell'] = function () { if (UI.ownm === 'sell' && ownbSell(S)) { UI.ownm = ''; UI.p3pg = ''; UI.mtab = 'hq'; save(); render(); top(); toast('Sold. The money is yours.'); } };
  /* running to the end of the season stops when the bank needs you */
  var f0 = A['mgr-ff']; if (f0) A['mgr-ff'] = function () {
    if (!ownbTeam(S) || S.mgr.offer) return f0.apply(this, arguments); UI.p3sure = ''; var w0 = S.mgr.own.warn, q0 = own3Open(S);
    while (S.round < seasonRounds(S)) { mgrRace(S); var o = ownb(S); var q = o && own3Open(S); if (!o || o.bust || o.voted || o.warn && !w0 || q && q !== q0) break; w0 = o.warn; } save(); var o1 = ownb(S); UI.ownt = 'money'; if (ownbTeam(S) && !ownbOver(S)) UI.p3pg = o1.warn && !w0 ? 'own' : own3Open(S) ? 'dec' : o1.warn ? 'own' : ''; render(); top();
  };
  document.addEventListener('input', function (e) {
    var U = UI.buy, i = e.target.id; if (!U || !/^b9(put|name|short)$/.test(i || '')) return; var set = function (id, h) { var x = document.getElementById(id); if (x) x.innerHTML = h; }, g = document.getElementById('b9go');
    if (i === 'b9put') { U.put = +e.target.value; ownbU(S); e.target.style.setProperty('--p', ownbPct(U) + '%'); set('b9own', ownbM(U.put) + ' of ' + ownbM(ownbCash(S))); set('b9pot', ownbPot(S, U)); set('b9risk', ownbRiskH(S, U)); return; }
    if (i === 'b9name') { U.name = e.target.value; if (U.auto) { U.short = U.name.trim() ? ownbShort(S, U.name) : ''; var q = document.getElementById('b9short'); if (q) q.value = U.short; } var w = U.name.trim().split(/\s+/); set('b9nm', w.length > 1 ? esc(w.slice(0, -1).join(' ')) + '<br>' + esc(w[w.length - 1]) : esc(U.name || 'Your team')); }
    else { U.short = e.target.value.toUpperCase().replace(/[^A-Z]/g, ''); U.auto = false; }
    var b = ownbNameBad(S, U.t, U.name, U.short); set('b9f1', b ? b[0] : 'The history stays'); set('b9f2', b ? b[1] : 'Records, seasons and old names of the team go on under yours.'); if (g) g.disabled = !!b;
  });
  document.addEventListener('change', function (e) { if (UI.buy && e.target.id === 'b9name') render(); });
  /* ---------- the ways here ---------- */
  var td0 = p3Todo; p3Todo = function (S, t) {
    var r = td0.apply(this, arguments);
    try { if (ownbIs(S, t)) { r.need = r.need.filter(function (x) { return x[0] !== 'cash'; }); var w = ownbState(S), o = ownb(S); if (w.low && !ownbOver(S)) r.need.unshift(['cash', 'The bank is running out', 'Find ' + ownbM(w.need) + ' before the end of R' + (o.warn ? o.warn.by : S.round + 1), 'data-act="ownb-go"', 1]); var q3 = own3Open(S); if (q3) r.need.push(['horn', 'An owner\'s decision', OWN3_Q[q3.k].w(S, t, q3.x)[0], 'data-act="own3-dec"', 1]); }
      else { var L = ownbList(S)[0]; if (L && ownbCash(S) + ownbLoanMax(S, L.t) >= ownbPrice(S, L.t) + OWNB.pot) r.need.push(['deal', p3Short(L.t) + ' is for sale', ownbM(ownbPrice(S, L.t)) + ', you have ' + ownbM(ownbCash(S)), 'data-act="ownb-deal"', 0]); } } catch (e) { p3Fail('your team', e); }
    return r;
  };
  var ps0 = p3Style; p3Style = function (L) { return ps0.call(this, L.indexOf('ph') >= 0 && L.indexOf('by') < 0 ? L.concat('by') : L); };
  var cut = function (h, a, x) { var i = h.indexOf(a), j = i < 0 ? -1 : h.indexOf('</section>', i); return i < 0 ? h : h.slice(0, i) + x + h.slice(j + 10); };
  ['you', 'staff'].forEach(function (k) { if (P3.pages[k].css.indexOf('by') < 0) P3.pages[k].css.push('by'); });
  var jb = false, bm0 = brdMove; brdMove = function (rank) { if (!jb) return bm0.apply(this, arguments); var t = ownbTeam(S), o = ownb(S), y = ownbYear(S, t, rank); y.car = o.car; return ownbNet(y, 0) - (o.loan ? o.pay : 0); };
  var j0 = p3Job; p3Job = function (S, t) {
    var mine = ownbIs(S, t), h; jb = mine; try { h = j0.apply(this, arguments); } finally { jb = false; }
    var i = h.lastIndexOf('</section>');
    if (mine) {
      h = cut(h, '<section class="cd"><h3><span>' + p3I('board') + '</span>Your board', '<section class="cd"><h3><span>' + p3I('coin') + '</span>You own this team<a>Since S' + ownb(S).s + '</a></h3><div class="pd">' + ownbBox(S, 1) + '</div></section>');
      h = cut(h, '<section class="cd" style="flex:1.12"><h3><span>' + p3I('deal') + '</span>Bigger teams', '<section class="cd" style="flex:1.12"><h3><span>' + p3I('cup') + '</span>What your team is worth<a>You paid ' + ownbM(ownb(S).price) + '</a></h3><div class="pd"><div class="o9b">' + ownbChart(S) + '</div></div></section>');
      h = h.replace('<span>Board</span>', '<span>Bank</span>').replace('It sets your pay and which teams call you.', 'If you ever look for a job, teams read it.').replace('Team principal' + (tprMe(S).age ? ',' : ''), 'Owner and principal' + (tprMe(S).age ? ',' : '')); h = h.replace(/<div class="wr hs5">[\s\S]*?<\/div>/g, '');
      i = h.lastIndexOf('</div></section>'); return h.slice(0, i) + '<div class="wr">' + p3I('coin') + '<span><b>Bank is what next season brings</b>With the deals and the car money of today.</span></div>' + h.slice(i);
    }
    var c = ownbCard(S), q = ownbHint(S); if (c) { h = h.replace(/<div class="wr hs5">(?:(?!<\/div>)[\s\S])*A call is never certain[\s\S]*?<\/div>/, ''); i = h.lastIndexOf('</section>'); return h.slice(0, i) + c + h.slice(i); } if (q) { i = h.lastIndexOf('</div></section>'); return h.slice(0, i) + '<div class="wr">' + p3I('coin') + '<span><b>' + q[0] + '</b>' + q[1] + '</span></div>' + h.slice(i); } return h;
  };
  var q0 = P3.ph.you.html; P3.ph.you.html = function (S, t, s) {
    var r = q0.apply(this, arguments); if (s === 'career') return r; var h = r[0];
    if (ownbIs(S, t)) { h = cut(h, '<section class="qc qbo">', '<section class="qc">' + ownbBox(S, 1) + '</section>'); h = cut(h, '<section class="qc"><div class="qyr">', ''); h = cut(h, '<section class="qc gr1 qp0 qfl">', '<section class="qc"><h3 class="qh">What your team is worth<small>You paid ' + ownbM(ownb(S).price) + '</small></h3><div class="o9b" style="height:150px">' + ownbChart(S, 1) + '</div></section>').replace('<small>Team principal</small>', '<small>Owner and principal</small>'); return [h, r[1]]; }
    var c = ownbCard(S), q = ownbHint(S); return [h + (c || (q ? p3qNote('coin', q[0], q[1]) : '')), r[1]];
  };
  var m0 = p3Money; p3Money = function (S, t) { var h = m0.apply(this, arguments); if (!ownbIs(S, t)) return h; h = h.replace('<small>Cash in the bank</small>', '<small>Left to spend on the car</small>').replace(' budget</b>', ' for the car</b>'); return cut(h, '<section class="cd inf"><h3><span>' + p3I('board') + '</span>The board', '<section class="cd inf"><h3><span>' + p3I('coin') + '</span>Your team</h3><div class="pd">' + ownbBox(S) + '</div></section>'); };
  var qm0 = p3qMoney; p3qMoney = function (S, t) { var r = qm0.apply(this, arguments); if (!ownbIs(S, t)) return r; var h = r[0].replace('<small>Cash in the bank</small>', '<small>Left to spend on the car</small>').replace(/<small>Budget, [^<]*<\/small>/, '<small>For the car</small>'), i = h.lastIndexOf('<button class="qc qcw"'), j = h.indexOf('</button>', i); return [i < 0 ? h : h.slice(0, i) + '<section class="qc">' + ownbBox(S, 1) + '</section>' + h.slice(j + 9), r[1]]; };
  var e0 = p3eSeason; p3eSeason = function (S, t) { var h = e0.apply(this, arguments); return ownbIs(S, t) ? cut(h, '<section class="zc zbd">', '<section class="zc zbd"><h4>Your bank<small>You own this team</small></h4><span class="gau5 o9g">' + p3I('coin') + '</span><div class="n">' + ownbM(ownb(S).bank) + '</div><p class="q">' + (Math.round(ownbSeason(S)) > 0 ? ownbSg(ownbSeason(S)) + ' this season. You can take half of the profit home next season.' : Math.round(ownbSeason(S)) ? ownbSg(ownbSeason(S)) + ' this season. It cost more than it brought in.' : 'It brought in what it cost.') + '</p></section>') : h; };
})();
