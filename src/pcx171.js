'use strict';
/* ===== The manager console (responsive HQ and pit wall, desktop panels for the other tabs).
   Not the phone cards made wider: a desktop screen of its own, the way a pit wall or a management game lays out a PC.
   Shell      a status bar across the top (team, season and round, the numbers that matter, the race buttons), a slim rail
              on the left for the tabs, and a work area that fills the window without page scrolling.
   HQ         a dashboard of panels: the next race, the constructors' table with the board's line, your two drivers,
              the car against the grid and the design office, objectives, the paddock inbox.
   Tabs       each section becomes a panel with a title bar, in columns that scroll on their own (PCX_COLS).
   Weekend    the sessions on the rail, the cars side by side with the timing on the right, the calls along the bottom.
   Theme      light by default, dark on the moon button; kept on this computer only. ===== */
var PCX = { on: true, theme: 'lt' };
/* light or dark, kept on this computer only (not in the save) */
try { var _pt = localStorage.getItem('g2g_pcx_theme'); if (_pt === 'dk' || _pt === 'lt') PCX.theme = _pt; } catch (e) { }
function pcxCls() { return 'pcx mhq' + (PCX.theme === 'dk' ? '' : ' lt'); }
var PCX_SUN = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>';
var PCX_MOON = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>';
A['pcx-theme'] = function () { PCX.theme = PCX.theme === 'dk' ? 'lt' : 'dk'; try { localStorage.setItem('g2g_pcx_theme', PCX.theme); } catch (e) { } render(); };
function pcxOn() { return PCX.on && typeof pcOn === 'function' && pcOn(); }
// HQ and the live pit wall have tablet layouts independent of the other office tabs.
function pcxWide() { return PCX.on && typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(min-width:768px)').matches; }
function pcxRaceWide() { return pcxWide() && window.matchMedia('(min-height:520px)').matches; }
function pcxBadge(t) {
  return '<span class="pcx-badge">' + teamLogoT(t, 38) + '</span>';
}
function pcxCss() {
  return '<style>' +
    '.pcx{--xbg:#0a0d19;--xpn:#121729;--xpn2:#181e34;--xln:#232a45;--xdm:#8a93b5;--xink:#eef1fa;--xhi:#fff;--xh3:#c9cfe6;--xsh:#070912;--xrow:#1b2138;--xtk:#252c48;--xy:#f5c518;--xyt:#f5c518;--xme:#f5c5181a;--xmap:#f5c518;--xgd:#30a46c;--xbd:#e5484d;--xwn:#f5a524;--xhv:#ffffff0d;--xbh:#3a4470;--xfp:#1f6f4a;--xfpt:#fff;--xfx:#5a1d22;--xfxt:#ffb3b8;' +
    'color-scheme:dark;position:fixed;inset:0;z-index:5;display:grid;grid-template-columns:76px minmax(0,1fr);grid-template-rows:58px minmax(0,1fr);background:var(--xbg);color:var(--xink);font:13px/1.35 var(--body)}' +
    /* light: same layout, the game's cream paper and dark ink */
    '.pcx.lt{--xbg:#efebe3;--xpn:#fff;--xpn2:#f6f3ed;--xln:#e2dccf;--xdm:#6b7290;--xink:#151a33;--xhi:#0b0f22;--xh3:#3b4263;--xsh:#fff;--xrow:#eee9df;--xtk:#e7e2d7;--xy:#f5c518;--xyt:#a87a00;--xme:#f5c51833;--xmap:#151a33;--xgd:#1f8a57;--xbd:#d1343a;--xwn:#c77800;--xhv:#0000000a;--xbh:#b9b2a2;--xfp:#d8f0e3;--xfpt:#14603d;--xfx:#fbe1e2;--xfxt:#a3222a;color-scheme:light}' +
    '.pcx.lt .pcx-p{box-shadow:0 1px 2px #1b1f3a0d,0 4px 14px #1b1f3a0a}.pcx.lt .pcx-top{box-shadow:0 1px 0 var(--xln)}.pcx.lt .pcx-fm i.w{color:#111}' +
    '.pcx *{box-sizing:border-box}.pcx .mono{font-family:var(--mono)}' +
    /* status bar */
    '.pcx-top{grid-column:1/-1;display:flex;align-items:center;gap:18px;padding:0 16px 0 0;background:var(--xsh);border-bottom:1px solid var(--xln)}' +
    '.pcx-team{display:flex;align-items:center;gap:10px;height:100%;padding:0 18px;background:var(--tc);color:#fff;min-width:240px;clip-path:polygon(0 0,100% 0,calc(100% - 18px) 100%,0 100%)}' +
    '.pcx-team .tag{background:#fff;color:var(--tc)}.pcx-team b{font:900 italic 17px/1 var(--disp);text-transform:uppercase;letter-spacing:.01em;white-space:nowrap}.pcx-team small{display:block;font:600 10px/1.2 var(--body);opacity:.85;letter-spacing:.04em;text-transform:uppercase}' +
    '.pcx-rd{display:flex;flex-direction:column;gap:2px;padding-right:8px}.pcx-rd small{font:700 10px/1 var(--body);letter-spacing:.08em;text-transform:uppercase;color:var(--xdm)}.pcx-rd b{font:800 italic 15px/1 var(--disp);text-transform:uppercase;white-space:nowrap}' +
    '.pcx-kpis{display:flex;gap:2px;margin-left:auto}.pcx-kpi{padding:6px 14px;border-left:1px solid var(--xln);min-width:96px}.pcx-kpi small{display:block;font:700 9.5px/1 var(--body);letter-spacing:.08em;text-transform:uppercase;color:var(--xdm);margin-bottom:4px}.pcx-kpi b{font:700 16px/1 var(--mono)}.pcx-kpi em{font:600 11px var(--body);font-style:normal;color:var(--xdm);margin-left:5px}' +
    '.pcx-act{display:flex;gap:8px}.pcx-btn{border:1px solid var(--xln);background:var(--xpn2);color:var(--xink);border-radius:8px;padding:9px 14px;font:800 italic 12px/1 var(--disp);letter-spacing:.06em;text-transform:uppercase;cursor:pointer;white-space:nowrap}.pcx-btn:hover{border-color:var(--xbh)}.pcx-btn.pri{background:#e10600;border-color:#e10600;color:#fff}.pcx-btn.pri:hover{background:#ff1a12}.pcx-btn.gh{background:transparent}.pcx-thm{display:grid;place-items:center;padding:7px 10px}' +
    /* rail */
    '.pcx-rail{display:flex;flex-direction:column;gap:4px;padding:10px 8px;background:var(--xsh);border-right:1px solid var(--xln)}.pcx-rail button{display:flex;flex-direction:column;align-items:center;gap:4px;border:0;background:none;color:var(--xdm);padding:10px 0;border-radius:10px;cursor:pointer;font:700 9.5px/1 var(--body);letter-spacing:.06em;text-transform:uppercase}' +
    '.pcx-rail button svg{width:22px;height:22px}.pcx-rail button:hover{color:var(--xink);background:var(--xhv)}.pcx-rail button.on{color:var(--xhi);background:var(--xpn2);box-shadow:inset 3px 0 0 var(--xy)}.pcx-rail .sp{flex:1}' +
    /* work area */
    '.pcx-main{overflow:auto;padding:14px;min-height:0}.pcx-main.light{background:#f7f4ee;color:#151a33}' +
    /* the tabs' own cards are drawn for paper, so their work area stays light under the dark shell too */
    '.pcx:not(.lt) .pcx-main.light{--xbg:#efebe3;--xpn:#fff;--xpn2:#f6f3ed;--xln:#e2dccf;--xdm:#6b7290;--xink:#151a33;--xhi:#0b0f22;--xh3:#3b4263;--xhv:#0000000a;color-scheme:light}' +
    '.pcx-main.light .hub6,.pcx-main.light .snav,.pcx-main.light .bnav{display:none}' +
    /* panels */
    '.pcx-p{background:var(--xpn);border:1px solid var(--xln);border-radius:12px;display:flex;flex-direction:column;min-height:0;overflow:hidden}' +
    '.pcx-ph{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 14px;border-bottom:1px solid var(--xln);background:linear-gradient(180deg,var(--xhv),transparent)}' +
    '.pcx-ph h3{margin:0;font:800 11px/1 var(--body);letter-spacing:.12em;text-transform:uppercase;color:var(--xh3);display:flex;align-items:center;gap:8px}.pcx-ph h3:before{content:"";width:3px;height:12px;border-radius:2px;background:var(--xy)}' +
    '.pcx-ph a,.pcx-ph button{border:0;background:none;color:var(--xdm);font:700 11px/1 var(--body);cursor:pointer;padding:0}.pcx-ph a:hover,.pcx-ph button:hover{color:var(--xink)}' +
    '.pcx-pb{padding:12px 14px;min-height:0;overflow:auto;flex:1}' +
    /* HQ grid */
    '.pcx-hq{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));grid-template-rows:minmax(0,1.15fr) minmax(0,1fr);gap:12px;height:100%;min-height:640px}' +
    '.pcx-hq>.c4{grid-column:span 4}.pcx-hq>.c3{grid-column:span 3}.pcx-hq>.c5{grid-column:span 5}' +
    /* next race */
    '.pcx-nx .map{flex:1;min-height:0;display:grid;place-items:center;padding:6px 0}.pcx-nx .map svg{width:100%;max-width:360px;height:100%;max-height:170px}' +
    '.pcx-nx h2{margin:0;font:900 italic 26px/1.05 var(--disp);text-transform:uppercase;display:flex;align-items:center;gap:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pcx-nx .loc{color:var(--xdm);margin-top:4px}' +
    '.pcx-nx .rd{font:800 11px/1 var(--body);letter-spacing:.1em;text-transform:uppercase;color:var(--xyt);margin-bottom:8px}'+
    '.pcx-nx .map path:first-child{stroke:var(--xmap)}' +
    '.pcx-facts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}.pcx-facts div{background:var(--xpn2);border:1px solid var(--xln);border-radius:8px;padding:8px}.pcx-facts small{display:block;font:700 9.5px/1 var(--body);letter-spacing:.08em;text-transform:uppercase;color:var(--xdm);margin-bottom:5px}.pcx-facts b{font:700 14px/1 var(--mono)}' +
    '.pcx-wk{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:10px}.pcx-wk div{border-top:3px solid var(--xln);padding-top:6px}.pcx-wk div.on{border-color:#e10600}.pcx-wk small{display:block;font:700 9.5px var(--body);color:var(--xdm);letter-spacing:.08em}.pcx-wk b{font:800 italic 13px var(--disp);text-transform:uppercase}' +
    '.pcx-go{display:grid;grid-template-columns:1.4fr 1fr;gap:8px;margin-top:12px}.pcx-go .pcx-btn{padding:12px}' +
    /* tables */
    '.pcx-t{width:100%;border-collapse:collapse;font-size:12.5px}.pcx-t th{font:700 9.5px/1 var(--body);letter-spacing:.08em;text-transform:uppercase;color:var(--xdm);text-align:left;padding:0 6px 7px;border-bottom:1px solid var(--xln)}.pcx-t th.r,.pcx-t td.r{text-align:right}' +
    '.pcx-t td{padding:6px;border-bottom:1px solid var(--xrow);white-space:nowrap;color:var(--xink)}.pcx-t th:first-child{width:34px}.pcx-t tr.me td{background:var(--xme)}.pcx-t tr.me td:first-child{box-shadow:inset 3px 0 0 var(--xy)}.pcx-t td.p{font:700 12px var(--mono);color:var(--xdm);width:26px}' +
    '.pcx-t .sn{color:var(--xhi)}.pcx-t .cb{display:inline-block;width:4px;height:14px;border-radius:2px;background:var(--rc);vertical-align:-2px;margin-right:8px}.pcx-t .sn{font-weight:800}.pcx-t .ln{color:var(--xdm);margin-left:6px;font-size:11.5px}.pcx-t td.n{font:700 12.5px var(--mono)}.pcx-t td.g{font:600 11.5px var(--mono);color:var(--xdm)}' +
    '.pcx-t tr.tg td{border-bottom:2px dashed var(--xy)}.pcx-tgl{font:700 9.5px var(--body);letter-spacing:.08em;color:var(--xyt);text-transform:uppercase;margin-left:6px}' +
    /* drivers */
    '.pcx-dr{display:grid;grid-template-columns:52px minmax(0,1fr) auto;gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid var(--xln)}.pcx-dr:last-of-type{border-bottom:0}' +
    '.pcx-dr .hm svg{width:52px;height:52px}.pcx-dr .nm b{display:block;font:900 italic 17px/1.05 var(--disp);text-transform:uppercase}.pcx-dr .nm small{color:var(--xdm);font-size:11.5px}' +
    '.pcx-dr .ov{font:900 italic 28px/1 var(--disp);color:var(--xyt);text-align:right}.pcx-dr .ov small{display:block;font:700 9px var(--body);color:var(--xdm);letter-spacing:.08em;font-style:normal}' +
    '.pcx-ds{grid-column:1/-1;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.7fr) minmax(0,.8fr);gap:6px}.pcx-ds .tw{grid-column:1/-1;display:grid;grid-template-columns:auto minmax(0,1fr);gap:10px;align-items:center}.pcx-ds .tw small{margin:0;white-space:nowrap}.pcx-ds .tw .pcx-tr{margin:0}.pcx-ds div.pcx-tr{padding:0;border-radius:3px;background:linear-gradient(90deg,#e5484d,#8a93b5 50%,#30a46c);height:6px}.pcx-dr .nm[data-act]{cursor:pointer}.pcx-dr .nm[data-act]:hover b{text-decoration:underline}.pcx-dr .nm em{font:700 10.5px var(--body);font-style:normal;color:var(--xyt);margin-left:6px;letter-spacing:.04em}.pcx-ds div{background:var(--xpn2);border-radius:7px;padding:6px 8px}.pcx-ds small{display:block;font:700 9px/1 var(--body);letter-spacing:.08em;text-transform:uppercase;color:var(--xdm);margin-bottom:4px}.pcx-ds b{font:700 13px/1 var(--mono)}' +
    '.pcx-fm{display:flex;gap:3px}.pcx-fm i{min-width:24px;padding:0 3px;white-space:nowrap;overflow-wrap:normal;height:18px;border-radius:4px;display:grid;place-items:center;font:700 10px var(--mono);font-style:normal;background:var(--xtk);color:var(--xdm)}.pcx-fm i.w{background:var(--xy);color:#111}.pcx-fm i.p{background:var(--xfp);color:var(--xfpt)}.pcx-fm i.x{background:var(--xfx);color:var(--xfxt)}' +
    '.pcx-tr{height:6px;border-radius:3px;background:linear-gradient(90deg,#e5484d,#8a93b5 50%,#30a46c);position:relative;margin-top:7px}.pcx-tr i{position:absolute;top:-3px;width:4px;height:12px;border-radius:2px;background:#fff;transform:translateX(-2px);box-shadow:0 0 0 1px var(--xink)}' +
    /* car */
    '.pcx-pt{display:grid;grid-template-columns:86px minmax(0,1fr) 56px 44px;gap:8px;align-items:center;padding:6px 0}.pcx-pt span{font:800 italic 12px var(--disp);text-transform:uppercase}.pcx-pt .bar{height:8px;border-radius:4px;background:var(--xtk);position:relative;overflow:hidden}.pcx-pt .bar i{position:absolute;inset:0 auto 0 0;border-radius:4px;background:var(--tc)}' +
    '.pcx-pt b{font:700 12.5px var(--mono);text-align:right}.pcx-pt em{font:700 11px var(--mono);font-style:normal;text-align:right;color:var(--xdm)}.pcx-pt em.hi{color:var(--xgd)}.pcx-pt em.lo{color:var(--xbd)}' +
    '.pcx-des{margin-top:10px;padding:10px;border-radius:9px;background:var(--xpn2);border:1px solid var(--xln)}.pcx-des small{font:700 9.5px var(--body);letter-spacing:.08em;text-transform:uppercase;color:var(--xdm)}.pcx-des b{display:block;font:800 italic 15px var(--disp);text-transform:uppercase;margin:3px 0 7px}' +
    '.pcx-prog{height:7px;border-radius:4px;background:var(--xtk);overflow:hidden}.pcx-prog i{display:block;height:100%;background:#1fa8e0}.pcx-des .row{display:flex;justify-content:space-between;font:600 11px var(--mono);color:var(--xdm);margin-top:5px}' +
    /* objectives */
    '.pcx-ob{display:grid;grid-template-columns:34px minmax(0,1fr) auto;gap:10px;align-items:center;padding:9px 0;border-bottom:1px solid var(--xln)}.pcx-ob:last-child{border-bottom:0}.pcx-ob .ic{width:34px;height:34px;border-radius:8px;display:grid;place-items:center;font:900 12px var(--disp);background:var(--oc,#333);color:#fff}' +
    '.pcx-ob small{display:block;font:700 9.5px var(--body);letter-spacing:.08em;text-transform:uppercase;color:var(--xdm)}.pcx-ob b{display:block;font-weight:700;margin-top:2px}.pcx-ob em{font:700 12px var(--mono);font-style:normal}.pcx-ob em.ok{color:var(--xgd)}.pcx-ob em.no{color:var(--xbd)}' +
    '.pcx-ob .pcx-prog{grid-column:2/-1;margin-top:-2px}.pcx-ob .pcx-prog i{background:var(--oc)}' +
    /* inbox */
    '.pcx-nw{display:grid;grid-template-columns:74px minmax(0,1fr) auto;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid var(--xln);cursor:pointer}.pcx-nw:hover b{color:var(--xhi);text-decoration:underline}.pcx-nw:last-child{border-bottom:0}' +
    '.pcx-nw .k{font:800 9px/1 var(--body);letter-spacing:.08em;padding:4px 6px;border-radius:4px;background:var(--kc,#475569);color:#fff;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pcx-nw b{font-weight:600;color:var(--xink);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pcx-nw small{font:600 10.5px var(--mono);color:var(--xdm)}' +
    '.pcx-hh{grid-column:1/-1}' +
    /* the other tabs as console screens: panels in columns that each scroll on their own */
    '.pcx-main.cols{overflow:hidden;display:flex;flex-direction:column;padding:12px 14px 0}.pcx-main.cols>.stack{flex:1;min-height:0;display:flex;flex-direction:column;gap:10px;margin:0;max-width:none}' +
    '.pcx .pcx-root{column-count:1!important;columns:auto!important;flex:1;min-height:0;display:flex!important;flex-direction:column;gap:10px;max-width:none!important;margin:0!important}' +
    '.pcx-cols{flex:1;min-height:0;display:grid;gap:12px}.pcx-col{min-height:0;overflow-y:auto;overflow-x:hidden;display:flex;flex-direction:column;gap:12px;padding:0 4px 14px 0;scrollbar-width:thin}' +
    '.pcx-col>.pcx-p{flex:none;overflow:visible}.pcx-col>.pcx-p>.pcx-pb{overflow:visible;display:flex;flex-direction:column;gap:10px}.pcx-col>.pcx-p.bare{background:none;border:0;box-shadow:none;border-radius:0}.pcx-col>.pcx-p.bare>.pcx-pb{padding:0}' +
    '.pcx-ph .hqx-sec{display:flex;align-items:center;gap:8px;text-transform:uppercase;margin:0;flex:1;font:800 11px/1 var(--body);letter-spacing:.12em;color:var(--xh3);font-style:normal}.pcx-ph .hqx-sec:before{content:"";border-radius:2px;width:3px;height:12px;transform:none;background:var(--xy)}.pcx-ph .hqx-sec span{margin-left:auto;opacity:1;color:var(--xdm);font:700 11px/1 var(--mono);letter-spacing:0}' +
    '.pcx-cbar{flex:none}.pcx-cbar>*{margin:0!important}' +
    '.pcx-col .pcx-pb>.card,.pcx-col .pcx-pb>section.card{margin:0}.pcx-col .pcx-p:not(.bare)>.pcx-pb>.card:only-child{border:0;box-shadow:none;padding:0;background:none}' +
    '</style>';
}
function pcxIco(k) { return typeof ico === 'function' ? ico(k) : ''; }
function pcxTop(S, t, home) {
  var n = seasonRounds(S), ts = teamStandings(S), rk = ts.indexOf(t) + 1, tg = t.dev.target, m = brdState(S), f = t.fin || {}, over = S.round >= n;
  var ci = over ? null : S.cal[S.round], c = ci != null ? (circuitFor(S, ci) || CIRCUITS[ci]) : null;
  var d = rk - tg, tgc = d <= 0 ? 'var(--xgd)' : d === 1 ? 'var(--xwn)' : 'var(--xbd)';
  return '<header class="pcx-top"><div class="pcx-team" style="color:' + mwrInk(t.color) + '">' + pcxBadge(t) + '<div><b>' + esc(t.name) + '</b><small>Team principal · ' + esc(S.mgr.name || '') + '</small></div></div>' +
    '<div class="pcx-rd"><small>Season ' + S.season + ' · ' + (over ? 'complete' : 'round ' + (S.round + 1) + ' of ' + n) + '</small><b>' + (c ? esc(c.name) : 'Season over') + '</b></div>' +
    '<div class="pcx-kpis"><div class="pcx-kpi"><small>Constructors</small><b style="color:' + tgc + '">P' + rk + '</b><em>target P' + tg + '</em></div>' +
    '<div class="pcx-kpi"><small>Points</small><b>' + t.pts + '</b></div>' +
    '<div class="pcx-kpi"><small>Cash</small><b>' + (Number.isFinite(f.cash) ? payTxt(f.cash) : '–') + '</b></div>' +
    '<div class="pcx-kpi"><small>Board</small><b style="color:' + (m.pat >= 60 ? 'var(--xgd)' : m.pat >= BRD.warn ? 'var(--xwn)' : 'var(--xbd)') + '">' + m.pat + '</b><em>/100</em></div></div>' +
    '<div class="pcx-act">' + (home ? '' : over ? '<button class="pcx-btn pri" data-act="mgr-winter">Go to the winter →</button>' : '<button class="pcx-btn pri" data-act="mw-go0">Race weekend →</button><button class="pcx-btn" data-act="mgr-race">Simulate</button>') + '<button class="pcx-btn gh pcx-thm" data-act="pcx-theme" title="' + (PCX.theme === 'dk' ? 'Switch to light' : 'Switch to dark') + '" aria-label="' + (PCX.theme === 'dk' ? 'Switch to light' : 'Switch to dark') + '">' + (PCX.theme === 'dk' ? PCX_SUN : PCX_MOON) + '</button><button class="pcx-btn gh" data-act="menu">Menu</button></div></header>';
}
function pcxRail(tab) {
  return '<nav class="pcx-rail">' + MHQ.tabs.map(function (x) { return '<button class="' + (tab === x[0] ? 'on' : '') + '" data-act="mhq-tab" data-v="' + x[0] + '">' + pcxIco(x[2]) + '<span>' + x[1] + '</span></button>'; }).join('') + '</nav>';
}
function pcxPanel(cls, title, link, body, style) {
  return '<section class="pcx-p ' + (cls || '') + '"' + (style ? ' style="' + style + '"' : '') + '><div class="pcx-ph"><h3>' + title + '</h3>' + (link ? '<button data-act="mhq-tab" data-v="' + link[0] + '">' + link[1] + ' →</button>' : '') + '</div><div class="pcx-pb">' + body + '</div></section>';
}
/* ---------- HQ panels ---------- */
function pcxNext(S, t) {
  var n = seasonRounds(S);
  if (S.round >= n) return pcxPanel('pcx-nx', 'Season complete', null, '<div class="rd">Season ' + S.season + '</div><h2>' + esc(t.name) + ' finished P' + (teamStandings(S).indexOf(t) + 1) + '</h2><div class="pcx-go"><button class="pcx-btn pri" data-act="mgr-winter">Go to the winter →</button></div>');
  return '<section class="pcx-p pcx-nx">' + hqxHero(S, t) + '</section>';
}
function pcxTable(S, t) {
  var ts = teamStandings(S), lead = ts[0] ? ts[0].pts : 0, tg = t.dev.target;
  var start = Math.max(0, Math.min(ts.indexOf(t) - 1, ts.length - 3));
  var rivals = ts.slice(start, start + 3).map(function (team, i) {
    return '<div class="pcx-rival' + (team === t ? ' me' : '') + '" style="--team:' + team.color + '">' +
      '<b>' + teamLogoT(team, 23) + esc(team.name) + '</b><strong>P' + (start + i + 1) + '</strong>' +
      '<small>' + team.pts + ' pts</small>' + carSVG(team, 160) + '</div>';
  }).join('');
  var rows = ts.map(function (x, j) {
    return '<tr class="' + (x === t ? 'me' : '') + (j + 1 === tg ? ' tg' : '') + '" style="--rc:' + x.color + '"><td class="p">' + (j + 1) + '</td><td>' + teamLogoT(x, 16) + ' <span class="sn">' + esc(x.short) + '</span><span class="ln">' + esc(x.name) + '</span>' + (j + 1 === tg ? '<span class="pcx-tgl">Board target</span>' : '') + '</td><td class="r n">' + x.pts + '</td><td class="r g">' + (j ? '−' + (lead - x.pts) : 'Leader') + '</td></tr>';
  }).join('');
  return pcxPanel('pcx-rivals', 'Constructors', ['sea', 'Standings'],
    '<div class="pcx-field">' + rivals + '</div><details><summary>Full standings</summary>' +
    '<table class="pcx-t"><thead><tr><th>Pos</th><th>Team</th><th class="r">Pts</th><th class="r">Gap</th></tr></thead><tbody>' + rows + '</tbody></table></details>');
}
function pcxForm(S, d) {
  var L = typeof hqxLast === 'function' ? hqxLast(S, d, 5) : [], h = '';
  for (var i = 0; i < 5; i++) { var p = L[i - (5 - L.length)]; h += i < 5 - L.length ? '<i>–</i>' : p === 0 ? '<i class="x">R</i>' : '<i class="' + (p <= 3 ? 'w' : p <= 10 ? 'p' : '') + '">' + p + '</i>'; }
  return '<div class="pcx-fm" title="Last five races">' + h + '</div>';
}
function pcxDrivers(S, t) {
  var ds = driverStandings(S), L = mhqMyDrivers(S, t), v = worldView(S, 'f1');
  var b = L.map(function (d) {
    var tr = typeof moodOf === 'function' ? moodOf(S, d) : 0, lb = typeof moodLabel === 'function' ? moodLabel(tr)[0] : '', fo = typeof foState === 'function' && typeof focOn === 'function' && focOn(S) ? Math.round(foState(S, d).f) : null, i = v.drivers.indexOf(d);
    return '<div class="pcx-dr"><span class="hm">' + (typeof helmetSVG === 'function' ? helmetSVG(d, 52) : '') + '</span><div class="nm"' + (i >= 0 ? ' data-act="pd-driver" data-v="f1:' + i + '" title="Full profile"' : '') + '><b>' + esc(d.name) + '</b><small>P' + (ds.indexOf(d) + 1) + ' in championship · ' + (d.pts || 0) + ' pts</small></div>' +
      '<div class="ov">' + ovr(d) + '<small>RATING</small></div>' +
      '<details><summary>Form &amp; contract</summary>' + (d.age ? d.age + ' yrs' : '') +
      (d.con ? ' · to S' + d.con.end + ' · ' + payTxt(d.con.pay || 0) + '/yr' : '') +
      '<div class="pcx-ds"><div><small>Championship</small><b>P' + (ds.indexOf(d) + 1) + ' · ' + (d.pts || 0) + '</b></div><div><small>Last five</small>' + pcxForm(S, d) + '</div><div><small>Form</small><b>' + (fo != null ? fo : '–') + '</b></div>' +
      '<div class="tw"><small>Trust · ' + esc(lb) + ' ' + (tr > 0 ? '+' : '') + Math.round(tr) + '</small><div class="pcx-tr"><i style="left:' + (((tr + MOOD.max) / (2 * MOOD.max)) * 100).toFixed(1) + '%"></i></div></div></div></details>' +
      '</div>';
  }).join('');
  return pcxPanel('pcx-roster', 'Driver line-up', ['drv', 'Drivers'], b || '<p>No drivers.</p>');
}
function pcxCar(S, t) {
  var parts = [['aero', 'Aero'], ['engine', 'Power unit'], ['chassis', 'Chassis'], ['rel', 'Reliability']], N = S.teams.length;
  var b = parts.map(function (x) {
    var k = x[0], vals = S.teams.map(function (u) { return u.car[k]; }), hi = Math.max.apply(null, vals), lo = Math.min.apply(null, vals), v = t.car[k], rk = 1 + vals.filter(function (z) { return z > v; }).length;
    var w = hi > lo ? 15 + 85 * (v - lo) / (hi - lo) : 100, sh = typeof eraShow === 'function' ? eraShow(v, k) : v;
    return '<div class="pcx-pt"><span>' + x[1] + '</span><div class="bar"><i style="width:' + w.toFixed(1) + '%"></i></div><b>' + (+sh).toFixed(1) + '</b><em class="' + (rk <= 3 ? 'hi' : rk >= N - 2 ? 'lo' : '') + '">#' + rk + '</em></div>';
  }).join('');
  var st = typeof prtOn === 'function' && prtOn(S) ? prtState(S) : null, des = st && st.des;
  if (des) { var p = prtPart(des.p), need = prtNeed(S, des), pc = clamp(des.done / need, 0, 1);
    b += '<div class="pcx-des"><small>In the wind tunnel</small><b>' + esc(p.n) + '</b><div class="pcx-prog"><i style="width:' + (pc * 100).toFixed(0) + '%"></i></div><div class="row"><span>' + Math.round(pc * 100) + '%</span><span>' + (st.ready.length ? st.ready.length + ' part' + (st.ready.length === 1 ? '' : 's') + ' ready to build' : 'nothing waiting to build') + '</span></div></div>'; }
  var r = typeof rshState === 'function' && typeof rshOn === 'function' && rshOn(S) ? rshState(S, t) : null;
  if (r) b += '<div class="pcx-des"><small>Research · S' + (S.season + 1) + ' car</small><div class="row" style="margin:4px 0 0;color:var(--xink)"><span>' + Math.round(r.sh * 100) + '% of the hours to next year</span><span>' + (typeof rshEst === 'function' ? rshEst(S, t).toFixed(3) + 's banked' : '') + '</span></div></div>';
  return pcxPanel('pcx-garage', 'Development', ['car', 'Car'],
    '<div class="pcx-livery">' + carSVG(t, 270) + '</div><div class="pcx-project">' + mhqProjMini(S, t) +
    '<details><summary>Car against the grid</summary>' + b + '</details></div>');
}
function pcxObjectives(S, t) {
  var b = '', m = brdState(S), ts = teamStandings(S), rk = ts.indexOf(t) + 1, tg = t.dev.target;
  b += '<div class="pcx-ob" style="--oc:#8b5cf6"><span class="ic">BD</span><div><small>Board · target P' + tg + '</small><b>' + (rk <= tg ? 'On target' : (rk - tg) + ' place' + (rk - tg === 1 ? '' : 's') + ' short') + '</b></div><em class="' + (m.pat >= BRD.keep ? 'ok' : 'no') + '">' + m.pat + '/100</em><div class="pcx-prog"><i style="width:' + clamp(m.pat, 0, 100) + '%"></i></div></div>';
  var ob = typeof golOb === 'function' ? golOb(S) : null;
  if (ob) { var r = golObNow(S, t, ob), pc = ob.k === 'beat' ? (r.ok ? 100 : 30) : clamp(100 * r.have / Math.max(1, r.need), 0, 100);
    b += '<div class="pcx-ob" style="--oc:#e10600"><span class="ic">★</span><div><small>Board objective</small><b>' + esc(golObText(S, ob)) + '</b></div><em class="' + (r.ok ? 'ok' : '') + '">' + (ob.k === 'beat' ? 'P' + r.have + ' v P' + r.need : r.have + '/' + r.need) + '</em><div class="pcx-prog"><i style="width:' + pc + '%"></i></div></div>'; }
  if (typeof golOn === 'function' && golOn(S) && S.round < seasonRounds(S)) {
    var g = golGoals(S)[t.id];
    if (g) { var gs = golState(S), met = gs.log.filter(function (x) { return x.met; }).length, w = String(g.sp).split(' ');
      b += '<div class="pcx-ob" style="--oc:#0f766e"><span class="ic">' + esc((w[0][0] + (w[1] ? w[1][0] : '')).toUpperCase()) + '</span><div><small>' + esc(g.sp) + ' · this race</small><b>' + esc(golText(S, g)) + '</b></div><em class="ok">+' + payTxt(golValue(S, t, g)) + '</em></div>' +
        '<div class="pcx-ob" style="--oc:#0f766e"><span class="ic">✓</span><div><small>Sponsor goals this season</small><b>' + met + ' of ' + gs.log.length + ' met</b></div><em>' + (typeof spxSum === 'function' ? payTxt(spxSum(S, t)) + '/yr' : '') + '</em></div>'; }
  }
  return pcxPanel('pcx-goals', 'Team targets', ['fin', 'Money'], b);
}
function pcxInbox(S) {
  var ns = (S.news || []).slice(0, 9);
  var b = ns.map(function (n) {
    var st = typeof newsStory === 'function' ? newsStory(n, S) : null; if (!st || !st.head) return '';
    var k = String(st.kick || 'NEWS').toUpperCase(), col = typeof HQX_K !== 'undefined' && HQX_K[k] ? HQX_K[k] : (st.col || '#475569');
    return '<div class="pcx-nw" data-act="mhq-tab" data-v="sea" style="--kc:' + col + '"><span class="k">' + esc(k) + '</span><b>' + esc(st.head) + '</b><small>R' + (n.r || 0) + '</small></div>';
  }).join('');
  return pcxPanel('pcx-inbox', 'Paddock inbox', ['sea', 'All news'], b || '<p style="color:var(--xdm)">Nothing yet.</p>');
}
function pcxHQ(S, t) {
  var hh = typeof hhCard === 'function' ? hhCard(S) : '';
  return (hh ? '<div class="pcx-hh" style="margin-bottom:12px">' + hh + '</div>' : '') + '<h2 class="pcx-title">Team HQ</h2><div class="pcx-hq">' + pcxNext(S, t) + pcxTable(S, t) + pcxDrivers(S, t) + pcxCar(S, t) + pcxObjectives(S, t) + pcxInbox(S) + '</div>';
}
/* ---------- the other tabs: their own sections, laid out as console panels in columns ----------
   Every section heading (.hqx-sec) starts a panel; the panel takes the heading as its title bar and everything up
   to the next heading as its body. Each tab says which panels go in which column; anything new falls into the
   shortest column, so features added later still land somewhere sensible. */
var PCX_COLS = {
  drv: { w: '5fr 7fr', c: [['tab7-drs', 'dtg-row', 'dtg-bn', 'mood'], ['sct', 'acd']] },
  staff: { w: '1fr 1fr 1fr', c: [['stf-lead', 'stf-mk'], ['crw', 'stf-fac'], ['ops-g', 'stf-box']] },
  fin: { w: '1fr 1fr 1fr', c: [['tab7-bank', 'tab7-board'], ['hq3-q', 'tab7-spg'], ['tab7-pt']] },
  car: { each: 1, w: '1.15fr 1fr 1fr', c: [['prv-dark', 'prv-tun'], ['#2', '#3'], ['#4', '#5', '#6', '#7']] },
  sea: { each: 1, w: '1fr 1.35fr', top: 'hub-sections', c: [['sc-head', 'u85-next'], ['u85-cols']] },
  /* the race weekend: the two drivers side by side, the timing tower down the right, the buttons along the bottom */
  'mw-fp': { each: 1, w: '1fr 1fr .85fr', bot: 'mwv-acts', c: [['mwv-dr'], ['mwv-dr'], ['wk-brief', 'qv-tower']] },
  'mw-q': { each: 1, w: '1fr 1fr .85fr', bot: 'mwv-acts', c: [['qv-plan'], ['qv-plan'], ['qv-tower']] },
  'mw-qg': { each: 1, w: '1.45fr 1fr', bot: 'mwv-acts', c: [['qv-start', 'qv-tower'], ['qv-gridcard']] },
  'mw-strat': { each: 1, w: '1fr 1fr .8fr', bot: 'mwv-acts', c: [['sg-wall'], ['sg-wall'], ['wk-brief', 'gol-sp', 'dtg-row', 'sg-calls']] },
  'mw-res': { each: 1, w: '1.25fr 1fr', bot: 'mwv-acts', c: [['mwv-res', 'gol-strip', 'dtg-res'], ['qv-tower']] }
};
/* Use the chosen plans themselves so the comparison follows every tyre and lap change. */
function pcxStints(root) {
  var walls = root.querySelectorAll('.sg-wall');
  if (walls.length !== 2) return;
  var chart = document.createElement('section'), stops = [];
  chart.className = 'pw-compare';
  chart.innerHTML = '<strong>Race plan</strong>' + walls[0].querySelector('.sg-ruler').outerHTML + '<small>Projected</small>';
  walls.forEach(function (wall) {
    var plan = wall.querySelector('.sg-plan.on'), d = S.drivers[wall.dataset.driver];
    stops.push([].map.call(plan.querySelectorAll('.sg-pit small'), function (n) { return n.textContent; }));
    chart.insertAdjacentHTML('beforeend', '<div>' + helmetSVG(d, 34, false) + '<span>' + esc(lastName(d)) +
      '<small>' + esc(plan.querySelector('.sg-plan-top b').textContent) + '</small></span></div>' +
      plan.querySelector('.sg-line').outerHTML + plan.querySelector('.sg-delta').outerHTML);
  });
  var same = stops[0].filter(function (lap) { return stops[1].indexOf(lap) >= 0; });
  if (same.length) chart.insertAdjacentHTML('beforeend', '<b>Both cars scheduled to pit on ' + same.join(', ') + '</b>');
  root.appendChild(chart);
}
function pcxPanelize(key) {
  var wk = key.indexOf('mw-') === 0, main = document.querySelector(wk ? '.pcx-main.wk' : '.pcx-main.light'), cfg = PCX_COLS[key]; if (!main || !cfg) return;
  var root = main.querySelector(wk ? '.mwv' : '.stack>:not(style)'); if (!root || root.querySelector('.pcx-cols')) return;
  if (key === 'mw-q' && root.querySelector(':scope>.qv-start')) cfg = PCX_COLS['mw-qg'];
  var kids = [].slice.call(root.children).filter(function (e) { return e.tagName !== 'STYLE'; });
  var groups = [], cur = null, top = null, bot = null;
  kids.forEach(function (e, i) {
    if (cfg.top && e.classList.contains(cfg.top)) { top = e; return; }
    if (cfg.bot && e.classList.contains(cfg.bot)) { bot = e; return; }
    if (wk && e.classList.contains('qv-banner')) {
      if (key !== 'mw-fp' && key !== 'mw-strat') { e.remove(); return; }
      // The rail already shows the session steps. Keep the circuit and forecast beside the cars.
      e.className = 'wk-brief';
      e.querySelector('.qv-steps').remove();
    }
    if (e.classList.contains('hqx-sec')) { cur = { head: e, els: [], keys: [] }; groups.push(cur); return; }
    if (!cur || (cfg.each && cur.els.length) || (cur.els.length && !cur.head)) { cur = { head: null, els: [], keys: [] }; groups.push(cur); }
    cur.els.push(e); cur.keys = cur.keys.concat([].slice.call(e.classList), ['#' + i]);
  });
  /* a lone note or button rides with the panel before it */
  groups = groups.filter(function (g, j) {
    var lone = !g.head && g.els.length === 1 && /^(P|BUTTON)$/.test(g.els[0].tagName) && j > 0 && !(cfg.c.some(function (L) { return L.some(function (x) { return g.keys.indexOf(x) >= 0; }); }));
    if (lone) { var pv = groups[j - 1]; pv.els = pv.els.concat(g.els); }
    return !lone;
  });
  var wrap = document.createElement('div'), W = cfg.w.split(' '); wrap.className = 'pcx-cols';
  var cols = cfg.c.map(function () { var c = document.createElement('div'); c.className = 'pcx-col'; wrap.appendChild(c); return c; }), seen = {};
  var place = function (g) {
    /* the n-th section of a kind goes to the n-th column that lists it (driver one left, driver two next to him) */
    var ci = -1;
    for (var q = 0; q < g.keys.length && ci < 0; q++) {
      var k = g.keys[q], at = []; cfg.c.forEach(function (L, j) { if (L.indexOf(k) >= 0) at.push(j); });
      if (at.length) { ci = at[Math.min(seen[k] || 0, at.length - 1)]; seen[k] = (seen[k] || 0) + 1; }
    }
    if (ci < 0) { var hs = cols.map(function (c) { return c.scrollHeight; }); ci = hs.indexOf(Math.min.apply(null, hs)); }
    var sec = document.createElement('section'); sec.className = 'pcx-p' + (g.head ? '' : ' bare');
    if (g.head) { var ph = document.createElement('div'); ph.className = 'pcx-ph'; ph.appendChild(g.head); sec.appendChild(ph); }
    var pb = document.createElement('div'); pb.className = 'pcx-pb'; g.els.forEach(function (e) { pb.appendChild(e); }); sec.appendChild(pb);
    cols[ci].appendChild(sec);
  };
  root.classList.add('pcx-root');
  if (top) { top.classList.add('pcx-cbar'); root.appendChild(top); }
  if (key === 'mw-strat') pcxStints(root);
  root.appendChild(wrap);
  groups.forEach(place);
  /* a column with nothing in it (no timing before the first run) gives its room to the others */
  var tpl = []; cols.forEach(function (c, j) { if (c.children.length) tpl.push(W[j] || '1fr'); else c.remove(); });
  wrap.style.gridTemplateColumns = tpl.join(' ');
  if (bot) { bot.classList.add('pcx-abar'); root.appendChild(bot); }
  main.classList.add('cols');
}
/* ---------- the race weekend inside the console ----------
   The status bar carries the weekend (round, session, weather, laps), the rail becomes the weekend's steps, and the
   work area lays each session out as a pit wall: the cars side by side, the timing down the right, the calls along
   the bottom. The race keeps its own screen (map, tower, cars) inside the work area. */
function pcxWkTop(S, M) {
  var t = S.teams[M.team], wx = typeof mwvWx === 'function' ? mwvWx(M) : ['dry', 'Dry'], L = M.R ? M.R.L : laps2(M.c), st = MWV.steps.filter(function (x) { return x[0] === M.step; })[0];
  var ses = M.step === 'fp' ? (M.fp && M.fp.n ? 'Practice ' + M.fp.n + ' done' : 'Free practice') : M.step === 'q' ? 'Qualifying' : M.step === 'strat' ? 'Race strategy' : M.step === 'race' ? 'Race' : 'Chequered flag';
  var ts = teamStandings(S), rk = ts.indexOf(t) + 1;
  return '<header class="pcx-top"><div class="pcx-team" style="color:' + mwrInk(t.color) + '">' + pcxBadge(t) + '<div><b>' + esc(t.name) + '</b><small>Race weekend · round ' + (M.rn + 1) + '</small></div></div>' +
    '<div class="pcx-rd"><small>' + esc(ses) + '</small><b>' + (typeof flagSVG === 'function' ? flagSVG(M.ci, 18) + ' ' : '') + esc(M.c.name) + '</b></div>' +
    '<div class="pcx-kpis"><div class="pcx-kpi"><small>Weather</small><b style="color:' + (wx[0] === 'wet' ? '#1fa8e0' : 'var(--xgd)') + '">' + esc(wx[1]) + '</b></div><div class="pcx-kpi"><small>Laps</small><b>' + L + '</b></div>' + (M.c.km ? '<div class="pcx-kpi"><small>Lap length</small><b>' + (+M.c.km).toFixed(1) + '<em>km</em></b></div>' : '') +
    '<div class="pcx-kpi"><small>Constructors</small><b>P' + rk + '</b><em>target P' + t.dev.target + '</em></div></div>' +
    '<div class="pcx-act">' + (M.step !== 'res' && M.step !== 'race' ? '<button class="pcx-btn" data-act="mw-sim">Simulate the rest</button>' : '') + '<button class="pcx-btn gh pcx-thm" data-act="pcx-theme" title="' + (PCX.theme === 'dk' ? 'Switch to light' : 'Switch to dark') + '" aria-label="' + (PCX.theme === 'dk' ? 'Switch to light' : 'Switch to dark') + '">' + (PCX.theme === 'dk' ? PCX_SUN : PCX_MOON) + '</button></div></header>';
}
function pcxWkRail(M) {
  var i = MWV.steps.map(function (x) { return x[0]; }).indexOf(M.step), L = M.R ? M.R.L : laps2(M.c);
  return '<nav class="pcx-rail pcx-steps" aria-label="Weekend">' + MWV.steps.map(function (x, j) {
    var sub = x[0] === 'fp' ? 'FP1-3' : x[0] === 'q' ? 'Q1-Q3' : x[0] === 'strat' ? 'Pit wall' : x[0] === 'race' ? L + ' laps' : 'Flag';
    return '<div class="st' + (j < i ? ' done' : j === i ? ' on' : '') + '"' + (j === i ? ' aria-current="step"' : '') + '><i>' + (j < i ? '✓' : j + 1) + '</i><span>' + x[1] + '</span><small>' + sub + '</small></div>';
  }).join('') + '</nav>';
}
/* Keep both drivers in the DOM. On phones each tab shows its current selection. */
function pcxPickDriver(root, id) {
  root.querySelectorAll('[data-driver]').forEach(function (card) {
    card.hidden = card.dataset.driver !== id;
  });
  root.querySelectorAll('.wk-switch button').forEach(function (b) {
    b.setAttribute('aria-pressed', String(b.dataset.v === id));
  });
}
A['wk-driver'] = function (d) {
  var root = document.querySelector('.wk-compact .mwv');
  if (!root) return;
  pcxPickDriver(root, d.v);
  var main = root.parentNode;
  main.scrollTop = Math.min(main.scrollTop, root.querySelector('.qv-banner').offsetHeight);
};
function pcxCompactSession(shell, prev) {
  var main = shell.querySelector('main'), root = main.querySelector('.mwv');
  var actions = root.querySelector('.mwv-acts'), grid = root.querySelector('.qv-start');
  if (grid) {
    actions = document.createElement('div');
    actions.className = 'mwv-acts';
    var next = grid.querySelector('[data-act="mw-strat"]');
    next.classList.remove('qv-next');
    actions.appendChild(next);
    var duplicate = root.querySelector('.qv-gridcard [data-act="mw-strat"]');
    if (duplicate) duplicate.remove();
    root.querySelector('.qv-banner').after(grid);
  }
  if (actions) {
    var note = actions.querySelector('.mwf-note');
    if (note) root.appendChild(note);
    shell.appendChild(actions);
  }
  var cards = root.querySelectorAll('.card[data-driver]');
  if (!pcxWide() && cards.length > 1) {
    var nav = document.createElement('div');
    nav.className = 'wk-switch';
    nav.innerHTML = [].map.call(cards, function (card) {
      var d = S.drivers[card.dataset.driver];
      var pick = card.querySelector('.mwv-seg .on, .qv-opt.on b, .sg-plan.on .sg-plan-top b');
      return '<button data-act="wk-driver" data-v="' + d.id + '">' + helmetSVG(d, 34, false) +
        '<span>' + esc(lastName(d)) + '<small>' + esc(pick ? pick.textContent : d.name) + '</small></span></button>';
    }).join('');
    cards[0].before(nav);
    pcxPickDriver(root, prev && prev.driver || cards[0].dataset.driver);
  }
  if (pcxWide() && shell.dataset.phase === 'strat') {
    pcxStints(root);
    var chart = root.querySelector('.pw-compare');
    if (chart) root.querySelector('.qv-banner').after(chart);
  }
  if (prev) main.scrollTop = prev.scroll;
}
function pcxWkCss() {
  return '<style>' +
    '.pcx-steps{gap:2px}.pcx-steps .st{display:flex;flex-direction:column;align-items:center;gap:3px;padding:10px 0;border-radius:10px;color:var(--xdm);position:relative;text-align:center}' +
    '.pcx-steps .st i{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font:800 12px/1 var(--mono);font-style:normal;border:2px solid var(--xln);background:var(--xpn)}' +
    '.pcx-steps .st span{font:800 9.5px/1 var(--body);letter-spacing:.06em;text-transform:uppercase}.pcx-steps .st small{font:600 8.5px/1 var(--mono);opacity:.8}' +
    '.pcx-steps .st.done i{background:var(--xgd);border-color:var(--xgd);color:#fff}.pcx-steps .st.on{color:var(--xhi);background:var(--xpn2);box-shadow:inset 3px 0 0 var(--xy)}.pcx-steps .st.on i{border-color:#e10600;background:#e10600;color:#fff}' +
    '.pcx-steps .st:not(:last-child):after{content:"";position:absolute;bottom:-3px;left:50%;width:2px;height:4px;background:var(--xln)}' +
    '.pcx-main.wk .mwv{gap:10px;max-width:none;margin:0;padding:0;display:flex!important;align-items:stretch!important}.pcx-main.wk .mwv .pcx-col>.pcx-p>.pcx-pb>*{margin:0;max-width:none}' +
    '.pcx-abar{flex:none;display:flex!important;flex-direction:row!important;justify-content:flex-end;gap:10px;padding:10px 4px 12px;margin:0!important;border-top:1px solid var(--xln)}.pcx-abar .btn{width:auto!important;min-width:220px;margin:0!important;flex:none}' +
    '.pcx-main.wk.race{padding:0;position:relative;overflow:hidden}.pcx-main.wk.race .mw>.stack{padding:0!important;max-width:none!important;margin:0!important}' +
    '.pcx .mwr.rfull{position:absolute;inset:0;z-index:1;max-width:none}' +
    '</style>';
}
/* ---------- the race: a battle strip for each of your cars, like the driver game's ----------
   Your car in the middle, up to three cars ahead on the left and three behind on the right, placed by the gap in
   seconds (3 s fills the side), the gap between each pair written under them, DRS when the car ahead is within a
   second, and below: who is ahead and behind, how far, and whether the gap is closing (per lap). */
var PCX_TRN = { n: 3, max: 3, ms: 120 };
function pcxTrnHTML(R) {
  return '<div class="pcx-trn" id="pcx-trn">' + pwCars(R).map(function (f, i) {
    var sl = ''; for (var k = 0; k < PCX_TRN.n * 2 + 1; k++) sl += '<div class="pcx-tc" id="pcx-tc' + i + '-' + k + '" style="display:none"></div>';
    for (k = 0; k < PCX_TRN.n * 2; k++) sl += '<div class="pcx-tg" id="pcx-tg' + i + '-' + k + '" style="display:none"></div>';
    return '<div class="pcx-trs" style="--c:' + f.t.color + '"><div class="pcx-trh"><b>' + mwrCode(f) + '</b><span id="pcx-trp' + i + '"></span><em id="pcx-trc' + i + '">CLEAN AIR</em></div><div class="pcx-trk"><i class="rd"></i>' + sl + '</div><div class="pcx-tri" id="pcx-tri' + i + '"></div></div>';
  }).join('') + '</div>';
}
function pcxTrnPaint(R) {
  var box = document.getElementById('pcx-trn'); if (!box || !R) return;
  var now = Date.now(); if (box._t && now - box._t < PCX_TRN.ms) return; box._t = now;
  var all = mwrGaps(R), H = R._pcxGh || (R._pcxGh = {}), drsOk = R.lap >= 3 && R.wet < 0.3 && !R.sc, N = PCX_TRN.n;
  var car = function (f, me) { return '<b class="' + (me ? 'me' : '') + '">' + mwrCode(f) + '</b><span class="cv">' + (typeof carSVG === 'function' ? carSVG(f.t, 90) : '') + '</span>'; };
  var trend = function (me, o) { var key = me.di + ':' + o.f.di, a = H[key] || (H[key] = []), sNow = me.s; if (!a.length || sNow - a[a.length - 1][0] > 0.2) { a.push([sNow, o.g]); if (a.length > 12) a.shift(); } for (var j = a.length - 1; j >= 0; j--) if (sNow - a[j][0] >= 0.9) return o.g - a[j][1]; return null; };
  pwCars(R).forEach(function (me, i) {
    var k0 = -1; all.forEach(function (x, j) { if (x.f === me) k0 = j; });
    var out = k0 < 0 || me.dnf || me.fin || R.done, ahead = [], behind = [];
    if (!out) all.forEach(function (x, j) {
      if (x.f === me || x.f.dnf || x.f.fin || x.f.hold > 0) return;
      var g = j < k0 ? all[k0].g - x.g : x.g - all[k0].g; if (g > PCX_TRN.max + 0.001) return;
      (j < k0 ? ahead : behind).push({ f: x.f, g: Math.max(0, g) });
    });
    ahead.sort(function (a, b) { return a.g - b.g; }); behind.sort(function (a, b) { return a.g - b.g; }); ahead = ahead.slice(0, N); behind = behind.slice(0, N);
    var oa = trainPlace(ahead), ob = trainPlace(behind), slots = [];
    for (var q = N - 1; q >= 0; q--) slots.push(ahead[q] ? { f: ahead[q].f, x: 50 - oa[q] } : null);
    slots.push({ f: me, x: 50, me: 1 });
    for (q = 0; q < N; q++) slots.push(behind[q] ? { f: behind[q].f, x: 50 + ob[q] } : null);
    slots.forEach(function (o, k) {
      var el = document.getElementById('pcx-tc' + i + '-' + k); if (!el) return;
      if (!o) { el.style.display = 'none'; el._di = -1; return; }
      if (el._di !== o.f.di) { el._di = o.f.di; el.innerHTML = car(o.f, o.me); el.className = 'pcx-tc' + (o.me ? ' me' : ''); }
      el.style.display = ''; el.style.left = o.x + '%';
    });
    var gl = function (k, x, g, drs) { var el = document.getElementById('pcx-tg' + i + '-' + k); if (!el) return; if (g == null) { el.style.display = 'none'; return; } el.style.display = ''; el.style.left = x + '%'; el.className = 'pcx-tg' + (g < 0.35 ? ' hot' : '') + (drs ? ' drs' : ''); el.innerHTML = g.toFixed(1) + (drs ? '<i>DRS</i>' : ''); };
    for (q = 0; q < N; q++) {
      var xa = 50 - (oa[q] || 0), pa = q ? 50 - oa[q - 1] : 50, xb = 50 + (ob[q] || 0), pb = q ? 50 + ob[q - 1] : 50;
      gl(q, (xa + pa) / 2, ahead[q] ? ahead[q].g - (q ? ahead[q - 1].g : 0) : null, q === 0 && ahead[q] && ahead[q].g < 1 && drsOk);
      gl(N + q, (xb + pb) / 2, behind[q] ? behind[q].g - (q ? behind[q - 1].g : 0) : null, false);
    }
    var trk = document.getElementById('pcx-tc' + i + '-' + N); if (trk) trk.parentNode.classList.toggle('out', !!out);
    var hot = !out && ((ahead[0] && ahead[0].g < 1) || (behind[0] && behind[0].g < 1)), ch = document.getElementById('pcx-trc' + i);
    if (ch) { ch.textContent = out ? (me.dnf ? 'OUT' : 'FINISHED') : me.hold > 0 ? 'IN THE PITS' : R.sc ? (R.sc === 'SC' ? 'SAFETY CAR' : 'VSC') : hot ? 'BATTLE' : 'CLEAN AIR'; ch.className = hot ? 'hot' : ''; }
    var pp = document.getElementById('pcx-trp' + i); if (pp) pp.textContent = k0 >= 0 && !me.dnf ? 'P' + (k0 + 1) : '';
    var cell = function (o, isA) {
      if (!o) return '<div><small>' + (isA ? 'Ahead' : 'Behind') + '</small><span class="dm">Clean air</span></div>';
      var tr = trend(me, o), good = tr != null && (isA ? tr < -0.05 : tr > 0.05), bad = tr != null && (isA ? tr > 0.05 : tr < -0.05);
      var ts = tr == null ? '<span class="dm">…</span>' : Math.abs(tr) < 0.05 ? '<span class="dm">steady</span>' : '<span class="' + (good ? 'gd' : bad ? 'bd' : '') + '">' + (tr < 0 ? '▼' : '▲') + Math.abs(tr).toFixed(1) + '/lap</span>';
      return '<div><small>' + (isA ? 'Ahead' : 'Behind') + '</small><b>' + mwrCode(o.f) + '</b><span class="mono">' + o.g.toFixed(1) + 's</span>' + ts + '</div>';
    };
    var inf = document.getElementById('pcx-tri' + i); if (inf) inf.innerHTML = out ? '' : cell(ahead[0], true) + cell(behind[0], false);
  });
}
/* short screens: the strips stack under the tower (in its column) so the map keeps some height */
function pcxTrnSpot() {
  var t = document.getElementById('pcx-trn'), rc = document.querySelector('.pcx-rc'), card = document.querySelector('.pcx .mwr-cards'); if (!t || !rc || !card) return;
  var short = window.matchMedia && window.matchMedia('(max-height:860px)').matches;
  if (short && t.parentNode !== rc) rc.appendChild(t); else if (!short && t.parentNode === rc) card.parentNode.insertBefore(t, card);
}
try { window.addEventListener('resize', function () { try { pcxTrnSpot(); } catch (e) { } }); } catch (e) { }
function pcxTrnCss() {
  return '<style>' +
    /* tall screens: the strips sit over their drivers' cards, under a smaller map; short screens: they move under the tower */
    '.pcx .mwr.rfull{grid-template-columns:minmax(0,1.9fr) minmax(300px,.8fr)!important;grid-template-rows:auto minmax(0,1fr) auto auto!important}.pcx .mwr .rmapc{grid-row:2}.pcx #pcx-trn{grid-column:1;grid-row:3}.pcx .mwr-cards{grid-column:1;grid-row:4}' +
    '.pcx-rc{grid-column:2;grid-row:2/5;display:flex;flex-direction:column;gap:10px;min-height:0}.pcx .pcx-rc>.mwr-strip{flex:1 1 auto;min-height:0;overflow:auto;display:block!important}.pcx .pcx-rc>#mw-radio{flex:none}' +
    '@media (max-height:860px){.pcx .mwr .rmapc{grid-row:2/4}.pcx-rc>#pcx-trn{flex:none;grid-template-columns:1fr}.pcx-trk{height:54px}}' +
    '.pcx-trn{display:grid;grid-template-columns:1fr 1fr;gap:8px}.pcx-trs{background:#0d1120;border-radius:12px;padding:8px 10px 8px;color:#eef1fa;box-shadow:inset 3px 0 0 var(--c)}' +
    '.pcx-trh{display:flex;align-items:center;gap:8px;font:800 9.5px/1 var(--body);letter-spacing:.1em;text-transform:uppercase;color:#8a93b5}.pcx-trh b{font:900 italic 14px/1 var(--disp);color:#fff;letter-spacing:.02em}.pcx-trh span{font:700 11px var(--mono);color:#f5c518}' +
    '.pcx-trh em{margin-left:auto;font-style:normal;padding:3px 7px;border-radius:999px;background:#ffffff12}.pcx-trh em.hot{background:#e10600;color:#fff}' +
    '.pcx-trk{position:relative;height:62px;margin-top:4px;overflow:hidden}.pcx-trk.out{opacity:.4}.pcx-trk .rd{position:absolute;left:0;right:0;top:34px;border-top:2px dashed #2a3254}' +
    '.pcx-tc{position:absolute;top:0;width:13.5%;transform:translateX(-50%);text-align:center;transition:left .35s linear}.pcx-tc.me{z-index:2;transition:none}' +
    '.pcx-tc b{display:inline-block;font:700 10px/14px var(--disp);letter-spacing:.05em;color:#8a93b5;padding:0 4px;border-radius:5px;margin-bottom:1px}.pcx-tc b.me{background:#f5c518;color:#111}' +
    '.pcx-tc .cv{display:block;line-height:0;transform:scaleX(-1)}.pcx-tc .cv svg{width:100%;height:auto;display:block}.pcx-tc.me .cv svg{filter:drop-shadow(0 0 3px #f5c518)}' +
    '.pcx-tg{position:absolute;bottom:0;transform:translateX(-50%);font:700 10.5px var(--mono);color:#c9cfe6;white-space:nowrap;transition:left .35s linear}.pcx-tg.hot{color:#ff6b6b}.pcx-tg i{font:700 8.5px/13px var(--disp);font-style:normal;margin-left:3px;padding:0 4px;border-radius:5px;background:#30a46c;color:#fff;display:inline-block}' +
    '.pcx-tri{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:4px;min-height:22px}.pcx-tri div{display:flex;align-items:center;gap:6px;background:#ffffff0a;border-radius:7px;padding:4px 7px;font:600 11px var(--body);white-space:nowrap;overflow:hidden}' +
    '.pcx-tri small{font:700 8.5px var(--body);letter-spacing:.08em;text-transform:uppercase;color:#8a93b5}.pcx-tri b{font:800 italic 12px var(--disp)}.pcx-tri .mono{font:700 11px var(--mono)}.pcx-tri .dm{color:#8a93b5}.pcx-tri .gd{color:#30a46c}.pcx-tri .bd{color:#ff6b6b}.pcx-tri span:last-child{margin-left:auto}' +
    '</style>';
}
(function () {
  if (typeof mwPaint !== 'function') return; var p0 = mwPaint;
  mwPaint = function (S, M, full) { var r = p0.apply(this, arguments); try { if (M && M.R && document.getElementById('pcx-trn')) { if (full) document.getElementById('pcx-trn')._t = 0; pcxTrnPaint(M.R); } } catch (e) { } return r; };
})();
/* ---------- the race: a broadcast-style timing tower ----------
   The way a TV graphic shows the order: a dark tower, the lap and the flag on top, one slim row per car with the
   position, the team's colour, the three-letter code, places gained or lost since the start, the interval (or the gap
   to the leader: the switch on top), the tyre and its age. Pit stops, the fastest lap and retirements are marked,
   your two cars are lit, and a line marks the points. */
var PCX_TW = { pts: 10 };
function pcxTower(S, M) {
  var R = M.R, all = mwrGaps(R), mine = {}, fl = mwrFL(R), lead = all[0] ? all[0].f : null, mode = UI.pcxGap === 'lead' ? 'lead' : 'int';
  pwCars(R).forEach(function (f) { mine[f.di] = 1; });
  var fk = R.done ? 'fin' : R.sc === 'SC' ? 'sc' : R.sc ? 'vsc' : R.wet > PW.wet ? 'wet' : 'grn', fn = { fin: 'FINISH', sc: 'SAFETY CAR', vsc: 'VSC', wet: 'WET', grn: 'GREEN' }[fk];
  var h = '<div class="pcx-tw"><div class="pcx-twh"><div class="lp"><small>LAP</small><b>' + (R.done ? R.L : Math.min(R.L, Math.max(1, R.lap))) + '</b><span>/' + R.L + '</span></div><i class="fg ' + fk + '">' + fn + '</i>' +
    '<span class="pcx-gm"><span role="button" tabindex="0" title="Interval to the car ahead" class="' + (mode === 'int' ? 'on' : '') + '" data-act="pcx-gap" data-v="int">INTERVAL</span><span role="button" tabindex="0" title="Gap to the leader" class="' + (mode === 'lead' ? 'on' : '') + '" data-act="pcx-gap" data-v="lead">LEADER</span></span></div><div class="pcx-twr">';
  all.forEach(function (x, i) {
    var f = x.f, out = !!f.dnf, pit = f.hold > 0 && !out && !f.fin, st = R.cars.indexOf(f) + 1, ch = out ? 0 : st - (i + 1);
    var lapped = lead && !out && !f.fin && lead.s - f.s >= 1 ? Math.floor(lead.s - f.s) : 0;
    var gap = out ? 'OUT' : pit ? 'PIT' : i === 0 ? (R.done ? 'WINNER' : 'LEADER') : lapped ? '+' + lapped + ' LAP' + (lapped > 1 ? 'S' : '') : '+' + (mode === 'lead' ? x.g : x.g - all[i - 1].g).toFixed(mode === 'lead' ? 1 : 3);
    var age = Math.max(0, f.lap - (f.lastPit > 0 ? f.lastPit : 1)), c = COMP[f.comp] || COMP.M;
    h += '<div class="pcx-trw' + (mine[f.di] ? ' me' : '') + (out ? ' out' : '') + (i + 1 === PCX_TW.pts ? ' pz' : '') + (i === 0 ? ' p1' : '') + '" style="--tc:' + f.t.color + '">' +
      '<span class="ps">' + (out ? '–' : i + 1) + '</span>' + teamLogoT(f.t, 20) + '<b class="cd">' + mwrCode(f) + '</b>' +
      '<span class="ch ' + (ch > 0 ? 'up' : ch < 0 ? 'dn' : '') + '">' + (ch > 0 ? '▲' + ch : ch < 0 ? '▼' + (-ch) : '') + '</span>' +
      (fl === f.di ? '<i class="fl" title="Fastest lap">◷</i>' : '<i></i>') +
      '<span class="gp' + (pit ? ' pit' : '') + (out ? ' x' : '') + '">' + gap + '</span>' +
      '<span class="tz" style="--y:' + c.col + '" title="' + c.n + ', ' + age + ' laps"><i>' + f.comp + '</i><small>' + (out ? '' : age) + '</small></span></div>';
  });
  return h + '</div></div>';
}
function pcxTowerCss() {
  return '<style>' +
    '.pcx .mwr-strip{background:#0b0d14!important;border:0!important;border-radius:12px;padding:0!important;color:#fff;box-shadow:0 8px 24px #0b0d1426;cursor:pointer}' +
    '.pcx-tw{display:flex;flex-direction:column;min-height:100%}' +
    '.pcx-twh{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:10px;padding:10px 12px;background:linear-gradient(90deg,#15192a,#0b0d14);border-bottom:2px solid #e10600;border-radius:12px 12px 0 0}' +
    '.pcx-twh .lp{display:flex;align-items:baseline;gap:4px}.pcx-twh .lp small{font:800 10px/1 var(--body);letter-spacing:.14em;color:#8a93b5;margin-right:2px}.pcx-twh .lp b{font:900 italic 24px/1 var(--disp)}.pcx-twh .lp span{font:700 13px/1 var(--mono);color:#8a93b5}' +
    '.pcx-twh .fg{font:800 9.5px/1 var(--body);font-style:normal;letter-spacing:.1em;padding:4px 7px;border-radius:4px;background:#30a46c}.pcx-twh .fg.sc,.pcx-twh .fg.vsc{background:#f5c518;color:#111}.pcx-twh .fg.wet{background:#1fa8e0}.pcx-twh .fg.fin{background:#fff;color:#111}' +
    '.pcx-twh .pcx-gm{margin-left:auto;flex:none;display:flex;background:#ffffff10;border-radius:6px;padding:2px}.pcx-twh .pcx-gm span{color:#8a93b5;font:800 9px/1 var(--body);letter-spacing:.08em;padding:5px 7px;border-radius:4px;cursor:pointer;white-space:nowrap}.pcx-twh .pcx-gm span.on{background:#fff;color:#111}' +
    '.pcx-twr{padding:4px 0 6px}' +
    '.pcx-trw{display:grid;grid-template-columns:30px 4px minmax(42px,auto) 30px 14px minmax(0,1fr) 44px;align-items:center;gap:0 7px;height:27px;padding:0 10px 0 0;font:600 12px var(--mono);position:relative}' +
    '.pcx-trw+.pcx-trw{border-top:1px solid #ffffff0a}.pcx-trw.pz{border-bottom:1px dashed #e1060099;margin-bottom:1px}' +
    '.pcx-trw .ps{height:100%;display:grid;place-items:center;font:800 13px/1 var(--disp);color:#fff;background:#ffffff0d}.pcx-trw.p1 .ps{background:#fff;color:#111}' +
    '.pcx-trw .cl{width:4px;height:16px;border-radius:1px;background:var(--tc)}' +
    '.pcx-trw .cd{font:800 13.5px/1 var(--disp);letter-spacing:.04em;color:#fff}' +
    '.pcx-trw .ch{font:700 9.5px/1 var(--mono);color:#8a93b5}.pcx-trw .ch.up{color:#3ddc84}.pcx-trw .ch.dn{color:#ff6b6b}' +
    '.pcx-trw .fl{font-style:normal;width:14px;height:14px;border-radius:3px;background:#a855f7;color:#fff;font-size:10px;line-height:14px;text-align:center}' +
    '.pcx-trw .gp{text-align:right;color:#e6e9f5;white-space:nowrap}.pcx-trw .gp.pit{color:#111;background:#2dd4ff;justify-self:end;padding:2px 6px;border-radius:3px;font:800 9.5px/1 var(--body);letter-spacing:.1em}.pcx-trw .gp.x{color:#ff6b6b;font:800 10px var(--body);letter-spacing:.1em}' +
    '.pcx-trw .tz{display:flex;align-items:center;gap:4px;justify-content:flex-end}.pcx-trw .tz i{width:17px;height:17px;border-radius:50%;border:2.5px solid var(--y);display:grid;place-items:center;font:800 8.5px/1 var(--disp);font-style:normal;color:#fff;box-sizing:border-box}.pcx-trw .tz small{font:600 9.5px var(--mono);color:#8a93b5;min-width:14px;text-align:right}' +
    '.pcx-trw.me{background:linear-gradient(90deg,color-mix(in srgb,var(--tc) 55%,transparent),color-mix(in srgb,var(--tc) 12%,transparent))}.pcx-trw.me .ps{background:#f5c518;color:#111}.pcx-trw.me .cd{color:#fff}' +
    '.pcx-trw.out{opacity:.45}.pcx-trw.out .cl{background:#555}' +
    '@media (max-height:860px){.pcx-trw{height:22px}.pcx-twh{padding:7px 10px}.pcx-twh .lp b{font-size:19px}}' +
    '</style>';
}
if (typeof A !== 'undefined') A['pcx-gap'] = function (d) { UI.pcxGap = d.v === 'lead' ? 'lead' : 'int'; var M = UI.mw; if (M && M.R && typeof mwPaint === 'function') mwPaint(S, M, true); };
(function () {
  if (typeof mwrStrip !== 'function') return; var s1 = mwrStrip;
  mwrStrip = function (S, M) { if (!pcxRaceWide() || !M || !M.R || typeof mwrGaps !== 'function') return s1.apply(this, arguments); try { return pcxTower(S, M); } catch (e) { return s1.apply(this, arguments); } };
})();
(function () {
  if (typeof vMw !== 'function') return; var w0 = vMw;
  vMw = function () {
    var M = UI.mw; if (!M || !S) return w0.apply(this, arguments);
    if (M.step === 'race' && !pcxRaceWide()) {
      return '<div class="pit-phone ' + PCX.theme + '">' + w0.apply(this, arguments) + '</div>';
    }
    if (M.step === 'res' && !pcxOn()) return w0.apply(this, arguments);
    var h = w0.apply(this, arguments), t = S.teams[M.team] || offMyTeam(S), inner, css;
    if (M.step === 'race') { var a = h.indexOf('<div class="mw mhq">'); css = h.slice(0, a) + pcxTrnCss() + pcxTowerCss(); inner = h.slice(a); if (M.R && typeof mwrGaps === 'function' && typeof trainPlace === 'function') inner = inner.replace('<div class="mwr-cards">', pcxTrnHTML(M.R) + '<div class="mwr-cards">'); inner = inner.replace(/(<div class="mwr-strip" id="mw-tower"[^>]*><\/div><div id="mw-radio"><\/div>)/, '<div class="pcx-rc">$1</div>'); }
    else { var b = h.indexOf('<div class="top">'), c = h.indexOf('<div class="mwv">'); css = h.slice(0, b); inner = h.slice(c); }
    if (M.step === 'race') {
      return css + pcxCss() + pcxWkCss() + '<div class="' + pcxCls() + ' pit-wide" style="--tc:' + t.color + '">' +
        pcxWkTop(S, M) + '<main class="pcx-main wk race">' + inner + '</main></div>';
    }
    var prep = M.step !== 'res', compact = !pcxOn();
    var phase = M.step + (M.step === 'q' ? M.qn : M.step === 'fp' ? M.fp.n : '');
    return css + pcxCss() + pcxWkCss() + '<div class="' + pcxCls() + ' pcx-wkd' + (prep ? ' wk-prep' : '') +
      (compact ? ' wk-compact' : '') + '" data-phase="' + phase + '" style="--tc:' + t.color + '">' +
      pcxWkTop(S, M) + (compact ? '' : pcxWkRail(M)) + '<main class="pcx-main wk' + (prep ? '' : ' light') + '">' + inner + '</main></div>';
  };
})();
(function () {
  if (typeof vMhq !== 'function') return; var v0 = vMhq;
  vMhq = function () {
    var tab = UI.mtab || 'hq';
    if (!S || !mhqOn(S) || (tab !== 'hq' && !pcxOn())) return v0.apply(this, arguments);
    var t = offMyTeam(S);
    if (tab !== 'hq') {
      /* the other tabs: their own screen inside the console for now */
      var h = v0.apply(this, arguments), a = h.indexOf('<div class="stack">'), e = h.lastIndexOf('</main>');
      var inner = a >= 0 && e > a ? h.slice(a, e) : h, css = h.slice(0, h.indexOf('<div class="hub6'));
      return css + pcxCss() + '<div class="' + pcxCls() + '" style="--tc:' + t.color + '">' + pcxTop(S, t) + pcxRail(tab) + '<main class="pcx-main light hmain">' + inner + '</main></div>';
    }
    mgrGhost(S);
    var phone = !pcxWide();
    var nav = phone ? '<nav class="bnav">' + mhqNav(tab).bottom + '</nav>' : pcxRail(tab);
    var dashboard = phone ? mhqHQ(S, t) : hqxCss2() + pcxHQ(S, t);
    return mhqCss() + pcxCss() + '<div class="' + pcxCls() + ' team-home" style="--tc:' + t.color + '">' +
      pcxTop(S, t, true) + nav + '<main class="pcx-main hmain"><div class="' + (phone ? 'stack' : 'pcx-dashboard') + '">' + dashboard + '</div></main></div>';
  };
  /* after each draw: build the panels, and keep each column where it was scrolled to */
  if (typeof render === 'function') { var r0 = render, keep = null;
    render = function () {
      var cs = document.querySelectorAll('.pcx-col'), tb = UI.screen === 'mw' && UI.mw ? 'mw-' + UI.mw.step : UI.mtab;
      if (cs.length) keep = { tab: tb, y: [].map.call(cs, function (c) { return c.scrollTop; }) };
      var prev, compact = UI.screen === 'mw' && document.querySelector('.wk-compact');
      if (compact) {
        var active = compact.querySelector('.wk-switch [aria-pressed="true"]');
        prev = { phase: compact.dataset.phase, driver: active && active.dataset.v, scroll: compact.querySelector('main').scrollTop };
      }
      var out = r0.apply(this, arguments);
      compact = UI.screen === 'mw' && document.querySelector('.wk-compact');
      if (compact) pcxCompactSession(compact, prev && prev.phase === compact.dataset.phase ? prev : null);
      try { pcxTrnSpot(); } catch (e) { }
      try { if (pcxOn() && S && (mhqOn(S) || UI.screen === 'mw') && document.querySelector('.pcx-main.light, .wk-prep .pcx-main')) { pcxPanelize(tb || 'hq'); if (keep && keep.tab === tb) [].forEach.call(document.querySelectorAll('.pcx-col'), function (c, i) { c.scrollTop = keep.y[i] || 0; }); } } catch (e) { }
      return out;
    }; }
  // Refresh the layout only at a structural breakpoint. Preserve the current weekend and race loop.
  if (typeof window === 'undefined' || !window.addEventListener) return;
  var wide = pcxWide(), desktop = pcxOn(), pit = pcxRaceWide();
  window.addEventListener('resize', function () {
    var hubChanged = wide !== pcxWide() || desktop !== pcxOn();
    var pitChanged = pit !== pcxRaceWide();
    wide = pcxWide();
    desktop = pcxOn();
    pit = pcxRaceWide();
    if (!S || !mhqOn(S)) return;
    if (UI.screen === 'hub' && hubChanged) render();
    if (UI.screen === 'mw' && UI.mw && (UI.mw.step === 'race' ? pitChanged : hubChanged)) render();
  });
})();
