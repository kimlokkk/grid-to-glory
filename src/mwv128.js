'use strict';
/* ===== 2.37.0 Race weekend: practice, qualifying, strategy and result in the driver race weekend's look.
   The same page pieces as the driver weekend: the header (brand, circuit, Simulate), the navy session banner with the
   circuit and the session steps (qv-banner / qv-steps), white cards with a small eyebrow and a big italic title (tg-head),
   run-plan option cards (qv-opt with grip / traffic / flag-risk pips), the timing rows with the drop zone (qv-row / qv-cut),
   the starting grid with the cars (qv-start / qv-slot), the strategy plans with stint bars (sg-plan / sgLine / sgRuler)
   and a result hero with the cars and the points. Same state and actions as mwk125; only the screens change. ===== */
var MWV = { steps: [['fp', 'Practice'], ['q', 'Quali'], ['strat', 'Strategy'], ['race', 'Race'], ['res', 'Result']] };
function mwvCss() {
  return '<style>' +
    '.mwv{display:flex;flex-direction:column;gap:12px}.mwv .qv-banner{margin:0}.mwv .qv-steps{grid-template-columns:repeat(5,1fr)}.mwv .qv-steps.q4{grid-template-columns:repeat(4,1fr)}' +
    '.mwv .card{margin:0}.mwv-dr .tg-head h2{font-size:22px}.mwv-conf{display:flex;align-items:center;gap:10px;margin:4px 0 8px}.mwv-conf b{font:italic 700 26px/1 var(--disp);color:var(--ink)}.mwv-conf small{font:700 9px var(--disp);letter-spacing:.14em;color:var(--dim);display:block}.mwv-conf .bar{flex:1;height:8px;border-radius:4px;background:var(--panel2);overflow:hidden}.mwv-conf .bar i{display:block;height:100%;border-radius:4px}' +
    '.mwv-sl{display:grid;grid-template-columns:1fr auto;gap:2px 8px;padding:9px 0;border-top:1px solid var(--line)}.mwv-sl .nm{font:italic 700 14px var(--disp);text-transform:uppercase;color:var(--ink)}.mwv-sl .nm small{font:600 10.5px var(--body,inherit);color:var(--dim);text-transform:none;font-style:normal;margin-left:6px}' +
    '.mwv-sl .ctl{display:flex;align-items:center;gap:6px;grid-row:span 2}.mwv-sl .ctl .btn{min-height:36px;width:36px;padding:0;font-size:18px}.mwv-sl .ctl b{font:800 16px var(--mono);width:26px;text-align:center;color:var(--ink)}' +
    '.mwv-trk{position:relative;height:6px;border-radius:3px;background:var(--panel2);margin-top:6px}.mwv-trk i{position:absolute;top:-4px;width:14px;height:14px;border-radius:50%;background:var(--fg);transform:translateX(-50%);box-shadow:0 0 0 3px var(--panel)}' +
    '.mwv-fb{grid-column:1/-1;font-size:12px;font-weight:600;margin-top:4px;display:flex;align-items:center;gap:6px}.mwv-fb i{font-style:normal;font:700 9px var(--disp);letter-spacing:.12em;padding:2px 6px;border-radius:4px;background:#ffd24a;color:#1b1500}.mwv-fb.ok i{background:#30a46c;color:#fff}.mwv-fb.ok{color:#1f7a4d}.mwv-fb .dim{font-weight:500}' +
    '.mwv-seg{display:grid;grid-template-columns:repeat(3,1fr);background:var(--panel2);border-radius:11px;padding:3px;margin-top:6px}.mwv-seg button{border:0;background:none;padding:8px 0;font:600 11px var(--disp);text-transform:uppercase;letter-spacing:.05em;color:var(--dim);border-radius:8px;cursor:pointer}.mwv-seg button.on{background:#0d1120;color:#ffd24a;font-style:italic;font-weight:700}' +
    '.mwv-lb{font:700 9px var(--disp);letter-spacing:.16em;color:var(--dim);text-transform:uppercase;margin:10px 0 0}' +
    '.mwv .qv-opts.mwv4{grid-template-columns:repeat(2,minmax(0,1fr))}.mwv .qv-opt{text-align:left}' +
    '.mwv-tow{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:10px;padding-top:10px;border-top:1px solid var(--line)}.mwv-tow b{font:italic 700 13px var(--disp);text-transform:uppercase;color:var(--ink)}.mwv-tow small{display:block;font-size:11.5px;color:var(--dim)}' +
    '.mwv-acts{display:flex;flex-direction:column;gap:8px}.mwv-acts .btn{width:100%}' +
    '.mwv-vd{display:grid;gap:8px}.mwv .qv-verdict{margin:0}' +
    '.mwv-st{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}.mwv-st div{background:#ffffff14;border-radius:10px;padding:8px 10px;border-left:4px solid var(--tc)}.mwv-st b{display:block;font:italic 700 26px/1 var(--disp)}.mwv-st span{font:italic 700 13px var(--disp);text-transform:uppercase}.mwv-st small{display:block;font:600 10.5px var(--mono);opacity:.7;margin-top:2px}' +
    '.mwv-res{border-radius:18px;background:radial-gradient(120% 120% at 80% 0%,#3b2a7a 0%,#141a33 60%);color:#fff;padding:16px;position:relative;overflow:hidden}.mwv-res .ey{font:700 9px var(--mono);letter-spacing:.16em;opacity:.7;display:flex;justify-content:space-between}' +
    '.mwv-res h1{font:italic 700 30px/1.05 var(--disp);text-transform:uppercase;margin:10px 0 4px}.mwv-res p{margin:0;opacity:.8;font-size:13px}.mwv-res .car{margin:10px auto -6px;width:100%;opacity:.95}.mwv-res .car svg{display:block;width:100%;height:auto}' +
    '.mwv-pts{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px}.mwv-pts div{background:#ffffff12;border-radius:10px;padding:8px}.mwv-pts small{display:block;font:700 8.5px var(--disp);letter-spacing:.14em;opacity:.7}.mwv-pts b{font:italic 700 20px var(--disp)}' +
    '.mwv .qv-row .qv-delta.up{color:#30a46c}.mwv .qv-row .qv-delta.dn{color:#e2342b}' +
    '.mwv .qv-steps b{font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:clip}.mwv .qv-steps small{font-size:8px;white-space:nowrap}.mwv .qv-steps li{padding-left:4px;padding-right:4px;min-width:0}.mwv .sg-plan-top{flex-wrap:wrap}.mwv .sg-plan-top b{white-space:nowrap}.mwv .sg-plan{width:100%}.mwv .sg-wall .tg-head h3{font-size:20px}' +
    '</style>';
}
function mwvHead(S, M) {
  return '<div class="top"><div class="brand">Grid to <b>Glory</b></div><div class="meta"><span>' + esc(M.c.name) + '</span>' + (M.step !== 'res' && M.step !== 'race' ? '<button class="btn sm" data-act="mw-sim">Simulate the rest</button>' : '') + '</div></div>';
}
function mwvWx(M) { var w = M.w; return !w || w.type === 'kering' ? ['dry', 'Dry'] : w.type === 'basah' ? ['wet', 'Wet start'] : ['wet', 'Rain expected']; }
function mwvBanner(S, M, label, steps) {
  var t = S.teams[M.team], wx = mwvWx(M), L = M.R ? M.R.L : laps2(M.c);
  if (!steps) { var i = MWV.steps.map(function (x) { return x[0]; }).indexOf(M.step); steps = MWV.steps.map(function (x, j) { return [x[1], x[0] === 'fp' ? 'FP1-3' : x[0] === 'q' ? 'Q1-Q3' : x[0] === 'race' ? L + ' laps' : x[0] === 'res' ? 'Flag' : 'Pit wall', j < i ? 'past' : j === i ? 'current' : '']; }); }
  return '<section class="qv-banner"><div class="qv-banner-main"><div class="cv-eyebrow"><i></i>Round ' + (M.rn + 1) + ' · ' + label + '</div><h1>' + esc(M.c.name) + '</h1>' +
    '<div class="qv-chips"><span class="' + wx[0] + '">' + wx[1] + '</span><span>' + L + ' laps</span>' + (M.c.km ? '<span>' + (+M.c.km).toFixed(1) + ' km</span>' : '') + '<span>' + esc(t.short || t.name) + '</span></div>' +
    '<p>' + esc(mwWxTxt(M.w, L)) + '</p></div>' +
    '<div class="qv-banner-map" aria-hidden="true">' + (typeof circuitSVG === 'function' ? circuitSVG(M.ci, 170, '#ffd24a') : '') + '</div>' +
    '<ol class="qv-steps' + (steps.length === 4 ? ' q4' : '') + '" aria-label="Weekend">' + steps.map(function (s) { return '<li class="' + s[2] + '"><b>' + s[0] + '</b><small>' + s[1] + '</small></li>'; }).join('') + '</ol></section>';
}
function mwvHd(eye, title, tag, driver) {
  var helmet = driver ? '<span class="wk-helmet" aria-hidden="true">' + helmetSVG(driver, 48, false) + '</span>' : '';
  return '<div class="tg-head">' + helmet + '<div><small>' + eye + '</small><h2>' + title + '</h2></div>' + (tag ? '<span class="tg-tag">' + tag + '</span>' : '') + '</div>';
}
function mwvCode(d) { return (d.code || lastName(d).slice(0, 3)).toUpperCase(); }
function mwvRow(S, di, pos, time, delta, opt) {
  var d = S.drivers[di], t = S.teams[d.team]; opt = opt || {};
  return '<div class="qv-row' + (opt.me ? ' me' : '') + (opt.out ? ' out' : '') + (pos === 1 ? ' p1' : '') + '" style="--tc:' + t.color + '"><span class="qv-pos">' + pos + '</span>' + teamLogoT(t, 18) + '<span class="qv-name"><b>' + mwvCode(d) + '</b><span>' + esc(lastName(d)) + '</span>' + (opt.ev ? '<em>' + opt.ev + '</em>' : '') + '</span><span class="qv-time">' + time + '</span><span class="qv-delta' + (opt.dc ? ' ' + opt.dc : '') + '">' + delta + '</span></div>';
}
/* ---------- practice ---------- */
vMwFp = function (S, M) {
  var t = S.teams[M.team], ds = mwMine(S, t), n = M.fp.n, wk = typeof wkState === 'function' ? wkState(S) : { prog: {} };
  var h = mwvBanner(S, M, n ? 'Practice ' + n + ' done' : 'Free practice');
  ds.forEach(function (d) {
    var car = M.fp.cars[d.id], last = car && car.runs[car.runs.length - 1], prog = wk.prog[d.uid] || 'auto', pct = car && car.pct != null ? car.pct : null, col = pct == null ? '#d9d3c6' : pct >= 90 ? '#30a46c' : pct >= 75 ? '#f5a524' : '#e2342b';
    h += '<section class="card mwv-dr">' + mwvHd('Setup · ' + (n ? 'after FP' + n : 'before the first run'), esc(d.name), last ? 'Run ' + last.n : 'No run yet') +
      '<div class="mwv-conf"><div><small>CONFIDENCE</small><b>' + (pct == null ? '—' : pct + '%') + '</b></div><div class="bar"><i style="width:' + (pct || 0) + '%;background:' + col + '"></i></div></div>';
    if (car && car.sl) SETK.forEach(function (k) {
      var fb = last && last.fb[k], v = car.sl[k];
      h += '<div class="mwv-sl"><span class="nm">' + SETN[k][0] + '<small>' + SETN[k][1] + ' ↔ ' + SETN[k][2] + '</small></span><span class="ctl"><button class="btn sm" data-act="mw-sl" data-v="' + d.id + '|' + k + '|-1" aria-label="Less">−</button><b>' + v + '</b><button class="btn sm" data-act="mw-sl" data-v="' + d.id + '|' + k + '|1" aria-label="More">+</button></span>' +
        '<div class="mwv-trk"><i style="left:' + ((v - 1) / 19 * 100) + '%"></i></div>' +
        (fb ? '<div class="mwv-fb' + (fb.ok ? ' ok' : '') + '"><i>' + (fb.ok ? 'GOOD' : (fb.est > 0 ? '+' : '') + fb.est + (fb.band ? ' ±' + fb.band : '')) + '</i>' + (fb.ok ? 'Feels right' : '<span>' + (fb.est > 0 ? SETN[k][2] : SETN[k][1]) + '</span> <span class="dim">· ' + Math.abs(fb.est) + ' click' + (Math.abs(fb.est) === 1 ? '' : 's') + '</span>') + '</div>' : '') + '</div>';
    });
    else h += '<p class="mhq-note">Setup work is not part of this season yet; the engineers set the car.</p>';
    h += '<p class="mwv-lb">Programme</p><div class="mwv-seg" role="group" aria-label="Programme">' + [['auto', 'Balanced'], ['quali', 'Quali trim'], ['race', 'Race trim']].map(function (x) { return '<button class="' + (prog === x[0] ? 'on' : '') + '" data-act="mw-prog" data-v="' + d.uid + '|' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div></section>';
  });
  h += '<div class="mwv-acts">' + (n < MW.fp ? '<button class="btn pri" data-act="mw-fp">Run FP' + (n + 1) + '</button>' : '') + '<button class="btn' + (n >= MW.fp ? ' pri' : '') + '" data-act="mw-q0">' + (n < MW.fp ? 'Skip to qualifying · setup locks' : 'Qualifying · setup locks →') + '</button></div>';
  if (M.fp.sheet) {
    var mine = {}; ds.forEach(function (d) { mine[d.id] = 1; }); var b0 = M.fp.sheet[0].t, prev = -1, rows = '';
    M.fp.sheet.forEach(function (r, i) { if (i >= 5 && !mine[r.di]) return; if (prev >= 0 && i > prev + 1) rows += '<div class="qv-gap" aria-hidden="true">···</div>'; prev = i; rows += mwvRow(S, r.di, i + 1, lapTxt(r.t), i ? '+' + (r.t - b0).toFixed(3) : 'Fastest', { me: mine[r.di] }); });
    h += '<section class="qv-tower"><header><div><small>Timing</small><h2>FP' + n + ' times</h2></div></header><div class="qv-rows">' + rows + '</div></section>';
  }
  return h;
};
/* ---------- qualifying ---------- */
var MWV_QL = [['auto', 'Engineer', 'He picks for the track', [2, 2, 2]], ['two', 'Two runs', 'Two tries, no spare set', [2, 2, 1]], ['mid', 'Mid-session', 'Saves a set of softs', [1, 2, 1]], ['late', 'One late run', 'Fastest track, no margin', [3, 1, 3]]];
function mwvPips(n, bad) { return typeof qvPips === 'function' ? qvPips(n, bad) : ''; }
vMwQ = function (S, M) {
  var t = S.teams[M.team], ds = mwMine(S, t), qn = M.qn, Q = M.Q, wk = wkState(S), mine = {}; ds.forEach(function (d) { mine[d.id] = 1; });
  var steps = QNAME.map(function (nm, i) { return [nm, i === 2 ? 'Pole shootout' : (i === 0 ? S.drivers.length : QK.cut[0]) + ' cars', qn >= 3 || i < qn ? 'past' : i === qn ? 'current' : '']; }).concat([['Grid', 'Lights out', qn >= 3 ? 'current' : '']]);
  var h = mwvBanner(S, M, 'Qualifying', steps), rows = M.qrows[qn - 1];
  if (rows) {
    var cut = qn - 1 < 2 ? QK.cut[qn - 1] : 0, b0 = rows[0].lap, vd = '';
    ds.forEach(function (d) {
      var i = rows.map(function (r) { return r.di; }).indexOf(d.id); if (i < 0) return; var r = rows[i], thr = !cut || i < cut, edge = cut && rows[cut] && rows[cut - 1] ? (thr ? rows[cut].lap - r.lap : r.lap - rows[cut - 1].lap) : 0;
      vd += '<div class="qv-verdict ' + (thr ? 'ok' : 'out') + '"><b>P' + (i + 1) + '</b><div><strong>' + esc(lastName(d)) + ' · ' + (!cut ? (i === 0 ? 'Pole position' : 'Top-ten shootout') : thr ? 'Through to ' + QNAME[qn] : 'Out in ' + QNAME[qn - 1]) + '</strong><span>' + (!cut ? (i === 0 ? 'Fastest of all' : '+' + (r.lap - b0).toFixed(3) + 's off pole') : thr ? edge.toFixed(3) + 's clear of the drop zone' : edge.toFixed(3) + 's short of P' + cut) + '</span></div><em>' + lapTxt(r.lap) + '</em></div>';
    });
    if (vd && qn < 3) h += '<section class="qv-result mwv-vd">' + vd + '</section>';
  }
  if (qn < 3) {
    ds.forEach(function (d) {
      var inn = Q.alive.indexOf(d.id) >= 0, ql = wk.ql[d.uid] || {}, runs = ql.runs || 'auto';
      if (!inn) return;
      h += '<section class="card qv-plan" data-driver="' + d.id + '">' + mwvHd(QNAME[qn] + ' · run plan', esc(d.name), Q.setPct && Q.setPct[d.id] ? 'Setup ' + Q.setPct[d.id].q + '%' : '', d) +
        '<div class="qv-opts mwv4" role="group" aria-label="Run plan">' + MWV_QL.map(function (x) { return '<button class="qv-opt ' + (runs === x[0] ? 'on' : '') + '" data-act="mw-ql" data-v="' + d.uid + '|' + x[0] + '" aria-pressed="' + (runs === x[0]) + '"><b>' + x[1] + '</b><small>' + x[2] + '</small><span>Grip ' + mwvPips(x[3][0], false) + '</span><span>Traffic ' + mwvPips(x[3][1], true) + '</span><span>Flag risk ' + mwvPips(x[3][2], true) + '</span></button>'; }).join('') + '</div>' +
        (M.c.pw >= 0.5 ? '<div class="mwv-tow"><span><b>Tow from the team-mate</b><small>A slipstream on the straight, if they run together.</small></span><button class="mwp-tg' + (ql.tow ? ' on' : '') + '" data-act="mw-tow" data-v="' + d.uid + '" aria-pressed="' + !!ql.tow + '" aria-label="Tow"></button></div>' : '') + '</section>';
    });
    if (!ds.some(function (d) { return Q.alive.indexOf(d.id) >= 0; })) h += '<section class="card"><p style="margin:0">Both cars are out. The session runs on without you.</p></section>';
    h += '<div class="mwv-acts"><button class="btn pri" data-act="mw-q">Run ' + QNAME[qn] + '</button></div>';
  } else {
    var g = M.grid, pole = M.qrows[2] && M.qrows[2][0], pos = ds.map(function (d) { return { d: d, p: g.indexOf(d.id) + 1 }; }).sort(function (a, b) { return a.p - b.p; });
    h += '<section class="qv-start' + (pos[0] && pos[0].p === 1 ? ' pole' : pos[0] && pos[0].p <= 3 ? ' front' : '') + '" style="--tc:' + t.color + '"><div><small>Starting grid</small><h1>' + (pos[0] && pos[0].p === 1 ? 'Pole <b>position</b>' : 'Your cars start <b>P' + pos.map(function (x) { return x.p; }).join(' · P') + '</b>') + '</h1>' +
      '<div class="mwv-st">' + pos.map(function (x) { return '<div style="--tc:' + t.color + '"><b>P' + x.p + '</b><span>' + esc(lastName(x.d)) + '</span><small>' + (M.Q.setPct && M.Q.setPct[x.d.id] ? 'Setup ' + M.Q.setPct[x.d.id].q + '%' : '') + '</small></div>'; }).join('') + '</div>' +
      '<button class="btn pri qv-next" data-act="mw-strat" style="margin-top:12px">Next: strategy →</button></div><div class="qv-start-car" aria-hidden="true">' + (typeof carSVG === 'function' ? carSVG(t, 300) : '') + '</div></section>';
    var slots = g.map(function (di, i) {
      var d = S.drivers[di]; if (!d) return ''; var tm = S.teams[d.team], p = i + 1, zone = p === QK.cut[1] + 1 ? 'Q2 exits' : p === QK.cut[0] + 1 ? 'Q1 exits' : '';
      return (zone ? '<div class="qv-zone"><span>' + zone + '</span></div>' : '') + '<div class="qv-slot' + (mine[di] ? ' me' : '') + (p % 2 ? '' : ' r') + '" style="--tc:' + tm.color + '"><span class="qv-slot-n">' + p + '</span><span class="qv-slot-car" aria-hidden="true">' + (typeof carSVG === 'function' ? carSVG(tm, 66, true) : '') + '</span><span class="qv-slot-id"><b>' + mwvCode(d) + '</b><small>' + esc(tm.short || '') + '</small></span></div>';
    }).join('');
    h += '<section class="qv-gridcard"><header><div><small>Formation</small><h2>The grid</h2></div><span class="qv-flag" aria-hidden="true"></span></header><div class="qv-grid">' + slots + '</div><button class="btn pri wide" data-act="mw-strat">Next: strategy →</button></section>';
  }
  if (rows) {
    var cut2 = qn - 1 < 2 ? QK.cut[qn - 1] : 0, b1 = rows[0].lap, out = '', prev = 0, mp = {};
    rows.forEach(function (r, i) { if (mine[r.di]) mp[i + 1] = 1; });
    var show = function (p) { return M.qFull || p <= 3 || (cut2 && p >= cut2 - 1 && p <= cut2 + 2) || mp[p] || mp[p - 1] || mp[p + 1]; };
    rows.forEach(function (r, i) {
      var p = i + 1; if (!show(p)) return;
      if (prev && p > prev + 1) out += '<div class="qv-gap" aria-hidden="true">···</div>';
      if (cut2 && (p === cut2 + 1 || (prev && prev <= cut2 && p > cut2 + 1))) out += '<div class="qv-cut"><span>Drop zone</span></div>';
      out += mwvRow(S, r.di, p, lapTxt(r.lap), p === 1 ? 'Fastest' : '+' + (r.lap - b1).toFixed(3), { me: mine[r.di], out: cut2 && p > cut2, ev: r.ev === 'kuning' ? 'Yellow flag' : r.ev === 'trafik' ? 'Traffic' : '' });
      prev = p;
    });
    h += '<section class="qv-tower"><header><div><small>Timing</small><h2>' + QNAME[qn - 1] + ' classification</h2></div><button class="qv-toggle" data-act="mw-qfull">' + (M.qFull ? 'Key rows' : 'All ' + rows.length) + '</button></header><div class="qv-rows">' + out + '</div></section>';
  }
  return h;
};
/* ---------- strategy ---------- */
vMwStrat = function (S, M) {
  var R = M.R, L = R.L, band = typeof sgRain === 'function' ? sgRain({ w: R.w, fcErr: 0 }, L) : null, h = mwvBanner(S, M, 'Race strategy');
  if (R.wet > 0.28) h += '<section class="card">' + mwvHd('Pit wall', 'Wet start', 'Weather call') + '<p style="margin:0">Both cars start on ' + COMP[pwCars(R)[0].comp].n.toLowerCase() + 's and the engineers will call the change to slicks. You can still box them yourself in the race.</p></section>';
  else pwCars(R).forEach(function (f) {
    var opts = mwPlans(R, f), cur = f.mwPlan || 'eng', best = opts.reduce(function (a, p) { return Math.min(a, p.t); }, 1e9), et = mwPlanTime(R, f, f.mwEng.comp, f.mwEng.plan) - best;
    var gotBest = false, card = function (k, name, comp, stops, d, why) {
      var top = d < 0.05 && !gotBest; if (top) gotBest = true;
      var on = cur === k, seq = [comp].concat(stops.map(function (s) { return s.comp; }));
      return '<button class="sg-plan' + (on ? ' on' : '') + '" data-act="mw-plan" data-v="' + f.di + '|' + k + '" aria-pressed="' + on + '"><span class="sg-plan-top"><b>' + name + '</b><span class="sg-seq">' + seq.map(function (c) { return sgTyre(c, 22); }).join('<i>›</i>') + '</span>' + (k === 'eng' ? '<em class="sg-pick">Engineer\'s pick</em>' : '') + '</span>' +
        sgLine(comp, stops, L, band) + '<span class="sg-plan-foot"><span class="sg-est">' + (stops.length === 1 ? '1 stop' : stops.length + ' stops') + '</span><span class="sg-delta ' + (top ? 'best' : '') + '">' + (top ? 'Fastest' : d < 0.05 ? 'Same time' : '+' + d.toFixed(1) + 's') + '</span></span><span class="sg-why">' + why + '</span></button>';
    };
    var cards = card('eng', 'Engineer', f.mwEng.comp, f.mwEng.plan, et, 'His read of the race, with his own margins.') + opts.map(function (p) {
      var stops = p.seq.slice(1).map(function (k, i) { return { comp: k, lap: p.cuts[i] }; });
      return card(p.k, p.k === 'one' ? 'Best 1-stop' : p.k === 'two' ? 'Best 2-stop' : 'Other start tyre', p.seq[0], stops, p.d, p.k === 'two' ? 'Faster tyres, one more trip through the pit lane.' : p.k === 'alt' ? 'A different start: can pay off with a safety car.' : 'Fewer stops, less risk in traffic.');
    }).join('');
    h += '<section class="card sg-wall" data-driver="' + f.di + '">' + mwvHd('Pit wall · P' + f.grid + ' on the grid', esc(f.d.name), (opts.length + 1) + ' plans', f.d) + '<div class="sg-plans">' + (typeof sgRuler === 'function' ? sgRuler(L, band) : '') + cards + '</div></section>';
  });
  h += '<p class="sg-calls" style="margin:0 4px">The engineers follow the plan and still react to rain, safety cars and undercuts. Times are on paper, without traffic.</p>';
  return h + '<div class="mwv-acts"><button class="btn pri" data-act="mw-go">Lights out →</button></div>';
};
/* ---------- result ---------- */
vMwRes = function (S, M) {
  var R = M.R, t = S.teams[M.team], mine = {}, cars = pwCars(R); cars.forEach(function (f) { mine[f.di] = 1; });
  var pts = function (f) { var i = R.cls.indexOf(f); return (typeof PTS !== 'undefined' && !f.dnf && PTS[i]) || 0; }, got = cars.reduce(function (a, f) { return a + pts(f); }, 0), best = cars.filter(function (f) { return !f.dnf; }).sort(function (a, b) { return a.pos - b.pos; })[0];
  var title = !best ? 'A day to forget' : best.pos === 1 ? 'Victory!' : best.pos <= 3 ? 'On the podium' : got > 0 ? 'Points on the board' : 'No points today', rank = teamStandings(S).indexOf(t) + 1;
  var steps = MWV.steps.map(function (x) { return [x[1], x[0] === 'res' ? 'Flag' : '', x[0] === 'res' ? 'current' : 'past']; });
  var h = '<section class="mwv-res" style="--tc:' + t.color + '"><div class="ey"><span>● CHEQUERED FLAG</span><span>ROUND ' + (M.rn + 1) + ' · ' + esc(M.c.name.toUpperCase()) + '</span></div><h1>' + title + '</h1><p>' + esc(R.cls[0].d.name) + ' wins for ' + esc(R.cls[0].t.name) + '.</p>' +
    '<div class="mwv-st">' + cars.map(function (f) { var g = f.grid - f.pos; return '<div style="--tc:' + t.color + '"><b>' + (f.dnf ? 'DNF' : 'P' + f.pos) + '</b><span>' + esc(lastName(f.d)) + '</span><small>from P' + f.grid + (f.dnf ? '' : g > 0 ? ' · ▲' + g : g < 0 ? ' · ▼' + (-g) : ' · held') + '</small></div>'; }).join('') + '</div>' +
    '<div class="mwv-pts"><div><small>POINTS</small><b>+' + got + '</b></div><div><small>CONSTRUCTORS</small><b>P' + rank + '</b></div><div><small>SEASON</small><b>' + t.pts + ' pts</b></div></div>' +
    '<div class="car" aria-hidden="true">' + (typeof carSVG === 'function' ? carSVG(t, 360) : '') + '</div></section>';
  var b0 = R.cls[0], rows = R.cls.map(function (f, i) {
    var g = f.grid - f.pos, p = pts(f);
    return mwvRow(S, f.di, f.dnf ? '–' : i + 1, f.dnf ? 'DNF' : (p ? '+' + p + ' pts' : ''), f.dnf ? '' : g > 0 ? '▲' + g : g < 0 ? '▼' + (-g) : '–', { me: mine[f.di], out: f.dnf, dc: g > 0 ? 'up' : g < 0 ? 'dn' : '' });
  }).join('');
  h += '<section class="qv-tower"><header><div><small>Classification</small><h2>Race result</h2></div></header><div class="qv-rows">' + rows + '</div></section>';
  return h + '<div class="mwv-acts"><button class="btn pri" data-act="mw-done">Back to HQ</button></div>';
};
(function () {
  if (typeof vMw !== 'function') return;
  var v0 = vMw;
  vMw = function () {
    var M = UI.mw; if (!M || M.step === 'race') return v0.apply(this, arguments);
    var body = M.step === 'fp' ? vMwFp(S, M) : M.step === 'q' ? vMwQ(S, M) : M.step === 'strat' ? vMwStrat(S, M) : vMwRes(S, M);
    return mwvCss() + (typeof mwpCss === 'function' ? mwpCss() : '') + mwvHead(S, M) + '<div class="mwv">' + body + '</div>';
  };
  if (typeof A !== 'undefined') A['mw-qfull'] = function () { var M = UI.mw; if (!M) return; M.qFull = !M.qFull; render(); };
})();
