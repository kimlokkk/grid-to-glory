'use strict';
/* ===== 2.40.0 (manager step 4): board objectives and sponsor race goals =====
   Sponsor race goal  every weekend one of each team's sponsors (title or a partner, in turn) asks for one thing at this race:
                      a car in the top K, both cars in the top K, a car on the first rows of the grid, or a car ahead of the
                      rival team (the one just above by car power). K comes from the car's power rank, set to the median
                      result for that rank in a 36-season sim, so a goal is met about half the time. Met: the sponsor pays
                      GOL.bonus x its yearly total for the whole deal set (x1.3 for the rival goal). Every team plays the same
                      goals (the AI too, silently), and new sponsor deals are worth GOL.dealK less, so on average the money
                      is unchanged: part of the sponsor money is now paid for results, race by race.
   Board objective    the player's team only. At the start of the season the board adds one goal to the constructors'
                      target: wins, podiums, Q3 starts, points finishes or finish ahead of the team with the closest car. Count = median
                      for the car's power rank (scaled to the calendar). Met in the winter: patience +GOL.patUp and a cash
                      bonus; missed: patience -GOL.patDn. Applied before the board's verdict, so it can save or sink you.
   Pure goal picks (hash), no rnd(), so races and tests do not move. ===== */
var GOL = { v: 1, bonus: 0.007, rivK: 1.3, dealK: 0.92, patUp: 6, patDn: 4, cash: 3,
  top: [2, 2, 4, 6, 7, 9, 10, 12, 14, 14], both: [5, 5, 7, 11, 13, 14, 15, 17, 17, 18], grid: [2, 2, 3, 7, 8, 10, 10, 12, 14, 14],
  wins: [7, 4, 2], pods: [22, 20, 10, 2, 1], q3: [40, 40, 36, 24, 22, 18, 13, 8, 4, 3], pts: [40, 40, 38, 25, 22, 19, 13, 9, 6, 5] };
function golOn(S) { return typeof spxOn === 'function' && spxOn(S); }
function golMine(S) { try { return typeof offMyTeam === 'function' ? offMyTeam(S) : null; } catch (e) { return null; } }
function golRival(S, t, pr) { pr = pr || powerRank(S); var want = pr[t.id] === 1 ? 2 : pr[t.id] - 1; return S.teams.filter(function (u) { return pr[u.id] === want; })[0] || null; }
function golSponsors(t) { var p = t.spxP; if (!p) return []; return (p.title ? [p.title] : []).concat(p.partners || []); }
/* the goals for this round, fixed the first time they are asked for */
function golGoals(S) {
  var g = S.golx; if (g && g.s === S.season && g.r === S.round) return g.goals;
  var pr = powerRank(S), goals = {};
  S.teams.forEach(function (t) {
    var sp = golSponsors(t); if (!sp.length) return;
    var i = pr[t.id] - 1, h = hashS(S.season + ':' + S.round + ':' + t.id + ':gol'), k = h < 0.34 ? 'top' : h < 0.6 ? 'both' : h < 0.82 ? 'grid' : 'beat';
    var who = sp[(S.round + t.id) % sp.length], riv = k === 'beat' ? golRival(S, t, pr) : null; if (k === 'beat' && !riv) k = 'top';
    goals[t.id] = { k: k, n: k === 'beat' ? null : GOL[k][i], riv: riv ? riv.id : null, sp: who.n, title: who.title ? 1 : 0 };
  });
  S.golx = { s: S.season, r: S.round, goals: goals };
  return goals;
}
function golValue(S, t, g) { return Math.round(spxSum(S, t) * GOL.bonus * (g.k === 'beat' ? GOL.rivK : 1) * 10) / 10; }
function golText(S, g) {
  return g.k === 'top' ? (g.n === 1 ? 'Win the race' : 'A car in the top ' + g.n) : g.k === 'both' ? 'Both cars in the top ' + g.n : g.k === 'grid' ? (g.n === 1 ? 'Pole position' : 'A car on the grid in the top ' + g.n) : 'Beat ' + S.teams[g.riv].name;
}
function golMet(g, L, RL) {
  var fin = L.filter(function (x) { return !x.dnf; }).map(function (x) { return x.pos; }).sort(function (a, b) { return a - b; });
  if (g.k === 'top') return fin.length > 0 && fin[0] <= g.n;
  if (g.k === 'both') return fin.length === L.length && L.length > 0 && fin[fin.length - 1] <= g.n;
  if (g.k === 'grid') return L.some(function (x) { return x.car.grid <= g.n; });
  var r = (RL || []).filter(function (x) { return !x.dnf; }).map(function (x) { return x.pos; });
  return fin.length > 0 && (!r.length || fin[0] < Math.min.apply(null, r));
}
/* pay the race goals (every team) and count the board objective (the player's team) */
function golRace(S, R) {
  if (!golOn(S) || !R || !R.cls) return;
  var goals = golGoals(S), by = {}, me = golMine(S);
  R.cls.forEach(function (x) { var d = (x.car || x).d; if (d) (by[d.team] = by[d.team] || []).push(x); });
  S.teams.forEach(function (t) {
    var g = goals[t.id], L = by[t.id]; if (!g || !L || !t.fin) return;
    var ok = golMet(g, L, g.riv != null ? by[g.riv] : null), v = ok ? golValue(S, t, g) : 0;
    if (ok) { t.fin.cash += v; t.fin.spxBonus = (t.fin.spxBonus || 0) + v; t.fin.paidSp = (t.fin.paidSp || 0) + v; }
    if (me && me.id === t.id && S.mgr) {
      var st = golState(S); st.log.push({ r: S.round, k: g.k, n: g.n, riv: g.riv, sp: g.sp, met: ok ? 1 : 0, v: ok ? v : golValue(S, t, g) });
      if (ok && typeof pushNews === 'function') pushNews(S, { k: 'garage', kick: 'SPONSOR', t: t.id, s: S.season, r: S.round + 1, head: g.sp + ' pays a ' + payTxt(v) + ' bonus', sub: 'Goal met at this race: ' + golText(S, g).toLowerCase() + '.' });
    }
  });
  if (me && S.mgr) golCount(S, me, by[me.id] || [], by);
}
/* ---- the board objective ---- */
function golState(S) { var m = S.mgr; if (!m.gol || m.gol.s !== S.season) m.gol = { s: S.season, log: [], ob: null, hist: (m.gol && m.gol.hist) || [] }; return m.gol; }
function golScale(S, n) { return Math.max(1, Math.round(n * seasonRounds(S) / 24)); }
function golPickOb(S, t) {
  var pr = powerRank(S), i = pr[t.id] - 1, L = i <= 2 ? ['wins', 'pods', 'q3', 'beat'] : i <= 4 ? ['pods', 'q3', 'pts', 'beat'] : ['q3', 'pts', 'beat'];
  var k = L[Math.floor(hashS(S.season + ':' + t.id + ':board') * L.length) % L.length], riv = null;
  if (k === 'beat') { var me = teamPower(t); riv = S.teams.filter(function (u) { return u !== t; }).sort(function (a, b) { return Math.abs(teamPower(a) - me) - Math.abs(teamPower(b) - me); })[0] || null;
    if (riv && teamPower(riv) > me && hashS(S.season + ':' + t.id + ':up') < 0.5) { var dn = S.teams.filter(function (u) { return u !== t && teamPower(u) <= me; }).sort(function (a, b) { return teamPower(b) - teamPower(a); })[0]; if (dn) riv = dn; } }   /* the closest car on power, above or below: a real fight (the next one up was beaten 3 times in 10, the next one down held off 8 in 10; a closer car above is swapped half the time for the closest below, about 1 in 2 met) */
  if (k === 'beat' && !riv) k = 'q3';
  return { k: k, n: k === 'beat' ? null : golScale(S, GOL[k][i]), riv: riv ? riv.id : null, hold: riv && pr[riv.id] > pr[t.id] ? 1 : 0, have: 0, done: null };
}
function golOb(S) {
  var t = golMine(S); if (!t || !S.mgr || !golOn(S)) return null; var st = golState(S);
  if (!st.ob) { st.ob = golPickOb(S, t); st.obTeam = t.id; }
  return st.ob;
}
function golCount(S, t, L, by) {
  var ob = golOb(S); if (!ob || ob.k === 'beat') return;
  L.forEach(function (x) {
    if (ob.k === 'wins' && !x.dnf && x.pos === 1) ob.have++;
    if (ob.k === 'pods' && !x.dnf && x.pos <= 3) ob.have++;
    if (ob.k === 'pts' && !x.dnf && x.pos <= 10) ob.have++;
    if (ob.k === 'q3' && x.car.grid <= 10) ob.have++;
  });
}
function golObText(S, ob) {
  if (!ob) return '';
  return ob.k === 'beat' ? (ob.hold ? 'Stay ahead of ' : 'Finish ahead of ') + S.teams[ob.riv].name + ' in the constructors' : ob.k === 'wins' ? ob.n + ' race win' + (ob.n === 1 ? '' : 's') : ob.k === 'pods' ? ob.n + ' podium' + (ob.n === 1 ? '' : 's') : ob.k === 'q3' ? ob.n + ' Q3 starts (both cars count)' : ob.n + ' points finishes (both cars count)';
}
function golObNow(S, t, ob) {
  if (ob.k !== 'beat') return { have: ob.have, need: ob.n, ok: ob.have >= ob.n };
  var ts = teamStandings(S), a = ts.indexOf(t), b = ts.indexOf(S.teams[ob.riv]); return { have: a + 1, need: b + 1, ok: a < b };
}
/* the winter: judge the objective before the board's verdict */
function golWinter(S) {
  var m = S.mgr, st = m && m.gol; if (!st || !st.ob || st.ob.done != null) return;
  var t = S.teams[st.obTeam], me = golMine(S); if (!t || !me || me.id !== t.id) return;
  var r = golObNow(S, t, st.ob), mv = r.ok ? GOL.patUp : -GOL.patDn; st.ob.done = r.ok ? 1 : 0;
  m.pat = clamp(Math.round((m.pat == null ? BRD.start : m.pat) + mv), 0, 100);
  if (r.ok && t.fin) t.fin.cash += GOL.cash;
  st.hist.push({ s: st.s, k: st.ob.k, n: st.ob.n, riv: st.ob.riv, ok: st.ob.done, have: r.have });
  if (st.hist.length > 12) st.hist.shift();
  if (typeof pushNews === 'function') pushNews(S, { k: 'garage', kick: 'BOARD', t: t.id, s: S.season + 1, r: 0, head: r.ok ? 'The board is pleased: ' + golObText(S, st.ob).toLowerCase() + ' done' : 'The board notes a missed objective', sub: r.ok ? 'Patience +' + GOL.patUp + ' and ' + payTxt(GOL.cash) + ' for the budget.' : 'Asked for ' + golObText(S, st.ob).toLowerCase() + '. Patience −' + GOL.patDn + '.' });
}
(function () {
  if (typeof finishRace === 'function') { var f0 = finishRace; finishRace = function (S, R) { try { golRace(S, R); } catch (e) { } return f0.apply(this, arguments); }; }
  if (typeof leadMarket === 'function') { var l0 = leadMarket; leadMarket = function (S) { try { golWinter(S); } catch (e) { } return l0.apply(this, arguments); }; }
  /* part of every new deal is now paid for race goals */
  if (typeof spxDeal === 'function') { var d0 = spxDeal; spxDeal = function (S, t, b, share) { var d = d0.apply(this, arguments);
    var fresh = share === SPX.title || SPX.parts.indexOf(share) >= 0;   /* a partner renewal passes its old value as the share: already cut, do not cut twice */
    if (fresh && d && Number.isFinite(d.v)) d.v = Math.round(d.v * GOL.dealK * 10) / 10; return d; }; }
})();
/* ---------- UI ---------- */
function golCss() {
  return '<style>.gol-sp{display:flex;align-items:center;gap:12px}.gol-logo{flex:none;width:44px;height:44px;border-radius:12px;display:grid;place-items:center;font-weight:800;font-size:15px;color:#fff;letter-spacing:.02em;box-shadow:inset 0 -3px 0 rgba(0,0,0,.18)}' +
    '.gol-sp .g{flex:1;min-width:0}.gol-sp .g small{display:block;font-size:11px;text-transform:uppercase;letter-spacing:.06em;opacity:.6}.gol-sp .g b{display:block;font-size:16px;line-height:1.25}' +
    '.gol-pay{flex:none;text-align:right}.gol-pay b{display:block;font-size:18px;color:var(--mhq-good,#30a46c)}.gol-pay small{font-size:11px;opacity:.6}' +
    '.gol-dots{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}.gol-dots i{width:14px;height:14px;border-radius:4px;background:rgba(127,127,127,.18)}.gol-dots i.y{background:var(--mhq-good,#30a46c)}.gol-dots i.n{background:var(--mhq-bad,#e5484d);opacity:.55}.gol-dots i.now{outline:2px solid var(--mhq-acc,#f5c518);outline-offset:1px}' +
    '.gol-ob{display:flex;align-items:center;gap:12px}.gol-ob .ring{flex:none;width:58px;height:58px}.gol-ob .g{flex:1;min-width:0}.gol-ob .g b{display:block;font-size:16px}.gol-ob .g small{opacity:.7}' +
    '.gol-tag{display:inline-block;font-size:11px;font-weight:700;padding:2px 8px;border-radius:999px;margin-top:4px}.gol-tag.ok{background:rgba(48,164,108,.16);color:var(--mhq-good,#30a46c)}.gol-tag.no{background:rgba(229,72,77,.14);color:var(--mhq-bad,#e5484d)}.gol-tag.go{background:rgba(245,165,36,.16);color:var(--mhq-warn,#f5a524)}' +
    '.gol-strip{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:12px;border:1px dashed rgba(127,127,127,.35);margin:10px 0}.gol-strip b{flex:1;min-width:0;font-size:14px}.gol-strip .v{font-weight:800;color:var(--mhq-good,#30a46c)}.gol-strip.miss .v{color:var(--mhq-bad,#e5484d);text-decoration:line-through}</style>';
}
function golLogo(name) {
  var w = String(name || '?').split(' '), ini = (w[0][0] + (w[1] ? w[1][0] : '')).toUpperCase(), hue = Math.floor(hashS(name + ':hue') * 360);
  return '<span class="gol-logo" style="background:linear-gradient(135deg,hsl(' + hue + ',62%,46%),hsl(' + ((hue + 40) % 360) + ',62%,34%))">' + esc(ini) + '</span>';
}
function golRing(have, need, ok) {
  var p = clamp(need ? have / need : 0, 0, 1), C = 2 * Math.PI * 24, col = ok ? 'var(--mhq-good,#30a46c)' : 'var(--mhq-acc,#f5c518)';
  return '<svg class="ring" viewBox="0 0 58 58"><circle cx="29" cy="29" r="24" fill="none" stroke="rgba(127,127,127,.18)" stroke-width="6"/><circle cx="29" cy="29" r="24" fill="none" stroke="' + col + '" stroke-width="6" stroke-linecap="' + (p > 0 ? 'round' : 'butt') + '" stroke-dasharray="' + (C * p).toFixed(1) + ' ' + C.toFixed(1) + '" transform="rotate(-90 29 29)"/><text x="29" y="33" text-anchor="middle" font-size="13" font-weight="800" fill="currentColor">' + have + '/' + need + '</text></svg>';
}
/* this weekend's sponsor goal (HQ and the strategy page) */
function golNextHTML(S, t) {
  if (!golOn(S) || S.round >= seasonRounds(S)) return '';
  var g = golGoals(S)[t.id]; if (!g) return '';
  return '<div class="card gol-sp mhq-link" data-act="mhq-tab" data-v="fin">' + golLogo(g.sp) + '<div class="g"><small>' + esc(g.sp) + (g.title ? ' · title' : ' · partner') + '</small><b>' + esc(golText(S, g)) + '</b></div><div class="gol-pay"><b>+' + payTxt(golValue(S, t, g)) + '</b><small>bonus</small></div></div>';
}
function golObCard(S, t) {
  var ob = golOb(S); if (!ob) return '';
  var r = golObNow(S, t, ob), over = S.round >= seasonRounds(S), tag;
  if (ob.k === 'beat') tag = r.ok ? '<span class="gol-tag ok">Ahead now · P' + r.have + ' vs P' + r.need + '</span>' : '<span class="gol-tag ' + (over ? 'no' : 'go') + '">Behind · P' + r.have + ' vs P' + r.need + '</span>';
  else tag = r.ok ? '<span class="gol-tag ok">Done</span>' : '<span class="gol-tag ' + (over ? 'no' : 'go') + '">' + (over ? 'Missed' : (r.need - r.have) + ' to go') + '</span>';
  var ring = ob.k === 'beat' ? '<svg class="ring" viewBox="0 0 58 58"><circle cx="29" cy="29" r="24" fill="none" stroke="' + (r.ok ? 'var(--mhq-good,#30a46c)' : 'var(--mhq-bad,#e5484d)') + '" stroke-width="6"/><text x="29" y="34" text-anchor="middle" font-size="15" font-weight="800" fill="currentColor">' + (r.ok ? '▲' : '▼') + '</text></svg>' : golRing(r.have, r.need, r.ok);
  return '<div class="card stack"><span class="mhq-sec">Board objective · S' + S.season + '</span><div class="gol-ob">' + ring + '<div class="g"><b>' + esc(golObText(S, ob)) + '</b>' + tag + '</div></div>' +
    '<p class="mhq-note">On top of the constructors’ target. Done: patience +' + GOL.patUp + ' and ' + payTxt(GOL.cash) + '. Missed: patience −' + GOL.patDn + '.</p></div>';
}
function golSpCard(S, t) {
  if (!golOn(S)) return '';
  var st = golState(S), n = seasonRounds(S), got = 0, met = 0, seen = {};
  st.log.forEach(function (x) { seen[x.r] = x; if (x.met) { got += x.v; met++; } });
  var dots = ''; for (var r = 0; r < n; r++) dots += '<i class="' + (seen[r] ? (seen[r].met ? 'y' : 'n') : r === S.round ? 'now' : '') + '" title="R' + (r + 1) + '"></i>';
  var h = '<div class="card stack"><span class="mhq-sec">Sponsor race goals</span>' + (S.round < n ? golNextHTML(S, t).replace('class="card gol-sp mhq-link" data-act="mhq-tab" data-v="fin"', 'class="gol-sp"') : '') +
    '<div class="row sp"><span>This season</span><b class="mono">' + met + '/' + st.log.length + ' met · +' + payTxt(got) + '</b></div><div class="gol-dots">' + dots + '</div>' +
    '<p class="mhq-note">Each weekend one sponsor asks for one result. Every team plays the same game, so part of the sponsor money is earned race by race.</p></div>';
  return h;
}
/* after the race: the goal on the result page */
function golResHTML(S, t, rn) {
  var st = S.mgr && S.mgr.gol; if (!st) return ''; var x = st.log.filter(function (e) { return e.r === rn; })[0]; if (!x) return '';
  return '<div class="gol-strip' + (x.met ? '' : ' miss') + '">' + golLogo(x.sp) + '<b>' + esc(x.sp) + ': ' + esc(golText(S, x)) + (x.met ? ' ✓' : ' ✗') + '</b><span class="v">+' + payTxt(x.v) + '</span></div>';
}
(function () {
  if (typeof mhqHQ === 'function') { var h0 = mhqHQ; mhqHQ = function (S, t) { var h = h0.apply(this, arguments); try { var g = golNextHTML(S, t); if (g) { var cut = h.indexOf('<div class="mhq-kpis">'); h = cut >= 0 ? h.slice(0, cut) + golCss() + g + h.slice(cut) : golCss() + g + h; } } catch (e) { } return h; }; }
  if (typeof mhqFin === 'function') { var m0 = mhqFin; mhqFin = function (S, t) { var h = m0.apply(this, arguments); try { var c = golObCard(S, t) + golSpCard(S, t), cut = h.indexOf('<div class="card stack"><span class="mhq-sec">Your record'); if (c) h = cut >= 0 ? h.slice(0, cut) + golCss() + c + h.slice(cut) : h + golCss() + c; } catch (e) { } return h; }; }
  if (typeof vMwStrat === 'function') { var s0 = vMwStrat; vMwStrat = function (S, M) { var h = s0.apply(this, arguments); try { var t = S.teams[M.team], g = t ? golNextHTML(S, t) : ''; if (g) { g = golCss() + g.replace(' mhq-link" data-act="mhq-tab" data-v="fin"', '"'); var cut = h.lastIndexOf('<div class="mwv-acts">'); h = cut >= 0 ? h.slice(0, cut) + g + h.slice(cut) : h + g; } } catch (e) { } return h; }; }
  if (typeof vMwRes === 'function') { var r0 = vMwRes; vMwRes = function (S, M) { var h = r0.apply(this, arguments); try { var t = S.teams[M.team], g = t ? golResHTML(S, t, M.rn) : ''; if (g) { var cut = h.indexOf('<section class="qv-tower">'); h = cut >= 0 ? h.slice(0, cut) + golCss() + g + h.slice(cut) : h + golCss() + g; } } catch (e) { } return h; }; }
})();
