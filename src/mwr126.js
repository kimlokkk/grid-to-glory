'use strict';
/* ===== 2.36.0 Race weekend: the live race on one screen (no scrolling on a phone).
   Layout (fixed to the viewport): top bar (lap, flag, play/speed, menu) · circuit map · a compact timing strip around your
   cars · one radio line · two driver cards side by side (position, gaps, tyre ring, fuel and battery, three tap-to-cycle
   modes, BOX with a tyre picker). The big calls (safety car, rain, worn tyres, team orders, a retirement) come up as a
   decision card over the map with the answers as buttons; the race waits. Everything else lives in a sheet (menu): the
   full order, the radio log, team orders, stops on/off, let the engineers finish. Dark pit-wall look with the team colour.
   Replaces vMwRace/mwPaint from mwk125 (same state, same actions; the new ones are mw-cyc, mw-pick, mw-cb, mw-sheet). ===== */
var MWR = { modes: [['push', 'Pace', ['Auto', 'Save', 'Std', 'Attack']], ['energyMode', 'ERS', ['Auto', 'Harv', 'Bal', 'Deploy']], ['fuelMode', 'Fuel', ['Auto', 'Lean', 'Std', 'Rich']]], lights: 2600, flash: 1600 };
function mwrSug(R, f) {
  if (R.wet > 0.7) return 'W'; if (R.wet > PW.wet) return 'I';
  if (f.plan && f.plan[0] && f.plan[0].comp && 'SMH'.indexOf(f.plan[0].comp) >= 0) return f.plan[0].comp;
  var left = R.L - f.lap; return left >= 24 ? 'H' : left >= 11 ? 'M' : 'S';
}
function mwrTy(k, h, sz) {
  sz = sz || 34; var c = COMP[k] ? COMP[k].col : '#888', r = sz / 2 - 3, C = 2 * Math.PI * r, v = Math.max(0, Math.min(1, h == null ? 1 : h));
  return '<svg class="mwr-ty" width="' + sz + '" height="' + sz + '" viewBox="0 0 ' + sz + ' ' + sz + '"><circle cx="' + sz / 2 + '" cy="' + sz / 2 + '" r="' + r + '" fill="#000" stroke="#2a2f3a" stroke-width="4"/>' +
    '<circle cx="' + sz / 2 + '" cy="' + sz / 2 + '" r="' + r + '" fill="none" stroke="' + c + '" stroke-width="4" stroke-dasharray="' + (C * v).toFixed(1) + ' ' + C.toFixed(1) + '" transform="rotate(-90 ' + sz / 2 + ' ' + sz / 2 + ')"/>' +
    '<text x="50%" y="50%" dy=".35em" text-anchor="middle" fill="' + c + '" style="font:800 ' + Math.round(sz * 0.38) + 'px var(--mono,monospace)">' + k + '</text></svg>';
}
function mwrInk(c) { var m = /^#?([0-9a-f]{6})$/i.exec(c || ''); if (!m) return '#fff'; var n = parseInt(m[1], 16), l = 0.299 * (n >> 16) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255); return l > 150 ? '#111' : '#fff'; }
function mwrCode(f) { return esc(f.d.code || lastName(f.d).slice(0, 3).toUpperCase()); }
function mwrCss() {
  return '<style>' +
    '.mwr{position:fixed;inset:0;z-index:50;display:flex;flex-direction:column;background:#0a0d13 repeating-linear-gradient(45deg,rgba(255,255,255,.018) 0 2px,transparent 2px 6px);color:#e8ebf2;font-size:13px;--acc:#f5c518;--tc:#f5c518;overflow:hidden;max-width:760px;margin:0 auto}' +
    '.mwr.sc{box-shadow:inset 0 0 0 4px #f5c518}.mwr.vsc{box-shadow:inset 0 0 0 4px #f5a524}.mwr.wet{box-shadow:inset 0 0 0 4px #3e8ef7}' +
    '.mwr button{font:inherit;color:inherit;cursor:pointer}.mwr .mono{font-family:var(--mono,monospace)}' +
    '.mwr-top{display:flex;align-items:center;gap:6px;padding:8px 10px;background:linear-gradient(180deg,#151a24,#0f131b);border-bottom:2px solid var(--tc)}' +
    '.mwr-lap{font:800 20px var(--mono,monospace);letter-spacing:-.5px;line-height:1}.mwr-lap small{font-size:12px;opacity:.55}' +
    '.mwr-flag{font:800 10px var(--mono,monospace);padding:3px 7px;border-radius:4px;background:#30a46c;color:#04140b;letter-spacing:.5px}.mwr-flag.sc{background:#f5c518;color:#1b1500}.mwr-flag.vsc{background:#f5a524;color:#1b1000}.mwr-flag.wet{background:#3e8ef7;color:#fff}.mwr-flag.fin{background:repeating-conic-gradient(#fff 0 25%,#111 0 50%) 0 0/8px 8px;color:transparent;width:30px}' +
    '.mwr-tb{border:1px solid #2c3444;background:#161c27;border-radius:8px;padding:6px 10px;font:800 12px var(--mono,monospace);min-width:38px}.mwr-tb.on{background:var(--acc);color:#111;border-color:var(--acc)}' +
    '.mwr-sp{flex:1}.mwr-map{position:relative;flex:1 1 auto;min-height:120px;display:flex;align-items:center;justify-content:center;padding:4px 6px 0}' +
    '.mwr-map svg.mw-map{width:100%;height:100%;max-height:100%;background:transparent}.mwr-map .road{fill:none;stroke:#252d3c;stroke-width:10;stroke-linejoin:round}.mwr-map .mid{fill:none;stroke:#3a4558;stroke-width:1;stroke-dasharray:4 6}' +
    '.mwr-map text{font:700 9px var(--mono,monospace);fill:#fff;text-anchor:middle}.mwr-map .lab rect{fill:#000;opacity:.8}' +
    '.mwr-strip{display:grid;grid-template-columns:1fr 1fr;gap:2px 8px;padding:4px 10px;background:#0f131b;border-top:1px solid #1d2330;border-bottom:1px solid #1d2330}' +
    '.mwr-row{display:flex;align-items:center;gap:5px;font:600 12px var(--mono,monospace);padding:2px 4px;border-radius:4px;white-space:nowrap;overflow:hidden}.mwr-row.me{background:rgba(245,197,24,.14)}.mwr-row .p{width:18px;opacity:.6;text-align:right}.mwr-row .tcl{flex:0 0 3px;width:3px;height:13px;border-radius:2px}.mwr-row .g{margin-left:auto;opacity:.75}.mwr-row .pit{color:#f5a524}' +
    '.mwr-radio{display:flex;gap:8px;align-items:center;padding:5px 10px;font-size:12px;background:#0c1016;border:0;width:100%;text-align:left;white-space:nowrap;overflow:hidden}.mwr-radio b{color:var(--acc);font:800 10px var(--mono,monospace)}.mwr-radio span{overflow:hidden;text-overflow:ellipsis}' +
    '.mwr-cards{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:8px 8px calc(8px + env(safe-area-inset-bottom))}' +
    '.mwr-card{background:linear-gradient(180deg,#171d29,#11161f);border:1px solid #232b3a;border-radius:12px;overflow:hidden;display:flex;flex-direction:column}' +
    '.mwr-ch{display:flex;align-items:center;gap:6px;padding:6px 8px;border-left:4px solid var(--c)}.mwr-pos{font:900 24px var(--mono,monospace);line-height:1;min-width:44px;padding:2px 4px;border-radius:5px;transition:background .3s}.mwr-pos.up{background:#30a46c;color:#04140b}.mwr-pos.dn{background:#e5484d;color:#fff}' +
    '.mwr-nm{font:800 13px var(--mono,monospace);line-height:1.1}.mwr-nm small{display:block;font:600 10px var(--mono,monospace);opacity:.6}' +
    '.mwr-gaps{display:flex;justify-content:space-between;padding:0 8px;font:600 11px var(--mono,monospace);opacity:.85}' +
    '.mwr-mid{display:flex;align-items:center;gap:8px;padding:6px 8px}.mwr-bars{flex:1;display:flex;flex-direction:column;gap:5px}.mwr-bar{font:600 10px var(--mono,monospace);opacity:.9}.mwr-bar div{height:5px;border-radius:3px;background:#262e3d;overflow:hidden;margin-top:2px}.mwr-bar i{display:block;height:100%}' +
    '.mwr-plan{padding:0 8px 4px;font-size:10.5px;opacity:.6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.mwr-ctl{display:flex;flex-direction:column;gap:5px;padding:0 8px 8px}.mwr-cy{display:flex;justify-content:space-between;align-items:center;border:1px solid #2c3444;background:#0e1219;border-radius:8px;padding:7px 8px;font:700 11px var(--mono,monospace)}.mwr-cy b{font-weight:800}.mwr-cy.v-1 b{opacity:.55}.mwr-cy.v0 b{color:#7cc4ff}.mwr-cy.v1 b{color:#e8ebf2}.mwr-cy.v2 b{color:#ff6b6b}' +
    '.mwr .mwr-box{border:0;border-radius:8px;padding:9px;font:900 13px var(--mono,monospace);letter-spacing:1px;background:var(--c);color:var(--ink,#fff)}.mwr .mwr-box.req{animation:mwrPulse .8s infinite alternate;background:#e5484d}' +
    '.mwr-tys{display:grid;grid-template-columns:repeat(3,1fr);gap:5px}.mwr-tys button{border:1px solid #2c3444;background:#0e1219;border-radius:8px;padding:3px 0;display:flex;justify-content:center}.mwr-tys .x{font:700 11px var(--mono,monospace);align-items:center}' +
    '.mwr-out{padding:18px 8px;text-align:center;font:800 14px var(--mono,monospace);opacity:.6}' +
    '.mwr-call{position:absolute;left:10px;right:10px;bottom:8px;background:rgba(17,21,30,.96);border:1px solid #e5484d;border-left:5px solid #e5484d;border-radius:12px;padding:10px;box-shadow:0 10px 30px rgba(0,0,0,.6);animation:mwrIn .25s ease-out}' +
    '.mwr-call.sc{border-color:#f5c518}.mwr-call.rain,.mwr-call.dry{border-color:#3e8ef7}.mwr-call h4{margin:0 0 2px;font:900 11px var(--mono,monospace);letter-spacing:1px;color:#ff6b6b}.mwr-call.sc h4{color:#f5c518}.mwr-call.rain h4,.mwr-call.dry h4{color:#7cc4ff}.mwr-call p{margin:0 0 8px;font-size:13px;font-weight:600}' +
    '.mwr-ans{display:flex;flex-wrap:wrap;gap:6px}.mwr-ans button{flex:1 1 auto;border:1px solid #2c3444;background:#1a2130;border-radius:8px;padding:8px 6px;font:800 11px var(--mono,monospace)}.mwr-ans button.pri{background:var(--acc);color:#111;border-color:var(--acc)}' +
    '.mwr-sheet{position:absolute;inset:0;z-index:5;background:rgba(5,7,10,.7);display:flex;align-items:flex-end}.mwr-sh{background:#121722;border-radius:16px 16px 0 0;width:100%;max-height:82%;overflow:auto;padding:12px;border-top:2px solid var(--tc)}.mwr-sh h4{margin:12px 0 6px;font:800 11px var(--mono,monospace);letter-spacing:1px;opacity:.6}.mwr-sh .mwr-ans button{flex:1}' +
    '.mwr-sh p{margin:3px 0;font-size:12.5px}.mwr-sh p.imp{font-weight:700}.mwr-full .mwr-row{padding:3px 4px}' +
    '.mwr-lights{position:absolute;inset:0;z-index:6;background:rgba(0,0,0,.82);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;pointer-events:none;animation:mwrOut .4s ease-in 2.2s forwards}' +
    '.mwr-lights .ls{display:flex;gap:10px;padding:10px 14px;background:#111;border-radius:10px;border:2px solid #222}.mwr-lights i{width:26px;height:26px;border-radius:50%;background:#2a0a0a;animation:mwrRed 1.9s steps(1) forwards}' +
    '.mwr-lights i:nth-child(1){animation-delay:0s}.mwr-lights i:nth-child(2){animation-delay:.35s}.mwr-lights i:nth-child(3){animation-delay:.7s}.mwr-lights i:nth-child(4){animation-delay:1.05s}.mwr-lights i:nth-child(5){animation-delay:1.4s}' +
    '.mwr-lights b{font:900 22px var(--mono,monospace);letter-spacing:3px;opacity:0;animation:mwrShow .3s 1.9s forwards}' +
    '.mwr-done{position:absolute;inset:0;z-index:4;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:rgba(5,7,10,.75)}.mwr-done .cf{width:120px;height:44px;background:repeating-conic-gradient(#fff 0 25%,#111 0 50%) 0 0/22px 22px;border-radius:6px}.mwr-done b{font:900 20px var(--mono,monospace);letter-spacing:2px}' +
    '@keyframes mwrRed{0%{background:#ff2a2a;box-shadow:0 0 14px #ff2a2a}100%{background:#2a0a0a;box-shadow:none}}@keyframes mwrShow{to{opacity:1}}@keyframes mwrOut{to{opacity:0}}@keyframes mwrIn{from{transform:translateY(20px);opacity:0}}@keyframes mwrPulse{to{background:#7a1f22}}' +
    '@media (orientation:landscape) and (max-height:560px){.mwr{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:auto auto auto minmax(0,1fr);max-width:none}.mwr-top{grid-column:1/-1}.mwr-map{grid-column:1;grid-row:2/5}.mwr-strip{grid-column:2;grid-row:2}.mwr-radio{grid-column:2;grid-row:3}.mwr-cards{grid-column:2;grid-row:4;overflow:auto;min-height:0}}' +
    '</style>';
}
function mwrGaps(R) { var ord = trackOrder(R), g = 0, out = []; ord.forEach(function (f, i) { if (i && !f.dnf) g += f.gA != null && f.gA < 90 ? f.gA : 0; out.push({ f: f, i: i, g: g }); }); return out; }
function mwrRow(R, x, mine) {
  var f = x.f; return '<div class="mwr-row' + (mine[f.di] ? ' me' : '') + '"><span class="p">' + (f.dnf ? '–' : x.i + 1) + '</span><span class="tcl" style="background:' + f.t.color + '"></span><span>' + mwrCode(f) + '</span>' + (f.hold > 0 && !f.dnf ? '<span class="pit">PIT</span>' : '') + '<span class="g">' + (f.dnf ? 'OUT' : x.i === 0 ? 'L' + Math.min(R.L, f.lap) : '+' + x.g.toFixed(1)) + '</span></div>';
}
function mwrStrip(S, M) {
  var R = M.R, all = mwrGaps(R), mine = {}, pick = {}; pwCars(R).forEach(function (f) { mine[f.di] = 1; });
  /* your cars first, then the leader, the car ahead of each of yours, the car behind, then the top of the order */
  var want = [], add = function (i) { if (i >= 0 && i < all.length && want.indexOf(i) < 0 && want.length < 6) want.push(i); }, my = [];
  all.forEach(function (x, i) { if (mine[x.f.di]) my.push(i); });
  my.forEach(add); add(0); my.forEach(function (i) { add(i - 1); }); my.forEach(function (i) { add(i + 1); }); for (var k = 1; k < all.length; k++) add(k);
  want.sort(function (a, b) { return a - b; }); var rows = want.map(function (i) { return all[i]; });
  var half = Math.ceil(rows.length / 2), cols = [rows.slice(0, half), rows.slice(half)], out = [];
  for (var r = 0; r < half; r++) { out.push(mwrRow(R, cols[0][r], mine)); out.push(cols[1][r] ? mwrRow(R, cols[1][r], mine) : '<div></div>'); }
  return out.join('');
}
function mwrStats(S, M, R, f) {
  if (f.dnf) return '<div class="mwr-ch" style="--c:' + f.t.color + '"><span class="mwr-pos">OUT</span><span class="mwr-nm">' + esc(lastName(f.d)) + '</span></div>';
  var pos = trackOrder(R).indexOf(f) + 1, now = Date.now(), fl = (M._fl = M._fl || {}), pp = (M._pp = M._pp || {});
  if (pp[f.di] != null && pp[f.di] !== pos) fl[f.di] = { d: pos < pp[f.di] ? 'up' : 'dn', t: now }; pp[f.di] = pos;
  var cls = fl[f.di] && now - fl[f.di].t < MWR.flash ? fl[f.di].d : '';
  var h = tyreHealth(f, R), fm = fuelMargin(R, f), age = Math.max(0, f.lap - Math.max(1, (f.lastPit || 0) + 1)), en = Math.max(0, Math.min(1, f.en || 0));
  var tc = h > 0.5 ? '#30a46c' : h > 0.25 ? '#f5a524' : '#e5484d', fc = fm < 0 ? '#e5484d' : fm < 0.5 ? '#f5a524' : '#30a46c';
  return '<div class="mwr-ch" style="--c:' + f.t.color + '"><span class="mwr-pos ' + cls + '">P' + pos + '</span><span class="mwr-nm">' + esc(lastName(f.d).toUpperCase()) + '<small>' + (f.fin ? 'FINISHED' : f.hold > 0 ? 'IN THE PIT' : f.pitReq ? 'BOXING THIS LAP' : esc(f.t.short || f.t.name)) + '</small></span></div>' +
    '<div class="mwr-gaps"><span>▲ ' + (pos === 1 ? 'LEAD' : f.gA < 90 ? f.gA.toFixed(1) : '—') + '</span><span>▼ ' + (f.gB < 90 ? f.gB.toFixed(1) : '—') + '</span></div>' +
    '<div class="mwr-mid">' + mwrTy(f.comp, h, 40) + '<div class="mwr-bars"><div class="mwr-bar">TYRE ' + Math.round(h * 100) + '% · ' + age + 'L<div><i style="width:' + Math.round(h * 100) + '%;background:' + tc + '"></i></div></div>' +
    '<div class="mwr-bar">FUEL ' + (fm >= 0 ? '+' : '') + fm.toFixed(1) + '<div><i style="width:' + Math.round(Math.max(0.06, Math.min(1, 0.5 + fm / 3)) * 100) + '%;background:' + fc + '"></i></div></div>' +
    '<div class="mwr-bar">ERS ' + Math.round(en * 100) + '%' + (f.engT != null && f.engT > 0.8 ? ' · <span style="color:#e5484d">HOT</span>' : '') + '<div><i style="width:' + Math.round(en * 100) + '%;background:#b07cff"></i></div></div></div></div>' +
    '<div class="mwr-plan">' + (f.pitReq ? 'Box for ' + (COMP[f.pitReq] ? COMP[f.pitReq].n.toLowerCase() : f.pitReq) + 's' : f.plan && f.plan.length ? 'Plan: L' + f.plan[0].lap + ' → ' + (COMP[f.plan[0].comp] ? COMP[f.plan[0].comp].n : f.plan[0].comp) : 'No stop planned') + '</div>';
}
function mwrCtl(S, M, R, f) {
  if (f.dnf || f.fin) return '';
  var b = f.bot || {};
  if (M.pick === f.di) return '<div class="mwr-ctl"><div class="mwr-tys">' + MW.ty.map(function (k) { return '<button data-act="mw-box" data-v="' + f.di + '|' + k + '" aria-label="Box for ' + COMP[k].n + '">' + mwrTy(k, 1, 34) + '</button>'; }).join('') + '<button class="x" data-act="mw-pick" data-v="-1">✕</button></div></div>';
  return '<div class="mwr-ctl">' + MWR.modes.map(function (m) { var v = b[m[0]] == null ? -1 : b[m[0]]; return '<button class="mwr-cy v' + v + '" data-act="mw-cyc" data-v="' + f.di + '|' + m[0] + '"><span>' + m[1] + '</span><b>' + m[2][v + 1] + ' ▸</b></button>'; }).join('') +
    (f.pitReq ? '<button class="mwr-box req" data-act="mw-stay" data-v="' + f.di + '">BOX ' + f.pitReq + ' · CANCEL</button>' : '<button class="mwr-box" data-act="mw-pick" data-v="' + f.di + '">BOX</button>') + '</div>';
}
function mwrSig(M, R, f) { var b = f.bot || {}; return [f.dnf ? 1 : 0, f.fin ? 1 : 0, b.push, b.fuelMode, b.energyMode, f.pitReq || '', M.pick === f.di ? 1 : 0].join('|'); }
function mwrCall(S, M) {
  var c = M.call, R = M.R; if (!c || R.done) return '';
  var cars = pwCars(R).filter(pwLive), btn = function (v, t, pri) { return '<button class="' + (pri ? 'pri' : '') + '" data-act="mw-cb" data-v="' + v + '">' + t + '</button>'; }, a = [], head = 'RADIO';
  if (c.k === 'sc') { head = R.sc === 'VSC' ? 'VIRTUAL SAFETY CAR' : 'SAFETY CAR'; if (cars.length === 2) a.push(btn('both', 'Box both', 1)); cars.forEach(function (f) { a.push(btn('one|' + f.di, 'Box ' + mwrCode(f) + ' (' + mwrSug(R, f) + ')', cars.length === 1)); }); a.push(btn('stay', 'Stay out')); }
  else if (c.k === 'rain' || c.k === 'dry') { head = c.k === 'rain' ? 'RAIN' : 'TRACK DRYING'; a.push(btn('both', c.k === 'rain' ? 'Inters, both' : 'Slicks, both', 1)); cars.forEach(function (f) { a.push(btn('one|' + f.di, mwrCode(f) + ' only')); }); a.push(btn('stay', 'Wait')); }
  else if (c.k === 'tyre') { head = 'TYRES'; var f = cars.filter(function (x) { return c.t.indexOf(lastName(x.d)) === 0; })[0]; if (f) a.push(btn('one|' + f.di, 'Box ' + mwrCode(f) + ' (' + mwrSug(R, f) + ')', 1)); a.push(btn('stay', 'Stay out')); }
  else if (c.k === 'mates') { head = 'TEAM ORDERS'; a.push(btn('to|free', 'Let them race', R.pw.to === 'free' || R.pw.to === 'auto')); a.push(btn('to|hold', 'Hold')); a.push(btn('to|swap', 'Swap')); }
  else { head = c.k === 'dnf' ? 'RETIREMENT' : 'RADIO'; a.push(btn('ok', 'Copy', 1)); }
  return '<div class="mwr-call ' + c.k + '"><h4>' + head + '</h4><p>' + esc(c.t) + '</p><div class="mwr-ans">' + a.join('') + '</div></div>';
}
function mwrSheet(S, M) {
  var R = M.R, mine = {}; pwCars(R).forEach(function (f) { mine[f.di] = 1; });
  var two = pwCars(R).filter(pwLive).length === 2, run = M.run || {};
  return '<div class="mwr-sheet" data-act="mw-sheet" data-v=""><div class="mwr-sh" data-act="mw-noop">' +
    '<div class="mwr-ans"><button data-act="mw-sheet" data-v="">✕ Close</button></div>' +
    '<h4>TEAM ORDERS</h4>' + (two ? '<div class="mwr-ans">' + [['free', 'Let them race'], ['hold', 'Hold position'], ['swap', 'Swap them']].map(function (x) { return '<button class="' + (R.pw.to === x[0] ? 'pri' : '') + '" data-act="mw-to" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' + (M.toMsg ? '<p class="dim">' + esc(M.toMsg) + '</p>' : '') : '<p class="dim">Only one car running.</p>') +
    '<h4>RACE</h4><div class="mwr-ans"><button class="' + (M.auto ? 'pri' : '') + '" data-act="mw-auto">Stop for calls: ' + (M.auto ? 'on' : 'off') + '</button><button data-act="mw-next">Skip to next call ⏭</button><button data-act="mw-fin">Engineers finish it</button></div>' +
    '<h4>RADIO</h4>' + (M.radio.slice(-12).reverse().map(function (x) { return '<p class="' + (x.imp ? 'imp' : '') + '"><span class="mono" style="opacity:.5">L' + x.lap + '</span> ' + esc(x.t) + '</p>'; }).join('') || '<p>Quiet so far.</p>') +
    '<h4>RUNNING ORDER</h4><div class="mwr-full">' + mwrGaps(R).map(function (x) { return mwrRow(R, x, mine); }).join('') + '</div>' +
    '</div></div>';
}
vMwRace = function (S, M) {
  var R = M.R, t = S.teams[M.team], cars = pwCars(R);
  var h = mwrCss() + '<div class="mwr" id="mwr" style="--tc:' + t.color + '">' +
    '<div class="mwr-top"><div class="mwr-lap" id="mw-lap"></div><span class="mwr-flag" id="mwr-flag">GREEN</span><span class="mwr-sp"></span><span id="mw-spd" style="display:flex;gap:6px"></span><button class="mwr-tb" data-act="mw-sheet" data-v="menu" aria-label="Menu">☰</button></div>' +
    '<div class="mwr-map">' + mwMapSVG(R) + '<div id="mw-callbox"></div><div id="mwr-ov"></div></div>' +
    '<div class="mwr-strip" id="mw-tower" data-act="mw-sheet" data-v="menu"></div>' +
    '<button class="mwr-radio" data-act="mw-sheet" data-v="menu"><b>RADIO</b><span id="mw-radio"></span></button>' +
    '<div class="mwr-cards">' + cars.map(function (f, i) { return '<div class="mwr-card" style="--c:' + f.t.color + ';--ink:' + mwrInk(f.t.color) + '"><div id="mw-st' + i + '"></div><div id="mw-ct' + i + '"></div></div>'; }).join('') + '</div>' +
    '<div id="mwr-sheet"></div>' + (M.run && M.run.lights ? '<div class="mwr-lights"><div class="ls"><i></i><i></i><i></i><i></i><i></i></div><b>LIGHTS OUT</b></div>' : '') + '</div>';
  return h;
};
mwPaint = function (S, M, full) {
  var R = M.R, now = Date.now(), el = function (id) { return document.getElementById(id); };
  if (!el('mw-lap')) return;
  el('mw-lap').innerHTML = (R.done ? 'L' + R.L : 'L' + Math.min(R.L, Math.max(1, R.lap))) + '<small>/' + R.L + '</small>';
  var fk = R.done ? 'fin' : R.sc === 'SC' ? 'sc' : R.sc ? 'vsc' : R.wet > PW.wet ? 'wet' : '', fl = el('mwr-flag');
  if (fl._k !== fk) { fl._k = fk; fl.className = 'mwr-flag ' + fk; fl.textContent = fk === 'sc' ? 'SC' : fk === 'vsc' ? 'VSC' : fk === 'wet' ? 'WET' : fk === 'fin' ? '' : 'GREEN'; el('mwr').className = 'mwr ' + (fk === 'fin' ? '' : fk); }
  var run = M.run || {}, sp = (run.pause ? 'p' : run.spd) + '|' + R.done;
  if (full || M._sp !== sp) { M._sp = sp; var si = MW.spd.map(function (x) { return x[1]; }).indexOf(run.spd), nx = MW.spd[(si + 1) % MW.spd.length];
    el('mw-spd').innerHTML = R.done ? '' : '<button class="mwr-tb ' + (run.pause ? 'on' : '') + '" data-act="mw-pause">' + (run.pause ? '▶' : '❚❚') + '</button><button class="mwr-tb" data-act="mw-spd" data-v="' + nx[1] + '">' + (MW.spd[si] ? MW.spd[si][0] : '1x') + '</button>'; }
  var cb = mwrCall(S, M); if (full || M._cb !== cb) { M._cb = cb; el('mw-callbox').innerHTML = cb; }
  var ov = R.done && M.step === 'race' ? '<div class="mwr-done"><div class="cf"></div><b>CHEQUERED FLAG</b><div class="mwr-ans" style="width:70%"><button class="pri" data-act="mw-res">See the result</button></div></div>' : '';
  if (full || M._ov !== ov) { M._ov = ov; el('mwr-ov').innerHTML = ov; }
  var sh = M.sheet ? mwrSheet(S, M) : ''; if (full || M._sh !== (M.sheet || '') + M.radio.length + R.pw.to + M.auto + (M.toMsg || '')) { M._sh = (M.sheet || '') + M.radio.length + R.pw.to + M.auto + (M.toMsg || ''); el('mwr-sheet').innerHTML = sh; }
  if (!full && now - (M._pt || 0) < 250) return; M._pt = now;
  pwCars(R).forEach(function (f, i) { var a = el('mw-st' + i), b = el('mw-ct' + i); if (a) a.innerHTML = mwrStats(S, M, R, f); var sg = mwrSig(M, R, f); if (b && (full || b._sg !== sg)) { b._sg = sg; b.innerHTML = mwrCtl(S, M, R, f); } });
  var last = M.radio[M.radio.length - 1]; el('mw-radio').textContent = last ? 'L' + last.lap + ' ' + last.t : 'Quiet so far.';
  el('mw-tower').innerHTML = mwrStrip(S, M);
};
(function () {
  if (typeof A === 'undefined') return;
  var live = function (f) { return function (d) { var M = UI.mw; if (!M || !M.R) return; f(M, d); mwPaint(S, M, true); }; };
  var car = function (M, di) { return M.R.cars.filter(function (x) { return x.di === +di; })[0]; };
  var resume = function (M) { M.call = null; if (M.run && !M.R.done && M.run.pause && !M.run.lights) mwGo(M); };
  A['mw-cyc'] = live(function (M, d) { var p = String(d.v).split('|'), f = car(M, p[0]); if (!f) return; var cur = f.bot && f.bot[p[1]] != null ? f.bot[p[1]] : -1, nx = cur >= 2 ? -1 : cur + 1; pwSet(M.R, f, p[1], nx); });
  A['mw-noop'] = function () { };
  A['mw-pick'] = live(function (M, d) { M.pick = +d.v >= 0 ? +d.v : null; });
  A['mw-sheet'] = live(function (M, d) { M.sheet = d.v || null; });
  var box0 = A['mw-box'], stay0 = A['mw-stay'];
  A['mw-box'] = function (d) { var M = UI.mw; if (M) M.pick = null; box0(d); };
  A['mw-stay'] = function (d) { stay0(d); };
  A['mw-cb'] = live(function (M, d) {
    var p = String(d.v).split('|'), R = M.R, cars = pwCars(R).filter(pwLive), boxIt = function (f) { var k = mwrSug(R, f); if (pwBox(R, f, k)) mwSay(M, lastName(f.d) + ', box box, ' + COMP[k].n.toLowerCase() + 's.', 0, 'pit'); };
    if (p[0] === 'both') cars.forEach(boxIt); else if (p[0] === 'one') { var f = car(M, p[1]); if (f) boxIt(f); }
    else if (p[0] === 'stay') cars.forEach(function (f) { if (f.pitReq) pwStay(R, f); });
    else if (p[0] === 'to') { var r = pwOrder(S, R, p[1]); M.toMsg = r === 'refused' ? 'He will not move over: the senior man, ahead in the championship.' : r === false ? 'Not possible now.' : ''; if (r === true && p[1] === 'swap') mwSay(M, 'Team order: swap. Done.', 1, ''); }
    resume(M);
  });
  /* lights: the race waits for the five reds, unless you act first */
  var go0 = A['mw-go'];
  A['mw-go'] = function () {
    var M = UI.mw; if (!M || !M.R) return; M.step = 'race'; M.run = { spd: 2, acc: 0, last: 0, pause: true, lights: true }; mwSay(M, 'Lights out!', 1, ''); render();
    setTimeout(function () { var m = UI.mw; if (m === M && m.run && m.run.lights) { m.run.lights = false; var o = document.querySelector('.mwr-lights'); if (o) o.remove(); mwGo(m); } }, MWR.lights);
  };
  ['mw-pause', 'mw-spd', 'mw-next', 'mw-fin'].forEach(function (k) { var a0 = A[k]; A[k] = function (d) { var M = UI.mw; if (M && M.run && M.run.lights) { M.run.lights = false; var o = document.querySelector('.mwr-lights'); if (o) o.remove(); } if (k === 'mw-next' && M) M.sheet = null; return a0(d); }; });
})();
