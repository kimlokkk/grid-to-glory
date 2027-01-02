'use strict';
/* ===== 3.18 (own240.js): only the owner: somebody else is the principal of your team. The pages are own241.js =====
   S.mgr.own.tp = { n: name, s: first season, pay, gm: goal mode, goal: this season's place, miss: goals missed in a row, rs: results } and S.mgr.own.me
   = you as a person, kept out of the team and out of the market. S.mgr.stage is 'owner'. mgrTeam() and offMyTeam() say null then, so everything you
   used to decide (tyres, parts, drivers, contracts, factory, sponsors, academy) is done by the same code that runs every other team, with this
   principal's rating and style (tps111.js). What stays yours: the bank, the money for the car, the most the drivers may cost (o.dcap), the goal,
   the decisions, shares and projects.
   Hire      after the last race. If you are the principal now, you still do this winter; they start with the new season (o.next).
   Goal      the place the game expects from the team (t.dev.target), two places easier or two harder. Reached: their pay goes up by OWN4.rise.
             Missed twice in a row: they go for free. Else the end of it costs one season of pay, from the team's bank.
   Factory   a team builds only as high as its name asks (fac3Target), and its engineers follow its name too. The owner may pay for more: o.fm, every
             winter. Half goes into the building (FAC3.partCost a level, always the lowest part), half to the engineers (dev.staff, OWN4.eng a
             million above what the name brings, 1.2 at most); what one cannot use goes to the other. Paid over the season with factory and travel (o.fy).
             Measured over nine seasons: money for the car alone moves nothing (everybody spends $40-85M on it), both together lift a team.
   Nobody takes them away and they do not leave by themselves, but at LEADP.retire they may stop; then the market sends somebody.
   A driver from your kart club is OWN4.kid points better in their eyes: you ask them to look there first. */
var OWN4 = { v: 1, rise: 0.1, goals: [2, 0, -2], gn: ['Easy', 'Normal', 'Hard'], dmin: 10, dmax: 70, step: 5, fmax: 60, top: 60, eng: 0.008, kid: 5, view: 0, no: { star: 1, film: 1, cheap: 1 } };
function own4(S) { var o = ownb(S); return o && o.tp && o.me && ownbTeam(S) ? o : null; }
function own4P(S) { var o = own4(S); return o ? S.teams[o.t].dev.tp : null; }
function own4Pay(p) { return Math.round(staffPay(p.skill) * 10) / 10; }
function own4Goal(S, t, gm) { return clamp(t.dev.target + OWN4.goals[gm], 1, S.teams.length); }
/* three people: the best one, the one with the most to come, and one in the middle who costs less */
function own4List(S) {
  var o = ownb(S); if (!o || !ownbTeam(S) || !ownbOver(S) || o.next) return []; var L = leadPool(S).tp.filter(function (q) { return !q.me && q.status !== 'retired' && q.age < LEADP.retire.tp - 2 && q.fired !== S.season; }).sort(function (a, b) { return b.skill - a.skill; }), out = L.splice(0, 1);
  if (L.length) { var y = L.slice().sort(function (a, b) { return ((b.pot || 0) - b.age) - ((a.pot || 0) - a.age); })[0]; out.push(y); L = L.filter(function (q) { return q !== y; }); } if (L.length) out.push(L[Math.floor(L.length / 2)]); return out;
}
function own4Put(S, p, N) { var o = ownb(S), t = S.teams[o.t]; p.con = { len: 50, end: N + 50, pay: own4Pay(p), own4: 1 }; p.status = 'employed'; p.idle = 0; t.dev.tp = p; leadHire(S, p, t, N, 'tp'); o.tp = { n: p.name, s: N, pay: p.con.pay, gm: 1, miss: 0, rs: [] }; o.fm = o.fm || 0; if (o.dcap == null) o.dcap = clamp(Math.ceil((teamPayroll(S, t).dr + 5) / OWN4.step) * OWN4.step, 20, OWN4.dmax); }
function own4Fee(S) { var o = own4(S); return o ? o.tp.miss >= 2 ? 0 : o.tp.pay : 0; }
function own4PayFee(S, v) { var o = ownb(S); if (!v) return; o.bank -= v; if (o.y) o.y.fx = (o.y.fx || 0) - v; ownbCheck(S); }
function own4Free(S, p) { var o = ownb(S), t = S.teams[o.t]; leadRelease(S, p, S.season + 1, true); p.status = 'free'; p.fired = S.season; leadPool(S).tp.push(p); if (t.dev.tp === p) t.dev.tp = null; }
/* hire somebody: now if they follow another one, else with the new season */
function own4Hire(S, pid) {
  var o = ownb(S), p = own4List(S).filter(function (q) { return q.pid === pid; })[0], pool = leadPool(S); if (!p) return false; var t = S.teams[o.t], fee = own4Fee(S);
  if (own4(S)) { if (o.bank < fee) return false; var old = own4P(S); own4PayFee(S, fee); own4Free(S, old); pool.tp = pool.tp.filter(function (q) { return q !== p; }); own4Put(S, p, S.season + 1); o.tp.done = S.season; own4News(S, t, p, old, S.season); return true; }
  pool.tp = pool.tp.filter(function (q) { return q !== p; }); p.status = 'hired'; o.next = p; return true;
}
function own4Undo(S) { var o = ownb(S), p = o && o.next; if (!p || !ownbOver(S)) return false; p.status = 'free'; p.idle = 0; leadPool(S).tp.push(p); delete o.next; return true; }
function own4News(S, t, p, old, N, r) { pushNews(S, { k: 'garage', kick: 'GARAGE', t: t.id, s: N, r: r, head: p.name + ' is the new team principal of ' + t.name, sub: old ? old.name + ' has to go. The owner wants somebody else.' : S.mgr.name + ' gives up the pit wall and stays the owner.' }); }
/* round 0: you step back */
function own4Start(S) {
  var m = S.mgr, o = ownb(S), p = o && o.next, t = ownbTeam(S), me = t && mgrPerson(S); if (!p) return; delete o.next; if (!t || !me || t.dev.tp !== me) { p.status = 'free'; leadPool(S).tp.push(p); return; }
  leadRelease(S, me, S.season, false); me.status = 'owner'; me.con = null; t.dev.tp = null; o.me = me; own4Put(S, p, S.season); m.stage = 'owner'; ownbFresh(S); m.log.push({ s: S.season, k: 'owner', t: t.id }); mgrGhost(S); own4News(S, t, p, null, S.season, 0);
}
/* your person leaves the owner's chair: to the pit wall of the team (back), or to the list of principals */
function own4Out(S, back) {
  var m = S.mgr, o = ownb(S), me = o && o.me, t = o && S.teams[o.t]; if (!me) return null; delete o.me; delete o.tp; me.status = 'free'; me.idle = 0;
  if (!back) { leadPool(S).tp.push(me); m.stage = 'pool'; m.since = S.season; return me; }
  ownbCon(S, me); t.dev.tp = me; leadHire(S, me, t, S.season + 1, 'tp'); m.stage = 'tp'; ownbFresh(S); m.log.push({ s: S.season, k: 'in', t: t.id }); if (typeof tprSync === 'function') tprSync(S); mgrGhost(S); return me;
}
function own4Back(S) {   /* you do it yourself again, from this winter on */
  var o = own4(S), fee = own4Fee(S), t = o && S.teams[o.t]; if (!o || !ownbOver(S) || o.bank < fee) return false; var p = own4P(S); own4PayFee(S, fee); own4Free(S, p); own4Out(S, 1);
  pushNews(S, { k: 'garage', kick: 'GARAGE', t: t.id, head: S.mgr.name + ' is back on the pit wall of ' + t.name, sub: p.name + ' has to go. Owner and team principal in one again.' }); return true;
}
function own4Keep(S) { var o = own4(S); if (!o || !ownbOver(S)) return false; o.tp.done = S.season; return true; }
function own4Mode(S, gm) { var o = own4(S); if (!o || !OWN4.gn[gm] || !ownbOver(S) && S.round > 0) return false; o.tp.gm = gm; if (!ownbOver(S)) o.tp.goal = own4Goal(S, S.teams[o.t], gm); return true; }
function own4Cap(S, d) { var o = own4(S), v = o ? o.dcap + d : 0; if (!o || v < OWN4.dmin || v > OWN4.dmax) return false; o.dcap = v; return true; }
function own4Fm(S, d) { var o = own4(S), v = o ? (o.fm || 0) + d : -1; if (!o || v < 0 || v > OWN4.fmax) return false; o.fm = v; return true; }
function own4Fac(S) {   /* round 0: the owner's money for the factory and its people */
  var o = own4(S), t = S.teams[o.t], p = facParts(t), K = ['wt', 'sim', 'fab'], m = o.fm || 0, a = t.fac.lvl, used = 0, st0 = t.dev.staff || 1, base = Math.max(0.8, 0.86 + 0.028 * (t.prestige || 5));
  var build = function (left) { var u = 0; while (left - u > 0.01) { var k = K.slice().sort(function (x, y) { return p[x] - p[y]; })[0], st = Math.min(0.05, (left - u) / FAC3.partCost, 5 - p[k]); if (st <= 1e-6) break; p[k] += st; u += st * FAC3.partCost; } return u; };
  var b = build(m / 2), e = Math.min(m - b, Math.max(0, (1.2 - base) / OWN4.eng)); used = b + e; if (m - used > 0.01) used += build(m - used);
  if (e > 0) t.dev.staff = clamp(Math.max(st0, base + e * OWN4.eng), 0.8, 1.2);
  t.fac.p = p; t.fac.lvl = (p.wt + p.sim + p.fab) / 3; o.fy = ownbR(used); if (used > 0.5) pushNews(S, { k: 'garage', kick: 'FACTORY', t: t.id, s: S.season, r: 0, head: t.name + ' builds: factory level ' + t.fac.lvl.toFixed(1) + ', engineers ' + p3StaffV(t), sub: 'It was level ' + a.toFixed(1) + '. The owner pays $' + o.fy + 'M for it this season.' });
}
/* after the last race: the goal */
function own4Judge(S) {
  var o = own4(S), q = o && o.tp; if (!q || !ownbOver(S) || q.js === S.season) return; q.js = S.season; var pos = teamStandings(S).indexOf(S.teams[o.t]) + 1, ok = q.goal == null || pos <= q.goal; q.miss = ok ? 0 : q.miss + 1; q.rs.push({ s: S.season, pos: pos, goal: q.goal, ok: ok }); if (q.rs.length > 12) q.rs.shift();
  q.rise = ok && q.goal != null ? Math.round(q.pay * OWN4.rise * 10) / 10 : 0;
}
function own4Winter(S) {   /* round 0, before the season's sums */
  var o = own4(S), t = o && S.teams[o.t], p = t && t.dev.tp; if (!o) return; if (!p) { p = leadPool(S).tp.filter(function (q) { return !q.me; })[0] || leadNewPerson(S, 'tp', {}, false); leadPool(S).tp = leadPool(S).tp.filter(function (q) { return q !== p; }); }
  if (p.name !== o.tp.n) { var old = o.tp.n; own4Put(S, p, S.season); o.tp.from = old; } else if (o.tp.rise) { o.tp.pay = Math.round((o.tp.pay + o.tp.rise) * 10) / 10; p.con = Object.assign({}, p.con, { pay: o.tp.pay, end: S.season + 50 }); }
  own4Fac(S); o.tp.rise = 0; o.tp.goal = own4Goal(S, t, o.tp.gm); S.mgr.stage = 'owner';
}
/* the story pack */
function own4Pack(S) {
  var o = ownb(S), t = ownbTeam(S), q = own4(S), p = own4P(S), L = []; if (!t) return ''; var D = S.drivers.filter(function (d) { return d.team === t.id; });
  L.push('I own ' + t.name + ' since S' + o.s + ', ' + own3Me(S) + '% of it' + (q ? '. ' + p.name + ' is the team principal since S' + q.tp.s + ', chosen by me: tyres, drivers and the car are their work. I give the money and the goal.' : '. I am also the team principal.')); L.push('In the team\'s bank: ' + ownbM(o.bank) + (o.loan ? ', a loan of ' + ownbM(o.loan) : '') + '.');
  if (q) { L.push('My goal for them' + (q.tp.goal ? ' this season: ' + p3Ord(q.tp.goal) + ' place or better' : '') + '. Pay $' + q.tp.pay + 'M a season.'); q.tp.rs.forEach(function (x) { L.push('- S' + x.s + ': ' + p3Ord(x.pos) + (x.goal ? ', I asked for ' + p3Ord(x.goal) : '')); }); L.push('Drivers: ' + D.map(function (d) { return d.name + ' (' + ovr(d) + ', age ' + d.age + ', ' + d.pts + ' points' + (d.krt ? ', from my kart club' : '') + ')'; }).join(', ') + '.'); }
  return L.join('\n');
}
(function () {
  if (typeof ownbTeam !== 'function' || typeof leadMarket !== 'function') return;
  var mp0 = mgrPerson; mgrPerson = function (S) { var o = S && S.mgr && S.mgr.own; return o && o.me ? o.me : mp0.apply(this, arguments); };
  /* only while a page is drawn: the season and the kart club know which team is yours */
  var mt0 = offMyTeam; offMyTeam = function (S) { return OWN4.view && own4(S) ? ownbTeam(S) : mt0.apply(this, arguments); };
  /* the driver money is the owner's limit; when nobody fits, the cheapest */
  var mine = function (g, t) { var o = own4(g); return o && g.teams[o.t] === t ? o : null; };
  var db0 = leadDriverBudget; leadDriverBudget = function (g, t) { var o = mine(g, t); return o ? o.dcap : db0.apply(this, arguments); };
  var pa0 = leadPickAffordable; leadPickAffordable = function (g, t, pool) { var d = pa0.apply(this, arguments); if (d || !mine(g, t) || !pool.length) return d; var b = 0, c = function (x) { return payFor(ovr(x), 0.75); }; pool.forEach(function (x, i) { if (c(x) < c(pool[b])) b = i; }); return pool.splice(b, 1)[0]; };
  var ey0 = leadEye; leadEye = function (g, t, d) { var v = ey0.apply(this, arguments); return d && d.krt && mine(g, t) ? v + OWN4.kid : v; };
  /* nobody buys them away, and your team does not buy somebody else's */
  var ht0 = hhTarget; hhTarget = function (S, B) { var o = own4(S), p = o && own4P(S), c = p && p.con; if (!o) return ht0.apply(this, arguments); if (B === S.teams[o.t]) return null; p.con = null; try { return ht0.apply(this, arguments); } finally { p.con = c; } };
  /* questions about the mood of a driver need a principal who talks to them; the race school needs your own academy */
  Object.keys(OWN4.no).forEach(function (k) { var c0 = OWN3_Q[k].can; OWN3_Q[k].can = function (S) { return own4(S) ? null : c0.apply(this, arguments); }; });
  var pj0 = own3PjCan; own3PjCan = function (S, k) { return k === 'sch' && own4(S) && !(own3(S).pj && own3(S).pj.k === 'sch') ? 'Only as principal' : pj0.apply(this, arguments); };
  var fr0 = finishRace; finishRace = function (S) { var r = fr0.apply(this, arguments); if (S && S.mgr && S.mgr.own) own4Judge(S); return r; };
  var tt0 = typeof mgrStageText === 'function' && mgrStageText; if (tt0) mgrStageText = function (S) { return own4(S) ? 'Owner of ' + ownbTeam(S).name : tt0.apply(this, arguments); };
  if (typeof storyPackText === 'function') { var t0 = storyPackText; storyPackText = function (scope) {
    var t = t0.apply(this, arguments), x = ''; if (scope === 'hof' || typeof mgrOn !== 'function' || !mgrOn(S) || !ownb(S)) return t; try { x = own4Pack(S); } catch (e) { p3Fail('owner pack', e); } if (!x) return t;
    if (own4(S)) t = t.replace('## ME, THE TEAM PRINCIPAL', '## ME, THE OWNER').replace('Role: Retired from the paddock', 'Role: Owner of ' + ownbTeam(S).name + ', not the team principal').replace(/\n## THE WAIT\n[\s\S]*?(?=\n## )/, '\n');
    var at = t.indexOf(scope === 'review' ? '## HEADLINES' : '## NEWS'), c = '## MY TEAM, I AM THE OWNER\n' + x + '\n\n'; return at >= 0 ? t.slice(0, at) + c + t.slice(at) : t + '\n' + c;
  }; }
})();
