/* ===== World history at the move to the pit wall (2.68.1) =====
   Becoming a principal swapped the player's seat to a stand-in before the season's world record was written,
   so the last season as a driver was filed without him: everyone below moved up one place, and the
   runner-up was filed as champion (a title he never won).
   Now the season is written first, and saves that already carry the shifted record are repaired once
   from each driver's own season line (sh), which was always right. */
var WHX = { v: 1, off: false };

/* the season record of the player's last F1 season, written while he still holds his seat */
function whxBefore(S) {
  if (WHX.off || !S || S.mode !== 'pro' || typeof mgrCan !== 'function' || !mgrCan(S)) return;
  if (typeof worldRecord === 'function' && typeof worldView === 'function') worldRecord(S, 'f1', worldView(S, 'f1'), false);
}
/* the stand-in only takes the seat for the winter: no place in a season he did not race */
function whxAfter(S, N) {
  if (WHX.off || !S || !S.mgr || S.mgr.fresh) return;
  S.drivers.forEach(function (d) {   /* the player's seat now holds the stand-in (S.pi is -1, the ghost) */
    d.worldHistory = d.worldHistory || [];
    if (!d.worldHistory.some(function (r) { return r.season === N && r.league === 'f1'; })) d.worldHistory.push({ season: N, league: 'f1', pos: null, points: 0, wins: 0, teamKey: d.teamKey, starts: 0 });
  });
  S.mgr.whx = WHX.v;
}
/* repair: the last season as a driver, from the season lines */
function whxRepair(S) {
  if (WHX.off || !S || S.mode !== 'pro' || !S.mgr || S.mgr.fresh || S.mgr.whx) return 0;
  var mine = (S.hist || []).filter(function (r) { return (r.league || 'f1') === 'f1' && !r.reserve && !r.inactive && r.pos; });
  var last = mine[mine.length - 1]; if (!last) { S.mgr.whx = WHX.v; return 0; }
  var N = last.season, u = S.mgr.uid, n = 0, ppl = typeof arPeople === 'function' ? arPeople(S) : [];
  var has = function (d) { return (d.worldHistory || []).some(function (r) { return r.season === N && r.league === 'f1'; }); };
  if (!ppl.some(function (d) { return d.uid !== u && has(d); })) return 0;   /* the season is not written yet: repaired once it is */
  S.mgr.whx = WHX.v;
  var me = (S.retired || []).concat(S.bench ? [S.bench] : []).filter(function (x) { return x && u && x.uid === u; });
  if (!me.length || me.some(has)) return 0;   /* written in full already */
  ppl.forEach(function (d) {
    if (d.uid === u) return;
    (d.worldHistory || []).forEach(function (r) {
      if (r.season !== N || r.league !== 'f1') return;
      var sh = (d.sh || []).filter(function (h) { return h.s === N && (h.league === 'f1' || !h.league); })[0];
      if (sh && sh.pos) { if (r.pos !== sh.pos) { r.pos = sh.pos; r.points = sh.pts != null ? sh.pts : r.points; n++; } }
      else if (r.pos != null && !r.points) { r.pos = null; r.starts = 0; n++; }   /* the stand-in */
    });
  });
  var tm = S.teams && S.teams[S.mgr.home], key = 'f1:' + (tm ? tm.id : S.mgr.home);
  me.forEach(function (x) { x.worldHistory = x.worldHistory || []; x.worldHistory.push({ season: N, league: 'f1', pos: last.pos, points: last.pts || 0, wins: last.wins || 0, teamKey: key, starts: 22 }); x.worldHistory.sort(function (a, b) { return a.season - b.season; }); });
  return n;
}

(function () {
  if (typeof mgrEnter === 'function') { var e0 = mgrEnter; mgrEnter = function (S) { var N = S && S.season; try { whxBefore(S); } catch (e) { } var ok = e0.apply(this, arguments); if (ok) { try { whxAfter(S, N); } catch (e) { } } return ok; }; }
  if (typeof worldPrepareAnnual === 'function') { var w0 = worldPrepareAnnual; worldPrepareAnnual = function (g) { var r = w0.apply(this, arguments); try { whxRepair(g); } catch (e) { } return r; }; }
  if (typeof migrate === 'function') { var m0 = migrate; migrate = function () { var g = m0.apply(this, arguments); try { whxRepair(g); } catch (e) { } return g; }; }
})();
