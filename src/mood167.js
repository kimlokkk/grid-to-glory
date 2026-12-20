'use strict';
/* ===== 2.71.0: drivers answer to your calls (manager career, the player's team) =====
   Team orders and which car gets a new part first cost nothing before. Now each of your drivers keeps a trust in you
   (-30 to +30), and a call he has to swallow moves it, unless he can see why you made it:
   - Swap (he lets his team-mate by): understood when the team-mate is in the title fight and he is not (-1); a little when
     the team-mate is on tyres 5+ laps fresher (-3); hard when he is the one in the title fight (-12) or both are (-9);
     otherwise -7. The one let through gains +2.
   - Hold (told not to attack): only hurts when he is in the title fight and the car ahead is not (-5), or he is on much
     fresher tyres (-2). Bringing two cars home is understood.
   - A new part on one car only, after its first race: the other driver understands when the car that got it is ahead of
     him in the championship (-1); not when he is ahead (-6), or in the title fight while the other is not (-9); -3 early on.
   "In the title fight": P4 or better in the drivers' championship and no more than 40% of the points still to race
   (26 a round) behind the leader. A swap the driver refuses (pw120's rule) costs nothing.
   Trust moves his form at once (x MOOD.form) and counts in renewal talks (x MOOD.renew on the appeal). It fades x0.85
   each winter. The Drivers tab shows it with the reasons, and the radio says how he took the call. MOOD.off: old rules. */
var MOOD = { v: 1, off: false, max: 30, form: 0.6, renew: 0.5, fade: 0.85, fresh: 5, share: 0.4,
  swap: { title: -1, tyre: -3, rival: -12, both: -9, none: -7, gain: 2 }, hold: { rival: -5, tyre: -2 }, part: { lead: -1, early: -3, ahead: -6, rival: -9 } };
function moodTeam(S) { return !MOOD.off && typeof offMyTeam === 'function' ? offMyTeam(S) : null; }
function moodState(S) { var m = S.mgr; if (!m.mood) m.mood = { v: 1, t: {}, log: [], pj: {}, low: {} }; return m.mood; }
function moodOf(S, d) { var st = moodState(S); return st.t[d.uid] || 0; }
function moodLeft(S) { return Math.max(0, seasonRounds(S) - (S.round || 0)); }   /* rounds still to race, this one included */
function moodFight(S, d) {
  var ds = driverStandings(S), i = ds.indexOf(d); if (i < 0 || i > 3) return false;
  return (ds[0].pts || 0) - (d.pts || 0) <= 26 * moodLeft(S) * MOOD.share;
}
function moodWhere(S, d) { var ds = driverStandings(S), i = ds.indexOf(d); return 'P' + (i + 1) + (i > 0 ? ', ' + ((ds[0].pts || 0) - (d.pts || 0)) + ' pts off the lead' : ', leading'); }
function moodAdd(S, d, dv, k, why) {
  if (!d || !d.uid || !dv && k !== 'ok') return; var st = moodState(S), t = moodTeam(S);
  st.t[d.uid] = clamp((st.t[d.uid] || 0) + dv, -MOOD.max, MOOD.max);
  st.log.push({ s: S.season, r: (S.round || 0) + 1, u: d.uid, n: d.name, k: k, dv: dv, why: why }); if (st.log.length > 40) st.log.shift();
  if (dv && typeof focOn === 'function' && focOn(S) && typeof foState === 'function') { var fo = foState(S, d); fo.f = +clamp(fo.f + dv * MOOD.form, 0, 100).toFixed(2); }
  if (t && st.t[d.uid] <= -15 && st.low[d.uid] !== S.season && typeof pushNews === 'function') { st.low[d.uid] = S.season; pushNews(S, { k: 'garage', kick: 'PADDOCK', t: t.id, head: d.name + ' unhappy at ' + t.name, sub: 'He does not like the calls going against him: ' + why + '. It will count when his contract is up.' }); }
}
function moodTyre(R, f) { return f && f.lastPit != null ? f.lap - f.lastPit : f ? f.lap : 0; }
/* a swap: a (ahead) lets b by */
function moodSwap(S, R, a, b) {
  var A = a.d, B = b.d, fa = moodFight(S, A), fb = moodFight(S, B), fresh = moodTyre(R, a) - moodTyre(R, b) >= MOOD.fresh, k, dv, why;
  if (fb && !fa) { k = 'title'; dv = MOOD.swap.title; why = 'understood: ' + lastName(B) + ' fights for the title (' + moodWhere(S, B) + ')'; }
  else if (fa && fb) { k = 'both'; dv = MOOD.swap.both; why = 'both of them are in the title fight, and you chose ' + lastName(B); }
  else if (fa) { k = 'rival'; dv = MOOD.swap.rival; why = 'he is the one in the title fight (' + moodWhere(S, A) + ')'; }
  else if (fresh) { k = 'tyre'; dv = MOOD.swap.tyre; why = 'he accepts it: ' + lastName(B) + ' was on tyres ' + (moodTyre(R, a) - moodTyre(R, b)) + ' laps fresher'; }
  else { k = 'none'; dv = MOOD.swap.none; why = 'he cannot see a reason: neither of them is in the title fight'; }
  moodAdd(S, A, dv, 'swap', why); moodAdd(S, B, MOOD.swap.gain, 'gain', 'let through by ' + lastName(A));
  return lastName(A) + ': ' + (dv >= -1 ? 'Copy. ' : dv >= -3 ? 'OK, understood. ' : 'Seriously?! ') + '(' + why + ')';
}
function moodHold(S, R, a, b) {
  var B = b.d, fb = moodFight(S, B), fa = moodFight(S, a.d), fresh = moodTyre(R, a) - moodTyre(R, b) >= MOOD.fresh;
  if (fb && !fa) { var why = 'held behind a team-mate who is not in the title fight (' + moodWhere(S, B) + ')'; moodAdd(S, B, MOOD.hold.rival, 'hold', why); return lastName(B) + ': I am the one fighting for the title! (' + why + ')'; }
  if (fresh) { var w2 = 'held back on tyres ' + (moodTyre(R, a) - moodTyre(R, b)) + ' laps fresher'; moodAdd(S, B, MOOD.hold.tyre, 'hold', w2); return lastName(B) + ': I was quicker, but OK. (' + w2 + ')'; }
  return lastName(B) + ': Copy, bring them home.';
}
/* parts: after the race, a part that ran on one car only is judged once */
function moodParts(S) {
  var t = moodTeam(S); if (!t || !S.mgr.prt) return; var st = moodState(S), pr = S.mgr.prt, ds = mwMine(S, t); if (ds.length < 2) return;
  var byId = {}; (pr.fit || []).forEach(function (f) { if (f.fr != null && f.fr <= S.round) (byId[f.id] = byId[f.id] || {})[f.car] = f; });
  Object.keys(byId).forEach(function (id) {
    var x = byId[id]; if (st.pj[id] || (x[0] && x[1])) return; var got = x[0] ? 0 : 1, f = x[got], all = (pr.fit || []).filter(function (q) { return q.id === f.id; });
    if (all.some(function (q) { return q.car !== got && q.fr != null && q.fr <= f.fr; })) return;
    st.pj[id] = S.season; var G = ds[got], W = ds[1 - got], part = typeof prtPart === 'function' ? prtPart(f.p).n.toLowerCase() : 'part', L = driverStandings(S), k, dv, why;
    var fg = moodFight(S, G), fw = moodFight(S, W), ahead = L.indexOf(W) < L.indexOf(G);
    if (fw && !fg) { k = 'rival'; dv = MOOD.part.rival; why = 'the new ' + part + ' went to ' + lastName(G) + ' while he fights for the title'; }
    else if (fg && !fw || !ahead && (G.pts || 0) > (W.pts || 0)) { k = 'lead'; dv = MOOD.part.lead; why = 'understood: the new ' + part + ' went to ' + lastName(G) + ', ahead of him in the championship'; }
    else if ((S.round || 0) <= 2 || (G.pts || 0) === (W.pts || 0)) { k = 'early'; dv = MOOD.part.early; why = 'the new ' + part + ' went to ' + lastName(G) + ' first, with nothing between them yet'; }
    else { k = 'ahead'; dv = MOOD.part.ahead; why = 'the new ' + part + ' went to ' + lastName(G) + ', though he is ahead in the championship'; }
    moodAdd(S, W, dv, 'part', why);
  });
}
/* the Drivers tab: the dressing room */
function moodLabel(v) { return v >= 15 ? ['Loyal', 'g'] : v >= 5 ? ['Happy', 'g'] : v > -5 ? ['Neutral', 'n'] : v > -15 ? ['Unhappy', 'w'] : ['Angry', 'b']; }
function moodCss() {
  return '<style>.mood{display:grid;gap:8px}.mood-r{padding:12px;border-radius:14px;background:var(--card,#fff);box-shadow:0 0 0 1px rgba(127,127,127,.14)}.mood-h{display:flex;justify-content:space-between;align-items:center;gap:8px}.mood-h b{font:800 14px/1.2 var(--body)}' +
    '.mood-t{font:800 10.5px/1 var(--mono);letter-spacing:.06em;text-transform:uppercase;padding:4px 8px;border-radius:999px}.mood-t.g{background:rgba(31,157,85,.16);color:#1f9d55}.mood-t.n{background:rgba(127,127,127,.16)}.mood-t.w{background:rgba(232,140,0,.18);color:#b86e00}.mood-t.b{background:rgba(220,38,38,.16);color:#c81e1e}' +
    '.mood-bar{position:relative;height:6px;border-radius:3px;background:linear-gradient(90deg,rgba(220,38,38,.35),rgba(127,127,127,.2) 50%,rgba(31,157,85,.35));margin:9px 0 6px}.mood-bar i{position:absolute;top:-3px;width:4px;height:12px;border-radius:2px;background:var(--ink,#151a33);transform:translateX(-2px)}' +
    '.mood-l{margin:0;padding:0 0 0 16px;font-size:12px;line-height:1.4;opacity:.85}.mood-n{font-size:12px;opacity:.7;margin:0}</style>';
}
function moodSection(S, t) {
  var st = moodState(S), ds = mwMine(S, t); if (!ds.length) return '';
  var h = moodCss() + '<div class="hqx-sec">Dressing room</div><div class="mood">';
  ds.forEach(function (d) {
    var v = moodOf(S, d), lb = moodLabel(v), L = st.log.filter(function (x) { return x.u === d.uid && x.s >= S.season - 1; }).slice(-3).reverse();
    h += '<div class="mood-r"><div class="mood-h"><b>' + (typeof flagE === 'function' ? flagE(d.nat) + ' ' : '') + esc(d.name) + '</b><span class="mood-t ' + lb[1] + '">' + lb[0] + ' · ' + (v > 0 ? '+' : '') + Math.round(v) + '</span></div><div class="mood-bar"><i style="left:' + ((v + MOOD.max) / (2 * MOOD.max) * 100).toFixed(1) + '%"></i></div>' +
      (L.length ? '<ul class="mood-l">' + L.map(function (x) { return '<li>R' + x.r + ' · ' + (x.dv > 0 ? '+' : '') + x.dv + ' · ' + esc(x.why) + '</li>'; }).join('') + '</ul>' : '<p class="mood-n">No calls against him yet.</p>') + '</div>';
  });
  return h + '<p class="mood-n">Team orders and a new part on one car first cost trust, unless he can see why: a team-mate in the title fight, fresher tyres, the championship order. Trust moves his form and his answer when his contract is up.</p></div>';
}
(function () {
  if (typeof pwOrder === 'function') { var p0 = pwOrder; pwOrder = function (S, R, k) {
    var pair = null; try { if (moodTeam(S) && R && R.pw && typeof pwPair === 'function') pair = pwPair(R); } catch (e) { }
    var held = R && R.toHold && R.pw && R.toHold[R.pw.team];
    var r = p0.apply(this, arguments);
    try { if (r === true && pair && moodTeam(S)) {
      if (k === 'swap') R.pw.moodTxt = moodSwap(S, R, pair.a, pair.b);
      else if (k === 'hold' && !held && Math.abs(pair.a.s - pair.b.s) * (R.c.base || 90) < 2.5) R.pw.moodTxt = moodHold(S, R, pair.a, pair.b);
    } } catch (e) { }
    return r; }; }
  if (typeof A !== 'undefined') ['mw-to', 'mw-cb'].forEach(function (key) { var a0 = A[key]; if (!a0) return; A[key] = function (d) { var r = a0.apply(this, arguments); try { var M = UI.mw; if (M && M.R && M.R.pw && M.R.pw.moodTxt) { mwSay(M, M.R.pw.moodTxt, 1, ''); M.R.pw.moodTxt = null; mwPaint(S, M, true); } } catch (e) { } return r; }; });
  if (typeof finishRace === 'function') { var f0 = finishRace; finishRace = function (S) { var r = f0.apply(this, arguments); try { if (S && S.mgr && moodTeam(S)) moodParts(S); } catch (e) { } return r; }; }
  if (typeof drvAnswer === 'function') { var d0 = drvAnswer; drvAnswer = function (S, t, d, kind) {
    var a = d0.apply(this, arguments);
    try { if (moodTeam(S) === t && kind === 'renew' && d && a.app != null) { var v = moodOf(S, d) * MOOD.renew; a.app += v; a.mood = Math.round(v);
      if (a.yes && a.app < a.dem) { a.yes = false; a.why = 'he does not trust your calls'; } else if (!a.yes && a.app >= a.dem && /better team|more money/.test(a.why || '')) { a.yes = true; a.why = null; } } } catch (e) { }
    return a; }; }
  if (typeof startNewSeason === 'function') { var s0 = startNewSeason; startNewSeason = function (S) { var r = s0.apply(this, arguments); try { if (r !== false && S && S.mgr && S.mgr.mood) { var st = S.mgr.mood; Object.keys(st.t).forEach(function (u) { st.t[u] = Math.round(st.t[u] * MOOD.fade * 10) / 10; if (Math.abs(st.t[u]) < 0.5) delete st.t[u]; }); st.pj = {}; } } catch (e) { } return r; }; }
  if (typeof mhqDrv === 'function') { var m0 = mhqDrv; mhqDrv = function (S, t) { var h = m0.apply(this, arguments); try { if (moodTeam(S) === t) { var c = h.indexOf('<div class="hqx-sec">Scouting'); if (c < 0) c = h.indexOf('<div class="hqx-sec">Driver market'); var x = moodSection(S, t); h = c >= 0 ? h.slice(0, c) + x + h.slice(c) : h + x; } } catch (e) { } return h; }; }
})();
