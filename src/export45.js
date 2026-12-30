'use strict';
/* ===== Story pack: one block of plain text with the season so far (cars, teams, staff, drivers, news,
   full qualifying and race results, race logs). Copy it into a chat and a story can be written without screenshots. =====
   Extra per-race data (qualifying times, tyres, race log, key radio) is recorded in the existing S.rr entry when a race is
   committed and kept for the current and previous season only, so saves stay small. */
var SPK = { scope: 'latest', keep: 2, last: 5 };   /* story pack settings (was SP, which overwrote the sponsor settings SP in spon12.js and broke fame) */

function spPct(v, lo, hi) { return clamp(Math.round((v - lo) / (hi - lo) * 100), 0, 100); }
function spN(v, d) { return Number.isFinite(v) ? v.toFixed(d == null ? 0 : d) : '-'; }
function spM(v) { return Number.isFinite(v) ? '$' + Math.round(v) + 'M' : '-'; }
function spSafe(name, fn) { try { return fn(); } catch (e) { return '(' + name + ' unavailable)'; } }
function spLead(S) { return leagueOf(S).toUpperCase(); }
function spDriverByName(S, name) { var f = null; S.drivers.forEach(function (d) { if (d.name === name) f = d; }); return f; }
function spCode(S, name) { var d = spDriverByName(S, name); return d ? d.code : String(name || '?').replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase(); }
function spTeamLine(S, idx) { var t = S.teams[idx]; return t ? t.name : '?'; }

var SP_EN = { pelan: 'planned', tayar: 'tyres', agresif: 'aggressive', skil: 'skill', sc: 'safety car', 'kitaran-pit': 'pit cycle', cuaca: 'weather', 'sc+cuaca': 'safety car + weather', peluang: 'chance', kesilapan: 'error', sentuhan: 'contact', kering: 'dry', basah: 'damp', hujan: 'rain', 'SC tamat': 'SC ended', 'VSC tamat': 'VSC ended', start: 'start', pace: 'pace', drs: 'DRS', attack: 'attack', undercut: 'undercut' };
function spEn(t) { return String(t == null ? '' : t).replace(/[A-Za-z+\-]+( tamat)?/g, function (w) { return SP_EN[w] != null ? SP_EN[w] : w; }); }

/* ---------- recording (called from commitRace) ---------- */
function storyRecord(S, wk) {
  var rec = S.rr && S.rr[S.rr.length - 1], R = wk && wk.R; if (!rec || !R || rec.s !== S.season || !wk.old) return;
  var code = function (di) { var d = S.drivers[di]; return d ? d.code : '?'; };
  var pits = {}; (R.log || []).forEach(function (e) { if (e.k === 'pit' && e.b != null) (pits[e.b] = pits[e.b] || []).push([e.lap || 0, e.comp || '', e.loss != null ? +e.loss.toFixed(1) : 0]); });
  var live = {}; (R.cars || []).forEach(function (f) { live[f.di] = f; });
  /* the starting tyre lives on the real race car (oldShape does not copy it), so read it from there */
  rec.x = wk.old.cls.map(function (x) { var di = x.car.di, fin = x.car.comp || '', rc = live[di]; return [fin, x.car.stops || 0, +(x.gap || 0).toFixed(1), x.dnf ? (typeof x.car.dnf === 'string' ? x.car.dnf : 'DNF') : '', (rc && rc.c0) || fin, pits[di] || []]; });
  rec.tv = 1; /* starting tyre read from the real car */
  if (wk.qr && wk.qr.length) rec.qs = wk.qr.map(function (rows) { return rows.map(function (r) { return r[2] ? [code(r[0]), +r[1].toFixed(3), r[2]] : [code(r[0]), +r[1].toFixed(3)]; }); });
  rec.q = (wk.q || []).map(function (r) { return [code(r.di), S.drivers[r.di] ? S.drivers[r.di].team : -1, +(r.lap || 0).toFixed(3), r.sess]; });
  rec.m = { w: R.w ? R.w.type : '', sc: R.nSC || 0, vsc: R.nVSC || 0, ot: R.nClean || 0, flt: R.fl && R.fl.t ? +R.fl.t.toFixed(3) : 0, L: R.L };
  var keep = { pass: 1, contact: 1, spin: 1, dnf: 1, pit: 1, sc: 1, vsc: 1, restart: 1, wx: 1, pen: 1, penserve: 1, pendefer: 1, dmg: 1, nose: 1, jump: 1, teamorder: 1 };
  rec.lg = (R.log || []).filter(function (e) { return keep[e.k]; }).map(function (e) {
    var info = e.k === 'teamorder' ? (e.why || '') + (e.need ? ', need ' + e.need + '%' : '') : e.k === 'jump' ? e.sec + ' s time penalty for a jump start' : e.k === 'pen' ? (e.out ? e.places + '-place grid drop next race' : e.sec + ' s time penalty') + ' for the contact' : e.k === 'penserve' ? e.sec + ' s held in the stop' : e.k === 'dmg' ? (e.part === 'wing' ? ['front wing endplate damaged', 'front wing damaged', 'front wing torn off'][e.lv - 1] : 'floor damaged') + ', ' + e.loss + ' s a lap' + (e.cause === 'spin' ? ' (spin)' : ' (' + (DMG_TXT[e.cause] || e.cause) + ')') + (e.part === 'floor' ? ', cannot be fixed' : '') : e.k === 'nose' ? e.sec + ' s more in the stop' : e.k === 'contact' && e.ct ? (DMG_TXT[e.ct] || e.ct) + (e.zone ? ' at ' + e.zone : '') : e.k === 'pendefer' ? e.sec + ' s not served (stopped under the safety car)' : e.k === 'pit' ? 'for ' + (COMP[e.comp] ? COMP[e.comp].n : (e.comp || '?')) + ' tyres' + (e.loss != null ? ', ' + e.loss.toFixed(1) + 's lost' : '') + (e.tags && e.tags[1] ? ' (' + e.tags[1] + ')' : '') : e.k === 'pass' ? [e.zone].concat((e.tags || []).filter(function (t) { return t !== 'peluang'; })).join(', ') : (e.tags || []).join(', ');
    var pos = e.k === 'pass' || e.k === 'contact' ? [e.pb, e.pa] : e.k === 'spin' || e.k === 'pit' ? [e.p0, e.p1] : e.k === 'dnf' ? [e.p0] : null;
    return [e.lap || 0, e.k, e.b != null ? code(e.b) : '', e.a != null ? code(e.a) : '', info, pos && pos[0] != null ? pos : 0];
  });
  /* 2.20.0: held up: 3+ failed attempts on the same car (who was stuck behind whom, and for how long) */
  var hu = {}; (R.log || []).forEach(function (e) { if ((e.k === 'fail' || e.k === 'pass') && e.b != null && e.a != null) { var key = e.b + '|' + e.a, h = hu[key] = hu[key] || { b: e.b, a: e.a, n: 0, l0: e.lap || 0, l1: e.lap || 0, ok: 0 }; if (e.k === 'fail') { h.n++; h.l1 = Math.max(h.l1, e.lap || 0); } else if (h.n) { h.ok = e.lap || 0; } } });
  rec.hu = Object.keys(hu).map(function (k) { return hu[k]; }).filter(function (h) { return h.n >= 3; }).sort(function (x, y) { return y.n - x.n; }).slice(0, 12).map(function (h) { return [code(h.b), code(h.a), h.n, h.l0, h.l1, h.ok]; });
  rec.rd = (R.radio || []).filter(function (r) { return r.imp; }).slice(-60).map(function (r) { return [r.lap, r.t]; });
  if (typeof spDeepRecord === 'function') { try { spDeepRecord(S, rec, R); } catch (e) { } }
  S.rr.forEach(function (r) { if (r.s < S.season - (SPK.keep - 1)) { delete r.q; delete r.qs; delete r.lg; delete r.rd; delete r.dp; } });
}

/* ---------- text sections ---------- */
function spTyres(ex, ok) {
  var nm = function (k) { return COMP[k] ? COMP[k].n : (k || '?'); }, pits = ex[5];
  if (!pits) return nm(ex[0]) + ' finish tyre, ' + ex[1] + ' stop' + (ex[1] === 1 ? '' : 's');
  var s = ok ? 'tyres: started ' + nm(ex[4]) : 'tyres: starting tyre not recorded';
  pits.forEach(function (p) { s += ' > L' + p[0] + ' ' + nm(p[1]) + (p[2] ? ' (' + p[2].toFixed(1) + 's)' : ''); });
  return s + (pits.length ? (ex[3] ? ', retired on ' : ', finished ') + nm(ex[0]) : ' (no stop)') + ' · ' + ex[1] + ' stop' + (ex[1] === 1 ? '' : 's');
}
function spPlayer(S) {
  var p = S.drivers[S.pi], t = S.teams[p.team], L = [], con = typeof conOf === 'function' ? conOf(S, p) : null;
  var mate = typeof mateOf === 'function' ? mateOf(S, p) : null, role = typeof roleOf === 'function' ? roleOf(S, p) : '';
  L.push('Name: ' + p.name + ' (' + p.code + ') #' + p.num + ' · ' + (p.nat || '') + ' · age ' + p.age + ' · ' + spLead(S) + ' · team ' + t.name);
  L.push('Role: ' + ((typeof ROLEN !== 'undefined' && ROLEN[role]) || role) + (con ? ' · contract until season ' + con.end + ', pay $' + spN(con.pay, 1) + 'M' : ''));
  L.push('Overall ' + ovr(p) + ' · pace ' + p.pace + ' · consistency ' + p.cons + ' · racecraft ' + p.race + ' · wet ' + p.wet + ' · tyres ' + p.tyre + ' · feedback ' + p.fb + (typeof DTYPES !== 'undefined' && typeof typeOf === 'function' ? ' · archetype ' + DTYPES[typeOf(p)].n : ''));
  if (p.abilities && p.abilities.owned) L.push('Abilities: ' + p.abilities.owned.map(function (k) { return ABILITIES[k] ? ABILITIES[k].n + ' (' + ABILITIES[k].d + ')' : k; }).join('; '));
  if (p.evaluation) {
    var ev = typeof evaluationSummary === 'function' ? evaluationSummary(S) : null;
    L.push('Tier: ' + EVALUATION.tiers[p.evaluation.tier] + (ev && ev.sts != null ? ' · season STS ' + ev.sts.toFixed(1) + '/100 · head-to-head ' + ev.h2hWins + '/' + ev.h2hRaces : ''));
  }
  L.push('Career by league (incl. this season, never added together): ' + careerLeagueText(p));
  if (typeof clinchPackText === 'function' && clinchPackText(S)) L.push(clinchPackText(S));
  if (typeof stewPackText === 'function' && stewOn(S)) L.push(stewPackText(S));
  if (typeof puOn === 'function' && puOn(S)) L.push('Power units (' + PU.units + ' per season, a further unit is a ' + PU.pen + '-place grid drop): ' + puPoolText(S, p));
  L.push('This season: ' + p.pts + ' pts, ' + p.wins + ' wins, ' + p.pods + ' podiums, ' + (S.results || []).filter(function (r) { return r.dnf; }).length + ' DNFs' + (S.round ? '' : ' (no races yet)'));
  if (mate) L.push('Teammate: ' + mate.name + ' (OVR ' + ovr(mate) + ', ' + mate.pts + ' pts)' + (S.tm ? ' · relationship ' + tmLabel(S.tm.rel) + ' (' + spN(S.tm.rel, 1) + '), team orders obeyed ' + S.tm.yes + ', refused ' + S.tm.no : ''));
  if (typeof myCarText === 'function' && myCarText(S)) L.push(myCarText(S));
  return L.join('\n');
}
function spStandings(S) {
  var L = ['DRIVERS' + (S.round ? '' : ' (no races yet: order is arbitrary)')];
  driverStandings(S).forEach(function (d, i) { L.push((i + 1) + '. ' + d.code + ' ' + d.name + ' (' + spTeamLine(S, d.team) + ') ' + d.pts + ' pts, ' + d.wins + ' wins, ' + d.pods + ' podiums'); });
  L.push('', 'CONSTRUCTORS');
  teamStandings(S).forEach(function (t, i) { L.push((i + 1) + '. ' + t.name + ' ' + t.pts + ' pts, ' + t.wins + ' wins'); });
  return L.join('\n');
}
function spRank(teams, key) { var r = {}; teams.slice().sort(function (a, b) { return b.car[key] - a.car[key]; }).forEach(function (t, i) { r[t.id] = i + 1; }); return r; }
function spTeams(S) {
  var ranks = { aero: spRank(S.teams, 'aero'), engine: spRank(S.teams, 'engine'), chassis: spRank(S.teams, 'chassis'), rel: spRank(S.teams, 'rel') }, pr = powerRank(S), me0 = S.drivers[S.pi].team, L = [];
  teamStandings(S).forEach(function (t, i) {
    var c = t.car, d = t.dev || {}, f = t.fin, tp = d.tp, ch = typeof TEAM_CHARS !== 'undefined' && t.char && TEAM_CHARS[t.char] ? TEAM_CHARS[t.char].name : '';
    L.push((t.id === me0 ? '[PLAYER TEAM] ' : '') + t.name + (typeof spxOn === 'function' && spxOn(S) && spxName(t) !== t.name ? ' [racing as ' + spxName(t) + ']' : '') + ' (' + t.short + ')' + (S.round ? ' · constructors P' + (i + 1) : ' · no races yet') + ' · car pace rank #' + teamPaceRank(S, t.id) + ' (aero, engine, chassis avg ' + eraPace(t).toFixed(1) + ') · reliability ' + Math.round(c.rel) + ' (#' + teamRelRank(S, t.id) + ')');
    L.push('  Car: aero ' + Math.round(eraShow(c.aero, 'aero')) + ' (#' + ranks.aero[t.id] + '), engine ' + Math.round(eraShow(c.engine, 'engine')) + ' (#' + ranks.engine[t.id] + '), chassis ' + Math.round(eraShow(c.chassis, 'chassis')) + ' (#' + ranks.chassis[t.id] + '), reliability ' + Math.round(c.rel) + ' (#' + ranks.rel[t.id] + ')');
    if (typeof engLabel === 'function') L.push('  Engine deal: ' + engLabel(S, t) + (t.fac ? ' · facilities ' + facName(t) + ' (R&D ' + (facMul(t) >= 1 ? '+' : '') + Math.round((facMul(t) - 1) * 100) + '%)' : ''));
    if (typeof paceTrendText === 'function' && paceTrendText(S, t)) L.push('  ' + paceTrendText(S, t));
    if (typeof upgText === 'function' && upgText(S, t, S.season)) L.push('  ' + upgText(S, t, S.season));
    if (typeof spxOn === 'function' && spxOn(S) && t.spxP) L.push('  ' + spxPackLine(S, t));
    if (typeof atrOn === 'function' && atrOn(S)) L.push('  ' + atrPackLine(S, t));
    if (f) L.push('  Money: revenue ' + spM(f.rev) + ', payroll ' + spM(f.pay) + ', R&D fund ' + spM(f.fund) + ', spent on the car ' + spM(f.spent || 0) + (f.bd && f.bd.fac > 0.5 && f.bd.s === S.season ? ', on facilities this winter ' + spM(f.bd.fac) : '') + ((f.paidPz || 0) + (f.paidSp || 0) > 0.5 ? ', earned in season ' + spM((f.paidPz || 0) + (f.paidSp || 0)) : '') + (typeof atrOn === 'function' && atrOn(S) ? ', wind tunnel ' + atrTxt(S, t) : '') + (typeof rd2On === 'function' && rd2On(S) ? ', cost cap $' + RD2.cap + 'M ($' + Math.round(Math.max(0, rd2CapLeft(t))) + 'M left)' : '') + ', cash ' + spM(f.cash) + (f.loan > 0.5 ? ', loan ' + spM(f.loan) : '') + ' · ' + finStatus(t).txt);
    var LP = typeof leadOn === 'function' && leadOn(S) && typeof leadPerson === 'function' && !t.spec;
    if (tp && LP) L.push('  Team principal: ' + spPerson(S, leadPerson(S, tp, 'tp', t), 'tp', t));
    else if (tp) L.push('  Team principal: ' + tp.name + (tp.age ? ' (' + tp.age + ')' : '') + ' · ' + (tp.amb >= 2 ? 'Aggressive' : tp.amb <= 0 ? 'Cautious' : 'Balanced') + ' · rating ' + spPct(tp.skill, 0.75, 1.25));
    if (d.tdp && LP) L.push('  Technical director: ' + spPerson(S, leadPerson(S, d.tdp, 'td', t), 'td', t));
    else if (d.tdp) L.push('  Technical director: ' + d.tdp.name + (d.tdp.age ? ' (' + d.tdp.age + ')' : '') + ' · rating ' + spPct(d.td, 0.8, 1.2) + (d.tdp.con ? ' · until S' + d.tdp.con.end + ', $' + d.tdp.con.pay + 'M' : '') + (typeof tdkOpen === 'function' && tdkOpen(S) === t && tdkDeal(S, t) ? ' · new deal signed to S' + (S.season + tdkDeal(S, t).y) + ', $' + tdkDeal(S, t).pay + 'M' : ''));
    if (typeof leadOn === 'function' && leadOn(S) && d.tp && d.td) { var lo = leadOdds(S, t); L.push('  Leadership: team feedback ' + Math.round(lo.fb) + ' (upgrade gain x' + leadFbGain(S, t).toFixed(2) + '); about ' + Math.round(lo.right * 100) + '% of upgrade decisions are right (principal alone ' + Math.round(lo.pick * 100) + '%, director advice ' + Math.round(lo.adv * 100) + '%, principal follows advice ' + Math.round(lo.cons * 100) + '% of the time)'); }
    if (d.staff != null) L.push('  Technical staff ' + spPct(d.staff, 0.8, 1.2) + '/100 · board target P' + (d.target || '?') + (ch ? ' · team trait: ' + ch : ''));
    L.push('  Drivers: ' + S.drivers.filter(function (x) { return x.team === t.id; }).map(function (x) { return x.name + ' (OVR ' + ovr(x) + ')'; }).join(', '));
  });
  return L.join('\n');
}
/* principals and directors as people (Leadership B14): one line each, then the winter's moves and the free-agent pool */
function spPerson(S, p, kind, t) {
  var r = Math.round(leadRating(kind, p.skill)); if (typeof staffShow === 'function') r = staffShow(r); var h = (p.hist || []).filter(function (x) { return !t || x.t !== t.id; }), prev = h.length ? h[h.length - 1] : null, since = null;
  (p.hist || []).forEach(function (x) { if (t && x.t === t.id && (since == null || x.s < since)) since = x.s; });
  return p.name + ' · ' + (typeof natName === 'function' ? natName(p.nat) : p.nat) + ' · age ' + p.age + ' · rating ' + r + (typeof focOn === 'function' && focOn(S) ? ' (scale 50-99, ' : '/100 (') + leadPhase(p).toLowerCase() + ')' +
    (kind === 'tp' ? ' · ' + tpStyle(p.amb).toLowerCase() + ' style' + (typeof tpsOn === 'function' && tpsOn(S, tpsYear(S)) ? ' · ' + TPS_NAME[tpsStyle(p)].toLowerCase() + ' (' + TPS_WHAT[tpsStyle(p)] + ')' : '') : (p.over ? ' · overruled ' + p.over + 'x recently' : '')) +
    (p.con ? ' · contract until S' + p.con.end + ', $' + p.con.pay + 'M a year' : '') + (since != null ? ' · with the team since S' + since : '') +
    (prev && S.teams[prev.t] ? ' · previously ' + S.teams[prev.t].name : '');
}
function spPeople(S) {
  if (!(typeof leadOn === 'function' && leadOn(S) && S.lead && S.lead.pool)) return '(principals and directors are not tracked as people in this save)';
  var L = [], P = S.lead.pool, tn = function (id) { return id != null && id >= 0 && S.teams[id] ? S.teams[id].name : 'free agent'; };
  var role = function (k) { return /^td/.test(k) ? 'technical director' : 'team principal'; };
  var m = S.mkt && S.mkt.staff ? S.mkt.staff : [];
  if (S.mkt && m.length) {
    L.push('Winter moves before season ' + S.mkt.s + ':');
    m.forEach(function (x) {
      if (x.k === 'td' || x.k === 'tp') L.push('- ' + x.n + ' joins ' + tn(x.t) + ' as ' + role(x.k) + (x.f != null && x.f >= 0 ? ' (from ' + tn(x.f) + ')' : ' (from the free-agent pool)') + (x.old ? ', replacing ' + x.old : '') + (x.sty ? ' — ' + (x.sty === 'bal' ? 'an ' : 'a ') + TPS_NAME[x.sty].toLowerCase() + ' principal' + (x.need ? '; the board wanted a ' + x.need.k + ' (' + x.need.why + ')' : '') : ''));
      else if (x.k === 'tdre' || x.k === 'tpre') L.push('- ' + x.n + ' re-signs with ' + tn(x.t) + ' (' + role(x.k) + ')');
      else if (x.k === 'tdfire' || x.k === 'tpfire') L.push('- ' + tn(x.t) + ' let ' + role(x.k) + ' ' + x.n + ' go (contract paid off, about $' + x.fee + 'M)');
      else if (x.k === 'tdout' || x.k === 'tpout') L.push('- ' + x.n + ' leaves ' + tn(x.t) + ' (' + (x.why === 'retires' ? 'retires' : 'walked out after being overruled') + ')');
      else if (x.k === 'tdpoach') L.push('- ' + tn(x.t) + ' buy out ' + x.n + ' from ' + tn(x.f) + ' (fee about $' + x.fee + 'M)');
    });
  }
  [['td', 'Free technical directors'], ['tp', 'Free team principals']].forEach(function (k) {
    var F = (P[k[0]] || []).slice().sort(function (a, b) { return b.skill - a.skill; });
    L.push(k[1] + ' (all ' + F.length + ' in the pool, best first):');
    F.forEach(function (p) { var last = p.hist && p.hist.length ? p.hist[p.hist.length - 1] : null; L.push('- ' + p.name + ' · ' + natName(p.nat) + ' · age ' + p.age + ' · rating ' + (typeof staffShow === 'function' ? staffShow(Math.round(leadRating(k[0], p.skill))) : Math.round(leadRating(k[0], p.skill))) + ' (' + leadPhase(p).toLowerCase() + ') · asks $' + leadAsk(leadRating(k[0], p.skill)) + 'M' + (last && S.teams[last.t] ? ' · last job ' + S.teams[last.t].name + (p.fired ? ' (let go S' + p.fired + ')' : '') : ' · no F1 job yet')); });
  });
  var ret = (P.ret || []).filter(function (x) { return x.s >= S.season; });
  if (ret.length) { L.push('Left the sport this winter:'); ret.forEach(function (x) { L.push('- ' + x.n + ' (' + role(x.k) + ', age ' + x.age + (x.t != null && S.teams[x.t] ? ', last at ' + S.teams[x.t].name : '') + ')'); }); }
  L.push('Note: the player is a driver only. Teams hire and fire principals and directors; the player gives feedback and drives.');
  return L.join('\n');
}
function spDrivers(S) {
  var L = [];
  driverStandings(S).forEach(function (d) {
    var con = typeof conOf === 'function' ? conOf(S, d) : null, cs = d.cs || {}, ab = d.abilities && d.abilities.owned ? ' · abilities: ' + d.abilities.owned.map(function (k) { return ABILITIES[k] ? ABILITIES[k].n : k; }).join(', ') : '';
    L.push(d.code + ' ' + d.name + ' #' + d.num + ' · ' + (d.nat || '') + ' · age ' + d.age + ' · ' + spTeamLine(S, d.team) + ' · OVR ' + ovr(d) + ' (pace ' + d.pace + ', cons ' + d.cons + ', race ' + d.race + ', wet ' + d.wet + ', tyre ' + d.tyre + ', fb ' + d.fb + ')' + (typeof DTYPES !== 'undefined' && typeof typeOf === 'function' ? ' · ' + DTYPES[typeOf(d)].n : '') + ab);
    if (typeof famText === 'function' && famText(S, d)) L.push('   Family: ' + famText(S, d));
    L.push('   Career by league: ' + careerLeagueText(d) + ' · this season ' + d.pts + ' pts, ' + d.wins + ' wins' + (con ? ' · contract to ' + con.end + ' ($' + spN(con.pay, 1) + 'M)' : ''));
  });
  return L.join('\n');
}
function spNews(S, minRound) {
  var items = (S.news || []).filter(function (n) { return n && n.s === S.season && n.r >= minRound && n.story; });
  items.sort(function (a, b) { return a.r - b.r || a.id - b.id; });
  if (!items.length) return '(no stories recorded)';
  return items.map(function (n) { var st = n.story; return 'R' + n.r + ' [' + st.kick + '] ' + st.head + (st.sub ? ' - ' + st.sub : ''); }).join('\n');
}
/* the track: what kind of circuit it is, its history in this league, and the player's record and mastery there */
function spTrack(S, ci, beforeSeason) {
  var c = circuitFor(S, ci); if (!c) return '';
  /* same bands as the circuit chips on screen (circuitChips): a higher overtaking value means harder to pass */
  var wear = (c.wear < 0.95 ? 'low' : c.wear < 1.15 ? 'medium' : 'high') + ' tyre wear', ot = c.ot < 0.5 ? 'easy to overtake' : c.ot < 0.7 ? 'medium to overtake' : 'hard to overtake', pw = c.pw >= 0.55 ? 'power track (engine matters most)' : c.pw <= 0.4 ? 'downforce track (aero and chassis matter most)' : 'balanced (engine and aero both matter)';
  var L = ['Track: ' + c.name + ' (' + c.loc + (typeof trackNatName === 'function' && trackNatName(ci) ? ', ' + trackNatName(ci) : '') + ') · ' + (c.km ? c.km + ' km, ' : '') + laps2(c) + ' laps · ' + pw + ' · ' + wear + ' (' + c.wear + ') · ' + ot + ' (difficulty ' + c.ot + ') · rain chance ' + Math.round(c.rain * 100) + '% · pit stop costs about ' + c.pit + 's'];
  if (typeof thStats === 'function') {
    var st = thStats(ci, leagueOf(S)), past = st.a.filter(function (r) { return beforeSeason == null || r.s < beforeSeason; }).slice(-3).reverse();
    if (past.length) L.push('  History here (' + leagueOf(S).toUpperCase() + '): ' + past.map(function (r) { return 'S' + r.s + ' won by ' + (r.w ? r.w.n + ' (' + r.w.t + ')' : '?') + (r.pl ? ', pole ' + r.pl.n : ''); }).join('; ') + (st.top && st.top.n > 1 ? ' · most wins here: ' + st.top.name + ' x' + st.top.n : '') + (st.lap ? ' · lap record ' + fmtT(st.lap.t) + ' by ' + st.lap.n + ' (S' + st.lap.s + ')' : ''));
    else L.push('  History here (' + leagueOf(S).toUpperCase() + '): ' + (beforeSeason != null ? 'first race here on record.' : 'first visit on record.') + '');
    var mine = st.a.filter(function (r) { return r.me; });
    if (mine.length) L.push('  Your record here: ' + mine.length + (mine.length === 1 ? ' race' : ' races') + ', best ' + (st.best ? 'P' + st.best : 'no finish') + ', ' + st.wins + (st.wins === 1 ? ' win' : ' wins') + ', ' + st.pods + (st.pods === 1 ? ' podium' : ' podiums') + ' · ' + mine.slice(-3).map(function (r) { return 'S' + r.s + ' ' + (r.me.d ? 'DNF' : 'P' + r.me.p) + (r.me.g ? ' from P' + r.me.g : ''); }).join(', '));
  }
  var p = typeof progressionPlayer === 'function' ? progressionPlayer(S) : null, ms = p && p.abilities && p.abilities.mastery && c.key ? p.abilities.mastery[c.key] || 0 : null;
  if (ms != null && typeof masteryLevel === 'function') L.push('  Your mastery here: level ' + masteryLevel(ms) + ' of ' + ABILITY_RULES.visits.length + ' (' + ms + (ms === 1 ? ' visit' : ' visits') + ')');
  return L.join('\n');
}
function spRaces(S, scope) {
  var lg = leagueOf(S), all = (S.rr || []).filter(function (r) { return r.s === S.season && r.league === lg; }).sort(function (a, b) { return a.r - b.r; });
  var pick = scope === 'season' ? all : scope === 'last' ? all.slice(-SPK.last) : all.slice(-1);
  if (!pick.length) return { text: '(no races completed this season yet)', first: 0 };
  var out = [];
  pick.forEach(function (rec) {
    var m = rec.m || {}, c = CIRCUITS[rec.ci], L = [];
    L.push('### Round ' + (rec.r + 1) + ': ' + (c ? c.name : 'circuit ' + rec.ci) + ' (' + rec.laps + ' laps)' + (m.w ? ' · weather ' + spEn(m.w) : '') + (m.sc != null ? ' · safety cars ' + m.sc + ', VSC ' + m.vsc + ', clean overtakes ' + m.ot : ''));
    L.push(spSafe('track', function () { return spTrack(S, rec.ci, rec.s); }));
    var sr = S.stew && S.stew.races ? S.stew.races.filter(function (z) { return z.s === rec.s && z.r === rec.r; })[0] : null;
    if (sr) L.push('Stewards: ' + (sr.grid.length ? 'grid drops ' + sr.grid.join('; ') + '. ' : '') + (sr.rulings.length ? sr.rulings.join('; ') : 'no penalties') + ' (' + sr.incidents + ' other contact' + (sr.incidents === 1 ? '' : 's') + ' judged racing incidents)');
    var pl = S.pu && S.pu.log ? S.pu.log.filter(function (z) { return z.s === rec.s && z.r === rec.r; })[0] : null;
    if (pl) L.push('Power units: ' + (pl.me ? 'you ran unit ' + pl.me.unit + (pl.me.fresh ? ' (new' + (pl.me.pen ? ', with a grid penalty' : '') + ')' : ' (' + pl.me.w0 + '% worn at the start)') : 'not recorded for you') + ' · grid penalties: ' + (pl.pens.length ? pl.pens.map(function (q) { return q.n + ' -' + q.places + ' (unit ' + q.unit + ')'; }).join(', ') : 'none'));
    if (rec.fl) L.push('Fastest lap: ' + rec.fl + (m.flt ? ' ' + fmtT(m.flt) : ''));
    if (typeof dotdOf === 'function' && S.mode === 'pro') { var dt = dotdOf(rec); if (dt) L.push('Driver of the Day: ' + dt.n + (dt.why ? ' (' + dt.why + ')' : '') + (rec.dotd ? '' : ' [worked out from places gained, this race had no vote recorded]')); }
    if (rec.qs && rec.qs.length) {
      var teamOf = {}; (rec.q || []).forEach(function (q) { teamOf[q[0]] = spTeamLine(S, q[1]); });
      var cuts = ['out in Q1', 'out in Q2', 'Q3 shoot-out'];
      rec.qs.forEach(function (rows, si) {
        if (!rows.length) return;
        L.push('Qualifying Q' + (si + 1) + ' (' + rows.length + ' cars' + (si < 2 && rows.length > (si ? 10 : 15) ? ', slowest ' + (rows.length - (si ? 10 : 15)) + ' eliminated' : '') + '):');
        rows.forEach(function (r, i) { L.push('  P' + (i + 1) + ' ' + r[0] + (teamOf[r[0]] ? ' (' + teamOf[r[0]] + ')' : '') + ' ' + (r[2] && /no time/.test(r[2]) ? 'no time' : i === 0 ? fmtT(r[1]) : '+' + (r[1] - rows[0][1]).toFixed(3)) + (r[2] ? ' (' + r[2] + ')' : '') + (si < 2 && i >= (si ? 10 : 15) ? ' [' + cuts[si] + ']' : '')); });
      });
      if (rec.q && rec.q.length) L.push('Final grid: ' + rec.q.map(function (q, i) { return (i + 1) + ' ' + q[0]; }).join(', '));
    } else if (rec.q && rec.q.length) {
      L.push('Qualifying (final order only; Q1/Q2/Q3 times were not recorded for this race):'); var pole = rec.q[0][2];
      rec.q.forEach(function (q, i) { L.push('  P' + (i + 1) + ' ' + q[0] + ' (' + spTeamLine(S, q[1]) + ') ' + (i === 0 ? fmtT(q[2]) : '+' + (q[2] - pole).toFixed(3)) + (q[3] === 1 ? ' [out in Q2]' : q[3] === 0 ? ' [out in Q1]' : '')); });
    } else L.push('Qualifying: times not recorded for this race. Grid slots are in the result table.');
    L.push('Race result (full):');
    rec.c.forEach(function (x, i) {
      var ex = rec.x && rec.x[i];
      L.push('  ' + (x[2] ? 'P' + x[2] : 'DNF') + ' ' + spCode(S, x[0]) + ' ' + x[0] + ' (' + spTeamLine(S, x[1]) + ') · grid ' + x[4] + (ex ? ' · ' + (ex[3] ? ex[3] : (x[2] > 1 ? '+' + ex[2] + 's' : 'winner')) + ' · ' + spTyres(ex, rec.tv) : '') + (x[3] ? ' · ' + x[3] + ' pts' : '') + (x[5] ? ' · PLAYER' : ''));
    });
    if (rec.lg && rec.lg.length) {
      L.push('Race log:');
      rec.lg.slice().sort(function (x, y) { return x[0] - y[0]; }).forEach(function (e) {
        var ps = e[5] || null, pp = function (n) { return n ? 'P' + n : '?'; };
        var k = e[1], t = k === 'pass' ? e[2] + ' passes ' + e[3] + (ps ? ' for ' + pp(ps[1]) + ' (from ' + pp(ps[0]) + ')' : '') + (e[4] ? ' (' + e[4] + ')' : '')
          : k === 'pen' ? 'stewards: ' + e[2] + ' penalised' + (e[4] ? ' (' + e[4] + ')' : '')
          : k === 'teamorder' ? 'team order: ' + (/hold/.test(e[4]) ? e[2] + ' and ' + e[3] + ' told to hold position' : /refused/.test(e[4]) ? e[2] + ' refused to let ' + e[3] + ' through (' + e[4].replace(' refused', '') + ')' : /swap back/.test(e[4]) ? e[3] + ' gives the place back to ' + e[2] : e[3] + ' lets ' + e[2] + ' through (' + e[4] + ')')
          : k === 'jump' ? 'stewards: ' + e[2] + ' jumped the start (' + e[4] + ')'
          : k === 'penserve' ? 'penalty served in the pit stop: ' + e[2] + (e[4] ? ' (' + e[4] + ')' : '')
          : k === 'dmg' ? 'damage: ' + e[2] + (e[3] ? ' (contact with ' + e[3] + ')' : '') + ', ' + e[4]
          : k === 'nose' ? 'new nose: ' + e[2] + ', ' + e[4]
          : k === 'pendefer' ? 'penalty not served, safety car: ' + e[2] + (e[4] ? ' (' + e[4] + ')' : '')
          : k === 'contact' ? 'contact: ' + e[2] + ' (attacking' + (ps ? ', ' + pp(ps[0]) : '') + ') and ' + e[3] + (ps ? ' (' + pp(ps[1]) + ')' : '') + (e[4] && e[4] !== 'sentuhan' ? ', ' + e[4] : '')
          : k === 'spin' ? e[2] + ' spins' + (ps ? ' from ' + pp(ps[0]) + (ps[1] ? ', rejoins ' + pp(ps[1]) + (ps[1] > ps[0] ? ' (lost ' + (ps[1] - ps[0]) + ')' : ' (no places lost)') : '') : '')
          : k === 'dnf' ? e[2] + ' retires' + (ps ? ' from ' + pp(ps[0]) : '') + ': ' + e[4]
          : k === 'pit' ? e[2] + ' pits ' + e[4] + (ps ? ', from ' + pp(ps[0]) + (ps[1] ? ', rejoins ' + pp(ps[1]) + (ps[1] > ps[0] ? ' (lost ' + (ps[1] - ps[0]) + ')' : ps[1] < ps[0] ? ' (gained ' + (ps[0] - ps[1]) + ')' : '') : '') : '')
          : k === 'sc' ? 'SAFETY CAR' : k === 'vsc' ? 'VIRTUAL SAFETY CAR' : k === 'restart' ? 'restart ' + e[4] : e[4] || k;
        L.push('  L' + e[0] + ' ' + spEn(t));
      });
    } else L.push('Race log: not recorded for this race.');
    if (rec.hu && rec.hu.length) { L.push('Held up (3 or more failed attempts on the same car):'); rec.hu.forEach(function (h) { L.push('  ' + h[0] + ' stuck behind ' + h[1] + ', laps ' + h[3] + '–' + h[4] + ' (' + h[2] + ' failed attempts' + (h[5] ? ', got past on lap ' + h[5] : ', never got past') + ')'); }); }
    L.push(spSafe('incidents', function () { return spIncidents(S, rec); }));
    if (rec.dp && typeof spDeepText === 'function') L.push(spSafe('race analysis', function () { return spDeepText(S, rec, scope); }));
    if (rec.rd && rec.rd.length) { L.push('Player radio, key moments:'); rec.rd.forEach(function (r) { L.push('  L' + r[0] + ' ' + r[1]); }); }
    out.push(L.join('\n'));
  });
  return { text: out.join('\n\n'), first: pick[0].r + 1 };
}
function storyPackText(scope) {
  var races = spSafe('races', function () { return spRaces(S, scope); }), done = S.round, tot = seasonRounds(S);
  var head = ['GRID TO GLORY · STORY PACK', spLead(S) + ' Season ' + S.season + ' · ' + done + '/' + tot + ' rounds completed · scope: ' + (scope === 'season' ? 'whole season' : scope === 'last' ? 'last ' + SPK.last + ' races' : 'latest race'), '',
    'HOW TO USE: Everything below is fact from the game. Write the story in English from it: keep names, numbers, results and continuity exact; invent only dialogue, personalities and small scene details, and say which parts are invented.', ''];
  var sec = function (t, body) { return '## ' + t + '\n' + body + '\n'; };
  return head.join('\n') + '\n' + sec('MY DRIVER', spSafe('player', function () { return spPlayer(S); })) + '\n' + (typeof awPackText === 'function' && awPackText(S) ? sec('ANNUAL AWARDS', awPackText(S)) + '\n' : '') + sec('STANDINGS', spSafe('standings', function () { return spStandings(S); })) + '\n' +
    sec('TEAMS, CARS, STAFF', spSafe('teams', function () { return spTeams(S); })) + '\n' + sec('PRINCIPALS AND DIRECTORS', spSafe('people', function () { return spPeople(S); })) + '\n' + sec('REGULATIONS', spSafe('regulations', function () { return typeof rgPackText === 'function' ? rgPackText(S) : ''; })) + '\n' + sec('DRIVERS', spSafe('drivers', function () { return spDrivers(S); })) + '\n' +
    sec('NEWS', spSafe('news', function () { return spNews(S, scope === 'season' ? 0 : races.first || 0); })) + '\n' + sec('RACES', races.text) + '\n' + sec('NEXT RACE', spSafe('next race', function () { return S.round < seasonRounds(S) ? 'Round ' + (S.round + 1) + ' of ' + seasonRounds(S) + '\n' + spTrack(S, S.cal[S.round]) : 'Season complete. The next calendar is set at the start of the new season.'; }));
}

/* ---------- UI ---------- */
function spModalHTML() {
  var btn = function (v, l) { return '<button class="btn sm ' + (SPK.scope === v ? 'on' : '') + '" data-act="sp-scope" data-v="' + v + '">' + l + '</button>'; };
  return '<h2>Story pack</h2><p class="dim">One block of text with the cars, teams, staff, drivers, news, full qualifying and race results and race logs. Copy it into a chat to get a story, no screenshots needed.</p>' +
    '<div class="row" style="gap:6px;flex-wrap:wrap">' + btn('latest', 'Latest race') + btn('last', 'Last ' + SPK.last + ' races') + btn('season', 'Whole season') + '</div>' +
    '<textarea id="exp" readonly spellcheck="false" style="min-height:220px"></textarea><p class="dim" id="sp-size" style="margin:0;font-size:12px"></p>' +
    '<div class="row"><button class="btn pri" data-act="copy">Copy</button><button class="btn" data-act="sp-dl">Download .txt</button><button class="btn" data-act="mclose">Close</button></div>';
}
function spFill() {
  var ta = document.getElementById('exp'); if (!ta) return;
  var txt = spSafe('story pack', function () { return storyPackText(SPK.scope); }); ta.value = txt;
  var sz = document.getElementById('sp-size'); if (sz) sz.textContent = txt.length.toLocaleString() + ' characters';
  document.querySelectorAll('#modal [data-act="sp-scope"]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === SPK.scope); });
}
if (typeof A !== 'undefined') {
  A['sp-open'] = function (d) { if (UI.screen === 'menu') { var sv = loadSave(); if (sv) S = migrate(sv); } if (!S || !S.drivers) return; if (d && d.v) SPK.scope = d.v; showModal(spModalHTML()); spFill(); };
  A['sp-scope'] = function (d) { SPK.scope = d.v; spFill(); };
  A['sp-dl'] = function () {
    var ta = document.getElementById('exp'); if (!ta) return;
    try {
      var a = document.createElement('a'), url = URL.createObjectURL(new Blob([ta.value], { type: 'text/plain;charset=utf-8' }));
      a.href = url; a.download = 'grid-to-glory-s' + S.season + '-r' + S.round + '-story-pack.txt'; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
    } catch (e) { toast('Could not start the download. Use Copy instead.'); }
  };
}
/* season review: add the button under the podium cards */
if (typeof svPodium === 'function') {
  var spOldPodium = svPodium;
  svPodium = function (sm) { return spOldPodium(sm) + '<section class="card sv-card"><button class="btn wide" data-act="sp-open" data-v="season">Copy story pack (whole season)</button></section>'; };
}

/* 2.20.0: one line per driver: what cost or helped him this weekend (qualifying traffic and mistakes, spins, contact, damage,
   being held up, stops under a safety car, retirements), so a story can say why a result came out as it did */
function spIncidents(S, rec) {
  var by = {}, add = function (c, t) { if (!c) return; (by[c] = by[c] || []).push(t); };
  (rec.qs || []).forEach(function (rows, si) { rows.forEach(function (r) { if (!r[2]) return; String(r[2]).split(', ').forEach(function (x) { if (/traffic|mistake|aborted|no time/.test(x)) add(r[0], 'Q' + (si + 1) + ' ' + x); }); }); });
  (rec.lg || []).forEach(function (e) {
    var ps = e[5] || null, k = e[1];
    if (k === 'spin') add(e[2], 'spun L' + e[0] + (ps && ps[1] > ps[0] ? ' (lost ' + (ps[1] - ps[0]) + ')' : ''));
    else if (k === 'contact') { add(e[2], 'contact with ' + e[3] + ' L' + e[0]); add(e[3], 'hit by ' + e[2] + ' L' + e[0]); }
    else if (k === 'dmg') add(e[2], 'damage L' + e[0]);
    else if (k === 'dnf') add(e[2], 'retired L' + e[0] + (e[4] ? ' (' + spEn(e[4]) + ')' : ''));
    else if (k === 'pit' && /\((sc|vsc)[^)]*\)/i.test(e[4] || '')) add(e[2], 'pitted under the safety car or VSC L' + e[0] + (ps && ps[1] ? (ps[1] < ps[0] ? ' (gained ' + (ps[0] - ps[1]) + ')' : ps[1] > ps[0] ? ' (lost ' + (ps[1] - ps[0]) + ')' : '') : ''));
    else if (k === 'pen' || k === 'jump') add(e[2], 'penalty' + (e[4] ? ' (' + e[4] + ')' : ''));
  });
  (rec.hu || []).forEach(function (h) { add(h[0], 'held up by ' + h[1] + ' L' + h[3] + '–' + h[4] + (h[5] ? '' : ', never passed')); add(h[1], 'held off ' + h[0] + ' L' + h[3] + '–' + h[4]); });
  var me = S.drivers[S.pi] ? S.drivers[S.pi].code : null;
  if (me && !by[me] && (rec.c || []).some(function (x) { return x[5]; })) by[me] = ['a clean weekend: no traffic, mistakes or contact'];
  var keys = Object.keys(by); if (!keys.length) return 'Incidents by driver: a clean weekend for everyone.';
  keys.sort(function (a, b) { return (a === me ? -1 : b === me ? 1 : 0) || by[b].length - by[a].length; });
  return 'Incidents by driver (what cost or helped each one):\n' + keys.map(function (c) { return '  ' + c + (c === me ? ' (PLAYER)' : '') + ': ' + by[c].join('; '); }).join('\n');
}
