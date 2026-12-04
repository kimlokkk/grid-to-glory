'use strict';
/* ===== Story pack: OFF THE GRID (2.7.10) =====
   A short section, in the normal story pack and the season review, about the people around the grid that the races do not show:
   F1 reserve drivers (who stands in for a banned driver), free agents waiting for a seat, older drivers close to retiring (the
   retirement score and its reasons), who left last winter and what they do now, and the juniors inspired by recent champions. */
function ogPackText(S) {
  if (!S || S.mode !== 'pro' || !S.world) return '';
  var L = [], v = worldView(S, 'f1'), nat = function (d) { return d.nat || '?'; }, tn = function (id) { return id != null && id >= 0 && v.teams[id] ? v.teams[id].short : ''; };
  var score = function (d) { if (typeof retParts !== 'function') return null; var dd = Object.create(d); dd.age = d.age + 1; var p = retParts(S, dd, v); return { v: Math.round(p.reduce(function (a, x) { return a + x[1]; }, 0)), p: p }; };
  /* reserves */
  var R = (v.reserves || []).filter(function (d) { return d.uid !== S.playerUid; });
  if (R.length) L.push('F1 reserve drivers (no race seat; the first stands in for a banned driver): ' + R.map(function (d, i) {
    return d.name + ' (' + nat(d) + ', ' + d.age + ', OVR ' + ovr(d) + (d.cs && d.cs.wins ? ', ' + d.cs.wins + ' F1 win' + (d.cs.wins === 1 ? '' : 's') : '') + (i === 0 ? ', first in line' : '') + ')';
  }).join('; ') + '.');
  /* free agents */
  var FAx = (S.retired || []).filter(function (x) { return typeof faKind === 'function' && faKind(S, x) === 'fa'; });
  if (FAx.length) L.push('Free agents (lost their F1 seat, in the market again next winter): ' + FAx.map(function (x) { var s0 = faSince(x); return x.name + ' (' + nat(x) + ', ' + x.age + ', no seat since S' + (s0 + 1) + (S.season - s0 >= FA.winters ? ', last chance this winter' : '') + ')'; }).join('; ') + '.');
  /* retirement watch: the older drivers, highest score first */
  if (typeof RET !== 'undefined' && !RET.off) {
    var W = v.drivers.concat(R).filter(function (d) { return d.uid !== S.playerUid && d.age + 1 >= RET.from; }).map(function (d) { return { d: d, s: score(d) }; }).filter(function (x) { return x.s && x.s.v >= -10; }).sort(function (a, b) { return b.s.v - a.s.v; }).slice(0, 5);
    if (W.length) L.push('Retirement watch (older drivers; a driver stops at ' + RET.need + ' or more at the end of the season, +' + RET.noSeat + ' if the market leaves him without a seat):\n' + W.map(function (x) {
      var d = x.d, res = v.drivers.indexOf(d) < 0;
      return '- ' + d.name + ' (' + (res ? 'reserve' : tn(d.team)) + ', ' + (d.age + 1) + ' at the end of the season): ' + x.s.v + ' · ' + x.s.p.map(function (q) { return q[0] + ' ' + (q[1] > 0 ? '+' : '') + Math.round(q[1]); }).join(', ');
    }).join('\n'));
  }
  /* who left last winter, and what they do now */
  var gone = (S.retired || []).filter(function (x) { return x.exitSeason === S.season - 1 && typeof faRaced === 'function' && faRaced(x) && faKind(S, x) !== 'fa'; });
  if (gone.length) L.push('Left F1 last winter: ' + gone.map(function (x) { var k = faKind(S, x), nx = typeof retNext === 'function' ? retNext(x) : null; return x.name + ' (' + (k === 'retired' ? 'retired' : 'left F1') + ' at ' + x.age + (nx ? ', now ' + nx.t.replace(/^now /, '') : '') + ')'; }).join('; ') + '.');
  /* the next generation */
  if (typeof genBoost === 'function' && !GEN.off) {
    var b = genBoost(S), tot = WORLD_NATIONS.reduce(function (s0, x) { return s0 + x[1]; }, 0), cap = GEN.share * tot, me = S.drivers[S.pi], mine = me && me.nat;
    /* only where it really changes who comes: your own nation, and any nation the titles at least double (a big nation is mostly capped) */
    var ks = Object.keys(b).filter(function (k) { var w0 = (WORLD_NATIONS.filter(function (x) { return x[0] === k; })[0] || [k, 0])[1], w1 = w0 ? Math.max(w0, Math.min(w0 + b[k], cap)) : Math.min(b[k], cap); return k === mine || !w0 || w1 >= 2 * w0; }).sort(function (x, y) { return (y === mine) - (x === mine) || b[y] - b[x]; });
    if (ks.length) {
      var who = {}; genTitles(S).forEach(function (t) { var a = S.season - t.s; if (a >= GEN.lag && a <= GEN.span) (who[t.nat] = who[t.nat] || {})[t.name] = 1; });
      var kids = {}; ['f3', 'f2'].forEach(function (l) { var lv = worldView(S, l); (lv.drivers || []).concat(lv.reserves || []).forEach(function (d) { if (b[d.nat] && d.uid !== S.playerUid) (kids[d.nat] = kids[d.nat] || []).push(d.name + ' (' + l.toUpperCase() + ', ' + d.age + ')'); }); });
      var nm = function (k) { return typeof natName === 'function' ? natName(k) : k; };
      L.push('Inspired by a champion (more new juniors from his nation): ' + ks.map(function (k) { var kk = kids[k] || []; return nm(k) + ', inspired by ' + Object.keys(who[k] || {}).join(' and ') + ': ' + (kk.length ? kk.length + ' in F3/F2 now (' + kk.slice(0, 5).join(', ') + (kk.length > 5 ? ' and ' + (kk.length - 5) + ' more' : '') + ')' : 'none in F3/F2 yet'); }).join('; ') + '.');
    }
  }
  return L.join('\n');
}
(function () {
  if (typeof storyPackText !== 'function') return;
  var t0 = storyPackText;
  storyPackText = function (scope) {
    var t = t0.apply(this, arguments), og = '';
    try { og = ogPackText(S); } catch (e) { og = ''; }
    if (!og) return t;
    var sec = '## OFF THE GRID\n' + og + '\n\n', at = t.indexOf(scope === 'review' ? '## HEADLINES' : '## NEWS');
    return at >= 0 ? t.slice(0, at) + sec + t.slice(at) : t + '\n' + sec;
  };
})();
