'use strict';
/* ===== 2.76.0 The manager race weekend, F1 Manager style.
   Practice: each driver tells you how the car feels after every run, graded per slider (Bad, Okay, Good, Great, Optimal) with the way to
     move it and where the ideal probably is, as in the driver career (set91); no more exact setup score. "Engineer decides" per driver.
   Power units: pick the engine for both drivers in qualifying (pu50's bay; the engineer's pick is marked). puPlan honours the pick.
   Pit stops: the engineers no longer box your cars on their own. When they want a stop (the plan lap, worn tyres, an undercut,
     the weather, a safety car) the race stops and asks: box for which tyre, or stay out (asked again in a couple of laps).
     "Stop for calls" off, "Engineers finish it" and "Simulate the rest" hand the stops back to the engineers.
   Tyres: how long each compound lasts here, per driver, and why (car, driver, track, pace mode); laps left on the race cards.
   Race modes: one button per mode (Tyres, ERS, Fuel) with three dots, light blue (save / charge), green (normal), red (push / boost / rich).
     Tapping it stops the race and opens the choice on the card, with what each costs and gives, and Engineer to hand it back.
   Phone race: the map takes only the room left, so the whole race fits the screen. Race speed: 1x is half what it was (1x, 4x, 16x). ===== */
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
    h += '<section class="card mwv-dr mwf-dr" data-driver="' + d.id + '" style="--tc:' + t.color + '">' + mwvHd('Setup · ' + (n ? 'after FP' + n : 'before the first run'), esc(d.name), car && car.mine ? 'Your setup' : 'Engineer\'s setup', d);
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
  return '<section class="pu-bay mwf-pu" data-driver="' + d.id + '" style="--tc:' + t.color + '"><header><div><small>Power unit bay · ' + esc(lastName(d)) + '</small><h3>Pick his engine</h3></div><div class="pu-alloc" title="Season allocation"><span>' + dots + '</span><small>' + P.units.length + '/' + PU.units + ' USED</small></div></header>' +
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
}

/* ---------- tyres: how long each compound lasts, and why ---------- */
/* laps from new to the cliff (tyre at 0%) at a pace mode (null: the engineer's usual mix) */
function mwfLaps(R, f, k, mode) {
  var w = (mode == null ? 1 : P2.push.wear[mode]) * P2.planWear * raceDistance(R) * (f.ability && f.ability.tyre ? f.ability.tyre : 1);
  return tyreLife(f, R, k) / w;
}
/* laps left on the tyre now, to the cliff, at the pace mode it runs */
function mwfLeft(R, f) { return Math.max(0, Math.round(tyreHealth(f, R) * mwfLaps(R, f, f.comp, raceMode(f, 'push')))); }
function mwfWhy(R, f) {
  var car = (1 + (tyreCar(f, R) - 75) / (R.heat ? P2.chasT : 400)) - 1, drv = (1 + (f.tk - 75) / (R.heat ? P2.tkLife : 170)) - 1, trk = 1 / R.c.wear - 1;
  var pc = function (x) { var v = Math.round(x * 100); return (v > 0 ? '+' : v < 0 ? '−' : '±') + Math.abs(v) + '%'; };
  return { car: pc(car), drv: pc(drv), trk: pc(trk), carX: car, drvX: drv, trkX: trk };
}
function mwfTyreRow(R, f) {
  return '<div class="mwf-tl"><small>Tyre life here · laps to the cliff</small><span>' + ['S', 'M', 'H'].map(function (k) { return '<em>' + mwrTy(k, 1, 26) + '<b>~' + Math.round(mwfLaps(R, f, k)) + '</b></em>'; }).join('') + '</span>' +
    (function (w) { return '<p>Car ' + w.car + ' · driver ' + w.drv + ' · track ' + w.trk + '</p>'; })(mwfWhy(R, f)) + '</div>';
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
    return h;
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
    var h = tyreHealth(f, R), life = mwfLeft(R, f), age = Math.max(0, f.lap - Math.max(0, f.lastPit || 0)), rj = mwfRejoin(R, f), wet = R.wet > PW.wet;
    var suggested = mwrWetTyre(R) || ('SMH'.indexOf(c.comp) >= 0 ? c.comp : mwrSug(R, f));
    var tys = (wet ? ['I', 'W', 'M'] : ['S', 'M', 'H']).concat(MW.ty.indexOf(c.comp) >= 0 && (wet ? ['I', 'W', 'M'] : ['S', 'M', 'H']).indexOf(c.comp) < 0 ? [c.comp] : []);
    var btn = tys.map(function (k) { return '<button class="btn sm mwf-tb' + (k === suggested ? ' pri' : '') + '" data-act="mw-cb" data-v="pbox|' + f.di + '|' + k + '">' + mwrTy(k, 1, 20) + '<span>' + (k === suggested ? 'Box · ' : '') + COMP[k].n + '</span></button>'; }).join('') +
      '<button class="btn sm" data-act="mw-cb" data-v="pstay|' + f.di + '">Stay out</button>';
    var info = '<div class="mwf-pit"><span>' + mwrTy(f.comp, h, 26) + '<b>' + Math.round(h * 100) + '%</b> after ' + age + ' laps' + ' · ~' + life + ' laps to the cliff' + '</span>' + (rj ? '<span>Rejoins about <b>P' + rj + '</b></span>' : '') + '</div>';
    var x = { t: suggested === c.comp ? c.t : mwfAskTxt(R, f, { comp: suggested }), lap: Math.max(1, Math.min(R.L, R.lap)), k: 'call' };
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
      else { pwStay(R, f); mwSay(M, lastName(f.d) + ', stay out. Your call: no more pit calls this stint, box him yourself when you want.', 0, ''); }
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
  var mdEnd = function (M) { var was = M.mwfMd && M.mwfMd.was; M.mwfMd = null; if (was && M.run && !M.R.done && M.run.pause && !M.call) mwGo(M); else mwPaint(S, M, true); };
  A['mwf-open'] = function (d) {
    var M = UI.mw; if (!M || !M.R || M.R.done) return; var p = String(d.v).split('|'), was = !!(M.run && !M.run.pause);
    if (was) M.run.pause = true; M.pick = null; M.mwfMd = { di: +p[0], key: p[1], was: was || !!(M.mwfMd && M.mwfMd.was) }; mwPaint(S, M, true);
  };
  A['mwf-md'] = function (d) {
    var M = UI.mw; if (!M || !M.R) return; var p = String(d.v).split('|'), f = M.R.cars.filter(function (x) { return x.di === +p[0]; })[0]; if (!f) return;
    pwSet(M.R, f, p[1], +p[2]); mdEnd(M);
  };
  A['mwf-x'] = function () { var M = UI.mw; if (M && M.R) mdEnd(M); };
})();
/* race speed: 1x was a lap every 3.3 s; now 6.7 s (the driver career's 1x), 4x and 16x (as fast as the old top speed) */
if (typeof MW !== 'undefined') MW.spd = [['1x', 1], ['4x', 4], ['16x', 16]];
(function () { if (typeof A === 'undefined' || !A['mw-go']) return; var g0 = A['mw-go']; A['mw-go'] = function (d) { var r = g0.apply(this, arguments), M = UI.mw; if (M && M.run && !M.run.spd0) { M.run.spd = MW.spd[0][1]; M.run.spd0 = 1; } return r; }; })();
(function () { if (typeof mwSimRest !== 'function') return; var s0 = mwSimRest; mwSimRest = function (S, M) { if (M.R && M.R.pw) M.R.pw.eng = 1; return s0.apply(this, arguments); }; })();

/* ---------- race modes on the cards ---------- */
var MWF_DOT = ['#7cc8ff', '#30a46c', '#e2342b'];
function mwfEff(key, v) {
  var s = function (x) { return (x > 0 ? '+' : '−') + Math.abs(x).toFixed(2) + 's'; };
  if (key === 'push') return v === 1 ? 'normal pace and wear' : s(P2.push.pace[v]) + ' a lap · tyres ' + (v ? '−' + Math.round((1 - 1 / P2.push.wear[v]) * 100) : '+' + Math.round((1 / P2.push.wear[v] - 1) * 100)) + '%';
  if (key === 'energyMode') return v === 1 ? 'battery stays level' : s(P2.energy.pace[v]) + ' a lap · battery ' + (v ? 'drains' : 'fills');
  return v === 1 ? 'normal fuel use' : s(P2.fuel.pace[v]) + ' a lap · ' + Math.round(Math.abs(P2.fuel.use[v] - 1) * 100) + '% ' + (v ? 'more' : 'less') + ' fuel';
}
/* the chooser for one mode: the race waits while it is open */
function mwfChooser(M, R, f, key) {
  var m = MWF.md.filter(function (x) { return x[0] === key; })[0], set = f.bot && f.bot[key] != null ? f.bot[key] : -1, now = raceMode(f, key);
  var op = function (v, nm, sub, col) { return '<button class="mwf-op' + (set === v ? ' on' : '') + '" style="--dc:' + col + '" data-act="mwf-md" data-v="' + f.di + '|' + key + '|' + v + '"><i></i><span><b>' + nm + '</b><small>' + sub + '</small></span></button>'; };
  return '<div class="mwr-ctl mwf-ch"><div class="mwf-cht"><b>' + m[1] + '</b><button data-act="mwf-x" aria-label="Close">✕</button></div>' +
    m[2].map(function (nm, v) { return op(v, nm, mwfEff(key, v), MWF_DOT[v]); }).join('') + op(-1, 'Engineer', 'he picks · now ' + m[2][now].toLowerCase(), '#8a93a6') + '</div>';
}
(function () {
  if (typeof mwrCtl !== 'function') return; var c0 = mwrCtl;
  mwrCtl = function (S, M, R, f) {
    if (f.dnf || f.fin || M.pick === f.di) return c0.apply(this, arguments);
    if (M.mwfMd && M.mwfMd.di === f.di) return mwfChooser(M, R, f, M.mwfMd.key);
    var b = f.bot || {};
    var rows = MWF.md.map(function (m) {
      var mine = b[m[0]] != null, now = raceMode(f, m[0]);
      return '<button data-mode="' + m[0] + '" class="mwf-row' + (mine ? ' set' : '') + '" data-act="mwf-open" data-v="' + f.di + '|' + m[0] + '" aria-label="' + m[1] + ': ' + m[2][now] + (mine ? '' : ', engineer') + '"><span>' + m[1] + (mine ? '' : '<small>auto</small>') + '</span><b class="pit-mode">' + m[3][now] + '</b>' +
        MWF_DOT.map(function (c, v) { return '<i class="' + (v === now ? 'on' : '') + '" style="--dc:' + c + '"></i>'; }).join('') + '</button>';
    }).join('');
    return '<div class="mwr-ctl mwf-ctl2">' + rows +
      (f.pitReq ? '<button class="mwr-box req" data-act="mw-stay" data-v="' + f.di + '">BOX ' + f.pitReq + ' · CANCEL</button>' : '<button class="mwr-box" data-act="mw-pick" data-v="' + f.di + '">BOX</button>') + '</div>';
  };
})();
(function () {
  if (typeof mwrSig !== 'function') return; var g0 = mwrSig;
  mwrSig = function (M, R, f) { var fm = fuelMargin(R, f); return g0.apply(this, arguments) + '|' + (M.mwfMd && M.mwfMd.di === f.di ? M.mwfMd.key : '') + '|' + raceMode(f, 'push') + raceMode(f, 'energyMode') + raceMode(f, 'fuelMode') + '|' + (fm < 0 ? 1 : 0) + '|' + (f.en < 0.15 ? 1 : 0); };
})();
(function () {
  if (typeof mwrStats !== 'function') return; var s0 = mwrStats;
  mwrStats = function (S, M, R, f) {
    var h = s0.apply(this, arguments); if (f.dnf || f.fin) return h;
    var life = mwfLeft(R, f);
    h = h.replace(/TYRE (\d+)% · \d+L/, function (m, p) { return 'TYRE ' + p + '% · ~' + life + ' laps'; });
    return h.replace(/FUEL ([+−-]?\d+\.\d)L/, 'FUEL $1 laps');
  };
})();

function mwfCss() {
  return '<style>' +
    '.mwf-dr .tg-head{margin-bottom:4px}.mwf-say{margin:2px 0 6px;font-style:italic;font-size:13.5px;line-height:1.35}.mwf-say b{font-style:normal}' +
    '.mwf-sl{padding:9px 0;border-top:1px solid var(--line)}.mwf-sl.hot{background:linear-gradient(90deg,#e1060010,transparent);margin:0 -10px;padding:9px 10px}' +
    '.mwf-lab{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}.mwf-lab b{font:italic 700 14px var(--disp);text-transform:uppercase;color:var(--ink)}.mwf-lab small{font-size:11px;color:var(--dim)}.mwf-lab em{margin-left:auto;font:700 9px var(--disp);letter-spacing:.12em;text-transform:uppercase;color:#fff;background:#e2342b;border-radius:4px;padding:2px 6px;font-style:normal}' +
    '.mwf-ctl{display:grid;grid-template-columns:38px 1fr 26px 38px;align-items:center;gap:8px;margin-top:6px}.mwf-ctl .btn{min-height:38px;width:38px;padding:0;font-size:18px}.mwf-ctl>b{font:800 15px var(--mono);text-align:center;color:var(--ink)}' +
    '.mwf-bar{position:relative;height:10px;border-radius:5px;background:linear-gradient(90deg,#4aa3ff66,#d9d3c6 50%,#ff7a4a66);box-shadow:inset 0 0 0 1px #0000000f}.mwf-bar i{position:absolute;z-index:2;top:50%;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:var(--fg);border:3px solid #fff;box-shadow:0 1px 5px #0006,0 0 0 1px var(--fg)}' +
    '.mwf-bar .mwf-band{position:absolute;top:-4px;bottom:-4px;border-radius:6px;background:#30a46c33;border:1px solid #30a46c;text-decoration:none}.mwf-bar s{position:absolute;top:50%;transform:translate(-50%,-50%);font:700 8px var(--mono);text-decoration:none;width:13px;height:13px;line-height:13px;text-align:center;border-radius:50%;background:#8884;color:var(--ink);z-index:1}' +
    '.mwf-h>span:last-child{flex:1}.mwf-h{display:flex;align-items:center;gap:4px;margin-top:6px;font-size:12px;font-weight:600;color:var(--ink)}.mwf-h .set-m{margin-right:4px;flex:none}.mwf-h.g0{color:#1f7a4d}.mwf-h.g1{color:#1f7a4d}.mwf-h.g3{color:#b46a00}.mwf-h.g4{color:#c22}' +
    '.mwf-est{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin:8px 0 2px;font-size:12.5px}.mwf-est .ok{color:#1f7a4d;font-weight:700}.mwf-note{margin:6px 2px 0;font-size:12px;color:var(--dim);line-height:1.4;flex-basis:100%}' +
    '.mwf-pu .pu-radio{margin-top:8px}.mwf-pu .pu-grid{grid-template-columns:repeat(auto-fill,minmax(92px,1fr))}' +
    '.mwf-tl{margin-top:10px;padding:8px 10px;border-radius:10px;background:var(--panel2,#8881)}.mwf-tl small{display:block;font:700 9px var(--disp);letter-spacing:.12em;text-transform:uppercase;color:var(--dim)}.mwf-tl>span{display:flex;gap:14px;margin:4px 0 2px}.mwf-tl em{display:flex;align-items:center;gap:5px;font-style:normal}.mwf-tl em b{font:800 15px var(--mono);color:var(--ink)}.mwf-tl p{margin:2px 0 0;font-size:11.5px;color:var(--dim)}' +
    '.mwr .mwf-ctl2{gap:4px}.mwf-row{display:flex;align-items:center;gap:7px;width:100%;border:1px solid var(--line);background:var(--panel2,#8881);border-radius:9px;padding:5px 8px;cursor:pointer;color:var(--ink)}' +
    '.mwf-row>span{flex:1;text-align:left;font:700 10px var(--disp);letter-spacing:.08em;text-transform:uppercase}.mwf-row small{margin-left:5px;font:600 8.5px var(--body,inherit);letter-spacing:.04em;text-transform:lowercase;color:var(--dim)}.mwf-row.set{border-color:var(--fg)}' +
    '.mwf-row i{width:9px;height:9px;border-radius:50%;background:var(--dc);opacity:.22;flex:none}.mwf-row i.on{width:13px;height:13px;opacity:1;box-shadow:0 0 0 2px var(--panel),0 0 0 3.5px var(--dc)}' +
    '.mwr .mwf-ch{position:absolute;inset:0;z-index:3;background:var(--panel);padding:10px 10px 10px 13px;gap:5px;justify-content:flex-start;overflow:auto}.mwf-ch .mwf-op{flex:1 1 0;min-height:0;max-height:58px}.mwf-cht{display:flex;align-items:center;justify-content:space-between}.mwf-cht b{font:italic 700 13px var(--disp);text-transform:uppercase}.mwf-cht button{border:0;background:transparent;font-size:14px;cursor:pointer;color:var(--ink);padding:2px 4px}' +
    '.mwf-op{display:flex;align-items:center;gap:7px;width:100%;text-align:left;border:1px solid var(--line);background:var(--panel);border-radius:9px;padding:4px 7px;cursor:pointer;color:var(--ink)}.mwf-op i{width:12px;height:12px;border-radius:50%;background:var(--dc);flex:none}' +
    '.mwf-op b{display:block;font:700 11px var(--disp);text-transform:uppercase;letter-spacing:.04em}.mwf-op small{display:block;font-size:9.5px;color:var(--dim);line-height:1.2}.mwf-op.on{border-color:var(--dc);box-shadow:inset 0 0 0 1px var(--dc);background:color-mix(in srgb,var(--dc) 12%,var(--panel))}' +
    '.mwf-pit{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:center;font-size:12.5px;margin:6px 0 2px}.mwf-pit span{display:inline-flex;align-items:center;gap:6px}.mwf-tb{display:inline-flex;align-items:center;gap:5px}' +
        /* phone race: the map shrinks to the room left, the whole race fits the screen */
    '.mwr.rfull .rmapc{display:flex;flex-direction:column;min-height:90px}.mwr .rmapc svg.rmap{flex:1 1 0;min-height:0;height:auto;width:100%}' +
    '</style>';
}
(function () {
  if (typeof vMwRace !== 'function') return; var v0 = vMwRace;
  vMwRace = function (S, M) { return mwfCss() + v0.apply(this, arguments); };
})();
