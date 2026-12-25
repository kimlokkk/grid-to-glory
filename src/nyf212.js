'use strict';
/* ===== 3.3.0: what each setting on the Next year page brings =====
   Player (S28): "how is a player supposed to know?" The page showed the hours and a bar that filled up; it did not show what the hours
   were worth, that they run into a limit, or that the winter is partly luck.
   Now every setting shows where next year's car would start and how many new parts this year still gets; the chosen one shows how the new
   car adds up (what is left of this car + the research), the bill, and the odds of every place.
   How: no second formula that could drift away from the game. A light copy of the save plays the rest of the season's factory work
   (devInSeason) and then the real winter (devWinter) NYF.n times, each with its own fixed seed. The save and the race dice are never
   touched: the global S and the seed are put back, nothing is saved. What the copy leaves out: results still to come, the winter
   market (a new director) and driver moves; so it is a forecast and is shown as odds, never as a promise.
   The work runs in small steps after the page is on screen, and is kept until the season or the plan moves. ===== */
var NYF = { v: 1, on: true, n: 80, step: 10, keys: ['auto', 'now', 'bal', 'next', 'all'], c: null, job: null };
var NYF_DEEP = ['teams', 'target', 'mgr', 'lead', 'mfr', 'chn', 'titleRun', 'rsh', 'rdyn', 'regLast', 'regParts', 'atrP', 'cpt', 'meta', 'drivers', 'tpr', 'rgw'];
/* a copy with everything the factory work and the winter write to; the big records stay out or are shared (nothing writes to them) */
function nyfCopy(S) {
  var G = Object.assign({}, S), d = {}; NYF_DEEP.forEach(function (k) { if (S[k] != null) d[k] = S[k]; });
  Object.assign(G, JSON.parse(JSON.stringify(d))); G.news = []; G.events = []; G.regReports = []; G.upg = null; G.world = Object.assign({}, S.world, { era: S.world && S.world.era ? JSON.parse(JSON.stringify(S.world.era)) : null });
  if (typeof mgrGhost === 'function') mgrGhost(G);   /* a manager save has no driver of its own; the engine expects a stand-in */
  return G;
}
/* run f with the copy as the live save, then put the save and the dice back */
function nyfWith(G, seed, f) { var s0 = S, d0 = _s; S = G; seedRnd(seed); try { return f(G); } finally { S = s0; _s = d0; } }
function nyfSeed(S, a, b) { return Math.floor(hash01(S.season * 7919 + (S.round || 0) * 104729 + a * 31, b + 3) * 4294967295); }
/* the plan as it stands: a new forecast when any of this moves */
function nyfKey(S, t) {
  var p = S.mgr.prt || {}, d = p.des, o = offState(S);
  return [S.season, S.round, t.id, t.fin ? t.fin.cash.toFixed(2) : 0, d ? d.p + d.f + (+!!d.rush) + (d.done || 0).toFixed(2) : '', (p.q || []).length, (p.ready || []).length, o.part, S.mgr.puf || '', t.dev.tdp ? t.dev.tdp.name : '', S.regYear, S.regMinor].join('|');
}
/* the rest of the season at this setting: only the factories work */
function nyfSeason(S, k) {
  var G = nyfCopy(S), n = seasonRounds(S);
  nyfWith(G, nyfSeed(S, 1, 1), function () { offState(G).rs = k; while (G.round < n) { devInSeason(G, G.round + 1); G.round++; } });
  return G;
}
function nyfNew(S, k) {
  var t = offMyTeam(S), P0 = S.mgr.prt || {}, G = nyfSeason(S, k), u = G.teams[t.id], P1 = G.mgr.prt || {};
  return { k: k, G: G, n: 0, d: S.teams.map(function () { return 0; }), base: {}, got: {}, avg: {}, bill: 0, cash: 0, parts: P0.s === P1.s ? Math.max(0, (P1.n || 0) - (P0.n || 0)) : (P1.n || 0), sh: u.dev.rs ? u.dev.rs.sh : 0, wo: !!(u.dev.rs && u.dev.rs.wo) };
}
var NYF_REC = null;   /* set while a forecast winter runs: the research as it lands on the player's car */
function nyfWinter(S, x, G, seed) {
  var H = nyfCopy(G), id = offMyTeam(S).id, R = NYF_REC = { id: id, got: null, bill: 0, cash: 0 };
  try { nyfWith(H, seed, function () { devWinter(H, []); }); } finally { NYF_REC = null; }
  R.H = H; return R;
}
function nyfStep(S, x) {
  var id = offMyTeam(S).id, K = ['aero', 'engine', 'chassis'];
  for (var i = 0; i < NYF.step && x.n < NYF.n; i++, x.n++) {
    var R = nyfWinter(S, x, x.G, nyfSeed(S, 11 + x.n, 7)), H = R.H, me = H.teams[id], p = teamPace(me);
    x.d[H.teams.filter(function (u) { return teamPace(u) > p; }).length]++;
    K.forEach(function (k) { var g = R.got ? R.got[k] : 0; x.got[k] = (x.got[k] || 0) + g / NYF.n; x.base[k] = (x.base[k] || 0) + (me.car[k] - g) / NYF.n; x.avg[k] = (x.avg[k] || 0) + H.teams.reduce(function (a, u) { return a + u.car[k]; }, 0) / H.teams.length / NYF.n; });
    x.bill += R.bill / NYF.n; x.cash += R.cash / NYF.n;
  }
  if (x.n >= NYF.n) { nyfFull(S, x); nyfSum(S, x); x.done = true; x.G = null; }
}
/* the race after which more hours add next to nothing (96% of what the whole season's research gives), or null */
function nyfFull(S, x) {
  var G = x.G, id = offMyTeam(S).id, r = G.teams[id].dev.rs; if (!r || !(r.pts > 0) || !r.h) return;
  var tot = r.h.reduce(function (a, v) { return a + (v || 0); }, 0), full = r.pts, val = function (f) { r.pts = full * f; try { var R = nyfWinter(S, x, G, nyfSeed(S, 11, 7)); return R.got ? R.got.aero + R.got.engine + R.got.chassis : 0; } finally { r.pts = full; } };
  var all = val(1), a = 0, i, lo = Math.max(1, S.round), hi = r.h.length, sum = function (m) { var q = 0; for (i = 0; i < m; i++) q += r.h[i] || 0; return q / (tot || 1); };
  if (!(all > 0)) return;
  while (lo < hi) { a = (lo + hi) >> 1; if (val(sum(a)) >= 0.96 * all) hi = a; else lo = a + 1; }
  x.full = lo;
}
/* the shortest run of places that holds 60% of the winters */
function nyfSum(S, x) {
  var n = x.d.length, w, i, j, c, b = null;
  for (w = 1; w <= n && !b; w++) for (i = 0; i + w <= n; i++) { for (c = 0, j = i; j < i + w; j++) c += x.d[j]; if (c >= 0.6 * NYF.n && (!b || c > b.c)) b = { a: i + 1, z: i + w, c: c }; }
  x.a = b.a; x.z = b.z; x.low = Math.round(100 * x.d.slice(n - 3).reduce(function (a, v) { return a + v; }, 0) / NYF.n);
}
/* the finished forecast of a setting, or null while it is being worked out */
function nyfGet(S, t, k) { var c = NYF.c, x = c && c.key === nyfKey(S, t) ? c.x[k] : null; return x && x.done ? x : null; }
function nyfCan(S, t) { return !!(NYF.on && t && t.dev && typeof rshOn === 'function' && rshOn(S) && typeof rd3On === 'function' && rd3On(S, S.season + 1)); }
/* work: the chosen setting first; one small step at a time, stopped when the page is left */
function nyfRun() {
  clearTimeout(NYF.job); NYF.job = null; var t = typeof S !== 'undefined' && S && typeof offMyTeam === 'function' ? offMyTeam(S) : null;
  if (!t || !document.querySelector('[data-nyf]') || !nyfCan(S, t)) return;
  var key = nyfKey(S, t); if (!NYF.c || NYF.c.key !== key) NYF.c = { key: key, x: {} };
  var c = NYF.c, now = offState(S).rs, L = [now].concat(NYF.keys.filter(function (k) { return k !== now; })), k = L.filter(function (q) { return !c.x[q] || !c.x[q].done; })[0]; if (!k) return;
  try { if (!c.x[k]) c.x[k] = nyfNew(S, k); else nyfStep(S, c.x[k]); } catch (e) { NYF.on = false; if (typeof console !== 'undefined') console.error(e); render(); return; }
  if (c.x[k].done) nyfFill();
  NYF.job = setTimeout(nyfRun, 0);
}
function nyfKick() { if (!NYF.job) NYF.job = setTimeout(nyfRun, 80); }
/* everything at once (tests) */
function nyfAll(S) { var t = offMyTeam(S), key = nyfKey(S, t); if (!NYF.c || NYF.c.key !== key) NYF.c = { key: key, x: {} }; NYF.keys.forEach(function (k) { var x = NYF.c.x[k] || (NYF.c.x[k] = nyfNew(S, k)); while (!x.done) nyfStep(S, x); }); return NYF.c.x; }
(function () {
  if (typeof rshPackage === 'function') { var r0 = rshPackage; rshPackage = function (S, t) {
    if (!NYF_REC || !t || t.id !== NYF_REC.id) return r0.apply(this, arguments);
    var b = Object.assign({}, t.car), c = t.fin ? t.fin.cash : 0, r = r0.apply(this, arguments);
    NYF_REC.got = { aero: t.car.aero - b.aero, engine: t.car.engine - b.engine, chassis: t.car.chassis - b.chassis }; NYF_REC.cash = c; NYF_REC.bill = t.fin ? c - t.fin.cash : 0; return r;
  }; }
})();
/* ---------- words and pictures, shared by the computer and the phone page ---------- */
function nyfPl(x, dash) { return x.a === x.z ? 'P' + x.a : dash ? 'P' + x.a + '–' + x.z : 'P' + x.a + ' to P' + x.z; }
function nyfParts(x) { return x.parts ? x.parts + ' new part' + (x.parts > 1 ? 's' : '') : 'No new parts'; }
function nyfNote(S, x) {
  var n = seasonRounds(S), late = x.full != null && x.full <= n - 3 && x.full > S.round, over = S.round >= n;
  var c = late && !x.parts ? 'r' : late ? 'am' : '', a = over ? 'The season is over' : late ? 'Research is almost full after race ' + x.full : x.wo ? 'This year is written off' : 'Every hour still counts', b = [];
  if (!over && late) b.push('Hours after that add very little' + (x.parts ? '.' : ', and this year gets no new parts.')); else if (!over && x.wo) b.push('No new parts, every hour goes to next year\'s car.');
  if (x.bill > 0.05) b.push('Winter bill ' + p3M1(x.bill) + (x.cash >= x.bill * 1.02 ? ', you can pay it.' : ', you will be short: less of the research gets built.'));
  if (!c) c = x.bill > 0.05 && x.cash < x.bill * 1.02 ? 'r' : 'g'; return '<div class="nyn ' + c + '"><b>' + a + '</b><small>' + b.join(' ') + '</small></div>';
}
function nyfRows(S, x) {
  var cap = typeof rgwCap === 'function' ? rgwCap(S).cap : DEVCAP.wCap, hi = 100; P3_ARE.forEach(function (a) { if (x.base[a[0]] != null) hi = Math.max(hi, x.base[a[0]] + x.got[a[0]] + 4, x.avg[a[0]] + 4); });
  return P3_ARE.filter(function (a) { return x.base[a[0]] != null; }).map(function (a) {
    var k = a[0], tot = Math.round(x.base[k] + x.got[k]), g = Math.round(x.got[k]), b = tot - g, pc = function (v) { return (100 * v / hi).toFixed(1); };
    return '<div class="nyp"><s>' + p3I(a[1]) + '</s><span>' + a[2] + '</span><div class="nyb"><i class="a' + (g > 0 ? '' : ' z') + '" style="width:' + pc(b) + '%">' + b + '</i>' + (g > 0 ? '<i class="b' + (g < 0.1 * hi ? ' sm' : '') + '" style="left:' + pc(b) + '%;width:' + pc(g) + '%">+' + g + (x.got[k] >= 0.97 * cap ? '<q> full</q>' : '') + '</i>' : '') + '<u style="left:' + pc(x.avg[k]) + '%"></u></div><strong>' + tot + '</strong></div>'; }).join('');
}
function nyfLeg(S) { var r = typeof leadRulesNext === 'function' && leadRulesNext(S); return '<span class="nyl"><i class="k1"></i>' + (r ? 'After the rules' : 'From this car') + '<i class="k2"></i>Research<i class="k3"></i>Average team</span>'; }
var NYF_WAIT = '<div class="nyw"><b>The engineers are working it out</b><small>They run next winter ' + NYF.n + ' times.</small></div>';
/* the pieces that wait for the numbers: data-nyf="what|setting" */
function nyfPiece(w, k) {
  var t = offMyTeam(S), x = nyfGet(S, t, k), n = S.teams.length; if (!x) return w === 'pl' ? '…' : w === 'pt' ? '' : w === 'low' ? '' : NYF_WAIT;
  if (w === 'pl') return nyfPl(x); if (w === 'ps') return nyfPl(x, true); if (w === 'pt') return nyfParts(x); if (w === 'low') return 'P' + (n - 2) + ' or lower: ' + x.low + '%';
  if (w === 'car') return nyfRows(S, x) + nyfNote(S, x);
  var mx = Math.max(0.2 * NYF.n, Math.max.apply(null, x.d)), on = function (i) { return i + 1 >= x.a && i + 1 <= x.z ? 'on' : ''; }, p = function (v) { return Math.round(100 * v / NYF.n) + '%'; };
  if (w === 'bars') return x.d.map(function (v, i) { return '<div class="' + on(i) + '"><small>' + p(v) + '</small><i style="height:' + Math.max(3, 54 * v / mx).toFixed(0) + 'px"></i><b>P' + (i + 1) + '</b></div>'; }).join('');
  return x.d.map(function (v, i) { return '<div class="nyo ' + on(i) + '"><em>P' + (i + 1) + '</em><span><i style="width:' + (100 * v / mx).toFixed(0) + '%"></i></span><strong>' + p(v) + '</strong></div>'; }).join('') + '<div class="nyf"><b>Most likely ' + nyfPl(x) + '</b>P' + (n - 2) + ' or lower: ' + x.low + ' in 100 winters</div>';
}
function nyfSlot(w, k, cls, tag) { tag = tag || 'div'; return '<' + tag + ' class="' + (cls || '') + '" data-nyf="' + w + '|' + k + '">' + nyfPiece(w === 'ps' && !nyfGet(S, offMyTeam(S), k) ? 'pl' : w, k) + '</' + tag + '>'; }
function nyfFill() {
  [].forEach.call(document.querySelectorAll('[data-nyf]'), function (e) { var p = e.getAttribute('data-nyf').split('|'); if (!nyfGet(S, offMyTeam(S), p[1])) return; e.innerHTML = nyfPiece(p[0], p[1]); });
}
