/* ===== 3.0-a: Manager career, the switch. A retired F1 driver can step into the paddock as a team principal.
   Retire -> one winter out (the world races a season without you) -> you join the pool of principal candidates as a rookie
   (rating from feedback, consistency and seasons, reputation from titles and wins, ties to your old teams) -> a team that picks
   you makes an offer -> accept (you are its principal) or decline (wait another winter). In 3.0-a the team runs itself on your
   rating: its development, staff and race calls are the AI's, with your skill as the principal's. Winter-only sackings follow
   the same rules as any principal.
   How it works: nobody drives for the player. S.pi = -1 and the retired driver is kept as a "ghost" in S.drivers[-1]
   (an array property: not in the grid, not counted, not saved) so code that asks for the player driver still gets an answer.
   S.sit carries mgr: 1 so every player-only system (training, abilities, sponsors, objectives) already stands aside. ===== */
var MGR = { v: 1, off: false, gap: 1 };
function mgrOn(S) { return !!(S && S.mode === 'pro' && S.mgr && S.mgr.v >= 1 && !MGR.off); }
/* the ghost: rebuilt after every load (array properties are not saved) */
function mgrGhost(S) {
  if (!mgrOn(S)) return;
  var g = S.bench;
  if (!g) return;
  g.id = -1; g.fb = 70; g.pts = 0; g.wins = 0; g.pods = 0;
  var t = mgrTeam(S); g.team = t ? t.id : (S.mgr.home != null ? S.mgr.home : 0);
  S.pi = -1; S.drivers[-1] = g; S.rd = null;
  if (!S.sit) S.sit = { s: S.season, team: g.team, focus: 'pace', mgr: 1 };
  S.sit.team = g.team; S.sit.mgr = 1;
}
/* the player as a principal: found by name in the teams or the pool (object identity does not survive a save) */
function mgrPerson(S) {
  if (!S.lead || !S.mgr) return null;
  var n = S.mgr.name, hit = null;
  S.teams.forEach(function (t) { if (t.dev && t.dev.tp && t.dev.tp.me && t.dev.tp.name === n) hit = t.dev.tp; });
  if (hit) return hit;
  var pool = S.lead.pool; if (pool) (pool.tp || []).forEach(function (q) { if (q.me && q.name === n) hit = q; });
  return hit;
}
function mgrTeam(S) {
  if (!S || !S.teams) return null;
  var n = S.mgr && S.mgr.name;
  return S.teams.filter(function (t) { return t.dev && t.dev.tp && t.dev.tp.me && t.dev.tp.name === n; })[0] || null;
}
function mgrStageText(S) {
  var m = S.mgr, t = mgrTeam(S);
  if (m.offer) return 'Offer on the table';
  if (t) return 'Team principal · ' + t.name;
  if (m.stage === 'gap') return 'A year away from the paddock';
  return 'In the pool of principal candidates';
}
/* can the player become a principal? A finished F1 season, a retired or retiring driver */
function mgrCan(S) { return !!(S && S.mode === 'pro' && !S.mgr && !MGR.off && leagueOf(S) === 'f1' && S.round >= seasonRounds(S) && S.lead && typeof leadOn === 'function' && leadOn(S)); }
function mgrEnter(S) {
  if (!mgrCan(S)) return false;
  if (!S.career9 || !S.career9.retirement) careerRetire(S, 'Retired to become a team principal');
  if (typeof careerHallStore === 'function') careerHallStore(S);
  var p = S.drivers[S.pi], home = p.team, N = S.season;
  /* his seat goes to a replacement on a one-year deal; the winter market decides who has it next */
  var rep = careerStandIn(S, home); rep.stand = false; rep.con = { len: 1, end: N, pay: 0.5 }; rep.id = S.pi; S.drivers[S.pi] = rep;
  if (typeof worldArchive === 'function') { worldArchive(S, p, 'Retired', 'f1'); (S.retired || []).forEach(function (x) { if (x.uid === p.uid) x.tp = -1; }); }   /* not an AI former-driver candidate */
  var sh = (S.hist || []).filter(function (r) { return !r.inactive && !r.reserve && (r.league || 'f1') === 'f1'; }).map(function (r) { return { s: r.season, t: r.team, pos: r.pos, wins: r.wins || 0 }; });
  var c = S.career || {};
  S.mgr = { v: 1, stage: 'gap', since: N + 1, joinAt: N + 1 + MGR.gap, name: p.name, uid: p.uid, nat: p.nat, age: p.age, home: home,
    fb: p.fb, cons: p.cons, ns: sh.length, w: c.wins || 0, ti: c.titles || 0, starts: c.starts || 0, pods: c.pods || 0, sh: sh, hist: [], offer: null, log: [], endDone: N };
  p.id = -1; S.bench = p; S.sit = { s: N + 1, team: home, focus: 'pace', mgr: 1 };
  S.playerRetired = false; S.contract = 99; S.offers = null; S.fired = null; if (S.market8) S.market8.window = null;
  mgrGhost(S);
  pushNews(S, { k: 'garage', kick: 'PADDOCK', s: N + 1, r: 0, head: p.name + ' steps away for a year', sub: 'After ' + sh.length + ' F1 seasons, ' + p.name + ' takes a winter out before looking for a team to run.' });
  return true;
}
/* the player's principal record: a rookie with a racing reputation and ties to his old teams */
function mgrMakePerson(S, N) {
  var m = S.mgr, age = (m.age || 38) + (N - m.since) - 1, bond = {};   /* the pool ages him one more winter: his age the season he joins = retiring age + seasons since */
  m.sh.forEach(function (h) { var tt = typeof tkoTeamBy === 'function' ? tkoTeamBy(S, h.t) : S.teams.filter(function (t) { return t.short === h.t; })[0]; if (tt) bond[tt.id] = Math.min(20, (bond[tt.id] || 0) + 3 + (h.pos === 1 ? 5 : 0)); });
  var exTeam = null, b = -1; Object.keys(bond).forEach(function (k) { if (bond[k] > b) { b = bond[k]; exTeam = +k; } });
  var p = { gen: 1, me: 1, name: m.name, nat: m.nat, age: age, skill: 0, loy: 0.8, pot: 0, peak: Math.max(age + 4, LEADP.peak.tp), status: 'free', hist: [], idle: 0,
    amb: typeof exTPStyle === 'function' ? exTPStyle({ name: m.name, arch: S.arch }) : 1,
    exd: { ns: m.ns, st: m.starts, w: m.w, ti: m.ti, tm: m.sh.length ? m.sh[m.sh.length - 1].t : '', uid: m.uid, sh: m.sh.slice(-20), pods: m.pods }, exBond: bond, exTeam: exTeam };
  if (typeof stfRookie === 'function') stfRookie(S, p, { fb: m.fb, cons: m.cons });
  else { p.skill = leadMul('tp', 40); p.pot = 70; }
  if (typeof leadPerson === 'function') leadPerson(S, p, 'tp', null);
  return p;
}
/* every winter: join the pool when the year away is over; keep the player in the pool (no quitting, no trimming) */
function mgrBeforeMarket(S, N) {
  var m = S.mgr; if (!mgrOn(S)) return;
  if (m.stage === 'gap' && N >= m.joinAt) {
    var pool = leadPool(S); if (!mgrPerson(S)) pool.tp.push(mgrMakePerson(S, N));
    m.stage = 'pool';
    pushNews(S, { k: 'garage', kick: 'PADDOCK', s: N, r: 0, head: m.name + ' is ready to run a team', sub: 'The former driver (' + m.w + ' wins' + (m.ti ? ', ' + m.ti + ' title' + (m.ti === 1 ? '' : 's') : '') + ') joins the list of principal candidates.' });
  }
  var me = mgrPerson(S); if (me && me.status !== 'hired') me.idle = 0;
  MGR._ref = me;
  m.preTeam = (mgrTeam(S) || {}).id; if (m.preTeam == null) m.preTeam = -1;
}
function mgrAfterMarket(S, N) {
  var m = S.mgr; if (!mgrOn(S)) return;
  var pool = leadPool(S), ref = MGR._ref, me = mgrPerson(S); MGR._ref = null;
  if (!me && ref) {
    var aged = ref.age >= LEADP.retire.tp;
    if (aged) { m.stage = 'done'; pushNews(S, { k: 'garage', kick: 'PADDOCK', s: N, r: 0, head: m.name + ' retires from the paddock', sub: 'No team call came in time.' }); }
    else { ref.status = 'free'; ref.idle = 0; pool.tp.push(ref); me = ref; pool.ret = (pool.ret || []).filter(function (r) { return !(r.n === m.name && r.s === N && r.k === 'tp'); }); }   /* the pool trim never drops the player */
  }
  var t = mgrTeam(S);
  if (t && t.id !== m.preTeam) { m.offer = { team: t.id, s: N }; pushNews(S, { k: 'garage', kick: 'PADDOCK', t: t.id, s: N, r: 0, head: t.name + ' want ' + m.name + ' as team principal', sub: 'An offer is on the table.' }); }
  else if (!t && m.preTeam >= 0) {
    var why = (S.mkt && S.mkt.staff || []).filter(function (e) { return e.n === m.name && e.k === 'tpout'; })[0];
    m.stage = why ? 'done' : 'pool'; m.log.push({ s: N, k: why ? 'retired' : 'out', t: m.preTeam });
    pushNews(S, { k: 'garage', kick: 'PADDOCK', t: m.preTeam, s: N, r: 0, head: m.name + ' leaves ' + S.teams[m.preTeam].name, sub: why ? 'Retirement from the pit wall.' : 'Back in the pool of principal candidates.' });
  }
  delete m.preTeam;
  mgrGhost(S);
}
function mgrAccept(S) {
  var m = S.mgr; if (!mgrOn(S) || !m.offer) return false;
  var t = S.teams[m.offer.team]; if (!t || mgrTeam(S) !== t) { m.offer = null; return false; }
  m.stage = 'tp'; m.log.push({ s: m.offer.s, k: 'in', t: t.id }); m.offer = null; mgrGhost(S);
  pushNews(S, { k: 'garage', kick: 'GARAGE', t: t.id, s: S.season, r: 0, head: m.name + ' named team principal of ' + t.name, sub: 'The former driver (' + m.w + ' wins' + (m.ti ? ', ' + m.ti + ' title' + (m.ti === 1 ? '' : 's') : '') + ') starts a new career on the pit wall.' });
  return true;
}
function mgrDecline(S) {
  var m = S.mgr; if (!mgrOn(S) || !m.offer) return false;
  var t = S.teams[m.offer.team], me = mgrPerson(S), N = S.season;
  if (t && me && t.dev.tp === me) {
    leadRelease(S, me, N, false); me.hist = (me.hist || []).filter(function (h) { return !(h.t === t.id && h.s === N); }); me.idle = 0;
    var pool = leadPool(S); pool.tp = pool.tp.filter(function (q) { return q !== me; });
    /* the team takes the best free candidate instead */
    var alt = pool.tp.slice().sort(function (a, b) { return b.skill - a.skill; })[0] || leadNewPerson(S, 'tp', {}, false);
    pool.tp = pool.tp.filter(function (q) { return q !== alt; }); pool.tp.push(me);
    alt.con = staffCon(S, alt.skill, false); alt.con.end = N + alt.con.len - 1; t.dev.tp = alt; leadHire(S, alt, t, N, 'tp');
    pushNews(S, { k: 'garage', kick: 'GARAGE', t: t.id, s: N, r: 0, head: t.name + ' appoint ' + alt.name + ' as team principal', sub: m.name + ' turned the job down.' });
  }
  m.offer = null; m.stage = 'pool'; mgrGhost(S); return true;
}
/* a race with nobody to drive: the whole field is the AI's */
function mgrRace(S) { mgrGhost(S); if (S.round < seasonRounds(S)) sitRace(S); }
function mgrSeasonRec(S) {
  var t = mgrTeam(S), ts = teamStandings(S), ds = driverStandings(S);
  return { s: S.season, stage: S.mgr.stage, t: t ? t.id : null, tn: t ? t.short : '', wcc: t ? ts.indexOf(t) + 1 : null, pts: t ? t.pts : 0, champ: ds[0] && ds[0].name, champT: ts[0] && ts[0].short, r: (function () { var p = mgrPerson(S); return p ? leadR('tp', p) : null; })() };
}
(function () {
  /* never ageing or retiring the ghost as a driver */
  if (typeof applyAnnualChange === 'function') { var a0 = applyAnnualChange; applyAnnualChange = function (game) { if (mgrOn(game)) return { retire: false }; return a0.apply(this, arguments); }; }
  if (typeof careerRetirementDue === 'function') { var c0 = careerRetirementDue; careerRetirementDue = function (game) { if (mgrOn(game)) return false; return c0.apply(this, arguments); }; }
  /* end of season: the world's records run as usual; the player has no driver's season to record */
  if (typeof endSeason === 'function') { var e0 = endSeason; endSeason = function (S) {
    if (!mgrOn(S)) return e0.apply(this, arguments);
    if (S.mgr.endDone === S.season) return S.lastSummary && S.lastSummary.rec;   /* the driving season was already closed when he retired */
    mgrGhost(S); var sit = S.sit, n = (S.hist || []).length, rec = mgrSeasonRec(S); S.sit = null;
    try { e0.apply(this, arguments); } finally { S.sit = sit; }
    if (S.hist.length > n) S.hist.splice(n);
    S.mgr.hist.push(rec); S.mgr.endDone = S.season; S.offers = null; S.fired = null; if (S.market8) S.market8.window = null;
    S.lastSummary = S.lastSummary || {}; S.lastSummary.rec = { season: S.season, mgr: rec };
    return S.lastSummary.rec;
  }; }
  if (typeof startNewSeason === 'function') { var s0 = startNewSeason; startNewSeason = function (S) { if (mgrOn(S)) { mgrGhost(S); S.contract = 99; } var r = s0.apply(this, arguments); if (mgrOn(S)) { mgrGhost(S); S.contract = 99; S.offers = null; } return r; }; }
  if (typeof leadMarket === 'function') { var l0 = leadMarket; leadMarket = function (S, N) { try { mgrBeforeMarket(S, N); } catch (e) { } var r = l0.apply(this, arguments); try { mgrAfterMarket(S, N); } catch (e) { } return r; }; }
  if (typeof migrate === 'function') { var m0 = migrate; migrate = function () { var g = m0.apply(this, arguments); try { mgrGhost(g); } catch (e) { } return g; }; }
})();

/* ---- screens ---- */
function vMgr() {
  mgrGhost(S);
  var m = S.mgr, t = mgrTeam(S), me = mgrPerson(S), ts = teamStandings(S), ds = driverStandings(S), n = seasonRounds(S), done = S.round >= n;
  var h = '<div class="top"><div class="brand">Grid to <b>Glory</b></div><div class="meta"><span>Season ' + S.season + ' · ' + (done ? 'Season over' : 'Round ' + (S.round + 1) + '/' + n) + '</span><button class="btn sm" data-act="menu">Menu</button></div></div><div class="stack">';
  h += '<div class="card stack"><div class="row sp"><h3>Manager career</h3><span class="mono dim">' + esc(mgrStageText(S)) + '</span></div><h2>' + esc(m.name) + '</h2>';
  if (me) h += '<div class="chips">' + chip('Principal rating', leadR('tp', me)) + chip('Reputation', Math.round(typeof stfRep === 'function' ? stfRep(S, me) : 0)) + chip('Age', me.age) + '</div>';
  if (m.stage === 'gap') h += '<p class="dim" style="margin:0">You are away from the paddock this year. When the season ends you join the list of principal candidates; teams that need a principal look at your rating, your reputation and your ties to their team.</p>';
  else if (!t && !m.offer) h += '<p class="dim" style="margin:0">You are waiting for a team. Every winter the teams that need a principal choose from the pool; a stronger season by the rookies around you makes the queue longer.</p>';
  else if (t && !m.offer) h += '<p class="dim" style="margin:0">' + esc(t.name) + ' run on your decisions as principal: development, staff and race calls follow your rating and style. Your rating moves with the team\'s results every winter.</p>';
  h += '</div>';
  if (m.offer) {
    var ot = S.teams[m.offer.team], osh = (ot.sh || [])[(ot.sh || []).length - 1], oi = osh && osh.s === S.season - 1 ? osh.pos : 0;
    h += '<div class="card stack"><h3>' + esc(ot.name) + ' want you as team principal</h3><p>Last season ' + (oi ? 'P' + oi + ' in the constructors\' table' : '') + '. Accept to take over the team now, or turn it down and wait for another winter.</p><div class="row"><button class="btn pri" data-act="mgr-accept">Accept</button><button class="btn" data-act="mgr-decline">Turn it down</button></div></div>';
  }
  h += '<div class="card"><h3 style="margin-bottom:8px">Constructors</h3><table class="t"><tbody>' + ts.map(function (x, i) { return '<tr' + (t && x === t ? ' class="me"' : '') + '><td class="mono dim" style="width:28px">' + (i + 1) + '</td><td>' + tagT(x) + ' ' + esc(x.name) + '</td><td class="r mono">' + x.pts + '</td></tr>'; }).join('') + '</tbody></table></div>';
  h += '<div class="card"><h3 style="margin-bottom:8px">Drivers · top 6</h3><table class="t"><tbody>' + ds.slice(0, 6).map(function (d, i) { return '<tr><td class="mono dim" style="width:28px">' + (i + 1) + '</td><td>' + tagD(d) + ' ' + esc(d.name) + '</td><td class="r mono">' + d.pts + '</td></tr>'; }).join('') + '</tbody></table></div>';
  if (m.hist.length) h += '<div class="card"><h3 style="margin-bottom:8px">Your seasons</h3><table class="t"><tbody>' + m.hist.slice().reverse().map(function (r) { return '<tr><td class="mono dim">S' + r.s + '</td><td>' + (r.t != null ? esc(r.tn) + ' · P' + r.wcc : r.stage === 'gap' ? 'Year away' : 'Without a team') + '</td><td class="r mono">' + (r.r != null ? r.r : '') + '</td></tr>'; }).join('') + '</tbody></table></div>';
  h += (typeof newsCard === 'function' ? newsCard('', 4) : '');
  if (m.offer) h += '';
  else if (!done) h += '<button class="btn pri wide" data-act="mgr-race">Next race</button><button class="btn wide" data-act="mgr-ff">Skip to end of season</button>';
  else h += '<button class="btn pri wide" data-act="mgr-winter">Go to the winter</button>';
  return h + '</div>';
}
(function () {
  if (typeof A === 'undefined') return;
  A['mgr-enter'] = function () { if (mgrEnter(S)) { save(); UI.screen = 'hub'; render(); } else toast('Finish the F1 season first.'); };
  A['mgr-race'] = function () { if (mgrOn(S) && !S.mgr.offer && S.round < seasonRounds(S)) { mgrRace(S); save(); render(); } };
  A['mgr-ff'] = function () { if (mgrOn(S) && !S.mgr.offer) { while (S.round < seasonRounds(S)) mgrRace(S); save(); render(); } };
  A['mgr-winter'] = function () { if (!mgrOn(S) || S.round < seasonRounds(S)) return; if (S.mgr.endDone !== S.season) endSeason(S); startNewSeason(S, null, null); save(); render(); };
  A['mgr-accept'] = function () { if (mgrAccept(S)) { save(); render(); } };
  A['mgr-decline'] = function () { if (mgrDecline(S)) { save(); render(); } };
  if (typeof render === 'function') { var r0 = render; render = function () { if (S && mgrOn(S) && ['hub', 'wk', 'season', 'retire', 'review'].indexOf(UI.screen) >= 0) { applyTheme(); $app.innerHTML = '<div class="app">' + vMgr() + '</div>'; return; } return r0.apply(this, arguments); }; }
  /* the retire screen offers the new career */
  if (typeof vRetire === 'function') { var v0 = vRetire; vRetire = function () { var h = v0.apply(this, arguments); try { if (S && S.mode === 'pro' && !S.mgr && leagueOf(S) === 'f1' && S.round >= seasonRounds(S) && S.lead) h = h.replace('<div class="card stack"><h3>Next chapter · same world</h3>', '<div class="card stack"><h3>Next chapter · team principal</h3><p>Take a year away, then join the list of principal candidates in this same world. You start as a rookie principal; your titles and wins become reputation, and the teams you raced for remember you.</p><button class="btn pri" data-act="mgr-enter">Become a team principal</button></div><div class="card stack"><h3>Next chapter · same world</h3>'); } catch (e) { } return h; }; }
})();

/* ===== 3.0-a: a fresh Manager career (no driving career). The player picks a background; he starts in the pool as a rookie
   principal and the two teams at the back of the grid want to talk (they would replace their principal for him). ===== */
var MGRBG = {
  eng: { n: 'Former engineer', d: 'Came up through a design office. Rookie rating a little higher; low reputation.', r: 4, rep: 12, fb: 85, cons: 75, ns: 0, amb: 0 },
  drv: { n: 'Former driver', d: 'A mid-level racing career. Rookie rating; some reputation (drivers know the name).', r: 0, rep: 40, fb: 75, cons: 75, ns: 6, amb: 2 },
  biz: { n: 'Business and commercial', d: 'Ran sponsorship and money for a team. Rookie rating; low reputation.', r: 0, rep: 12, fb: 70, cons: 80, ns: 0, amb: 1 }
};
function mgrFreshPerson(S, m) {
  var B = MGRBG[m.bg] || MGRBG.biz;
  var p = { gen: 1, me: 1, name: m.name, nat: m.nat, age: m.age, skill: 0, loy: 0.8, pot: 0, peak: Math.max(m.age + 4, LEADP.peak.tp), status: 'free', hist: [], idle: 0, amb: B.amb, bg: m.bg,
    exd: { ns: B.ns, st: B.ns * 20, w: 0, ti: 0, tm: '', uid: null, sh: [], pods: 0 }, exBond: {}, exTeam: null };
  if (typeof stfRookie === 'function') stfRookie(S, p, { fb: B.fb, cons: B.cons }); else { p.skill = leadMul('tp', 40); p.pot = 70; }
  var r = leadRating('tp', p.skill) + B.r; p.skill = leadMul('tp', r); p.pot = Math.max(p.pot, Math.round(r) + 10);
  p.rep = B.rep; p.rookie = 1;
  if (typeof leadPerson === 'function') leadPerson(S, p, 'tp', null);
  return p;
}
function mgrFresh(S, bg, nat) {
  if (!S || S.mode !== 'pro' || leagueOf(S) !== 'f1' || S.mgr) return false;
  var p = S.drivers[S.pi], home = p.team, N = S.season;
  var rep = careerStandIn(S, home); rep.stand = false; rep.con = { len: 1, end: N, pay: 0.5 }; rep.id = S.pi; S.drivers[S.pi] = rep;
  p.id = -1; p.age = 38; if (nat) p.nat = nat;
  S.mgr = { v: 1, fresh: 1, bg: MGRBG[bg] ? bg : 'biz', stage: 'pool', since: N, joinAt: N, name: p.name, uid: p.uid, nat: p.nat, age: 38, home: home,
    fb: 70, cons: 70, ns: 0, w: 0, ti: 0, starts: 0, pods: 0, sh: [], hist: [], offer: null, open: null, log: [], endDone: null };
  S.bench = p; S.sit = { s: N, team: home, focus: 'pace', mgr: 1 }; S.playerRetired = false; S.contract = 99; S.offers = null; S.fired = null; if (S.market8) S.market8.window = null;
  S.hist = []; S.career9 = S.career9 || {}; 
  var pool = leadPool(S);
  if (pool.fresh) {   /* the first pool, as the first winter would build it, so there are candidates to look at from day one */
    var used = {}; S.teams.forEach(function (t) { if (t.dev.tdp) used[t.dev.tdp.name] = 1; if (t.dev.tp) used[t.dev.tp.name] = 1; });
    pool.fresh = false; for (var q0 = 0; q0 < 8; q0++) pool.td.push(leadNewPerson(S, 'td', used, true)); for (var q1 = 0; q1 < 6; q1++) pool.tp.push(leadNewPerson(S, 'tp', used, true));
  }
  var me = mgrFreshPerson(S, S.mgr); pool.tp.push(me);
  /* the two weakest teams want to talk */
  S.mgr.open = S.teams.slice().sort(function (a, b) { return teamPower(a) - teamPower(b); }).slice(0, 2).map(function (t) { return t.id; });
  mgrGhost(S);
  pushNews(S, { k: 'garage', kick: 'PADDOCK', s: N, r: 0, head: p.name + ' wants to run a Formula 1 team', sub: MGRBG[S.mgr.bg].n + '. ' + S.mgr.open.map(function (id) { return S.teams[id].name; }).join(' and ') + ' want to talk.' });
  return true;
}
/* take one of the opening offers: the team lets its principal go and appoints the player */
function mgrTakeOpen(S, tid) {
  var m = S.mgr; if (!mgrOn(S) || !m.open || m.open.indexOf(tid) < 0) return false;
  var t = S.teams[tid], me = mgrPerson(S), N = S.season, pool = leadPool(S), old = t.dev.tp;
  if (!t || !me) return false;
  if (old && !old.me) { leadRelease(S, old, N, false); old.status = 'free'; old.idle = 0; pool.tp.push(old); }
  pool.tp = pool.tp.filter(function (q) { return q !== me; });
  me.con = staffCon(S, me.skill, false); me.con.end = N + me.con.len - 1; t.dev.tp = me; leadHire(S, me, t, N, 'tp');
  m.open = null; m.stage = 'tp'; m.log.push({ s: N, k: 'in', t: t.id }); mgrGhost(S);
  pushNews(S, { k: 'garage', kick: 'GARAGE', t: t.id, s: N, r: 0, head: m.name + ' named team principal of ' + t.name, sub: (old ? old.name + ' makes way. ' : '') + 'A first job on the pit wall.' });
  return true;
}
function mgrWaitOpen(S) { if (!mgrOn(S) || !S.mgr.open) return false; S.mgr.open = null; mgrGhost(S); return true; }
function mgrNewCareer(name, bg, nat) {
  var g = newProCareer(name, 'pace', 7, 'f1'); if (!mgrFresh(g, bg, nat)) return null; return g;
}
function vMgrNew() {
  var bg = UI.mgrBg || 'eng', sv = typeof loadSave === 'function' ? loadSave() : null;
  var h = '<div class="top"><div class="brand">Grid to <b>Glory</b></div><div class="meta"><button class="btn sm" data-act="menu">Menu</button></div></div><div class="stack">';
  h += '<div class="card stack"><h2>Manager career</h2><p class="dim" style="margin:0">Run a Formula 1 team. You start as a rookie principal; two teams at the back of the grid want to talk.</p>';
  h += '<input type="text" id="mgr-name" maxlength="36" placeholder="Your name" aria-label="Your name" value="' + esc(UI.mgrName || '') + '"></div>';
  h += '<div class="card stack"><h3>Background</h3>' + Object.keys(MGRBG).map(function (k) { var B = MGRBG[k]; return '<button class="btn wide ' + (bg === k ? 'pri' : '') + '" data-act="mgr-bg" data-v="' + k + '" style="text-align:left"><b>' + B.n + '</b><br><small>' + B.d + '</small></button>'; }).join('') + '</div>';
  h += '<button class="btn pri wide" data-act="mgr-new-go">' + (sv && UI.mgrSure ? 'Start: this replaces your current save' : 'Start') + '</button>';
  return h + '</div>';
}
(function () {
  if (typeof A === 'undefined') return;
  A['mgr-new'] = function () { UI.mgrSure = false; UI.screen = 'mgrnew'; render(); };
  A['mgr-bg'] = function (d) { var el = document.getElementById('mgr-name'); if (el) UI.mgrName = el.value; if (MGRBG[d.v]) UI.mgrBg = d.v; render(); };
  A['mgr-new-go'] = function () {
    var el = document.getElementById('mgr-name'), name = el && el.value.trim(); if (!name || name.length < 2) { toast('Enter your name.'); return; }
    UI.mgrName = name; if (loadSave() && !UI.mgrSure) { UI.mgrSure = true; render(); return; }
    seedRnd(Math.floor(Math.random() * 1e9)); var g = mgrNewCareer(name, UI.mgrBg || 'eng'); if (!g) { toast('Could not start the career.'); return; }
    S = g; UI.mgrSure = false; save(); if (typeof closeModal === 'function') closeModal(); UI.screen = 'hub'; render();
  };
  A['mgr-take'] = function (d) { if (mgrTakeOpen(S, +d.v)) { save(); render(); } };
  A['mgr-wait'] = function () { if (mgrWaitOpen(S)) { save(); render(); } };
  if (typeof render === 'function') { var r1 = render; render = function () { if (UI.screen === 'mgrnew') { applyTheme(); $app.innerHTML = '<div class="app">' + vMgrNew() + '</div>'; return; } return r1.apply(this, arguments); }; }
  if (typeof vMenu === 'function') { var vm0 = vMenu; vMenu = function () { var h = vm0.apply(this, arguments); return h.replace('</div><nav class="mm44-tools"', '<button class="btn mm44-secondary" data-act="mgr-new">Manager career <span>+</span></button></div><nav class="mm44-tools"'); }; }
  /* the opening offers on the manager screen */
  if (typeof vMgr === 'function') { var vg0 = vMgr; vMgr = function () { var h = vg0.apply(this, arguments); var m = S.mgr; if (m && m.open) { var card = '<div class="card stack"><h3>Two teams want to talk</h3><p class="dim" style="margin:0">They sit at the back of the grid and would make way for a new principal. Take one, or wait in the pool for next winter.</p>' + m.open.map(function (id) { var t = S.teams[id]; return '<button class="btn wide" data-act="mgr-take" data-v="' + id + '">' + tagT(t) + ' ' + esc(t.name) + '</button>'; }).join('') + '<button class="btn wide" data-act="mgr-wait">Wait in the pool</button></div>'; h = h.replace('<div class="card"><h3 style="margin-bottom:8px">Constructors</h3>', card + '<div class="card"><h3 style="margin-bottom:8px">Constructors</h3>'); h = h.replace('<button class="btn pri wide" data-act="mgr-race">Next race</button><button class="btn wide" data-act="mgr-ff">Skip to end of season</button>', ''); } return h; }; }
})();
