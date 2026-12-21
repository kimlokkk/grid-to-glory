'use strict';
/* ===== 2.80.0 (dcf182.js): the design office asks before it starts, and a works team steers its power unit =====
   1. Confirm  picking a part (or changing focus or rush) opens a sheet first: hours needed, hours kept, when it is out
               of the tunnel and on the car, the gain to expect with its range, the risk and the build cost. Focus and
               rush are set inside the sheet. Confirmed, the design is locked: no switching part, focus or rush until it
               is out of the tunnel. Cancel (asked twice) throws every hour away; the next pick starts from zero.
               The engineers' own pick is never locked: you can take it over (through the same sheet).
   2. PU focus a works team (its manufacturer builds the power unit) sets what the engine division chases:
               Power     the PU develops 25% faster, its reliability drifts down (about -1.5 a season)
               Balanced  as before
               Reliability  the PU develops 30% slower, its reliability climbs (about +3.5 a season)
               The reliability move also shifts the unit's standing for the era (m.rq), so it holds. Customers of your
               manufacturer get the same unit. AI manufacturers stay Balanced.
   3. Labels   a works team no longer reads "Customer power unit" / "Your supplier designs it". */
var DCF = { on: true, pu: { pow: { n: 'Power', k: 1.25, rr: -0.07 }, bal: { n: 'Balanced', k: 1, rr: 0 }, rel: { n: 'Reliability', k: 0.7, rr: 0.14 } }, winRR: 4, z: 1.28 };
function dcfOn(S) { return !!(DCF.on && typeof prtOn === 'function' && prtOn(S)); }
/* your manufacturer, when you are its works team */
function dcfWorks(S, t) {
  t = t || (typeof prtTeam === 'function' ? prtTeam(S) : null);
  if (!S || !S.mgr || !t || !t.eng || !t.eng.works || typeof engOn !== 'function' || !engOn(S) || !S.mfr || !S.mfr.m) return null;
  var m = S.mfr.m[t.eng.sup]; return m && !m.gone ? m : null;
}
function dcfPf(S) { var v = S && S.mgr && S.mgr.puf; return DCF.pu[v] ? v : 'bal'; }
/* what a design would look like: hours, timing, gain and cost (pure) */
function dcfPlan(S, t, d) {
  var st = prtState(S), cur = st.des, part = prtPart(d.p), same = !!(cur && cur.p === d.p);
  var keep = cur ? (same ? cur.done : cur.done * 0.5) : 0, need = prtNeed(S, d), left = Math.max(0, need - keep);
  var rate = prtRate(S, t, st), eta = Math.max(1, Math.ceil(left / Math.max(0.05, rate))), N = seasonRounds(S), out = S.round + eta;
  var e = typeof slgEst === 'function' ? slgEst(S, t, d.p, d.f, d.rush) : null, fx = typeof SLG !== 'undefined' && SLG.focus[d.f] ? SLG.focus[d.f] : { m: 1, sd: 0 };
  var base = e ? e.g / fx.m : 0, lo = base * Math.max(SLG.lo, fx.m - DCF.z * fx.sd), hi = base * Math.min(SLG.hi, fx.m + DCF.z * fx.sd);
  var big = !d.rush && part.h >= 2, sz = e ? DEV.pkg * need / DEV.std * ((PRT.focus[d.f] || PRT.focus.bal).sz || 1) : 0;
  var ex = e ? 2 * prtBuildCost(S, t, { sz: sz, rush: !!d.rush, big: big }, true) : 0;
  return { part: part, cur: cur, same: same, keep: keep, need: need, left: left, rate: rate, out: out, N: N, winter: out >= N, g: e ? e.g : 0, lo: lo, hi: hi, cost: e ? e.cost : 0, ex: ex, det: typeof rd3Now === 'function' && rd3Now(S) };
}
/* 2.79.2-2.79.4 estimated each part tile with the real package code, and three of its side effects stayed in the game:
   your team's know-how (chain104) grew on every view of the Car tab, the package count grew, and a row per tile went
   into the upgrade log. Once, on load: rows of yours without a part (each view logged several at one race) are removed,
   your know-how is brought down to the grid's average where it is above it, and the package count is recounted. */
function dcfVer(v) { var p = String(v || '0').split('.'); return (+p[0] || 0) * 1e6 + (+p[1] || 0) * 1e3 + (+p[2] || 0); }
function dcfRepair(g) {
  if (!g || !g.mgr || g.mgr.dcfFix || g.mode !== 'pro' || !g.teams || !g.drivers) return false;
  var v = dcfVer(g.appVer); g.mgr.dcfFix = 1;
  if (v < dcfVer('2.79.2') || v > dcfVer('2.79.4')) return false;
  var t = null; try { t = typeof offMyTeam === 'function' ? offMyTeam(g) : null; } catch (e) { }
  if (!t || !t.dev) return false;
  var out = { rows: 0, kn: {} };
  [g.upg && g.upg.cur, g.upg && g.upg.prev].forEach(function (u) {
    if (!u || !u.L) return; var by = {};
    u.L.forEach(function (x) { if (x[1] === t.id && !x[5] && String(x[4] || '').indexOf('w') < 0 && x[0] > 0) by[x[0]] = (by[x[0]] || 0) + 1; });
    var n0 = u.L.length; u.L = u.L.filter(function (x) { return !(x[1] === t.id && !x[5] && String(x[4] || '').indexOf('w') < 0 && by[x[0]] > 1); }); out.rows += n0 - u.L.length;
  });
  if (t.dev.kn) Object.keys(t.dev.kn).forEach(function (k) {
    var ai = g.teams.filter(function (x) { return x !== t && x.dev && x.dev.kn && x.dev.kn[k] != null; }).map(function (x) { return x.dev.kn[k]; });
    if (!ai.length) return; var avg = ai.reduce(function (a, b) { return a + b; }, 0) / ai.length;
    if (t.dev.kn[k] > avg) { out.kn[k] = [t.dev.kn[k], +avg.toFixed(4)]; t.dev.kn[k] = +avg.toFixed(4); }
  });
  if (t.dev.np && g.upg && g.upg.cur && t.dev.np.s === g.upg.cur.s) t.dev.np.n = g.upg.cur.L.filter(function (x) { return x[1] === t.id && x[0] > 0 && String(x[4] || '').indexOf('w') < 0; }).length;
  g.mgr.dcfFix = out; return true;
}
function dcfCss() {
  return '<style>' +
    '.dcf h2{margin:0;font:italic 800 22px var(--disp);text-transform:uppercase}.dcf .ey{font:700 10.5px var(--mono);letter-spacing:.08em;color:var(--dim);text-transform:uppercase}' +
    '.dcf-hd{display:flex;gap:12px;align-items:center}.dcf-hd .bd{width:44px;height:44px;border-radius:12px;display:grid;place-items:center;color:#fff;font:800 14px var(--mono);flex:none}' +
    '.dcf-fo{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.dcf-fo button{border:1px solid var(--line);background:var(--panel,#fff);border-radius:12px;padding:9px 6px;cursor:pointer;font:700 12px var(--disp);text-transform:uppercase;color:var(--ink)}.dcf-fo button small{display:block;font:600 10px var(--mono);text-transform:none;color:var(--dim);margin-top:2px}.dcf-fo button.on{background:#0d1120;border-color:#0d1120;color:#ffd24a}.dcf-fo button.on small{color:#cfd6ea}' +
    '.dcf-rs{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:9px 12px;border:1px solid var(--line);border-radius:12px}.dcf-rs b{font:700 13px var(--disp);text-transform:uppercase}.dcf-rs small{display:block;color:var(--dim);font-size:11.5px}' +
    '.dcf-gr{display:grid;grid-template-columns:1fr 1fr;gap:6px}.dcf-gr div{background:var(--panel2,#f3f4f8);border-radius:12px;padding:9px 11px;min-width:0}.dcf-gr small{display:block;font:700 9.5px var(--mono);letter-spacing:.06em;text-transform:uppercase;color:var(--dim)}.dcf-gr b{display:block;font:800 17px var(--mono);margin-top:2px}.dcf-gr span{display:block;font-size:11.5px;color:var(--dim);margin-top:1px}.dcf-gr .w{grid-column:1/-1}.dcf-gr .g b{color:#1f7a4d}' +
    '.dcf-rk{border-left:4px solid #1f7a4d;padding:8px 11px;border-radius:10px;background:var(--panel2,#f3f4f8);font-size:12.5px}.dcf-rk.r{border-color:#e5484d}.dcf-rk b{display:block;font:700 11px var(--mono);text-transform:uppercase;letter-spacing:.05em;margin-bottom:2px}' +
    '.dcf-lknote{font-size:12px;color:var(--dim);margin:0}.dcf-acts{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}.dcf-acts .btn{min-height:44px}' +
    '@media (max-width:380px){.dcf-gr{grid-template-columns:1fr}}' +
    '</style>';
}
function dcfSheet(S) {
  var t = prtTeam(S), d = UI.dcf; if (!t || !d) return '';
  var P = dcfPlan(S, t, d), p = P.part, fx = SLG.focus[d.f] || SLG.focus.bal, cat = typeof PRV !== 'undefined' && PRV.cat[p.k] ? PRV.cat[p.k] : ['#3e7bfa', p.k];
  var h = dcfCss() + '<div class="dcf"><div class="dcf-hd">' + (typeof prvBadge === 'function' ? prvBadge(p) : '') + '<div><div class="ey">' + (P.same ? 'Change the design' : P.cur && P.cur.auto ? 'Take over from the engineers' : 'Start a design') + ' · ' + cat[1] + '</div><h2>' + p.n + '</h2></div></div></div>';
  h += '<div class="dcf-fo" role="group" aria-label="Focus">' + ['safe', 'bal', 'agg'].map(function (k) {
    return '<button class="' + (d.f === k ? 'on' : '') + '" data-act="dcf-f" data-v="' + k + '" aria-pressed="' + (d.f === k) + '">' + PRT.focus[k].n + '<small>' + (k === 'safe' ? 'exact' : k === 'bal' ? 'small spread' : 'big spread') + '</small></button>';
  }).join('') + '</div>';
  h += '<div class="dcf-rs"><span><b>Rush it</b><small>' + Math.round(PRT.rush * 100) + '% of the hours, about 25% less gain</small></span><button class="prt-tg' + (d.rush ? ' on' : '') + '" data-act="dcf-rush" aria-pressed="' + !!d.rush + '" aria-label="Rush it"></button></div>';
  var when = P.winter ? '<b>Winter</b><span>not out before the season ends</span>' : '<b>After R' + P.out + '</b><span>' + (P.out + 1 <= P.N ? 'express on the car for R' + (P.out + 1) + (P.out + 2 <= P.N ? ', build for R' + (P.out + 2) : '') : 'too late to race this season') + '</span>';
  h += '<div class="dcf-gr">' +
    '<div><small>Hours needed</small><b>' + prtH(P.need) + '</b><span>' + (P.keep > 0 ? prtH(P.keep) + ' already in' + (P.same ? '' : ' (half of the ' + prtPart(P.cur.p).n.toLowerCase() + ')') : 'from zero') + '</span></div>' +
    '<div><small>Out of the tunnel</small>' + when + '</div>' +
    '<div class="g"><small>Gain to expect</small><b>≈ +' + P.g.toFixed(1) + '</b><span>' + (fx.sd ? 'most land +' + P.lo.toFixed(1) + ' to +' + P.hi.toFixed(1) : 'exactly what the tunnel says') + '</span></div>' +
    '<div><small>Build · both cars</small><b>' + (t.fin ? payTxt(P.cost) : '—') + '</b><span>' + (t.fin ? 'express ' + payTxt(P.ex) : 'no budget limit') + '</span></div>' +
    '<div class="w"><small>Rate</small><span style="color:inherit">+' + prtH(P.rate) + ' a race at your current research split. ' + (P.left > 0 ? prtH(P.left) + ' to go.' : 'Done after the next race.') + '</span></div></div>';
  h += P.det ? '<div class="dcf-rk"><b>Risk: it cannot fail</b>' + (d.f === 'safe' ? 'Safe gives exactly the tunnel number, every time.' : d.f === 'bal' ? 'The current R&D rules have no failure roll. The gain moves a little around the number above.' : 'No failure roll, but the gain swings: about 1 in 4 Aggressive parts lands below what Balanced would give.') + '</div>'
    : '<div class="dcf-rk r"><b>Risk: it can fail</b>A failed part comes out slower on track. Aggressive and rushed parts fail more often; Safe least.</div>';
  h += '<p class="dcf-lknote">🔒 Once confirmed the design is locked until it is out of the tunnel: no switching part, focus or rush. Cancelling it later loses every hour.</p>';
  h += '<div class="dcf-acts"><button class="btn" data-act="mclose">Back</button><button class="btn pri" data-act="dcf-go">Confirm design</button></div>';
  return h;
}
function dcfOpen(S, d) { UI.dcf = d; showModal(dcfSheet(S)); }
function dcfLocked(S) { var st = prtState(S); return !!(st.des && st.des.lock); }
/* the power unit panel for a works team */
function dcfPuHTML(S, t) {
  var m = dcfWorks(S, t); if (!m) return '';
  var live = mfrLive(S), pf = dcfPf(S), rkP = 1 + live.filter(function (x) { return x.pu > m.pu; }).length, hasR = m.rr != null, rkR = hasR ? 1 + live.filter(function (x) { return x.rr != null && x.rr > m.rr; }).length : 0;
  var cs = typeof mfrCust === 'function' ? mfrCust(S, m) : [];
  var txt = { pow: 'The engine division chases horsepower: the unit develops about 25% faster, its reliability drifts down (about -1.5 a season).', bal: 'The engine division\'s usual split between power and reliability.', rel: 'Fewer failures: reliability climbs about +3.5 a season, the unit develops about 30% slower.' };
  return '<div class="dcf-pu"><div class="h"><b>Power unit · ' + esc(m.name) + ' works</b><span>' + esc(m.name) + '\'s engine division builds it with its own budget. You set its priority.</span></div>' +
    '<div class="nums"><div><small>Power</small><b>' + (typeof eraShow === 'function' ? eraShow(m.pu, 'engine') : m.pu).toFixed(1) + '</b><em>#' + rkP + ' of ' + live.length + '</em></div>' + (hasR ? '<div><small>Reliability</small><b>' + m.rr.toFixed(1) + '</b><em>#' + rkR + ' of ' + live.length + '</em></div>' : '') + '</div>' +
    '<div class="dcf-seg" role="group" aria-label="Power unit priority">' + ['pow', 'bal', 'rel'].map(function (k) { return '<button class="' + (pf === k ? 'on' : '') + '" data-act="dcf-pu" data-v="' + k + '" aria-pressed="' + (pf === k) + '">' + DCF.pu[k].n + '</button>'; }).join('') + '</div>' +
    '<p>' + txt[pf] + (cs.length ? ' ' + cs.map(function (x) { return esc(x.short); }).join(', ') + ' get' + (cs.length === 1 ? 's' : '') + ' the same unit.' : '') + '</p></div>';
}
var dcfPuCss = '<style>.dcf-pu{margin-top:12px;padding:12px;border-radius:14px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12)}.dcf-pu .h b{display:block;font:italic 700 14px var(--disp);text-transform:uppercase;color:#fff}.dcf-pu .h span{display:block;font-size:12px;color:#c3cbe0;margin-top:2px}' +
  '.dcf-pu .nums{display:flex;gap:8px;margin-top:10px}.dcf-pu .nums div{flex:1;background:rgba(0,0,0,.18);border-radius:10px;padding:7px 10px}.dcf-pu .nums small{display:block;font:700 9.5px var(--mono);letter-spacing:.06em;text-transform:uppercase;color:#a9b3cc}.dcf-pu .nums b{font:800 17px var(--mono);color:#fff}.dcf-pu .nums em{font:700 11px var(--mono);font-style:normal;color:#ffd24a;margin-left:6px}' +
  '.dcf-pu .dcf-seg{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:10px}.dcf-pu .dcf-seg button{border:1px solid rgba(255,255,255,.25);background:transparent;color:#dfe5f3;border-radius:999px;padding:8px 6px;min-height:40px;font:700 11px var(--disp);text-transform:uppercase;cursor:pointer}.dcf-pu .dcf-seg button.on{background:#ffd24a;border-color:#ffd24a;color:#0d1120;font-style:italic}' +
  '.dcf-pu p{margin:8px 0 0;font-size:12px;color:#c3cbe0}</style>';
var dcfLkCss = '<style>.dcf-bar{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:12px;padding:9px 12px;border-radius:12px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);font-size:12.5px;color:#dfe5f3}.dcf-bar button{flex:none;border:1px solid #ff7a74;background:transparent;color:#ff9a94;border-radius:999px;padding:7px 12px;min-height:38px;font:700 11px var(--disp);text-transform:uppercase;cursor:pointer}' +
  '.dcf-lk .prv-pt:not(.on),.dcf-lk.prv-fo button:not(.on),.dcf-lk.prv-sw .prt-tg{opacity:.42;filter:grayscale(.6)}.dcf-hint{margin:6px 0 0;font-size:12px;color:var(--dim)}p.prv-lb.prv-lb{display:grid;grid-template-columns:auto 1fr;gap:12px;align-items:baseline;white-space:nowrap;overflow-wrap:normal}p.prv-lb.prv-lb em{text-align:right;white-space:normal;overflow-wrap:anywhere}</style>';
(function () {
  if (typeof A === 'undefined' || typeof prtState !== 'function') return;
  /* --- 1. the sheet before a design starts --- */
  var p0 = A['prt-p'], f0 = A['prt-f'], r0 = A['prt-rush'];
  var lockedToast = function () { if (typeof toast === 'function') toast('🔒 The design is locked until it is out of the tunnel. Cancel it to change it.'); };
  A['prt-p'] = function (d) {
    if (!dcfOn(S)) return p0.apply(this, arguments);
    var t = prtTeam(S), st = prtState(S), part = prtPart(d.v); if (!part || (part.k === 'engine' && prtCust(t)) || t.dev.banked) return;
    if (dcfLocked(S)) { lockedToast(); return; }
    var c = st.des || prtShow(S, t); dcfOpen(S, { p: d.v, f: c.f || 'bal', rush: !!c.rush });
  };
  A['prt-f'] = function (d) {
    if (!dcfOn(S)) return f0.apply(this, arguments);
    if (dcfLocked(S)) { lockedToast(); return; }
    var c = prtState(S).des || prtShow(S, prtTeam(S)); dcfOpen(S, { p: c.p, f: PRT.focus[d.v] ? d.v : 'bal', rush: !!c.rush });
  };
  A['prt-rush'] = function () {
    if (!dcfOn(S)) return r0.apply(this, arguments);
    if (dcfLocked(S)) { lockedToast(); return; }
    var c = prtState(S).des || prtShow(S, prtTeam(S)); dcfOpen(S, { p: c.p, f: c.f || 'bal', rush: !c.rush });
  };
  A['dcf-f'] = function (d) { if (!UI.dcf || !PRT.focus[d.v]) return; UI.dcf.f = d.v; showModal(dcfSheet(S)); };
  A['dcf-rush'] = function () { if (!UI.dcf) return; UI.dcf.rush = !UI.dcf.rush; showModal(dcfSheet(S)); };
  A['dcf-go'] = function () {
    var d = UI.dcf; if (!d || !dcfOn(S) || dcfLocked(S)) { closeModal(); return; }
    var t = prtTeam(S);
    if (prtStart(S, t, d.p, d.f, d.rush)) { var st = prtState(S); st.des.auto = false; st.des.lock = true; st.des.at = S.round; if (typeof toast === 'function') toast('🔒 ' + prtPart(d.p).n + ' design confirmed.'); }
    UI.dcf = null; closeModal(); save(); render();
  };
  A['dcf-cancel'] = function () {
    if (!dcfOn(S) || !dcfLocked(S)) return;
    var des = prtState(S).des, p = prtPart(des.p);
    showModal(dcfCss() + '<div class="dcf"><div class="ey">Wind tunnel</div><h2>Cancel the ' + p.n.toLowerCase() + '?</h2></div><div class="dcf-rk r"><b>' + prtH(des.done) + ' lost</b>Every hour on this design is thrown away. The next design starts from zero (if you pick nothing, the engineers start their own after the next race).</div><div class="dcf-acts"><button class="btn" data-act="mclose">Keep it</button><button class="btn pri" data-act="dcf-cancel-go" style="background:#e5484d;border-color:#e5484d">Cancel design</button></div>');
  };
  A['dcf-cancel-go'] = function () {
    if (!dcfOn(S) || !dcfLocked(S)) { closeModal(); return; }
    var st = prtState(S), p = prtPart(st.des.p); st.des = null;
    if (typeof prtSay === 'function') prtSay(st, S, p.n + ' design cancelled: the hours are lost.');
    closeModal(); save(); render();
  };
  /* --- the card: locked state, the cancel button --- */
  if (typeof prtDesignCard === 'function') {
    var dc0 = prtDesignCard;
    prtDesignCard = function (S, t, st) {
      var h = dc0.apply(this, arguments);
      try {
        if (!dcfOn(S) || h.indexOf('<small>Design office</small>') < 0) return h;
        var works = dcfWorks(S, t);
        if (works) h = h.replace(/Your supplier designs it/g, esc(works.name) + ' engine division builds it');
        var lk = !!(st.des && st.des.lock), cut = '</section><section class="card"><div class="tg-head"><div><small>Design office</small>';
        if (lk) {
          h = h.replace('<div class="prv-chips">', '<div class="prv-chips"><span>🔒 Locked</span>');
          h = h.replace(cut, '<div class="dcf-bar"><span>Confirmed. Locked until it is out of the tunnel.</span><button data-act="dcf-cancel">Cancel design</button></div>' + cut);
          h = h.replace('<div class="prv-parts">', '<div class="prv-parts dcf-lk">').replace('<div class="prv-fo"', '<div class="prv-fo dcf-lk"').replace('<div class="prv-sw">', '<div class="prv-sw dcf-lk">');
          h = h.replace(/<span class="tg-tag">(Switch: keep half|Pick one)<\/span>/, '<span class="tg-tag">🔒 Locked</span>');
        } else {
          h = h.replace('<div class="prv-parts">', '<p class="dcf-hint">Tap a part to see the hours, the gain and the cost before you commit.</p><div class="prv-parts">');
        }
        return dcfLkCss + h;
      } catch (e) { return h; }
    };
  }
  /* --- 2 + 3. the power unit: label and priority for a works team --- */
  if (typeof prtCarsCard === 'function') {
    var cc0 = prtCarsCard;
    prtCarsCard = function (S, t, st) {
      var h = cc0.apply(this, arguments);
      try {
        if (!dcfOn(S) || !dcfWorks(S, t)) return h;
        h = h.replace(/<small>PU\*<\/small>/g, '<small>PU</small>').replace(/<div class="sub" style="margin-top:10px">\*Customer power unit: your supplier develops it\.<\/div>/, '').replace(/ \*Customer power unit\./, '');
        var k = h.lastIndexOf('</section>');
        return dcfPuCss + (k >= 0 ? h.slice(0, k) + dcfPuHTML(S, t) + h.slice(k) : h + dcfPuHTML(S, t));
      } catch (e) { return h; }
    };
  }
  A['dcf-pu'] = function (d) { if (!dcfOn(S) || !dcfWorks(S) || !DCF.pu[d.v]) return; S.mgr.puf = d.v; save(); render(); };
  /* the engine division follows the priority: development speed and reliability, your manufacturer only */
  var puStep = function (S, winter, f, self, args) {
    var m = dcfOn(S) ? dcfWorks(S) : null, pf = m ? dcfPf(S) : 'bal';
    if (!m || pf === 'bal') return f.apply(self, args);
    var pu0 = m.pu, out = f.apply(self, args);
    try {
      var P = DCF.pu[pf], d = m.pu - pu0, hi = typeof partHi === 'function' ? partHi('engine', S) : 99;
      var major = winter && S.regLast && S.regLast.season === S.season + 1 && S.regLast.kind === 'major';
      if (d > 0 && !major) m.pu = Math.min(hi, pu0 + d * P.k);   /* a new set of rules (a jump) is left alone */
      if (m.rr != null && P.rr) {
        var dr = P.rr * (winter ? DCF.winRR : 1), lo = typeof REL2 !== 'undefined' ? REL2.lo : 40, rh = typeof REL2 !== 'undefined' ? REL2.hi : 99, qm = typeof REL2 !== 'undefined' ? REL2.rqMax : 8;
        m.rr = +clamp(m.rr + dr, lo, rh).toFixed(2); m.rq = +clamp((m.rq || 0) + dr, -qm, qm).toFixed(2);
      }
      if (typeof mfrSync === 'function') mfrSync(S);
    } catch (e) { }
    return out;
  };
  /* --- 4. repair a save played on 2.79.2-2.79.4: the tile estimates leaked into the game (dcfRepair) --- */
  if (typeof migrate === 'function') { var mg0 = migrate; migrate = function () { var g = mg0.apply(this, arguments); try { dcfRepair(g); } catch (e) { } return g; }; }
  if (typeof mfrRound === 'function') { var mr0 = mfrRound; mfrRound = function (S) { return puStep(S, false, mr0, this, arguments); }; }
  if (typeof mfrWinter === 'function') { var mw0 = mfrWinter; mfrWinter = function (S) { return puStep(S, true, mw0, this, arguments); }; }
})();
