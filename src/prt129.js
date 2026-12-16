'use strict';
/* ===== 2.38.0 Car parts (manager): design, build, fit.
   The team's one upgrade project becomes a design office for your team only (the AI keeps dev2's single project):
   Design  pick a part (front wing, rear wing, floor, suspension, brakes, cooling, gearbox, power unit for works teams), a
           focus (safe, balanced, aggressive) and normal or rushed. The design takes wind tunnel hours: the same work rate the
           AI gets (dev2 devInSeason: rate, staff, factory, research share), so nothing is gained by the screen alone.
           A finished design passes the wind tunnel with an estimate. Its real gain (dev2 devPackage: director, staff, chain,
           cap, and the AI's failure odds) shows after the first race with it. A part that does not correlate is slower on
           track, as a failed AI package is; that is the reason to try a part on one car first.
   Build   per car. Money (finCostOf, the AI's price, x0.55 per car, so both cars cost 10% more than the AI's one package).
           Normal: on the car after the next race. Express: +50% money, on the car for the next race.
           Not decided by the next race: the engineers build it for both cars when the money allows.
   Fit     each car carries its own parts. The team rating (t.car) is the mean of the two cars, so standings, sims and the
           AI see the same numbers; the race and qualifying add each car's difference from the mean (carPerf3 4th arg,
           relOff for reliability).
   Winter  unfinished design hours carry into the winter package like the AI's progress; designs not built are lost;
           parts in the factory are fitted; both cars start the new season equal. ===== */
var PRT = {
  parts: [
    ['fw', 'Front wing', 'aero', 1.2, 'Front grip and balance'], ['rw', 'Rear wing', 'aero', 1.0, 'Downforce against drag'],
    ['fl', 'Floor', 'aero', 2.0, 'The big aero step'], ['sus', 'Suspension', 'chassis', 1.5, 'Kerbs, traction, tyre wear'],
    ['brk', 'Brakes', 'chassis', 1.0, 'Braking zones and heat'], ['cool', 'Cooling', 'rel', 1.0, 'Engine heat, fewer failures'],
    ['gb', 'Gearbox', 'rel', 1.4, 'Fewer failures, smoother shifts'], ['pu', 'Power unit', 'engine', 2.0, 'Straights (works teams)']],
  focus: { safe: { n: 'Safe', sz: 0.85, fm: 0.6, d: 'Smaller gain, rarely fails' }, bal: { n: 'Balanced', sz: 1, fm: 1, d: 'The usual' }, agg: { n: 'Aggressive', sz: 1.2, fm: 1.5, d: 'Bigger gain, fails more' } },
  rush: 0.75, rushFm: 1.45, bigFm: 0.75, hrs: 40, carCost: 0.55, express: 1.5, def: { aero: 'fw', chassis: 'sus', rel: 'cool', engine: 'pu' }
};
function prtPart(p) { for (var i = 0; i < PRT.parts.length; i++) if (PRT.parts[i][0] === p) return { id: p, n: PRT.parts[i][1], k: PRT.parts[i][2], h: PRT.parts[i][3], d: PRT.parts[i][4] }; return null; }
function prtTeam(S) { return typeof offMyTeam === 'function' ? offMyTeam(S) : null; }
function prtOn(S) { return !!(S && S.mgr && !S.mgr.noPrt && S.mode === 'pro' && prtTeam(S)); }
function prtCust(t) { return typeof engCustomer === 'function' && !!engCustomer(t); }
function prtNeed(S, des) { var p = prtPart(des.p); return p.h * (des.rush ? PRT.rush : 1); }
function prtState(S) {
  var m = S.mgr, t = prtTeam(S);
  if (!m.prt || m.prt.s !== S.season) {
    var old = m.prt;
    m.prt = { s: S.season, rc: S.round, des: null, ready: [], q: [], inst: [{}, {}], n: old ? old.n : 0, msg: [] };   /* rc: races run this season, counted by the design office itself */
    if (t && t.dev && !t.dev.banked && t.dev.next) { m.prt.des = { p: PRT.def[t.dev.next] || 'fw', f: 'bal', rush: false, done: t.dev.prog || 0 }; t.dev.prog = 0; }   /* an old save mid-season: the running project becomes the first design */
  }
  return m.prt;
}
function prtSlot(S, t, d) { var ds = mwMine(S, t); for (var i = 0; i < ds.length; i++) if (ds[i] === d || ds[i].id === d.id) return i; return -1; }
/* a car's difference from the team mean, in rating points */
function prtOff(S, t, d, k) {
  if (!d || !t || !prtOn(S) || prtTeam(S) !== t) return 0;
  var st = S.mgr.prt; if (!st || st.s !== S.season) return 0;
  var i = prtSlot(S, t, d); if (i < 0) return 0;
  var a = st.inst[0][k] || 0, b = st.inst[1][k] || 0;
  return (i === 0 ? a : b) - (a + b) / 2;
}
function prtDelta(S, t, d, c) {
  var w = carProfile(c), e = prtOff(S, t, d, 'engine'), a = prtOff(S, t, d, 'aero'), m = prtOff(S, t, d, 'chassis');
  return w.P * e + w.A * a + w.M * m;
}
function prtCost(S, t, sz, rush, big) { return (typeof finCostOf === 'function' ? finCostOf(sz, rush, big) : 0) * (typeof leadOn === 'function' && leadOn(S) ? (typeof chnCostMul === 'function' ? chnCostMul(S) : LEAD.costMul) : 1); }
function prtAvail(t) { return t.fin && typeof finAvail === 'function' ? finAvail(t) : 1e9; }
function prtSay(st, S, txt) { st.msg.push({ r: st.rc, t: txt }); if (st.msg.length > 8) st.msg.shift(); }
/* the engineers' pick when no design is running */
function prtAuto(S, t) {
  var tops = {}; PARTS.forEach(function (k) { tops[k] = Math.max.apply(null, S.teams.map(function (x) { return x.car[k]; })); });
  var k = pickPart(S, t, tops); if (k === 'engine' && prtCust(t)) k = 'aero';
  var opts = PRT.parts.filter(function (x) { return x[2] === k; }), ix = Math.floor(hash01(S.season * 31 + S.round * 7 + (S.mgr.prt.n || 0), 5) * opts.length);
  return { p: opts[Math.min(opts.length - 1, ix)][0], f: 'bal', rush: false, done: 0, auto: true };
}
function prtStart(S, t, p, f, rush) {
  var st = prtState(S), part = prtPart(p); if (!part || (part.k === 'engine' && prtCust(t)) || t.dev.banked) return false;
  var keep = 0; if (st.des) keep = st.des.p === p ? st.des.done : st.des.done * 0.5;   /* a new part keeps half the hours (the tunnel work on the old one is partly shared) */
  st.des = { p: p, f: PRT.focus[f] ? f : 'bal', rush: !!rush, done: keep };
  return true;
}
/* the wind tunnel verdict: dev2's package, held back from the car until it is built and fitted */
function prtFinish(S, t, st) {
  var des = st.des, part = prtPart(des.p), fo = PRT.focus[des.f] || PRT.focus.bal, hrs = Math.min(des.done, prtNeed(S, des)), big = !des.rush && part.h >= 2;
  var sz = DEV.pkg * hrs / DEV.std * fo.sz, fm = fo.fm * (des.rush ? PRT.rushFm : big ? PRT.bigFm : 1);
  var ranks = devRank(S), tops = {}; PARTS.forEach(function (k) { tops[k] = Math.max.apply(null, S.teams.map(function (x) { return x.car[k]; })); });
  var es = typeof engShare === 'function' ? engShare : null, before = t.car[part.k], g;
  if (es) engShare = function () { };
  try { g = devPackage(S, t, sz, ranks, tops, null, { k: part.k, fm: fm, rush: des.rush, big: big }).g; } finally { if (es) engShare = es; }
  t.car[part.k] = before;
  des.done -= hrs; var left = Math.max(0, des.done);
  st.n = (st.n || 0) + 1;
  /* the tunnel always says it works; a part that does not correlate shows up only on track (the AI's failed package) */
  var est = g > 0 ? g * (1 + gauss() * 0.12) : 0.7 * sz * rr(0.85, 1.15);
  st.ready.push({ id: st.n, p: part.id, k: part.k, g: g, est: Math.max(0.1, est), sz: sz, rush: des.rush, big: big, r: st.rc, cars: [null, null] });
  prtSay(st, S, part.n + ' is through the wind tunnel: about +' + Math.max(0.1, est).toFixed(1) + ' ' + (MHQ.part[part.k] || part.k).toLowerCase() + ' per car. Ready to build.');
  st.des = null;
  return left;
}
function prtBuildCost(S, t, it, exp) { return prtCost(S, t, it.sz, it.rush, it.big) * PRT.carCost * (exp ? PRT.express : 1); }
function prtBuild(S, t, id, car, exp) {
  var st = prtState(S), it = st.ready.filter(function (x) { return x.id === id; })[0]; if (!it || it.cars[car]) return false;
  var c = prtBuildCost(S, t, it, exp); if (t.fin && prtAvail(t) < c) return false;
  st.made = st.made || {}; st.made[id] = it;
  if (t.fin) { t.fin.cash -= c; t.fin.spent += c; }
  it.cars[car] = exp ? 'fit' : 'q';
  if (exp) prtFit(S, t, it, car, st.rc + 1); else st.q.push({ id: id, car: car, at: st.rc + 1 });
  if (it.cars[0] && it.cars[1]) st.ready = st.ready.filter(function (x) { return x !== it; });
  return true;
}
function prtFit(S, t, it, car, fr) {   /* fr: the first race the part runs in */
  var st = S.mgr.prt, half = it.g / 2, part = prtPart(it.p), ds = mwMine(S, t);
  st.inst[car][it.k] = (st.inst[car][it.k] || 0) + it.g;
  t.car[it.k] = clamp(t.car[it.k] + half, 45, typeof partHi === 'function' ? partHi(it.k, S) : 99);
  if (it.k === 'engine' && typeof engShare === 'function') engShare(S, t, half);
  (st.fit = st.fit || []).push({ id: it.id, p: it.p, car: car, g: it.g, est: it.est, fr: fr, seen: !!it.seen });
  prtSay(st, S, part.n + ' fitted to ' + (ds[car] ? lastName(ds[car]) + '\'s car' : 'car ' + (car + 1)) + '.');
  if (typeof pushNews === 'function') pushNews(S, { k: 'garage', kick: 'UPGRADE', t: t.id, s: S.season, r: S.round, head: t.name + ' bring a new ' + part.n.toLowerCase(), sub: ds[car] ? lastName(ds[car]) + ' gets it first.' : '' });
}
/* after each round: design hours, the tunnel verdict, the engineers' builds, the factory */
function prtRound(S, round) {
  var t = prtTeam(S); if (!t) return; var st = prtState(S), d = t.dev, last = round >= seasonRounds(S); st.rc = (st.rc || 0) + 1;
  st.q = st.q.filter(function (x) { if (x.at > st.rc) return true; prtFitQ(S, t, x); return false; });
  /* the first race with a new part tells the truth */
  (st.fit || []).forEach(function (f) {
    if (f.seen || f.fr > st.rc) return; f.seen = true; var it = (st.made || {})[f.id]; if (it) it.seen = true;
    if (f.g > 0) { if (!it || !it.told) prtSay(st, S, prtPart(f.p).n + ' works on track: +' + f.g.toFixed(1) + '.'); }
    else { if (!it || !it.told) { prtSay(st, S, prtPart(f.p).n + ' is slower on track (' + f.g.toFixed(1) + '). The tunnel numbers did not correlate.'); st.fails = (st.fails || 0) + 1; } }
    if (it) it.told = true;
    (st.fit || []).forEach(function (o) { if (o.id === f.id) o.seen = true; });
  });
  if (d.banked) { if (st.des) { d.bank = (d.bank || 0) + st.des.done * 0.3; st.des = null; } return; }
  var inc = d.prog || 0; d.prog = 0;
  if (!st.des) st.des = prtAuto(S, t);
  st.des.done += inc; st.hrsLast = inc;
  if (!last && st.des.done >= prtNeed(S, st.des) - 1e-9) { var left = prtFinish(S, t, st); st.des = prtAuto(S, t); st.des.done = left; }
  /* undecided designs: the engineers build after one race */
  st.ready.slice().forEach(function (it) { if (it.r < st.rc || last) [0, 1].forEach(function (c) { if (!it.cars[c] && !last) prtBuild(S, t, it.id, c, false); }); });
}
function prtFitQ(S, t, x) {
  var st = S.mgr.prt, it = (st.made || {})[x.id]; if (!it) return true;
  prtFit(S, t, it, x.car, x.at + 1); it.cars[x.car] = 'fit'; return true;
}
(function () {
  /* carPerf3: each of your cars adds its own parts */
  if (typeof carPerf3 === 'function') { var c0 = carPerf3; carPerf3 = function (team, c, on, d) { var r = c0.apply(this, arguments); if (d && on && !team.spec && typeof S !== 'undefined' && S && prtOn(S) && prtTeam(S) === team) { var x = prtDelta(S, team, d, c); if (x) r = { r: r.r + x, q: r.q + x }; } return r; }; }
  /* the AI's own package timing never fires for your team: your design office does the work */
  ['devThresholdLead', 'devThreshold'].forEach(function (fn) {
    if (typeof window[fn] !== 'function') return; var f0 = window[fn];
    window[fn] = function (S, t) { if (prtOn(S) && prtTeam(S) === t) return 1e9; return f0.apply(this, arguments); };
  });
  if (typeof devInSeason === 'function') { var d0 = devInSeason; devInSeason = function (S, round) { var r = d0.apply(this, arguments); try { if (prtOn(S)) prtRound(S, round); } catch (e) { if (typeof console !== 'undefined') console.error(e); } return r; }; }
  if (typeof devWinter === 'function') {
    var w0 = devWinter; devWinter = function (S) {
      try {
        if (prtOn(S)) {
          var t = prtTeam(S), st = prtState(S);
          st.q.forEach(function (x) { prtFitQ(S, t, x); }); st.q = [];
          if (st.des && !t.dev.banked) t.dev.prog = (t.dev.prog || 0) + st.des.done;
          st.des = null; st.ready = []; st.made = {};
        }
      } catch (e) { }
      return w0.apply(this, arguments);
    };
  }
})();
/* ---------- the Car tab: your two cars, the design office, the factory ---------- */
function prtCss() {
  return '<style>.prt .tg-head h2{font:italic 700 21px/1.1 var(--disp);text-transform:uppercase;margin:2px 0 0;color:var(--ink)}' +
    '.prt-cars{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}.prt-car{border-radius:12px;background:var(--panel2);padding:10px;border-top:4px solid var(--tc)}.prt-car b.nm{font:italic 700 15px var(--disp);text-transform:uppercase;display:block;color:var(--ink)}' +
    '.prt-car .r{display:flex;justify-content:space-between;font-size:12px;margin-top:4px}.prt-car .r span{color:var(--dim)}.prt-car .r em{font:700 12px var(--mono);font-style:normal}.prt-car .r em i{font-style:normal;font-size:10.5px;margin-left:3px}.prt-up{color:#1f7a4d}.prt-dn{color:#c62a24}' +
    '.prt-chips{display:flex;flex-wrap:wrap;gap:4px;margin-top:8px}.prt-chips span{font:700 9.5px var(--disp);letter-spacing:.04em;text-transform:uppercase;padding:3px 6px;border-radius:5px;background:#fff;border:1px solid var(--line)}.prt-chips span.bad{border-color:#e5484d;color:#c62a24}.prt-chips span.new{border-color:#f5c518}' +
    '.prt-des{margin-top:10px;border-radius:14px;background:#0d1120;color:#fff;padding:12px}.prt-des .top2{display:flex;justify-content:space-between;align-items:flex-start;gap:8px}.prt-des h3{font:italic 700 22px/1 var(--disp);text-transform:uppercase;margin:0;color:#fff}.prt-des small{display:block;font:600 11px var(--mono);opacity:.7;margin-top:3px}' +
    '.prt-des .big{font:italic 700 28px/1 var(--disp);color:#ffd24a;text-align:right}.prt-des .big small{text-align:right}.prt-prog{height:10px;border-radius:5px;background:#ffffff1f;margin:10px 0 4px;overflow:hidden;position:relative}.prt-prog i{display:block;height:100%;background:linear-gradient(90deg,#f5c518,#ffd24a);border-radius:5px}' +
    '.prt-grid{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px}.prt-tile{border:1px solid var(--line);background:#fff;border-radius:12px;padding:8px 10px;text-align:left;cursor:pointer;color:var(--fg);min-width:0}.prt-tile b{font:italic 700 13.5px var(--disp);text-transform:uppercase;display:block;color:var(--ink)}.prt-tile small{display:block;font-size:11px;color:var(--dim);line-height:1.3}' +
    '.prt-tile .m{display:flex;justify-content:space-between;font:700 10px var(--mono);margin-top:5px;color:var(--dim)}.prt-tile.on{background:#0d1120;border-color:#0d1120}.prt-tile.on b{color:#ffd24a}.prt-tile.on small,.prt-tile.on .m{color:#ffffffb0}.prt-tile:disabled{opacity:.4;cursor:default}' +
    '.prt-seg{display:grid;grid-template-columns:repeat(3,1fr);background:var(--panel2);border-radius:11px;padding:3px;margin-top:6px}.prt-seg button{border:0;background:none;padding:8px 2px;font:600 11px var(--disp);text-transform:uppercase;color:var(--dim);border-radius:8px;cursor:pointer}.prt-seg button.on{background:#0d1120;color:#ffd24a;font-style:italic;font-weight:700}' +
    '.prt-lb{font:700 9px var(--disp);letter-spacing:.16em;color:var(--dim);text-transform:uppercase;margin:12px 0 0;display:flex;justify-content:space-between}.prt-lb em{font-style:normal;letter-spacing:0;text-transform:none;font:600 11px var(--body,inherit)}' +
    '.prt-sw{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:10px;padding-top:10px;border-top:1px solid var(--line)}.prt-sw b{font:italic 700 13px var(--disp);text-transform:uppercase;color:var(--ink)}.prt-sw small{display:block;font-size:11.5px;color:var(--dim)}' +
    '.prt-tg{width:44px;height:26px;border-radius:13px;background:var(--line2);border:0;position:relative;cursor:pointer;flex:none}.prt-tg::after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 1px 3px #0003;transition:left .15s}.prt-tg.on{background:#e5484d}.prt-tg.on::after{left:21px}' +
    '.prt-item{border:1px solid var(--line);border-radius:14px;padding:10px;margin-top:8px;background:#fff}.prt-item .h{display:flex;justify-content:space-between;align-items:baseline;gap:8px}.prt-item .h b{font:italic 700 17px var(--disp);text-transform:uppercase;color:var(--ink)}.prt-item .h em{font:700 13px var(--mono);font-style:normal;color:#1f7a4d}' +
    '.prt-bld{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px}.prt-bc{border-radius:10px;background:var(--panel2);padding:8px;border-left:4px solid var(--tc)}.prt-bc b{font:italic 700 13px var(--disp);text-transform:uppercase;display:block;color:var(--ink)}.prt-bc .btn{width:100%;margin-top:6px;min-height:34px;font-size:11px;padding:4px 6px}.prt-bc .st{display:block;font:700 10.5px var(--mono);margin-top:6px;color:var(--dim)}' +
    '.prt-log p{margin:6px 0 0;font-size:12.5px;display:flex;gap:8px}.prt-log p span{font:700 10px var(--mono);color:var(--dim);flex:none;padding-top:2px}' +
    '</style>';
}
/* what the screen shows when no design is running yet (no dice: a render never moves the random numbers) */
function prtShow(S, t) { return { p: PRT.def[t.dev.next] && !(t.dev.next === 'engine' && prtCust(t)) ? PRT.def[t.dev.next] : 'fw', f: 'bal', rush: false, done: 0, auto: true }; }
function prtHd(eye, title, tag) { return '<div class="tg-head"><div><small>' + eye + '</small><h2>' + title + '</h2></div>' + (tag ? '<span class="tg-tag">' + tag + '</span>' : '') + '</div>'; }
/* what the team can see: a part that has not raced counts at its tunnel number */
function prtSeenInst(st, car, k) { var v = st.inst[car][k] || 0; (st.fit || []).forEach(function (f) { if (f.car === car && !f.seen && prtPart(f.p).k === k) v += f.est - f.g; }); return v; }
function prtSeenCar(S, t, st, k, car) {
  var hid = 0; [0, 1].forEach(function (c) { hid += (prtSeenInst(st, c, k) - (st.inst[c][k] || 0)) / 2; });
  var base = t.car[k] + hid; if (car == null) return base;
  var a = prtSeenInst(st, 0, k), b = prtSeenInst(st, 1, k); return base + (car === 0 ? a : b) - (a + b) / 2;
}
function prtGridCard(S, t, st) {
  var cust = prtCust(t), h = '<div class="card"><span class="mhq-sec">The car against the grid</span>';
  PARTS.forEach(function (k) {
    var v = prtSeenCar(S, t, st, k), vals = S.teams.map(function (x) { return x === t ? v : x.car[k]; }), best = Math.max.apply(null, vals), rk = 1 + vals.filter(function (x) { return x > v; }).length;
    h += '<div class="mhq-part"><div class="row"><b>' + MHQ.part[k] + (k === 'engine' && cust ? ' <small class="dim">customer</small>' : '') + '</b><span class="mono">' + Math.round(eraShow(v, k)) + ' <span class="dim">· #' + rk + '</span></span></div>' + mhqBar(v - 40, 60, rk <= 3 ? 'var(--mhq-good)' : rk >= 8 ? 'var(--mhq-bad)' : null, best - 40) + '</div>';
  });
  return h + '<p class="mhq-note" style="margin-top:6px">The line marks the best on the grid. New parts count at their wind tunnel number until they race.</p></div>';
}
function prtRate(S, t, st) { return st.hrsLast > 0 ? st.hrsLast : (typeof LEAD !== 'undefined' && LEAD.rate ? LEAD.rate : DEV.rate); }
function prtH(x) { return Math.round(x * PRT.hrs) + 'h'; }
function prtCarsCard(S, t, st) {
  var ds = mwMine(S, t), cust = prtCust(t);
  var h = '<section class="card">' + prtHd('Season ' + S.season + ' · your two cars', 'The cars', (st.fit || []).length + ' parts fitted') + '<div class="prt-cars">';
  [0, 1].forEach(function (i) {
    var d = ds[i]; if (!d) return;
    h += '<div class="prt-car" style="--tc:' + t.color + '"><b class="nm">' + esc(lastName(d)) + '</b>' + PARTS.map(function (k) {
      var v = prtSeenCar(S, t, st, k, i), o = v - prtSeenCar(S, t, st, k);
      return '<div class="r"><span>' + MHQ.part[k] + (k === 'engine' && cust ? '*' : '') + '</span><em>' + eraShow(v, k).toFixed(1) + (Math.abs(o) >= 0.05 ? '<i class="' + (o > 0 ? 'prt-up' : 'prt-dn') + '">' + (o > 0 ? '+' : '') + o.toFixed(1) + '</i>' : '') + '</em></div>';
    }).join('') + '<div class="prt-chips">' + ((st.fit || []).filter(function (f) { return f.car === i; }).map(function (f) { var p = prtPart(f.p); return '<span class="' + (!f.seen ? 'new' : f.g > 0 ? '' : 'bad') + '">' + p.n + ' ' + (f.seen ? (f.g > 0 ? '+' : '') + f.g.toFixed(1) : '?') + '</span>'; }).join('') || '<span style="opacity:.6">Launch spec</span>') + '</div></div>';
  });
  return h + '</div><p class="mhq-note" style="margin-top:8px">The small number is the gap to the other car. A new part shows "?" until it has raced.' + (cust ? ' *Customer power unit.' : '') + '</p></section>';
}
function prtDesignCard(S, t, st) {
  var h = '<section class="card">' + prtHd('Design office', t.dev.banked ? 'Shelved' : 'Wind tunnel', 'About ' + prtH(prtRate(S, t, st)) + ' a race');
  if (t.dev.banked) return h + '<p class="mhq-note">This year\'s car is shelved. Every hour goes into next year\'s car.</p></section>';
  if (S.round >= seasonRounds(S)) return h + '<p class="mhq-note">The season is over. Design hours carry into the winter package.</p></section>';
  var des = st.des || prtShow(S, t), part = prtPart(des.p), need = prtNeed(S, des), rate = prtRate(S, t, st), left = Math.max(0, need - des.done), eta = Math.max(1, Math.ceil(left / Math.max(0.05, rate)));
  var fo = PRT.focus[des.f] || PRT.focus.bal;
  h += '<div class="prt-des"><div class="top2"><div><small>DESIGNING' + (des.auto ? ' · ENGINEERS\' PICK' : '') + '</small><h3>' + part.n + '</h3><small>' + fo.n + (des.rush ? ' · rushed' : '') + ' · ' + MHQ.part[part.k] + '</small></div><div class="big">' + (S.round + eta >= seasonRounds(S) ? 'Winter' : 'R' + (S.round + eta)) + '<small>' + (left <= 0 ? 'done after the next race' : 'about ' + eta + ' race' + (eta > 1 ? 's' : '')) + '</small></div></div>' +
    '<div class="prt-prog"><i style="width:' + Math.min(100, 100 * des.done / need) + '%"></i></div><small>' + prtH(des.done) + ' of ' + prtH(need) + ' in the tunnel</small></div>';
  var rk = function (k) { return 1 + S.teams.filter(function (x) { return x.car[k] > t.car[k]; }).length; };
  h += '<p class="prt-lb">Part<em>' + (st.des && st.des.done > 0 ? 'Another part keeps half the hours' : '') + '</em></p><div class="prt-grid">' + PRT.parts.map(function (x) {
    var p = prtPart(x[0]), off = p.k === 'engine' && prtCust(t);
    return '<button class="prt-tile' + (des.p === p.id ? ' on' : '') + '" data-act="prt-p" data-v="' + p.id + '"' + (off ? ' disabled' : '') + ' aria-pressed="' + (des.p === p.id) + '"><b>' + p.n + '</b><small>' + (off ? 'Your engine supplier designs it' : p.d) + '</small><span class="m"><span>' + MHQ.part[p.k] + ' #' + rk(p.k) + '</span><span>' + prtH(p.h) + '</span></span></button>';
  }).join('') + '</div>';
  h += '<p class="prt-lb">Focus<em>' + fo.d + '</em></p><div class="prt-seg" role="group" aria-label="Focus">' + Object.keys(PRT.focus).map(function (k) { return '<button class="' + (des.f === k ? 'on' : '') + '" data-act="prt-f" data-v="' + k + '">' + PRT.focus[k].n + '</button>'; }).join('') + '</div>';
  h += '<div class="prt-sw"><span><b>Rush it</b><small>Done at ' + Math.round(PRT.rush * 100) + '% of the hours: a smaller part that fails more often.</small></span><button class="prt-tg' + (des.rush ? ' on' : '') + '" data-act="prt-rush" aria-pressed="' + !!des.rush + '" aria-label="Rush it"></button></div>';
  return h + '</section>';
}
function prtBuildCard(S, t, st) {
  var ds = mwMine(S, t), items = st.ready.slice(), q = st.q, av = prtAvail(t), h = '';
  if (!items.length && !q.length) return '<section class="card">' + prtHd('Factory', 'Nothing to build', '') + '<p class="mhq-note">A part comes here when it is through the wind tunnel. You choose which car gets it first.</p></section>';
  h += '<section class="card">' + prtHd('Factory', 'Build and fit', t.fin ? payTxt(Math.max(0, av)) + ' to spend' : '');
  items.forEach(function (it) {
    var p = prtPart(it.p);
    h += '<div class="prt-item"><div class="h"><b>' + p.n + '</b><em>tunnel +' + it.est.toFixed(1) + '</em></div><small class="dim">' + MHQ.part[p.k] + (it.rush ? ' · rushed' : '') + ' · undecided after the next race: the engineers build it for both cars</small><div class="prt-bld">' +
      [0, 1].map(function (c) {
        var d = ds[c]; if (!d) return '';
        var s = it.cars[c], nc = prtBuildCost(S, t, it, false), ec = prtBuildCost(S, t, it, true);
        return '<div class="prt-bc" style="--tc:' + t.color + '"><b>' + esc(lastName(d)) + '</b>' + (s === 'fit' ? '<span class="st">Fitted</span>' : s === 'q' ? '<span class="st">In the factory · next race but one</span>' :
          '<button class="btn sm" data-act="prt-b" data-v="' + it.id + '|' + c + '|0"' + (t.fin && av < nc ? ' disabled' : '') + '>Build · ' + payTxt(nc) + '</button><button class="btn sm pri" data-act="prt-b" data-v="' + it.id + '|' + c + '|1"' + (t.fin && av < ec ? ' disabled' : '') + '>Express · ' + payTxt(ec) + '</button>') + '</div>';
      }).join('') + '</div></div>';
  });
  q.forEach(function (x) {
    var it = (st.made || {})[x.id]; if (!it || items.indexOf(it) >= 0) return; var p = prtPart(it.p);
    h += '<div class="prt-item"><div class="h"><b>' + p.n + '</b><em>tunnel +' + it.est.toFixed(1) + '</em></div><small class="dim">In the factory for ' + (ds[x.car] ? esc(lastName(ds[x.car])) : 'car ' + (x.car + 1)) + ': on the car for race ' + (x.at + 1) + '.</small></div>';
  });
  return h + '<p class="mhq-note" style="margin-top:8px">Build: on the car after the next race. Express: +50%, on the car for the next race. Each car pays for its own part.</p></section>';
}
function prtLogCard(S, st) {
  if (!st.msg.length) return '';
  return '<section class="card prt-log">' + prtHd('Engineering', 'Reports', '') + st.msg.slice().reverse().slice(0, 5).map(function (m) { return '<p><span>R' + m.r + '</span>' + esc(m.t) + '</p>'; }).join('') + '</section>';
}
(function () {
  if (typeof mhqCar !== 'function') return;
  var car0 = mhqCar;
  mhqCar = function (S, t) {
    if (!prtOn(S)) return car0.apply(this, arguments);
    var st = prtState(S), old = car0.apply(this, arguments), a = old.indexOf('<div class="card stack"><span class="mhq-sec">Upgrade project'), b = old.indexOf('<div class="card stack"><span class="mhq-sec">Next year');
    var grid = prtGridCard(S, t, st), next = b > 0 ? old.slice(b) : '';
    var shelve = !t.dev.banked && S.round < seasonRounds(S) ? '<button class="btn sm" data-act="mhq-shelve">' + (UI.mhqSure ? 'Sure? Tap again to shelve' : 'Shelve: put this year\'s work into next year') + '</button>' : '';
    return prtCss() + '<div class="prt stack">' + prtCarsCard(S, t, st) + prtDesignCard(S, t, st) + prtBuildCard(S, t, st) + prtLogCard(S, st) + grid + next + shelve + '</div>';
  };
  if (typeof mhqProjMini === 'function') { var m0 = mhqProjMini; mhqProjMini = function (S, t) {
    if (!prtOn(S) || t.dev.banked) return m0.apply(this, arguments);
    var st = prtState(S), des = st.des || prtShow(S, t), p = prtPart(des.p), need = prtNeed(S, des), rd = st.ready.filter(function (x) { return !x.cars[0] || !x.cars[1]; }).length;
    return '<div class="row sp"><b>Designing: ' + p.n + '</b><span class="mono dim">' + prtH(des.done) + ' / ' + prtH(need) + '</span></div>' + mhqBar(des.done, need, null) + (rd ? '<p class="mhq-note" style="color:var(--mhq-warn)">' + rd + ' part' + (rd > 1 ? 's' : '') + ' ready to build.</p>' : '');
  }; }
  if (typeof A === 'undefined') return;
  var cur = function () { var st = prtState(S); return st.des || prtShow(S, prtTeam(S)); };
  A['prt-p'] = function (d) { if (!prtOn(S)) return; var c = cur(); if (prtStart(S, prtTeam(S), d.v, c.f, c.rush)) { save(); render(); } };
  A['prt-f'] = function (d) { if (!prtOn(S)) return; var st = prtState(S); st.des = st.des || prtShow(S, prtTeam(S)); st.des.f = PRT.focus[d.v] ? d.v : 'bal'; st.des.auto = false; save(); render(); };
  A['prt-rush'] = function () { if (!prtOn(S)) return; var st = prtState(S); st.des = st.des || prtShow(S, prtTeam(S)); st.des.rush = !st.des.rush; st.des.auto = false; save(); render(); };
  A['prt-b'] = function (d) { if (!prtOn(S)) return; var v = String(d.v).split('|'); if (prtBuild(S, prtTeam(S), +v[0], +v[1], v[2] === '1')) { save(); render(); } };
  /* shelving puts the design hours into next year too */
  if (A['mhq-shelve']) { var sh0 = A['mhq-shelve']; A['mhq-shelve'] = function () { if (prtOn(S) && UI.mhqSure) { var t = prtTeam(S), st = prtState(S); if (t && st.des && !t.dev.banked) { t.dev.prog = (t.dev.prog || 0) + st.des.done; st.des = null; } } return sh0.apply(this, arguments); }; }
})();
