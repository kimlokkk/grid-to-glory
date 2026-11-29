'use strict';
/* ===== Prestige on show (2.6.15): the team dossier and Team HQ. What it is now, where it is heading next winter (the target is set by
   the constructors' places of the last three seasons, see prestigeTarget) and what it does for the team, with the real numbers. ===== */
function presTier(p) { return p >= 8 ? 'Heritage team' : p >= 6 ? 'Established' : p >= 4 ? 'Midfield' : p >= 2.5 ? 'Small team' : 'Minnow'; }
(function () {   /* keep last winter's value, for the change shown on the panel */
  if (typeof devWinter !== 'function') return; var w0 = devWinter;
  devWinter = function (S) { try { if (S && S.mode === 'pro' && S.teams) S.teams.forEach(function (t) { if (t.prestige != null) t.presPrev = { s: S.season + 1, v: +t.prestige.toFixed(2) }; }); } catch (e) { } return w0.apply(this, arguments); };
})();
function presHTML(t, teams) {
  if (!t || t.spec || t.prestige == null) return '';
  teams = teams || S.teams;
  var p = t.prestige, rk = 1 + teams.filter(function (x) { return (x.prestige || 0) > p; }).length, live = S.teams && S.teams[t.id] === t;
  /* next winter the season being played becomes the newest of the three: project it from the current constructors' place */
  var tg = null, played = (S.round || 0) > 0;
  if (live && typeof prestigeTarget === 'function' && S.mode === 'pro' && S.world) {
    if (played) { var pos = teamStandings(S).indexOf(t) + 1, sh0 = t.sh; t.sh = (sh0 || []).concat([{ s: S.season, pos: pos }]); try { tg = prestigeTarget(S, t); } finally { t.sh = sh0; } }
    else tg = prestigeTarget(S, t);
  }
  var nx = tg != null ? p + (tg - p) * PRES.step : null;
  var prev = t.presPrev && t.presPrev.s === S.season ? t.presPrev.v : null, ch = prev != null ? p - prev : null;
  var pips = ''; for (var i = 1; i <= 10; i++) pips += '<i class="' + (i <= Math.round(p) ? 'on' : '') + '"></i>';
  var arrow = function (d) { return Math.abs(d) < 0.05 ? '<em class="pr-eq">–</em>' : d > 0 ? '<em class="pr-up">▲' + d.toFixed(1) + '</em>' : '<em class="pr-dn">▼' + (-d).toFixed(1) + '</em>'; };
  var spon = typeof spxOn === 'function' && spxOn(S) ? spxTotal(t) : finSponBase(t), spon5 = typeof spxOn === 'function' && spxOn(S) ? SPX.base + SPX.perPres * 5 : FIN.sp0 + FIN.sp1 * 5;
  var bud = (DEV.budA + DEV.budB * p) / (DEV.budA + DEV.budB * 5) - 1, staff = 0.028 * (p - 5), pit = 0.025 * (p - 5);
  var pc = function (v) { return (v >= 0 ? '+' : '−') + Math.abs(Math.round(v * 100)) + '%'; };
  var fx = [
    ['Sponsor pull', 'deals it can attract, ~$' + Math.round(spon) + 'M a year', (spon >= spon5 ? '+' : '−') + '$' + Math.abs(Math.round(spon - spon5)) + 'M', spon >= spon5],
    ['Upgrade budget', 'every package', pc(bud), bud >= 0],
    ['Staff it attracts', 'technical staff level', pc(staff), staff >= 0],
    ['Pit crew', 'time per stop', (pit >= 0 ? '−' : '+') + Math.abs(pit).toFixed(2) + 's', pit >= 0]
  ];
  var rows = fx.map(function (x) { return '<div class="pr-fx"><span>' + x[0] + '<small>' + x[1] + '</small></span><b class="' + (x[3] ? 'up' : 'dn') + '">' + x[2] + '</b></div>'; }).join('');
  var h = '<section class="f1g pr-card" style="--tc:' + t.color + '"><header class="f1g-h"><span class="f1g-chip">PRESTIGE</span><div><small>Standing in the paddock</small><h3>' + presTier(p) + '</h3></div><span class="f1g-per"><b>#' + rk + '</b><small>OF ' + teams.length + '</small></span></header>';
  h += '<div class="pr-main"><div class="pr-big"><b>' + p.toFixed(1) + '<i>/10</i></b><span class="pr-pips">' + pips + '</span></div><div class="pr-moves">' +
    (ch != null ? '<div><small>Last winter</small><span>' + prev.toFixed(1) + ' → ' + p.toFixed(1) + ' ' + arrow(ch) + '</span></div>' : '') +
    (nx != null ? '<div><small>' + (played ? 'Next winter, if the season ends like this' : 'Next winter, from the last three seasons') + '</small><span>heading to ~' + nx.toFixed(1) + ' ' + arrow(nx - p) + '</span></div>' : '') + '</div></div>';
  h += '<div class="pr-sec"><small>What it brings · against a prestige 5 team</small>' + rows + '</div>';
  if (typeof SPX !== 'undefined' && typeof spxOn === 'function' && spxOn(S)) h += '<p class="pr-note">' + (p >= SPX.heritage ? 'Heritage name: at ' + SPX.heritage + '+ the team keeps its own name, no sponsor can buy it.' : 'Below ' + SPX.heritage + ' a title sponsor may buy naming rights, paying ' + Math.round(SPX.naming * 100) + '% more.') + '</p>';
  return h + '<p class="f1g-foot">Each winter prestige moves a quarter of the way to where the last three seasons put it · P1 aims at 10, last at 1</p>' +
    (typeof tgHelp === 'function' ? tgHelp('How is prestige set?', '<p>Each winter the game looks at the constructors\' places of the last three seasons (the latest counts most: 50%, 30%, 20%) and turns them into a target: P1 every year is 10, last every year is 1, and each title adds 0.5. Prestige moves a quarter of the way to that target, with a little luck, so one good season lifts it slowly and one bad season does not ruin it.</p><p>A high prestige brings more sponsor money, a bigger budget for each upgrade, better technical staff and a quicker pit crew, and top drivers and directors are keener to join.</p>') : '') + '</section>';
}
/* Team HQ: the panel goes in the right-hand column, after the championship battle */
(function () {
  if (typeof tgBattle !== 'function') return; var b0 = tgBattle;
  tgBattle = function (t) { var h = b0.apply(this, arguments); try { if (t && !t.spec && S.mode === 'pro') h += presHTML(t); } catch (e) { } return h; };
})();
