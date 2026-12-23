'use strict';
/* ===== 2.73.0 Manager quality pass (player feedback):
   1. Markets you scroll down, not sideways: the Scouting cards and the Director market are a 2-column grid (more on wide screens).
   2. A bigger Director market: every free director is listed (not the best 6), the pool holds 14, and former F1 drivers who read
      the car well (feedback 76+) come back as technical director candidates instead of principals.
   3. Your own drivers: the Dressing room rows open the full paddock file and the scout report.
   4. A Season tab on the manager HQ: the driver's Season screen (calendar, results, standings, news, history, world).
   5. Research feels like a lever: where the split is heading and how fast, what is banked for next year's car (s/lap, against
      the grid, and the change since the last race), the split race by race, and what it costs this year's car.
   6. Parts at the AI's price: "Both cars" builds the part for both cars at the price the AI pays for one package (0.5 a car).
      One car first is still there for a test (0.55). The engineers' build when you leave it is the both-cars price too. ===== */
var UX = { tdPool: 14, exTD: { fb: 76, max: 2, gapMin: 1, gapMax: 3, ageMax: 50, seasons: 4, chance: 0.6 }, pairCost: 0.5 };

/* ---------- 1. grids instead of rails ---------- */
function uxCss() {
  return '<style>' +
    '.sct-rail,.stf-mk{display:grid!important;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));overflow:visible!important;scroll-snap-type:none!important;margin:0!important;padding:2px 0 4px!important}' +
    '.sct-rail .sct-c{width:auto!important;min-width:0}.stf-mk .stf-c{flex:none!important;min-width:0}.sct-rail .sct-more{grid-column:1/-1;width:100%;min-height:44px}' +
    '.mhq .htop .btn{white-space:nowrap;flex:none}.mhq .bnav{grid-template-columns:repeat(' + MHQ.tabs.length + ',1fr)}.mhq .bnav button span{font-size:9.5px;letter-spacing:.02em}' +
    '.ux-ex{background:#151a33!important;color:#ffd166!important}' +
    '.mood-a{display:flex;gap:6px;margin-top:8px;flex-wrap:wrap}.mood-a .btn{flex:1;min-width:120px}' +
    '.ux-rs{display:grid;gap:8px;margin-top:10px}.ux-rs-k{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.ux-rs-k div{background:rgba(127,127,127,.09);border-radius:10px;padding:8px}' +
    '.ux-rs-k small{display:block;font:700 10px/1.2 var(--body);text-transform:uppercase;letter-spacing:.05em;opacity:.65}.ux-rs-k b{font:900 18px/1.2 var(--mono)}.ux-rs-k em{display:block;font:600 11px/1.3 var(--body);font-style:normal;opacity:.75}' +
    '.ux-up{color:#30a46c}.ux-dn{color:#e5484d}' +
    '.ux-hist{display:flex;align-items:flex-end;gap:2px;height:38px;padding:2px 0;border-bottom:1px solid rgba(127,127,127,.25)}.ux-hist i{flex:1;background:var(--tc,#6b7cff);border-radius:2px 2px 0 0;min-height:2px;opacity:.85}.ux-hist i.o{background:rgba(127,127,127,.18)}' +
    '.ux-go{font:600 12px/1.4 var(--body);padding:8px 10px;border-radius:10px;background:rgba(107,124,255,.1)}' +
    '.ux-both{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px}.ux-both .btn{width:100%}.ux-or{font:600 11px/1.3 var(--body);opacity:.65;margin:8px 0 0}' +
    '</style>';
}
(function () {
  if (typeof mhqCss === 'function') { var c0 = mhqCss; mhqCss = function () { return c0.apply(this, arguments) + uxCss(); }; }
})();

/* ---------- 2. the Director market: all of it, and former drivers ---------- */
if (typeof LEADP !== 'undefined') LEADP.pool.td = UX.tdPool;
function uxExTD(S, N) {
  if (typeof focOn !== 'function' || !focOn(S, N) || !S.retired || !S.lead) return [];
  var X = UX.exTD, pool = leadPool(S), used = {}, out = [];
  pool.tp.concat(pool.td).forEach(function (q) { used[q.name] = 1; }); S.teams.forEach(function (t) { if (t.dev.tp) used[t.dev.tp.name] = 1; if (t.dev.tdp) used[t.dev.tdp.name] = 1; });
  var outS = function (x) { return x.s != null ? x.s : x.exitSeason; };
  S.retired.filter(function (x) { var s0 = outS(x); return !x.tp && !x.td && x.fb != null && x.fb >= X.fb && s0 != null && N - s0 >= X.gapMin && N - s0 <= X.gapMax && !used[x.name] && (x.league == null || x.league === 'f1'); })
    .sort(function (a, b) { return b.fb - a.fb; }).forEach(function (x) {
      if (out.length >= X.max) return;
      var f1 = (x.sh || []).filter(function (h) { return (typeof shLeague === 'function' ? shLeague(x, h) : h.league || 'f1') === 'f1'; }), cs = x.cs || {}, age = (x.age || 38) + (N - outS(x));
      var seasons = Math.max(f1.length, Math.round((cs.starts || 0) / (typeof EXTP !== 'undefined' ? EXTP.perSeason : 20)));
      if (seasons < X.seasons || age > X.ageMax) return;
      if (hashS(x.name + '|extd|' + N) > X.chance) return;
      x.td = N;
      /* the engineers' favourite: how well he read the car decides it, the years in F1 help */
      var r = clamp(Math.round(30 + (x.fb - 70) * 1.6 + Math.min(seasons, 15) * 0.8 + hgauss(x.name + '|tdr') * 8), 25, 85), pot = clamp(Math.round(r + 6 + hashS(x.name + '|tdp') * 12), r, 97);
      var hist = f1.map(function (h) { return { s: h.s, t: h.t, tc: h.tc, pos: h.pos, w: h.wins || 0, pts: h.pts || 0 }; }).slice(-20), last = f1[f1.length - 1];
      var p = { gen: 1, name: x.name, nat: x.nat, age: age, skill: leadMul('td', r), loy: 0.6 + hashS(x.name + '|loy') * 0.4, pot: pot, peak: Math.max(age + 4, LEADP.peak.td), status: 'free', hist: [], idle: 0,
        exd: { ns: seasons, st: cs.starts || 0, w: cs.wins || 0, ti: cs.titles || 0, tm: last ? last.t : '', uid: x.uid || null, sh: hist, pods: cs.pods || 0, fb: x.fb }, exTD: 1 };
      leadPerson(S, p, 'td', null); pool.td.push(p); out.push(p);
      pushNews(S, { k: 'garage', kick: 'PADDOCK', s: N, r: 0, head: x.name + ' returns as a technical director candidate', sub: 'Engineers loved his feedback (' + x.fb + '): after ' + seasons + ' F1 seasons he wants to run the design office.' });
    });
  return out;
}
(function () {
  if (typeof leadMarket !== 'function') return; var m0 = leadMarket;
  leadMarket = function (S, N) {
    var j = []; try { j = uxExTD(S, N); } catch (e) { }
    var r = m0.apply(this, arguments);
    try { j.forEach(function (p) { var t = S.teams.filter(function (x) { return x.dev.tdp === p; })[0]; if (t) pushNews(S, { k: 'garage', kick: 'GARAGE', t: t.id, s: N, r: 0, head: 'Former driver ' + p.name + ' named technical director of ' + t.name, sub: 'He drove ' + p.exd.ns + ' F1 seasons; now the car is his.' }); }); } catch (e) { }
    return r;
  };
})();
function uxTDChips(q) {
  var c = [q.age ? q.age + ' yrs' : ''];
  if (q.exd && q.exTD) c.push('<b class="ux-ex">🏁 Ex-F1 driver</b>');
  return c.filter(Boolean);
}
(function () {
  if (typeof mhqStaff !== 'function') return; var s0 = mhqStaff;
  mhqStaff = function (S, t) {
    var h = s0.apply(this, arguments), tdp = t.dev.tdp;
    try {
      var a = h.indexOf('<div class="hqx-sec">Director market'), b = a >= 0 ? h.indexOf('<p class="stf-note">Approaching', a) : -1;
      if (!tdp || a < 0 || b < 0) return h;
      var o = offState(S), cur = leadR('td', tdp), cands = (leadPool(S).td || []).slice().sort(function (x, y) { return y.skill - x.skill; });
      var mk = '<div class="hqx-sec">Director market<span>' + cands.length + ' free</span></div><div class="stf-mk">' + cands.map(function (q) {
        var r = leadR('td', q), on = o.td && o.td.target === q.name, d = r - cur;
        return stfCard(r, 'Tech director', q.name, uxTDChips(q), '<span class="' + (d >= 0 ? 'stf-up' : 'stf-dn') + '">' + (d >= 0 ? '▲ +' : '▼ ') + d + ' vs yours</span><button class="btn sm ' + (on ? 'pri' : '') + '" data-act="off-td" data-v="' + (on ? '' : esc(q.name)) + '">' + (on ? '✓ Approached' : 'Approach') + '</button>');
      }).join('') + '</div>';
      return h.slice(0, a) + mk + h.slice(b);
    } catch (e) { return h; }
  };
})();

/* ---------- 3. your drivers' full file ---------- */
(function () {
  if (typeof moodSection !== 'function') return; var m0 = moodSection;
  moodSection = function (S, t) {
    var h = m0.apply(this, arguments); if (!h) return h;
    try {
      var v = worldView(S, 'f1'), ds = mwMine(S, t), parts = h.split('<div class="mood-r">');
      if (parts.length !== ds.length + 1) return h;
      return parts[0] + ds.map(function (d, k) {
        var i = v.drivers.indexOf(d), seg = parts[k + 1], btn = '<div class="mood-a">' + (i >= 0 ? '<button class="btn sm" data-act="pd-driver" data-v="f1:' + i + '">Full profile</button>' : '') +
          (typeof sctReport === 'function' && typeof SCT !== 'undefined' && !SCT.off && d.uid ? '<button class="btn sm" data-act="sct-open" data-v="' + esc(d.uid) + '">Scout report</button>' : '') + '</div>';
        /* the row closes before the next row or the end note */
        var e = k === ds.length - 1 ? seg.lastIndexOf('</div><p class="mood-n">Team orders') : seg.lastIndexOf('</div>');
        return '<div class="mood-r">' + (e >= 0 ? seg.slice(0, e) + btn + seg.slice(e) : seg);
      }).join('');
    } catch (e) { return h; }
  };
})();

/* ---------- 4. the Season tab ---------- */
if (typeof MHQ !== 'undefined' && !MHQ.tabs.some(function (x) { return x[0] === 'sea'; })) MHQ.tabs.splice(1, 0, ['sea', 'Season', 'kej']);
function uxSeason() {
  var h; try { h = typeof svwSeason === 'function' ? svwSeason(null) : hMusim(); } catch (e) { return '<section class="card"><p>The season screen is not available.</p></section>'; }
  h = h.replace(/<button class="btn pri" data-act="(mgr-race|tab)"[^>]*>[^<]*<\/button>/g, '');
  h = h.replace(/data-act="svw-tab" data-v="season"/g, 'data-act="mhq-tab" data-v="sea"').replace(/data-act="svw-tab" data-v="[a-z]+"/g, 'data-act="mhq-tab" data-v="hq"');
  h = h.replace(/data-act="tab" data-v="musim"/g, 'data-act="mhq-tab" data-v="sea"').replace(/data-act="tab" data-v="[a-z]+"/g, 'data-act="mhq-tab" data-v="hq"');
  return '<div class="ux-sea">' + h + '</div>';
}
(function () {
  if (typeof vMhq !== 'function') return; var v0 = vMhq;
  vMhq = function () {
    if (UI.mtab !== 'sea') return v0.apply(this, arguments);
    var h0 = mhqHQ, out;
    mhqHQ = function () { return uxSeason(); };
    try { out = v0.apply(this, arguments); } finally { mhqHQ = h0; }
    return out;
  };
})();

/* ---------- 5. research you can feel ---------- */
function uxRsTarget(S, t, r) {
  var o = offState(S);
  if (r.wo) return { k: 'wo', v: 100 };
  if (o.rs === 'auto') return { k: 'auto', v: null };
  return { k: o.rs, v: Math.round(100 * (o.rs === 'now' ? RSH.base : OFF.research[o.rs] || RSH.base)) };
}
function uxRsGrid(S) {
  return S.teams.map(function (x) { return { t: x, e: rshEst(S, x) }; }).sort(function (a, b) { return b.e - a.e; });
}
(function () {
  if (typeof prvNextCard !== 'function') return; var p0 = prvNextCard;
  prvNextCard = function (S, t) {
    var h = p0.apply(this, arguments);
    try {
      if (typeof rshState !== 'function' || typeof rshEst !== 'function') return h;
      var r = rshState(S, t), sh = Math.round(100 * r.sh), tg = uxRsTarget(S, t, r), n = seasonRounds(S), est = rshEst(S, t), G = uxRsGrid(S), rk = 1;
      G.forEach(function (x, i) { if (x.t === t) rk = i + 1; });
      var eh = r.eh || [], prev = null; for (var i = S.round - 2; i >= 0 && prev == null; i--) if (eh[i] != null) prev = eh[i];
      var dlt = prev != null ? est - prev : null, steps = tg.v != null ? Math.ceil(Math.abs(tg.v - sh) / (RSH.step * 100) - 1e-9) : 0;
      var go = r.wo ? 'Written off at round ' + r.wo.r + ': every wind tunnel hour now goes to next year\'s car.' :
        tg.k === 'auto' ? 'Auto: the split follows your season, as the other principals do (more to next year late on, or when the season is lost).' :
        tg.v === sh ? 'At your setting: ' + sh + '% of the wind tunnel hours go to next year\'s car every race.' :
        'Moving to ' + tg.v + '%: the factory shifts up to ' + Math.round(RSH.step * 100) + ' points a race, so ' + (steps <= 1 ? 'there after the next race.' : 'there in ' + steps + ' races.');
      var bars = ''; for (var j = 0; j < n; j++) { var v = r.h && r.h[j] != null ? r.h[j] : null; bars += '<i class="' + (v == null ? 'o' : '') + '" style="height:' + (v == null ? 4 : Math.max(4, v)) + '%" title="R' + (j + 1) + (v != null ? ' · ' + v + '%' : '') + '"></i>'; }
      var add = '<div class="ux-rs" style="--tc:' + t.color + '"><div class="ux-go">' + go + '</div>' +
        '<div class="ux-rs-k"><div><small>Banked for S' + (S.season + 1) + '</small><b>' + est.toFixed(3) + 's</b><em>a lap faster, estimate</em></div>' +
        '<div><small>Against the grid</small><b>' + rk + '/' + G.length + '</b><em>' + (rk === 1 ? 'most research banked' : esc(G[0].t.short) + ' lead with ' + G[0].e.toFixed(3) + 's, ' + (G[0].e - est).toFixed(3) + 's more than you') + '</em></div>' +
        '<div><small>Last race</small><b class="' + (dlt != null && dlt >= 0.0005 ? 'ux-up' : '') + '">' + (dlt == null ? '–' : '+' + Math.max(0, dlt).toFixed(3) + 's') + '</b><em>' + (dlt == null ? 'shows after a race' : 'added to next year') + '</em></div></div>' +
        '<div><small class="dim">Split race by race (to next year)</small><div class="ux-hist">' + bars + '</div></div>' +
        '<p class="mhq-note" style="margin:0">The cost: this year\'s parts get ' + (100 - sh) + '% of the hours, so new parts come ' + (sh >= 50 ? 'much ' : '') + 'slower. What is banked joins next year\'s car in the winter.</p></div>';
      var k = h.lastIndexOf('</section>'); return k >= 0 ? h.slice(0, k) + add + h.slice(k) : h + add;
    } catch (e) { return h; }
  };
  if (typeof finishRace === 'function') { var f0 = finishRace; finishRace = function (S) {
    var out = f0.apply(this, arguments);
    try { var t = typeof offMyTeam === 'function' ? offMyTeam(S) : null; if (t && typeof rshOn === 'function' && rshOn(S) && t.dev.rs && t.dev.rs.s === S.season) { var r = t.dev.rs; (r.eh = r.eh || [])[S.round - 1] = +rshEst(S, t).toFixed(4); } } catch (e) { }
    return out;
  }; }
})();

/* ---------- 6. parts: both cars at the AI's price ---------- */
(function () {
  if (typeof prtBuildCost !== 'function' || typeof PRT === 'undefined') return;
  var c0 = prtBuildCost; prtBuildCost = function (S, t, it, exp) {
    var c = c0.apply(this, arguments);
    return it && (it.pair || (PRT._pair && !it.cars[0] && !it.cars[1])) ? c * UX.pairCost / PRT.carCost : c;
  };
  var b0 = prtBuild; prtBuild = function (S, t, id, car, exp) {
    if (PRT._pair) { var st = prtState(S), it = st.ready.filter(function (x) { return x.id === id; })[0]; if (it && !it.cars[0] && !it.cars[1]) it.pair = 1; }
    return b0.apply(this, arguments);
  };
  /* the engineers' build when you leave it: both cars, the AI's price */
  var r0 = prtRound; prtRound = function () { PRT._pair = true; try { return r0.apply(this, arguments); } finally { PRT._pair = false; } };
})();
function uxBuildBoth(S, t, id, exp) {
  var st = prtState(S), it = st.ready.filter(function (x) { return x.id === id; })[0]; if (!it || it.cars[0] || it.cars[1]) return false;
  PRT._pair = true;
  try {
    var c = prtBuildCost(S, t, it, exp); if (t.fin && prtAvail(t) < 2 * c - 1e-9) return false;
    var a = prtBuild(S, t, id, 0, exp), b = prtBuild(S, t, id, 1, exp); return a && b;
  } finally { PRT._pair = false; }
}
(function () {
  if (typeof prtBuildCard !== 'function') return; var c0 = prtBuildCard;
  prtBuildCard = function (S, t, st) {
    var h = c0.apply(this, arguments);
    try {
      var av = prtAvail(t);
      st.ready.forEach(function (it) {
        if (it.cars[0] || it.cars[1]) return;
        var m = h.indexOf('data-act="prt-b" data-v="' + it.id + '|0|0"'); if (m < 0) return;
        var k = h.lastIndexOf('<div class="prv-slots">', m); if (k < 0) return;
        PRT._pair = true; var bn, be; try { bn = 2 * prtBuildCost(S, t, it, false); be = 2 * prtBuildCost(S, t, it, true); } finally { PRT._pair = false; }
        var blk = '<div class="ux-both"><button class="btn sm" data-act="prt-b2" data-v="' + it.id + '|0"' + (t.fin && av < bn ? ' disabled' : '') + '>Both cars · ' + payTxt(bn) + '</button><button class="btn sm pri" data-act="prt-b2" data-v="' + it.id + '|1"' + (t.fin && av < be ? ' disabled' : '') + '>Express both · ' + payTxt(be) + '</button></div>' +
          '<p class="ux-or">Or one car first, to test it (' + Math.round(PRT.carCost * 100) + '% each instead of ' + Math.round(UX.pairCost * 100) + '%):</p>';
        h = h.slice(0, k) + blk + h.slice(k);
      });
      h = h.replace('<p class="mhq-note" style="margin-top:8px">Build: on the car', '<p class="mhq-note" style="margin-top:8px">Both cars: the price the other teams pay for one package. Build: on the car');
      h = h.replace(/<button class="btn sm pri" data-act="prt-b"/g, '<button class="btn sm" data-act="prt-b"');
    } catch (e) { }
    return h;
  };
})();
(function () {
  if (typeof A === 'undefined') return;
  A['prt-b2'] = function (d) { if (!prtOn(S)) return; var v = String(d.v).split('|'); if (uxBuildBoth(S, prtTeam(S), +v[0], v[1] === '1')) { save(); render(); } else toast('Not enough money to build it for both cars.'); };
})();

/* ---------- fix: the young driver test news (k 'test', fac12) lost its headline to the pre-season testing story (tst110), which shares k 'test' ---------- */
function uxJrTest(n, G) {
  var t = G && G.teams ? G.teams[n.t] : null; if (!t) return null;
  return { kick: 'JUNIORS', kc: 'k-int', col: t.color, team: t, head: n.n + ' impresses in young driver test', sub: (typeof flagE === 'function' ? flagE(n.nat) + ' ' : '') + t.name + ' were delighted with the academy driver\u2019s feedback and pace.' };
}
(function () {
  if (typeof newsStory === 'function') { var n0 = newsStory; newsStory = function (n, game) {
    if (n && n.k === 'test' && !n.head && n.n) { var x = uxJrTest(n, game || S); if (x) return x; }
    return n0.apply(this, arguments);
  }; }
  if (typeof migrate === 'function') { var g0 = migrate; migrate = function () {
    var g = g0.apply(this, arguments);
    try { (g && g.news || []).forEach(function (n) { if (n && n.k === 'test' && !n.head && n.n && n.story && !n.story.head) { var x = uxJrTest(n, g); if (x) { n.story.kick = x.kick; n.story.kc = x.kc; n.story.head = x.head; n.story.sub = x.sub; } } }); } catch (e) { }
    return g;
  }; }
})();
