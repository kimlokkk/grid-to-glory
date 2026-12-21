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
    '.hqx-gar .car{position:absolute;right:-50px;top:84px;width:54%;filter:drop-shadow(0 10px 10px rgba(0,0,0,.45));pointer-events:none}.hqx-gar .car svg{width:100%;height:auto;display:block}' +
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
    return dots + '<div class="hqx-tr' + (x === t ? ' me' : '') + '" style="--rc:' + x.color + '"><span class="p">' + (j + 1) + '</span>' + teamLogoT(x, 20) + '<span class="n">' + esc(x.short) + '<small>' + esc(x.name) + '</small></span><span class="pts">' + x.pts + '</span><span class="gap">' + (j ? '−' + (lead - x.pts) : 'LEAD') + '</span></div>';
  }).join('');
  return '<div class="hqx-sec">Standings</div><div class="hqx-tow" data-act="mhq-tab" data-v="sea"><div class="hd"><span>Constructors</span><span>R' + Math.min(S.round, seasonRounds(S)) + '/' + seasonRounds(S) + '</span></div>' + rows + '</div>';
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
/* ===== 2.41.3: more show on HQ =====
   A race hero of its own (start lights, the weekend timeline, weather, last year's result here; the name no longer breaks on
   desktop), a last-race recap strip, the season trace of the constructors' place inside the garage banner, a teammate
   head-to-head and a staggered entrance (off with reduced motion). All read from S.rr; nothing new is stored. */
function hqxCss2() {
  return '<style>' +
    '.hqx-hero{position:relative;overflow:hidden;border-radius:18px;color:#fff;padding:16px;background:radial-gradient(90% 120% at 110% -10%,rgba(225,6,0,.45),transparent 55%),linear-gradient(160deg,#1f2547,#121630);box-shadow:0 12px 26px -16px rgba(0,0,0,.6)}' +
    '.hqx-hero .art{position:absolute;right:-24px;top:8px;width:58%;max-width:260px;opacity:.22;pointer-events:none}.hqx-hero .art svg{width:100%;height:auto}' +
    '.hqx-hero .ey{position:relative;display:flex;align-items:center;gap:8px;font:800 11px/1 var(--body);letter-spacing:.14em;text-transform:uppercase;color:var(--hq-y)}' +
    '.hqx-lights{display:flex;gap:5px;margin-left:auto}.hqx-lights i{width:11px;height:11px;border-radius:50%;background:#3a0d10;box-shadow:inset 0 -2px 0 rgba(0,0,0,.4);animation:hqxL 4s infinite}' +
    '.hqx-lights i:nth-child(2){animation-delay:.35s}.hqx-lights i:nth-child(3){animation-delay:.7s}.hqx-lights i:nth-child(4){animation-delay:1.05s}.hqx-lights i:nth-child(5){animation-delay:1.4s}' +
    '@keyframes hqxL{0%,8%{background:#3a0d10}12%,60%{background:#ff2a2a;box-shadow:0 0 10px #ff2a2a,inset 0 -2px 0 rgba(0,0,0,.3)}64%,100%{background:#3a0d10}}' +
    '.hqx-hero h2{position:relative;margin:10px 0 2px;display:flex;align-items:center;gap:10px;font:900 italic clamp(24px,6.4vw,34px)/1.02 var(--disp);text-transform:uppercase;letter-spacing:.01em;word-break:normal;overflow-wrap:normal}.hqx-hero h2 svg,.hqx-hero h2 img{flex:none}' +
    '.hqx-hero .loc{position:relative;font-size:13px;opacity:.7}' +
    '.hqx-tl{position:relative;display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:14px 0 12px}.hqx-tl div{position:relative;padding:8px 8px 7px;border-radius:10px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.1)}' +
    '.hqx-tl div:last-child{background:linear-gradient(135deg,rgba(225,6,0,.55),rgba(225,6,0,.2));border-color:rgba(255,90,90,.5)}.hqx-tl small{display:block;font:700 9px/1 var(--body);letter-spacing:.12em;opacity:.65}.hqx-tl b{display:block;font:900 italic 15px/1.2 var(--disp);margin-top:3px}' +
    '.hqx-chips{position:relative;display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px}.hqx-chips span{display:inline-flex;align-items:center;gap:5px;font:700 12px/1 var(--body);padding:6px 9px;border-radius:999px;background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.12)}' +
    '.hqx-btns{position:relative;display:grid;grid-template-columns:1.4fr 1fr;gap:8px}.hqx-btns .btn{justify-content:center}' +
    /* recap */
    '.hqx-rec{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:14px;background:var(--card,#fff);border:1px solid rgba(127,127,127,.18);overflow:hidden;position:relative}' +
    '.hqx-rec .chk{flex:none;width:30px;height:30px;border-radius:7px;background:conic-gradient(#111 25%,#fff 0 50%,#111 0 75%,#fff 0) 0 0/10px 10px;border:2px solid #111}' +
    '.hqx-rec .g{flex:1;min-width:0}.hqx-rec .g small{display:block;font:800 10px/1.2 var(--body);letter-spacing:.1em;text-transform:uppercase;opacity:.55}.hqx-rec .g b{display:block;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.hqx-rec .res{display:flex;gap:4px}.hqx-rec .res span{font:900 italic 14px/1 var(--disp);padding:6px 7px;border-radius:7px;background:rgba(127,127,127,.14)}.hqx-rec .res span.w{background:#f5c518;color:#3d2e00}.hqx-rec .res span.p{background:#30a46c;color:#fff}.hqx-rec .res span.x{background:#e5484d;color:#fff}' +
    '.hqx-rec .pt{font:900 15px/1 var(--mono);color:#30a46c;margin-left:4px}' +
    /* season trace */
    '.hqx-tr2{position:relative;z-index:1;margin-top:12px;padding:8px 10px 4px;border-radius:12px;background:rgba(0,0,0,.25);border:1px solid rgba(255,255,255,.08)}.hqx-tr2 small{display:flex;justify-content:space-between;font:700 10px/1 var(--body);letter-spacing:.1em;text-transform:uppercase;opacity:.6}.hqx-tr2 svg{display:block;width:100%;height:46px;margin-top:4px}' +
    /* head to head */
    '.hqx-h2h{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:10px;padding:10px 12px;border-radius:14px;background:var(--card,#fff);border:1px solid rgba(127,127,127,.18)}.hqx-h2h b{font:900 italic 20px/1 var(--disp)}.hqx-h2h small{display:block;font:700 10px/1.2 var(--body);letter-spacing:.08em;text-transform:uppercase;opacity:.6}' +
    '.hqx-h2h .bar2{display:flex;height:10px;border-radius:5px;overflow:hidden;background:rgba(127,127,127,.15)}.hqx-h2h .bar2 i{display:block;height:100%}.hqx-h2h .mid{text-align:center}.hqx-h2h .mid small{margin-bottom:5px}' +
    /* entrance */
    '@media (prefers-reduced-motion:no-preference){.hqx>*{animation:hqxIn .45s cubic-bezier(.2,.8,.2,1) both}.hqx>*:nth-child(2){animation-delay:.04s}.hqx>*:nth-child(3){animation-delay:.08s}.hqx>*:nth-child(4){animation-delay:.12s}.hqx>*:nth-child(5){animation-delay:.16s}.hqx>*:nth-child(6){animation-delay:.2s}.hqx>*:nth-child(n+7){animation-delay:.24s}' +
    '.hqx-pos .big{background:linear-gradient(100deg,#fff 40%,var(--hq-y) 50%,#fff 60%) 0 0/250% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:hqxSh 3.5s ease-in-out 1s infinite}}' +
    '@media (prefers-reduced-motion:reduce){.hqx-lights i{animation:none;background:#ff2a2a}}' +
    '@keyframes hqxIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}@keyframes hqxSh{0%,60%{background-position:100% 0}100%{background-position:-50% 0}}' +
    '</style>';
}
function hqxHero(S, t) {
  var n = seasonRounds(S);
  if (S.round >= n) return mhqNext(S, t);
  var ci = S.cal[S.round], c = circuitFor(S, ci) || CIRCUITS[ci], rain = Math.round(c.rain * 100);
  var wx = rain >= 50 ? '🌧' : rain >= 25 ? '⛅' : '☀️', ot = c.ot >= 0.85 ? 'very hard' : c.ot >= 0.7 ? 'hard' : c.ot >= 0.55 ? 'medium' : 'easy';
  var prev = (S.rr || []).filter(function (r) { return r.s === S.season - 1 && r.ci === ci; }).pop(), py = '';
  if (prev) { var mine = (prev.c || []).filter(function (x) { return x[1] === t.id && x[2] > 0; }).map(function (x) { return x[2]; }).sort(function (a, b) { return a - b; })[0]; py = '<span>🏁 Last year: ' + (mine ? 'P' + mine : 'no finish') + '</span>'; }
  return '<section class="hqx-hero"><span class="art" aria-hidden="true">' + circuitSVG(ci, 320, '#fff') + '</span><div class="ey">' + flagSVG(ci, 24) + ' Round ' + (S.round + 1) + ' of ' + n + '<span class="hqx-lights" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span></div>' +
    '<h2>' + esc(c.name) + '</h2>' +
    '<div class="hqx-tl"><div><small>FRIDAY</small><b>Practice</b></div><div><small>SATURDAY</small><b>Quali</b></div><div><small>SUNDAY</small><b>Race</b></div></div>' +
    '<div class="hqx-chips"><span>' + wx + ' ' + rain + '% rain</span><span>' + laps2(c) + ' laps</span>' +
    (c.km ? '<span>' + (+c.km).toFixed(1) + ' km</span>' : '') + '<span>Overtaking ' + ot + '</span>' + py + '</div>' +
    '<div class="hqx-btns"><button class="btn pri" data-act="mw-go0">Race weekend →</button><button class="btn" data-act="mgr-race">Simulate »</button></div></section>';
}
function hqxRecap(S, t) {
  var r = (S.rr || []).filter(function (x) { return x.s === S.season; }).pop(); if (!r) return '';
  var L = (r.c || []).filter(function (x) { return x[1] === t.id; }), c = CIRCUITS[r.ci] || {}, pts = L.reduce(function (a, x) { return a + (x[3] || 0); }, 0);
  var g = S.mgr && S.mgr.gol && S.mgr.gol.s === S.season ? S.mgr.gol.log.filter(function (e) { return e.r === r.r; })[0] : null;
  return '<div class="hqx-rec"><span class="chk" aria-hidden="true"></span><div class="g"><small>Last race · R' + (r.r + 1) + (g ? ' · sponsor ' + (g.met ? '✓' : '✗') : '') + '</small><b>' + esc(c.name || '') + '</b></div><div class="res">' +
    L.map(function (x) { var p = x[2]; return '<span class="' + (!p ? 'x' : p <= 3 ? 'w' : p <= 10 ? 'p' : '') + '">' + (p ? 'P' + p : 'DNF') + '</span>'; }).join('') + '</div><span class="pt">+' + pts + '</span></div>';
}
/* the constructors' place after every round of this season, from the race records */
function hqxTrace(S, t) {
  var rr = (S.rr || []).filter(function (x) { return x.s === S.season; }); if (rr.length < 2) return '';
  var tot = {}, out = [];
  rr.forEach(function (r) { (r.c || []).forEach(function (x) { tot[x[1]] = (tot[x[1]] || 0) + (x[3] || 0); }); var ids = S.teams.map(function (u) { return u.id; }).sort(function (a, b) { return (tot[b] || 0) - (tot[a] || 0) || a - b; }); out.push(ids.indexOf(t.id) + 1); });
  var N = S.teams.length, W = 300, H = 46, x = function (i) { return 4 + i * (W - 8) / Math.max(1, out.length - 1); }, y = function (p) { return 4 + (p - 1) * (H - 8) / Math.max(1, N - 1); };
  var d = out.map(function (p, i) { return (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(p).toFixed(1); }).join(' '), lp = out[out.length - 1];
  var grid = [1, Math.ceil(N / 2), N].map(function (p) { return '<line x1="0" x2="' + W + '" y1="' + y(p) + '" y2="' + y(p) + '" stroke="rgba(255,255,255,.08)"/>'; }).join('');
  return '<div class="hqx-tr2"><small><span>Season trace</span><span>best P' + Math.min.apply(null, out) + ' · now P' + lp + '</span></small><svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none">' + grid +
    '<path d="' + d + '" fill="none" stroke="var(--tc)" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><circle cx="' + x(out.length - 1) + '" cy="' + y(lp) + '" r="3.5" fill="#f5c518"/></svg></div>';
}
function hqxH2H(S, t) {
  var L = mhqMyDrivers(S, t); if (L.length < 2) return '';
  var a = L[0], b = L[1], wa = 0, wb = 0;
  (S.rr || []).filter(function (r) { return r.s === S.season; }).forEach(function (r) {
    var A = (r.c || []).filter(function (x) { return x[0] === a.name; })[0], B = (r.c || []).filter(function (x) { return x[0] === b.name; })[0]; if (!A || !B) return;
    var pa = A[2] || 99, pb = B[2] || 99; if (pa < pb) wa++; else if (pb < pa) wb++;
  });
  if (!wa && !wb) return '';
  var tot = wa + wb, ln = function (d) { var s = String(d.name || ''); return s.slice(s.lastIndexOf(' ') + 1); };
  return '<div class="hqx-h2h"><div><small>' + esc(ln(a)) + '</small><b>' + wa + '</b></div><div class="mid"><small>Race head to head</small><div class="bar2"><i style="width:' + (100 * wa / tot) + '%;background:var(--tc)"></i><i style="width:' + (100 * wb / tot) + '%;background:#94a3b8"></i></div></div><div style="text-align:right"><small>' + esc(ln(b)) + '</small><b>' + wb + '</b></div></div>';
}
(function () {
  if (typeof hqxGarage === 'function') { var g0 = hqxGarage; hqxGarage = function (S, t) { var h = g0.apply(this, arguments), tr = hqxTrace(S, t); return tr ? h.replace('</section>', tr + '</section>') : h; }; }
  if (typeof hqxDrivers === 'function') { var d0 = hqxDrivers; hqxDrivers = function (S, t) { var h = d0.apply(this, arguments); return h ? h + hqxH2H(S, t) : h; }; }
  mhqHQ = function (S, t) {
    var h = hqxCss() + hqxCss2() + (typeof golCss === 'function' ? golCss() : '') + '<div class="hqx stack" style="--tc:' + t.color + '">' + hqxHero(S, t) + hqxRecap(S, t) + hqxGarage(S, t) + hqxMissions(S, t) + hqxDrivers(S, t);
    h += '<div class="hqx-sec">R&amp;D</div><div class="hqx-rd" data-act="mhq-tab" data-v="car">' + mhqProjMini(S, t) + '</div>';
    h += hqxTower(S, t) + hqxFeed(S);
    if (S.round < seasonRounds(S)) h += '<button class="btn wide" data-act="mgr-ff">Simulate to the end of the season</button>';
    return h + '</div>';
  };
})();
/* ===== 2.41.4: HQ up to the Staff tab's level =====
   No plain white cards left: drivers as rating cards in the team's colours (OVR, helmet, form on a dark strip), missions as full
   colour cards with a coin reward, R&D as the blueprint bay, the last race as a chequered banner, the head-to-head as a VS
   banner and the paddock as a dark ticker. Same data as 2.41.3. */
function hqxCss3() {
  return '<style>' +
    '.hq3-card{position:relative;overflow:hidden;border-radius:16px;color:#fff;box-shadow:0 10px 22px -14px rgba(0,0,0,.55)}.hq3-card:before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(135deg,rgba(255,255,255,.06) 0 5px,transparent 5px 10px);pointer-events:none}' +
    '.hq3-card>*{position:relative;z-index:1}' +
    /* drivers */
    '.hq3-drs{display:grid;grid-template-columns:1fr 1fr;gap:10px}.hq3-dr{padding:12px;cursor:pointer;background:linear-gradient(160deg,color-mix(in srgb,var(--tc) 85%,#fff 0%),color-mix(in srgb,var(--tc) 35%,#0b0f22))}' +
    '.hq3-dr:after{content:"";position:absolute;right:-30px;top:-30px;width:110px;height:110px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.35),transparent 65%);z-index:0}' +
    '.hq3-dr .num{position:absolute;right:6px;bottom:44px;font:900 italic 74px/1 var(--disp);color:rgba(255,255,255,.13);z-index:0}' +
    '.hq3-dr .r{display:flex;justify-content:space-between;align-items:flex-start}.hq3-dr .r b{font:900 italic 40px/.9 var(--disp);text-shadow:0 2px 0 rgba(0,0,0,.25)}.hq3-dr .r small{display:block;font:800 10px/1.2 var(--body);letter-spacing:.12em;text-transform:uppercase;opacity:.85;margin-top:4px}' +
    '.hq3-hm{width:54px;height:54px;border-radius:50%;display:grid;place-items:center;background:rgba(0,0,0,.25);border:2px solid rgba(255,255,255,.5)}.hq3-hm svg{width:44px;height:44px}' +
    '.hq3-dr .nm{margin-top:10px;font:900 italic 18px/1.05 var(--disp);text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 1px 0 rgba(0,0,0,.3)}.hq3-dr .nm small{display:block;font:600 11px/1.3 var(--body);text-transform:none;font-style:normal;opacity:.85}' +
    '.hq3-dr .ft{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.hq3-dr .ft span{font:700 10px/1 var(--body);padding:4px 7px;border-radius:999px;background:rgba(0,0,0,.3)}' +
    '.hq3-dr .hqx-form{margin:10px -12px -12px;padding:8px 12px;background:rgba(0,0,0,.35)}.hq3-dr .hqx-form i{background:rgba(255,255,255,.12);color:#fff}.hq3-dr .hqx-form i.o{background:rgba(255,255,255,.18)}' +
    /* missions */
    '.hq3-q{display:flex;align-items:center;gap:12px;padding:14px;cursor:pointer;background:linear-gradient(135deg,var(--q1),var(--q2))}' +
    '.hq3-q .lg{flex:none;width:46px;height:46px;border-radius:12px;display:grid;place-items:center;font:900 16px/1 var(--disp);background:rgba(255,255,255,.18);border:2px solid rgba(255,255,255,.45)}' +
    '.hq3-q .g{flex:1;min-width:0}.hq3-q .g small{display:block;font:800 10px/1.2 var(--body);letter-spacing:.12em;text-transform:uppercase;opacity:.85}.hq3-q .g b{display:block;font:900 italic 17px/1.15 var(--disp);text-transform:uppercase;margin-top:3px}.hq3-q .g em{display:block;font-style:normal;font-size:12px;opacity:.8;margin-top:3px}' +
    '.hq3-q .bar3{height:6px;border-radius:3px;background:rgba(0,0,0,.3);margin-top:7px;overflow:hidden}.hq3-q .bar3 i{display:block;height:100%;background:#fff;border-radius:3px}' +
    '.hq3-rw{flex:none;display:grid;justify-items:center;gap:4px;min-width:68px;padding:8px 8px;border-radius:12px;background:rgba(0,0,0,.28)}.hq3-rw b{font:900 italic 17px/1 var(--disp)}.hq3-rw small{font:700 9px/1 var(--body);letter-spacing:.08em;text-transform:uppercase;opacity:.75}' +
    '.hq3-coin{width:26px;height:26px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff3b0,#f5c518 55%,#a87b00);box-shadow:0 2px 6px rgba(0,0,0,.35),inset 0 -2px 0 rgba(0,0,0,.2);display:grid;place-items:center;font:900 13px/1 var(--disp);color:#6b4e00}' +
    /* R&D blueprint */
    '.hq3-rd{display:flex;align-items:center;gap:14px;padding:14px;cursor:pointer;background:linear-gradient(rgba(255,255,255,.05) 1px,transparent 1px) 0 0/18px 18px,linear-gradient(90deg,rgba(255,255,255,.05) 1px,transparent 1px) 0 0/18px 18px,linear-gradient(160deg,#173058,#0e1b33)}.hq3-rd:before{display:none}' +
    '.hq3-rd svg.ring{flex:none;width:64px;height:64px}.hq3-rd .g{flex:1;min-width:0}.hq3-rd .g small{display:block;font:800 10px/1.2 var(--body);letter-spacing:.12em;text-transform:uppercase;color:#8fc7ff}.hq3-rd .g b{display:block;font:900 italic 19px/1.1 var(--disp);text-transform:uppercase;margin-top:3px}.hq3-rd .g em{display:block;font-style:normal;font-size:12px;color:#c8d6ee;margin-top:3px}' +
    '.hq3-rd .tag{display:inline-block;margin-top:6px;font:800 10px/1 var(--body);padding:4px 8px;border-radius:999px;background:var(--hq-y);color:#151a33}' +
    /* recap */
    '.hq3-rec{display:flex;align-items:center;gap:12px;padding:12px 14px 12px 40px;background:linear-gradient(90deg,#151a33,#1f2547)}.hq3-rec:before{display:none}' +
    '.hq3-rec .chk{position:absolute;left:0;top:0;bottom:0;width:26px;height:auto;border:0;border-radius:0;background:conic-gradient(#fff 25%,#111 0 50%,#fff 0 75%,#111 0) 0 0/13px 13px;z-index:1}' +
    '.hq3-rec .g{flex:1;min-width:0}.hq3-rec .g small{display:block;font:800 10px/1.2 var(--body);letter-spacing:.1em;text-transform:uppercase;color:var(--hq-y)}.hq3-rec .g b{display:block;font:900 italic 16px/1.15 var(--disp);text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.hq3-rec .res{display:flex;gap:5px}.hq3-rec .res span{font:900 italic 15px/1 var(--disp);padding:7px 8px;border-radius:8px;background:rgba(255,255,255,.12)}.hq3-rec .res span.w{background:#f5c518;color:#3d2e00}.hq3-rec .res span.p{background:#30a46c}.hq3-rec .res span.x{background:#e5484d}' +
    '.hq3-rec .pt{font:900 italic 18px/1 var(--disp);color:#8ff0bd}' +
    /* VS */
    '.hq3-vs{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding:0;background:#151a33}.hq3-vs:before{display:none}.hq3-vs .s{padding:12px 14px}.hq3-vs .s small{display:block;font:800 10px/1.2 var(--body);letter-spacing:.1em;text-transform:uppercase;opacity:.75}.hq3-vs .s b{font:900 italic 30px/1 var(--disp)}' +
    '.hq3-vs .a{background:linear-gradient(90deg,color-mix(in srgb,var(--tc) 70%,#151a33),transparent)}.hq3-vs .b{text-align:right;background:linear-gradient(270deg,rgba(148,163,184,.45),transparent)}' +
    '.hq3-vs .v{font:900 italic 22px/1 var(--disp);color:var(--hq-y);padding:0 6px;text-shadow:0 0 12px rgba(245,197,24,.6)}.hq3-vs .cap{grid-column:1/-1;text-align:center;font:800 10px/1 var(--body);letter-spacing:.12em;text-transform:uppercase;opacity:.6;padding:0 0 8px}' +
    /* paddock ticker */
    '.hq3-feed{background:#151a33}.hq3-feed:before{display:none}.hq3-feed .hqx-n{border-top:1px solid rgba(255,255,255,.07);border-left:4px solid var(--kc)}.hq3-feed .hqx-n b{color:#fff}.hq3-feed .hqx-n small{color:#fff}' +
    '.hq3-ff{display:block;width:100%;padding:14px;border:0;border-radius:14px;font:900 italic 14px/1 var(--disp);text-transform:uppercase;letter-spacing:.06em;color:#151a33;background:repeating-linear-gradient(-45deg,#f5c518 0 14px,#ffd84a 14px 28px);box-shadow:0 8px 18px -10px rgba(245,197,24,.9);cursor:pointer}' +
    '</style>';
}
function hq3Drivers(S, t) {
  var ds = driverStandings(S), L = mhqMyDrivers(S, t); if (!L.length) return '';
  return '<div class="hqx-sec">Your drivers<span>championship</span></div><div class="hq3-drs">' + L.map(function (d) {
    var nm = String(d.name || ''), sp = nm.lastIndexOf(' '), first = sp > 0 ? nm.slice(0, sp) : '', last = sp > 0 ? nm.slice(sp + 1) : nm;
    return '<div class="hq3-card hq3-dr hqx-dr" data-act="mhq-tab" data-v="drv"><span class="num">' + (d.num != null ? d.num : '') + '</span><div class="r"><div><b>' + ovr(d) + '</b><small>Driver</small></div><span class="hq3-hm hm">' + (typeof helmetSVG === 'function' ? helmetSVG(d, 44) : '') + '</span></div>' +
      '<div class="nm">' + esc(last) + '<small>' + esc(first) + '</small></div><div class="ft"><span>P' + (ds.indexOf(d) + 1) + ' WDC</span><span>' + (d.pts || 0) + ' pts</span></div>' + hqxForm(S, d) + '</div>';
  }).join('') + '</div>' + hq3VS(S, t);
}
function hq3VS(S, t) {
  var L = mhqMyDrivers(S, t); if (L.length < 2) return '';
  var a = L[0], b = L[1], wa = 0, wb = 0;
  (S.rr || []).filter(function (r) { return r.s === S.season; }).forEach(function (r) { var A = (r.c || []).filter(function (x) { return x[0] === a.name; })[0], B = (r.c || []).filter(function (x) { return x[0] === b.name; })[0]; if (!A || !B) return; var pa = A[2] || 99, pb = B[2] || 99; if (pa < pb) wa++; else if (pb < pa) wb++; });
  if (!wa && !wb) return '';
  var ln = function (d) { var s = String(d.name || ''); return s.slice(s.lastIndexOf(' ') + 1); };
  return '<div class="hq3-card hq3-vs hqx-h2h"><div class="s a"><small>' + esc(ln(a)) + '</small><b>' + wa + '</b></div><span class="v">VS</span><div class="s b"><small>' + esc(ln(b)) + '</small><b>' + wb + '</b></div><div class="cap">Race head to head</div></div>';
}
function hq3Missions(S, t) {
  var h = '';
  if (typeof golOn === 'function' && golOn(S) && S.round < seasonRounds(S)) {
    var g = golGoals(S)[t.id];
    if (g) { var st = golState(S), met = st.log.filter(function (x) { return x.met; }).length, hue = Math.floor(hashS(g.sp + ':hue') * 360), w = String(g.sp).split(' ');
      h += '<div class="hq3-card hq3-q hqx-q" style="--q1:hsl(' + hue + ',65%,46%);--q2:hsl(' + ((hue + 40) % 360) + ',60%,22%)" data-act="mhq-tab" data-v="fin"><span class="lg">' + esc((w[0][0] + (w[1] ? w[1][0] : '')).toUpperCase()) + '</span><div class="g"><small>Sponsor mission · R' + (S.round + 1) + '</small><b>' + esc(golText(S, g)) + '</b><em>' + esc(g.sp) + ' · ' + met + '/' + st.log.length + ' met</em></div><div class="hq3-rw"><span class="hq3-coin">$</span><b>+' + payTxt(golValue(S, t, g)) + '</b></div></div>'; }
  }
  var ob = typeof golOb === 'function' ? golOb(S) : null;
  if (ob) { var r = golObNow(S, t, ob), pc = ob.k === 'beat' ? (r.ok ? 100 : 30) : clamp(100 * r.have / Math.max(1, r.need), 0, 100), prog = ob.k === 'beat' ? (r.ok ? 'Ahead now · P' + r.have + ' vs P' + r.need : 'Behind · P' + r.have + ' vs P' + r.need) : r.have + ' of ' + r.need + (r.ok ? ' · done' : '');
    h += '<div class="hq3-card hq3-q hqx-q" style="--q1:#e10600;--q2:#4a0200" data-act="mhq-tab" data-v="fin"><span class="lg">★</span><div class="g"><small>Board objective · S' + S.season + '</small><b>' + esc(golObText(S, ob)) + '</b><em>' + prog + '</em><div class="bar3"><i style="width:' + pc + '%"></i></div></div><div class="hq3-rw"><b>' + (r.ok ? '✓' : '+' + GOL.patUp) + '</b><small>' + (r.ok ? 'done' : 'patience') + '</small></div></div>'; }
  return h ? '<div class="hqx-sec">Missions</div><div class="hqx-mis">' + h + '</div>' : '';
}
function hq3RD(S, t) {
  var inner = mhqProjMini(S, t), m = inner.match(/<b>([^<]*)<\/b><span class="mono dim">([^<]*)<\/span>/), w = inner.match(/width:([0-9.]+)%/), rd = inner.match(/(\d+) parts? ready to build/);
  if (!m) return '<div class="hqx-sec">R&amp;D</div><div class="hq3-card hq3-rd" data-act="mhq-tab" data-v="car"><div class="g" style="color:#fff">' + inner + '</div></div>';
  var p = clamp(w ? +w[1] / 100 : 0, 0, 1), C = 2 * Math.PI * 26;
  var ring = '<svg class="ring" viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="7"/><circle cx="32" cy="32" r="26" fill="none" stroke="#1fa8e0" stroke-width="7" stroke-linecap="' + (p > 0 ? 'round' : 'butt') + '" stroke-dasharray="' + (C * p).toFixed(1) + ' ' + C.toFixed(1) + '" transform="rotate(-90 32 32)"/><text x="32" y="37" text-anchor="middle" font-size="15" font-weight="900" fill="#fff">' + Math.round(p * 100) + '%</text></svg>';
  var nm = m[1].replace(/^Designing:\s*/, '');
  return '<div class="hqx-sec">R&amp;D</div><div class="hq3-card hq3-rd" data-act="mhq-tab" data-v="car">' + ring + '<div class="g"><small>' + (/^Designing/.test(m[1]) ? 'In the wind tunnel' : 'Development') + '</small><b>' + esc(nm) + '</b><em>' + esc(m[2]) + ' of design work</em>' + (rd ? '<span class="tag">' + rd[1] + ' part' + (rd[1] === '1' ? '' : 's') + ' ready to build →</span>' : '') + '</div></div>';
}
(function () {
  if (typeof hqxRecap === 'function') { var r0 = hqxRecap; hqxRecap = function (S, t) { var h = r0.apply(this, arguments); return h.replace('<div class="hqx-rec">', '<div class="hq3-card hq3-rec hqx-rec">'); }; }
  if (typeof hqxFeed === 'function') { var f0 = hqxFeed; hqxFeed = function (S) { var h = f0.apply(this, arguments); return h.replace('<div class="hqx-feed">', '<div class="hq3-card hq3-feed hqx-feed">'); }; }
  mhqHQ = function (S, t) {
    var h = hqxCss() + hqxCss2() + hqxCss3() + (typeof golCss === 'function' ? golCss() : '') + '<div class="hqx stack" style="--tc:' + t.color + '">' + hqxHero(S, t) + hq3Missions(S, t) + hq3Drivers(S, t) + hqxRecap(S, t) + hqxGarage(S, t) + hq3RD(S, t);
    h += hqxTower(S, t) + hqxFeed(S);
    if (S.round < seasonRounds(S)) h += '<button class="hq3-ff" data-act="mgr-ff">⏩ Simulate to the end of the season</button>';
    return h + '</div>';
  };
})();
