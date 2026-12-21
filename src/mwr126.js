'use strict';
/* ===== 2.36.0 Race weekend: the live race on one screen (no scrolling on a phone), in the driver career's race look.
   Layout (fixed to the viewport, .rfull like the driver race): lap header · the navy circuit card with the live weather strip
   and lap progress (the driver race's own pieces: raceWeatherHTML, rm-* map classes) · a timing strip around your cars · the
   latest radio call (the driver race's .frad card) · two driver cards side by side (position, gaps and their trend per lap,
   DRS / defending tags, tyre ring, fuel and battery, three tap-to-cycle modes, BOX with a tyre picker). The big calls (safety
   car, rain, worn tyres, team orders, a retirement) come up as a big radio card over the map with the answers as buttons; the
   race waits. The menu sheet holds the full order, the radio log, team orders, stops on/off, let the engineers finish.
   Replaces vMwRace/mwPaint/mwDraw from mwk125 (same state, same actions; new: mw-cyc, mw-pick, mw-cb, mw-sheet, mw-noop). ===== */
var MWR = { modes: [['push', 'Pace', ['Auto', 'Save', 'Std', 'Attack']], ['energyMode', 'ERS', ['Auto', 'Harv', 'Bal', 'Deploy']], ['fuelMode', 'Fuel', ['Auto', 'Lean', 'Std', 'Rich']]], lights: 2600, flash: 1600, drs: 1.0 };
function mwrWetTyre(R) { return R.wet > 0.7 ? 'W' : R.wet > PW.wet ? 'I' : ''; }
function mwrSug(R, f) {
  var wet = mwrWetTyre(R); if (wet) return wet;
  if (f.plan && f.plan[0] && f.plan[0].comp && 'SMH'.indexOf(f.plan[0].comp) >= 0) return f.plan[0].comp;
  var left = R.L - f.lap; return left >= 24 ? 'H' : left >= 11 ? 'M' : 'S';
}
function mwrTy(k, h, sz) {
  sz = sz || 34; var c = COMP[k] ? COMP[k].col : '#888', r = sz / 2 - 3, C = 2 * Math.PI * r, v = Math.max(0, Math.min(1, h == null ? 1 : h));
  return '<svg class="mwr-ty" width="' + sz + '" height="' + sz + '" viewBox="0 0 ' + sz + ' ' + sz + '"><circle cx="' + sz / 2 + '" cy="' + sz / 2 + '" r="' + r + '" fill="#0e1322" stroke="#d9d3c6" stroke-width="4"/>' +
    '<circle cx="' + sz / 2 + '" cy="' + sz / 2 + '" r="' + r + '" fill="none" stroke="' + c + '" stroke-width="4" stroke-dasharray="' + (C * v).toFixed(1) + ' ' + C.toFixed(1) + '" transform="rotate(-90 ' + sz / 2 + ' ' + sz / 2 + ')"/>' +
    '<text x="50%" y="50%" dy=".35em" text-anchor="middle" fill="' + c + '" style="font:800 ' + Math.round(sz * 0.38) + 'px var(--mono,monospace)">' + k + '</text></svg>';
}
function mwrInk(c) { var m = /^#?([0-9a-f]{6})$/i.exec(c || ''); if (!m) return '#fff'; var n = parseInt(m[1], 16), l = 0.299 * (n >> 16) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255); return l > 150 ? '#0d1120' : '#fff'; }
function mwrCode(f) { return esc(f.d.code || lastName(f.d).slice(0, 3).toUpperCase()); }
function mwrCss() {
  return '<style>' +
    '.mwr{max-width:760px;margin:0 auto;gap:6px}.mwr .mono{font-family:var(--mono)}' +
    '.mwr .rtop5{padding-top:6px}.mwr .rhead{display:flex;align-items:center;gap:8px}.mwr .lapno small{font-size:15px;color:var(--dim)}' +
    '.mwr-flag{font:700 10px var(--disp);letter-spacing:.14em;padding:4px 8px;border-radius:999px;background:#30a46c;color:#fff}.mwr-flag.sc{background:#ffd24a;color:#1b1500}.mwr-flag.vsc{background:#f5a524;color:#1b1000}.mwr-flag.wet{background:#3e8ef7}.mwr-flag.fin{background:repeating-conic-gradient(#0d1120 0 25%,#fff 0 50%) 0 0/8px 8px;color:transparent;width:32px;border:1px solid var(--line2)}' +
    '.mwr .btn.sm{min-height:36px;padding:8px 11px}' +
    '.mwr.sc .rmapc{box-shadow:0 0 0 3px #ffd24a}.mwr.vsc .rmapc{box-shadow:0 0 0 3px #f5a524}' +
    '.mwr .rmapc{flex:1 1 auto;min-height:140px}.mwr .rmapc svg.rmap{flex:1;min-height:0;width:100%;display:block}.mwr .rm-tag rect{fill:#0d1120}.mwr .rm-tag text{font:700 8.5px var(--mono);fill:#fff;text-anchor:middle}.mwr .rm-tag.me rect{fill:#ffd24a}.mwr .rm-tag.me text{fill:#0d1120}' +
    '.mwr .wx .wx-open{cursor:default}' +
    '.mwr-strip{display:grid;grid-template-columns:1fr 1fr;gap:2px 10px;padding:6px 10px;background:var(--panel);border:1px solid var(--line);border-radius:12px}' +
    '.mwr-row{display:flex;align-items:center;gap:6px;font:600 12px var(--mono);padding:2px 5px;border-radius:6px;white-space:nowrap;overflow:hidden;color:var(--fg)}.mwr-row.me{background:#ffd24a40;font-weight:700}.mwr-row .p{width:18px;color:var(--dim);text-align:right}.mwr-row .tcl{flex:0 0 4px;width:4px;height:14px;border-radius:2px}.mwr-row .g{margin-left:auto;color:var(--dim)}.mwr-row .pit{font:700 9px var(--disp);letter-spacing:.1em;color:#fff;background:#f5a524;border-radius:3px;padding:1px 4px}.mwr-row .fl{font:700 9px var(--disp);color:#fff;background:#8b5cf6;border-radius:3px;padding:1px 4px}' +
    '.mwr .frad{cursor:pointer;flex:none}.mwr .fr-q{-webkit-line-clamp:1}' +
    '.mwr-cards{display:grid;grid-template-columns:1fr 1fr;gap:8px;flex:none}' +
    '.mwr-card{background:var(--panel);border:1px solid var(--line);border-radius:14px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 4px 14px #0d112010;position:relative}.mwr-card::before{content:"";position:absolute;left:0;top:0;bottom:0;width:5px;background:var(--c)}' +
    '.mwr-ch{display:flex;align-items:center;gap:7px;padding:8px 8px 2px 13px}.mwr-pos{font:italic 700 28px/1 var(--disp);padding:1px 5px;border-radius:6px;transition:background .3s,color .3s;color:var(--ink)}.mwr-pos.up{background:#30a46c;color:#fff}.mwr-pos.dn{background:#e2342b;color:#fff}' +
    '.mwr-nm{font:italic 700 14px/1.05 var(--disp);color:var(--ink);min-width:0;overflow:hidden}.mwr-nm small{display:block;font:700 9px var(--disp);letter-spacing:.12em;color:var(--dim);font-style:normal;margin-top:2px}.mwr-nm small.pit{color:#d97706}' +
    '.mwr-tags{display:flex;gap:4px;padding:2px 8px 0 13px;min-height:16px}.mwr-tag{font:700 9px var(--disp);letter-spacing:.1em;padding:2px 6px;border-radius:4px;color:#fff}.mwr-tag.drs{background:#8b5cf6}.mwr-tag.def{background:#e2342b}.mwr-tag.fl{background:#6d28d9}.mwr-tag.pit{background:#f5a524;animation:mwrBlink .7s infinite alternate}' +
    '.mwr-gaps{display:grid;grid-template-columns:1fr 1fr;gap:2px;padding:3px 8px 0 13px;font:600 11px var(--mono);color:var(--fg)}.mwr-gaps span{white-space:nowrap}.mwr-gaps i{font-style:normal;font-size:10px}.mwr-gaps i.c{color:#30a46c}.mwr-gaps i.o{color:#e2342b}.mwr-gaps span:last-child{text-align:right}' +
    '.mwr-mid{display:flex;align-items:center;gap:8px;padding:6px 8px 4px 13px}.mwr-bars{flex:1;display:flex;flex-direction:column;gap:4px;min-width:0}.mwr-bar{font:700 9.5px var(--mono);color:var(--fg)}.mwr-bar div{height:5px;border-radius:3px;background:var(--panel2);overflow:hidden;margin-top:2px}.mwr-bar i{display:block;height:100%}' +
    '.mwr-plan{padding:0 8px 4px 13px;font-size:10.5px;color:var(--dim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.mwr-ctl{display:flex;flex-direction:column;gap:4px;padding:0 8px 8px 13px}.mwr-cy{display:flex;justify-content:space-between;align-items:center;border:1px solid var(--line2);background:var(--panel2);border-radius:9px;padding:6px 8px;font:700 11px var(--disp);letter-spacing:.06em;text-transform:uppercase;color:var(--fg);cursor:pointer}.mwr-cy b{font:italic 700 12px var(--disp)}.mwr-cy.v-1 b{color:var(--dim)}.mwr-cy.v0 b{color:#2563eb}.mwr-cy.v1 b{color:var(--ink)}.mwr-cy.v2 b{color:#e2342b}' +
    '.mwr .mwr-box{border:0;border-radius:10px;padding:9px;font:italic 700 14px var(--disp);letter-spacing:.12em;background:var(--c);color:var(--ink2,#fff);cursor:pointer;box-shadow:0 4px 12px #0d112022}.mwr .mwr-box.req{animation:mwrPulse .8s infinite alternate;background:#e2342b;color:#fff}' +
    '.mwr-tys{display:grid;grid-template-columns:repeat(3,1fr);gap:5px}.mwr-tys button{border:1px solid var(--line2);background:var(--panel2);border-radius:9px;padding:3px 0;display:flex;justify-content:center;align-items:center;cursor:pointer;color:var(--fg)}.mwr-tys .x{font:700 12px var(--disp)}' +
    '.mwr-call{position:absolute;left:8px;right:8px;bottom:8px;z-index:3;animation:mwrIn .25s ease-out}.mwr-call .frad{box-shadow:0 10px 30px #0d112066}.mwr-call .frad.frbig .fr-q{-webkit-line-clamp:3;font-size:17px;margin-top:6px}.mwr-call .frad.frbig .fr-in{padding:10px 12px 12px}' +
    '.mwr-ans{display:flex;flex-wrap:wrap;gap:6px;margin-top:9px}.mwr-ans .btn{flex:1 1 auto;min-height:38px;padding:9px 8px;font-size:12px}.mwr-call .btn:not(.pri){background:#ffffff14;color:#fff;border-color:#ffffff30}' +
    '.mwr-sheet{position:fixed;inset:0;z-index:20;background:#0d112066;display:flex;align-items:flex-end}.mwr-sh{background:var(--bg);border-radius:18px 18px 0 0;width:100%;max-width:760px;margin:0 auto;max-height:84%;overflow:auto;padding:14px;box-shadow:0 -10px 30px #0d112030}.mwr-sh h4{margin:14px 0 6px;font:700 10px var(--disp);letter-spacing:.16em;color:var(--dim)}' +
    '.mwr-sh p{margin:3px 0;font-size:13px}.mwr-sh p.imp{font-weight:700}.mwr-sh .mwr-ans{margin-top:0}.mwr-sh .mwr-full{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:6px}' +
    '.mwr-lights{position:fixed;inset:0;z-index:25;background:#f7f4eee6;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;pointer-events:none;animation:mwrOut .4s ease-in 2.2s forwards}' +
    '.mwr-lights .ls{display:flex;gap:10px;padding:12px 16px;background:#0e1322;border-radius:14px;box-shadow:0 10px 30px #0d112040}.mwr-lights i{width:28px;height:28px;border-radius:50%;background:#2a0f12;animation:mwrRed 1.9s steps(1) forwards}' +
    '.mwr-lights i:nth-child(1){animation-delay:0s}.mwr-lights i:nth-child(2){animation-delay:.35s}.mwr-lights i:nth-child(3){animation-delay:.7s}.mwr-lights i:nth-child(4){animation-delay:1.05s}.mwr-lights i:nth-child(5){animation-delay:1.4s}' +
    '.mwr-lights b{font:italic 700 30px var(--disp);letter-spacing:.06em;color:var(--ink);opacity:0;animation:mwrShow .3s 1.9s forwards}' +
    '.mwr-done{position:absolute;inset:0;z-index:4;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:#0c1426d9;color:#fff}.mwr-done .cf{width:120px;height:44px;background:repeating-conic-gradient(#fff 0 25%,#111 0 50%) 0 0/22px 22px;border-radius:6px}.mwr-done b{font:italic 700 24px var(--disp);letter-spacing:.06em}' +
    '@keyframes mwrRed{0%{background:#ff2a2a;box-shadow:0 0 14px #ff2a2a}100%{background:#2a0f12;box-shadow:none}}@keyframes mwrShow{to{opacity:1}}@keyframes mwrOut{to{opacity:0}}@keyframes mwrIn{from{transform:translateY(20px);opacity:0}}@keyframes mwrPulse{to{background:#9b1c16}}@keyframes mwrBlink{to{opacity:.55}}' +
    '@media (max-height:700px){.mwr .wx-timeline{display:none}.mwr-plan{display:none}.mwr-cy{padding:4px 8px}}' +
    '@media (orientation:landscape) and (max-height:560px){.mwr.rfull{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:auto auto auto minmax(0,1fr);max-width:none}.mwr .rtop5{grid-column:1/-1}.mwr .rmapc{grid-column:1;grid-row:2/5}.mwr-strip{grid-column:2;grid-row:2}.mwr .frad{grid-column:2;grid-row:3}.mwr-cards{grid-column:2;grid-row:4;overflow:auto;min-height:0}}' +
    '</style>';
}
/* ---------- the circuit card: the driver race's navy card, weather strip and map look, with your two cars marked ---------- */
function mwrForecast(R) {
  var view = Object.create(R);
  view.p = { fcErr: 0 };
  return raceWeatherState(view);
}
function mwrConditions(R, forecast) {
  var m = forecast || mwrForecast(R), k = mwrWetTyre(R);
  var outlook = m.phase === 'drying' ? 'Rain stopped' : m.label === 'Outlook' ? m.tag : m.label + ' ' + m.tag;
  return '<div class="pit-weather ' + m.phase + '">' + raceWeatherIcon(m.phase) +
    '<div><strong>' + m.title + '</strong><span>' + outlook + '</span></div>' +
    '<div><span>Track wet</span><strong>' + Math.round(R.wet * 100) + '%</strong></div>' +
    '<div><span>Tyres now</span><strong>' + (k === 'W' ? 'Full wets' : k ? 'Inters' : 'Slicks') + '</strong></div></div>';
}
function mwrWx(R) {
  var m = mwrForecast(R);
  return '<section class="wx ' + m.phase + '">' + mwrConditions(R, m) + raceWeatherTimeline(R, m, false) + '</section>';
}
function mwrMap(R) {
  var T = buildTrack(R.ci), mine = {}, st = posAt(T, 0); pwCars(R).forEach(function (f) { mine[f.di] = 1; });
  var cars = R.cars.slice().sort(function (a, b) { return (mine[a.di] ? 1 : 0) - (mine[b.di] ? 1 : 0); }).map(function (f) {
    var me = mine[f.di]; return '<g class="rm-car' + (me ? ' me' : '') + '" id="mwc' + f.di + '">' + (me ? '<circle class="rm-halo" r="11"/>' : '') + '<circle class="rm-dot" r="' + (me ? 6.5 : 4.6) + '" fill="' + f.t.color + '"/>' + (me ? '<g class="rm-tag me" transform="translate(0 -17)"><rect x="-14" y="-6.5" width="28" height="13" rx="3"/><text y="3">' + mwrCode(f) + '</text></g>' : '') + '</g>';
  }).join('');
  return '<svg class="rmap" viewBox="0 0 400 240" preserveAspectRatio="xMidYMid meet" aria-label="Circuit map with every car"><path class="rm-run" d="' + T.d + '"/><path class="rm-kerb" d="' + T.d + '"/><path class="rm-kerb2" d="' + T.d + '"/><path class="rm-road" d="' + T.d + '"/><path class="rm-mid" d="' + T.d + '"/>' +
    '<g class="rm-start" transform="translate(' + st[0].toFixed(1) + ' ' + st[1].toFixed(1) + ')"><rect x="-6" y="-6" width="12" height="12" rx="2"/><rect class="w" x="-6" y="-6" width="6" height="6"/><rect class="w" x="0" y="0" width="6" height="6"/></g>' + cars + '</svg>';
}
mwDraw = function (M, al) {
  var R = M.R, T = M._T || (M._T = buildTrack(R.ci));
  R.cars.forEach(function (f) {
    var g = document.getElementById('mwc' + f.di); if (!g) return;
    if (f.dnf) { if (g.style.display !== 'none') g.style.display = 'none'; return; }
    var s = f.fin ? R.L : f.sPrev + (f.s - f.sPrev) * al, fr = s - Math.floor(s), a = posAt(T, fr < 0 ? fr + 1 : fr);
    g.setAttribute('transform', 'translate(' + a[0].toFixed(1) + ' ' + a[1].toFixed(1) + ')'); var pit = f.hold > 0 && !f.fin; if (g._pit !== pit) { g._pit = pit; g.classList.toggle('pit', pit); }
  });
  /* your two labels: when the cars are close, the second label goes below its car */
  var my = pwCars(R).filter(function (f) { return !f.dnf; }).map(function (f) { var g = document.getElementById('mwc' + f.di); return { g: g, t: g && g.querySelector('.rm-tag'), m: g && /translate\(([-\d.]+) ([-\d.]+)\)/.exec(g.getAttribute('transform') || '') }; });
  if (my.length === 2 && my[0].m && my[1].m && my[1].t) { var near = Math.abs(my[0].m[1] - my[1].m[1]) < 34 && Math.abs(my[0].m[2] - my[1].m[2]) < 24, tf = near ? 'translate(0 19)' : 'translate(0 -17)'; if (my[1].t._tf !== tf) { my[1].t._tf = tf; my[1].t.setAttribute('transform', tf); } }
  var pr = document.getElementById('mwr-prog'); if (pr) { var ld = trackOrder(R)[0]; pr.style.width = clamp(((ld && (ld.fin ? R.L : ld.s)) || 0) / R.L * 100, 0, 100).toFixed(1) + '%'; }
};
/* ---------- timing strip ---------- */
function mwrGaps(R) { var ord = trackOrder(R), g = 0, out = []; ord.forEach(function (f, i) { if (i && !f.dnf) g += f.gA != null && f.gA < 90 ? f.gA : 0; out.push({ f: f, i: i, g: g }); }); return out; }
function mwrFL(R) { return R.fl && R.fl.di != null ? R.fl.di : null; }
function mwrRow(R, x, mine) {
  var f = x.f; return '<div class="mwr-row' + (mine[f.di] ? ' me' : '') + '"><span class="p">' + (f.dnf ? '–' : x.i + 1) + '</span>' + teamLogoT(f.t, 16) + '<span>' + mwrCode(f) + '</span>' + (f.hold > 0 && !f.dnf && !f.fin ? '<span class="pit">PIT</span>' : '') + (mwrFL(R) === f.di ? '<span class="fl">FL</span>' : '') + '<span class="g">' + (f.dnf ? 'OUT' : x.i === 0 ? 'L' + Math.min(R.L, f.lap) : '+' + x.g.toFixed(1)) + '</span></div>';
}
function mwrStrip(S, M) {
  var R = M.R, all = mwrGaps(R), mine = {}; pwCars(R).forEach(function (f) { mine[f.di] = 1; });
  /* Keep both drivers and their nearest rivals in the compact timing strip. */
  var want = [], add = function (i) { if (i >= 0 && i < all.length && want.indexOf(i) < 0 && want.length < 6) want.push(i); }, my = [];
  all.forEach(function (x, i) { if (mine[x.f.di]) my.push(i); });
  my.forEach(add); my.forEach(function (i) { add(i - 1); }); my.forEach(function (i) { add(i + 1); }); add(0); for (var k = 1; k < all.length; k++) add(k);
  want.sort(function (a, b) { return a - b; }); var rows = want.map(function (i) { return all[i]; });
  var half = Math.ceil(rows.length / 2), cols = [rows.slice(0, half), rows.slice(half)], out = [];
  for (var r = 0; r < half; r++) { out.push(mwrRow(R, cols[0][r], mine)); out.push(cols[1][r] ? mwrRow(R, cols[1][r], mine) : '<div></div>'); }
  return out.join('');
}
/* ---------- radio: the driver race's radio card ---------- */
function mwrRadioCard(S, M, x, big, extra) {
  var R = M.R, who = '', col = '#ffd24a', lab = 'RADIO';
  if (x) { pwCars(R).forEach(function (f) { if (x.t.indexOf(lastName(f.d)) >= 0 && !who) { who = lastName(f.d); col = f.t.color; } }); if (x.k === 'call') { col = '#ff5a4f'; lab = 'CALL'; } else if (x.k === 'pit') { col = '#ffd24a'; lab = 'PIT'; } }
  var wv = ''; for (var i = 0; i < 9; i++) wv += '<i style="--h:' + (4 + ((i * 7) % 11)) + 'px;--d:' + (i * 0.04).toFixed(2) + 's"></i>';
  return '<div class="frad' + (big ? ' frbig' : '') + '" style="--rc:' + col + '"' + (big ? '' : ' data-act="mw-sheet" data-v="menu"') + '><div class="fr-bar"></div><div class="fr-in"><div class="fr-h"><span class="fr-nm">' + esc((who || 'PIT WALL').toUpperCase()) + '</span><span class="fr-lb">' + lab + '</span><span class="fr-wv">' + wv + '</span><span class="fr-lp">' + (x ? 'L' + x.lap : '') + '</span></div>' +
    '<div class="fr-q">' + (x ? '“' + esc(x.t) + '”' : 'Quiet so far.') + '</div>' + (big ? mwrConditions(R) : '') + (extra || '') + '</div></div>';
}
/* ---------- driver cards ---------- */
function mwrTrend(M, R, f) {
  var h = (M._gh = M._gh || {}), r = h[f.di] || (h[f.di] = { lap: f.lap, a: f.gA, b: f.gB, da: 0, db: 0 });
  if (f.lap !== r.lap) { r.da = (f.gA < 90 && r.a < 90) ? f.gA - r.a : 0; r.db = (f.gB < 90 && r.b < 90) ? f.gB - r.b : 0; r.lap = f.lap; r.a = f.gA; r.b = f.gB; }
  return r;
}
function mwrStats(S, M, R, f) {
  if (f.dnf) return '<div class="mwr-ch"><span class="mwr-pos dn">OUT</span><span class="mwr-nm">' + esc(lastName(f.d).toUpperCase()) + '<small>RETIRED</small></span></div>';
  var pos = trackOrder(R).indexOf(f) + 1, now = Date.now(), fl = (M._fl = M._fl || {}), pp = (M._pp = M._pp || {});
  if (pp[f.di] != null && pp[f.di] !== pos) fl[f.di] = { d: pos < pp[f.di] ? 'up' : 'dn', t: now }; pp[f.di] = pos;
  var cls = fl[f.di] && now - fl[f.di].t < MWR.flash ? fl[f.di].d : '', tr = mwrTrend(M, R, f);
  var h = tyreHealth(f, R), fm = fuelMargin(R, f), age = Math.max(0, f.lap - Math.max(1, (f.lastPit || 0) + 1)), en = Math.max(0, Math.min(1, f.en || 0));
  var tc = h > 0.5 ? '#30a46c' : h > 0.25 ? '#f5a524' : '#e2342b', fc = fm < 0 ? '#e2342b' : fm < 0.5 ? '#f5a524' : '#30a46c', pit = f.hold > 0 && !f.fin;
  var tags = (pit ? '<span class="mwr-tag pit">IN PIT</span>' : '') + (!pit && !f.fin && R.lap >= 3 && !R.sc && pos > 1 && f.gA < MWR.drs ? '<span class="mwr-tag drs">DRS</span>' : '') + (!pit && !f.fin && R.lap >= 3 && !R.sc && f.gB < MWR.drs ? '<span class="mwr-tag def">DEFEND</span>' : '') + (mwrFL(R) === f.di ? '<span class="mwr-tag fl">FASTEST LAP</span>' : '');
  var tA = Math.abs(tr.da) >= 0.05 ? '<i class="' + (tr.da < 0 ? 'c' : 'o') + '">' + (tr.da < 0 ? '−' : '+') + Math.abs(tr.da).toFixed(1) + '</i>' : '', tB = Math.abs(tr.db) >= 0.05 ? '<i class="' + (tr.db > 0 ? 'c' : 'o') + '">' + (tr.db > 0 ? '+' : '−') + Math.abs(tr.db).toFixed(1) + '</i>' : '';
  return '<div class="mwr-ch"><span class="mwr-pos ' + cls + '">P' + pos + '</span><span class="mwr-nm">' + esc(lastName(f.d).toUpperCase()) + '<small class="' + (f.pitReq ? 'pit' : '') + '">' + (f.fin ? 'FINISHED' : pit ? 'PIT STOP' : f.pitReq ? 'BOXING THIS LAP' : 'ON TRACK') + '</small></span></div>' +
    '<div class="mwr-tags">' + tags + '</div>' +
    '<div class="mwr-gaps"><span>▲ ' + (pos === 1 ? 'LEAD' : f.gA < 90 ? f.gA.toFixed(1) : '—') + ' ' + tA + '</span><span>▼ ' + (f.gB < 90 ? f.gB.toFixed(1) : '—') + ' ' + tB + '</span></div>' +
    '<div class="mwr-mid">' + mwrTy(f.comp, h, 42) + '<div class="mwr-bars"><div class="mwr-bar">TYRE ' + Math.round(h * 100) + '% · ' + age + 'L<div><i style="width:' + Math.round(h * 100) + '%;background:' + tc + '"></i></div></div>' +
    '<div class="mwr-bar">FUEL ' + (fm >= 0 ? '+' : '') + fm.toFixed(1) + 'L<div><i style="width:' + Math.round(Math.max(0.06, Math.min(1, 0.5 + fm / 3)) * 100) + '%;background:' + fc + '"></i></div></div>' +
    '<div class="mwr-bar">ERS ' + Math.round(en * 100) + '%' + (f.engT != null && f.engT > 0.8 ? ' · <span style="color:#e2342b">HOT</span>' : '') + '<div><i style="width:' + Math.round(en * 100) + '%;background:#8b5cf6"></i></div></div></div></div>' +
    '<div class="mwr-plan">' + (f.pitReq ? 'Box for ' + (COMP[f.pitReq] ? COMP[f.pitReq].n.toLowerCase() : f.pitReq) + 's' : f.plan && f.plan.length ? 'Plan: L' + f.plan[0].lap + ' → ' + (COMP[f.plan[0].comp] ? COMP[f.plan[0].comp].n : f.plan[0].comp) : 'No stop planned') + '</div>';
}
function mwrCtl(S, M, R, f) {
  if (f.dnf || f.fin) return '';
  var b = f.bot || {};
  if (M.pick === f.di) return '<div class="mwr-ctl"><div class="mwr-tys">' + MW.ty.map(function (k) { return '<button data-act="mw-box"' + (k === mwrSug(R, f) ? ' data-suggested="true"' : '') + ' data-v="' + f.di + '|' + k + '" aria-label="Box for ' + COMP[k].n + '">' + mwrTy(k, 1, 34) + '</button>'; }).join('') + '<button class="x" data-act="mw-pick" data-v="-1">✕</button></div></div>';
  return '<div class="mwr-ctl">' + MWR.modes.map(function (m) { var v = b[m[0]] == null ? -1 : b[m[0]]; return '<button class="mwr-cy v' + v + '" data-act="mw-cyc" data-v="' + f.di + '|' + m[0] + '"><span>' + m[1] + '</span><b>' + m[2][v + 1] + ' ›</b></button>'; }).join('') +
    (f.pitReq ? '<button class="mwr-box req" data-act="mw-stay" data-v="' + f.di + '">BOX ' + f.pitReq + ' · CANCEL</button>' : '<button class="mwr-box" data-act="mw-pick" data-v="' + f.di + '">BOX</button>') + '</div>';
}
function mwrSig(M, R, f) { var b = f.bot || {}; return [f.dnf ? 1 : 0, f.fin ? 1 : 0, b.push, b.fuelMode, b.energyMode, f.pitReq || '', M.pick === f.di ? mwrSug(R, f) : 0].join('|'); }
/* ---------- the calls ---------- */
function mwrCall(S, M) {
  var c = M.call, R = M.R; if (!c || R.done) return '';
  var cars = pwCars(R).filter(pwLive), btn = function (v, t, pri) { return '<button class="btn sm' + (pri ? ' pri' : '') + '" data-act="mw-cb" data-v="' + v + '">' + t + '</button>'; }, a = [];
  if (c.k === 'sc') { if (cars.length === 2) a.push(btn('both', 'Box both', 1)); cars.forEach(function (f) { a.push(btn('one|' + f.di, 'Box ' + mwrCode(f) + ' · ' + mwrSug(R, f), cars.length === 1)); }); a.push(btn('stay', 'Stay out')); }
  else if (c.k === 'rain' || c.k === 'dry') { a.push(btn('both', mwrWetTyre(R) === 'W' ? 'Full wets, both' : mwrWetTyre(R) ? 'Inters, both' : 'Slicks, both', 1)); cars.forEach(function (f) { a.push(btn('one|' + f.di, mwrCode(f) + ' only')); }); a.push(btn('stay', 'Wait')); }
  else if (c.k === 'tyre') { var f = cars.filter(function (x) { return c.t.indexOf(lastName(x.d)) === 0; })[0]; if (f) a.push(btn('one|' + f.di, 'Box ' + mwrCode(f) + ' · ' + mwrSug(R, f), 1)); a.push(btn('stay', 'Stay out')); }
  else if (c.k === 'mates') { a.push(btn('to|free', 'Let them race', 1)); a.push(btn('to|hold', 'Hold')); a.push(btn('to|swap', 'Swap')); }
  else a.push(btn('ok', 'Copy', 1));
  var x = { t: c.t, lap: Math.max(1, Math.min(R.L, R.lap)), k: 'call' };
  return '<div class="mwr-call">' + mwrRadioCard(S, M, x, true, '<div class="mwr-ans">' + a.join('') + '</div>') + '</div>';
}
function mwrSheet(S, M) {
  var R = M.R, mine = {}; pwCars(R).forEach(function (f) { mine[f.di] = 1; });
  var two = pwCars(R).filter(pwLive).length === 2;
  return '<div class="mwr-sheet" data-act="mw-sheet" data-v=""><div class="mwr-sh" data-act="mw-noop">' +
    '<div class="row sp"><span class="lapno" style="font-size:20px">Pit wall</span><button class="btn sm" data-act="mw-sheet" data-v="">✕ Close</button></div>' +
    '<h4>TEAM ORDERS</h4>' + (two ? '<div class="mwr-ans">' + [['free', 'Let them race'], ['hold', 'Hold position'], ['swap', 'Swap them']].map(function (x) { return '<button class="btn sm' + (R.pw.to === x[0] ? ' pri' : '') + '" data-act="mw-to" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' + (M.toMsg ? '<p class="dim">' + esc(M.toMsg) + '</p>' : '') : '<p class="dim">Only one car running.</p>') +
    '<h4>RACE</h4><div class="mwr-ans"><button class="btn sm' + (M.auto ? ' pri' : '') + '" data-act="mw-auto">Stop for calls: ' + (M.auto ? 'on' : 'off') + '</button><button class="btn sm" data-act="mw-next">Skip to next call</button><button class="btn sm" data-act="mw-fin">Engineers finish it</button></div>' +
    '<h4>RADIO</h4>' + (M.radio.slice(-12).reverse().map(function (x) { return '<p class="' + (x.imp ? 'imp' : '') + '"><span class="mono dim">L' + x.lap + '</span> ' + esc(x.t) + '</p>'; }).join('') || '<p>Quiet so far.</p>') +
    '<h4>RUNNING ORDER</h4><div class="mwr-full">' + mwrGaps(R).map(function (x) { return mwrRow(R, x, mine); }).join('') + '</div>' +
    '</div></div>';
}
/* ---------- the screen ---------- */
vMwRace = function (S, M) {
  var R = M.R, t = S.teams[M.team], cars = pwCars(R);
  var phone = !pcxRaceWide();
  var shortcuts = phone ? '<nav class="pit-links">' + MWP.tabs.map(function (tab) {
    return '<button data-act="mw-sheet" data-v="' + tab[0] + '">' + tab[1] + '</button>';
  }).join('') + '</nav>' : '';
  return mwrCss() + '<div class="rfull mwr" id="mwr">' +
    '<div class="rtop5">' + (phone ? teamLogoT(t, 30) : '') + '<div class="rhead"><span class="lapno" id="mw-lap"></span><span class="mwr-flag" id="mwr-flag">GREEN</span></div><span id="mw-spd" style="display:flex;gap:6px"></span><button class="btn sm" data-act="mw-sheet" data-v="menu" aria-label="Pit wall menu">☰</button></div>' +
    '<div class="rmapc"><i class="rm-prog" aria-hidden="true"><u id="mwr-prog"></u></i><div id="mwr-wx"></div><div class="rm-ident"><span>' + esc(M.c.name.toUpperCase()) + '</span><span><i></i>' + esc((t.short || t.name).toUpperCase()) + '</span></div>' + mwrMap(R) + (phone ? '' : '<div id="mw-callbox"></div>') + '<div id="mwr-ov"></div></div>' +
    '<div class="mwr-strip" id="mw-tower" data-act="mw-sheet" data-v="tim"></div>' +
    '<div id="mw-radio"></div>' +
    '<div class="mwr-cards">' + cars.map(function (f, i) { return '<div class="mwr-card" style="--c:' + f.t.color + ';--ink2:' + mwrInk(f.t.color) + '"><span class="pit-helmet">' + helmetSVG(f.d, 34, false) + '</span><div id="mw-st' + i + '"></div><div id="mw-ct' + i + '"></div></div>'; }).join('') + '</div>' +
    shortcuts + '</div>' + (phone ? '<div id="mw-callbox"></div>' : '') + '<div id="mwr-sheet"></div>' + (M.run && M.run.lights ? '<div class="mwr-lights"><div class="ls"><i></i><i></i><i></i><i></i><i></i></div><b>LIGHTS OUT</b></div>' : '');
};
mwPaint = function (S, M, full) {
  var R = M.R, now = Date.now(), el = function (id) { return document.getElementById(id); };
  if (!el('mw-lap')) return;
  el('mw-lap').innerHTML = 'LAP ' + (R.done ? R.L : Math.min(R.L, Math.max(1, R.lap))) + ' <small>/ ' + R.L + '</small>';
  var fk = R.done ? 'fin' : R.sc === 'SC' ? 'sc' : R.sc ? 'vsc' : R.wet > PW.wet ? 'wet' : '', fl = el('mwr-flag');
  if (fl._k !== fk) { fl._k = fk; fl.className = 'mwr-flag ' + fk; fl.textContent = fk === 'sc' ? 'SAFETY CAR' : fk === 'vsc' ? 'VSC' : fk === 'wet' ? 'WET' : fk === 'fin' ? '' : 'GREEN'; el('mwr').className = 'rfull mwr ' + (fk === 'fin' ? '' : fk); }
  var run = M.run || {}, sp = (run.pause ? 'p' : run.spd) + '|' + R.done;
  if (full || M._sp !== sp) { M._sp = sp; var si = MW.spd.map(function (x) { return x[1]; }).indexOf(run.spd), nx = MW.spd[(si + 1) % MW.spd.length];
    el('mw-spd').innerHTML = R.done ? '' : '<button class="btn sm' + (run.pause ? ' pri' : '') + '" data-act="mw-pause">' + (run.pause ? '▶ Go' : '❚❚') + '</button><button class="btn sm" data-act="mw-spd" data-v="' + nx[1] + '">' + (MW.spd[si] ? MW.spd[si][0] : '1x') + '</button>'; }
  var cb = mwrCall(S, M); if (full || M._cb !== cb) { M._cb = cb; el('mw-callbox').innerHTML = cb; }
  var ov = R.done && M.step === 'race' ? '<div class="mwr-done"><div class="cf"></div><b>CHEQUERED FLAG</b><button class="btn pri" data-act="mw-res">See the result</button></div>' : '';
  if (full || M._ov !== ov) { M._ov = ov; el('mwr-ov').innerHTML = ov; }
  var shk = typeof mwpKey === 'function' ? mwpKey(S, M) : (M.sheet || '') + M.radio.length + R.pw.to + M.auto + (M.toMsg || ''); if (full || M._sh !== shk) {
    M._sh = shk;
    var sheet = el('mwr-sheet'), scroll = sheet.querySelector('.pw-scroll');
    if (scroll && M.sheet && scroll.dataset.view === (M.shTab || 'strat')) {
      // Preserve the scroll container during telemetry updates, including touch momentum.
      var draft = document.createElement('template');
      draft.innerHTML = mwrSheet(S, M);
      var update = draft.content.querySelector('.pw-scroll');
      if (update.innerHTML !== scroll.innerHTML) scroll.replaceChildren.apply(scroll, [].slice.call(update.childNodes));
      sheet.querySelector('.lapno').innerHTML = draft.content.querySelector('.lapno').innerHTML;
    } else sheet.innerHTML = M.sheet ? mwrSheet(S, M) : '';
  }
  var rl = M.radio.length; if (full || M._rl !== rl) { M._rl = rl; el('mw-radio').innerHTML = mwrRadioCard(S, M, M.radio[rl - 1], false); }
  if (!full && now - (M._pt || 0) < 250) return; M._pt = now;
  var wk = [R.lap, Math.round(R.wet * 100), mwrWetTyre(R), R.wet >= 0.08, R.lapPos >= R.w.start, R.lapPos >= R.w.end].join('|');
  if (full || M._wk !== wk) {
    M._wk = wk;
    el('mwr-wx').innerHTML = mwrWx(R);
    var conditions = el('mwr-sheet').querySelector('.pit-weather');
    if (conditions) conditions.outerHTML = mwrConditions(R);
  }
  pwCars(R).forEach(function (f, i) { var a = el('mw-st' + i), b = el('mw-ct' + i); if (a) a.innerHTML = mwrStats(S, M, R, f); var sg = mwrSig(M, R, f); if (b && (full || b._sg !== sg)) { b._sg = sg; b.innerHTML = mwrCtl(S, M, R, f); } });
  el('mw-tower').innerHTML = mwrStrip(S, M);
};
(function () {
  if (typeof A === 'undefined') return;
  var live = function (f) { return function (d) { var M = UI.mw; if (!M || !M.R) return; f(M, d); mwPaint(S, M, true); }; };
  var car = function (M, di) { return M.R.cars.filter(function (x) { return x.di === +di; })[0]; };
  var resume = function (M) { M.call = null; if (M.run && !M.R.done && M.run.pause && !M.run.lights) mwGo(M); };
  A['mw-noop'] = function () { };
  A['mw-cyc'] = live(function (M, d) { var p = String(d.v).split('|'), f = car(M, p[0]); if (!f) return; var cur = f.bot && f.bot[p[1]] != null ? f.bot[p[1]] : -1, nx = cur >= 2 ? -1 : cur + 1; pwSet(M.R, f, p[1], nx); });
  A['mw-pick'] = live(function (M, d) { M.pick = +d.v >= 0 ? +d.v : null; });
  A['mw-sheet'] = live(function (M, d) {
    if (d.v && d.v !== 'menu') M.shTab = d.v;
    M.sheet = d.v ? 'menu' : null;
  });
  var box0 = A['mw-box'];
  A['mw-box'] = function (d) { var M = UI.mw; if (M) M.pick = null; box0(d); };
  A['mw-cb'] = live(function (M, d) {
    var p = String(d.v).split('|'), R = M.R, cars = pwCars(R).filter(pwLive), boxIt = function (f) { var k = mwrSug(R, f); if (pwBox(R, f, k)) mwSay(M, lastName(f.d) + ', box box, ' + COMP[k].n.toLowerCase() + 's.', 0, 'pit'); };
    if (p[0] === 'both') cars.forEach(boxIt); else if (p[0] === 'one') { var f = car(M, p[1]); if (f) boxIt(f); }
    else if (p[0] === 'stay') cars.forEach(function (f) { if (f.pitReq) pwStay(R, f); });
    else if (p[0] === 'to') { var r = pwOrder(S, R, p[1]); M.toMsg = r === 'refused' ? 'He will not move over: the senior man, ahead in the championship.' : r === false ? 'Not possible now.' : ''; if (r === true && p[1] === 'swap') mwSay(M, 'Team order: swap. Done.', 1, ''); }
    resume(M);
  });
  /* lights: the race waits for the five reds, unless you act first */
  var clearLights = function (M) { if (M && M.run && M.run.lights) { M.run.lights = false; var o = document.querySelector('.mwr-lights'); if (o) o.remove(); } };
  A['mw-go'] = function () {
    var M = UI.mw; if (!M || !M.R) return; M.step = 'race'; M.run = { spd: 2, acc: 0, last: 0, pause: true, lights: true }; mwSay(M, 'Lights out!', 1, ''); render();
    setTimeout(function () { var m = UI.mw; if (m === M && m.run && m.run.lights) { clearLights(m); mwGo(m); } }, MWR.lights);
  };
  ['mw-pause', 'mw-spd', 'mw-next', 'mw-fin'].forEach(function (k) { var a0 = A[k]; A[k] = function (d) { var M = UI.mw; clearLights(M); if (k === 'mw-next' && M) M.sheet = null; return a0(d); }; });
})();
