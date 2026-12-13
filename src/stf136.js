'use strict';
/* ===== 2.41.2: the Staff tab in the HQ's broadcast style =====
   Same data and the same actions (off-td, off-inv, crw-set, fbl-go, fbl-plan), new look: leadership as rating cards (tier gold /
   silver / bronze by rating), the technical director market as a sideways row of cards, the pit crew card (crw132), the factory
   staff as a gauge, the facility build card restyled as a dark blueprint bay, and the winter money as a segmented control.
   Replaces mhqStaff; the crew and build cards are called directly, so their own wrappers are no longer needed here. ===== */
function stfCss() {
  return '<style>' +
    '.stf{--hq-ink:#151a33;--hq-ink2:#1f2547;--hq-y:#f5c518}' +
    '.stf .hqx-sec{display:flex;align-items:center;gap:8px;font:800 italic 13px/1 var(--disp);text-transform:uppercase;letter-spacing:.08em;margin:6px 2px -2px}.stf .hqx-sec:before{content:"";width:14px;height:4px;border-radius:2px;background:var(--tc,var(--hq-y));transform:skewX(-20deg)}.stf .hqx-sec span{margin-left:auto;font:600 11px/1 var(--body);letter-spacing:.04em;opacity:.55;font-style:normal;text-transform:none}' +
    /* rating cards */
    '.stf-lead{display:grid;grid-template-columns:1fr 1fr;gap:10px}' +
    '.stf-c{position:relative;overflow:hidden;border-radius:16px;padding:12px;color:#fff;background:linear-gradient(160deg,var(--c1),var(--c2));box-shadow:0 10px 22px -14px rgba(0,0,0,.55);min-width:0}' +
    '.stf-c:before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(135deg,rgba(255,255,255,.06) 0 5px,transparent 5px 10px);pointer-events:none}' +
    '.stf-c:after{content:"";position:absolute;right:-30px;top:-30px;width:110px;height:110px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.35),transparent 65%)}' +
    '.stf-c.gold{--c1:#d9a600;--c2:#7a5200}.stf-c.silver{--c1:#8d99ae;--c2:#3d4657}.stf-c.bronze{--c1:#b8692e;--c2:#5a2d0c}.stf-c.me{outline:2px solid var(--hq-y);outline-offset:2px}' +
    '.stf-c .r{position:relative;z-index:1;display:flex;align-items:flex-start;justify-content:space-between}.stf-c .r b{font:900 italic 40px/.9 var(--disp);text-shadow:0 2px 0 rgba(0,0,0,.25)}.stf-c .r small{display:block;font:800 10px/1.2 var(--body);letter-spacing:.12em;text-transform:uppercase;opacity:.85;margin-top:4px}' +
    '.stf-av{position:relative;z-index:1;width:52px;height:52px;border-radius:50%;display:grid;place-items:center;font:900 18px/1 var(--disp);background:rgba(0,0,0,.25);border:2px solid rgba(255,255,255,.5)}' +
    '.stf-c .nm{position:relative;z-index:1;margin-top:10px;font:900 italic 16px/1.1 var(--disp);text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.stf-c .nm small{display:block;font:600 11px/1.3 var(--body);text-transform:none;font-style:normal;opacity:.8;white-space:normal}' +
    '.stf-c .ft{position:relative;z-index:1;display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.stf-c .ft span{font:700 10px/1 var(--body);padding:4px 7px;border-radius:999px;background:rgba(0,0,0,.28)}' +
    /* TD market */
    '.stf-mk{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;padding:2px 2px 8px;margin:0 -2px}.stf-mk::-webkit-scrollbar{height:6px}.stf-mk::-webkit-scrollbar-thumb{background:rgba(127,127,127,.3);border-radius:3px}' +
    '.stf-mk .stf-c{flex:0 0 150px;scroll-snap-align:start;display:flex;flex-direction:column}.stf-mk .stf-c .r b{font-size:34px}.stf-mk .btn{position:relative;z-index:1;margin-top:auto;width:100%;background:rgba(255,255,255,.92);color:#151a33;border:0}.stf-mk .btn.pri{background:var(--hq-y)}.stf-mk .stf-c .nm{margin-bottom:10px}' +
    '.stf-up{position:relative;z-index:1;font:800 11px/1 var(--mono);color:#8ff0bd}.stf-dn{position:relative;z-index:1;font:800 11px/1 var(--mono);color:#ffb3b5}' +
    '.stf-note{font-size:12px;opacity:.65;margin:2px 2px 0}' +
    /* factory staff gauge */
    '.stf-fac{display:flex;align-items:center;gap:14px;padding:12px 14px;border-radius:14px;background:var(--card,#fff);border:1px solid rgba(127,127,127,.18)}.stf-fac svg{flex:none;width:86px;height:50px}.stf-fac b{display:block;font:900 italic 18px/1.1 var(--disp);text-transform:uppercase}.stf-fac small{display:block;font-size:12px;opacity:.65}' +
    /* facility build card: dark blueprint bay */
    '.stf .stf-bp .card.stack{color:#fff;border:0;background:linear-gradient(rgba(255,255,255,.05) 1px,transparent 1px) 0 0/18px 18px,linear-gradient(90deg,rgba(255,255,255,.05) 1px,transparent 1px) 0 0/18px 18px,linear-gradient(160deg,#173058,#0e1b33);box-shadow:0 10px 24px -14px rgba(0,0,0,.5)}' +
    '.stf .stf-bp .mhq-sec{color:#8fc7ff;opacity:1;font-weight:800}.stf .stf-bp .mhq-note,.stf .stf-bp .dim{color:#c8d6ee;opacity:.75}.stf .stf-bp .mhq-bar{background:rgba(255,255,255,.14)}' +
    '.stf .stf-bp .fbl-row{background:rgba(255,255,255,.06);border:1px solid rgba(143,199,255,.18);border-left:4px solid var(--pc)}.stf .stf-bp .fbl-row .g b{color:#fff}' +
    '.stf .stf-bp .fbl-row .btn{background:rgba(255,255,255,.1);color:#fff;border-color:rgba(255,255,255,.25)}.stf .stf-bp .fbl-row .btn.pri{background:var(--hq-y);color:#151a33;border-color:var(--hq-y)}.stf .stf-bp .fbl-row .btn[disabled]{opacity:.35}' +
    '.stf .stf-bp .fbl-hat{background:repeating-linear-gradient(-45deg,#f5c518 0 6px,#151a33 6px 12px);color:#fff;text-shadow:0 1px 2px #000}' +
    '.stf .stf-bp .fbl-crane i{background:rgba(255,255,255,.14)}.stf .stf-bp .mhq-seg .btn{background:rgba(255,255,255,.1);color:#fff;border-color:rgba(255,255,255,.25)}.stf .stf-bp .mhq-seg .btn.pri{background:var(--hq-y);color:#151a33}' +
    '.stf-pips{display:inline-flex;gap:3px;margin-left:6px;vertical-align:2px}.stf-pips i{width:12px;height:6px;border-radius:2px;background:rgba(255,255,255,.18);transform:skewX(-20deg);overflow:hidden;position:relative}.stf-pips i u{position:absolute;left:0;top:0;bottom:0;background:var(--pc)}' +
    /* winter money segmented control */
    '.stf-seg{display:grid;grid-template-columns:repeat(2,1fr);gap:6px;padding:6px;border-radius:14px;background:rgba(127,127,127,.12)}.stf-seg button{border:0;border-radius:10px;padding:10px 6px;background:transparent;font:800 italic 13px/1.15 var(--disp);text-transform:uppercase;color:inherit;cursor:pointer}.stf-seg button small{display:block;font:500 11px/1.3 var(--body);text-transform:none;font-style:normal;opacity:.65;margin-top:2px}.stf-seg button.on{background:var(--hq-ink);color:#fff;box-shadow:0 4px 12px -6px rgba(0,0,0,.5)}.stf-seg button.on small{opacity:.8}' +
    '.stf-box{border-radius:14px;background:var(--card,#fff);border:1px solid rgba(127,127,127,.18);padding:12px}' +
    '</style>';
}
function stfTier(r) { return r >= 80 ? 'gold' : r >= 65 ? 'silver' : 'bronze'; }
function stfIni(n) { var w = String(n || '?').split(' ').filter(Boolean); return ((w[0] || '?')[0] + (w.length > 1 ? w[w.length - 1][0] : '')).toUpperCase(); }
function stfLastFirst(n) { var s = String(n || ''), i = s.lastIndexOf(' '); return i > 0 ? [s.slice(0, i), s.slice(i + 1)] : ['', s]; }
function stfCard(r, role, name, chips, extra, me) {
  var nf = stfLastFirst(name);
  return '<div class="stf-c ' + stfTier(r) + (me ? ' me' : '') + '"><div class="r"><div><b>' + r + '</b><small>' + role + '</small></div><span class="stf-av">' + esc(stfIni(name)) + '</span></div>' +
    '<div class="nm">' + esc(nf[1]) + '<small>' + esc(nf[0]) + '</small></div>' + (chips && chips.length ? '<div class="ft">' + chips.map(function (c) { return '<span>' + c + '</span>'; }).join('') + '</div>' : '') + (extra || '') + '</div>';
}
function stfGauge(v) {
  var a = Math.PI * clamp(v, 0, 1), x = 43 - 36 * Math.cos(a), y = 46 - 36 * Math.sin(a), col = v >= 0.66 ? '#30a46c' : v >= 0.33 ? '#f5a524' : '#e5484d';
  return '<svg viewBox="0 0 86 50"><path d="M7 46 A36 36 0 0 1 79 46" fill="none" stroke="rgba(127,127,127,.2)" stroke-width="8" stroke-linecap="round"/>' +
    (v > 0.005 ? '<path d="M7 46 A36 36 0 0 1 ' + x.toFixed(1) + ' ' + y.toFixed(1) + '" fill="none" stroke="' + col + '" stroke-width="8" stroke-linecap="round"/>' : '') +
    '<text x="43" y="44" text-anchor="middle" font-size="17" font-weight="900" fill="currentColor">' + Math.round(v * 100) + '</text></svg>';
}
(function () {
  if (typeof mhqStaff !== 'function') return;
  mhqStaff = function (S, t) {
    var me = typeof mgrPerson === 'function' ? mgrPerson(S) : null, tdp = t.dev.tdp, o = offState(S);
    var h = stfCss() + '<div class="stf stack" style="--tc:' + t.color + '"><div class="hqx-sec">Leadership</div><div class="stf-lead">';
    if (me) h += stfCard(leadR('tp', me), 'Team principal', S.mgr.name, ['You'].concat(t.dev.tp && t.dev.tp.con ? ['to S' + t.dev.tp.con.end] : []), '', true);
    if (tdp) h += stfCard(leadR('td', tdp), 'Tech director', tdp.name, tdp.con ? ['to S' + tdp.con.end, payTxt(tdp.con.pay) + '/yr'] : [], o.td && o.td.target ? '<div class="ft"><span style="background:#e5484d">Leaving in the winter</span></div>' : '');
    h += '</div>';
    if (tdp) {
      var cur = leadR('td', tdp), cands = (leadPool(S).td || []).slice().sort(function (a, b) { return b.skill - a.skill; }).slice(0, 6);
      h += '<div class="hqx-sec">Director market<span>swipe →</span></div><div class="stf-mk">' + cands.map(function (q) {
        var r = leadR('td', q), on = o.td && o.td.target === q.name, d = r - cur;
        return stfCard(r, 'Tech director', q.name, [q.age ? q.age + ' yrs' : ''].filter(Boolean), '<span class="' + (d >= 0 ? 'stf-up' : 'stf-dn') + '">' + (d >= 0 ? '▲ +' : '▼ ') + d + ' vs yours</span><button class="btn sm ' + (on ? 'pri' : '') + '" data-act="off-td" data-v="' + (on ? '' : esc(q.name)) + '">' + (on ? '✓ Approached' : 'Approach') + '</button>');
      }).join('') + '</div><p class="stf-note">Approaching one replaces ' + esc(tdp.name) + ' in the winter (half of what is left of the contract is paid off). The candidate still picks the best offer.</p>';
    }
    if (typeof crwCard === 'function') { h += '<div class="hqx-sec">Pit crew</div>' + crwCss() + crwCard(S, t); }
    var st = t.dev.staff || 1, sv = clamp((st - 0.8) / 0.4, 0, 1);
    h += '<div class="hqx-sec">Factory</div><div class="stf-fac">' + stfGauge(sv) + '<div><b>Factory staff</b><small>How many hands work on the car. Raised with the winter money below.</small></div></div>';
    if (typeof fblCard === 'function') { var fb = fblCard(S, t); if (fb) h += '<div class="stf-bp">' + fb.replace(/<b>(Wind tunnel|Simulator|Factory) <span class="mono dim" style="font-size:13px">([0-9.]+)\/5<\/span>/g, function (m0, nm, lv) { var v = +lv, p = ''; for (var i = 0; i < 5; i++) p += '<i><u style="width:' + Math.round(clamp(v - i, 0, 1) * 100) + '%"></u></i>'; return '<b>' + nm + ' <span class="mono" style="font-size:13px;opacity:.8">' + lv + '</span><span class="stf-pips">' + p + '</span>'; }) + '</div>'; }
    var f = t.fin, none = f && typeof FIN !== 'undefined' && Number.isFinite(f.fund) && f.fund <= FIN.cap;
    var opts = [['auto', 'Auto', 'Your read of the weak link'], ['td', 'Director', 'A better salary offer'], ['fac', 'Facilities', 'Facility upgrades'], ['staff', 'Staff', 'More factory hands']];
    h += '<div class="hqx-sec">Winter money<span>above the cost cap</span></div><div class="stf-box"><div class="stf-seg">' + opts.map(function (x) { return '<button class="' + (o.inv === x[0] ? 'on' : '') + '" data-act="off-inv" data-v="' + x[0] + '">' + x[1] + '<small>' + x[2] + '</small></button>'; }).join('') + '</div>' +
      (none ? '<p class="stf-note" style="margin-top:8px">No money above the cap right now: the budget (' + payTxt(f.fund) + ') is under the cap (' + payTxt(FIN.cap) + ').</p>' : '') + '</div>';
    return h + '</div>';
  };
})();
