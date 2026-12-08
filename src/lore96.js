'use strict';
/* ===== Team lore for the story pack (2.15.0) =====
   Who each team is, where it came from, who it fights and what it is called: facts from before the career starts, written to be built
   on. The pack adds what happened since (titles and wins in this career, best season) and the engine story (works or customer, since
   when, who else uses it). A team that changed its name keeps its roots ("originally ..."). */
var LORE = {
  0: { owner: 'Brennhart AG, the German car maker; this is its works team', ident: 'Methodical and engineering-led; slow to react, but rarely makes the same mistake twice', era: 'Six titles, most of them in long spells of control once a rules cycle settles', rival: 'Scuderia Valerio, the old manufacturer duel', nick: 'the Esslingen machine' },
  1: { owner: 'founded by racer Edward Whitmore in a Banbury barn; still independent', ident: 'Proud, loud and orange; a privateer that beat the manufacturers for decades', era: 'Eight titles and the most wins of any British team, then a lost decade and a long rebuild', rival: 'Fairbourne Racing, the British privateer feud', nick: 'the Banbury orange' },
  2: { owner: 'founded by the Valerio family in Modena; builds its own engines and always has', ident: 'The oldest name on the grid and the most successful; every driver wants the red car once', era: 'Eleven titles and 243 wins, but the last golden run is a long time ago and the fans remember every year since', rival: 'Brennhart Motorsport, the manufacturer duel', nick: 'the Modena family' },
  3: { owner: 'an Austrian energy drink giant, which bought a failing team in 2005', ident: 'Aggressive, quick to change drivers, runs its own young-driver programme', era: 'Five titles in one breathless spell, won faster than anyone thought possible', rival: 'Brennhart Motorsport in the modern era', nick: 'the can' },
  4: { owner: 'founded by Frank Fairbourne and an engineer friend; sold by the family to an investment fund after money ran out', ident: 'A legendary name rebuilding with new money and old pride', era: 'Nine titles from its great decades, then years at the back while the family kept it alive', rival: 'Whitmore Racing, the British privateer feud', nick: 'the family team' },
  5: { owner: 'billionaire Victor Lane, who bought the team and built it a brand-new factory', ident: 'Ambitious and impatient; spends big and expects results now', era: 'Two wins in its whole history, both from small teams it used to be', rival: 'anyone it is spending more than and still losing to', nick: 'Lane\'s project' },
  6: { owner: 'Lumière Automobiles, the French car maker, with the country behind it', ident: 'Brilliant on its day, chaotic on most others; politics inside the team are a sport of their own', era: 'Two titles, a habit of finding great drivers, and a long list of principals who did not last', rival: 'itself, mostly', nick: 'les Bleus' },
  7: { owner: 'Kaze Motor, the Japanese manufacturer, run from its old rally base in Cologne', ident: 'Patient and methodical; plans in five-year steps and does not panic', era: 'No win yet since its first season in 2009; supplies engines to keep learning', rival: 'Lumière F1 Team, the other works team still searching', nick: 'the quiet works team' },
  8: { owner: 'a Swiss independent founded by Zürich engineer Ueli Brandt; careful with money', ident: 'Finds young talent, gives it a car, sells the contract on and starts again', era: 'One win, in the rain; known more for the drivers it brought up than for its results', rival: 'Ridgeline F1, the other small team fighting not to be last', nick: 'the talent school' },
  9: { owner: 'a group of American racing businessmen from Charlotte, the home of stock-car racing', ident: 'Scrappy, small budget, smart people; punches above its weight', era: 'The newest team on the grid (2016); no wins yet', rival: 'Alpenwerk Racing, at the back', nick: 'the underdog' }
};
/* the lines for one team: history, then the engine story */
function lorePackLines(S, t) {
  var m = typeof TEAMS !== 'undefined' ? TEAMS[t.id] : null, lo = LORE[t.id], L = [];
  if (m && !t.spec && S.mode === 'pro' && leagueOf(S) === 'f1') {
    var sh = t.sh || [], tit = sh.filter(function (x) { return x.pos === 1; }).length, wins = sh.reduce(function (a, x) { return a + (x.wins || 0); }, 0) + (sh.length && sh[sh.length - 1].s === S.season ? 0 : t.wins || 0);
    var best = sh.slice().sort(function (a, b) { return a.pos - b.pos; })[0];
    L.push('  History: ' + (m.name !== t.name ? 'originally ' + m.name + ', ' : '') + 'est. ' + m.founded + ', ' + m.base + ' · ' + m.titles + ' constructors\' titles and ' + m.wins0 + ' wins before this career' + (sh.length || wins ? ', ' + tit + ' and ' + wins + ' since' : '') + (best ? ' · best season since: P' + best.pos + (best.s || best.season ? ' (S' + (best.s || best.season) + ')' : '') : ''));
    if (lo) L.push('  Identity: ' + lo.ident + '. ' + (t.tko ? 'Owner: ' + t.tko.owner + ' since S' + t.tko.s + ' (before that: ' + lo.owner + ')' : 'Owner: ' + lo.owner) + '. Past: ' + lo.era + '. Rival: ' + lo.rival + '. Known as ' + lo.nick + '.');
  }
  if (t.eng && typeof engOn === 'function' && engOn(S)) {
    var sup = t.eng.sup, w = S.teams.filter(function (x) { return x.eng && x.eng.sup === sup && x.eng.works; })[0], cs = S.teams.filter(function (x) { return x.eng && x.eng.sup === sup && !x.eng.works && x !== t; });
    L.push('  Engine story: ' + (t.eng.works ? 'works team of ' + sup + (cs.length ? '; ' + sup + ' also supplies ' + cs.map(function (x) { return x.name; }).join(', ') : '; no customers') : 'customer of ' + sup + (w ? ' (works team ' + w.name + ')' : ' (no works team)') + ', pays $' + MFR.fee + 'M a season, runs the power unit 2 points down' + (cs.length ? '; also on ' + sup + ' power: ' + cs.map(function (x) { return x.name; }).join(', ') : '')) + (t.eng.since ? ' · since S' + t.eng.since : '') + '. No team develops its own engine; the manufacturer does.');
  }
  return L;
}
(function () {
  if (typeof spTeams !== 'function') return;
  var st0 = spTeams;
  spTeams = function (S) {
    var txt = st0.apply(this, arguments);
    try {
      var out = [];
      txt.split('\n').forEach(function (ln) {
        out.push(ln);
        if (/^\S/.test(ln)) { var m = ln.match(/\(([A-Z0-9]{2,4})\)/), t = m && S.teams.filter(function (x) { return x.short === m[1]; })[0]; if (t) lorePackLines(S, t).forEach(function (x) { out.push(x); }); }
      });
      return out.join('\n');
    } catch (e) { return txt; }
  };
})();
