/* ===== 3.0-d1: the principal's story. A manager edition of the story pack, a legacy record kept apart from the driving
   record (and shown in the Hall of Fame), and a season review in the news each winter. ===== */
var STP = { key: 'gtg-hall-tp-v1', calls: 40 };
/* the season record also counts the team's wins, podiums and a drivers' title won in its car */
if (typeof mgrSeasonRec === 'function') { var stp0 = mgrSeasonRec; mgrSeasonRec = function (S) {
  var r = stp0.apply(this, arguments); try { var t = mgrTeam(S), ds = driverStandings(S);
    if (t) { var mine = S.drivers.filter(function (d) { return d.team === t.id; }); r.w = mine.reduce(function (a, d) { return a + (d.wins || 0); }, 0); r.pd = mine.reduce(function (a, d) { return a + (d.pods || 0); }, 0); r.wdc = !!(ds[0] && ds[0].team === t.id); r.wdcN = r.wdc ? ds[0].name : null; }
  } catch (e) { } return r; }; }
function stpLegacy(S) {
  var m = S.mgr; if (!m) return null; var h = (m.hist || []).filter(function (r) { return r.t != null && r.stage === 'tp'; });
  var teams = []; h.forEach(function (r) { if (teams.indexOf(r.tn) < 0) teams.push(r.tn); });
  var L = { seasons: h.length, teams: teams, wcc: h.filter(function (r) { return r.wcc === 1; }).length, wdc: h.filter(function (r) { return r.wdc; }).length, wins: h.reduce(function (a, r) { return a + (r.w || 0); }, 0), pods: h.reduce(function (a, r) { return a + (r.pd || 0); }, 0), best: h.reduce(function (a, r) { return r.wcc && (!a || r.wcc < a) ? r.wcc : a; }, null) };
  /* a team lifted: the best climb from his first season at a team to his best there */
  var lift = 0; teams.forEach(function (tn) { var at = h.filter(function (r) { return r.tn === tn; }); if (at.length > 1) { var b = at.reduce(function (a, r) { return Math.min(a, r.wcc); }, 99); lift = Math.max(lift, at[0].wcc - b); } }); L.lift = lift;
  L.score = L.wcc * 100 + L.wdc * 40 + L.wins * 3 + L.pods + L.seasons * 2 + L.lift * 8;
  return L;
}
function stpHallRead() { try { var x = JSON.parse(localStorage.getItem(STP.key) || '[]'); return Array.isArray(x) ? x : []; } catch (e) { return []; } }
function stpHallStore(S) {
  var m = S.mgr, L = stpLegacy(S); if (!m || !L || !L.seasons) return false;
  var e = { uid: m.uid, name: m.name, nat: m.nat, bg: m.bg || (m.fresh ? 'biz' : 'drv'), ex: m.fresh ? null : { w: m.w, ti: m.ti }, s: S.season, stage: m.stage, legacy: L };
  var all = stpHallRead().filter(function (x) { return x.uid !== e.uid; }); all.push(e); all.sort(function (a, b) { return b.legacy.score - a.legacy.score; });
  try { localStorage.setItem(STP.key, JSON.stringify(all.slice(0, 50))); } catch (err) { return false; }
  return true;
}
function stpLine(L) { return L.seasons + ' season' + (L.seasons === 1 ? '' : 's') + ' · ' + (L.teams.join(', ') || '-') + ' · ' + L.wcc + ' constructors\' title' + (L.wcc === 1 ? '' : 's') + ' · ' + L.wdc + ' drivers\' title' + (L.wdc === 1 ? '' : 's') + ' · ' + L.wins + ' wins · ' + L.pods + ' podiums' + (L.best ? ' · best P' + L.best : '') + (L.lift ? ' · lifted a team ' + L.lift + ' places' : ''); }
/* ---- the story pack: the principal instead of the driver ---- */
function spManager(S) {
  var m = S.mgr, me = mgrPerson(S), t = mgrTeam(S), L = [], bgN = { eng: 'Engineer', drv: 'Former driver', biz: 'Business' }[m.bg || (m.fresh ? 'biz' : 'drv')];
  L.push('Name: ' + m.name + ' · ' + (m.nat || '') + ' · age ' + (me ? me.age : m.age) + ' · background: ' + bgN + (m.fresh ? '' : ' (' + (m.w || 0) + ' wins, ' + (m.ti || 0) + ' titles as a driver)'));
  L.push('Role: ' + (t ? 'Team principal of ' + t.name : m.stage === 'gap' ? 'A year away from the paddock' : m.stage === 'pool' ? 'Without a team, in the pool of principal candidates' : 'Retired from the paddock') + (m.offer ? ' · an offer from ' + S.teams[m.offer.team].name + ' is on the table' : ''));
  if (me) L.push('Rating as principal ' + leadR('tp', me) + (typeof stfRep === 'function' ? ' · reputation ' + Math.round(stfRep(S, me)) : '') + (me.con && t ? ' · contract until season ' + me.con.end + ', $' + me.con.pay + 'M a year' : ''));
  if (t) {
    var rank = teamStandings(S).indexOf(t) + 1;
    L.push('The board: target P' + t.dev.target + ' in the constructors\' · now P' + rank + ' · owner patience ' + (m.pat != null ? m.pat : '-') + '/100' + (t.fin && Number.isFinite(t.fin.cash) ? ' · cash $' + Math.round(t.fin.cash) + 'M' : '') + (typeof spxSum === 'function' && spxOn(S) ? ' · sponsors $' + Math.round(spxSum(S, t)) + 'M a year' : ''));
    var o = m.off || {}; L.push('The office: upgrades ' + ({ auto: 'on auto', td: 'follow the director' }[o.part] || 'all on ' + o.part) + ' · next year\'s car ' + (o.rs || 'auto') + ' · winter money ' + (o.inv || 'auto') + (o.td ? ' · wants to replace the technical director with ' + o.td.target : ''));
    L.push('Drivers: ' + S.drivers.filter(function (d) { return d.team === t.id; }).map(function (d) { return d.name + ' (' + ovr(d) + ', age ' + d.age + (d.con ? ', to S' + d.con.end : '') + ', ' + d.pts + ' pts)'; }).join(' · '));
  }
  (m.patLog || []).slice(-4).forEach(function (x) { L.push('Board verdict, season ' + x.s + ': P' + x.rank + ' against a target of P' + x.tg + ', patience ' + (x.mv >= 0 ? '+' : '') + x.mv + ' to ' + x.pat); });
  (m.off && m.off.dlog || []).slice(-6).forEach(function (x) { L.push('Driver market, season ' + x.s + ': ' + ({ out: 'released ', renew: 'renewed ', sign: 'signed ' }[x.k] || x.k + ' ') + x.n + (x.y ? ' for ' + x.y + ' year' + (x.y > 1 ? 's' : '') + ' at $' + x.pay + 'M' : '') + (x.fee ? ' (paid off $' + x.fee + 'M)' : '') + (x.ok === false ? ' (did not arrive)' : '')); });
  (m.pwLog || []).filter(function (x) { return x.s === S.season; }).slice(-8).forEach(function (x) { L.push('Pit wall, round ' + x.r + ': ' + x.t); });
  var lg = stpLegacy(S); if (lg && lg.seasons) L.push('Record as principal: ' + stpLine(lg));
  (m.hist || []).forEach(function (r) { L.push('Season ' + r.s + ': ' + (r.t != null ? r.tn + ' P' + r.wcc + ', ' + r.pts + ' pts' + (r.w ? ', ' + r.w + ' wins' : '') + (r.wdc ? ', drivers\' title for ' + r.wdcN : '') : r.stage === 'gap' ? 'a year away' : r.stage === 'owner' ? 'only the owner' : 'without a team') + ' · champion ' + (r.champ || '-') + ' (' + (r.champT || '-') + ')'); });
  return L.join('\n');
}
(function () {
  if (typeof spPlayer === 'function') { var s0 = spPlayer; spPlayer = function (S) { if (typeof mgrOn === 'function' && mgrOn(S)) return spManager(S); return s0.apply(this, arguments); }; }
  if (typeof storyPackText === 'function') { var t0 = storyPackText; storyPackText = function () {
    var x = t0.apply(this, arguments); if (!(typeof mgrOn === 'function' && mgrOn(S))) return x;
    return x.replace('## MY DRIVER', '## ME, THE TEAM PRINCIPAL').replace(/^ {2}Your mastery here:.*\n/gm, '').replace(/^Power units: not recorded for you.*\n/gm, '');
  }; }
  /* pit wall calls kept for the story pack, a line a race */
  if (typeof pwFinish === 'function') { var f0 = pwFinish; pwFinish = function (S, R) {
    var r0 = S.round, lg = R && R.pw ? R.pw.log.slice() : [], name = function (di) { var f = R.cars.filter(function (c) { return c.di === di; })[0]; return f ? f.d.name.split(' ').slice(-1)[0] : '?'; };
    var out = f0.apply(this, arguments);
    try { if (S.mgr && lg.length) { var txt = lg.filter(function (x) { return x.k !== 'mode' || x.key === 'push'; }).slice(0, 12).map(function (x) { return 'lap ' + x.lap + ' ' + (x.k === 'box' ? name(x.di) + ' boxed for ' + x.comp : x.k === 'stay' ? name(x.di) + ' kept out' : x.k === 'mode' ? name(x.di) + ' ' + (['save', 'normal', 'push'][x.v] || 'back to the engineer') : x.k === 'swap' ? name(x.di) + ' let through by ' + name(x.g) : x.k === 'refused' ? name(x.di) + ' refused to let ' + name(x.f) + ' by' : x.k === 'hold' ? 'hold position' : 'let them race'); }).join('; ');
      (S.mgr.pwLog = S.mgr.pwLog || []).push({ s: S.season, r: r0 + 1, t: txt }); S.mgr.pwLog = S.mgr.pwLog.slice(-STP.calls); } } catch (e) { }
    return out;
  }; }
  /* the winter: a season review in the news, and the legacy into the Hall of Fame */
  if (typeof leadMarket === 'function') { var l0 = leadMarket; leadMarket = function (S, N) {
    var t = typeof offMyTeam === 'function' ? offMyTeam(S) : null, rank = t ? teamStandings(S).indexOf(t) + 1 : 0, tg = t ? t.dev.target : 0, w = 0;
    if (t) S.drivers.forEach(function (d) { if (d.team === t.id) w += d.wins || 0; });
    var r = l0.apply(this, arguments);
    try { if (t && S.mgr) { var m = S.mgr, ok = rank <= tg;
      pushNews(S, { k: 'garage', kick: 'REVIEW', t: t.id, s: N, r: 0, head: (rank === 1 ? m.name + ' leads ' + t.name + ' to the constructors\' title' : m.name + '\'s season at ' + t.name + ': P' + rank + (ok ? ', the target met' : ', short of the target')), sub: 'Target P' + tg + '. ' + (w ? w + ' win' + (w === 1 ? '' : 's') + '. ' : '') + 'Owner patience ' + (m.pat != null ? m.pat : '-') + '/100.' }); } } catch (e) { }
    return r;
  }; }
  if (typeof endSeason === 'function') { var e0 = endSeason; endSeason = function (S) { var r = e0.apply(this, arguments); try { if (typeof mgrOn === 'function' && mgrOn(S)) stpHallStore(S); } catch (e) { } return r; }; }
  /* the Hall of Fame: principals beside drivers */
  if (typeof careerHallHTML === 'function') { var h0 = careerHallHTML; careerHallHTML = function () {
    var h = h0.apply(this, arguments), all = stpHallRead(); if (!all.length) return h;
    var card = '<div class="card stack"><h2>Principals</h2>' + all.map(function (e) { return '<details><summary>' + esc(e.name) + ' · ' + e.legacy.wcc + ' constructors\' titles · legacy ' + e.legacy.score + '</summary><p>' + esc(stpLine(e.legacy)) + '</p>' + (e.ex ? '<p class="dim">As a driver: ' + (e.ex.w || 0) + ' wins, ' + (e.ex.ti || 0) + ' titles.</p>' : '') + '</details>'; }).join('') + '</div>';
    return h + card;
  }; }
  /* the record on the manager screen */
  if (typeof vMgr === 'function') { var v0 = vMgr; vMgr = function () { var h = v0.apply(this, arguments); try { var L = stpLegacy(S); if (L && L.seasons) h = h.replace('<div class="card"><h3 style="margin-bottom:8px">Constructors</h3>', '<div class="card stack"><h3>Your record as principal</h3><p style="margin:0">' + esc(stpLine(L)) + '</p><small class="dim">Legacy ' + L.score + '. Kept apart from your driving record; both show in the Hall of Fame.</small></div><div class="card"><h3 style="margin-bottom:8px">Constructors</h3>'); } catch (e) { } return h; }; }
})();
