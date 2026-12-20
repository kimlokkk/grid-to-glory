'use strict';
/* ===== 2.79.0 Qualifying on a computer, laid out like the race screen (manager weekend, PC console only)
   The generic panel layout (pcx171) dealt the sections into columns in turn, so when one of your drivers dropped out
   the other one's engine bay slid into his column and the screen came apart. Here the screen is built per driver:
     left     the session (Q1 / Q2 / Q3, how many go out, how your cars did in each) and the timing tower
     middle   one column per driver: his result in the last session, his run plan (or "out, starts P16"), his engine
     bottom   Run Q1 / Q2 / Q3 (Enter)
   After Q3: the timing tower left, the starting grid with both engines under it in the middle, the formation grid right.
   The phone keeps the screen it had. */
var QX = { on: true };
function qxOn() { return QX.on && typeof pcxOn === 'function' && pcxOn() && UI.screen === 'mw' && UI.mw && UI.mw.step === 'q'; }
function qxSesHTML(S, M, mine) {
  var qn = M.qn, n0 = S.drivers.length, cnt = [n0, QK.cut[0], QK.cut[1]];
  var rows = QNAME.map(function (nm, i) {
    var st = qn > i ? 'done' : qn === i ? 'now' : '', r = M.qrows[i], res = '';
    if (r) res = r.map(function (x, j) { return mine[x.di] ? '<span class="' + (i < 2 && j >= QK.cut[i] ? 'out' : 'ok') + '">' + mwvCode(S.drivers[x.di]) + ' P' + (j + 1) + '</span>' : ''; }).join('');
    var what = i < 2 ? cnt[i] + ' cars · slowest ' + (cnt[i] - QK.cut[i]) + ' out' : cnt[2] + ' cars · pole shootout';
    return '<li class="' + st + '"><b>' + nm + '</b><div><small>' + what + '</small>' + (res ? '<em>' + res + '</em>' : '') + '</div><i>' + (st === 'done' ? '✓' : st === 'now' ? 'NEXT' : '') + '</i></li>';
  }).join('');
  return '<section class="qx-ses"><header><small>Qualifying</small><h2>' + (qn < 3 ? QNAME[qn] + ' next' : 'Grid set') + '</h2></header><ol>' + rows + '</ol>' +
    (M.qrows[0] ? '' : '<p class="qx-none">No times yet. The classification shows here after Q1.</p>') + '</section>';
}
/* where a driver who is out finished, from the session he went out in */
function qxOut(S, M, d) {
  for (var i = 0; i < 2; i++) { var r = M.qrows[i]; if (!r) continue; var j = r.map(function (x) { return x.di; }).indexOf(d.id); if (j >= QK.cut[i]) return { s: i, p: j + 1, lap: r[j].lap }; }
  return null;
}
function qxBuild(S, M, h) {
  var tp = document.createElement('template'); tp.innerHTML = h;
  var root = tp.content, t = S.teams[M.team], ds = mwMine(S, t), mine = {}; ds.forEach(function (d) { mine[d.id] = 1; });
  var take = function (sel, fn) { var hit = null; [].some.call(root.querySelectorAll(sel), function (e) { if (fn(e)) { hit = e; return true; } }); if (hit) hit.remove(); return hit; };
  var kid = function (c) { return [].filter.call(root.children, function (e) { return c === 'style' ? e.tagName === 'STYLE' : e.classList.contains(c); }); };
  var out = document.createElement('div');
  kid('style').forEach(function (e) { out.appendChild(e); });
  var banner = kid('qv-banner')[0]; if (banner) out.appendChild(banner);
  out.insertAdjacentHTML('beforeend', qxSesHTML(S, M, mine));
  var tower = kid('qv-tower')[0]; if (tower) out.appendChild(tower);
  var vdBox = kid('qv-result')[0];
  var pu = function (d) { return take('.mwf-pu', function (e) { var b = e.querySelector('[data-act="mwf-pu"]'); return b && String(b.dataset.v).split('|')[0] === String(d.id); }); };
  if (M.qn < 3) {
    ds.forEach(function (d) {
      var col = document.createElement('section'); col.className = 'qx-drv'; col.style.setProperty('--tc', t.color);
      var vd = take('.qv-verdict', function (e) { var s = e.querySelector('strong'); return s && s.textContent.indexOf(lastName(d) + ' · ') === 0; });
      var plan = take('.qv-plan', function (e) { var b = e.querySelector('[data-act="mw-ql"]'); return b && String(b.dataset.v).split('|')[0] === String(d.uid); });
      if (!vd && !plan) {
        var o = qxOut(S, M, d);
        if (o) col.insertAdjacentHTML('beforeend', '<div class="qv-verdict out"><b>P' + o.p + '</b><div><strong>' + esc(lastName(d)) + ' · Out in ' + QNAME[o.s] + '</strong><span>Starts P' + o.p + '</span></div><em>' + lapTxt(o.lap) + '</em></div>');
      }
      if (vd) { var w = document.createElement('div'); w.className = 'qv-result mwv-vd'; w.appendChild(vd); col.appendChild(w); }
      else if (col.firstChild) { var w2 = document.createElement('div'); w2.className = 'qv-result mwv-vd'; w2.appendChild(col.firstChild); col.appendChild(w2); }
      if (plan) col.appendChild(plan);
      else col.insertAdjacentHTML('beforeend', '<p class="qx-garage">' + esc(lastName(d)) + ' watches the rest from the garage. His engine for the race is still yours to pick.</p>');
      var b = pu(d); if (b) col.appendChild(b);
      out.appendChild(col);
    });
    if (vdBox && !vdBox.children.length) vdBox.remove();
    kid('card').forEach(function (e) { if (/Both cars are out/.test(e.textContent)) e.remove(); });
  } else {
    var st = kid('qv-start')[0]; if (st) out.appendChild(st);
    var bays = document.createElement('section'); bays.className = 'qx-pus';
    ds.forEach(function (d) { var b = pu(d); if (b) bays.appendChild(b); }); if (bays.children.length) out.appendChild(bays);
    var gc = kid('qv-gridcard')[0]; if (gc) { var nb = gc.querySelector('[data-act="mw-strat"]'); if (nb) nb.remove(); out.appendChild(gc); }
  }
  /* anything else keeps its place after the panels, the buttons last */
  var acts = kid('mwv-acts')[0];
  [].slice.call(root.children).forEach(function (e) { if (e !== acts) out.appendChild(e); });
  if (acts) {
    var pri = acts.querySelector('.btn.pri'); if (pri) pri.insertAdjacentHTML('beforeend', ' <kbd class="qx-kb">Enter</kbd>');
    out.appendChild(acts);
  }
  return out.innerHTML;
}
(function () {
  if (typeof vMwQ !== 'function') return; var q0 = vMwQ;
  vMwQ = function (S, M) {
    var h = q0.apply(this, arguments); if (!qxOn() || typeof document === 'undefined') return h;
    try { return qxCss() + qxBuild(S, M, h); } catch (e) { return h; }
  };
})();
if (typeof PCX_COLS !== 'undefined') {
  PCX_COLS['mw-q'] = { each: 1, w: 'minmax(270px,.78fr) 1fr 1fr', bot: 'mwv-acts', c: [['qx-ses', 'qv-tower'], ['qx-drv'], ['qx-drv']] };
  PCX_COLS['mw-qg'] = { each: 1, w: '300px minmax(0,1fr) 340px', bot: 'mwv-acts', c: [['qx-ses', 'qv-tower'], ['qv-start', 'qx-pus'], ['qv-gridcard']] };
}
/* Enter runs the session (or goes on to the strategy once the grid is set) */
if (typeof document !== 'undefined') document.addEventListener('keydown', function (e) {
  if (e.key !== 'Enter' || e.ctrlKey || e.metaKey || e.altKey || !qxOn()) return;
  var tg = e.target; if (tg && (/^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(tg.tagName) || tg.isContentEditable)) return;
  if (document.querySelector('.modal-back, .modal.open')) return;
  var b = document.querySelector('.pcx-abar [data-act="mw-q"], .mwv-acts [data-act="mw-q"], .qv-start [data-act="mw-strat"]'); if (!b) return;
  e.preventDefault(); b.click();
});
function qxCss() {
  return '<style>' +
    '.pcx .mwv .qx-ses{background:#141a2b;color:#e8ecf5;border-radius:14px;padding:16px 16px 12px}' +
    '.pcx .mwv .qx-ses header small{font:800 10px/1 var(--mono,monospace);letter-spacing:.14em;text-transform:uppercase;color:#ffd24a}' +
    '.pcx .mwv .qx-ses h2{margin:4px 0 10px;font:900 italic 22px/1.1 var(--disp,inherit);text-transform:uppercase;color:#fff}' +
    '.pcx .mwv .qx-ses ol{list-style:none;margin:0;padding:0;display:grid;gap:6px}' +
    '.pcx .mwv .qx-ses li{display:grid;grid-template-columns:34px 1fr auto;align-items:center;gap:10px;padding:8px 10px;border-radius:9px;background:#ffffff0d;border:1px solid #ffffff14}' +
    '.pcx .mwv .qx-ses li.now{border-color:#ffd24a;background:#ffd24a17}.pcx .mwv .qx-ses li.done{opacity:.85}' +
    '.pcx .mwv .qx-ses li>b{font:900 italic 18px/1 var(--disp,inherit);color:#fff}' +
    '.pcx .mwv .qx-ses li small{display:block;font-size:11.5px;color:#aab3c5}' +
    '.pcx .mwv .qx-ses li em{display:flex;gap:6px;flex-wrap:wrap;margin-top:4px;font-style:normal}' +
    '.pcx .mwv .qx-ses li em span{font:800 10.5px/1 var(--mono,monospace);padding:3px 6px;border-radius:5px}' +
    '.pcx .mwv .qx-ses li em .ok{background:#30a46c33;color:#7ee2a8}.pcx .mwv .qx-ses li em .out{background:#e2342b33;color:#ff9b94}' +
    '.pcx .mwv .qx-ses li>i{font:800 10px/1 var(--mono,monospace);letter-spacing:.1em;color:#ffd24a;font-style:normal}.pcx .mwv .qx-ses li.done>i{color:#7ee2a8}' +
    '.pcx .mwv .qx-none{margin:10px 2px 0;font-size:12px;color:#aab3c5}' +
    '.pcx .mwv .qx-drv{display:flex;flex-direction:column;gap:10px}' +
    '.pcx .mwv .qx-drv>.qv-result{margin:0}.pcx .mwv .qx-drv .qv-verdict{margin:0}' +
    '.pcx .mwv .qx-drv>.qv-plan{margin:0;padding:14px 16px}' +
    '.pcx .mwv .qx-drv .qv-opts.mwv4{gap:8px}' +
    '.pcx .mwv .qx-drv .qv-opt{padding:10px 12px;min-height:0;display:grid;grid-template-columns:repeat(3,auto);justify-content:start;column-gap:12px;row-gap:2px}' +
    '.pcx .mwv .qx-drv .qv-opt>b{grid-column:1/-1;font-size:17px}.pcx .mwv .qx-drv .qv-opt>small{grid-column:1/-1;margin-bottom:6px}' +
    '.pcx .mwv .qx-drv .qv-opt>span{display:flex;flex-direction:column;align-items:flex-start;gap:3px;font-size:10.5px;white-space:nowrap;margin:0}' +
    '.pcx .mwv .qx-drv .mwv-tow{margin-top:10px;padding-top:10px}' +
    '.pcx .mwv .qx-garage{margin:0;padding:12px 14px;border-radius:12px;border:1px dashed var(--line,#0002);font-size:13px;opacity:.8}' +
    '.pcx .mwv .qx-drv .mwf-pu,.pcx .mwv .qx-pus .mwf-pu{margin:0}' +
    '.pcx .mwv .qx-drv .mwf-pu .pu-grid{grid-template-columns:repeat(auto-fill,minmax(86px,1fr))}' +
    '.pcx .mwv .qx-pus{display:grid;grid-template-columns:1fr 1fr;gap:12px}.pcx .mwv .qx-pus .pu-foot{display:none}' +
    '.pcx .mwv .qv-tower .qv-name{min-width:0;overflow:hidden}.pcx .mwv .qv-tower .qv-name>span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}.pcx .mwv .qv-tower .qv-name:has(em)>span{display:none}' +
    '.pcx .mwv .pcx-p .qv-start h1{font-size:clamp(30px,2.4vw,46px)!important;line-height:.95!important}.pcx .mwv .pcx-p .qv-start h1 b{display:block;white-space:nowrap}' +
    '.pcx .mwv.pcx-root:has(.qv-start) .qv-tower .qv-name>span{display:none}' +
    '.pcx .mwv .qx-pus .mwf-pu h3{font-size:clamp(18px,1.5vw,24px);white-space:nowrap}.pcx .mwv .qx-pus .mwf-pu header small{white-space:nowrap}' +
    '.pcx .mwv .qv-gridcard .qv-slot{grid-template-columns:22px auto minmax(0,1fr)!important;gap:6px!important;min-height:64px!important;padding:6px 6px 4px!important}' +
    '.pcx .mwv .qv-gridcard .qv-slot.r{transform:translateY(32px)}.pcx .mwv .qv-gridcard .qv-slot-car svg{height:46px}' +
    '.pcx .mwv .qv-gridcard .qv-slot-n{font-size:15px}.pcx .mwv .qv-gridcard .qv-slot-id b{white-space:nowrap;font-size:13px}' +
    '.pcx .mwv .qv-tower .qv-name em{font-size:8px;padding:2px 4px;flex:none}' +
    '.pcx .mwv .qx-kb{display:none;margin-left:8px;font:800 10px/1 var(--mono,monospace);padding:3px 5px;border-radius:4px;border:1px solid currentColor;opacity:.7}' +
    '@media (pointer:fine){.pcx .mwv .qx-kb{display:inline-block}}' +
    '</style>';
}
