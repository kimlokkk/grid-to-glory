'use strict';
/* ===== 2.39.0 Pit crew for every F1 team (step 3 of MANAGER-DESIGN.md, cut down: no head of aero or race engineers;
   the technical director already designs every part and the AI has no such people).
   Before: an F1 stop was 2.35 s + |gauss| x 0.45 - prestige x 0.025, and 7% of stops went wrong (+2 to 6 s).
   Now each team has a crew rating r (0-100), first set from prestige (30 + 5 x prestige, a hashed +-8).
     mean   - (0.4 r/100 - 0.075)            r 50 = the old prestige-5 team; r 85 is 0.14 s quicker, r 30 0.08 s slower
     spread x (1.2 - 0.4 r/100)              a good crew is also more consistent
     wrong  0.095 - 0.0005 r                 r 50 = the old 7%
   Training, after every round: low -0.4 (saves $0.2M a race), standard 0, intensive +0.5 ($0.35M a race), and a pull of 3%
   toward the team's prestige level, so the league stays where it was. The AI picks by money (under 6% of its fund left: low; over 20% and a top team or a slipping crew: intensive) and prestige (no dice);
   the manager picks for his team (auto = the same rule). Season stats: average stop, best, stops gone wrong. ===== */
var CRW = { gain: { low: -0.4, std: 0, high: 0.5 }, cost: { low: -0.2, std: 0, high: 0.35 }, pull: 0.03, lo: 15, hi: 97,
  n: { low: 'Low budget', std: 'Standard', high: 'Intensive' }, d: { low: 'Saves money, the crew slips', std: 'Holds the level', high: 'Costs money, the crew improves' } };
function crwBase(t) { return clamp(30 + (t.prestige || 5) * 5, 30, 85); }
function crwOf(t) {
  if (!t || t.spec) return null;
  if (!t.crew) t.crew = { r: clamp(crwBase(t) + (hash01(t.id * 7 + 3, 31) - 0.5) * 16, 20, 95), n: 0, sum: 0, best: 0, bad: 0, hist: [] };
  return t.crew;
}
function crwMine(S, t) { return typeof offMyTeam === 'function' && offMyTeam(S) === t; }
function crwPlan(S, t) {
  if (crwMine(S, t) && S.mgr && S.mgr.crw && S.mgr.crw !== 'auto') return S.mgr.crw;
  var c = crwOf(t), f = t.fin, fund = f ? (f.fund || 50) : 50, av = f && typeof finAvail === 'function' ? finAvail(t) : fund;
  if (av < 0.06 * fund) return 'low';                                         /* money is short: the crew pays */
  if (av > 0.2 * fund && ((t.prestige || 5) >= 7 || c.r < crwBase(t) - 6)) return 'high';
  return 'std';
}
function crwRound(S) {
  if (!S || !S.teams || (S.teams[0] && S.teams[0].spec)) return;
  S.teams.forEach(function (t) {
    var c = crwOf(t); if (!c) return; var pl = crwPlan(S, t);
    c.r = clamp(c.r + CRW.gain[pl] + CRW.pull * (crwBase(t) - c.r) + (hash01(t.id * 13 + S.season * 7 + S.round, 37) - 0.5) * 0.6, CRW.lo, CRW.hi);
    c.plan = pl;
    if (t.fin && CRW.cost[pl]) t.fin.cash -= CRW.cost[pl];
  });
}
function crwStats(c) { return { avg: c.n ? c.sum / c.n : 0, n: c.n, best: c.best, bad: c.bad }; }
(function () {
  if (typeof crewTime === 'function') {
    var c0 = crewTime;
    crewTime = function (car, real) {
      var t = car && car.t, c = t && !t.spec ? crwOf(t) : null;
      if (!c) return c0.apply(this, arguments);
      var r = c.r / 100, ch = typeof TEAM_CHARS !== 'undefined' && TEAM_CHARS[t.char];
      var g = Math.abs(gauss()) * 0.45 * (1.2 - 0.4 * r), wrong = rnd() < 0.095 - 0.05 * r;
      var v = clamp(2.35 + g - (0.4 * r - 0.075) + (wrong ? rr(2, 6) : 0), 1.9, 9);
      if (ch && ch.crew) v = Math.max(1.9, v + ch.crew);
      if (real === true) { c.n++; c.sum += v; if (!c.best || v < c.best) c.best = v; if (wrong) c.bad++; }
      return v;
    };
  }
  if (typeof devInSeason === 'function') { var d0 = devInSeason; devInSeason = function (S) { var out = d0.apply(this, arguments); try { crwRound(S); } catch (e) { } return out; }; }
  if (typeof devWinter === 'function') {
    var w0 = devWinter; devWinter = function (S) {
      try { if (S.teams && !(S.teams[0] && S.teams[0].spec)) S.teams.forEach(function (t) { var c = crwOf(t); if (!c) return; var s = crwStats(c); c.hist.push({ s: S.season, avg: +s.avg.toFixed(2), best: +s.best.toFixed(2), bad: s.bad, r: Math.round(c.r) }); if (c.hist.length > 6) c.hist.shift(); c.n = 0; c.sum = 0; c.best = 0; c.bad = 0; }); } catch (e) { }
      return w0.apply(this, arguments);
    };
  }
})();
/* 2.89.2: what a stop costs right now, for the screen only: this crew's normal stop, half price under a safety car, 0.7 under a VSC
   (the engine's own factors). Never pitLossOf on a screen: it rolls the crew's time, so the number jumped and looking used up race dice. */
function pitEst(f, R) { return pitNorm(f, R) * (R.sc === 'SC' ? 0.5 : R.sc === 'VSC' ? 0.7 : 1); }
function pitNorm(f, R) {   /* the same without the safety car */
  var c = crwOf(f.t), r = c ? c.r / 100 : 0.5, ch = typeof TEAM_CHARS !== 'undefined' && TEAM_CHARS[f.t.char];
  var crew = f.crewT != null ? f.crewT : clamp(2.35 + 0.8 * 0.45 * (1.2 - 0.4 * r) - (0.4 * r - 0.075) + (ch && ch.crew || 0), 1.9, 9);
  return R.c.pit * P2.pitS + crew - 2.4;
}
/* ---------- the manager's Staff tab: the pit crew card ---------- */
function crwCss() {
  return '<style>.crw{border-radius:18px;background:radial-gradient(120% 140% at 85% 0%,#263463 0%,#141a33 45%,#0d1120 100%);color:#fff;padding:14px}.crw .ey{font:700 9.5px var(--disp);letter-spacing:.18em;text-transform:uppercase;color:#ffd24a}.crw h2{font:italic 700 26px/1 var(--disp);text-transform:uppercase;margin:6px 0 0;color:#fff}' +
    '.crw .top{display:flex;align-items:center;gap:14px;margin-top:8px}.crw .top>div:first-child{flex:1;min-width:0}.crw .sub{font-size:12px;opacity:.75;margin-top:4px}' +
    '.crw-ring{position:relative;width:92px;height:92px;flex:none}.crw-ring svg{width:100%;height:100%;transform:rotate(-90deg)}.crw-ring circle{fill:none;stroke-width:9}.crw-ring .bg{stroke:#ffffff1c}.crw-ring .fg{stroke-linecap:round}.crw-ring div{position:absolute;inset:0;display:grid;place-content:center;text-align:center}.crw-ring b{font:italic 700 26px/1 var(--disp)}.crw-ring small{font:700 8.5px var(--disp);letter-spacing:.14em;opacity:.7}' +
    '.crw-kp{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:12px}.crw-kp div{background:#ffffff12;border-radius:10px;padding:7px 8px}.crw-kp small{display:block;font:700 8.5px var(--disp);letter-spacing:.12em;text-transform:uppercase;opacity:.65}.crw-kp b{font:italic 700 19px/1.1 var(--disp)}.crw-kp em{display:block;font:700 9.5px var(--mono);font-style:normal;opacity:.7}' +
    '.crw-pl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:12px}.crw-pl button{border:2px solid #ffffff22;background:#ffffff0d;border-radius:12px;padding:8px 7px;text-align:left;cursor:pointer;color:#fff}.crw-pl button b{font:italic 700 12.5px var(--disp);text-transform:uppercase;display:block}.crw-pl button small{display:block;font-size:10.5px;opacity:.7;line-height:1.25;margin-top:3px}.crw-pl button em{display:block;font:700 10.5px var(--mono);font-style:normal;margin-top:5px;color:#ffd24a}' +
    '.crw-pl button.on{background:#ffd24a;border-color:#ffd24a;color:#1b1500}.crw-pl button.on em{color:#1b1500}.crw-pl button.on small{opacity:.8}' +
    '.crw-auto{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:10px;font-size:12px;opacity:.85}.crw-auto button{border:1px solid #ffffff44;background:none;color:#fff;border-radius:999px;padding:5px 11px;font:700 10.5px var(--disp);text-transform:uppercase;cursor:pointer}.crw-auto button.on{background:#ffd24a;color:#1b1500;border-color:#ffd24a}' +
    '.crw-lg{margin-top:12px;display:flex;flex-direction:column;gap:4px}.crw-lg div{display:grid;grid-template-columns:18px 1fr auto auto;gap:8px;align-items:center;font-size:12px;padding:3px 0}.crw-lg div i{width:10px;height:10px;border-radius:50%}.crw-lg div.me{color:#ffd24a;font-weight:700}.crw-lg div span:last-child{font:700 11px var(--mono);opacity:.8;width:46px;text-align:right}.crw-lg div u{text-decoration:none;font:700 11px var(--mono);opacity:.6}</style>';
}
function crwCard(S, t) {
  var c = crwOf(t); if (!c) return '';
  var st = crwStats(c), pl = crwPlan(S, t), set = (S.mgr && S.mgr.crw) || 'auto', C = 2 * Math.PI * 38, col = c.r >= 70 ? '#4fd18b' : c.r >= 45 ? '#ffd24a' : '#ff7a74';
  var all = S.teams.map(function (x) { return { t: x, c: crwOf(x) }; }).filter(function (x) { return x.c; }), rank = 1 + all.filter(function (x) { return x.c.r > c.r; }).length;
  var lgAvg = all.reduce(function (a, x) { return a + x.c.sum; }, 0) / Math.max(1, all.reduce(function (a, x) { return a + x.c.n; }, 0));
  var last = c.hist && c.hist.length ? c.hist[c.hist.length - 1] : null;
  var h = '<section class="crw"><div class="ey">Pit crew · #' + rank + ' of ' + all.length + '</div><div class="top"><div><h2>The crew</h2><div class="sub">' + (st.n ? st.n + ' stops this season' + (st.bad ? ', ' + st.bad + ' gone wrong' : ', none gone wrong') + '.' : 'No stops yet this season.' + (last ? ' Last season: ' + last.avg.toFixed(2) + ' s average.' : '')) + '</div></div>' +
    '<div class="crw-ring"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="bg" cx="50" cy="50" r="38"/><circle class="fg" cx="50" cy="50" r="38" stroke="' + col + '" stroke-dasharray="' + (C * c.r / 100).toFixed(1) + ' ' + C.toFixed(1) + '"/></svg><div><b>' + Math.round(c.r) + '</b><small>RATING</small></div></div></div>';
  h += '<div class="crw-kp"><div><small>Average</small><b>' + (st.n ? st.avg.toFixed(2) + 's' : '–') + '</b><em>grid ' + (lgAvg ? lgAvg.toFixed(2) + 's' : '–') + '</em></div><div><small>Best</small><b>' + (st.n ? st.best.toFixed(2) + 's' : '–') + '</b><em>this season</em></div><div><small>Gone wrong</small><b>' + (Math.round((0.095 - 0.0005 * c.r) * 100)) + '%</b><em>chance a stop</em></div></div>';
  h += '<div class="crw-pl" role="group" aria-label="Crew training">' + ['low', 'std', 'high'].map(function (k) {
    return '<button class="' + (pl === k ? 'on' : '') + '" data-act="crw-set" data-v="' + k + '" aria-pressed="' + (pl === k) + '"><b>' + CRW.n[k] + '</b><small>' + CRW.d[k] + '</small><em>' + (CRW.cost[k] > 0 ? '−$' + CRW.cost[k] + 'M' : CRW.cost[k] < 0 ? '+$' + (-CRW.cost[k]) + 'M' : '$0') + ' a race</em></button>';
  }).join('') + '</div>';
  h += '<div class="crw-auto"><span>' + (set === 'auto' ? 'The team runs it the way the AI teams do.' : 'Your call. Auto hands it back to the team.') + '</span><button class="' + (set === 'auto' ? 'on' : '') + '" data-act="crw-set" data-v="auto">Auto</button></div>';
  var top = all.slice().sort(function (a, b) { return b.c.r - a.c.r; });
  h += '<div class="crw-lg">' + top.slice(0, 3).concat(top.indexOf(all.filter(function (x) { return x.t === t; })[0]) >= 3 ? [all.filter(function (x) { return x.t === t; })[0]] : []).map(function (x) {
    var s2 = crwStats(x.c); return '<div class="' + (x.t === t ? 'me' : '') + '"><i style="background:' + x.t.color + '"></i><span>' + esc(x.t.name) + '</span><u>' + Math.round(x.c.r) + '</u><span>' + (s2.n ? s2.avg.toFixed(2) + 's' : '–') + '</span></div>';
  }).join('') + '</div>';
  return h + '</section>';
}
(function () {
  if (typeof mhqStaff === 'function') {
    var s0 = mhqStaff; mhqStaff = function (S, t) {
      var h = s0.apply(this, arguments), mark = '<div class="card"><span class="mhq-sec">The factory', i = h.indexOf(mark), card = crwCss() + crwCard(S, t);
      return i >= 0 ? h.slice(0, i) + card + h.slice(i) : h + card;
    };
  }
  if (typeof A === 'undefined') return;
  A['crw-set'] = function (d) { if (!S || !S.mgr || !offMyTeam(S)) return; S.mgr.crw = ['auto', 'low', 'std', 'high'].indexOf(d.v) >= 0 ? d.v : 'auto'; save(); render(); };
})();
