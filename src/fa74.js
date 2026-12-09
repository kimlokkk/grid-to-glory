'use strict';
/* ===== Free agents and real retirement (2.7.9) =====
   Before: every driver who left the grid went into one list (S.retired) and showed as "Retired / departed". Most of the F1 ones had not
   retired at all: they lost their seat (the F1 market keeps six reserves, the rest were archived) and could never come back, even at 20.
   Former drivers who became team principals were picked from the same list.
   Now, by rule (no dice):
   - a driver with F1 starts who loses his seat under FA.age is a FREE AGENT: he goes back into the F1 market pool at each of the next
     FA.winters winters, like a reserve driver;
   - when FA.winters winters pass without a seat (or he reaches FA.age) he has stopped: RETIRED if he is FA.retAge or older by then,
     otherwise he has LEFT F1 (a young driver who goes to race elsewhere has not retired);
   - drivers who retire for age stay retired; only retired drivers can become team principals. */
var FA = { off: false, age: 34, winters: 2, retAge: 30 };
function faRaced(x) { return (x.cs && x.cs.starts > 0) || (x.worldHistory || []).some(function (h) { return h.league === 'f1' && h.starts > 0; }); }
function faSince(x) { return x.noSeat != null ? x.noSeat : (x.exitSeason != null ? x.exitSeason : x.s); }
/* 'fa' (free agent, can still be signed), 'retired', 'gone' (left F1 young, without a seat) or 'left' (released from the junior ladder without reaching F1) */
function faKind(S, x) {
  var why = x.exitReason;
  if (why == null) return 'retired';   /* classic careers: retirements only */
  if (why === 'Retired') return 'retired';
  if (!faRaced(x)) return 'left';
  if (FA.off) return 'retired';
  var s0 = faSince(x), age = (x.age || 30) + Math.max(0, S.season - (x.exitSeason != null ? x.exitSeason : s0));
  if (age < FA.age && S.season - s0 <= FA.winters && !x.tp) return 'fa';
  var at = (x.age || 30) + Math.max(0, faOut(x) - (x.exitSeason != null ? x.exitSeason : s0));   /* his age when he stopped */
  return x.tp || at >= FA.retAge ? 'retired' : 'gone';
}
/* the season a driver stopped for good: the one he retired in, or the last winter he could have been signed */
function faOut(x) {
  if (x.exitReason === 'Retired' || x.exitReason == null) return faSince(x);
  var s0 = faSince(x), a0 = (x.age || 30) - Math.max(0, (x.exitSeason != null ? x.exitSeason : s0) - s0);   /* his age when he lost the seat */
  return s0 + Math.max(0, Math.min(FA.winters, FA.age - a0));   /* the last winter he could have been signed */
}
function faLabel(S, x) {
  var k = faKind(S, x), s0 = faSince(x);
  return k === 'fa' ? 'Free agent · no seat since S' + (s0 + 1) : k === 'left' ? 'Left the junior ladder' : k === 'gone' ? 'Left F1 (no seat) · S' + faOut(x) : x.exitReason && x.exitReason !== 'Retired' ? 'Retired (no seat) · S' + faOut(x) : 'Retired · S' + s0;
}
(function () {
  /* keep the first season without a seat when a driver is archived again */
  if (typeof worldArchive === 'function') {
    var a0 = worldArchive;
    worldArchive = function (game, d, reason, league) {
      var r = a0.apply(this, arguments), c = (game.retired || []).filter(function (x) { return x.uid === d.uid; }).pop();
      if (c && reason !== 'Retired' && c.noSeat == null) c.noSeat = d.noSeat != null ? d.noSeat : game.season;
      return r;
    };
  }
  /* free agents go back into the F1 pool every winter they are eligible for */
  if (typeof worldNewSeason === 'function') {
    var w0 = worldNewSeason;
    worldNewSeason = function (game) {
      try {
        if (!FA.off && game.mode === 'pro' && game.world && game.world.advanced !== game.season && game.retired) {
          var v = worldView(game, 'f1'), live = {}; worldPeople(game).concat(game.drivers || [], game.reserves || []).forEach(function (d) { live[d.uid] = 1; });
          var back = game.retired.filter(function (x) { return !live[x.uid] && faKind(game, x) === 'fa'; });
          back.forEach(function (x) {
            game.retired.splice(game.retired.indexOf(x), 1);
            x.age += Math.max(0, game.season - x.exitSeason - 1);   /* the market ages him with the reserves this winter */
            x.noSeat = faSince(x); delete x.exitReason; delete x.exitSeason; delete x.league;
            x.team = -1; x.id = -1; x.vac = false; v.reserves.push(x);
          });
          game.faBack = back.map(function (x) { return x.uid; }).concat(game.faSigned || []); delete game.faSigned;   /* 2.16.8: and those signed in the season's market */
        }
      } catch (e) { }
      var r = w0.apply(this, arguments);
      /* who got a seat back, for the news */
      try {
        var ids = game.faBack || [], v1 = worldView(game, 'f1');
        v1.drivers.forEach(function (d) { if (ids.indexOf(d.uid) >= 0) { var yrs = game.season + 1 - (d.noSeat + 1); delete d.noSeat; if (typeof pushNews === 'function' && leagueOf(game) === 'f1') pushNews(game, { k: 'garage', kick: 'TRANSFER', t: d.team, s: game.season + 1, r: 0, head: d.name + ' is back in F1 with ' + v1.teams[d.team].name, sub: 'After ' + (yrs === 1 ? 'a season' : yrs + ' seasons') + ' without a race seat, he returns to the grid.' }); } });
        delete game.faBack;
      } catch (e) { }
      try { faNews(game); } catch (e) { }
      return r;
    };
  }
  /* only drivers who have really stopped become team principals */
  if (typeof exTPJoin === 'function') {
    var x0 = exTPJoin;
    exTPJoin = function (S, N) {
      var all = S.retired; if (!all) return x0.apply(this, arguments);
      var keep = all.filter(function (x) { return faKind(S, x) !== 'retired'; });
      /* the record's own season is when he stopped for good, so the 1-2 winter gap counts from his retirement */
      var shift = [];
      all.forEach(function (x) { if (faKind(S, x) === 'retired' && x.exitReason && x.exitReason !== 'Retired' && x.exitSeason != null) { shift.push([x, x.exitSeason]); x.exitSeason = faOut(x); } });
      S.retired = all.filter(function (x) { return keep.indexOf(x) < 0; });
      try { return x0.apply(this, arguments); }
      finally { shift.forEach(function (p) { p[0].exitSeason = p[1]; }); S.retired = all; }
    };
  }
})();
/* the news of who stopped this winter: retirements (for age, or after finding no seat) and young drivers leaving F1 */
function faNews(game) {
  if (typeof pushNews !== 'function' || leagueOf(game) !== 'f1') return;
  var v = worldView(game, 'f1'), next = { season: game.season + 1 }, N = game.season + 1;
  (game.retired || []).forEach(function (x) {
    if (x.exitSeason !== game.season || x.faNews === game.season || !faRaced(x)) return;
    var k = x.exitReason === 'Retired' ? 'retired' : faKind(next, x); if (k === 'fa') return;
    x.faNews = game.season;
    var tk = /^f1:(\d+)$/.exec(x.teamKey || ''), t = tk ? +tk[1] : (x.team >= 0 ? x.team : null), cs = x.cs || {};
    if (t != null && !v.teams[t]) t = null;
    if (k === 'retired') pushNews(game, { k: 'retire', n: x.name, a: x.age, t: t, w: cs.wins || 0, ti: cs.titles || 0, nd: x.exitReason !== 'Retired', s: N, r: 0 });
    else if (k === 'gone') pushNews(game, { k: 'garage', kick: 'DEPARTURE', t: t, s: N, r: 0, head: x.name + ' leaves F1', sub: 'No team found room for the ' + x.age + '-year-old' + (cs.starts ? ' after ' + cs.starts + ' starts' : '') + '. He will race elsewhere.' });
  });
}
