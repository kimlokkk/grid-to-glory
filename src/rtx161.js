'use strict';
/* ===== 2.65.0: the retirement screen, a send-off =====
   Before: four plain cards (name and three chips, a Hall of Fame list, two "next chapter" cards, buttons).
   Now (pro mode): a broadcast-style farewell in the colours of the last team: helmet, flag, name, a trophy for every world title,
   the F1 numbers that matter, the title years, every season on a timeline, the teams driven for, the all-time records held and
   the best seasons, then the next chapter as large choices and the legacy (Hall of Fame book, backups).
   The actions are the old ones (mgr-enter, successor-new, successor-pick, successor-world, menu, export, hall-export,
   hall-import, hof-export). RTX.off restores the old screen. */
var RTX = { v: 1, off: false };
function rtxTeamName(S, sh) { var t = typeof tkoTeamBy === 'function' ? tkoTeamBy(S, sh) : null; if (!t) return sh; var w = (t.was || []).filter(function (x) { return x.short === sh; })[0]; return w ? w.name : t.name; }
function rtxData(S, e) {
  var p = e.driver, name = p.name, L = typeof arAll === 'function' ? arAll(S, 'f1').filter(function (x) { return x.src !== 'live'; }) : [];
  var f1 = { s: 0, w: 0, pd: 0, pl: 0, fl: 0, pts: 0 }, titles = [], best = null, margin = null;
  L.slice().reverse().forEach(function (x) {
    var me = x.d.filter(function (d) { return d.n === name; })[0]; if (!me) return;
    f1.s++; f1.w += me.w || 0; f1.pd += me.pd || 0; f1.pl += me.pl || 0; f1.fl += me.fl || 0; f1.pts += me.pts || 0;
    if (x.ch === name) { titles.push({ s: x.s, tm: me.tm, tc: me.tc }); var ru = x.d.filter(function (d) { return d.p === 2; })[0]; if (ru && (!margin || me.pts - ru.pts > margin.v)) margin = { v: me.pts - ru.pts, s: x.s, n: ru.n }; }
    if (!best || (me.w || 0) > best.w || ((me.w || 0) === best.w && me.pts > best.pts)) best = { s: x.s, w: me.w || 0, pts: me.pts, tm: me.tm, tc: me.tc, p: me.p };
  });
  var R = typeof arRecords === 'function' ? arRecords(S, 'f1') : null, held = [];
  if (R) [['dTitles', 't', 'world titles'], ['dWins', 'w', 'wins'], ['dPods', 'pd', 'podiums'], ['dPoles', 'pl', 'pole positions'], ['dFl', 'fl', 'fastest laps']].forEach(function (k) {
    var top = R[k[0]] && R[k[0]][0]; if (top && top.n === name) held.push({ v: top[k[1]], t: 'Most ' + k[2] + ' in history', gap: R[k[0]][1] ? top[k[1]] - R[k[0]][1][k[1]] : null, by: R[k[0]][1] ? R[k[0]][1].n : null });
  });
  if (R && R.best && R.best.pts && R.best.pts.n === name) held.push({ v: R.best.pts.v, t: 'Most points in a season (S' + R.best.pts.s + ')' });
  if (R && R.best && R.best.w && R.best.w.n === name) held.push({ v: R.best.w.v, t: 'Most wins in a season (S' + R.best.w.s + ')' });
  var rows = (S.hist || []).filter(function (r) { return !r.inactive; }), teams = {}, order = [];
  rows.forEach(function (r) {
    if ((r.league || 'f1') !== 'f1' || r.reserve) return;
    var o = teams[r.team]; if (!o) { o = teams[r.team] = { sh: r.team, c: r.tcol, n: rtxTeamName(S, r.team), s: 0, t: 0, w: 0, from: r.season, to: r.season }; order.push(o); }
    o.s++; o.w += r.wins || 0; if (r.pos === 1) o.t++; o.to = r.season; o.c = r.tcol || o.c;
  });
  var last = rows.filter(function (r) { return (r.league || 'f1') === 'f1'; }).slice(-1)[0] || rows.slice(-1)[0];
  return { L: L, f1: f1, titles: titles, best: best, margin: margin, held: held, rows: rows, teams: order, last: last, debut: rows[0] };
}
function rtxHTML() {
  careerInit(S);
  var e = careerRetire(S, 'Retired'), p = e.driver, live = progressionPlayer(S) || p, D = rtxData(S, e), bonus = careerLegacyBonus(S.hallOfFame), lg = e.legacy || {};
  var tc = D.last && D.last.tcol || '#c9a646', nT = D.titles.length || lg.f1Titles || 0;
  var helm = ''; try { helm = helmetSVG(live, 132); } catch (x) { helm = ''; }
  var flag = typeof flagE === 'function' ? flagE(p.nat) : '', nat = typeof natName === 'function' ? natName(p.nat) : p.nat || '';
  var span = D.debut ? 'S' + D.debut.season + ' – S' + (D.last ? D.last.season : S.season) : '';
  var h = '<div class="top"><div class="brand">Grid to <b>Glory</b></div></div><div class="rx">';
  /* the hero */
  h += '<section class="rx-hero" style="--tc:' + esc(tc) + '"><div class="rx-glow"></div><div class="rx-hero-in">' +
    '<div class="rx-helm">' + helm + '</div>' +
    '<div class="rx-id"><span class="rx-eye">CAREER COMPLETE</span><h1 class="rx-name">' + esc(p.name) + '</h1>' +
    '<p class="rx-meta">' + flag + '<span>' + esc(nat) + '</span><span>·</span><span>' + esc(e.reason || 'Retired') + ' at ' + p.age + '</span>' + (span ? '<span>·</span><span>' + span + '</span>' : '') + '</p></div></div>' +
    (nT ? '<div class="rx-trophies" aria-label="' + nT + ' world titles">' + (D.titles.length ? D.titles : Array.apply(null, Array(nT)).map(function () { return null; })).map(function (t, i) {
      return '<span class="rx-cup" style="--d:' + (i * 60) + 'ms' + (t ? ';--cc:' + esc(t.tc || '#e3b341') : '') + '" title="' + (t ? 'S' + t.s + ' · ' + esc(t.tm) : 'World title') + '">' + RTX_CUP + (t ? '<small>S' + t.s + '</small>' : '') + '</span>';
    }).join('') + '</div>' : '') +
    '<div class="rx-big"><div class="rx-k rx-gold"><b>' + nT + '</b><span>World title' + (nT === 1 ? '' : 's') + '</span></div><div class="rx-k"><b>' + D.f1.w + '</b><span>F1 wins</span></div><div class="rx-k"><b>' + D.f1.pd + '</b><span>Podiums</span></div><div class="rx-k"><b>' + D.f1.pl + '</b><span>Poles</span></div><div class="rx-k"><b>' + (e.career && e.career.starts || 0) + '</b><span>Starts</span></div><div class="rx-k"><b>' + (lg.score || 0) + '</b><span>Legacy</span></div></div></section>';
  /* records held and the best seasons */
  var tiles = D.held.map(function (x) { return '<div class="rx-rec"><b>' + x.v + '</b><span>' + esc(x.t) + '</span>' + (x.gap != null && x.gap > 0 ? '<small>+' + x.gap + ' on ' + esc(x.by) + '</small>' : '') + '</div>'; });
  if (D.best) tiles.push('<div class="rx-rec rx-alt" style="--tc:' + esc(D.best.tc) + '"><b>S' + D.best.s + '</b><span>Best season: ' + D.best.w + ' wins, ' + D.best.pts + ' pts' + (D.best.p === 1 ? ', champion' : ', P' + D.best.p) + '</span><small>' + esc(D.best.tm) + '</small></div>');
  if (D.margin) tiles.push('<div class="rx-rec rx-alt"><b>+' + D.margin.v + '</b><span>Biggest title margin (S' + D.margin.s + ')</span><small>over ' + esc(D.margin.n) + '</small></div>');
  if (lg.juniorTitles) tiles.push('<div class="rx-rec rx-alt"><b>' + lg.juniorTitles + '</b><span>Junior title' + (lg.juniorTitles === 1 ? '' : 's') + '</span></div>');
  if (tiles.length) h += '<section class="rx-sec"><h2 class="rx-h">The legend</h2><div class="rx-recs">' + tiles.join('') + '</div></section>';
  /* the timeline */
  if (D.rows.length) {
    h += '<section class="rx-sec"><h2 class="rx-h">Season by season</h2><div class="rx-tl" role="list">' + D.rows.map(function (r) {
      var lgk = (r.league || 'f1').toUpperCase(), ht = Math.max(14, 100 - (Math.min(r.pos, 20) - 1) * 4.5), champ = r.pos === 1;
      return '<div class="rx-yr' + (champ ? ' rx-ch' : '') + (lgk !== 'F1' ? ' rx-jr' : '') + '" role="listitem" style="--tc:' + esc(r.tcol || '#888') + ';--h:' + ht + '%"><span class="rx-p">' + (champ ? '★' : 'P' + r.pos) + '</span><span class="rx-bar"></span><span class="rx-tm">' + esc(r.team) + '</span><span class="rx-s">' + (lgk !== 'F1' ? lgk + ' ' : '') + 'S' + r.season + '</span></div>';
    }).join('') + '</div><p class="rx-note">Bar height: championship place. Stars: titles. Scroll for every season.</p></section>';
  }
  /* the teams */
  if (D.teams.length) h += '<section class="rx-sec"><h2 class="rx-h">The teams</h2><div class="rx-teams">' + D.teams.map(function (o) {
    return '<div class="rx-team" style="--tc:' + esc(o.c || '#888') + '"><b>' + esc(o.n) + '</b><span>S' + o.from + (o.to !== o.from ? '–S' + o.to : '') + ' · ' + o.s + ' season' + (o.s === 1 ? '' : 's') + '</span><div class="rx-tn"><span><i>' + o.t + '</i>title' + (o.t === 1 ? '' : 's') + '</span><span><i>' + o.w + '</i>wins</span></div></div>';
  }).join('') + '</div></section>';
  /* the next chapter */
  var canMgr = S.mode === 'pro' && !S.mgr && typeof MGR !== 'undefined' && !MGR.off && leagueOf(S) === 'f1' && S.round >= seasonRounds(S) && S.lead;
  var cands = ['f3', 'f2'].reduce(function (a, l) { return a.concat(worldView(S, l).drivers); }, []).filter(function (d) { return d.age <= 21; });
  h += '<section class="rx-sec"><h2 class="rx-h">The next chapter</h2><div class="rx-next">' +
    (canMgr ? '<div class="rx-opt rx-feat"><span class="rx-tag">SAME WORLD · PIT WALL</span><h3 class="rx-oh">Become a team principal</h3><p>Take a year away, then join the list of principal candidates. Your titles and wins become reputation, and the teams you raced for remember you.</p><button class="btn pri wide" data-act="mgr-enter">Become a team principal</button></div>' : '') +
    '<div class="rx-opt"><span class="rx-tag">SAME WORLD · NEW DRIVER</span><h3 class="rx-oh">A new rookie</h3><p>The world moves to next season. Your rookie starts in F3 at 16 with +' + bonus + ' XP from your legacy.</p><input type="text" id="successor-name" maxlength="36" placeholder="New driver name" aria-label="New driver name"><button class="btn wide" data-act="successor-new">Create a new rookie</button>' +
    (cands.length ? '<details class="rx-prot"><summary>Or carry on with a protégé (' + cands.length + ')</summary><div class="rx-plist">' + cands.map(function (d) { return '<button class="btn sm" data-act="successor-pick" data-v="' + d.uid + '">' + (typeof flagE === 'function' ? flagE(d.nat) : '') + esc(d.name) + ' · ' + d.age + '</button>'; }).join('') + '</div></details>' : '') + '</div>' +
    '<div class="rx-opt"><span class="rx-tag">FRESH START</span><h3 class="rx-oh">A new world</h3><p>New teams, new rivals, the same Hall of Fame. Your new driver takes the name typed under A new rookie.</p><button class="btn wide" data-act="successor-world">Start a new world</button></div></div></section>';
  /* the legacy */
  var HF = (S.hallOfFame || []).filter(function (x) { return x && x.driver; });
  h += '<section class="rx-sec rx-leg"><h2 class="rx-h">The legacy</h2><p class="rx-note">Keep it outside the browser: site data can be cleared.</p><div class="rx-btns">' +
    (typeof hofButton === 'function' && typeof HOF !== 'undefined' && !HOF.off ? '<button class="btn pri" data-act="hof-export">Hall of Fame book</button>' : '') +
    '<button class="btn" data-act="export">Export full save</button><button class="btn" data-act="hall-export">Back up records</button><button class="btn" data-act="hall-import">Restore backup</button></div>' +
    (HF.length ? '<div class="rx-hof">' + HF.map(function (x) { var k = x.career || {}, l = x.legacy || {}; return '<div class="rx-hrow' + (x.driver.name === p.name ? ' rx-me' : '') + '"><b>' + esc(x.driver.name) + '</b><span>' + (l.f1Titles || 0) + ' titles · ' + (k.wins || 0) + ' wins, all series · legacy ' + (l.score || 0) + '</span></div>'; }).join('') + '</div>' : '') +
    '<p class="rx-note">Next career bonus: +' + bonus + ' XP from the highest eligible package only. Money, stats and mastery are not inherited. The starting archetype is ' + esc(ARCHS[S.arch] ? ARCHS[S.arch].n : '') + '.</p></section>';
  h += '<button class="btn wide" data-act="menu">Menu</button></div>';
  return h;
}
var RTX_CUP = '<svg viewBox="0 0 32 40" aria-hidden="true"><defs><linearGradient id="rxg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9a3"/><stop offset=".5" stop-color="#e3b341"/><stop offset="1" stop-color="#a5761d"/></linearGradient></defs><path d="M8 3h16v9c0 5-3.6 9-8 9s-8-4-8-9z" fill="url(#rxg)"/><path d="M8 6H3v3c0 4 2.6 6.5 6 7M24 6h5v3c0 4-2.6 6.5-6 7" fill="none" stroke="#d9a93a" stroke-width="2.2"/><path d="M13 21h6l1 8h-8z" fill="url(#rxg)"/><rect x="9" y="29" width="14" height="5" rx="1.5" fill="url(#rxg)"/><path d="M11 6.5c0 4 1.3 7 3 8.5" stroke="#ffffff88" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>';
(function () {
  if (typeof vRetire !== 'function') return;
  var v0 = vRetire;
  vRetire = function () {
    if (RTX.off || !S || S.mode !== 'pro') return v0.apply(this, arguments);
    try { return rtxHTML(); } catch (e) { return v0.apply(this, arguments); }
  };
})();
