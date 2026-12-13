'use strict';
/* ===== 2.41.0 (manager step 5): facilities you build yourself =====
   The AI keeps its rule (fac90.js): every winter each part ages, then the team spends up to FAC3.maxShare (40%) of its R&D fund,
   $FAC3.partCost (10M) a level, on the part furthest behind its target. Same numbers for the player's team, but the player decides:
     Winter plan  'auto' (the board builds like any AI team, as before) or 'manual' (no winter spending; the money stays in the
                  R&D fund, which also feeds car development).
     Projects     on any part: small +0.5 level ($5M, 3 races) or big +1 level ($10M, 6 races). One project per part.
                  Ordered before round 1, the work is done over the winter: ready at once, like the AI's winter build.
                  Ordered in the season, the part works FBL.dis (0.25) of a level lower while it is being rebuilt, and the
                  gain lands after the races count down (a project still running at the end of the season lands in the winter).
     Allowance    what the season may spend on facilities: 40% of the R&D fund, the winter auto spending included (as the AI).
                  Money is taken from the fund and the cash when the project starts (the fund also drives the in-season
                  development rate, so a big facility year is a slower car year, exactly as for the AI).
   Ageing is unchanged (fac3Dep), shown as "next winter -x" per part. ===== */
var FBL = { v: 1, dis: 0.25, sz: { s: { add: 0.5, cost: 5, races: 3 }, b: { add: 1, cost: 10, races: 6 } } };
function fblTeam(S) { try { var t = typeof offMyTeam === 'function' ? offMyTeam(S) : null; return t && typeof fac4On === 'function' && fac4On(S) && t.fac ? t : null; } catch (e) { return null; } }
function fblState(S) { var m = S.mgr; if (!m.fbl) m.fbl = { plan: 'auto', q: {}, log: [], team: null, a: null }; return m.fbl; }
/* the season's allowance: 40% of the fund as it stood after the winter's own facility spending, plus that spending */
function fblAllow(S, t) {
  var st = fblState(S), f = t.fin || {}, inv = t.fac && t.fac.inv && t.fac.inv.s === S.season ? t.fac.inv.spend || 0 : 0;
  if (!st.a || st.a.s !== S.season || st.a.t !== t.id) st.a = { s: S.season, t: t.id, cap: Math.round(FAC3.maxShare * Math.max(0, (f.fund || 0) + inv) * 10) / 10, used: inv };
  return st.a;
}
function fblCan(S, t, k, sz) {
  var st = fblState(S), z = FBL.sz[sz], p = facParts(t), a = fblAllow(S, t);
  if (!z || !FACP[k]) return 'No such project';
  if (S.round >= seasonRounds(S)) return 'The season is over';
  if (st.q[k]) return 'Already being built';
  if (p[k] >= 4.95) return 'Already Elite';
  if (a.used + z.cost > a.cap + 1e-6) return 'Over this season\'s allowance';
  return '';
}
function fblStart(S, k, sz) {
  var t = fblTeam(S); if (!t) return false; var why = fblCan(S, t, k, sz); if (why) return false;
  var st = fblState(S), z = FBL.sz[sz], p = facParts(t), a = fblAllow(S, t), f = t.fin, add = Math.min(z.add, 5 - p[k]);
  if (f) { f.fund -= z.cost; f.cash -= z.cost; if (f.bd && f.bd.s === S.season) f.bd.fac = (f.bd.fac || 0) + z.cost; }
  a.used = Math.round((a.used + z.cost) * 10) / 10; st.team = t.id;
  if (S.round === 0) {   /* the winter's work: ready for round 1 */
    p[k] = clamp(p[k] + add, 1, 5); t.fac.lvl = (p.wt + p.sim + p.fab) / 3;
    st.log.push({ s: S.season, r: 0, k: k, sz: sz, done: 1 });
    fblNews(S, t, k, add, true);
  } else {
    var dis = Math.min(FBL.dis, p[k] - 1); p[k] -= dis; t.fac.lvl = (p.wt + p.sim + p.fab) / 3;
    st.q[k] = { sz: sz, add: add, dis: dis, left: z.races, from: S.round, s: S.season };
    st.log.push({ s: S.season, r: S.round, k: k, sz: sz, done: 0 });
  }
  return true;
}
function fblFinish(S, t, k) {
  var st = fblState(S), j = st.q[k]; if (!j) return; var p = facParts(t);
  p[k] = clamp(p[k] + j.dis + j.add, 1, 5); t.fac.lvl = (p.wt + p.sim + p.fab) / 3; delete st.q[k];
  fblNews(S, t, k, j.add, false);
}
function fblNews(S, t, k, add, winter) {
  if (typeof pushNews !== 'function') return;
  pushNews(S, { k: 'garage', kick: 'FACTORY', t: t.id, s: S.season, r: S.round, head: t.name + (winter ? ' finish winter work on the ' : ' open the rebuilt ') + FACP[k][0].toLowerCase(), sub: '+' + add.toFixed(1) + ' level: ' + FACN[clamp(Math.round(facParts(t)[k]) - 1, 0, 4)] + ' now (' + FACP[k][1] + ').' });
}
/* after every race: count the projects down */
function fblRound(S) {
  var st = S.mgr && S.mgr.fbl; if (!st || st.team == null) return; var t = S.teams[st.team]; if (!t || !t.fac) return;
  Object.keys(st.q).forEach(function (k) { var j = st.q[k]; j.left--; if (j.left <= 0) fblFinish(S, t, k); });
}
(function () {
  if (typeof devInSeason === 'function') { var d0 = devInSeason; devInSeason = function (S) { var r = d0.apply(this, arguments); try { fblRound(S); } catch (e) { } return r; }; }
  /* the winter: my team on a manual plan spends nothing by rule; projects still running land after the ageing */
  if (typeof fac4Team === 'function') { var f0 = fac4Team; fac4Team = function (S, t) {
    var st = S.mgr && S.mgr.fbl, mine = st && (st.team === t.id || (fblTeam(S) && fblTeam(S).id === t.id)), manual = mine && st.plan === 'manual', f = t.fin, keep = f ? f.fund : 0;
    if (manual && f) f.fund = 0;
    try { var r = f0.apply(this, arguments); } finally { if (manual && f) f.fund = keep; }
    if (mine && st) { Object.keys(st.q).forEach(function (k) { fblFinish(S, t, k); }); st.a = null; }
    return r;
  }; }
})();
/* ---------- UI: the Staff tab ---------- */
function fblCss() {
  return '<style>.fbl-al{display:flex;align-items:center;gap:10px}.fbl-al .g{flex:1}.fbl-al b{font-size:18px}' +
    '.fbl-pr{display:grid;gap:10px}.fbl-row{display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:10px;border-radius:12px;background:rgba(127,127,127,.07);border-left:4px solid var(--pc)}' +
    '.fbl-row .ic{flex:none;width:34px;height:34px;border-radius:10px;display:grid;place-items:center;background:var(--pc);color:#fff}.fbl-row .ic svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}' +
    '.fbl-row .g{flex:1;min-width:0}.fbl-row .g b{display:block;font-size:15px}.fbl-row .g small{display:block;font-size:12px;opacity:.7}.fbl-btns{display:flex;gap:6px;flex:1 1 100%;padding-left:44px}.fbl-btns .btn{flex:1}.fbl-btns .btn{padding:6px 9px;line-height:1.15;text-align:center}.fbl-btns .btn small{display:block;font-size:10px;opacity:.75;font-weight:600}' +
    '.fbl-crane{display:flex;gap:3px;margin-top:6px}.fbl-crane i{flex:1;height:7px;border-radius:3px;background:rgba(127,127,127,.2)}.fbl-crane i.y{background:var(--pc)}' +
    '.fbl-hat{display:inline-block;font-size:11px;font-weight:700;padding:2px 7px;border-radius:999px;background:rgba(245,165,36,.18);color:var(--mhq-warn,#f5a524);margin-left:6px;vertical-align:1px}</style>';
}
function fblCard(S, t) {
  if (!fblTeam(S) || fblTeam(S) !== t) return '';
  var st = fblState(S), a = fblAllow(S, t), p = facParts(t), over = S.round >= seasonRounds(S), left = Math.max(0, a.cap - a.used);
  var h = fblCss() + '<div class="card stack"><span class="mhq-sec">Build facilities</span>' +
    '<div class="fbl-al"><div class="g"><small class="dim">Facility allowance this season</small>' + mhqBar(a.used, Math.max(a.cap, 1), 'var(--mhq-acc)') + '</div><b class="mono">' + payTxt(left) + '</b></div>' +
    '<p class="mhq-note">Up to ' + Math.round(FAC3.maxShare * 100) + '% of the R&amp;D fund, the same limit as every team. What you spend here is not spent on the car.</p><div class="fbl-pr">';
  ['wt', 'sim', 'fab'].forEach(function (k) {
    var j = st.q[k], dep = fac3Dep(p[k] + (j ? j.dis : 0), false);
    h += '<div class="fbl-row" style="--pc:' + FACC[k] + '"><span class="ic">' + FACI[k] + '</span><div class="g"><b>' + FACP[k][0] + ' <span class="mono dim" style="font-size:13px">' + (p[k] + (j ? j.dis : 0)).toFixed(1) + '/5</span>' + (j ? '<span class="fbl-hat">Building</span>' : '') + '</b>';
    if (j) { var tot = FBL.sz[j.sz].races, done = tot - j.left, cr = ''; for (var i = 0; i < tot; i++) cr += '<i class="' + (i < done ? 'y' : '') + '"></i>'; h += '<small>+' + j.add.toFixed(1) + ' in ' + j.left + ' race' + (j.left === 1 ? '' : 's') + ' · working ' + j.dis.toFixed(2) + ' lower meanwhile</small><div class="fbl-crane">' + cr + '</div></div>'; }
    else {
      h += '<small>' + esc(FACP[k][1]) + ' · ages −' + dep.toFixed(2) + ' next winter</small></div>';
      if (!over) h += '<div class="fbl-btns">' + ['s', 'b'].map(function (sz) { var z = FBL.sz[sz], why = fblCan(S, t, k, sz); return '<button class="btn sm' + (sz === 'b' && !why ? ' pri' : '') + '" data-act="fbl-go" data-k="' + k + '" data-v="' + sz + '"' + (why ? ' disabled title="' + esc(why) + '"' : '') + '>+' + z.add.toFixed(1) + '<small>' + payTxt(z.cost) + ' · ' + (S.round === 0 ? 'winter' : z.races + ' races') + '</small></button>'; }).join('') + '</div>';
    }
    h += '</div>';
  });
  h += '</div><p class="mhq-note">' + (S.round === 0 ? 'Before round 1 the work is done over the winter: ready at once.' : 'In the season a part works ' + FBL.dis + ' of a level lower while it is rebuilt.') + '</p>' +
    '<div class="row sp" style="align-items:center"><span>Winter plan</span><div class="mhq-seg">' + [['auto', 'Board builds'], ['manual', 'I decide']].map(function (x) { return '<button class="btn sm ' + (st.plan === x[0] ? 'pri' : '') + '" data-act="fbl-plan" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div></div>' +
    '<p class="mhq-note">' + (st.plan === 'auto' ? 'Board builds: every winter the board spends on the weakest part, like the AI teams.' : 'I decide: no winter spending; the money stays in the R&amp;D fund until you order work.') + '</p></div>';
  return h;
}
(function () {
  if (typeof mhqStaff === 'function') { var s0 = mhqStaff; mhqStaff = function (S, t) { var h = s0.apply(this, arguments); try { var c = fblCard(S, t); if (c) { h = h.replace(/<div class="mhq-part"><div class="row"><b>(Wind tunnel|Simulator|Factory)<\/b>[\s\S]*?<\/small><\/div>/g, '');   /* the levels now live in the build card */
      var cut = h.indexOf('<div class="card stack"><span class="mhq-sec">Winter money'); h = cut >= 0 ? h.slice(0, cut) + c + h.slice(cut) : h + c; } } catch (e) { } return h; }; }
  if (typeof A === 'undefined') return;
  A['fbl-go'] = function (d) { if (fblStart(S, d.k, d.v)) { save(); render(); } };
  A['fbl-plan'] = function (d) { if (!fblTeam(S) || ['auto', 'manual'].indexOf(d.v) < 0) return; var st = fblState(S); st.plan = d.v; st.team = fblTeam(S).id; save(); render(); };
})();
