'use strict';
/* ===== 2.35.0 Manager race weekend: both cars, practice to flag (replaces the pit wall cards).
   Practice   three sessions. Each car has the three setup sliders (set91), starting from the engineers' setup. A run gives the
              driver's feedback per slider (direction and clicks, surer run by run: setAcc) and his confidence (setup %); you move
              the sliders between runs. Programme per car: balanced, qualifying trim or race trim (wk121). A timing sheet each run.
   Qualifying Q1, Q2, Q3. Before each, the run plan per car (two runs, one mid-session run, one late run) and the tow (wk121 /
              qual92). The sliders lock (parc fermé): the same setup is scored for qualifying and the race, as for the driver.
   Strategy   per car: the engineer's plan, the best one-stop and two-stop, and a different start tyre, with the time each is
              worth. The engineer still reacts to rain, safety cars and undercuts (brainPit keeps the plan as its baseline).
   Race       live: the circuit with every car, the timing tower, a panel per driver (pace, fuel, ERS, box on a chosen tyre,
              stay out), team orders, and the radio. It stops for a call (safety car, rain, worn tyres, a retirement, the two
              cars together) unless you turn the stops off.
   Result     the classification and what it did to the table.
   The weather for the weekend is drawn once and kept in the save (a reload does not reroll it). The rest of the weekend lives
   in memory: a reload goes back to the HQ and the weekend starts again from practice. ===== */
var MW = { spd: [['1x', 2], ['3x', 6], ['8x', 16]], ty: ['S', 'M', 'H', 'I', 'W'], fp: 3 };
function mwTeam(S) { return typeof offMyTeam === 'function' ? offMyTeam(S) : null; }
function mwMine(S, t) { return S.drivers.filter(function (d) { return d && d.team === t.id; }).slice(0, 2); }
function mwWeather(S, c) {
  var m = S.mgr, L = laps2(c);
  if (!m.mww || m.mww.s !== S.season || m.mww.r !== S.round) { m.mww = { s: S.season, r: S.round, w: genWeather2(c, L) }; }
  return m.mww.w;
}
function mwStart(S) {
  var t = mwTeam(S); if (!t || S.round >= seasonRounds(S)) return null;
  var ci = S.cal[S.round], c = circuitFor(S, ci), w = mwWeather(S, c), W = setWetOf(w), set = typeof setOn === 'function' && setOn(S), cars = {};
  mwMine(S, t).forEach(function (d) { cars[d.id] = { sl: set ? setEngSliders(S, t, d, ci, W) : null, runs: [], pct: null }; });
  return { rn: S.round, ci: ci, c: c, w: w, W: W, set: set, team: t.id, step: 'fp', fp: { n: 0, cars: cars, sheet: null }, Q: null, qn: 0, qrows: [], R: null, radio: [], auto: true, spd: 2, logI: 0 };
}
/* ---------- practice ---------- */
var MWFB = { w: ['Corners', 'Straights', 'wants more wing', 'wants less wing'], b: ['Balance', '', 'oversteer: wants it more stable', 'understeer: wants it pointier'], s: ['Kerbs', '', 'too stiff over the kerbs', 'too soft, lazy on change of direction'] };
function mwFpRun(S, M) {
  var t = S.teams[M.team], n = M.fp.n; if (n >= MW.fp || M.step !== 'fp') return false;
  mwMine(S, t).forEach(function (d) {
    var car = M.fp.cars[d.id]; if (!car || !car.sl) return;
    var acc = setAcc(S, t, d, n), ideal = setIdeal(S, t, M.ci, 'q', M.W.q), fb = {};
    SETK.forEach(function (k) {
      var diff = ideal[k] - car.sl[k], est = diff + setZ('mw|' + S.season + '|' + S.round + '|' + d.id + '|' + n + '|' + k) * (1 - acc) * 5, band = Math.max(0, Math.round((1 - acc) * 4));
      fb[k] = { est: Math.round(est), band: band, ok: Math.abs(est) < 1 && band <= 1 };
    });
    car.runs.push({ n: n + 1, acc: acc, fb: fb, sl: Object.assign({}, car.sl), pct: Math.round(setPctOf(M.c, ideal, car.sl)) });
    car.pct = car.runs[car.runs.length - 1].pct;
  });
  M.fp.n++;
  /* the timing sheet: every car on its current setup and programme, a practice lap (fuel and programme noise) */
  var Q = qkInit(S, M.ci, typeof qualiWet === 'function' ? qualiWet(M.w) : 0), rows = [];
  S.drivers.forEach(function (d) { var b = Q.base[d.id]; if (!b) return; rows.push({ di: d.id, t: M.c.base - 1.6 + b.t + 0.35 + rr(0, 0.45) + gauss() * 0.18 }); });
  rows.sort(function (a, b) { return a.t - b.t; }); M.fp.sheet = rows;
  return true;
}
function mwSlide(M, di, k, v) { var car = M.fp.cars[di]; if (!car || !car.sl || M.step !== 'fp' || SETK.indexOf(k) < 0) return false; car.sl[k] = clamp(car.sl[k] + v, 1, 20); return true; }
/* qualifying and the race use the player's sliders for his two cars (after set91 and wk121 have done their part) */
(function () {
  if (typeof qkInit !== 'function') return; var q0 = qkInit;
  qkInit = function (S, ci) {
    var Q = q0.apply(this, arguments);
    try {
      var M = typeof UI !== 'undefined' ? UI.mw : null; if (!M || M.ci !== ci || !M.set || !Q.setPct || !mwTeam(S)) return Q;
      Object.keys(M.fp.cars).forEach(function (id) {
        var car = M.fp.cars[id], d = S.drivers[id], old = Q.setPct[id]; if (!car || !car.sl || !d || !old) return;
        var t = S.teams[d.team], pq = setPctOf(M.c, setIdeal(S, t, ci, 'q', M.W.q), car.sl), pd = setPctOf(M.c, setIdeal(S, t, ci, 'r', 0), car.sl), pw = setPctOf(M.c, setIdeal(S, t, ci, 'r', 1), car.sl);
        Q.base[id].t += setTime(pq) - setTime(old.q);
        if (Q.setupD && Q.setupD[id] != null) Q.setupD[id] += setTime(pd) - setTime(old.d != null ? old.d : old.r);
        if (Q.setupW) Q.setupW[id] = setTime(pw) - setTime(pd);
        Q.setPct[id] = { q: Math.round(pq), r: Math.round(M.w && M.w.type === 'basah' ? pw : pd), d: Math.round(pd), w: Math.round(pw) };
      });
    } catch (e) { }
    return Q;
  };
})();
/* ---------- qualifying ---------- */
function mwQStart(S, M) { if (M.Q) return M.Q; M.Q = qkInit(S, M.ci, typeof qualiWet === 'function' ? qualiWet(M.w) : 0); M.step = 'q'; M.qn = 0; return M.Q; }
function mwQRun(S, M) {
  var Q = M.Q || mwQStart(S, M); if (M.qn >= 3) return null;
  var rows = qkSession(Q, null); M.qrows[M.qn] = rows; M.qn++;
  if (M.qn >= 3) M.grid = qkGrid(Q);
  return rows;
}
/* ---------- the race ---------- */
function mwRaceStart(S, M) {
  if (M.R) return M.R;
  if (!M.grid) { while (M.qn < 3) mwQRun(S, M); }
  var t = S.teams[M.team], R = makeRace2(S, M.ci, M.grid, { weather: M.w });
  R.cars.forEach(function (f) { engineerLap(R, f); });
  R.pw = { team: t.id, to: 'auto', log: [], seen: {}, sc: 0, wet: R.wet > PW.wet ? 1 : 0, ord: 0 };
  if (typeof toRaceInit === 'function' && typeof focOn === 'function' && focOn(S)) { toRaceInit(S, R); R.toSt[t.id] = { mode: 'free' }; }
  M.R = R; M.step = 'strat'; M.logI = 0;
  pwCars(R).forEach(function (f) { f.mwEng = { comp: f.comp, plan: f.plan.map(function (p) { return { lap: p.lap, comp: p.comp }; }) }; });
  return R;
}
/* strategy options without the engineer's noise: best one-stop, best two-stop, and the best one-stop on another start tyre */
function mwPlans(R, f) {
  var L = R.L, K = ['S', 'M', 'H'], cum = {}, pit = R.c.pit * P2.pitS + P2.stopTraffic, all = [];
  K.forEach(function (k) { var a = [0], t = 0; for (var n = 0; n < L; n++) { t += lossAt(f, R, k, (n + 0.5) * plannedWear(f, R)); a.push(t); } cum[k] = a; });
  K.forEach(function (a) { K.forEach(function (b) { if (a === b) return; var bt = 1e9, bx = 0; for (var x = 3; x <= L - 3; x++) { var t = cum[a][x] + cum[b][L - x] + pit; if (t < bt) { bt = t; bx = x; } } all.push({ seq: [a, b], cuts: [bx], t: bt }); }); });
  K.forEach(function (a) { K.forEach(function (b) { K.forEach(function (d) { if (a === b && b === d) return; var bt = 1e9, bx = 0, by = 0;
    for (var x = 3; x < L - 5; x++) for (var y = x + 3; y <= L - 3; y++) { var t = cum[a][x] + cum[b][y - x] + cum[d][L - y] + 2 * pit; if (t < bt) { bt = t; bx = x; by = y; } }
    all.push({ seq: [a, b, d], cuts: [bx, by], t: bt }); }); }); });
  all.sort(function (a, b) { return a.t - b.t; });
  var one = all.filter(function (p) { return p.seq.length === 2; }), two = all.filter(function (p) { return p.seq.length === 3; }), out = [];
  if (one[0]) out.push(Object.assign({ k: 'one', n: 'One stop' }, one[0]));
  if (two[0]) out.push(Object.assign({ k: 'two', n: 'Two stops' }, two[0]));
  var alt = one.filter(function (p) { return out.every(function (o) { return o.seq[0] !== p.seq[0]; }); })[0]; if (alt) out.push(Object.assign({ k: 'alt', n: 'Start on ' + COMP[alt.seq[0]].n.toLowerCase() }, alt));
  var best = out.reduce(function (a, p) { return Math.min(a, p.t); }, 1e9); out.forEach(function (p) { p.d = p.t - best; });
  return out;
}
function mwPlanTime(R, f, comp, plan) {
  var pit = R.c.pit * P2.pitS + P2.stopTraffic, t = 0, k = comp, from = 0, stops = plan.concat([{ lap: R.L, comp: null }]);
  stops.forEach(function (p) { var n = Math.max(0, p.lap - from); for (var i = 0; i < n; i++) t += lossAt(f, R, k, (i + 0.5) * plannedWear(f, R)); if (p.comp) { t += pit; k = p.comp; } from = p.lap; });
  return t;
}
function mwPick(R, f, p) {
  if (!p) { f.comp = f.mwEng.comp; f.plan = f.mwEng.plan.map(function (x) { return { lap: x.lap, comp: x.comp }; }); f.mwPlan = 'eng'; return; }
  f.comp = p.seq[0]; f.plan = []; for (var i = 1; i < p.seq.length; i++) f.plan.push({ lap: p.cuts[i - 1], comp: p.seq[i] }); f.mwPlan = p.k;
}
function mwPlanTxt(comp, plan) { return [comp].concat(plan.map(function (p) { return p.comp; })).map(function (k) { return COMP[k] ? COMP[k].n : k; }).join(' → ') + (plan.length ? ' · box ' + plan.map(function (p) { return 'L' + p.lap; }).join(', ') : ''); }
/* the radio: race events about your cars and the race */
function mwSay(M, t, imp, k) { M.radio.push({ lap: M.R ? Math.max(1, Math.min(M.R.L, M.R.lap)) : 0, t: t, imp: imp ? 1 : 0, k: k || '' }); if (M.radio.length > 60) M.radio.shift(); }
function mwReadLog(S, M) {
  var R = M.R, tid = M.team, name = function (di) { var d = S.drivers[di]; return d ? lastName(d) : '?'; };
  for (; M.logI < R.log.length; M.logI++) {
    var e = R.log[M.logI], mine = function (di) { return di != null && S.drivers[di] && S.drivers[di].team === tid; };
    if (e.k === 'pass' && mine(e.b)) mwSay(M, name(e.b) + ' passes ' + name(e.a) + ' for P' + e.pa + '.', 0, 'up');
    else if (e.k === 'pass' && mine(e.a)) mwSay(M, name(e.a) + ' loses a place to ' + name(e.b) + '.', 0, 'down');
    else if (e.k === 'pit' && mine(e.b)) mwSay(M, name(e.b) + ' pits for ' + (COMP[e.comp] ? COMP[e.comp].n.toLowerCase() : e.comp) + ' (' + (e.loss || 0).toFixed(1) + ' s).', 0, 'pit');
    else if (e.k === 'dnf' && mine(e.b)) mwSay(M, name(e.b) + ' is out: ' + ((e.tags || [])[0] || 'retired') + ((e.tags || [])[1] ? ' (' + e.tags[1] + ')' : '') + '.', 1, 'bad');
    else if (e.k === 'dnf' && e.p0 <= 6) mwSay(M, name(e.b) + ' retires from P' + e.p0 + '.', 0, '');
    else if (e.k === 'spin' && mine(e.b)) mwSay(M, name(e.b) + ' has spun.', 1, 'bad');
    else if (e.k === 'contact' && (mine(e.b) || mine(e.a))) mwSay(M, 'Contact: ' + name(e.b) + ' and ' + name(e.a) + '.', 1, 'bad');
    else if (e.k === 'dmg' && mine(e.b)) mwSay(M, name(e.b) + ': ' + (e.part === 'floor' ? 'floor damaged' : e.lv === 3 ? 'front wing lost' : e.lv === 2 ? 'front wing broken' : 'front wing damaged') + ', ' + e.loss.toFixed(1) + 's a lap slower. ' + (e.a != null ? 'Contact with ' + name(e.a) + '. ' : 'From the spin. ') + (e.part === 'floor' ? 'We cannot fix the floor in the race.' : 'A new wing costs ' + DMG.nose + 's more at his next stop.'), 1, 'bad');
    else if (e.k === 'nose' && mine(e.b)) mwSay(M, 'New front wing for ' + name(e.b) + ', ' + e.sec + 's more in the stop.', 1, '');
    else if (e.k === 'sc') mwSay(M, 'Safety car deployed.', 1, 'sc');
    else if (e.k === 'vsc') mwSay(M, 'Virtual safety car.', 1, 'sc');
    else if (e.k === 'restart') mwSay(M, 'Green flag, racing again.', 0, '');
  }
}
/* after each tick: does something need a call? (the pit wall rules, pw120) */
function mwCall(S, M) {
  var R = M.R, w = R.pw, mine = pwCars(R);
  if (R.sc && !w.sc) { w.sc = 1; return { k: 'sc', t: (R.sc === 'SC' ? 'Safety car' : 'Virtual safety car') + ': a cheap stop. Box now or stay out?' }; } if (!R.sc) w.sc = 0;
  var wet = R.wet > PW.wet ? 1 : 0; if (wet !== w.wet) { w.wet = wet; return { k: wet ? 'rain' : 'dry', t: wet ? 'Rain is coming in. Intermediates?' : 'The track is drying. Back to slicks?' }; }
  for (var i = 0; i < mine.length; i++) {
    var f = mine[i];
    if (f.dnf && !w.seen['dnf' + f.di]) { w.seen['dnf' + f.di] = 1; return { k: 'dnf', t: lastName(f.d) + ' has retired.' }; }
    if (!pwLive(f) || f.hold > 0 || f.pitReq) continue;
    var key = 'tyre' + f.di + '|' + f.stops;
    if (!w.seen[key] && f.lap >= 2 && R.L - f.lap > 1 && tyreHealth(f, R) < PW.tyre) { w.seen[key] = 1; return { k: 'tyre', t: lastName(f.d) + ': the tyres are going off (' + Math.round(tyreHealth(f, R) * 100) + '%).' }; }
  }
  var p = pwPair(R);
  if (p && p.a.lap >= 3 && p.a.lap === p.b.lap && raceOrderPos(R, p.a) + 1 === raceOrderPos(R, p.b) && (p.a.s - p.b.s) * (R.c.base || 90) < PW.mates && !(w.seen.mates > p.a.lap - PW.matesGap)) { w.seen.mates = p.a.lap; return { k: 'mates', t: 'Your cars are nose to tail: ' + lastName(p.a.d) + ' ahead of ' + lastName(p.b.d) + '. Team orders?' }; }
  return null;
}
function mwTick(S, M) {
  var R = M.R; if (R.done) return null;
  tick2(R); mwReadLog(S, M);
  var c = mwCall(S, M); if (c) mwSay(M, c.t, 1, 'call');
  return c;
}
/* ---------- screens ---------- */
function mwCss() {
  return '<style>.mw{--mw-acc:#f5c518}.mw .mw-head{display:flex;align-items:center;justify-content:space-between;gap:8px}.mw .mw-steps{display:flex;gap:4px;margin:6px 0 2px}.mw .mw-steps span{flex:1;height:4px;border-radius:2px;background:rgba(127,127,127,.25)}.mw .mw-steps span.on{background:var(--mw-acc)}' +
    '.mw .mw-sl{display:grid;grid-template-columns:86px 34px 1fr 34px;align-items:center;gap:6px;margin:4px 0}.mw .mw-sl .v{text-align:center;font-family:var(--mono,monospace);font-weight:700}.mw .mw-track{position:relative;height:8px;border-radius:4px;background:rgba(127,127,127,.2)}.mw .mw-track i{position:absolute;top:-3px;width:14px;height:14px;border-radius:50%;background:var(--mw-acc);transform:translateX(-50%)}' +
    '.mw .mw-fb{font-size:12px;opacity:.8;grid-column:1/-1;margin:-2px 0 4px 92px}.mw .mw-fb.ok{color:#30a46c;opacity:1}.mw table.t td{padding:5px 4px}.mw tr.cut td{border-top:2px dashed #e5484d}.mw tr.out{opacity:.45}' +
    '.mw .mw-map{width:100%;height:auto;display:block;background:#11161f;border-radius:14px}.mw .mw-map .road{fill:none;stroke:#2b3445;stroke-width:9;stroke-linejoin:round}.mw .mw-map .mid{fill:none;stroke:#3a4558;stroke-width:1;stroke-dasharray:4 6}' +
    '.mw .mw-map text{font:700 9px var(--mono,monospace);fill:#fff;text-anchor:middle}.mw .mw-map .lab rect{fill:#000;opacity:.75}.mw .mw-tower{max-height:300px;overflow:auto;font-size:13px}.mw .mw-tower td{padding:3px 4px}' +
    '.mw .mw-ty{display:inline-block;width:16px;height:16px;line-height:12px;border-radius:50%;border:2px solid;text-align:center;font:700 9px var(--mono,monospace)}.mw .mw-dp{display:grid;grid-template-columns:1fr 1fr;gap:8px}.mw .mw-stat{display:flex;justify-content:space-between;font-size:12px;margin:2px 0}' +
    '.mw .mw-mini{height:6px;border-radius:3px;background:rgba(127,127,127,.2);overflow:hidden;margin:2px 0 6px}.mw .mw-mini i{display:block;height:100%}.mw .mw-seg{display:flex;flex-wrap:wrap;gap:4px;margin:3px 0}.mw .mw-seg .btn{padding:5px 8px;font-size:11px;min-height:0}' +
    '.mw .mw-radio{font-size:13px;max-height:150px;overflow:auto}.mw .mw-radio p{margin:3px 0}.mw .mw-radio p.imp{font-weight:700}.mw .mw-call{background:#e5484d;color:#fff;border-radius:12px;padding:10px 12px;font-weight:700}' +
    '@media (max-width:560px){.mw .mw-dp{grid-template-columns:1fr}}</style>';
}
function mwHeader(S, M, title) {
  var st = ['fp', 'q', 'strat', 'race', 'res'], i = st.indexOf(M.step), t = S.teams[M.team];
  return '<div class="card stack" style="gap:4px"><div class="mw-head"><div><small class="dim">' + tagT(t) + ' Round ' + (M.rn + 1) + ' · ' + esc(M.c.name) + '</small><h2 style="margin:2px 0 0">' + title + '</h2></div>' +
    (M.step !== 'res' && M.step !== 'race' ? '<button class="btn sm" data-act="mw-sim">Simulate the rest</button>' : '') + '</div><div class="mw-steps">' + st.map(function (x, j) { return '<span class="' + (j <= i ? 'on' : '') + '"></span>'; }).join('') + '</div>' +
    '<small class="dim">' + mwWxTxt(M.w, M.R ? M.R.L : laps2(M.c)) + '</small></div>';
}
function mwWxTxt(w, L) { if (!w || w.type === 'kering') return 'Forecast: dry'; if (w.type === 'basah') return 'Forecast: wet start, drying from about lap ' + Math.max(1, Math.round(w.end)); return 'Forecast: rain likely around laps ' + Math.max(1, Math.round(w.start)) + '-' + Math.min(L, Math.round(w.end)); }
function mwName(d) { return esc(d.name); }
function vMwFp(S, M) {
  var t = S.teams[M.team], ds = mwMine(S, t), n = M.fp.n, wk = typeof wkState === 'function' ? wkState(S) : { prog: {} };
  var h = mwHeader(S, M, 'Practice ' + (n < MW.fp ? n + 1 : MW.fp) + ' of ' + MW.fp);
  ds.forEach(function (d) {
    var car = M.fp.cars[d.id], last = car && car.runs[car.runs.length - 1], prog = wk.prog[d.uid] || 'auto';
    h += '<div class="card stack" style="gap:6px"><div class="row sp"><b>' + mwName(d) + '</b><span class="mono">' + (car && car.pct != null ? 'Confidence ' + car.pct + '%' : 'No run yet') + '</span></div>';
    if (car && car.sl) SETK.forEach(function (k) {
      var fb = last && last.fb[k], v = car.sl[k];
      h += '<div class="mw-sl"><small>' + SETN[k][0] + '</small><button class="btn sm" data-act="mw-sl" data-v="' + d.id + '|' + k + '|-1">−</button><div class="mw-track"><i style="left:' + ((v - 1) / 19 * 100) + '%"></i></div><button class="btn sm" data-act="mw-sl" data-v="' + d.id + '|' + k + '|1">+</button>' +
        '<span class="mw-fb' + (fb && fb.ok ? ' ok' : '') + '">' + v + ' · ' + SETN[k][1] + ' ↔ ' + SETN[k][2] + (fb ? ' — ' + (fb.ok ? 'feels right' : (fb.est > 0 ? '+' : '') + fb.est + ' clicks' + (fb.band ? ' (±' + fb.band + ')' : '') + ' toward ' + (fb.est > 0 ? SETN[k][2] : SETN[k][1]).toLowerCase()) : '') + '</span></div>';
    });
    else h += '<p class="mhq-note">Setup work is not part of this season yet; the engineers set the car.</p>';
    h += '<small class="dim">Programme</small><div class="mw-seg">' + [['auto', 'Balanced'], ['quali', 'Qualifying trim'], ['race', 'Race trim']].map(function (x) { return '<button class="btn sm ' + (prog === x[0] ? 'pri' : '') + '" data-act="mw-prog" data-v="' + d.uid + '|' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div></div>';
  });
  if (M.fp.sheet) {
    var mine = {}; ds.forEach(function (d) { mine[d.id] = 1; }); var b0 = M.fp.sheet[0].t, last = 0;
    h += '<div class="card"><span class="mhq-sec">Timing sheet · practice ' + n + '</span><table class="t" style="margin-top:6px"><tbody>' + M.fp.sheet.map(function (r, i) { if (i >= 8 && !mine[r.di]) return ''; var d = S.drivers[r.di], gap = i - last > 1 ? '<tr><td colspan="4" class="dim" style="text-align:center">···</td></tr>' : ''; last = i; return gap + '<tr' + (mine[r.di] ? ' class="me"' : '') + '><td class="mono dim">' + (i + 1) + '</td><td>' + tagT(S.teams[d.team]) + ' ' + esc(lastName(d)) + '</td><td class="r mono">' + lapTxt(r.t) + '</td><td class="r mono dim">' + (i ? '+' + (r.t - b0).toFixed(3) : '') + '</td></tr>'; }).join('') + '</tbody></table></div>';
  }
  h += (n < MW.fp ? '<button class="btn pri wide" data-act="mw-fp">Run practice ' + (n + 1) + '</button>' : '') + '<button class="btn wide' + (n >= MW.fp ? ' pri' : '') + '" data-act="mw-q0">' + (n < MW.fp ? 'Skip to qualifying (setup locks)' : 'Go to qualifying (setup locks)') + '</button>';
  return h;
}
function lapTxt(t) { var m = Math.floor(t / 60), s = t - m * 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(3); }
function vMwQ(S, M) {
  var t = S.teams[M.team], ds = mwMine(S, t), qn = M.qn, Q = M.Q, wk = wkState(S), mine = {}; ds.forEach(function (d) { mine[d.id] = 1; });
  var h = mwHeader(S, M, qn < 3 ? 'Qualifying · ' + QNAME[qn] : 'Qualifying · the grid');
  if (qn < 3) {
    var alive = Q.alive;
    ds.forEach(function (d) {
      var inn = alive.indexOf(d.id) >= 0, ql = wk.ql[d.uid] || {}, runs = ql.runs || 'auto';
      h += '<div class="card stack" style="gap:6px"><div class="row sp"><b>' + mwName(d) + '</b><span class="mono dim">' + (inn ? 'In ' + QNAME[qn] : 'Out') + (Q.setPct && Q.setPct[d.id] ? ' · setup ' + Q.setPct[d.id].q + '%' : '') + '</span></div>' +
        (inn ? '<div class="mw-seg">' + [['auto', 'Engineer'], ['two', 'Two runs'], ['mid', 'One run mid-session'], ['late', 'One late run']].map(function (x) { return '<button class="btn sm ' + (runs === x[0] ? 'pri' : '') + '" data-act="mw-ql" data-v="' + d.uid + '|' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' +
        (M.c.pw >= 0.5 ? '<div class="mw-seg"><button class="btn sm ' + (ql.tow ? 'pri' : '') + '" data-act="mw-tow" data-v="' + d.uid + '">Tow from the team-mate' + (ql.tow ? ' ✓' : '') + '</button></div>' : '') : '') + '</div>';
    });
    h += '<p class="mhq-note" style="padding:0 4px">Two runs: two tries. A mid-session run saves a set of softs but the track is slower. One late run gets the fastest track, but a yellow flag at the end leaves no time.</p>';
  }
  var rows = M.qrows[qn - 1];
  if (rows) {
    var cut = qn - 1 < 2 ? QK.cut[qn - 1] : 99, b0 = rows[0].lap;
    h += '<div class="card"><span class="mhq-sec">' + QNAME[qn - 1] + ' result</span><div class="mw-tower" style="max-height:none"><table class="t"><tbody>' + rows.map(function (r, i) { var d = S.drivers[r.di]; return '<tr class="' + (mine[r.di] ? 'me ' : '') + (i === cut ? 'cut ' : '') + (i >= cut ? 'out' : '') + '"><td class="mono dim" style="width:24px">' + (i + 1) + '</td><td>' + tagT(S.teams[d.team]) + ' ' + esc(lastName(d)) + (r.ev === 'kuning' ? ' <small style="color:#e5484d">yellow</small>' : r.ev === 'trafik' ? ' <small class="dim">traffic</small>' : '') + '</td><td class="r mono">' + lapTxt(r.lap) + '</td><td class="r mono dim">' + (i ? '+' + (r.lap - b0).toFixed(3) : '') + '</td></tr>'; }).join('') + '</tbody></table></div></div>';
  }
  if (qn < 3) h += '<button class="btn pri wide" data-act="mw-q">Run ' + QNAME[qn] + '</button>';
  else {
    h += '<div class="card"><span class="mhq-sec">Starting grid</span><p style="margin:6px 0 0">' + ds.map(function (d) { return '<b>' + esc(lastName(d)) + '</b> P' + (M.grid.indexOf(d.id) + 1); }).join(' · ') + '</p></div>';
    h += '<button class="btn pri wide" data-act="mw-strat">Race strategy →</button>';
  }
  return h;
}
function vMwStrat(S, M) {
  var R = M.R, h = mwHeader(S, M, 'Race strategy');
  if (R.wet > 0.28) h += '<div class="card"><p style="margin:0">The race starts wet: both cars start on ' + COMP[pwCars(R)[0].comp].n.toLowerCase() + 's and the engineers will call the change to slicks. You can still box them yourself in the race.</p></div>';
  else pwCars(R).forEach(function (f) {
    var opts = mwPlans(R, f), cur = f.mwPlan || 'eng', best = opts.reduce(function (a, p) { return Math.min(a, p.t); }, 1e9), et = mwPlanTime(R, f, f.mwEng.comp, f.mwEng.plan) - best;
    h += '<div class="card stack" style="gap:6px"><div class="row sp"><b>' + mwName(f.d) + '</b><span class="mono dim">P' + f.grid + ' on the grid</span></div>' +
      '<button class="btn sm' + (cur === 'eng' ? ' pri' : '') + '" style="text-align:left" data-act="mw-plan" data-v="' + f.di + '|eng">Engineer: ' + mwPlanTxt(f.mwEng.comp, f.mwEng.plan) + ' <span class="dim">(' + (et > 0.05 ? '+' + et.toFixed(1) + ' s' : 'on the best') + ')</span></button>' +
      opts.map(function (p) { return '<button class="btn sm' + (cur === p.k ? ' pri' : '') + '" style="text-align:left" data-act="mw-plan" data-v="' + f.di + '|' + p.k + '">' + p.n + ': ' + mwPlanTxt(p.seq[0], p.seq.slice(1).map(function (k, i) { return { comp: k, lap: p.cuts[i] }; })) + (p.d > 0.05 ? ' <span class="dim">(+' + p.d.toFixed(1) + ' s)</span>' : (opts.indexOf(p) === opts.findIndex(function (o) { return o.d <= 0.05; }) ? ' <span class="dim">(fastest on paper)</span>' : ' <span class="dim">(same time)</span>')) + '</button>'; }).join('') + '</div>';
  });
  h += '<p class="mhq-note" style="padding:0 4px">The engineers follow the plan and still react to rain, safety cars and undercuts. Times are on paper, without traffic.</p>';
  return h + '<button class="btn pri wide" data-act="mw-go">Lights out →</button>';
}
function mwMapSVG(R) {
  var T = buildTrack(R.ci), mine = {}; pwCars(R).forEach(function (f) { mine[f.di] = 1; });
  var cars = R.cars.slice().sort(function (a, b) { return (mine[a.di] ? 1 : 0) - (mine[b.di] ? 1 : 0); }).map(function (f) { return '<g id="mwc' + f.di + '">' + (mine[f.di] ? '<circle r="9" fill="none" stroke="#fff" stroke-width="1.5" opacity=".8"/>' : '') + '<circle r="' + (mine[f.di] ? 6 : 4.2) + '" fill="' + f.t.color + '" stroke="#000" stroke-width=".8"/>' + (mine[f.di] ? '<g class="lab" transform="translate(0 -16)"><rect x="-14" y="-7" width="28" height="13" rx="3"/><text y="3">' + esc(f.d.code || lastName(f.d).slice(0, 3).toUpperCase()) + '</text></g>' : '') + '</g>'; }).join('');
  return '<svg class="mw-map" viewBox="0 0 400 240" aria-label="Circuit map"><path class="road" d="' + T.d + '"/><path class="mid" d="' + T.d + '"/>' + cars + '</svg>';
}
function mwDraw(M, al) {
  var R = M.R, T = buildTrack(R.ci);
  R.cars.forEach(function (f) {
    var g = document.getElementById('mwc' + f.di); if (!g) return;
    if (f.dnf) { g.style.display = 'none'; return; }
    var s = f.fin ? R.L : f.sPrev + (f.s - f.sPrev) * al, fr = s - Math.floor(s), a = posAt(T, fr < 0 ? fr + 1 : fr);
    g.setAttribute('transform', 'translate(' + a[0].toFixed(1) + ' ' + a[1].toFixed(1) + ')'); g.style.opacity = f.hold > 0 ? 0.45 : 1;
  });
}
function mwTowerHTML(S, M) {
  var R = M.R, ord = trackOrder(R), gap = 0, mine = {}; pwCars(R).forEach(function (f) { mine[f.di] = 1; });
  var near = {}; ord.forEach(function (f, i) { if (mine[f.di]) { near[i - 1] = near[i] = near[i + 1] = 1; } }); var last = -1;
  return '<table class="t"><tbody>' + ord.map(function (f, i) {
    if (i && !f.dnf) gap += f.gA != null && f.gA < 90 ? f.gA : 0;
    if (!M.fullT && i >= 3 && !near[i]) return '';
    var dots = i - last > 1 ? '<tr><td colspan="4" class="dim" style="text-align:center;padding:0">···</td></tr>' : ''; last = i;
    var k = f.comp, col = COMP[k] ? COMP[k].col : '#888', age = Math.max(0, f.lap - Math.max(1, f.lastPit + 1));
    return dots + '<tr' + (mine[f.di] ? ' class="me"' : '') + '><td class="mono dim" style="width:22px">' + (f.dnf ? '—' : i + 1) + '</td><td>' + tagT(f.t) + ' ' + esc(lastName(f.d)) + (f.hold > 0 && !f.dnf ? ' <small class="dim">PIT</small>' : '') + '</td><td><span class="mw-ty" style="border-color:' + col + '">' + k + '</span> <small class="dim mono">' + age + '</small></td><td class="r mono">' + (f.dnf ? 'OUT' : i === 0 ? 'Lap ' + Math.min(R.L, f.lap) : '+' + gap.toFixed(1)) + '</td></tr>';
  }).join('') + '</tbody></table>';
}
function mwPanelStats(R, f) {
  var h = tyreHealth(f, R), fm = fuelMargin(R, f), col = h > 0.5 ? '#30a46c' : h > 0.25 ? '#f5a524' : '#e5484d';
  return '<div class="mw-stat"><b>P' + (f.dnf ? '—' : raceOrderPos(R, f)) + ' · ' + esc(lastName(f.d)) + '</b><span class="mono">' + (f.dnf ? 'OUT' : (f.gA < 90 ? '↑ ' + f.gA.toFixed(1) : 'Leader') + (f.gB < 90 ? ' ↓ ' + f.gB.toFixed(1) : '')) + '</span></div>' +
    '<div class="mw-stat"><span>Tyres ' + (COMP[f.comp] ? COMP[f.comp].n : f.comp) + '</span><span class="mono">' + Math.round(h * 100) + '%</span></div><div class="mw-mini"><i style="width:' + Math.round(h * 100) + '%;background:' + col + '"></i></div>' +
    '<div class="mw-stat"><span>Fuel</span><span class="mono" style="color:' + (fm < 0 ? '#e5484d' : 'inherit') + '">' + (fm >= 0 ? '+' : '') + fm.toFixed(1) + ' laps</span></div>' +
    '<div class="mw-stat"><span>Battery</span><span class="mono">' + Math.round((f.en || 0) * 100) + '%</span></div>' +
    (f.engT != null && f.engT > 0.8 ? '<div class="mw-stat" style="color:#e5484d"><span>Engine</span><span>hot</span></div>' : '') +
    '<div class="mw-stat dim"><span>' + (f.pitReq ? 'Boxing for ' + (COMP[f.pitReq] ? COMP[f.pitReq].n.toLowerCase() : f.pitReq) : f.plan && f.plan.length ? 'Plan: box lap ' + f.plan[0].lap + ' for ' + (COMP[f.plan[0].comp] ? COMP[f.plan[0].comp].n.toLowerCase() : f.plan[0].comp) + 's' : 'No stop planned') + '</span></div>';
}
function mwPanelCtl(R, f) {
  if (f.dnf || f.fin) return '';
  var b = f.bot || {}, seg = function (key, labs) { var cur = b[key] == null ? -1 : b[key]; return '<div class="mw-seg">' + labs.map(function (x, i) { var v = i - 1; return '<button class="btn sm ' + (cur === v ? 'pri' : '') + '" data-act="mw-mode" data-v="' + f.di + '|' + key + '|' + v + '">' + x + '</button>'; }).join('') + '</div>'; };
  return '<small class="dim">Pace</small>' + seg('push', ['Auto', 'Conserve', 'Standard', 'Attack']) + '<small class="dim">Fuel</small>' + seg('fuelMode', ['Auto', 'Lean', 'Std', 'Rich']) + '<small class="dim">ERS</small>' + seg('energyMode', ['Auto', 'Harvest', 'Balanced', 'Deploy']) +
    '<small class="dim">Pit</small><div class="mw-seg">' + MW.ty.map(function (k) { return '<button class="btn sm" data-act="mw-box" data-v="' + f.di + '|' + k + '" style="border-color:' + COMP[k].col + '">Box ' + k + '</button>'; }).join('') + (f.pitReq ? '<button class="btn sm" data-act="mw-stay" data-v="' + f.di + '">Stay out</button>' : '') + '</div>';
}
function mwCtlSig(R, f) { var b = f.bot || {}; return [f.dnf ? 1 : 0, f.fin ? 1 : 0, b.push, b.fuelMode, b.energyMode, f.pitReq || ''].join('|'); }
function vMwRace(S, M) {
  var R = M.R, cars = pwCars(R);
  var h = '<div class="card stack" style="gap:6px"><div class="mw-head"><div><small class="dim">' + esc(M.c.name) + '</small><h2 style="margin:0" id="mw-lap"></h2></div><div class="mw-seg" id="mw-spd"></div></div><div id="mw-callbox"></div>' + mwMapSVG(R) + '</div>';
  h += '<div class="card"><span class="mhq-sec">Radio</span><div class="mw-radio" id="mw-radio"></div></div>';
  h += '<div class="card"><div class="row sp"><span class="mhq-sec" style="margin:0">Timing</span><button class="btn sm" data-act="mw-full">' + (M.fullT ? 'Around my cars' : 'Full order') + '</button></div><div class="mw-tower" id="mw-tower" style="max-height:none"></div></div>';
  h += '<div class="mw-dp">' + cars.map(function (f, i) { return '<div class="card" style="padding:10px"><div id="mw-st' + i + '"></div><div id="mw-ct' + i + '"></div></div>'; }).join('') + '</div>';
  h += '<div class="card stack" style="gap:6px"><span class="mhq-sec">Team orders</span><div class="mw-seg" id="mw-to"></div><small class="dim" id="mw-tomsg"></small></div>';
  h += '<button class="btn wide" data-act="mw-fin">Let the engineers finish the race</button>';
  return h;
}
function mwPaint(S, M, full) {
  var R = M.R, now = Date.now(), el = function (id) { return document.getElementById(id); };
  if (!el('mw-lap')) return;
  el('mw-lap').textContent = R.done ? 'Chequered flag' : 'Lap ' + Math.min(R.L, Math.max(1, R.lap)) + ' / ' + R.L + (R.sc ? ' · ' + R.sc : '') + (R.wet > PW.wet ? ' · wet' : '');
  var run = M.run || {}, sp = (run.pause ? 'p' : run.spd) + '|' + M.auto + '|' + R.done;
  if (full || M._sp !== sp) { M._sp = sp; el('mw-spd').innerHTML = R.done ? '<button class="btn sm pri" data-act="mw-res">See the result</button>' : '<button class="btn sm ' + (run.pause ? 'pri' : '') + '" data-act="mw-pause">' + (run.pause ? '▶ Go' : '❚❚') + '</button>' + MW.spd.map(function (x) { return '<button class="btn sm ' + (!run.pause && run.spd === x[1] ? 'pri' : '') + '" data-act="mw-spd" data-v="' + x[1] + '">' + x[0] + '</button>'; }).join('') + '<button class="btn sm" data-act="mw-next">Next call ⏭</button><button class="btn sm ' + (M.auto ? 'pri' : '') + '" data-act="mw-auto" title="Stop for calls">Stops ' + (M.auto ? 'on' : 'off') + '</button>'; }
  var cb = M.call ? '<div class="mw-call">' + esc(M.call.t) + '</div>' : ''; if (full || M._cb !== cb) { M._cb = cb; el('mw-callbox').innerHTML = cb; }
  if (!full && now - (M._pt || 0) < 250) return; M._pt = now;
  pwCars(R).forEach(function (f, i) { var a = el('mw-st' + i), b = el('mw-ct' + i); if (a) a.innerHTML = mwPanelStats(R, f); var sg = mwCtlSig(R, f); if (b && (full || b._sg !== sg)) { b._sg = sg; b.innerHTML = mwPanelCtl(R, f); } });
  var to = R.pw.to + '|' + pwCars(R).filter(pwLive).length; if (full || M._to !== to) { M._to = to; el('mw-to').innerHTML = pwCars(R).filter(pwLive).length === 2 ? [['free', 'Let them race'], ['hold', 'Hold position'], ['swap', 'Swap them']].map(function (x) { return '<button class="btn sm ' + (R.pw.to === x[0] ? 'pri' : '') + '" data-act="mw-to" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') : '<small class="dim">Only one car running.</small>'; }
  el('mw-tomsg').textContent = M.toMsg || '';
  var rl = M.radio.length; if (full || M._rl !== rl) { M._rl = rl; el('mw-radio').innerHTML = M.radio.slice(-4).reverse().map(function (x) { return '<p class="' + (x.imp ? 'imp' : '') + '"><span class="dim mono">L' + x.lap + '</span> ' + esc(x.t) + '</p>'; }).join('') || '<p class="dim">Quiet so far.</p>'; }
  el('mw-tower').innerHTML = mwTowerHTML(S, M);
}
function mwLoop(now) {
  var M = UI.mw; UI.mwRaf = 0;
  if (!M || !M.R || UI.screen !== 'mw' || M.step !== 'race') return;
  var R = M.R, run = M.run, dt = run.last ? Math.min(0.1, (now - run.last) / 1000) : 0; run.last = now;
  if (!run.pause && !R.done) {
    run.acc += dt * 3 * run.spd;
    while (run.acc >= 1 && !R.done) { run.acc -= 1; var c = mwTick(S, M); if (c && M.auto) { M.call = c; run.pause = true; run.acc = 0; break; } }
  }
  if (R.done && !run.done) { run.done = true; mwSay(M, 'Chequered flag.', 1, ''); }
  mwDraw(M, run.pause || R.done ? 1 : Math.min(1, run.acc));
  mwPaint(S, M, false);
  if (!run.pause && !R.done) UI.mwRaf = requestAnimationFrame(mwLoop);
}
function mwGo(M) { if (!M.run) return; M.run.pause = false; M.run.last = 0; M.call = null; if (!UI.mwRaf) UI.mwRaf = requestAnimationFrame(mwLoop); mwPaint(S, M, true); }
function vMwRes(S, M) {
  var R = M.R, t = S.teams[M.team], mine = {}; pwCars(R).forEach(function (f) { mine[f.di] = 1; });
  var h = mwHeader(S, M, 'Result'), w = R.cls[0];
  h += '<div class="card stack"><p style="margin:0"><b>' + esc(w.d.name) + '</b> wins for ' + esc(w.t.name) + '. ' + pwCars(R).map(function (f) { return esc(lastName(f.d)) + ' ' + (f.dnf ? 'DNF' : 'P' + f.pos) + ' (from P' + f.grid + ')'; }).join(' · ') + '</p>' +
    '<p style="margin:0" class="dim">' + esc(t.name) + ' now P' + (teamStandings(S).indexOf(t) + 1) + ' with ' + t.pts + ' pts.</p></div>';
  h += '<div class="card"><table class="t"><tbody>' + R.cls.map(function (f, i) { var pts = (typeof PTS !== 'undefined' && !f.dnf && PTS[i]) || 0; return '<tr' + (mine[f.di] ? ' class="me"' : '') + '><td class="mono dim" style="width:24px">' + (f.dnf ? '—' : i + 1) + '</td><td>' + tagT(f.t) + ' ' + esc(lastName(f.d)) + '</td><td class="r mono">' + (f.dnf ? '<span class="dim">DNF</span>' : f.grid - f.pos > 0 ? '<span style="color:#30a46c">▲' + (f.grid - f.pos) + '</span>' : f.grid - f.pos < 0 ? '<span style="color:#e5484d">▼' + (f.pos - f.grid) + '</span>' : '<span class="dim">–</span>') + '</td><td class="r mono">' + (pts ? '+' + pts : '') + '</td></tr>'; }).join('') + '</tbody></table></div>';
  return h + '<button class="btn pri wide" data-act="mw-done">Back to HQ</button>';
}
function vMw() {
  var M = UI.mw, h;
  if (M.step === 'fp') h = vMwFp(S, M); else if (M.step === 'q') h = vMwQ(S, M); else if (M.step === 'strat') h = vMwStrat(S, M); else if (M.step === 'race') h = vMwRace(S, M); else h = vMwRes(S, M);
  return (typeof mhqCss === 'function' ? mhqCss() : '') + mwCss() + '<div class="mw mhq"><div class="stack" style="padding:12px;max-width:760px;margin:0 auto">' + h + '</div></div>';
}
/* simulate the rest of the weekend from wherever it is */
function mwSimRest(S, M) {
  if (M.step === 'fp' || M.step === 'q') { if (!M.Q) mwQStart(S, M); while (M.qn < 3) mwQRun(S, M); }
  if (!M.R) mwRaceStart(S, M);
  while (!M.R.done) mwTick(S, M);
  M.step = 'res'; pwFinish(S, M.R); M.fin = true;
}
(function () {
  if (typeof A === 'undefined') return;
  var go = function (f) { return function (d) { var M = UI.mw; if (!M || !mwTeam(S)) return; f(M, d); render(); }; };
  A['mw-go0'] = function () { var M = mwStart(S); if (!M) return; UI.mw = M; UI.screen = 'mw'; save(); render(); try { window.scrollTo(0, 0); } catch (e) { } };
  A['mw-fp'] = go(function (M) { mwFpRun(S, M); });
  A['mw-sl'] = go(function (M, d) { var p = String(d.v).split('|'); mwSlide(M, +p[0], p[1], +p[2]); });
  A['mw-prog'] = go(function (M, d) { var p = String(d.v).split('|'); wkSetProg(S, p[0], p[1]); });
  A['mw-q0'] = go(function (M) { mwQStart(S, M); try { window.scrollTo(0, 0); } catch (e) { } });
  A['mw-ql'] = go(function (M, d) { var p = String(d.v).split('|'); wkSetQl(S, p[0], p[1], null); });
  A['mw-tow'] = go(function (M, d) { var q = wkState(S).ql[d.v] || {}; wkSetQl(S, d.v, q.runs || 'auto', !q.tow); });
  A['mw-q'] = go(function (M) { mwQRun(S, M); });
  A['mw-strat'] = go(function (M) { mwRaceStart(S, M); try { window.scrollTo(0, 0); } catch (e) { } });
  A['mw-plan'] = go(function (M, d) { var p = String(d.v).split('|'), f = M.R.cars.filter(function (x) { return x.di === +p[0]; })[0]; if (!f) return; mwPick(M.R, f, p[1] === 'eng' ? null : mwPlans(M.R, f).filter(function (o) { return o.k === p[1]; })[0]); });
  A['mw-go'] = function () { var M = UI.mw; if (!M || !M.R) return; M.step = 'race'; M.run = { spd: 2, acc: 0, last: 0, pause: false }; mwSay(M, 'Lights out!', 1, ''); render(); mwGo(M); };
  var live = function (f) { return function (d) { var M = UI.mw; if (!M || !M.R) return; f(M, d); mwPaint(S, M, true); }; };
  var car = function (M, di) { return M.R.cars.filter(function (x) { return x.di === +di; })[0]; };
  A['mw-pause'] = live(function (M) { if (M.run.pause) mwGo(M); else { M.run.pause = true; } });
  A['mw-spd'] = live(function (M, d) { M.run.spd = +d.v; if (M.run.pause) mwGo(M); });
  A['mw-full'] = function () { var M = UI.mw; if (!M) return; M.fullT = !M.fullT; render(); };
  A['mw-auto'] = live(function (M) { M.auto = !M.auto; });
  A['mw-next'] = live(function (M) { var R = M.R, c = null; for (var n = 0; n < 200000 && !R.done; n++) { c = mwTick(S, M); if (c) break; } M.call = c; M.run.pause = true; M.run.acc = 0; mwDraw(M, 1); if (R.done && !M.run.done) { M.run.done = true; mwSay(M, 'Chequered flag.', 1, ''); } });
  A['mw-mode'] = live(function (M, d) { var p = String(d.v).split('|'), f = car(M, p[0]); if (f) pwSet(M.R, f, p[1], +p[2]); });
  A['mw-box'] = live(function (M, d) { var p = String(d.v).split('|'), f = car(M, p[0]); if (f && pwBox(M.R, f, p[1])) { mwSay(M, lastName(f.d) + ', box box, ' + COMP[p[1]].n.toLowerCase() + 's.', 0, 'pit'); M.call = null; } });
  A['mw-stay'] = live(function (M, d) { var f = car(M, d.v); if (f && pwStay(M.R, f)) { mwSay(M, lastName(f.d) + ', stay out.', 0, ''); M.call = null; } });
  A['mw-to'] = live(function (M, d) { var r = pwOrder(S, M.R, d.v); M.toMsg = r === 'refused' ? 'He will not move over: the senior man, ahead in the championship.' : r === false ? 'Not possible now: they must run nose to tail, on the same lap.' : ''; if (r === true && d.v === 'swap') mwSay(M, 'Team order: swap. Done.', 1, ''); M.call = null; });
  A['mw-fin'] = function () { var M = UI.mw; if (!M || !M.R) return; if (UI.mwRaf) { cancelAnimationFrame(UI.mwRaf); UI.mwRaf = 0; } while (!M.R.done) mwTick(S, M); A['mw-res'](); };
  A['mw-res'] = function () { var M = UI.mw; if (!M || !M.R || !M.R.done) return; if (UI.mwRaf) { cancelAnimationFrame(UI.mwRaf); UI.mwRaf = 0; } if (!M.fin) { pwFinish(S, M.R); M.fin = true; save(); } M.step = 'res'; render(); try { window.scrollTo(0, 0); } catch (e) { } };
  A['mw-sim'] = function () { var M = UI.mw; if (!M) return; mwSimRest(S, M); save(); render(); };
  A['mw-done'] = function () { UI.mw = null; UI.screen = 'hub'; UI.mtab = 'hq'; save(); render(); };
  /* the HQ's race weekend button opens this weekend instead of the old pit wall */
  if (typeof render === 'function') { var r0 = render; render = function () {
    if (UI.screen === 'mw') { if (!UI.mw || !S || !mwTeam(S) && !(UI.mw && UI.mw.fin)) { UI.screen = 'hub'; UI.mw = null; return r0.apply(this, arguments); } applyTheme(); $app.innerHTML = '<div class="app">' + vMw() + '</div>'; if (UI.mw.step === 'race' && UI.mw.R) { mwDraw(UI.mw, 1); mwPaint(S, UI.mw, true); if (UI.mw.run && !UI.mw.run.pause && !UI.mwRaf) UI.mwRaf = requestAnimationFrame(mwLoop); } return; }
    return r0.apply(this, arguments);
  }; }
  if (typeof vMhq === 'function') { var v0 = vMhq; vMhq = function () { return v0.apply(this, arguments).replace('data-act="pw-go">Race weekend →', 'data-act="mw-go0">Race weekend →'); }; }
})();
