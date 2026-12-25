'use strict';
/* ===== 3.3.0: a major rules change is a new car =====
   Player (S28, major rules for S29): "a small team goes all in for the new rules, and it brings nothing?" Right. The winter limit on one
   package (atr56.js DEVCAP, 30 points a part) was written against freak upgrades, but a whole season of research reaches the car as one
   package a part, so it met the same wall: about 60% of the hours filled it, and all in only cost the season (sim from his save, start of
   S29: all in P6.8, 60% P5.5). Taking the limit away is no answer either: the rich teams run off (first to last 23.9 against 16.7 with
   the limit, 21 before the winter) and everybody has to go all in.
   Now, on a MAJOR change only (other winters are as before):
     limit       bends from 12 points and ends at 42 a part instead of 20 and 30: every hour still counts, each one a little less
     allowance   the research is scaled by the wind tunnel allowance of the final order, as F1 does it (70% for the champion, 115% for
                 the last team); the winter ignored it before
     Auto        the player's engineers aim for 60% as soon as a major change is coming; their usual 35-50% left his car a place behind.
                 (Tried: every team sending more the lower it stands. An arms race: the grid moved no more than without it.)
   Gated by S.rgw: new careers at once, older saves from their next season (a season under way was planned with the old limit).
   No random numbers. RGW.off restores 3.2. ===== */
var RGW = { v: 1, off: false, knee: 12, cap: 42, atr: 1, auto: 0.6 };
function rgwOn(S, yr) { return !!(!RGW.off && S && S.mode === 'pro' && S.rgw && S.rgw.v >= 1 && (yr != null ? yr : S.season) >= S.rgw.from && typeof rshOn === 'function' && rshOn(S)); }
/* the car built this winter is for major new rules (read after the change was drawn, inside devWinter) */
function rgwWinter(S) { var l = S && S.regLast; return !!(l && l.kind === 'major' && l.season === S.season + 1 && rgwOn(S)); }
/* a major change waits after this season */
function rgwNext(S) { if (!rgwOn(S)) return false; var x = typeof leadRulesNext === 'function' && leadRulesNext(S); return !!x && S.season + 1 >= S.regYear; }
/* the most one part can take from the research, and the curve towards it */
function rgwCap(S) { return rgwNext(S) ? { knee: RGW.knee, cap: RGW.cap } : { knee: DEVCAP.wKnee, cap: DEVCAP.wCap }; }
function rgwAtr(S, t) { return typeof atrOn === 'function' && atrOn(S, S.season + 1) ? Math.pow(atrPct(S, t, true) / ((ATR.top + ATR.bot) / 2), RGW.atr) : 1; }
/* the share the engineers want: the player's Auto goes to RGW.auto before a major change */
function rgwWant(S, t, want) { return rgwNext(S) && typeof offMine === 'function' && offMine(S, t) ? Math.max(want, RGW.auto) : want; }
function rgwMigrate(g, fresh) {
  if (!g || g.mode !== 'pro' || !g.teams || (g.teams[0] && g.teams[0].spec) || g.rgw) return g;
  g.rgw = { v: RGW.v, from: fresh || (g.round || 0) === 0 ? (g.season || 1) : (g.season || 1) + 1 };
  return g;
}
(function () {
  if (typeof rshPackage === 'function') { var r0 = rshPackage; rshPackage = function (S, t) {
    if (!rgwWinter(S)) return r0.apply(this, arguments);
    var k = DEVCAP.wKnee, c = DEVCAP.wCap; DEVCAP.wKnee = RGW.knee; DEVCAP.wCap = RGW.cap;
    if (t && t.dev && t.dev.rbank > 0) t.dev.rbank *= rgwAtr(S, t);
    try { return r0.apply(this, arguments); } finally { DEVCAP.wKnee = k; DEVCAP.wCap = c; }
  }; }
  if (typeof newProCareer === 'function') { var n0 = newProCareer; newProCareer = function () { var g = n0.apply(this, arguments); try { rgwMigrate(g, true); } catch (e) { } return g; }; }
  if (typeof newCareer === 'function') { var c0 = newCareer; newCareer = function () { var g = c0.apply(this, arguments); try { rgwMigrate(g, true); } catch (e) { } return g; }; }
  if (typeof migrate === 'function') { var m0 = migrate; migrate = function () { var g = m0.apply(this, arguments); try { rgwMigrate(g); } catch (e) { } return g; }; }
})();
