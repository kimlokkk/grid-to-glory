'use strict';
/* ===== Principal styles and a board that hires for what the team needs (2.19.0) =====
   Before: a principal was one number. Every board took the best principal it could afford, whatever the team needed.
   Now every principal has a style (deterministic from the name, no dice):
     builder    long-term work: the winter plan (director / staff / facilities), pulling directors, reading new rules,
                write-off and research calls, saving unpaid work. +TPS.k rating there, -TPS.k on the race side.
     racer      the race side: pit-wall strategy, timing of in-season upgrades, the driver market, sponsors and driver feedback.
                +TPS.k there, -TPS.k on the long-term side.
     balanced   the rating as it is.
   The board's need when it hires (tpsNeed): a top-three car without new rules close wants a racer to collect;
   a car from P6 down, a weak director or facilities, or new rules within a year want a builder; otherwise none.
   A candidate in the needed style counts TPS.fit rating points more in the board's ranking, the opposite style TPS.miss.
   At the end of a contract a mismatched principal is kept less often (TPS.keepMiss).
   Gated by S.tps: new careers at once, older saves from their next winter (the market runs then). */
var TPS = { v: 1, off: false, k: 10, fit: 8, miss: -4, keepMiss: 0.6, share: [0.35, 0.35], top: 3, low: 6, tdWeak: 45 };
var TPS_NAME = { builder: 'Builder', racer: 'Racer', bal: 'All-rounder' };
var TPS_WHAT = { builder: 'long-term: builds the team, the people and the next car', racer: 'race weekends: strategy, upgrades in season, drivers and sponsors', bal: 'no strong lean' };
function tpsOn(S, yr) { return !!(!TPS.off && S && S.mode === 'pro' && S.tps && S.tps.v >= 1 && (yr != null ? yr : S.season) >= S.tps.from && S.teams && S.teams[0] && !S.teams[0].spec && !S.worldAI && typeof leadOn === 'function' && leadOn(S, yr)); }
function tpsMigrate(g, fresh) {
  if (!g || g.mode !== 'pro' || !g.teams || (g.teams[0] && g.teams[0].spec) || g.tps) return g;
  g.tps = { v: TPS.v, from: fresh ? (g.season || 1) : (g.season || 1) + 1 };
  return g;
}
/* a principal's style: fixed by the name, so a reload or an older save gives the same answer */
function tpsStyle(p) {
  if (!p) return 'bal';
  if (!p.sty) { var u = typeof hashS === 'function' ? hashS('tpsty|' + p.name) : 0.9; p.sty = u < TPS.share[0] ? 'builder' : u < TPS.share[0] + TPS.share[1] ? 'racer' : 'bal'; }
  return p.sty;
}
/* the season whose rules apply now: the winter (after the last race) belongs to the next season */
function tpsYear(S) { return S.season + (typeof seasonRounds === 'function' && S.round >= seasonRounds(S) ? 1 : 0); }
/* the principal's rating for one side of the job: 'b' long-term (builder), 'r' race side (racer) */
function tpsR(t, dom, g) {
  var r = typeof leadTPRating === 'function' && t && t.dev && t.dev.tp ? leadTPRating(t) : 50;
  var G = g || (typeof S !== 'undefined' ? S : null);
  if (!G || !tpsOn(G, tpsYear(G))) return r;
  var s = tpsStyle(t.dev.tp); if (s === 'bal') return r;
  return clamp(r + ((s === 'builder') === (dom === 'b') ? TPS.k : -TPS.k), 0, 100);
}
/* what the board wants in its next principal */
function tpsNeed(S, t, N) {
  if (!t || !t.dev) return null;
  var rk = typeof teamPaceRank === 'function' ? teamPaceRank(S, t.id) : 5;
  var rules = S.regYear != null && S.regYear - N <= 1;
  var tdR = typeof leadRating === 'function' && t.dev.td != null ? leadRating('td', t.dev.td) : 50;
  var lv = S.teams.map(function (x) { return x.fac ? x.fac.lvl : 0; }), mean = lv.reduce(function (a, b) { return a + b; }, 0) / lv.length;
  var facLow = t.fac && t.fac.lvl < mean - 1;
  if (rk <= TPS.top && !rules) return { k: 'racer', why: 'a top-' + TPS.top + ' car: the board wants results now' };
  if (rules) return { k: 'builder', why: 'new rules within a year' };
  if (rk >= TPS.low) return { k: 'builder', why: 'car-pace P' + rk + ': the team must be rebuilt' };
  if (tdR < TPS.tdWeak) return { k: 'builder', why: 'a weak technical director' };
  if (facLow) return { k: 'builder', why: 'facilities behind the field' };
  return null;
}
/* the board's ranking bonus for a candidate (in rating points) */
function tpsFit(S, t, p, N) {
  if (!tpsOn(S, N)) return 0;
  var need = tpsNeed(S, t, N); if (!need) return 0;
  var s = tpsStyle(p); return s === need.k ? TPS.fit : s === 'bal' ? 0 : TPS.miss;
}
/* at the end of a contract: a principal who does not fit what the team needs now is kept less often */
function tpsKeep(S, t, p, N) {
  if (!tpsOn(S, N)) return 1;
  var need = tpsNeed(S, t, N), s = tpsStyle(p);
  return need && s !== 'bal' && s !== need.k ? TPS.keepMiss : 1;
}
function tpsChip(p) { var s = tpsStyle(p); return '<span class="tps-chip tps-' + s + '" title="' + esc(TPS_WHAT[s]) + '">' + TPS_NAME[s] + '</span>'; }
(function () {
  if (typeof newProCareer === 'function') { var np0 = newProCareer; newProCareer = function () { var g = np0.apply(this, arguments); try { tpsMigrate(g, true); } catch (e) { } return g; }; }
  if (typeof migrate === 'function') { var m0 = migrate; migrate = function () { var g = m0.apply(this, arguments); try { tpsMigrate(g, false); } catch (e) { } return g; }; }
  /* the story pack: each principal's style, and the rule */
  if (typeof tkoPackText === 'function') { var tp0 = tkoPackText; tkoPackText = function (S) { var t = tp0.apply(this, arguments); try { if (tpsOn(S, tpsYear(S))) t += (t ? '\n' : '') + 'Principal rule: a principal is a Builder (long-term: the winter plan, directors, new rules, research), a Racer (race weekends: strategy, upgrades in season, drivers, sponsors) or an All-rounder (no lean; separate from the bold / cautious target style); a builder or racer is ' + TPS.k + ' rating points stronger on his side and weaker on the other. A board hires for what the team needs: a racer for a top-' + TPS.top + ' car, a builder for a car from P' + TPS.low + ' down, a weak director or facilities, or new rules within a year.'; } catch (e) { } return t; }; }
})();
function tpsNewsLine(S, t, p, N) {
  if (!tpsOn(S, N)) return '';
  var s = tpsStyle(p), need = tpsNeed(S, t, N);
  return (s === 'bal' ? ' An ' : ' A ') + TPS_NAME[s].toLowerCase() + ' principal' + (need ? '; the board wanted a ' + need.k + ' (' + need.why + ').' : '.');
}
