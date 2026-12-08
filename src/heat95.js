'use strict';
/* ===== Engine heat (2.15.0) =====
   The fuel mode now also sets how hot the power unit runs. Push heats it, dirty air (following closely) heats it more, so do a hot
   track and the overtake boost; a safety car, rain and a reliable car cool it. Past "hot" (P2.heat.hot) the engine loses power and
   is likelier to fail. The AI lifts and coasts to cool it (engine2.js aiRaceModes). Numbers and the race logic live in engine2.js
   (P2.heat). Gated by S.heat95: new careers at once, saves from their next season (or this one if it has not started). */
function heatOn(S, yr) { return !!(S && S.heat95 && (yr != null ? yr : S.season) >= S.heat95.from); }
/* the coolant temperature the driver sees */
function heatC(f) { return Math.round(80 + 40 * (f && f.engT != null ? f.engT : 0.5)); }
function heatTxt(f) { var t = f && f.engT != null ? f.engT : 0.5; return t > 0.95 ? 'Overheating' : t > P2.heat.hot ? 'Hot' : t < 0.45 ? 'Cool' : 'Normal'; }
var RV_HEAT = {
  hot: ['Engine temps are climbing. Back off the fuel mode or get out of the dirty air.', 'We\'re running hot. Lift and coast into the braking zones for a few laps.', 'Water temp is high. Pull out of the tow when you can, the engine needs air.', 'Engine is hot, we\'re losing power. Give it a couple of easy laps.'],
  over: ['Engine is overheating! Lift and coast now, we\'re risking the power unit.', 'Temps are critical. Save mode, back off immediately.', 'We\'ll lose this engine if you keep pushing. Cool it down, now.'],
  cool: ['Engine temps are back to normal. You\'re free to push again.', 'Temps look good now. Push when you need to.']
};
function heatRadio(R) {
  try {
    var p = R && R.p; if (!R.heat || !p || p.fin || p.dnf) return;
    var say = function (k) { radio(R, typeof rvSay === 'function' ? rvSay('heat_' + k) : RV_HEAT[k][0], 'e', k !== 'cool' ? 1 : 0); };
    if (p.engT > 0.95 && p.heatSaid !== 2) { p.heatSaid = 2; say('over'); }
    else if (p.engT > P2.heat.hot + 0.02 && !p.heatSaid) { p.heatSaid = 1; say('hot'); }
    else if (p.heatSaid && p.engT < 0.75) { p.heatSaid = 0; say('cool'); }
  } catch (e) { }
}
(function () {
  if (typeof newProCareer === 'function') { var n0 = newProCareer; newProCareer = function () { var g = n0.apply(this, arguments); try { if (g && g.mode === 'pro' && !g.heat95) g.heat95 = { from: g.season || 1 }; } catch (e) { } return g; }; }
  if (typeof migrate === 'function') { var m0 = migrate; migrate = function () { var g = m0.apply(this, arguments); try { if (g && g.mode === 'pro' && !g.heat95) g.heat95 = { from: (g.round || 0) === 0 ? (g.season || 1) : (g.season || 1) + 1 }; } catch (e) { } return g; }; }
  if (typeof RV_LINES !== 'undefined') Object.keys(RV_HEAT).forEach(function (k) { RV_LINES['heat_' + k] = RV_HEAT[k]; });
  /* the engineer on the radio when the engine runs hot, and when it is cool again */
  if (typeof readLog === 'function') { var rl0 = readLog; readLog = function (R) { var out = rl0.apply(this, arguments); heatRadio(R); return out; }; }
  /* the warning card above the wheel: after fuel and tyres, before the battery */
  if (typeof raceAlert === 'function') {
    var ra0 = raceAlert;
    raceAlert = function (R) {
      var a = ra0.apply(this, arguments), p = R && R.p;
      try {
        if (R.heat && p && p.engT > P2.heat.hot && (!a || a.cls !== 'danger')) {
          var over = p.engT > 0.95;
          return { cls: over ? 'danger' : 'warning', title: over ? 'Engine overheating' : 'Engine running hot', detail: heatC(p) + '°C · losing power' + (over ? ', failure risk up' : '') + ' · back off', key: 'fuelMode', value: 0, action: 'Cool engine' };
        }
      } catch (e) { }
      return a;
    };
  }
  /* the rule in the story pack */
  if (typeof tkoPackText === 'function') {
    var tp0 = tkoPackText;
    tkoPackText = function (S) {
      var t = tp0.apply(this, arguments);
      try { if (heatOn(S)) t += (t ? '\n' : '') + 'Engine heat rule: the fuel mode sets how hot the power unit runs (Save cool, Balanced warm, Push hot); dirty air, a hot track and the overtake boost add heat, a safety car and rain cool it. Above 114°C the engine loses power and is likelier to fail (pushing in dirty air costs more than it gains). The AI lifts and coasts to cool it. Tyre rule: tyre life and wear depend mostly on the car\'s chassis and aero (about ±15%), then the driver\'s tyre skill (about ±6%). The AI keeps its dials for the best condition: no fuel push when stuck in dirty air with a hot engine, the battery emptied by the flag.'; } catch (e) { }
      return t;
    };
  }
})();

/* ===== Smarter race management for the AI (2.15.0) =====
   Every car on Auto (the AI, and the player's car when left on Auto) now runs each of the three dials for its best condition:
   tyres kept in their window (warm cold ones, cool hot ones, save them when alone and the stint has to stretch), fuel pushed only
   when the engine can take it and there is a reason (attacking, final laps, fuel to spare), never pushed while stuck in dirty air,
   the battery harvested when alone so it is full for a fight, and emptied by the flag. Same races, rules not dice. */
var AIS = { cold: 0.35, warmMax: 0.72, engOver: 0.95, enLow: 0.4, stuckT: 0.82, on: { cold: 0, cool: 0, stuck: 1, dump: 1, harvest: 0 } };   /* cold, cool and harvest were tested and dropped: they cost more time than they saved */
function aiSmartModes(R, f, base) {
  var m = base, rem = Math.max(0, R.L - f.s), h = tyreHealth(f, R), t = tyreHeat(f), e = f.engT == null ? 0.5 : f.engT, o = AIS.on;
  var att = f.gA < 1.2, def = f.gB < 0.7, fight = att || def, alone = f.gA > 2.5 && f.gB > 2.5, stuck = f.dirty > 0.5 && f.gA > 0.5;
  if (R.sc) return m;
  /* tyres: warm cold ones (after a stop or a restart); in a fight, push but not into overheating */
  if (o.cold && f.lap > 1 && t < AIS.cold && h > 0.3 && m.push === 1) m.push = 2;
  if (o.cool && m.push === 2 && t > AIS.warmMax && f.why !== 'overcut') m.push = 1;
  /* fuel: stuck in dirty air with the engine about to overheat, stop pushing (it would lose power for nothing); at the end, risk it */
  if (o.stuck && stuck && e > AIS.stuckT && rem > 2 && m.fuelMode === 2) m.fuelMode = 1;
  if (e > AIS.engOver && rem > 1) m.fuelMode = 0;
  /* energy: empty the battery by the flag; alone and low, fill it for the next fight */
  if (o.dump && rem <= 1.5 && f.en > 0.2 && m.energyMode === 1) m.energyMode = 2;
  if (o.harvest && alone && f.en < AIS.enLow && m.energyMode === 1 && rem > 3) m.energyMode = 0;
  return m;
}
(function () {
  if (typeof aiRaceModes !== 'function') return;
  var am0 = aiRaceModes;
  aiRaceModes = function (R, f) { var m = am0.apply(this, arguments); if (R && R.heat && f && !f.dumbAI) { try { return aiSmartModes(R, f, m); } catch (e) { } } return m; };
})();
