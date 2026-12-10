'use strict';
/* ===== The balance sheet and the factory in the broadcast style (2.6.15) =====
   Money in, money out and what is left for the car, line by line: the fund is built from the breakdown finSeason keeps in f.bd
   (older saves without it show one "Other" line). The R&D part shows the fund, what the team earned during the season, what the car cost
   and the packages it bought. The season history is a grid that fits a phone. */
function finM(v) { return (v < 0 ? '−' : '') + '$' + Math.round(Math.abs(v)) + 'M'; }
function finPkgCost() { return finCostOf(DEV.pkg, false, false) * (typeof leadOn === 'function' && typeof S !== 'undefined' && leadOn(S) ? (typeof chnCostMul === 'function' ? chnCostMul(S) : LEAD.costMul) : 1); }
function finLine(k, lab, v, note) { return '<div class="fb-ln ' + k + '"><span>' + lab + (note ? '<small>' + note + '</small>' : '') + '</span><b>' + (k === 'neg' ? '−' : k === 'pos' ? '+' : '') + finM(Math.abs(v)).replace('−', '') + '</b></div>'; }
/* where this season's R&D fund came from */
function finFundLines(t) {
  var f = t.fin, b = f.bd, L = '', lead = typeof leadOn === 'function' && typeof S !== 'undefined' && leadOn(S);
  var pos = typeof S !== 'undefined' && S.teams && S.teams[t.id] === t && t.sh && t.sh.length ? t.sh[t.sh.length - 1].pos : null;
  if (b && b.s === S.season) {
    L += finLine('pos', 'Prize money', b.pz, pos ? 'P' + pos + ' last season' : '') + finLine('pos', 'Sponsors', b.spon + (b.inc || 0));
    L += finLine('neg', 'Payroll', b.pay, lead ? 'staff and the driver budget' : 'drivers and staff') + finLine('neg', 'Fixed costs', b.ops, 'factory and travel');
    if (b.acad > 0.05) L += finLine('neg', 'Academy', b.acad);
    if (b.carry > 0.5) L += finLine('pos', 'Carried over', b.carry, 'saved from last season');
    if (b.debt > 0.5) L += finLine('neg', 'Debt and loan', b.debt);
    if (b.bonus > 0.5) L += finLine('neg', 'Win bonuses', b.bonus, 'paid to the drivers');
    if (b.early > 0.5) L += finLine('neg', 'Prize paid early', b.early, 'received race by race last season');
    var cut = b.raw - f.fund; if (cut > 0.5) L += finLine('neg', 'Cost cap', cut, 'only 20% above $' + FIN.cap + 'M counts'); else if (cut < -0.5) L += finLine('pos', 'Minimum budget', -cut);
  } else {
    var acad = typeof finAcad === 'function' && typeof S !== 'undefined' && S.teams && S.teams[t.id] === t ? finAcad(S, t) : 0, base = f.pz + f.spon - FIN.ops - f.pay - acad;
    L += finLine('pos', 'Prize money', f.pz) + finLine('pos', 'Sponsors', f.spon) + finLine('neg', 'Payroll', f.pay) + finLine('neg', 'Fixed costs', FIN.ops);
    if (acad > 0.05) L += finLine('neg', 'Academy', acad);
    var o = f.fund - base; if (Math.abs(o) > 0.5) L += finLine(o >= 0 ? 'pos' : 'neg', 'Other', Math.abs(o), 'carry-over, bonuses, cost cap');
  }
  return L + '<div class="fb-ln tot"><span>R&amp;D fund</span><b>' + finM(f.fund) + '</b></div>';
}
/* the packages this team brought this season (S.upg, Pro careers) */
function finPkgs(t) {
  if (typeof upgList !== 'function' || typeof S === 'undefined' || !S.teams || S.teams[t.id] !== t) return null;
  var L = upgList(S, S.season).filter(function (x) { return x[1] === t.id; }); if (!L.length && !S.upg) return null;
  var w = L.filter(function (x) { return !x[0]; }).length, inS = L.filter(function (x) { return x[0]; });
  return { winter: w, n: inS.length, fail: inS.filter(function (x) { return x[3] < 0; }).length };
}
finHTML = function (t) {
  var f = t.fin; if (!f) return '';
  var st = finStatus(t), earned = (f.paidPz || 0) + (f.paidSp || 0), pot = f.fund + earned, other = f.cash - (pot - f.spent), pk = finPkgs(t);
  var h = '<section class="f1g fb-card" style="--tc:' + t.color + '"><header class="f1g-h"><span class="f1g-chip">FINANCE</span><div><small>Team economy · S' + S.season + '</small><h3>The balance sheet</h3></div><span class="f1g-per"><b>' + finM(f.rev) + '</b><small>REVENUE</small></span></header>';
  h += '<div class="fb-st fb-' + st.k + '"><b>' + st.txt + '</b><span>' + finM(f.cash) + ' left for the car</span></div>';
  h += '<div class="fb-sec"><small>Where the R&amp;D fund comes from</small>' + finFundLines(t) + '</div>';
  var sp = pot > 0 ? clamp(f.spent / pot * 100, 0, 100) : 0;
  h += '<div class="fb-sec"><small>Where it goes · this season</small><div class="fb-bar" role="img" aria-label="Spent ' + Math.round(sp) + '% of the R&amp;D money"><i style="width:' + sp + '%"></i></div>' +
    '<div class="fb-flow"><span><small>Fund</small><b>' + finM(f.fund) + '</b></span><span><small>Earned</small><b>+' + finM(earned) + '</b></span><span><small>Spent</small><b class="neg">−' + finM(f.spent) + '</b></span><span><small>Left</small><b class="' + (f.cash < 0 ? 'neg' : 'ok') + '">' + finM(f.cash) + '</b></span></div>' +
    '<p class="fb-note">' + (earned > 0.5 ? 'Earned: prize money and sponsor bonuses paid race by race. ' : '') + (Math.abs(other) >= 1 ? 'Other ' + (other > 0 ? '+' : '−') + finM(Math.abs(other)) + ' (staff fees and transfers). ' : '') +
    (pk ? 'Bought: ' + (pk.winter ? 'this year\'s car' : 'no winter car') + ' + ' + pk.n + ' upgrade' + (pk.n === 1 ? '' : 's') + (pk.fail ? ' (' + pk.fail + ' failed, the money is still spent)' : '') + '. ' : '') + 'One standard upgrade costs about ' + finM(finPkgCost()) + '; a team short of money waits or brings a smaller one.' + (typeof rd2On === 'function' && S.teams && S.teams[t.id] === t && rd2On(S) ? ' Cost cap: at most ' + finM(RD2.cap) + ' on the car this season, ' + finM(Math.max(0, rd2CapLeft(t))) + ' still allowed; money above it waits for next year.' : '') + '</p></div>';
  var H = f.hist.slice(0, -1).slice(-4).reverse();
  if (H.length) h += '<div class="fb-sec"><small>Past seasons</small><div class="fb-hist"><span class="hd">Season</span><span class="hd">Revenue</span><span class="hd">Payroll</span><span class="hd">R&amp;D fund</span><span class="hd">Spent</span>' + H.map(function (r) { return '<span class="s">S' + r.s + (r.pos ? '<em>P' + r.pos + '</em>' : '') + '</span><span>' + finM(r.rev) + '</span><span>' + finM(r.pay) + '</span><span>' + finM(r.fund) + '</span><span>' + (r.spent != null ? finM(r.spent) : '–') + '</span>'; }).join('') + '</div></div>';
  return h + '<p class="f1g-foot">Revenue pays the staff and the factory first · what is left builds the car' + (typeof fac3On === 'function' && fac3On(S) ? ' and the facilities' : '') + '</p></section>';
};

/* the factory panel of the team dossier */
function facPanelHTML(t, league) {
  if (!t.fac) return '';
  var lv = clamp(Math.round(t.fac.lvl), 1, 5), mul = facMul(t), atr = typeof atrOn === 'function' && atrOn(S) && league === leagueOf(S) && S.teams[t.id] === t;
  var pips = ''; for (var i = 1; i <= 5; i++) pips += '<i class="' + (i <= lv ? 'on' : '') + '"></i>';
  var tiles = '<div class="fc-t"><small>Facilities</small><b>' + facName(t) + '</b><span class="fc-pips">' + pips + '</span></div>' +
    '<div class="fc-t"><small>R&amp;D effect</small><b class="' + (mul >= 1 ? 'up' : 'dn') + '">' + (mul >= 1 ? '+' : '−') + Math.abs(Math.round((mul - 1) * 100)) + '%</b><span>on every upgrade</span></div>';
  if (atr) { var am = atrMul(S, t); tiles += '<div class="fc-t"><small>Tunnel time</small><b>' + atrTxt(S, t) + '</b><span>P' + atrPos(S, t) + ' · upgrades ' + (am >= 1 ? '+' : '−') + Math.abs(Math.round((am - 1) * 100)) + '%</span></div>'; }
  tiles += '<div class="fc-t"><small>Engine</small><b>' + (typeof mfrLogoN === 'function' && t.eng && t.eng.sup ? mfrLogoN(t.eng && t.eng.sup, 18) : '') + esc(t.eng ? t.eng.sup : '—') + '</b><span>' + (t.eng && t.eng.works ? 'Works team' : 'Customer') + '</span></div>';
  if (t.fin && t.fin.loan) tiles += '<div class="fc-t"><small>Loan</small><b class="dn">' + payTxt(t.fin.loan) + '</b><span>repaid from the fund</span></div>';
  return '<section class="f1g fc-card" style="--tc:' + t.color + '"><header class="f1g-h"><span class="f1g-chip">FACTORY</span><div><small>Infrastructure</small><h3>Inside the factory</h3></div><span class="f1g-per"><b>' + lv + '/5</b><small>LEVEL</small></span></header><div class="fc-grid">' + tiles + '</div>' +
    '<p class="f1g-foot">Facilities follow the team\'s income, slowly' + (atr ? ' · wind tunnel time follows the constructors\' order' : '') + '</p></section>';
}
