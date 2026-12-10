'use strict';
/* ===== The balance chain, phase 4 (2.17.0): the story pack says WHY the order is what it is =====
   A section "WHY THE ORDER IS WHAT IT IS" with, from the real numbers only:
     era        how old the rules are and what kind of field it is: "the car is king" when the fastest car is clearly ahead,
                "a tight field: the drivers make the difference" when the top cars are within a tenth
     each team  its car-pace place now and at the start of the season, and the causes the game knows about: a new director or principal
                (when they came and their rating), new owners' money, facilities, know-how per area, a breakthrough, research,
                a season written off and whether last year's write-off paid off; and its weakest link by the numbers
   Breakthroughs are news when they happen. Pro F1 careers with the chain on (S.chn). Read-only. */
function stRules(S) {
  var last = S.regLast && S.regLast.kind === 'major' ? S.regLast.season : (S.rdyn && S.rdyn.maj != null ? S.rdyn.maj : null);
  var age = last != null ? S.season - last + 1 : null;
  return age != null ? 'Year ' + age + ' of the current rules' + (last >= 1 ? ' (major change in S' + last + ')' : '') : 'Rules era: no major change recorded yet in this career';
}
function stEra(S) {
  var p = S.teams.map(function (t) { return teamPace(t); }).sort(function (a, b) { return b - a; }), s = function (x) { return (x * P2.carK).toFixed(2) + ' s'; };
  var g12 = p[0] - p[1], g14 = p[0] - p[3], kind;
  if (g12 * P2.carK >= 0.12) kind = 'The car is king: the fastest car is ' + s(g12) + ' a lap clear of the next.';
  else if (g14 * P2.carK <= 0.12) kind = 'A tight field at the front: the top four cars are within ' + s(g14) + ' a lap, so the drivers and the weekends make the difference.';
  else kind = 'Two or three cars fight at the front (fastest to fourth: ' + s(g14) + ' a lap).';
  var era = '', sec = S.chn ? (S.chn.sec || 0) - (S.chn.sec0 || 0) : 0, ds = S.chn && S.chn.dsec && S.chn.dsec.s === S.season ? S.chn.dsec.d : null;
  if (ds != null) era = ds >= 0 ? ' The S' + S.season + ' cars are ' + ds.toFixed(1) + ' s a lap faster than last year' + (sec > ds + 0.05 ? ' and ' + sec.toFixed(1) + ' s faster than when these rules began' : '') + '.' : ' New rules made the cars ' + (-ds).toFixed(1) + ' s a lap slower than last year.';
  return stRules(S) + '. ' + kind + era + ' Field spread, fastest to slowest: ' + s(p[0] - p[p.length - 1]) + '.';
}
/* the person's start at the team (season), or null */
function stSince(p, tid) { if (!p || !p.hist || !p.hist.length) return null; var h = p.hist[p.hist.length - 1]; return h.t === tid ? h.s : null; }
function stWeakest(S, t) {
  var n = S.teams.length, rank = function (f) { var v = f(t); return 1 + S.teams.filter(function (o) { return f(o) > v; }).length; };
  var links = [
    ['technical director', function (o) { return o.dev.td; }],
    ['principal', function (o) { return o.dev.tp ? o.dev.tp.skill : 1; }],
    ['engineering staff', function (o) { return o.dev.staff; }],
    ['facilities', function (o) { return o.fac ? o.fac.lvl : 3; }],
    ['money (R&D fund)', function (o) { return o.fin ? o.fin.fund : 0; }],
    ['know-how', function (o) { var k = o.dev.kn; return k ? (k.aero + k.chassis) / 2 : 0.5; }]
  ].map(function (l) { return { n: l[0], r: rank(l[1]) }; }).sort(function (a, b) { return b.r - a.r; });
  return links[0].r >= Math.ceil(n * 0.6) ? links[0].n + ' (P' + links[0].r + ' of ' + n + ')' : null;
}
function stTeam(S, t, rk0, rk) {
  var why = [], d = t.dev, N = S.season;
  var tdS = stSince(d.tdp, t.id), tpS = stSince(d.tp, t.id);
  if (tdS != null && N - tdS <= 2) why.push('director ' + d.tdp.name + ' (' + leadRating('td', d.td) + ') since ' + tdS);
  else if (d.tdp && !ST.compact) why.push('director ' + d.tdp.name + ' (' + leadRating('td', d.td) + ')');
  if (tpS != null && N - tpS <= 2) why.push('principal ' + d.tp.name + ' (' + leadTPRating(t) + ') since ' + tpS);
  if (t.tko && t.tko.left > 0) why.push('new owners\' money (' + t.tko.left + ' more season' + (t.tko.left === 1 ? '' : 's') + ')');
  if (t.fac && !ST.compact) why.push('facilities level ' + t.fac.lvl.toFixed(1));
  if (d.kn && !ST.compact) why.push('know-how aero ' + d.kn.aero.toFixed(2) + ', chassis ' + d.kn.chassis.toFixed(2));
  if (t._brk && t._brk.s === N) why.push('breakthrough on the ' + (t._brk.k === 'rel' ? 'reliability' : t._brk.k) + (t._brk.r ? ' (round ' + t._brk.r + ')' : ' (winter car)'));
  var rs = d.rs && d.rs.s === N ? d.rs : null;
  if (rs && rs.wo) why.push('WROTE OFF S' + N + ' after round ' + rs.wo.r + (ST.compact ? '' : ': the work goes to the S' + (N + 1) + ' car'));
  else if (rs && rs.sh >= 0.3 && rs.sh - stMedShare(S) >= 0.1) why.push(Math.round(rs.sh * 100) + '% of the R&D already on the S' + (N + 1) + ' car');
  var wo = (S.rsh && S.rsh.wo || []).filter(function (w) { return w.t === t.id && w.s === N - 1; })[0];
  if (wo && t.sh && t.sh.length) { var last = t.sh[t.sh.length - 1]; why.push('wrote off S' + (N - 1) + ' (finished P' + last.pos + '): ' + (rk < rk0 ? 'paying off so far' : 'not paying off yet') + ' (car-pace P' + rk0 + ' at the start of ' + N + ', P' + rk + ' now)'); }
  var rp = d.rsp && d.rsp.s === N ? d.rsp : null;
  if (rp && !ST.compact && rp.got >= 0.5) why.push('research into this car +' + rp.got.toFixed(1) + ' pace (' + Object.keys(rp.sp || {}).map(function (k) { return k + ' ' + Math.round(rp.sp[k] * 100) + '%'; }).join(', ') + ')' + (rp.brk >= 0.3 ? ', incl. unpaid work saved when broke' : ''));
  if (rs && rs.brk >= 0.3 && !ST.compact) why.push('out of money: unpaid work moved to the S' + (N + 1) + ' car');
  var w = stWeakest(S, t); if (w) why.push('weakest link: ' + w);
  return t.name + ': car pace P' + rk + (rk0 !== rk ? (ST.compact ? ' (from P' + rk0 + ')' : ' (P' + rk0 + ' at the start of the season)') : '') + '. ' + why.join('; ') + '.';
}
function stMedShare(S) { var v = S.teams.map(function (t) { return t.dev.rs && t.dev.rs.s === S.season ? t.dev.rs.sh : 0; }).sort(function (a, b) { return a - b; }); return v[v.length >> 1]; }
var ST = { compact: false, reviewCompact: false };   /* 2.18.1: the review pack is full length (the player feeds it to an AI to write the story; 20K was an old cap). reviewCompact true brings back the short team lines */
function stPackText(S) {
  if (!(typeof chnOn === 'function' && chnOn(S))) return '';
  var list = S.teams.slice().sort(function (a, b) { return teamPace(b) - teamPace(a); });
  var start = S.paceS && S.paceS.s === S.season ? S.paceS.p : null;
  var rk0 = function (t) { if (!start) return list.indexOf(t) + 1; var v = start[t.id], n = 1; start.forEach(function (x) { if (x > v) n++; }); return n; };
  var med = stMedShare(S), rules = typeof leadRulesNext === 'function' && leadRulesNext(S);
  var L = [stEra(S) + (med >= 0.25 ? ' ' + (rules ? 'New rules next year: ' : 'Late in the season: ') + 'teams already put about ' + Math.round(med * 100) + '% of their R&D into the S' + (S.season + 1) + ' car.' : ''), '', 'Teams in car-pace order (causes are facts from the game; how much each one mattered is for the writer to weigh):'];
  list.forEach(function (t, i) { L.push('- ' + stTeam(S, t, rk0(t), i + 1)); });
  var wo = (S.rsh && S.rsh.wo || []).filter(function (w) { return w.s === S.season; });
  if (wo.length) L.push('', 'Seasons written off this year: ' + wo.map(function (w) { return S.teams[w.t].name + ' after round ' + w.r + ' (P' + w.pos + ' then)'; }).join('; ') + '.');
  return L.join('\n');
}
/* a breakthrough is news */
function stBrkNews(S, t) {
  var b = t._brk; if (!b || b.news || typeof pushNews !== 'function') return; b.news = 1;
  var part = b.k === 'rel' ? 'reliability' : b.k;
  pushNews(S, { k: 'garage', kick: 'GARAGE', t: t.id, s: b.s, r: b.r || 0, head: t.name + ' find a breakthrough on the ' + part,
    sub: (t.dev.tdp ? t.dev.tdp.name + '\'s' : 'The') + ' ' + (b.r ? 'new package' : 'winter car') + ' brings far more than the simulations promised.' });
}
(function () {
  if (typeof devPackage === 'function') { var d0 = devPackage; devPackage = function (S, t) { var r = d0.apply(this, arguments); try { if (t && t._brk && !t._brk.news && S.mode === 'pro' && !S.worldAI) stBrkNews(S, t); } catch (e) { } return r; }; }
  if (typeof storyPackText !== 'function') return;
  var t0 = storyPackText;
  storyPackText = function (scope) {
    var t, x = '';
    try { ST.compact = scope === 'review' && ST.reviewCompact; t = t0.apply(this, arguments); try { x = stPackText(S); } catch (e) { x = ''; } } finally { ST.compact = false; }   /* compact covers the whole review pack (other sections read ST.compact too) */
    if (!x) return t;
    var at = t.indexOf('## REGULATIONS'); if (at < 0) at = t.indexOf(scope === 'review' ? '## HEADLINES' : '## NEWS');
    var sec = '## WHY THE ORDER IS WHAT IT IS\n' + x + '\n\n';
    return at >= 0 ? t.slice(0, at) + sec + t.slice(at) : t + '\n' + sec;
  };
})();
