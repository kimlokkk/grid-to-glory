'use strict';
/* ===== 2.64.0: the Hall of Fame book, one file =====
   The archive (arch47) keeps every season's champions and standings; the paddock keeps each principal's and technical director's
   jobs (lead48 hist). Nothing put them together, and nothing could leave the game except the save itself.
   - Export Hall of Fame (archive page, spectator Years tab): one HTML file that opens in any browser, offline, prints to PDF.
     Your career season by season (team, place, team-mate, the principal and technical director you raced for), the manager
     years, every season's champions with the champion team's principal, director and engine, the records and the retired
     careers of this device's Hall of Fame.
   - From this version every finished season stores the grid's staff and engines with its archive entry (S.arcv[].st), so the
     book is exact from now on. Earlier seasons are rebuilt from the people's job records: staff names exist from the season
     the paddock staff system started (S.lead.from); a person who retired is placed at his last team for the seasons before he
     retired that nobody else covers (marked). Engines are known only for seasons recorded from now on. */
var HOF = { v: 1, off: false };
/* ---------- recording: the grid's people at the end of each season ---------- */
function hofSnap(S) {
  return S.teams.map(function (t) {
    var tp = t.dev && t.dev.tp, td = t.dev && t.dev.tdp, e = t.eng;
    return { sh: t.short, n: t.name, tp: tp && tp.name || null, tpr: tp && typeof leadR === 'function' ? leadR('tp', tp) : null,
      td: td && td.name || null, tdr: t.dev && t.dev.td != null && typeof leadRating === 'function' ? leadRating('td', t.dev.td) : null,
      eng: e && e.sup ? e.sup + (e.works ? ' (works)' : '') : null };
  });
}
(function () {
  if (typeof arRecord !== 'function') return;
  var r0 = arRecord;
  arRecord = function (S) {
    var r = r0.apply(this, arguments);
    try {
      if (!HOF.off && S && S.teams && S.mode === 'pro' && leagueOf(S) === 'f1' && !S.teams[0].spec && typeof leadOn === 'function' && leadOn(S)) {
        (S.arcv || []).forEach(function (e) { if (e.s === S.season && (e.lg || 'f1') === 'f1') e.st = hofSnap(S); });
      }
    } catch (e) { }
    return r;
  };
})();
/* ---------- the staff of any season: recorded, else rebuilt ---------- */
function hofStaff(S) {
  var M = {}, put = function (k, s, tid, v) { var key = k + '|' + s + '|' + tid; if (!M[key]) M[key] = v; };
  var byShort = function (sh) { return typeof tkoTeamBy === 'function' ? tkoTeamBy(S, sh) : S.teams.filter(function (t) { return t.short === sh; })[0]; };
  (S.arcv || []).forEach(function (e) {
    if ((e.lg || 'f1') !== 'f1' || !e.st) return;
    e.st.forEach(function (x) { var t = byShort(x.sh); if (!t) return; if (x.tp) put('tp', e.s, t.id, { n: x.tp, r: x.tpr }); if (x.td) put('td', e.s, t.id, { n: x.td, r: x.tdr }); if (x.eng) put('eng', e.s, t.id, { n: x.eng }); });
  });
  if (!S.lead) return M;
  var P = S.lead.pool || {}, people = [];
  ['tp', 'td'].forEach(function (k) {
    S.teams.forEach(function (t) { var p = t.dev && (k === 'tp' ? t.dev.tp : t.dev.tdp); if (p && p.name) people.push([k, p]); });
    (P[k] || []).forEach(function (p) { if (p && p.name) people.push([k, p]); });
  });
  people.forEach(function (x) {
    var k = x[0], p = x[1];
    (p.hist || []).forEach(function (h) {
      var end = h.e != null ? h.e : (p.team === h.t ? S.season : h.s);
      for (var s = h.s; s <= end; s++) put(k, s, h.t, { n: p.name, r: h.r });
    });
  });
  /* the people in post now, whether or not their job record goes back this far */
  S.teams.forEach(function (t) { var tp = t.dev && t.dev.tp, td = t.dev && t.dev.tdp; if (tp && tp.name) put('tp', S.season, t.id, { n: tp.name, r: typeof leadR === 'function' ? leadR('tp', tp) : null }); if (td && td.name) put('td', S.season, t.id, { n: td.name, r: typeof leadRating === 'function' && t.dev.td != null ? leadRating('td', t.dev.td) : null }); });
  /* those who retired with their job record (from 2.64) */
  (P.ret || []).forEach(function (q) { if (!q || !q.h || (q.k !== 'tp' && q.k !== 'td')) return; q.h.forEach(function (x) { for (var s = x[0]; s <= x[1]; s++) put(q.k, s, x[2], { n: q.n, r: q.r }); }); });
  /* the rules-change reports name every team's principal and director that season */
  var pts = [];
  (S.regReports || []).forEach(function (rp) { (rp.teams || []).forEach(function (x) { if (!x || !x.pp || x.id == null) return; ['tp', 'td'].forEach(function (k) { if (!x.pp[k]) return; put(k, rp.season, x.id, { n: x.pp[k], r: x.pp[k + 'r'] }); pts.push([k, rp.season, x.id, x.pp[k], x.pp[k + 'r']]); }); }); });
  /* a person seen once in a report and in no job record: the seasons around it at that team that nobody else covers */
  var from0 = S.lead.from || 1, at = {};
  Object.keys(M).forEach(function (key) { var a = key.split('|'); if (a[0] !== 'eng') at[a[1] + '|' + M[key].n] = 1; });
  pts.forEach(function (x) {
    var k = x[0], s0 = x[1], tid = x[2], n = x[3], fill = function (s) { var key = k + '|' + s + '|' + tid; if (M[key] || at[s + '|' + n]) return false; M[key] = { n: n, r: x[4], guess: 1 }; at[s + '|' + n] = 1; return true; };
    for (var s = s0 - 1; s >= from0 && fill(s); s--) { }
    for (var s2 = s0 + 1; s2 < S.season && fill(s2); s2++) { }
  });
  /* those who retired: the seasons before, at their last team, that nobody else covers */
  var from = S.lead.from || 1;
  (P.ret || []).forEach(function (q) {
    if (!q || (q.k !== 'tp' && q.k !== 'td') || q.t == null || q.t < 0) return;
    for (var s = q.s - 1; s >= from; s--) { var key = q.k + '|' + s + '|' + q.t; if (M[key]) break; M[key] = { n: q.n, r: q.r, guess: 1 }; }
  });
  return M;
}
/* ---------- the book ---------- */
function hofFlag(c) { c = String(c || '').toUpperCase(); return typeof FLAG_SVGS !== 'undefined' && FLAG_SVGS[c] ? '<img class="fl" src="' + FLAG_SVGS[c] + '" alt="' + esc(c) + '">' : ''; }
function hofPill(name, col) { return '<span class="pill" style="--c:' + esc(col || '#888') + '">' + esc(name || '–') + '</span>'; }
function hofWho(v, mark) { return v ? esc(v.n) + (v.r != null ? ' <span class="r">' + v.r + '</span>' : '') + (v.guess ? '<sup>†</sup>' : '') : '<span class="nil">not recorded</span>'; }
function hofMe(S) {
  if (S.mgr && S.bench) return S.bench;
  return S.drivers && S.drivers[S.pi] && S.drivers[S.pi].id !== -1 ? S.drivers[S.pi] : S.bench || null;
}
function hofData(S) {
  var M = hofStaff(S), byShort = function (sh) { return typeof tkoTeamBy === 'function' ? tkoTeamBy(S, sh) : null; };
  var tid = function (sh, s) { var t = byShort(sh); return t ? t.id : null; };
  var st = function (k, s, sh) { var i = tid(sh, s); return i == null ? null : M[k + '|' + s + '|' + i] || null; };
  var L = arAll(S, 'f1').filter(function (e) { return e.src !== 'live'; });
  return { M: M, L: L, st: st, rec: arRecords(S, 'f1') };
}
function hofHTML(S) {
  var D = hofData(S), me = hofMe(S), myName = S.mgr ? S.mgr.name : me ? me.name : '', L = D.L, c = S.career || {};
  var titles = L.filter(function (e) { return e.ch === myName; }).length, seasons = L.length, f1 = { s: 0, w: 0, pd: 0, pl: 0 };
  L.forEach(function (e) { e.d.forEach(function (x) { if (x.n !== myName) return; f1.s++; f1.w += x.w || 0; f1.pd += x.pd || 0; f1.pl += x.pl || 0; }); });
  var champs = {}; L.forEach(function (e) { if (e.ch) champs[e.ch] = 1; });
  var first = L.length ? L[L.length - 1].s : S.season, last = L.length ? L[0].s : S.season, guess = false;
  var h = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Hall of Fame · ' + esc(myName) + '</title><style>' + HOF_CSS + '</style></head><body><main>';
  /* cover */
  h += '<header class="hero"><p class="eye">GRID TO GLORY · HALL OF FAME</p><h1>' + esc(myName) + '</h1><p class="sub">F1 seasons ' + first + '–' + last + ' on record · ' + Object.keys(champs).length + ' different world champions</p>' +
    '<div class="stats"><div><b>' + titles + '</b><span>World titles</span></div><div><b>' + f1.w + '</b><span>F1 wins</span></div><div><b>' + f1.pd + '</b><span>Podiums</span></div><div><b>' + f1.pl + '</b><span>Poles</span></div><div><b>' + f1.s + '</b><span>F1 seasons</span></div>' +
    (c.juniorTitles ? '<div><b>' + c.juniorTitles + '</b><span>Junior titles</span></div>' : '') + '</div></header>';
  /* your career */
  var rows = (S.hist || []).filter(function (r) { return !r.inactive; });
  if (rows.length) {
    h += '<section><h2>The driver</h2><div class="tw"><table><thead><tr><th>Season</th><th>Series</th><th>Team</th><th class="n">Pos</th><th class="n">Pts</th><th class="n">Wins</th><th>Team-mate</th><th>Team principal</th><th>Technical director</th></tr></thead><tbody>';
    rows.slice().reverse().forEach(function (r) {
      var lg = r.league || 'f1', e = lg === 'f1' ? L.filter(function (x) { return x.s === r.season; })[0] : null;
      var mate = e ? e.d.filter(function (x) { return x.tm === r.team && x.n !== myName; }).map(function (x) { return esc(x.n) + ' <span class="r">P' + x.p + '</span>'; }).join(', ') : '';
      var tp = lg === 'f1' ? D.st('tp', r.season, r.team) : null, td = lg === 'f1' ? D.st('td', r.season, r.team) : null; if ((tp && tp.guess) || (td && td.guess)) guess = true;
      h += '<tr' + (r.pos === 1 ? ' class="gold"' : '') + '><td class="mono">S' + r.season + '</td><td>' + lg.toUpperCase() + (r.reserve ? ' reserve' : '') + '</td><td>' + hofPill(r.team, r.tcol) + '</td><td class="n">' + (r.pos === 1 ? '<b>P1 ★</b>' : 'P' + r.pos) + '</td><td class="n">' + (r.pts || 0) + '</td><td class="n">' + (r.wins || 0) + '</td><td>' + (mate || '<span class="nil">–</span>') + '</td><td>' + (lg === 'f1' ? hofWho(tp) : '<span class="nil">–</span>') + '</td><td>' + (lg === 'f1' ? hofWho(td) : '<span class="nil">–</span>') + '</td></tr>';
    });
    h += '</tbody></table></div></section>';
  }
  /* the manager years */
  if (S.mgr && (S.mgr.hist || []).length) {
    h += '<section><h2>The pit wall</h2><div class="tw"><table><thead><tr><th>Season</th><th>Role</th><th>Team</th><th class="n">WCC</th><th class="n">Pts</th><th>World champion</th></tr></thead><tbody>';
    S.mgr.hist.slice().reverse().forEach(function (m) {
      h += '<tr><td class="mono">S' + m.s + '</td><td>' + (m.t != null ? 'Team principal' : m.stage === 'gap' ? 'A year away' : m.stage === 'owner' ? 'Only the owner' : 'Waiting for a team') + '</td><td>' + (m.tn ? esc(m.tn) : '<span class="nil">–</span>') + '</td><td class="n">' + (m.wcc ? 'P' + m.wcc : '–') + '</td><td class="n">' + (m.t != null ? m.pts : '–') + '</td><td>' + esc(m.champ || '') + (m.champT ? ' <span class="r">' + esc(m.champT) + '</span>' : '') + '</td></tr>';
    });
    h += '</tbody></table></div></section>';
  }
  /* champions roll */
  h += '<section><h2>World champions</h2><div class="roll">';
  L.forEach(function (e) {
    var w = e.d.filter(function (x) { return x.n === e.ch; })[0] || e.d[0], ru = e.d.filter(function (x) { return x.p === 2; })[0], ct = e.t.filter(function (x) { return x.n === e.cht; })[0] || e.t[0];
    var mine = e.ch === myName, tp = w ? D.st('tp', e.s, w.tm) : null, td = w ? D.st('td', e.s, w.tm) : null, eng = w ? D.st('eng', e.s, w.tm) : null;
    if ((tp && tp.guess) || (td && td.guess)) guess = true;
    h += '<article class="card' + (mine ? ' me' : '') + '" style="--c:' + esc(w ? w.tc : '#888') + '"><div class="top"><span class="yr">S' + e.s + '</span>' + (mine ? '<span class="you">YOU</span>' : '') + '</div>' +
      '<h3>' + (w ? hofFlag(w.nat) : '') + esc(e.ch || (w && w.n) || '–') + '</h3>' +
      (w ? '<p class="line">' + hofPill(w.tm, w.tc) + ' ' + w.pts + ' pts · ' + w.w + ' win' + (w.w === 1 ? '' : 's') + (ru ? ' · ahead of ' + esc(ru.n) + ' by ' + (w.pts - ru.pts) : '') + '</p>' : '') +
      '<dl><dt>Principal</dt><dd>' + hofWho(tp) + '</dd><dt>Technical director</dt><dd>' + hofWho(td) + '</dd>' + (eng ? '<dt>Engine</dt><dd>' + esc(eng.n) + '</dd>' : '') +
      '<dt>Constructors</dt><dd>' + (ct ? hofPill(ct.n, ct.c) + ' ' + ct.pts + ' pts' : '–') + '</dd>';
    if (ct && w && ct.sh !== w.tm) { var ctp = D.st('tp', e.s, ct.sh), ctd = D.st('td', e.s, ct.sh); if ((ctp && ctp.guess) || (ctd && ctd.guess)) guess = true; h += '<dt>Their principal · director</dt><dd>' + hofWho(ctp) + ' · ' + hofWho(ctd) + '</dd>'; }
    h += '</dl></article>';
  });
  h += '</div></section>';
  /* records */
  var R = D.rec, board = function (title, list, k, unit) { return list && list.length ? '<div class="board"><h4>' + title + '</h4><ol>' + list.map(function (x) { return '<li' + (x.n === myName ? ' class="me"' : '') + '><span class="dot" style="--c:' + esc(x.tc || x.c || '#888') + '"></span>' + esc(x.n) + '<b>' + x[k] + '</b></li>'; }).join('') + '</ol></div>' : ''; };
  h += '<section><h2>Records</h2><div class="boards">' + board('Drivers\' titles', R.dTitles, 't') + board('Wins', R.dWins, 'w') + board('Podiums', R.dPods, 'pd') + board('Poles', R.dPoles, 'pl') + board('Fastest laps', R.dFl, 'fl') + board('Constructors\' titles', R.tTitles, 't') + board('Team wins', R.tWins, 'w') + '</div>' +
    (R.best && R.best.pts ? '<p class="note">Most points in a season: ' + esc(R.best.pts.n) + ', ' + R.best.pts.v + ' (S' + R.best.pts.s + '). Most wins in a season: ' + esc(R.best.w.n) + ', ' + R.best.w.v + ' (S' + R.best.w.s + ').</p>' : '') + '</section>';
  /* retired careers on this device */
  var HF = (S.hallOfFame || []).filter(function (e) { return e && e.driver; });
  if (HF.length) {
    h += '<section><h2>Retired careers</h2><div class="tw"><table><thead><tr><th>Driver</th><th class="n">F1 titles</th><th class="n">Starts</th><th class="n">Wins</th><th class="n">Podiums</th><th>Why</th></tr></thead><tbody>' +
      HF.map(function (e) { var k = e.career || {}; return '<tr><td>' + esc(e.driver.name) + '</td><td class="n">' + ((e.legacy || {}).f1Titles || 0) + '</td><td class="n">' + (k.starts || 0) + '</td><td class="n">' + (k.wins || 0) + '</td><td class="n">' + (k.pods || 0) + '</td><td>' + esc(e.reason || '') + '</td></tr>'; }).join('') + '</tbody></table></div></section>';
  }
  var from = S.lead && S.lead.from;
  h += '<footer><p>Principals and technical directors are on record from S' + (from || '?') + ', when the paddock staff system started' + (from > first ? '; earlier seasons show "not recorded"' : '') + '. Ratings next to a name are from when hired (or from the report that names them).' + (guess ? ' † placed from a partial record (a retirement or a rules-change report): the exact seasons are not on record.' : '') + ' Engines are on record from version 2.64.</p>' +
    '<p>Grid to Glory ' + esc(typeof APEX !== 'undefined' ? APEX.ver : '') + ' · exported after S' + S.season + ' R' + S.round + '</p></footer></main></body></html>';
  return h;
}
var HOF_CSS = ':root{--bg:#0c0f19;--card:#151a2a;--ink:#eef1f8;--dim:#98a1b8;--line:#2a3148;--gold:#e3b341}' +
  '@media (prefers-color-scheme:light){:root{--bg:#f6f4ee;--card:#fff;--ink:#141824;--dim:#5d6478;--line:#e2ddd0;--gold:#a87b12}}' +
  '*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}main{max-width:1040px;margin:0 auto;padding:16px}' +
  '.hero{border-radius:22px;padding:28px 22px;color:#fff;background:radial-gradient(ellipse at 100% 0,#7a5a12,#0d1120 65%);margin-bottom:20px}.eye{letter-spacing:.18em;font-size:12px;color:#f1d27a;margin:0}' +
  'h1{font-size:clamp(30px,7vw,52px);margin:6px 0 4px;line-height:1.05}.sub{margin:0;color:#d5d9e6}.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(90px,1fr));gap:10px;margin-top:20px}' +
  '.stats div{background:#ffffff12;border:1px solid #ffffff22;border-radius:14px;padding:10px 12px}.stats b{display:block;font-size:26px;color:#f1d27a}.stats span{font-size:12px;color:#c9cfdd;text-transform:uppercase;letter-spacing:.06em}' +
  'section{margin:26px 0}h2{font-size:20px;margin:0 0 12px;padding-bottom:6px;border-bottom:2px solid var(--gold);display:inline-block}' +
  '.tw{overflow-x:auto;border:1px solid var(--line);border-radius:14px;background:var(--card)}table{border-collapse:collapse;width:100%;font-size:14px}th,td{padding:8px 10px;text-align:left;border-bottom:1px solid var(--line);white-space:nowrap}' +
  'th{font-size:11px;text-transform:uppercase;letter-spacing:.06em;color:var(--dim)}td.n,th.n{text-align:right}tr.gold td{background:color-mix(in srgb,var(--gold) 14%,transparent)}.mono{font-variant-numeric:tabular-nums;font-weight:600}' +
  '.pill{display:inline-block;white-space:nowrap;padding:1px 8px;border-radius:999px;border-left:4px solid var(--c);background:color-mix(in srgb,var(--c) 16%,transparent);font-weight:600;font-size:13px}' +
  '.r{color:var(--dim);font-size:12px}.nil{color:var(--dim);font-style:italic;font-size:13px}sup{color:var(--gold)}' +
  '.roll{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px}.card{background:var(--card);border:1px solid var(--line);border-top:4px solid var(--c);border-radius:14px;padding:14px}' +
  '.card.me{box-shadow:0 0 0 2px var(--gold)}.top{display:flex;justify-content:space-between;align-items:center}.yr{font-weight:800;color:var(--gold)}.you{font-size:11px;font-weight:800;letter-spacing:.1em;background:var(--gold);color:#111;border-radius:6px;padding:1px 7px}' +
  'h3{margin:6px 0 4px;font-size:19px;display:flex;align-items:center;gap:8px}.fl{width:22px;height:15px;border-radius:2px;object-fit:cover}.line{margin:0 0 8px;color:var(--dim);font-size:13px}' +
  'dl{display:grid;grid-template-columns:auto 1fr;gap:3px 10px;margin:0;font-size:13px}dt{color:var(--dim)}dd{margin:0}' +
  '.boards{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px}.board{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px 14px}h4{margin:0 0 6px;font-size:13px;text-transform:uppercase;letter-spacing:.06em;color:var(--dim)}' +
  'ol{margin:0;padding:0;list-style:none}li{display:flex;align-items:center;gap:8px;padding:4px 0;border-bottom:1px solid var(--line)}li:last-child{border:0}li b{margin-left:auto}li.me{color:var(--gold);font-weight:700}.dot{width:8px;height:8px;border-radius:50%;background:var(--c)}' +
  '.note,footer{color:var(--dim);font-size:13px}footer{margin:30px 0 10px;border-top:1px solid var(--line);padding-top:10px}' +
  '@media print{body{background:#fff;color:#000}.hero{-webkit-print-color-adjust:exact;print-color-adjust:exact}.card,.board,.tw{break-inside:avoid}}';
function hofName(S) { var me = hofMe(S), n = S.mgr ? S.mgr.name : me ? me.name : 'career'; return 'grid-to-glory-hall-of-fame-' + (typeof sfSlug === 'function' ? sfSlug(n) : 'career') + '-S' + S.season + '.html'; }
function hofButton() { return HOF.off ? '' : '<div class="hof-row"><button class="btn sm" data-act="hof-export">Hall of Fame</button><span class="dim">Your career and every champion with his principal and technical director: copy as a story pack, or save as a page.</span></div>'; }
(function () {
  if (typeof A !== 'undefined') A['hof-export'] = function () {
    if (!S || !S.teams || S.mode !== 'pro') { toast('The Hall of Fame book needs a career.'); return; }
    var html = '', name = hofName(S);
    try { html = hofHTML(S); } catch (e) { toast('Could not build the Hall of Fame file.'); return; }
    var blob = new Blob([html], { type: 'text/html' }), f = null; try { f = new File([html], name, { type: 'text/html' }); } catch (e) { }
    if (f && typeof sfCanShare === 'function' && sfCanShare(f) && window.matchMedia && matchMedia('(pointer: coarse)').matches)
      navigator.share({ files: [f], title: 'Grid to Glory Hall of Fame' }).catch(function (e) { if (!e || e.name !== 'AbortError') sfDownload(blob, name); });
    else { sfDownload(blob, name); toast('Saved ' + name); }
  };
  /* the spectator screen between principal jobs */
  if (typeof spcTabYears === 'function') { var y0 = spcTabYears; spcTabYears = function () {
    var h = y0.apply(this, arguments);
    try { if (!HOF.off) h += '<section class="spc-card"><small>Hall of Fame</small>' + hofButton() + '</section>'; } catch (e) { }
    return h;
  }; }
  /* the archive page, under its hero */
  if (typeof arPage === 'function') { var p0 = arPage; arPage = function () {
    var h = p0.apply(this, arguments);
    try { if (arLgSel() === 'f1' && S.mode === 'pro') { var i = h.indexOf('</section>'); if (i >= 0) h = h.slice(0, i + 10) + hofButton() + h.slice(i + 10); } } catch (e) { }
    return h;
  }; }
})();
/* ---------- the same book as a story pack: plain text to copy into a chat ---------- */
function hofText(S) {
  var D = hofData(S), me = hofMe(S), myName = S.mgr ? S.mgr.name : me ? me.name : '', L = D.L, c = S.career || {}, out = [], guess = false;
  var who = function (v) { if (!v) return 'not recorded'; if (v.guess) guess = true; return v.n + (v.r != null ? ' (' + v.r + ')' : '') + (v.guess ? ' †' : ''); };
  var f1 = { s: 0, w: 0, pd: 0, pl: 0 }; L.forEach(function (e) { e.d.forEach(function (x) { if (x.n === myName) { f1.s++; f1.w += x.w || 0; f1.pd += x.pd || 0; f1.pl += x.pl || 0; } }); });
  var titles = L.filter(function (e) { return e.ch === myName; }).length;
  out.push('GRID TO GLORY · HALL OF FAME', myName + ' · exported after S' + S.season + ' R' + S.round + ' · version ' + (typeof APEX !== 'undefined' ? APEX.ver : ''),
    'F1: ' + titles + ' world title' + (titles === 1 ? '' : 's') + ', ' + f1.w + ' wins, ' + f1.pd + ' podiums, ' + f1.pl + ' poles in ' + f1.s + ' seasons' + (c.juniorTitles ? '; ' + c.juniorTitles + ' junior title' + (c.juniorTitles === 1 ? '' : 's') : '') + '.', '');
  var rows = (S.hist || []).filter(function (r) { return !r.inactive; });
  if (rows.length) {
    out.push('## THE DRIVER (season: team, place, points, wins; team-mate; team principal; technical director)');
    rows.forEach(function (r) {
      var lg = r.league || 'f1', e = lg === 'f1' ? L.filter(function (x) { return x.s === r.season; })[0] : null;
      var mate = e ? e.d.filter(function (x) { return x.tm === r.team && x.n !== myName; }).map(function (x) { return x.n + ' P' + x.p; }).join(', ') : '';
      out.push('S' + r.season + ' ' + lg.toUpperCase() + (r.reserve ? ' reserve' : '') + ': ' + r.team + ', P' + r.pos + (r.pos === 1 ? ' CHAMPION' : '') + ', ' + (r.pts || 0) + ' pts, ' + (r.wins || 0) + ' wins' +
        (mate ? '; team-mate ' + mate : '') + (lg === 'f1' ? '; principal ' + who(D.st('tp', r.season, r.team)) + '; director ' + who(D.st('td', r.season, r.team)) : ''));
    });
    out.push('');
  }
  if (S.mgr && (S.mgr.hist || []).length) {
    out.push('## THE PIT WALL');
    S.mgr.hist.forEach(function (m) { out.push('S' + m.s + ': ' + (m.t != null ? 'team principal of ' + m.tn + ', constructors P' + m.wcc + ', ' + m.pts + ' pts' : m.stage === 'gap' ? 'a year away' : m.stage === 'owner' ? 'only the owner' : 'waiting for a team') + '; world champion ' + (m.champ || '?') + (m.champT ? ' (' + m.champT + ')' : '')); });
    out.push('');
  }
  out.push('## WORLD CHAMPIONS (newest first)');
  L.forEach(function (e) {
    var w = e.d.filter(function (x) { return x.n === e.ch; })[0] || e.d[0], ru = e.d.filter(function (x) { return x.p === 2; })[0], ct = e.t.filter(function (x) { return x.n === e.cht; })[0] || e.t[0];
    if (!w) { out.push('S' + e.s + ': ' + (e.ch || '?')); return; }
    var eng = D.st('eng', e.s, w.tm), line = 'S' + e.s + ': ' + w.n + (w.nat ? ' (' + w.nat + ')' : '') + ', ' + w.tm + ', ' + w.pts + ' pts, ' + w.w + ' wins' + (ru ? ', ' + (w.pts - ru.pts) + ' ahead of ' + ru.n : '') +
      '. Principal ' + who(D.st('tp', e.s, w.tm)) + ', director ' + who(D.st('td', e.s, w.tm)) + (eng ? ', engine ' + eng.n : '') + '. Constructors: ' + (ct ? ct.n + ' ' + ct.pts + ' pts' : '?');
    if (ct && ct.sh !== w.tm) line += ' (principal ' + who(D.st('tp', e.s, ct.sh)) + ', director ' + who(D.st('td', e.s, ct.sh)) + ')';
    out.push(line + (e.ch === myName ? ' [YOU]' : ''));
  });
  out.push('');
  var R = D.rec, b = function (t, list, k) { return list && list.length ? t + ': ' + list.map(function (x) { return x.n + ' ' + x[k]; }).join(', ') : ''; };
  out.push('## RECORDS', [b('Drivers\' titles', R.dTitles, 't'), b('Wins', R.dWins, 'w'), b('Podiums', R.dPods, 'pd'), b('Poles', R.dPoles, 'pl'), b('Fastest laps', R.dFl, 'fl'), b('Constructors\' titles', R.tTitles, 't'), b('Team wins', R.tWins, 'w')].filter(Boolean).join('\n'));
  if (R.best && R.best.pts) out.push('Most points in a season: ' + R.best.pts.n + ' ' + R.best.pts.v + ' (S' + R.best.pts.s + '). Most wins in a season: ' + R.best.w.n + ' ' + R.best.w.v + ' (S' + R.best.w.s + ').');
  var HF = (S.hallOfFame || []).filter(function (e) { return e && e.driver; });
  if (HF.length) { out.push('', '## RETIRED CAREERS'); HF.forEach(function (e) { var k = e.career || {}; out.push(e.driver.name + ': ' + ((e.legacy || {}).f1Titles || 0) + ' F1 titles, ' + (k.starts || 0) + ' starts, ' + (k.wins || 0) + ' wins, ' + (k.pods || 0) + ' podiums. ' + (e.reason || '')); }); }
  out.push('', '## NOTES', 'Ratings in brackets are a principal\'s or director\'s rating when hired (or in the report that names them). Staff are on record from S' + ((S.lead && S.lead.from) || '?') + '.' + (guess ? ' † placed from a partial record (a retirement or a rules-change report): the exact seasons are not on record.' : '') + ' Engines are on record from version 2.64.');
  return out.join('\n');
}
(function () {
  /* a story pack scope of its own; the archive button opens it */
  if (typeof storyPackText === 'function') { var t0 = storyPackText; storyPackText = function (scope) { if (scope === 'hof' && !HOF.off) return hofText(S); return t0.apply(this, arguments); }; }
  if (typeof spModalHTML === 'function') { var m0 = spModalHTML; spModalHTML = function () {
    var h = m0.apply(this, arguments); if (HOF.off || !S || S.mode !== 'pro') return h;
    var k = 'data-act="sp-scope" data-v="season">Whole season</button>', i = h.indexOf(k), j = i >= 0 ? h.indexOf('</div>', i) : -1;
    if (j >= 0) h = h.slice(0, j) + '<button class="btn sm ' + (SPK.scope === 'hof' ? 'on' : '') + '" data-act="sp-scope" data-v="hof">Hall of Fame</button>' + h.slice(j);
    return h.replace('<button class="btn" data-act="sp-dl">Download .txt</button>', '<button class="btn" data-act="sp-dl">Download .txt</button><button class="btn" data-act="hof-page" id="hof-page"' + (SPK.scope === 'hof' ? '' : ' hidden') + '>Save as page</button>');
  }; }
  if (typeof spFill === 'function') { var f0 = spFill; spFill = function () { var r = f0.apply(this, arguments); try { var b = document.getElementById('hof-page'); if (b) b.hidden = SPK.scope !== 'hof'; } catch (e) { } return r; }; }
  if (typeof A !== 'undefined') {
    A['hof-page'] = A['hof-export'];
    A['hof-export'] = function () { if (!S || !S.teams || S.mode !== 'pro') { toast('The Hall of Fame needs a career.'); return; } SPK.scope = 'hof'; showModal(spModalHTML()); spFill(); };
    var d0 = A['sp-dl']; A['sp-dl'] = function () {
      if (SPK.scope !== 'hof') return d0.apply(this, arguments);
      var ta = document.getElementById('exp'); if (!ta) return; sfDownload(new Blob([ta.value], { type: 'text/plain;charset=utf-8' }), hofName(S).replace(/\.html$/, '.txt'));
    };
  }
})();
