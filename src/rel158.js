/* ===== Reliability: power unit + the team's own car (2.62, rel158.js) =====
   Before: one reliability number per team, developed by the team, and the engine supplier played no part. Four Brennhart
   customers ranged from 69 to 83 on the same power unit.
   Now each engine manufacturer has its power unit's reliability (m.rr), shared by its works team and its customers, and
   each team keeps its own car reliability (t.car.rel: hydraulics, gearbox, brakes, cooling, electrics), which it develops
   as before. Mechanical failures read the mix:
     works team   50% power unit, 50% car
     customer     60% power unit, 40% car   (a customer has no say in the power unit and often buys the gearbox too)
   The power unit's life (races a unit, grid penalties) reads the power unit alone. A mechanical retirement says which side
   failed (f.mk = 'pu' or 'car'; the reason text stays 'Mechanical failure' for everything that counts it).
   The power unit's reliability moves with the field (the grid's average car reliability: in-season gains, the winter,
   new rules) and is drawn slowly (1% a round, 10% a winter) towards the field plus the manufacturer's own standing for
   the rules era (m.rq, its gap to the field when the system starts, at most +-8) plus its budget (mfrPower). So a weak
   power unit stays weak through an era. Major new rules: a new power unit; half the old standing is kept and up to +-6
   is re-rolled (hash dice), and it moves half way to its new level that winter.
   Start: the works team's reliability (or its customers' average), so a works team is unchanged on day one; a new
   manufacturer starts REL2.newGap below the field.
   Gate S.rel2: new careers at once, older saves this season if before the first race, otherwise next season. */
var REL2 = { v: 1, off: false, wW: 0.5, wC: 0.6, newGap: 6, pwK: 10, pull: 0.01, pullW: 0.1, regPull: 0.5, regSd: 12, rqMax: 8, rqKeep: 0.5, lo: 40, hi: 99 };
function rel2On(S) {
  return !!(!REL2.off && S && S.rel2 && S.rel2.v >= 1 && S.season >= S.rel2.from && S.mfr && S.mfr.m && typeof engOn === 'function' && engOn(S) && typeof mfrLive === 'function');
}
function rel2Mean(S) { return S.teams.reduce(function (a, t) { return a + t.car.rel; }, 0) / S.teams.length; }
function rel2Mfr(S, t) { return t && t.eng && t.eng.sup && S.mfr && S.mfr.m ? S.mfr.m[t.eng.sup] || null : null; }
/* where a manufacturer's power unit is drawn to: the field, plus its own standing for this rules era (m.rq), plus its budget */
function rel2Aim(S, m, mean) {
  var ps = mfrLive(S).map(function (x) { return mfrPower(S, x); }), avg = ps.reduce(function (a, b) { return a + b; }, 0) / Math.max(1, ps.length);
  return mean + (m.rq || 0) + (mfrPower(S, m) - avg) * REL2.pwK;
}
function rel2Init(S) {
  if (!rel2On(S)) return false;
  var mean = rel2Mean(S);
  mfrLive(S).forEach(function (m) {
    if (m.rr != null) return;
    var w = mfrWorks(S, m), cs = mfrCust(S, m), fresh = m.enter != null && m.enter > S.rel2.from;   /* a new maker's first power unit */
    m.rr = +clamp(fresh ? mean - REL2.newGap : w ? w.car.rel : cs.length ? cs.reduce(function (a, t) { return a + t.car.rel; }, 0) / cs.length : mean - REL2.newGap, REL2.lo, REL2.hi).toFixed(2);
    m.rq = +clamp(m.rr - mean, -REL2.rqMax, REL2.rqMax).toFixed(2);   /* its standing against the field: kept for the rules era */
  });
  if (S.rel2.m == null) S.rel2.m = mean;
  return true;
}
/* follow the field: the move of the grid's average since the last sync, plus a pull towards the manufacturer's level */
function rel2Sync(S, winter, major) {
  if (!rel2Init(S)) return;
  var mean = rel2Mean(S), d = mean - S.rel2.m, k = major ? REL2.regPull : winter ? REL2.pullW : REL2.pull;
  mfrLive(S).forEach(function (m) {
    /* new rules, a new power unit: its standing is partly re-rolled (some get it right, some do not) */
    if (major) m.rq = +clamp((m.rq || 0) * REL2.rqKeep + (typeof mfrU === 'function' ? mfrU(S, m.name + '|rr') - 0.5 : 0) * REL2.regSd, -REL2.rqMax, REL2.rqMax).toFixed(2);
    m.rr = +clamp(m.rr + d + (rel2Aim(S, m, mean) - m.rr) * k, REL2.lo, REL2.hi).toFixed(2);
  });
  S.rel2.m = mean;
}
/* the power unit's reliability for this team, or null when the system is off */
function rel2PU(S, t) { if (!rel2On(S)) return null; var m = rel2Mfr(S, t); return m && m.rr != null ? m.rr : null; }
function rel2W(t) { return t && t.eng && t.eng.works ? REL2.wW : REL2.wC; }
/* the reliability a race reads */
function relEff(S, t) { var pu = rel2PU(S, t); if (pu == null) return t.car.rel; var w = rel2W(t); return w * pu + (1 - w) * t.car.rel; }
function relEffOf(t) { return typeof S !== 'undefined' && S && S.teams && S.teams[t.id] === t ? relEff(S, t) : t.car.rel; }
/* which side failed, from where the failure roll fell inside the failure chance (u in 0..1) */
function rel2Kind(t, u) {
  var G = typeof S !== 'undefined' ? S : null, pu = G ? rel2PU(G, t) : null; if (pu == null) return null;
  var w = rel2W(t), a = w * (100 - pu), b = (1 - w) * (100 - t.car.rel);
  return u < a / Math.max(1e-6, a + b) ? 'pu' : 'car';
}
function rel2Migrate(g, fresh) {
  if (!g || g.rel2) return;
  g.rel2 = { v: REL2.v, from: fresh || !g.round ? g.season : g.season + 1 };
}
(function () {
  /* the power unit lasts as long as the power unit is reliable */
  if (typeof puLife === 'function') { var pl0 = puLife; puLife = function (t) { var G = typeof S !== 'undefined' ? S : null, pu = G && t && G.teams && G.teams[t.id] === t ? rel2PU(G, t) : null; if (pu == null) return pl0.apply(this, arguments); return clamp(PU.life * (1 + (pu - 75) / 100), PU.lifeMin, PU.lifeMax); }; }
  /* pre-season testing reads the race reliability: the gate is set before a new career's first test (it runs inside newProCareer) */
  if (typeof tstRun === 'function') { var tr0 = tstRun; tstRun = function (G) { try { if (G && !G.rel2 && !G.round) rel2Migrate(G, true); rel2Init(G); } catch (e) { } return tr0.apply(this, arguments); }; }
  /* the car pace card: its Reliability tab ranks what the race reads (each car swapped in for the call, then put back) */
  if (typeof tgPower === 'function') { var pw0 = tgPower; tgPower = function () {
    if (!rel2On(S)) return pw0.apply(this, arguments);
    var keep = S.teams.map(function (x) { return x.car.rel; }), ef = S.teams.map(function (x) { return relEff(S, x); });
    try { S.teams.forEach(function (x, i) { x.car.rel = ef[i]; }); return pw0.apply(this, arguments).replace('Reliability: finishing races, not speed', 'Reliability: finishing races, not speed (power unit and car)'); }
    finally { S.teams.forEach(function (x, i) { x.car.rel = keep[i]; }); }
  }; }
  if (typeof devRound === 'function') { var dr0 = devRound; devRound = function (S) { var r = dr0.apply(this, arguments); try { rel2Sync(S, false); } catch (e) { } return r; }; }
  if (typeof devWinter === 'function') { var dw0 = devWinter; devWinter = function (S, log) { var r = dw0.apply(this, arguments); try { var major = !!(log && log.some(function (e) { return e.reg && (e.kind || 'major') === 'major'; })); if (S.rel2 && S.rel2.from <= S.season + 1 && S.rel2.m == null) S.rel2.m = rel2Mean(S); var s0 = S.season; S.season = s0 + 1; try { rel2Sync(S, true, major); } finally { S.season = s0; } } catch (e) { } return r; }; }
  if (typeof newProCareer === 'function') { var np0 = newProCareer; newProCareer = function () { var g = np0.apply(this, arguments); try { rel2Migrate(g, true); rel2Init(g); } catch (e) { } return g; }; }
  if (typeof migrate === 'function') { var m0 = migrate; migrate = function (g) { var r = m0.apply(this, arguments); try { var x = r || g; rel2Migrate(x, false); rel2Init(x); } catch (e) { } return r; }; }
  /* the team page: the reliability tile shows what the race reads, and its two halves */
  if (typeof tgPart === 'function') { var tp0 = tgPart; tgPart = function (t, k) {
    if (k !== 'rel' || !rel2On(S)) return tp0.apply(this, arguments);
    var ef = function (x) { return relEff(S, x); }, sorted = S.teams.slice().sort(function (a, b) { return ef(b) - ef(a); }), rank = sorted.indexOf(t) + 1, n = S.teams.length;
    return { v: Math.round(ef(t)), s: Math.round(ef(t)), rank: rank, n: n, best: sorted[0], gap: Math.round(ef(sorted[0]) - ef(t)), tone: rank <= Math.ceil(n * 0.3) ? 'good' : rank <= Math.ceil(n * 0.6) ? 'mid' : 'bad' };
  }; }
  if (typeof tgBlueprint === 'function') { var bp0 = tgBlueprint; tgBlueprint = function (t) {
    var h = bp0.apply(this, arguments);
    try {
      var pu = rel2PU(S, t); if (pu == null) return h;
      var half = 'Power unit ' + Math.round(pu) + ' · car ' + Math.round(t.car.rel), ef = relEff(S, t), rk = S.teams.filter(function (x) { return relEff(S, x) > ef; }).length + 1;
      h = h.replace('<small>Finishing races</small>', '<small>' + half + '</small>');
      /* the line under the reliability tile (the small caption is hidden on a phone) */
      var i = h.indexOf('<b>Reliability</b>'), j = i >= 0 ? h.indexOf('<p>', i) : -1;
      if (j >= 0) h = h.slice(0, j + 3) + half + ' · ' + h.slice(j + 3);
      /* the header's reliability: what the race reads, ranked the same way as the tile */
      h = h.replace('reliability ' + Math.round(t.car.rel) + ' (#' + teamRelRank(S, t.id) + ')', 'reliability ' + Math.round(ef) + ' (#' + rk + ')');
    } catch (e) { }
    return h;
  }; }
})();
