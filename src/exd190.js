'use strict';
/* ===== 2.88.0 Former drivers are a few of the bosses, not all of them =====
   Player: "dah jadi trending pulak ex driver jadi tp, sampai orang technical and management takde tempat".
   Measured on the player's save (S27, 4 runs to S39): 7 to 10 of the 10 principals were former drivers, and 5 to 9 of the directors
   by the end. Why: up to 2 former drivers a winter joined each pool, the pool only makes a new career person when it is short, and a
   famous name got up to 20 (old team) + 12 (reputation) rating points when a team chose.
   Now, from the next winter market:
   1. Seats: a team hires a former driver only while fewer than EXD.cap run a team in that job (3 principals, 2 directors). One who is
      truly good (EXD.star on the internal scale) is hired on merit whatever the count. The player never counts and is never held back.
   2. Over the cap nobody is sacked for it: a former driver whose contract ends is re-signed less often (EXD.keep).
   3. At least EXD.pool career people are waiting when the market opens, and no new former driver joins while the pool and the
      grid together already hold the cap + EXD.wait.
   4. Everyone else has a background (race engineer, strategist, team manager, ...): dossier, director market, news, story pack. Words only. */
var EXD = { on: true, cap: { tp: 3, td: 2 }, star: 78, keep: 0.4, pool: 7, wait: 2,
  bg: { tp: ['race engineer', 'head of strategy', 'technical director', 'team manager', 'sporting director', 'commercial director', 'factory manager', 'chief engineer'],
    td: ['aerodynamicist', 'chief designer', 'race engineer', 'engine engineer', 'head of vehicle dynamics', 'simulation engineer'] } };
function exdOn(S) { return !!(EXD.on && S && S.mode === 'pro' && S.lead && !S.worldAI && S.teams && S.teams[0] && !S.teams[0].spec && typeof leadPool === 'function'); }
function exdIs(p) { return !!(p && p.exd && !p.me); }
function exdSeat(t, kind) { return t.dev ? (kind === 'td' ? t.dev.tdp : t.dev.tp) : null; }
/* former drivers in the job now; open = seats being filled, whose old holder no longer counts */
function exdCount(S, kind, open) { return S.teams.filter(function (t) { return !(open && open[t.id]) && exdIs(exdSeat(t, kind)); }).length; }
function exdStar(p, kind) { return leadRating(kind, p.skill) >= EXD.star; }
function exdBg(p, kind) { if (!p || p.exd || p.me) return ''; var L = EXD.bg[kind]; return L ? L[Math.floor(hashS(p.name + '|bg|' + kind) * L.length) % L.length] : ''; }
function exdCap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
/* the candidates a team may look at: every career person, the best former drivers for the seats left under the cap, and the stars */
function exdPool(S, kind, list, open) {
  var free = Math.max(0, EXD.cap[kind] - exdCount(S, kind, open)), ok = [];
  list.filter(function (c) { return exdIs(c.p); }).sort(function (a, b) { return b.p.skill - a.p.skill; }).forEach(function (c) { if (exdStar(c.p, kind)) ok.push(c); else if (free > 0) { free--; ok.push(c); } });
  return list.filter(function (c) { return !exdIs(c.p) || ok.indexOf(c) >= 0; });
}
(function () {
  var names = function (S, extra) { var u = {}; S.teams.forEach(function (t) { ['tp', 'td'].forEach(function (k) { var q = exdSeat(t, k); if (q) u[q.name] = 1; }); }); leadPool(S).tp.concat(leadPool(S).td, extra || []).forEach(function (q) { u[q.name] = 1; }); return u; };
  /* career people are waiting before the market opens */
  if (typeof leadMarket === 'function') { var m0 = leadMarket; leadMarket = function (S, N) {
    if (exdOn(S) && !leadPool(S).fresh) ['tp', 'td'].forEach(function (k) { var P = leadPool(S)[k], u = names(S), n = P.filter(function (q) { return !q.exd && !q.me; }).length; for (; n < EXD.pool; n++) P.push(leadNewPerson(S, k, u, true)); });
    return m0.apply(this, arguments);
  }; }
  if (typeof leadFill === 'function') { var f0 = leadFill; leadFill = function (S, N, kind, pool, open, rankP) {
    if (!exdOn(S) || !EXD.cap[kind]) return f0.apply(this, arguments);
    var vac = Object.keys(open).filter(function (k) { return open[k]; }).length, L = exdPool(S, kind, pool, open); if (!vac) return f0.apply(this, arguments);
    /* never a seat without a choice: the ones held back are replaced by career people */
    if (L.length < pool.length && L.length <= vac) for (var u = names(S, pool.map(function (c) { return c.p; })), n = L.length; n < vac + 3; n++) { var c = { p: leadNewPerson(S, kind, u, true), from: -1 }; pool.push(c); L.push(c); }
    return f0.call(this, S, N, kind, L, open, rankP);
  }; }
  /* a contract that ends while there are too many: re-signed less often */
  if (typeof tpsKeep === 'function') { var k0 = tpsKeep; tpsKeep = function (S, t, p) { var v = k0.apply(this, arguments); return exdOn(S) && exdIs(p) && !exdStar(p, 'tp') && exdCount(S, 'tp') > EXD.cap.tp ? v * EXD.keep : v; }; }
  /* a principal bought away: his old team follows the same rule */
  if (typeof hhMove === 'function') { var h0 = hhMove; hhMove = function (S) {
    var P = exdOn(S) && exdCount(S, 'tp') >= EXD.cap.tp ? leadPool(S) : null, hid = P ? P.tp.filter(function (q) { return exdIs(q) && !exdStar(q, 'tp'); }) : [];
    if (hid.length) P.tp = P.tp.filter(function (q) { return hid.indexOf(q) < 0; });
    try { return h0.apply(this, arguments); } finally { if (hid.length) P.tp = P.tp.concat(hid); }
  }; }
  var full = function (S, kind) { return exdOn(S) && exdCount(S, kind) + leadPool(S)[kind].filter(exdIs).length >= EXD.cap[kind] + EXD.wait; };
  if (typeof exTPJoin === 'function') { var j0 = exTPJoin; exTPJoin = function (S, N) { if (full(S, 'tp')) { if (S.foc && !S.foc.backDone) S.foc.backDone = N; return []; } return j0.apply(this, arguments); }; }
  if (typeof uxExTD === 'function') { var d0 = uxExTD; uxExTD = function (S) { return full(S, 'td') ? [] : d0.apply(this, arguments); }; }
  /* where the others come from */
  if (typeof uxTDChips === 'function') { var c0 = uxTDChips; uxTDChips = function (q) { var c = c0.apply(this, arguments), b = EXD.on ? exdBg(q, 'td') : ''; return b ? c.concat(exdCap(b)) : c; }; }
  if (typeof tpsNewsLine === 'function') { var n0 = tpsNewsLine; tpsNewsLine = function (S, t, p) { var b = exdOn(S) ? exdBg(p, 'tp') : ''; return n0.apply(this, arguments) + (b ? ' Background: ' + b + '.' : ''); }; }
  if (typeof spPerson === 'function') { var s0 = spPerson; spPerson = function (S, p, kind) { var o = s0.apply(this, arguments), b = !exdOn(S) ? '' : exdIs(p) ? 'former F1 driver' : exdBg(p, kind); return b ? o + ' · background: ' + b : o; }; }
  if (typeof leadStaffHTML === 'function') { var l0 = leadStaffHTML; leadStaffHTML = function (r) {
    var h = l0.apply(this, arguments), f = h && exdOn(S) ? leadFind(S, r.k, r.team, r.pid) : null, b = f ? exdBg(f.p, r.k) : ''; if (!b) return h;
    var at = esc(' from ' + natName(f.p.nat) + '. '), i = h.indexOf(at); return i < 0 ? h : h.slice(0, i + at.length) + 'Background: ' + esc(b) + '. ' + h.slice(i + at.length);
  }; }
})();
