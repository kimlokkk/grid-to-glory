'use strict';
/* ===== UI audit phase 2 (2.10.5): shorter News and Calendar, most important first =====
   News: every story was drawn at once (300 cards after a few seasons, ~65 phone screens). Now the newest UI85.news
     stories show, with "Show more" for the rest, and a line marks where each older season starts. Changing the filter
     starts again from the top.
   Calendar: 22 big cards (~4 phone screens). Now: the next race first and large, then the races still to come and the
     finished ones as compact rows (finished ones fold away, your results on the row). */
var UI85 = { news: 12, more: 12 };

/* ---------- News ---------- */
(function () {
  if (typeof hNews !== 'function' || typeof pnGroups !== 'function') return;
  hNews = function () {
    var f = UI.nwF || 'all', groups = pnGroups(f), hero = groups.filter(function (g) { return !g.interest; }).slice(0, 12).sort(function (a, b) { return pnPriority(b) - pnPriority(a); })[0];
    var rest = groups.filter(function (g) { return g !== hero; }), n = UI.nwN || UI85.news, shown = rest.slice(0, n), left = rest.length - shown.length, lastS = S.season, feed = '';
    shown.forEach(function (g) {
      var s = g.n && g.n.s; if (s != null && s !== lastS) { feed += '<div class="u85-season"><span>Season ' + s + '</span></div>'; lastS = s; }
      feed += pnCard(g, false);
    });
    return '<div class="pn42"><header class="pn-masthead"><div><small class="pd-eyebrow">THE STORIES BEHIND THE SEASON</small><h2>PADDOCK<span>WIRE</span><i>●</i></h2></div><span class="pn-edition">SEASON ' + S.season + '<b>' + (S.round ? 'AFTER ROUND ' + S.round : 'PRE-SEASON') + '</b></span></header>' +
      '<nav class="pn-filters" aria-label="News categories">' + Object.keys(NWCAT).map(function (k) { return '<button data-act="nw-f" data-v="' + k + '" aria-pressed="' + (k === f) + '" class="' + (k === f ? 'on' : '') + '">' + NWCAT[k] + '</button>'; }).join('') + '<span>' + newsList(S).length + ' archived stories</span></nav>' +
      (hero ? pnCard(hero, true) : '') +
      '<div class="pn-feed-head"><h3>IN THE PADDOCK</h3><span>' + shown.length + ' of ' + rest.length + '</span></div><div class="pn-feed">' + feed + (!groups.length ? pdEmpty('The paddock is quiet. Stories will appear as the season unfolds.') : '') + '</div>' +
      (left > 0 ? '<button class="btn wide u85-more" data-act="u85-news-more">Show ' + Math.min(UI85.more, left) + ' more <small>' + left + ' older ' + (left === 1 ? 'story' : 'stories') + '</small></button>' : '') + '</div>';
  };
  A['u85-news-more'] = function () { UI.nwN = (UI.nwN || UI85.news) + UI85.more; var y = window.scrollY; render(); window.scrollTo(0, y); };
  var f0 = A['nw-f'];
  A['nw-f'] = function (d) { UI.nwN = 0; return f0 ? f0.apply(this, arguments) : (UI.nwF = d.v, render()); };
})();

/* ---------- Calendar ---------- */
(function () {
  if (typeof hKal !== 'function') return;
  var k0 = hKal;
  function chips(c) { return '<span class="u85-chips"><span>' + laps2(c) + ' laps</span><span>Rain ' + Math.round(c.rain * 100) + '%</span>' + (c.pw != null ? '<span>Engine ' + (c.pw >= 0.55 ? 'important' : c.pw <= 0.4 ? 'minor' : 'medium') + '</span>' : '') + (c.ot != null ? '<span>Overtaking ' + (c.ot < 0.5 ? 'easy' : c.ot < 0.7 ? 'medium' : 'hard') + '</span>' : '') + '</span>'; }
  function row(i, done) {
    var ci = S.cal[i], c = circuitFor(S, ci), r = S.results[i];
    var res = done ? '<span class="u85-res ' + ssResClass(r) + '"><b>' + (r.ban ? 'BAN' : r.dnf ? 'DNF' : 'P' + r.pos) + '</b><em>' + (r.ban ? 'reserve' : r.pts ? '+' + r.pts : '') + '</em></span>' : '<span class="u85-when">' + (i - S.round === 1 ? 'Next after' : 'In ' + (i - S.round)) + '</span>';
    return '<button class="u85-row ' + (done ? 'done ' + ssResClass(r) : '') + '" data-act="th" data-v="' + ci + '"><span class="u85-r">R' + (i + 1) + '</span>' + flagSVG(ci, 22) + '<span class="u85-nm"><b>' + esc(c.name) + '</b><small>' + laps2(c) + ' laps · rain ' + Math.round(c.rain * 100) + '%</small></span>' + res + '</button>';
  }
  hKal = function () {
    var full = k0.apply(this, arguments), n = seasonRounds(S), head = full.split('<div class="sc-grid">')[0], h = head;
    if (S.round < n) {
      var ci = S.cal[S.round], c = circuitFor(S, ci);
      h += '<section class="u85-next"><div class="u85-next-copy"><span class="u85-eyebrow">Round ' + (S.round + 1) + ' · next race</span><h3>' + flagSVG(ci, 26) + esc(c.name) + '</h3><p>' + esc(c.loc) + '</p>' + chips(c) +
        '<div class="u85-next-btns"><button class="btn pri" data-act="tab" data-v="utama">Go to the race weekend →</button><button class="btn" data-act="th" data-v="' + ci + '">Circuit history</button></div></div><span class="u85-next-art">' + circuitSVG(ci, 200, 'currentColor') + '</span></section>';
    }
    var up = '', done = '';
    for (var i = S.round + 1; i < n; i++) up += row(i, false);
    for (var j = S.round - 1; j >= 0; j--) if (S.results[j]) done += row(j, true);
    h += '<div class="u85-cols">';
    if (up) h += '<section class="card u85-list"><h3>Still to come <span>' + (n - S.round - 1) + '</span></h3>' + up + '</section>';
    if (done) h += '<details class="card u85-list" ' + (S.round >= n || (typeof innerWidth === 'number' && innerWidth >= 900) ? 'open' : '') + '><summary><h3>Finished <span>' + S.round + '</span></h3><em>Your results</em></summary>' + done + '</details>';
    return h + '</div><p class="dim" style="font-size:12.5px;margin:10px 2px 0">Tap a race to see the circuit’s history.</p>';
  };
})();
