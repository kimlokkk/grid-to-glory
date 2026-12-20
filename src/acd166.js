'use strict';
/* ===== 2.70.0: your own academy (manager career, the player's team) =====
   Junior drivers in F2 and F3 already carry an academy (d.acad = an F1 team id), picked at random when they are made
   (mkt12 pickAcad, gen76), and an F1 team ranks its own juniors a little higher in the market (market22). The player could
   not touch any of it. Now the principal runs the team's academy:
   - Sign a junior (F2 or F3, age 22 or less) from the Scouting card or report. Up to ACD.slots at once, ACD.cost a season each,
     paid from the team's cash at signing and again every winter.
   - He says yes when the team appeals to him enough: the same appeal as the driver market (constructors' place, prestige,
     the principal's reputation) plus a home bonus when he shares the principal's flag, against a demand that grows with his
     potential. A junior of another academy also needs a team that appeals more than his own, and costs a release fee.
   - Every winter the team's simulator coaches them: each attribute grows by ACD.grow x simulator level (1-5), never past his
     potential. They reach F1 sooner; the ceiling itself does not move (that stays with yt113/yt154 in F1).
   - Your scouts know your juniors completely (Full file), and a junior of yours adds ACD.loyal to the team's appeal when you
     offer him a race seat.
   - A junior who takes another team's F1 race seat graduates and leaves the academy, with news. ACD.off restores the old rules. */
var ACD = { v: 1, off: false, slots: 6, cost: 1.5, maxAge: 22, grow: 0.15, loyal: 12, home: 8, fee: 2, keys: ['pace', 'cons', 'race', 'wet', 'tyre'] };
function acdTeam(S) { return !ACD.off && S && S.world && typeof drvTeam === 'function' ? drvTeam(S) : null; }
function acdState(S) { var m = S.mgr; if (!m.acd) m.acd = { v: 1, paid: {}, ans: {}, log: [], last: {} }; return m.acd; }
function acdPool(S) { var out = []; ['f2', 'f3'].forEach(function (l) { var v = worldView(S, l); v.drivers.concat(v.reserves).forEach(function (d) { if (d && d.uid && d.uid !== S.playerUid) out.push(d); }); }); worldView(S, 'f1').reserves.forEach(function (d) { if (d && d.uid && d.uid !== S.playerUid) out.push(d); }); return out; }
function acdJuniors(S, t) { t = t || acdTeam(S); if (!t) return []; return acdPool(S).filter(function (d) { return d.acad === t.id; }); }
function acdMine(S, d) { var t = acdTeam(S); return !!(t && d && d.acad === t.id && acdPool(S).indexOf(d) >= 0); }
function acdLeague(S, d) { var w = typeof sctWhere === 'function' ? sctWhere(S, d) : null; return w ? w.l : null; }
function acdCan(S, d) { var l = acdLeague(S, d); return (l === 'f2' || l === 'f3') && d.age <= ACD.maxAge; }
function acdPos(S, d) { var l = acdLeague(S, d); if (!l) return null; var v = worldView(S, l); if (v.drivers.indexOf(d) < 0) return null; var L = v.drivers.slice().sort(function (a, b) { return (b.pts || 0) - (a.pts || 0) || (b.wins || 0) - (a.wins || 0); }); return L.indexOf(d) + 1; }
function acdDemand(S, d) { return Math.max(0, ((d.pot || ovr(d)) - 70) * 2.6) + 6 * hgauss(d.uid + '|acd|' + S.season); }
function acdAppeal(S, t, d) { return drvAppeal(S, t) + drvRepEdge(S) + (S.mgr && d.nat && d.nat === S.mgr.nat ? ACD.home : 0); }
function acdAnswer(S, t, d) {
  if (!acdCan(S, d)) return { yes: false, why: d.age > ACD.maxAge ? 'too old for an academy' : 'not in F2 or F3' };
  if (acdJuniors(S, t).length >= ACD.slots) return { yes: false, why: 'the academy is full (' + ACD.slots + ' places)' };
  var app = acdAppeal(S, t, d), dem = acdDemand(S, d), own = d.acad != null && d.acad !== t.id ? S.teams[d.acad] : null;
  if (own && drvAppeal(S, own) >= app) return { yes: false, why: 'he stays with the ' + own.name + ' academy', app: Math.round(app), dem: Math.round(dem) };
  if (app < dem) return { yes: false, why: 'he hopes a bigger team calls', app: Math.round(app), dem: Math.round(dem) };
  return { yes: true, own: own, app: Math.round(app), dem: Math.round(dem) };
}
function acdPay(S, t, v, why) { if (!t.fin) return; t.fin.cash -= v; t.fin.acdPaid = Math.round(((t.fin.acdPaid || 0) + v) * 10) / 10; }
function acdSign(S, uid) {
  var t = acdTeam(S), d = sctFind(S, uid); if (!t || !d || acdMine(S, d)) return null;
  var st = acdState(S), a = acdAnswer(S, t, d); st.ans[uid] = { s: S.season, yes: a.yes, why: a.why || '' };
  if (!a.yes) return a;
  var fee = a.own ? ACD.fee : 0; acdPay(S, t, ACD.cost + fee); st.paid[uid] = S.season; d.acad = t.id;
  st.log.push({ s: S.season, r: S.round || 0, k: 'in', n: d.name, fee: fee });
  pushNews(S, { k: 'garage', kick: 'ACADEMY', t: t.id, head: d.name + ' joins the ' + t.name + ' academy', sub: (a.own ? 'He leaves the ' + a.own.name + ' academy; a release fee of $' + fee + 'M is paid. ' : '') + 'The ' + (acdLeague(S, d) || '').toUpperCase() + ' driver (' + d.age + ') costs $' + ACD.cost + 'M a season.' });
  return a;
}
function acdDrop(S, uid) {
  var t = acdTeam(S), d = sctFind(S, uid), st; if (!t || !d || d.acad !== t.id) return false;
  d.acad = null; st = acdState(S); delete st.paid[uid]; st.log.push({ s: S.season, r: S.round || 0, k: 'out', n: d.name });
  pushNews(S, { k: 'garage', kick: 'ACADEMY', t: t.id, head: t.name + ' release ' + d.name + ' from the academy', sub: 'The place is free for another junior.' });
  return true;
}
/* the winter: fees, coaching, graduates */
function acdWinter(S) {
  var t = acdTeam(S); if (!t || (S.round || 0) !== 0) return; var st = acdState(S); if (st.w === S.season) return; st.w = S.season;
  var sim = typeof facParts === 'function' ? facParts(t).sim || 3 : 3, g = ACD.grow * sim, rep = [];
  Object.keys(st.last).forEach(function (uid) {   /* last season's juniors who now race in F1 */
    var d = sctFind(S, uid); if (!d) return; var v = worldView(S, 'f1'); if (v.drivers.indexOf(d) < 0) return;
    if (d.team === t.id) pushNews(S, { k: 'garage', kick: 'ACADEMY', t: t.id, s: S.season, r: 0, head: 'Academy graduate ' + d.name + ' races for ' + t.name, sub: 'From your junior programme to your race seat.' });
    else { pushNews(S, { k: 'garage', kick: 'ACADEMY', t: t.id, s: S.season, r: 0, head: d.name + ' graduates to ' + (S.teams[d.team] || {}).name, sub: 'He leaves your academy for an F1 race seat elsewhere.' }); }
    if (d.acad === t.id) d.acad = null;
  });
  st.last = {};
  acdJuniors(S, t).forEach(function (d) {
    if (st.paid[d.uid] !== S.season) { acdPay(S, t, ACD.cost); st.paid[d.uid] = S.season; }
    var before = rating(d);
    if (acdLeague(S, d) !== 'f1') ACD.keys.forEach(function (k) { if (typeof d[k] === 'number') d[k] += g; });
    var cap = d.pot || before; if (rating(d) > cap && rating(d) > before) { var f = Math.max(0, (cap - before) / (rating(d) - before)); ACD.keys.forEach(function (k) { if (typeof d[k] === 'number') d[k] -= g * (1 - f); }); }
    d.acdG = Math.round((rating(d) - before) * 10) / 10; rep.push(d.name.split(' ').pop() + ' +' + d.acdG.toFixed(1));
    st.last[d.uid] = 1;
  });
  if (rep.length) pushNews(S, { k: 'garage', kick: 'ACADEMY', t: t.id, s: S.season, r: 0, head: 'Academy report: ' + rep.length + ' junior' + (rep.length === 1 ? '' : 's') + ' coached', sub: 'Simulator level ' + Math.round(sim) + '. ' + rep.join(' · ') + '. $' + (ACD.cost * rep.length).toFixed(1) + 'M for the season.' });
}
/* the Drivers tab: the academy below Scouting */
function acdCss() {
  return '<style>.acd{display:grid;gap:8px}.acd-top{display:flex;justify-content:space-between;align-items:center;gap:8px;font:700 11px/1.2 var(--body);letter-spacing:.06em;text-transform:uppercase;opacity:.75}.acd-top b{font-family:var(--mono)}' +
    '.acd-r{display:grid;grid-template-columns:40px 1fr auto;gap:10px;align-items:center;padding:10px 12px;border-radius:14px;background:var(--card,#fff);box-shadow:0 1px 0 rgba(0,0,0,.06),0 0 0 1px rgba(127,127,127,.14);cursor:pointer}' +
    '.acd-r .nm b{display:block;font:800 14px/1.15 var(--body)}.acd-r .nm small{display:block;opacity:.7;font-size:11.5px;margin-top:2px}.acd-r .nm em{font-style:normal;font-family:var(--mono);font-weight:800}' +
    '.acd-r .rt{text-align:right}.acd-r .rt b{display:block;font:900 20px/1 var(--mono)}.acd-r .rt small{display:block;font-size:11px;margin-top:3px;color:#b8860b}' +
    '.acd-g{color:#1f9d55}.acd-e{padding:14px;border-radius:14px;border:1px dashed rgba(127,127,127,.35);font-size:13px;line-height:1.45;opacity:.85}' +
    '.sct-acd{display:inline-flex;align-items:center;gap:4px;font:800 10px/1 var(--mono);padding:4px 7px;border-radius:999px;background:rgba(245,197,24,.22);color:inherit}</style>';
}
function acdSection(S, t) {
  var L = acdJuniors(S, t).sort(function (a, b) { return (b.pot || 0) - (a.pot || 0); }), sim = typeof facParts === 'function' ? Math.round(facParts(t).sim || 3) : 3;
  var h = acdCss() + '<div class="hqx-sec">Academy<span class="tab7-seats">' + L.length + '/' + ACD.slots + '</span></div><div class="acd"><div class="acd-top"><span>Juniors <b>' + L.length + '/' + ACD.slots + '</b> · <b>$' + (L.length * ACD.cost).toFixed(1) + 'M</b>/season</span><span>Sim <b>L' + sim + '</b> · +' + (ACD.grow * sim).toFixed(2) + '/winter</span></div>';
  if (!L.length) h += '<div class="acd-e">No juniors yet. In Scouting, open the F2 or F3 filter and tap 🎓 Academy on a driver of ' + ACD.maxAge + ' or younger. Your simulator coaches them every winter, your scouts know them fully, and they lean your way when you offer a race seat.</div>';
  L.forEach(function (d) {
    var l = (acdLeague(S, d) || '').toUpperCase(), p = acdPos(S, d), w = sctWhere(S, d);
    h += '<div class="acd-r" data-act="sct-open" data-v="' + d.uid + '"><span>' + (typeof helmetSVG === 'function' ? helmetSVG(d, 40) : '') + '</span><div class="nm"><b>' + (typeof flagE === 'function' ? flagE(d.nat) + ' ' : '') + esc(d.name) + '</b><small>' + l + (w && w.res ? ' reserve' : p ? ' · P' + p + ' this season' : '') + ' · age ' + d.age + (d.acdG ? ' · <span class="acd-g">+' + d.acdG.toFixed(1) + ' last winter</span>' : '') + '</small></div><div class="rt"><b>' + ovr(d) + '</b><small>' + (typeof sctStarsTxt === 'function' ? sctStarsTxt(potStars(d.pot || ovr(d))) : '') + '</small></div></div>';
  });
  return h + '</div>';
}
(function () {
  if (typeof SCT !== 'undefined' && !SCT.filters.some(function (x) { return x[0] === 'ac'; })) SCT.filters.splice(2, 0, ['ac', 'Academy']);
  if (typeof sctList === 'function') { var l0 = sctList; sctList = function (S, f) { if (f === 'ac') return acdJuniors(S); return l0.apply(this, arguments); }; }
  if (typeof sctBase === 'function') { var b0 = sctBase; sctBase = function (S, d) { try { if (acdMine(S, d)) return 3; } catch (e) { } return b0.apply(this, arguments); }; }
  if (typeof drvAnswer === 'function') { var a0 = drvAnswer; drvAnswer = function (S, t, d, kind) {
    var a = a0.apply(this, arguments);
    try { if (!ACD.off && kind === 'sign' && d && d.acad === t.id && !a.yes && a.app != null && /better team|more money/.test(a.why || '') && a.app + ACD.loyal >= a.dem) { a.yes = true; a.why = null; a.acd = 1; } else if (!ACD.off && d && d.acad === t.id && a.app != null) a.app += ACD.loyal; } catch (e) { }
    return a; }; }
  if (typeof startNewSeason === 'function') { var s0 = startNewSeason; startNewSeason = function (S) { var r = s0.apply(this, arguments); try { if (r !== false && S && S.mgr) acdWinter(S); } catch (e) { } return r; }; }
  if (typeof mhqDrv === 'function') { var d0 = mhqDrv; mhqDrv = function (S, t) { var h = d0.apply(this, arguments); try { if (acdTeam(S) === t) { var cut = h.indexOf('<p class="sct-note">'); cut = cut >= 0 ? h.indexOf('</div>', h.indexOf('</p>', cut)) + 6 : -1; h = cut > 5 ? h.slice(0, cut) + acdSection(S, t) + h.slice(cut) : h + acdSection(S, t); } } catch (e) { } return h; }; }
  if (typeof sctCard === 'function') { var c0 = sctCard; sctCard = function (S, d) { var h = c0.apply(this, arguments); try {
    if (!acdTeam(S)) return h;
    if (acdMine(S, d)) return /<span class="sct-later">/.test(h) ? h.replace(/<span class="sct-later">[^<]*<\/span>/, '<span class="sct-acd">🎓 Your junior</span>') : h.replace('<span class="sct-from">', '<span class="sct-from">🎓 ');
    if (acdCan(S, d)) return h.replace(/<span class="sct-later">[^<]*<\/span>/, '<button class="btn sm" data-act="acd-sign" data-v="' + d.uid + '">🎓 Academy</button>');
  } catch (e) { } return h; }; }
  if (typeof sctReport === 'function') { var r0 = sctReport; sctReport = function (S, d) { var h = r0.apply(this, arguments); try {
    if (!acdTeam(S)) return h; var st = acdState(S), a = st.ans[d.uid], note = '', btn = '';
    if (acdMine(S, d)) { note = 'In your academy since ' + (function () { var x = st.log.filter(function (q) { return q.k === 'in' && q.n === d.name; }).pop(); return x ? 'S' + x.s : 'before you came'; })() + (d.acdG ? '; +' + d.acdG.toFixed(1) + ' from the simulator last winter' : '') + '.'; btn = '<button class="btn" data-act="acd-drop" data-v="' + d.uid + '">🎓 Release</button>'; }
    else if (acdCan(S, d)) { note = d.acad != null ? 'In the ' + (S.teams[d.acad] || {}).name + ' academy: he needs a team that appeals more, and a $' + ACD.fee + 'M release fee.' : 'Free to join an academy.'; if (a && a.s === S.season && !a.yes) note += ' Your offer this season: no, ' + a.why + '.'; btn = '<button class="btn" data-act="acd-sign" data-v="' + d.uid + '|m">🎓 Sign to academy · $' + ACD.cost + 'M</button>'; }
    if (note) h = h.replace('</ul></div>', '<li>🎓 ' + esc(note) + '</li></ul></div>');
    if (btn) h = h.replace('<button class="btn" data-act="mclose">', btn + '<button class="btn" data-act="mclose">');
  } catch (e) { } return h; }; }
  if (typeof A !== 'undefined') {
    A['acd-sign'] = function (x) { var p = String(x.v).split('|'), a = acdSign(S, p[0]); if (!a) return; save(); if (typeof toast === 'function') toast(a.yes ? '🎓 He joins your academy' : '🎓 No: ' + a.why); if (p[1] === 'm' || !a.yes) { var d = sctFind(S, p[0]); if (d) showModal(sctReport(S, d)); } render(); };
    A['acd-drop'] = function (x) { if (!acdDrop(S, String(x.v))) return; save(); var d = sctFind(S, String(x.v)); if (d) showModal(sctReport(S, d)); render(); };
  }
})();
