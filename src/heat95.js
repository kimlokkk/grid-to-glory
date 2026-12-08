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
  cool: ['Engine temps are back to normal. You\'re free to push again.', 'Temps look good now. Push when you need to.'],
  charge: ['{a} is sitting back and charging up behind you. Expect an attack in a lap or two.', '{a} has backed off half a second. He\'s cooling the car and filling the battery: he\'s coming.', '{a} is lifting and harvesting behind. Keep some battery for when he goes.'],
  attack: ['{a} is going for it now! Deploy, defend!', 'Here comes {a}, full attack. Cover the inside.', '{a} is on the push, everything turned up. Hold him off!'],
  ours: ['You\'re within reach of {a}. Let the car cool and charge the battery, then we go.', 'Sit behind {a} for a moment, get the battery up. Then attack.'],
  go: ['Battery\'s full, engine\'s cool. Go now, attack {a}!', 'Everything is ready. Attack mode, go get {a}!']
};
function heatRadio(R) {
  try {
    var p = R && R.p; if (!R.heat || !p || p.fin || p.dnf) return;
    var say = function (k) { radio(R, typeof rvSay === 'function' ? rvSay('heat_' + k) : RV_HEAT[k][0], 'e', k !== 'cool' ? 1 : 0); };
    if (p.engT > 0.95 && p.heatSaid !== 2) { p.heatSaid = 2; say('over'); }
    else if (p.engT > P2.heat.hot + 0.02 && !p.heatSaid) { p.heatSaid = 1; say('hot'); }
    else if (p.heatSaid && p.engT < 0.75) { p.heatSaid = 0; say('cool'); }
    /* race craft: the engineer reads the car behind, and calls your own attack when you are on Auto */
    var say2 = function (k, nm) { radio(R, typeof rvSay === 'function' ? rvSay('heat_' + k, { a: nm }) : RV_HEAT[k][0].replace('{a}', nm), 'e', k === 'attack' || k === 'go' ? 1 : 0); };
    var bh = R.cars.filter(function (x) { return !x.fin && x.aheadDi === p.di && x.craft && x.craft.tgt === p.di; })[0];
    if (bh) { var key = bh.di + ':' + bh.craft.ph + ':' + bh.craft.since; if (p.craftSaid !== key) { p.craftSaid = key; if (bh.craft.ph === 'attack') say2('attack', lastName(bh.d)); else if (!bh.craft.tries) say2('charge', lastName(bh.d)); } }
    var my = p.craft, a = my && R.cars.filter(function (x) { return x.di === my.tgt; })[0];
    if (my && a && !(p.bot && (p.bot.push != null || p.bot.fuelMode != null || p.bot.energyMode != null))) { var k2 = my.ph + ':' + my.since; if (p.myCraftSaid !== k2) { p.myCraftSaid = k2; if (my.ph === 'attack') say2('go', lastName(a.d)); else if (!my.tries) say2('ours', lastName(a.d)); } }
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
      try { if (heatOn(S)) t += (t ? '\n' : '') + 'Engine heat rule: the fuel mode sets how hot the power unit runs (Save cool, Balanced warm, Push hot); dirty air, a hot track and the overtake boost add heat, a safety car and rain cool it. Above 114°C the engine loses power and is likelier to fail (pushing in dirty air costs more than it gains). The AI lifts and coasts to cool it. Tyre rule: tyre life and wear depend mostly on the car\'s chassis and aero (about ±15%), then the driver\'s tyre skill (about ±6%). The AI keeps its dials for the best condition: no fuel push when stuck in dirty air with a hot engine, the battery emptied by the flag. Overtaking rule: the move depends on pace and DRS, then on who is readier (battery against battery, a hot engine, overheated tyres); cars plan attacks: cool and charge behind, then go with everything into the overtaking zone.'; } catch (e) { }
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
/* Race craft: a car that wants to pass plans the attack. Within reach of the car ahead it first charges (lift and coast to cool the
   engine, harvest to fill the battery, ease the tyres back into their window) while staying close, then attacks with everything at
   once (push tyres, push fuel, deploy, overtake boost). If the move does not stick within a few laps, or the engine, battery or tyres
   run out, it drops back into charge and tries again. Defending, the last laps and the safety car are left to the rules above. */
var AIC = { zone: 0.2, reach: 1.8, go: 1.2, keep: 1.3, ready: { en: 0.75, eng: 0.78, tyre: 0.72, health: 0.25 }, stop: { en: 0.2, eng: 0.93, tyre: 0.85, laps: 3, gap: 1.6 } };
function aiCraft(R, f, m) {
  var rem = Math.max(0, R.L - f.s), h = tyreHealth(f, R), t = tyreHeat(f), e = f.engT == null ? 0.5 : f.engT, c = f.craft;
  if (R.sc || rem <= 1.5 || f.lap <= 1 || (f.pitReq && f.pitOk)) { f.craft = null; return m; }
  var ahead = f.aheadDi, near = f.gA < AIC.reach && ahead != null;
  if (!near) { f.craft = null; return m; }
  if (f.gB < 0.7 && f.gA > AIC.go) return m;                                        /* under attack and not close to the car ahead: defend */
  if (!c || c.tgt !== ahead) c = f.craft = { ph: 'charge', tgt: ahead, since: f.lap };
  var spare = f.fuel / raceDistance(R) - rem, A = AIC.ready, Z = AIC.stop;
  if (c.ph === 'attack' && (f.en < Z.en || e > Z.eng || t > Z.tyre || f.lap - c.since >= Z.laps || f.gA > Z.gap)) { c.ph = 'charge'; c.since = f.lap; c.tries = (c.tries || 0) + 1; }
  if (c.ph === 'charge' && (!c.tries || f.lap - c.since >= 1) && f.en >= A.en && e < A.eng && t < A.tyre && h > A.health && f.gA < AIC.go) {   /* after a failed attack, at least a lap of charging */
    c.ph = 'attack'; c.since = f.lap; }
  /* attack: deploy into the overtaking zone, not round the whole lap, so the battery is there when the move is made */
  if (c.ph === 'attack') return { push: h > 0.2 ? 2 : 1, fuelMode: spare > 0.15 ? 2 : 1, energyMode: AIC.zone == null || nextZoneDist(R, f) < AIC.zone ? 2 : 1 };
  /* charge: recover, but do not fall out of reach */
  var close = f.gA < AIC.keep;
  return { push: t > 0.68 && close ? 0 : 1, fuelMode: e > 0.62 && close ? 0 : m.fuelMode === 0 ? 0 : 1, energyMode: f.en < A.en ? 0 : 1 };
}
(function () {
  if (typeof aiRaceModes !== 'function') return;
  var am0 = aiRaceModes;
  aiRaceModes = function (R, f) { var m = am0.apply(this, arguments); if (R && R.heat && f && !f.dumbAI) { try { m = aiSmartModes(R, f, m); if (AIC.on !== false && !f.noCraft) m = aiCraft(R, f, m); } catch (e) { } } return m; };
})();
