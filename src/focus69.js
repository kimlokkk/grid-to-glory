'use strict';
/* ===== Form and Focus for every driver, Driver of the Day, former drivers as principals, a stronger staff pool (2.7.0) =====
   Agreed design in NOTES_NEXT.md. Gated by S.foc: new careers at once, an older save loaded before a season's first race at once,
   otherwise from the next season. Driver of the Day is shown from this version on (it changes nothing without the gate).

   FORM (d.fo.f, 0-100, 50 neutral) moves after every race with the result against what the car should give (evaluationExpected):
   - pull back 10% towards 50 every race, so staying on top needs results;
   - "hunted": a driver in form is expected to do better (expected place improves by (form - 50) / 12);
   - gains shrink as form rises (x sqrt((100 - f) / 50)), falls shrink near the bottom (x sqrt(f / 50)); one race takes at most 12;
   - a win +2, a podium +1, Driver of the Day +3; a self-inflicted DNF counts as 4 places below expectation, a mechanical one as nothing;
   - consistent drivers swing less. A season starts from a carry-over of the last one (final place against the car, wins, awards, STS), +/-15.
   FOCUS on race day = form, minus title pressure for everyone; the player adds training (preparation, fatigue) on top.
   EFFECT is non-linear: small in the middle, steep at the ends (pace +/-0.20 s a lap, qualifying +/-0.25 s, mistakes +/-40%,
   overtaking and defending at the extremes); attributes and the car decide most races. */
var FOC = { v: 1, pull: 0.10, k: 2.0, capE: 6, fall: 12, rise: 15, hunt: 10, endK: 0.3, win: 2, pod: 1, dotd: 3, dnf: -4, carry: 15, pace: 0.20, quali: 0.25, risk: 0.40, race: 0.6 };
/* 2.40.1: focus counts less for everyone, about 30% off every effect (player's ask: the edge felt too big) */
FOC.pace = 0.14; FOC.quali = 0.17; FOC.risk = 0.28; FOC.race = 0.42;
function focOn(S, yr) { return !!(S && S.mode === 'pro' && S.foc && S.foc.v >= 1 && (yr != null ? yr : S.season) >= S.foc.from && S.teams && S.teams[0] && !S.teams[0].spec && !S.worldAI); }
function foState(S, d) { if (!d.fo || d.fo.s !== S.season) d.fo = { f: 50, s: S.season, l: 0 }; return d.fo; }
function foForm(S, d) { return d ? foState(S, d).f : 50; }
function foSwing(d) { return clamp(1.3 - ((d.cons || 75) - 70) / 60, 0.7, 1.3); }
function foCurve(F) { var x = clamp(((F == null ? 50 : F) - 50) / 50, -1, 1), a = Math.abs(x); return (x < 0 ? -1 : 1) * (0.3 * a + 0.7 * Math.pow(a, 5)); }   /* flat in the middle, steep only near 0 and 100: an OVR 86 on focus 90 stays just behind an OVR 92 on focus 40 in the same car */
function foPressure(S, d) {
  if (S.round < seasonRounds(S) * 0.7 || !(d.pts > 0)) return 0;   /* the title fight late in the season, for the leader and anyone within 25 points */
  var ds = driverStandings(S), lead = ds[0], second = ds[1];
  return lead === d ? (second && d.pts - second.pts <= 25 ? 6 : 0) : (lead && lead.pts - d.pts <= 25 ? 6 : 0);
}
function foLabel(F) { return F >= 90 ? 'On fire' : F >= 75 ? 'In form' : F >= 60 ? 'Confident' : F >= 40 ? 'Steady' : F >= 25 ? 'Shaken' : 'Lost confidence'; }

/* the gate: new careers at once; older saves before the first race of a season at once, otherwise next season */
(function () {
  if (typeof newProCareer === 'function') { var n0 = newProCareer; newProCareer = function () { var g = n0.apply(this, arguments); try { if (g && g.mode === 'pro' && !g.foc) g.foc = { v: FOC.v, from: g.season }; } catch (e) { } return g; }; }
  if (typeof migrate === 'function') { var m0 = migrate; migrate = function () { var g = m0.apply(this, arguments); try { if (g && g.mode === 'pro' && !g.foc) g.foc = { v: FOC.v, from: (g.round || 0) === 0 ? (g.season || 1) : (g.season || 1) + 1 }; } catch (e) { } return g; }; }
})();

/* race-day focus for everyone */
(function () {
  if (typeof driverFocus === 'function') { var d0 = driverFocus; driverFocus = function (game, di) {
    if (!focOn(game) || game.sit) return d0.apply(this, arguments);
    if (di === game.pi) return d0.apply(this, arguments);   /* the player: focusFromState below, with training on top */
    var d = game.drivers[di]; if (!d) return 50;
    return Math.round(clamp(foForm(game, d) - foPressure(game, d) * 0.3, 0, 100));
  }; }
  if (typeof focusFromState === 'function') { var s0 = focusFromState; focusFromState = function (game, preparation, expected) {
    if (!focOn(game)) return s0.apply(this, arguments);
    var p = progressionPlayer(game), m = p.mind, form = foForm(game, p), pressure = foPressure(game, p);
    var focus = Math.round(clamp(form + preparation * 0.6 - m.fatigue * 0.4 - pressure * 0.3, 0, 100));
    return { focus: focus, pressure: pressure, expected: expected, reasons: ['Form ' + Math.round(form) + '/100 (' + foLabel(form) + ')', 'Preparation ' + preparation.toFixed(1) + '/20', 'Fatigue ' + m.fatigue.toFixed(1) + '/100', 'Pressure ' + pressure + '/15'] };
  }; }
  /* the effects: pace and qualifying outside the abilities' own limit, mistakes, overtaking and defending */
  if (typeof combinedPace === 'function') { var c0 = combinedPace; combinedPace = function (focus, bonus, qualifying, wet) {
    if (!(typeof S !== 'undefined' && focOn(S))) return c0.apply(this, arguments);
    var ab = clamp(-(qualifying ? bonus.q : bonus.r) - bonus.mastery - bonus.wet * clamp(wet || 0, 0, 1), -ABILITY_RULES.paceLimit, ABILITY_RULES.paceLimit);
    return ab - (qualifying ? FOC.quali : FOC.pace) * foCurve(focus);
  }; }
  if (typeof focusRisk === 'function') { var r0 = focusRisk; focusRisk = function (R, f) {
    if (!(typeof S !== 'undefined' && focOn(S))) return r0.apply(this, arguments);
    var push = !R.sc && (f.push === 2 || f.atk > 0) ? 1.15 : 1;
    return clamp((1 - FOC.risk * foCurve(f.focus)) * push, 0.5, 1.6);
  }; }
  if (typeof combinedRisk === 'function') { var k0 = combinedRisk; combinedRisk = function (R, f) {
    if (!(typeof S !== 'undefined' && focOn(S))) return k0.apply(this, arguments);
    return clamp(focusRisk(R, f) * (f.ability ? f.ability.risk : 1), 0.45, 1.7);
  }; }
  if (typeof attemptPass === 'function') { var a0 = attemptPass; attemptPass = function (R, b, a, z) {
    if (typeof S !== 'undefined' && focOn(S)) { b.mgAtk = (b.mgAtk || 0) + FOC.race * foCurve(b.focus); a.mgDef = (a.mgDef || 0) + FOC.race * foCurve(a.focus); }
    return a0.apply(this, arguments);
  }; }
})();

/* ---------- Driver of the Day (every race, from this version) ---------- */
function dotdPick(S, res) {
  var best = null, fl = res.fl ? res.fl.di : -1;
  res.cls.forEach(function (x) {
    if (x.dnf || !x.car || !x.car.d) return;
    var d = x.car.d, ex = typeof evaluationExpected === 'function' ? evaluationExpected(S, res.ci, d).expected : x.pos;
    var sc = (x.car.grid - x.pos) + 1.5 * (ex - x.pos) + (x.pos === 1 ? 2 : x.pos <= 3 ? 1 : 0) + (x.car.di === fl ? 0.5 : 0) + (x.car.pen ? 1 : 0);
    if (!best || sc > best.sc) best = { d: d, di: x.car.di, sc: sc, pos: x.pos, grid: x.car.grid, ex: ex };
  });
  if (!best) return null;
  var why = best.grid - best.pos >= 3 ? 'P' + best.grid + ' to P' + best.pos : best.pos === 1 ? 'Won from P' + best.grid : 'P' + best.pos + ' in a car expected around P' + Math.round(best.ex);
  return { n: best.d.name, code: best.d.code, di: best.di, t: S.teams[best.d.team] ? S.teams[best.d.team].short : '', why: why };
}
/* from a race record (older races: places gained and a win only) */
function dotdOf(rec) {
  if (rec.dotd) return rec.dotd; var b = null;
  (rec.c || []).forEach(function (x) { if (!x[2]) return; var sc = (x[4] || 0) - x[2] + (x[2] === 1 ? 2 : x[2] <= 3 ? 1 : 0); if (!b || sc > b.sc) b = { n: x[0], sc: sc, why: 'P' + x[4] + ' to P' + x[2] }; });
  return b ? { n: b.n, why: b.why } : null;
}

/* ---------- after every race: Driver of the Day, then form ---------- */
(function () {
  if (typeof finishRace !== 'function') return; var f0 = finishRace;
  finishRace = function (S, res) {
    var pick = null; try { if (S && S.mode === 'pro' && res && res.cls && !S.worldAI) pick = dotdPick(S, res); } catch (e) { }
    var out = f0.apply(this, arguments);
    try {
      if (pick && S.rr && S.rr.length) S.rr[S.rr.length - 1].dotd = { n: pick.n, t: pick.t, why: pick.why };
      if (focOn(S) && res && res.cls) foAfterRace(S, res, pick);
    } catch (e) { }
    return out;
  };
})();
function foAfterRace(S, res, pick) {
  var me = S.drivers[S.pi];
  res.cls.forEach(function (x) {
    var d = x.car && x.car.d; if (!d) return;
    var fo = foState(S, d), mech = x.dnf && /mechanical/i.test(String(x.car.dnf || '')), e;
    if (x.dnf) e = mech ? 0 : FOC.dnf;
    else { var ex = Math.max(1, evaluationExpected(S, res.ci, d).expected - (fo.f - 50) / FOC.hunt); e = clamp(ex - x.pos, -FOC.capE, FOC.capE); }
    var g = e * FOC.k * foSwing(d) + (!x.dnf ? (x.pos === 1 ? FOC.win : x.pos <= 3 ? FOC.pod : 0) : 0) + (pick && pick.di === x.car.di ? FOC.dotd : 0);
    g = g > 0 ? g * Math.sqrt(clamp((100 - fo.f) / 50, 0, 2)) : g * Math.sqrt(clamp(fo.f / 50, 0, 2));
    var f = clamp(fo.f + clamp((50 - fo.f) * FOC.pull + g, -FOC.fall, FOC.rise), 0, 100);   /* one race: at most 12 down, 15 up, pull back included */ fo.l = +(f - fo.f).toFixed(1); fo.f = +f.toFixed(2);
    if (d === me && d.mind) { d.mind.confidence = Math.round(fo.f); d.mind.momentum = fo.l; }
  });
}
/* season close: a little of the season carries into the next one */
function foCarry(S) {
  if (!focOn(S, S.season + 1) || S.sit) return;
  var ds = driverStandings(S), aw = typeof awList === 'function' ? awList(S) : [], me = S.drivers[S.pi];
  ds.forEach(function (d, i) {
    var t = S.teams[d.team], expR = t && typeof awAvgPaceRank === 'function' ? 2 * awAvgPaceRank(S, t) - 0.5 : i + 1, c = (expR - (i + 1)) * 1.5;
    if (d === me && typeof evaluationSummary === 'function') { var sm = evaluationSummary(S); if (sm && sm.sts != null) c += (sm.sts - 50) * 0.15; }
    c += (foForm(S, d) - 50) * FOC.endK + Math.min(5, (d.wins || 0) * 0.5) + Math.min(6, 2 * aw.filter(function (a) { return a.who === d.name && ['wcc', 'giant', 'dev', 'under'].indexOf(a.k) < 0; }).length);
    c = clamp(c, -FOC.carry, FOC.carry); d.fo = { f: +(50 + c).toFixed(2), s: S.season + 1, l: 0, carry: +c.toFixed(1) };
    if (d === me && d.mind) { d.mind.confidence = Math.round(50 + c); d.mind.momentum = 0; }
  });
}
(function () { if (typeof endSeason !== 'function') return; var e0 = endSeason; endSeason = function (S) { try { foCarry(S); } catch (e) { } return e0.apply(this, arguments); }; })();

/* Driver of the Day on the race result */
(function () {
  if (typeof vResult !== 'function') return; var v0 = vResult;
  vResult = function () {
    var h = v0.apply(this, arguments);
    try {
      var rec = S.mode === 'pro' && S.rr && S.rr[S.rr.length - 1], dt = rec && rec.dotd; if (!dt) return h;
      var me = dt.n === S.drivers[S.pi].name, d = S.drivers.filter(function (x) { return x.name === dt.n; })[0], t = d ? S.teams[d.team] : null;
      var card = '<section class="f1g dotd-card' + (me ? ' mine' : '') + '" style="--tc:' + (t ? t.color : '#f0b429') + '"><header class="f1g-h"><span class="f1g-chip">DOTD</span><div><small>Fans\' vote · round ' + (rec.r + 1) + '</small><h3>Driver of the Day</h3></div><span class="f1g-per"><b>🗳️</b></span></header>' +
        '<div class="dotd-w"><b>' + esc(dt.n) + (me ? ' <i>YOU</i>' : '') + '</b><span>' + esc(t ? (typeof spxDisp === 'function' ? spxDisp(t) : t.name) : dt.t) + ' · ' + esc(dt.why) + '</span></div>' +
        (typeof focOn === 'function' && focOn(S) ? '<p class="f1g-foot">A Driver of the Day lifts the driver\'s form for the next races</p>' : '') + '</section>';
      var k = h.indexOf('<details class="rv-file"'); return k >= 0 ? h.slice(0, k) + card + h.slice(k) : h + card;
    } catch (e) { return h; }
  };
})();

/* ---------- staff: the 50-99 scale on screen, a stronger new generation (with the gate) ---------- */
function staffShow(r) { return typeof S !== 'undefined' && focOn(S) ? Math.round(50 + clamp(r, 0, 100) * 0.49) : Math.round(r); }   /* display only: the effect of a rating is unchanged */
function stPot(S) {   /* internal 0-100 potential of a new principal or director: mean 60 (79 on screen), 3.5% exceptional */
  if (!focOn(S, S.season + 1)) return null;
  return rnd() < 0.035 ? Math.round(rr(85, 98)) : clamp(Math.round(60 + gauss() * 14), 20, 92);
}
/* ---------- former drivers become team principals (with the gate) ---------- */
var EXTP = { max: 2, gapMin: 1, gapMax: 2, seasons: 6, ageMax: 46, backGap: 6, backAge: 50, backMax: 3, perSeason: 20 };
function exTPJoin(S, N) {
  if (!focOn(S, N) || !S.retired || !S.lead) return [];
  var pool = leadPool(S), used = {}, out = [];
  pool.tp.concat(pool.td).forEach(function (q) { used[q.name] = 1; }); S.teams.forEach(function (t) { if (t.dev.tp) used[t.dev.tp.name] = 1; if (t.dev.tdp) used[t.dev.tdp.name] = 1; });
  var outS = function (x) { return x.s != null ? x.s : x.exitSeason; };   /* Pro careers archive a full copy with exitSeason */
  /* 2.7.3: the first winter of the feature gives drivers who retired before it (up to 6 winters back, under 50) one chance */
  var back = !S.foc.backDone; S.foc.backDone = N;
  var gapMax = back ? EXTP.backGap : EXTP.gapMax, ageMax = back ? EXTP.backAge : EXTP.ageMax, maxN = back ? EXTP.backMax : EXTP.max;
  S.retired.filter(function (x) { var s0 = outS(x); return !x.tp && s0 != null && N - s0 >= EXTP.gapMin && N - s0 <= gapMax && !used[x.name] && (x.league == null || x.league === 'f1'); }).forEach(function (x) {
    if (out.length >= maxN) return;
    var f1 = (x.sh || []).filter(function (h) { return (typeof shLeague === 'function' ? shLeague(x, h) : h.league || 'f1') === 'f1'; }), cs = x.cs || {}, ti = cs.titles || 0, w = cs.wins || 0, age = (x.age || 38) + (N - outS(x));
    var seasons = Math.max(f1.length, Math.round((cs.starts || 0) / EXTP.perSeason));   /* starts count too: a career that began before this game */
    if (seasons < EXTP.seasons || age > ageMax) return;
    if (hashS(x.name + '|extp|' + N) > Math.min(0.85, 0.2 + ti * 0.15 + w * 0.005)) return;
    x.tp = N;
    var head = x.fb != null && x.cons != null ? ((x.fb - 70) * 0.5 + (x.cons - 70) * 0.4) : 0;   /* feedback (knows the car) and consistency (calm), when the record has them */
    /* experience counts: F1 seasons, wins and titles, how well he read the car (feedback) and kept calm (consistency); still not a sure thing */
    var r = clamp(Math.round(32 + head + Math.min(seasons, 15) + ti * 6 + Math.min(w, 40) * 0.3 + hgauss(x.name + '|tpr') * 8), 25, 85), pot = clamp(Math.round(r + 8 + hashS(x.name + '|tpp') * 16), r, 97);
    /* ties to old teams: +3 a season raced for it, +5 a title won with it, at most 20 rating points when that team chooses */
    var bond = {}; f1.forEach(function (h) { var tt = typeof tkoTeamBy === 'function' ? tkoTeamBy(S, h.t) : S.teams.filter(function (t) { return t.short === h.t; })[0]; if (tt) bond[tt.id] = Math.min(20, (bond[tt.id] || 0) + 3 + (h.pos === 1 ? 5 : 0)); });
    var hist = f1.map(function (h) { return { s: h.s, t: h.t, tc: h.tc, pos: h.pos, w: h.wins || 0, pts: h.pts || 0 }; }).slice(-20);
    var last = f1[f1.length - 1], tm = last && last.t ? (typeof tkoTeamBy === 'function' ? tkoTeamBy(S, last.t) : S.teams.filter(function (t) { return t.short === last.t; })[0]) : null;
    var p = { gen: 1, name: x.name, nat: x.nat, age: age, skill: leadMul('tp', r), loy: 0.6 + hashS(x.name + '|loy') * 0.4, pot: pot, peak: Math.max(age + 4, LEADP.peak.tp), status: 'free', hist: [], idle: 0,
      amb: exTPStyle(x),   /* the driving style becomes the principal style */ exd: { ns: seasons, st: cs.starts || 0, w: w, ti: ti, tm: last ? last.t : '', uid: x.uid || null, sh: hist, pods: cs.pods || 0 }, exBond: bond, exTeam: (function () { var b = -1, id = tm ? tm.id : null; Object.keys(bond).forEach(function (k) { if (bond[k] > b) { b = bond[k]; id = +k; } }); return id; })() };
    leadPerson(S, p, 'tp', null); pool.tp.push(p); out.push(p);
    pushNews(S, { k: 'garage', kick: 'PADDOCK', s: N, r: 0, head: x.name + ' returns as a team principal candidate', sub: 'The former driver (' + w + ' wins' + (ti ? ', ' + ti + ' title' + (ti === 1 ? '' : 's') : '') + ') is ready to run a team.' });
  });
  return out;
}
(function () {
  if (typeof leadMarket !== 'function') return; var m0 = leadMarket;
  leadMarket = function (S, N) {
    var joined = []; try { joined = exTPJoin(S, N); } catch (e) { }
    var r = m0.apply(this, arguments);
    try { joined.forEach(function (p) { var t = S.teams.filter(function (x) { return x.dev.tp === p; })[0]; if (t) pushNews(S, { k: 'garage', kick: 'GARAGE', t: t.id, s: N, r: 0, head: 'Former driver ' + p.name + ' named team principal of ' + t.name, sub: p.exd.w + ' wins' + (p.exd.ti ? ' and ' + p.exd.ti + ' title' + (p.exd.ti === 1 ? '' : 's') : '') + ' on the track; now the pit wall.' }); }); } catch (e) { }
    return r;
  };
})();

/* the dossiers: a former driver's racing career on his principal page, and his principal job on his driver page */
function exTPCareerHTML(p) {
  if (!p || !p.exd || !p.exd.sh || !p.exd.sh.length) return '';
  var bond = p.exBond || {}, ties = Object.keys(bond).sort(function (a, b) { return bond[b] - bond[a]; }).slice(0, 3).map(function (k) { var t = S.teams[k]; return t ? '<span>' + esc(t.short) + ' · ties ' + bond[k] + '</span>' : ''; }).join('');
  return pdPanel('Racing career', 'Before the pit wall', pdStats([['F1 seasons', p.exd.ns || p.exd.sh.length], ['Starts', p.exd.st], ['Wins', p.exd.w], ['Titles', p.exd.ti]]) +
    '<div class="pd-scroll"><table class="t"><thead><tr><th>Season</th><th>Team</th><th>Pos</th><th>Wins</th><th>Pts</th></tr></thead><tbody>' + p.exd.sh.slice().reverse().map(function (h) { return '<tr><td>S' + h.s + '</td><td>' + esc(h.t || '—') + '</td><td>P' + h.pos + '</td><td>' + h.w + '</td><td>' + h.pts + '</td></tr>'; }).join('') + '</tbody></table></div>' +
    (ties ? '<div class="pd-tags">' + ties + '</div><p class="pd-note">Old teams lean towards hiring him; any team can.</p>' : '') +
    (p.exd.uid ? '<button class="pd-team-link" data-act="world-driver" data-v="' + esc(p.exd.uid) + '">Driver profile ↗</button>' : ''), 'pd-span');
}
function exTPOf(d) {
  if (!d || typeof leadPool !== 'function' || !S.lead) return null;
  var key = d.uid || d.name, m = function (p) { return p && p.exd && ((p.exd.uid && p.exd.uid === d.uid) || p.name === d.name); };
  for (var i = 0; i < S.teams.length; i++) if (m(S.teams[i].dev.tp)) return { p: S.teams[i].dev.tp, t: S.teams[i] };
  var q = (leadPool(S).tp || []).filter(m)[0]; return q ? { p: q, t: null } : null;
}

/* a former driver's principal style (2.7.4): his archetype at his peak, not at retirement (age lowers pace and racecraft first, so nearly every
   veteran would look "calculated"), with 30% left to personality: bold from raw speed or racecraft, cautious from consistency or tyres, else balanced */
function exTPPeakType(x) {
  if (x.ty && typeof DTYPES !== 'undefined' && DTYPES[x.ty]) return x.ty;
  if (x.pace == null || typeof typeOf !== 'function') return null;
  var a = Math.max(0, (x.age || 30) - 30);
  return typeOf({ pace: x.pace + a * 0.6, race: x.race + a * 0.4, cons: x.cons - a * 0.5, wet: x.wet, tyre: x.tyre });
}
function exTPStyle(x) {
  var ty = exTPPeakType(x), luck = hashS(x.name + '|sty');
  if (ty && luck >= 0.3) return ty === 'racer' || ty === 'speed' ? 2 : ty === 'calc' || ty === 'tyre' ? 0 : 1;
  return Math.floor(hashS(x.name + '|amb2') * 3);   /* personality: 0 cautious, 1 balanced, 2 bold */
}
