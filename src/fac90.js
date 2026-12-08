'use strict';
/* ===== Facilities v2 (2.12.0): they age, and teams pay to keep them =====
   Before: a facility level drifted 30% each winter towards where the team's income ranked it. Nobody paid, nothing aged,
   and the effect on R&D was 6% from Basic to Elite.
   Now (Pro career, F1):
     Ageing   every winter a facility loses 0.05 + 0.05 x level (Basic 0.10, Elite 0.30: the best kit dates fastest),
              and 0.3 more before major new regulations (old tools fit the new rules less well).
     Building +1 level costs $30M for every team, paid from the R&D fund (less money for car upgrades that season).
     Who      each team aims for a level that matches its standing (prestige 1 -> Basic, 10 -> Elite), half a level higher
              with an aggressive principal, and spends at most 40% of its R&D fund (the $45M minimum budget included: keeping the car money untouched left
              the poorest teams' facilities rotting, bottom-3 average 1.9, and more teams stuck). Your team's board follows the same
              rule (at most 40% of the R&D fund); pushing the board adds to it. A takeover's push still lands here.
     Effect   R&D x0.955 (Basic) to x1.075 (Elite): 12% from bottom to top.
   Simulated (48 careers x 20 seasons each, against the game as it was): a team stuck in the bottom two for 10+ seasons
   in 1 career (3 before), longest such run 11 (14), different champions S5-S20 5.4 (5.7, within noise: 5.4 vs 5.5 on
   fresh seeds), facility spread sd 1.00 (1.13). Rejected: paid from spare cash, a fixed share by plan, the minimum budget
   kept for the car, a stronger regs reset, a 9% effect, and "momentum" (teams beating their prestige invest ahead:
   a small team carried by a star reached Established 2/8 vs 1/8, but different champions fell to 5.0). */
var FAC3 = { partCost: 10, partPush: 3, build: 0.03, cost: 30, dep0: 0.05, depK: 0.05, depMajor: 0.3, maxShare: 0.4, amb: 0.5, push: 0.3, mul0: 0.925, mulK: 0.03 };
/* a career already under way switches at its next winter, not in the middle of a season */
function fac3On(S, yr) { return !!(S && S.mode === 'pro' && S.fac3 && (yr != null ? yr : S.season) >= S.fac3.from && S.teams && S.teams[0] && !S.teams[0].spec); }
function fac3Migrate(g) { if (g && g.mode === 'pro' && !g.fac3) g.fac3 = { from: (g.round || 0) === 0 ? (g.season || 1) : (g.season || 1) + 1 }; return g; }
function fac3Target(t) { return 1 + 4 * ((t.prestige || 5) - 1) / 9 + (t.dev && t.dev.tp && t.dev.tp.amb >= 2 ? FAC3.amb : 0); }
/* 2.14: three parts. Wind tunnel: aero upgrades. Simulator: practice feedback, the engineers' setup and the driver's XP. Factory: chassis,
   reliability upgrades (the engine comes from its manufacturer), and how fast packages are built. Each part ages and is built on its own, $10M a level, the money going
   first to the part furthest behind. A career under way switches at its next winter, its three parts starting at its old level. */
function fac4On(S, yr) { return !!(S && S.fac4 && (yr != null ? yr : S.season) >= S.fac4.from && fac3On(S, yr)); }
function facParts(t) { if (!t || !t.fac) return { wt: 3, sim: 3, fab: 3 }; if (!t.fac.p) t.fac.p = { wt: t.fac.lvl, sim: t.fac.lvl, fab: t.fac.lvl }; return t.fac.p; }
function facPart(t, k) { if (!t || !t.fac) return 3; if (typeof S === 'undefined' || !fac4On(S) || S.teams[t.id] !== t) return t.fac.lvl; return facParts(t)[k]; }
var FACP = { wt: ['Wind tunnel', 'aero upgrades'], sim: ['Simulator', 'practice feedback, the engineers\' setup, your XP'], fab: ['Factory', 'chassis and reliability upgrades, build speed'] };
function facBuild(S, t) { return fac4On(S) && S.teams[t.id] === t ? 1 + FAC3.build * (facParts(t).fab - 3) : 1; }
function fac3Dep(lvl, major) { return FAC3.dep0 + FAC3.depK * lvl + (major ? FAC3.depMajor : 0); }

(function () {
  if (typeof facMul === 'function') {
    var fm0 = facMul;
    facMul = function (t, k) {
      if (!(t && t.fac && typeof S !== 'undefined' && fac3On(S) && S.teams[t.id] === t)) return fm0.apply(this, arguments);
      var lv = t.fac.lvl; if (k && fac4On(S)) { var p = facParts(t); lv = k === 'aero' ? p.wt : p.fab; }
      return FAC3.mul0 + FAC3.mulK * lv;
    };
  }
  if (typeof devWinter === 'function') {
    var d0 = devWinter;
    devWinter = function (S) { try { S._facMajor = S.season + 1 >= (S.regYear || 999); } catch (e) { } return d0.apply(this, arguments); };
  }
  if (typeof newProCareer === 'function') { var n0 = newProCareer; newProCareer = function () { var g = n0.apply(this, arguments); try { if (g && g.mode === 'pro' && !g.fac3) g.fac3 = { from: g.season || 1 }; if (g && g.mode === 'pro' && !g.fac4) g.fac4 = { from: g.season || 1 }; } catch (e) { } return g; }; }
  if (typeof migrate === 'function') { var m0 = migrate; migrate = function () { var g = m0.apply(this, arguments); try { fac3Migrate(g); if (g && g.mode === 'pro' && !g.fac4) g.fac4 = { from: (g.round || 0) === 0 ? (g.season || 1) : (g.season || 1) + 1 }; } catch (e) { } return g; }; }
  if (typeof e4Winter !== 'function') return;
  var e0 = e4Winter;
  e4Winter = function (S, log) {
    if (!fac3On(S, S.season + 1)) return e0.apply(this, arguments);
    facInit(S);
    var keep = S.teams.map(function (t) { return [t.fac.lvl, t.fac.push || 0, JSON.parse(JSON.stringify(facParts(t))), t.fac.pushK || null]; }), major = !!S._facMajor, parts = fac4On(S, S.season + 1);
    var r = e0.apply(this, arguments);   /* engines and the old drift; the level is set again below */
    var mine = S.drivers[S.pi] ? S.drivers[S.pi].team : -1;
    S.teams.forEach(function (t, i) {
      if (parts) return fac4Team(S, t, keep[i], major, mine, log);
      var l0 = keep[i][0], dep = fac3Dep(l0, major), lv = l0 - dep, f = t.fin, target = fac3Target(t), spend = 0;
      if (f && target > lv) spend = Math.max(0, Math.min((target - lv) * FAC3.cost, FAC3.maxShare * Math.max(0, f.fund)));
      if (f && spend > 0) { f.fund -= spend; f.cash -= spend; if (f.bd && f.bd.s === S.season + 1) { f.bd.fac = (f.bd.fac || 0) + spend; f.bd.fund = f.fund; } var hr = f && f.hist && f.hist[f.hist.length - 1]; if (hr && hr.s === S.season + 1) { hr.fund = +f.fund.toFixed(1); hr.fac = +spend.toFixed(1); } }
      lv += spend / FAC3.cost + keep[i][1] * FAC3.push;
      var before = Math.round(l0);
      t.fac.lvl = clamp(lv, 1, 5); t.fac.push = 0;
      t.fac.inv = { s: S.season + 1, spend: +spend.toFixed(1), dep: +dep.toFixed(2), major: major, push: keep[i][1] > 0 };
      if (t.id === mine && log) { for (var j = log.length - 1; j >= 0; j--) if (log[j].fac && log[j].t === t.id) log.splice(j, 1); if (Math.round(t.fac.lvl) !== before) log.push({ fac: true, t: t.id, up: Math.round(t.fac.lvl) > before, lv: Math.round(t.fac.lvl) }); }
    });
    return r;
  };
})();

/* one team's winter with three parts: each ages, the money builds the part furthest behind first (a takeover's push lifts all three;
   the board's push lifts the part you chose) */
function fac4Team(S, t, k, major, mine, log) {
  var p0 = k[2], p = {}, f = t.fin, target = fac3Target(t), tg = facPartTargets(t, target), dep = {}, add = { wt: 0, sim: 0, fab: 0 }, before = Math.round(k[0]);
  ['wt', 'sim', 'fab'].forEach(function (x) { dep[x] = fac3Dep(p0[x], major); p[x] = p0[x] - dep[x]; });
  var need = ['wt', 'sim', 'fab'].reduce(function (a, x) { return a + Math.max(0, tg[x] - p[x]); }, 0), spend = 0;
  if (f && need > 0) spend = Math.max(0, Math.min(need * FAC3.partCost, FAC3.maxShare * Math.max(0, f.fund)));
  if (f && spend > 0) { f.fund -= spend; f.cash -= spend; if (f.bd && f.bd.s === S.season + 1) { f.bd.fac = (f.bd.fac || 0) + spend; f.bd.fund = f.fund; } var hr = f.hist && f.hist[f.hist.length - 1]; if (hr && hr.s === S.season + 1) { hr.fund = +f.fund.toFixed(1); hr.fac = +spend.toFixed(1); } }
  var lv = spend / FAC3.partCost;
  while (lv > 1e-6) { var lo = ['wt', 'sim', 'fab'].sort(function (a, b) { return (p[a] - tg[a]) - (p[b] - tg[b]); })[0]; if (p[lo] >= tg[lo]) break; var st = Math.min(0.05, lv, tg[lo] - p[lo]); p[lo] += st; add[lo] += st; lv -= st; }
  if (k[1] > 0) { if (k[3] && p[k[3]] != null) { p[k[3]] += k[1] * FAC3.push * FAC3.partPush; add[k[3]] += k[1] * FAC3.push * FAC3.partPush; } else ['wt', 'sim', 'fab'].forEach(function (x) { p[x] += k[1] * FAC3.push; add[x] += k[1] * FAC3.push; }); }
  ['wt', 'sim', 'fab'].forEach(function (x) { p[x] = clamp(p[x], 1, 5); });
  t.fac.p = p; t.fac.lvl = (p.wt + p.sim + p.fab) / 3; t.fac.push = 0; t.fac.pushK = null;
  t.fac.inv = { s: S.season + 1, spend: +spend.toFixed(1), dep: +((dep.wt + dep.sim + dep.fab) / 3).toFixed(2), major: major, push: k[1] > 0, parts: { dep: dep, add: add }, pk: k[3] || null };
  if (t.id === mine && log) { for (var j = log.length - 1; j >= 0; j--) if (log[j].fac && log[j].t === t.id) log.splice(j, 1); if (Math.round(t.fac.lvl) !== before) log.push({ fac: true, t: t.id, up: Math.round(t.fac.lvl) > before, lv: Math.round(t.fac.lvl) }); }
}
/* where a team wants each part: its standing, tilted by its engineering philosophy (an aero team builds the wind tunnel higher,
   a chassis and reliability team the factory), up to half a level either way */
function facPartTargets(t, target) {
  var ph = (t.dev && t.dev.phil) || {}, a = ph.aero || 1, c = ((ph.chassis || 1) + (ph.rel || 1)) / 2, m = (a + c + 1) / 3;
  var b = function (w) { return clamp((w - m) * 2.5, -0.5, 0.5); };
  return { wt: target + b(a), sim: target + b(1), fab: target + b(c) };
}
var FACI = {
  wt: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8h10a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7"/></svg>',
  sim: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/><circle cx="12" cy="10" r="3"/></svg>',
  fab: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21V11l6 4v-4l6 4V5h4v16zM7 18h2M12 18h2"/></svg>'
};
var FACC = { wt: '#1fa8e0', sim: '#8b5cf6', fab: '#e8930c' };
/* what a part does for the team right now, in numbers */
function facPartFx(t, k, lv) {
  var pc = function (x) { x = Math.round(x); return (x >= 0 ? '+' : '−') + Math.abs(x) + '%'; };
  if (k === 'wt') return [['Aero upgrades', pc((FAC3.mul0 + FAC3.mulK * lv - 1) * 100)]];
  if (k === 'sim') return [['Driver feedback', pc((lv - 3) * 2.5)], ['Engineers\' setup', ((lv - 3) * SET.facK >= 0 ? '+' : '−') + Math.abs((lv - 3) * SET.facK).toFixed(1)]];
  return [['Chassis & reliability', pc((FAC3.mul0 + FAC3.mulK * lv - 1) * 100)], ['Build speed', pc(FAC3.build * (lv - 3) * 100)]];
}
function facPartsHTML(t) {
  if (!t || !t.fac || typeof S === 'undefined' || !fac4On(S) || S.teams[t.id] !== t) return '';
  var p = facParts(t), v = t.fac.inv && t.fac.inv.parts && t.fac.inv.s === S.season ? t.fac.inv.parts : null;
  var all = S.teams.filter(function (x) { return x.fac; }), me = S.drivers[S.pi], mine = me && S.teams[me.team] === t;
  var push = mine && fac4On(S, S.season + 1) && S.facLobby !== S.season && typeof A !== 'undefined' && A['fac-lobby'];
  var low = ['wt', 'sim', 'fab'].sort(function (a, b) { return p[a] - p[b]; })[0];
  return '<div class="fac-bays">' + ['wt', 'sim', 'fab'].map(function (k) {
    var lv = p[k], d = v ? v.add[k] - v.dep[k] : 0, n = all.length;
    var rk = 1 + all.filter(function (x) { return x !== t && facParts(x)[k] > lv; }).length, avg = all.reduce(function (s, x) { return s + facParts(x)[k]; }, 0) / Math.max(n, 1);
    var rc = rk <= Math.ceil(n / 3) ? 'up' : rk > n - Math.ceil(n / 3) ? 'dn' : '';
    var seg = [0, 1, 2, 3, 4].map(function (i) { return '<i><u style="width:' + Math.round(clamp(lv - i, 0, 1) * 100) + '%"></u></i>'; }).join('');
    return '<div class="fac-bay' + (k === low && p[k] < 4.95 ? ' low' : '') + '" style="--pc:' + FACC[k] + '">' +
      '<span class="fac-ico">' + FACI[k] + '</span><div class="fac-main">' +
      '<div class="fac-head"><b class="fac-nm">' + FACP[k][0] + '</b><small class="fac-tier">' + FACN[clamp(Math.round(lv) - 1, 0, 4)] + (k === low && p[k] < 4.95 ? ' · <span class="dn">weakest</span>' : '') + '</small><span class="fac-rk ' + rc + '" title="Rank on the grid">P' + rk + '<small>/' + n + '</small></span></div>' +
      '<div class="fac-mid"><div class="fac-lv"><b>' + lv.toFixed(1) + '</b><small>/5</small>' + (v && Math.abs(d) >= 0.05 ? '<em class="' + (d > 0 ? 'up' : 'dn') + '">' + (d > 0 ? '▲' : '▼') + Math.abs(d).toFixed(2) + '</em>' : '') + '</div>' +
      '<div class="fac-gauge" role="meter" aria-label="' + FACP[k][0] + ' level" aria-valuemin="1" aria-valuemax="5" aria-valuenow="' + lv.toFixed(1) + '">' + seg + '<s style="left:' + (avg / 5 * 100).toFixed(1) + '%" title="Grid average"></s></div></div>' +
      '<div class="fac-foot"><dl class="fac-fx">' + facPartFx(t, k, lv).map(function (f) { return '<div><dt>' + f[0] + '</dt><dd class="' + (f[1].charAt(0) === '+' && f[1] !== '+0%' && f[1] !== '+0.0' ? 'up' : f[1].charAt(0) === '−' ? 'dn' : '') + '">' + f[1] + '</dd></div>'; }).join('') + '</dl>' +
      (push ? '<button class="btn sm fac-push" data-act="fac-lobby" data-k="' + k + '">Push</button>' : '') + '</div>' +
      '</div></div>';
  }).join('') + '</div><small class="fac-key"><s></s> grid average · P = rank on the grid</small>';
}
/* what happened to a team's facilities this winter, in words */
function fac3Line(t) {
  var v = t.fac && t.fac.inv; if (!v || typeof S === 'undefined' || v.s !== S.season) return '';
  if (v.parts) { var a = v.parts.add, P = ['wt', 'sim', 'fab'].filter(function (k) { return a[k] >= 0.05; }); return 'This winter: ageing −' + v.dep.toFixed(2) + ' a part' + (v.major ? ' (new regulations)' : '') + (v.spend >= 0.5 ? ', the team invested $' + Math.round(v.spend) + 'M' + (P.length ? ' (' + P.map(function (k) { return FACP[k][0].toLowerCase() + ' +' + a[k].toFixed(2); }).join(', ') + ')' : '') : ', no investment') + (v.push ? ', plus the board\'s push' + (v.pk ? ' on the ' + FACP[v.pk][0].toLowerCase() : '') : '') + '.'; }
  return 'This winter: ageing −' + v.dep.toFixed(2) + (v.major ? ' (new regulations)' : '') + (v.spend >= 0.5 ? ', the team invested $' + Math.round(v.spend) + 'M (+' + (v.spend / FAC3.cost).toFixed(2) + ')' : ', no investment') + (v.push ? ', plus the board\'s push' : '') + '.';
}

/* balance sheet: the facility money is its own line, not part of the cost cap */
(function () {
  if (typeof finFundLines !== 'function') return;
  var fl0 = finFundLines;
  finFundLines = function (t) {
    var b = t.fin && t.fin.bd, x = b && b.fac > 0.05 && b.s === S.season ? b.fac : 0;
    if (!x) return fl0.apply(this, arguments);
    t.fin.fund += x;   /* draw the lines against the fund before the facility money, then take it off */
    var h; try { h = fl0.apply(this, arguments); } finally { t.fin.fund -= x; }
    return h.replace(/<div class="fb-ln tot"><span>R&amp;D fund<\/span><b>[^<]*<\/b><\/div>$/, function () { return finLine('neg', 'Facilities', x, 'wind tunnel, simulator, factory') + '<div class="fb-ln tot"><span>R&amp;D fund</span><b>' + finM(t.fin.fund) + '</b></div>'; });
  };
})();

/* the board's push: you pick the part */
function facLobbyHTML(t) {
  if (!t || typeof S === 'undefined' || !fac4On(S, S.season + 1) || S.teams[t.id] !== t) return '';
  return '<small class="fac-hint">Tap <b>Push</b> on the part you want the board to build.</small>';
}
(function () {
  if (typeof A === 'undefined' || !A['fac-lobby']) return;
  var lb0 = A['fac-lobby'];
  A['fac-lobby'] = function (d) {
    var p = S.drivers[S.pi], t = p && S.teams[p.team], k = d && d.k;
    if (t && k && FACP[k] && fac4On(S, S.season + 1) && S.facLobby !== S.season) { t.fac.pushK = k; if (typeof toast === 'function') toast('The board will build the ' + FACP[k][0].toLowerCase() + ' this winter.'); }
    return lb0.apply(this, arguments);
  };
})();

/* the factory panel and the help text */
(function () {
  if (typeof facPanelHTML === 'function') {
    var fp0 = facPanelHTML;
    facPanelHTML = function (t) {
      var h = fp0.apply(this, arguments);
      try { if (fac3On(S) && S.teams[t.id] === t) h = h.replace(/Facilities follow the team's income, slowly/, fac4On(S) ? 'Facilities age every winter · three parts, $' + FAC3.partCost + 'M a level each' : 'Facilities age every winter · a level costs $' + FAC3.cost + 'M'); var ph = facPartsHTML(t); if (ph) h = h.replace(/<p class="f1g-foot">/, ph + '<p class="f1g-foot">').replace('<span>on every upgrade</span>', '<span>average of the three</span>'); } catch (e) { }
      return h;
    };
  }
  if (typeof tgHelp === 'function') {
    var th0 = tgHelp;
    tgHelp = function (q, body) {
      if (q === 'What does pushing the board do?' && typeof S !== 'undefined' && fac3On(S)) {
        var t = S.teams[S.drivers[S.pi].team], l = t ? fac3Line(t) : '';
        if (fac4On(S, S.season + 1)) body = (l ? '<p><b>' + l + '</b></p>' : '') + '<p>Three parts, each from Basic to Elite. <b>Wind tunnel</b>: aero upgrades. <b>Simulator</b>: your practice feedback, the engineers\' setup and your XP. <b>Factory</b>: chassis and reliability upgrades, and how fast a package is built. Each makes its upgrades ' + Math.round((FAC3.mul0 + FAC3.mulK - 1) * 100) + '% (Basic) to +' + Math.round((FAC3.mul0 + 5 * FAC3.mulK - 1) * 100) + '% (Elite) better.</p><p>Facilities age every winter, every part on its own, the best fastest. The board spends up to 40% of the R&amp;D fund, $' + FAC3.partCost + 'M a level, on the part furthest behind first. Pushing the board costs some goodwill: you pick the part, and it gets about half a level more. Once per season.</p>';
        else body = (l ? '<p><b>' + l + '</b></p>' : '') + '<p>Wind tunnel, simulator and factory make every upgrade package better (Basic ' + Math.round((FAC3.mul0 + FAC3.mulK - 1) * 100) + '%, Elite +' + Math.round((FAC3.mul0 + 5 * FAC3.mulK - 1) * 100) + '%). They age every winter, the best ones fastest, and more before new regulations.</p><p>Each winter the board spends up to 40% of the R&amp;D fund, $' + FAC3.cost + 'M a level, to reach the level the team\'s standing calls for. Pushing the board costs some goodwill and adds a step on top. Once per season.</p>';
      }
      return th0.call(this, q, body);
    };
  }
})();
