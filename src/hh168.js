'use strict';
/* ===== 2.72.0: principals headhunted, the player included =====
   The principal market (lead48) only hired from the free pool: a principal under contract was never approached, however
   well he did. Now, once the winter market is done, at most one bigger team a winter tries to buy out a principal who
   performs elsewhere:
   - the buyer has prestige at least HH.prestige above the target's team;
   - the target has HH.tenure+ seasons at his team, and the team performed last season (top 3, or a place better than the
     season before; for the player: the board target met);
   - he is clearly better than the buyer's own principal: rating + HH.rep x reputation, by HH.margin.
   The biggest buyer with a target goes first, on a hashed chance (HH.chance; HH.me when the target is the player).
   An AI principal moves at once: the buyer pays his team a fee (HH.fee x pay x years left), pays off its own principal
   (LEADP.fireShare), and the team he left hires the best free candidate. The player gets an offer on the HQ tab: take
   it (the same move, a fresh board at the new team) or stay (the board's patience +HH.loyal, the drivers' trust +HH.trust).
   Starting the next race without an answer means staying. A rumour comes HH.rumour races before the end of the season
   when a bigger team already likes what it sees. HH.off restores the old market. */
var HH = { v: 1, off: false, prestige: 1, tenure: 2, margin: 6, rep: 0.3, chance: 0.45, me: 0.7, fee: 0.5, loyal: 10, trust: 3, rumour: 3 };
function hhOn(S) { return !HH.off && !!(S && S.mode === 'pro' && S.lead && S.teams && typeof leadPool === 'function'); }
function hhVal(S, p) { return leadRating('tp', p.skill) + HH.rep * (typeof stfRep === 'function' ? stfRep(S, p) : 0); }
function hhTenure(p, N) { if (p && p.con && !(p.hist && p.hist.length)) return HH.tenure; var h = p && p.hist && p.hist[p.hist.length - 1]; return h && h.e == null ? N - h.s : 0; }   /* no record: there from the start */
function hhMe(S) { return typeof mgrPerson === 'function' && S.mgr ? mgrPerson(S) : null; }
function hhPerf(S, t, p) {
  if (p && p.me && S.mgr) { var pl = (S.mgr.patLog || []).slice(-1)[0]; return !!(pl && pl.rank <= pl.tg); }
  var sh = t.sh || [], a = sh[sh.length - 1], b = sh[sh.length - 2]; if (!a) return false;
  return a.pos <= 3 || !!(b && b.pos - a.pos >= 1);
}
/* the target a buyer would go for this winter, if any */
function hhTarget(S, B, N, perf) {
  var mine = B.dev && B.dev.tp; if (!mine || mine.me) return null; var bv = hhVal(S, mine), best = null, bestV = -1;
  S.teams.forEach(function (X) {
    var p = X.dev && X.dev.tp; if (X === B || !p || !p.con || (p.age || 0) >= LEADP.retire.tp - 1) return;
    if ((B.prestige || 5) < (X.prestige || 5) + HH.prestige || hhTenure(p, N) < HH.tenure) return;
    if (!(perf ? perf(X, p) : hhPerf(S, X, p))) return;
    var v = hhVal(S, p); if (v < bv + HH.margin || v <= bestV) return; best = p; bestV = v;
  });
  return best;
}
function hhTeamOf(S, p) { for (var i = 0; i < S.teams.length; i++) if (S.teams[i].dev && S.teams[i].dev.tp === p) return S.teams[i]; return p && p.team != null ? S.teams[p.team] : null; }
function hhFee(p, N) { return p && p.con ? Math.round(HH.fee * p.con.pay * Math.max(1, p.con.end - N + 1) * 10) / 10 : 0; }
function hhMove(S, B, p, N) {
  var X = hhTeamOf(S, p), pool = leadPool(S), old = B.dev.tp, fee = hhFee(p, N);
  if (B.fin) B.fin.cash -= fee; if (X && X.fin) X.fin.cash += fee;
  if (old && old !== p) { var comp = old.con ? Math.round(LEADP.fireShare * old.con.pay * Math.max(0, old.con.end - N + 1) * 10) / 10 : 0; if (B.fin) B.fin.cash -= comp; leadRelease(S, old, N, false); old.status = 'free'; old.idle = 0; pool.tp.push(old); }
  leadRelease(S, p, N, false); pool.tp = pool.tp.filter(function (q) { return q !== p; });
  p.con = staffCon(S, p.skill, false); p.con.end = N + p.con.len - 1; B.dev.tp = p; leadHire(S, p, B, N, 'tp');
  var alt = null;
  if (X) { alt = pool.tp.filter(function (q) { return q.status !== 'retired' && !q.me; }).sort(function (a, b) { return b.skill - a.skill; })[0] || leadNewPerson(S, 'tp', {}, false);
    pool.tp = pool.tp.filter(function (q) { return q !== alt; }); alt.con = staffCon(S, alt.skill, false); alt.con.end = N + alt.con.len - 1; X.dev.tp = alt; leadHire(S, alt, X, N, 'tp'); }
  (S.lead.hhLog = S.lead.hhLog || []).push({ s: N, n: p.name, f: X ? X.id : -1, t: B.id, fee: fee, alt: alt ? alt.name : '' });
  if (typeof pushNews === 'function') {
    pushNews(S, { k: 'garage', kick: 'PADDOCK', t: B.id, s: N, r: 0, head: B.name + ' prise ' + p.name + ' away from ' + (X ? X.name : 'his team'), sub: 'A buy-out of about $' + fee + 'M.' + (old && old !== p ? ' ' + old.name + ' is paid off and leaves.' : '') });
    if (X && alt) pushNews(S, { k: 'garage', kick: 'GARAGE', t: X.id, s: N, r: 0, head: X.name + ' appoint ' + alt.name + ' as team principal', sub: alt.name + ' replaces ' + p.name + ', who left for ' + B.name + '.' });
  }
  return { fee: fee, alt: alt, old: old };
}
/* the winter: one approach at most, after the market */
function hhWinter(S) {
  if (!hhOn(S) || (S.round || 0) !== 0 || leagueOf(S) !== 'f1') return; var N = S.season;
  if (!S.lead.hh) S.lead.hh = {}; if (S.lead.hh[N]) return; S.lead.hh[N] = 1;
  var me = hhMe(S), buyers = S.teams.slice().sort(function (a, b) { return (b.prestige || 5) - (a.prestige || 5) || teamStandings(S).indexOf(a) - teamStandings(S).indexOf(b); });
  for (var i = 0; i < buyers.length; i++) {
    var B = buyers[i], p = hhTarget(S, B, N); if (!p) continue;
    if (p === me) { if (!S.mgr || S.mgr.offer || S.mgr.stage !== 'tp' || hashS(N + '|hh|me|' + B.id) >= HH.me) continue;
      var X0 = hhTeamOf(S, p); S.mgr.hh = { b: B.id, s: N, from: X0 ? X0.id : null, fee: hhFee(p, N) };
      pushNews(S, { k: 'garage', kick: 'PADDOCK', t: B.id, s: N, r: 0, head: B.name + ' want ' + S.mgr.name + ' as team principal', sub: 'They would buy you out of your ' + (X0 ? X0.name : '') + ' contract (about $' + S.mgr.hh.fee + 'M). The answer is yours, before the first race.' });
      return; }
    if (hashS(N + '|hh|' + B.id + '|' + p.name) >= HH.chance) continue;
    hhMove(S, B, p, N); return;
  }
}
function hhTake(S) {
  var m = S.mgr, o = m && m.hh, me = hhMe(S); if (!o || !me) return false; var B = S.teams[o.b], X = hhTeamOf(S, me), N = S.season; if (!B || !X) { m.hh = null; return false; }
  hhMove(S, B, me, N); m.hh = null;
  m.log.push({ s: N, k: 'in', t: B.id }); m.pat = null; m.bd = null; if (typeof brdState === 'function') brdState(S);
  delete m.prt; if (m.fbl) { m.fbl.q = {}; m.fbl.team = null; m.fbl.a = null; } if (m.off) { m.off.td = null; m.off.drv = null; } m.stage = 'tp';
  if (typeof mgrGhost === 'function') mgrGhost(S);
  pushNews(S, { k: 'garage', kick: 'GARAGE', t: B.id, s: N, r: 0, head: m.name + ' takes over at ' + B.name, sub: 'The buy-out from ' + X.name + ' is done. A new board, new drivers, new expectations.' });
  return true;
}
function hhStay(S, auto) {
  var m = S.mgr, o = m && m.hh; if (!o) return false; var B = S.teams[o.b], t = typeof offMyTeam === 'function' ? offMyTeam(S) : null; m.hh = null;
  if (typeof brdState === 'function') { brdState(S); m.pat = clamp(m.pat + HH.loyal, 0, 100); }
  if (t && typeof moodAdd === 'function' && typeof mwMine === 'function') mwMine(S, t).forEach(function (d) { moodAdd(S, d, HH.trust, 'stay', 'you turned down ' + (B ? B.name : 'a bigger team') + ' to stay'); });
  pushNews(S, { k: 'garage', kick: 'PADDOCK', t: t ? t.id : null, s: S.season, r: 0, head: m.name + ' stays at ' + (t ? t.name : 'the team'), sub: (auto ? 'No answer before the first race: ' : '') + 'the offer from ' + (B ? B.name : 'a bigger team') + ' is turned down. The board likes the loyalty.' });
  return true;
}
/* late in the season: a rumour when a bigger team already likes what it sees */
function hhRumour(S) {
  var me = hhMe(S), t = typeof offMyTeam === 'function' ? offMyTeam(S) : null; if (!hhOn(S) || !me || !t || S.round !== seasonRounds(S) - HH.rumour) return;
  var N = S.season + 1, st = S.lead.hhR = S.lead.hhR || {}; if (st[S.season]) return;
  var perf = function (X, p) { return p === me ? teamStandings(S).indexOf(t) + 1 <= (t.dev.target || 10) : hhPerf(S, X, p); };
  var B = S.teams.slice().sort(function (a, b) { return (b.prestige || 5) - (a.prestige || 5); }).filter(function (b) { return hhTarget(S, b, N, perf) === me; })[0];
  if (!B) return; st[S.season] = 1;
  pushNews(S, { k: 'garage', kick: 'RUMOUR', t: B.id, head: B.name + ' keep an eye on ' + S.mgr.name, sub: 'The paddock says ' + B.name + ' like the job you do at ' + t.name + '. Finish the season well and they may call in the winter.' });
}
function hhCard(S) {
  var o = S.mgr && S.mgr.hh; if (!o) return ''; var B = S.teams[o.b], t = typeof offMyTeam === 'function' ? offMyTeam(S) : null; if (!B) return '';
  var pr = function (x) { return (Math.round((x.prestige || 5) * 10) / 10).toFixed(1); }, rk = function (x) { return typeof teamPaceRank === 'function' ? '#' + teamPaceRank(S, x.id) : ''; }, sh = (B.sh || []).slice(-1)[0];
  return '<style>.hh{border-radius:18px;padding:16px;color:#fff;background:linear-gradient(135deg,' + (B.color || '#333') + ',#10142a);display:grid;gap:10px;margin-bottom:12px}.hh small{font:800 10.5px/1 var(--mono);letter-spacing:.1em;opacity:.8}.hh h3{margin:0;color:#fff;font:900 italic 20px/1.1 var(--display,var(--body));text-transform:uppercase}.hh p{margin:0;font-size:13px;line-height:1.45;opacity:.9}.hh-g{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.hh-g div{background:rgba(0,0,0,.25);border-radius:10px;padding:8px}.hh-g b{display:block;font:900 16px/1 var(--mono)}.hh-g em{font-style:normal;font-size:10.5px;opacity:.75}.hh-b{display:grid;grid-template-columns:1fr 1fr;gap:8px}.hh-b .btn{min-width:0}</style>' +
    '<div class="hh"><small>AN OFFER · S' + S.season + '</small><h3>' + esc(B.name) + ' want you</h3><p>They would buy you out of your ' + (t ? esc(t.name) : '') + ' contract (about $' + o.fee + 'M, their money). Take it and you start again with their board, drivers and car. Stay and your board and drivers will remember it.</p>' +
    '<div class="hh-g"><div><b>' + pr(B) + '</b><em>Prestige' + (t ? ' (you ' + pr(t) + ')' : '') + '</em></div><div><b>' + rk(B) + '</b><em>Car' + (t ? ' (you ' + rk(t) + ')' : '') + '</em></div><div><b>' + (sh ? 'P' + sh.pos : '–') + '</b><em>Last season</em></div></div>' +
    '<div class="hh-b"><button class="btn pri" data-act="hh-take">Take the job</button><button class="btn" data-act="hh-stay">Stay at ' + (t ? esc(t.short || t.name) : 'home') + '</button></div></div>';
}
(function () {
  if (typeof startNewSeason === 'function') { var s0 = startNewSeason; startNewSeason = function (S) { var r = s0.apply(this, arguments); try { if (r !== false && S && S.mode === 'pro') hhWinter(S); } catch (e) { } return r; }; }
  if (typeof finishRace === 'function') { var f0 = finishRace; finishRace = function (S) { try { if (S && S.mgr && S.mgr.hh) hhStay(S, true); } catch (e) { } var r = f0.apply(this, arguments); try { if (S && S.mgr) hhRumour(S); } catch (e) { } return r; }; }
  if (typeof mhqHQ === 'function') { var h0 = mhqHQ; mhqHQ = function (S, t) { var h = h0.apply(this, arguments); try { var c = hhCard(S); if (c) h = c + h; } catch (e) { } return h; }; }
  if (typeof A !== 'undefined') {
    A['hh-take'] = function () { if (hhTake(S)) { save(); UI.mtab = 'hq'; render(); if (typeof toast === 'function') toast('New job: ' + (offMyTeam(S) || {}).name); } };
    A['hh-stay'] = function () { if (hhStay(S, false)) { save(); render(); } };
  }
})();
