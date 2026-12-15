'use strict';
/* ===== Era rating (2.53): the car numbers on screen follow the era =====
   The sim keeps every part on its 45-99 scale, and each winter it pulls the grid's average back (DEV.meanKeep), so on screen
   a car looked slower every new season although the whole field laps faster (S.chn.sec, the time found through an era, chain104).
   The shown rating adds that time back as points: eraPts = S.chn.sec / P2.carK (0.045 s a point). It is the same for every car
   and every pace part (aero, engine, chassis, car pace), never reliability, so the number climbs through an era and drops when
   major rules come in, like the lap times. Lap time is base - sec + (100 - perf) x carK = base + (100 - (perf + eraPts)) x carK,
   so the shown number is exactly the car's lap-time worth. Display only: bars, ranks, gaps and the sim use the raw values. */
function eraPts(G) {
  try {
    G = G || (typeof S !== 'undefined' ? S : null);
    if (!G || !G.chn || typeof chnOn !== 'function' || !chnOn(G)) return 0;
    var s = +G.chn.sec || 0;
    return s ? s / P2.carK : 0;
  } catch (e) { return 0; }
}
/* a part (or car pace with k 'pace') as shown on screen */
function eraShow(v, k, G) { return k === 'rel' ? v : v + eraPts(G); }
function eraPace(t, G) { return teamPace(t) + eraPts(G); }
/* one line for the ladder and the blueprint: what the era adds, in points and seconds, against the season the chain began (S.chn.from) */
function eraLine(G) {
  G = G || (typeof S !== 'undefined' ? S : null);
  var p = eraPts(G); if (Math.abs(p) < 0.05) return '';
  var s = Math.abs(p * P2.carK).toFixed(2), from = G && G.chn && G.chn.from ? 'S' + G.chn.from : 'your first season';
  return 'Era ' + (p > 0 ? '+' : '') + p.toFixed(1) + ': the whole grid laps ' + s + ' s ' + (p > 0 ? 'faster' : 'slower') + ' than in ' + from;
}
