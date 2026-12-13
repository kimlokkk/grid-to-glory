'use strict';
/* ===== 2.41.1: the manager HQ in race-weekend broadcast style =====
   Same data as before, new look: a garage banner (your car, the constructors' place like a TV graphic, the gap to the car ahead),
   missions (this weekend's sponsor goal and the board objective, as quests with rewards), driver cards (car number, helmet, OVR,
   the last five results as pills), a timing-tower table and the paddock feed (newest first: the old inbox showed the 4 oldest
   stories of the season). Replaces mhqHQ; the actions and the other tabs are untouched. ===== */
function hqxCss() {
  return '<style>' +
    '.hqx{--hq-ink:#151a33;--hq-ink2:#1f2547;--hq-y:#f5c518}' +
    '.hqx .hqx-sec{display:flex;align-items:center;gap:8px;font:800 italic 13px/1 var(--disp);text-transform:uppercase;letter-spacing:.08em;margin:6px 2px -2px}.hqx .hqx-sec:before{content:"";width:14px;height:4px;border-radius:2px;background:var(--tc,var(--hq-y));transform:skewX(-20deg)}.hqx .hqx-sec span{margin-left:auto;font:600 11px/1 var(--body);letter-spacing:.04em;opacity:.55;font-style:normal}' +
    /* garage banner */
    '.hqx-gar{position:relative;overflow:hidden;border-radius:18px;color:#fff;padding:16px 16px 14px;background:radial-gradient(120% 90% at 100% 0%,color-mix(in srgb,var(--tc) 55%,transparent),transparent 60%),repeating-linear-gradient(135deg,rgba(255,255,255,.035) 0 6px,transparent 6px 12px),linear-gradient(160deg,var(--hq-ink2),var(--hq-ink));cursor:pointer;box-shadow:0 10px 24px -14px rgba(0,0,0,.5)}' +
    '.hqx-gar:after{content:"";position:absolute;left:0;right:0;bottom:0;height:5px;background:linear-gradient(90deg,var(--tc) 0 60%,var(--hq-y) 60% 75%,transparent 75%)}' +
    '.hqx-gar .ey{font:700 11px/1 var(--body);letter-spacing:.14em;text-transform:uppercase;opacity:.75}.hqx-gar h2{margin:6px 0 0;font:900 italic 24px/1.05 var(--disp);text-transform:uppercase;letter-spacing:.02em}' +
    '.hqx-gar .car{position:absolute;right:-56px;top:62px;width:64%;filter:drop-shadow(0 10px 10px rgba(0,0,0,.45));pointer-events:none}.hqx-gar .car svg{width:100%;height:auto;display:block}' +
    '.hqx-gar h2,.hqx-gar .ey,.hqx-pos,.hqx-hud{position:relative;z-index:1}.hqx-pos{min-height:86px;display:flex;align-items:flex-end;gap:12px;margin-top:2px}.hqx-pos .big{font:900 italic 58px/.9 var(--disp);letter-spacing:-.02em;color:#fff;text-shadow:0 0 18px color-mix(in srgb,var(--tc) 70%,transparent)}.hqx-pos .big small{font-size:22px;opacity:.7;margin-right:2px}' +
    '.hqx-pos .side{display:grid;gap:4px;padding-bottom:4px;font-size:12px}.hqx-pos .side b{font-size:13px}.hqx-pill{display:inline-flex;align-items:center;gap:5px;padding:3px 8px;border-radius:999px;font:700 11px/1.2 var(--body);background:rgba(255,255,255,.12);white-space:nowrap}.hqx-pill.ok{background:rgba(48,164,108,.28);color:#8ff0bd}.hqx-pill.bad{background:rgba(229,72,77,.28);color:#ffb3b5}' +
    '.hqx-hud{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:22px}.hqx-hud>div{backdrop-filter:blur(4px)}.hqx-hud>div{background:rgba(0,0,0,.25);border:1px solid rgba(255,255,255,.08);border-radius:12px;padding:8px 10px;min-width:0}.hqx-hud small{display:block;font-size:10px;letter-spacing:.1em;text-transform:uppercase;opacity:.6}.hqx-hud b{display:block;font:800 18px/1.2 var(--mono);margin-top:2px}' +
    '.hqx-meter{height:5px;border-radius:3px;background:rgba(255,255,255,.14);margin-top:5px;overflow:hidden}.hqx-meter i{display:block;height:100%;border-radius:3px}' +
    /* missions */
    '.hqx-mis{display:grid;gap:10px}.hqx-q{position:relative;display:flex;align-items:center;gap:12px;padding:12px 12px 12px 16px;border-radius:14px;background:var(--card,#fff);border:1px solid rgba(127,127,127,.18);overflow:hidden;cursor:pointer}' +
    '.hqx-q:before{content:"";position:absolute;left:0;top:0;bottom:0;width:6px;background:repeating-linear-gradient(-45deg,var(--qc) 0 6px,color-mix(in srgb,var(--qc) 55%,#000) 6px 12px)}' +
    '.hqx-q .g{flex:1;min-width:0}.hqx-q .g small{display:block;font:800 10px/1.2 var(--body);letter-spacing:.12em;text-transform:uppercase;color:var(--qc)}.hqx-q .g b{display:block;font-size:15px;line-height:1.25;margin-top:2px}.hqx-q .g em{display:block;font-style:normal;font-size:12px;opacity:.65;margin-top:2px}' +
    '.hqx-rw{flex:none;display:grid;justify-items:center;gap:2px;padding:6px 10px;border-radius:12px;background:color-mix(in srgb,var(--qc) 12%,transparent)}.hqx-rw b{font:900 16px/1 var(--mono);color:var(--qc)}.hqx-rw small{font-size:10px;opacity:.6;text-transform:uppercase;letter-spacing:.06em}' +
    '.hqx-coin{width:18px;height:18px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffe98a,#f5c518 55%,#b98b00);box-shadow:inset 0 -2px 0 rgba(0,0,0,.2);display:grid;place-items:center;font:900 10px/1 var(--body);color:#6b4e00}' +
    /* drivers */
    '.hqx-drs{display:grid;grid-template-columns:1fr 1fr;gap:8px}.hqx-dr{position:relative;overflow:hidden;border-radius:14px;background:var(--card,#fff);border:1px solid rgba(127,127,127,.18);padding:10px 10px 10px;cursor:pointer}' +
    '.hqx-dr .num{position:absolute;right:-4px;top:-14px;font:900 italic 64px/1 var(--disp);color:var(--tc);opacity:.14}.hqx-dr .top{display:flex;align-items:center;gap:8px}.hqx-dr .hm{flex:none;width:42px;height:42px}.hqx-dr .hm svg{width:100%;height:100%}' +
    '.hqx-dr .nm{min-width:0}.hqx-dr .nm small{display:block;font-size:11px;opacity:.65;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.hqx-dr .nm b{display:block;font:900 italic 16px/1.1 var(--disp);text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.hqx-dr .st{display:flex;justify-content:space-between;align-items:baseline;margin-top:8px;font-size:12px}.hqx-dr .st b{font:800 15px/1 var(--mono)}.hqx-ovr{display:inline-block;padding:2px 6px;border-radius:6px;background:var(--tc);color:#fff;font:800 11px/1.2 var(--mono)}' +
    '.hqx-form{display:flex;gap:3px;margin-top:8px}.hqx-form i{flex:1;min-width:0;overflow:hidden;font:800 10px/18px var(--mono);text-align:center;border-radius:4px;font-style:normal;background:rgba(127,127,127,.14)}.hqx-form i.w{background:#f5c518;color:#3d2e00}.hqx-form i.p{background:#30a46c;color:#fff}.hqx-form i.o{background:rgba(127,127,127,.22)}.hqx-form i.x{background:#e5484d;color:#fff}' +
    /* timing tower */
    '.hqx-tow{border-radius:14px;overflow:hidden;background:var(--hq-ink);color:#fff;cursor:pointer}.hqx-tow .hd{display:flex;justify-content:space-between;padding:10px 12px;font:800 italic 12px/1 var(--body);letter-spacing:.1em;text-transform:uppercase;background:linear-gradient(90deg,#e10600,#b30500);}' +
    '.hqx-tr{display:flex;align-items:center;gap:8px;padding:7px 12px;border-top:1px solid rgba(255,255,255,.06);font-size:13px}.hqx-tr .p{width:22px;font:800 14px/1 var(--mono);text-align:center}.hqx-tr .cb{width:4px;height:18px;border-radius:2px;background:var(--rc)}' +
    '.hqx-tr .n{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:700}.hqx-tr .n small{font-weight:500;opacity:.55;margin-left:6px}.hqx-tr .pts{font:800 13px/1 var(--mono)}.hqx-tr .gap{width:46px;text-align:right;font:600 11px/1 var(--mono);opacity:.6}' +
    '.hqx-tr.me{background:linear-gradient(90deg,color-mix(in srgb,var(--tc) 45%,transparent),transparent);}.hqx-tr.me .p{color:var(--hq-y)}.hqx-tr.dots{justify-content:center;opacity:.4;padding:2px}' +
    /* paddock feed */
    '.hqx-feed{border-radius:14px;background:var(--card,#fff);border:1px solid rgba(127,127,127,.18);overflow:hidden}.hqx-n{display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border-top:1px solid rgba(127,127,127,.12)}.hqx-n:first-child{border-top:0}' +
    '.hqx-n .k{flex:none;font:800 9px/1 var(--body);letter-spacing:.08em;text-transform:uppercase;padding:4px 6px;border-radius:5px;color:#fff;background:var(--kc);margin-top:2px}.hqx-n b{display:block;font-size:14px;line-height:1.3}.hqx-n small{font-size:11px;opacity:.55}' +
    '.hqx-rd{border-radius:14px;background:var(--card,#fff);border:1px solid rgba(127,127,127,.18);padding:12px;cursor:pointer}' +
    
    '</style>';
}
function hqxLast(S, d, n) {
  var L = (S.rr || []).filter(function (r) { return r.s === S.season && r.league === (typeof leagueOf === 'function' ? leagueOf(S) : r.league); }).slice(-n), out = [];
  L.forEach(function (r) { var x = (r.c || []).filter(function (c) { return c[0] === d.name; })[0]; if (x) out.push(x[2]); });
  return out;
}
function hqxForm(S, d) {
  var L = hqxLast(S, d, 5), h = '';
  for (var i = 0; i < 5; i++) { var p = L[i - (5 - L.length)]; h += i < 5 - L.length ? '<i>–</i>' : p === 0 ? '<i class="x" style="font-size:8px">DNF</i>' : '<i class="' + (p <= 3 ? 'w' : p <= 10 ? 'p' : 'o') + '">' + p + '</i>'; }
  return '<div class="hqx-form" title="Last five races">' + h + '</div>';
}
function hqxGarage(S, t) {
  var m = brdState(S), ts = teamStandings(S), i = ts.indexOf(t), rk = i + 1, tg = t.dev.target, f = t.fin || {}, pat = clamp(m.pat, 0, 100);
  var ahead = i > 0 ? ts[i - 1] : null, gap = ahead ? ahead.pts - t.pts : 0, d = rk - tg;
  var tag = d < 0 ? '<span class="hqx-pill ok">▲ ' + (-d) + ' above target</span>' : d === 0 ? '<span class="hqx-pill ok">On target</span>' : '<span class="hqx-pill bad">▼ ' + d + ' below target</span>';
  var pc = pat >= 60 ? '#30a46c' : pat >= BRD.warn ? '#f5a524' : '#e5484d';
  return '<section class="hqx-gar" data-act="mhq-tab" data-v="fin"><div class="ey">Constructors · season ' + S.season + '</div><h2>' + esc(typeof spxDisp === 'function' ? spxDisp(t) : t.name) + '</h2>' +
    '<div class="hqx-pos"><div class="big"><small>P</small>' + rk + '</div><div class="side">' + tag + '<span><b>' + t.pts + '</b> pts' + (ahead ? (gap ? ' · ' + gap + ' to ' + esc(ahead.short) : ' · level with ' + esc(ahead.short)) : ' · leading') + '</span><span>Target P' + tg + '</span></div></div>' +
    '<div class="car" aria-hidden="true">' + (typeof carSVG === 'function' ? carSVG(t, 330) : '') + '</div>' +
    '<div class="hqx-hud"><div><small>Owner</small><b>' + m.pat + '</b><div class="hqx-meter"><i style="width:' + pat + '%;background:' + pc + '"></i></div></div><div><small>Cash</small><b>' + (Number.isFinite(f.cash) ? payTxt(f.cash) : '–') + '</b></div><div><small>Sponsors</small><b>' + (typeof spxSum === 'function' && spxSum(S, t) ? payTxt(spxSum(S, t)) : '–') + '</b></div></div></section>';
}
function hqxMissions(S, t) {
  var h = '';
  if (typeof golOn === 'function' && golOn(S) && S.round < seasonRounds(S)) {
    var g = golGoals(S)[t.id];
    if (g) { var st = golState(S), met = st.log.filter(function (x) { return x.met; }).length, hue = Math.floor(hashS(g.sp + ':hue') * 360);
      h += '<div class="hqx-q" style="--qc:hsl(' + hue + ',62%,42%)" data-act="mhq-tab" data-v="fin">' + golLogo(g.sp) + '<div class="g"><small>Sponsor mission · R' + (S.round + 1) + '</small><b>' + esc(golText(S, g)) + '</b><em>' + esc(g.sp) + ' · ' + met + '/' + st.log.length + ' met this season</em></div><div class="hqx-rw"><span class="hqx-coin">$</span><b>+' + payTxt(golValue(S, t, g)) + '</b></div></div>'; }
  }
  var ob = typeof golOb === 'function' ? golOb(S) : null;
  if (ob) { var r = golObNow(S, t, ob), prog = ob.k === 'beat' ? (r.ok ? 'Ahead now · P' + r.have + ' vs P' + r.need : 'Behind · P' + r.have + ' vs P' + r.need) : r.have + ' of ' + r.need + (r.ok ? ' · done' : '');
    h += '<div class="hqx-q" style="--qc:#e10600" data-act="mhq-tab" data-v="fin"><span class="gol-logo" style="background:linear-gradient(135deg,#e10600,#7a0300)">' + 'BD</span><div class="g"><small>Board objective · S' + S.season + '</small><b>' + esc(golObText(S, ob)) + '</b><em>' + prog + '</em></div><div class="hqx-rw"><b>' + (r.ok ? '✓' : '+' + GOL.patUp) + '</b><small>' + (r.ok ? 'done' : 'patience') + '</small></div></div>'; }
  return h ? '<div class="hqx-sec">Missions</div><div class="hqx-mis">' + h + '</div>' : '';
}
function hqxDrivers(S, t) {
  var ds = driverStandings(S), L = mhqMyDrivers(S, t); if (!L.length) return '';
  return '<div class="hqx-sec">Your drivers<span>championship</span></div><div class="hqx-drs">' + L.map(function (d) {
    var nm = String(d.name || ''), sp = nm.lastIndexOf(' '), first = sp > 0 ? nm.slice(0, sp) : '', last = sp > 0 ? nm.slice(sp + 1) : nm;
    return '<div class="hqx-dr" data-act="mhq-tab" data-v="drv"><span class="num">' + (d.num != null ? d.num : '') + '</span><div class="top"><span class="hm">' + (typeof helmetSVG === 'function' ? helmetSVG(d, 42) : '') + '</span><div class="nm"><small>' + esc(first) + '</small><b>' + esc(last) + '</b></div></div>' +
      '<div class="st"><span class="hqx-ovr">' + ovr(d) + '</span><span>P' + (ds.indexOf(d) + 1) + '</span><b>' + (d.pts || 0) + '<small style="font-size:10px;opacity:.6"> pts</small></b></div>' + hqxForm(S, d) + '</div>';
  }).join('') + '</div>';
}
function hqxTower(S, t) {
  var ts = teamStandings(S), i = ts.indexOf(t), last = -1, lead = ts[0] ? ts[0].pts : 0;
  var rows = ts.map(function (x, j) {
    if (!(j < 3 || Math.abs(j - i) <= 1)) return '';
    var dots = j - last > 1 ? '<div class="hqx-tr dots">• • •</div>' : ''; last = j;
    return dots + '<div class="hqx-tr' + (x === t ? ' me' : '') + '" style="--rc:' + x.color + '"><span class="p">' + (j + 1) + '</span><span class="cb"></span><span class="n">' + esc(x.short) + '<small>' + esc(x.name) + '</small></span><span class="pts">' + x.pts + '</span><span class="gap">' + (j ? '−' + (lead - x.pts) : 'LEAD') + '</span></div>';
  }).join('');
  return '<div class="hqx-sec">Standings</div><div class="hqx-tow" data-act="mhq-tab" data-v="fin"><div class="hd"><span>Constructors</span><span>R' + Math.min(S.round, seasonRounds(S)) + '/' + seasonRounds(S) + '</span></div>' + rows + '</div>';
}
var HQX_K = { 'RACE REPORT': '#e10600', SPONSOR: '#30a46c', BOARD: '#8b5cf6', GARAGE: '#1fa8e0', FACTORY: '#e8930c', PADDOCK: '#64748b', 'PRE-SEASON TESTING': '#0ea5e9', TECH: '#1fa8e0', MARKET: '#d946ef' };
function hqxFeed(S) {
  var ns = (S.news || []).slice(0, 4); if (!ns.length) return '';   /* newest first (news7 unshifts) */
  return '<div class="hqx-sec">Paddock</div><div class="hqx-feed">' + ns.map(function (n) {
    var st = typeof newsStory === 'function' ? newsStory(n, S) : null; if (!st) return ''; var k = String(st.kick || n.kick || 'NEWS').toUpperCase();
    return '<div class="hqx-n" style="--kc:' + (HQX_K[k] || '#475569') + '"><span class="k">' + esc(k.length > 12 ? k.split(' ')[0] : k) + '</span><div><b>' + esc(st.head || '') + '</b><small>S' + (n.s || S.season) + ' · R' + (n.r || 0) + '</small></div></div>';
  }).join('') + '</div>';
}
(function () {
  if (typeof mhqHQ !== 'function') return;
  mhqHQ = function (S, t) {
    var h = hqxCss() + (typeof golCss === 'function' ? golCss() : '') + '<div class="hqx stack" style="--tc:' + t.color + '">' + mhqNext(S, t) + hqxGarage(S, t) + hqxMissions(S, t) + hqxDrivers(S, t);
    h += '<div class="hqx-sec">R&amp;D</div><div class="hqx-rd" data-act="mhq-tab" data-v="car">' + mhqProjMini(S, t) + '</div>';
    h += hqxTower(S, t) + hqxFeed(S);
    if (S.round < seasonRounds(S)) h += '<button class="btn wide" data-act="mgr-ff">Simulate to the end of the season</button>';
    return h + '</div>';
  };
})();
