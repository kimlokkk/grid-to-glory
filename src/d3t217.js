'use strict';
/* ===== 3.4 The driver career on a phone: Team (Car, People, Business) =====
   D3.st: tt = the open tab (ca, pe, bu), cp = the car part in the sheet, fk = the building in the sheet. A junior team has one shared car, a crew and no factory. */
var D3_CP = [['aero', 'aero', 'Aero'], ['engine', 'pu', 'Engine'], ['chassis', 'su', 'Chassis'], ['rel', 'shield', 'Reliability']];
var D3_CPT = { aero: 'Grip in fast corners.', engine: 'Speed on the straights.', chassis: 'Grip in slow corners and over kerbs.', rel: 'A higher number means fewer failures.', pace: 'The mix of aero, engine and chassis.' };
var D3_FAC = [['wt', 'aero', 'Wind tunnel', 'Better aero upgrades'], ['sim', 'wheel', 'Simulator', 'Better practice and setup'], ['fab', 'wt', 'Factory', 'Better chassis, faster builds']];
function d3TV(x, k) { return k === 'pace' ? teamPace(x) : x.car[k]; }
function d3TSh(x, k) { return k === 'pace' ? (typeof eraPace === 'function' ? eraPace(x) : teamPace(x)) : typeof eraShow === 'function' ? eraShow(x.car[k], k) : x.car[k]; }
function d3TRk(S, t, k) { var v = d3TV(t, k); return 1 + S.teams.filter(function (x) { return x !== t && d3TV(x, k) > v + 1e-9; }).length; }
function d3Tone(r, n) { return r <= Math.ceil(n / 3) ? 'dqg' : r > n - Math.ceil(n / 3) ? 'dqr' : 'dqm'; }
function d3Pct(v, lo, hi) { return clamp((v - lo) / Math.max(0.01, hi - lo) * 100, 5, 100).toFixed(0) + '%'; }
function d3Lead(S, t) { return leadOn(S) && t.dev && t.dev.tp && t.dev.tdp; }
/* ---------- car ---------- */
function d3CarTop(S, t, small, big, sub) {
  return '<section class="dth"><small>' + small + '</small><h2>' + big + '</h2><p>' + sub + '</p>' + p3Car(t, 'angle', '') + '</section>';
}
function d3Car(S, t) {
  var n = S.teams.length, pr = d3TRk(S, t, 'pace'), lead = d3Lead(S, t), ds = t.dev && devStatus(t), k = ds && (lead ? ds.k : S.rd), P = D3_CP.filter(function (x) { return x[0] === k; })[0], pc = ds ? Math.min(100, Math.round(ds.prog / ds.th * 100)) : 0, sh = D3.st.sh, h;
  var best = S.teams.slice().sort(function (a, b) { return teamPace(b) - teamPace(a); }), up = pr > 1 ? best[pr - 2] : best[1], gap = up ? Math.abs(teamPace(up) - teamPace(t)) : 0;
  h = d3CarTop(S, t, 'Your car', p3Ord(pr) + ' fastest', up ? (pr > 1 ? gap.toFixed(1) + ' behind ' : gap.toFixed(1) + ' ahead of ') + esc(p3Short(up)) : '');
  h += '<section class="qc dpt4">' + D3_CP.map(function (x) {
    var r = d3TRk(S, t, x[0]), v = S.teams.map(function (y) { return d3TV(y, x[0]); }), lo = Math.min.apply(null, v), hi = Math.max.apply(null, v);
    return '<button ' + d3Set('sh|par|cp|' + x[0]) + '><s>' + p3I(x[1]) + '</s><span><b>' + x[2] + '</b><u class="' + d3Tone(r, n) + '"><i style="width:' + d3Pct(d3TV(t, x[0]), lo - (hi - lo) * 0.25, hi) + '"></i></u></span><strong>' + Math.round(d3TSh(t, x[0])) + '</strong><em class="' + d3Tone(r, n) + '">' + p3Ord(r) + '</em></button>';
  }).join('') + '</section>';
  if (ds) h += '<button class="dup" ' + d3Set('sh|dev') + '>' + (ds.banked ? '<s>' + p3I('cal') + '</s>' : d3Ring(pc, pc >= 100 ? '#31c48d' : '#ffd23f').replace('</b>', '<small>%</small></b>')) + '<span><small>Next upgrade</small><b>' + (ds.banked ? 'Working on next year' : P ? P[2] : 'Not chosen yet') + '</b><small>' + (ds.banked ? 'No more parts this season' : lead ? pc >= 100 ? 'Ready, your boss picks the race' : 'Your boss picks the race' : 'You choose the part') + '</small></span><u></u></button>';
  if (typeof puOn === 'function' && puOn(S)) {
    var U = puPool(S, me()), free = Math.max(0, PU.units - U.units.length), cells = ''; for (var i = 0; i < Math.max(PU.units, U.units.length); i++) { var u = U.units[i], lf = u ? Math.round(clamp(1 - u.w, 0, 1) * 100) : 0; cells += '<div class="' + (!u ? 'dnw' : u.f || lf < 25 ? 'dqr' : lf < 55 ? 'dqm' : 'dqg') + '"><b>' + (!u ? 'New' : u.f ? 'Broken' : lf + '%') + '</b><i><u style="width:' + (u ? u.f ? 0 : lf : 100) + '%"></u></i></div>'; }
    h += '<button class="qc den" ' + d3Set('sh|eng') + '><h3 class="qh">Your engines<small>' + (free ? free + ' new left' : 'No new ones left') + '</small></h3><div class="d3e">' + cells + '</div></button>';
  }
  var s = '';
  if (sh === 'par') s = d3PartSheet(S, t); else if (sh === 'dev' && ds) s = d3DevSheet(S, t, ds, pc, lead, P); else if (sh === 'eng' && typeof puOn === 'function' && puOn(S)) s = d3EngSheet(S, t);
  return [h, s];
}
function d3PartSheet(S, t) {
  var L = [['pace', '', 'Pace']].concat(D3_CP), k = L.some(function (x) { return x[0] === D3.st.cp; }) ? D3.st.cp : 'pace', T = S.teams.slice().sort(function (a, b) { return d3TV(b, k) - d3TV(a, k); }), hi = d3TV(T[0], k), lo = d3TV(T[T.length - 1], k), f = k === 'pace' ? 1 : 0;
  return d3Sheet('All cars', '<div class="qcp" data-k="dpar">' + L.map(function (x) { return '<button class="' + (x[0] === k ? 'on' : '') + '" aria-pressed="' + (x[0] === k) + '" ' + d3Set('cp|' + x[0]) + '>' + x[2] + '</button>'; }).join('') + '</div><p class="dtx">' + D3_CPT[k] + '</p><div class="dla">' + T.map(function (x, i) { return '<div class="' + (x === t ? 'me' : '') + '"><em>' + (i + 1) + '</em>' + p3Logo(x, 22) + '<b>' + esc(p3Short(x)) + '</b><u><i style="width:' + d3Pct(d3TV(x, k), lo - (hi - lo) * 0.2, hi) + ';background:' + x.color + '"></i></u><strong>' + d3TSh(x, k).toFixed(f) + '</strong></div>'; }).join('') + '</div>');
}
function d3DevSheet(S, t, ds, pc, lead, P) {
  var tp = t.dev.tp, f = t.fin, L = (S.rdLog || []).slice(0, 5), h = '';
  if (ds.banked) h = p3qNote('cal', 'All work goes into next year’s car', 'There are no more parts this season.', 'am');
  else if (lead) h = p3qNote('people', esc(tp.name) + ' decides', tp.amb >= 2 ? 'This boss likes to bring parts early.' : tp.amb <= 0 ? 'This boss waits for a big step.' : 'Parts come when they are ready.') + '<p class="dtx">You help with your feedback skill.</p>';
  else h = '<h4 class="dh4">Choose the next part</h4><div class="dch">' + D3_CP.map(function (x) { return '<button class="' + (S.rd === x[0] ? 'on' : '') + '" aria-pressed="' + (S.rd === x[0]) + '" data-act="rd" data-v="' + x[0] + '"><s>' + p3I(x[1]) + '</s><b>' + x[2] + '</b></button>'; }).join('') + '</div>';
  h += d3Kv([].concat(ds.banked || !P ? [] : [['Work done', pc + '%']], typeof atrOn === 'function' && atrOn(S) ? [['Wind tunnel time', atrTxt(S, t)]] : [], f ? [['Money left for parts', '$' + Math.round(f.cash) + 'M']] : []));
  if (L.length) h += '<h4 class="dh4">Last upgrades</h4>' + L.map(function (l) { var m = /^Season (\d+) · ([^:]+): ([+\-−][\d.]+) ([^,]+), (.*)$/.exec(l); if (!m) return '<p class="dtx">' + esc(l) + '</p>'; var bad = m[3][0] !== '+', q = D3_CP.filter(function (x) { return x[2].toLowerCase() === m[4].toLowerCase(); })[0], pn = m[5].replace(/^new /, '').replace(/ \(.*$/, ''); return '<div class="dlu"><s>' + p3I(q ? q[1] : 'up') + '</s><span><b>' + esc(pn[0].toUpperCase() + pn.slice(1)) + '</b><small>S' + m[1] + ', ' + esc(m[2]) + (/rushed/.test(m[5]) ? ', rushed' : '') + '</small></span><strong class="' + (bad ? 'dn' : 'up') + '">' + m[3].replace('-', '−') + '</strong></div>'; }).join('');
  return d3Sheet('Upgrades', h);
}
function d3EngSheet(S, t) {
  var ds = S.drivers.filter(function (d) { return d.team === t.id; }).sort(function (a, b) { return (b === me()) - (a === me()); });
  return d3Sheet('Engines', ds.map(function (d) { var P = puPool(S, d); return '<h4 class="dh4 dhx"><i class="hh">' + helmetSVG(d, 28) + '</i>' + (d === me() ? 'You' : esc(p3Last(d))) + '<small>' + P.units.length + ' of ' + PU.units + ' used</small></h4>' + (P.units.length ? P.units.map(function (u, i) { var l = Math.round(clamp(1 - u.w, 0, 1) * 100); return '<div class="dlu"><s>' + p3I('pu') + '</s><span><b>Engine ' + (i + 1) + '</b><i class="d3l ' + (u.f || l < 25 ? 'dqr' : l < 55 ? 'dqm' : 'dqg') + '"><u style="width:' + (u.f ? 0 : l) + '%"></u></i></span><strong>' + (u.f ? 'Broken' : l + '%') + '</strong></div>'; }).join('') : '<p class="dtx">No engine used yet.</p>') + (P.pens ? '<p class="dtx">' + p3Pl(P.pens, 'grid penalty', 'grid penalties') + ' this season.</p>' : ''); }).join('') + '<p class="dtx">An engine lasts about ' + Math.round(puLife(t)) + ' races. After ' + PU.units + ' engines, a new one costs ' + PU.pen + ' places on the grid.</p>');
}
/* ---------- junior car ---------- */
function d3CarJ(S, t) {
  var l = leagueOf(S).toUpperCase(), st = teamStandings(S), i = st.indexOf(t);
  return [d3CarTop(S, t, l + ', same car for everyone', esc(p3Short(t)), p3Ord(i + 1) + ', ' + p3Pl(t.pts || 0, 'point')) + '<section class="qc dcw"><h3 class="qh">Your crew<small>How they help you</small></h3>' +
    [['setup', 'wt', 'Setup', 'A little faster every lap'], ['crew', 'tyre', 'Pit crew', 'Faster, cleaner stops'], ['coaching', 'grad', 'Coaching', 'You learn more from training']].map(function (a) { var v = Math.round(t.ops[a[0]] * 100); return '<div class="dcv"><s>' + p3I(a[1]) + '</s><span><b>' + a[2] + '</b><small>' + a[3] + '</small><u class="' + (v >= 70 ? 'dqg' : v >= 55 ? 'dqm' : 'dqr') + '"><i style="width:' + clamp(v, 4, 100) + '%"></i></u></span><strong>' + v + '</strong></div>'; }).join('') + '</section>', ''];
}
/* ---------- people ---------- */
function d3TmW(r) { return r >= 6 ? 'Close friends' : r >= 3 ? 'Friendly' : r > -3 ? 'Neutral' : r > -6 ? 'Tense' : 'Open rivals'; }
function d3People(S, t) {
  var p = me(), m = mateOf(S, p), h = '', sh = D3.st.sh, s = '', ds = driverStandings(S), d = t.dev || {}, l = leagueOf(S);
  if (m) {
    var tm = S.tm && S.tm.n === m.name ? S.tm : { rel: 0, yes: 0, no: 0 }, w = 0, lo = 0;
    p3Rows(S, l, S.season).forEach(function (e) { var a = d3Mine(e), b = e.c.filter(function (c) { return c[7] ? c[7] === m.uid : c[0] === m.name; })[0]; if (a && b && (a[2] || b[2])) { if (a[2] && (!b[2] || a[2] < b[2])) w++; else lo++; } });
    var ln = function (n, a, b, low) { return '<div><b class="' + (a !== b && (low ? a < b : a > b) ? 'w' : '') + '">' + (low ? p3Ord(a) : a) + '</b><small>' + n + '</small><b class="' + (a !== b && (low ? b < a : b > a) ? 'w' : '') + '">' + (low ? p3Ord(b) : b) + '</b></div>'; };
    h += '<button class="qc dma" ' + d3Set('sh|mate') + '><div class="dmh"><i>' + helmetSVG(p, 72) + '</i><span><small>In front of the other</small><strong>' + w + '–' + lo + '</strong></span><i>' + helmetSVG(m, 72) + '</i><b>You</b><b>' + esc(p3Last(m)) + '</b></div><div class="dml">' + ln('place', ds.indexOf(p) + 1, ds.indexOf(m) + 1, 1) + ln('points', p.pts || 0, m.pts || 0) + ln('rating', ovr(p), ovr(m)) + '</div>' +
      '<div class="dmr"><small>You two get on</small><b>' + d3TmW(tm.rel) + '</b><u><i style="left:' + clamp((tm.rel + 10) * 5, 3, 97) + '%"></i></u></div></button>';
    if (sh === 'mate') s = d3Sheet('You and ' + esc(p3Last(m)), p3qNote(tm.rel >= 4 ? 'up' : tm.rel <= -4 ? 'down' : 'shake', d3TmW(tm.rel), tm.rel >= 4 ? 'A happy garage: +1 morale after each race.' : tm.rel <= -4 ? 'A divided garage: −1 morale after each race.' : 'No effect on your morale.', tm.rel >= 4 ? 'gr' : tm.rel <= -4 ? 'am' : '') + d3Kv([['Your role', { lead: 'Lead driver', first: 'Lead driver', second: 'Second driver', equal: 'Equal drivers' }[roleOf(S, p)] || ROLEN[roleOf(S, p)] || 'Driver'], ['Team orders you followed', tm.yes || 0], ['Team orders you refused', tm.no || 0]]) + '<p class="dtx">Following an order helps you two. Refusing one hurts.</p>', '<button class="qgo dk" data-act="pd-driver" data-v="' + l + ':' + S.drivers.indexOf(m) + '">' + esc(p3Last(m)) + '’s profile</button>');
  }
  var pr = function (who, role, r, small, act) { return '<button class="dps" ' + act + '><i>' + p3Staff(who, t) + '</i><span><small>' + role + '</small><b>' + esc(who.name) + '</b><small>' + small + '</small></span><strong>' + r + '</strong></button>'; };
  if (d.tp) {
    var tr = Math.round(clamp((d.tp.skill - 0.75) / 0.5 * 100, 0, 100)), dr = d.tdp ? Math.round(typeof leadRating === 'function' && leadOn(S) ? leadRating('td', d.td) : clamp((d.td - 0.8) / 0.4 * 100, 0, 100)) : 0, con = function (x) { return x.con ? 'Until season ' + x.con.end : x.age ? x.age + ' years old' : ''; };
    h += '<section class="qc dpp"><h3 class="qh">Your bosses</h3>' + pr(d.tp, 'Team principal', staffShow(tr), con(d.tp), d3Set('sh|boss')) + (d.tdp ? pr(d.tdp, 'Technical director', staffShow(dr), con(d.tdp), d3Set('sh|tdr')) : '') + '</section>';
    if (sh === 'boss') s = d3Sheet(esc(d.tp.name), p3qNote('people', d.tp.amb >= 2 ? 'Bold' : d.tp.amb <= 0 ? 'Careful' : 'Balanced', d.tp.amb >= 2 ? 'Sets high targets and brings parts early.' : d.tp.amb <= 0 ? 'Plays it safe and waits for a big step.' : 'Brings parts when they are ready.') + d3Kv([['Job', 'Team principal'], ['Rating', staffShow(tr)]].concat(d.tp.age ? [['Age', d.tp.age]] : [], d.tp.con ? [['Contract', 'Until season ' + d.tp.con.end], ['Pay', payTxt(d.tp.con.pay)]] : [], d.target ? [['Target for the team', p3Ord(d.target)]] : [])) + '<p class="dtx">The team principal decides when new parts go on the car.</p>');
    if (sh === 'tdr' && d.tdp) s = d3Sheet(esc(d.tdp.name), d3Kv([['Job', 'Technical director'], ['Rating', staffShow(dr)]].concat(d.tdp.age ? [['Age', d.tdp.age]] : [], d.tdp.con ? [['Contract', 'Until season ' + d.tdp.con.end], ['Pay', payTxt(d.tdp.con.pay)]] : [], [['The team’s engineers', Math.round(clamp((d.staff - 0.8) / 0.4 * 100, 0, 100)) + ' of 100']])) + '<p class="dtx">A better director makes better upgrades and a better car next year.</p>');
  }
  var ac = l === 'f1' ? (S.juniors || []).map(function (j, i) { return { j: j, i: i }; }).filter(function (x) { return x.j.acad === t.id; }) : [], R = '';
  if (l === 'f1' && typeof conUntil === 'function') R += d3Row(p3I('deal'), 'Contracts', 'Who stays, and how long', d3Set('sh|cons'));
  if (l === 'f1') R += d3Row(p3I('grad'), 'Young drivers', ac.length ? ac.slice(0, 2).map(function (x) { return esc(p3Last(x.j)); }).join(', ') : 'Nobody in the academy now', ac.length ? d3Set('sh|acd') : d3Set('sh|acd'), ac.length || '');
  if (R) h += '<section class="drl">' + R + '</section>';
  if (sh === 'cons' && l === 'f1') s = d3Sheet('Contracts', S.drivers.filter(function (x) { return x.team === t.id; }).map(function (x) { return [helmetSVG(x, 32), x.name, x === p ? 'You' : 'Driver', String(conUntil(S, x))]; }).concat(d.tp && d.tp.con ? [[p3I('people'), d.tp.name, 'Team principal', 'S' + d.tp.con.end]] : [], d.tdp && d.tdp.con ? [[p3I('wt'), d.tdp.name, 'Technical director', 'S' + d.tdp.con.end]] : []).map(function (x) { return '<div class="dlu"><s>' + x[0] + '</s><span><b>' + esc(x[1]) + '</b><small>' + x[2] + '</small></span><strong>' + x[3].replace(/^Until /, '') + '</strong></div>'; }).join('') + '<p class="dtx">The season shown is the last one in the deal.</p>');
  if (sh === 'acd' && l === 'f1') s = d3Sheet('Young drivers', (ac.length ? ac.map(function (x) { return '<button class="dlu" data-act="prof" data-v="j:' + x.i + '"><s>' + p3Flag(x.j.nat, 'class="fg"') + '</s><span><b>' + esc(x.j.name) + '</b><small>' + x.j.age + ' years old</small></span><strong>' + ovr(x.j) + '</strong></button>'; }).join('') : p3qNote('grad', 'Nobody in the academy now', 'The team signs young drivers in the winter.')) + (typeof teamPolicy === 'function' ? d3Kv([['How the team picks drivers', esc(teamPolicy(t))]]) : ''));
  return [h, s];
}
/* ---------- business ---------- */
function d3Biz(S, t) {
  var st = teamStandings(S), i = st.indexOf(t), g = t.dev && t.dev.target, l = leagueOf(S), sh = D3.st.sh, s = '', M = teamMeta(t) || {}, H = t.sh || [], o = st[i ? i - 1 : 1], q = o ? Math.abs(o.pts - t.pts) : 0, f = t.fin, meta = teamHQMeta(t), $m = function (v) { return '$' + (v >= 100 ? Math.round(v) : (Math.round(v * 10) / 10)) + 'M'; };
  var ti = (M.titles || 0) + H.filter(function (r) { return r.pos === 1; }).length, wi = (M.wins0 || 0) + H.reduce(function (a, r) { return a + (r.wins || 0); }, 0) + (t.wins || 0);
  var h = '<button class="dbz" ' + d3Set('sh|club') + '><i>' + p3Logo(t, 60) + '</i><span><h2>' + esc(p3Short(t)) + '</h2><small>' + p3Flag(meta.nat, 'class="fg"') + esc(meta.base) + '</small></span><div><p><b>' + p3Ord(i + 1) + '</b><small>' + (o ? q ? p3Pl(q, 'point') + (i ? ' behind' : ' clear') : 'Level on points' : 'now') + '</small></p>' + (g ? '<p class="' + (i + 1 <= g ? 'ok' : 'no') + '"><b>' + p3Ord(g) + '</b><small>Target, ' + (i + 1 <= g ? 'on track' : 'behind') + '</small></p>' : '') + '<p><b>' + ti + '</b><small>' + (ti === 1 ? 'Title' : 'Titles') + '</small></p></div></button>';
  if (sh === 'club') s = d3SheetT(t, (meta.founded ? 'Started in ' + meta.founded : l.toUpperCase()), (meta.blurb ? '<p class="qpx">' + esc(meta.blurb) + '</p>' : '') + d3Kv([['Titles', ti], ['Wins', wi]].concat(l === 'f1' && t.prestige != null ? [['Name in the sport', presTier(t.prestige)]] : [])) + (H.length ? '<h4 class="dh4">Past seasons</h4><div class="dla ds3">' + H.slice(-8).reverse().map(function (r) { return '<div><em>S' + r.s + '</em><b>' + p3Ord(r.pos) + '</b><span>' + p3Pl(r.wins || 0, 'win') + '</span><strong>' + r.pts + ' pts</strong></div>'; }).join('') + '</div>' : ''), '<button class="qgo dk" data-act="pd-team" data-v="' + l + ':' + t.id + '">Team file</button>');
  if (l !== 'f1') {
    var A8 = (t.academyLinks || []).map(function (j) { return worldView(S, 'f1').teams[j]; });
    h += '<section class="qc"><h3 class="qh">F1 teams it works with</h3>' + (A8.length ? '<div class="dac">' + A8.map(function (x) { return '<div>' + p3Logo(x, 40) + '<b>' + esc(p3Short(x)) + '</b></div>'; }).join('') + '</div>' : '<p class="dtx dpx">None. This team works alone.</p>') + '</section><section class="drl">' + d3Row(p3I('coin'), 'A seat here', 'Before academy help', d3Go('kerjaya|kt|co'), marketCash(t.seasonCost)) + d3Row(p3I('board'), 'Team standings', p3Ord(i + 1) + ' of ' + st.length, d3Go('musim|ks|st|sg|t')) + '</section>';
    return [h, s];
  }
  if (typeof spxOn === 'function' && spxOn(S) && t.spxP) {
    var P = t.spxP, L = (P.title ? [P.title] : []).concat(P.partners || []), tot = spxSum(S, t) + spxBackSum(S, t);
    h += '<button class="qc dsx" ' + d3Set('sh|spt') + '><h3 class="qh">Sponsors<small>' + $m(tot) + ' a season</small></h3><div>' + L.slice(0, 4).map(function (x, j) { return '<span class="' + (j || !P.title ? '' : 'mn') + '">' + p3Spon(x.n) + '<b>' + esc(x.n) + '</b></span>'; }).join('') + '</div></button>';
    if (sh === 'spt') s = d3Sheet('Team sponsors', L.map(function (x, j) { var z = spxStatus(S, t, x), y = x.end - S.season + 1; return '<div class="dlu dsq"><s>' + p3Spon(x.n) + '</s><span><b>' + esc(x.n) + '</b><small>' + (j === 0 && P.title ? 'Main sponsor, ' : '') + (y <= 1 ? 'last season' : y + ' seasons left') + '</small><small class="' + (z[0] === 'ok' ? 'up' : z[0] === 'bad' ? 'dn' : '') + '">Wants ' + p3Ord(x.tgt) + ' or better</small></span><strong>' + $m(x.v) + '</strong></div>'; }).join('') + d3Kv([['From your sponsors', $m(spxBack(S, me()))]].concat(f && f.spxBonus ? [['Podium and win money', $m(f.spxBonus)]] : [])));
  }
  if (t.fac) {
    facInit(S); var F = facParts(t), can = typeof fac4On === 'function' && fac4On(S, S.season + 1), used = S.facLobby === S.season, low = D3_FAC.slice().sort(function (a, b) { return F[a[0]] - F[b[0]]; })[0][0];
    h += '<section class="qc dfa"><h3 class="qh">Buildings<small>' + (used ? 'You asked for more this season' : 'Ask for one a season') + '</small></h3>' + D3_FAC.map(function (x) { var v = F[x[0]], r = 1 + S.teams.filter(function (y) { return y !== t && y.fac && facParts(y)[x[0]] > v; }).length, seg = ''; for (var j = 0; j < 5; j++) seg += '<i><u style="width:' + Math.round(clamp(v - j, 0, 1) * 100) + '%"></u></i>'; return '<button class="dfb" ' + d3Set('sh|bld|fk|' + x[0]) + '><s>' + p3I(x[1]) + '</s><span><b>' + x[2] + '</b><small>' + (x[0] === low && v < 4.9 ? 'The weakest one' : x[3]) + '</small><p>' + seg + '</p></span><em class="' + d3Tone(r, S.teams.length) + '">' + p3Ord(r) + '</em></button>'; }).join('') + '</section>';
    var X = D3_FAC.filter(function (x) { return x[0] === D3.st.fk; })[0];
    if (sh === 'bld' && X) s = d3Sheet(X[2], p3qNote(X[1], facPartName(F[X[0]]) + ', ' + F[X[0]].toFixed(1) + ' of 5', X[3] + '.') + d3Kv(facPartFx(t, X[0], F[X[0]]).map(function (y) { return [y[0].replace('&', 'and').replace(/'/g, '’'), y[1]]; })) + '<p class="dtx">' + (used ? 'You asked the team for one this season. You can ask again next season.' : can ? 'Ask for it and it grows by about half a level this winter. The team likes you a little less.' : 'Ask for more and the buildings grow a little this winter. The team likes you a little less.') + '</p>', used ? '' : '<button class="qgo" data-act="d3-push" data-v="' + X[0] + '">Ask for a better ' + X[2].toLowerCase() + '</button>');
  }
  if (f) {
    h += '<button class="dfu" ' + d3Set('sh|fnd') + '><span><small>Left to spend on the car</small><b>' + $m(Math.max(0, f.cash)) + '</b></span><u><i style="width:' + clamp(f.cash / Math.max(f.fund, 1) * 100, 0, 100).toFixed(0) + '%"></i></u><small>of ' + $m(f.fund) + ' this season</small></button>';
    if (sh === 'fnd') s = d3Sheet('Money for the car', d3Kv([['This season', $m(f.fund)], ['Left now', $m(Math.max(0, f.cash))], ['Used', $m(Math.max(0, f.fund - f.cash))]].concat(f.loan > 0.5 ? [['Loan', $m(f.loan)]] : [], [['Engine', esc(engLabel(S, t).replace(/\s*\(.*$/, ''))]])) + '<p class="dtx">New parts are paid from this money. When it is low, the parts get smaller.</p>');
  }
  return [h, s];
}
function facPartName(v) { return FACN[clamp(Math.round(v) - 1, 0, 4)]; }
A['d3-push'] = function (d) { D3.st.sh = ''; A['fac-lobby']({ k: d.v }); };
/* ---------- the page ---------- */
function d3Team(S, t) {
  var j = !!t.spec, k = D3.st.tt || 'ca'; if (!j && typeof ensureDev === 'function') ensureDev(S);
  var o = k === 'pe' ? d3People(S, t) : k === 'bu' ? d3Biz(S, t) : j ? d3CarJ(S, t) : d3Car(S, t);
  return [d3Seg([['ca', 'Car'], ['pe', 'People'], ['bu', 'Business']], k, 'tt') + '<div class="d3p k-' + k + '" data-k="k-' + k + '">' + o[0] + '</div>', o[1]];
}
D3.ph.team = { html: d3Team };
