'use strict';
/* ===== 2.42.0: the Drivers and Money tabs in the HQ / Staff style =====
   Same data and actions as before (drv-renew, drv-out, drv-keep, drv-cancel, drv-sign, drv-lvl, mhq-y, brd-ask), new look.
   Drivers: your two drivers as rating cards in the team colours with their contract and the calls on a dark strip; the market
   as swipeable trading cards (gold 85+, silver 75+, bronze), pay level and contract years as segmented controls.
   Money: a dark finance banner (cash, budget against the cap, sponsors), the board as a target-vs-now graphic with a patience
   gauge, the board objective as the red mission card, the sponsor goals on a dark card, the partners as brand tiles.
   Replaces mhqDrv and mhqFin; gol133's mhqFin wrapper is folded in here. ===== */
function tabCss() {
  return '<style>' +
    '.tab7{--hq-ink:#151a33;--hq-y:#f5c518}' +
    '.tab7-drs{display:grid;grid-template-columns:1fr 1fr;gap:10px}.tab7-drs .hq3-dr{cursor:default}' +
    '.tab7-acts{display:grid;gap:6px;margin:10px -12px -12px;padding:10px 12px;background:rgba(0,0,0,.42)}.tab7-acts .btn{width:100%;justify-content:center;background:rgba(255,255,255,.92);color:#151a33;border:0}.tab7-acts .btn.pri{background:var(--hq-y)}' +
    '.tab7-ans{display:block;margin-top:6px;font:700 11px/1.3 var(--body);padding:5px 8px;border-radius:8px;background:rgba(0,0,0,.3)}.tab7-ans.y{color:#8ff0bd}.tab7-ans.n{color:#ffb3b5}' +
    '.tab7-seats{display:flex;gap:6px;align-items:center}.tab7-seats i{width:26px;height:10px;border-radius:3px;transform:skewX(-20deg);background:rgba(127,127,127,.25)}.tab7-seats i.on{background:var(--tc,#f5c518)}' +
    '.tab7-ctl{display:grid;grid-template-columns:3fr 2fr;gap:8px}.tab7-ctl .stf-seg{grid-template-columns:repeat(3,1fr);padding:4px}.tab7-ctl .stf-seg button{padding:8px 4px;font-size:12px}.tab7-ctl small.l{display:block;font:800 10px/1 var(--body);letter-spacing:.1em;text-transform:uppercase;opacity:.55;margin:0 0 5px 4px}' +
    '.tab7-mk .stf-c{flex:0 0 156px}.tab7-mk .stf-c.signed{outline:3px solid #30a46c;outline-offset:2px}' +
    /* money */
    '.tab7-bank{position:relative;overflow:hidden;border-radius:18px;color:#fff;padding:16px;background:radial-gradient(100% 90% at 100% 0%,rgba(48,164,108,.45),transparent 60%),repeating-linear-gradient(135deg,rgba(255,255,255,.035) 0 6px,transparent 6px 12px),linear-gradient(160deg,#1f2547,#151a33);box-shadow:0 10px 24px -14px rgba(0,0,0,.5)}' +
    '.tab7-bank .ey{font:800 11px/1 var(--body);letter-spacing:.14em;text-transform:uppercase;opacity:.7}.tab7-bank .big{font:900 italic 46px/1 var(--disp);margin-top:6px}.tab7-bank .big.neg{color:#ffb3b5}.tab7-bank .sub{font-size:12px;opacity:.7;margin-top:2px}' +
    '.tab7-cap{margin-top:14px}.tab7-cap .row{display:flex;justify-content:space-between;font:700 11px/1 var(--body);letter-spacing:.08em;text-transform:uppercase;opacity:.75}.tab7-cap .trk{position:relative;height:12px;border-radius:6px;background:rgba(255,255,255,.12);margin-top:6px;overflow:hidden}.tab7-cap .trk i{display:block;height:100%;background:linear-gradient(90deg,#30a46c,#8ff0bd)}.tab7-cap .trk b{position:absolute;top:0;bottom:0;width:2px;background:#fff}' +
    '.tab7-board{display:grid;grid-template-columns:auto 1fr;gap:14px;align-items:center;padding:14px;background:linear-gradient(160deg,#2a1d5c,#141033)}' +
    '.tab7-tg{display:flex;align-items:center;gap:8px}.tab7-tg div{text-align:center}.tab7-tg small{display:block;font:800 9px/1 var(--body);letter-spacing:.12em;text-transform:uppercase;opacity:.7}.tab7-tg b{display:block;font:900 italic 34px/1 var(--disp)}.tab7-tg .ar{font-size:20px;opacity:.6}' +
    '.tab7-board .g small{display:block;font:800 10px/1.2 var(--body);letter-spacing:.12em;text-transform:uppercase;opacity:.7}.tab7-board svg{width:100%;max-width:160px;height:auto;display:block}.tab7-board .full{grid-column:1/-1;font-size:12px;opacity:.75;margin:0}' +
    '.tab7-board .btns{grid-column:1/-1;display:grid;grid-template-columns:1fr 1fr;gap:6px}.tab7-board .btns .btn{background:rgba(255,255,255,.12);color:#fff;border-color:rgba(255,255,255,.25)}.tab7-board .btns .btn:first-child{background:var(--hq-y);color:#151a33;border-color:var(--hq-y)}' +
    '.tab7-spg{padding:14px;background:linear-gradient(160deg,#0f3a2a,#0b1f18)}.tab7-spg:before{display:none}.tab7-spg .mhq-sec{color:#8ff0bd;opacity:1}.tab7-spg .mhq-note{color:#cfe9dc;opacity:.75}.tab7-spg .gol-dots i{background:rgba(255,255,255,.14)}.tab7-spg .gol-dots i.n{background:#e5484d;opacity:.8}.tab7-spg .row b{color:#fff}' +
    '.tab7-spg .gol-sp .g b{color:#fff}.tab7-spg .gol-pay b{color:#8ff0bd}' +
    '.tab7-pt{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.tab7-pt .t{grid-column:1/-1}' +
    '.tab7-b{position:relative;overflow:hidden;border-radius:14px;color:#fff;padding:10px;background:linear-gradient(135deg,var(--b1),var(--b2));min-width:0}.tab7-b small{display:block;font:800 9px/1.2 var(--body);letter-spacing:.1em;text-transform:uppercase;opacity:.8}.tab7-b b{display:block;font:900 italic 14px/1.15 var(--disp);text-transform:uppercase;margin-top:3px;overflow:hidden;text-overflow:ellipsis}.tab7-b em{display:block;font:800 13px/1 var(--mono);font-style:normal;margin-top:6px}.tab7-b .st{display:inline-block;margin-top:5px;font:700 9px/1 var(--body);padding:3px 6px;border-radius:999px;background:rgba(0,0,0,.3)}' +
    '.tab7-b.t{padding:14px}.tab7-b.t b{font-size:20px}.tab7-b.t em{font-size:16px}' +
    '.tab7-rec{padding:12px 14px;background:linear-gradient(90deg,#151a33,#1f2547)}.tab7-rec:before{display:none}.tab7-rec small{display:block;font:800 10px/1.2 var(--body);letter-spacing:.12em;text-transform:uppercase;color:var(--hq-y)}.tab7-rec p{margin:4px 0 0;font-size:13px}' +
    '</style>';
}
function tabDrvTier(r) { return r >= 85 ? 'gold' : r >= 75 ? 'silver' : 'bronze'; }
function tabSplit(n) { var s = String(n || ''), i = s.lastIndexOf(' '); return i > 0 ? [s.slice(0, i), s.slice(i + 1)] : ['', s]; }
function tabPatGauge(pat, keep) {
  var v = clamp(pat / 100, 0, 1), arc = function (f) { var a = Math.PI * f; return (80 - 64 * Math.cos(a)).toFixed(1) + ' ' + (76 - 64 * Math.sin(a)).toFixed(1); };
  var col = pat >= 60 ? '#30a46c' : pat >= BRD.warn ? '#f5a524' : '#e5484d', k = Math.PI * keep / 100;
  return '<svg viewBox="0 0 160 86"><path d="M16 76 A64 64 0 0 1 144 76" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="12" stroke-linecap="round"/>' +
    (v > 0.005 ? '<path d="M16 76 A64 64 0 0 1 ' + arc(v) + '" fill="none" stroke="' + col + '" stroke-width="12" stroke-linecap="round"/>' : '') +
    '<line x1="' + (80 - 54 * Math.cos(k)).toFixed(1) + '" y1="' + (76 - 54 * Math.sin(k)).toFixed(1) + '" x2="' + (80 - 74 * Math.cos(k)).toFixed(1) + '" y2="' + (76 - 74 * Math.sin(k)).toFixed(1) + '" stroke="#fff" stroke-width="2.5"/>' +
    '<text x="80" y="70" text-anchor="middle" font-size="26" font-weight="900" fill="#fff">' + pat + '</text><text x="80" y="84" text-anchor="middle" font-size="9" font-weight="700" fill="rgba(255,255,255,.7)">OWNER\'S PATIENCE</text></svg>';
}
/* ---------- Drivers ---------- */
(function () {
  if (typeof mhqDrv !== 'function') return;
  mhqDrv = function (S, t) {
    var st = drvState(S), N = S.season + 1, ds = driverStandings(S), y = UI.mhqY || 2;
    var ans = function (u) { var a = st.ans[u]; return a ? '<span class="tab7-ans ' + (a.yes ? 'y' : 'n') + '">' + (a.yes ? '✓ Agreed: ' + a.y + ' yr, ' + ({ fair: 'fair pay', plus: '+30%', max: '+60%' })[a.lvl] : '✗ Said no: ' + esc(a.why)) + '</span>' : ''; };
    var h = stfCss() + hqxCss() + hqxCss3() + tabCss() + '<div class="tab7 stf stack" style="--tc:' + t.color + '"><div class="hqx-sec">Your drivers<span>S' + S.season + '</span></div><div class="tab7-drs">';
    mhqMyDrivers(S, t).forEach(function (d) {
      var last = d.con && d.con.end === S.season, deal = st.deal[d.uid], out = st.out[d.uid], nf = tabSplit(d.name);
      var btns = (last && !deal && !out ? '<button class="btn sm" data-act="drv-renew" data-v="' + d.uid + '|' + y + '">Renew ' + y + ' yr</button>' : '') + (deal ? '<button class="btn sm pri" data-act="drv-cancel" data-v="' + d.uid + '">Renewed · undo</button>' : '') +
        (out ? '<button class="btn sm pri" data-act="drv-keep" data-v="' + d.uid + '">Released' + (out.fee ? ' (' + payTxt(out.fee) + ')' : '') + ' · undo</button>' : '<button class="btn sm" data-act="drv-out" data-v="' + d.uid + '">' + (last ? 'Let go' : 'Release') + '</button>');
      h += '<div class="hq3-card hq3-dr"><span class="num">' + (d.num != null ? d.num : '') + '</span><div class="r"><div><b>' + ovr(d) + '</b><small>Driver</small></div><span class="hq3-hm hm">' + (typeof helmetSVG === 'function' ? helmetSVG(d, 44) : '') + '</span></div>' +
        '<div class="nm">' + esc(nf[1]) + '<small>' + esc(nf[0]) + ' · ' + d.age + ' yrs</small></div><div class="ft"><span>P' + (ds.indexOf(d) + 1) + ' · ' + (d.pts || 0) + ' pts</span>' + (d.con ? '<span>' + (last ? '⚠ ends S' + d.con.end : 'to S' + d.con.end) + '</span><span>' + payTxt(d.con.pay) + '/yr</span>' : '') + '</div>' + ans(d.uid) + hqxForm(S, d) + '<div class="tab7-acts">' + btns + '</div></div>';
    });
    h += '</div>';
    var seats = drvNext(S, t).length, mk = drvMarket(S).slice(0, 10), pips = '';
    for (var i = 0; i < 2; i++) pips += '<i class="' + (i < seats ? 'on' : '') + '"></i>';
    h += '<div class="hqx-sec">Driver market<span class="tab7-seats">Seats S' + N + ' ' + pips + '</span></div>' +
      '<div class="tab7-ctl"><div><small class="l">Pay offer</small><div class="stf-seg">' + [['fair', 'Fair'], ['plus', '+30%'], ['max', '+60%']].map(function (x) { return '<button class="' + (st.lvl === x[0] ? 'on' : '') + '" data-act="drv-lvl" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div></div>' +
      '<div><small class="l">Years</small><div class="stf-seg">' + [1, 2, 3].map(function (n) { return '<button class="' + (y === n ? 'on' : '') + '" data-act="mhq-y" data-v="' + n + '">' + n + '</button>'; }).join('') + '</div></div></div>';
    h += '<div class="stf-mk tab7-mk">' + mk.map(function (d) {
      var f = drvFind(S, d.uid), from = f.l === 'f2' ? 'F2' : f.res ? 'Reserve' : S.teams[d.team] ? S.teams[d.team].short : '', deal = st.deal[d.uid], r = ovr(d), nf = tabSplit(d.name);
      return '<div class="stf-c ' + tabDrvTier(r) + (deal ? ' signed' : '') + '"><div class="r"><div><b>' + r + '</b><small>' + esc(from || 'Free') + '</small></div><span class="stf-av">' + (typeof helmetSVG === 'function' ? helmetSVG(d, 40) : esc(stfIni(d.name))) + '</span></div>' +
        '<div class="nm">' + esc(nf[1]) + '<small>' + esc(nf[0]) + '</small></div><div class="ft"><span>' + d.age + ' yrs</span><span>asks ' + payTxt(drvPay(S, t, d, st.lvl || 'fair')) + '</span></div>' + ans(d.uid) +
        (deal ? '<button class="btn sm pri" data-act="drv-cancel" data-v="' + d.uid + '">✓ Signed · undo</button>' : '<button class="btn sm" data-act="drv-sign" data-v="' + d.uid + '|' + y + '">Offer</button>') + '</div>';
    }).join('') + '</div><p class="stf-note">Driver market: swipe for more. Open seats are filled by your judgement as principal in the winter.</p>';
    return h + '</div>';
  };
})();
/* ---------- Money ---------- */
(function () {
  if (typeof mhqFin !== 'function') return;
  mhqFin = function (S, t) {
    var m = brdState(S), f = t.fin || {}, spon = typeof spxSum === 'function' ? spxSum(S, t) : null, pat = clamp(m.pat, 0, 100), rk = mhqRank(S, t), tg = t.dev.target, cap = typeof FIN !== 'undefined' ? FIN.cap : 0;
    var h = stfCss() + hqxCss() + hqxCss3() + tabCss() + (typeof golCss === 'function' ? golCss() : '') + '<div class="tab7 stf stack" style="--tc:' + t.color + '">';
    var fund = Number.isFinite(f.fund) ? f.fund : 0, mx = Math.max(cap * 1.15, fund, 1);
    h += '<section class="tab7-bank"><div class="ey">Cash in the bank · S' + S.season + '</div><div class="big' + (f.cash < 0 ? ' neg' : '') + '">' + (Number.isFinite(f.cash) ? payTxt(f.cash) : '–') + '</div><div class="sub">' + (f.cash < 0 ? 'In debt: the board notices' : 'Available to spend') + '</div>' +
      '<div class="tab7-cap"><div class="row"><span>Budget ' + payTxt(fund) + '</span><span>Cap ' + payTxt(cap) + '</span></div><div class="trk"><i style="width:' + (100 * fund / mx).toFixed(1) + '%"></i><b style="left:' + (100 * cap / mx).toFixed(1) + '%"></b></div></div>' +
      '<div class="hqx-hud"><div><small>Sponsors</small><b>' + (spon ? payTxt(spon) : '–') + '</b></div><div><small>Prize money</small><b>' + (Number.isFinite(f.pz) ? payTxt(f.pz) : '–') + '</b></div><div><small>Bonuses</small><b>' + payTxt(f.spxBonus || 0) + '</b></div></div></section>';
    /* the board */
    var b = m.bd, d = rk - tg;
    h += '<div class="hqx-sec">The board<span>' + (t.dev.tp && t.dev.tp.con ? 'contract to S' + t.dev.tp.con.end : '') + '</span></div><div class="hq3-card tab7-board"><div class="tab7-tg"><div><small>Target</small><b>P' + tg + '</b></div><span class="ar">→</span><div><small>Now</small><b style="color:' + (d <= 0 ? '#8ff0bd' : d >= 2 ? '#ffb3b5' : '#fff') + '">P' + rk + '</b></div></div><div class="g">' + tabPatGauge(m.pat, BRD.keep) + '</div>' +
      '<p class="full">+' + BRD.up + ' patience a place above target, −' + BRD.down + ' a place below, each winter. Out at 0; the white line (' + BRD.keep + ') keeps you when your contract ends.</p>';
    if (S.round === 0 && b.s !== S.season) {
      var fd = BRD.harder.fund + (brdBg(S) === 'biz' ? BRD.harder.bizFund : 0);
      h += '<div class="btns">' + (tg > 1 ? '<button class="btn sm" data-act="brd-ask" data-v="-1">Promise P' + (tg - 1) + ' (+' + payTxt(fd) + ')</button>' : '') + (tg < 10 ? '<button class="btn sm" data-act="brd-ask" data-v="1">Ask for P' + (tg + 1) + ' (−' + payTxt(-BRD.easier.fund) + ')</button>' : '') + '</div>';
    } else if (b.s === S.season) h += '<p class="full">✓ Target agreed with the board for this season.</p>';
    h += '</div>';
    /* objective + sponsor goals */
    var ob = typeof golOb === 'function' ? golOb(S) : null;
    if (ob) { var r = golObNow(S, t, ob), over = S.round >= seasonRounds(S), pc = ob.k === 'beat' ? (r.ok ? 100 : 30) : clamp(100 * r.have / Math.max(1, r.need), 0, 100), prog = ob.k === 'beat' ? (r.ok ? 'Ahead now · P' + r.have + ' vs P' + r.need : 'Behind · P' + r.have + ' vs P' + r.need) : r.have + ' of ' + r.need + (r.ok ? ' · done' : over ? ' · missed' : '');
      h += '<div class="hqx-sec">Board objective<span>S' + S.season + '</span></div><div class="hq3-card hq3-q" style="--q1:#e10600;--q2:#4a0200"><span class="lg">★</span><div class="g"><small>On top of the target</small><b>' + esc(golObText(S, ob)) + '</b><em>' + prog + '</em><div class="bar3"><i style="width:' + pc + '%"></i></div></div><div class="hq3-rw"><b>+' + GOL.patUp + '</b><small>patience</small><b style="font-size:13px">+' + payTxt(GOL.cash) + '</b><small>miss −' + GOL.patDn + '</small></div></div>'; }
    if (typeof golSpCard === 'function') { var sp = golSpCard(S, t); if (sp) h += sp.replace('<div class="card stack">', '<div class="hq3-card tab7-spg stack">'); }
    /* partners */
    var p = t.spxP;
    if (p && (p.title || (p.partners || []).length)) {
      var tile = function (x, big) { var hue = Math.floor(hashS(x.n + ':hue') * 360), stt = typeof spxStatus === 'function' ? spxStatus(S, t, x) : null; return '<div class="tab7-b' + (big ? ' t' : '') + '" style="--b1:hsl(' + hue + ',62%,44%);--b2:hsl(' + ((hue + 40) % 360) + ',60%,22%)"><small>' + (big ? 'Title sponsor' + (x.naming ? ' · naming' : '') : 'Partner') + '</small><b>' + esc(x.n) + '</b><em>' + payTxt(x.v) + '/yr</em><span class="st">P' + x.tgt + ' wanted · to S' + x.end + (stt ? ' · ' + stt[1] : '') + '</span></div>'; };
      h += '<div class="hqx-sec">Partners<span>' + payTxt(spon || 0) + '/yr</span></div><div class="tab7-pt">' + (p.title ? tile(p.title, true) : '') + (p.partners || []).map(function (x) { return tile(x, false); }).join('') + '</div>';
    }
    var L = typeof stpLegacy === 'function' ? stpLegacy(S) : null;
    if (L && L.seasons) h += '<div class="hq3-card tab7-rec"><small>Your record as principal</small><p>' + esc(stpLine(L)) + '</p></div>';
    return h + '</div>';
  };
})();
