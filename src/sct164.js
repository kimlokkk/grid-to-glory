'use strict';
/* ===== 2.69.0: scouting for the principal =====
   Before: as a principal the Drivers tab showed the 10 best names of the market (rating, age, asking pay) and nothing else: no
   profile, no potential, no way to follow a driver whose contract still runs, and an offer made no noise in the paddock.
   Now (player: "macamana aku nak scout, tengok details driver"; "awal awal maybe tunjuk sikit sikit je"):
   1. Scouting replaces the market strip: filters (market, watchlist, F1, reserves, F2, F3 juniors), a sort, and a swipeable
      rail of cards, a few at first with "more" at the end. A tap opens the scout report.
   2. What you know of a driver comes in four levels. Unknown: a rating band, no potential. Seen: the rating, a range of stars
      and his type. Scouted: every attribute, the stars, his contract. Full file: the ceiling as a number and the Paddock file.
      A driver on the F1 grid is a full file (since 3.10.0: he is on television every week); one who raced there before starts as
      Scouted; your own drivers are a full file. Watching a driver (SCT.slots scouts) adds a point each race your team runs: SCT.need points
      lift him one level. What a scout learns stays learned.
   3. Rumours (the player's choice "B"): an offer to another team's driver makes the news once a season (the approach, then
      his answer). No effect on the answer. At the start of a season, a watched driver whose contract ends that year is flagged.
   Bands and ranges come from fixed hashes: they never change on reload and never move with the game's dice. ===== */
var SCT = { v: 1, off: false, slots: 4, need: [2, 5, 9], first: 8, more: 8,
  lv: ['Unknown', 'Seen', 'Scouted', 'Full file'],
  filters: [['mk', 'Market'], ['w', 'Watchlist'], ['f1', 'F1 grid'], ['res', 'Reserves'], ['f2', 'F2'], ['f3', 'F3 juniors']],
  sorts: [['ovr', 'Rating'], ['pot', 'Stars'], ['age', 'Age']] };
function sctOn(S) { return !!(!SCT.off && S && typeof drvTeam === 'function' && drvTeam(S)); }
function sctState(S) { var m = S.mgr; if (!m.sct || m.sct.v !== SCT.v) m.sct = { v: SCT.v, w: [], p: {}, n: {}, fl: {} }; return m.sct; }
/* where a driver is: league, reserve or not, team */
function sctWhere(S, d) {
  var r = null;
  ['f1', 'f2', 'f3'].some(function (l) { var v = worldView(S, l); if (v.drivers.indexOf(d) >= 0) { r = { l: l, res: false, t: v.teams[d.team] || null, i: v.drivers.indexOf(d) }; return true; } if (v.reserves.indexOf(d) >= 0) { r = { l: l, res: true, t: null, i: -1 }; return true; } return false; });
  return r;
}
function sctFind(S, uid) { var r = null; ['f1', 'f2', 'f3'].some(function (l) { var v = worldView(S, l); return v.drivers.concat(v.reserves).some(function (d) { if (d && d.uid === uid) { r = d; return true; } return false; }); }); return r; }
function sctMine(S, d) { var t = drvTeam(S); return !!(t && d.team === t.id && worldView(S, 'f1').drivers.indexOf(d) >= 0); }
/* what he is known for before any scouting */
function sctBase(S, d) {
  if (sctMine(S, d)) return 3;
  var w = sctWhere(S, d); if (w && w.l === 'f1' && !w.res) return 3;   /* 3.10.0: he races on television every week, nothing to scout */
  var m = S.mgr, last = (m.since || S.season) - 1;
  var raced = (d.worldHistory || []).some(function (h) { return h.league === 'f1' && h.starts > 0 && h.season <= last && h.season >= last - 8; });
  return raced ? 2 : 0;
}
function sctSteps(p) { var n = 0; SCT.need.forEach(function (x) { if ((p || 0) >= x) n++; }); return n; }
function sctLevel(S, d) { var st = sctState(S); return Math.min(3, sctBase(S, d) + sctSteps(st.p[d.uid])); }
/* races still to go to the next level (null at the top or when nobody watches him) */
function sctToNext(S, d) {
  var st = sctState(S), b = sctBase(S, d), p = st.p[d.uid] || 0; if (b + sctSteps(p) >= 3) return null;
  var nx = SCT.need.filter(function (x) { return x > p; })[0]; return nx == null ? null : nx - p;
}
/* 3.10.0: a scout comes home when the file is full (or the driver races in F1, or stopped); gives the drivers he left */
function sctTidy(S) { if (!sctOn(S)) return []; var st = sctState(S), out = []; st.w = st.w.filter(function (u) { var d = sctFind(S, u); if (d && sctLevel(S, d) < 3) return true; if (d) out.push(d); return false; }); return out; }
function sctWatched(S, uid) { return sctState(S).w.indexOf(uid) >= 0; }
/* a rating band for an unknown driver: 6 wide, placed by a fixed hash so it never gives the number away */
function sctBand(d) { var o = ovr(d), off = 1 + Math.floor(hashS(d.uid + '|sctb') * 5); return [o - off, o - off + 6]; }
function sctStarRange(d) { var s = potStars(d.pot || ovr(d)), up = hashS(d.uid + '|scts') < 0.5; return up ? [s, Math.min(5, s + 1)] : [Math.max(1, s - 1), s]; }
function sctStarsTxt(n) { var h = ''; for (var i = 0; i < 5; i++) h += i < n ? '★' : '☆'; return h; }
function sctPotH(S, d, lv) {
  if (lv <= 0) return '<span class="sct-q">? ? ?</span>';
  if (lv === 1) { var r = sctStarRange(d); return r[0] === r[1] ? '<span class="sct-st">' + sctStarsTxt(r[0]) + '</span>' : '<span class="sct-st rng">' + '★'.repeat(r[0]) + '<em>' + '★'.repeat(r[1] - r[0]) + '</em>' + '☆'.repeat(5 - r[1]) + '</span>'; }
  return '<span class="sct-st">' + sctStarsTxt(potStars(d.pot || ovr(d))) + '</span>';
}
function sctOvrH(d, lv) { if (lv > 0) return '<b>' + ovr(d) + '</b>'; var b = sctBand(d); return '<b class="band">' + b[0] + '<i>–</i>' + b[1] + '</b>'; }
function sctFrom(S, d) {
  var w = sctWhere(S, d); if (!w) return '';
  if (w.res) return w.l.toUpperCase() + ' reserve';
  if (w.l === 'f1') return w.t ? w.t.short : 'F1';
  return w.l.toUpperCase() + (w.t ? ' · ' + w.t.name : '');
}
function sctPips(lv) { var h = ''; for (var i = 1; i <= 3; i++) h += '<i class="' + (i <= lv ? 'on' : '') + '"></i>'; return '<span class="sct-pips" title="' + SCT.lv[lv] + '">' + h + '</span>'; }
/* the drivers a filter shows */
function sctList(S, f) {
  var t = drvTeam(S), out = [];
  var add = function (L) { L.forEach(function (d) { if (d && d.uid && d.uid !== S.playerUid && out.indexOf(d) < 0) out.push(d); }); };
  if (f === 'mk') add(drvMarket(S));
  else if (f === 'w') add(sctState(S).w.map(function (u) { return sctFind(S, u); }).filter(Boolean));
  else if (f === 'f1') add(worldView(S, 'f1').drivers.filter(function (d) { return d.team !== t.id; }));
  else if (f === 'res') add(worldView(S, 'f1').reserves);
  else { var v = worldView(S, f); add(v.drivers.concat(v.reserves)); }
  return out;
}
function sctSort(S, L, k) {
  var key = function (d) { var lv = sctLevel(S, d); if (k === 'age') return -d.age; if (k === 'pot') { if (lv <= 0) return -1; var r = lv === 1 ? sctStarRange(d) : [potStars(d.pot)]; return r[r.length - 1] * 100 + (lv > 0 ? ovr(d) : sctBand(d)[1]) / 10; } return lv > 0 ? ovr(d) : (sctBand(d)[0] + sctBand(d)[1]) / 2; };
  return L.slice().sort(function (a, b) { return key(b) - key(a) || a.name.localeCompare(b.name); });
}
/* contract line, as a principal reads it */
function sctConTxt(S, d) {
  var w = sctWhere(S, d);
  if (w && (w.res || w.l !== 'f1')) return w.res ? 'No race seat · on the market now' : w.l.toUpperCase() + ' driver' + (drvMarket(S).indexOf(d) >= 0 ? ' · ready for F1, on the market now' : '');
  if (!d.con) return 'No contract';
  if (d.con.end <= S.season) return 'Contract ends S' + d.con.end + ' · on the market now';
  return 'Contract to S' + d.con.end + ' · on the market in S' + d.con.end;
}
function sctTier(d, lv) { if (lv <= 0) return 'fog'; var r = ovr(d); return r >= 85 ? 'gold' : r >= 75 ? 'silver' : 'bronze'; }
function sctCard(S, d, y) {
  var lv = sctLevel(S, d), st = drvState(S), deal = st.deal[d.uid], mk = (SCT._mk || drvMarket(S)).indexOf(d) >= 0, w = sctWatched(S, d.uid), nm = d.name.split(' '), last = nm.pop(), a = st.ans[d.uid];
  var foot = deal ? '<button class="btn sm pri" data-act="drv-cancel" data-v="' + d.uid + '">✓ Signed · undo</button>' : mk ? '<button class="btn sm" data-act="drv-sign" data-v="' + d.uid + '|' + y + '">Offer</button>' : '<span class="sct-later">' + (d.con && d.con.end > S.season ? 'Market S' + d.con.end : (sctWhere(S, d) || {}).l === 'f3' ? 'Not F1-ready' : (sctWhere(S, d) || {}).l === 'f2' ? 'Not F1-ready' : '–') + '</span>';
  return '<div class="sct-c ' + sctTier(d, lv) + (deal ? ' signed' : '') + '"><div class="sct-hit" data-act="sct-open" data-v="' + d.uid + '"><div class="r">' + sctOvrH(d, lv) + '<span class="sct-av">' + (typeof helmetSVG === 'function' ? helmetSVG(d, 40) : '') + '</span></div>' +
    '<div class="nm">' + esc(last) + '<small>' + (typeof flagE === 'function' ? flagE(d.nat) + ' ' : '') + esc(nm.join(' ')) + ' · ' + d.age + '</small></div>' +
    '<div class="mid"><span class="sct-from">' + esc(sctFrom(S, d)) + '</span>' + sctPotH(S, d, lv) + '</div>' + sctOpsTag(S, d) +
    '<div class="kn">' + sctPips(lv) + '<span>' + SCT.lv[lv] + '</span></div>' + (a ? '<span class="sct-ans ' + (a.yes ? 'y' : 'n') + '">' + (a.yes ? '✓ Agreed' : '✗ ' + esc(a.why)) + '</span>' : '') + '</div>' +
    '<div class="ft"><button class="sct-eye' + (w ? ' on' : '') + '" data-act="sct-watch" data-v="' + d.uid + '" aria-label="' + (w ? 'Stop watching' : 'Watch') + '">' + (w ? '👁 Watching' : '👁 Watch') + '</button>' + foot + '</div></div>';
}
/* the Scouting building (ops139): its potential range shows on every card it covers, whatever the scouts know */
function sctOpsTag(S, d) {
  var t = drvTeam(S); if (typeof opsPot !== 'function' || typeof opsLvl !== 'function' || !t || !opsLvl(S, t, 'sco')) return '';
  var r = opsPot(S, d); if (!r) return ''; var b = SCT._pick, pick = b && b.uid === d.uid, x = function (v) { return clamp((v - 60) / 40 * 100, 0, 100).toFixed(0); };
  return '<div class="ops-pot' + (pick ? ' pick' : '') + '" title="' + (pick ? 'Scout pick: ' : '') + 'potential ' + opsPotTxt(r).slice(4) + '"><span class="l">' + (pick ? '★ POT' : 'POT') + '</span><span class="b"><u style="left:' + x(ovr(d)) + '%"></u><i style="left:' + x(r.lo) + '%;width:' + Math.max(0, x(r.hi) - x(r.lo)) + '%"></i></span><b>' + (r.x ? r.lo : r.lo + '–' + r.hi) + '</b></div>';
}
function sctOpsPick(S) {
  var t = drvTeam(S), best = null; SCT._pick = null; if (typeof opsPot !== 'function' || typeof opsLvl !== 'function' || !t || !opsLvl(S, t, 'sco')) return '';
  (SCT._mk || drvMarket(S)).slice(0, 10).forEach(function (d) { var r = opsPot(S, d); if (r && (!best || r.hi > best.hi)) best = { uid: d.uid, hi: r.hi }; });
  SCT._pick = best; return typeof opsCss === 'function' ? opsCss() : '';
}
function sctCss() {
  return '<style>' +
    '.sct{display:grid;gap:10px}.sct-top{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}.sct-sl{font:700 11px/1 var(--body);letter-spacing:.06em;text-transform:uppercase;opacity:.7}.sct-sl b{font-family:var(--mono)}' +
    '.sct-fl{display:flex;flex-wrap:wrap;gap:6px;padding:2px 0}.sct-fl::-webkit-scrollbar{display:none}.sct-fl button{flex:none;border:1px solid rgba(127,127,127,.25);background:var(--card,#fff);color:inherit;border-radius:999px;padding:7px 12px;font:700 12px/1 var(--body);cursor:pointer}.sct-fl button.on{background:var(--tc,#151a33);border-color:transparent;color:#fff}.sct-fl button small{opacity:.65;margin-left:4px;font-family:var(--mono)}' +
    '.sct-so{display:flex;gap:4px;align-items:center;font-size:11px;opacity:.85}.sct-so button{border:0;background:transparent;color:inherit;font:700 11px/1 var(--body);padding:4px 6px;border-radius:6px;cursor:pointer;opacity:.6}.sct-so button.on{opacity:1;background:rgba(127,127,127,.16)}' +
    '.sct-rail{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;padding:2px 2px 8px;margin:0 -2px;scrollbar-width:thin}.sct-c{flex:none;width:162px;scroll-snap-align:start;position:relative;border-radius:16px;color:#fff;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 6px 16px rgba(0,0,0,.18)}' +
    '.sct-c.gold{background:linear-gradient(160deg,#e6b422,#a8780a 70%,#6d4c00)}.sct-c.silver{background:linear-gradient(160deg,#9aa4b5,#5f6a80 70%,#394156)}.sct-c.bronze{background:linear-gradient(160deg,#c07a43,#86502a 70%,#55311a)}' +
    '.sct-c.fog{background:repeating-linear-gradient(135deg,rgba(255,255,255,.05) 0 6px,transparent 6px 12px),linear-gradient(160deg,#3a3f5c,#1d2140 75%)}.sct-c.fog .sct-av{filter:grayscale(1) brightness(.75)}.sct-c.signed{outline:3px solid #30a46c;outline-offset:-3px}' +
    '.sct-hit{padding:11px 11px 6px;cursor:pointer;flex:1}.sct-c .r{display:flex;justify-content:space-between;align-items:flex-start}.sct-c .r b{font:900 italic 34px/1 var(--disp);letter-spacing:-.02em}.sct-c .r b.band{font-size:22px;line-height:1.5}.sct-c .r b.band i{font-style:normal;opacity:.6;margin:0 1px}' +
    '.sct-av{width:42px;height:42px;border-radius:50%;background:rgba(0,0,0,.18);display:grid;place-items:center;overflow:hidden}.sct-av svg{width:40px;height:40px}' +
    '.sct-c .nm{font:900 italic 17px/1.1 var(--disp);text-transform:uppercase;margin-top:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sct-c .nm small{display:flex;align-items:center;gap:4px;font:600 11px/1.3 var(--body);text-transform:none;opacity:.85;margin-top:2px;white-space:nowrap;overflow:hidden}.sct-c .nm small img{width:16px;height:11px;border-radius:2px}' +
    '.sct-c .mid{display:flex;justify-content:space-between;align-items:center;gap:6px;margin-top:8px}.sct-from{font:700 10px/1.2 var(--body);background:rgba(0,0,0,.22);padding:3px 6px;border-radius:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:80px}' +
    '.sct-st{font-size:12px;letter-spacing:1px;color:#ffe27a;white-space:nowrap}.sct-st em{font-style:normal;opacity:.45}.sct-q{font:800 11px/1 var(--mono);opacity:.55;letter-spacing:2px}' +
    '.sct-c .kn{display:flex;align-items:center;gap:6px;margin-top:8px;font:700 10px/1 var(--body);letter-spacing:.06em;text-transform:uppercase;opacity:.85}.sct-pips{display:inline-flex;gap:3px}.sct-pips i{width:14px;height:5px;border-radius:3px;background:rgba(255,255,255,.25)}.sct-pips i.on{background:#7ee2a8}' +
    '.sct-ans{display:block;margin-top:6px;font:700 10px/1.25 var(--body);padding:3px 6px;border-radius:6px;background:rgba(0,0,0,.25)}.sct-ans.y{color:#9ff0c0}.sct-ans.n{color:#ffb4b4}' +
    '.sct-c .ft{display:flex;gap:6px;padding:8px 10px 10px;background:rgba(0,0,0,.2);align-items:center}.sct-c .ft .btn{flex:1;min-height:32px;padding:4px 6px}.sct-eye{flex:none;border:1px solid rgba(255,255,255,.35);background:transparent;color:#fff;border-radius:8px;font:700 11px/1 var(--body);padding:8px 7px;cursor:pointer}.sct-eye.on{background:#fff;color:#151a33}.sct-later{flex:1;text-align:center;font:700 10px/1.2 var(--body);opacity:.75}' +
    '.sct-more{flex:none;width:110px;border-radius:16px;border:2px dashed rgba(127,127,127,.35);background:transparent;color:inherit;display:grid;place-items:center;font:800 13px/1.3 var(--body);cursor:pointer;text-align:center;padding:10px}.sct-more small{display:block;opacity:.6;font-weight:600}' +
    '.sct-empty{padding:16px;border-radius:14px;border:1px dashed rgba(127,127,127,.35);font-size:13px;opacity:.8}.sct-note{font-size:12px;opacity:.65;margin:0}' +
    /* the report */
    '.sctr{display:grid;gap:12px}.sctr-hero{position:relative;overflow:hidden;border-radius:16px;color:#fff;padding:14px;background:radial-gradient(120% 90% at 100% 0%,color-mix(in srgb,var(--tc) 60%,transparent),transparent 60%),linear-gradient(160deg,#1f2547,#0f1226)}' +
    '.sctr-hero .ey{font:700 10px/1 var(--body);letter-spacing:.14em;text-transform:uppercase;opacity:.7}.sctr-hero h2{margin:6px 0 2px;font:900 italic 24px/1.05 var(--disp);text-transform:uppercase}.sctr-hero .sub{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:12px;opacity:.85}.sctr-hero .sub img{width:18px;height:12px;border-radius:2px}' +
    '.sctr-hero h2,.sctr-hero .sub{padding-right:72px}.sctr-h{font:800 italic 13px/1 var(--disp);text-transform:uppercase;letter-spacing:.08em;margin:0 2px 8px}.sctr-hero .hm{position:absolute;right:10px;top:10px;width:64px;height:64px}.sctr-hero .hm svg{width:64px;height:64px}' +
    '.sctr-kn{display:flex;align-items:center;gap:8px;margin-top:10px;font:700 11px/1.2 var(--body)}.sctr-kn .sct-pips i{width:22px;height:6px}' +
    '.sctr-g{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.sctr-g>div{background:var(--card,#fff);border:1px solid rgba(127,127,127,.18);border-radius:12px;padding:9px 10px;min-width:0}.sctr-g small{display:block;font-size:10px;letter-spacing:.06em;text-transform:uppercase;opacity:.6}.sctr-g b{display:block;font:800 17px/1.2 var(--mono);margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sctr-g b.t{font:800 13px/1.3 var(--body);white-space:normal}.sctr-g .sct-st{color:#d39b00;font-size:14px}' +
    '.sctr-at{display:grid;gap:7px;background:var(--card,#fff);border:1px solid rgba(127,127,127,.18);border-radius:14px;padding:12px}.sctr-at .row{display:grid;grid-template-columns:96px 1fr 30px;align-items:center;gap:8px;font-size:12px}.sctr-at .trk{height:7px;border-radius:4px;background:rgba(127,127,127,.18);overflow:hidden}.sctr-at .trk i{display:block;height:100%;border-radius:4px;background:var(--tc,#e10600)}.sctr-at .row b{font-family:var(--mono);text-align:right}' +
    '.sctr-at.lock{position:relative}.sctr-at.lock .trk i{background:rgba(127,127,127,.35)}.sctr-at.lock .row b{opacity:.4}.sctr-lock{font-size:12px;opacity:.75;margin:2px 0 0}' +
    '.sctr-notes{margin:0;padding:0 0 0 18px;display:grid;gap:4px;font-size:13px}.sctr-bt{display:grid;grid-template-columns:1fr 1fr;gap:8px}.sctr-bt .btn{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sctr-bt .btn.pri[data-act="sct-do"]{grid-column:1/-1;order:-1}' +
    '</style>';
}
/* the Scouting section of the Drivers tab */
function sctSection(S, t) {
  var st = sctState(S), f = UI.sctF || 'mk', k = UI.sctS || 'ovr', n = UI.sctN || SCT.first, y = UI.mhqY || 2, dst = drvState(S);
  var L = sctSort(S, sctList(S, f), k), seats = drvNext(S, t).length, pips = '';
  for (var i = 0; i < 2; i++) pips += '<i class="' + (i < seats ? 'on' : '') + '"></i>';
  var h = sctCss() + '<div class="hqx-sec">Scouting<span class="tab7-seats">Seats S' + (S.season + 1) + ' ' + pips + '</span></div><div class="sct">' +
    '<div class="sct-top"><span class="sct-sl">Scouts <b>' + st.w.length + '/' + SCT.slots + '</b> watching</span><div class="sct-so">Sort ' + SCT.sorts.map(function (x) { return '<button class="' + (k === x[0] ? 'on' : '') + '" data-act="sct-sort" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div></div>' +
    '<div class="sct-fl">' + SCT.filters.map(function (x) { var c = x[0] === f ? L.length : null; return '<button class="' + (f === x[0] ? 'on' : '') + '" data-act="sct-f" data-v="' + x[0] + '">' + x[1] + (c != null ? '<small>' + c + '</small>' : '') + '</button>'; }).join('') + '</div>' +
    '<div class="tab7-ctl"><div><small class="l">Pay offer</small><div class="stf-seg">' + [['fair', 'Fair'], ['plus', '+30%'], ['max', '+60%']].map(function (x) { return '<button class="' + (dst.lvl === x[0] ? 'on' : '') + '" data-act="drv-lvl" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div></div>' +
    '<div><small class="l">Years</small><div class="stf-seg">' + [1, 2, 3].map(function (q) { return '<button class="' + (y === q ? 'on' : '') + '" data-act="mhq-y" data-v="' + q + '">' + q + '</button>'; }).join('') + '</div></div></div>';
  if (!L.length) h += '<div class="sct-empty">' + (f === 'w' ? 'Nobody on the watchlist yet. Tap 👁 Watch on a card: a scout follows him every race and you learn more about him.' : 'Nobody here right now.') + '</div>';
  SCT._mk = drvMarket(S); h += sctOpsPick(S);
  if (L.length) h += '<div class="sct-rail">' + L.slice(0, n).map(function (d) { return sctCard(S, d, y); }).join('') + (L.length > n ? '<button class="sct-more" data-act="sct-more">Show ' + Math.min(SCT.more, L.length - n) + ' more<small>' + (L.length - n) + ' left</small></button>' : '') + '</div>';
  SCT._mk = null;
  h += '<p class="sct-note">Tap a card for the scout report. 👁 Watch puts a scout on him: each race your team runs teaches you more. Offers are only for drivers on the market; a contract that runs on puts him on the market in its last season.</p></div>';
  return h;
}
/* the scout report */
function sctReport(S, d) {
  var lv = sctLevel(S, d), w = sctWhere(S, d) || {}, t = w.t, col = t && t.color ? t.color : '#e10600', st = drvState(S), y = UI.mhqY || 2, mk = drvMarket(S).indexOf(d) >= 0, deal = st.deal[d.uid], watch = sctWatched(S, d.uid), nx = sctToNext(S, d);
  var ty = DTYPES[typeOf(d)] || DTYPES.all, best = ATTRS.concat(['fb']).slice().sort(function (a, b) { return d[b] - d[a]; }), L = typeof careerLeagueText === 'function' ? careerLeagueText(d) : '';
  var h = '<div class="sctr" style="--tc:' + col + '"><section class="sctr-hero"><span class="hm">' + (typeof helmetSVG === 'function' ? helmetSVG(d, 64) : '') + '</span><div class="ey">Scout report' + (d.num != null && w.l === 'f1' && !w.res ? ' · #' + d.num : '') + '</div><h2>' + esc(d.name) + '</h2>' +
    '<div class="sub">' + (typeof flagE === 'function' ? flagE(d.nat) : '') + ' ' + esc(typeof natName === 'function' ? natName(d.nat) : d.nat) + ' · ' + d.age + ' yrs · ' + esc(sctFrom(S, d)) + '</div>' +
    '<div class="sctr-kn">' + sctPips(lv) + '<span>' + SCT.lv[lv] + (nx != null ? (watch ? ' · ' + nx + ' more race' + (nx === 1 ? '' : 's') + ' to ' + SCT.lv[lv + 1] : ' · watch him to learn more') : '') + '</span></div></section>';
  h += '<div class="sctr-g"><div><small>Rating</small>' + (lv > 0 ? '<b>' + ovr(d) + '</b>' : '<b>' + sctBand(d).join('–') + '</b>') + '</div><div><small>Potential</small><b>' + sctPotH(S, d, lv) + '</b></div><div><small>Type</small><b class="t">' + (lv > 0 ? esc(ty.n) : '?') + '</b></div></div>' + (function () { var c = sctOpsPick(S), g = sctOpsTag(S, d); return g ? c + g : ''; })();
  /* attributes */
  var keys = ATTRS.concat(['fb']);
  h += '<div class="sctr-at' + (lv < 2 ? ' lock' : '') + '">' + keys.map(function (k) { var v = lv >= 2 ? d[k] : 60; return '<div class="row"><span>' + ATTRN[k] + '</span><span class="trk"><i style="width:' + clamp((v - 40) / 59 * 100, 4, 100).toFixed(0) + '%"></i></span><b>' + (lv >= 2 ? Math.round(d[k]) : '??') + '</b></div>'; }).join('') +
    (lv < 2 ? '<p class="sctr-lock">🔒 The attributes open at <b>Scouted</b>.</p>' : '') + '</div>';
  /* notes */
  var notes = [];
  if (lv >= 1) notes.push('Strongest: ' + ATTRN[best[0]] + (lv >= 2 ? ' (' + Math.round(d[best[0]]) + ')' : '') + '.');
  if (lv >= 2) notes.push('Weakest: ' + ATTRN[best[best.length - 1]] + ' (' + Math.round(d[best[best.length - 1]]) + ').');
  if (lv >= 2) notes.push(sctConTxt(S, d) + ((sctWhere(S, d) || {}).l === 'f1' && !(sctWhere(S, d) || {}).res && d.con && d.con.pay ? ' · paid ' + payTxt(d.con.pay) + '/yr' : '') + '.');
  else if (d.con && d.con.end > S.season) notes.push('Contract runs beyond this season.');
  if (lv >= 1 && L) notes.push(L + '.');
  if (lv >= 3) notes.push('Ceiling: about ' + Math.round((d.pot || ovr(d)) + (hashS(d.uid + '|sctc') < 0.5 ? 0 : (hashS(d.uid + '|sctd') < 0.5 ? -1 : 1))) + (d.age <= 25 ? '. Young enough to raise it by beating his car and his team-mate in F1.' : '.'));
  if (lv >= 2 && (d.ytLog || []).length) { var yl = d.ytLog[d.ytLog.length - 1]; notes.push('Ceiling moved ' + (yl.dv > 0 ? '+' : '') + yl.dv + ' after S' + yl.s + '.'); }
  if (st.ans[d.uid]) notes.push(st.ans[d.uid].yes ? 'He has agreed to your offer.' : 'He said no this season: ' + st.ans[d.uid].why + '.');
  if (!notes.length) notes.push('Almost nothing on file. A scout needs ' + SCT.need[0] + ' race weekends to see him properly.');
  h += '<div><div class="sctr-h">Scout notes</div><ul class="sctr-notes">' + notes.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>';
  /* buttons */
  h += '<div class="sctr-bt"><button class="btn" data-act="sct-watch" data-v="' + d.uid + '|m">' + (watch ? '👁 Stop watching' : '👁 Watch') + '</button>' +
    (deal ? '<button class="btn pri" data-act="sct-do" data-v="cancel|' + d.uid + '">✓ Signed · undo</button>' : mk ? '<button class="btn pri" data-act="sct-do" data-v="sign|' + d.uid + '|' + y + '">Offer · ' + y + ' yr · ' + ({ fair: 'fair pay', plus: '+30%', max: '+60%' })[st.lvl || 'fair'] + '</button>' : '') +
    (lv >= 3 && w.l && w.i >= 0 ? '<button class="btn" data-act="pd-driver" data-v="' + w.l + ':' + w.i + '">Paddock file</button>' : '') + '<button class="btn" data-act="mclose">Close</button></div></div>';
  return h;
}
/* a race your team ran: every watched driver is a point better known */
function sctRace(S) {
  if (!sctOn(S)) return; var st = sctState(S), k = S.season + ':' + S.round; if (st.last === k) return; st.last = k;
  st.w.forEach(function (u) { st.p[u] = (st.p[u] || 0) + 1; });
  sctTidy(S).forEach(function (d) { var w = sctWhere(S, d); if (w && w.l === 'f1' && !w.res) return; pushNews(S, { k: 'garage', kick: 'SCOUTING', t: drvTeam(S).id, head: 'Your scouts know ' + d.name + ' now', sub: 'His file is complete. The scout is free for another driver.' }); });
}
/* rumours: an offer to another team's driver, once a season (the approach, then his answer) */
function sctRumour(S, uid, a) {
  var t = drvTeam(S), d = sctFind(S, uid); if (!t || !d || !a || a.app == null) return;
  var st = sctState(S), key = S.season + ':' + uid, was = st.n[key], w = sctWhere(S, d) || {}, from = w.t && w.l === 'f1' && !w.res ? w.t : null, N = S.season + 1;
  if (a.yes && was !== 'yes') { st.n[key] = 'yes'; pushNews(S, { k: 'garage', kick: 'TRANSFER', t: t.id, head: d.name + ' agrees to join ' + t.name + ' for S' + N, sub: (from ? 'He leaves ' + from.name + ' when his contract ends. ' : '') + 'The deal is done; it takes effect in the winter.' }); }
  else if (!a.yes && !was) { st.n[key] = 'no'; pushNews(S, { k: 'garage', kick: 'RUMOUR', t: t.id, head: t.name + ' approach ' + d.name, sub: 'The paddock hears of an offer for S' + N + '. For now he says no: ' + (a.why || 'not yet') + '.' }); }
}
/* the start of a season: watched drivers whose contracts end this year are on the market now */
function sctSeason(S) {
  if (!sctOn(S)) return; var st = sctState(S), t = drvTeam(S); sctTidy(S);
  /* the best race drivers whose contracts end this year, in one story (3.10.0: no scout needed for them) */
  var L = worldView(S, 'f1').drivers.filter(function (d) { return d && d.con && d.con.end === S.season && d.team !== t.id; }).sort(function (a, b) { return ovr(b) - ovr(a); }).slice(0, 3).map(function (d) { return d.name; });
  if (L.length && !st.fl[S.season + ':mk']) { st.fl[S.season + ':mk'] = 1; pushNews(S, { k: 'garage', kick: 'SCOUTING', t: t.id, r: 0, head: 'On the market this season: ' + (L.length > 1 ? L.slice(0, -1).join(', ') + ' and ' : '') + L[L.length - 1], sub: 'Their contracts end in the winter. You can talk to them all season.' }); }
  Object.keys(st.fl).forEach(function (k) { if (+k.split(':')[0] < S.season - 2) delete st.fl[k]; });
  Object.keys(st.n).forEach(function (k) { if (+k.split(':')[0] < S.season - 2) delete st.n[k]; });
}
(function () {
  if (typeof mhqDrv === 'function') { var d0 = mhqDrv; mhqDrv = function (S, t) {
    var h = d0.apply(this, arguments);
    try { if (!sctOn(S)) return h;
      var a = h.indexOf('<div class="hqx-sec">Driver market'), b = h.indexOf('</p>', h.indexOf('<p class="stf-note">', a));
      if (a < 0 || b < 0) return h;
      return h.slice(0, a) + sctSection(S, t) + h.slice(b + 4);
    } catch (e) { return h; } }; }
  if (typeof drvOffer === 'function') { var o0 = drvOffer; drvOffer = function (S, uid, kind) { var a = o0.apply(this, arguments); try { if (!SCT.off && kind === 'sign') sctRumour(S, uid, a); } catch (e) { } return a; }; }
  if (typeof finishRace === 'function') { var f0 = finishRace; finishRace = function (S) { var r = f0.apply(this, arguments); try { if (S && S.mgr && leagueOf(S) === 'f1') sctRace(S); } catch (e) { } return r; }; }
  if (typeof startNewSeason === 'function') { var s0 = startNewSeason; startNewSeason = function (S) { var r = s0.apply(this, arguments); try { if (S && S.mgr) sctSeason(S); } catch (e) { } return r; }; }
  if (typeof A === 'undefined') return;
  A['sct-f'] = function (d) { UI.sctF = d.v; UI.sctN = SCT.first; render(); };
  A['sct-sort'] = function (d) { UI.sctS = d.v; render(); };
  A['sct-more'] = function () { UI.sctN = (UI.sctN || SCT.first) + SCT.more; render(); };
  A['sct-open'] = function (d) { var x = sctFind(S, d.v); if (!x) return; showModal(sctReport(S, x)); };
  A['sct-watch'] = function (d) {
    var p = String(d.v).split('|'), u = p[0], st = sctState(S), i, y = sctFind(S, u); sctTidy(S); i = st.w.indexOf(u);
    if (i >= 0) st.w.splice(i, 1); else if (!y || sctLevel(S, y) >= 3) { toast(y ? 'You already know all about ' + y.name + '.' : 'He is gone.'); return; } else if (st.w.length >= SCT.slots) { toast('All ' + SCT.slots + ' scouts are busy. Stop watching someone first.'); return; } else st.w.push(u);
    save(); if (p[1] === 'm') { var x = sctFind(S, u); if (x) showModal(sctReport(S, x)); render(); return; } render();
  };
  /* offer / undo from the report: the same actions as the cards, then the report again */
  A['sct-do'] = function (d) { var p = String(d.v).split('|'); if (p[0] === 'sign') A['drv-sign']({ v: p[1] + '|' + p[2] }); else A['drv-cancel']({ v: p[1] }); var x = sctFind(S, p[1]); if (x) showModal(sctReport(S, x)); };
})();
