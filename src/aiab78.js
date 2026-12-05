'use strict';
/* ===== Rivals' signature skills (2.8.0) =====
   Before: only the player had abilities (up to about 0.25s a lap, -8% tyre wear, -15% mistake risk); every AI driver had none,
   so a double world champion raced like a rookie with the same ratings. A simulation from a Legend save: 79% race wins with
   abilities, 29% without, in the same car.
   Now the best AI drivers in F1 earn signature skills by rule, from their F1 record before the season (no dice):
     a slot for OVR AIAB.ovr+, a title or AIAB.wins+ wins; +1 with a title; +1 with AIAB.wins2+ wins; at most AIAB.max
     a champion's first skill is Champion's Edge; the rest follow his strongest ratings (pace: Qualifying Instinct, racecraft:
     Race Rhythm, tyres: Tyre Savant, consistency: Composure, wet: Rain Craft)
     the same limits as the player's abilities (0.20s qualifying, 0.20s race, 0.15s wet, tyre wear and mistakes);
     only after AIAB.seasons F1 seasons: a champion of a new world must first become a veteran.
   Circuit mastery as the player's (1, 3, 5, 8, 12 visits: +0.02s and 1% fewer mistakes a level, on top of the cap): visits are his F1
   starts there in the race records, plus one a season for F1 seasons before the records (the player's count also has F3 and F2).
   A save part-way through a season gets them from the next season, so a title fight is not changed half-way. */
var AIAB = { off: false, seasons: 3, mastery: true, ovr: 88, wins: 10, wins2: 30, max: 3, cap: 0.20, wet: 0.15, tyre: 0.90, risk: 0.80 };   /* the player's own limits (abilityEffects) */
var AIAB_STAT = [['pace', 'qualifier'], ['race', 'racer'], ['tyre', 'tyrecraft'], ['cons', 'composure'], ['wet', 'raincraft']];
function aiabRecord(d) {
  var r = { titles: 0, wins: 0, seasons: 0 };
  (d.worldHistory || []).forEach(function (h) { if (h.league === 'f1') { r.wins += h.wins || 0; if (h.pos === 1) r.titles++; if (h.starts > 0) r.seasons++; } });
  return r;
}
function aiabSlots(d) {
  var r = aiabRecord(d), o = ovr(d);
  if (r.seasons < AIAB.seasons || (o < AIAB.ovr && !r.titles && r.wins < AIAB.wins)) return 0;
  return Math.min(AIAB.max, 1 + (r.titles ? 1 : 0) + (r.wins >= AIAB.wins2 ? 1 : 0));
}
function aiabOn(game) {
  if (AIAB.off || !game || game.mode !== 'pro' || game.sit || game.worldAI) return false;
  if (game.aiabFrom == null) game.aiabFrom = game.season + (game.round > 0 ? 1 : 0);
  return game.season >= game.aiabFrom && leagueOf(game) === 'f1';
}
/* the skills of one driver this season: fixed at the first look of the season */
function aiabIds(game, d) {
  if (!d || d.uid === game.playerUid) return [];
  if (d.aiab && d.aiab.s === game.season) return d.aiab.ids;
  var n = aiabSlots(d), ids = [];
  if (n) {
    if (aiabRecord(d).titles) ids.push('legend');
    AIAB_STAT.slice().sort(function (a, b) { return (d[b[0]] || 0) - (d[a[0]] || 0); }).forEach(function (x) { if (ids.length < n) ids.push(x[1]); });
  }
  d.aiab = { s: game.season, ids: ids };
  return ids;
}
function aiabEffect(ids) {
  var e = { q: 0, r: 0, wet: 0, risk: 1, tyre: 1, feedback: 0, mastery: 0 };
  ids.forEach(function (id) { var b = ABILITIES[id] && ABILITIES[id].effect; if (!b) return; e.q += b.q || 0; e.r += b.r || 0; e.wet += b.wet || 0; e.risk *= b.risk || 1; e.tyre *= b.tyre || 1; });
  e.q = Math.min(AIAB.cap, e.q); e.r = Math.min(AIAB.cap, e.r); e.wet = Math.min(AIAB.wet, e.wet);
  e.risk = Math.max(AIAB.risk, e.risk); e.tyre = Math.max(AIAB.tyre, e.tyre);
  return e;
}
/* F1 visits of every driver at a circuit: from the race records, plus one for each earlier F1 season with no records (cached per race) */
var AIAB_V = { k: null, m: null };
function aiabVisits(game, ci, d) {
  var c = CIRCUITS[ci]; if (!c) return 0;
  var k = game.season + ':' + game.round + ':' + ci + ':' + (game.rr || []).length;
  if (AIAB_V.k !== k) {
    var m = {}, rs = {};
    (game.rr || []).forEach(function (r) { if ((r.league || 'f1') !== 'f1') return; rs[r.s] = 1; if (r.circuitId !== c.key && r.ci !== ci) return; (r.c || []).forEach(function (x) { if (x[7]) m[x[7]] = (m[x[7]] || 0) + 1; }); });
    AIAB_V = { k: k, m: m, rs: rs };
  }
  var n = AIAB_V.m[d.uid] || 0;
  (d.worldHistory || []).forEach(function (h) { if (h.league === 'f1' && h.starts > 0 && !AIAB_V.rs[h.season]) n++; });
  return n;
}
(function () {
  if (typeof abilityEffects !== 'function') return;
  var a0 = abilityEffects;
  abilityEffects = function (game, ci, di) {
    if (di == null || di === game.pi || !aiabOn(game)) return a0.apply(this, arguments);
    var d = game.drivers[di]; if (!d) return a0.apply(this, arguments);
    var e = aiabEffect(aiabIds(game, d));
    if (AIAB.mastery && d.uid !== game.playerUid) { var lv = masteryLevel(aiabVisits(game, ci, d)); e.mastery = lv * 0.02; e.risk *= Math.pow(0.99, lv); }
    return e;
  };
})();
/* the winter news: who has new skills this season */
(function () {
  if (typeof startNewSeason !== 'function') return;
  var s0 = startNewSeason;
  startNewSeason = function (game) {
    var r = s0.apply(this, arguments);
    try { aiabNews(game); } catch (e) { }
    return r;
  };
})();
function aiabNews(game) {
  if (!aiabOn(game) || typeof pushNews !== 'function') return;
  var first = !game.aiabSeen, got = [];
  game.drivers.forEach(function (d) {
    var was = d.aiab ? d.aiab.ids.slice() : [], now = aiabIds(game, d), nw = now.filter(function (id) { return was.indexOf(id) < 0; });
    if (nw.length) got.push({ d: d, nw: nw, all: now });
  });
  game.aiabSeen = 1;
  if (!got.length) return;
  got.sort(function (a, b) { return b.all.length - a.all.length || ovr(b.d) - ovr(a.d); });
  var nm = function (id) { return ABILITIES[id].n; }, ln = function (d) { return d.name.split(' ').slice(-1)[0]; };
  if (first) {
    var top = got.slice(0, 3);
    pushNews(game, { k: 'garage', kick: 'PADDOCK', t: top[0].d.team, s: game.season, r: 0, head: 'The paddock answers back',
      sub: 'After seasons of studying the fastest laps on the grid, the leading drivers arrive with new weapons: ' + top.map(function (x) { return ln(x.d) + ' (' + x.all.map(nm).join(', ') + ')'; }).join('; ') + '.' });
    got = got.slice(3);
  }
  got.slice(0, 3).forEach(function (x) {
    pushNews(game, { k: 'garage', kick: 'SIGNATURE SKILL', t: x.d.team, s: game.season, r: 0, head: x.d.name + ' adds ' + x.nw.map(nm).join(' and '),
      sub: ABILITIES[x.nw[0]].d.replace(/ Uses one normal slot; active only as Legend\./, '') + ' He now races with ' + x.all.length + ' signature skill' + (x.all.length === 1 ? '' : 's') + '.' });
  });
}
/* profile panel */
function aiabPanelHTML(d) {
  if (typeof S === 'undefined' || !S || S.mode !== 'pro' || typeof pdPanel !== 'function' || d.uid === S.playerUid || AIAB.off) return '';
  if (!worldView(S, 'f1').drivers.some(function (x) { return x.uid === d.uid; })) return '';
  var on = aiabOn(S), ids = on ? aiabIds(S, d) : [];
  if (!ids.length) return '';
  var e = aiabEffect(ids);
  return pdPanel('Signature skills', ids.length + ' of ' + AIAB.max, '<div class="pd-tags">' + ids.map(function (id) { return '<span>' + esc(ABILITIES[id].n) + '</span>'; }).join('') + '</div><p class="pd-note">Together: ' +
    [e.q ? e.q.toFixed(2) + 's in qualifying' : '', e.r ? e.r.toFixed(2) + 's in the race' : '', e.wet ? 'up to ' + e.wet.toFixed(2) + 's in the wet' : '', e.tyre < 1 ? Math.round((1 - e.tyre) * 100) + '% less tyre wear' : '', e.risk < 1 ? Math.round((1 - e.risk) * 100) + '% fewer mistakes' : ''].filter(Boolean).join(', ') + '.</p>', 'pd-span');
}
/* story pack */
function aiabPackText(game) {
  if (!aiabOn(game)) return '';
  var v = worldView(game, 'f1'), L = [];
  v.drivers.forEach(function (d) { var ids = aiabIds(game, d); if (ids.length) L.push([d, ids]); });
  if (!L.length) return '';
  L.sort(function (a, b) { return b[1].length - a[1].length || ovr(b[0]) - ovr(a[0]); });
  return 'Rivals\' signature skills (earned from their F1 record; the player has his own abilities):\n' + L.map(function (x) {
    var r = aiabRecord(x[0]); return '- ' + x[0].name + ' (' + (v.teams[x[0].team] ? v.teams[x[0].team].short : '?') + ', OVR ' + ovr(x[0]) + (r.titles ? ', ' + r.titles + ' title' + (r.titles === 1 ? '' : 's') : '') + ', ' + r.wins + ' F1 wins): ' + x[1].map(function (id) { return ABILITIES[id].n; }).join(', ');
  }).join('\n');
}
(function () {
  if (typeof storyPackText !== 'function') return;
  var t0 = storyPackText;
  storyPackText = function (scope) {
    var t = t0.apply(this, arguments), x = '';
    try { x = aiabPackText(S); } catch (e) { x = ''; }
    if (!x) return t;
    var at = t.indexOf('## OFF THE GRID'); if (at < 0) at = t.indexOf(scope === 'review' ? '## HEADLINES' : '## NEWS');
    var sec = '## RIVALS\n' + x + '\n\n';
    return at >= 0 ? t.slice(0, at) + sec + t.slice(at) : t + '\n' + sec;
  };
})();
/* a save loaded before the first race of the season they start in (e.g. updated from an old version at R0) never had the winter
   when the news is given: give it on loading instead */
(function () {
  if (typeof migrate !== 'function') return;
  var m0 = migrate;
  migrate = function () {
    var o = m0.apply(this, arguments);
    try { if (o && o.mode === 'pro' && !o.aiabSeen && o.round === 0 && !o.live && aiabOn(o)) aiabNews(o); } catch (e) { }
    return o;
  };
})();
