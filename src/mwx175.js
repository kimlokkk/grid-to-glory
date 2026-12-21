'use strict';
/* ===== 2.79.0 The race screen on a computer, laid out like F1 Manager's (manager race weekend, PC console only)
   The pieces are the ones the race already paints (mwr126, mwf172, pcx171); after the screen is built they are moved into:
     left, full height   the timing tower (lap, flag, interval / leader, every car)
     centre              the circuit, big, on a dark stage; the calls come up over it; Pit Options opens over it
     right               RACE VIEW (the pit wall menu), the weather, the track (surface, flag, laps left, time lost in the pits),
                         the radio feed (newest first)
     bottom              a panel per driver (position and name, DRS / defend, gaps, the battle strip, tyre / fuel / ERS,
                         the strategy timeline, the three modes as dots, BOX) and between them pause and ‹ speed ›
   BOX opens Pit Options (F1 Manager's pit screen): the compounds, dry / wet / very wet; for the fitted set and the one you
   pick: wear, laps it lasts at the current pace, laps left; where he rejoins and the time a stop costs; Confirm or Cancel.
   The race waits while it is open. Keys there: 1-5 a compound, Enter confirm, Esc cancel.
   Phones keep the race screen they had. ===== */
var MWX = { feed: 7, tys: [['S', 'dry'], ['M', 'dry'], ['H', 'dry'], ['I', 'wet'], ['W', 'vwet']] };
function mwxOn() { var M = typeof UI !== 'undefined' ? UI.mw : null; return !!(M && M.R && M.step === 'race' && UI.screen === 'mw' && pcxRaceWide()); }
function mwxCar(R, di) { return R.cars.filter(function (x) { return x.di === +di; })[0]; }
/* ---------- moving the pieces ---------- */
function mwxArrange() {
  var root = document.querySelector('.pcx .mwr.rfull'); if (!root) return false;
  if (root.querySelector(':scope>.mwx-tw')) { root.classList.add('mwx'); return false; }
  var q = function (s) { return root.querySelector(s); }, mk = function (cls, id, html) { var d = document.createElement('div'); d.className = cls; if (id) d.id = id; if (html) d.innerHTML = html; return d; };
  var top = q('.rtop5'), map = q('.rmapc'), rc = q('.pcx-rc'), tower = q('#mw-tower'), trn = q('#pcx-trn'), cards = q('.mwr-cards'), wx = q('#mwr-wx');
  if (!map || !cards || !tower) return false;
  root.classList.add('mwx');
  var tw = mk('mwx-tw'); tw.appendChild(tower);
  var side = mk('mwx-side'), sb = mk('mwx-sb', null, '<b>RACE VIEW</b>'), menu = top && top.querySelector('[data-act="mw-sheet"]');
  if (menu) { menu.className = 'mwx-menu'; menu.innerHTML = '☰ <span>Pit wall</span>'; sb.appendChild(menu); }
  side.appendChild(sb); if (wx) side.appendChild(wx);
  side.appendChild(mk('mwx-trk mwx-p', 'mwx-trk')); side.appendChild(mk('mwx-feed mwx-p', 'mwx-feed'));
  var cs = [].slice.call(cards.querySelectorAll('.mwr-card')), trs = trn ? [].slice.call(trn.querySelectorAll('.pcx-trs')) : [], bot = mk('mwx-bot');
  cs.forEach(function (c, i) { if (trs[i]) c.appendChild(trs[i]); c.appendChild(mk('mwx-tl', 'mwx-tl' + i)); });
  cs.forEach(function (c) { bot.appendChild(c); });
  map.appendChild(mk('mwx-ctl', 'mwx-ctl')); map.appendChild(mk('mwx-pit', 'mwx-pit'));
  var radio = q('#mw-radio'); if (radio) root.appendChild(radio);
  [rc, cards].forEach(function (x) { if (x && x.parentNode) x.parentNode.removeChild(x); }); if (trn) { trn.className = 'mwx-trn0'; root.appendChild(trn); }
  root.appendChild(tw); root.appendChild(map); root.appendChild(side); root.appendChild(bot);
  var M = UI.mw; if (M) M._mwx = {};
  return true;
}
/* ---------- painting what is new ---------- */
function mwxSpdHTML(M) {
  var R = M.R, run = M.run || {}; if (R.done) return '';
  var vs = MW.spd.map(function (x) { return x[1]; }), i = Math.max(0, vs.indexOf(run.spd)), lo = vs[Math.max(0, i - 1)], hi = vs[Math.min(vs.length - 1, i + 1)];
  return '<button class="mwx-pp' + (run.pause ? ' on' : '') + '" data-act="mw-pause" aria-label="' + (run.pause ? 'Go' : 'Pause') + '">' + (run.pause ? '▶' : '❚❚') + '</button>' +
    '<span class="mwx-sp"><button data-act="mw-spd" data-v="' + lo + '" aria-label="Slower"' + (i === 0 ? ' disabled' : '') + '>‹</button><b>' + (MW.spd[i] ? MW.spd[i][0] : '1x') + '</b><button data-act="mw-spd" data-v="' + hi + '" aria-label="Faster"' + (i === vs.length - 1 ? ' disabled' : '') + '>›</button></span>' +
    '<small class="mwx-kh"><kbd>Space</kbd> ' + (run.pause ? 'go' : 'pause') + ' · <kbd>1</kbd><kbd>2</kbd><kbd>3</kbd></small>';
}
function mwxTrkHTML(M) {
  var R = M.R, w = R.wet || 0, sf = w > 0.7 ? 'Very wet' : w > PW.wet ? 'Wet' : w > 0.05 ? 'Damp' : 'Dry', f = pwCars(R).filter(pwLive)[0];
  var fl = R.done ? 'Chequered' : R.sc === 'SC' ? 'Safety car' : R.sc ? 'Virtual SC' : 'Green', fc = R.done ? '' : R.sc === 'SC' ? 'y' : R.sc ? 'o' : 'g';
  var loss = f && typeof pitLossOf === 'function' ? pitLossOf(f, R) : null, left = Math.max(0, R.L - Math.max(1, Math.floor(R.lap)) + (R.done ? 0 : 1));
  return '<h5>TRACK</h5><p><span>Surface</span><b>' + sf + (w > 0.05 ? ' · ' + Math.round(w * 100) + '%' : '') + '</b></p><p><span>Flag</span><b class="' + fc + '">' + fl + '</b></p>' +
    '<p><span>Laps left</span><b>' + (R.done ? 0 : left) + '</b></p>' + (loss != null ? '<p><span>A stop costs</span><b>~' + loss.toFixed(1) + ' s</b></p>' : '');
}
function mwxFeedHTML(M) {
  var r = M.radio.slice(-MWX.feed).reverse();
  return '<h5>RADIO</h5>' + (r.length ? r.map(function (x, i) { return '<p class="' + (i === 0 ? 'new ' : '') + (x.imp ? 'imp ' : '') + (x.k || '') + '"><span>L' + x.lap + '</span>' + esc(x.t) + '</p>'; }).join('') : '<p class="q">Quiet so far.</p>');
}
function mwxTlHTML(M, R, f) { return typeof mwpTimeline === 'function' && !f.dnf ? (f.plan && f.plan.length ? '<small>Next stop · L' + f.plan[0].lap + ' → ' + esc((COMP[f.plan[0].comp] || {}).n || f.plan[0].comp) + '</small>' : '<small>Strategy</small>') + mwpTimeline(M, R, f) : ''; }
function mwxPitHTML(S, M) {
  var R = M.R, f = M.pick != null ? mwxCar(R, M.pick) : null; if (!f || f.dnf || f.fin || R.done) return '';
  var sel = M.mwxSel || mwrSug(R, f), sug = mwrSug(R, f), h = tyreHealth(f, R), md = raceMode(f, 'push'), left = Math.max(1, R.L - f.lap);
  var lf = function (k) { return typeof mwfLaps === 'function' ? mwfLaps(R, f, k, md) : null; }, life = typeof mwfLeft === 'function' ? mwfLeft(R, f) : null, rj = typeof mwfRejoin === 'function' ? mwfRejoin(R, f) : null;
  var grp = function (g, nm, mm) {
    return '<div class="mwx-tg"><small>' + nm + '<em>' + mm + '</em></small><div>' + MWX.tys.filter(function (x) { return x[1] === g; }).map(function (x) {
      var k = x[0], i = MWX.tys.indexOf(x) + 1;
      return '<button class="mwx-ty' + (k === sel ? ' on' : '') + '" style="--cc:' + (COMP[k] ? COMP[k].col : '#888') + '" data-act="mwx-sel" data-v="' + k + '">' + mwrTy(k, 1, 30) + '<span>' + COMP[k].n + '</span>' + (k === sug ? '<i>Engineer</i>' : '') + '<kbd>' + i + '</kbd></button>';
    }).join('') + '</div></div>';
  };
  var nl = lf(sel), cl = function (n) { return n == null ? '–' : '~' + Math.round(n); }; if (nl != null) nl = Math.round(nl);
  var note = nl == null ? '' : nl >= left ? 'Lasts to the flag: ' + left + ' laps to go.' : 'About ' + nl + ' of the ' + left + ' laps left: one more stop after this.';
  var wet = R.wet > PW.wet, wrong = wet ? 'SMH'.indexOf(sel) >= 0 : 'IW'.indexOf(sel) >= 0 && R.wet < 0.05;
  return '<div class="mwx-po" style="--c:' + f.t.color + '"><div class="mwx-poh"><b>PIT OPTIONS</b><span>/ ' + esc(lastName(f.d).toUpperCase()) + '</span><em>❚❚ RACE PAUSED</em></div>' +
    mwrConditions(R) + '<div class="mwx-pob"><div class="mwx-tys">' + grp('dry', 'DRY TRACK', 'dry') + grp('wet', 'WET TRACK', 'wet') + grp('vwet', 'VERY WET', 'heavy rain') + '</div>' +
    '<div class="mwx-cd"><h5>COMPOUND DETAILS</h5><table><thead><tr><th></th><th>FITTED</th><th>NEW</th></tr></thead><tbody>' +
    '<tr><td>Compound</td><td>' + mwrTy(f.comp, h, 20) + ' <b>' + Math.round(h * 100) + '%</b></td><td>' + mwrTy(sel, 1, 20) + ' <b class="g">100%</b></td></tr>' +
    '<tr><td>Lifetime / laps</td><td>' + cl(life) + '</td><td class="g">' + cl(nl) + '</td></tr>' +
    '<tr><td>Laps to go</td><td colspan="2">' + left + '</td></tr>' +
    (rj ? '<tr><td>Rejoins</td><td colspan="2">about P' + rj + '</td></tr>' : '') +
    (typeof pitLossOf === 'function' ? '<tr><td>Stop costs</td><td colspan="2">~' + pitLossOf(f, R).toFixed(1) + ' s</td></tr>' : '') +
    '</tbody></table><p class="mwx-nt' + (wrong ? ' bad' : '') + '">' + (wrong ? (wet ? 'Slicks on a wet track: he will slide off.' : 'Wet tyres on a dry track: slow and they cook.') : esc(note)) + '</p></div></div>' +
    '<div class="mwx-poa"><button class="mwx-cx" data-act="mw-pick" data-v="-1"><kbd>Esc</kbd> Cancel</button><button class="mwx-ok" data-act="mw-box" data-v="' + f.di + '|' + sel + '"><kbd>Enter</kbd> Box this lap · ' + COMP[sel].n + '</button></div></div>';
}
function mwxPaint(S, M, full) {
  var R = M.R, k = M._mwx || (M._mwx = {}), el = function (id) { return document.getElementById(id); }, put = function (id, key, fn) { var e = el(id); if (!e) return; if (full || k[id] !== key) { k[id] = key; e.innerHTML = fn(); } };
  var run = M.run || {};
  put('mwx-ctl', [run.pause ? 1 : 0, run.spd, R.done ? 1 : 0].join('|'), function () { return mwxSpdHTML(M); });
  put('mwx-trk', [Math.round((R.wet || 0) * 20), R.sc || '', Math.floor(R.lap), R.done ? 1 : 0].join('|'), function () { return mwxTrkHTML(M); });
  put('mwx-feed', M.radio.length + '|' + (M.radio.length ? M.radio[M.radio.length - 1].t : ''), function () { return mwxFeedHTML(M); });
  pwCars(R).forEach(function (f, i) { put('mwx-tl' + i, [Math.floor(f.lap), f.pitReq || '', f.comp, f.stops, JSON.stringify(f.plan || []), f.dnf ? 1 : 0].join('|'), function () { return mwxTlHTML(M, R, f); }); });
  put('mwx-pit', [M.pick == null ? '' : M.pick, M.mwxSel || '', Math.floor(R.lap), Math.round((R.wet || 0) * 20)].join('|'), function () { return mwxPitHTML(S, M); });
  var m = document.querySelector('.mwx'); if (m) m.classList.toggle('po', M.pick != null);
}
(function () {
  if (typeof mwPaint !== 'function') return; var p0 = mwPaint;
  mwPaint = function (S, M, full) {
    var r = p0.apply(this, arguments);
    try { if (mwxOn()) { var fresh = mwxArrange(); if (document.querySelector('.mwr.mwx')) mwxPaint(S, M, full || fresh); } } catch (e) { }
    return r;
  };
})();
(function () {
  if (typeof render !== 'function') return; var r0 = render;
  render = function () { var r = r0.apply(this, arguments); try { if (mwxOn() && S) { var M = UI.mw; if (mwxArrange() && typeof mwPaint === 'function') mwPaint(S, M, true); } } catch (e) { } return r; };
})();
/* the card keeps its own controls while Pit Options is open */
(function () {
  if (typeof mwrCtl !== 'function') return; var c0 = mwrCtl;
  mwrCtl = function (S, M, R, f) {
    if (!mwxOn() || M.pick !== f.di) return c0.apply(this, arguments);
    var p = M.pick; M.pick = null; var h; try { h = c0.apply(this, arguments); } finally { M.pick = p; }
    return h.replace('class="mwr-box"', 'class="mwr-box open"');
  };
})();
/* ---------- actions: Pit Options waits for you ---------- */
(function () {
  if (typeof A === 'undefined') return;
  var resume = function (M) { if (M.mwxWas) { M.mwxWas = false; if (M.run && !M.R.done && M.run.pause && !M.call && !M.run.lights) mwGo(M); } };
  var pk0 = A['mw-pick'];
  if (pk0) A['mw-pick'] = function (d) {
    var M = UI.mw; if (!M || !M.R || (!mwxOn() && !M.mwxWas)) return pk0.apply(this, arguments);
    var v = +d.v;
    if (v >= 0) { var f = mwxCar(M.R, v); if (!f || f.dnf || f.fin) return; M.mwxSel = mwrSug(M.R, f); M.mwfMd = null; if (M.run && !M.run.pause) { M.run.pause = true; M.mwxWas = true; } }
    var r = pk0.apply(this, arguments); if (v < 0) { M.mwxSel = null; resume(M); mwPaint(S, M, true); }
    return r;
  };
  var bx0 = A['mw-box'];
  if (bx0) A['mw-box'] = function (d) { var M = UI.mw, r = bx0.apply(this, arguments); if (M && M.R && (mwxOn() || M.mwxWas)) { M.mwxSel = null; resume(M); mwPaint(S, M, true); } return r; };
  A['mwx-sel'] = function (d) { var M = UI.mw; if (!M || !M.R || M.pick == null || !COMP[d.v]) return; M.mwxSel = d.v; mwPaint(S, M, true); };
})();
/* keys while Pit Options is open (before the race keys of mwc174) */
if (typeof document !== 'undefined') document.addEventListener('keydown', function (e) {
  if (e.ctrlKey || e.metaKey || e.altKey || !mwxOn()) return; var M = UI.mw; if (M.pick == null) return;
  var t = e.target; if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return;
  var k = e.key || '', hit = function (fn) { e.preventDefault(); e.stopImmediatePropagation(); fn(); };
  if (k === 'Escape') return hit(function () { A['mw-pick']({ v: '-1' }); });
  if (/^[1-5]$/.test(k)) return hit(function () { A['mwx-sel']({ v: MWX.tys[+k - 1][0] }); });
  if (k === 'Enter') return hit(function () { A['mw-box']({ v: M.pick + '|' + (M.mwxSel || mwrSug(M.R, mwxCar(M.R, M.pick))) }); });
  if (e.code === 'Space' || k === ' ') return hit(function () { });
}, true);
/* ---------- the look ---------- */
function mwxCss() {
  return '<style>' +
    '.pcx-main.wk.race{background:#090c15}' +
    '.pcx .mwr.rfull.mwx{display:grid!important;grid-template-columns:clamp(250px,19vw,300px) minmax(0,1fr) clamp(230px,17vw,280px)!important;grid-template-rows:minmax(0,1fr) auto!important;gap:10px!important;padding:10px!important;' +
    'background:radial-gradient(ellipse 70% 60% at 55% 40%,#1b2346,#0b0f1d 65%,#090c15)!important;color:#eef1fa;--fg:#eef1fa;--dim:#8a93b5;--line:#ffffff1c;--line2:#ffffff30;--panel:#141a2b;--panel2:#ffffff0d}' +
    '.pcx .mwr.mwx>.rtop5,.pcx .mwr.mwx>#mw-radio,.pcx .mwr.mwx>.mwx-trn0,.pcx .mwr.mwx .mwr-plan{display:none!important}' +
    /* tower */
    '.pcx .mwr.mwx .pcx-twh{flex-wrap:wrap;row-gap:8px}.pcx .mwr.mwx .pcx-twh .lp{white-space:nowrap}.pcx .mwr.mwx .pcx-twh .fg{white-space:nowrap;margin-left:auto}.pcx .mwr.mwx .pcx-twh .pcx-gm{flex:1 1 100%;margin:0}.pcx .mwr.mwx .pcx-twh .pcx-gm span{flex:1;text-align:center}' +
    '.mwx-tw{grid-column:1;grid-row:1/3;min-height:0;display:flex;flex-direction:column}.mwx-tw>#mw-tower{flex:1 1 auto;min-height:0;overflow:auto;border-radius:6px!important;border:1px solid #ffffff17!important}' +
    /* map */
    '.pcx .mwr.mwx>.rmapc{grid-column:2;grid-row:1;min-height:0;position:relative;display:flex!important;flex-direction:column;background:transparent!important;box-shadow:none!important;border:0!important;border-radius:0!important;padding:0!important;overflow:visible}' +
    '.pcx .mwr.mwx>.rmapc svg.rmap{flex:1 1 0;min-height:0;width:100%;height:auto}.pcx .mwr.mwx .rm-ident{color:#8a93b5}.pcx .mwr.mwx .rm-prog{border-radius:2px;background:#ffffff14}' +
    '.pcx .mwr.mwx #mw-callbox{position:absolute;left:50%;top:6px;transform:translateX(-50%);width:min(720px,100%);z-index:6}.pcx .mwr.mwx #mw-callbox:empty{display:none}.pcx .mwr.mwx .mwx-ctl:empty{display:none}.pcx .mwr.mwx #mw-callbox .mwr-call{position:relative;left:auto;right:auto;bottom:auto}' +
    /* right */
    '.mwx-side{grid-column:3;grid-row:1;display:flex;flex-direction:column;gap:8px;min-height:0}' +
    '.mwx-sb{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;background:#1d2438;border:1px solid #ffffff17;border-radius:6px}.mwx-sb>b{font:800 12px var(--disp);letter-spacing:.12em}' +
    '.mwx-menu{display:inline-flex;align-items:center;gap:6px;border:1px solid #ffffff30;background:#ffffff10;color:#fff;border-radius:4px;padding:5px 9px;font:700 11px var(--body);cursor:pointer}.mwx-menu:hover{background:#ffffff22}' +
    '.mwx-p{background:#141a2bf0;border:1px solid #ffffff17;border-radius:6px;padding:8px 10px}.mwx-p h5{margin:0 0 6px;font:800 10px var(--disp);letter-spacing:.14em;color:#8a93b5}' +
    '.pcx .mwr.mwx #mwr-wx .wx-open{flex-wrap:wrap;row-gap:4px}.pcx .mwr.mwx #mwr-wx .wx-heading b{font-size:17px;white-space:nowrap}.pcx .mwr.mwx #mwr-wx .wx-outlook{flex:1 1 100%;display:flex;align-items:baseline;justify-content:space-between;text-align:left}.pcx .mwr.mwx #mwr-wx{flex:none}.pcx .mwr.mwx #mwr-wx .wx{border-radius:6px;border:1px solid #ffffff17}' +
    '.mwx-trk p{display:flex;justify-content:space-between;gap:8px;margin:0;padding:4px 0;border-top:1px solid #ffffff0f;font-size:12px}.mwx-trk p span{color:#aab2cf}.mwx-trk b{font:700 12px var(--mono)}.mwx-trk b.g{color:#3ccf7e}.mwx-trk b.y{color:#ffd24a}.mwx-trk b.o{color:#f5a524}' +
    '.mwx-feed{flex:1 1 auto;min-height:0;overflow:auto}.mwx-feed p{margin:0;padding:5px 0;border-top:1px solid #ffffff0f;font-size:11.5px;line-height:1.35;color:#aab2cf}.mwx-feed p span{display:inline-block;min-width:28px;font:700 10px var(--mono);color:#6d7699}' +
    '.mwx-feed p.new{color:#fff}.mwx-feed p.imp{color:#ffd9a0}.mwx-feed p.new.imp{color:#ffd24a}.mwx-feed p.q{color:#6d7699}' +
    /* bottom: two driver panels and the speed between */
    '.mwx-bot{grid-column:2/4;grid-row:2;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px;align-items:end}' +
    '.pcx .mwr.mwx .mwr-card{position:relative;display:grid!important;grid-template-columns:auto minmax(0,1fr) auto minmax(190px,38%);grid-template-areas:"ch tg gp gp" "tr tr tr tr" "md md md ct" "tl tl tl ct";gap:6px 12px;align-items:start;' +
    'padding:0 10px 10px!important;margin:0!important;background:#141a2bf2!important;border:1px solid #ffffff17!important;border-radius:6px!important;box-shadow:0 12px 30px #0009!important;color:#eef1fa;overflow:hidden}' +
    '.pcx .mwr.mwx .mwr-card:before{content:""!important;position:absolute!important;left:0!important;top:0!important;right:0!important;width:auto!important;height:3px!important;background:var(--c)!important;border-radius:0!important}' +
    '.pcx .mwr.mwx [id^="mw-st"]{display:contents}.pcx .mwr.mwx [id^="mw-ct"]{grid-area:ct;align-self:stretch;display:flex;flex-direction:column}' +
    '.pcx .mwr.mwx .mwr-ch{grid-area:ch;display:flex;align-items:center;gap:10px;margin:0 -10px;padding:10px 10px 8px;}.pcx .mwr.mwx .mwr-tags{grid-area:tg;align-self:center;display:flex;gap:5px;flex-wrap:nowrap;overflow:hidden}.pcx .mwr.mwx .mwr-tag{white-space:nowrap;flex:none}.pcx .mwr.mwx .mwr-gaps{grid-area:gp;align-self:center;justify-self:end;display:flex;gap:12px;font:700 12px var(--mono);color:#aab2cf}' +
    '.pcx .mwr.mwx .mwr-pos{font:900 italic 22px/1 var(--disp)!important;padding:3px 7px!important;border-radius:4px!important}.pcx .mwr.mwx .mwr-nm{font:800 15px/1.1 var(--disp)!important;letter-spacing:.04em;color:#fff}.pcx .mwr.mwx .mwr-nm small{display:block;font:700 9px var(--mono);letter-spacing:.1em;color:#8a93b5;margin-top:2px}' +
    '.pcx .mwr.mwx .pcx-trs{grid-area:tr;padding:4px 8px 6px!important;background:#0b0f1d!important;border-radius:4px!important;box-shadow:none!important}.pcx .mwr.mwx .pcx-trk{height:50px}.pcx .mwr.mwx .pcx-trk .rd{top:28px}' +
    '.pcx .mwr.mwx .mwr-mid{grid-area:md;display:flex;align-items:center;gap:10px;margin:0}.pcx .mwr.mwx .mwr-bars{flex:1;display:flex;flex-direction:column;gap:5px}.pcx .mwr.mwx .mwr-bar{font:700 10px var(--mono);letter-spacing:.04em;color:#cfd5ea}.pcx .mwr.mwx .mwr-bar>div{height:6px;margin-top:2px;border-radius:3px;background:#ffffff14;overflow:hidden}.pcx .mwr.mwx .mwr-bar>div>i{display:block;height:100%}' +
    '.mwx-tl{grid-area:tl}.mwx-tl small{display:block;font:800 9px var(--disp);letter-spacing:.14em;color:#8a93b5;margin-bottom:3px}' +
    '.pcx .mwr.mwx .mwp-tl{position:relative;display:flex;height:16px;border-radius:3px;overflow:hidden;background:#ffffff10}.pcx .mwr.mwx .mwp-tl i{display:flex;align-items:center;justify-content:center;font:800 9px var(--mono);font-style:normal;color:#0b0f1d;border-right:2px solid #141a2b}.pcx .mwr.mwx .mwp-tl i.past{opacity:.45}.pcx .mwr.mwx .mwp-tl i.plan{opacity:.55;background-image:repeating-linear-gradient(135deg,transparent 0 4px,#0004 4px 6px)}' +
    '.pcx .mwr.mwx .mwp-tl b{position:absolute;top:-2px;bottom:-2px;width:2px;background:#fff;box-shadow:0 0 0 1px #000}.pcx .mwr.mwx .mwp-sc{display:flex;justify-content:space-between;font:600 9px var(--mono);color:#6d7699;margin-top:2px}' +
    '.pcx .mwr.mwx .mwr-ctl{display:flex;flex-direction:column;gap:5px;flex:1;margin:0!important;padding:0!important}.pcx .mwr.mwx .mwf-row{background:#ffffff0b;border-color:#ffffff1c;color:#eef1fa;padding:6px 8px}.pcx .mwr.mwx .mwf-row:hover{background:#ffffff18}.pcx .mwr.mwx .mwf-row small{color:#8a93b5}' +
    '.pcx .mwr.mwx .mwr-box{margin-top:auto;min-height:38px;border-radius:4px!important;font:900 italic 14px var(--disp)!important;letter-spacing:.1em}.pcx .mwr.mwx .mwr-box.open{outline:2px solid #fff;outline-offset:1px}' +
    '.pcx .mwr.mwx .mwf-ch{background:#141a2b!important;color:#eef1fa}' +
    '.mwx-ctl{flex:none;align-self:center;display:flex;align-items:center;gap:8px;margin-top:6px;padding:5px 8px;background:#141a2bf2;border:1px solid #ffffff17;border-radius:6px;box-shadow:0 8px 24px #0009;position:relative;z-index:5}' +
    '.mwx-pp{min-width:54px;height:32px;border-radius:4px;border:1px solid #ffffff30;background:#ffffff12;color:#fff;font:900 15px var(--body);cursor:pointer}.mwx-pp.on{background:#f5c518;border-color:#f5c518;color:#0b0f1d}' +
    '.mwx-sp{display:flex;align-items:center;gap:2px}.mwx-sp b{font:800 15px var(--mono);min-width:38px;text-align:center}.mwx-sp button{width:30px;height:30px;border-radius:4px;border:0;background:#ffffff12;color:#fff;font:800 16px var(--body);cursor:pointer}.mwx-sp button:disabled{opacity:.25;cursor:default}' +
    '.mwx-kh{font:9px var(--mono);color:#6d7699;white-space:nowrap}.mwx-kh kbd,.mwx-po kbd{display:inline-block;padding:0 4px;border:1px solid currentColor;border-radius:3px;font:700 9px var(--mono);line-height:14px}' +
    '.mwx-res{height:38px;padding:0 16px;border-radius:4px;border:0;background:#f5c518;color:#0b0f1d;font:900 italic 13px var(--disp);cursor:pointer}' +
    /* Pit Options */
    '.pcx .mwr.mwx #mwx-pit{position:absolute;inset:0;z-index:8;display:flex;align-items:center;justify-content:center;pointer-events:none}.pcx .mwr.mwx #mwx-pit:empty{display:none}' +
    '.mwx-po{pointer-events:auto;width:min(760px,100%);max-height:100%;overflow:auto;background:#121827;border:1px solid #ffffff26;border-radius:8px;box-shadow:0 24px 60px #000c;color:#eef1fa}' +
    '.mwx-poh{display:flex;align-items:center;gap:8px;padding:12px 16px;border-bottom:1px solid #ffffff17;box-shadow:inset 4px 0 0 var(--c)}.mwx-poh b{font:900 italic 18px var(--disp);letter-spacing:.04em}.mwx-poh span{font:800 14px var(--disp);color:#aab2cf}.mwx-poh em{margin-left:auto;font:700 10px var(--mono);font-style:normal;color:#f5c518;letter-spacing:.08em}' +
    '.mwx-pob{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:14px;padding:14px 16px}' +
    '.mwx-tys{display:flex;flex-direction:column;gap:10px}.mwx-tg>small{display:flex;justify-content:space-between;font:800 9px var(--disp);letter-spacing:.14em;color:#8a93b5;margin-bottom:5px}.mwx-tg>small em{font:600 9px var(--mono);font-style:normal;letter-spacing:0;color:#6d7699}.mwx-tg>div{display:flex;gap:6px;flex-wrap:wrap}' +
    '.mwx-ty{position:relative;display:flex;flex-direction:column;align-items:center;gap:3px;width:86px;padding:8px 4px 6px;border-radius:5px;border:1px solid #ffffff1c;background:#ffffff08;color:#eef1fa;cursor:pointer}.mwx-ty:hover{background:#ffffff14}.mwx-ty span{font:700 11px var(--body)}' +
    '.mwx-ty.on{border-color:var(--cc);background:color-mix(in srgb,var(--cc) 22%,transparent);box-shadow:0 0 0 1px var(--cc)}.mwx-ty i{font:700 8px var(--mono);font-style:normal;color:#3ccf7e;letter-spacing:.06em;text-transform:uppercase}.mwx-ty kbd{position:absolute;top:4px;right:4px;font:700 8px var(--mono);color:#6d7699}' +
    '.mwx-cd h5{margin:0 0 6px;font:800 10px var(--disp);letter-spacing:.14em;color:#8a93b5}.mwx-cd table{width:100%;border-collapse:collapse;font-size:12px}.mwx-cd th{text-align:right;font:800 9px var(--disp);letter-spacing:.12em;color:#8a93b5;padding:4px 6px}' +
    '.mwx-cd td{padding:6px;border-top:1px solid #ffffff12;text-align:right;font:700 12px var(--mono);color:#eef1fa!important;opacity:1!important}.mwx-cd td:first-child{text-align:left;font:600 12px var(--body);color:#aab2cf}.mwx-cd td .mwr-ty{vertical-align:middle}.mwx-cd .g{color:#3ccf7e}' +
    '.mwx-nt{margin:10px 0 0;padding:8px 10px;border-radius:4px;background:#ffffff0b;font-size:12px;color:#cfd5ea}.mwx-nt.bad{background:#e2342b26;color:#ffb3ad}' +
    '.mwx-poa{display:flex;justify-content:flex-end;gap:8px;padding:12px 16px;border-top:1px solid #ffffff17}.mwx-poa button{height:40px;padding:0 16px;border-radius:4px;font:800 13px var(--body);cursor:pointer;display:inline-flex;align-items:center;gap:8px}' +
    '.mwx-cx{border:1px solid #ffffff30;background:transparent;color:#eef1fa}.mwx-ok{border:0;background:#f5c518;color:#0b0f1d;font-style:italic}' +
    '.pcx .mwr.mwx.po .mwr-lights{display:none}' +
    '</style>';
}
(function () {
  if (typeof vMwRace !== 'function') return; var v0 = vMwRace;
  vMwRace = function (S, M) { var h = v0.apply(this, arguments); return mwxOn() ? mwxCss() + h : h; };
})();
