/* ===== 3.0-c1: the pit wall, race control for both of the player's cars (functional layer; the race screen is plain).
   The race runs on the same engine as any other. The player's calls go through the engine's own controls:
     modes        push / fuel / energy per car (setRaceMode; -1 hands it back to the engineer)
     box / stay   box now on a tyre of his choice, or keep a car out for two more laps (the engineer's plan otherwise)
     team orders  hold position, let them race, or swap. A swap is refused by rule, not dice, when the driver ahead is
                  the senior man (30 or older, rated at least as high, and ahead in the championship).
   The race stops for a call ("run to the next call") on: safety car, rain, a car's tyres going off, a retirement,
   and the two cars running together. Both cars otherwise run on the engineer's plan, exactly as an AI team. ===== */
var PW = { v: 1, tyre: 0.22, mates: 1.0, matesGap: 5, wet: 0.2, stay: 2, senior: 30 };
function pwTeam(S) { return typeof offMyTeam === 'function' ? offMyTeam(S) : null; }
function pwCars(R) { return R.cars.filter(function (f) { return f.team === R.pw.team; }); }
function pwLive(f) { return !f.fin && !f.dnf; }
function pwStart(S) {
  var t = pwTeam(S); if (!t || S.round >= seasonRounds(S)) return null;
  var ci = S.cal[S.round], R = makeRace2(S, ci, qualiGrid2(S, ci), {});
  R.cars.forEach(function (f) { engineerLap(R, f); });
  R.pw = { team: t.id, to: 'auto', log: [], seen: {}, sc: 0, wet: R.wet > PW.wet ? 1 : 0, ord: 0 };
  if (typeof toRaceInit === 'function' && typeof focOn === 'function' && focOn(S)) { toRaceInit(S, R); R.toSt[t.id] = { mode: 'free' }; }
  return R;
}
function pwNote(R, f, k, x) { R.pw.log.push(Object.assign({ lap: f ? f.lap : R.lap, k: k, di: f ? f.di : null }, x || {})); }
function pwSet(R, f, key, val) { if (!R.pw || f.team !== R.pw.team) return false; var ok = setRaceMode(R, f, key, val); if (ok) { R.pw.ord++; pwNote(R, f, 'mode', { key: key, v: val }); } return ok; }
function pwBox(R, f, comp) {
  if (!R.pw || f.team !== R.pw.team || !pwLive(f) || f.hold > 0) return false;
  var rem = R.L - f.lap + 1; if (rem < 1) return false;
  var k = comp && COMP2[comp] ? comp : chooseComp(f, R, rem);
  f.pitReq = k; f.plan = []; f.why = 'wall'; f.noPitUntil = 0; R.pw.ord++; pwNote(R, f, 'box', { comp: k });
  return k;
}
function pwStay(R, f) {
  if (!R.pw || f.team !== R.pw.team || !pwLive(f) || f.hold > 0) return false;
  f.pitReq = null; f.noPitUntil = f.lap + PW.stay; R.pw.ord++; pwNote(R, f, 'stay'); return true;
}
function pwPair(R) { var c = pwCars(R).filter(pwLive); if (c.length !== 2) return null; var a = c[0].s >= c[1].s ? c[0] : c[1]; return { a: a, b: a === c[0] ? c[1] : c[0] }; }
/* does the driver ahead let his team-mate by? a rule: the senior man ahead in the championship says no */
function pwObeys(S, g, f) {
  var ds = driverStandings(S), pg = ds.indexOf(g.d), pf = ds.indexOf(f.d);
  return !(g.d.age >= PW.senior && ovr(g.d) >= ovr(f.d) && pg >= 0 && pf >= 0 && pg < pf);
}
function pwOrder(S, R, k) {
  if (!R.pw) return false; var tid = R.pw.team;
  if (k === 'hold') { R.toHold = R.toHold || {}; R.toHold[tid] = 1; R.pw.to = 'hold'; R.pw.ord++; pwNote(R, null, 'hold'); return true; }
  if (k === 'free') { if (R.toHold) delete R.toHold[tid]; R.pw.to = 'free'; R.pw.ord++; pwNote(R, null, 'free'); return true; }
  if (k === 'swap') {
    var p = pwPair(R); if (!p || p.a.hold > 0 || p.b.hold > 0 || p.a.lap !== p.b.lap || raceOrderPos(R, p.a) + 1 !== raceOrderPos(R, p.b) || (p.a.s - p.b.s) * (R.c.base || 90) > PW.mates * 2) return false;
    if (!pwObeys(S, p.a, p.b)) { R.pw.ord++; pwNote(R, p.a, 'refused', { f: p.b.di }); R.log.push({ t: R.t, lap: p.a.lap, k: 'teamorder', b: p.b.di, a: p.a.di, why: 'refused', tags: ['team'] }); return 'refused'; }
    if (typeof toDoSwap === 'function') { R.toDone = R.toDone || {}; toDoSwap(S, R, p.b, p.a, 'team', false, 100); }
    else toSwap(p.a, p.b);
    R.pw.ord++; pwNote(R, p.b, 'swap', { g: p.a.di }); return true;
  }
  return false;
}
/* run until something needs a call; returns { k, f } (k: sc, rain, tyre, dnf, mates, end) */
function pwRun(R, maxLaps) {
  var w = R.pw, stop = maxLaps ? R.lap + maxLaps : 1e9;
  for (var n = 0; n < 200000; n++) {
    if (R.done) return { k: 'end' };
    tick2(R);
    if (R.done) return { k: 'end' };
    var mine = pwCars(R);
    if (R.sc && !w.sc) { w.sc = 1; return { k: 'sc', sc: R.sc }; } if (!R.sc) w.sc = 0;
    var wet = R.wet > PW.wet ? 1 : 0; if (wet !== w.wet) { w.wet = wet; return { k: wet ? 'rain' : 'dry' }; }
    for (var i = 0; i < mine.length; i++) {
      var f = mine[i], key;
      if (f.dnf && !w.seen['dnf' + f.di]) { w.seen['dnf' + f.di] = 1; return { k: 'dnf', f: f }; }
      if (!pwLive(f) || f.hold > 0 || f.pitReq) continue;
      key = 'tyre' + f.di + '|' + f.stops;
      if (!w.seen[key] && f.lap >= 2 && R.L - f.lap > 1 && tyreHealth(f, R) < PW.tyre) { w.seen[key] = 1; return { k: 'tyre', f: f }; }
    }
    var p = pwPair(R);
    if (p && p.a.lap >= 3 && p.a.lap === p.b.lap && raceOrderPos(R, p.a) + 1 === raceOrderPos(R, p.b) && (p.a.s - p.b.s) * (R.c.base || 90) < PW.mates && !(w.seen.mates > p.a.lap - PW.matesGap)) { w.seen.mates = p.a.lap; return { k: 'mates', a: p.a, b: p.b }; }
    if (R.lap >= stop) return { k: 'laps' };
  }
  return { k: 'end' };
}
function pwFinish(S, R) {
  while (!R.done) tick2(R);
  if (typeof stewFinish === 'function') stewFinish(R);
  R.cls = R.cars.slice().sort(function (a, b) { var ta = a.dnf ? 1e9 - a.dnfS : a.tFin + (a.pen || 0), tb = b.dnf ? 1e9 - b.dnfS : b.tFin + (b.pen || 0); return ta - tb; });
  R.cls.forEach(function (f, i) { f.pos = i + 1; });
  var fl = null; R.cars.forEach(function (f) { if (!f.dnf && f.best < 900 && (!fl || f.best < fl.best)) fl = f; });
  R.fl = { di: fl ? fl.di : -1, t: 0 };
  var m = S.mgr; if (m) { m.pw = m.pw || { races: 0, calls: 0 }; m.pw.races++; m.pw.calls += R.pw ? R.pw.ord : 0; }
  finishRace(S, { ci: R.ci, c: R.c, fl: R.fl, cls: R.cls.map(function (f) { return { car: { d: f.d, di: f.di, isP: f.isP, grid: f.grid, dnf: f.dnf }, pos: f.pos, dnf: !!f.dnf }; }) }, 0);
  return R.cls;
}
/* ---- the pit wall screen (plain; the race graphics come with the UI pass). The race lives in memory until the flag:
   a reload mid-race starts the race again from the grid. ---- */
var PWTXT = { sc: 'Safety car! Box now or stay out?', rain: 'Rain is coming in. Wet tyres?', dry: 'The track is drying. Back to slicks?', tyre: 'tyres are going off.', dnf: 'has retired.', mates: 'Your two cars are running together.', end: 'Chequered flag.', laps: 'Five laps run.', start: 'Lights out. The engineer runs the plan until you make a call.' };
function pwMode(f) { var p = f.bot && f.bot.push != null ? f.bot.push : null; return p == null ? 'auto' : ['save', 'normal', 'push'][p]; }
function vPw() {
  var R = UI.pwR; if (!R) return '';
  var e = UI.pwE || { k: 'start' }, cars = pwCars(R), lap = Math.min(R.L, Math.max.apply(null, cars.map(function (f) { return f.lap; })));
  var who = e.f ? e.f.d.name + ' ' : '';
  var h = '<div class="stack" style="padding:12px"><div class="card stack"><h2 style="margin:0">' + esc(R.c.name || 'Race') + ' · lap ' + lap + ' of ' + R.L + (R.sc ? ' · ' + R.sc : '') + (R.wet > PW.wet ? ' · wet' : '') + '</h2><p style="margin:0"><b>' + esc(who + (PWTXT[e.k] || '')) + '</b></p></div>';
  cars.forEach(function (f) {
    var pos = f.dnf ? 'OUT' : 'P' + raceOrderPos(R, f), hp = Math.round(tyreHealth(f, R) * 100), live = pwLive(f) && f.hold <= 0, md = pwMode(f);
    h += '<div class="card stack" style="gap:6px"><b>' + pos + ' · ' + esc(f.d.name) + '</b><small class="dim">' + (f.comp || '') + ' tyres ' + hp + '% · stops ' + (f.stops || 0) + ' · gap ahead ' + (f.gA != null && f.gA < 90 ? f.gA.toFixed(1) + ' s' : '-') + ' · mode ' + md + (f.pitReq ? ' · boxing for ' + f.pitReq : '') + '</small>';
    if (live) {
      h += '<div class="row" style="flex-wrap:wrap;gap:6px">' + [['-1', 'Auto'], ['0', 'Save'], ['1', 'Normal'], ['2', 'Push']].map(function (x) { var on = (x[0] === '-1' && md === 'auto') || (+x[0] >= 0 && md === ['save', 'normal', 'push'][+x[0]]); return '<button class="btn sm ' + (on ? 'pri' : '') + '" data-act="pw-mode" data-v="' + f.di + '|' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
      h += '<div class="row" style="flex-wrap:wrap;gap:6px">' + ['S', 'M', 'H', 'I', 'W'].filter(function (k) { return COMP2[k]; }).map(function (k) { return '<button class="btn sm" data-act="pw-box" data-v="' + f.di + '|' + k + '">Box ' + k + '</button>'; }).join('') + '<button class="btn sm" data-act="pw-stay" data-v="' + f.di + '">Stay out</button></div>';
    }
    h += '</div>';
  });
  if (cars.filter(pwLive).length === 2) h += '<div class="card stack" style="gap:6px"><small class="dim">Team orders (now: ' + R.pw.to + ')</small><div class="row" style="flex-wrap:wrap;gap:6px"><button class="btn sm" data-act="pw-to" data-v="free">Let them race</button><button class="btn sm" data-act="pw-to" data-v="hold">Hold position</button><button class="btn sm" data-act="pw-to" data-v="swap">Swap them</button></div>' + (UI.pwMsg ? '<small>' + esc(UI.pwMsg) + '</small>' : '') + '</div>';
  h += R.done ? '<button class="btn pri wide" data-act="pw-end">See the result</button>' : '<button class="btn pri wide" data-act="pw-run">Run to the next call</button><button class="btn wide" data-act="pw-laps">Run 5 laps</button><button class="btn wide" data-act="pw-end">Finish the race (engineer runs it)</button>';
  return h + '</div>';
}
(function () {
  if (typeof A === 'undefined') return;
  var car = function (di) { return UI.pwR ? UI.pwR.cars.filter(function (f) { return f.di === +di; })[0] : null; };
  var go = function (f) { return function (d) { if (!UI.pwR) return; UI.pwMsg = ''; f(d); render(); }; };
  A['pw-go'] = function () { var R = pwStart(S); if (!R) return; UI.pwR = R; UI.pwE = { k: 'start' }; UI.pwMsg = ''; UI.screen = 'pw'; render(); };
  A['pw-run'] = go(function () { UI.pwE = pwRun(UI.pwR); });
  A['pw-laps'] = go(function () { UI.pwE = pwRun(UI.pwR, 5); });
  A['pw-mode'] = go(function (d) { var p = String(d.v).split('|'), f = car(p[0]); if (f) pwSet(UI.pwR, f, 'push', +p[1]); });
  A['pw-box'] = go(function (d) { var p = String(d.v).split('|'), f = car(p[0]); if (f) pwBox(UI.pwR, f, p[1]); });
  A['pw-stay'] = go(function (d) { var f = car(d.v); if (f) pwStay(UI.pwR, f); });
  A['pw-to'] = go(function (d) { var r = pwOrder(S, UI.pwR, d.v); UI.pwMsg = r === 'refused' ? 'He will not move over: he is the senior man and ahead in the championship.' : r === false ? 'Not possible now: they must run nose to tail, on the same lap.' : ''; });
  A['pw-end'] = function () { if (!UI.pwR) return; pwFinish(S, UI.pwR); UI.pwR = null; UI.pwE = null; UI.screen = 'hub'; save(); render(); };
  if (typeof render === 'function') { var r0 = render; render = function () { if (UI.screen === 'pw' && UI.pwR) { applyTheme(); $app.innerHTML = '<div class="app">' + vPw() + '</div>'; return; } return r0.apply(this, arguments); }; }
  if (typeof vMgr === 'function') { var v0 = vMgr; vMgr = function () { var h = v0.apply(this, arguments); try { if (pwTeam(S) && S.round < seasonRounds(S)) h = h.replace('<button class="btn pri wide" data-act="mgr-race">Next race</button>', '<button class="btn pri wide" data-act="pw-go">Next race · at the pit wall</button><button class="btn wide" data-act="mgr-race">Next race · let the engineers run it</button>'); } catch (e) { } return h; }; }
})();
