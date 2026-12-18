'use strict';
/* ===== Pre-season testing (2.18.0) =====
   The order is the real one: the winter builds the new car, then three days of testing at the first race's circuit, then round 1.
   Runs once a season at round 0, after the whole winter (startNewSeason, and a new career). No new random numbers:
   everything comes from a hash of the season, so a reload shows the same test and the race dice are untouched.
     Mileage   each team runs up to TST.day laps a day; reliability failures (Poisson, more with a weaker reliability rating)
               cost TST.lost laps each. A rule change year adds teething trouble for everyone.
     Setup     the engineers learn the new car from the mileage: against the grid's average mileage, up to +/- TST.setK setup %
               for the engineers' own setup in the first rounds (fading over TST.fade rounds), x TST.majK after major new rules.
               Zero on average: it moves teams against each other, it does not make the grid faster. The driver's feedback
               in practice gets a little sharper (or vaguer) the same way.
     Failures  count as mechanical breakdowns in the reliability log (relfocus102), so a team whose cars keep stopping and
               whose reliability is below the grid average leans its first upgrades to reliability. No new rule for that.
     Timesheet best laps are car + driver + track evolution + the programme: a bold principal chases a headline time on low
               fuel, a cautious one does long runs on heavy fuel. The order is not the real order, as in F1.
   Pro F1 careers; older saves from their next season. TST.off switches it off. */
var TST = { v: 1, off: false, days: 3, day: 130, lost: [20, 60], fail: 0.32, relRef: 25, teeth: 0.25, setK: 4, accK: 0.04, fade: 3, majK: 1.5,
  fuel: { bold: [0.0, 0.35], mid: [0.25, 0.8], calm: [0.6, 1.3] }, evo: [0.45, 0.2, 0], nz: 0.12 };
function tstOn(S, yr) { return !!(!TST.off && S && S.mode === 'pro' && S.tst && S.tst.v >= 1 && (yr != null ? yr : S.season) >= S.tst.from && S.teams && S.teams[0] && !S.teams[0].spec && !S.worldAI && (typeof leagueOf !== 'function' || leagueOf(S) === 'f1')); }
function tstMigrate(g, fresh) {
  if (!g || g.mode !== 'pro' || !g.teams || (g.teams[0] && g.teams[0].spec) || g.tst) return g;
  g.tst = { v: TST.v, from: fresh ? (g.season || 1) : (g.season || 1) + 1, r: null };
  return g;
}
function tstU(S, k) { return typeof setU === 'function' ? setU('tst|' + S.season + '|' + k) : hash01(S.season * 97 + 13, h32(k) % 1000); }
function tstPois(u, lam) { var p = Math.exp(-lam), c = p, k = 0; while (u > c && k < 8) { k++; p *= lam / k; c += p; } return k; }
function tstMajor(S) { return !!(S.regLast && S.regLast.season === S.season && S.regLast.kind === 'major'); }
function tstMinor(S) { return !!(S.regLast && S.regLast.season === S.season && S.regLast.kind === 'minor'); }
/* the test itself */
function tstRun(S) {
  if (!tstOn(S) || S.round !== 0 || (S.tst.r && S.tst.r.s === S.season)) return S.tst && S.tst.r;
  var ci = S.cal[0], c = circuitFor(S, ci), drvK = typeof chnDrvK === 'function' ? chnDrvK() : P2.drvK;
  var teeth = tstMajor(S) ? TST.teeth : tstMinor(S) ? TST.teeth / 2 : 0;
  var rows = S.teams.map(function (t) {
    var amb = t.dev && t.dev.tp ? t.dev.tp.amb : 0, plan = amb >= 2 ? 'bold' : amb <= 0 ? 'calm' : 'mid', laps = 0, fails = 0, issues = [], best = 999, bestD = null, bestDay = 0;
    var lam = TST.fail * Math.max(0.2, (100 - (typeof relEffOf === 'function' ? relEffOf(t) : t.car.rel)) / TST.relRef) + teeth;
    var ds = S.drivers.filter(function (d) { return d.team === t.id && !d.res; }).slice(0, 2);
    var cp = carPerf3(t, c, P2.v3);
    for (var day = 0; day < TST.days; day++) {
      var f = tstPois(tstU(S, t.id + '|f|' + day), lam), lost = 0;
      for (var j = 0; j < f; j++) { lost += TST.lost[0] + (TST.lost[1] - TST.lost[0]) * tstU(S, t.id + '|l|' + day + '|' + j); issues.push(day + 1); }
      fails += f; laps += Math.max(15, Math.round(TST.day - lost));
      ds.forEach(function (d, di) {
        var a = typeof worldAttributes === 'function' ? worldAttributes(S, d) : { qpace: d.pace };
        var fr = TST.fuel[plan], fuel = fr[0] + (fr[1] - fr[0]) * tstU(S, t.id + '|fu|' + day + '|' + di);
        var lap = c.base + (100 - cp.q) * P2.carK + (100 - a.qpace) * drvK + fuel + TST.evo[day] + (tstU(S, t.id + '|nz|' + day + '|' + di) * 2 - 1) * TST.nz;
        if (lap < best) { best = lap; bestD = d.id; bestDay = day + 1; }
      });
    }
    return { t: t.id, laps: laps, fails: fails, issues: issues, best: +best.toFixed(3), di: bestD, day: bestDay, plan: plan };
  });
  var mean = rows.reduce(function (a, x) { return a + x.laps; }, 0) / rows.length, span = TST.days * TST.day * 0.25;
  rows.forEach(function (x) { x.k = +clamp((x.laps - mean) / span, -1, 1).toFixed(3); });
  rows.sort(function (a, b) { return a.best - b.best; });
  var r = S.tst.r = { s: S.season, ci: ci, rows: rows, major: tstMajor(S), minor: tstMinor(S) };
  /* failures go into the reliability log as one more "race" (at most 2: it is a warning, not a season) */
  try { if (typeof relOn === 'function' && relOn(S)) { var lg = S.relLog || (S.relLog = { t: {} }); rows.forEach(function (x) { var L = lg.t[x.t] || (lg.t[x.t] = []); L.push(Math.min(2, x.fails)); if (L.length > REL.n) L.splice(0, L.length - REL.n); }); } } catch (e) { }
  tstNews(S, r);
  return r;
}
function tstRow(S, id) { var r = S.tst && S.tst.r; if (!r || r.s !== S.season) return null; for (var i = 0; i < r.rows.length; i++) if (r.rows[i].t === id) return r.rows[i]; return null; }
/* the engineers' extra setup % from the test, for this weekend */
function tstSetBonus(S, t) {
  if (!tstOn(S) || !t) return 0; var x = tstRow(S, t.id); if (!x) return 0;
  var fade = Math.max(0, 1 - (S.round || 0) / TST.fade); if (!fade) return 0;
  return x.k * TST.setK * fade * (S.tst.r.major ? TST.majK : 1);
}
function tstNews(S, r) {
  if (typeof pushNews !== 'function') return;
  var T = function (id) { return S.teams[id]; }, fast = T(r.rows[0].t), most = r.rows.slice().sort(function (a, b) { return b.laps - a.laps; })[0], worst = r.rows.slice().sort(function (a, b) { return b.fails - a.fails || a.laps - b.laps; })[0];
  var cn = typeof circuitFor === 'function' ? circuitFor(S, r.ci).name : 'the first circuit';
  var sub = T(most.t).name + ' covered the most ground (' + most.laps + ' laps)' + (worst.fails >= 2 ? '; ' + T(worst.t).name + ' stopped ' + worst.fails + ' times and managed ' + worst.laps : '') + '. Fuel and programmes hide the real order.';
  pushNews(S, { k: 'test', t: fast.id, s: S.season, r: 0, head: fast.name + ' top pre-season testing at ' + cn, sub: sub });
}
/* ---------- UI ---------- */
function tstModal() {
  var r = S.tst && S.tst.r; if (!r || r.s !== S.season) return;
  var me = S.drivers[S.pi] ? S.drivers[S.pi].team : -1, top = r.rows[0].best, cn = circuitFor(S, r.ci).name;
  var gx = Math.max(0.3, r.rows[r.rows.length - 1].best - top), mx = Math.max.apply(null, r.rows.map(function (x) { return x.laps; }));
  var PL = { bold: 'Low fuel', mid: 'Mixed', calm: 'Long runs' }, logo = function (t, n) { return typeof teamLogoT === 'function' ? teamLogoT(t, n) : ''; };
  var stops = function (x) { return x.fails ? '<em class="tst-stop' + (x.fails >= 2 ? ' bad' : '') + '">' + x.fails + ' stop' + (x.fails === 1 ? '' : 's') + '</em>' : ''; };
  var rows = r.rows.map(function (x, i) {
    var t = S.teams[x.t], d = x.di != null ? S.drivers[x.di] : null, g = x.best - top;
    return '<tr class="' + (x.t === me ? 'me' : '') + (i < 3 ? ' tst-p3' : '') + '" style="--tc:' + t.color + '"><td class="tst-pos">' + (i + 1) + '</td>' +
      '<td><div class="tst-who">' + logo(t, 18) + '<span><b>' + esc(t.short) + '</b> ' + (d ? esc(lastName(d)) : '') + '<small class="tst-plan">' + PL[x.plan] + (x.fails ? ' · ' + stops(x) : '') + '</small></span></div></td>' +
      '<td class="tst-time"><b class="mono">' + fmtT(x.best) + '</b>' + (x.day < TST.days ? '<small>day ' + x.day + '</small>' : '') +
      '<span class="tst-gap">' + (i ? '<i style="width:' + Math.max(3, Math.round(g / gx * 40)) + 'px"></i><small class="mono">+' + g.toFixed(3) + '</small>' : '<small class="tst-fast">FASTEST</small>') + '</span></td>' +
      '<td class="tst-laps"><b class="mono">' + x.laps + '</b><i style="--w:' + Math.round(x.laps / mx * 100) + '%"></i></td></tr>';
  }).join('');
  var f = r.rows[0], ft = S.teams[f.t], fd = f.di != null ? S.drivers[f.di] : null;
  var hero = '<div class="tst-hero" style="--tc:' + ft.color + '"><small class="tst-eye">' + esc(cn) + ' · ' + TST.days + ' days' + (r.major ? ' · new rules' : r.minor ? ' · rule update' : '') + '</small>' +
    '<h2>Testing timesheet</h2><div class="tst-top">' + logo(ft, 40) + '<div><small>Fastest lap</small><b class="mono">' + fmtT(f.best) + '</b><span>' + esc(ft.name) + (fd ? ' · ' + esc(lastName(fd)) : '') + ' · <em>' + PL[f.plan].toLowerCase() + '</em></span></div></div></div>';
  var mine = tstRow(S, me), yours = '';
  if (mine) {
    var b = mine.k * TST.setK * (r.major ? TST.majK : 1), rel = typeof relFlag === 'function' && relFlag(S, S.teams[me]), rk = r.rows.map(function (x) { return x.laps; }).sort(function (p, q) { return q - p; }).indexOf(mine.laps) + 1;
    var tile = function (v, l, c) { return '<div class="tst-stat' + (c ? ' ' + c : '') + '"><b>' + v + '</b><small>' + l + '</small></div>'; };
    yours = '<section class="tst-you" style="--tc:' + S.teams[me].color + '"><small class="tst-eye">' + logo(S.teams[me], 14) + ' Your team</small><div class="tst-stats">' +
      tile(mine.laps, 'laps · P' + rk + ' of ' + r.rows.length) + tile(mine.fails || '0', mine.fails === 1 ? 'stoppage' : 'stoppages', mine.fails >= 2 ? 'bad' : '') +
      tile(Math.abs(b) >= 0.5 ? (b > 0 ? '+' : '−') + Math.abs(b).toFixed(1) + '%' : '±0', 'setup, round 1', b >= 0.5 ? 'good' : b <= -0.5 ? 'bad' : '') + '</div><p>' +
      (Math.abs(b) >= 0.5 ? (b > 0 ? 'More mileage than most: the engineers know the new car.' : 'Less mileage than most: the engineers are still learning the car.') + ' The setup edge fades by round ' + (TST.fade + 1) + '.' : 'About the grid\'s mileage: no head start on the setup.') +
      (rel ? ' The breakdowns push the first upgrades towards reliability.' : '') + '</p></section>';
  }
  showModal('<article class="pn-article tst-art"><header class="pd-top"><span>PRE-SEASON TESTING / SEASON ' + r.s + '</span><button class="pd-close" data-act="mclose" aria-label="Close testing">✕</button></header>' + hero +
    '<div class="tst-body">' + yours + '<div class="tst-card"><div class="tst-wrap"><table class="tst-ts"><thead><tr><th></th><th>Team</th><th>Best · gap</th><th class="r">Laps</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
    '<p class="tst-key"><b>Low fuel</b> chases a headline lap. <b>Long runs</b> can hide a quick car. Fuel loads hide the real order; mileage is what counts.</p></div></div></article>');
}
(function () {
  if (typeof newsStory === 'function') { var nv0 = newsStory; newsStory = function (n, game) { if (n && n.k === 'test') { var G = game || S, t = G && G.teams ? G.teams[n.t] : null; return { kick: 'PRE-SEASON TESTING', kc: 'k-gar', col: t ? t.color : '#888', team: t || null, head: n.head, sub: n.sub }; } return nv0.apply(this, arguments); }; }
  if (typeof A !== 'undefined' && A['nw-open']) { var no0 = A['nw-open']; A['nw-open'] = function (d) { var n = typeof newsList === 'function' ? newsList(S).filter(function (x) { return x.id === +d.v; })[0] : null; if (n && n.k === 'test' && S.tst && S.tst.r && S.tst.r.s === n.s) return tstModal(); return no0.apply(this, arguments); }; }
  if (typeof A !== 'undefined') A['tst-open'] = function () { tstModal(); };
  if (typeof setEng === 'function') { var se0 = setEng; setEng = function (S, t) { var p = se0.apply(this, arguments); try { var b = tstSetBonus(S, t); if (b) p = clamp(p + b, 40, 98); } catch (e) { } return p; }; }
  if (typeof setAcc === 'function') { var sa0 = setAcc; setAcc = function (S, t) { var a = sa0.apply(this, arguments); try { var b = tstSetBonus(S, t); if (b) a = clamp(a + b / TST.setK * TST.accK, 0.35, 0.95); } catch (e) { } return a; }; }
  if (typeof startNewSeason === 'function') { var sn0 = startNewSeason; startNewSeason = function (S) { var r = sn0.apply(this, arguments); try { if (r !== false && S && S.round === 0) tstRun(S); } catch (e) { } return r; }; }
  /* some helpers read the global S (the driver weight on the chain), so the test runs with S set to the new game */
  var withS = function (g) { if (!g) return; var S0 = typeof S !== 'undefined' ? S : undefined; try { S = g; tstRun(g); } finally { S = S0; } };
  if (typeof newProCareer === 'function') { var n0 = newProCareer; newProCareer = function () { var g = n0.apply(this, arguments); try { tstMigrate(g, true); if (g && g.round === 0) withS(g); } catch (e) { } return g; }; }
  if (typeof migrate === 'function') { var m0 = migrate; migrate = function () { var g = m0.apply(this, arguments); try { tstMigrate(g); if (g && g.round === 0 && tstOn(g)) withS(g); } catch (e) { } return g; }; }
})();
/* story pack (latest / season, at round 0 only): the test, short */
function tstPackText(S) {
  var r = S.tst && S.tst.r; if (!r || r.s !== S.season || S.round !== 0) return '';
  var L = ['Three days at ' + circuitFor(S, r.ci).name + (r.major ? ' with the new-rules cars' : '') + '. Best laps are not the real order (fuel and programmes); mileage is what the engineers learn from.'];
  r.rows.forEach(function (x, i) { var t = S.teams[x.t]; L.push((i + 1) + '. ' + t.name + ' ' + x.best.toFixed(3) + ' (' + x.plan + ' programme), ' + x.laps + ' laps' + (x.fails ? ', ' + x.fails + ' stoppage' + (x.fails === 1 ? '' : 's') : '')); });
  return L.join('\n');
}
(function () {
  if (typeof storyPackText !== 'function') return; var sp0 = storyPackText;
  storyPackText = function (scope) { var t = sp0.apply(this, arguments); try { if (scope === 'review' || !tstOn(S)) return t; var x = tstPackText(S); if (!x) return t; var at = t.indexOf('## NEWS'), sec = '## PRE-SEASON TESTING\n' + x + '\n\n'; return at >= 0 ? t.slice(0, at) + sec + t.slice(at) : t + '\n' + sec; } catch (e) { return t; } };
})();
/* 2.19.1: a Home strip before round 1, so the test is not hidden in the news (player: "tak keluar testing pun") */
function tstStripHTML() {
  var r = S && S.tst && S.tst.r; if (!r || r.s !== S.season || S.round > 0 || !r.rows || !r.rows.length) return '';
  var me = S.drivers[S.pi] ? S.drivers[S.pi].team : -1, i = -1; r.rows.forEach(function (x, k) { if (x.t === me) i = k; });
  var f = S.teams[r.rows[0].t], mine = i >= 0 ? r.rows[i] : null;
  return '<button class="rg-strip tst-strip" data-act="tst-open"><span class="rg-strip-ic" aria-hidden="true">⏱</span><span class="rg-strip-copy"><small>PRE-SEASON TESTING · SEASON ' + S.season + '</small><b>Fastest: ' + esc(f.name) + '</b>' +
    (mine ? '<span>Your team: P' + (i + 1) + ' on the timesheet, ' + mine.laps + ' laps' + (mine.fails ? ', ' + mine.fails + ' stop' + (mine.fails === 1 ? '' : 's') : ', no stoppages') + '</span>' : '') + '</span><span class="rg-strip-go">TIMESHEET →</span></button>';
}
(function () {
  if (typeof hUtama !== 'function') return;
  var h0 = hUtama; hUtama = function () { var h = h0.apply(this, arguments), s = ''; try { s = tstStripHTML(); } catch (e) { } var i = h.indexOf('<div class="hp-cols">'); return s && i >= 0 ? h.slice(0, i) + s + h.slice(i) : h; };
})();
