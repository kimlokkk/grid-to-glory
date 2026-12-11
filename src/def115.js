/* ===== 2.23.0: defending costs time. A car holding off an attacker takes the inside line, brakes early and leaves corners slower,
   so it loses time as well as the car chasing it (which already loses time in dirty air). The cost grows as the attacker closes,
   is bigger when the attacker is quicker (DRS included) and on tracks where passing is possible (no need to cover the line at a
   street circuit), and is halved between team-mates. Defending also wears the tyres a little faster. The domino effect: a pair in
   a fight runs slower, so the car behind them closes in, and the leader escapes a train. ===== */
var DEF = { v: 1, off: false, gap: 1.0, pace: 0.45, wear: 0.08, mate: 0.5, lap: 2, train: 0.5, follow: 0.35 };
function defOn(S, yr) { return !!(S && S.def115 && !DEF.off && (yr != null ? yr : S.season) >= S.def115.from); }
/* threat from the track: ot is how hard passing is (0.45 easy to 0.95 street) */
function defTrack(c) { return clamp((1.0 - (c.ot == null ? 0.6 : c.ot)) / 0.45, 0.1, 1.1); }   /* 2.23.1: steeper; a Monaco-type street track (ot 0.95) about 0.1, a ot 0.88 track 0.27 */
/* what the car behind is doing: attacking (AI attack phase, overtake boost, pushing tyres or deploying) = 1; following close
   to charge the battery, cool the engine or save tyres = DEF.follow (it is still there with DRS, so the line is half covered);
   a team-mate told to hold position = 0 */
function defIntent(R, n, f) {
  if (n.t === f.t && R.toHold && R.toHold[n.team]) return 0;
  if (n.atk > 0) return 1;
  if (n.craft) return n.craft.ph === 'attack' ? 1 : DEF.follow;
  return n.push === 2 || n.energyMode === 2 ? 1 : DEF.follow;
}
/* called by tick2 after every car's pace is set: trk is in race order (leader first) */
function defCost(R, trk) {
  var D = DEF, kt = defTrack(R.c), th = [];
  for (var i = 0; i < trk.length; i++) {
    var f = trk[i], n = trk[i + 1]; f.defW = 1; f.defk = 0; th[i] = 0;
    if (!n || R.sc || f.lap < D.lap || f.gB >= D.gap || n.hold > 0 || f.hold > 0) continue;
    th[i] = clamp(0.5 + (f.pF - n.pA) / 0.4, 0, 1) * defIntent(R, n, f);   /* attacker quicker (or on DRS) and attacking: full threat; clearly slower: none */
  }
  for (i = 0; i < trk.length; i++) {
    if (!(th[i] > 0)) continue;
    f = trk[i]; n = trk[i + 1];
    /* in a train the attacker is itself being attacked: it cannot commit fully, so the car ahead covers less */
    var k = (1 - f.gB / D.gap) * th[i] * (th[i + 1] > 0 ? D.train : 1) * kt * (f.t === n.t ? D.mate : 1);
    f.defk = k; f.pA += D.pace * k; f.defW = 1 + D.wear * k / 1.1;
  }
}
(function () {
  if (typeof newProCareer === 'function') { var n0 = newProCareer; newProCareer = function () { var g = n0.apply(this, arguments); try { if (g && g.mode === 'pro' && !g.def115) g.def115 = { from: g.season || 1 }; } catch (e) { } return g; }; }
  if (typeof migrate === 'function') { var m0 = migrate; migrate = function () { var g = m0.apply(this, arguments); try { if (g && g.mode === 'pro' && !g.def115) g.def115 = { from: (g.round || 0) === 0 ? (g.season || 1) : (g.season || 1) + 1 }; } catch (e) { } return g; }; }
  if (typeof tkoPackText === 'function') { var tp0 = tkoPackText; tkoPackText = function (S) { var t = tp0.apply(this, arguments); try { if (defOn(S)) t += (t ? '\n' : '') + 'Defending rule: a car with a quicker car within a second behind loses up to ' + DEF.pace + ' s a lap covering the line (less at tracks where passing is hard, half against a team-mate) and wears its tyres up to ' + Math.round(DEF.wear * 100) + '% faster; the car chasing still loses time in dirty air, so a fight slows both and the cars behind close in.'; } catch (e) { } return t; }; }
})();
