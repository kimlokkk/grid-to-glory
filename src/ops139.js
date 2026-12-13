'use strict';
/* ===== 2.44.0: staff and operations facilities you build (manager mode, the player's team) =====
   Three buildings next to the car facilities, levels 0 to 3, kept by the team (t.ops). They share the season's facility allowance
   (fblAllow: 40% of the R&D fund) with the wind tunnel, simulator and factory, so every dollar here is one not spent on the car.
     Mentality centre  your drivers' form falls less after a bad race: falls x (1 - OPS.men x level).
     Scouting          the driver market shows the potential of drivers aged 25 or under: a range at level 1, closer at 2, exact
                       at 3; from level 2 the scouts' best young picks are always on the market list.
     Marketing         sponsors pay more: OPS.mkt x level of the sponsors' yearly total over the season, paid race by race.
   A level costs OPS.cost[level] and takes OPS.races[level] races; ordered before round 1 it is ready at once (winter work), and
   a build still running at the end of the season is ready in the winter. No ageing. AI teams have none of this.
   Pure: no rnd(). ===== */
var OPS = { v: 1, cost: [0, 4, 7, 10], races: [0, 3, 5, 7], men: 0.12, mkt: 0.03, sco: [99, 5, 2, 0],
  K: { men: ['Mentality centre', '🧠', 'Form falls less after a bad race'], sco: ['Scouting', '🔭', 'See young drivers\' potential'], mkt: ['Marketing', '📣', 'Sponsors pay more, race by race'] } };
function opsTeam(S) { try { var t = S && S.mode === 'pro' && S.mgr && typeof offMyTeam === 'function' ? offMyTeam(S) : null; return t && t.fin ? t : null; } catch (e) { return null; } }
function opsOf(S, t) {
  if (!t.ops) t.ops = { men: 0, sco: 0, mkt: 0, q: {} };
  var o = t.ops; Object.keys(o.q).forEach(function (k) { if (o.q[k].s < S.season) opsFinish(S, t, k); });   /* finished over the winter */
  return o;
}
function opsLvl(S, t, k) { return t && t.ops ? t.ops[k] || 0 : 0; }
function opsCan(S, t, k) {
  var o = opsOf(S, t), n = o[k] + 1;
  if (!OPS.K[k]) return 'No such building';
  if (o.q[k]) return 'Being built';
  if (n > 3) return 'Top level';
  if (S.round >= seasonRounds(S)) return 'The season is over';
  if (typeof fblAllow === 'function') { var a = fblAllow(S, t); if (a.used + OPS.cost[n] > a.cap + 1e-6) return 'Over this season\'s allowance'; }
  return '';
}
function opsStart(S, k) {
  var t = opsTeam(S); if (!t || opsCan(S, t, k)) return false;
  var o = opsOf(S, t), n = o[k] + 1, c = OPS.cost[n], f = t.fin;
  f.fund -= c; f.cash -= c; if (f.bd && f.bd.s === S.season) f.bd.fac = (f.bd.fac || 0) + c;
  if (typeof fblAllow === 'function') { var a = fblAllow(S, t); a.used = Math.round((a.used + c) * 10) / 10; }
  if (S.round === 0) { o[k] = n; opsNews(S, t, k, true); }
  else o.q[k] = { to: n, left: OPS.races[n], s: S.season };
  return true;
}
function opsFinish(S, t, k) { var o = t.ops, j = o.q[k]; if (!j) return; o[k] = Math.max(o[k], j.to); delete o.q[k]; opsNews(S, t, k, false); }
function opsNews(S, t, k, winter) {
  if (typeof pushNews !== 'function') return;
  pushNews(S, { k: 'garage', kick: 'FACTORY', t: t.id, s: S.season, r: S.round, head: t.name + (winter ? ' finish winter work on their ' : ' open their new ') + OPS.K[k][0].toLowerCase(), sub: 'Level ' + t.ops[k] + ' of 3: ' + OPS.K[k][2].toLowerCase() + '.' });
}
/* every race: count builds down, pay the marketing money */
function opsRace(S) {
  var t = opsTeam(S); if (!t || !t.ops) return; var o = opsOf(S, t);
  Object.keys(o.q).forEach(function (k) { if (--o.q[k].left <= 0) opsFinish(S, t, k); });
  if (o.mkt && typeof spxOn === 'function' && spxOn(S) && t.spxP) { var add = Math.round(spxSum(S, t) * OPS.mkt * o.mkt / seasonRounds(S) * 100) / 100; t.fin.cash += add; t.fin.spxBonus = (t.fin.spxBonus || 0) + add; t.fin.paidSp = (t.fin.paidSp || 0) + add; o.paid = (o.paid && o.paid.s === S.season ? o.paid.v : 0) + add; o.paid = { s: S.season, v: Math.round(o.paid * 100) / 100 }; }
}
/* what the scouts can tell about a driver's potential: null when nothing */
function opsPot(S, d) {
  var t = opsTeam(S), L = t ? opsLvl(S, t, 'sco') : 0; if (!L || !d || d.age > 25 || d.pot == null) return null;
  var w = OPS.sco[L], p = Math.round(d.pot), lo = Math.max(ovr(d), p - w + Math.round(hashS(d.uid + ':sc') * w)), hi = lo + w;
  return w ? { lo: lo, hi: Math.min(99, Math.max(hi, p)), x: false } : { lo: p, hi: p, x: true };
}
function opsPotTxt(r) { return r ? (r.x ? 'POT ' + r.lo : 'POT ' + r.lo + '–' + r.hi) : ''; }
(function () {
  if (typeof finishRace === 'function') { var f0 = finishRace; finishRace = function (S, R) { var out = f0.apply(this, arguments); try { opsRace(S); } catch (e) { } return out; }; }
  /* mentality: a softer fall for the player's drivers */
  if (typeof foAfterRace === 'function') { var a0 = foAfterRace; foAfterRace = function (S, res) {
    var t = opsTeam(S), L = t ? opsLvl(S, t, 'men') : 0, before = {};
    if (L) S.drivers.forEach(function (d) { if (d && d.team === t.id) before[d.uid] = foForm(S, d); });
    var out = a0.apply(this, arguments);
    if (L) S.drivers.forEach(function (d) { if (!d || before[d.uid] == null) return; var fo = foState(S, d), dl = fo.f - before[d.uid]; if (dl < 0) { var back = -dl * OPS.men * L; fo.f = +(fo.f + back).toFixed(2); fo.l = +((fo.l || 0) + back).toFixed(1); } });
    return out;
  }; }
  /* scouting from level 2: the best young prospects are always on the list */
  if (typeof drvMarket === 'function') { var m0 = drvMarket; drvMarket = function (S) {
    var L = m0.apply(this, arguments), t = opsTeam(S); if (!t || opsLvl(S, t, 'sco') < 2 || L.length <= 10) return L;
    var pick = L.filter(function (d) { return d.age <= 23 && d.pot != null; }).sort(function (a, b) { return b.pot - a.pot; }).slice(0, 2).filter(function (d) { return L.indexOf(d) >= 8; });
    pick.forEach(function (d) { L.splice(L.indexOf(d), 1); }); L.splice.apply(L, [8 - pick.length + 2, 0].concat(pick));
    return L;
  }; }
})();

/* ---------- UI: the Staff tab and the market cards ---------- */
function opsCss() {
  return '<style>.ops-g{display:grid;gap:8px}.ops-c{background:linear-gradient(135deg,#1b1340,#3b1d6e);padding:12px;display:grid;grid-template-columns:44px 1fr;gap:4px 12px;align-items:center}' +
    '.ops-c .ic{grid-row:span 2;width:44px;height:44px;border-radius:12px;background:rgba(255,255,255,.1);display:grid;place-items:center;font-size:22px}.ops-c b{color:#fff;font:800 15px/1.1 var(--disp);text-transform:uppercase;letter-spacing:.02em}' +
    '.ops-c .pp{display:flex;gap:4px;margin-left:8px;vertical-align:middle}.ops-c .pp i{display:inline-block;width:18px;height:6px;border-radius:3px;background:rgba(255,255,255,.18)}.ops-c .pp i.on{background:#c6a7ff}.ops-c .pp i.bd{background:repeating-linear-gradient(-45deg,#f5c518 0 3px,#151a33 3px 6px)}' +
    '.ops-c small{font:500 12px/1.35 var(--body);color:rgba(255,255,255,.75)}.ops-c .now{grid-column:1/-1;font:700 11px/1.3 var(--mono);color:#c6a7ff;margin-top:2px}.ops-c .btn{grid-column:1/-1;margin-top:6px;background:rgba(255,255,255,.1);color:#fff;border-color:rgba(255,255,255,.25)}.ops-c .btn.pri{background:var(--hq-y,#f5c518);color:#151a33;border-color:transparent}.ops-c .btn[disabled]{opacity:.5}' +
    '.ops-pot{display:flex;align-items:center;gap:6px;margin:6px 0 2px;padding:5px 8px;border-radius:10px;background:rgba(0,0,0,.28);color:#fff;font:800 10px/1 var(--mono)}.ops-pot .l{letter-spacing:.08em;opacity:.7}.ops-pot .b{flex:1;position:relative;height:6px;border-radius:3px;background:rgba(255,255,255,.15)}' +
    '.ops-pot .b i{position:absolute;top:0;bottom:0;border-radius:3px;background:#c6a7ff;min-width:4px}.ops-pot .b u{position:absolute;top:-2px;width:2px;height:10px;background:#fff;border-radius:1px}.ops-pot b{font:800 11px/1 var(--mono)}' +
    '.ops-pot.pick{background:linear-gradient(90deg,rgba(245,197,24,.28),rgba(0,0,0,.28));box-shadow:inset 0 0 0 1px rgba(245,197,24,.7)}.ops-pot.pick .l{color:#f5c518;opacity:1}.ops-pot.pick .b i{background:#f5c518}</style>';
}
function opsEffect(S, t, k, L) {
  if (!L) return 'Not built';
  if (k === 'men') return 'Form falls ' + Math.round(OPS.men * L * 100) + '% less';
  if (k === 'sco') return L === 3 ? 'Exact potential · best prospects listed' : 'Potential within ' + OPS.sco[L] + (L >= 2 ? ' · best prospects listed' : '');
  var y = typeof spxSum === 'function' && t.spxP ? spxSum(S, t) * OPS.mkt * L : 0;
  return '+' + Math.round(OPS.mkt * L * 100) + '% sponsor money' + (y ? ' (~' + payTxt(y) + ' a season)' : '');
}
function opsCard(S, t) {
  var o = opsOf(S, t), a = typeof fblAllow === 'function' ? fblAllow(S, t) : null;
  return opsCss() + '<div class="hqx-sec">Operations<span>' + (a ? payTxt(Math.max(0, a.cap - a.used)) + ' left to build' : '') + '</span></div><div class="ops-g">' + ['men', 'sco', 'mkt'].map(function (k) {
    var L = o[k], q = o.q[k], n = L + 1, why = opsCan(S, t, k), pp = '';
    for (var i = 1; i <= 3; i++) pp += '<i class="' + (i <= L ? 'on' : q && i === q.to ? 'bd' : '') + '"></i>';
    var btn = q ? '<button class="btn sm" disabled>Building level ' + q.to + ' · ' + q.left + (q.left === 1 ? ' race' : ' races') + ' left</button>' : n > 3 ? '' :
      '<button class="btn sm' + (why ? '' : ' pri') + '" data-act="ops-go" data-v="' + k + '"' + (why ? ' disabled' : '') + '>Build level ' + n + ' · ' + payTxt(OPS.cost[n]) + ' · ' + (S.round === 0 ? 'ready now' : OPS.races[n] + ' races') + (why && why !== 'Over this season\'s allowance' ? '' : why ? ' · over allowance' : '') + '</button>';
    return '<div class="hq3-card ops-c"><span class="ic">' + OPS.K[k][1] + '</span><div><b>' + OPS.K[k][0] + '</b><span class="pp">' + pp + '</span></div><small>' + OPS.K[k][2] + '</small>' +
      '<span class="now">' + esc(opsEffect(S, t, k, L)) + (n <= 3 && !q ? ' → next: ' + esc(opsEffect(S, t, k, n)) : '') + '</span>' + btn + '</div>';
  }).join('') + '</div>';
}
(function () {
  if (typeof A !== 'undefined') A['ops-go'] = function (d) { if (!opsTeam(S)) return; if (opsStart(S, d.v)) { save(); render(); } };
  if (typeof mhqStaff === 'function') { var s0 = mhqStaff; mhqStaff = function (S, t) { var h = s0.apply(this, arguments); try { if (opsTeam(S) === t) { var c = opsCard(S, t), cut = h.indexOf('<div class="hqx-sec">Winter money'); h = cut >= 0 ? h.slice(0, cut) + c + h.slice(cut) : h + c; } } catch (e) { } return h; }; }
  /* the potential on the Drivers tab market cards */
  if (typeof mhqDrv === 'function') { var d0 = mhqDrv; mhqDrv = function (S, t) { var h = d0.apply(this, arguments); try {
    if (opsLvl(S, t, 'sco')) { var mk = drvMarket(S).slice(0, 10), best = null; mk.forEach(function (d) { var r = opsPot(S, d); if (r && (!best || r.hi > best.r.hi)) best = { d: d, r: r }; });
      mk.forEach(function (d) { var r = opsPot(S, d); if (!r) return; var pick = best && best.d === d, x = function (v) { return clamp((v - 60) / 40 * 100, 0, 100).toFixed(0); }, tag = '<div class="ops-pot' + (pick ? ' pick' : '') + '" title="' + (pick ? 'Scout pick: ' : '') + 'potential ' + opsPotTxt(r).slice(4) + '"><span class="l">' + (pick ? '★ POT' : 'POT') + '</span><span class="b"><u style="left:' + x(ovr(d)) + '%"></u><i style="left:' + x(r.lo) + '%;width:' + Math.max(0, x(r.hi) - x(r.lo)) + '%"></i></span><b>' + (r.x ? r.lo : r.lo + '–' + r.hi) + '</b></div>', key = 'data-act="drv-sign" data-v="' + d.uid + '|', i = h.indexOf(key);
        if (i < 0) { key = 'data-act="drv-cancel" data-v="' + d.uid + '"'; i = h.indexOf(key); } if (i < 0) return; var j = h.lastIndexOf('<button', i); h = h.slice(0, j) + tag + h.slice(j); });
      h = opsCss() + h; }
  } catch (e) { } return h; }; }
})();
