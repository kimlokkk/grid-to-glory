'use strict';
/* ===== 2.82.0 (you184.js): the You tab, your career as a team principal on one page =====
   Manager mode gets a seventh tab, You (after Money). It holds what used to sit on HQ or nowhere:
     profile          name, team, since when, the rating, the contract, the board
     rating           where the rating comes from (tpr183) and every season's move
     bigger teams     each one's principal and the rating you need, the rules for a call, the offers you had
     contract, board  the end of the contract and what decides it, the patience season by season
     record           every season as a principal (stpLegacy, S.mgr.hist), your years as a driver, the trophy cabinet
   HQ keeps only a strip to this tab in the winter and while an offer waits (tprStrip). PC: three columns (PCX_COLS.you). */
var YOU = { on: true };
if (typeof ICO !== 'undefined' && !ICO.you) ICO.you = '<rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="9" cy="11" r="2.4"/><path d="M5.6 16.4c.7-1.7 1.9-2.6 3.4-2.6s2.7.9 3.4 2.6M14.5 10h4M14.5 13h3"/>';
if (typeof MHQ !== 'undefined' && !MHQ.tabs.some(function (x) { return x[0] === 'you'; })) MHQ.tabs.push(['you', 'You', 'you']);
if (typeof PCX_COLS !== 'undefined') PCX_COLS.you = { w: '1fr 1fr 1fr', c: [['you-hero', 'you-rt'], ['you-wh', 'you-con'], ['you-rec', 'you-drv', 'awm-cab']] };
function youSg(x) { return (x > 0 ? '+' : x < 0 ? '−' : '±') + Math.abs(x).toFixed(1); }
function youCss() {
  return '<style>.you{display:grid;gap:12px}.you .hqx-sec{display:flex;align-items:center;gap:8px;font:800 italic 13px/1 var(--disp);text-transform:uppercase;letter-spacing:.08em;margin:6px 2px -2px}.you .hqx-sec:before{content:"";width:14px;height:4px;border-radius:2px;background:var(--tc,#e10600);transform:skewX(-20deg)}' +
    '.you small.k{display:block;font:700 9.5px var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--dim)}.you .up{color:#1f9d55}.you .dn{color:#e5484d}' +
    /* profile */
    '.you-hero{border-radius:18px;padding:16px;color:#e8ecf6;background:linear-gradient(135deg,var(--tc,#e10600) -40%,#141a33 45%,#0d1120);display:grid;gap:14px}.you-hero .who{display:flex;gap:12px;align-items:center}.you-hero .av{width:52px;height:52px;border-radius:50%;display:grid;place-items:center;flex:none;background:#fff;color:#0d1120;font:900 italic 18px var(--disp);box-shadow:0 0 0 3px var(--tc,#e10600)}' +
    '.you-hero h2{margin:0;color:#fff;font:900 italic 24px/1.05 var(--disp);text-transform:uppercase}.you-hero .who small{display:block;color:#c3cbe0;font-size:12.5px;margin-top:3px}' +
    '.you-hero .kp{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.you-hero .kp div{background:rgba(255,255,255,.08);border-radius:12px;padding:8px 10px;min-width:0}.you-hero .kp small{display:block;font:700 9.5px var(--mono);letter-spacing:.08em;text-transform:uppercase;color:#a9b3cc}.you-hero .kp b{display:block;font:800 19px/1.1 var(--mono);color:#fff;margin-top:3px}.you-hero .kp b.y{color:#ffd24a;font:900 italic 26px/1 var(--disp)}.you-hero .kp em{display:block;font:600 11px var(--mono);font-style:normal;color:#c3cbe0;margin-top:2px}.you-hero .kp em.up{color:#4fd18b}.you-hero .kp em.dn{color:#ff7a74}' +
    /* rating */
    '.you-rt .top{display:grid;grid-template-columns:auto 1fr;gap:14px;align-items:center}.you-rt .top b{font:900 italic 48px/1 var(--disp);color:var(--ink)}.you-rt .top p{margin:0;font-size:12.5px;line-height:1.45;color:var(--dim)}' +
    '.you-parts{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:12px}.you-parts span{background:var(--panel2,#f3f4f8);border-radius:10px;padding:7px 10px;min-width:0}.you-parts b{font:800 16px var(--mono)}' +
    '.you-rows{display:grid;gap:4px;margin-top:10px}.you-rows div{display:grid;grid-template-columns:44px 1fr auto;gap:8px;align-items:center;font-size:12.5px;padding:7px 10px;border-radius:9px;background:var(--panel2,#f3f4f8)}.you-rows span:first-child{font:700 11px var(--mono);color:var(--dim)}.you-rows b{font:800 12px var(--mono);white-space:nowrap}' +
    '.you-note{margin:10px 0 0;font-size:12px;line-height:1.45;color:var(--dim)}.you-note b{color:var(--ink)}' +
    /* bigger teams */
    '.you-wh .row{display:grid;grid-template-columns:48px 1fr auto;gap:8px;align-items:center;padding:8px 10px;border-radius:10px;background:var(--panel2,#f3f4f8);border-left:4px solid var(--c);margin-top:5px}.you-wh .tm{font:800 12px var(--mono)}.you-wh .nm{font-size:12.5px;color:var(--dim);min-width:0}.you-wh .row b{font:700 11px var(--mono);color:#b45309;white-space:nowrap}.you-wh .row.ok b{color:#1f9d55}' +
    '.you-pill{display:inline-block;margin:8px 6px 0 0;padding:4px 9px;border-radius:999px;font:700 11px var(--mono);background:var(--panel2,#f3f4f8)}' +
    /* board bar */
    '.you-bar{position:relative;height:10px;border-radius:6px;margin:10px 0 4px;background:linear-gradient(90deg,#e5484d 0 30%,#f5a524 30% 35%,#d7dbe6 35% 70%,#30a46c 70%)}.you-bar i{position:absolute;top:-4px;width:4px;height:18px;border-radius:2px;background:#0d1120;transform:translateX(-50%)}.you-bar-k{display:flex;justify-content:space-between;font:600 10px var(--mono);color:var(--dim)}' +
    '.you-stat{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:10px}.you-stat div{background:var(--panel2,#f3f4f8);border-radius:10px;padding:8px 10px;min-width:0}.you-stat b{display:block;font:800 18px var(--mono)}' +
    '.you-path{margin-top:10px;font-size:12.5px;line-height:1.6;color:var(--dim)}.you-path b{color:var(--ink);font-family:var(--mono)}' +
    '@media (max-width:380px){.you-hero .kp b{font-size:16px}.you-rt .top b{font-size:40px}}</style>';
}
function youHero(S, t, st, me, m) {
  var b = typeof brdState === 'function' ? brdState(S) : m, last = st.log[st.log.length - 1], h = (m.log || []).filter(function (x) { return x.k === 'in' && x.t === t.id; })[0];
  var ini = String(m.name || '?').split(' ').map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase();
  return '<section class="you-hero"><div class="who"><span class="av">' + esc(ini) + '</span><div><h2>' + esc(m.name) + '</h2><small>Team principal of ' + esc(t.name) + (h && h.s ? ' since S' + h.s : '') + (me && me.age ? ' · age ' + me.age : '') + '</small></div></div>' +
    '<div class="kp"><div><small>Rating</small><b class="y">' + Math.round(st.r) + '</b>' + (last ? '<em class="' + (last.d >= 0 ? 'up' : 'dn') + '">' + youSg(last.d) + ' S' + last.s + '</em>' : '<em>first season</em>') + '</div>' +
    '<div><small>Contract</small><b>' + (me && me.con ? 'S' + me.con.end : '–') + '</b><em>' + (me && me.con ? payTxt(me.con.pay) + '/yr' : '') + '</em></div>' +
    '<div><small>Board</small><b>' + (b.pat != null ? b.pat : '–') + '</b><em>/100 patience</em></div></div></section>';
}
function youRating(S, st) {
  var seasons = st.r - st.base - st.leg, h = '<div class="hqx-sec">Your rating</div><section class="card you-rt"><div class="top"><b>' + Math.round(st.r) + '</b><p>Your standing in the paddock. Bigger teams call for it and it sets your salary. It does not change the car, the drivers or the strategy: your decisions do.</p></div>' +
    '<div class="you-parts"><span><small class="k">Rookie principal</small><b>' + st.base + '</b></span><span><small class="k">Driver legacy</small><b>+' + st.leg.toFixed(1) + '</b></span><span><small class="k">Seasons run</small><b>' + youSg(seasons) + '</b></span></div>';
  if (st.log.length) h += '<div class="you-rows">' + st.log.slice(-6).reverse().map(function (x) {
    return '<div><span>S' + x.s + '</span><span>P' + x.rank + ' · target P' + x.tg + (x.pace != null ? ' · car #' + (Math.round(x.pace * 10) / 10) : '') + '</span><b class="' + (x.d >= 0 ? 'up' : 'dn') + '">' + youSg(x.d) + '</b></div>';
  }).join('') + '</div>';
  else h += '<p class="you-note">Your first season as a principal counts in the winter.</p>';
  return h + '<p class="you-note">Each season: <b>±2</b> a place against the board\'s target, <b>±1</b> a place against your car\'s pace, <b>+4</b> for the constructors\' title. A gain counts less near the top.</p></section>';
}
function youTeams(S, st, me) {
  var w = tprWatch(S), cEnd = me && me.con ? me.con.end : null, endNext = !!(cEnd && cEnd === S.season), first = tprFirst(S), rum = S.lead && S.lead.hhR && S.lead.hhR[S.season];
  var h = '<div class="hqx-sec">Bigger teams</div><section class="card you-wh"><small class="k">The rating you need' + (endNext ? ' · your contract ends: the lower bar' : '') + '</small>';
  h += w.length ? w.map(function (x) {
    var ok = endNext ? x.okEnd : x.ok, need = endNext ? x.needEnd : x.need;
    return '<div class="row' + (ok ? ' ok' : '') + '" style="--c:' + (x.t.color || '#888') + '"><span class="tm">' + esc(x.t.short) + '</span><span class="nm">' + esc(x.p.name) + ' · ' + x.v.toFixed(0) + '</span><b>' + (ok ? 'In reach' : 'Need ' + Math.ceil(need)) + '</b></div>';
  }).join('') : '<p class="you-note">No team is a full prestige point bigger than yours.</p>';
  h += (rum ? '<span class="you-pill">📣 A bigger team is watching this season</span>' : '') + (st.offers || []).map(function (o) { return '<span class="you-pill">S' + o.s + ' ' + esc(o.n) + ': ' + (o.k === 'take' ? 'taken' : 'turned down') + '</span>'; }).join('');
  return h + '<p class="you-note">A team calls in the winter (one at most) from the winter before S' + first + ', when you met the board\'s target: you need ' + (typeof HH !== 'undefined' ? HH.margin : 6) + ' more than its principal and what its prestige asks (a top team about 85). ' +
    (cEnd ? 'The winter your contract ends (after S' + cEnd + '): ' + TPR.endMargin + ' more is enough, no buy-out. ' : '') + 'Any team can change its principal in a winter.</p></section>';
}
function youContract(S, t, me, m) {
  var b = typeof brdState === 'function' ? brdState(S) : m, pat = b.pat != null ? b.pat : 60, keep = typeof BRD !== 'undefined' ? BRD.keep : 35, left = me && me.con ? me.con.end - S.season + 1 : 0;
  var h = '<div class="hqx-sec">Contract and board</div><section class="card you-con"><div class="you-stat"><div><small class="k">Until</small><b>' + (me && me.con ? 'S' + me.con.end : '–') + '</b></div><div><small class="k">Seasons left</small><b>' + Math.max(0, left) + '</b></div><div><small class="k">Salary</small><b>' + (me && me.con ? payTxt(me.con.pay) : '–') + '</b></div></div>' +
    '<small class="k" style="margin-top:12px">Owner patience · ' + pat + '/100 · target P' + t.dev.target + '</small><div class="you-bar"><i style="left:' + clamp(pat, 0, 100) + '%"></i></div><div class="you-bar-k"><span>0 sacked</span><span>' + keep + ' renewed</span><span>70 three years</span><span>100</span></div>' +
    '<p class="you-note">When the contract ends the owner decides: <b>' + keep + '+</b> renews it for two seasons, <b>70+</b> for three, under ' + keep + ' you leave. Patience moves every winter with the place against the target.</p>';
  var pl = (m.patLog || []).slice(-6).reverse();
  if (pl.length) h += '<div class="you-rows">' + pl.map(function (x) { return '<div><span>S' + x.s + '</span><span>P' + x.rank + ' · target P' + x.tg + '</span><b class="' + (x.mv >= 0 ? 'up' : 'dn') + '">' + (x.mv >= 0 ? '+' : '') + x.mv + ' → ' + x.pat + '</b></div>'; }).join('') + '</div>';
  return h + '</section>';
}
function youRecord(S, m) {
  var L = typeof stpLegacy === 'function' ? stpLegacy(S) : null, hs = (m.hist || []).filter(function (r) { return r.t != null && r.stage === 'tp'; }).slice(-8).reverse();
  var h = '<div class="hqx-sec">Record as principal</div><section class="card you-rec">';
  h += '<div class="you-stat"><div><small class="k">Seasons</small><b>' + (L ? L.seasons : 0) + '</b></div><div><small class="k">Wins</small><b>' + (L ? L.wins : 0) + '</b></div><div><small class="k">Titles</small><b>' + (L ? L.wcc + L.wdc : 0) + '</b></div></div>';
  h += hs.length ? '<div class="you-rows">' + hs.map(function (r) { return '<div><span>S' + r.s + '</span><span>' + esc(r.tn || '') + ' · ' + (r.pts || 0) + ' pts' + (r.w ? ' · ' + r.w + ' win' + (r.w > 1 ? 's' : '') : '') + (r.wdc ? ' · drivers\' title' : '') + '</span><b>P' + r.wcc + '</b></div>'; }).join('') + '</div>'
    : '<p class="you-note">Your first season is under way: it goes here at the end of the year.</p>';
  return h + '</section>';
}
function youDriver(S, m, me) {
  var x = me && me.exd; if (!x || m.fresh) return '';
  var path = [], sh = x.sh || []; sh.forEach(function (r) { if (!path.length || path[path.length - 1] !== r.t) path.push(r.t); });
  return '<div class="hqx-sec">As a driver</div><section class="card you-drv"><div class="you-stat"><div><small class="k">World titles</small><b>' + (x.ti || 0) + '</b></div><div><small class="k">Wins</small><b>' + (x.w || 0) + '</b></div><div><small class="k">Podiums</small><b>' + (x.pods || 0) + '</b></div></div>' +
    '<div class="you-path">' + (x.ns || 0) + ' seasons, ' + (x.st || 0) + ' starts' + (path.length ? ': <b>' + path.map(esc).join(' → ') + '</b>' : '') + '</div>' +
    '<p class="you-note">Worth +' + tprLegacy(me).toFixed(1) + ' on your rating as a principal (at most +' + TPR.leg.max + ').</p></section>';
}
function youPage(S) {
  var t = offMyTeam(S), m = S.mgr, me = tprMe(S), st = tprState(S);
  if (!t || !st) return '<section class="card"><p>Your career page opens when you run a team.</p></section>';
  var cab = '';
  try { if (typeof awmCabinetHTML === 'function') cab = (typeof awmCss === 'function' ? awmCss() : '') + awmCabinetHTML(S); } catch (e) { cab = ''; }
  return youCss() + '<div class="you" style="--tc:' + t.color + '">' + youHero(S, t, st, me, m) + youRating(S, st) + youTeams(S, st, me) + youContract(S, t, me, m) + youRecord(S, m) + youDriver(S, m, me) + cab + '</div>';
}
(function () {
  if (typeof vMhq !== 'function') return; var v0 = vMhq;
  vMhq = function () {
    if (UI.mtab !== 'you' || !YOU.on) return v0.apply(this, arguments);
    var h0 = mhqHQ, out;
    mhqHQ = function () { try { return youPage(S); } catch (e) { return '<section class="card"><p>Your career page could not be drawn.</p></section>'; } };
    try { out = v0.apply(this, arguments); } finally { mhqHQ = h0; }
    return out;
  };
})();
