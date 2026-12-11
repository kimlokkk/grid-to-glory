'use strict';
/* 2.32.0 Manager UI pass.
   hub tabs     the manager hub is split into tabs (Home, Office, Drivers, Race, Board) with the header, a status strip and the
                race buttons on every tab, so the screen is no longer one long wall of cards
   status strip target vs now, the owner's patience as a bar, cash, contract, next race
   no money     the office says when there is no money outside the cost cap to send anywhere
   pit wall     a lap bar and the running order (top 10 + your cars) with tyres and gap to the leader
   menu         a manager save shows the team principal, the team's place and the next race (was "Awaiting a seat / reserve")
   news         a race report in a manager career talks about your team's cars, not a stand-in driver */
var UI123 = { tabs: [['home', 'Home'], ['office', 'Office'], ['drivers', 'Drivers'], ['race', 'Race'], ['board', 'Board']] };
var TYCOL = { S: '#e5484d', M: '#f5c518', H: '#d8d8d8', I: '#30a46c', W: '#3e7bfa' };

function uiMgrTabOf(el) {
  var h3 = el.querySelector && el.querySelector('h3'), x = h3 ? h3.textContent.trim().toLowerCase() : '';
  if (el.classList && el.classList.contains('btn')) return 'act';
  if (x === 'manager career') return 'head';
  if (x === 'the office') return 'office';
  if (x === 'drivers') return 'drivers';
  if (x.indexOf('weekend plan') === 0) return 'race';
  if (x.indexOf('board') === 0 || x === 'your record as principal' || x === 'your seasons') return 'board';
  return 'home';
}
function uiMgrStrip() {
  var t = typeof brdTeam === 'function' ? brdTeam(S) : null; if (!t) return '';
  var m = brdState(S), rank = brdRank(S, t), pat = clamp(m.pat, 0, 100), col = pat >= 60 ? 'var(--good,#30a46c)' : pat >= BRD.warn ? '#f5a524' : '#e5484d';
  var n = seasonRounds(S), ci = S.cal && CIRCUITS[S.cal[S.round]], fin = t.fin || {};
  var h = '<div class="card stack" style="gap:8px"><div class="row sp"><b>' + tagT(t) + ' ' + esc(t.name) + '</b><span class="mono dim">' + (S.round < n && ci ? 'Next: ' + esc(ci.name) : 'Season over') + '</span></div>';
  h += '<div class="row sp" style="gap:8px"><span>Target <b class="mono">P' + t.dev.target + '</b> · now <b class="mono" style="color:' + (rank <= t.dev.target ? 'var(--good,#30a46c)' : rank - t.dev.target >= 2 ? '#e5484d' : 'inherit') + '">P' + rank + '</b></span>' + (Number.isFinite(fin.cash) ? '<span class="mono">' + payTxt(fin.cash) + '</span>' : '') + '</div>';
  h += '<div><div class="row sp"><small class="dim">Owner\'s patience</small><small class="mono">' + m.pat + (t.dev.tp && t.dev.tp.con ? ' · contract to S' + t.dev.tp.con.end : '') + '</small></div><div style="height:8px;border-radius:4px;background:rgba(127,127,127,.2);overflow:hidden"><div style="height:100%;width:' + pat + '%;background:' + col + '"></div></div></div>';
  return h + '</div>';
}
function uiMgrTabs(h) {
  if (typeof document === 'undefined' || !S || !S.mgr || !(typeof brdTeam === 'function' && brdTeam(S))) return h;
  var w = document.createElement('div'); w.innerHTML = h;
  var st = w.querySelector('.stack'); if (!st) return h;
  var tab = UI.mgrTab || 'home', parts = { head: [], act: [], home: [], office: [], drivers: [], race: [], board: [] };
  Array.prototype.slice.call(st.children).forEach(function (el) { parts[uiMgrTabOf(el)].push(el.outerHTML); });
  if (!parts[tab].length && tab !== 'home') tab = 'home';
  var bar = '<div class="row" style="flex-wrap:wrap;gap:6px" role="tablist">' + UI123.tabs.filter(function (x) { return x[0] === 'home' || parts[x[0]].length; }).map(function (x) { return '<button class="btn sm ' + (x[0] === tab ? 'pri' : '') + '" role="tab" aria-selected="' + (x[0] === tab) + '" data-act="mgr-tab" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
  var top = h.slice(0, h.indexOf('<div class="stack">'));
  return top + '<div class="stack">' + (tab === 'home' ? parts.head.join('') : '') + uiMgrStrip() + bar + parts.act.join('') + parts[tab].join('') + '</div>';
}
function uiNoMoney(h) {
  var t = typeof offMyTeam === 'function' ? offMyTeam(S) : null, f = t && t.fin; if (!f || typeof FIN === 'undefined' || !Number.isFinite(f.fund)) return h;
  if (f.fund > FIN.cap) return h;
  var note = '<small class="dim" style="display:block;margin:-2px 0 6px">No spare money right now: the budget (' + payTxt(f.fund) + ') is under the cost cap (' + payTxt(FIN.cap) + '), so there is nothing outside the cap to send. Only a cut to the car budget could pay for it.</small>';
  var i = h.indexOf('Winter money outside the cost cap goes to'); if (i < 0) return h;
  var j = h.indexOf('</div>', h.indexOf('data-act="off-inv"', i)); if (j < 0) return h;
  return h.slice(0, j + 6) + note + h.slice(j + 6);
}
/* pit wall: lap bar and running order */
function uiPwOrder(R) {
  var live = R.cars.filter(function (f) { return !f.dnf; }).sort(function (a, b) { return b.s - a.s; }), mine = {}, gap = 0, rows = [];
  pwCars(R).forEach(function (f) { mine[f.di] = 1; });
  live.forEach(function (f, i) { if (i) gap += (f.gA != null && f.gA < 90 ? f.gA : 0); rows.push({ f: f, p: i + 1, g: gap }); });
  var show = rows.filter(function (r) { return r.p <= 10 || mine[r.f.di]; }), last = 0, lap = Math.min(R.L, Math.max.apply(null, R.cars.map(function (f) { return f.lap; })));
  var h = '<div class="card stack" style="gap:6px"><div style="height:6px;border-radius:3px;background:rgba(127,127,127,.2);overflow:hidden"><div style="height:100%;width:' + Math.round(100 * lap / R.L) + '%;background:var(--acc,#f5c518)"></div></div><table class="t"><tbody>';
  show.forEach(function (r) {
    if (r.p - last > 1) h += '<tr><td colspan="4" class="dim" style="text-align:center">···</td></tr>'; last = r.p;
    var f = r.f, c = f.comp || '', t = S.teams[f.d.team];
    h += '<tr' + (mine[f.di] ? ' class="me"' : '') + '><td class="mono dim" style="width:26px">' + r.p + '</td><td>' + (t ? tagT(t) + ' ' : '') + esc(f.d.name.split(' ').slice(-1)[0]) + (f.inPit || f.pitReq ? ' <small class="dim">pit</small>' : '') + '</td><td style="width:22px"><span class="mono" style="display:inline-block;width:18px;height:18px;line-height:18px;border-radius:50%;text-align:center;font-size:11px;border:2px solid ' + (TYCOL[c] || '#888') + '">' + esc(c) + '</span></td><td class="r mono">' + (r.p === 1 ? 'Leader' : '+' + r.g.toFixed(1)) + '</td></tr>';
  });
  var out = R.cars.filter(function (f) { return f.dnf && mine[f.di]; });
  out.forEach(function (f) { h += '<tr class="me"><td class="mono dim">OUT</td><td colspan="3">' + esc(f.d.name) + '</td></tr>'; });
  return h + '</tbody></table></div>';
}
/* menu: a manager save */
function uiMenuMgr(h, sv) {
  if (!sv || !sv.mgr || !(sv.pi < 0)) return h;
  var m = sv.mgr, tid = m.stage === 'tp' && sv.teams ? sv.teams.findIndex(function (t) { return t.dev && t.dev.tp && t.dev.tp.me; }) : -1, t = tid >= 0 ? sv.teams[tid] : null;
  var rk = t ? teamStandings(sv).indexOf(t) + 1 : 0, n = seasonRounds(sv), ci = sv.cal && CIRCUITS[sv.cal[sv.round]];
  var status = !t ? (m.stage === 'gap' ? 'A year away' : 'In the principal pool') : sv.round >= n ? 'Season review' : ci ? ci.name : 'Race weekend';
  h = h.replace(/<span>[^<]*<\/span><\/div><strong>[^<]*<small>(STANDING|NO SEAT)<\/small><\/strong>/, '<span>' + esc(t ? 'Team principal · ' + t.name : 'Team principal') + '</span></div><strong>' + (rk ? 'P' + rk : '—') + '<small>' + (rk ? 'CONSTRUCTORS' : 'NO TEAM') + '</small></strong>');
  h = h.replace(/<small>(CAREER STATUS|NEXT GRAND PRIX|UP NEXT)<\/small><b>[^<]*<\/b><\/div><span>[^<]*<\/span>/, '<small>' + (t && sv.round < n ? 'NEXT GRAND PRIX' : 'CAREER STATUS') + '</small><b>' + esc(status) + '</b></div><span>' + (t ? 'RD ' + Math.min((sv.round || 0) + 1, n) + ' / ' + n : 'MANAGER') + '</span>');
  return h;
}
/* news: in a manager career the race report names your team's cars */
function uiMgrRaceLine(game, n) {
  if (!game || !game.mgr || !(game.pi < 0) || typeof mgrTeam !== 'function') return null;
  var t = mgrTeam(game); if (!t) return '';
  var rec = (game.rr || []).filter(function (x) { return x.s === n.s && x.r === n.r - 1; })[0]; if (!rec) return '';
  var rows = rec.c.filter(function (r) { return r[1] === t.id; }); if (!rows.length) return '';
  return ' ' + t.name + ': ' + rows.map(function (r) { return r[0].split(' ').slice(-1)[0] + ' ' + (r[2] > 0 ? 'P' + r[2] : 'DNF'); }).join(', ') + '.';
}
(function () {
  if (typeof vMgr === 'function') { var v0 = vMgr; vMgr = function () { var h = v0.apply(this, arguments); try { h = uiNoMoney(h); h = uiMgrTabs(h); } catch (e) { } return h; }; }
  if (typeof vPw === 'function') { var p0 = vPw; vPw = function () { var h = p0.apply(this, arguments); try { var R = UI.pwR, i = h.indexOf('</div>', h.indexOf('<div class="card stack">')); if (R && i > 0) h = h.slice(0, i + 6) + uiPwOrder(R) + h.slice(i + 6); } catch (e) { } return h; }; }
  if (typeof vMenu === 'function') { var m0 = vMenu; vMenu = function () { var h = m0.apply(this, arguments); try { h = uiMenuMgr(h, loadSave()); } catch (e) { } return h; }; }
  if (typeof A !== 'undefined') A['mgr-tab'] = function (d) { UI.mgrTab = d.v; render(); try { window.scrollTo(0, 0); } catch (e) { } };
})();
