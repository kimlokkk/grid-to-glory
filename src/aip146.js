/* ===== AI teams run practice too (2.49.0) =====
   Before: every AI car got "Engineer decides" (set91 setEng): 78% on average, a swing of +-30 a weekend (p10 55%, p90 98%).
   A player who works the practice runs scores about 93% every weekend (S16-S17 of a real save: 93/93), so the player had a
   standing ~0.09 s a lap over the field from the setup alone, worth about 2 points of car pace.
   Now AI cars score as a team that runs its practice programme: APR.mid on average, more with a good technical director,
   a better simulator and drivers who give good feedback, and a smaller weekend swing (+-APR.nz). Hashes, not dice.
   The player's own "Engineer decides" is unchanged (it is the no-practice shortcut), and so are the player's own sliders.
   In manager mode the player's two cars are the player's own to set (mwk125); they are not touched here.
   Sim (S18 save, 12 seeds, player on 93%): titles 7/12 -> 2/12, wins a season 8.0 -> 5.3, grid 5.27 -> 5.73 (old engineer setup
   for the player too: 2/12). Fresh careers 8 x 3 seasons: winning teams a season 3.42 -> 3.50, top team's share 58% -> 54%.
   mid 84/86/88 gave AI 85/87/89% and the player 2/2/0 titles. */
var APR = { v: 1, off: false, mid: 86, nz: 7, tdK: 3, facK: 1.5, fbK: 2.5, lo: 60, hi: 98 };
function aipMine(S, t, d) {
  if (!S || !d) return false;
  if (S.pi != null && S.drivers[S.pi] === d) return true;
  if (typeof mgrOn === 'function' && mgrOn(S) && typeof mgrTeam === 'function') { var m = mgrTeam(S); if (m && m === t) return true; }
  return false;
}
function aipPct(S, t, d, kind) {
  var fb = Number.isFinite(d.fb) ? d.fb : 75, lv = t.fac ? (typeof facPart === 'function' ? facPart(t, 'sim') : t.fac.lvl) : 3;
  var td = typeof setTDR === 'function' ? setTDR(t) : 60;
  var u = typeof setU === 'function' ? setU('aip|' + S.season + '|' + S.round + '|' + d.id + '|' + kind) : 0.5;
  var p = APR.mid + (td - 50) / 50 * APR.tdK + (lv - 3) * APR.facK + (fb - 80) / 15 * APR.fbK + (u * 2 - 1) * APR.nz;
  if (typeof tstSetBonus === 'function') { try { p += tstSetBonus(S, t) || 0; } catch (e) { } }
  return clamp(p, APR.lo, APR.hi);
}
(function () {
  if (typeof setEng !== 'function') return;
  var e0 = setEng;
  setEng = function (S, t, d, kind) {
    if (APR.off || !t || !d || aipMine(S, t, d)) return e0.apply(this, arguments);
    try { return aipPct(S, t, d, kind); } catch (e) { return e0.apply(this, arguments); }
  };
})();
if (typeof spPlayer === 'function') { (function () { var p0 = spPlayer; spPlayer = function (S) { var t = p0.apply(this, arguments); try { if (!APR.off) t = t.replace('(an average engineer setup is ' + SET.mid + '%)', '(rival teams run their practice and average about ' + (APR.mid + 1) + '%; Engineer decides without practice averages ' + SET.mid + '%)'); } catch (e) { } return t; }; })(); }
