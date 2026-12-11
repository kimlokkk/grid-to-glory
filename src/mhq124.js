'use strict';
/* ===== 2.34.0 Manager HQ. The manager screen is rebuilt as a team HQ with a bottom bar, like the driver hub:
     HQ       next race, the three numbers that matter (place vs target, owner, cash), your drivers, the car project, inbox
     Car      the four parts against the grid, the current upgrade project and when to bring it, next year's car
     Drivers  your two drivers, then the market
     Staff    you, the technical director, the factory (staff and the three facilities), winter money
     Money    cash, budget against the cost cap, sponsors, the board
   New lever: package timing (auto / early / standard / wait for a big one) and shelving the project for next year, the same
   rules the AI principals use (dev2.js devThreshold, shelve). Only the screens change otherwise; every action is the old one. ===== */
var MHQ = { tabs: [['hq', 'HQ', 'musim'], ['car', 'Car', 'kereta'], ['drv', 'Drivers', 'saya'], ['staff', 'Staff', 'staff'], ['fin', 'Money', 'money']],
  tm: { early: 1.0, std: 1.5, big: 2.0 }, part: { aero: 'Aero', engine: 'Power unit', chassis: 'Chassis', rel: 'Reliability' } };
if (typeof ICO !== 'undefined') {
  ICO.staff = '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M15.5 14.2c3 .2 5.5 2.6 5.5 5.8"/>';
  ICO.money = '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6.5 9.5v5m11-5v5"/>';
}
function mhqOn(S) { return !!(S && typeof offMyTeam === 'function' && offMyTeam(S)); }
function mhqCd(S) { var m = S.mgr; if (!m.cd) m.cd = { tm: 'auto' }; return m.cd; }
function mhqRank(S, t) { return teamStandings(S).indexOf(t) + 1; }
function mhqBar(v, max, col, mark) { var w = clamp(100 * v / max, 0, 100); return '<div class="mhq-bar"><i style="width:' + w + '%;background:' + (col || 'var(--mhq-acc)') + '"></i>' + (mark != null ? '<b style="left:' + clamp(100 * mark / max, 0, 100) + '%"></b>' : '') + '</div>'; }
function mhqCss() {
  return '<style>.mhq{--mhq-acc:#f5c518;--mhq-good:#30a46c;--mhq-bad:#e5484d;--mhq-warn:#f5a524}' +
    '.mhq .mhq-kpis{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.mhq .mhq-kpi{padding:10px;border-radius:12px;background:var(--card,#fff);border:1px solid rgba(127,127,127,.18);min-width:0}' +
    '.mhq .mhq-kpi small{display:block;font-size:11px;opacity:.65;text-transform:uppercase;letter-spacing:.04em}.mhq .mhq-kpi b{display:block;font-size:20px;line-height:1.2;margin-top:2px}.mhq .mhq-kpi span{font-size:12px;opacity:.7}' +
    '.mhq .mhq-bar{position:relative;height:8px;border-radius:4px;background:rgba(127,127,127,.18);overflow:visible;margin-top:6px}.mhq .mhq-bar i{display:block;height:100%;border-radius:4px}.mhq .mhq-bar b{position:absolute;top:-3px;width:2px;height:14px;background:currentColor;opacity:.75}' +
    '.mhq .mhq-sec{font-size:12px;text-transform:uppercase;letter-spacing:.06em;opacity:.6;margin:4px 2px -4px}.mhq .mhq-row{display:flex;align-items:center;gap:10px;padding:10px 0;border-top:1px solid rgba(127,127,127,.14)}.mhq .mhq-row:first-of-type{border-top:0}' +
    '.mhq .mhq-row .g{flex:1;min-width:0}.mhq .mhq-row .g small{display:block;opacity:.65}.mhq .mhq-big{font-size:22px;font-weight:700}.mhq .mhq-seg{display:flex;flex-wrap:wrap;gap:6px}.mhq .mhq-link{cursor:pointer}' +
    '.mhq .mhq-part{padding:10px 0;border-top:1px solid rgba(127,127,127,.14)}.mhq .mhq-part:first-of-type{border-top:0}.mhq .mhq-part .row{justify-content:space-between}' +
    '.mhq .mhq-proj{display:flex;gap:4px;margin-top:8px}.mhq .mhq-proj span{flex:1;font-size:11px;text-align:center;opacity:.6}.mhq .mhq-note{font-size:13px;opacity:.7;margin:0}</style>';
}
function mhqNav(cur) {
  var b = function (x) { return '<button class="' + (cur === x[0] ? 'on' : '') + '" data-act="mhq-tab" data-v="' + x[0] + '">' + ico(x[2]) + '<span>' + x[1] + '</span></button>'; };
  return { side: MHQ.tabs.map(b).join(''), bottom: MHQ.tabs.map(b).join('') };
}
/* ---------- HQ ---------- */
function mhqNext(S, t) {
  var n = seasonRounds(S);
  if (S.round >= n) return '<section class="card stack"><span class="mhq-sec">Season ' + S.season + ' complete</span><h2 style="margin:0">' + esc(t.name) + ' finished P' + mhqRank(S, t) + '</h2><button class="btn pri wide" data-act="mgr-winter">Go to the winter →</button></section>';
  var ci = S.cal[S.round], c = circuitFor(S, ci) || CIRCUITS[ci];
  var ch = '<span class="u85-chips"><span>' + laps2(c) + ' laps</span><span>Rain ' + Math.round(c.rain * 100) + '%</span><span>Overtaking ' + (c.ot >= 0.85 ? 'very hard' : c.ot >= 0.7 ? 'hard' : c.ot >= 0.55 ? 'medium' : 'easy') + '</span></span>';
  return '<section class="u85-next"><div class="u85-next-copy"><span class="u85-eyebrow">Round ' + (S.round + 1) + ' of ' + n + ' · next race</span><h3>' + flagSVG(ci, 26) + esc(c.name) + '</h3><p>' + esc(c.loc) + '</p>' + ch +
    '<div class="u85-next-btns"><button class="btn pri" data-act="pw-go">Race weekend →</button><button class="btn" data-act="mgr-race">Simulate it</button></div></div><span class="u85-next-art">' + circuitSVG(ci, 200, 'currentColor') + '</span></section>';
}
function mhqKpis(S, t) {
  var m = brdState(S), rk = mhqRank(S, t), tg = t.dev.target, pat = clamp(m.pat, 0, 100), fin = t.fin || {};
  var pc = pat >= 60 ? 'var(--mhq-good)' : pat >= BRD.warn ? 'var(--mhq-warn)' : 'var(--mhq-bad)';
  return '<div class="mhq-kpis"><div class="mhq-kpi mhq-link" data-act="mhq-tab" data-v="fin"><small>Constructors</small><b style="color:' + (rk <= tg ? 'var(--mhq-good)' : rk - tg >= 2 ? 'var(--mhq-bad)' : 'inherit') + '">P' + rk + '</b><span>Target P' + tg + '</span></div>' +
    '<div class="mhq-kpi mhq-link" data-act="mhq-tab" data-v="fin"><small>Owner</small><b>' + m.pat + '</b>' + mhqBar(pat, 100, pc) + '</div>' +
    '<div class="mhq-kpi mhq-link" data-act="mhq-tab" data-v="fin"><small>Cash</small><b>' + (Number.isFinite(fin.cash) ? payTxt(fin.cash) : '-') + '</b><span>' + (fin.cash < 0 ? 'In debt' : 'Available') + '</span></div></div>';
}
function mhqMyDrivers(S, t) { var ds = driverStandings(S); return S.drivers.filter(function (d) { return d && d.team === t.id && d !== S.drivers[-1]; }).sort(function (a, b) { return ds.indexOf(a) - ds.indexOf(b); }).slice(0, 2); }
function mhqDrvRows(S, t, more) {
  var ds = driverStandings(S);
  return mhqMyDrivers(S, t).map(function (d) {
    return '<div class="mhq-row"><span class="mhq-big mono" style="width:40px">' + ovr(d) + '</span><div class="g"><b>' + esc(d.name) + '</b><small>' + d.age + ' yrs · P' + (ds.indexOf(d) + 1) + ' in the championship' + (more && d.con ? ' · contract to S' + d.con.end : '') + '</small></div><span class="mono">' + (d.pts || 0) + ' pts</span></div>';
  }).join('');
}
function mhqProjMini(S, t) {
  var d = t.dev, k = d.next, p = d.prog || 0;
  if (d.banked) return '<p class="mhq-note">Project shelved: the work goes to next year\'s car.</p>';
  return '<div class="row sp"><b>' + (MHQ.part[k] || 'New project') + ' package</b><span class="mono dim">' + Math.round(100 * p / MHQ.tm.std) + '%</span></div>' + mhqBar(p, 2.4, null, mhqTh(S, t));
}
function mhqInbox(S) {
  var ns = (S.news || []).slice(-4).reverse();
  if (!ns.length) return '';
  return '<div class="card"><span class="mhq-sec">Inbox</span>' + ns.map(function (n) { var st = typeof newsStory === 'function' ? newsStory(n, S) : null; return st ? '<div class="mhq-row"><div class="g"><b style="font-size:14px">' + esc(st.head || '') + '</b><small>' + esc(st.kick || '') + ' · R' + (n.r || 0) + '</small></div></div>' : ''; }).join('') + '</div>';
}
function mhqTable(S, t) {
  var ts = teamStandings(S), i = ts.indexOf(t), show = ts.filter(function (x, j) { return j < 3 || Math.abs(j - i) <= 1; });
  var last = -1;
  return '<div class="card"><span class="mhq-sec">Constructors</span><table class="t" style="margin-top:8px"><tbody>' + show.map(function (x) { var j = ts.indexOf(x), gap = j - last > 1 ? '<tr><td colspan="3" class="dim" style="text-align:center">···</td></tr>' : ''; last = j; return gap + '<tr' + (x === t ? ' class="me"' : '') + '><td class="mono dim" style="width:28px">' + (j + 1) + '</td><td>' + tagT(x) + ' ' + esc(x.name) + '</td><td class="r mono">' + x.pts + '</td></tr>'; }).join('') + '</tbody></table></div>';
}
function mhqHQ(S, t) {
  var h = mhqNext(S, t) + mhqKpis(S, t);
  h += '<div class="card"><span class="mhq-sec">Your drivers</span>' + mhqDrvRows(S, t) + '</div>';
  h += '<div class="card mhq-link" data-act="mhq-tab" data-v="car"><span class="mhq-sec">Car development</span><div style="margin-top:8px">' + mhqProjMini(S, t) + '</div></div>';
  h += mhqTable(S, t) + mhqInbox(S);
  if (S.round < seasonRounds(S)) h += '<button class="btn wide" data-act="mgr-ff">Simulate to the end of the season</button>';
  return h;
}
/* ---------- Car ---------- */
function mhqTh(S, t) { var c = mhqCd(S); return c.tm !== 'auto' && MHQ.tm[c.tm] ? MHQ.tm[c.tm] : MHQ.tm.std; }
function mhqCar(S, t) {
  var cust = typeof engCustomer === 'function' && engCustomer(t), o = offState(S), cd = mhqCd(S), d = t.dev, p = d.prog || 0;
  var h = '<div class="card"><span class="mhq-sec">The car against the grid</span>';
  PARTS.forEach(function (k) {
    var vals = S.teams.map(function (x) { return x.car[k]; }), best = Math.max.apply(null, vals), rk = 1 + vals.filter(function (v) { return v > t.car[k]; }).length, v = t.car[k];
    h += '<div class="mhq-part"><div class="row"><b>' + MHQ.part[k] + (k === 'engine' && cust ? ' <small class="dim">customer</small>' : '') + '</b><span class="mono">' + Math.round(v) + ' <span class="dim">· #' + rk + '</span></span></div>' + mhqBar(v - 40, 60, rk <= 3 ? 'var(--mhq-good)' : rk >= 8 ? 'var(--mhq-bad)' : null, best - 40) + '</div>';
  });
  h += '<p class="mhq-note" style="margin-top:6px">The line marks the best on the grid.</p></div>';
  /* project */
  h += '<div class="card stack"><span class="mhq-sec">Upgrade project</span>';
  if (d.banked) h += '<p class="mhq-note">Shelved for this season. The work goes into next year\'s car.</p>';
  else {
    var sz = DEV.pkg * Math.max(p, 0.1) / DEV.std, cost = typeof finCostOf === 'function' ? finCostOf(sz, p < 1.2, p >= 2.0) : 0;
    h += '<div class="row sp"><b style="font-size:18px">' + (MHQ.part[d.next] || 'New') + ' package</b><span class="mono">' + Math.round(100 * p / MHQ.tm.std) + '%</span></div>' + mhqBar(p, 2.4, null, mhqTh(S, t)) +
      '<div style="position:relative;height:16px;font-size:11px;opacity:.6">' + [['Early', MHQ.tm.early], ['Standard', MHQ.tm.std], ['Big', MHQ.tm.big]].map(function (x) { return '<span style="position:absolute;left:' + (100 * x[1] / 2.4) + '%;transform:translateX(-50%)">' + x[0] + '</span>'; }).join('') + '</div>' +
      '<p class="mhq-note">Arrives when the bar reaches the line. Early packages fail more often; a big one is worth more and fails less. Now: about ' + payTxt(cost) + '.</p>';
    h += '<small class="dim">Bring it</small><div class="mhq-seg">' + [['auto', 'Auto'], ['early', 'Early'], ['std', 'Standard'], ['big', 'Wait for big']].map(function (x) { return '<button class="btn sm ' + (cd.tm === x[0] ? 'pri' : '') + '" data-act="mhq-tm" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
    h += '<small class="dim">Next project goes to</small><div class="mhq-seg">' + [['auto', 'Auto'], ['td', 'Director\'s call'], ['aero', 'Aero']].concat(cust ? [] : [['engine', 'Power unit']]).concat([['chassis', 'Chassis'], ['rel', 'Reliability']]).map(function (x) { return '<button class="btn sm ' + (o.part === x[0] ? 'pri' : '') + '" data-act="off-part" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
    if (S.round < seasonRounds(S)) h += '<button class="btn sm" data-act="mhq-shelve">' + (UI.mhqSure ? 'Sure? Tap again to shelve' : 'Shelve: put this year\'s work into next year') + '</button>';
  }
  h += '</div>';
  /* next year */
  var r = typeof rshState === 'function' ? rshState(S, t) : null;
  h += '<div class="card stack"><span class="mhq-sec">Next year\'s car</span>' + (r ? '<div class="row sp"><span>Share of the work going to next year</span><b class="mono">' + Math.round(100 * r.sh) + '%</b></div>' + mhqBar(r.sh, 1, '#3e7bfa') : '') +
    '<div class="mhq-seg">' + [['auto', 'Auto'], ['now', 'This year'], ['bal', 'Balanced'], ['next', 'Next year'], ['all', 'All in']].map(function (x) { return '<button class="btn sm ' + (o.rs === x[0] ? 'pri' : '') + '" data-act="off-rs" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' +
    (o.rs === 'all' ? '<p class="mhq-note">All in writes this year off: no more upgrades this season.</p>' : '') + '</div>';
  return h;
}
/* ---------- Drivers ---------- */
function mhqDrv(S, t) {
  var st = drvState(S), N = S.season + 1, ds = driverStandings(S), y = UI.mhqY || 2;
  var ans = function (u) { var a = st.ans[u]; return a ? '<small style="display:block;color:' + (a.yes ? 'var(--mhq-good)' : 'var(--mhq-bad)') + '">' + (a.yes ? 'Agreed: ' + a.y + ' yr, ' + ({ fair: 'fair pay', plus: '+30%', max: '+60%' })[a.lvl] : 'Said no: ' + esc(a.why)) + '</small>' : ''; };
  var h = '<div class="card"><span class="mhq-sec">Your drivers</span>';
  mhqMyDrivers(S, t).forEach(function (d) {
    var last = d.con && d.con.end === S.season, deal = st.deal[d.uid], out = st.out[d.uid];
    h += '<div class="mhq-row" style="flex-wrap:wrap"><span class="mhq-big mono" style="width:40px">' + ovr(d) + '</span><div class="g"><b>' + esc(d.name) + '</b><small>' + d.age + ' yrs · P' + (ds.indexOf(d) + 1) + ' · ' + (d.pts || 0) + ' pts' + (d.con ? ' · to S' + d.con.end + ' · ' + payTxt(d.con.pay) + '/yr' : '') + '</small>' + ans(d.uid) + '</div>' +
      '<div class="mhq-seg" style="width:100%;padding-left:50px">' + (last && !deal && !out ? '<button class="btn sm" data-act="drv-renew" data-v="' + d.uid + '|' + y + '">Renew ' + y + ' yr</button>' : '') + (deal ? '<button class="btn sm pri" data-act="drv-cancel" data-v="' + d.uid + '">Renewed · undo</button>' : '') +
      (out ? '<button class="btn sm pri" data-act="drv-keep" data-v="' + d.uid + '">Released' + (out.fee ? ' (' + payTxt(out.fee) + ')' : '') + ' · undo</button>' : '<button class="btn sm" data-act="drv-out" data-v="' + d.uid + '">' + (last ? 'Let go' : 'Release') + '</button>') + '</div></div>';
  });
  h += '</div>';
  var seats = drvNext(S, t).length, mk = drvMarket(S).slice(0, 10);
  h += '<div class="card stack"><div class="row sp"><span class="mhq-sec" style="margin:0">Driver market</span><span class="mono dim">Seats for S' + N + ': ' + seats + '/2</span></div>' +
    '<div class="row sp" style="flex-wrap:wrap;gap:6px"><div class="mhq-seg"><small class="dim" style="align-self:center">Pay</small>' + [['fair', 'Fair'], ['plus', '+30%'], ['max', '+60%']].map(function (x) { return '<button class="btn sm ' + (st.lvl === x[0] ? 'pri' : '') + '" data-act="drv-lvl" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' +
    '<div class="mhq-seg"><small class="dim" style="align-self:center">Years</small>' + [1, 2, 3].map(function (n) { return '<button class="btn sm ' + (y === n ? 'pri' : '') + '" data-act="mhq-y" data-v="' + n + '">' + n + '</button>'; }).join('') + '</div></div>';
  h += '<div>' + mk.map(function (d) {
    var f = drvFind(S, d.uid), from = f.l === 'f2' ? 'F2' : f.res ? 'Reserve' : S.teams[d.team] ? S.teams[d.team].short : '', deal = st.deal[d.uid];
    return '<div class="mhq-row"><span class="mhq-big mono" style="width:40px">' + ovr(d) + '</span><div class="g"><b>' + esc(d.name) + '</b><small>' + d.age + ' yrs · ' + esc(from) + ' · asks ' + payTxt(drvPay(S, t, d, st.lvl || 'fair')) + '</small>' + ans(d.uid) + '</div>' +
      (deal ? '<button class="btn sm pri" data-act="drv-cancel" data-v="' + d.uid + '">Signed · undo</button>' : '<button class="btn sm" data-act="drv-sign" data-v="' + d.uid + '|' + y + '">Offer</button>') + '</div>';
  }).join('') + '</div><p class="mhq-note">Open seats are filled by your judgement as principal in the winter.</p></div>';
  var w = typeof wkCardHTML === 'function' ? wkCardHTML() : ''; if (w) h += '<details class="card"><summary><b>Weekend plan</b> <span class="dim">practice and qualifying</span></summary>' + w.replace(/^<div class="card stack">/, '<div class="stack" style="margin-top:8px">') + '</details>';
  return h;
}
/* ---------- Staff ---------- */
function mhqStaff(S, t) {
  var me = typeof mgrPerson === 'function' ? mgrPerson(S) : null, tdp = t.dev.tdp, o = offState(S);
  var h = '<div class="card"><span class="mhq-sec">Leadership</span>';
  if (me) h += '<div class="mhq-row"><span class="mhq-big mono" style="width:40px">' + leadR('tp', me) + '</span><div class="g"><b>' + esc(S.mgr.name) + ' <small class="dim">(you)</small></b><small>Team principal' + (t.dev.tp && t.dev.tp.con ? ' · contract to S' + t.dev.tp.con.end : '') + '</small></div></div>';
  if (tdp) h += '<div class="mhq-row"><span class="mhq-big mono" style="width:40px">' + leadR('td', tdp) + '</span><div class="g"><b>' + esc(tdp.name) + '</b><small>Technical director' + (tdp.con ? ' · to S' + tdp.con.end + ' · ' + payTxt(tdp.con.pay) + '/yr' : '') + '</small></div></div>';
  h += '</div>';
  if (tdp) {
    var cands = (leadPool(S).td || []).slice().sort(function (a, b) { return b.skill - a.skill; }).slice(0, 5);
    h += '<div class="card"><span class="mhq-sec">Technical director market</span>' + cands.map(function (q) { var on = o.td && o.td.target === q.name; return '<div class="mhq-row"><span class="mhq-big mono" style="width:40px">' + leadR('td', q) + '</span><div class="g"><b>' + esc(q.name) + '</b><small>' + (q.age ? q.age + ' yrs' : '') + '</small></div><button class="btn sm ' + (on ? 'pri' : '') + '" data-act="off-td" data-v="' + (on ? '' : esc(q.name)) + '">' + (on ? 'Approached' : 'Approach') + '</button></div>'; }).join('') +
      '<p class="mhq-note" style="margin-top:6px">Approaching one replaces ' + esc(tdp.name) + ' in the winter (half of what is left of his contract is paid off). The candidate still picks the best offer.</p></div>';
  }
  var fp = typeof facParts === 'function' ? facParts(t) : null, st = t.dev.staff || 1;
  h += '<div class="card"><span class="mhq-sec">The factory</span><div class="mhq-part"><div class="row"><b>Staff</b><span class="mono">' + Math.round(clamp((st - 0.8) / 0.4 * 100, 0, 100)) + '</span></div>' + mhqBar(st - 0.8, 0.4) + '</div>';
  if (fp) Object.keys(FACP).forEach(function (k) { h += '<div class="mhq-part"><div class="row"><b>' + FACP[k][0] + '</b><span class="mono">' + (Math.round(fp[k] * 10) / 10) + ' / 5</span></div>' + mhqBar(fp[k], 5) + '<small class="dim">' + esc(FACP[k][1]) + '</small></div>'; });
  h += '</div>';
  var f = t.fin, none = f && typeof FIN !== 'undefined' && Number.isFinite(f.fund) && f.fund <= FIN.cap;
  h += '<div class="card stack"><span class="mhq-sec">Winter money (above the cost cap)</span><div class="mhq-seg">' + [['auto', 'Auto'], ['td', 'Director\'s salary'], ['fac', 'Facilities'], ['staff', 'Staff']].map(function (x) { return '<button class="btn sm ' + (o.inv === x[0] ? 'pri' : '') + '" data-act="off-inv" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' +
    (none ? '<p class="mhq-note">No money above the cap right now: the budget (' + payTxt(f.fund) + ') is under the cap (' + payTxt(FIN.cap) + ').</p>' : '') + '</div>';
  return h;
}
/* ---------- Money ---------- */
function mhqFin(S, t) {
  var m = brdState(S), f = t.fin || {}, spon = typeof spxSum === 'function' ? spxSum(S, t) : null, pat = clamp(m.pat, 0, 100), rk = mhqRank(S, t);
  var h = '<div class="mhq-kpis"><div class="mhq-kpi"><small>Cash</small><b>' + (Number.isFinite(f.cash) ? payTxt(f.cash) : '-') + '</b></div><div class="mhq-kpi"><small>Budget</small><b>' + (Number.isFinite(f.fund) ? payTxt(f.fund) : '-') + '</b><span>' + (typeof FIN !== 'undefined' ? 'cap ' + payTxt(FIN.cap) : '') + '</span></div><div class="mhq-kpi"><small>Sponsors</small><b>' + (spon ? payTxt(spon) : '-') + '</b><span>a year</span></div></div>';
  h += '<div class="card stack"><span class="mhq-sec">The board</span><div class="row sp"><span>Target</span><b class="mono">P' + t.dev.target + '</b></div><div class="row sp"><span>Now</span><b class="mono">P' + rk + '</b></div>' +
    '<div><div class="row sp"><span>Owner\'s patience</span><b class="mono">' + m.pat + '/100</b></div>' + mhqBar(pat, 100, pat >= 60 ? 'var(--mhq-good)' : pat >= BRD.warn ? 'var(--mhq-warn)' : 'var(--mhq-bad)', BRD.keep) + '</div>' +
    '<p class="mhq-note">+' + BRD.up + ' a place above target, −' + BRD.down + ' a place below, each winter. Out at 0; the line is what you need (' + BRD.keep + ') to be kept when your contract ends' + (t.dev.tp && t.dev.tp.con ? ' (S' + t.dev.tp.con.end + ')' : '') + '.</p>';
  var b = m.bd;
  if (S.round === 0 && b.s !== S.season) {
    var fund = BRD.harder.fund + (brdBg(S) === 'biz' ? BRD.harder.bizFund : 0);
    h += '<div class="mhq-seg">' + (t.dev.target > 1 ? '<button class="btn sm" data-act="brd-ask" data-v="-1">Promise P' + (t.dev.target - 1) + ' (+' + payTxt(fund) + ' now)</button>' : '') + (t.dev.target < 10 ? '<button class="btn sm" data-act="brd-ask" data-v="1">Ask for P' + (t.dev.target + 1) + ' (−' + payTxt(-BRD.easier.fund) + ', patience ' + BRD.easier.pat + ')</button>' : '') + '</div>';
  } else if (b.s === S.season) h += '<small class="dim">Target agreed with the board for this season.</small>';
  h += '</div>';
  var L = typeof stpLegacy === 'function' ? stpLegacy(S) : null;
  if (L && L.seasons) h += '<div class="card stack"><span class="mhq-sec">Your record as principal</span><p style="margin:0">' + esc(stpLine(L)) + '</p></div>';
  return h;
}
function vMhq() {
  mgrGhost(S);
  var t = offMyTeam(S), tab = UI.mtab || 'hq', n = seasonRounds(S), nav = mhqNav(tab), f = t.fin || {};
  var body = ({ hq: mhqHQ, car: mhqCar, drv: mhqDrv, staff: mhqStaff, fin: mhqFin })[tab] || mhqHQ;
  var meta = 'S' + S.season + ' · ' + (S.round >= n ? 'Season over' : 'R' + (S.round + 1) + '/' + n);
  return mhqCss() + '<div class="hub6 mhq"><aside class="snav"><div class="brand">Grid to <b>Glory</b></div><nav>' + nav.side + '</nav><button class="btn sm" data-act="menu">Main menu</button></aside>' +
    '<main class="hmain"><div class="top htop"><div class="brand" style="font-size:17px">' + tagT(t) + ' ' + esc(t.name) + '</div><div class="meta"><span>' + meta + '</span><button class="btn sm" data-act="menu">Menu</button></div></div><div class="stack">' + body(S, t) + '</div></main>' +
    '<nav class="bnav">' + nav.bottom + '</nav></div>';
}
(function () {
  /* timing lever: the player's call replaces the principal's threshold for his team */
  ['devThresholdLead', 'devThreshold'].forEach(function (fn) {
    if (typeof window[fn] !== 'function') return; var f0 = window[fn];
    window[fn] = function (S, t) { try { if (mhqOn(S) && offMyTeam(S) === t) { var c = mhqCd(S); if (c.tm !== 'auto' && MHQ.tm[c.tm]) return MHQ.tm[c.tm]; } } catch (e) { } return f0.apply(this, arguments); };
  });
  if (typeof A === 'undefined') return;
  A['mhq-tab'] = function (d) { UI.mtab = d.v; UI.mhqSure = false; render(); try { window.scrollTo(0, 0); } catch (e) { } };
  A['mhq-y'] = function (d) { UI.mhqY = +d.v; render(); };
  A['mhq-tm'] = function (d) { if (!mhqOn(S)) return; mhqCd(S).tm = d.v; save(); render(); };
  A['mhq-shelve'] = function () {
    var t = offMyTeam(S); if (!t || t.dev.banked || S.round >= seasonRounds(S)) return;
    if (!UI.mhqSure) { UI.mhqSure = true; render(); return; }
    var d = t.dev; d.bank = (d.bank || 0) + DEV.bankK + (d.prog || 0) * 0.3; d.prog = 0; d.banked = true; UI.mhqSure = false;
    (S.mgr.off.log = S.mgr.off.log || []).push({ s: S.season, r: S.round, k: 'shelve' });
    pushNews(S, { k: 'garage', kick: 'GARAGE', t: t.id, s: S.season, r: S.round, head: t.name + ' stop work on this year\'s car', sub: 'Everything now goes into next season.' });
    save(); render();
  };
  if (typeof render === 'function') { var r0 = render; render = function () { if (S && mhqOn(S) && ['hub', 'wk', 'season', 'review'].indexOf(UI.screen) >= 0) { applyTheme(); $app.innerHTML = '<div class="app">' + vMhq() + '</div>'; return; } return r0.apply(this, arguments); }; }
})();
