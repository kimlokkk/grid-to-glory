'use strict';
/* ===== 2.77.0 The Season tab on the computer console (pcx171): a layout of its own for each view, not the phone page stretched.
   Calendar keeps pcx171's two columns. The others get a toolbar along the top and columns that each scroll on their own:
     Results    the race cards on the left, the full classification of the chosen race on the right (the latest by default;
                a card opens it there instead of a pop-up).
     Standings  drivers and constructors side by side, each table full height.
     News       the top story on the left, the feed in a grid of three on the right.
     World      the paddock (hero, spotlights, departures) on the left, the grid browser on the right.
     Records    the archive header and its switches on the left, the list in two columns on the right.
   The pieces are moved inside their own page element (descendant styles keep working); the phone is untouched. ===== */
var PCS = {
  results: { scope: '', bar: ['season-browse', 'season-note'], a: ['*'], b: ['pcs-rr'], w: 'minmax(0,1.2fr) minmax(420px,1fr)' },
  standings: { scope: '', bar: ['season-browse', 'season-tabs', 'season-note'], a: ['*'], w: 'minmax(0,1fr)' },
  news: { scope: 'pn42', bar: ['pn-masthead', 'pn-filters'], a: ['pn-feature'], b: ['*'], w: 'minmax(340px,.85fr) minmax(0,2fr)' },
  world: { scope: 'pw42', a: ['pw-hero', 'pw-spots', 'pw-departed'], b: ['*'], w: 'minmax(360px,.75fr) minmax(0,2fr)' },
  archive: { scope: 'ar47', a: ['ar-hero', 'hof-row', 'ar-seg'], b: ['*'], w: 'minmax(360px,.7fr) minmax(0,2fr)' }
};
function pcsView() { return (typeof u87View === 'function' ? u87View(UI.musimView || 'calendar') : UI.musimView) || 'calendar'; }
function pcsOn() { return typeof pcxOn === 'function' && pcxOn() && UI.screen === 'hub' && UI.mtab === 'sea' && !!PCS[pcsView()]; }
/* the full result of the chosen race, for the right-hand column */
function pcsRace(root) {
  var cards = [].slice.call(root.querySelectorAll('.sr-card[data-v]')); if (!cards.length || typeof rrHTML !== 'function' || typeof seasonRaceRows !== 'function') return null;
  var keys = cards.map(function (c) { return c.dataset.v; }), k = keys.indexOf(UI.pcsRace) >= 0 ? UI.pcsRace : keys[keys.length - 1];
  cards.forEach(function (c) { c.classList.toggle('pcs-on', c.dataset.v === k); });
  var e = seasonRaceRows().filter(function (x) { return x.s + ':' + x.r === k; })[0]; if (!e) return null;
  var teams = e.teams || (typeof worldView === 'function' ? worldView(S, e.league || leagueOf(S)).teams : null), sec = document.createElement('section');
  sec.className = 'pcs-rr';
  try { sec.innerHTML = '<div class="pcs-rrh"><small>Full result</small><b>R' + (e.r + 1) + ' · ' + esc(CIRCUITS[e.ci] ? CIRCUITS[e.ci].name : '') + '</b></div>' + rrHTML(0, e, teams); } catch (err) { return null; }
  return sec;
}
function pcsLayout() {
  var v = pcsView(), cfg = PCS[v], main = document.querySelector('.pcx-main.light'); if (!cfg || !main) return false;
  var sea = main.querySelector('.ux-sea'); if (!sea || sea.classList.contains('pcs')) return !!sea;
  var scope = cfg.scope ? sea.querySelector('.' + cfg.scope) : sea; if (!scope) return false;
  main.classList.add('cols', 'pcs-main'); sea.classList.add('pcs', 'pcs-' + v);
  if (scope !== sea) scope.classList.add('pcs-scope');
  if (v === 'results') { var rr = pcsRace(sea); if (rr) scope.appendChild(rr); }
  var has = function (e, list) { return list && list.some(function (c) { return c !== '*' && e.classList.contains(c); }); };
  var kids = [].slice.call(scope.children).filter(function (e) { return e.tagName !== 'STYLE' && !e.classList.contains('hub-sections'); });
  var bar = document.createElement('div'), body = document.createElement('div'), A1 = document.createElement('div'), B1 = document.createElement('div');
  bar.className = 'pcs-bar'; body.className = 'pcs-body'; A1.className = 'pcs-col a'; B1.className = 'pcs-col b';
  kids.forEach(function (e) {
    if (has(e, cfg.bar)) bar.appendChild(e);
    else if (has(e, cfg.a)) A1.appendChild(e);
    else if (has(e, cfg.b)) B1.appendChild(e);
    else if (cfg.b && cfg.b.indexOf('*') >= 0) B1.appendChild(e);
    else A1.appendChild(e);
  });
  var cols = [A1, B1].filter(function (c) { return c.children.length; });
  body.style.gridTemplateColumns = cols.length > 1 ? cfg.w : 'minmax(0,1fr)';
  cols.forEach(function (c) { body.appendChild(c); });
  if (bar.children.length) scope.appendChild(bar);
  scope.appendChild(body);
  return true;
}
(function () {
  if (typeof pcxPanelize !== 'function') return; var p0 = pcxPanelize;
  pcxPanelize = function (key) {
    if (key === 'sea' && pcsOn()) { try { if (pcsLayout()) return; } catch (e) { } }
    return p0.apply(this, arguments);
  };
  /* keep each column where it was when the page redraws on the same view */
  if (typeof render === 'function') { var r0 = render, kp = null;
    render = function () {
      var cs = document.querySelectorAll('.pcs-col'); if (cs.length) kp = { v: pcsView(), y: [].map.call(cs, function (c) { return c.scrollTop; }) };
      var out = r0.apply(this, arguments);
      try { if (kp && pcsOn() && kp.v === pcsView()) [].forEach.call(document.querySelectorAll('.pcs-col'), function (c, i) { c.scrollTop = kp.y[i] || 0; }); } catch (e) { }
      return out;
    }; }
  if (typeof A !== 'undefined' && A['season-race']) {
    var sr0 = A['season-race'];
    A['season-race'] = function (d) { if (pcsOn() && pcsView() === 'results') { UI.pcsRace = d.v; render(); return; } return sr0.apply(this, arguments); };
  }
})();
/* styles: only under the console's Season views */
(function () {
  if (typeof pcxCss !== 'function') return; var c0 = pcxCss;
  pcxCss = function () {
    return c0.apply(this, arguments) + '<style>' +
      '.pcx-main.pcs-main>.stack{flex:1;min-height:0;display:flex;flex-direction:column;margin:0;max-width:none}' +
      '.ux-sea.pcs{flex:1;min-height:0;display:flex;flex-direction:column;gap:12px;margin:0}.ux-sea.pcs .pcs-scope{flex:1;min-height:0;display:flex;flex-direction:column;gap:12px;margin:0;padding:0}' +
      '.pcs .pcs-bar{display:flex;align-items:center;gap:10px 16px;flex-wrap:wrap;flex:none}.pcs .pcs-bar>*{margin:0!important}' +
      '.pcs .pcs-bar .season-browse{flex:none;gap:14px}.pcs .pcs-bar .season-note{flex:1 1 260px;padding:8px 12px;font-size:13px}.pcs .pcs-bar .season-tabs{flex:none}' +
      '.pcs .pcs-body{flex:1;min-height:0;display:grid;gap:16px}.pcs .pcs-col{min-height:0;overflow:auto;display:flex;flex-direction:column;gap:12px;padding:0 4px 16px 0}.pcs .pcs-col>*{margin:0!important;max-width:none;flex:none}' +
      /* results */
      '.pcs-results .sr-grid{display:grid!important;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px}.pcs-results .sr-card.pcs-on{outline:3px solid #ffd24a;outline-offset:-1px;box-shadow:0 6px 18px #0d112022}' +
      '.pcs-rr{background:var(--xpn,#fff);border:1px solid var(--xln,#e2dccf);border-radius:16px;padding:14px 16px;color:var(--xink,#151a33)}.pcs-rrh{display:flex;align-items:baseline;gap:10px;margin-bottom:8px}.pcs-rrh small{font:700 10px var(--disp);letter-spacing:.14em;text-transform:uppercase;color:var(--xdm,#6b7290)}.pcs-rrh b{font:italic 800 20px var(--disp);text-transform:uppercase}' +
      '.pcs-rr table{width:100%}.pcs-rr .btn.wide{display:none}' +
      /* standings: the two tables side by side, full height */
      '.pcs-standings .season-standings-grid{display:grid!important;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:16px;align-items:start}.pcs-standings .season-standings-grid>*{margin:0;min-width:0}' +
      '.pcs-standings td,.pcs-standings th{white-space:nowrap}.pcs-standings .sp-card .scroll{overflow:visible}' +
      /* news */
      '.pcs-news .pn-masthead{flex:1 1 auto;padding:0;border:0}.pcs-news .pn-filters{flex:none;border:0;padding:0}' +
      '.pcs-news .pn-feature{display:flex!important;flex-direction:column;height:auto!important;min-height:0}.pcs-news .pn-feature .pn-art{width:100%!important;height:230px!important;flex:none}.pcs-news .pn-feature .pn-copy{width:auto!important;flex:1}' +
      '.pcs-news .pn-feed{display:grid!important;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px}.pcs-news .pn-feed .pn-story{width:auto!important;min-height:0}.pcs-news .pn-feed .pn-art{height:130px!important}' +
      /* world */
      '.pcs-world .pw-spots{display:flex!important;flex-direction:column;gap:10px}.pcs-world .pw-spot{width:auto!important}.pcs-world .pw-hero{display:block;min-height:0;padding:24px 26px}.pcs-world .pw-hero>div:first-child{position:relative;z-index:2}.pcs-world .pw-hero h2{font-size:clamp(28px,2vw,38px);line-height:1.02;max-width:none;white-space:nowrap}.pcs-world .pw-hero h2 span{display:inline-block;font-size:.8em;margin:0 0 0 10px}.pcs-world .pw-hero p{max-width:62%}.pcs-world .pw-hero-meta{flex-wrap:wrap;row-gap:10px}.pcs-world .pw-hero-meta>span:last-child{flex-basis:100%;font-size:8px;letter-spacing:1px}.pcs-world .pw-hero-helmet{position:absolute;right:-8px;bottom:-18px;top:auto;width:140px;transform:rotate(9deg);opacity:.9;z-index:1}.pcs-world .pw-hero-helmet svg{width:140px;height:auto}' +
      /* records */
      '.pcs-archive .ar-list{display:grid!important;grid-template-columns:repeat(auto-fill,minmax(420px,1fr));gap:10px;align-content:start}.pcs-archive .ar-list>*{margin:0!important}' +
      '.pcs-archive .ar-seg{display:grid!important;grid-template-columns:repeat(3,1fr)}.pcs-archive .pcs-col.b>.ar-note{background:var(--xpn,#fff);border:1px dashed var(--xln,#d9d2c4);border-radius:14px;padding:40px 28px;font-size:13px;color:var(--xdm,#6b7290);text-align:center}' +
      '</style>';
  };
})();
