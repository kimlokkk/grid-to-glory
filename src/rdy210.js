'use strict';
/* ===== 3.2.0: ready for new rules is earned, not drawn =====
   Before: once half the season before a rules change was run, a dice roll said whether a team had started its new car in time: 20% to
   95% by the principal's rating as a builder. A principal who had put the whole wind tunnel on next year's car could still be told
   "not prepared". Being prepared is worth REGB.prep on the new concept, and more: a prepared team finds a breakthrough 1.6 times as
   often, an unprepared one gets it wrong 1.6 times as often (cpt151.js). Player: "dadu ni yang tak gemar ni".
   Now: the hours sent to next year's car count, race by race.
     work      the sum of the research share (rshShare: 15% to 100% a race) x how well the principal runs it: RDY.q[0] + RDY.q[1] x
               his rating as a builder / 100, so a rated 50 needs about a quarter more hours than an 80
     needed    RDY.need for each race up to the deadline (the same race as the old draw: 11 of 22)
     ready     the moment it gets there, and it stays; short of it at the deadline = not ready
   Every team, the same rule. The AI's hours are the ones it already sends (30% rising to 40% before new rules, more when it gives a
   season up), so a principal rated 66 or better is ready in time. That is 75% of the grid over 29 seasons; the old draw gave 76%.
   What the change itself does to the cars, its luck included, is as it was. No random numbers here. RDY.off puts the draw back;
   so does a career without the research split. A season already decided keeps its result. ===== */
var RDY = { v: 1, off: false, need: 0.3985, q: [0.6, 0.8] };
function rdyOn(S) { return !!(!RDY.off && S && S.teams && typeof rshOn === 'function' && rshOn(S) && typeof leadRulesNext === 'function' && leadRulesNext(S)); }
function rdyBy(S) { return Math.min(seasonMilestone(S, 5), seasonRounds(S) - 1); }
/* a manager's own team runs on the grid's average principal, as everywhere in development (tpr183.js: his decisions are the skill);
   the race already sees it that way, and the page has to ask the same question */
function rdyQ(t) {
  var me = typeof tprMe === 'function' && TPR.on && typeof S !== 'undefined' && S && S.mgr && S.mgr.tpr ? tprMe(S) : null, mine = me && t.dev.tp === me, k = mine ? me.skill : 0;
  if (mine) me.skill = S.mgr.tpr.nr || tprNeutral(S);
  try { return RDY.q[0] + RDY.q[1] * (typeof tpsR === 'function' ? tpsR(t, 'b') : leadTPRating(t)) / 100; } finally { if (mine) me.skill = k; }
}
function rdySum(S, t) {
  var r = t.dev && t.dev.rs, h = r && r.s === S.season && r.h || [], n = Math.min(S.round, rdyBy(S)), a = 0, i;
  for (i = 0; i < n; i++) a += (h[i] != null ? h[i] : 100 * RSH.base) / 100; return a;
}
/* the share the coming races will get if nothing is changed (what the screens call "at this setting") */
function rdyNext(S, t, sh, round) {
  var r = t.dev.rs, o = typeof offMine === 'function' && offMine(S, t) ? offState(S).rs : 'auto', tot = seasonRounds(S), want;
  if (r && r.s === S.season && r.wo || sh >= RSH.wo) return Math.max(sh, o === 'all' ? Math.min(1, sh + RSH.step) : sh);
  want = o === 'auto' ? rgwWant(S, t, RSH.base + 0.15 + 0.2 * round / tot) : o === 'now' ? RSH.base : OFF.research[o] || RSH.base;
  return clamp(sh + clamp(want - sh, -RSH.step, RSH.step), RSH.base, 1);
}
/* { pct now, by: the deadline race, at: the race it gets there (null = not in time), end: pct at the deadline, st: ok | no | on | short } */
function rdyOf(S, t) {
  if (!t || !t.dev || !rdyOn(S)) return null;
  var by = rdyBy(S), need = RDY.need * by, q = rdyQ(t), w = rdySum(S, t), pct = 100 * w * q / need, r = t.dev.rs, sh = r && r.s === S.season ? r.sh : RSH.base, at = null, i, x = w;
  if (t.dev.regDecided) return { pct: t.dev.regReady ? 100 : Math.min(99, Math.floor(pct)), end: t.dev.regReady ? 100 : Math.min(99, Math.floor(pct)), by: by, at: null, st: t.dev.regReady ? 'ok' : 'no' };
  for (i = S.round + 1; i <= by; i++) { sh = rdyNext(S, t, sh, i); x += sh; if (at == null && x * q >= need) at = i; }
  return { pct: Math.min(99, Math.floor(pct)), end: at != null ? 100 : Math.min(99, Math.floor(100 * x * q / need)), by: by, at: at, st: at != null ? 'on' : 'short' };
}
function rdyWord(S, t) {
  var x = rdyOf(S, t), Y = S.season + 1; if (!x) return null;
  return x.st === 'ok' ? ['Ready for the S' + Y + ' rules', 'New car started in time.'] : x.st === 'no' ? ['Not ready for the S' + Y + ' rules', 'Too few hours by race ' + x.by + '.'] :
    x.st === 'on' ? ['S' + Y + ' rules: ready after race ' + x.at, 'At this setting. Deadline: race ' + x.by + '.'] : ['S' + Y + ' rules: not ready in time', x.end + '% by race ' + x.by + '. Send more hours.'];
}
function rdyBand(S, t) {
  var x = rdyOf(S, t), w = x && rdyWord(S, t), o = x && typeof offMine === 'function' && offMine(S, t) ? offState(S) : null; if (!x) return '';
  if (x.st === 'on' && o && o.rs === 'auto' && o.rsReset && o.rsReset.s === S.season) w[1] = 'Back on Auto: ' + (o.rsReset.was === 'all' ? 'All in' : 'Next year') + ' was for last season only.';   /* the note this bar stands in for (rsx178.js) */
  if (x.st === 'short' && o && o.rs === 'auto' && o.rsReset && o.rsReset.s === S.season) w[1] = 'Back on Auto. ' + w[1];
  return '<div class="rdy r-' + x.st + '"><s>' + p3I(x.st === 'ok' ? 'medal' : 'cal') + '</s><span><b>' + w[0] + '</b><small>' + w[1] + '</small></span><strong>' + x.pct + '%</strong><u><i style="width:' + x.pct + '%"></i><em style="width:' + Math.max(0, x.end - x.pct) + '%"></em></u></div>';
}
/* the end of each race: teams that got there, and at the deadline the ones that did not */
function rdyRace(S, t, round) {
  var by = rdyBy(S), w = 0, h = t.dev.rs && t.dev.rs.s === S.season && t.dev.rs.h || [], i; if (t.dev.regDecided) return;
  for (i = 0; i < Math.min(round, by); i++) w += (h[i] != null ? h[i] : 100 * RSH.base) / 100;
  var ok = w * rdyQ(t) >= RDY.need * by; if (!ok && round < by) return;
  t.dev.regDecided = true; t.dev.regReady = ok;
  if (typeof offMine === 'function' && offMine(S, t) && typeof pushNews === 'function') pushNews(S, { k: 'garage', kick: 'NEW RULES', t: t.id, s: S.season, r: round, head: ok ? t.name + ' are ready for the S' + (S.season + 1) + ' rules' : t.name + ' are late on the S' + (S.season + 1) + ' car',
    sub: ok ? 'Enough wind tunnel hours went to the new car before the deadline, race ' + by + '.' : 'Too few wind tunnel hours went to the new car by race ' + by + '. The new concept starts a step behind.' });
}
function rdyPack(S) {
  if (!rdyOn(S)) return ''; var L = S.teams.map(function (t) { return { t: t, x: rdyOf(S, t) }; }).sort(function (a, b) { return (b.x.st === 'ok') - (a.x.st === 'ok') || b.x.pct - a.x.pct; });
  return '\nWork on the S' + (S.season + 1) + ' car: a team is ready for the new rules when it has sent enough wind tunnel hours to next year\'s car by race ' + rdyBy(S) + ' (a better principal needs fewer). No luck in it.\n' + L.map(function (o) { return '  ' + o.t.name + ': ' + (o.x.st === 'ok' ? 'ready' : o.x.st === 'no' ? 'not ready (' + o.x.pct + '%)' : o.x.pct + '% of the way'); }).join('\n');
}
(function () {
  if (typeof leadShelve === 'function') { var s0 = leadShelve; leadShelve = function (S, t, ranks, round, last) { if (t && t.dev && rdyOn(S)) rdyRace(S, t, round); return s0.apply(this, arguments); }; }
  if (typeof rgPackText === 'function') { var p0 = rgPackText; rgPackText = function (S) { var h = p0.apply(this, arguments); try { h += rdyPack(S); } catch (e) { } return h; }; }
})();
