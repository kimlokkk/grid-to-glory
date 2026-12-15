'use strict';
/* ===== 2.38.0 Car tab, game look. The same data and actions as prt129; only the screen changes.
   Garage   each car drawn from above with a marker where each new part sits (yellow ? until it has raced, green when it
            works, red when it is slower), and four meters for the car against the best on the grid.
   Tunnel   a dark wind tunnel card: air lines moving past the part, a ring for the hours, the race it is done.
   Parts    tiles with a code badge in the rating's colour; the text says what the formula does (the rating and the size
            of the step), not more.
   Focus    three cards with gain and risk pips. Factory: blueprint cards with both cars. Reports: a radio-style feed.
   Grid     each rating as a strip with every team's dot; yours is the big one. ===== */
var PRV = {
  cat: { aero: ['#3e7bfa', 'Aero'], chassis: ['#30a46c', 'Chassis'], rel: ['#f5a524', 'Reliability'], engine: ['#e5484d', 'Power unit'] },
  code: { fw: 'FW', rw: 'RW', fl: 'FL', sus: 'SU', brk: 'BR', cool: 'CO', gb: 'GB', pu: 'PU' },
  /* where each part sits on the car drawn from above (nose to the right), in % of the drawing */
  at: { rw: [4, 50], gb: [20, 50], pu: [36, 50], cool: [47, 24], fl: [56, 80], sus: [71, 22], brk: [80, 76], fw: [95, 50] },
  size: function (h) { return h >= 2 ? ['Big step', 3] : h >= 1.4 ? ['Medium step', 2] : ['Small step', 1]; }
};
/* honest part text: what the formula does with it */
PRT.parts.forEach(function (x) {
  var sz = PRV.size(x[3])[0].toLowerCase(), cat = PRV.cat[x[2]][1];
  x[4] = cat + ' · ' + sz + (x[3] >= 2 ? ', fails less' : x[3] <= 1 ? ', quickest' : '') + (x[2] === 'engine' ? ' (works teams)' : '');
});
prtCss = function () {
  return '<style>' +
    '.prt{--nv:#0d1120;--nv2:#141a33;--yl:#ffd24a}.prt .tg-head h2{font:italic 700 21px/1.1 var(--disp);text-transform:uppercase;margin:2px 0 0;color:var(--ink)}' +
    '.prv-dark{border-radius:18px;background:radial-gradient(120% 140% at 85% 0%,#263463 0%,var(--nv2) 45%,var(--nv) 100%);color:#fff;padding:14px;position:relative;overflow:hidden}' +
    '.prv-ey{font:700 9.5px var(--disp);letter-spacing:.18em;text-transform:uppercase;color:var(--yl);display:flex;align-items:center;gap:6px}.prv-ey i{width:7px;height:7px;border-radius:50%;background:#30a46c;box-shadow:0 0 0 3px #30a46c33}' +
    '.prv-dark h2{font:italic 700 26px/1 var(--disp);text-transform:uppercase;margin:6px 0 0;color:#fff}.prv-dark .sub{font-size:12px;opacity:.7;margin-top:4px}' +
    /* garage */
    '.prv-car{margin-top:14px;padding-top:12px;border-top:1px solid #ffffff1a}.prv-car:first-of-type{border-top:0}.prv-car .nm{display:flex;justify-content:space-between;align-items:baseline}.prv-car .nm b{font:italic 700 18px var(--disp);text-transform:uppercase}.prv-car .nm b em{font-style:normal;font:700 10px var(--mono);color:var(--yl);margin-left:6px;letter-spacing:.08em}.prv-car .nm span{font:700 10.5px var(--mono);opacity:.65}' +
    '.prv-stage{position:relative;margin:8px 0 4px}.prv-stage svg.car5{width:100%;height:auto;display:block;filter:drop-shadow(0 8px 14px #0008)}' +
    '.prv-mk{position:absolute;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:2px;pointer-events:none}.prv-mk i{width:16px;height:16px;border-radius:50%;border:2px solid #fff;display:grid;place-items:center;font:800 9px var(--mono);font-style:normal;color:#111;box-shadow:0 0 0 3px #0006}' +
    '.prv-mk i.ok{background:#30a46c;color:#fff}.prv-mk i.bad{background:#e5484d;color:#fff}.prv-mk i.new{background:var(--yl);animation:prvPulse 1.4s ease-in-out infinite}.prv-mk b{font:800 8.5px var(--mono);background:#000c;padding:1px 4px;border-radius:3px;white-space:nowrap}' +
    '@keyframes prvPulse{0%,100%{box-shadow:0 0 0 3px #ffd24a55}50%{box-shadow:0 0 0 7px #ffd24a00}}' +
    '.prv-mt{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:6px}.prv-mt div{background:#ffffff10;border-radius:10px;padding:6px 7px}.prv-mt small{display:block;font:700 8.5px var(--disp);letter-spacing:.12em;text-transform:uppercase;opacity:.65}' +
    '.prv-mt b{font:italic 700 18px/1.1 var(--disp)}.prv-mt b em{font:700 9.5px var(--mono);font-style:normal;margin-left:3px}.prv-mt .up{color:#4fd18b}.prv-mt .dn{color:#ff7a74}.prv-mt u{display:block;height:4px;border-radius:2px;background:#ffffff22;margin-top:4px;position:relative;text-decoration:none}.prv-mt u s{position:absolute;left:0;top:0;bottom:0;border-radius:2px}.prv-mt u i{position:absolute;top:-2px;right:0;width:2px;height:8px;background:#fff;opacity:.8}' +
    /* tunnel */
    '.prv-tun{min-height:150px}.prv-air{position:absolute;inset:0;opacity:.35;pointer-events:none}.prv-air path{fill:none;stroke:#7fb0ff;stroke-width:1.2;stroke-dasharray:14 22;animation:prvAir 1.6s linear infinite}.prv-air path:nth-child(2n){animation-duration:2.1s;stroke:#ffd24a}.prv-air path:nth-child(3n){animation-duration:1.2s}' +
    '@keyframes prvAir{to{stroke-dashoffset:-72}}@media (prefers-reduced-motion:reduce){.prv-air path,.prv-mk i.new{animation:none}}' +
    '.prv-tun .row2{display:flex;align-items:center;gap:14px;position:relative}.prv-tun .row2>div:first-child{flex:1;min-width:0}.prv-tun h2{font-size:34px;letter-spacing:.01em}.prv-chips{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px}.prv-chips span{font:700 10px var(--disp);letter-spacing:.06em;text-transform:uppercase;padding:4px 8px;border-radius:999px;background:#ffffff18}.prv-chips span.y{background:var(--yl);color:#1b1500}.prv-chips span.r{background:#e5484d}' +
    '.prv-ring{position:relative;width:96px;height:96px;flex:none}.prv-ring svg{width:100%;height:100%;transform:rotate(-90deg)}.prv-ring circle{fill:none;stroke-width:9}.prv-ring .bg{stroke:#ffffff1c}.prv-ring .fg{stroke:var(--yl);stroke-linecap:round}.prv-ring div{position:absolute;inset:0;display:grid;place-content:center;text-align:center}.prv-ring b{font:italic 700 22px/1 var(--disp)}.prv-ring small{font:700 9px var(--mono);opacity:.7}' +
    '.prv-eta{position:relative;display:flex;justify-content:space-between;margin-top:12px;padding-top:10px;border-top:1px solid #ffffff1a;font:700 11px var(--mono)}.prv-eta b{color:var(--yl);font:italic 700 16px var(--disp)}' +
    /* parts */
    '.prv-parts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:10px}.prv-pt{border:2px solid transparent;background:var(--panel2);border-radius:14px;padding:9px;text-align:left;cursor:pointer;color:var(--fg);display:flex;gap:9px;align-items:center;min-width:0;position:relative}' +
    '.prv-pt .bd{width:40px;height:40px;border-radius:11px;background:var(--c);color:#fff;display:grid;place-items:center;font:italic 800 15px var(--disp);flex:none;box-shadow:inset 0 -3px 0 #0003}.prv-pt .tx{min-width:0;flex:1}.prv-pt b{font:italic 700 13.5px/1.1 var(--disp);text-transform:uppercase;display:block;color:var(--ink)}.prv-pt small{display:block;font-size:10.5px;color:var(--dim);line-height:1.25;margin-top:2px}' +
    '.prv-pt .ft{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:3px;white-space:nowrap;margin-top:4px;font:700 9.5px var(--mono);color:var(--dim)}.prv-pt .ft i{display:inline-flex;gap:2px}.prv-pt .ft i u{width:8px;height:4px;border-radius:2px;background:var(--line2)}.prv-pt .ft i u.on{background:var(--c)}' +
    '.prv-pt.on{border-color:var(--nv);background:#fff;box-shadow:0 6px 16px #0d112022}.prv-pt.on::after{content:"DESIGNING";position:absolute;top:-8px;right:8px;font:800 8px var(--disp);letter-spacing:.12em;background:var(--nv);color:var(--yl);padding:2px 6px;border-radius:4px}.prv-pt:disabled{opacity:.4;cursor:default}' +
    '.prv-pt em.wk{position:absolute;top:-8px;left:10px;font-style:normal;font:800 8px var(--disp);letter-spacing:.12em;text-transform:uppercase;color:#fff;background:#e5484d;padding:2px 6px;border-radius:4px}' +
    '.prv-lb{font:700 9px var(--disp);letter-spacing:.16em;color:var(--dim);text-transform:uppercase;margin:14px 0 0;display:flex;justify-content:space-between}.prv-lb em{font:600 11px var(--body,inherit);font-style:normal;letter-spacing:0;text-transform:none}' +
    '.prv-fo{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:8px}.prv-fo button{border:2px solid var(--line);background:#fff;border-radius:12px;padding:8px 6px;text-align:left;cursor:pointer;color:var(--fg)}.prv-fo button b{font:italic 700 13px var(--disp);text-transform:uppercase;display:block;color:var(--ink)}.prv-fo button span{display:flex;justify-content:space-between;align-items:center;font-size:10px;color:var(--dim);margin-top:4px}.prv-fo button.on{background:var(--nv);border-color:var(--nv)}.prv-fo button.on b{color:var(--yl)}.prv-fo button.on span{color:#ffffffb0}' +
    '.prv-sw{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:10px;padding:10px 12px;border-radius:12px;background:var(--panel2)}.prv-sw b{font:italic 700 13px var(--disp);text-transform:uppercase;color:var(--ink)}.prv-sw small{display:block;font-size:11px;color:var(--dim)}' +
    '.prt-tg{width:44px;height:26px;border-radius:13px;background:var(--line2);border:0;position:relative;cursor:pointer;flex:none}.prt-tg::after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 1px 3px #0003;transition:left .15s}.prt-tg.on{background:#e5484d}.prt-tg.on::after{left:21px}' +
    /* factory */
    '.prv-bp{border-radius:16px;padding:12px;margin-top:10px;color:#e8f0ff;background-color:#17306b;background-image:linear-gradient(#ffffff12 1px,transparent 1px),linear-gradient(90deg,#ffffff12 1px,transparent 1px);background-size:16px 16px;border:1px solid #2c4c95}' +
    '.prv-bp .h{display:flex;align-items:center;gap:10px}.prv-bp .bd{width:38px;height:38px;border-radius:10px;background:var(--c);display:grid;place-items:center;font:italic 800 14px var(--disp);color:#fff;flex:none}.prv-bp .h div{flex:1;min-width:0}.prv-bp .h b{font:italic 700 18px/1 var(--disp);text-transform:uppercase;display:block}.prv-bp .h small{font:600 10.5px var(--mono);opacity:.75}' +
    '.prv-bp .gn{text-align:right}.prv-bp .gn b{font:italic 700 24px/1 var(--disp);color:var(--yl)}.prv-bp .gn small{display:block;font:700 8.5px var(--disp);letter-spacing:.14em;opacity:.7}' +
    '.prv-slots{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}.prv-slot{background:#0b1a40cc;border-radius:12px;padding:8px;border-top:3px solid var(--tc)}.prv-slot .cn{font:italic 700 13px var(--disp);text-transform:uppercase;display:flex;flex-direction:column;gap:4px}.prv-slot .cn svg{width:64px;height:auto}' +
    '.prv-slot .btn{width:100%;margin-top:6px;min-height:34px;font-size:11px;padding:4px 6px}.prv-slot .st{display:block;margin-top:8px;font:700 10.5px var(--mono);color:#9fc1ff}.prv-slot .st.ok{color:#4fd18b}.prv-note{font-size:11px;opacity:.75;margin:10px 0 0}' +
    '.prv-empty{display:flex;align-items:center;gap:12px;margin-top:8px;padding:12px;border-radius:12px;background:var(--panel2);font-size:12.5px;color:var(--dim)}.prv-empty b{font:italic 700 28px var(--disp);color:var(--line2)}' +
    /* reports */
    '.prv-feed{margin-top:8px;display:flex;flex-direction:column;gap:6px}.prv-feed p{margin:0;display:flex;gap:8px;align-items:flex-start;font-size:12.5px;padding:8px 10px;border-radius:10px;background:var(--panel2);border-left:4px solid var(--c,#9aa)}.prv-feed p span{font:700 10px var(--mono);color:var(--dim);flex:none;padding-top:2px}' +
    /* grid strips */
    '.prv-strip{margin-top:12px}.prv-strip .t{display:flex;justify-content:space-between;align-items:baseline}.prv-strip .t b{font:italic 700 14px var(--disp);text-transform:uppercase;color:var(--ink)}.prv-strip .t span{font:700 12px var(--mono)}.prv-strip .t span em{font-style:normal;color:var(--dim);margin-left:4px}' +
    '.prv-line{position:relative;height:22px;margin-top:4px}.prv-line::before{content:"";position:absolute;left:0;right:0;top:10px;height:3px;border-radius:2px;background:linear-gradient(90deg,#e5484d55,#f5a52455,#30a46c66)}.prv-line i{position:absolute;top:6px;width:11px;height:11px;border-radius:50%;transform:translateX(-50%);border:2px solid #fff;box-shadow:0 1px 3px #0004}.prv-line i.me{top:2px;width:19px;height:19px;border:3px solid var(--nv);z-index:2}' +
    '.prv-yr{display:flex;height:30px;border-radius:10px;overflow:hidden;margin-top:10px;font:italic 700 11px var(--disp);text-transform:uppercase}.prv-yr span{display:grid;place-items:center;white-space:nowrap;overflow:hidden}.prv-yr .a{background:var(--nv);color:var(--yl)}.prv-yr .b{background:#3e7bfa;color:#fff}' +
    '.prv-seg{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px}.prv-seg button{border:1px solid var(--line);background:#fff;border-radius:999px;padding:6px 11px;font:700 10.5px var(--disp);text-transform:uppercase;cursor:pointer;color:var(--dim)}.prv-seg button.on{background:var(--nv);border-color:var(--nv);color:var(--yl);font-style:italic}' +
    '</style>';
};
function prvBadge(p) { return '<span class="bd" style="--c:' + PRV.cat[p.k][0] + ';background:' + PRV.cat[p.k][0] + '">' + PRV.code[p.id] + '</span>'; }
function prvRank(S, t, st, k) { var v = prtSeenCar(S, t, st, k); return 1 + S.teams.filter(function (x) { return x !== t && x.car[k] > v; }).length; }
prtCarsCard = function (S, t, st) {
  var ds = mwMine(S, t), cust = prtCust(t), n = (st.fit || []).length;
  var h = '<section class="prv-dark"><div class="prv-ey"><i></i>Garage · season ' + S.season + '</div><h2>Your two cars</h2><div class="sub">' + (n ? n + ' new part' + (n > 1 ? 's' : '') + ' on the cars this season. Yellow means it has not raced yet.' : 'Both cars run the launch spec.') + '</div>';
  [0, 1].forEach(function (i) {
    var d = ds[i]; if (!d) return;
    var fits = (st.fit || []).filter(function (f) { return f.car === i; }), seenAt = {};
    var mk = fits.map(function (f) {
      var p = prtPart(f.p), xy = PRV.at[f.p] || [50, 50], key = f.p, off = (seenAt[key] = (seenAt[key] || 0) + 1) - 1;
      var cls = !f.seen ? 'new' : f.g > 0 ? 'ok' : 'bad', lab = PRV.code[f.p] + ' ' + (f.seen ? (f.g > 0 ? '+' : '') + f.g.toFixed(1) : '?');
      return '<span class="prv-mk" style="left:' + xy[0] + '%;top:' + (xy[1] + off * 14) + '%"><i class="' + cls + '">' + (f.seen ? (f.g > 0 ? '✓' : '!') : '?') + '</i><b>' + lab + '</b></span>';
    }).join('');
    var meters = PARTS.map(function (k) {
      var v = prtSeenCar(S, t, st, k, i), o = v - prtSeenCar(S, t, st, k), vals = S.teams.map(function (x) { return x === t ? v : x.car[k]; }), best = Math.max.apply(null, vals), lo = Math.min.apply(null, vals) - 3, rk = prvRank(S, t, st, k);
      var w = clamp((v - lo) / Math.max(1, best - lo) * 100, 3, 100), col = rk <= 3 ? '#4fd18b' : rk >= 8 ? '#ff7a74' : '#ffd24a';
      return '<div><small>' + (k === 'engine' ? 'PU' + (cust ? '*' : '') : k === 'rel' ? 'Rel' : PRV.cat[k][1]) + '</small><b>' + eraShow(v, k).toFixed(1) + (Math.abs(o) >= 0.05 ? '<em class="' + (o > 0 ? 'up' : 'dn') + '">' + (o > 0 ? '+' : '') + o.toFixed(1) + '</em>' : '') + '</b><u><s style="width:' + w + '%;background:' + col + '"></s><i></i></u></div>';
    }).join('');
    h += '<div class="prv-car"><div class="nm"><b>' + esc(lastName(d)) + '<em>CAR ' + (i + 1) + '</em></b><span>' + (fits.length ? fits.length + ' new' : 'launch spec') + '</span></div><div class="prv-stage">' + (typeof carSVG === 'function' ? carSVG(t, 340) : '') + mk + '</div><div class="prv-mt">' + meters + '</div></div>';
  });
  return h + (cust ? '<div class="sub" style="margin-top:10px">*Customer power unit: your supplier develops it.</div>' : '') + '</section>';
};
function prvAir() {
  var p = []; for (var i = 0; i < 7; i++) { var y = 14 + i * 22; p.push('<path d="M-20 ' + y + ' C 80 ' + (y - 10) + ', 160 ' + (y + 12) + ', 260 ' + y + ' S 420 ' + (y - 8) + ', 520 ' + y + '"/>'); }
  return '<svg class="prv-air" viewBox="0 0 500 170" preserveAspectRatio="none" aria-hidden="true">' + p.join('') + '</svg>';
}
prtDesignCard = function (S, t, st) {
  var rate = prtRate(S, t, st), end = S.round >= seasonRounds(S);
  if (t.dev.banked || end) return '<section class="prv-dark prv-tun">' + prvAir() + '<div class="prv-ey"><i></i>Wind tunnel</div><h2>' + (t.dev.banked ? 'Shelved' : 'Season over') + '</h2><div class="sub">' + (t.dev.banked ? 'Every hour goes into next year\'s car.' : 'The design hours carry into the winter package.') + '</div></section>';
  var des = st.des || prtShow(S, t), part = prtPart(des.p), need = prtNeed(S, des), left = Math.max(0, need - des.done), eta = Math.max(1, Math.ceil(left / Math.max(0.05, rate))), pct = Math.min(1, des.done / need), C = 2 * Math.PI * 40;
  var fo = PRT.focus[des.f] || PRT.focus.bal, doneR = S.round + eta;
  var h = '<section class="prv-dark prv-tun">' + prvAir() + '<div class="row2"><div><div class="prv-ey"><i></i>Wind tunnel · designing</div><h2>' + part.n + '</h2><div class="prv-chips"><span style="background:' + PRV.cat[part.k][0] + '">' + PRV.cat[part.k][1] + '</span><span>' + PRV.size(part.h)[0] + '</span><span class="' + (des.f === 'agg' ? 'r' : des.f === 'safe' ? '' : '') + '">' + fo.n + '</span>' + (des.rush ? '<span class="r">Rushed</span>' : '') + (des.auto ? '<span class="y">Engineers\' pick</span>' : '') + '</div></div>' +
    '<div class="prv-ring"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="bg" cx="50" cy="50" r="40"/><circle class="fg" cx="50" cy="50" r="40" stroke-dasharray="' + (C * pct).toFixed(1) + ' ' + C.toFixed(1) + '"/></svg><div><b>' + Math.round(pct * 100) + '%</b><small>' + prtH(des.done) + '/' + prtH(need) + '</small></div></div></div>' +
    '<div class="prv-eta"><span>+' + prtH(rate) + ' a race</span><span>' + (doneR >= seasonRounds(S) ? 'Not before the winter' : 'Out of the tunnel after race <b>' + doneR + '</b>') + '</span></div></section>';
  var rk = function (k) { return prvRank(S, t, st, k); };
  var gapK = null, gapV = -1e9; PARTS.forEach(function (k) { if (k === 'engine' && prtCust(t)) return; var best = Math.max.apply(null, S.teams.map(function (x) { return x.car[k]; })), g = best - prtSeenCar(S, t, st, k); if (g > gapV) { gapV = g; gapK = k; } });   /* the rating furthest behind the best car */
  h += '<section class="card"><div class="tg-head"><div><small>Design office</small><h2>Next part</h2></div><span class="tg-tag">' + (st.des && st.des.done > 0 ? 'Switch: keep half' : 'Pick one') + '</span></div><div class="prv-parts">' + PRT.parts.map(function (x) {
    var p = prtPart(x[0]), off = p.k === 'engine' && prtCust(t), sz = PRV.size(p.h), r = rk(p.k);
    return '<button class="prv-pt' + (des.p === p.id ? ' on' : '') + '" style="--c:' + PRV.cat[p.k][0] + '" data-act="prt-p" data-v="' + p.id + '"' + (off ? ' disabled' : '') + ' aria-pressed="' + (des.p === p.id) + '">' + prvBadge(p) + '<span class="tx"><b>' + p.n + '</b><small>' + (off ? 'Your supplier designs it' : p.d) + '</small><span class="ft"><i>' + [1, 2, 3].map(function (k) { return '<u class="' + (k <= sz[1] ? 'on' : '') + '"></u>'; }).join('') + '</i><span>' + prtH(p.h) + ' · #' + r + '</span></span></span>' + (p.k === gapK && !off ? '<em class="wk">Biggest gap</em>' : '') + '</button>';
  }).join('') + '</div>';
  h += '<p class="prv-lb">Focus<em>' + fo.d + '</em></p><div class="prv-fo" role="group" aria-label="Focus">' + [['safe', 1, 1], ['bal', 2, 2], ['agg', 3, 3]].map(function (x) {
    return '<button class="' + (des.f === x[0] ? 'on' : '') + '" data-act="prt-f" data-v="' + x[0] + '" aria-pressed="' + (des.f === x[0]) + '"><b>' + PRT.focus[x[0]].n + '</b><span>Gain ' + qvPips(x[1], false) + '</span><span>Risk ' + qvPips(x[2], true) + '</span></button>';
  }).join('') + '</div>';
  h += '<div class="prv-sw"><span><b>Rush it</b><small>Out at ' + Math.round(PRT.rush * 100) + '% of the hours: a smaller part, more likely to fail.</small></span><button class="prt-tg' + (des.rush ? ' on' : '') + '" data-act="prt-rush" aria-pressed="' + !!des.rush + '" aria-label="Rush it"></button></div></section>';
  return h;
};
prtBuildCard = function (S, t, st) {
  var ds = mwMine(S, t), items = st.ready.slice(), av = prtAvail(t);
  var h = '<section class="card"><div class="tg-head"><div><small>Factory</small><h2>Build and fit</h2></div>' + (t.fin ? '<span class="tg-tag">' + payTxt(Math.max(0, av)) + ' to spend</span>' : '') + '</div>';
  var slot = function (it, c, q) {
    var d = ds[c]; if (!d) return '';
    var s = it.cars[c], nc = prtBuildCost(S, t, it, false), ec = prtBuildCost(S, t, it, true);
    var body = s === 'fit' ? '<span class="st ok">✓ On the car</span>' : s === 'q' ? '<span class="st">⚙ In the factory · on the car for race ' + (q ? q.at + 1 : '') + '</span>' :
      '<button class="btn sm" data-act="prt-b" data-v="' + it.id + '|' + c + '|0"' + (t.fin && av < nc ? ' disabled' : '') + '>Build · ' + payTxt(nc) + '</button><button class="btn sm pri" data-act="prt-b" data-v="' + it.id + '|' + c + '|1"' + (t.fin && av < ec ? ' disabled' : '') + '>Express · ' + payTxt(ec) + '</button>';
    return '<div class="prv-slot" style="--tc:' + t.color + '"><div class="cn"><span>' + esc(lastName(d)) + '</span>' + (typeof carSVG === 'function' ? carSVG(t, 54) : '') + '</div>' + body + '</div>';
  };
  var shown = {};
  items.forEach(function (it) {
    shown[it.id] = 1; var p = prtPart(it.p);
    h += '<div class="prv-bp"><div class="h">' + prvBadge(p) + '<div><b>' + p.n + '</b><small>' + PRV.cat[p.k][1] + (it.rush ? ' · rushed' : '') + ' · out of the tunnel</small></div><div class="gn"><small>TUNNEL</small><b>+' + it.est.toFixed(1) + '</b></div></div>' +
      '<div class="prv-slots">' + [0, 1].map(function (c) { return slot(it, c, st.q.filter(function (x) { return x.id === it.id && x.car === c; })[0]); }).join('') + '</div>' +
      '<p class="prv-note">Undecided after the next race: the engineers build it for both cars. One car first tells you if it works.</p></div>';
  });
  st.q.forEach(function (x) {
    var it = (st.made || {})[x.id]; if (!it || shown[it.id]) return; shown[it.id] = 1; var p = prtPart(it.p);
    h += '<div class="prv-bp"><div class="h">' + prvBadge(p) + '<div><b>' + p.n + '</b><small>' + PRV.cat[p.k][1] + ' · in the factory</small></div><div class="gn"><small>TUNNEL</small><b>+' + it.est.toFixed(1) + '</b></div></div><div class="prv-slots">' + [0, 1].map(function (c) { return slot(it, c, st.q.filter(function (y) { return y.id === it.id && y.car === c; })[0]); }).join('') + '</div></div>';
  });
  if (!items.length && !st.q.length) h += '<div class="prv-empty"><b>0</b><span>Nothing to build yet. A part comes here when it is out of the wind tunnel, and you pick which car gets it first.</span></div>';
  else h += '<p class="mhq-note" style="margin-top:8px">Build: on the car after the next race. Express: +50%, on the car for the next race.</p>';
  return h + '</section>';
};
prtLogCard = function (S, st) {
  if (!st.msg.length) return '';
  var col = function (t) { return /slower|scrapped/.test(t) ? '#e5484d' : /works on track/.test(t) ? '#30a46c' : /fitted/.test(t) ? '#3e7bfa' : '#f5c518'; };
  return '<section class="card"><div class="tg-head"><div><small>Engineering radio</small><h2>Reports</h2></div></div><div class="prv-feed">' + st.msg.slice().reverse().slice(0, 5).map(function (m) { return '<p style="--c:' + col(m.t) + '"><span>R' + m.r + '</span>' + esc(m.t) + '</p>'; }).join('') + '</div></section>';
};
prtGridCard = function (S, t, st) {
  var h = '<section class="card"><div class="tg-head"><div><small>Against the grid</small><h2>Where you stand</h2></div><span class="tg-tag">Big dot = you</span></div>';
  PARTS.forEach(function (k) {
    var v = prtSeenCar(S, t, st, k), vals = S.teams.map(function (x) { return x === t ? v : x.car[k]; }), hi = Math.max.apply(null, vals), lo = Math.min.apply(null, vals), rk = prvRank(S, t, st, k);
    var pos = function (x) { return 4 + 92 * (x - lo) / Math.max(1, hi - lo); };
    h += '<div class="prv-strip"><div class="t"><b>' + PRV.cat[k][1] + '</b><span>' + eraShow(v, k).toFixed(1) + '<em>#' + rk + ' of ' + S.teams.length + '</em></span></div><div class="prv-line">' +
      S.teams.map(function (x) { var me = x === t; return '<i class="' + (me ? 'me' : '') + '" style="left:' + pos(me ? v : x.car[k]).toFixed(1) + '%;background:' + x.color + '" title="' + esc(x.name) + '"></i>'; }).join('') + '</div></div>';
  });
  return h + '<p class="mhq-note" style="margin-top:8px">New parts count at their wind tunnel number until they race.</p></section>';
};
function prvNextCard(S, t) {
  var r = typeof rshState === 'function' ? rshState(S, t) : null, o = offState(S), sh = r ? Math.round(100 * r.sh) : 0;
  return '<section class="card"><div class="tg-head"><div><small>Research</small><h2>Next year\'s car</h2></div><span class="tg-tag">' + sh + '% to next year</span></div>' +
    '<div class="prv-yr"><span class="a" style="width:' + (100 - sh) + '%">' + (100 - sh >= 20 ? 'This year ' + (100 - sh) + '%' : '') + '</span><span class="b" style="width:' + sh + '%">' + (sh >= 20 ? 'Next ' + sh + '%' : '') + '</span></div>' +
    '<div class="prv-seg">' + [['auto', 'Auto'], ['now', 'This year'], ['bal', 'Balanced'], ['next', 'Next year'], ['all', 'All in']].map(function (x) { return '<button class="' + (o.rs === x[0] ? 'on' : '') + '" data-act="off-rs" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' +
    (o.rs === 'all' ? '<p class="mhq-note">All in writes this year off: no more upgrades this season.</p>' : '<p class="mhq-note">Hours sent to next year leave the wind tunnel above.</p>') + '</section>';
}
(function () {
  if (typeof mhqCar !== 'function') return;
  var c0 = mhqCar;
  mhqCar = function (S, t) {
    if (!prtOn(S)) return c0.apply(this, arguments);
    var st = prtState(S), shelve = !t.dev.banked && S.round < seasonRounds(S) ? '<button class="btn sm" data-act="mhq-shelve">' + (UI.mhqSure ? 'Sure? Tap again to shelve' : 'Shelve: put this year\'s work into next year') + '</button>' : '';
    return prtCss() + '<div class="prt stack">' + prtCarsCard(S, t, st) + prtDesignCard(S, t, st) + prtBuildCard(S, t, st) + prtLogCard(S, st) + prtGridCard(S, t, st) + prvNextCard(S, t) + shelve + '</div>';
  };
})();
