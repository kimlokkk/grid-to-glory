'use strict';
/* ===== 2.86.0 Your own race strategy (manager race weekend, after dgo187)
   Strategy page: above the engineer's plans sits "Your plan": the start tyre, the lap and the tyre of every stop, add or remove a stop
     (up to four). It starts from the plan that is picked; touch it and it is yours. Time on paper and warnings as you edit.
   In the race: Edit plan next to the strategy bar (PC cards and the phone's Strategy tab). The race waits while it is open.
   A plan you picked is kept: before this the engineers worked the stops out again every lap, so only the start tyre survived.
     He calls you on your lap, no undercut calls in between, and a call you turned down does not silence the next planned stop.
     A stop you make early (safety car, rain, BOX) takes the place of the next planned one when that is close, else the plan stays.
     No stop left but only one dry tyre used: the engineers step in, as the rules want two.
   Also fixed: picking another start tyre left the engineer's tyre marked as used and gave back no set. ===== */
var STE = { max: 4, gap: 2, near: 0.3 };
function steCopy(a) { return (a || []).map(function (x) { return { lap: x.lap, comp: x.comp }; }); }
function steTake(R, f) { var n = f.mine[0]; if (n && n.lap - f.lap <= Math.max(3, R.L * STE.near)) return f.mine.shift(); return null; }
function steSet(f, stops) { f.mine = steCopy(stops).sort(function (a, b) { return a.lap - b.lap; }); f.lock = 0; f.plan = steCopy(f.mine); }
function steMin(R, f) { return R.pw && UI.mw && UI.mw.R === R && UI.mw.step === 'race' ? Math.floor(f.lap) + 1 : 2; }
function stePit(R) { return R.c.pit * P2.pitS + P2.stopTraffic; }   /* not pitLossOf: that rolls the crew's time, and looking must not change the race */
/* time lost to the flag on paper: tyres and stops, from lap `from` on tyres that have done `eff` */
function steCost(R, f, comp, eff, from, stops) {
  var w = plannedWear(f, R), pit = stePit(R), t = 0, k = comp, e = eff, at = from;
  steCopy(stops).concat([{ lap: R.L, comp: null }]).forEach(function (s) { for (var i = 0; i < s.lap - at; i++) t += lossAt(f, R, k, e + (i + 0.5) * w); if (s.comp) { t += pit; k = s.comp; e = 0; } at = Math.max(at, s.lap); });
  return t;
}
/* ---------- keeping the plan ---------- */
(function () {
  if (typeof mwPick !== 'function' || typeof engineerLap !== 'function') return;
  var p0 = mwPick;
  mwPick = function (R, f, p) {
    var old = f.comp, r = p0.apply(this, arguments);
    if (old !== f.comp) {
      if (R.ty && f.sets && f.sets[old]) { if (f.eff > 0) f.sets[old].u++; else f.sets[old].n++; }
      f.eff = R.ty && typeof qlTakeSet === 'function' ? qlTakeSet(R, f, f.comp) : 0; f.used = {}; f.used[f.comp] = 1;
    }
    if (p) steSet(f, f.plan); else f.mine = null;
    return r;
  };
  var b0 = brainPlan;
  brainPlan = function (R, f) {
    if (!f.mine || (!f.mine.length && mandOf(f))) return b0.apply(this, arguments);
    f.plan = steCopy(f.mine); return { stops: f.plan, cost: 0 };
  };
  var u0 = undercutEval;
  undercutEval = function (R, f) { return f.mine ? null : u0.apply(this, arguments); };
  /* a safety car next to the pit entry: the engineers sent him in within the same tick, before the call reached you */
  var c0 = brainSC;
  brainSC = function (R, f) { if (typeof mwfLive === 'function' && mwfLive(R, f)) return; return c0.apply(this, arguments); };
  var e0 = engineerLap;
  engineerLap = function (R, f) {
    if (!f.mine) return e0.apply(this, arguments);
    if (!SLICK[f.comp] || R.wet > 0.28) f.mine = f.mine.filter(function (s) { return s.lap >= f.lap; });   /* rain: laps that went by are gone */
    var ask = R.pw && R.pw.ask, was = ask && ask[f.di], req = f.pitReq, due = f.mine[0] && f.mine[0].lap <= f.lap;
    if (due && R.pw && R.pw.mwcMute) delete R.pw.mwcMute[f.di];
    var r = e0.apply(this, arguments), a = R.pw && R.pw.ask && R.pw.ask[f.di];
    if (a && a !== was && a.why === 'pelan' && due) f.mineAsk = f.mine.shift();
    else if (f.pitReq && !req) { if (f.why === 'pelan' && due) f.mine.shift(); else steTake(R, f); }
    if (f.mine.length || !mandOf(f)) f.plan = steCopy(f.mine);
    return r;
  };
  var x0 = pwBox;
  pwBox = function (R, f) {
    var again = !!(f && f.pitReq), k = x0.apply(this, arguments); if (!k || !f.mine) return k;
    if (!again) { var a = f.mineAsk; f.mineCut = a && f.lap - a.lap <= STE.gap ? a : steTake(R, f); } f.mineAsk = null;
    f.plan = steCopy(f.mine); return k;
  };
  var s0 = pwStay;
  pwStay = function (R, f) {
    var had = f && f.pitReq, r = s0.apply(this, arguments);
    if (r && f.mine) { if (had && f.mineCut && f.mineCut.lap > f.lap) f.mine.unshift(f.mineCut); f.mineCut = f.mineAsk = null; f.plan = steCopy(f.mine); }
    return r;
  };
  if (typeof A === 'undefined') return;
  /* the pit card keeps its own copy of the plan; Earlier / Later / tyre on the Strategy tab make the plan yours */
  var car = function (v) { var M = UI.mw; return M && M.R ? M.R.cars.filter(function (x) { return x.di === parseInt(v, 10); })[0] : null; };
  var cb0 = A['mw-cb']; A['mw-cb'] = function (d) { var r = cb0.apply(this, arguments), M = UI.mw; if (M && M.R && M.R.pw) pwCars(M.R).forEach(function (f) { if (f.mine) f.plan = steCopy(f.mine); }); return r; };
  ['mw-plap', 'mw-pcomp'].forEach(function (k) { var o = A[k]; if (o) A[k] = function (d) { var r = o.apply(this, arguments), f = car(d.v); if (f) steSet(f, (f.plan || []).filter(function (x) { return x.lap > f.lap; })); return r; }; });
})();
/* ---------- the editor ---------- */
function steNow(R, f) { var lo = steMin(R, f); return { comp: f.pitReq || f.comp, stops: steCopy(f.mine || f.plan).filter(function (s) { return s.lap >= lo; }).sort(function (a, b) { return a.lap - b.lap; }) }; }
function steRace(R) { return !!(UI.mw && UI.mw.R === R && UI.mw.step === 'race'); }
function steApply(R, f, comp, stops) {
  if (!steRace(R)) { mwPick(R, f, { k: 'own', seq: [comp].concat(stops.map(function (s) { return s.comp; })), cuts: stops.map(function (s) { return s.lap; }) }); return; }
  steSet(f, stops); f.mwPlan = 'own'; f.noPitUntil = 0; f.mineAsk = null; if (R.pw.mwcMute) delete R.pw.mwcMute[f.di]; if (R.pw.ask && !(UI.mw.call && UI.mw.call.di === f.di)) delete R.pw.ask[f.di];
}
function steLims(R, f, stops, i) { return [i ? stops[i - 1].lap + STE.gap : steMin(R, f), (i + 1 < stops.length ? stops[i + 1].lap : R.L) - STE.gap]; }
/* a new stop: the middle of the longest stint, on the tyre that is quickest from there */
function steAdd(R, f, cur) {
  var lo = steMin(R, f), pts = [lo - 1].concat(cur.stops.map(function (s) { return s.lap; }), [R.L]), bi = -1, bl = 0;
  for (var i = 0; i + 1 < pts.length; i++) if (pts[i + 1] - pts[i] > bl) { bl = pts[i + 1] - pts[i]; bi = i; }
  if (cur.stops.length >= STE.max || bl < STE.gap * 2 + 1) return null;
  var lap = Math.max(lo, Math.round((pts[bi] + pts[bi + 1]) / 2)), best = null, bt = 1e9;
  ['S', 'M', 'H'].forEach(function (k) { var st = cur.stops.concat([{ lap: lap, comp: k }]).sort(function (a, b) { return a.lap - b.lap; }), t = steCost(R, f, cur.comp, 0, lo - 1, st) + (steRule(f, cur.comp, st, steRace(R)) ? 100 : 0); if (t < bt) { bt = t; best = st; } });
  return best;
}
function steRule(f, comp, stops, race) { var u = {}, n = 0; if (race) Object.keys(f.used).forEach(function (k) { u[k] = 1; }); u[comp] = 1; stops.forEach(function (s) { u[s.comp] = 1; }); for (var k in u) if (SLICK[k]) n++; return n < 2 && !u.I && !u.W; }
function steWarn(R, f, cur) {
  var out = [], race = steRace(R), need = {}, at = race ? Math.floor(f.lap) : 0, k = cur.comp, fresh = !race || !!f.pitReq;
  if (steRule(f, cur.comp, cur.stops, race)) out.push('The rules want two different dry tyres. As it stands the engineers will add a stop.');
  cur.stops.concat([{ lap: R.L }]).forEach(function (s, i) {
    var n = s.lap - at, life = i === 0 && !fresh ? mwfLeft(R, f) : Math.round(mwfLaps(R, f, k));
    if (SLICK[k] && n > life + 1) out.push((race && i === 0 ? 'This stint: ' : 'Stint ' + (i + 1) + ': ') + n + ' laps to go on ' + COMP[k].n.toLowerCase() + 's that last about ' + life + '.');
    at = s.lap; if (s.comp) { k = s.comp; need[k] = (need[k] || 0) + 1; }
  });
  if (R.ty && f.sets) Object.keys(need).forEach(function (c) { var s = f.sets[c]; if (s && s.n + s.u < need[c]) out.push('Only ' + (s.n + s.u) + ' set' + (s.n + s.u === 1 ? '' : 's') + ' of ' + COMP[c].n.toLowerCase() + 's left: he will get another tyre instead.'); else if (s && s.n < need[c]) out.push('One ' + COMP[c].n.toLowerCase() + ' set in this plan is a used one from qualifying.'); });
  return out;
}
/* against the best plan on paper: before the race the best of the cards, in the race the engineer's own answer from here */
function steDelta(R, f, cur) {
  if (R.wet > 0.04 || !SLICK[cur.comp]) return null;
  if (!steRace(R)) return mwPlanTime(R, f, cur.comp, cur.stops) - mwPlans(R, f).reduce(function (a, p) { return Math.min(a, p.t); }, 1e9);
  var fr = Math.max(0, Math.floor(f.lap) - 1), eff = f.pitReq ? 0 : f.eff, rem = R.L - fr, bp = planFrom(f, R, cur.comp, eff, rem, mandOf(f), stePit(R));
  return steCost(R, f, cur.comp, eff, fr, cur.stops) - steCost(R, f, cur.comp, eff, fr, bp.stops.map(function (s) { return { lap: fr + s.x, comp: s.comp }; }));
}
function steLine(R, f, cur) {
  if (!steRace(R)) return sgLine(cur.comp, cur.stops, R.L, null);
  mwpStint(UI.mw); var st = (UI.mw.stints && UI.mw.stints[f.di]) || [{ c: f.comp, from: 0 }], now = Math.max(0, Math.min(R.L, f.lap));
  var past = st.slice(1).map(function (x) { return { lap: x.from, comp: x.c }; }).concat(f.pitReq ? [{ lap: Math.floor(now), comp: f.pitReq }] : []);
  return sgLine(st[0].c, past.concat(cur.stops), R.L, null).replace(/<\/span>$/, '<i class="ste-now" style="left:' + (now / R.L * 100).toFixed(1) + '%"></i></span>');
}
function steBody(R, f) {
  var cur = steNow(R, f), race = steRace(R), own = f.mwPlan === 'own', d = steDelta(R, f, cur), v = function (x) { return 'data-v="' + f.di + '|' + x + '"'; };
  var ty = function (act, i, k) { return '<span class="ste-ty">' + ['S', 'M', 'H'].map(function (c) { return '<button data-act="' + act + '" ' + v(i + '|' + c) + ' aria-label="' + COMP[c].n + '" aria-pressed="' + (c === k) + '"' + (c === k ? ' class="on"' : '') + '>' + sgTyre(c, 30) + '</button>'; }).join('') + '</span>'; };
  var rows = race ? '<div class="ste-r"><b>Now</b><span class="ste-l">Lap ' + Math.floor(f.lap) + '</span><span class="ste-ty">' + sgTyre(cur.comp, 30) + '</span></div>' : '<div class="ste-r"><b>Start</b><span class="ste-l"></span>' + ty('ste-c', -1, cur.comp) + '</div>';
  rows += cur.stops.map(function (s, i) {
    var lm = steLims(R, f, cur.stops, i);
    return '<div class="ste-r"><b>Stop ' + (i + 1) + '</b><span class="ste-l"><button data-act="ste-l" ' + v(i + '|-1') + ' aria-label="A lap earlier"' + (s.lap <= lm[0] ? ' disabled' : '') + '>−</button><em>L' + s.lap + '</em><button data-act="ste-l" ' + v(i + '|1') + ' aria-label="A lap later"' + (s.lap >= lm[1] ? ' disabled' : '') + '>+</button></span>' + ty('ste-c', i, s.comp) + '<button class="ste-x" data-act="ste-d" ' + v(i) + ' aria-label="Remove stop ' + (i + 1) + '">×</button></div>';
  }).join('');
  var warn = R.wet > 0.28 ? [] : steWarn(R, f, cur);
  return '<div class="ste' + (own ? ' on' : '') + '" id="ste' + f.di + '"><div class="ste-h"><b>Your plan</b><small>' + (own ? 'He follows this' : 'Change anything and it is yours') + '</small>' + (d == null ? '' : '<em>' + (d < 0.05 ? 'As quick as the best' : '+' + d.toFixed(1) + 's on paper') + '</em>') + '</div>' +
    '<div class="ste-tl">' + steLine(R, f, cur) + '</div>' + rows +
    '<div class="ste-b"><button data-act="ste-a" ' + v(0) + (steAdd(R, f, cur) ? '' : ' disabled') + '>+ Add a stop</button>' + (race && f.mine ? '<button data-act="ste-e" ' + v(0) + '>Back to the engineer</button>' : '') + '</div>' +
    warn.map(function (w) { return '<p class="ste-w">' + w + '</p>'; }).join('') + '</div>';
}
function steCss() {
  return '<style>.ste{display:grid;grid-template-columns:minmax(0,1fr);gap:8px;margin:10px 0;padding:12px;border-radius:14px;background:#171d38;color:#fff;border:2px solid transparent;min-width:0}.ste.on{border-color:#ffd24a;background:#1f2547}.ste-h{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 10px}.ste-h b{font:italic 700 17px var(--disp);text-transform:uppercase}.ste-h small{color:#ffffffa6;font-size:12.5px}.ste-h em{margin-left:auto;font:700 12.5px var(--mono);color:#ffffffc9}' +
    '.ste-tl{min-width:0;padding-bottom:12px}.ste-now{position:absolute;top:-5px;bottom:-5px;width:3px;margin-left:-1px;border-radius:2px;background:#e2342b}.ste-r{display:flex;align-items:center;gap:8px;min-height:44px;border-top:1px solid #ffffff14}.ste-r>b{width:52px;font-size:13.5px}.ste-l{display:flex;align-items:center;gap:4px;width:128px}.ste-l em{flex:1;text-align:center;font:700 15px var(--mono)}.ste button{all:unset;box-sizing:border-box;cursor:pointer;display:inline-grid;place-items:center;min-width:40px;height:40px;border-radius:10px;background:#ffffff14;font-weight:700;font-size:17px;color:#fff}.ste button:disabled{opacity:.35;cursor:default}.ste button:focus-visible{outline:2px solid #ffd24a;outline-offset:1px}' +
    '.ste-ty{display:flex;gap:4px}.ste .ste-ty button{background:none;opacity:.45;border:2px solid transparent;border-radius:50%}.ste .ste-ty button.on{opacity:1;border-color:#ffd24a}.ste .ste-x{margin-left:auto;min-width:36px;background:none;color:#ffffffa6}.ste-b{display:flex;flex-wrap:wrap;gap:8px}.ste .ste-b button{padding:0 14px;font-size:13.5px}.ste-w{margin:0;font-size:12.5px;color:#ffd24a}' +
    '.ste-ed{all:unset;cursor:pointer;font:700 12px var(--disp);color:#ffd24a;padding:2px 4px;text-decoration:underline;text-underline-offset:3px}.ste-ed:focus-visible{outline:2px solid #ffd24a}.mwx-tl{position:relative}.mwx-tl .ste-ed{position:absolute;top:-4px;right:0}.mwp-card .ste-ed{justify-self:start;padding:8px 4px;color:inherit}.ste-m h2{margin:0 0 2px}@media (max-width:560px){.ste{padding:10px}.ste-l{width:106px;gap:0}.ste-r{gap:4px}.ste-r>b{width:44px;font-size:13px}.ste button{min-width:34px}.ste-ty{gap:0}.ste .ste-ty button{min-width:36px;height:36px}.ste .ste-x{min-width:24px}}</style>';
}
(function () {
  if (typeof vMwStrat !== 'function' || typeof A === 'undefined') return;
  var v0 = vMwStrat;
  vMwStrat = function (S, M) {
    var h = v0.apply(this, arguments), R = M.R; if (!R || R.wet > 0.28) return h;
    pwCars(R).forEach(function (f) {
      var at = h.indexOf('data-act="mw-plan" data-v="' + f.di + '|eng"'); if (at < 0) return;
      var end = h.lastIndexOf('<div class="sg-plans">', at); if (end > 0) h = h.slice(0, end) + steBody(R, f) + h.slice(end);
    });
    return steCss() + h;
  };
  var get = function (d) { var M = UI.mw, p = String(d.v).split('|'), f = M && M.R && !M.R.done ? pwCars(M.R).filter(function (x) { return x.di === +p[0]; })[0] : null; return f && pwLive(f) && (M.step === 'strat' || M.step === 'race') ? { M: M, R: M.R, f: f, p: p, cur: steNow(M.R, f) } : null; };
  var show = function (x) { if (!steRace(x.R)) { render(); return; } var e = document.getElementById('ste' + x.f.di); if (e) e.outerHTML = steBody(x.R, x.f); };
  var act = function (fn) { return function (d) { var x = get(d); if (!x) return; var st = fn(x, x.cur); if (st) { steApply(x.R, x.f, x.cur.comp, st); show(x); } }; };
  A['ste-l'] = act(function (x, c) { var i = +x.p[1], s = c.stops[i], l; if (!s) return null; l = steLims(x.R, x.f, c.stops, i); s.lap = Math.max(l[0], Math.min(l[1], s.lap + (+x.p[2]))); return c.stops; });
  A['ste-c'] = act(function (x, c) { var i = +x.p[1]; if (!SLICK[x.p[2]]) return null; if (i < 0) { if (steRace(x.R)) return null; c.comp = x.p[2]; } else if (c.stops[i]) c.stops[i].comp = x.p[2]; return c.stops; });
  A['ste-d'] = act(function (x, c) { c.stops.splice(+x.p[1], 1); return c.stops; });
  A['ste-a'] = act(function (x, c) { return steAdd(x.R, x.f, c); });
  A['ste-e'] = function (d) { var x = get(d); if (!x || !steRace(x.R)) return; x.f.mine = null; x.f.mwPlan = 'eng'; if (x.R.wet <= 0.28 && SLICK[x.f.comp]) brainPlan(x.R, x.f, x.R.L - x.f.lap + 1); show(x); };
  A['ste-o'] = function (d) {
    var x = get(d); if (!x || !steRace(x.R)) return; UI.ste = { was: !!(x.M.run && !x.M.run.pause) }; if (x.M.run) x.M.run.pause = true;
    showModal(steCss() + '<div class="ste-m"><h2>' + esc(lastName(x.f.d)) + '\'s race</h2><small class="dim">The race waits. A stop this lap: use BOX on the card.</small>' + steBody(x.R, x.f) + '<button class="btn pri wide" style="margin-top:12px" data-act="ste-ok">Done</button></div>'); mwPaint(S, x.M, true);
  };
  A['ste-ok'] = function () { var M = UI.mw, was = UI.ste && UI.ste.was; UI.ste = null; closeModal(); if (!M || !M.R || M.step !== 'race') return; if (was && !M.call && !M.R.done && M.run.pause) mwGo(M); else mwPaint(S, M, true); };
  /* the way in from the race: the PC cards and the Strategy tab */
  var btn = function (R, f) { return R.done || f.dnf || f.fin ? '' : '<button class="ste-ed" data-act="ste-o" data-v="' + f.di + '">Edit plan</button>'; };
  if (typeof mwxTlHTML === 'function') { var t0 = mwxTlHTML; mwxTlHTML = function (M, R, f) { var h = t0.apply(this, arguments); return h ? h.replace('</small>', '</small>' + btn(R, f)) : h; }; }
  if (typeof mwpStrat === 'function') { var q0 = mwpStrat; mwpStrat = function (S, M) { var h = q0.apply(this, arguments), i = -1, cs = pwCars(M.R); return h.replace(/<div class="mwp-tl">[\s\S]*?<\/b><\/div><div class="mwp-sc">[\s\S]*?<\/div>/g, function (m) { i++; return m + (cs[i] ? btn(M.R, cs[i]) : ''); }); }; }
  if (typeof vMwRace === 'function') { var r0 = vMwRace; vMwRace = function () { return steCss() + r0.apply(this, arguments); }; }
})();
