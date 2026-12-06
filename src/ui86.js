'use strict';
/* ===== UI audit phase 3 (2.10.6): Team HQ in four parts =====
   Before: 13 panels on one page (about 9 phone screens): standing, car, engines, sponsors, R&D, budget, contracts,
   prestige, people, history all mixed. Now four tabs, the most important first:
     Overview  the team, the constructors' fight and the boss's target, the car pace ladder, the trophy room
     Car       technical file, power units, R&D workshop (wind tunnel, development log)
     Business  sponsors, budget & facilities, prestige
     People    who runs the team, contracts & policy, line-up, teammate
   The panels are the same ones as before, only placed; the Team HQ of a junior team and the situation mode stay as they were. */
var U86 = [
  ['overview', 'Overview', ['.tg-hero', '.team-season', '.tg-power', '.tg-history']],
  ['car', 'Car', ['.tg-bp', '.pu-team', '.tg-work']],
  ['business', 'Business', ['.spx-card', '.tg-factory', '.pr-card']],
  ['people', 'People', ['.tg-boss', '.tg-contracts', '.team-lineup', '.team-bond']]
];
function u86Sub() { var k = UI.teamSub; return U86.some(function (x) { return x[0] === k; }) ? k : 'overview'; }
function u86Split(html, sub) {
  var box = document.createElement('div'); box.innerHTML = html;
  var root = box.querySelector('.team-hq.tg-f1'); if (!root) return null;
  var used = [], parts = {};
  U86.forEach(function (x) { parts[x[0]] = []; x[2].forEach(function (sel) { var el = root.querySelector(sel); if (el && used.indexOf(el) < 0) { used.push(el); parts[x[0]].push(el); } }); });
  /* anything not placed stays visible on Overview, so a new panel is never lost */
  var leftovers = [], cand = [].slice.call(root.children).concat([].slice.call(root.querySelectorAll('.tg-col > *')));
  cand.forEach(function (el) { if (el.classList.contains('tg-col')) return; if (!used.some(function (u) { return u === el || u.contains(el) || el.contains(u); })) leftovers.push(el); });
  parts.overview = parts.overview.concat(leftovers);
  var nav = '<nav class="u86-sub" aria-label="Team sections">' + U86.map(function (x) { var on = x[0] === sub; return '<button data-act="u86-sub" data-v="' + x[0] + '" class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '">' + x[1] + '</button>'; }).join('') + '</nav>';
  var first = parts[sub][0] && parts[sub][0].matches('.tg-hero') ? parts[sub].shift().outerHTML : '';
  var cls = root.getAttribute('class'), style = root.getAttribute('style') || '';
  return '<div class="' + cls + ' u86 u86-' + sub + '" style="' + style + '">' + nav + first + '<div class="u86-body">' + parts[sub].map(function (el) { return el.outerHTML; }).join('') + '</div></div>';
}
(function () {
  if (typeof hTeam !== 'function') return;
  var t0 = hTeam;
  hTeam = function () {
    var h = t0.apply(this, arguments);
    try { if (S && !S.sit && !(myTeam() && myTeam().spec) && typeof document !== 'undefined') { var r = u86Split(h, u86Sub()); if (r) return r; } } catch (e) { }
    return h;
  };
  if (typeof A !== 'undefined') A['u86-sub'] = function (d) {
    UI.teamSub = d.v; render();
    var n = document.querySelector('.u86-sub'); if (n && n.getBoundingClientRect().top < 0) n.scrollIntoView({ block: 'start' });
  };
})();
