'use strict';
/* ===== 3.4 The driver career on a phone: settings, the season review, the winter, retirement, a new driver =====
   Presentation only: every number and every action is the old one, and an error falls back to the old page. Styles: "The rest" in src/p3/d3.css.
   D3.st: xt = the settings tab, rv = the review tab, rs = its table, rk = the race in a sheet, wt = the winter tab, qt = the retirement tab, ct = the helmet tab, sh = the open sheet. */
function d3eOn() { return D3.on && p3qOn(); }
function d3ePro() { return d3eOn() && !!S && S.mode === 'pro' && S.pi >= 0 && !S.mgr && !!me() && !!myTeam(); }
var D3E_BAR = '<svg viewBox="0 0 24 24" fill="none"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
function d3eTop(a, b, mid, menu) { return '<header class="pht vht"><div class="ph1"><span><small>' + a + '</small><b>' + b + '</b></span></div><div class="vwx">' + (mid || '') + '</div>' + (menu || '<button class="phm" ' + d3Set('sh|menu') + ' aria-label="Menu">' + D3E_BAR + '</button>') + '</header>'; }
function d3eShow(key, t, top, body, foot, sh) {
  if (D3.st.eS !== key) { D3.st.eS = key; }
  p3Load(); p3Url('bg_track'); p3Style(['dlg', 'ph', 'vw', 'd3']);
  return '<div class="ph vw d3 d9 d9-' + key + '" style="' + p3Vars(t) + '">' + top + '<main class="qm" data-k="d9-' + key + '">' + body + '</main>' + (foot || '') + (sh || '') + '</div>';
}
/* a new screen starts without an open sheet */
function d3eFresh(key) { if (D3.st.eS !== key) { D3.st.eS = key; D3.st.sh = ''; } }
function d3eNums(L) { return '<div class="d9n" style="--n:' + L.length + '">' + L.map(function (x) { return '<div><b>' + x[0] + '</b><small>' + x[1] + '</small></div>'; }).join('') + '</div>'; }
function d3eLine(ic, a, b, r, act) { return act ? d3Row(ic, a, b, act, r || '') : '<div class="drw d9l"><s>' + ic + '</s><span><b>' + a + '</b><small>' + b + '</small></span><em>' + (r || '') + '</em></div>'; }
function d3eGoal(x) { return esc(p3Sen2(p3Pp(x)).replace(/ in the championship$/, '')); }
function d3eOk(ok) { return ok ? '<u class="d9k"></u>' : '<u class="d9k no"></u>'; }
function d3eMenu(t) { return D3.st.sh === 'menu' ? d3Menu(S, t) : ''; }

/* ---------- settings ---------- */
function d3Settings(S) {
  var y = D3.st.xt || 'g', o = S.settings || {}, k = D3.st.sh, sh = '', h = '';
  var sw = function (ic, a, b, on, act) { return '<div class="d9s"><s>' + ic + '</s><span><b>' + a + '</b><small>' + b + '</small></span><button class="d9t' + (on ? ' on' : '') + '" role="switch" aria-checked="' + !!on + '" aria-label="' + a + '" data-act="' + act + '"><i></i></button></div>'; };
  if (y === 'g') {
    var hl = { guided: 'Tips on, and you make the race decisions.', casual: 'Your engineer decides the pit stops. No mini games.', expert: 'You decide everything, with mini games. No tips.' }, dk = typeof p3Dark === 'function' && p3Dark();
    h = '<section class="qc d9h1"><h3 class="qh">How much help</h3><div class="qsg">' + ['guided', 'casual', 'expert'].map(function (x) { return '<button class="' + (o.style === x ? 'on' : '') + '" aria-pressed="' + (o.style === x) + '" data-act="onb-style" data-v="' + x + '">' + x.charAt(0).toUpperCase() + x.slice(1) + '</button>'; }).join('') + '</div><p class="dtx">' + (hl[o.style] || 'Pick one, or set each switch below.') + '</p></section>' +
      '<section class="drl d9g">' + sw(p3I('gun'), 'You call the pit stops', 'Off: your engineer decides', o.ask, 'ask') + sw(p3I('flag'), 'Mini games', 'Start, overtakes and more', o.mini, 'mini') + sw(p3I('horn'), 'Sound', 'Buttons and race moments', SND.on, 'snd-toggle') + sw(p3I('radio'), 'Tips', 'Short help on new screens', o.tips !== false, 'tips-toggle') + sw(P3_SVG.moon, 'Dark race screen', 'For playing at night', dk, 'd3-dk') + '</section>' +
      tvSet() +
      '<section class="drl">' + d3Row(p3I('wheel'), 'How to drive', 'Pace, tyres, energy and weather', 'data-act="driving-guide"') + d3Row(p3I('news'), 'Word list', 'What the racing words mean', 'data-act="glossary"') + d3Row(p3I('watch'), 'Touch check', 'Your screen delay: ' + Math.round(MGT.lat) + ' ms', 'data-act="calib"') + '</section>';
  } else {
    var p = me(), n = seasonRounds(S);
    h = '<section class="d9c">' + '<i>' + helmetSVG(p, 88) + '</i><span><small>Saved on this phone</small><b>' + esc(p.name) + '</b><p>Season ' + S.season + ', ' + (S.round >= n ? 'all ' + n + ' races done' : 'round ' + (S.round + 1) + ' of ' + n) + '</p></span></section>' +
      p3qNote('warn', 'Your browser can lose this save', 'Keep a copy as a file, in Drive or in Files.', 'am') +
      '<section class="drl">' + d3Row(P3_BOX, 'Save to a file', 'Keep it safe, or move it to another phone', 'data-act="p3-file"') + d3Row(p3I('deal'), 'Copy as a code', 'To paste somewhere else', 'data-act="p3-code"') + d3Row(p3I('up'), 'Load a save', slotFree() ? 'It goes into a free slot' : 'It replaces this career', 'data-act="import"') + d3Row(p3I('news'), 'Story pack', 'Your last race and season as text', 'data-act="sp-open"') + '</section>' +
      '<section class="drl">' + d3Row(p3I('rflag'), 'Retire from racing', 'Ends this driver\'s career', d3Set('sh|ret')) + d3Row(p3I('warn'), 'Delete this career', slotN() > 1 ? 'Your other careers stay' : 'Start again from nothing', d3Set('sh|del')) + '</section>';
    if (k === 'ret') sh = d3Ask('Retire?', 'rflag', 'Your driving career ends here', 'You go to the Hall of Fame. You cannot race again with this driver.', 'Retire from racing', 'data-act="retire"');
    if (k === 'del') sh = d3Ask('Delete this career?', 'warn', 'You cannot get it back', 'Save it to a file first if you may want it later.', 'Delete it', 'data-act="wipe-go"', 'data-act="d3-qx"');
  }
  return [d3Seg([['g', 'Game'], ['s', 'Saves']], y, 'xt') + h, sh];
}
D3.ph.settings = { html: d3Settings };

/* ---------- the season review ---------- */
function d3eResults(S) { var R = {}; p3Rows(S, leagueOf(S), S.season).forEach(function (e) { R[e.r] = e; }); return R; }
function d3eHero(S, pos, small, line, nums) {
  var p = me(), t = myTeam(), ch = pos === 1, l = leagueOf(S);
  return '<section class="d9r' + (ch ? ' ch' : pos <= 3 ? ' po' : '') + '">' + (pos <= 3 ? p3eConf(ch ? 120 : 50, 1, t.color) : '') + '<div class="t"><small>' + small + '</small><h1>' + (ch ? l === 'F1' || l === 'f1' ? 'World champion' : l.toUpperCase() + ' champion' : p3Ord(pos)) + '</h1><p>' + line + '</p></div><i class="hm">' + helmetSVG(p, 200) + '</i>' + (ch ? '<s class="cu">' + p3Cup('gold') + '</s>' : '') + d3eNums(nums) + '</section>';
}
function d3Review(S, t) {
  var c = fnlCtx(), y = D3.st.rv || 's', l = leagueOf(S), p = c.p, R = d3eResults(S), n = seasonRounds(S), h = '', sh = d3eMenu(t), aw = p3AwOf2(S), my = aw ? aw.list.filter(function (x) { return x.w === p.name; }) : [], rows = [], i;
  for (i = 0; i < n; i++) if (R[i]) rows.push({ r: i, e: R[i], m: d3Mine(R[i]) });
  var ran = rows.filter(function (x) { return x.m; }), fin = ran.filter(function (x) { return x.m[2]; }), poles = ran.filter(function (x) { return x.m[4] === 1; }).length, outs = ran.length - fin.length;
  if (y === 's') {
    var met = fnlMet(c), mate = mateOf(S, p), up = fin.slice().sort(function (a, b) { return (b.m[4] - b.m[2]) - (a.m[4] - a.m[2]); })[0], L = [];
    h = d3eHero(S, c.dp, esc(l === 'f1' ? 'Formula 1' : l.toUpperCase()) + ', season ' + S.season, c.dp === 1 ? c.ds[1] ? p3Pl(p.pts - c.ds[1].pts, 'point') + ' ahead of ' + esc(p3Last(c.ds[1])) : 'You did it' : esc(p3Last(c.lead)) + ' won it, ' + p3Pl(c.gapL, 'point') + ' ahead', [[p.pts || 0, 'Points'], [p.wins || 0, p.wins === 1 ? 'Win' : 'Wins'], [p.pods || 0, 'Podiums'], [poles, poles === 1 ? 'Pole' : 'Poles']]);
    if (c.obj && met != null) L.push(d3eLine(d3eOk(met), d3eGoal(c.obj.txt), met ? 'Your goal, done' : 'Your goal, missed', p3Ord(c.dp)));
    L.push(d3eLine(p3Logo(t, 34), esc(p3Short(t)), c.tgt ? c.tp <= c.tgt ? 'The board wanted ' + p3Ord(c.tgt) + ', done' : 'The board wanted ' + p3Ord(c.tgt) + ', missed' : p3Pl(t.pts || 0, 'point') + ' together', p3Ord(c.tp)));
    if (mate) { var gm = (p.pts || 0) - (mate.pts || 0); L.push(d3eLine('<i class="hh">' + p3Fc(mate) + '</i>', gm > 0 ? 'You beat ' + esc(p3Last(mate)) : gm ? esc(p3Last(mate)) + ' beat you' : 'Level with ' + esc(p3Last(mate)), 'Your team-mate, ' + p3Pl(mate.pts || 0, 'point'), (gm > 0 ? '+' : gm < 0 ? '−' : '') + Math.abs(gm))); }
    if (up && up.m[4] - up.m[2] > 2) L.push(d3eLine(p3I('up'), 'Best drive: ' + esc(p3Gp((circuitFor(S, up.e.ci) || CIRCUITS[up.e.ci]).name)), 'From ' + p3Ord(up.m[4]) + ' to ' + p3Ord(up.m[2]), '+' + (up.m[4] - up.m[2]), d3Set('sh|rr|rk|' + up.r)));
    if (my.length) L.push(d3eLine(p3Cup('gold'), my.length === 1 ? 'You won an award' : 'You won ' + my.length + ' awards', my.slice(0, my.length > 2 ? 1 : 2).map(function (x) { return (P3_AWN[x.k] || [x.n])[0]; }).join(', ') + (my.length > 2 ? ' and more' : ''), '', d3Set('rv|a')));
    h += '<section class="drl d9f">' + L.join('') + '</section>';
  } else if (y === 'r') {
    var sum = fin.reduce(function (a, x) { return a + x.m[2]; }, 0), best = fin.reduce(function (a, x) { return Math.min(a, x.m[2]); }, 99);
    h = '<section class="d9b">' + d3eNums([[fin.length ? (sum / fin.length).toFixed(1).replace(/\.0$/, '') : '–', 'Average finish'], [fin.length ? p3Ord(best) : '–', 'Best'], [outs, 'Not finished']]) + '</section><section class="d9q">' + rows.map(function (x) { var m = x.m, k = !m ? 'na' : !m[2] ? 'xo' : m[2] === 1 ? 'c1' : m[2] <= 3 ? 'c3' : m[3] ? 'cp' : ''; return '<button class="' + k + '" ' + d3Set('sh|rr|rk|' + x.r) + ' aria-label="Round ' + (x.r + 1) + '"><small>' + p3FlagC(x.e.ci) + (x.r + 1) + '</small><b>' + (m ? d3Pos(m[2]) : '–') + '</b></button>'; }).join('') + '</section>';
  } else if (y === 'a') {
    var W = c.ds[0], T = c.ts[0], ord = ['dotd', 'pole', 'fl', 'rookie', 'charger', 'cons', 'giant', 'dev', 'under'], cells = aw ? ord.map(function (k) { return aw.list.filter(function (x) { return x.k === k; })[0]; }).filter(Boolean) : [];
    cells.sort(function (a, b) { return (b.w === p.name) - (a.w === p.name); });
    h = '<section class="d9w"><div class="dv"><small>Drivers\' champion</small><i>' + p3Fb(W) + '</i><b>' + esc(p3Last(W)) + '</b><em>' + p3Pl(W.pts || 0, 'point') + '</em></div><div class="tv" style="--oc:' + p3Ink(T.color) + '"><small>Teams\' champion</small><i>' + p3Logo(T, 74) + '</i><b>' + esc(p3Short(T)) + '</b><em>' + p3Pl(T.pts || 0, 'point') + '</em></div></section>' +
      (cells.length ? '<section class="drl d9a">' + cells.map(function (x) { var tm = AW_TEAM[x.k], tt = p3TeamBy(S, x.t), mine = x.w === p.name; return '<div class="drw d9l' + (mine ? ' mi' : '') + '"><s>' + (tm ? tt ? p3Logo(tt, 34) : p3I('car') : '<i class="hh">' + p3HelmU(S, null, x.w, 34) + '</i>') + '</s><span><small>' + (P3_AWN[x.k] || [x.n])[0] + '</small><b>' + esc(tm && tt ? p3Short(tt) : x.w) + '</b></span><em class="sm">' + d3eStat(x) + '</em></div>'; }).join('') + '</section>' : p3qNote('medal', 'No other awards in this series', 'Formula 1 gives them every season.'));
  } else {
    var g = D3.st.rs || 'd', LL = g === 't' ? c.ts : c.ds;
    h = d3Seg([['d', 'Drivers'], ['t', 'Teams']], g, 'rs', '') + '<section class="qc qls sc"><div class="qsl" data-k="rvs-' + g + '">' + LL.map(function (x, j) { return g === 't' ? '<div class="qcr dv ' + (x === t ? 'me' : '') + '"><em>' + (j + 1) + '</em>' + p3qLogo(x, 26) + '<b>' + esc(p3Short(x)) + '</b><i></i><strong>' + (x.pts || 0) + '</strong></div>' : '<div class="qcr dv ' + (x === p ? 'me' : '') + '"><em>' + (j + 1) + '</em><i class="hh">' + p3Fc(x) + '</i><b>' + p3Flag(x.nat, 'class="fg"') + esc(p3Last(x)) + '</b>' + p3qLogo(S.teams[x.team], 22) + '<strong>' + (x.pts || 0) + '</strong></div>'; }).join('') + '</div></section>';
  }
  if (D3.st.sh === 'rr' && R[+D3.st.rk]) sh = d3RaceSheet(S, R[+D3.st.rk], S.teams);
  return d3eShow('rev', t, d3eTop('Season ' + S.season, 'Your season'), d3Seg([['s', 'You'], ['r', 'Races'], ['a', 'Awards'], ['t', 'Tables']], y, 'rv') + h, d3wFoot([['Story pack', 'sp-open'], ['Done', 'rev-done', 'yes']]), sh);
}
function p3AwOf2(S) { return leagueOf(S) === 'f1' ? p3AwOf(S, S.season) : null; }
/* "8 poles in 22 races" -> the number that won it */
function d3eStat(x) {
  var v = String(x.v || ''), m;
  if (x.k === 'dev' && (m = /#(\d+) → #(\d+)/.exec(v))) return p3Ord(+m[1]) + ' to ' + p3Ord(+m[2]) + ' car';
  if (x.k === 'giant' && (m = /^P(\d+)/.exec(v)) || x.k === 'under' && (m = /^P(\d+)/.exec(v))) return p3Ord(+m[1]) + ' place';
  if (x.k === 'rookie' && (m = /^P(\d+)/.exec(v))) return p3Ord(+m[1]) + ' overall';
  if (x.k === 'cons' && (m = /^(\d+).*?(\d+)$/.exec(v))) return m[1] + ' of ' + m[2] + ' in the points';
  if (x.k === 'charger' && (m = /(\d+)/.exec(v))) return m[1] + ' places won';
  if (x.k === 'dotd' && (m = /^(\d+)/.exec(v))) return p3Pl(+m[1], 'fan vote');
  return esc(v.replace(/ in \d+ races$/, ''));
}

/* ---------- the winter ---------- */
function d3eAge(S) {   /* what the birthday does: [now, next] rating and the skills that change */
  var v = annualPreview(S), p = me(), q = Object.assign({}, p); v.rows.forEach(function (r) { q[r.k] = r.after; });
  return { v: v, now: ovr(p), nx: ovr(q), L: v.rows.filter(function (r) { return r.after !== r.before; }) };
}
function d3eNm(k) { var x = P3_AT.filter(function (a) { return a[0] === k; })[0]; return x ? x[1] : ATTRN[k]; }
function d3eAgeSheet(S) {
  var a = d3eAge(S), v = a.v;
  return d3Sheet('One year older', d3Kv([['Age', v.ageBefore + ' to ' + v.age], ['Rating', a.now === a.nx ? a.now + ', no change' : a.now + ' to ' + a.nx], ['Fitness', Math.round(v.fitnessBefore) + ' to ' + Math.round(v.fitness)]]) + '<h4 class="dh4">Skills</h4>' + d3Kv(v.rows.map(function (r) { return [d3eNm(r.k), r.after === r.before ? r.before + ', no change' : r.before + ' to ' + r.after]; })) + '<p class="dtx">High fitness and good care slow this down. Speed goes first, racecraft and feedback last.</p>');
}
function d3eSponSheet(sm) { return d3Sheet('Your sponsors', sm.spon.map(function (x) { return '<div class="dar"><s>' + d3Brand(x.n) + '</s><span><b>' + esc(x.n) + '</b><small>' + (x.ok ? 'Happy with your season' : 'Not happy with your season') + '</small></span><em class="' + (x.ended ? '' : 'on') + '">' + (x.ended ? x.why === 'unhappy' ? 'Leaves' : 'Deal is over' : 'Stays') + '</em></div>'; }).join('') + '<p class="dtx">New sponsors call when the season starts.</p>'); }
function d3eTestSheet(sm) { return d3Sheet('Young driver test', '<p class="dtx t0">The academy drivers had a day in your car.</p>' + sm.test.map(function (r) { return '<div class="dar"><s>' + p3Flag(r.nat, 'class="fg"') + '</s><span><b>' + esc(r.n) + '</b><small>' + (r.g ? d3eNm(r.k) + ' +' + r.g : 'No change') + '</small></span><em class="' + (r.l === 'impressed' ? 'on' : '') + '">' + esc(p3Sen2(r.l)) + '</em></div>'; }).join('')); }
function d3Winter(S, t) {
  var sm = S.lastSummary, r = sm.rec, y = D3.st.wt || 'w', p = me(), w = d3Win(S), k = D3.st.sh, h, sh = d3eMenu(t), due = careerRetirementDue(S), l = leagueOf(S), out = r.inactive || r.reserve, foot;
  if (y === 'sk' || y === 'ab') { D3.st.yt = y; h = y === 'sk' ? d3Skills(S) : d3Abi(S); sh = sh || d3You(S)[1]; }
  else {
    var a = d3eAge(S), L = [], nx = S.season + 1, of = d3Offers(S);
    h = '<section class="d9v"><i class="hm">' + helmetSVG(p, 170) + '</i><div class="t"><small>' + (due ? 'After season ' + S.season : out ? 'Your year out is done' : 'Winter') + '</small><h1>' + (due ? 'The end of the road' : w ? of.length ? 'Pick your team' : 'Looking for a seat' : 'Season ' + nx) + '</h1><p>' + (due ? 'You are too old to race on' : w ? of.length ? p3Pl(of.length, 'offer') + ' for season ' + nx : 'Round ' + w.round + ' of 3 on the market' : 'With ' + esc(p3Short(t))) + '</p></div>' + d3eNums([[a.v.age, 'Age'], [a.nx + (a.nx !== a.now ? '<u class="' + (a.nx > a.now ? 'e9u' : 'e9d') + '">' + (a.nx > a.now ? '+' : '−') + Math.abs(a.nx - a.now) + '</u>' : ''), 'Rating'], [Math.round(a.v.fitness), 'Fitness']]) + '</section>';
    if (w && !due) { var con = d3Contract(S, t), i0 = con.indexOf('<section class="dwl of">'), i1 = con.indexOf('</section>', i0); if (i0 >= 0) h += con.slice(i0, i1 + 10).replace(/<button class="qgo dk"[^]*?<\/button>(?=<\/section>)/, ''); }
    if (sm.obj && !out) { var pr = sm.obj.res === 'protected', ok = sm.obj.res === 'met' || pr; L.push(d3eLine(d3eOk(ok), d3eGoal(sm.obj.txt), pr ? 'Missed, but the team let it go' : ok ? 'Your goal, done' : sm.warn ? 'Missed again, your seat is at risk' : 'Your goal, missed', p3Ord(sm.obj.pos))); }
    if (sm.opt && !w) L.push(d3eLine(p3I('deal'), sm.opt.x ? 'Your team keeps you' : 'No extra year', sm.opt.x ? 'One more season, ' + d3Cash(sm.opt.pay) : 'They did not use their option', ''));
    else if (!w && !due) L.push(d3eLine(p3Logo(t, 34), esc(p3Short(t)), S.contract > 2 ? 'Your deal runs to season ' + d3End(S) : 'Your deal ends after season ' + d3End(S), ''));
    if (l !== 'f1') L.push(d3eLine(p3I('grad'), 'F1 licence', S.market8.license.earned ? 'You have it for life' : S.market8.license.points + ' of 40 points', '', d3Set('sh|lic')));
    if (!due) L.push(d3eLine(p3I('cal'), 'One year older', a.L.length ? a.L.slice(0, 2).map(function (x) { return d3eNm(x.k) + ' ' + (x.after > x.before ? '+' : '−') + Math.abs(x.after - x.before); }).join(', ') + (a.L.length > 2 ? ' and more' : '') : 'No skill drops this winter', '', d3Set('sh|age')));
    if (sm.spon && sm.spon.length) { var lv = sm.spon.filter(function (x) { return x.ended; }).length; L.push(d3eLine(p3I('coin'), 'Your sponsors', sm.spon.length - lv ? p3Pl(sm.spon.length - lv, 'deal') + (sm.spon.length - lv === 1 ? ' goes on' : ' go on') + (lv ? ', ' + lv + (lv === 1 ? ' ends' : ' end') : '') : 'All deals are over', '', d3Set('sh|sps'))); }
    if (sm.test && sm.test.length) L.push(d3eLine(p3I('people'), 'Young driver test', 'How your academy did', '', d3Set('sh|tst')));
    if (p.age >= AGEING.retirePrompt && !due) L.push(d3eLine(p3I('rflag'), 'Retire from racing', p3Pl(careerNextYears(S), 'more season') + ' possible', '', d3Set('sh|ret')));
    L.push(d3eLine(P3_BOX, 'Save season ' + S.season + ' to a file', 'Your browser can lose this save', '', 'data-act="sf-backup"'));
    h += '<section class="drl d9f">' + L.join('') + '</section>';
    if (k === 'age') sh = d3eAgeSheet(S); else if (k === 'sps' && sm.spon) sh = d3eSponSheet(sm); else if (k === 'tst' && sm.test) sh = d3eTestSheet(sm);
    else if (k === 'lic' && l !== 'f1') sh = d3LicSheet(S);
    else if (['off', 'no', 'wait', 'cb', 'ret'].indexOf(k) >= 0) { D3.st.kt = 'co'; sh = d3Career(S, t)[1]; }
  }
  foot = due ? [['Retire from racing', 'retire', 'yes']] : w ? w.round < 3 ? [['Wait for round ' + (w.round + 1), d3Late(S) ? d3Set('sh|wait') : 'data-act="market-next"', d3Offers(S).length ? '' : 'yes']] : careerNoSeat(S) ? [['Decide what is next', d3Set('sh|cb|wt|w'), 'yes']] : [] : [['Review', 'rev-open'], ['Start season ' + (S.season + 1), 'next-season', 'yes']];
  return d3eShow('win', t, d3eTop('After season ' + S.season, 'The winter'), d3Seg([['w', 'Winter'], ['sk', 'Skills'], ['ab', 'Abilities']], y, 'wt') + h, foot.length ? d3wFoot(foot) : '<footer class="vft d9e"><p>Pick one of your offers to go on.</p></footer>', sh);
}

/* ---------- retirement ---------- */
function d3Retire(S) {
  careerInit(S);
  var e = careerRetire(S, 'Retired'), p = e.driver, D = rtxData(S, e), lg = e.legacy || {}, live = progressionPlayer(S) || p, bonus = careerLegacyBonus(S.hallOfFame), y = D3.st.qt || 'c', k = D3.st.sh, nT = D.titles.length || lg.f1Titles || 0, h = '', sh = '';
  var t = D.last && p3TeamBy(S, D.last.team) || S.teams[live.team] || S.teams[0], span = D.debut ? D.debut.season === (D.last || D.debut).season ? 'season ' + D.debut.season : 'seasons ' + D.debut.season + ' to ' + D.last.season : '', can = !S.mgr && typeof MGR !== 'undefined' && !MGR.off && leagueOf(S) === 'f1' && S.round >= seasonRounds(S) && S.lead;
  if (y === 'c') {
    var K = [], c = e.career || {};
    D.held.slice(0, 5).forEach(function (x) { K.push(d3eLine(p3Cup('gold'), esc(x.t.replace(/ in history$/, ' ever').replace(/\(S(\d+)\)/, '(season $1)')), x.gap > 0 ? x.gap + ' more than ' + esc(x.by) : 'The record is yours', x.v)); });
    if (D.best) K.push(d3eLine(p3I('star'), 'Best season: ' + D.best.s, p3Pl(D.best.w, 'win') + ', ' + p3Pl(D.best.pts, 'point') + ' with ' + esc(D.best.tm), D.best.p === 1 ? 'Title' : p3Ord(D.best.p)));
    if (lg.juniorTitles) K.push(d3eLine(p3I('grad'), 'Junior titles', 'On the way to Formula 1', lg.juniorTitles));
    h = '<section class="d9z">' + p3eConf(nT ? 110 : 40, 1, t.color) + '<i class="hm">' + helmetSVG(live, 190) + '</i><div class="t"><small>' + p3Flag(p.nat, 'class="fg"') + 'Retired at ' + p.age + (span ? ', ' + span : '') + '</small><h1>' + esc(p.name) + '</h1>' + (nT ? '<p class="cps">' + (nT > 12 ? '<s>' + p3Cup('gold') + '</s><b>' + nT + '</b>' : Array.apply(null, Array(nT)).map(function () { return '<s>' + p3Cup('gold') + '</s>'; }).join('')) + '</p>' : '') + '</div>' + d3eNums([[nT, nT === 1 ? 'Title' : 'Titles'], [D.f1.w, D.f1.w === 1 ? 'Win' : 'Wins'], [D.f1.pd, 'Podiums'], [D.f1.pl, 'Poles'], [c.starts || 0, 'Races']]) + '</section>' +
      '<section class="drl d9f">' + (K.join('') || d3eLine(p3I('flag'), 'Thank you for the racing', 'Your story is in the Hall of Fame', '')) + '</section>';
  } else if (y === 's') {
    h = '<section class="dhs d9y"><h3>Every season<small>' + p3Pl(D.rows.length, 'season') + '</small></h3><div class="l" data-k="d9ys">' + D.rows.slice().reverse().map(function (r) { var T = d3HistTeam(S, r), lq = (r.league || (r.jr ? 'f2' : 'f1')).toUpperCase(); return '<div class="' + (r.pos === 1 ? 'ch' : '') + '"><b class="s">S' + r.season + '</b><s>' + (T ? p3Logo(T, 28) : '<i class="dbr" style="background:' + (/^#[0-9a-f]{3,8}$/i.test(r.tcol || '') ? r.tcol : '#565d78') + '">' + esc(String(r.team || '?').slice(0, 3)) + '</i>') + '</s><span><b>' + esc(T ? p3Short(T) : r.team || 'No team') + '</b><small>' + (lq === 'F1' ? '' : lq + ', ') + p3Pl(r.pts || 0, 'point') + (r.wins ? ', ' + p3Pl(r.wins, 'win') : '') + '</small></span><em>' + (r.pos ? p3Ord(r.pos) : r.reserve ? 'Reserve' : '') + '</em></div>'; }).join('') + '</div></section>';
  } else {
    var opt = function (ic, a, b, act, cls) { return '<button class="d9o ' + (cls || '') + '" ' + act + '><s>' + ic + '</s><span><b>' + a + '</b><small>' + b + '</small></span><u></u></button>'; };
    h = (can ? opt(p3I('suit'), 'Run a team', 'A year off, then teams can hire you as their boss. They remember your titles.', 'data-act="mgr-enter"', 'top') : '') + opt(p3I('helm'), 'A new driver, same world', 'Starts in F3 at 16, with ' + bonus + ' XP from your career.', d3Set('sh|suc')) + opt(p3I('grad'), 'Carry on as a young driver', 'Pick someone who races in F2 or F3 today.', d3Set('sh|pro')) + opt(p3I('sim'), 'A new world', 'New teams and rivals. The Hall of Fame stays.', 'data-act="successor-world"') +
      '<section class="drl"><h3>Keep your story</h3>' + (typeof HOF !== 'undefined' && !HOF.off ? d3Row(p3I('news'), 'Hall of Fame book', 'Your career as a page to keep', 'data-act="hof-export"') : '') + d3Row(P3_BOX, 'Save to a file', 'The whole career', 'data-act="p3-file"') + '</section>';
    if (k === 'suc') sh = d3Sheet('A new driver', '<label class="d9i">Name<input type="text" id="successor-name" maxlength="36" placeholder="First and last name" autocomplete="off"></label><p class="dtx">The world moves on to next season. Money and skills start from zero.</p>', '<button class="qgo" data-act="successor-new">Next</button>');
    if (k === 'pro') { var C = ['f2', 'f3'].reduce(function (a, l) { return a.concat(worldView(S, l).drivers.map(function (d) { return { d: d, l: l, t: worldView(S, l).teams[d.team] }; })); }, []).filter(function (x) { return x.d.age <= 21 && x.d.uid !== S.playerUid; }).sort(function (a, b) { return ovr(b.d) - ovr(a.d); }); sh = d3Sheet('Young drivers', C.map(function (x) { return '<button class="dar" data-act="successor-pick" data-v="' + x.d.uid + '"><s><i class="hh">' + helmetSVG(x.d, 30) + '</i></s><span><b>' + esc(x.d.name) + '</b><small>' + p3Flag(x.d.nat, 'class="fg"') + x.l.toUpperCase() + ', ' + x.d.age + ' years</small></span><em>' + ovr(x.d) + '</em></button>'; }).join('')); }
  }
  if (k === 'menu') sh = d3Sheet('Menu', d3wRow(P3_BOX, 'Save to a file', 'The whole career', 'data-act="p3-file"') + d3wRow(p3I('medal'), 'Save the Hall of Fame', 'Only the records', 'data-act="hall-export"') + d3wRow(p3I('up'), 'Load a Hall of Fame', 'Adds it to this one', 'data-act="hall-import"') + d3wRow(p3I('flag'), 'Main menu', 'Your career is saved', 'data-act="menu"'));
  return d3eShow('ret', t, d3eTop('Career over', esc(p3Last(p))), d3Seg([['c', 'Career'], ['s', 'Seasons'], ['n', 'What next']], y, 'qt') + h, y === 'n' ? d3wFoot([['Main menu', 'menu']]) : d3wFoot([['Main menu', 'menu'], ['What next?', d3Set('qt|n'), 'yes']]), sh);
}

/* ---------- a new driver ---------- */
var D3E_NEW = ['Driver', 'Helmet', 'Team', 'Contract'];
function d3eCard(d, big) {
  var name = draftName(d), t = c43Team(d);
  return (d.step === 1 ? '<button class="hm fce" ' + d3Set('sh|face') + '>' + scnImg(d.face || scnDef(d.nat), d.helm.c1) + '<small>Change face</small></button>' : '<i class="hm">' + helmetSVG(c43Player(d), 200, false) + '</i>') + '<div class="t"><em>' + d.num + '</em><h1>' + esc(p3Last({ name: name })) + '</h1><p>' + p3Flag(d.nat, 'class="fg"') + esc(name.split(' ').length > 1 ? name.split(' ').slice(0, -1).join(' ') + ', ' : '') + d.age + ' years</p>' + (t && big ? '<p>' + esc(p3Short(t)) + '</p>' : '') + '</div>';
}
/* the helmet designer: also in the look sheet of a career */
function d3eHelm(d) {
  var y = D3.st.ct || 'd', H = d.helm, nat = typeof natOf === 'function' ? natOf(H) : null, hm = function (x) { return helmetSVG({ name: '', num: d.num, helm: x, id: -9 }, 76, false); };
  var h = d3Seg([['d', 'Design'], ['c', 'Colours'], ['x', 'Details']], y, 'ct');
  if (y === 'd') { var base = Object.assign({}, H); delete base.nat; h += '<section class="d9d" data-k="d9ds">' + (typeof HNAT !== 'undefined' ? HNAT.map(function (x) { var on = !!nat && nat.k === x.k; return '<button class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '" data-act="w8-nat" data-v="' + x.k + '">' + hm(Object.assign({}, base, { nat: x.k })) + '<small>' + esc(x.country) + '</small></button>'; }).join('') : '') + HPAT.map(function (_, i) { var on = !nat && H.p === i; return '<button class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '" data-act="w8-pat" data-v="' + i + '" aria-label="Design ' + (i + 1) + '">' + hm(Object.assign({}, base, { p: i })) + '</button>'; }).join('') + '</section>'; }
  else if (y === 'c') h += (nat ? p3qNote('flag', 'This design keeps its flag colours', 'Pick another design to change them.', 'am') : '') + '<section class="qc d9j">' + [['c1', 'Main colour'], ['c2', 'Pattern'], ['c3', 'Number and lines']].map(function (x) { return '<h3 class="qh">' + x[1] + '</h3><div>' + HPAL.map(function (c) { var on = H[x[0]] === c; return '<button style="background:' + c + '" class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '" aria-label="' + x[1] + ' ' + c + '" data-act="w8-col" data-k="' + x[0] + '" data-v="' + c + '"></button>'; }).join('') + '</div>'; }).join('') + '</section>';
  else h += '<section class="qc d9j ch2">' + [['Visor', HVIS, 'v', 'w8-vis'], ['Extra lines', HDET.map(function (x) { return x[0]; }), 'p2', 'w8-p2'], ['Paint', HFIN, 'f', 'w8-fin']].map(function (x) { return '<h3 class="qh">' + x[0] + '</h3><div>' + x[1].map(function (nm, i) { var on = (H[x[2]] || 0) === i; return '<button class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '" data-act="' + x[3] + '" data-v="' + i + '">' + esc(p3Sen2(String(nm).toLowerCase())) + '</button>'; }).join('') + '</div>'; }).join('') + '</section>';
  return h;
}
function d3eNew() {
  var d = draft(), n = d.step, pro = d.careerMode === 'pro', q = null, h = '', sh = '', k = D3.st.sh, can = true, sv = n === 4 ? slotClash(d) : null, tc = d.helm.c1 && _con(d.helm.c1, '#ffffff') > 2 ? d.helm.c1 : '#33416e', t = { color: tc };
  if (n === 1) {
    h = (d.source ? '' : '<div class="d9m">' + [['pro', 'From F3 to F1', 'Start at 16 and climb'], ['classic', 'Classic', 'Start near the top']].map(function (x) { var on = d.careerMode === x[0]; return '<button class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '" data-act="career-mode" data-v="' + x[0] + '"><b>' + x[1] + '</b><small>' + x[2] + '</small></button>'; }).join('') + '</div>') +
      '<section class="qc d9i2"><div class="g2"><label class="d9i">First name<input id="w8f" type="text" maxlength="14" autocomplete="off" value="' + esc(d.first) + '" ' + (d.protege ? 'readonly' : '') + ' aria-invalid="' + C43.nameError + '"></label><label class="d9i">Last name<input id="w8l" type="text" maxlength="16" autocomplete="off" placeholder="If you want" value="' + esc(d.last) + '" ' + (d.protege ? 'readonly' : '') + '></label></div>' + (C43.nameError ? '<p class="d9x" id="c43-name-error">Your driver needs a first name.</p>' : '') +
      '<div class="g2"><label class="d9i">Country<select id="w8n" ' + (d.protege ? 'disabled' : '') + '>' + NATS.slice().sort(function (a, b) { return a[1].localeCompare(b[1]); }).map(function (x) { return '<option value="' + x[0] + '" ' + (x[0] === d.nat ? 'selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('') + '</select></label><div class="d9i">Race number<button class="nb" ' + d3Set('sh|num') + '>' + d.num + '<small>Change</small></button></div></div>' +
      (pro ? '' : '<div class="d9i">Age<div class="qsg">' + [18, 19, 20, 21, 22].map(function (a) { return '<button class="' + (a === d.age ? 'on' : '') + '" data-act="w8-age" data-v="' + a + '">' + a + '</button>'; }).join('') + '</div></div>') + '</section>' +
      '<section class="qc d9u"><h3 class="qh">Your style<small>' + (d.protege ? 'Skills stay as they are' : 'What you are good at from the start') + '</small></h3><div>' + Object.keys(ARCHS).map(function (x) { var a = ARCHS[x], on = d.arch === x; return '<button class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '" data-act="d-arch" data-v="' + x + '"><s>' + p3I({ pace: 'watch', cons: 'brain', wet: 'rain', race: 'over', tech: 'wheel' }[x] || 'star') + '</s><span><b>' + esc(a.n) + '</b><small>' + Object.keys(a.b).slice(0, 2).map(function (b) { return d3eNm(b) + ' +' + a.b[b]; }).join(', ') + '</small></span></button>'; }).join('') + '</div></section>';
    if (k === 'num') { var tk = takenNums(), s = ''; for (var i = 2; i <= 99; i++) if (!tk[i]) s += '<button class="' + (i === d.num ? 'on' : '') + '" data-act="d3-num" data-v="' + i + '">' + i + '</button>'; sh = d3Sheet('Race number', '<div class="d9p">' + s + '</div>'); }
    if (k === 'face') sh = d3Sheet('Your face', scnGrid(d.face || scnDef(d.nat), d.nat, d.helm.c1, 'fc-new'));
  } else if (n === 2) {
    h = d3eHelm(d);
  } else if (n === 3) {
    if (pro) {
      var g = juniorPreview(d); if (!g) h = d3eTaken(); else {
        h = '<section class="qc d9u bk"><h3 class="qh">Who pays?<small>' + esc(JUNIOR10_BACKGROUNDS[d.background] ? { family: 'More money, more freedom', balanced: 'A small budget', scholarship: 'Free seat, but the academy owns your future' }[d.background] : '') + '</small></h3><div>' + [['family', 'Family'], ['balanced', 'Savings'], ['scholarship', 'Academy']].map(function (x) { var on = d.background === x[0]; return '<button class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '" data-act="junior-background" data-v="' + x[0] + '"><span><b>' + x[1] + '</b><small>' + d3Cash(JUNIOR10_BACKGROUNDS[x[0]].cash) + '</small></span></button>'; }).join('') + '</div></section>' +
          '<section class="qc qls sc d9tm"><h3 class="qh">Your first team<small>Same car, different help</small></h3><div class="qsl" data-k="d9tm">' + g.teams.map(function (T) { var on = d.team === T.id, o2 = T.ops || {}, st = function (v) { return Math.round((v || 0) * 100); }; return '<button class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '" data-act="d-team" data-v="' + T.id + '"><s>' + p3Logo(T, 34) + '</s><span><b>' + esc(p3Short(T)) + '</b><small>Setup ' + st(o2.setup) + ', crew ' + st(o2.crew) + ', coach ' + st(o2.coaching) + '</small></span><em>' + d3Cash(T.seasonCost) + '</em></button>'; }).join('') + '</div></section>';
      }
    } else {
      var lv = { 7: 'Medium', 8: 'Hard', 9: 'Very hard' };
      h = '<section class="qc d9u bk two"><h3 class="qh">Where do you start?</h3><div>' + [['f1', 'Formula 1', 'Straight in'], ['jr', 'Formula 2', 'Earn your way up']].map(function (x) { var on = (d.start || 'f1') === x[0]; return '<button class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '" data-act="w8-start" data-v="' + x[0] + '"><span><b>' + x[1] + '</b><small>' + x[2] + '</small></span></button>'; }).join('') + '</div></section>' + [7, 8, 9].map(function (i) { var T = TEAMS[i], on = d.team === i; return '<button class="d9tc' + (on ? ' on' : '') + '" aria-pressed="' + on + '" data-act="d-team" data-v="' + i + '" style="--oc:' + p3Ink(T.color) + '"><div><s>' + p3Logo(T, 38) + '</s><span><b>' + esc(p3Short(T)) + '</b><small>' + p3Ord(i + 1) + ' fastest car, ' + lv[i].toLowerCase() + '</small></span></div>' + p3Car(T, 'side', '') + '</button>'; }).join('');
    }
  } else {
    q = pro ? juniorEntryQuote(d) : null;
    if (pro && !q) h = d3eTaken(); else {
      var T2 = pro ? q.team : TEAMS[d.team], jr = !pro && d.start === 'jr', lg = pro ? leagueOf(q.game).toUpperCase() : jr ? 'F2' : 'F1', bal = pro ? q.cash - q.own : 0; can = !pro || bal >= -1e-6;
      h = '<section class="d9ct" style="--oc:' + p3Ink(T2.color) + '"><div class="dof"><s>' + p3Logo(T2, 52) + '</s><span><b>' + esc(p3Short(T2)) + '</b><small>' + lg + ', season ' + (pro ? q.game.season : 1) + '</small></span></div>' + p3Car(T2, 'side', '') + d3eNums([[pro || jr ? '1 year' : '2 years', 'Contract'], [pro ? d3Cash(lg === 'F2' ? 0.15 : 0.05) : jr ? '$0.5M' : w8Pay(d).replace('/season', ''), 'Pay a season']].concat(pro ? [[seasonRounds(q.game), 'Races']] : [])) + '</section>';
      if (pro) {
        var ids = [7, 8, 9]; if (d.protege && q.game.junior10.protegeAcademy != null && ids.indexOf(q.game.junior10.protegeAcademy) < 0) ids.push(q.game.junior10.protegeAcademy);
        h += '<section class="qc d9u ac"><h3 class="qh">F1 academy<small>' + (d.background === 'scholarship' ? 'You need one' : 'Pays 35% of your seat') + '</small></h3><div>' + (d.background === 'scholarship' ? '' : '<button class="' + (d.entryAcademy === null ? 'on' : '') + '" data-act="entry-academy" data-v="-1"><s>' + p3I('you') + '</s><span><b>None</b><small>Stay free</small></span></button>') + ids.map(function (i) { var on = d.entryAcademy === i; return '<button class="' + (on ? 'on' : '') + '" data-act="entry-academy" data-v="' + i + '"><s>' + p3Logo(TEAMS[i], 30) + '</s><span><b>' + esc(p3Short(TEAMS[i])) + '</b><small>Leaving costs ' + d3Cash(MARKET8.release) + '</small></span></button>'; }).join('') + '</div></section>' +
          '<section class="qc d9lg">' + d3Kv([['You have', d3Cash(q.cash)], ['The seat costs', d3Cash(q.cost)]].concat(q.academy ? [['The academy pays', d3Cash(q.academy)]] : [], q.grant ? [['The scholarship pays', d3Cash(q.grant)]] : [], [['Left for you', '<span class="' + (can ? '' : 'neg') + '">' + d3Cash(bal) + '</span>']])) + '</section>' + (can ? '' : p3qNote('warn', 'You cannot pay for this seat', 'Go back and pick a cheaper team or other money.', 'am'));
      } else h += p3qNote('flag', jr ? 'Win here and F1 will call' : 'You start at the back', jr ? 'Good results bring your first F1 offer.' : 'Score points and grow with the team.');
      if (sv) h += p3qNote('warn', d.sure ? 'Your old career goes when you sign' : 'You have a saved career', esc(sv.drivers && sv.pi >= 0 ? sv.drivers[sv.pi].name : sv.mgr ? sv.mgr.name : 'It') + ', season ' + sv.season + '. A new one replaces it.', 'am');
    }
    if (h.indexOf('d9tk') >= 0) can = false;
  }
  var top = d3eTop('New career', D3E_NEW[n - 1], '<ol class="d9st">' + D3E_NEW.map(function (x, i) { return '<li class="' + (i + 1 === n ? 'n' : i + 1 < n ? 'd' : '') + '"></li>'; }).join('') + '</ol>', '<button class="pwm" data-act="menu">Exit</button>');
  var f = n < 4 ? [n > 1 ? ['Back', 'w8-back'] : null, n === 2 ? ['Surprise me', 'w8-rand'] : null, ['Next: ' + D3E_NEW[n].toLowerCase(), 'w8-next', 'yes']] : [['Back', 'w8-back'], sv && !d.sure ? ['Save old one', 'p3-file'] : null, [sv && !d.sure ? 'Replace it' : 'Sign and start', sv && !d.sure ? 'w8-sure' : 'new-go', 'yes']];
  var foot = d3wFoot(f); if (!can) foot = foot.replace('<button class="yes"', '<button class="yes" disabled');
  return d3eShow('new', t, top, (n < 4 ? '<section class="d9n1 s' + n + '" id="c43-live">' + d3eCard(d, n === 3) + '</section>' : '') + h, foot, sh);
}
function d3eTaken() { return '<div class="d9tk">' + p3qNote('warn', 'This name is taken', 'Go back and use another name.', 'am') + '</div>'; }

/* ---------- old saves in a reserve year ---------- */
function d3Sit(S, t) {
  var p = progressionPlayer(S) || me();
  return d3eShow('sit', t, d3eTop('Season ' + S.season, 'Your year out', '', '<button class="pwm" data-act="menu">Menu</button>'), '<section class="d9v"><i class="hm">' + helmetSVG(p, 170) + '</i><div class="t"><small>No race seat</small><h1>A year of training</h1><p>' + esc(p.name) + '</p></div>' + d3eNums([[p.age, 'Age'], [ovr(p), 'Rating'], [S.xp, 'XP']]) + '</section>' + p3qNote('cal', 'Finish the year to go on', 'Then teams can call you again. No race results count for you this season.'), d3wFoot([['Finish the year', 'legacy-comeback', 'yes']]));
}

/* ---------- wiring ---------- */
(function () {
  if (typeof A === 'undefined' || typeof vNew !== 'function') return;
  var tr = function (where, ok, f, old, self, a) { if (ok) { try { d3eFresh(where); return f(); } catch (e) { p3Fail('driver ' + where, e); } } return old.apply(self, a); };
  var v0 = vReview; vReview = function () { return tr('rev', d3ePro() && S.round >= seasonRounds(S), function () { return d3Review(S, myTeam()); }, v0, this, arguments); };
  var s0 = vSeason; vSeason = function () { var m = S && S.lastSummary; return tr('win', d3ePro() && !S.sit && !!m && !!m.rec && !(S.offers && !d3Win(S)), function () { return d3Winter(S, myTeam()); }, s0, this, arguments); };
  var r0 = vRetire; vRetire = function () { return tr('ret', d3eOn() && !!S && S.mode === 'pro' && !S.mgr, function () { return d3Retire(S); }, r0, this, arguments); };
  var n0 = vNew; vNew = function () { return tr('new', d3eOn(), d3eNew, n0, this, arguments); };
  var i0 = vSit; vSit = function () { return tr('sit', d3ePro() && !!S.sit, function () { return d3Sit(S, myTeam()); }, i0, this, arguments); };
  var h0 = vHub; vHub = function () { if (d3ePro() && S.sit) return vSit(true); if (UI.screen === 'hub') D3.st.eS = ''; return h0.apply(this, arguments); };
  var c0 = c43Refresh; c43Refresh = function () { var e = document.getElementById('c43-live'); if (e && e.classList.contains('d9n1')) { e.innerHTML = d3eCard(draft(), draft().step === 3); return; } return c0.apply(this, arguments); };
  if (typeof ceremonyModal === 'function') { var y0 = ceremonyModal; ceremonyModal = function (t) { var r = y0.apply(this, arguments), m = document.querySelector('.d3b .ceremony'); if (m) { var c = m.querySelector('.cm-car'), b = m.querySelector('.cm-bar'); if (c) c.innerHTML = p3Car(t, 'angle', ''); if (b) b.innerHTML = '<span class="cm-live"><i></i>Breaking news</span><span>Official</span>'; } return r; }; }
  var m0 = showModal; showModal = function (h) { if (typeof h === 'string' && h.indexOf('pcf-q') >= 0 && document.querySelector('.ph.d3')) arguments[0] = p3Pp(h); return m0.apply(this, arguments); };
  A['fc-new'] = function (d) { D3.st.sh = ''; draft().face = +d.v; render(); };
  A['d3-num'] = function (d, b) { D3.st.sh = ''; A['w8-num'](d, b); };
  A['d3-dk'] = function () { P3.dk = !p3Dark(); try { localStorage.setItem('gtg-race-dark', P3.dk ? '1' : '0'); } catch (e) { } render(); };
  ['w8-next', 'w8-back'].forEach(function (k) { var o = A[k]; A[k] = function () { D3.st.sh = ''; var r = o.apply(this, arguments), m = document.querySelector('.d9-new>.qm'); if (m) m.scrollTop = 0; return r; }; });
  ['rev-open', 'rev-done', 'season-start', 'season-end', 'retire', 'next-season', 'new'].forEach(function (k) { var o = A[k]; if (o) A[k] = function () { D3.st.sh = ''; if (k !== 'next-season') { D3.st.rv = 's'; D3.st.wt = 'w'; D3.st.qt = 'c'; D3.st.ct = 'd'; } return o.apply(this, arguments); }; });
})();
