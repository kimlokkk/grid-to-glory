'use strict';
/* ===== 2.76.0 The manager race weekend, F1 Manager style.
   Practice: each driver tells you how the car feels after every run, graded per slider (Bad, Okay, Good, Great, Optimal) with the way to
     move it and where the ideal probably is, as in the driver career (set91); no more exact setup score. "Engineer decides" per driver.
   Power units: pick the engine for both drivers in qualifying (pu50's bay; the engineer's pick is marked). puPlan honours the pick.
   Pit stops: the engineers no longer box your cars on their own. When they want a stop (the plan lap, worn tyres, an undercut,
     the weather, a safety car) the race stops and asks: box for which tyre, or stay out (asked again in a couple of laps).
     "Stop for calls" off, "Engineers finish it" and "Simulate the rest" hand the stops back to the engineers.
   Tyres: how long each compound lasts here, per driver, and why (car, driver, track, pace mode); laps left on the race cards.
   Race modes: Tyres (Save, Normal, Push), ERS (Charge, Normal, Boost) and Fuel (Save, Normal, Rich) as plain buttons with what they
     cost and give; tap the lit one again to hand it back to the engineer. A Guide tab in the pit wall explains it all. ===== */
var MWF = {
  md: [['push', 'Tyres', ['Save', 'Normal', 'Push'], ['Save', 'Std', 'Push']], ['energyMode', 'ERS', ['Charge', 'Normal', 'Boost'], ['Charge', 'Std', 'Boost']], ['fuelMode', 'Fuel', ['Save', 'Normal', 'Rich'], ['Save', 'Std', 'Rich']]],
  fpNote: ['FP1: green track, the car is hard to read.', 'FP2: the track is rubbering in, a clearer read.', 'FP3: the last run before parc fermé, the clearest read.'],
  why: { pelan: 'the plan says this lap', plan: 'the plan says this lap', undercut: 'an undercut is on', sc: 'a cheap stop under the safety car', cuaca: 'the weather has changed', overcut: 'the plan says this lap' }
};
function mwfLive(R, f) { var M = typeof UI !== 'undefined' ? UI.mw : null; return !!(M && M.R === R && M.step === 'race' && M.run && M.auto && R.pw && !R.pw.eng && f.team === R.pw.team); }

/* ---------- practice: the driver's read of the car (set91's grades, per driver) ---------- */
function mwfRead(S, M, d, car, i) {
  var t = S.teams[M.team], c = M.c, ideal = setIdeal(S, t, M.ci, 'q', M.W.q), acc = setAcc(S, t, d, i), wt = setWeights(c);
  var key = 'mwf|' + S.season + '|' + S.round + '|' + d.id + '|' + i + '|', sd = (1 - acc) * SETG.sd;
  var lines = SETK.map(function (k) {
    var pd = ideal[k] - car.sl[k] + setZ(key + k) * sd, g = setGrade(Math.abs(pd)), dir = g === 0 || Math.abs(pd) < sd ? 0 : pd > 0 ? 1 : -1;
    if (dir > 0 && car.sl[k] >= 20 || dir < 0 && car.sl[k] <= 1) dir = 0;
    var hw = Math.max(1, Math.round(SET.bandK * sd + 0.5)), cen = g === 0 ? car.sl[k] : car.sl[k] + pd;
    return { k: k, g: g, dir: dir, opt: g === 0, gain: wt[k] * SETG.move[g], feel: g === 0 ? 'Feels about right' : dir ? setFeel(k, pd) : null, blo: clamp(Math.round(cen - hw), 1, 20), bhi: clamp(Math.round(cen + hw), 1, 20) };
  });
  var top = lines.slice().sort(function (a, b) { return b.gain - a.gain; })[0], p = setPctOf(c, ideal, car.sl), bw = Math.round((1 - acc) * SET.bw), sh = setU(key + 'pct') * bw;
  return { lines: lines, top: top.gain >= 3 ? top.k : null, perfect: lines.every(function (l) { return l.opt; }), acc: Math.round(acc * 100), lo: Math.max(15, Math.round(p - sh)), hi: Math.min(100, Math.round(p - sh + bw)) };
}
function mwfSay(rd) {
  var s = rd.lines.filter(function (l) { return l.feel && l.feel !== 'Feels about right'; }).map(function (l) { return l.feel; }).join('. ');
  return s || (rd.lines.every(function (l) { return l.opt; }) ? 'The car feels good everywhere' : 'Hard to say yet. Nothing big stands out');
}
(function () {
  if (typeof mwFpRun !== 'function') return; var f0 = mwFpRun;
  mwFpRun = function (S, M) {
    var t = S.teams[M.team], n = M.fp.n, pre = {};
    if (n < MW.fp && M.step === 'fp') mwMine(S, t).forEach(function (d) { var car = M.fp.cars[d.id]; if (car && car.sl) pre[d.id] = mwfRead(S, M, d, car, n); });
    var ok = f0.apply(this, arguments);
    if (ok) Object.keys(pre).forEach(function (id) { var car = M.fp.cars[id], r = car.runs[car.runs.length - 1]; if (r) r.rd = pre[id]; });
    return ok;
  };
})();
function mwfSlider(d, car, k, rd) {
  var v = car.sl[k], l = rd ? rd.lines.filter(function (x) { return x.k === k; })[0] : null, pct = function (x) { return ((x - 1) / 19 * 100).toFixed(1); };
  var marks = car.runs.map(function (r, j) { return r.sl && r.sl[k] !== v ? '<s style="left:' + pct(r.sl[k]) + '%" title="FP' + (j + 1) + '">' + (j + 1) + '</s>' : ''; }).join('');
  var band = l ? '<u class="mwf-band" title="Ideal likely ' + l.blo + '–' + l.bhi + '" style="left:' + ((l.blo - 1.5) / 19 * 100).toFixed(1) + '%;width:' + ((l.bhi - l.blo + 1) / 19 * 100).toFixed(1) + '%"></u>' : '';
  var top = rd && rd.top === k && l && !l.opt;
  return '<div class="mwf-sl' + (top ? ' hot' : '') + '"><div class="mwf-lab"><b>' + SETN[k][0] + '</b><small>' + SETN[k][1] + ' ↔ ' + SETN[k][2] + '</small>' + (top ? '<em>Biggest gain</em>' : '') + '</div>' +
    '<div class="mwf-ctl"><button class="btn sm" data-act="mw-sl" data-v="' + d.id + '|' + k + '|-1" aria-label="' + SETN[k][0] + ' down"' + (v <= 1 ? ' disabled' : '') + '>−</button>' +
    '<span class="mwf-bar" role="meter" aria-label="' + SETN[k][0] + '" aria-valuemin="1" aria-valuemax="20" aria-valuenow="' + v + '">' + band + marks + '<i style="left:' + pct(v) + '%"></i></span><b>' + v + '</b>' +
    '<button class="btn sm" data-act="mw-sl" data-v="' + d.id + '|' + k + '|1" aria-label="' + SETN[k][0] + ' up"' + (v >= 20 ? ' disabled' : '') + '>+</button></div>' +
    (l ? '<div class="mwf-h g' + l.g + '">' + setMeter(l.g) + '<span>' + setHintText(l) + '</span></div>' : '') + '</div>';
}
vMwFp = function (S, M) {
  var t = S.teams[M.team], ds = mwMine(S, t), n = M.fp.n, wk = typeof wkState === 'function' ? wkState(S) : { prog: {} };
  var h = mwfCss() + mwvBanner(S, M, n ? 'Practice ' + n + ' done' : 'Free practice');
  ds.forEach(function (d) {
    var car = M.fp.cars[d.id], runs = car ? car.runs : [], last = runs[runs.length - 1], rd = last && last.rd, prog = wk.prog[d.uid] || 'auto';
    h += '<section class="card mwv-dr mwf-dr" style="--tc:' + t.color + '">' + mwvHd('Setup · ' + (n ? 'after FP' + n : 'before the first run'), esc(d.name), car && car.mine ? 'Your setup' : 'Engineer\'s setup');
    if (car && car.sl) {
      h += rd ? '<p class="mwf-say"><b>' + esc(lastName(d)) + ':</b> “' + esc(mwfSay(rd)) + '.”</p>' : '<p class="mwf-say dim">No run yet: send him out and he will tell you how the car feels.</p>';
      h += SETK.map(function (k) { return mwfSlider(d, car, k, rd); }).join('');
      h += '<div class="mwf-est">' + (rd ? (rd.perfect ? '<span class="ok">He is happy everywhere and the data agrees: spot on.</span>' : '<span>Setup about <b>' + rd.lo + '–' + rd.hi + '%</b> · ' + rd.acc + '% sure</span>') : '<span>Setup not read yet</span>') +
        '<button class="btn sm" data-act="mwf-eng" data-v="' + d.id + '">Engineer decides</button></div>';
    } else h += '<p class="mhq-note">Setup work is not part of this season yet; the engineers set the car.</p>';
    h += '<p class="mwv-lb">Programme</p><div class="mwv-seg" role="group" aria-label="Programme">' + [['auto', 'Balanced'], ['quali', 'Quali trim'], ['race', 'Race trim']].map(function (x) { return '<button class="' + (prog === x[0] ? 'on' : '') + '" data-act="mw-prog" data-v="' + d.uid + '|' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div></section>';
  });
  h += '<div class="mwv-acts">' + (n < MW.fp ? '<button class="btn pri" data-act="mw-fp">Run FP' + (n + 1) + '</button>' : '') + '<button class="btn' + (n >= MW.fp ? ' pri' : '') + '" data-act="mw-q0">' + (n < MW.fp ? 'Skip to qualifying · setup locks' : 'Qualifying · setup locks →') + '</button>' +
    '<p class="mwf-note">' + (n < MW.fp ? MWF.fpNote[n] + ' ' : 'Practice is over: last changes now, the setup locks at qualifying. ') + '− moves a slider towards the first word, + towards the second. The green band: where the ideal probably is (it narrows each session). Numbers on a bar: where it was in FP1, FP2, FP3.</p></div>';
  if (M.fp.sheet) {
    var mine = {}; ds.forEach(function (d) { mine[d.id] = 1; }); var b0 = M.fp.sheet[0].t, prev = -1, rows = '';
    M.fp.sheet.forEach(function (r, i) { if (i >= 5 && !mine[r.di]) return; if (prev >= 0 && i > prev + 1) rows += '<div class="qv-gap" aria-hidden="true">···</div>'; prev = i; rows += mwvRow(S, r.di, i + 1, lapTxt(r.t), i ? '+' + (r.t - b0).toFixed(3) : 'Fastest', { me: mine[r.di] }); });
    h += '<section class="qv-tower"><header><div><small>Timing</small><h2>FP' + n + ' times</h2></div></header><div class="qv-rows">' + rows + '</div><p class="mwf-note" style="padding:8px 12px 0">Other teams run their own fuel loads, so their times say little.</p></section>';
  }
  return h;
};

/* ---------- power units: both drivers, in qualifying ---------- */
var mwfPuEng = typeof puPlan === 'function' ? puPlan : null;
if (mwfPuEng) puPlan = function (S, d, ci) {
  var M = typeof UI !== 'undefined' ? UI.mw : null, i = M && M.pu && M.ci === ci && M.rn === S.round ? M.pu[d.id] : null;
  if (i != null) { var P = puPool(S, d); if (i < 0 || (P.units[i] && !P.units[i].f)) return { i: i }; }
  return mwfPuEng.apply(this, arguments);
};
function mwfPuOn(S, M) { return !!(mwfPuEng && typeof puOn === 'function' && puOn(S) && M && !M.R); }
function mwfPuHTML(S, M, d, first) {
  var t = S.teams[M.team], P = puPool(S, d), c = M.c, sug = mwfPuEng(S, d, M.ci), pick = M.pu && M.pu[d.id] != null ? M.pu[d.id] : sug.i;
  var kind = c.pw >= 0.55 ? ['ENGINE-HEAVY', 'hot'] : c.pw <= 0.4 ? ['ENGINE-LIGHT', 'cool'] : ['BALANCED', 'mid'];
  var tiles = P.units.map(function (u, i) {
    var loss = puLossAt(Math.min(PU.maxW, u.w + 1 / puLife(t))) * c.pw / 0.55, on = pick === i, tag = u.f ? '<em class="pu-tag dead">FAILED</em>' : i === sug.i ? '<em class="pu-tag sug">ENGINEER PICK</em>' : u.w >= 1 ? '<em class="pu-tag warn">WORN OUT</em>' : '';
    return '<button class="pu-tile' + (on ? ' on' : '') + (u.f ? ' dead' : '') + '" data-act="mwf-pu" data-v="' + d.id + '|' + i + '"' + (u.f ? ' disabled' : '') + ' aria-pressed="' + on + '"><span class="pu-tn">PU ' + (i + 1) + '</span>' + tag + puGauge(u.w) +
      '<span class="pu-ts">' + (u.f ? 'Out for the season' : '<b>' + (loss < 0.005 ? '±0.00' : '−' + loss.toFixed(2)) + 's</b> a lap by the flag') + '</span><span class="pu-tr">' + u.races + (u.races === 1 ? ' race' : ' races') + '</span></button>';
  }).join('');
  var pen = P.units.length >= PU.units, onNew = pick === -1, dots = '';
  tiles += '<button class="pu-tile new' + (onNew ? ' on' : '') + (pen ? ' pen' : '') + '" data-act="mwf-pu" data-v="' + d.id + '|-1" aria-pressed="' + onNew + '"><span class="pu-tn">PU ' + (P.units.length + 1) + '</span>' + (sug.i === -1 ? '<em class="pu-tag sug">ENGINEER PICK</em>' : '') + '<span class="pu-plus">+</span><span class="pu-ts">' + (pen ? '<b class="bad">−' + PU.pen + ' GRID</b> penalty' : '<b>FREE</b> · ' + (PU.units - P.units.length) + ' of ' + PU.units + ' left') + '</span><span class="pu-tr">fresh unit</span></button>';
  for (var k = 0; k < PU.units; k++) dots += '<i class="' + (k < P.units.length ? (P.units[k].f ? 'dead' : 'used') : '') + '"></i>';
  return '<section class="pu-bay mwf-pu" style="--tc:' + t.color + '"><header><div><small>Power unit bay · ' + esc(lastName(d)) + '</small><h3>Pick his engine</h3></div><div class="pu-alloc" title="Season allocation"><span>' + dots + '</span><small>' + P.units.length + '/' + PU.units + ' USED</small></div></header>' +
    '<div class="pu-track ' + kind[1] + '"><b>' + kind[0] + '</b><span>' + esc(c.name) + ' · wear costs ' + (c.pw >= 0.55 ? 'more' : c.pw <= 0.4 ? 'less' : 'the usual') + ' here</span></div>' +
    '<p class="pu-radio"><b>ENGINEER</b>' + esc(puWhy(S, d, M.ci, sug)) + '.</p><div class="pu-grid">' + tiles + '</div>' +
    (first ? '' : '<p class="pu-foot">Race pace only, never qualifying · about ' + puLife(t).toFixed(1) + ' races a unit · locked when the race starts</p>') + '</section>';
}
(function () {
  if (typeof vMwQ !== 'function') return; var q0 = vMwQ;
  vMwQ = function (S, M) {
    var h = q0.apply(this, arguments); if (!mwfPuOn(S, M)) return h; h = mwfCss() + h;
    var ds = mwMine(S, S.teams[M.team]), bay = ds.map(function (d, i) { return mwfPuHTML(S, M, d, i === 0 && ds.length > 1); }).join('');
    var at = h.indexOf('<div class="mwv-acts">'); if (at < 0) at = h.indexOf('<section class="qv-start'); if (at < 0) return h + bay;
    return h.slice(0, at) + bay + h.slice(at);
  };
})();
if (typeof PCX_COLS !== 'undefined') {
  ['mw-q'].forEach(function (k) { if (PCX_COLS[k]) { PCX_COLS[k].c[0].push('mwf-pu'); PCX_COLS[k].c[1].push('mwf-pu'); } });
  if (PCX_COLS['mw-qg']) PCX_COLS['mw-qg'].c[1].unshift('mwf-pu');
  if (PCX_COLS['mw-strat']) PCX_COLS['mw-strat'].c[2].push('mwf-guide');
}

/* ---------- tyres: how long each compound lasts, and why ---------- */
/* laps from new to the cliff (tyre at 0%) at a pace mode (null: the engineer's usual mix) */
function mwfLaps(R, f, k, mode) {
  var w = (mode == null ? 1 : P2.push.wear[mode]) * P2.planWear * raceDistance(R) * (f.ability && f.ability.tyre ? f.ability.tyre : 1);
  return tyreLife(f, R, k) / w;
}
function mwfWhy(R, f) {
  var car = (1 + (tyreCar(f, R) - 75) / (R.heat ? P2.chasT : 400)) - 1, drv = (1 + (f.tk - 75) / (R.heat ? P2.tkLife : 170)) - 1, trk = 1 / R.c.wear - 1;
  var pc = function (x) { var v = Math.round(x * 100); return (v > 0 ? '+' : v < 0 ? '−' : '±') + Math.abs(v) + '%'; };
  return { car: pc(car), drv: pc(drv), trk: pc(trk), carX: car, drvX: drv, trkX: trk };
}
function mwfTyreRow(R, f) {
  return '<div class="mwf-tl"><small>Tyre life here · laps to the cliff</small><span>' + ['S', 'M', 'H'].map(function (k) { return '<em>' + mwrTy(k, 1, 26) + '<b>~' + Math.round(mwfLaps(R, f, k)) + '</b></em>'; }).join('') + '</span>' +
    (function (w) { return '<p>Car ' + w.car + ' · driver ' + w.drv + ' · track ' + w.trk + '</p>'; })(mwfWhy(R, f)) + '</div>';
}
function mwfGuide(R, cars, rows) {
  var row = function (m, v, txt) { return '<tr><td><b>' + MWF.md[m][2][v] + '</b></td><td>' + txt + '</td></tr>'; };
  var pw = P2.push, en = P2.energy, fu = P2.fuel, s = function (x) { return (x > 0 ? '+' : '−') + Math.abs(x).toFixed(2) + 's'; };
  return '<section class="card mwf-guide"><div class="tg-head"><div><small>Pit wall guide</small><h2>Tyres and race modes</h2></div></div>' +
    '<p><b>What makes tyres last.</b> The compound first (soft fastest, hard longest). Then the car: the chassis (and a little aero) is worth about ±15%. Then the track: some surfaces eat tyres. The driver\'s tyre care is worth about ±5%. And how hard you run him: Push wears them a third faster, Save makes them last a quarter longer. Dirty air and overheating wear them faster too.</p>' +
    (cars && cars.length ? '<div class="mwf-gt">' + cars.map(function (f) { var w = mwfWhy(R, f); return rows ? '<p><b>' + esc(lastName(f.d)) + '</b></p>' + mwfTyreRow(R, f) : '<p><b>' + esc(lastName(f.d)) + '</b> car ' + w.car + ', driver ' + w.drv + ', ' + esc(R.c.name) + ' ' + w.trk + '</p>'; }).join('') + '</div>' : '') +
    '<table class="mwf-gtab"><tbody><tr><th colspan="2">Tyres (pace)</th></tr>' + row(0, 0, s(pw.pace[0]) + ' a lap, tyres last +' + Math.round((1 / pw.wear[0] - 1) * 100) + '%') + row(0, 1, 'the reference') + row(0, 2, s(pw.pace[2]) + ' a lap, tyres last −' + Math.round((1 - 1 / pw.wear[2]) * 100) + '%') +
    '<tr><th colspan="2">ERS (battery)</th></tr>' + row(1, 0, s(en.pace[0]) + ' a lap, fills the battery') + row(1, 1, 'holds the battery about level') + row(1, 2, s(en.pace[2]) + ' a lap while the battery lasts, drains it; best to attack or defend') +
    '<tr><th colspan="2">Fuel (engine)</th></tr>' + row(2, 0, s(fu.pace[0]) + ' a lap, burns ' + Math.round((1 - fu.use[0]) * 100) + '% less, runs cooler') + row(2, 1, 'the reference') + row(2, 2, s(fu.pace[2]) + ' a lap, burns ' + Math.round((fu.use[2] - 1) * 100) + '% more, runs hotter') + '</tbody></table>' +
    '<p class="dim">Nothing lit: the engineer runs that mode for you (the faint button shows what he runs now). Tap a mode to take over, tap it again to give it back.</p></section>';
}
(function () {
  if (typeof vMwStrat !== 'function') return; var s0 = vMwStrat;
  vMwStrat = function (S, M) {
    var h = s0.apply(this, arguments), R = M.R; if (!R) return h; h = mwfCss() + h;
    pwCars(R).forEach(function (f) {
      var mk = 'data-act="mw-plan" data-v="' + f.di + '|eng"', at = h.indexOf(mk); if (at < 0) return;
      var end = h.indexOf('</section>', at); if (end > 0) h = h.slice(0, end) + mwfTyreRow(R, f) + h.slice(end);
    });
    h = h.replace(/The engineers follow the plan and still react to rain, safety cars and undercuts\./, 'You make the stops: when the plan lap comes, the tyres wear out, an undercut is on, the weather turns or the safety car comes out, the engineer calls you and the race waits for your answer.');
    var at2 = h.indexOf('<div class="mwv-acts">'); return at2 >= 0 ? h.slice(0, at2) + mwfGuide(R, pwCars(R)) + h.slice(at2) : h + mwfGuide(R, pwCars(R));
  };
})();

/* ---------- pit stops: the engineer asks, you decide ---------- */
(function () {
  if (typeof engineerLap !== 'function') return; var e0 = engineerLap;
  engineerLap = function (R, f) {
    if (!mwfLive(R, f) || f.pitReq || f.hold > 0 || !pwLive(f)) return e0.apply(this, arguments);
    var w0 = f.why; f.why = null;
    var r = e0.apply(this, arguments);
    if (f.pitReq) { (R.pw.ask = R.pw.ask || {})[f.di] = { comp: f.pitReq, why: f.why || 'plan', lap: f.lap }; f.pitReq = null; }
    f.why = w0;
    return r;
  };
})();
function mwfRejoin(R, f) {
  var gs = mwrGaps(R), me = gs.filter(function (x) { return x.f === f; })[0]; if (!me) return null;
  var at = me.g + pitLossOf(f, R), p = 1; gs.forEach(function (x) { if (x.f !== f && !x.f.dnf && !x.f.fin && x.g < at) p++; });
  return p;
}
function mwfAskTxt(R, f, x) {
  var k = COMP[x.comp] ? COMP[x.comp].n.toLowerCase() : x.comp;
  return lastName(f.d) + ': box this lap for ' + k + 's? ' + (MWF.why[x.why] ? 'Engineer: ' + MWF.why[x.why] + '.' : '');
}
(function () {
  if (typeof mwCall !== 'function') return; var c0 = mwCall;
  mwCall = function (S, M) {
    var c = c0.apply(this, arguments), R = M.R, a = R.pw && R.pw.ask; if (c || !a) return c;
    var mine = pwCars(R);
    for (var i = 0; i < mine.length; i++) {
      var f = mine[i], x = a[f.di]; if (!x) continue;
      if (!pwLive(f) || f.pitReq || f.hold > 0 || !M.auto) { delete a[f.di]; continue; }
      if (x.asked) continue; x.asked = 1;
      return { k: 'pit', di: f.di, comp: x.comp, why: x.why, t: mwfAskTxt(R, f, x) };
    }
    return null;
  };
})();
(function () {
  if (typeof mwrCall !== 'function') return; var r0 = mwrCall;
  mwrCall = function (S, M) {
    var c = M.call, R = M.R; if (!c || c.k !== 'pit' || R.done) return r0.apply(this, arguments);
    var f = R.cars.filter(function (x) { return x.di === c.di; })[0]; if (!f) return '';
    var h = tyreHealth(f, R), life = typeof mwpLife === 'function' ? mwpLife(R, f) : null, age = Math.max(0, f.lap - Math.max(0, f.lastPit || 0)), rj = mwfRejoin(R, f), wet = R.wet > PW.wet;
    var tys = (wet ? ['I', 'W', 'M'] : ['S', 'M', 'H']).concat(MW.ty.indexOf(c.comp) >= 0 && (wet ? ['I', 'W', 'M'] : ['S', 'M', 'H']).indexOf(c.comp) < 0 ? [c.comp] : []);
    var btn = tys.map(function (k) { return '<button class="btn sm mwf-tb' + (k === c.comp ? ' pri' : '') + '" data-act="mw-cb" data-v="pbox|' + f.di + '|' + k + '">' + mwrTy(k, 1, 20) + '<span>' + (k === c.comp ? 'Box · ' : '') + COMP[k].n + '</span></button>'; }).join('') +
      '<button class="btn sm" data-act="mw-cb" data-v="pstay|' + f.di + '">Stay out</button>';
    var info = '<div class="mwf-pit"><span>' + mwrTy(f.comp, h, 26) + '<b>' + Math.round(h * 100) + '%</b> after ' + age + ' laps' + (life != null && life < 99 ? ' · ~' + life + ' good laps left' : '') + '</span>' + (rj ? '<span>Rejoins about <b>P' + rj + '</b></span>' : '') + '</div>';
    var x = { t: c.t, lap: Math.max(1, Math.min(R.L, R.lap)), k: 'call' };
    return '<div class="mwr-call">' + mwrRadioCard(S, M, x, true, info + '<div class="mwr-ans">' + btn + '</div>') + '</div>';
  };
})();
(function () {
  if (typeof A === 'undefined') return;
  var cb0 = A['mw-cb'];
  A['mw-cb'] = function (d) {
    var M = UI.mw; if (!M || !M.R) return; var R = M.R, p = String(d.v).split('|'), c = M.call, ask = R.pw.ask || {};
    var car = function (di) { return R.cars.filter(function (x) { return x.di === +di; })[0]; };
    if (p[0] === 'pbox' || p[0] === 'pstay') {
      var f = car(p[1]); if (!f) return; delete ask[f.di];
      if (p[0] === 'pbox') { var pl = (f.plan || []).slice(), k = pwBox(R, f, p[2]); if (k) { f.plan = pl.filter(function (x) { return x.lap > f.lap + 2; }); mwSay(M, lastName(f.d) + ', box box, ' + COMP[k].n.toLowerCase() + 's.', 0, 'pit'); } }
      else { pwStay(R, f); mwSay(M, lastName(f.d) + ', stay out. We look again in ' + PW.stay + ' laps.', 0, ''); }
      M.call = null; if (M.run && !R.done && M.run.pause && !M.run.lights) mwGo(M); else mwPaint(S, M, true);
      return;
    }
    if (p[0] === 'stay' && c) {
      var live = pwCars(R).filter(pwLive), who = c.k === 'tyre' ? live.filter(function (x) { return c.t.indexOf(lastName(x.d)) === 0; }) : live;
      who.forEach(function (f) { delete ask[f.di]; if (!f.pitReq) pwStay(R, f); });
    }
    if (p[0] === 'both' || p[0] === 'one') pwCars(R).forEach(function (f) { delete ask[f.di]; });
    return cb0(d);
  };
  var fin0 = A['mw-fin'];
  A['mw-fin'] = function (d) { var M = UI.mw; if (M && M.R && M.R.pw) M.R.pw.eng = 1; return fin0(d); };
  var sl0 = A['mw-sl'];
  A['mw-sl'] = function (d) { var M = UI.mw, p = String(d.v).split('|'), car = M && M.fp && M.fp.cars[p[0]]; if (car && M.step === 'fp') car.mine = true; return sl0(d); };
  A['mwf-eng'] = function (d) {
    var M = UI.mw; if (!M || M.step !== 'fp' || !mwTeam(S)) return; var dr = S.drivers[+d.v], car = dr && M.fp.cars[dr.id]; if (!car || !car.sl) return;
    car.sl = setEngSliders(S, S.teams[M.team], dr, M.ci, M.W); car.mine = false; render();
  };
  A['mwf-pu'] = function (d) { var M = UI.mw; if (!M || M.R) return; var p = String(d.v).split('|'); M.pu = M.pu || {}; M.pu[+p[0]] = +p[1]; render(); };
  A['mwf-md'] = function (d) {
    var M = UI.mw; if (!M || !M.R) return; var p = String(d.v).split('|'), f = M.R.cars.filter(function (x) { return x.di === +p[0]; })[0], v = +p[2]; if (!f) return;
    var cur = f.bot && f.bot[p[1]] != null ? f.bot[p[1]] : -1; pwSet(M.R, f, p[1], cur === v ? -1 : v); mwPaint(S, M, true);
  };
  A['mwf-eng-all'] = function (d) { var M = UI.mw; if (!M || !M.R) return; var f = M.R.cars.filter(function (x) { return x.di === +d.v; })[0]; if (!f) return; MWF.md.forEach(function (m) { pwSet(M.R, f, m[0], -1); }); mwPaint(S, M, true); };
  A['mwf-guide'] = function () { var M = UI.mw; if (!M || !M.R) return; M.sheet = 'menu'; M.shTab = 'guide'; mwPaint(S, M, true); };
})();
(function () { if (typeof mwSimRest !== 'function') return; var s0 = mwSimRest; mwSimRest = function (S, M) { if (M.R && M.R.pw) M.R.pw.eng = 1; return s0.apply(this, arguments); }; })();

/* ---------- race modes on the cards ---------- */
function mwfFx(R, f) {
  var p = raceMode(f, 'push'), em = raceMode(f, 'energyMode'), fm = raceMode(f, 'fuelMode');
  var dp = P2.push.pace[p] + P2.fuel.pace[fm] + (em === 2 ? P2.energy.pace[2] * clamp((f.en || 0) / 0.15, 0, 1) : P2.energy.pace[em]);
  var ty = Math.round((1 / P2.push.wear[p] - 1) * 100), fmg = fuelMargin(R, f);
  return '<span class="' + (dp < -0.05 ? 'q' : dp > 0.05 ? 's' : '') + '">' + (Math.abs(dp) < 0.005 ? '±0.00' : (dp > 0 ? '+' : '−') + Math.abs(dp).toFixed(2)) + 's/lap</span>' +
    '<span>tyres ' + (ty ? (ty > 0 ? '+' : '−') + Math.abs(ty) + '%' : 'normal') + '</span>' +
    '<span class="' + (fmg < 0 ? 'bad' : '') + '">' + (fmg < 0 ? 'fuel short' : em === 2 ? 'battery ↓' : em === 0 ? 'battery ↑' : 'fuel ok') + '</span>';
}
(function () {
  if (typeof mwrCtl !== 'function') return; var c0 = mwrCtl;
  mwrCtl = function (S, M, R, f) {
    if (f.dnf || f.fin || M.pick === f.di) return c0.apply(this, arguments);
    var b = f.bot || {}, auto = MWF.md.every(function (m) { return b[m[0]] == null; });
    var rows = MWF.md.map(function (m) {
      var set = b[m[0]] != null ? b[m[0]] : -1, now = raceMode(f, m[0]);
      return '<div class="mwf-md"><span>' + m[1] + '</span><div class="mwf-seg">' + m[3].map(function (nm, v) { return '<button class="' + (set === v ? 'on' : set < 0 && now === v ? 'eng' : '') + '" data-act="mwf-md" data-v="' + f.di + '|' + m[0] + '|' + v + '" aria-pressed="' + (set === v) + '" title="' + m[2][v] + '">' + nm + '</button>'; }).join('') + '</div></div>';
    }).join('');
    return '<div class="mwr-ctl mwf-ctl2"><div class="mwf-mh"><button class="mwf-who' + (auto ? ' on' : '') + '" data-act="mwf-eng-all" data-v="' + f.di + '">' + (auto ? 'Engineer runs it' : 'You run it · reset') + '</button><button class="mwf-i" data-act="mwf-guide" aria-label="What the modes do">?</button></div>' + rows +
      '<div class="mwf-fx" data-act="mwf-guide">' + mwfFx(R, f) + '</div>' +
      (f.pitReq ? '<button class="mwr-box req" data-act="mw-stay" data-v="' + f.di + '">BOX ' + f.pitReq + ' · CANCEL</button>' : '<button class="mwr-box" data-act="mw-pick" data-v="' + f.di + '">BOX</button>') + '</div>';
  };
})();
(function () {
  if (typeof mwrSig !== 'function') return; var g0 = mwrSig;
  mwrSig = function (M, R, f) { var fm = fuelMargin(R, f); return g0.apply(this, arguments) + '|' + raceMode(f, 'push') + raceMode(f, 'energyMode') + raceMode(f, 'fuelMode') + '|' + (fm < 0 ? 1 : 0) + '|' + (f.en < 0.15 ? 1 : 0); };
})();
(function () {
  if (typeof mwrStats !== 'function') return; var s0 = mwrStats;
  mwrStats = function (S, M, R, f) {
    var h = s0.apply(this, arguments); if (f.dnf || f.fin) return h;
    var life = typeof mwpLife === 'function' ? mwpLife(R, f) : null;
    h = h.replace(/TYRE (\d+)% · \d+L/, function (m, p) { return 'TYRE ' + p + '% · ' + (life == null || life >= 99 ? 'fresh' : '~' + life + ' laps left'); });
    return h.replace(/FUEL ([+−-]?\d+\.\d)L/, 'FUEL $1 laps');
  };
})();
/* the pit wall sheet: a Guide tab */
if (typeof MWP !== 'undefined' && typeof mwrSheet === 'function') {
  MWP.tabs.push(['guide', 'Guide']);
  (function () {
    var sh0 = mwrSheet;
    mwrSheet = function (S, M) {
      if (M.shTab !== 'guide') return sh0.apply(this, arguments);
      M.shTab = 'rad'; var h = sh0.apply(this, arguments), body = mwpRadio(S, M); M.shTab = 'guide';
      h = h.replace('class="on" data-act="mw-shtab" data-v="rad"', 'class="" data-act="mw-shtab" data-v="rad"').replace('class="" data-act="mw-shtab" data-v="guide"', 'class="on" data-act="mw-shtab" data-v="guide"');
      var R = M.R, cars = pwCars(R).filter(pwLive);
      var at = h.lastIndexOf(body); return at >= 0 ? h.slice(0, at) + mwfCss() + mwfGuide(R, cars, true) + h.slice(at + body.length) : h;
    };
  })();
}

function mwfCss() {
  return '<style>' +
    '.mwf-dr .tg-head{margin-bottom:4px}.mwf-say{margin:2px 0 6px;font-style:italic;font-size:13.5px;line-height:1.35}.mwf-say b{font-style:normal}' +
    '.mwf-sl{padding:9px 0;border-top:1px solid var(--line)}.mwf-sl.hot{background:linear-gradient(90deg,#e1060010,transparent);margin:0 -10px;padding:9px 10px}' +
    '.mwf-lab{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}.mwf-lab b{font:italic 700 14px var(--disp);text-transform:uppercase;color:var(--ink)}.mwf-lab small{font-size:11px;color:var(--dim)}.mwf-lab em{margin-left:auto;font:700 9px var(--disp);letter-spacing:.12em;text-transform:uppercase;color:#fff;background:#e2342b;border-radius:4px;padding:2px 6px;font-style:normal}' +
    '.mwf-ctl{display:grid;grid-template-columns:38px 1fr 26px 38px;align-items:center;gap:8px;margin-top:6px}.mwf-ctl .btn{min-height:38px;width:38px;padding:0;font-size:18px}.mwf-ctl>b{font:800 15px var(--mono);text-align:center;color:var(--ink)}' +
    '.mwf-bar{position:relative;height:8px;border-radius:4px;background:linear-gradient(90deg,#4aa3ff40,#8881 50%,#ff7a4a40)}.mwf-bar i{position:absolute;z-index:2;top:50%;width:16px;height:16px;margin:-8px 0 0 -8px;border-radius:50%;background:var(--ink);border:2px solid var(--panel)}' +
    '.mwf-bar .mwf-band{position:absolute;top:-4px;bottom:-4px;border-radius:6px;background:#30a46c33;border:1px solid #30a46c;text-decoration:none}.mwf-bar s{position:absolute;top:50%;transform:translate(-50%,-50%);font:700 8px var(--mono);text-decoration:none;width:13px;height:13px;line-height:13px;text-align:center;border-radius:50%;background:#8884;color:var(--ink);z-index:1}' +
    '.mwf-h>span:last-child{flex:1}.mwf-h{display:flex;align-items:center;gap:4px;margin-top:6px;font-size:12px;font-weight:600;color:var(--ink)}.mwf-h .set-m{margin-right:4px;flex:none}.mwf-h.g0{color:#1f7a4d}.mwf-h.g1{color:#1f7a4d}.mwf-h.g3{color:#b46a00}.mwf-h.g4{color:#c22}' +
    '.mwf-est{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin:8px 0 2px;font-size:12.5px}.mwf-est .ok{color:#1f7a4d;font-weight:700}.mwf-note{margin:6px 2px 0;font-size:12px;color:var(--dim);line-height:1.4;flex-basis:100%}' +
    '.mwf-pu .pu-radio{margin-top:8px}.mwf-pu .pu-grid{grid-template-columns:repeat(auto-fill,minmax(92px,1fr))}' +
    '.mwf-tl{margin-top:10px;padding:8px 10px;border-radius:10px;background:var(--panel2,#8881)}.mwf-tl small{display:block;font:700 9px var(--disp);letter-spacing:.12em;text-transform:uppercase;color:var(--dim)}.mwf-tl>span{display:flex;gap:14px;margin:4px 0 2px}.mwf-tl em{display:flex;align-items:center;gap:5px;font-style:normal}.mwf-tl em b{font:800 15px var(--mono);color:var(--ink)}.mwf-tl p{margin:2px 0 0;font-size:11.5px;color:var(--dim)}' +
    '.mwf-guide p{font-size:13px;line-height:1.45;margin:6px 0}.mwf-gt p{margin:2px 0;font-size:12.5px}.mwf-gtab{width:100%;border-collapse:collapse;font-size:12.5px;margin:6px 0}.mwf-gtab th{text-align:left;font:700 9px var(--disp);letter-spacing:.12em;text-transform:uppercase;color:var(--dim);padding:8px 0 2px}.mwf-gtab td{padding:3px 6px 3px 0;vertical-align:top;border-top:1px solid var(--line)}.mwf-gtab td:first-child{width:64px;white-space:nowrap}.mwf-gtab th{text-align:left!important}.mwp .rtabs{grid-template-columns:repeat(5,minmax(0,1fr))!important}.mwf-guide{flex:none}' +
    '.mwr .mwf-ctl2{gap:5px}.mwf-mh{display:flex;gap:5px}.mwf-who{flex:1;border:1px dashed var(--line);background:transparent;border-radius:8px;padding:4px 6px;font:700 9.5px var(--disp);letter-spacing:.08em;text-transform:uppercase;color:var(--dim);cursor:pointer}.mwf-who.on{border-style:solid;color:#1f7a4d;border-color:#30a46c88;background:#30a46c14}' +
    '.mwf-i{width:24px;border:1px solid var(--line);background:transparent;border-radius:8px;font:800 12px var(--disp);color:var(--ink);cursor:pointer}' +
    '.mwf-md{display:grid;grid-template-columns:26px 1fr;align-items:center;gap:3px}.mwf-md>span{font:700 8px var(--disp);letter-spacing:.02em;text-transform:uppercase;color:var(--dim)}' +
    '.mwf-seg{display:grid;grid-template-columns:repeat(3,1fr);gap:2px;background:var(--panel2,#8882);border-radius:8px;padding:2px}.mwf-seg button{border:0;background:transparent;border-radius:6px;padding:6px 0;font:700 9px var(--disp);letter-spacing:0;text-transform:uppercase;color:var(--dim);cursor:pointer;min-width:0;overflow:hidden;white-space:nowrap}' +
    '.mwf-seg button.on{background:var(--ink);color:var(--panel)}.mwf-seg button.eng{box-shadow:inset 0 0 0 1.5px #30a46c;color:#1f7a4d}' +
    '.mwf-fx{display:flex;flex-wrap:wrap;gap:3px 8px;font:700 10px var(--mono);color:var(--dim);cursor:pointer}.mwf-fx .q{color:#1f7a4d}.mwf-fx .s{color:#b46a00}.mwf-fx .bad{color:#e2342b}' +
    '.mwf-pit{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:center;font-size:12.5px;margin:6px 0 2px}.mwf-pit span{display:inline-flex;align-items:center;gap:6px}.mwf-tb{display:inline-flex;align-items:center;gap:5px}' +
    '@media (min-width:1100px){.mwf-seg button{font-size:10.5px;padding:7px 0}.mwf-md{grid-template-columns:40px 1fr}.mwf-md>span{font-size:9.5px}}' +
    '</style>';
}
(function () {
  if (typeof vMwRace !== 'function') return; var v0 = vMwRace;
  vMwRace = function (S, M) { return mwfCss() + v0.apply(this, arguments); };
})();
