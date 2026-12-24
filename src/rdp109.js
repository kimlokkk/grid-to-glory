'use strict';
/* ===== R&D programme card (2.17.0): research for next year's car and the principal's plan, on screen =====
   Team screen (your team, next to the factory) and the paddock dossier of every F1 team (Performance tab).
   Shows: how the R&D is split between this car and next year's, race by race; a write-off; what is banked for the new car;
   readiness for new rules; the principal's diagnosis of the weak link and where the money went. Display only: no rule changes here. */
function rdpOn(S, t) { return !!(S && t && S.teams && S.teams[t.id] === t && t.dev && typeof rshOn === 'function' && rshOn(S)); }
function rdpPct(v) { return Math.round(clamp(v, 0, 100)); }
function rdpLink(S, t, k) {
  var val = function (x) { return k === 'td' ? leadRating('td', x.dev.td) : k === 'staff' ? clamp((x.dev.staff - 0.8) / 0.4 * 100, 0, 100) : clamp(((x.fac ? x.fac.lvl : 3) - 1) / 4 * 100, 0, 100); };
  var v = S.teams.map(val).sort(function (a, b) { return a - b; }), q = v[Math.min(v.length - 1, Math.floor(v.length * 0.75))], me = val(t);
  return { me: rdpPct(me), q: rdpPct(q), show: k === 'fac' ? (t.fac ? (typeof facName === 'function' ? facName(t) : t.fac.lvl.toFixed(1)) : '—') : (typeof staffShow === 'function' ? staffShow(rdpPct(me)) : rdpPct(me)) };
}
function rdpChart(h, total, wo) {
  var W = 300, H = 74, n = Math.max(total, 2), x = function (i) { return (i / (n - 1)) * W; }, y = function (v) { return H - v / 100 * H; };
  var pts = []; for (var i = 0; i < n; i++) if (h[i] != null) pts.push([x(i), y(h[i])]);
  var grid = [25, 50, 75].map(function (v) { return '<line x1="0" x2="' + W + '" y1="' + y(v) + '" y2="' + y(v) + '" class="g"/>'; }).join('');
  var line = '<line x1="0" x2="' + W + '" y1="' + y(80) + '" y2="' + y(80) + '" class="wo"/>';
  var body = '';
  if (pts.length) {
    var d = pts.map(function (p, j) { return (j ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' ');
    body = '<path class="a" d="' + d + ' L' + pts[pts.length - 1][0].toFixed(1) + ' ' + H + ' L' + pts[0][0].toFixed(1) + ' ' + H + ' Z"/><path class="l" d="' + d + '"/>' +
      '<circle class="now" cx="' + pts[pts.length - 1][0].toFixed(1) + '" cy="' + pts[pts.length - 1][1].toFixed(1) + '" r="3.5"/>';
    if (wo) body += '<line class="flag" x1="' + x(wo.r - 1).toFixed(1) + '" x2="' + x(wo.r - 1).toFixed(1) + '" y1="0" y2="' + H + '"/>';
  }
  return '<svg class="rdp-chart" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" role="img" aria-label="Share of R&amp;D on next year\'s car, race by race">' + grid + line + body + '</svg>';
}
function rdpHTML(t, dossier) {
  if (!rdpOn(S, t)) return '';
  var N = S.season, nx = N + 1, r = t.dev.rs && t.dev.rs.s === N ? t.dev.rs : null, sh = r ? r.sh : RSH.base, nxP = rdpPct(sh * 100), now = 100 - nxP;
  var rules = typeof leadRulesNext === 'function' && leadRulesNext(S), total = seasonRounds(S);
  var st = r && r.wo ? ['wo', 'Season written off'] : rules ? ['rules', 'Building for the new rules'] : sh >= 0.3 ? ['shift', 'Turning to S' + nx] : ['race', 'Racing S' + N];
  var d3 = typeof rd3Now === 'function' && rd3Now(S);   /* 2.54.0 R&D 3: Develop (this car) vs Research (next year's), no winter lottery */
  var tdR = leadRating('td', t.dev.td), q = (d3 ? rd3Q(t) : 0.8 + 0.4 * tdR / 100) * (typeof chnFac === 'function' ? chnFac(S, t, 'aero') : 1) * (rules ? RSH.rulesMul : 1);
  var est = typeof rshEst === 'function' ? rshEst(S, t) : 0;
  if (d3 && typeof rd3Carry === 'function') est += rd3Carry(S, t);
  var ready = !rules ? ['', 'No change'] : t.dev.regDecided ? (t.dev.regReady ? ['ok', 'Prepared'] : ['no', 'Not prepared']) : typeof rdyOf === 'function' && rdyOf(S, t) ? ['', rdyOf(S, t).pct + '% ready'] : ['', 'Decision mid-season'];
  var col = t.color || '#e2342b';
  var h = '<section class="card team-panel rdp rdp-' + st[0] + (dossier ? ' rdp-dos' : '') + '" style="--tc:' + esc(col) + '">';
  h += '<div class="rdp-head"><div><small>R&amp;D programme</small><h2>S' + N + ' car <i>vs</i> S' + nx + '</h2></div><span class="rdp-st"><i></i>' + st[1] + '</span></div>';
  h += '<div class="rdp-split"><div class="rdp-num"><b>' + now + '<u>%</u></b><span>' + (d3 ? 'Develop · S' + N + ' car' : 'This car · S' + N) + '</span></div><div class="rdp-num r"><b>' + nxP + '<u>%</u></b><span>' + (d3 ? 'Research · S' + nx + ' car' : 'Next car · S' + nx) + '</span></div></div>';
  h += '<div class="rdp-meter"><div class="rdp-bar" role="meter" aria-label="Share of R&amp;D on next year\'s car" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + nxP + '"><i class="c" style="width:' + now + '%"></i><i class="n" style="width:' + nxP + '%"></i><em style="left:80%"></em></div>';
  h += '<div class="rdp-bar-key"><span>Write-off line at 80%</span><span>' + (r && r.h && r.h.length ? 'Race by race' : 'Season not started') + '</span></div></div>';
  if (r && r.h && r.h.length) h += rdpChart(r.h, total, r.wo);
  var np = t.dev.np && t.dev.np.s === N ? t.dev.np.n : 0, ds = typeof devStatus === 'function' ? devStatus(t) : null, nm = { aero: 'Aero', engine: 'Engine', chassis: 'Chassis', rel: 'Reliability' };
  h += '<div class="rdp-pk"><div><small>Upgrades brought in S' + N + '</small><b>' + np + '</b></div>' + (ds && ds.k && !(r && r.wo) && S.round < total ? '<div class="r"><small>Next package</small><b>' + (nm[ds.k] || ds.k) + ' <i>' + Math.min(100, Math.round(ds.prog / ds.th * 100)) + '%</i></b></div>' : '<div class="r"><small>Next package</small><b>' + (r && r.wo ? 'S' + nx + ' car' : 'Winter car') + '</b></div>') + '</div>';
  h += '<div class="rdp-tiles"><div><small>Banked for S' + nx + '</small><b>≈ ' + est.toFixed(2) + ' s</b><span>' + (d3 ? 'research + unfinished project' : 'a lap on the new car') + '</span></div>' +
    '<div><small>Research quality</small><b>×' + q.toFixed(2) + '</b><span>' + (d3 ? 'director (steady, no luck)' : 'director') + ' · wind tunnel' + (rules ? ' · rules' : '') + '</span></div>' +
    '<div class="' + ready[0] + '"><small>Rules S' + nx + '</small><b>' + ready[1] + '</b><span>' + (rules ? (ready[0] === 'ok' ? 'softer fall' : ready[0] === 'no' ? 'bigger fall' : typeof rdyOf === 'function' && rdyOf(S, t) ? '100% by race ' + rdyBy(S) : 'principal decides') : 'same rules') + '</span></div></div>';
  if (typeof rshSplit === 'function') { try { var tops = {}; ['aero', 'engine', 'chassis'].forEach(function (k) { tops[k] = Math.max.apply(null, S.teams.map(function (x) { return x.car[k]; })); }); var sp = rshSplit(S, t, tops, true);
    h += '<p class="rdp-where"><small>Where the S' + nx + ' research goes</small>' + Object.keys(sp).map(function (k) { return '<span><b>' + Math.round(sp[k] * 100) + '%</b> ' + nm[k] + '</span>'; }).join('') + '</p>'; } catch (e) { } }
  if (d3) h += '<p class="rdp-where rdp-w3"><small>Winter</small><span>The S' + nx + ' car is this car plus what is banked above; then the whole grid moves together. No free winter package and no luck: you keep the gap you build.</span></p>';
  if (r && r.wo) h += '<p class="rdp-alert"><b>Written off after round ' + r.wo.r + '.</b> ' + (dossier ? 'This year\'s car' : 'Your car') + ' gets what is already built; the wind tunnel works on the S' + nx + ' car.</p>';
  var p = t.dev.dx && t.dev.dx.s === N && typeof tpdOn === 'function' && tpdOn(S) ? t.dev.dx : null;
  if (p) {
    var L = [['td', 'Technical director'], ['staff', 'Engineering staff'], ['fac', 'Facilities']];
    h += '<div class="rdp-plan"><div class="rdp-sub"><small>Principal\'s plan · before S' + N + '</small>' + (t.dev.tp ? '<span>' + esc(t.dev.tp.name) + '</span>' : '') + '</div>';
    h += '<div class="rdp-links">' + L.map(function (l) {
      var v = rdpLink(S, t, l[0]), weak = p.k === l[0];
      return '<div class="rdp-link' + (weak ? ' weak' : '') + '"><div class="rdp-link-top"><span>' + l[1] + '</span>' + (weak ? '<em>Weak link</em>' : '') + '<b>' + v.show + '</b></div><div class="rdp-gauge"><i style="width:' + v.me + '%"></i><u style="left:' + v.q + '%" title="Top quarter of the grid"></u></div></div>';
    }).join('') + '</div><div class="rdp-gauge-key"><span><u></u>Top quarter of the grid</span></div>';
    var inv = [['Facilities', p.fac], ['Staff', p.staff], ['Director fund', p.td]].filter(function (x) { return x[1] >= 0.5; });
    if (inv.length) h += '<div class="rdp-inv">' + inv.map(function (x) { return '<div><small>' + x[0] + '</small><b>$' + Math.round(x[1]) + 'M</b></div>'; }).join('') + '</div>' +
      '<p class="rdp-src">Funded by ' + [p.pool - p.div >= 0.5 ? '$' + Math.round(p.pool - p.div) + 'M the cost cap kept off the car' : '', p.div >= 0.5 ? '$' + Math.round(p.div) + 'M taken from the car budget' : ''].filter(Boolean).join(' and ') + '.</p>';
    else h += '<p class="rdp-src">' + (p.k === 'none' ? 'Nothing clearly behind the best teams: the money stays on the car.' : 'No money to spare above the cost cap this year: the plan waits for the budget.') + '</p>';
    var chips = [];
    if (p.k === 'td') chips.push('<span class="hunt">Hunting a director · offers up to +' + Math.round((tpdPrem(S, t, 'td') - 1) * 100) + '% pay</span>');
    if (p.k === 'none') chips.push('<span class="ok">No weak link</span>');
    if (!p.right) chips.push('<span class="doubt">Paddock view: insiders doubt the plan</span>');
    if (chips.length) h += '<div class="rdp-chips">' + chips.join('') + '</div>';
    h += '</div>';
  }
  if (!dossier) h += (typeof tgHelp === 'function' ? tgHelp('How does research for next year work?', '<p>A team brings an upgrade package when its factory has done enough work and it can pay for it: about six a season for a rich top team, two or three at the back. Every round the factory\'s work is split between this car and next year\'s. Normally 15% goes to next year, rising to about 40% in the last part of the season and more when new rules are coming. A principal who sees the season is lost (cannot catch the team one place up, not in the top three) writes it off and moves 80% or more to next year. What is banked becomes its own package on the new car: it is spread over the performance parts (at least 20% each, more to the parts furthest behind the best car and to what the director favours; a customer team leaves the engine to its supplier), it cannot fail, and only building the parts costs a little money (a team short of cash gets at least half). A team that cannot pay to build its next package moves the factory\'s unpaid work to next year\'s car instead of losing it (a strong principal saves nearly all of it). Writing off half a season usually costs about 0.05 s now and is worth about 0.1 s more on next year\'s car. Before new rules it also softens the fall. A strong director and wind tunnel make every hour of research worth more.</p>' + (d3 ? '<p><b>R&amp;D (from S' + S.rd3.from + ').</b> Develop is the work on this car; Research is the work on next year\'s. Next year\'s car starts from this one: everything you banked, plus half of a package that was not finished, is added in the winter. There is no free winter package and no luck in it, so a team that is ahead stays ahead unless the others out-research it. The whole grid still moves together each winter (the era rating shows how much faster everyone is), and parts can go past 99. A good director gets more out of every package and every hour of research; a weak one wastes some of it. Rules changes come when one car gets too far ahead.</p>' : '') + '<p>Each winter the principal also looks for the weak link (director, staff or facilities, against the best teams) and puts the money the cost cap keeps off the car into it. A weak principal can read it wrong.</p>') : '');
  return h + '</section>';
}
(function () {
  if (typeof tgFactory === 'function') { var f0 = tgFactory; tgFactory = function (t) { var h = f0.apply(this, arguments); try { h += rdpHTML(t, false); } catch (e) { } return h; }; }
})();
