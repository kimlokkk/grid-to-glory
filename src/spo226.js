'use strict';
/* ===== You pick your sponsors (3.9.0) =====
   Until now a sponsor whose contract ended renewed or left on its own. Now the principal's team gets two or three offers for every
   deal that ends, from the last race until the winter starts, on Team, Money:
     stay  the same sponsor again, exactly as the winter would renew it (only if it wants to stay)
     new   a new sponsor with the same kind of deal (when the old one goes)
     res   SPO.res.pay of that money and a hard goal, plus money for every podium and win (or points finish, for a team without
           podiums). The rate is set so that last season's results would pay SPO.res.bonus of the full deal. Miss the goal: it leaves
     bld   SPO.bld.pay of the money and a goal in the middle; every winter of the deal it builds on one of the weaker buildings, worth
           SPO.bld.back of the money it holds back (10M a level, as FBL). Miss the goal: a fifth less money
     safe  when the buildings are at the top: less money, an easier goal, four years
   Money above the cost cap hardly counts, so the offers differ in kind and not only in size.
   No pick: the winter does what it always did. Other teams: unchanged. Everything comes from hashS, never from the game's dice. */
var SPO = { v: 1, off: false, res: { pay: 0.65, bonus: 0.47, yrs: 2, min: 8, pods: 6 }, bld: { pay: 0.7, yrs: 3, back: 0.9, top: 4.45, cut: 0.8 }, safe: { pay: 0.85, yrs: 4, ease: 2 } };
var SPO_SEC = ['tech', 'industry', 'energy', 'auto', 'telecom'], SPO_GONE = null;
function spoR(v) { return Math.round(v * 10) / 10; }
function spoM(v) { v = spoR(v); return v >= 10 ? p3M(Math.round(v)) : '$' + String(v) + 'M'; }
function spoTeam(S) { return !SPO.off && S && S.mgr && S.mgr.stage === 'tp' && spxOn(S) && S.round >= seasonRounds(S) ? offMyTeam(S) : null; }
/* does this deal end now? 'end' its contract is up, 'left' it walks away over the results */
function spoEnds(S, d, pos) {
  if (!d) return ''; if (d.end <= S.season) return 'end'; if (d.from > S.season) return '';
  if (d.k === 'res') return pos > d.tgt ? 'left' : ''; if (d.k === 'bld') return '';
  return pos - d.tgt >= 3 && hashS(d.n + ':' + S.season) < 0.5 ? 'left' : '';
}
function spoSeason(S, t) {
  var o = { pods: 0, wins: 0, pts: 0 }; p3Races(S).forEach(function (r) { r.c.forEach(function (x) { if (x[1] !== t.id || !x[2]) return; if (x[2] <= 10) o.pts++; if (x[2] <= 3) o.pods++; if (x[2] === 1) o.wins++; }); }); return o;
}
/* the renewal of spxWinter, for one deal */
function spoRenew(S, t, d, met, N) {
  var nd = spxDeal(S, t, [d.n, d.sec, d.tier], d.title ? SPX.title : (d.ref || d.v) / spxTotal(t), !!d.title, 2 + Math.floor(hashS(d.n + N) * 2), N);
  nd.v = spoR(nd.v * (met ? 1.08 : 0.92)); if (d.naming) { nd.naming = d.naming; nd.v = spoR(nd.v * (1 + SPX.naming)); } return nd;
}
/* every deal that ends now with its offers: [{ d, i, why, met, of: [{ k, d }] }] */
function spoSlots(S, t) {
  var p = t && t.spxP; if (!p) return []; var N = S.season + 1, pos = teamStandings(S).indexOf(t) + 1, L = [];
  if (p.title) { var w = spoEnds(S, p.title, pos); if (w) L.push({ d: p.title, i: -1, why: w }); }
  (p.partners || []).forEach(function (d, i) { var w = spoEnds(S, d, pos); if (w) L.push({ d: d, i: i, why: w }); });
  if (!L.length) return L;
  var used = spxUsed(S), sea = spoSeason(S, t), F = t.fac && fac4On(S) ? facParts(t) : null, nb = 0;
  var low = F ? ['wt', 'sim', 'fab'].filter(function (k) { return F[k] < SPO.bld.top; }).sort(function (a, b) { return F[a] - F[b]; }) : [];
  var brand = function (sl, k) {
    var pr = t.prestige || 5, want = sl.i < 0 ? (pr >= 7 ? 1 : pr >= 4 ? 2 : 3) : pr >= 7 ? 2 : 3, best = null, bv = 9;
    SPX_BRANDS.forEach(function (b) { if (used[b[0]]) return; var v = Math.abs(b[2] - want) + (k === 'bld' && SPO_SEC.indexOf(b[1]) < 0 ? 0.6 : 0) + 0.5 * hashS(S.season + ':' + t.id + ':' + k + ':' + b[0]); if (v < bv) { bv = v; best = b; } });
    if (best) used[best[0]] = 1; return best;
  };
  var make = function (sl, k, b, v, tgt, yrs) { return { n: b[0], sec: b[1], tier: b[2], v: spoR(v), end: N + yrs - 1, tgt: clamp(tgt, 1, S.teams.length), from: N, title: sl.i < 0 ? 1 : 0, met: 0, naming: sl.d.naming, k: k, ref: sl.ref }; };
  /* first the sponsor itself, or a new one in its place */
  L.forEach(function (sl) {
    var d = sl.d; sl.of = []; sl.met = pos <= d.tgt;
    if (sl.why === 'end' && (sl.met || hashS(d.n + ':' + S.season + ':r') < 0.55)) sl.of.push({ k: 'stay', d: spoRenew(S, t, d, sl.met, N) });
    else { var b = brand(sl, 'new'); if (b) { var nd = spxDeal(S, t, b, sl.i < 0 ? SPX.title : SPX.parts[sl.i] || SPX.parts[2], sl.i < 0, 2, N); if (d.naming) { nd.naming = d.naming; nd.v = spoR(nd.v * (1 + SPX.naming)); } sl.of.push({ k: 'new', d: nd }); } }
    if (sl.of[0]) { sl.ref = sl.of[0].d.v; sl.tg = sl.of[0].d.tgt; }
  });
  L = L.filter(function (sl) { return sl.of.length; });
  var hard = function (sl) { return clamp(Math.min(sl.tg - 2, pos), 1, 10); };
  L.forEach(function (sl) {
    var b = brand(sl, 'res'); if (!b) return; var pod = sea.pods >= SPO.res.pods, u = pod ? sea.pods + sea.wins : sea.pts + 2 * sea.pods, d = make(sl, 'res', b, sl.ref * SPO.res.pay, hard(sl), SPO.res.yrs);
    d.pay = [pod ? 'pod' : 'pts', Math.max(0.1, spoR(SPO.res.bonus * sl.ref / Math.max(SPO.res.min, u)))]; sl.of.push({ k: 'res', d: d, last: spoR(u * d.pay[1]) });
  });
  L.forEach(function (sl) {
    if (low.length) { var b = brand(sl, 'bld'); if (!b) return; var d = make(sl, 'bld', b, sl.ref * SPO.bld.pay, Math.round((hard(sl) + sl.tg) / 2), SPO.bld.yrs); d.b = low[nb++ % low.length]; d.add = clamp(spoR(sl.ref * (1 - SPO.bld.pay) * SPO.bld.back / 10), 0.3, 1); sl.of.push({ k: 'bld', d: d, lv: F[d.b] }); }
    else { var b2 = brand(sl, 'safe'); if (b2) sl.of.push({ k: 'safe', d: make(sl, 'safe', b2, sl.ref * SPO.safe.pay, sl.tg + SPO.safe.ease, SPO.safe.yrs) }); }
  });
  return L;
}
/* what was signed this season: { name of the old sponsor: the new deal } */
function spoPicks(S, t) { var m = S.mgr && S.mgr.spo; return m && t && m.s === S.season && m.t === t.id && m.p ? m.p : {}; }
function spoOpenN(S, t) { var P = spoPicks(S, t); return spoSlots(S, t).filter(function (x) { return !P[x.d.n]; }); }
function spoSign(S, i, j) {
  var t = spoTeam(S); if (!t) return ''; var sl = spoSlots(S, t)[i], o = sl && sl.of[j]; if (!o) return '';
  if (Object.keys(spoPicks(S, t)).length === 0) S.mgr.spo = { s: S.season, t: t.id, p: {} };
  var P = S.mgr.spo.p, k = sl.d.n; if (P[k] && P[k].n === o.d.n) { delete P[k]; return 'off'; } P[k] = JSON.parse(JSON.stringify(o.d)); return 'on';
}
/* ---------- the winter ---------- */
function spoPre(S) {
  var N = S.season + 1, T = teamStandings(S), o = { gone: {}, fix: [], news: [] };
  var bye = function (t, d) { (o.gone[t.id] = o.gone[t.id] || {})[d.n] = 1; }, hold = function (d, met) { o.fix.push([d, d.tgt, met]); d.tgt = 99; };   /* judged here already: the old rule must not judge it again */
  S.teams.forEach(function (t) {
    var p = t.spxP; if (!p) return; var pos = T.indexOf(t) + 1, P = spoPicks(S, t);
    var one = function (d) {
      if (!d) return d; var nd = P[d.n];
      if (nd) { nd = JSON.parse(JSON.stringify(nd)); if (nd.n !== d.n) bye(t, d); hold(nd, 0); o.news.push([t, nd, d]); return nd; }
      if (!d.k || d.from > S.season) return d;
      if (d.end < N) { if (d.ref) d.v = d.ref; return d; }
      if (pos > d.tgt && d.k === 'res') { spxNews(S, t, d, 'leave'); bye(t, d); return null; }
      if (pos > d.tgt && d.k === 'bld') { d.v = spoR(d.v * SPO.bld.cut); hold(d, 0); o.news.push([t, d, null]); return d; }
      hold(d, pos <= d.tgt ? 1 : 0); return d;
    };
    p.title = one(p.title); p.partners = (p.partners || []).map(one).filter(Boolean);
  });
  return o;
}
function spoPost(S, o) {
  o.fix.forEach(function (x) { x[0].tgt = x[1]; x[0].met = x[2]; });
  o.news.forEach(function (x) {
    var t = x[0], d = x[1], w = x[2], head = !w ? d.n + ' pays ' + t.name + ' less' : w.n === d.n ? d.n + ' stays with ' + t.name : d.n + ' signs with ' + t.name, sub = !w ? 'The team missed the goal in the deal, so the money drops by a fifth.' : 'A deal to S' + d.end + ' worth about $' + Math.round(d.v) + 'M a year. ' + (d.k === 'res' ? 'It pays extra for good results, and it wants P' + d.tgt + '.' : d.k === 'bld' ? 'It also builds the ' + P3_BLD[d.b][1].toLowerCase() + ' every winter.' : 'It wants P' + d.tgt + ' or better.') + (w.n !== d.n ? ' It takes the place of ' + w.n + '.' : '');
    pushNews(S, { k: 'garage', kick: 'SPONSOR', t: t.id, s: S.season + 1, r: 0, head: head, sub: sub });
  });
  if (S.mgr && S.mgr.spo) S.mgr.spo = null;
}
/* the building work: every winter of the deal, after the winter's ageing; a building near the top gives its turn to the weakest one */
function spoBuild(S) {
  if (!spxOn(S)) return;
  S.teams.forEach(function (t) {
    var p = t.fac && fac4On(S) ? facParts(t) : null; if (!p || !t.spxP) return;
    [t.spxP.title].concat(t.spxP.partners || []).forEach(function (d) {
      if (!d || d.k !== 'bld' || d.from > S.season || d.end < S.season || d.did === S.season) return; d.did = S.season;
      var k = p[d.b] < SPO.bld.top ? d.b : ['wt', 'sim', 'fab'].sort(function (a, b) { return p[a] - p[b]; })[0], a = Math.min(d.add, 5 - p[k]); if (a < 0.05) return;
      p[k] += a; t.fac.lvl = (p.wt + p.sim + p.fab) / 3;
      pushNews(S, { k: 'garage', kick: 'FACTORY', t: t.id, s: S.season, r: 0, head: d.n + ' helps ' + t.name + ' build', sub: P3_BLD[k][1] + ' +' + a.toFixed(1) + ', now ' + p[k].toFixed(1) + ' of 5.' });
    });
  });
}
/* race money of a results deal */
function spoRace(S, R) {
  if (!spxOn(S) || !R || !R.cls) return;
  R.cls.forEach(function (x) {
    var d = (x.car || x).d, t = d ? S.teams[d.team] : null, p = t && t.spxP; if (!p || !t.fin || x.dnf || x.pos > 10) return;
    [p.title].concat(p.partners || []).forEach(function (q) { if (!q || !q.pay || q.from > S.season) return; var a = spoPays(q, x.pos); if (!a) return; t.fin.cash += a; t.fin.spxBonus = (t.fin.spxBonus || 0) + a; t.fin.paidSp = (t.fin.paidSp || 0) + a; q.got = spoR((q.got || 0) + a); });
  });
}
function spoPays(q, pos) { return !q.pay ? 0 : q.pay[1] * (q.pay[0] === 'pod' ? (pos === 1 ? 2 : pos <= 3 ? 1 : 0) : pos <= 3 ? 3 : pos <= 10 ? 1 : 0); }
/* ---------- next season's budget, before the winter (the sum of finSeason) ---------- */
function spoFund(S, t) {
  var f = t.fin, pos = teamStandings(S).indexOf(t), P = spoPicks(S, t), nx = drvNext(S, t).map(function (u) { return S.drivers.filter(function (d) { return d.uid === u; })[0]; }).filter(Boolean), sp = spxSum(S, t) + (nx.length === 2 ? nx.reduce(function (a, d) { return a + spxBack(S, d); }, 0) : spxBackSum(S, t)), ob = golOb(S), cash = f.cash;
  if (ob && golObNow(S, t, ob).ok) cash += GOL.cash;   /* the board pays its goal at the end of the season */
  spoSlots(S, t).forEach(function (sl) { sp += (P[sl.d.n] || sl.of[0].d).v - sl.d.v; });
  var pay = leadOn(S, S.season + 1) ? teamPayroll(S, t).st + leadDriverRef(S) : finPayroll(S, t), wb = 0; S.drivers.forEach(function (d) { var c = d.team === t.id ? conOf(S, d) : null; if (c && c.wb && d.wins) wb += d.wins * c.wb; });
  var raw = FIN.prize[pos] + sp - FIN.ops - pay - finAcad(S, t) + clamp(cash, 0, 0.25 * FIN.cap) * 0.7 - Math.max(0, -cash) * 1.25 - (f.debt || 0) - (f.bonus || 0) - wb - (f.paidPz || 0);
  return { raw: raw, fund: finEff(Math.max(finFloor(S, S.season + 1), raw)) };
}
/* ---------- the page ---------- */
function spoOn(S, t) { return P3.st.spov !== 'all' && spoTeam(S) === t && spoSlots(S, t).length > 0; }
function spoHow(d) { return d.k === 'bld' ? ', builds with you' : !d.pay ? '' : ', ' + (d.pay[0] === 'pod' ? spoM(d.pay[1]) + ' a podium' : spoM(d.pay[1]) + ' a points finish'); }
var SPO_K = { stay: 'They stay', 'new': 'A new name', res: 'Paid by results', bld: 'They build with you', safe: 'Long and calm' };
function spoCard(S, t, sl, si, o, j, cap, pick) {
  var d = o.d, ex, note, on = pick && pick.n === d.n, now = Math.round(sl.d.v), v = Math.round(d.v), N = S.season + 1;
  var cols = '<div class="sfpic"><div class="sfcol"><div><b>' + p3M(now) + '</b><i style="height:' + (now / Math.max(now, v) * 76).toFixed(0) + '%"></i>S' + S.season + '</div><div><b>' + p3M(v) + '</b><i style="height:' + (v / Math.max(now, v) * 76).toFixed(0) + '%"></i>S' + N + '</div></div></div>';
  if (o.k === 'stay') { ex = '<small>' + (sl.met ? 'You met their goal' : 'You missed their goal') + '</small><b>' + (v === now ? 'Same money as now' : spoM(Math.abs(v - now)) + (v > now ? ' more' : ' less') + ' than now') + '</b>' + cols; note = d.tgt > teamStandings(S).indexOf(t) + 1 ? 'Easy goal' + (cap && v > now ? ', but the extra money is over your cap.' : ', and the same people as before.') : 'The same people as before.'; }
  else if (o.k === 'new') { ex = '<small>' + esc(sl.d.n) + (sl.why === 'left' ? ' walks away' : ' does not sign again') + '</small><b>The same kind of deal</b>' + cols; note = 'Nothing extra to win, nothing extra to lose.'; }
  else if (o.k === 'res') { var pod = d.pay[0] === 'pod'; ex = '<small>On top, during the season</small><div class="sfpic">' + p3I('podium') + '</div><div class="sfrow"><span><b>+' + spoM(d.pay[1]) + '</b>' + (pod ? 'each podium' : 'each car in the points') + '</span><span><b>+' + spoM(d.pay[1] * (pod ? 2 : 3)) + '</b>' + (pod ? 'each win' : 'each podium') + '</span></div><small>Your S' + S.season + ' results would pay <b>' + spoM(o.last) + '</b></small>'; note = 'Miss the goal and they leave after the season.'; }
  else if (o.k === 'bld') { var B = P3_BLD[d.b], a = Math.min(d.add, 5 - o.lv); ex = '<small>Every winter, ready for round 1</small><b>' + B[1] + ' +' + a.toFixed(1) + '</b><div class="sfpic">' + p3I(B[0]) + '</div><div class="sfbar"><span>Now ' + o.lv.toFixed(1) + ' of 5</span><span>+' + a.toFixed(1) + '</span><u><i style="width:' + (o.lv * 20).toFixed(0) + '%"></i><i style="width:' + (a * 20).toFixed(0) + '%"></i></u></div>'; note = 'Miss the goal and the money drops by a fifth.'; }
  else { ex = '<small>Signed once, then peace</small><b>Four seasons</b><div class="sfpic">' + p3I('shield') + '</div>'; note = 'Less money, but the easiest goal.'; }
  return '<section class="cd sfo k-' + o.k + (on ? ' on' : '') + '"><header><div><small>' + SPO_K[o.k] + '</small><b>' + esc(d.n) + '</b></div><s>' + p3Spon(d.n) + '</s></header><div class="sfm"><strong>' + p3M(v) + '</strong><small>a year</small></div><div class="sfx">' + ex + '</div><div class="sff"><div><small>Wants</small><b>' + (d.tgt === 1 ? 'The title' : 'Top ' + d.tgt) + '</b></div><div><small>Deal to</small><b>S' + d.end + '</b></div></div><p class="sfn">' + note + '</p>' +
    '<button class="sfgo" data-act="spo-sign" data-v="' + si + '|' + j + '" aria-pressed="' + !!on + '">' + (on ? 'Signed' : 'Sign ' + esc(d.n.split(' ')[0])) + '</button></section>';
}
function spoPage(S, t) {
  var L = spoSlots(S, t), P = spoPicks(S, t), i = +P3.st.spoi || 0, nx = -1; L.some(function (x, k) { if (!P[x.d.n]) { nx = k; return true; } return false; }); if (!L[i]) i = Math.max(0, nx);
  var F = spoFund(S, t), cap = F.raw > FIN.cap, sl = L[i], left = L.filter(function (x) { return !P[x.d.n]; }).length, N = S.season + 1, plus = finEff(Math.max(0, F.raw) + 10) - finEff(Math.max(0, F.raw));
  var tabs = L.map(function (x, k) { var q = P[x.d.n]; return '<button class="sftb ' + (k === i ? 'on ' : '') + (q ? 'sg' : '') + '" data-act="spo-slot" data-v="' + k + '" aria-pressed="' + (k === i) + '"><s>' + p3Spon((q || x.d).n) + '</s><span><b>' + esc((q || x.d).n) + '</b><small>' + (q ? 'Signed to S' + q.end : k === i ? 'Pick one offer' : p3Pl(x.of.length, 'offer')) + '</small></span></button>'; }).join('');
  var rows = [t.spxP.title].concat(t.spxP.partners || []).filter(Boolean).map(function (d) { var q = P[d.n], e = L.some(function (x) { return x.d === d; }); return '<p><span>' + esc((q || d).n) + '</span><b>' + (q ? 'S' + q.end : e ? '?' : 'S' + d.end) + '</b></p>'; }).join('');
  return '<div class="sof"><div class="sfl"><section class="cd sfs"><h3>' + (left ? p3Pl(left, 'deal') + ' to sign' : 'All signed') + '<button data-act="p3-set" data-v="spov|all">All money</button></h3><div class="sft n' + L.length + '">' + tabs + '</div><p class="sfn">' + (left ? 'Leave one open and it sorts itself out in the winter.' : 'You can still change your mind until the winter.') + '</p></section>' +
    '<section class="cd sfb"><h3>Budget for S' + N + '</h3><p><b>About ' + p3M(Math.round(F.fund)) + '</b><span>' + p3M(FIN.cap) + ' cap</span></p><u><i style="width:' + clamp(F.fund / FIN.cap * 100, 0, 100).toFixed(0) + '%"></i></u>' + (cap ? '' : '<p class="sfn">A tenth of it can go to staff.</p>') + '<div class="sfw"><span>$10M more a year<b class="' + (plus < 9 ? 'n' : 'y') + '">+' + spoM(plus) + '</b></span><span>$10M in race money<b class="y">+$10M</b></span></div><h3>Your partners</h3><div class="sfw yr">' + rows + '</div></section></div><div class="sfof n' + sl.of.length + '" data-k="spo">' + sl.of.map(function (o, j) { return spoCard(S, t, sl, i, o, j, cap, P[sl.d.n]); }).join('') + '</div></div>';
}
/* the link back from the money page */
function spoLink(S, t) { if (spoTeam(S) !== t) return ''; var n = spoSlots(S, t).length, o = n ? spoOpenN(S, t).length : 0; return n ? '<button data-act="p3-set" data-v="spov|" class="sflk">' + (o ? p3Pl(o, 'deal') + ' to sign' : 'Your new deals') + '</button>' : ''; }
(function () {
  if (typeof spxUsed === 'function') { var u0 = spxUsed; spxUsed = function (S) { var u = u0.apply(this, arguments); if (SPO_GONE) Object.keys(SPO_GONE).forEach(function (id) { u['~' + id] = Object.assign({}, SPO_GONE[id]); }); return u; }; }
  if (typeof spxWinter === 'function') { var w0 = spxWinter; spxWinter = function (S, first) {
    if (first || SPO.off || !S.spx) return w0.apply(this, arguments); var o = null; try { o = spoPre(S); SPO_GONE = o.gone; } catch (e) { p3Fail('sponsors', e); }
    try { return w0.apply(this, arguments); } finally { SPO_GONE = null; if (o) spoPost(S, o); }
  }; }
  if (typeof startNewSeason === 'function') { var s0 = startNewSeason; startNewSeason = function (S) { var r = s0.apply(this, arguments); try { if (r !== false) spoBuild(S); } catch (e) { p3Fail('sponsor building', e); } return r; }; }
  if (typeof finishRace === 'function') { var f0 = finishRace; finishRace = function (S, R) { try { spoRace(S, R); } catch (e) { } return f0.apply(this, arguments); }; }
  /* a goal you chose is not made easier when the new car is slow */
  if (typeof sprReal === 'function') { var r0 = sprReal; sprReal = function (S, t, d) { return d && (d.k === 'res' || d.k === 'bld') ? 1 : r0.apply(this, arguments); }; }
  if (typeof spxPackLine === 'function') { var l0 = spxPackLine; spxPackLine = function (S, t) { var p = t.spxP, x = [p.title].concat(p.partners || []).filter(function (d) { return d && (d.k === 'res' || d.k === 'bld'); }).map(function (d) { return d.n + (d.k === 'res' ? ' pays by results (' + spoHow(d).slice(2) + ', ' + spoM(d.got || 0) + ' paid so far) and leaves if the target is missed' : ' builds the ' + P3_BLD[d.b][1].toLowerCase() + ' every winter (+' + d.add + ' a level) and pays a fifth less if the target is missed'); }); return l0.apply(this, arguments) + (x.length ? '; ' + x.join('; ') : ''); }; }
  if (typeof A !== 'undefined') {
    A['spo-slot'] = function (d) { P3.st.spoi = d.v; render(); };
    A['spo-sign'] = function (d) { var p = String(d.v).split('|'), t = spoTeam(S), r = spoSign(S, +p[0], +p[1]); if (!r) return; save(); if (r === 'on') { var P = spoPicks(S, t), L = spoSlots(S, t), k = -1; L.some(function (x, q) { if (!P[x.d.n]) { k = q; return true; } return false; }); if (k >= 0) P3.st.spoi = k; } render(); var e = document.querySelector('.sfof'); if (e && r === 'on') e.scrollTop = 0; };
    var g0 = A['p3-go']; if (g0) A['p3-go'] = function () { P3.st.spov = ''; P3.st.spoi = ''; return g0.apply(this, arguments); };
  }
})();
