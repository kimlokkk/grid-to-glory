'use strict';
/* ===== 3.12.0: the page of a technical director or a team principal (manager career, computer and phone) =====
   Before: a tap on a director or principal still opened the old popup, while drivers and teams had pages (pg227.js).
   Now: the same kind of page, on the same way back: P3.st.pg takes { k: 's', r: 'td' or 'tp', n: name }.
   It shows how good the person is next to the ten on the grid, the rating year by year, where the teams finished,
   the racing career of a former driver, every job, and what you can do about it (approach, new deal).
   Drawing only: no dice. Words stay neutral: nobody is a he or a she here. Styles: src/p3/pg.css, prefix q7. ===== */
var STP_N = { td: 'Technical director', tp: 'Team principal' };
function stpOf(t, r) { return t && t.dev ? t.dev[r === 'td' ? 'tdp' : 'tp'] : null; }
function stpFind(S, r, n) {
  if (!S || !S.teams || !S.lead || (r !== 'td' && r !== 'tp')) return null;
  var o = null, s0 = _s; S.teams.forEach(function (t) { var p = stpOf(t, r); if (!o && p && p.name === n) o = { p: p, t: t }; });
  if (!o) (leadPool(S)[r] || []).forEach(function (p) { if (!o && p.name === n) o = { p: p, t: null }; });
  if (o && !o.p.pid) { leadPerson(S, o.p, r, o.t); _s = s0; }
  return o;
}
function stpA(r, p) { return 'data-act="pg-s" data-v="' + r + ':' + esc(p.name) + '"'; }
/* the jobs: a new contract with the same team is the same job */
function stpJobs(S, p) {
  var L = []; (p.hist || []).forEach(function (h) { var e = h.e == null ? null : h.e, l = L[L.length - 1]; if (!S.teams[h.t] || (e != null && e < h.s)) return; if (l && l.t === h.t && l.e != null && h.s <= l.e + 1) l.e = e; else L.push({ t: h.t, s: h.s, e: e }); });
  return L;
}
/* where the team finished in a season; this season counts from the first race */
function stpPlace(S, t, s) { var x = (t.sh || []).filter(function (y) { return y.s === s; })[0]; return x ? x.pos : s === S.season && S.round > 0 ? teamStandings(S).indexOf(t) + 1 : 0; }
function stpYears(S, p) { var L = []; stpJobs(S, p).forEach(function (j) { for (var s = j.s; s <= (j.e == null ? S.season : j.e); s++) { var o = stpPlace(S, S.teams[j.t], s); if (o) L.push({ s: s, t: S.teams[j.t], p: o, now: s === S.season && !pgOver(S) }); } }); return L; }
/* a line of ratings, 50 to 99 */
function stpRate(S, r, p, w, h, n) {
  var L = (p.rh || []).filter(function (x) { return x.s < S.season; }).map(function (x) { return { s: x.s, v: staffShow(x.r) }; }).concat([{ s: S.season, v: leadR(r, p) }]).slice(-n), J = stpJobs(S, p);
  if (L.length < 2) return '';
  var lo = Math.min.apply(null, L.map(function (x) { return x.v; })), hi = Math.max.apply(null, L.map(function (x) { return x.v; })), m = Math.max(12, hi - lo), a = Math.max(50, Math.min(lo, hi - m) - 2), X = function (i) { return 18 + i * (w - 36) / (L.length - 1); }, Y = function (v) { return 14 + (1 - (v - a) / (Math.max(hi, a + m) - a)) * (h - 48); };
  var g = [0, 0.5, 1].map(function (q) { return '<path d="M0 ' + (14 + q * (h - 48)).toFixed(1) + 'H' + w + '" stroke="#ece7dc"/>'; }).join('') + '<polyline fill="none" stroke="#151a3340" stroke-width="2" points="' + L.map(function (x, i) { return X(i).toFixed(1) + ',' + Y(x.v).toFixed(1); }).join(' ') + '"/>';
  L.forEach(function (x, i) { var j = J.filter(function (y) { return x.s >= y.s && (y.e == null || x.s <= y.e); })[0], k = X(i).toFixed(1); g += '<circle cx="' + k + '" cy="' + Y(x.v).toFixed(1) + '" r="11.5" fill="' + (j ? p3Ink(S.teams[j.t].color) : '#6b7085') + '"/><text class="w" x="' + k + '" y="' + (Y(x.v) + 4.2).toFixed(1) + '">' + x.v + '</text><text x="' + k + '" y="' + (h - 4) + '">S' + x.s + '</text>'; });
  return '<div class="q7ch"><svg viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="xMidYMid meet">' + g + '</svg></div>';
}
/* the ten on the grid, best first; somebody without a team stands between them */
function stpGrid(S, r, p, t) {
  var L = S.teams.map(function (x) { var q = stpOf(x, r); return q ? { p: q, t: x, v: leadR(r, q) } : null; }).filter(Boolean); if (!t) L.push({ p: p, t: null, v: leadR(r, p) });
  L.sort(function (a, b) { return b.v - a.v || b.p.skill - a.p.skill; });
  return { rk: L.map(function (x) { return x.p; }).indexOf(p) + 1, h: '<div class="q7gd">' + L.map(function (x) { var c = x.t ? p3Ink(x.t.color) : '#6b7085'; return '<button class="' + (x.p === p ? 'on' : '') + '" ' + stpA(r, x.p) + ' aria-label="' + esc(x.p.name) + ', ' + x.v + '"><b>' + x.v + '</b><u><i style="height:' + clamp((x.v - 50) * 2, 5, 100) + '%;background:' + c + '"></i></u><s>' + (x.t ? p3Logo(x.t, 26) : p3I('star')) + '</s></button>'; }).join('') + '</div>' };
}
/* the F1 wins of a former driver: the record also counts F2 and F3 */
function stpWins(ex, d) { return Math.max(0, (ex.w || 0) - (d && d.worldHistory || []).reduce(function (a, x) { return a + (x.league && x.league !== 'f1' ? x.wins || 0 : 0); }, 0)); }
function stpFailV(p) { return leadLerp(LEAD.failTD, leadRating('td', p.skill)) - 1; }
function stpLast(p) { return esc(p.name.split(' ').slice(1).join(' ') || p.name); }
function stpBest(p) { return p.age < p.peak - 3 ? 'Still to come' : p.age > LEADP.decline ? 'Behind' : 'Now'; }
/* what you can do */
function stpDo(S, me, r, p, t) {
  if (!me) return ''; var N = S.season + 1, end = p.con && p.con.end <= S.season, mine = t === me, h, b = '', kv = [], o = offState(S), ti = 'The job';
  if (r === 'tp') {
    if (p.me) { h = pgSay('ok', 'This is you', t ? 'Contract to S' + p.con.end : 'Looking for a team'); b = '<button class="q7bn" ' + p3Go('you', 'job') + '>My job</button>'; }
    else if (t) h = end ? pgSay('wt', 'The contract ends', 'After this season') : pgSay('ok', 'Under contract', 'With ' + esc(p3Short(t)) + ' to S' + p.con.end);
    else h = pgSay('wt', 'Looking for a team', 'Teams ask in the winter');
    if (!t) kv = [['Asks for', p3M1(leadAsk(leadRating('tp', p.skill))) + ' a year']];
  } else if (mine) {
    var d = tdkDeal(S, t), op = tdkOpen(S), go = o.td && o.td.target; ti = 'The contract';
    h = go ? pgSay('no', 'Leaves in the winter', 'You approached ' + esc(go)) : d ? pgSay('ok', 'Stays', p3Pl(d.y, 'more year') + ' at ' + p3M1(d.pay)) : op ? pgSay('wt', 'The contract ends', 'Agree a new one before the winter') : pgSay('ok', 'Works for you', 'Contract to S' + (p.con ? p.con.end : N));
    b = '<button class="q7bn' + (op && !d && !go ? '' : ' q') + '" data-act="pg-td">' + (op && !d && !go ? 'Offer a new deal' : 'Your staff') + '</button>';
  } else if (t) {
    ti = 'Can you hire?'; h = pgSay(end ? 'wt' : 'no', 'Not now', 'Works for ' + esc(p3Short(t)) + (end ? ' until the winter' : ' to S' + p.con.end)); kv = [['On the market', end ? 'This winter' : 'After S' + p.con.end], ['You can approach', 'Only without a team']];
  } else {
    var ap = o.td && o.td.target === p.name, cur = stpOf(me, 'td'), dl = cur && tdkDeal(S, me); ti = 'Can you hire?';
    h = ap ? pgSay('wt', 'You asked', 'The answer comes in the winter') : pgSay('ok', 'Free to approach', 'Joins in the winter, for S' + N);
    kv = [['Asks for', p3M1(leadAsk(leadRating('td', p.skill))) + ' a year'], cur ? [stpLast(cur), dl ? 'New deal is dropped' : tdkOpen(S) ? 'Contract ends' : 'Half the rest is paid'] : 0];
    b = '<button class="q7bn' + (ap ? ' q' : '') + '" data-act="off-td" data-v="' + (ap ? '' : esc(p.name)) + '">' + (ap ? 'Take it back' : 'Approach') + '</button>';
  }
  return pgCard('flex:none', 'deal', ti, '', h + (kv.length ? pgKv(kv) : '') + b, 'q7do');
}
/* next to yours; your own stands next to the best other team's */
function stpVs(S, me, r, p, t) {
  var y = me ? stpOf(me, r) : null, yt = me; if (!y) return ''; if (y === p) { yt = teamStandings(S).filter(function (x) { return x !== me && stpOf(x, r); })[0]; y = yt && stpOf(yt, r); } if (!y) return '';
  var row = function (n, a, b, w) { return '<div class="q7vr"><b class="' + (w > 0 ? 'g' : '') + '">' + a + '</b>' + n + '<b class="' + (w < 0 ? 'g' : '') + '">' + b + '</b></div>'; }, a = leadR(r, p), b = leadR(r, y), pay = function (q, x) { return x && q.con ? q.con.pay : leadAsk(leadRating(r, q.skill)); }, pa = pay(p, t), pb = pay(y, yt), h = '';
  if (r === 'td') { var qa = p3TdQ(t || me, p), qb = p3TdQ(yt, y), fa = stpFailV(p), fb = stpFailV(y); if (qa != null) h += row('Upgrade gains', p3Pct(qa, 0), p3Pct(qb, 0), Math.round(qa * 100) - Math.round(qb * 100)); h += row('Failed parts', p3Pct(fa, 0), p3Pct(fb, 0), Math.round(fb * 100) - Math.round(fa * 100)); }
  else { var f = function (q) { return stpYears(S, q).filter(function (x) { return x.p === 1 && !x.now; }).length; }; h += row('Team titles', f(p), f(y), f(p) - f(y)); }
  return pgCard('flex:none', 'over', yt === me ? 'Against yours' : 'Against ' + esc(p3Short(yt)), '', '<div class="q7vs"><i>' + p3Staff(p, t, '#dfe5f3') + '</i><b>' + a + '<u>to</u>' + b + '</b><button class="q7lk" ' + stpA(r, y) + ' aria-label="' + esc(y.name) + '">' + p3Staff(y, yt, '#dfe5f3') + '</button></div><p class="q7vn"><span>' + stpLast(p) + '</span><span>' + stpLast(y) + '</span></p>' + h + row('Age', p.age, y.age, 0) + row('Pay', p3M1(pa), p3M1(pb), 0), 'q7wd');
}
function stpPage(S, me, r, p, t) {
  var ph = p3qOn(), nm = p3qName(p), rt = leadR(r, p), G = stpGrid(S, r, p, t), Y = stpYears(S, p), J = stpJobs(S, p), n = leadSeasons(p), ti = Y.filter(function (x) { return x.p === 1 && !x.now; }), box = function (v, k, c) { return '<div class="' + (c || '') + '"><b>' + v + '</b><small>' + k + '</small></div>'; }, ri = leadRating(r, p.skill), txt, bx;
  if (r === 'td') {
    var q = p3TdQ(t || me || S.teams[0], p), f = stpFailV(p);
    bx = (q == null ? '' : box(p3Pct(q, 0), 'Upgrade gains')) + box(p3Pct(f, 0), 'Failed parts');
    txt = 'Leads the factory. A better director brings bigger upgrades and fewer failed parts.';
  } else {
    var sty = typeof tpsOn === 'function' && tpsOn(S, tpsYear(S)) ? tpsStyle(p) : '';
    bx = p.me ? box(ti.length, 'Team ' + (ti.length === 1 ? 'title' : 'titles')) + box(p.exd ? p.exd.ti : n, p.exd ? 'Titles as a driver' : 'Seasons') : (t && t.dev.tdp ? box(Math.round(leadOdds(S, t).right * 100) + '%', 'Right calls') : '') + box('±' + leadLerp(LEAD.eyeOvr, ri).toFixed(1), 'Judging a driver');
    txt = p.me ? 'You run the team.' : { builder: 'Thinks long term: the team, its people and next year\'s car.', racer: 'Lives for the race weekend: strategy, upgrades and drivers.', bal: 'Good at a bit of everything, with no strong side.' }[sty] || 'Runs the team and has the last word.';
  }
  var hero = '<section class="cd q7h1 q7hs" style="' + pgV(t) + '"><div class="top"><em>' + r.toUpperCase() + '</em><div class="f">' + p3Staff(p, t) + '</div><b class="r">' + rt + '</b>' + (t ? '<i class="h lg">' + p3Logo(t, 46) + '</i>' : '') + '</div><div class="q7n"><small>' + p3Flag(p.nat, 'class="fg"') + esc(nm[0]) + '</small><h2>' + esc(nm[1]) + '</h2></div><div class="q7k">' +
    '<p>Job<b>' + STP_N[r] + '</b></p>' + (t ? '<p>Team<button ' + pgT('f1', t) + '>' + p3Logo(t, 20) + esc(p3Short(t)) + '</button></p>' : '<p>Team<b>None' + (J.length ? ' since S' + J[J.length - 1].e : ' yet') + '</b></p>') + '<p>Age<b>' + p.age + '</b></p><p>Best years<b>' + stpBest(p) + '</b></p>' + (r === 'tp' && sty ? '<p>Style<b>' + TPS_NAME[sty] + '</b></p>' : '') + (r === 'tp' && !p.me ? '<p>Goals<b>' + (p.amb >= 2 ? 'Bold' : p.amb <= 0 ? 'Careful' : 'Balanced') + '</b></p>' : '<p>Loyalty<b>' + (p.loy >= 0.66 ? 'High' : p.loy <= 0.33 ? 'Low' : 'Normal') + '</b></p>') +
    (t && p.con ? '<p>Contract<b>' + (r === 'td' && t === me && tdkDeal(S, t) ? 'To S' + (S.season + tdkDeal(S, t).y) : p.con.end <= S.season ? 'Ends this year' : 'To S' + p.con.end) + '</b></p><p>Pay<b>' + p3M1(p.con.pay) + ' a year</b></p>' : '') + '</div></section>';
  var good = pgCard('flex:1.15', r === 'td' ? 'wt' : 'brain', r === 'td' ? 'In the factory' : 'On the pit wall', '<em>The ' + S.teams.length + ' on the grid' + (t ? '' : ' and ' + stpLast(p)) + '</em>', '<div class="q7wk"><div class="q7s s3">' + box(p3Ord(G.rk), t ? 'Of ' + S.teams.length + ' on the grid' : 'Of ' + (S.teams.length + 1) + ' with the grid', G.rk <= 3 ? 't' : '') + bx + '</div><p class="q7none">' + txt + '</p></div>' + G.h);
  var cw = ph ? 360 : 330, ch = ph ? 168 : p.exd && p.exd.sh && p.exd.sh.length ? 200 : 320, rc = stpRate(S, r, p, cw, ch, 9), W = Y.slice(-8), rh = (p.rh || []).map(function (x) { return staffShow(x.r); }).concat([rt]), top = Math.max.apply(null, rh);
  var two = '<div class="q7w2">' + pgCard('', 'star', 'Rating by year', '<em>Best ' + top + '</em>', rc || pgNo('The first year in the paddock.')) +
    pgCard('', 'cup', 'Where the team finished', ti.length ? '<em>' + p3Pl(ti.length, 'title') + '</em>' : '', W.length ? '<div class="q7ch">' + pgLine(W.map(function (x) { return { v: x.p, c: x.p === 1 ? '#c98a00' : p3Ink(x.t.color), x: 'S' + x.s, b: x.t.short }; }), cw, ch, 10, 11.5, true) + '</div>' : pgNo('No season with an F1 team yet.')) + '</div>';
  var ex = p.exd && p.exd.sh && p.exd.sh.length ? p.exd : null, dr = '';
  if (ex) {
    var H = ex.sh.slice(ph ? -8 : -20), col = function (x) { var a = x.tc || (S.teams.filter(function (y) { return y.short === x.t; })[0] || {}).color; return a ? p3Ink(a) : '#6b7085'; }, dv = ex.uid && pgWho(ex.uid), w = stpWins(ex, dv), old = w > ex.sh.reduce(function (a, x) { return a + (x.w || x.wins || 0); }, 0) || (ex.ti || 0) > ex.sh.filter(function (x) { return x.pos === 1; }).length, sm = [p3Pl(ex.ns || ex.sh.length, 'F1 season'), p3Pl(w, 'win')].concat(ex.ti ? [p3Pl(ex.ti, 'title')] : [], old && ex.sh[0].s === 1 ? ['some before S1'] : []);
    dr = pgCard('flex:.86', 'helm', 'As a driver', sm.map(function (x) { return '<em>' + x + '</em>'; }).join('') + (dv ? '<button class="q7a" ' + pgA(dv) + '>Driver page</button>' : ''), '<p class="q7exs">' + sm.join(', ') + '</p><div class="q7ch" style="margin:0">' + pgLine(H.map(function (x) { return { v: x.pos, c: x.pos === 1 ? '#c98a00' : col(x), x: 'S' + x.s, b: x.t || '' }; }), ph ? 360 : 880, 142, 20, 11.5, true) + '</div>' + (dv && ph ? '<button class="q7bn q" ' + pgA(dv) + '>Driver page</button>' : ''));
  }
  var jobs = pgCard('flex:1', 'team', 'Jobs in F1', J.length ? '<em>' + p3Pl(n, 'season') + '</em>' : '', J.length ? J.slice().reverse().map(function (j) { var x = S.teams[j.t], P = Y.filter(function (y) { return y.t === x && y.s >= j.s && (j.e == null || y.s <= j.e); }).map(function (y) { return y.p; }), b = P.length ? Math.min.apply(null, P) : 0; return '<button class="q7pe" ' + pgT('f1', x) + '><i>' + p3Logo(x, 34) + '</i><span><b>' + esc(p3Short(x)) + '</b><small>' + (j.e == null ? 'Since S' + j.s : j.e === j.s ? 'S' + j.s : 'S' + j.s + ' to S' + j.e) + '</small></span><em>' + (b ? '<small>Best</small>' + p3Ord(b) : '') + '</em></button>'; }).join('') : pgNo('No job in F1 yet.'), 'q7cs q7jb');
  /* the bar: the same job at the team above and below, and the other job at this team */
  var st = t ? teamStandings(S).filter(function (x) { return stpOf(x, r); }) : (leadPool(S)[r] || []).slice().sort(function (a, b) { return b.skill - a.skill; }), i = st.indexOf(t || p), nb = function (x, a, k) { if (!x) return ''; var y = t ? stpOf(x, r) : x; return '<button class="q7nx" ' + stpA(r, y) + ' aria-label="' + esc(y.name) + '">' + (a ? '&#8249;&nbsp; ' : '') + '<u>' + stpLast(y) + '</u><s>' + (a ? 'Prev' : 'Next') + '</s>' + (a ? '' : ' &nbsp;&#8250;') + '</button>'; }, o = r === 'td' ? 'tp' : 'td', z = stpOf(t, o);
  return { tab: 'staff', bar: nb(st[i - 1], 1) + nb(st[i + 1], 0) + (z ? '<button ' + stpA(o, z) + '><u>' + STP_N[o] + '</u><s>' + (o === 'td' ? 'Director' : 'Principal') + '</s></button>' : ''), body: '<div class="q7g q7z1 q7sf">' + hero + '<div class="q7c">' + good + two + dr + '</div><div class="q7c">' + stpDo(S, me, r, p, t) + stpVs(S, me, r, p, t) + jobs + '</div></div>' };
}
(function () {
  if (typeof A === 'undefined') return;
  A['pg-s'] = function (d) { var v = String(d.v), r = v.slice(0, 2), n = v.slice(3); if (stpFind(S, r, n)) pgGo({ k: 's', r: r, n: n }); };
  /* your own director's contract: the Staff page with his panel open */
  A['pg-td'] = function () { P3.st.pg = []; P3.st.tdq = ''; A['p3-go']({ v: 'staff|staff|' }); if (p3qOn() && tdkOpen(S)) { P3.st.sh = 'td'; render(); } };
  var at = function (v) { v = String(v).split(':'); var r = v[0], p = v[1] === 't' ? stpOf(S.teams[+v[2]], r) : (leadPool(S)[r] || []).filter(function (x) { return x.pid === +v[2]; })[0]; return p && stpFind(S, r, p.name) ? r + ':' + p.name : ''; };
  ['pd-staff', 'sprof'].forEach(function (k) { var a0 = A[k]; if (a0) A[k] = function (d) { if (pgOn()) { var v = String(d.v), p = v.split(':'), n = at(k === 'sprof' && p[1] !== 'p' ? p[0] + ':t:' + p[1] : v); if (n) return A['pg-s']({ v: n }); } return a0.apply(this, arguments); }; });
})();
