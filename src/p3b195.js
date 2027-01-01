'use strict';
/* ===== 3.0 Home and the search box ===== */
/* ---------- what needs the principal, and what is running ---------- */
function p3Todo(S, t) {
  var a = [], b = [], N = S.season + 1, st = drvState(S), over = S.round >= seasonRounds(S);
  if (typeof hhOn === 'function' && S.mgr.hh) { var B = S.teams[S.mgr.hh.b]; if (B) a.push(['horn', B.name + ' want you', 'They offer you the job', 'data-act="p3-hh"', 1]); }
  mhqMyDrivers(S, t).forEach(function (d) { if (d.con && d.con.end <= S.season && !st.deal[d.uid]) a.push(['deal', p3Last(d) + '\'s contract ends', st.out[d.uid] ? 'He leaves' : 'No deal for S' + N, p3Go('drv', 'my'), 1]); });
  var free = 2 - drvNext(S, t).length, out = mhqMyDrivers(S, t).filter(function (d) { return st.out[d.uid]; }).length; if (free > 0 && out) a.push(['helm', p3Pl(free, 'seat') + ' free in S' + N, 'Sign a driver', p3Go('drv', 'market'), 1]);
  if (typeof tdkOpen === 'function' && tdkOpen(S) === t && !tdkDeal(S, t) && !(offState(S).td && offState(S).td.target)) (over ? a : b).push(['brain', p3Last(t.dev.tdp) + '\'s contract ends', 'No deal for S' + N, p3Go('staff', 'staff'), 1]);
  var pr = prtOn(S) ? prtState(S) : null, cash = prtAvail(t);
  if (pr) pr.ready.forEach(function (it) { a.push([prtPart(it.p).id, prtPart(it.p).n + ' is ready to build', '+' + it.est.toFixed(1) + ', ' + p3M(prtBuildCost(S, t, it, false)) + ' a car', p3Go('car', 'garage', it.p), 1]); });
  var end = t.spxP ? [t.spxP.title].concat(t.spxP.partners || []).filter(function (x) { return x && x.end <= S.season; }) : [];
  if (over) end = spoTeam(S) === t ? spoOpenN(S, t).map(function (x) { return x.d; }) : [];   /* after the last race: the deals still to sign */
  var ens = end.map(function (x) { return x.n.split(' ')[0]; }).join(', ').replace(/, ([^,]*)$/, ' and $1');
  if (end.length && over) a.push(['coin', p3Pl(end.length, 'sponsor deal') + ' to sign', ens, p3Go('staff', 'money'), 1]);
  if (t.fin && t.fin.cash < 0) a.push(['cash', 'You are in debt', p3M(t.fin.cash) + ' cash', p3Go('staff', 'money'), 1]);
  if (end.length && !over) b.push(['coin', p3Pl(end.length, 'sponsor') + (end.length === 1 ? ' runs' : ' run') + ' out', 'New deals after the last race', p3Go('staff', 'money')]);
  if (pr) { var q = {}; pr.q.forEach(function (x) { (q[x.id] = q[x.id] || { c: 0, at: x.at }).c++; });
    Object.keys(q).forEach(function (id) { var it = (pr.made || {})[id]; if (it) b.push([it.p, prtPart(it.p).n, (q[id].c === 2 ? 'On both cars' : 'On one car') + ' for R' + (q[id].at + 1), p3Go('car', 'garage', it.p)]); });
    if (pr.des && !over) { var D = prtPart(pr.des.p); b.push([pr.des.p, D.n, 'In the tunnel, ' + Math.round(100 * clamp(pr.des.done / prtNeed(S, pr.des), 0, 1)) + '%', p3Go('car', 'garage', pr.des.p)]); } }
  var fb = p3FacNow(S, t); if (fb) b.push(['fac', fb[0], fb[1], p3Go('staff', 'fac')]);
  if (!over && typeof rshOn === 'function' && rshOn(S)) { var r = rshState(S, t); b.push(['sim', 'S' + N + ' car', Math.round(r.sh * 100) + '% of the tunnel hours', p3Go('car', 'next')]); }
  return { need: a, run: b };
}
function p3FacNow(S, t) { var f = t.fac && t.fac.build; return f && f.k ? ['Factory', 'Being built'] : null; }
/* place before this season's upgrades, on pace */
function p3PaceThen(S, t) { var g = S.rgStart; if (!g || g.season !== S.season || !g.cars || !g.cars[t.id]) return 0; var v = function (c) { return c[0] + c[1] + c[2]; }, me = v(g.cars[t.id]); return 1 + g.cars.filter(function (c) { return v(c) > me + 1e-9; }).length; }
function p3Box(cls, icon, name, n, N) { return '<div class="' + cls + '"><s>' + p3I(icon) + '</s><b class="' + p3Rc(n, N) + '">' + p3Ord(n) + '</b><small>' + name + '</small></div>'; }
function p3Sen(s) { s = String(s || ''); return s === s.toUpperCase() ? s[0] + s.slice(1).toLowerCase() : s; }
/* a story as a line in a list: logo of the team it is about, else an icon */
function p3News(S, n, cls) {
  var st = typeof newsStory === 'function' ? newsStory(n, S) : null; if (!st || !st.head) return '';
  var T = st.team && S.teams[st.team.id] && S.teams[st.team.id].name === st.team.name ? S.teams[st.team.id] : null;
  return '<button class="nw ' + (cls || '') + '" ' + p3Go('sea', 'news', n.id) + '>' + (T ? p3Logo(T, 30) : p3I(n.k === 'race' ? 'flag' : 'horn')) + '<span><b>' + esc(p3Names(S, st.head)) + '</b><small>' + esc(p3Sen(st.kick || 'News')) + (n.r ? ', R' + n.r : '') + '</small></span></button>';
}
/* team names as people say them: "Kestrel F1 Team bring" is "Kestrel bring" */
function p3Names(S, s) { S.teams.forEach(function (t) { var n = p3Short(t); if (n !== t.name) s = String(s).split(t.name).join(n).split(t.name.toLowerCase()).join(n); }); return s; }
function p3HomeRace(S, t) {
  var n = seasonRounds(S);
  if (S.round >= n) return '<section class="cd nr"><h3><span>' + p3I('cup') + '</span>Season ' + S.season + ' is over</h3><div class="in"><div class="fl">' + n + ' of ' + n + ' races done</div><h2>' + p3Ord(mhqRank(S, t)) + ' place</h2><p>' + esc(t.name) + ', ' + p3Pl(t.pts, 'point') + '</p></div><div class="ft"><button class="rb" data-act="p3-end" data-v="e1">See your season</button></div></section>';
  var ci = S.cal[S.round], c = circuitFor(S, ci) || CIRCUITS[ci], nat = typeof trackNat === 'function' ? trackNat(ci) : '';
  var prev = (S.rr || []).filter(function (r) { return r.s === S.season - 1 && r.ci === ci && (r.league || 'f1') === 'f1'; }).pop(), py = 'You have not raced here';
  if (prev) { var L = (prev.c || []).filter(function (x) { return x[1] === t.id; }).map(function (x) { return x[2]; }), ok = L.filter(function (x) { return x > 0; }).sort(function (a, b) { return a - b; }); if (L.length) py = ok.length ? p3Ord(ok[0]) + ' here last year' : 'No finish here last year'; }
  return '<section class="cd nr"><h3><span>' + p3I('flag') + '</span>Next race<button ' + p3Go('sea', 'cal', ci) + '>Circuit guide</button></h3><div class="in"><div class="fl">' + p3Flag(nat) + 'Round ' + (S.round + 1) + ' of ' + n + '</div><h2>' + esc(c.name) + '</h2><p>' + py + '</p>' + clinchPill(S) + '</div>' +
    '<div class="mp"><svg viewBox="20 20 360 200" aria-hidden="true"><path d="' + buildTrack(ci).d + '"/></svg></div>' +
    '<div class="ft"><div><small>Laps</small><b>' + laps2(c) + '</b></div><div><small>Rain</small><b>' + Math.round(c.rain * 100) + '%</b></div><div><small>Overtaking</small><b>' + p3Ot(c) + '</b></div><button class="sm" data-act="mgr-race">Simulate</button><button class="rb" data-act="mw-go0">Race weekend</button></div></section>';
}
function p3Ot(c) { return c.ot >= 0.85 ? 'Very hard' : c.ot >= 0.7 ? 'Hard' : c.ot >= 0.55 ? 'Medium' : 'Easy'; }
function p3Mood(p) { return p >= 60 ? ['Happy', 'g'] : p >= 45 ? ['Content', 'g'] : p >= BRD.warn ? ['Worried', 'w'] : ['Angry', 'b']; }
function p3HomeObj(S, t) {
  var h = '', n = seasonRounds(S), rk = mhqRank(S, t), tg = t.dev.target, OK = '<u class="ok"></u>', over = S.round >= n;
  var row = function (k, a, b, e, c) { return '<div class="or ' + (c || '') + '"><s>' + p3I(k) + '</s><span><b>' + esc(a) + '</b><small>' + esc(b) + '</small></span>' + e + '</div>'; };
  if (typeof golOn === 'function' && golOn(S) && !over) { var g = golGoals(S)[t.id]; if (g) h += '<div class="tk"><s>' + p3I('coin') + '</s><span><small>Goal this race, ' + esc(g.sp.split(' ')[0]) + '</small><b>' + esc(golText(S, g).replace(/^A car (on the grid )?in the top (\d+)$/, function (m, q, x) { return q ? 'Top ' + x + ' on the grid' : 'Top ' + x + ' finish'; })) + '</b></span><em>+' + p3M(golValue(S, t, g)) + '</em></div>'; }
  h += '<div class="ol c">' + row('cup', 'Finish ' + p3Ord(tg) + (tg > 1 ? ' or better' : ''), p3Ord(rk) + (over ? '' : ' now'), rk <= tg ? OK : '<em class="lt">' + (rk - tg) + ' to go</em>');
  var ob = golOb(S); if (ob) { var r = golObNow(S, t, ob); h += row(ob.k === 'pods' || ob.k === 'wins' ? 'podium' : ob.k === 'q3' ? 'watch' : 'flag', golObText(S, ob).replace(/ \(both cars count\)| in the constructors/g, ''), ob.k === 'beat' ? p3Ord(r.have) + ', they are ' + p3Ord(r.need) : r.have + ' so far', r.ok ? OK : ob.k === 'beat' ? '' : '<em class="lt">' + (r.need - r.have) + ' to go</em>'); }
  if (ownbIs(S, t)) h += '<div class="or" role="button" tabindex="0" data-act="ownb-go"><s>' + p3I('coin') + '</s><span><b>Keep money in the bank</b><small>' + (ownbState(S).low ? 'It runs out this season' : 'Your team, your money') + '</small></span><em class="lt">' + p3M(S.mgr.own.bank) + '</em></div>';
  h += '</div>';
  if (typeof golOn === 'function' && golOn(S)) { var L = golState(S).log, by = {}; L.forEach(function (x) { by[x.r] = x.met ? 'y' : 'n'; }); var dots = ''; for (var i = 0; i < n; i++) dots += '<i class="' + (by[i] || '') + '"></i>';
    h += '<div class="dt"><p><b>Sponsor goals</b><span>' + L.filter(function (x) { return x.met; }).length + ' of ' + L.length + '</span></p><div>' + dots + '</div></div>'; }
  var p = clamp(brdState(S).pat, 0, 100), m = p3Mood(p); if (!ownbIs(S, t)) h += '<div class="dt"><p><b>Board</b><span class="' + m[1] + '">' + m[0] + ', ' + Math.round(p) + '</span></p><div class="br"><i class="' + m[1] + '" style="width:' + p + '%"></i></div></div>';
  return p3Card('', 'cup', 'Objectives', '<button ' + p3Go('you', 'job') + '>All</button>', '<div class="pd ob">' + h + '</div>');
}
function p3DrvNote(S, d) { var st = drvState(S), x = st.deal[d.uid]; if (st.out[d.uid]) return ['Leaves after S' + S.season, 'bad']; if (x) return ['New deal to S' + (S.season + x.y), '']; if (!d.con) return ['No contract', 'bad']; return d.con.end <= S.season ? ['Contract ends', 'bad'] : ['Signed to S' + d.con.end, '']; }
function p3DrvAct(S, d) { var v = worldView(S, 'f1'), i = v.drivers.indexOf(d); return i >= 0 ? 'data-act="pd-driver" data-v="f1:' + i + '"' : ''; }
function p3HomeDrv(S, t) {
  var ds = driverStandings(S);
  return p3Card('', 'helm', 'Drivers', '<button ' + p3Go('drv', 'my') + '>All drivers</button>', '<div class="pr2">' + mhqMyDrivers(S, t).map(function (d) {
    var nt = p3DrvNote(S, d), fo = typeof foState === 'function' && typeof focOn === 'function' && focOn(S) ? Math.round(foState(S, d).f) : null;
    return '<div ' + p3DrvAct(S, d) + '><div class="im"><span class="ps">' + p3Ord(ds.indexOf(d) + 1) + '</span><span class="no">' + (d.num || '') + '</span><i class="fcw">' + p3Face(d, t) + '</i><i class="hsm">' + helmetSVG(d, 40) + '</i></div><div class="nm">' + p3Flag(d.nat) + '<span>' + esc(p3Last(d)) + '</span><b>' + ovr(d) + '</b></div><div class="ln">' + p3Pl(d.pts || 0, 'point') + (fo != null ? ', form ' + fo : '') + '</div><div class="nt ' + nt[1] + '">' + nt[0] + '</div></div>';
  }).join('') + '</div>');
}
function p3Home(S, t) {
  var ts = teamStandings(S), ds = driverStandings(S), rk = ts.indexOf(t) + 1, N = S.teams.length, dr = P3.st.homeSt === 'd';
  var kr = function (k) { return p3RankV(S, t, function (x) { return p3CarV(S, x, k); }); }, pn = p3RankV(S, t, function (x) { return p3PaceV(S, x); }), p0 = p3PaceThen(S, t);
  var team = '<section class="cd tm"><div class="lg"><i>' + p3Logo(t, 48) + '</i><span><b>' + esc(t.name) + '</b><small>' + p3Ord(rk) + ' place, ' + p3Pl(t.pts, 'point') + '</small></span></div><div class="pd"><div class="cph"><b>Car pace</b><button ' + p3Go('car', 'garage') + '>Garage</button></div>' +
    '<div class="bp">' + p3Car(t, 'top', 'Your car from above') + '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M27 11H39M73 23H60M27 64H43M73 64H57"/></svg>' + p3Box('q1', 'aero', 'Aero', kr('aero'), N) + p3Box('q3', 'su', 'Chassis', kr('chassis'), N) + p3Box('q2', 'pu', 'Power', kr('engine'), N) + p3Box('q4', 'shield', 'Reliability', kr('rel'), N) + '</div>' +
    '<div class="bpf"><b>' + (pn === 1 ? 'Fastest car' : pn === N ? 'Slowest car' : p3Ord(pn) + ' fastest') + '</b><span>' + (p0 ? p3Ord(p0) + ' at round 1' : '') + '</span></div></div></section>';
  var win = function (L, me) { var i = me; return i < 7 ? L.slice(0, 7) : L.slice(0, 5).concat(L.slice(Math.max(5, i === L.length - 1 ? i - 1 : i), Math.max(5, i === L.length - 1 ? i - 1 : i) + 2)); };
  var mine = mhqMyDrivers(S, t), top = dr ? ds.slice(0, 5).concat(mine.filter(function (d) { return ds.indexOf(d) > 4; })) : win(ts, rk - 1); if (dr) for (var i = 5; top.length < 7 && i < ds.length; i++) if (top.indexOf(ds[i]) < 0) top.push(ds[i]);
  if (dr) top.sort(function (a, b) { return ds.indexOf(a) - ds.indexOf(b); });
  var list = top.map(function (x) { var T = dr ? S.teams[x.team] : x; return '<div class="' + (T === t ? 'me' : '') + '"><span>' + ((dr ? ds : ts).indexOf(x) + 1) + '</span>' + p3Logo(T, 22) + '<span>' + esc(x.name) + '</span><b>' + (x.pts || 0) + '</b></div>'; }).join('');
  var stand = '<section class="cd"><div class="pd">' + p3Tg([['homeSt|t', 'Teams'], ['homeSt|d', 'Drivers']], dr ? 'homeSt|d' : 'homeSt|t', 'p3-set') + '<div class="sl">' + list + '</div><button class="go" ' + p3Go('sea', 'stand') + '>Standings</button></div></section>';
  var T = p3Todo(S, t), e = function (x) { return '<button class="e ' + (x[4] ? 'red' : '') + '" ' + x[3] + '><span class="i">' + p3I(x[0]) + '</span><span><b>' + esc(x[1]) + '</b><small>' + esc(x[2]) + '</small></span><u></u></button>'; };
  var need = T.need.slice(0, 3), run = T.run.slice(0, 5 - Math.max(1, need.length) - (need.length > 2 ? 0 : 1));
  var todo = p3Card('', 'board', 'To do', '', '<div class="ev"><h4>Needs you</h4>' + (need.length ? need.map(e).join('') : '<p class="p3ok">' + p3I('medal') + '<span>Nothing is waiting for you</span></p>') + (run.length ? '<h4>In progress</h4>' + run.map(e).join('') : '') + '</div>');
  var L = (S.news || []).map(function (n) { return n; }), nw = [], k = 0; for (var j = 0; j < L.length && nw.length < 6; j++) { var q = p3News(S, L[j], k ? '' : 'big'); if (q) { nw.push(q); k++; } }
  var sp = typeof spbLast === 'function' ? 1 : 0, last = (S.rr || []).filter(function (r) { return r.s === S.season; }).length;
  var news = p3Card('', 'horn', 'News', '<button ' + p3Go('sea', 'news') + '>All news</button>', '<div class="ev nws"><div class="p3nl">' + (nw.join('') || '<p class="p3ok"><span>No news yet</span></p>') + '</div>' + (last ? '<button class="go dl" data-act="spb-dl" data-v="latest">Story pack R' + S.round + '</button>' : '') + '</div>');
  return '<div class="hm"><div class="hc c1">' + team + stand + '</div><div class="hc c2">' + p3HomeRace(S, t) + '<div class="two">' + p3HomeObj(S, t) + p3HomeDrv(S, t) + '</div></div><div class="hc c3">' + todo + news + '</div></div>';
}
P3.pages.hq = { css: ['home'], html: p3Home };
/* ---------- search: drivers of every series, teams, races, pages ---------- */
var P3_FIND = [['Garage, car parts, upgrades', 'car|garage', 'car'], ['Compare teams, car pace', 'car|compare', 'car'], ['Next year\'s car', 'car|next', 'sim'], ['My drivers, contracts', 'drv|my', 'helm'], ['Driver market', 'drv|market', 'helm'], ['Academy, juniors', 'drv|acad', 'grad'], ['Staff', 'staff|staff', 'people'], ['Factory', 'staff|fac', 'fac'], ['Pit crew', 'staff|crew', 'gun'], ['Money, sponsors, budget', 'staff|money', 'coin'],
  ['Calendar', 'sea|cal', 'cal'], ['Standings', 'sea|stand', 'podium'], ['News', 'sea|news', 'horn'], ['History, records, champions', 'sea|hist', 'cup'], ['Your job, the board', 'you|job', 'board'], ['Your career', 'you|career', 'you']];
function p3Find(S, q) {
  q = q.trim().toLowerCase(); if (q.length < 2) return [];
  var nz = function (s) { return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }, k = nz(q), hit = function (s) { s = nz(s); var i = s.indexOf(k); return i < 0 ? -1 : i === 0 || s[i - 1] === ' ' ? 0 : 1; }, out = [];
  S.teams.forEach(function (t) { var h = Math.min.apply(null, [hit(t.name), hit(t.short)].filter(function (x) { return x >= 0; }).concat(9)); if (h < 9) out.push([h, p3Logo(t, 28), t.name, 'F1 team', 'data-act="pd-team" data-v="f1:' + t.id + '"']); });
  ['f1', 'f2', 'f3'].forEach(function (l, li) { var v; try { v = worldView(S, l); } catch (e) { return; } if (!v || !v.drivers) return;
    v.drivers.forEach(function (d, i) { var h = hit(d.name); if (h >= 0) out.push([h + li * 0.1, p3Fc(d), d.name, l.toUpperCase() + (v.teams[d.team] ? ', ' + v.teams[d.team].short : ''), 'data-act="pd-driver" data-v="' + l + ':' + i + '"']); });
    if (l === 'f1') (v.reserves || []).forEach(function (d) { var h = hit(d.name); if (h >= 0) out.push([h + 0.05, p3Fc(d), d.name, 'Reserve', p3Go('drv', 'market', d.uid)]); }); });
  (S.cal || []).forEach(function (ci, i) { var c = CIRCUITS[ci], h = Math.min.apply(null, [hit(c.name), hit(c.loc || '')].filter(function (x) { return x >= 0; }).concat(9)); if (h < 9) out.push([h + 0.3, p3Flag(trackNat(ci)), c.name, 'Round ' + (i + 1), p3Go('sea', 'cal', ci)]); });
  P3_FIND.forEach(function (x) { var h = hit(x[0]); if (h >= 0) out.push([h + 0.2, p3I(x[2]), x[0].split(',')[0], 'Page', 'data-act="p3-go" data-v="' + x[1] + '|"']); });
  return out.sort(function (a, b) { return a[0] - b[0]; }).slice(0, 8);
}
if (typeof document !== 'undefined') {
  document.addEventListener('input', function (e) { if (e.target && e.target.id === 'p3q') { var r = document.getElementById('p3qr'), L = p3Find(S, e.target.value); r.className = e.target.value.trim().length > 1 ? 'on' : ''; r.innerHTML = L.length ? L.map(function (x) { return '<button ' + x[4] + '>' + x[1] + '<span>' + esc(x[2]) + '</span><small>' + esc(x[3]) + '</small></button>'; }).join('') : '<p>Nothing found</p>'; } });
  document.addEventListener('keydown', function (e) {
    var q = document.getElementById('p3q'); if (!q) return;
    if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '') && !document.querySelector('#modal > *')) { e.preventDefault(); q.focus(); return; }
    if (document.activeElement !== q) return;
    var B = [].slice.call(document.querySelectorAll('#p3qr button')), i = -1; B.forEach(function (b, j) { if (b.classList.contains('on')) i = j; });
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!B.length) return; if (i >= 0) B[i].classList.remove('on'); B[(i + (e.key === 'ArrowDown' ? 1 : B.length - (i < 0 ? 0 : 1))) % B.length].classList.add('on'); }
    else if (e.key === 'Enter' && B.length) { e.preventDefault(); B[Math.max(0, i)].click(); }
    else if (e.key === 'Escape') { q.value = ''; document.getElementById('p3qr').className = ''; q.blur(); }
    e.stopPropagation();
  }, true);
  document.addEventListener('click', function (e) { var r = document.getElementById('p3qr'); if (r && r.className && !(e.target.closest && e.target.closest('.p3sr') && !e.target.closest('#p3qr'))) { r.className = ''; var q = document.getElementById('p3q'); if (q) q.value = ''; } });
}
if (typeof A !== 'undefined') A['p3-hh'] = function () { showModal(hhCard(S)); };
