'use strict';
/* ===== 2.55.0: new cars, new chances (a breakthrough concept, a concept that misses) =====
   On a major change the merit rules (dev2 regConcept) build every new car from its team: director, principal, preparation and money.
   The draw on top is small (sd 2 to 4 against up to +15 for the best team), so the strongest organisation designed the best new car
   almost every time and R&D 3 then kept it: in 16 careers x 20 seasons the same two teams won most titles across every era.
   Now each major change can bring
     a breakthrough  one team at most finds something the rules allow that the others missed (a double diffuser): a big lift to its
                     concept. A team that prepared for the rules and one that was not at the front has the better chance.
     a miss          a team reads the rules wrong (a concept that does not work): a big drop. Any team, more often one that did not
                     prepare, and a little more often the champion (the boldest idea).
   Both are drawn once per change, in the winter the new cars are built, and told in the news. Gated by regMeritOn (Pro careers with
   Leadership regs); CPT.off puts the old draw back. */
var CPT = { v: 1, off: false, brkP: 0.10, brkPrep: 1.6, brkBack: 1.5, brkMax: 0.30, brkC: 9, dudP: 0.08, dudPrep: 1.6, dudChamp: 1.5, dudMax: 0.25, dudC: 7, dudN: 2 };
function cptRoll(S) {
  var Y = S.season + 1; if (S.cpt && S.cpt.s === Y) return S.cpt;
  var byPts = S.teams.slice().sort(function (a, b) { return b.pts - a.pts; }), champ = byPts[0] ? byPts[0].id : -1, top3 = byPts.slice(0, 3).map(function (t) { return t.id; });
  var order = S.teams.slice(), i, j, x; for (i = order.length - 1; i > 0; i--) { j = Math.floor(rnd() * (i + 1)); x = order[i]; order[i] = order[j]; order[j] = x; }
  var brk = null, dud = [];
  order.forEach(function (t) {
    var ready = !!(t.dev && t.dev.regReady);
    if (brk == null && rnd() < Math.min(CPT.brkMax, CPT.brkP * (ready ? CPT.brkPrep : 1) * (top3.indexOf(t.id) < 0 ? CPT.brkBack : 1))) { brk = t.id; return; }
    if (dud.length < CPT.dudN && rnd() < Math.min(CPT.dudMax, CPT.dudP * (ready ? 1 : CPT.dudPrep) * (t.id === champ ? CPT.dudChamp : 1))) dud.push(t.id);
  });
  S.cpt = { s: Y, brk: brk, dud: dud };
  S.teams.forEach(function (t) { if (t.dev) t.dev.cpt = t.id === brk ? { s: Y, k: 'brk' } : dud.indexOf(t.id) >= 0 ? { s: Y, k: 'dud' } : null; });
  if (typeof pushNews === 'function') {
    var tb = brk != null ? S.teams[brk] : null;
    if (tb) pushNews(S, { k: 'world', t: tb.id, s: Y, r: 0, cpt: 'brk', story: { kick: 'NEW CARS', kc: 'k-tech', col: tb.color, team: tb, head: tb.name + ' have found something the others missed', sub: 'A clever reading of the new rules gives the S' + Y + ' ' + tb.short + ' a step on the field. The rest will need time to understand it and copy it.' } });
    dud.forEach(function (id) { var t = S.teams[id]; pushNews(S, { k: 'world', t: t.id, s: Y, r: 0, cpt: 'dud', story: { kick: 'NEW CARS', kc: 'k-tech', col: t.color, team: t, head: t.name + '\'s new concept has not worked', sub: 'The S' + Y + ' car is off the pace on its first runs. The concept will take a season of development to fix.' } }); });
  }
  return S.cpt;
}
function cptOn(S) { return !CPT.off && S && S.mode === 'pro' && typeof regMeritOn === 'function' && regMeritOn(S); }
(function () {
  if (typeof regConcept !== 'function') return;
  var c0 = regConcept;
  regConcept = function (S, t, draw) {
    var o = c0.apply(this, arguments);
    try {
      if (!draw || !cptOn(S) || !(S.season + 1 >= S.regYear)) return o;   /* the draw on a major change only */
      var r = cptRoll(S);
      if (r.brk === t.id) { o.c += CPT.brkC; o.parts.brk = CPT.brkC; }
      else if (r.dud.indexOf(t.id) >= 0) { o.c -= CPT.dudC; o.parts.dud = -CPT.dudC; }
    } catch (e) { }
    return o;
  };
})();
