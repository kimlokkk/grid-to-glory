'use strict';
/* ===== 3.4 The driver career on a phone: Career (Contract, Money, Trophies) =====
   D3.st: kt = the open tab (co, mo, tr), ko = the offer, kw = the scout, ki = the sponsor offer in a sheet. Signing, sponsors, the agent and the academy
   all run the old actions; this file only draws and asks "are you sure" in its own sheets. */
var D3_AWI = { dotd: 'heart', wdc: 'cup', pole: 'watch', fl: 'bolt', charger: 'up', cons: 'target', rookie: 'star' };
function d3KSet(v) { return 'data-act="d3-go" data-v="kerjaya|kt|' + v + '"'; }
function d3Win(S) { var w = S.market8 && S.market8.window; return w && w.season === S.season && !w.signed ? w : null; }
function d3Rank(l, t) { return p3Ord(cvCarRank(l, t)) + ' fastest car'; }
function d3Cash(n) { return Math.abs(n) < 0.0005 ? '$0' : cvCash(n); }
/* offers only come when the contract runs out: the last season of it, or this winter */
function d3End(S) { return S.season + Math.max(S.contract, 1) - 1; }
function d3When(S) { return d3End(S) > S.season ? 'after season ' + d3End(S) : 'this winter'; }
/* "S14", the first year of the present spell with this team */
function d3Since(S, t) { var s = S.season, L = (S.hist || []).slice().sort(function (a, b) { return b.season - a.season; }); for (var i = 0; i < L.length; i++) { if (L[i].season !== s - 1 || L[i].inactive || L[i].team !== t.short || (L[i].league || 'f1') !== leagueOf(S)) break; s = L[i].season; } return s; }
function d3Last(S) {
  var L = S.wallet.ledger.filter(function (r) { return r.season === S.season && r.round != null && !/^(entry|seat|agent|academy)/.test(r.key || ''); }); if (!L.length) return null;
  var m = Math.max.apply(null, L.map(function (r) { return r.round; })), i = 0, o = 0; L.forEach(function (r) { if (r.round === m) { if (r.amount >= 0) i += r.amount; else o -= r.amount; } }); return { i: i, o: o, net: i - o };
}
/* ---------- contract ---------- */
function d3Con(S, t) {
  var p = me(), c = conOf(S, p), n = S.contract, y = S.season, since = d3Since(S, t), B = [];
  if (n < 1) B = [['S' + (y + 1), 'No seat', 'z']];
  else if (n === 1) B = [['S' + y, S.round >= seasonRounds(S) ? 'Finished' : 'Final year', 'n'], ['S' + (y + 1), 'No deal yet', 'z']];
  else { B = [['S' + y, 'Now', 'n']]; if (n > 2) B.push([n > 3 ? 'S' + (y + 1) + '–' + (y + n - 2) : 'S' + (y + 1), 'Signed', 'd']); B.push(['S' + (y + n - 1), 'Final year', 'd'], ['S' + (y + n), n > 2 ? 'No deal' : 'No deal yet', 'z']); }
  return '<section class="dct"><div class="h"><s>' + p3Logo(t, 48) + '</s><span><b>' + esc(p3Short(t)) + '</b><small>' + (since === y ? 'You joined this season' : 'Your team since season ' + since) + '</small></span><span class="r"><b>' + (n < 1 ? '$0' : d3Cash(c.pay)) + '</b><small>a season</small></span></div><div class="y" style="--n:' + B.length + '">' + B.map(function (x) { return '<div class="' + x[2] + '"><b>' + x[0] + '</b><small>' + x[1] + '</small></div>'; }).join('') + '</div>' +
    (c.wb || c.opt && !c.opt.used ? '<p>' + (c.wb ? 'Win bonus ' + d3Cash(c.wb) + '. ' : '') + (c.opt && !c.opt.used ? c.opt.by === 'driver' ? 'You can add one more year.' : 'The team can add one more year.' : '') + '</p>' : '') + '</section>';
}
function d3Road(S) {
  var l = leagueOf(S), q = S.market8.license, a = S.market8.academy, of = d3AcOf(S), v = clamp(q.points, 0, 40), L = ['f3', 'f2', 'f1'], el = me().age <= MARKET8.academyAge, t = a ? worldView(S, 'f1').teams[a.team] : null;
  return '<section class="drd"><button class="lc" ' + d3Set('sh|lic') + '><span class="st">' + L.map(function (x) { return '<i class="' + (x === l ? 'on' : L.indexOf(x) < L.indexOf(l) ? 'ps' : '') + '">' + x.toUpperCase() + '</i>'; }).join('<u></u>') + '</span><span class="tx"><b>F1 licence</b><em>' + (q.earned ? 'You have it' : v + ' of 40') + '</em></span><span class="br"><i style="width:' + (q.earned ? 100 : v / 40 * 100) + '%"></i></span></button>' +
    (a || of.length || el ? d3Row(t ? p3Logo(t, 34) : p3I('grad'), t ? esc(p3Short(t)) + ' academy' : of.length ? p3Pl(of.length, 'academy offer') : 'Join an F1 academy', t ? 'Pays ' + Math.round(a.support * 100) + '% of your seat, to season ' + a.until : of.length ? 'Help with money and training' : 'It pays part of your seat', d3Set('sh|aca'), '', of.length ? 'hot' : '') : '') + '</section>';
}
function d3AcOf(S) { return S.market8.academyOffers.filter(function (o) { return o.status === 'open' && o.season === S.season; }); }
function d3Scouts(S) {
  var my = myTeam(); return Object.keys(S.market8.scouts).map(function (k) { return S.market8.scouts[k]; }).filter(function (s) { return s.kind === 'seat' && scoutRelevant(S, s) && !(S.contract > 1 && s.league === leagueOf(S) && s.team === my.id); }).map(function (s) { var t = worldView(S, s.league).teams[s.team]; return { s: s, t: t, l: scoutNegotiating(S, s) ? 3 : s.stage || 0, own: s.league === leagueOf(S) && t.id === my.id }; }).sort(function (a, b) { return b.l - a.l || (b.s.score - b.s.threshold) - (a.s.score - a.s.threshold); });
}
function d3Offers(S) { var w = d3Win(S); return w ? w.offers.filter(function (o) { return o.status === 'open'; }) : []; }
function d3Contract(S, t) {
  var l = leagueOf(S), w = d3Win(S), of = d3Offers(S), p = me(), h = d3Con(S, t), mate = mateOf(S, p), dec = '', c = S.career;
  if (l !== 'f1') h += d3Road(S);
  if (w) {
    h += '<section class="dwl of"><h3>Offers for season ' + (S.season + 1) + '<small>Round ' + w.round + ' of 3</small></h3>' + (S.fired ? '<p class="fx">' + (S.fired.term ? 'The team ended your contract.' : 'Your team will not keep you.') + '</p>' : '') + '<div class="l" data-k="d3of">' + (of.length ? of.map(function (o) { var T = worldView(S, o.league).teams[o.team]; return '<button ' + d3Set('ko|' + o.id + '|sh|off') + '><s>' + p3Logo(T, 34) + '</s><span><b>' + esc(p3Short(T)) + '</b><small>' + (o.league !== l ? o.league.toUpperCase() + ', ' : '') + d3Rank(o.league, T) + '</small></span><em class="v"><b>' + d3Cash(o.pay) + '</b><small>' + (o.protected ? 'No deadline' : o.expires <= w.round ? 'Last chance' : 'Until round ' + o.expires) + '</small></em></button>'; }).join('') : '<p class="mt">' + (w.round < 3 ? 'No team has called yet.' : 'No team has a seat for you.') + (w.round < 3 ? ' Wait for the next round.' : ' The market is closed.') + '</p>') + '</div>' +
      (w.round < 3 ? '<button class="qgo dk" ' + (d3Late(S) ? d3Set('sh|wait') : 'data-act="market-next"') + '>Wait for round ' + (w.round + 1) + '</button>' : careerNoSeat(S) ? '<button class="qgo dk" ' + d3Set('sh|cb') + '>Decide what is next</button>' : '') + '</section>';
  } else {
    var L = d3Scouts(S);
    h += '<section class="dwl"><h3>Teams watching you<small>Offers ' + d3When(S) + '</small></h3><div class="l" data-k="d3wl">' + (L.length ? L.map(function (x) { return '<button ' + d3Set('kw|' + x.s.id + '|sh|sct') + '><s>' + p3Logo(x.t, 34) + '</s><span><b>' + esc(p3Short(x.t)) + '</b><small>' + (x.own ? 'Your team, ' : x.s.league !== 'f1' ? x.s.league.toUpperCase() + ', ' : '') + d3Rank(x.s.league, x.t) + '</small></span><em class="p ' + (x.l >= 2 ? 'g' : '') + '">' + (x.l >= 2 ? x.own ? 'Keeps you' : 'Wants you' : 'Watching') + '</em></button>'; }).join('') : '<p class="mt">Nobody yet. Good results put you on their list.</p>') + '</div></section>';
  }
  if (S.round < seasonRounds(S) && p.age >= 35 && mate && mate.age <= 24 && S.career9.mentorSeason !== S.season) dec += d3Row('<i class="hh">' + helmetSVG(mate, 36) + '</i>', 'Teach ' + esc(p3Last(mate)), 'Your team-mate is only ' + mate.age, d3Set('sh|men'), '');
  if (p.age >= AGEING.retirePrompt) dec += d3Row(p3I('rflag'), 'Retire from racing', careerNextYears(S) ? p3Pl(careerNextYears(S), 'more season') + ' possible' : 'This is your last season', d3Set('sh|ret'), '');
  if (dec) h += '<section class="drl">' + dec + '</section>';
  h += '<div class="dt2' + (w || dec ? ' dlw' : '') + '"><button ' + d3KSet('mo') + '><s>' + p3I('coin') + '</s><span><b>' + d3Cash(S.wallet.balance) + '</b><small>Your money</small></span></button><button ' + d3KSet('mo') + '><s>' + p3I('star') + '</s><span><b>' + Math.round(fameOf(S)) + '</b><small>Fame, ' + d3FameT(S).n.toLowerCase() + '</small></span></button></div>';
  if (l === 'f1' && !dec) h += '<button class="dcs" ' + d3KSet('tr') + '>' + [[c.titles || 0, c.titles === 1 ? 'Title' : 'Titles', 'y'], [c.wins || 0, c.wins === 1 ? 'Win' : 'Wins'], [c.pods || 0, 'Podiums'], [c.starts || 0, 'Races']].map(function (x) { return '<span class="' + (x[2] || '') + '"><b>' + x[0] + '</b><small>' + x[1] + '</small></span>'; }).join('') + '</button>';
  return h;
}
/* would waiting lose an offer? */
function d3Late(S) { var w = d3Win(S); return !!w && w.offers.some(function (o) { return o.status === 'open' && !o.protected && o.expires <= w.round; }); }
function d3OffSheet(S, t) {
  var o = d3Offers(S).filter(function (x) { return x.id === D3.st.ko; })[0]; if (!o) return '';
  var T = worldView(S, o.league).teams[o.team], k = o.package, p = me(), cur = conOf(S, p), l = leagueOf(S), rk = cvCarRank(o.league, T), my = cvCarRank(l, t), same = o.league === l && T.id === t.id, terms = conPlayerTerms(S, o), K = [], short = k.own > 0 && k.own > S.wallet.balance, dl = cur ? o.pay - cur.pay : 0;
  K.push(['Salary', d3Cash(o.pay) + ' a season']); if (k.cost) K.push(['You pay', k.own ? d3Cash(k.own) : 'Nothing']); if (cur && !same && o.league === 'f1') K.push(['Against now', Math.abs(dl) < 0.0005 ? 'The same' : (dl > 0 ? '+' : '−') + d3Cash(Math.abs(dl))]);
  K.push(['Their car', o.league === l && !same ? p3Ord(rk) + ', yours is ' + p3Ord(my) : d3Rank(o.league, T)], ['Your job', o.program ? 'Rookie driver' : rk <= 3 ? 'Win races' : rk <= 6 ? 'Score points' : 'Help them grow']);
  if (k.cost) K.push(['The seat costs', d3Cash(k.cost)]); if (k.academy) K.push(['Your academy pays', d3Cash(k.academy)]); if (k.grant) K.push(['The series pays', d3Cash(k.grant)]); if (k.promotion) K.push(['Your title pays', d3Cash(k.promotion)]);
  if (k.release) K.push(['Leaving your academy', d3Cash(k.release)]); if (o.buy) K.push(['They pay to free the seat', d3Cash(o.buy.cost)]);
  K.push(['Deadline', o.protected ? 'None' : 'Round ' + o.expires]);
  return d3Sheet('Contract offer', '<div class="dof" style="--oc:' + p3Ink(T.color) + '"><s>' + p3Logo(T, 52) + '</s><span><b>' + esc(p3Short(T)) + '</b><small>' + o.league.toUpperCase() + (o.renew ? ', a new deal with your team' : o.loan ? ', on loan from your academy' : '') + '</small></span></div>' +
    (terms.length > 1 ? '<h4 class="dh4">How long</h4><div class="qsg">' + terms.map(function (n) { return '<button class="' + (n === o.years ? 'on' : '') + '" aria-pressed="' + (n === o.years) + '" data-act="d3-term" data-v="' + n + '">' + p3Pl(n, 'year') + '</button>'; }).join('') + '</div>' : '') + '<p class="dtx t0">' + (terms.length > 1 ? 'Season ' + (S.season + 1) + (o.years > 1 ? ' to ' + (S.season + o.years) : ' only') + '. ' + (o.years > 1 ? 'Your seat is safe until then.' : 'You are free again next winter.') : 'For season ' + (S.season + 1) + (o.years > 1 ? ' to ' + (S.season + o.years) : ' only') + '.') + '</p>' + d3Kv(K) +
    (o.exit ? '<p class="dtx">Signing this means you leave your academy.</p>' : o.viaAcademy ? '<p class="dtx">Your academy found this seat for you.</p>' : '') +
    (short ? p3qNote('warn', 'You cannot pay this yet', 'You have ' + d3Cash(S.wallet.balance) + '.', 'am') : ''),
    '<button class="qgo"' + (short ? ' disabled' : '') + ' data-act="market-sign" data-v="' + esc(o.id) + '">Sign for ' + p3Pl(o.years, 'year') + '</button>' + (o.protected ? '' : '<button class="qgo off" ' + d3Set('sh|no') + '>Say no</button>'));
}
function d3Ask(title, icon, a, b, yes, act, back) { return d3Sheet(title, p3qNote(icon, a, b, 'am'), '<button class="qgo" ' + act + '>' + yes + '</button><button class="qgo off" ' + (back || 'data-act="d3-qx"') + '>Back</button>'); }
function d3SctSheet(S) {
  var x = d3Scouts(S).filter(function (x) { return x.s.id === D3.st.kw; })[0]; if (!x) return ''; var s = x.s, b = s.blocker || '', gap = s.score - s.threshold;
  b = /buyout/.test(b) ? 'Both seats are taken' : /licence/.test(b) ? 'You need the F1 licence' : /can open/.test(b) ? 'A seat can open' : 'Not known yet';
  return d3Sheet(esc(p3Short(x.t)), p3qNote(x.l >= 2 ? 'ok' : 'eye', x.l >= 2 ? x.own ? 'They want to keep you' : 'They want you' : 'They follow your results', x.l >= 2 ? 'This is not a deal. Offers come ' + d3When(S) + '.' : 'Finish higher to turn this into an offer.', x.l >= 2 ? 'gr' : '') +
    d3Kv([['Their car', d3Rank(s.league, x.t)], ['Next year', b], ['Interest', s.trend > 1 ? 'Growing' : s.trend < -1 ? 'Falling' : 'Steady']]) + '<p class="dtx">' + (gap >= 3 ? 'You are above the level they ask for.' : gap >= 0 ? 'You are just above the level they ask for.' : 'You are ' + Math.ceil(-gap) + ' below the level they ask for. Good results raise it.') + '</p>', s.league === leagueOf(S) ? '<button class="qgo dk" data-act="tprof" data-v="' + x.t.id + '">About the team</button>' : '');
}
function d3LicSheet(S) {
  var q = S.market8.license, l = leagueOf(S), pts = MARKET8.license[l], E = q.entries.filter(function (e) { return e.season >= S.season - 2 && e.points; }), p = me();
  return d3Sheet('F1 licence', p3qNote(q.earned ? 'ok' : 'grad', q.earned ? 'You have it for life' : q.points + ' of 40 points', q.earned ? 'Now you need a seat and age 18.' : 'The last three seasons count.', q.earned ? 'gr' : '') + d3Kv([['Your age', p.age + (p.age >= 18 ? '' : ', F1 needs 18')]].concat(E.map(function (e) { return ['Season ' + e.season + ', ' + e.league.toUpperCase(), '+' + e.points]; }))) +
    '<h4 class="dh4">Points for your place in ' + l.toUpperCase() + '</h4><div class="dlp">' + (pts || []).map(function (v, i) { return '<span><small>' + p3Ord(i + 1) + '</small><b>' + v + '</b></span>'; }).join('') + '</div><p class="dtx">' + (l === 'f3' ? 'Win F3 and your F2 seat is paid for.' : 'With 40 points and age 18, F1 teams can sign you.') + '</p>');
}
function d3AcaSheet(S) {
  var m = S.market8, a = m.academy, of = d3AcOf(S), F = worldView(S, 'f1').teams;
  if (a) { var t = F[a.team]; return d3Sheet(esc(p3Short(t)) + ' academy', p3qNote('grad', 'They pay ' + Math.round(a.support * 100) + '% of your seat', 'You also train a little better.', 'gr') + d3Kv([['Until', 'Season ' + a.until], ['Leaving costs', d3Cash(a.release)]]) + '<p class="dtx">It does not promise an F1 seat. If another F1 team signs you, you go on loan.</p>', '<button class="qgo off" ' + (S.wallet.balance < a.release ? 'disabled' : d3Set('sh|acx')) + '>Leave the academy</button>'); }
  return d3Sheet('F1 academies', '<p class="dtx t0">An academy pays part of your seat and helps you train. Ask a team, or let your results talk.</p>' + of.map(function (o) { var t = F[o.team]; return '<div class="dao"><s>' + p3Logo(t, 40) + '</s><span><b>' + esc(p3Short(t)) + ' wants you</b><small>Pays ' + Math.round(o.support * 100) + '% of your seat, to season ' + o.until + '</small></span><button data-act="d3-acs" data-v="' + esc(o.id) + '">Join</button></div>'; }).join('') +
    F.map(function (t) { var s = m.scouts['academy:' + t.id], r = s && s.requested, d = r ? s.decision : ''; if (of.some(function (o) { return o.team === t.id; })) return ''; return '<div class="dar"><s>' + p3Logo(t, 30) + '</s><span><b>' + esc(p3Short(t)) + '</b><small>' + (d === 'Declined' ? 'They said no for now' : d === 'Monitoring' ? 'They are watching you' : r ? 'They answer after your next race' : s && s.stage ? 'They are watching you' : 'Not asked yet') + '</small></span>' + (r ? '<em>Asked</em>' : '<button class="bt" data-act="academy-interest" data-v="' + t.id + '">Ask</button>') + '</div>'; }).join(''));
}
function d3CbSheet(S) {
  if (!careerCanComeback(S)) return d3Sheet('No seat', p3qNote('rflag', 'No team has a seat for you', S.career9.comeback.used ? 'You already used your year out.' : 'You are at the age limit.', 'am'), '<button class="qgo" ' + d3Set('sh|ret') + '>End your career</button>');
  var f = UI.comebackFocus || 'simulator', v = careerComebackPreview(S, f), up = v.rows.filter(function (r) { return r.after !== r.before; });
  return d3Sheet('One year out', p3qNote('cal', 'You train for a year', 'Then you try the market again. A seat is not promised, and you can do this once.', 'am') + '<h4 class="dh4">Train</h4><div class="qsg">' + [['simulator', 'Speed'], ['racecraft', 'Racecraft'], ['fitness', 'Fitness']].map(function (x) { return '<button class="' + (f === x[0] ? 'on' : '') + '" data-act="comeback-focus" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' +
    d3Kv([['Age', v.ageBefore + ' to ' + v.age], ['Fitness', Math.round(v.fitnessBefore) + ' to ' + Math.round(v.fitness)], ['XP', v.xpBefore + ' to ' + v.xp]].concat(up.map(function (r) { return [ATTRN[r.k], r.before + ' to ' + r.after]; }))), '<button class="qgo" data-act="comeback-go" data-v="' + f + '">Take the year out</button><button class="qgo off" ' + d3Set('sh|ret') + '>End your career</button>');
}
/* ---------- money ---------- */
function d3FameT(S) { var f = fameOf(S), i = 0; CV_FAME.forEach(function (x, j) { if (f >= x[0]) i = j; }); return { i: i, n: CV_FAME[i][1], next: CV_FAME[i + 1] || null }; }
function d3Brand(n) { var h = 0; for (var i = 0; i < n.length; i++) h = (h * 31 + n.charCodeAt(i)) % 360; return '<i class="dbr" style="background:hsl(' + h + ' 62% 38%)">' + esc(n.split(/\s+/).map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase()) + '</i>'; }
function d3Money(S, t) {
  var W = S.wallet, F = d3Last(S), f = fameOf(S), T = d3FameT(S), act = sponActive(S), of = S.sponOffers || [], ag = S.market8.agent === S.season, l = leagueOf(S), pk = S.market8.commitment && S.market8.commitment.package, i;
  var bar = function (a, v, c) { return '<div class="ln">' + a + '<u><i style="width:' + clamp(v / Math.max(F.i, F.o, 0.000001) * 100, 2, 100).toFixed(0) + '%;background:' + c + '"></i></u><em>' + d3Cash(v) + '</em></div>'; };
  var h = '<button class="dmn" ' + d3Set('sh|led') + '><small>Your money</small><b class="n' + (W.balance < 0 ? ' neg' : '') + '">' + d3Cash(W.balance) + '</b>' + (F ? '<span class="q">' + (F.net >= 0 ? '+' : '−') + d3Cash(Math.abs(F.net)) + ' at the last race</span>' + bar('In', F.i, '#36c28a') + bar('Out', F.o, '#ff6b78') : '<span class="q">You are paid after every race</span>') + '</button>';
  h += '<section class="dfm"><div class="f"><s>' + p3I('star') + '</s><span><b>Fame ' + Math.round(f) + ', ' + T.n.toLowerCase() + '</b><u><i style="width:' + clamp(f, 2, 100) + '%"></i></u><small>' + (T.next ? Math.ceil(T.next[0] - f) + ' more for ' + T.next[1].toLowerCase() : 'The highest level') + '</small></span></div><h3>Your sponsors<small>' + (act.length ? d3Cash(sponTotal(S)) + ' a season' : 'More fame brings more') + '</small></h3><div class="l" data-k="d3sp">';
  of.forEach(function (o, i) { h += '<button class="nw" ' + d3Set('ki|' + i + '|sh|spo') + '>' + d3Brand(o.n) + '<span><b>' + esc(o.n) + ' wants you</b><small>' + esc(sponTxt(o)) + '</small></span><em><b>' + d3Cash(o.v) + '</b><small>Tap to answer</small></em></button>'; });
  act.forEach(function (d) { var n = Math.min(sponProg(S, d), d.need.n), ok = n >= d.need.n; h += '<div>' + d3Brand(d.n) + '<span><b>' + esc(d.n) + '</b><small>' + esc(sponTxt(d)) + '</small></span><em><b class="' + (ok ? 'gd' : '') + '">' + (ok ? 'Done' : n + ' of ' + d.need.n) + '</b><small>' + d3Cash(d.v) + ', ' + (d.left > 1 ? p3Pl(d.left, 'year') : 'last year') + '</small></em></div>'; });
  for (i = act.length + of.length; i < SP.max; i++) h += '<div class="mt"><i class="dbr">+</i><span><b>Free place</b><small>New sponsors come in the winter</small></span></div>';
  h += '</div></section><section class="drl">';
  if (typeof spxOn === 'function' && spxOn(S) && act.length) h += d3Row(p3I('shake'), 'Your team earns too', 'It makes teams want you', d3Set('sh|bak'), '+' + d3Cash(spxBack(S, me())));
  if (pk && pk.cost) h += d3Row(p3I('wheel'), 'Your seat is paid', 'Season ' + S.season + ' cost ' + d3Cash(pk.cost), d3Set('sh|seat'), pk.own ? '−' + d3Cash(pk.own) : 'Free');
  h += d3Row(p3I('people'), ag ? 'Your agent is at work' : 'Hire an agent', ag ? 'More teams may call this winter' : d3End(S) > S.season ? 'No use before season ' + d3End(S) : 'More teams may call this winter', d3Set('sh|agt'), ag ? '<i class="gd">Hired</i>' : d3Cash(MARKET8.agentFee));
  return h + '</section>';
}
function d3LedSheet(S) {
  var L = S.wallet.ledger.slice(-40).reverse(), h = '', k = ''; L.forEach(function (r) { var g = 'Season ' + r.season + (r.round != null && /^\d+:/.test(r.key || '') ? ', race ' + (r.round + 1) : ''); if (g !== k) { h += '<h4 class="dh4">' + g + '</h4>'; k = g; } h += '<div class="dlg"><span>' + esc(r.label.replace(/^Personal sponsor: /, '')) + '</span><b class="' + (r.amount < 0 ? 'neg' : 'pos') + '">' + (r.amount < 0 ? '−' : '+') + d3Cash(Math.abs(r.amount)) + '</b></div>'; });
  return d3Sheet('In and out', h || '<p class="dtx t0">Nothing yet. You are paid after every race.</p>');
}
function d3SpoSheet(S) {
  var i = +D3.st.ki || 0, o = (S.sponOffers || [])[i]; if (!o) return ''; var full = sponActive(S).length >= SP.max;
  return d3Sheet(esc(o.n), d3Kv([['Pays you', d3Cash(o.v) + ' a season'], ['For', p3Pl(o.yrs, 'season')], ['They ask', esc(sponTxt(o))]]) + '<p class="dtx">' + (full ? 'All ' + SP.max + ' places are taken.' : 'Miss the target and they may leave early.') + '</p>', '<button class="qgo"' + (full ? ' disabled' : '') + ' data-act="d3-spo" data-v="yes">Sign</button><button class="qgo off" data-act="d3-spo" data-v="no">Say no</button>');
}
/* ---------- trophies ---------- */
function d3HistTeam(S, r) { var l = r.league || (r.jr ? 'f2' : 'f1'), T = null; try { T = worldView(S, l).teams.filter(function (t) { return t.short === r.team; })[0]; } catch (e) { } return T; }
function d3Trophies(S) {
  var c = S.career, H = (S.hist || []).slice().reverse(), A = awCabinet(me().name, false).filter(function (x) { return x.k !== 'wdc'; }), n = A.reduce(function (s, x) { return s + x.s.length; }, 0), p = me(), pos = driverStandings(S).indexOf(p) + 1, jt = c.juniorTitles || 0;
  var h = '<section class="dtr"><s>' + p3I('cup') + '</s><div class="m"><b>' + (c.titles || 0) + '</b><small>F1 ' + (c.titles === 1 ? 'title' : 'titles') + (jt ? ', ' + p3Pl(jt, 'junior title') : '') + '</small></div><div class="cg">' + [[c.wins, 'Wins'], [c.pods, 'Podiums'], [c.poles, 'Poles'], [c.fl, 'Fastest laps'], [c.starts, 'Races'], [c.pts, 'Points']].map(function (x) { return '<span><b>' + (x[0] || 0) + '</b><small>' + x[1] + '</small></span>'; }).join('') + '</div></section>';
  h += '<section class="drl">' + d3Row(p3I('medal'), 'Awards', n ? esc(A.slice().sort(function (x, y) { return y.s.length - x.s.length; })[0].n) + ' and more' : 'Given at the end of each season', d3Set('sh|awd'), n || '') + '</section>';
  var row = function (s, T, r, now, ps, sub) { return '<div class="' + (ps === 1 && !now ? 'ch' : now ? 'cr' : '') + '"><b class="s">S' + s + '</b><s>' + (T ? p3Logo(T, 28) : '<i class="dbr" style="background:' + (/^#[0-9a-f]{3,8}$/i.test(r.tcol || '') ? r.tcol : '#565d78') + '">' + esc(String(r.team || '?').slice(0, 3)) + '</i>') + '</s><span><b>' + esc(T ? p3Short(T) : r.team || 'No team') + '</b><small>' + sub + '</small></span><em>' + (ps ? p3Ord(ps) : r.inactive ? 'Out' : r.reserve ? 'Reserve' : '') + '</em></div>'; };
  h += '<section class="dhs"><h3>Your seasons<small>' + p3Pl(H.length + 1, 'season') + '</small></h3><div class="l" data-k="d3hs">' + (S.hist && S.hist.some(function (r) { return r.season === S.season; }) ? '' : row(S.season, myTeam(), {}, 1, S.round ? pos : 0, (leagueOf(S) === 'f1' ? '' : leagueOf(S).toUpperCase() + ', ') + (S.round ? 'now, ' + p3Pl(p.pts || 0, 'point') : 'just starting'))) +
    H.map(function (r) { var l = (r.league || (r.jr ? 'f2' : 'f1')).toUpperCase(); return row(r.season, d3HistTeam(S, r), r, 0, r.pos, (l === 'F1' ? '' : l + ', ') + p3Pl(r.pts || 0, 'point') + (r.wins ? ', ' + p3Pl(r.wins, 'win') : '')); }).join('') + '</div></section>';
  return h;
}
function d3AwdSheet(S) {
  var A = awCabinet(me().name, false); return d3Sheet('Awards', A.length ? A.map(function (o) { return '<div class="dar"><s>' + p3I(D3_AWI[o.k] || 'medal') + '</s><span><b>' + esc(o.n) + '</b><small>' + (o.s.length > 1 ? 'Seasons ' : 'Season ') + p3JoinY(d3Runs(o.s)) + '</small></span><em class="on">' + o.s.length + '</em></div>'; }).join('') : '<p class="dtx t0">None yet. Awards are given at the end of each season.</p>');
}
/* 10,11,12,14 -> "10 to 12", "14" */
function d3Runs(L) { var o = [], a = null, b = null, f = function () { if (a != null) o.push(a === b ? String(a) : b === a + 1 ? a + ', ' + b : a + ' to ' + b); }; L.slice().sort(function (x, y) { return x - y; }).forEach(function (n) { if (b != null && n === b + 1) b = n; else { f(); a = b = n; } }); f(); return o; }
/* ---------- page ---------- */
function d3Career(S, t) {
  var y = D3.st.kt || 'co', k = D3.st.sh, sh = '', off = d3Set('sh|off'), m = mateOf(S, me());
  if (k === 'off') sh = d3OffSheet(S, t); else if (k === 'sct') sh = d3SctSheet(S); else if (k === 'lic' && leagueOf(S) !== 'f1') sh = d3LicSheet(S); else if (k === 'aca') sh = d3AcaSheet(S); else if (k === 'cb' && careerNoSeat(S)) sh = d3CbSheet(S);
  else if (k === 'led') sh = d3LedSheet(S); else if (k === 'spo') sh = d3SpoSheet(S); else if (k === 'awd') sh = d3AwdSheet(S);
  else if (k === 'no') sh = d3Ask('Say no?', 'warn', 'This offer will not come back', 'Other teams may still call.', 'Say no', 'data-act="d3-no"', off);
  else if (k === 'wait') sh = d3Ask('Wait?', 'warn', 'You lose ' + p3Pl(d3Offers(S).filter(function (o) { return !o.protected && o.expires <= d3Win(S).round; }).length, 'offer'), 'New teams may call, but it is not sure.', 'Wait for the next round', 'data-act="d3-wt"');
  else if (k === 'ret') sh = d3Ask('Retire?', 'rflag', 'Your driving career ends here', 'You cannot undo this.', 'Retire from racing', 'data-act="retire"');
  else if (k === 'acx') sh = d3Ask('Leave the academy?', 'warn', 'You pay ' + d3Cash(S.market8.academy ? S.market8.academy.release : 0), 'They stop paying for your seat.', 'Leave', 'data-act="d3-acl"');
  else if (k === 'men' && m) sh = d3Sheet('Teach ' + esc(p3Last(m)), p3qNote('grad', 'A small boost for your team-mate', 'They grow a little more this winter, and the team gets on better.', 'gr') + '<p class="dtx">You can do this once a season. It costs you nothing.</p>', '<button class="qgo" data-act="d3-men">Teach</button>');
  else if (k === 'agt') { var ag = S.market8.agent === S.season, no = S.wallet.balance < MARKET8.agentFee; sh = d3Sheet('Your agent', p3qNote('people', ag ? 'Your agent works for you this season' : d3End(S) > S.season ? 'Wait until season ' + d3End(S) : 'Helps with teams that are not sure', ag ? 'Teams that are not sure are easier to win over.' : d3End(S) > S.season ? 'You have a contract, so no team can call this winter.' : 'It can turn a near miss into an offer this winter.', ag ? 'gr' : d3End(S) > S.season ? 'am' : '') + d3Kv([['Cost', d3Cash(MARKET8.agentFee) + ' for this season'], ['You have', d3Cash(S.wallet.balance)]]) + '<p class="dtx">An agent cannot make a seat that is not there.</p>', ag ? '' : '<button class="qgo' + (no ? ' off' : '') + '"' + (no ? ' disabled' : '') + ' data-act="market-agent">Hire for ' + d3Cash(MARKET8.agentFee) + '</button>'); }
  else if (k === 'bak') sh = d3Sheet('Your team earns too', p3qNote('shake', '+' + d3Cash(spxBack(S, me())) + ' a season for ' + esc(p3Short(t)), 'Half of what your sponsors pay you.', 'gr') + '<p class="dtx">Your own pay is not cut. Teams that need money want you more.</p>');
  else if (k === 'seat' && S.market8.commitment) { var q = S.market8.commitment.package; sh = d3Sheet('Your seat this season', d3Kv([['The seat costs', d3Cash(q.cost)]].concat(q.academy ? [['Your academy paid', d3Cash(q.academy)]] : [], q.grant ? [['The series paid', d3Cash(q.grant)]] : [], q.promotion ? [['Your title paid', d3Cash(q.promotion)]] : [], [['You paid', q.own ? d3Cash(q.own) : 'Nothing']])) + '<p class="dtx">This was settled when you signed. There is no more to pay.</p>'); }
  return ['<div class="qsg dsg">' + [['co', 'Contract'], ['mo', 'Money'], ['tr', 'Trophies']].map(function (x) { return '<button class="' + (y === x[0] ? 'on' : '') + '" aria-pressed="' + (y === x[0]) + '" ' + d3Set('kt|' + x[0]) + '>' + x[1] + '</button>'; }).join('') + '</div>' + (y === 'mo' ? d3Money(S, t) : y === 'tr' ? d3Trophies(S) : d3Contract(S, t)), sh];
}
D3.ph.kerjaya = { html: d3Career };
(function () {
  if (typeof A === 'undefined') return;
  A['d3-term'] = function (d) { var o = d3Offers(S).filter(function (x) { return x.id === D3.st.ko; })[0]; if (!o || conPlayerTerms(S, o).indexOf(+d.v) < 0) return; o.years = +d.v; save(); render(); };
  A['d3-no'] = function () { D3.st.sh = ''; A['market-reject']({ v: D3.st.ko, ok: 1 }); render(); };
  A['d3-wt'] = function () { D3.st.sh = ''; A['market-next']({ ok: 1 }); if (UI.screen !== 'retire') render(); };
  A['d3-spo'] = function (d) { D3.st.sh = ''; A[d.v === 'yes' ? 'spon-yes' : 'spon-no']({ i: +D3.st.ki || 0 }); render(); };
  A['d3-acs'] = function (d) { D3.st.sh = 'aca'; A['academy-sign']({ v: d.v }); };
  A['d3-acl'] = function () { D3.st.sh = ''; A['academy-leave']({}); render(); };
  A['d3-men'] = function () { D3.st.sh = ''; A.mentor({}); render(); };
})();
