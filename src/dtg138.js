'use strict';
/* ===== 2.43.0: driver race targets and bonuses (manager mode, the player's team) =====
   Target     every race each of your drivers gets a finishing target: P(K) or better, K = the place the car and his skill
              should give (evaluationExpected, the same number form is judged on), fixed the first time it is asked for.
   Bonus      you set one level for the team: Off, Standard (DTG.k.std x his yearly pay per target met, at least DTG.min) or Big (DTG.k.big).
              Paid at once from the team's cash, so it comes out of the R&D money.
   Paid hit   form goes up on top of the normal move (DTG.form, smaller near the top), and he grows loyal (DTG.loy per hit),
              which counts in his renewal talks. Half of the loyalty carries into the next season. No bonus, no extra.
   Pure: no rnd(), so races and tests do not move. AI teams are untouched. ===== */
var DTG = { v: 1, k: { off: 0, std: 0.015, big: 0.03 }, min: { off: 0, std: 0.1, big: 0.2 }, form: { off: 0, std: 1.5, big: 3 }, loy: { off: 0, std: 0.5, big: 1 }, loyMax: 12, carry: 0.5 };
function dtgTeam(S) { try { return S && S.mode === 'pro' && S.mgr && typeof offMyTeam === 'function' ? offMyTeam(S) : null; } catch (e) { return null; } }
function dtgState(S) {
  var m = S.mgr, o = m.dtg;
  if (!o || o.s !== S.season) {
    var prev = {}; if (o && o.loy) Object.keys(o.loy).forEach(function (u) { var v = +(o.loy[u] * DTG.carry).toFixed(1); if (v >= 0.5) prev[u] = v; });
    m.dtg = o = { s: S.season, lvl: (o && o.lvl) || 'std', t: null, log: [], loy: prev };
  }
  return o;
}
function dtgPay(S, d) { var c = typeof conOf === 'function' ? conOf(S, d) : d.con; return c && c.pay > 0 ? c.pay : 0; }
function dtgValue(S, d, lvl) { lvl = lvl || 'std'; return DTG.k[lvl] ? Math.round(Math.max(DTG.min[lvl], dtgPay(S, d) * DTG.k[lvl]) * 100) / 100 : 0; }
function dtgTxt(v) { return v < 1 ? '$' + Math.round(v * 1000) + 'k' : payTxt(v); }
/* the targets for this round, fixed the first time */
function dtgTargets(S, t) {
  var st = dtgState(S); if (st.t && st.t.r === S.round) return st.t.m;
  var ci = S.cal && S.cal[S.round], m = {}; if (ci == null) return m;
  S.drivers.forEach(function (d) { if (d && d.team === t.id && d !== S.drivers[-1]) m[d.uid] = Math.max(1, Math.round(evaluationExpected(S, ci, d).expected)); });
  st.t = { r: S.round, m: m };
  return m;
}
function dtgTally(S, uid) { var st = dtgState(S), h = 0, n = 0, v = 0; st.log.forEach(function (x) { if (x.u === uid) { n++; if (x.ok) { h++; v += x.v; } } }); return { h: h, n: n, v: Math.round(v * 10) / 10 }; }
/* before the race is filed: judge each of your drivers against his target, pay the bonus */
function dtgJudge(S, R) {
  var t = dtgTeam(S); if (!t || !R || !R.cls) return null;
  var st = dtgState(S), K = dtgTargets(S, t), out = [];
  R.cls.forEach(function (x) {
    var d = (x.car || x).d; if (!d || d.team !== t.id || K[d.uid] == null) return;
    var ok = !x.dnf && x.pos <= K[d.uid], v = ok ? dtgValue(S, d, st.lvl) : 0;
    if (v > 0 && t.fin) { t.fin.cash -= v; t.fin.spent = (t.fin.spent || 0) + v; }
    if (ok && DTG.loy[st.lvl]) st.loy[d.uid] = Math.min(DTG.loyMax, (st.loy[d.uid] || 0) + DTG.loy[st.lvl]);
    st.log.push({ r: S.round, u: d.uid, n: d.name, K: K[d.uid], p: x.dnf ? 0 : x.pos, ok: ok ? 1 : 0, v: v, l: st.lvl });
    if (ok && DTG.form[st.lvl]) out.push(d);
  });
  return out;
}
/* after form has moved: the paid driver's lift */
function dtgLift(S, L) {
  if (!L || !L.length || typeof focOn !== 'function' || !focOn(S)) return;
  var lvl = dtgState(S).lvl;
  L.forEach(function (d) { var fo = foState(S, d), g = DTG.form[lvl] * Math.sqrt(clamp((100 - fo.f) / 50, 0, 2)); fo.f = +clamp(fo.f + g, 0, 100).toFixed(2); fo.l = +((fo.l || 0) + g).toFixed(1); });
}
function dtgLoyal(S, uid) { var t = dtgTeam(S); return t ? Math.round(dtgState(S).loy[uid] || 0) : 0; }
(function () {
  if (typeof finishRace === 'function') { var f0 = finishRace; finishRace = function (S, R) { var L = null; try { L = dtgJudge(S, R); } catch (e) { } var out = f0.apply(this, arguments); try { dtgLift(S, L); } catch (e) { } return out; }; }
  /* loyalty counts in renewal talks with your own driver */
  if (typeof drvAnswer === 'function') { var a0 = drvAnswer; drvAnswer = function (S, t, d, kind) {
    var r = a0.apply(this, arguments);
    try { var me = dtgTeam(S), L = kind === 'renew' && me && me.id === t.id ? dtgLoyal(S, d.uid) : 0;
      if (L) { r.app += L; r.loy = L; if (!r.yes && !/age/.test(r.why || '') && r.app >= r.dem) { r.yes = true; r.why = null; } } } catch (e) { }
    return r;
  }; }
})();

/* ---------- UI ---------- */
function dtgCss() {
  return '<style>.dtg-row{display:grid;grid-template-columns:1fr 1fr;gap:8px}.dtg-t{background:linear-gradient(135deg,#10131c,#252b3d);padding:10px 12px;display:grid;grid-template-columns:auto 1fr;gap:2px 10px;align-items:center}' +
    '.dtg-t .k{grid-row:span 3;font:900 30px/1 var(--disp);font-style:italic;color:#ffd84a;text-shadow:0 2px 0 rgba(0,0,0,.4)}.dtg-t .k small{font-size:13px;color:#ffd84a;opacity:.75}.dtg-t b{font:800 14px/1.1 var(--disp);text-transform:uppercase;letter-spacing:.02em}' +
    '.dtg-t em{font:700 11px/1.2 var(--mono);font-style:normal;color:#9ff0b4}.dtg-t em.off{color:rgba(255,255,255,.5)}.dtg-t .h{font:600 11px/1.2 var(--body);color:rgba(255,255,255,.65)}.dtg-t .dots{display:flex;gap:3px;margin-top:3px}.dtg-t .dots i{width:7px;height:7px;border-radius:50%;background:rgba(255,255,255,.18)}.dtg-t .dots i.y{background:#3ddc84}.dtg-t .dots i.n{background:#e10600}' +
    '.dtg-bn .stf-seg{grid-template-columns:repeat(3,1fr)}.dtg-bn{background:linear-gradient(135deg,#3a2a00,#8a6100);padding:12px}.dtg-bn p{margin:6px 0 0;font:500 12px/1.35 var(--body);color:rgba(255,255,255,.82)}.dtg-bn .stf-seg{margin-top:8px}.dtg-bn .rw{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}.dtg-bn .rw span{background:rgba(0,0,0,.28);border-radius:999px;padding:4px 10px;font:700 11px/1.2 var(--mono)}' +
    '.dtg-res{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.dtg-res span{flex:1 1 150px;border-radius:10px;padding:8px 10px;background:#13351f;color:#fff;font:700 12px/1.3 var(--body)}.dtg-res span.miss{background:#3a1416}.dtg-res span i{font-style:normal;float:right;font-family:var(--mono)}' +
    '</style>';
}
function dtgLast(name) { var s = String(name || ''); return s.slice(s.lastIndexOf(' ') + 1); }
function dtgDots(S, uid) { var L = dtgState(S).log.filter(function (x) { return x.u === uid; }).slice(-8); return '<span class="dots">' + L.map(function (x) { return '<i class="' + (x.ok ? 'y' : 'n') + '"></i>'; }).join('') + '</span>'; }
/* the target strip for the next race (HQ and the strategy screen) */
function dtgNextHTML(S, t) {
  if (S.round >= seasonRounds(S)) return '';
  var st = dtgState(S), K = dtgTargets(S, t), L = typeof mhqMyDrivers === 'function' ? mhqMyDrivers(S, t) : []; L = L.filter(function (d) { return K[d.uid] != null; }); if (!L.length) return '';
  return '<div class="hqx-sec">Race targets<span>R' + (S.round + 1) + '</span></div><div class="dtg-row">' + L.map(function (d) {
    var v = dtgValue(S, d, st.lvl), tl = dtgTally(S, d.uid);
    return '<div class="hq3-card dtg-t" data-act="mhq-tab" data-v="drv"><span class="k"><small>P</small>' + K[d.uid] + '</span><b>' + esc(dtgLast(d.name)) + '</b>' +
      '<em class="' + (v ? '' : 'off') + '">' + (v ? 'Bonus ' + dtgTxt(v) : 'No bonus set') + '</em><span class="h">' + (tl.n ? tl.h + '/' + tl.n + ' hit' : 'P' + K[d.uid] + ' or better') + dtgDots(S, d.uid) + '</span></div>';
  }).join('') + '</div>';
}
/* the bonus card on the Drivers tab */
function dtgCard(S, t) {
  var st = dtgState(S), L = typeof mhqMyDrivers === 'function' ? mhqMyDrivers(S, t) : [], paid = 0;
  st.log.forEach(function (x) { paid += x.v; });
  return '<div class="hqx-sec">Race bonuses<span>S' + S.season + '</span></div><div class="hq3-card dtg-bn"><div class="stf-seg">' +
    [['off', 'Off'], ['std', 'Standard'], ['big', 'Big']].map(function (x) { return '<button class="' + (st.lvl === x[0] ? 'on' : '') + '" data-act="dtg-lvl" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' +
    '<p>Each race a driver who meets his target is paid ' + (st.lvl === 'off' ? 'nothing' : Math.round(DTG.k[st.lvl] * 1000) / 10 + '% of his yearly pay (at least ' + dtgTxt(DTG.min[st.lvl]) + ')') + ' from your R&D money. ' +
    (st.lvl === 'off' ? 'No bonus: no extra form, and no loyalty for his renewal.' : 'In return his form gets a ' + (st.lvl === 'big' ? 'big' : 'small') + ' lift and he grows loyal, which helps when you renew him.') + '</p><div class="rw">' +
    L.map(function (d) { var tl = dtgTally(S, d.uid); return '<span>' + esc(dtgLast(d.name)) + ' · ' + tl.h + '/' + tl.n + ' · ' + dtgTxt(tl.v) + ' · loyal +' + dtgLoyal(S, d.uid) + '</span>'; }).join('') +
    '<span>Paid S' + S.season + ' · ' + payTxt(Math.round(paid * 10) / 10) + '</span></div></div>';
}
function dtgResHTML(S, t, rn) {
  var L = dtgState(S).log.filter(function (x) { return x.r === rn; }); if (!L.length) return '';
  return '<div class="dtg-res">' + L.map(function (x) { return '<span class="' + (x.ok ? '' : 'miss') + '">' + esc(dtgLast(x.n)) + ': target P' + x.K + ', ' + (x.p ? 'P' + x.p : 'DNF') + (x.ok ? ' ✓' : ' ✗') + '<i>' + (x.ok && x.v ? '−' + dtgTxt(x.v) : '') + '</i></span>'; }).join('') + '</div>';
}
(function () {
  if (typeof A !== 'undefined') A['dtg-lvl'] = function (d) { if (!dtgTeam(S) || !DTG.k.hasOwnProperty(d.v)) return; dtgState(S).lvl = d.v; save(); render(); };
  if (typeof hq3Drivers === 'function') { var h0 = hq3Drivers; hq3Drivers = function (S, t) { var h = h0.apply(this, arguments); try { var g = dtgNextHTML(S, t); if (g) h = dtgCss() + h + g; } catch (e) { } return h; }; }
  if (typeof mhqDrv === 'function') { var m0 = mhqDrv; mhqDrv = function (S, t) { var h = m0.apply(this, arguments); try { var c = dtgCss() + dtgNextHTML(S, t) + dtgCard(S, t), cut = h.indexOf('<div class="hqx-sec">Driver market'); h = cut >= 0 ? h.slice(0, cut) + c + h.slice(cut) : h + c; } catch (e) { } return h; }; }
  if (typeof vMwStrat === 'function') { var s0 = vMwStrat; vMwStrat = function (S, M) { var h = s0.apply(this, arguments); try { var t = S.teams[M.team], g = t ? dtgNextHTML(S, t) : ''; if (g) { g = dtgCss() + g.replace(/ data-act="mhq-tab" data-v="drv"/g, ''); var cut = h.lastIndexOf('<div class="mwv-acts">'); h = cut >= 0 ? h.slice(0, cut) + g + h.slice(cut) : h + g; } } catch (e) { } return h; }; }
  if (typeof vMwRes === 'function') { var r0 = vMwRes; vMwRes = function (S, M) { var h = r0.apply(this, arguments); try { var t = S.teams[M.team], g = t ? dtgResHTML(S, t, M.rn) : ''; if (g) { var cut = h.indexOf('<section class="qv-tower">'); h = cut >= 0 ? h.slice(0, cut) + dtgCss() + g + h.slice(cut) : h + dtgCss() + g; } } catch (e) { } return h; }; }
})();
