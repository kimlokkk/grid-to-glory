'use strict';
/* ===== 2.56.0: a bought team keeps its factory, not its records (lineage) =====
   Before: after a takeover the team profile counted every season the old team raced in this career as the new team's (titles, wins,
   the History table) but dropped what came before the career (titles, wins, founded, base, blurb: teamMeta matches by name), and the
   old name was not shown anywhere. Now, as F1 counts it (Brawn's 2009 title stays Brawn's, Mercedes count from 2010):
     records    titles, wins and the History table of the profile count only the seasons under the current name
     lineage    a "Formerly" card lists each earlier name with its seasons, titles and wins (the original name keeps its records from
                before the career) and its own season table, in its own colour
     factory    the base and the year the factory opened stay; Founded shows the season the current name began
     story pack the TEAMS section names each team's earlier names and who bought it */
/* the names a team raced under, oldest first: { name, short, color, from, until } (from / until null when open) */
function linSegs(t) {
  var was = t.was || [], out = [], from = null;
  was.forEach(function (w) { out.push({ name: w.name, short: w.short, color: w.color, from: from, until: w.until }); from = w.until + 1; });
  out.push({ name: t.name, short: t.short, color: t.color, from: from, until: null, cur: true });
  return out;
}
function linIn(seg, s) { return (seg.from == null || s >= seg.from) && (seg.until == null || s <= seg.until); }
/* the original entry (data.js) when the team has been renamed */
function linOrig(t) { var m = typeof TEAMS !== 'undefined' ? TEAMS[t.id] : null, w = t.was && t.was[0]; return m && w && m.name === w.name ? m : null; }
function linCard(S, t) {
  var segs = linSegs(t); if (segs.length < 2) return '';
  var orig = linOrig(t), h = '<h4>Formerly</h4>';
  segs.slice(0, -1).reverse().forEach(function (g) {
    var rows = (t.sh || []).filter(function (r) { return linIn(g, r.s); }), first = g === segs[0] && orig;
    var titles = (first ? orig.titles || 0 : 0) + rows.filter(function (r) { return r.pos === 1; }).length, wins = (first ? orig.wins0 || 0 : 0) + rows.reduce(function (a, r) { return a + (r.wins || 0); }, 0);
    var span = (first && orig.founded ? orig.founded : g.from != null ? 'S' + g.from : rows.length ? 'S' + rows[0].s : '') + '–S' + g.until;
    var buy = (S.tko && S.tko.list || []).filter(function (x) { return x.id === t.id && x.s === g.until + 1; })[0];
    h += '<div class="card" style="border-left:4px solid ' + esc(g.color || '#888') + ';margin:6px 0;padding:8px 10px"><div class="row"><b>' + esc(g.name) + '</b><span class="mono dim">' + span + '</span></div>' +
      '<div class="dim" style="font-size:12px;margin:2px 0 4px">' + titles + ' title' + (titles === 1 ? '' : 's') + ' · ' + wins + ' win' + (wins === 1 ? '' : 's') + (buy ? ' · sold to ' + esc(buy.owner || buy.to) + ' after S' + g.until : '') + '</div>';
    if (rows.length) h += '<table class="t pf-hist"><thead><tr><th>Season</th><th class="r">Pos</th><th class="r">Wins</th><th class="r">Pts</th></tr></thead><tbody>' + rows.slice().reverse().map(function (r) { return '<tr><td class="mono">S' + r.s + '</td><td class="r mono">' + (r.pos === 1 ? '<b class="pur">P1</b>' : 'P' + r.pos) + '</td><td class="r mono">' + (r.wins || 0) + '</td><td class="r mono">' + (r.pts || 0) + '</td></tr>'; }).join('') + '</tbody></table>';
    h += '</div>';
  });
  return h;
}
/* what teamMeta gives for a renamed team: the factory (base, the year it opened in the blurb), no records from before the name */
function linMeta(t) {
  var segs = linSegs(t), cur = segs[segs.length - 1], orig = linOrig(t);
  return { name: t.name, base: orig ? orig.base : '', founded: 'S' + cur.from, titles: 0, wins0: 0, lin: true,
    blurb: (t.tko && t.tko.owner ? 'Owned by ' + t.tko.owner + ' since S' + cur.from + '. ' : '') + 'Races from the factory that was ' + segs[segs.length - 2].name + (orig && orig.founded ? ', opened in ' + orig.founded : '') + '.' };
}
function linRenamed(t) { return !!(t && t.was && t.was.length && !t.spec); }
/* run f with t.sh cut to the seasons under the current name */
function linCut(t, f) { if (!linRenamed(t)) return f(); var sh = t.sh, cur = linSegs(t).pop(); t.sh = (sh || []).filter(function (r) { return linIn(cur, r.s); }); try { return f(); } finally { t.sh = sh; } }
(function () {
  /* 2.56.1: every screen that reads the team's data.js entry (profile, team dossier, trophy room, HQ, paddock list) gets the lineage
     view; before, a renamed team fell back to the team object and showed its car numbers as the base ("[object Object]") */
  if (typeof teamMeta === 'function') { var tm0 = teamMeta; teamMeta = function (t) { if (linRenamed(t)) return linMeta(t); return tm0.apply(this, arguments); }; }
  if (typeof teamProfileHTML === 'function') { var p0 = teamProfileHTML; teamProfileHTML = function (id) {
    var t = typeof S !== 'undefined' && S.teams ? S.teams[id] : null, self = this, args = arguments;
    if (!linRenamed(t)) return p0.apply(this, arguments);
    var h = linCut(t, function () { return p0.apply(self, args); }), card = linCard(S, t), i = h.lastIndexOf('<button class="btn wide" data-act="mclose">');
    return i >= 0 ? h.slice(0, i) + card + h.slice(i) : h + card;
  }; }
  if (typeof pdTeamHTML === 'function') { var d0 = pdTeamHTML; pdTeamHTML = function (r) {
    var t = null; try { t = pdView(r.league).teams[r.index]; } catch (e) { }
    if (!linRenamed(t)) return d0.apply(this, arguments);
    var self = this, args = arguments, pp = pdPanel;
    pdPanel = function (title) { var h = pp.apply(this, arguments); return title === 'Season archive' ? h + pp('Formerly', 'The same factory, earlier names', linCard(S, t).replace('<h4>Formerly</h4>', ''), 'pd-span') : h; };
    try { return linCut(t, function () { return d0.apply(self, args); }); } finally { pdPanel = pp; }
  }; }
  if (typeof tgHistory === 'function') { var g0 = tgHistory; tgHistory = function (t) {
    var self = this, args = arguments; if (!linRenamed(t)) return g0.apply(this, arguments);
    return linCut(t, function () { return g0.apply(self, args); }) + '<section class="card team-panel">' + linCard(S, t) + '</section>';
  }; }
  if (typeof sprTeams === 'function') { var s0 = sprTeams; sprTeams = function (G) {
    var r = s0.apply(this, arguments);
    try { var L = (G.teams || []).filter(function (t) { return t.was && t.was.length && !t.spec; }).map(function (t) { var segs = linSegs(t); return t.name + ' (' + t.short + ', since S' + segs[segs.length - 1].from + (t.tko && t.tko.owner ? ', owner ' + t.tko.owner : '') + '): formerly ' + segs.slice(0, -1).reverse().map(function (g) { return g.name + ' (to S' + g.until + ')'; }).join(', '); });
      if (L.length) r += '\nLineage (a bought team keeps its factory; titles and wins stay with the old name):\n' + L.join('\n'); } catch (e) { }
    return r;
  }; }
})();
