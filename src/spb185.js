'use strict';
/* ===== 2.83.0 (spb185.js): the story pack one tap after a race, manager mode =====
   The driver career has a story pack fold on its race result; a principal had to go to the Season tab for it. Now:
     race result      a card with Download .txt, Copy, More (the full window with the other scopes); PC: the same three in the bottom bar
     HQ, last race    the same download beside the last race (phone: under the recap; PC: top of the paddock inbox), so a
                      simulated race has it too; when the season is over also the whole season
   The text is storyPackText's own; nothing in it changes. */
var SPB = { on: true };
function spbOn(S) { return !!(SPB.on && S && S.mgr && typeof mgrOn === 'function' && mgrOn(S) && typeof storyPackText === 'function'); }
function spbText(scope) { return spSafe('story pack', function () { return storyPackText(scope); }); }
function spbName(S, scope) { return 'grid-to-glory-s' + S.season + (scope === 'season' ? '-season' : '-r' + S.round) + '-story-pack.txt'; }
function spbCss() {
  return '<style>.spb{display:grid;gap:10px}.spb .h small{display:block;font:700 9.5px var(--mono);letter-spacing:.08em;text-transform:uppercase;opacity:.65}.spb .h b{display:block;font:800 italic 17px/1.15 var(--disp);text-transform:uppercase;margin-top:2px}' +
    '.spb .b{display:grid;grid-template-columns:2fr 1fr 1fr;gap:8px}.spb .b .btn{width:100%;min-width:0;padding-left:8px;padding-right:8px;white-space:nowrap}' +
    '.spb-row{display:flex;gap:8px;margin:8px 0 0}.spb-row button{flex:1;min-width:0;min-height:40px;padding:8px 10px;border:1px solid rgba(127,127,127,.35);border-radius:11px;background:transparent;color:inherit;font:700 12.5px/1.2 var(--body);cursor:pointer}.spb-row button:hover{border-color:currentColor}' +
    '.pcx .spb-row{margin:0 0 8px}.pcx .spb-row button{min-height:32px;padding:5px 10px}</style>';
}
function spbCard(S) {
  var r = (S.rr || []).filter(function (x) { return x.s === S.season; }).pop(), c = r && CIRCUITS[r.ci];
  return spbCss() + '<section class="card spb"><div class="h"><small>Story pack' + (r ? ' · S' + r.s + ' R' + (r.r + 1) : '') + '</small><b>' + (c ? esc(c.name) : 'This race') + ' as text</b></div>' +
    '<div class="b"><button class="btn" data-act="spb-dl" data-v="latest">⬇ Download .txt</button><button class="btn" data-act="spb-copy" data-v="latest">Copy</button><button class="btn" data-act="sp-open" data-v="latest">More</button></div></section>';
}
function spbBar() {
  return '<button class="btn" data-act="spb-dl" data-v="latest">⬇ Story pack .txt</button><button class="btn" data-act="spb-copy" data-v="latest">Copy</button><button class="btn" data-act="sp-open" data-v="latest">More</button>';
}
function spbRow(S) {
  if (!(S.rr || []).some(function (x) { return x.s === S.season; })) return '';
  return spbCss() + '<div class="spb-row"><button data-act="spb-dl" data-v="latest">⬇ Story pack · R' + S.round + '</button>' + (S.round >= seasonRounds(S) ? '<button data-act="spb-dl" data-v="season">⬇ Whole season</button>' : '') + '</div>';
}
(function () {
  if (typeof A === 'undefined') return;
  A['spb-dl'] = function (d) {
    if (!S || !S.drivers) return; var v = (d && d.v) || 'latest';
    try {
      var a = document.createElement('a'), url = URL.createObjectURL(new Blob([spbText(v)], { type: 'text/plain;charset=utf-8' }));
      a.href = url; a.download = spbName(S, v); document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 2000); toast('Story pack: ' + spbName(S, v));
    } catch (e) { toast('Could not start the download. Use Copy instead.'); }
  };
  /* no clipboard (an old browser, or refused): the full window, where the text can be selected */
  A['spb-copy'] = function (d) {
    if (!S || !S.drivers) return; var v = (d && d.v) || 'latest', open = function () { A['sp-open']({ v: v }); };
    try { navigator.clipboard.writeText(spbText(v)).then(function () { toast('Story pack copied.'); }, open); } catch (e) { open(); }
  };
  if (typeof vMwRes === 'function') { var r0 = vMwRes; vMwRes = function (S) {
    var h = r0.apply(this, arguments);
    try { if (!spbOn(S)) return h; var k = '<div class="mwv-acts">', i = h.lastIndexOf(k);
      if (i >= 0 && typeof pcxOn === 'function' && pcxOn()) return h.slice(0, i + k.length) + spbBar() + h.slice(i + k.length);   /* PC: in the bar along the bottom, always in view */
      return i < 0 ? h + spbCard(S) : h.slice(0, i) + spbCard(S) + h.slice(i); } catch (e) { return h; }
  }; }
  if (typeof hqxRecap === 'function') { var q0 = hqxRecap; hqxRecap = function (S) {
    var h = q0.apply(this, arguments); try { return h && spbOn(S) ? h + spbRow(S) : h; } catch (e) { return h; }
  }; }
  if (typeof pcxInbox === 'function') { var x0 = pcxInbox; pcxInbox = function (S) {
    var h = x0.apply(this, arguments); try { return spbOn(S) ? h.replace(/(<div class="pcx-pb"[^>]*>)/, function (m) { return m + spbRow(S); }) : h; } catch (e) { return h; }
  }; }
})();
