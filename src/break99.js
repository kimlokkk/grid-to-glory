'use strict';
/* ===== Summer break (2.16.0) =====
   After the halfway round (the same round the wind tunnel allowance is set again from the standings) the factories close, as in F1:
   the race after the break brings no R&D progress for anyone, manufacturers included. The break does not hand out pace: the catch-up
   for the teams behind is the new allowance, and the news now says it. One story: car pace ranking now against the start of the season,
   the biggest climber and faller, your team's allowance for the second half and where you stand against your target. You rest:
   fatigue back to zero. Pro F1 careers; older saves from the next season. No random numbers. */
var BRK = { v: 1 };
function brkOn(S, season) { return !!(S && S.mode === 'pro' && S.brk && (season != null ? season : S.season) >= S.brk.from && S.teams && S.teams[0] && !S.teams[0].spec && (typeof leagueOf !== 'function' || leagueOf(S) === 'f1')); }
function brkHalf(S) { return Math.ceil(seasonRounds(S) / 2); }
function brkOrder(S) { return S.teams.slice().sort(function (a, b) { return teamPace(b) - teamPace(a); }).map(function (t) { return t.id; }); }
/* the car pace order the season started with */
function brkSnap(S) { if (S && S.teams && brkOn(S)) S.brkRank0 = { s: S.season, o: brkOrder(S) }; }
function brkStory(S) {
  var now = brkOrder(S), r0 = S.brkRank0 && S.brkRank0.s === S.season ? S.brkRank0.o : null, p = S.drivers[S.pi], mine = p ? S.teams[p.team] : null;
  var pos = function (o, id) { return o.indexOf(id) + 1; }, mv = [];
  if (r0) S.teams.forEach(function (t) { mv.push({ t: t, d: pos(r0, t.id) - pos(now, t.id) }); });
  mv.sort(function (a, b) { return b.d - a.d; });
  var up = mv[0] && mv[0].d >= 2 ? mv[0] : null, dn = mv.length && mv[mv.length - 1].d <= -2 ? mv[mv.length - 1] : null, bits = [];
  if (up) bits.push(up.t.name + ' made the biggest step, #' + pos(r0, up.t.id) + ' to #' + pos(now, up.t.id) + ' in car pace.');
  if (dn) bits.push(dn.t.name + ' fell furthest, #' + pos(r0, dn.t.id) + ' to #' + pos(now, dn.t.id) + '.');
  if (!up && !dn) bits.push('The order has barely moved since the start of the season.');
  if (mine) {
    var me = 'Your ' + mine.name + ' car is #' + pos(now, mine.id) + (r0 ? ' (#' + pos(r0, mine.id) + ' at the start)' : '') + '.';
    if (typeof atrOn === 'function' && atrOn(S)) me += ' Wind tunnel allowance for the second half: ' + atrTxt(S, mine) + ', set from the standings now.';
    bits.push(me);
    if (p.obj && p.obj.ty === 'pos' && p.obj.tgt) { var dp = driverStandings(S).indexOf(p) + 1; bits.push('Target P' + p.obj.tgt + ', you are P' + dp + '.'); }
  }
  bits.push('Factories close for the break: no team gains anything from the next race\'s R&D.');
  return { head: 'Summer break: the factories close', sub: bits.join(' ') };
}
(function () {
  if (typeof devInSeason === 'function') {
    var di0 = devInSeason;
    devInSeason = function (S, round) {
      if (!brkOn(S)) return di0.apply(this, arguments);
      if (round === brkHalf(S) + 1) {   /* shutdown: the first race after the break moves no project and no power unit */
        var a = DEV.rate, b = typeof LEAD !== 'undefined' ? LEAD.rate : null, c = typeof MFR !== 'undefined' ? MFR.roundK : null;
        DEV.rate = 0; if (b != null) LEAD.rate = 0; if (c != null) MFR.roundK = 0;
        try { return di0.apply(this, arguments); } finally { DEV.rate = a; if (b != null) LEAD.rate = b; if (c != null) MFR.roundK = c; }
      }
      var r = di0.apply(this, arguments);
      try {
        if (round === 1 && !(S.brkRank0 && S.brkRank0.s === S.season)) brkSnap(S);
        if (round === brkHalf(S) && S.brkDone !== S.season && round < seasonRounds(S)) {
          S.brkDone = S.season;
          var st = brkStory(S);
          pushNews(S, { k: 'garage', kick: 'SUMMER BREAK', t: null, s: S.season, r: round, head: st.head, sub: st.sub, story: { kick: 'SUMMER BREAK', kc: 'k-reg', col: '#f59e0b', team: null, head: st.head, sub: st.sub } });
          var pl = typeof progressionPlayer === 'function' ? progressionPlayer(S) : null;
          if (pl && pl.mind) pl.mind.fatigue = 0;
        }
      } catch (e) { }
      return r;
    };
  }
  if (typeof newProCareer === 'function') { var n0 = newProCareer; newProCareer = function () { var g = n0.apply(this, arguments); try { if (g && g.mode === 'pro' && !g.brk) { g.brk = { v: BRK.v, from: g.season || 1 }; brkSnap(g); } } catch (e) { } return g; }; }
  if (typeof migrate === 'function') { var m0 = migrate; migrate = function () { var g = m0.apply(this, arguments); try { if (g && g.mode === 'pro' && !g.brk) g.brk = { v: BRK.v, from: (g.round || 0) === 0 ? (g.season || 1) : (g.season || 1) + 1 }; if (g && (g.round || 0) === 0 && !(g.brkRank0 && g.brkRank0.s === g.season)) brkSnap(g); if (typeof ruleNews === 'function') ruleNews(g); } catch (e) { } return g; }; }
  if (typeof startNewSeason === 'function') { var s0 = startNewSeason; startNewSeason = function (S) { var r = s0.apply(this, arguments); try { if (r !== false) brkSnap(S); } catch (e) { } return r; }; }
})();
