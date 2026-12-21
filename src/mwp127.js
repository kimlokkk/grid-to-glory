'use strict';
/* ===== 2.36.0 Race weekend: the pit wall sheet (the ☰ menu in the live race), in four tabs like the driver race.
   Strategy  per car: the stint timeline (past stints, the current one, the plan to the flag, the lap now), tyre life left
             at the current wear rate, the next stop (one lap earlier / later, cycle the tyre), and box now on any tyre.
   Orders    your two cars face to face with the gap between them, the three orders explained, and race control
             (stop for calls, skip to the next call, let the engineers finish).
   Timing    the full order in the driver race's tower (gap or interval).
   Radio     the whole radio log in the driver race's radio log look.
   Stints are recorded as the race runs (a wrapper on mwTick), so the timeline shows what each car actually ran. ===== */
var MWP = { tabs: [['strat', 'Strategy'], ['ord', 'Orders'], ['tim', 'Timing'], ['rad', 'Radio']], cliff: 0.25 };
function mwpCss() {
  return '<style>' +
    '.mwp .mwr-sh{padding:12px 12px 18px;display:flex;flex-direction:column;gap:10px}.mwp-hd{display:flex;align-items:center;justify-content:space-between;gap:8px}.mwp-hd .lapno{font-size:22px}.mwp-hd small{display:block;font:700 9px var(--disp);letter-spacing:.16em;color:var(--dim);margin-bottom:2px}' +
    '.mwp .rtabs{grid-template-columns:repeat(4,1fr)}.mwp .rtabs button{padding:8px 0;font-size:11px}.mwp .rtabs button.on{background:#0d1120;color:#ffd24a}' +
    '.mwp-card{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:10px 12px;position:relative;overflow:hidden}.mwp-card.tc::before{content:"";position:absolute;left:0;top:0;bottom:0;width:5px;background:var(--c)}.mwp-card.tc{padding-left:15px}' +
    '.mwp-lb{font:700 9px var(--disp);letter-spacing:.16em;color:var(--dim);text-transform:uppercase;margin:0 0 6px}' +
    '.mwp-dr{display:flex;align-items:center;gap:10px}.mwp-dr .nm{font:italic 700 17px/1 var(--disp);color:var(--ink)}.mwp-dr .nm small{display:block;font:700 9px var(--disp);letter-spacing:.12em;color:var(--dim);font-style:normal;margin-top:3px}.mwp-dr .ps{margin-left:auto;font:italic 700 26px/1 var(--disp);color:var(--ink)}' +
    '.mwp-tl{position:relative;height:22px;margin:12px 0 4px;border-radius:6px;background:var(--panel2);overflow:hidden;display:flex}.mwp-tl i{height:100%;display:flex;align-items:center;justify-content:center;font:800 9px var(--mono);color:#0d1120;border-right:2px solid var(--panel)}.mwp-tl i.past{opacity:.45}.mwp-tl i.plan{background-image:repeating-linear-gradient(45deg,#ffffff70 0 3px,transparent 3px 7px)}' +
    '.mwp-tl b{position:absolute;top:-2px;bottom:-2px;width:3px;margin-left:-1px;background:#0d1120;border-radius:2px;box-shadow:0 0 0 2px #fff}.mwp-sc{display:flex;justify-content:space-between;font:600 9.5px var(--mono);color:var(--dim)}' +
    '.mwp-kv{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px}.mwp-kv div{background:var(--panel2);border-radius:9px;padding:7px 8px}.mwp-kv small{display:block;font:700 8.5px var(--disp);letter-spacing:.14em;color:var(--dim)}.mwp-kv b{font:italic 700 16px var(--disp);color:var(--ink)}.mwp-kv b.bad{color:#e2342b}.mwp-kv b.ok{color:#30a46c}' +
    '.mwp-row{display:flex;align-items:center;gap:6px;margin-top:8px;flex-wrap:wrap}.mwp-row > span{font:700 9px var(--disp);letter-spacing:.14em;color:var(--dim);width:64px}.mwp-row .btn.sm{min-height:34px;padding:7px 10px;font-size:11px}.mwp-tyb{border:1px solid var(--line2);background:var(--panel2);border-radius:9px;padding:2px 4px;cursor:pointer;display:flex}' +
    '.mwp-vs{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:8px;text-align:center}.mwp-vs .d{border-radius:12px;padding:10px 6px;background:var(--panel2);border-top:4px solid var(--c)}.mwp-vs .d b{display:block;font:italic 700 26px/1 var(--disp);color:var(--ink)}.mwp-vs .d span{font:italic 700 13px var(--disp);color:var(--ink)}.mwp-vs .d small{display:block;font:600 10px var(--mono);color:var(--dim);margin-top:3px}' +
    '.mwp-vs .g{font:800 14px var(--mono);color:var(--ink)}.mwp-vs .g small{display:block;font:700 8.5px var(--disp);letter-spacing:.14em;color:var(--dim)}' +
    '.mwp-opt{display:flex;flex-direction:column;gap:6px;margin-top:10px}.mwp-o{display:flex;align-items:center;gap:10px;text-align:left;border:1px solid var(--line2);background:var(--panel);border-radius:12px;padding:10px 12px;cursor:pointer;color:var(--fg)}.mwp-o b{display:block;font:italic 700 14px var(--disp);text-transform:uppercase;letter-spacing:.04em;color:var(--ink)}.mwp-o small{font-size:12px;color:var(--dim)}.mwp-o i{margin-left:auto;width:18px;height:18px;border-radius:50%;border:2px solid var(--line2);flex:none}' +
    '.mwp-o.on{border-color:#0d1120;box-shadow:0 0 0 1px #0d1120}.mwp-o.on i{border-color:#0d1120;background:radial-gradient(circle,#ffd24a 0 45%,transparent 50%),#0d1120}' +
    '.mwp-msg{margin:8px 0 0;font-size:12px;color:#e2342b}.mwp-sw{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 0;border-bottom:1px solid var(--line)}.mwp-sw:last-child{border-bottom:0}.mwp-sw b{font:italic 700 13px var(--disp);text-transform:uppercase;color:var(--ink)}.mwp-sw small{display:block;font-size:11.5px;color:var(--dim)}' +
    '.mwp-tg{width:44px;height:26px;border-radius:13px;background:var(--line2);border:0;position:relative;cursor:pointer;flex:none}.mwp-tg::after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 1px 3px #0003;transition:left .15s}.mwp-tg.on{background:#30a46c}.mwp-tg.on::after{left:21px}' +
    '.mwp .tower{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:4px 6px}.mwp .tr{grid-template-columns:22px 42px minmax(0,1fr) 60px 46px 26px;gap:4px}.mwp .tr.head span{white-space:nowrap}.mwp .tr .ty{display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;border-radius:50%;border:2px solid;font:800 9px var(--mono);background:#0e1322}.mwp .tr > span:last-child{text-align:center}' +
    '.mwp .frlog{max-height:none}.mwp .fr-row{grid-template-columns:34px minmax(0,1fr)}' +
    '</style>';
}
/* ---------- stints, recorded as the race runs ---------- */
function mwpStint(M) {
  var R = M.R; if (!R) return; var st = (M.stints = M.stints || {});
  pwCars(R).forEach(function (f) { var a = st[f.di] || (st[f.di] = [{ c: f.comp, from: 0 }]); if (f.stops > a.length - 1 || a[a.length - 1].c !== f.comp) a.push({ c: f.comp, from: Math.max(0, f.lastPit) }); });
}
(function () { if (typeof mwTick !== 'function') return; var t0 = mwTick; mwTick = function (S, M) { var r = t0.apply(this, arguments); try { mwpStint(M); } catch (e) { } return r; }; })();
/* tyre life left at the current wear rate (laps until the tyre is at the cliff) */
function mwpLife(R, f) {
  var h = tyreHealth(f, R), age = Math.max(1, f.lap - Math.max(0, f.lastPit || 0)); if (f.lap < 1) return null;
  var rate = (1 - h) / age; if (rate <= 0.001) return 99; return Math.max(0, Math.floor((h - MWP.cliff) / rate));
}
function mwpTimeline(M, R, f) {
  mwpStint(M); var L = R.L, st = (M.stints && M.stints[f.di]) || [{ c: f.comp, from: 0 }], segs = [], now = Math.min(L, Math.max(0, f.fin ? L : f.lap)), i;
  for (i = 0; i < st.length; i++) { var to = i + 1 < st.length ? st[i + 1].from : now; segs.push({ c: st[i].c, a: st[i].from, b: to, k: i + 1 < st.length ? 'past' : 'cur' }); }
  var last = segs[segs.length - 1], plan = (f.plan || []).filter(function (p) { return p.lap > now; }).slice().sort(function (a, b) { return a.lap - b.lap; }), from = now, comp = f.pitReq || last.c;
  if (f.pitReq) { last.b = now; segs.push({ c: f.pitReq, a: now, b: plan[0] ? plan[0].lap : L, k: 'plan' }); from = plan[0] ? plan[0].lap : L; plan.forEach(function (p, j) { segs.push({ c: p.comp, a: p.lap, b: plan[j + 1] ? plan[j + 1].lap : L, k: 'plan' }); }); }
  else { last.b = plan[0] ? plan[0].lap : L; plan.forEach(function (p, j) { segs.push({ c: p.comp, a: p.lap, b: plan[j + 1] ? plan[j + 1].lap : L, k: 'plan' }); }); }
  var bar = segs.filter(function (s) { return s.b > s.a; }).map(function (s) { var col = COMP[s.c] ? COMP[s.c].col : '#999'; return '<i class="' + s.k + '" style="width:' + ((s.b - s.a) / L * 100).toFixed(2) + '%;background-color:' + col + '">' + ((s.b - s.a) / L > 0.07 ? s.c : '') + '</i>'; }).join('');
  return '<div class="mwp-tl">' + bar + '<b style="left:' + (now / L * 100).toFixed(2) + '%"></b></div><div class="mwp-sc"><span>L1</span><span>' + segs.slice(1).filter(function (s) { return s.a > 0 && s.a < L; }).map(function (s) { return (s.k === 'plan' ? '▸L' : 'L') + s.a; }).join(' · ') + '</span><span>L' + L + '</span></div>';
}
function mwpStrat(S, M) {
  var R = M.R;
  var cars = pwCars(R), order = trackOrder(R), focus = M.pwFocus && cars[M.pwFocus] ? M.pwFocus : 0;
  var compare = '<div class="pw-plots">' + cars.map(function (f, i) {
    var pos = f.dnf ? 'OUT' : 'P' + (order.indexOf(f) + 1);
    return '<button data-act="pw-focus" data-v="' + i + '" aria-pressed="' + (i === focus) + '">' +
      '<span class="pw-id">' + helmetSVG(f.d, 32, false) + '<strong>' + esc(lastName(f.d)) + '</strong><b>' + pos + '</b></span>' +
      '<div class="pw-track">' + mwpTimeline(M, R, f) + '</div></button>';
  }).join('') + '</div>';
  return compare + cars.filter(function (f, i) { return i === focus; }).map(function (f) {
    var pos = order.indexOf(f) + 1, h = tyreHealth(f, R), life = mwpLife(R, f), age = Math.max(0, f.lap - Math.max(0, f.lastPit || 0)), nx = (f.plan || []).filter(function (p) { return p.lap > f.lap; })[0], left = R.L - f.lap;
    var head = '<div class="mwp-dr">' + mwrTy(f.comp, h, 40) + '<span class="nm">' + esc(lastName(f.d).toUpperCase()) + '<small>' + (f.dnf ? 'RETIRED' : f.fin ? 'FINISHED' : 'STINT ' + (f.stops + 1) + ' · ' + (COMP[f.comp] ? COMP[f.comp].n.toUpperCase() : f.comp) + ' · ' + age + (age === 1 ? ' LAP' : ' LAPS')) + '</small></span><span class="ps">' + (f.dnf ? 'OUT' : 'P' + pos) + '</span></div>';
    if (f.dnf || f.fin) return '<div class="mwp-card tc" style="--c:' + f.t.color + '">' + head + '</div>';
    var lifeTxt = life == null ? '—' : life >= 99 ? 'Fresh' : life + ' laps', lifeCls = life != null && life < left && (!nx || life < nx.lap - f.lap) ? 'bad' : 'ok';
    var kv = '<div class="mwp-kv"><div><small>TYRE</small><b>' + Math.round(h * 100) + '%</b></div><div><small>LIFE LEFT</small><b class="' + lifeCls + '">' + lifeTxt + '</b></div><div><small>NEXT STOP</small><b>' + (f.pitReq ? 'This lap' : nx ? 'L' + nx.lap : 'None') + '</b></div></div>';
    var ctl = nx && !f.pitReq ? '<div class="mwp-row"><span>NEXT STOP</span><button class="btn sm" data-act="mw-plap" data-v="' + f.di + '|-1">◀ Earlier</button><button class="btn sm" data-act="mw-plap" data-v="' + f.di + '|1">Later ▶</button><button class="mwp-tyb" data-act="mw-pcomp" data-v="' + f.di + '" aria-label="Change the tyre for the next stop">' + mwrTy(nx.comp, 1, 30) + '</button></div>' : '';
    var box = '<div class="mwp-row pw-box"><span>BOX NOW</span>' + (f.pitReq ? '<button class="btn sm" data-act="mw-stay" data-v="' + f.di + '">Cancel the stop (' + f.pitReq + ')</button>' : MW.ty.map(function (k) { return '<button class="mwp-tyb" data-act="mw-box"' + (k === mwrSug(R, f) ? ' data-suggested="true"' : '') + ' data-v="' + f.di + '|' + k + '" aria-label="Box for ' + COMP[k].n + '">' + mwrTy(k, 1, 30) + '</button>'; }).join('')) + '</div>';
    return '<div class="mwp-card tc" style="--c:' + f.t.color + '">' + head + kv + ctl + box + '</div>';
  }).join('');
}
function mwpOrders(S, M) {
  var R = M.R, cars = pwCars(R), live = cars.filter(pwLive), h = '';
  if (live.length === 2) {
    var o = trackOrder(R), a = o.indexOf(live[0]) < o.indexOf(live[1]) ? live[0] : live[1], b = a === live[0] ? live[1] : live[0], gap = Math.abs((a.s - b.s) * (a.pA || R.c.base || 90));
    var d = function (f) { return '<div class="d" style="--c:' + f.t.color + '">' + helmetSVG(f.d, 40, false) + '<b>P' + (o.indexOf(f) + 1) + '</b><span>' + esc(lastName(f.d).toUpperCase()) + '</span><small>' + f.comp + ' · ' + Math.round(tyreHealth(f, R) * 100) + '%</small></div>'; };
    var to = R.pw.to === 'auto' ? 'free' : R.pw.to, opts = [['free', 'Let them race', 'Both drivers are free to fight. Risk of contact when they are close.'], ['hold', 'Hold position', 'No passing between them. Saves the tyres and the car.'], ['swap', 'Swap them', lastName(a.d) + ' lets ' + lastName(b.d) + ' through. They must be nose to tail.']];
    h += '<div class="mwp-card"><div class="mwp-vs">' + d(a) + '<div class="g">' + (gap < 60 ? gap.toFixed(1) + 's' : '1 lap+') + '<small>GAP</small></div>' + d(b) + '</div>' +
      '<div class="mwp-opt">' + opts.map(function (x, i) {
        return '<button class="mwp-o' + (to === x[0] ? ' on' : '') + '" aria-pressed="' + (to === x[0]) + '" data-act="mw-to" data-v="' + x[0] + '"><strong>' + ['⇈','≡','⇄'][i] + '</strong><b>' + ['Race','Hold','Swap'][i] + '</b></button>';
      }).join('') + '</div><p class="pw-order">' + esc((opts.filter(function (x) { return to === x[0]; })[0] || opts[0])[2]) + '</p>' + (M.toMsg ? '<p class="mwp-msg">' + esc(M.toMsg) + '</p>' : '') + '</div>';
  } else h += '<div class="mwp-card"><p class="mwp-lb">Your drivers</p><p class="dim" style="margin:0">Only one car running: no team orders.</p></div>';
  h += '<div class="mwp-card"><p class="mwp-lb">Race control</p>' +
    '<div class="mwp-sw"><span><b>Stop for calls</b><small>The race waits for you on a safety car, rain, worn tyres, team orders, a retirement.</small></span><button class="mwp-tg' + (M.auto ? ' on' : '') + '" data-act="mw-auto" aria-label="Stop for calls" aria-pressed="' + !!M.auto + '"></button></div>' +
    '<div class="mwp-sw"><span><b>Skip to the next call</b><small>Run the race at full speed until something needs you.</small></span><button class="btn sm" data-act="mw-next">Skip ⏭</button></div>' +
    '<div class="mwp-sw"><span><b>Engineers finish it</b><small>They run both cars to the flag with your plan.</small></span><button class="btn sm" data-act="mw-fin">Finish</button></div></div>';
  return h;
}
function mwpTiming(S, M) {
  var R = M.R, o = trackOrder(R), mine = {}, int = M.tw === 'int'; pwCars(R).forEach(function (f) { mine[f.di] = 1; });
  return '<div class="row sp" style="gap:6px"><span class="mwp-lb" style="margin:0">Running order</span><span style="display:flex;gap:6px"><button class="btn sm' + (!int ? ' pri' : '') + '" data-act="mw-tw" data-v="gap">Gap</button><button class="btn sm' + (int ? ' pri' : '') + '" data-act="mw-tw" data-v="int">Interval</button></span></div>' +
    '<div class="tower"><div class="tr head"><span>P</span><span>Code</span><span>Driver</span><span class="g">' + (int ? 'Int' : 'Gap') + '</span><span>Tyre</span><span>Pit</span></div>' + o.map(function (f, i) {
      var v = i === 0 ? (f.fin ? 'Wins' : 'Leader') : typeof gapTxt === 'function' ? gapTxt(R, f, int ? o[i - 1] : o[0]) : '', col = COMP[f.comp] ? COMP[f.comp].col : '#999', age = Math.max(0, f.lap - Math.max(0, f.lastPit || 0));
      return '<div class="tr' + (mine[f.di] ? ' me' : '') + (f.dnf ? ' out' : '') + '"><span>' + (f.dnf ? '–' : i + 1) + '</span><span class="c" style="--tc:' + f.t.color + '">' + teamLogoT(f.t, 20) + '<b>' + mwrCode(f) + '</b></span><span class="dim nm">' + esc(lastName(f.d)) + (f.hold > 0 && !f.fin && !f.dnf ? ' <b style="color:#d97706">PIT</b>' : '') + (mwrFL(R) === f.di ? ' <b style="color:#8b5cf6">FL</b>' : '') + '</span><span class="g">' + v + '</span><span><span class="ty" style="border-color:' + col + ';color:' + col + '">' + f.comp + '</span> <small class="dim mono">' + age + '</small></span><span class="mono">' + f.stops + '</span></div>';
    }).join('') + '</div>';
}
function mwpRadio(S, M) {
  var R = M.R, cols = {}; pwCars(R).forEach(function (f) { cols[lastName(f.d)] = f.t.color; });
  var l = M.radio.slice().reverse(); if (!l.length) return '<div class="frlog"><div class="fr-row"><span class="fr-l">L1</span><span>Quiet so far.</span></div></div>';
  return '<div class="frlog">' + l.map(function (x) { var who = '', col = '#ffffff40'; Object.keys(cols).forEach(function (n) { if (!who && x.t.indexOf(n) >= 0) { who = n; col = cols[n]; } }); if (x.k === 'call') col = '#ff5a4f'; else if (x.k === 'pit') col = '#ffd24a';
    var k = x.imp || x.k ? '' : ' k-i'; return '<div class="fr-row' + k + '" style="--rc:' + col + '"><span class="fr-l">L' + x.lap + '</span><div><small>' + (x.k === 'call' ? 'CALL' : x.k === 'pit' ? 'PIT' : who ? who.toUpperCase() : 'INFO') + '</small>' + esc(x.t) + '</div></div>'; }).join('') + '</div>';
}
mwrSheet = function (S, M) {
  var R = M.R, tab = M.shTab || 'strat', body = tab === 'ord' ? mwpOrders(S, M) : tab === 'tim' ? mwpTiming(S, M) : tab === 'rad' ? mwpRadio(S, M) : mwpStrat(S, M);
  return mwpCss() + '<div class="mwr-sheet mwp" data-act="mw-sheet" data-v=""><div class="mwr-sh" role="dialog" aria-label="Pit wall" data-act="mw-noop">' +
    '<div class="mwp-hd"><div><small>PIT WALL · ' + esc(M.c.name.toUpperCase()) + '</small><span class="lapno">LAP ' + Math.min(R.L, Math.max(1, R.lap)) + ' <small style="display:inline;font-size:14px">/ ' + R.L + '</small></span></div><button class="btn sm" data-act="mw-sheet" data-v="">✕ Back to race</button></div>' +
    '<div class="rtabs">' + MWP.tabs.map(function (t) { return '<button class="' + (tab === t[0] ? 'on' : '') + '" data-act="mw-shtab" data-v="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>' + mwrConditions(R) + '<div class="pw-scroll" data-view="' + tab + '">' + body + '</div></div></div>';
};
function mwpKey(S, M) {
  if (!M.sheet) return '';
  var R = M.R; return [M.sheet, M.shTab, M.radio.length, R.pw.to, M.auto, M.toMsg || '', M.tw || '', mwrWetTyre(R), Math.floor(R.lap), pwCars(R).map(function (f) { return f.comp + (f.pitReq || '') + f.stops + JSON.stringify(f.plan || []) + (f.dnf ? 'x' : ''); }).join('|')].join('#');
}
(function () {
  if (typeof A === 'undefined') return;
  var live = function (f) { return function (d) { var M = UI.mw; if (!M || !M.R) return; f(M, d); mwPaint(S, M, true); }; };
  var car = function (M, di) { return M.R.cars.filter(function (x) { return x.di === +di; })[0]; };
  A['pw-focus'] = live(function (M, d) { M.pwFocus = +d.v; });
  A['mw-shtab'] = live(function (M, d) { M.shTab = d.v; });
  A['mw-tw'] = live(function (M, d) { M.tw = d.v; });
  /* move the next stop a lap earlier or later (not into the past, not past the last two laps) */
  A['mw-plap'] = live(function (M, d) {
    var p = String(d.v).split('|'), f = car(M, p[0]); if (!f || !f.plan) return; var R = M.R, nx = f.plan.filter(function (x) { return x.lap > f.lap; }).sort(function (a, b) { return a.lap - b.lap; })[0]; if (!nx) return;
    var after = f.plan.filter(function (x) { return x.lap > nx.lap; }).map(function (x) { return x.lap; }), hi = Math.min(R.L - 2, after.length ? Math.min.apply(null, after) - 2 : R.L - 2);
    nx.lap = clamp(nx.lap + (+p[1]), Math.floor(f.lap) + 1, Math.max(Math.floor(f.lap) + 1, hi)); f.mwPlan = 'own';
  });
  /* cycle the tyre for the next stop (dry tyres in the dry, wet ones in the wet) */
  A['mw-pcomp'] = live(function (M, d) {
    var f = car(M, d.v); if (!f || !f.plan) return; var nx = f.plan.filter(function (x) { return x.lap > f.lap; }).sort(function (a, b) { return a.lap - b.lap; })[0]; if (!nx) return;
    var ks = M.R.wet > PW.wet ? ['I', 'W'] : ['S', 'M', 'H'], i = ks.indexOf(nx.comp); nx.comp = ks[(i + 1) % ks.length]; f.mwPlan = 'own';
  });
  var sh0 = A['mw-sheet']; A['mw-sheet'] = function (d) { var M = UI.mw; if (M && d && d.v && !M.sheet) M.shTab = M.shTab || 'strat'; return sh0(d); };
})();
