'use strict';
/* ===== Qualifying v3 (2.13.0): a live session, the track that gets faster, banker laps, the tow, and a tyre allocation =====
   Pro career, F1, from the season it starts (a career under way: its next season).
   Track evolution  every session the track gets faster from the first minute to the last: 0.45 s, 0.8 s on a street circuit.
                    A first run goes out at 30% of the session, the final run at 92%.
   Runs             Two runs: a banker lap, then the final run. One run mid-session (60%): a soft set saved, safe from the end, slower track.
                    One late run: the fastest track and a soft set saved for the race,
                    but if the end of the session is spoiled (a yellow flag in the last minute: 12% of sessions, 20% on a street circuit)
                    you have no time at all and start from the back of that session.
   Tow              behind another car on the straights: 0.06 s + 0.25 s x how much the track rewards power, with more risk of traffic.
   Tyres            13 sets a weekend: 8 soft, 3 medium, 2 hard. Practice uses 2 soft and 1 medium, so 6 new softs go into qualifying.
                    Every dry qualifying run takes a new soft set while there is one (then a used one, 0.3 s slower). What is left goes
                    into the race: a used set starts the stint with 6% of the race distance on it.
   Second chance    a mid-session run that went wrong (a mistake, or traffic costing 0.3 s+) is followed by a final run, on another set.
   AI teams         the same rules: one run mid-session in Q1/Q2 only when their pace puts them 5+ places clear of the cut and they keep softs for
                    the next sessions; a tow on power tracks for some, from a hash; two runs in Q3.
   Mini game        optional, on the final run only. */
var QL = { medQ: 0.5, at: [0.3, 0.45, 0.6, 0.75, 0.92], trafAt: [0.45, 0.6], len: [18, 15, 12], evoE: 0.45, evoStreet: 0.35, tRun: [0.3, 0.92], tMid: 0.6, late: 0.12, lateStreet: 0.08, traffic: 0.09, towTraffic: 0.1, tow0: 0.06, towK: 0.25, mistake: 0.03, usedS: 0.3, sets: { S: 8, M: 3, H: 2 }, fp: { S: 2, M: 1, H: 0 }, usedEff: 0.06, margin: 5, midGap: 0.6 };
function qlOn(S) { return !!(S && S.mode === 'pro' && S.ql92 && S.season >= S.ql92.from && S.teams && S.teams[0] && !S.teams[0].spec && (typeof leagueOf !== 'function' || leagueOf(S) === 'f1')); }
function qlStreet(c) { return /street/i.test((c && c.loc) || ''); }
function qlTyres0() { return { S: { n: QL.sets.S - QL.fp.S, u: QL.fp.S }, M: { n: QL.sets.M - QL.fp.M, u: QL.fp.M }, H: { n: QL.sets.H - QL.fp.H, u: QL.fp.H } }; }
function qlEvName(ev) { return ev === 'kuning' ? 'Yellow flag' : ev === 'abort' ? 'Lap aborted' : ev === 'notime' ? 'No time' : ev === 'used' ? 'Used softs' : 'Traffic'; }
/* the AI's plan for a session: rules, not dice (the tow comes from a hash of the weekend) */
function qlAiPlan(Q, di, si) {
  var ty = Q.ty[di], alive = Q.alive.slice().sort(function (a, b) { return Q.base[a].t - Q.base[b].t; }), rk = alive.indexOf(di) + 1, runs = 2;
  /* clear of the cut: one run mid-session, away from the end, saving a set.
     2.21.1: 'clear' is measured in time, not places. A mid-session run costs about 0.19 s (track not yet rubbered in, no second try);
     in a tight field five places can be 0.2 s, so top-five cars were going out in Q2 twice as often (9.6% against 4.8%).
     A single run now needs 0.6 s in hand over the last safe car: top five out in Q2 5.3%. */
  var cut = alive[Math.min(alive.length, QK.cut[si] || 0) - 1], gap = cut != null ? Q.base[cut].t - Q.base[di].t : 0;
  if (si < 2 && QK.cut[si] - rk >= QL.margin && (QL.midGap == null || gap >= QL.midGap) && ty.S.n >= (si === 0 ? 4 : 2) + 1) runs = 'mid';
  var g = Q.g, u = typeof setU === 'function' && g ? setU('qtow|' + g.season + '|' + g.round + '|' + si + '|' + di) : 0.5;
  return { runs: runs, tow: Q.c.pw >= 0.5 && u < 0.45 };
}
function qlRun(Q, di, si, tRun, tow, wet, mod, comp) {
  var b = Q.base[di], E = QL.evoE + (qlStreet(Q.c) ? QL.evoStreet : 0), t = b.t + QK.evo[si] + E * (1 - tRun) + gauss() * b.nz * QK.nzRun, ev = null, tl = 0;
  if (b.wet > 0.2) t += gauss() * 0.25;
  /* 2.15.2: a medium set instead of a soft (slower, but the soft is saved for the race) */
  if (!wet && comp === 'M' && Q.ty[di].M && Q.ty[di].M.n > 0) { Q.ty[di].M.n--; Q.ty[di].M.u++; t += QL.medQ; ev = 'med'; }
  else if (!wet) { var ty = Q.ty[di].S; if (ty.n > 0) { ty.n--; ty.u++; } else { t += QL.usedS; ev = 'used'; } }
  if (tow) t -= QL.tow0 + QL.towK * Q.c.pw;
  /* the later in the session, the more cars on track: everyone goes out at the end */
  if (rnd() < (QL.traffic + (tow ? QL.towTraffic : 0)) * (QL.trafAt[0] + QL.trafAt[1] * tRun)) { tl = rr(QK.trafLoss[0], QK.trafLoss[1]); t += tl; ev = 'trafik'; }
  if (rnd() < QL.mistake) { t += 6; ev = 'kuning'; }
  if (mod != null) t += mod;
  return { t: t, ev: ev, tl: tl, at: tRun };
}
(function () {
  if (typeof newProCareer === 'function') { var n0 = newProCareer; newProCareer = function () { var g = n0.apply(this, arguments); try { if (g && g.mode === 'pro' && !g.ql92) g.ql92 = { from: g.season || 1 }; } catch (e) { } return g; }; }
  if (typeof migrate === 'function') { var m0 = migrate; migrate = function () { var g = m0.apply(this, arguments); try { if (g && g.mode === 'pro' && !g.ql92) g.ql92 = { from: (g.round || 0) === 0 ? (g.season || 1) : (g.season || 1) + 1 }; } catch (e) { } return g; }; }
  if (typeof qkInit === 'function') { var qi0 = qkInit; qkInit = function (S) { var Q = qi0.apply(this, arguments); try { Q.g = Q.g || S; if (qlOn(S)) { Q.ql = true; Q.ty = {}; S.drivers.forEach(function (d) { Q.ty[d.id] = qlTyres0(); }); Q.story = []; } } catch (e) { } return Q; }; }
  var qs0 = qkSession;
  qkSession = function (Q, pl) {
    if (!Q.ql) return qs0.apply(this, arguments);
    var si = Q.s, rows = [], wet = Q.wq > 0.2, late = rnd() < QL.late + (qlStreet(Q.c) ? QL.lateStreet : 0);
    Q.alive.forEach(function (di) {
      var me = pl && pl.di === di, plan = me ? { runs: pl.runs === 1 || pl.runs === 'mid' ? pl.runs : 2, tow: !!pl.tow, at: pl.at, comp: pl.comp } : qlAiPlan(Q, di, si);
      /* 2.15.2: the player picks the minute of the final (or only) run; a single run before the last quarter is a mid-session run */
      if (me && plan.at != null) { if (plan.runs !== 2) plan.runs = plan.at <= 0.75 ? 'mid' : 1; }
      var fin = me && plan.at != null ? plan.at : null;
      var at = plan.runs === 1 ? [fin != null ? fin : QL.tRun[1]] : plan.runs === 'mid' ? [fin != null ? fin : QL.tMid] : [QL.tRun[0], fin != null ? Math.max(fin, QL.tRun[0] + 0.15) : QL.tRun[1]], runs = at.map(function (x, k) { return qlRun(Q, di, si, x, plan.tow, wet, me && k === at.length - 1 && plan.runs !== 'mid' ? pl.mod : null, me ? plan.comp : null); });
      /* a mid-session run that went wrong: the team sends the car out again at the end, on another set */
      if (plan.runs === 'mid' && (runs[0].ev === 'kuning' || runs[0].tl > 0.3)) { runs.push(qlRun(Q, di, si, QL.tRun[1], plan.tow, wet, me ? pl.mod : null, me ? plan.comp : null)); runs[1].again = true; }
      else if (plan.runs === 'mid' && me && pl.mod != null) runs[0].t += pl.mod;
      if (late) { var fr = runs[runs.length - 1]; if (fr.at > 0.8) { fr.t = Infinity; fr.ev = 'abort'; } }
      var ok = runs.filter(function (r) { return isFinite(r.t); }), best = ok.length ? ok.reduce(function (a, r) { return r.t < a.t ? r : a; }) : null;
      rows.push({ at: runs[runs.length - 1].again ? runs[runs.length - 1].at : at[at.length - 1],   /* 2.19.0: a car sent out again shows the minute of its last run */ comp: me ? plan.comp : null, di: di, t: best ? best.t : Infinity, ev: best ? (runs.length > 1 && runs[1].ev === 'abort' ? 'abort' : best.ev) : 'notime', nt: !best, r1: runs[0], r2: runs[1] || { t: Infinity, ev: null, tl: 0, none: true }, runs: plan.runs, tow: plan.tow });
    });
    if (typeof stewQualiPre === 'function') stewQualiPre(Q, si, rows);
    rows.sort(function (a, b) { return a.t - b.t; });
    var slow = rows.filter(function (r) { return isFinite(r.t); }).reduce(function (a, r) { return Math.max(a, r.t); }, 0);
    rows.forEach(function (r, i) { if (!isFinite(r.t)) { r.t = slow + 3 + i * 0.01; r.nt = true; r.ev = 'notime'; } r.pos = i + 1; r.lap = Q.c.base - 1.6 + r.t; });
    if (typeof stewQualiPost === 'function') stewQualiPost(Q, si, rows);
    Q.res[si] = rows; Q.story[si] = { late: late, wet: wet };
    if (si < 2) { var keep = QK.cut[si]; Q.elim[si] = rows.slice(keep); Q.alive = rows.slice(0, keep).map(function (r) { return r.di; }); }
    Q.s++;
    return rows;
  };
  /* the tyres each car has left go into the race */
  if (typeof qkGrid === 'function') { var qg0 = qkGrid; qkGrid = function (Q) { var r = qg0.apply(this, arguments); try { if (Q.ql && P2._q) P2._q.ty = Q.ty; if (Q.ql && P2._qres) P2._qres = Q.res.map(function (rows) { return (rows || []).map(function (x) { return [x.di, x.lap, qlNote(x)]; }); }); } catch (e) { } return r; }; }
  if (typeof qkAuto === 'function') { qkAuto = function (S, ci, wq, mod) { var Q = qkInit(S, ci, wq || 0); for (var i = 0; i < 3; i++) qkSession(Q, mod != null ? { di: S.pi, runs: 2, ch: 'biasa', mod: mod } : null); return qkGrid(Q); }; }
  if (typeof makeRace2 === 'function') {
    var mr0 = makeRace2;
    makeRace2 = function () {
      var ty = P2._q && P2._q.ty, R = mr0.apply(this, arguments);
      try { if (ty) { R.ty = true; R.cars.forEach(function (f) { f.sets = JSON.parse(JSON.stringify(ty[f.di] || qlTyres0())); f.eff = qlTakeSet(R, f, f.comp); }); } } catch (e) { }
      return R;
    };
  }
})();
/* a car takes a set for its next stint: a new one if it has one, else a used one (6% of the race distance already on it) */
function qlTakeSet(R, f, k) {
  if (!f || !f.sets || !f.sets[k]) return 0;
  var s = f.sets[k];
  if (s.n > 0) { s.n--; return 0; }
  if (s.u > 0) s.u--;
  return QL.usedEff * (R.L || 20) * raceDistance(R);
}
/* 2.15.2: a compound is only there if a set of it is left (new or used). Intermediates and wets are not in the allocation. */
function qlHas(R, f, k) { if (!R || !R.ty || !f || !f.sets || !f.sets[k]) return true; return f.sets[k].n + f.sets[k].u > 0; }
function qlLeft(f, k) { var s = f && f.sets && f.sets[k]; return s ? s.n + ' new' + (s.u ? ' + ' + s.u + ' used' : '') : ''; }
/* the best compound that is still there for the rest of the race (the two-compound rule first, if it can still be met) */
function qlAlt(R, f, rem) {
  var mand = mandOf(f), best = null, bt = 1e9, ok = ['S', 'M', 'H'].filter(function (k) { return qlHas(R, f, k); });
  var pool = mand ? ok.filter(function (k) { return !f.used[k]; }) : ok; if (!pool.length) pool = ok;
  pool.forEach(function (k) { var t = stintCost(f, R, k, 0, Math.max(rem || 1, 1)); if (t < bt) { bt = t; best = k; } });
  return best;
}
(function () {
  if (typeof chooseComp !== 'function') return;
  var cc0 = chooseComp;
  chooseComp = function (f, R, rem) { var k = cc0.apply(this, arguments); try { if (R && R.ty && f && f.sets && !qlHas(R, f, k)) k = qlAlt(R, f, rem) || k; } catch (e) { } return k; };
})();
/* one line for the story pack: how a car's session went */
function qlNote(r) {
  var n = [];
  if (r.nt) n.push('no time');
  if (r.runs === 'mid') n.push(r.r2 && !r.r2.none ? 'one run mid-session, went out again' : 'one run mid-session'); else if (r.runs === 1) n.push('one late run');
  if (r.tow) n.push('tow');
  if ((r.r1 && r.r1.ev === 'abort') || (r.r2 && r.r2.ev === 'abort')) n.push('final lap aborted, yellow flag');
  /* 2.20.0: traffic and mistakes on each run, for every car (player: tell the story pack when traffic or a yellow cost someone) */
  [r.r1, r.r2].forEach(function (x, k) {
    if (!x || x.none) return; var nm = r.runs === 2 || (r.r2 && !r.r2.none) ? (k ? 'final run' : 'first run') : 'only run';
    if (x.tl > 0) n.push('traffic on the ' + nm + ' (lost ' + x.tl.toFixed(2) + ' s)');
    if (x.ev === 'kuning') n.push('mistake on the ' + nm + ' (lap ruined)');
  });
  if (r.ev === 'used') n.push('used softs');
  if (r.comp === 'M' && !(r.r1 && r.r1.ev === 'used')) n.push('on mediums');
  return n.join(', ');
}
function qlSetsText(t) { if (!t) return ''; return ['S', 'M', 'H'].map(function (k) { return (TYN[k] || k) + ' ' + t[k].n + ' new' + (t[k].u ? ' + ' + t[k].u + ' used' : ''); }).join(' · '); }

/* ---------- the page ---------- */
(function () {
  if (typeof qvTower === 'function') {
    var src = qvTower.toString();
    src = src.replace("(r.ev === 'kuning' ? 'Yellow flag' : 'Traffic')", "qlEvName(r.ev)").replace("'<span class=\"qv-time\">' + fmtT(r.lap) + '</span>'", "'<span class=\"qv-time\">' + (r.nt ? 'No time' : fmtT(r.lap)) + '</span>'");
    try { qvTower = (0, eval)('(' + src + ')'); } catch (e) { }
  }
  if (typeof qvPlan === 'function') {
    var qp0 = qvPlan;
    qvPlan = function (wk, Q) {
      if (!Q.ql) return qp0.apply(this, arguments);
      var si = Q.s, n = Q.alive.length, runs = wk.qrun === 1 || wk.qrun === 'mid' ? 1 : 2, at = wk.qat == null ? 4 : runs === 2 && QL.at[wk.qat] <= QL.tRun[0] ? 1 : wk.qat, comp = wk.qcomp === 'M' && Q.ty[S.pi].M.n > 0 ? 'M' : 'S', tow = !!wk.qtow, ty = Q.ty[S.pi], wet = Q.wq > 0.2, st = qlStreet(Q.c), E = QL.evoE + (st ? QL.evoStreet : 0);
      var opt = function (act, v, on, t, s) { return '<button class="qv-opt ' + (on ? 'on' : '') + '" data-act="' + act + '" data-v="' + v + '" aria-pressed="' + on + '"><b>' + t + '</b><small>' + s + '</small></button>'; };
      return '<section class="card qv-plan"><div class="tg-head"><div><small>' + QNAME[si] + ' · run plan</small><h2>' + (si < 2 ? n + ' cars, ' + (n - QK.cut[si]) + ' go out' : 'Fight for pole') + '</h2></div><span class="tg-tag">' + (si < 2 ? 'Top ' + QK.cut[si] + ' advance' : n + ' cars') + '</span></div>' +
        '<p class="dim ql-evo">The track gets ' + E.toFixed(2) + ' s faster from the start of ' + QNAME[si] + ' to the end' + (st ? ' (street circuit: it rubbers in fast)' : '') + '. A spoiled final minute happens in about ' + Math.round((QL.late + (st ? QL.lateStreet : 0)) * 100) + '% of sessions.</p>' +
        '<div class="qv-opts ql-opts ql2" role="group" aria-label="Runs">' + opt('ql-runs', 1, runs !== 2, 'One run', (wet ? 'One go.' : 'One set of tyres.') + ' Early enough and it goes wrong: the team sends you out again at the end.') + opt('ql-runs', 2, runs === 2, 'Two runs', 'A banker lap at minute ' + Math.round(QL.tRun[0] * QL.len[si]) + ', then your final run.' + (wet ? '' : ' Two sets.')) + '</div>' +
        '<small class="ql-lab">' + (runs === 2 ? 'Final run' : 'Go out') + ' at</small><div class="qv-opts ql-opts ql5" role="group" aria-label="When">' + QL.at.map(function (x, i) {
          var slow = E * (QL.at[4] - x), traf = Math.round((QL.traffic + (tow ? QL.towTraffic : 0)) * (QL.trafAt[0] + QL.trafAt[1] * x) * 100), late = x > 0.8;
          if (runs === 2 && x <= QL.tRun[0]) return '<button class="qv-opt" disabled aria-disabled="true"><b>Min ' + Math.round(x * QL.len[si]) + '</b><small>Your banker lap</small></button>';
          return opt('ql-at', i, at === i, 'Min ' + Math.round(x * QL.len[si]), (slow > 0.005 ? '+' + slow.toFixed(2) + ' s track' : 'Fastest track') + ' · traffic ' + traf + '%' + (late ? ' · yellow risk ' + Math.round((QL.late + (st ? QL.lateStreet : 0)) * 100) + '%' : ''));
        }).join('') + '</div>' +
        (wet ? '' : '<small class="ql-lab">Tyres</small><div class="qv-opts ql-opts ql2" role="group" aria-label="Tyres">' + opt('ql-comp', 'S', comp === 'S', 'Soft', ty.S.n + ' new · fastest') + (ty.M.n > 0 ? opt('ql-comp', 'M', comp === 'M', 'Medium', ty.M.n + ' new · about ' + QL.medQ.toFixed(1) + ' s slower, saves a soft for the race') : '<button class="qv-opt" disabled aria-disabled="true"><b>Medium</b><small>No new set left</small></button>') + '</div>') +
        '<small class="ql-lab">On the straights</small><div class="qv-opts ql-opts ql2" role="group" aria-label="Tow">' + opt('ql-tow', 0, !tow, 'Clean air', 'No help, little traffic.') + opt('ql-tow', 1, tow, 'Find a tow', Q.c.pw >= 0.5 ? 'About ' + (QL.tow0 + QL.towK * Q.c.pw).toFixed(2) + ' s on the straights, more traffic.' : 'Little to gain here (' + (QL.tow0 + QL.towK * Q.c.pw).toFixed(2) + ' s), more traffic.') + '</div>' +
        '<p class="ql-tyres">' + (wet ? 'Wet session: no softs used.' : '<b>Softs: ' + ty.S.n + ' new</b> · ' + (comp === 'M' ? ty.S.n + ' left after ' + QNAME[si] + ' (on mediums)' : Math.max(0, ty.S.n - (runs === 2 ? 2 : 1)) + ' left after ' + QNAME[si]) + '; what you save starts the race new' + (comp === 'S' && ty.S.n < (runs === 2 ? 2 : 1) ? ' (a used set is 0.3 s slower)' : '')) + '</p>' +
        '<div class="qv-go"><button class="btn pri qv-go-main" data-act="q-auto">Run ' + QNAME[si] + '</button>' + (S.settings.mini ? '<button class="btn" data-act="q-play">Drive the final lap</button>' : '') + '</div>' +
        '<details class="driver-help dg-help"><summary>How qualifying works</summary><p>The track gets faster through every session. A first run goes out early; the final run goes out in the last minutes, on the fastest track. Two runs give you a banker lap: if the end of the session is spoiled by a yellow flag, you still have a time. One run mid-session saves a set of softs and stays clear of the end, on a slower track: what the big teams do when they are safely through. One late run saves a set and gets the fastest track, but if the end is spoiled you have no time and start from the back of that session.</p><p>A tow from the car ahead helps on tracks with long straights; you meet more traffic. You get 13 sets of tyres for the weekend: 8 soft, 3 medium, 2 hard. Practice uses 2 soft and 1 medium. Every dry qualifying run takes a new soft set; the softs you save start the race new, the others with some wear on them.</p>' + (S.settings.mini ? '<p>Drive the final lap: you play the last run only; the rest is simulated.</p>' : '') + '</details></section>';
    };
  }
  if (typeof A === 'undefined') return;
  A['ql-runs'] = function (d) { UI.wk.qrun = d.v === 'mid' ? 'mid' : +d.v === 1 ? 1 : 2; if (d.v === 'mid') UI.wk.qat = 2; render(); };
  A['ql-tow'] = function (d) { UI.wk.qtow = +d.v === 1; render(); };
  A['ql-at'] = function (d) { var i = +d.v; if (i >= 0 && i < QL.at.length) { UI.wk.qat = i; render(); } };
  A['ql-comp'] = function (d) { UI.wk.qcomp = d.v === 'M' ? 'M' : 'S'; render(); };
  if (typeof qSess === 'function') {
    var qq0 = qSess;
    qSess = function (mod) {
      var wk = UI.wk, Q = wk.Q; if (!Q || !Q.ql) return qq0.apply(this, arguments);
      var si = Q.s, rows = qkSession(Q, { di: S.pi, runs: wk.qrun === 1 || wk.qrun === 'mid' ? 1 : 2, tow: !!wk.qtow, ch: 'biasa', mod: mod, at: QL.at[wk.qat == null ? 4 : (wk.qrun === 1 || wk.qrun === 'mid') || QL.at[wk.qat] > QL.tRun[0] ? wk.qat : 1], comp: wk.qcomp === 'M' && Q.ty[S.pi].M.n > 0 ? 'M' : 'S' }), pr = rows.filter(function (r) { return r.di === S.pi; })[0], st = Q.story[si] || {};
      var cut = si < 2 ? QK.cut[si] : 0, out = cut && pr && pr.pos > cut, ban = pr && pr.runs === 2 && isFinite(pr.r1.t) ? pr.r1.t : null;
      wk.qmsg = !pr ? '' : pr.nt ? 'Engineer: Yellow flag in the last minute and no banker lap. No time. That one hurts.' :
        st.late && pr.runs === 2 && pr.r2 && pr.r2.ev === 'abort' ? 'Engineer: Final laps aborted, yellow flag. Your banker ' + (out ? 'was not enough.' : 'kept you in it.') :
        st.late ? 'Engineer: Yellow at the end. Lucky you were already in.' :
        pr.ev === 'used' ? 'Engineer: Used softs, we lose a few tenths.' :
        pr.ev === 'med' && !out ? 'Engineer: Through on mediums. That soft set is ours for the race.' : pr.ev === 'med' ? 'Engineer: The mediums were not enough this time.' :
        pr.ev === 'trafik' ? 'Engineer: Traffic on your final lap. ' + (pr.tow ? 'That\'s the price of the tow.' : 'Bad luck.') :
        pr.pos === 1 ? 'Engineer: Fastest in ' + QNAME[si] + '! ' + (ban != null ? 'Track came to you: ' + (ban - pr.t).toFixed(2) + ' s quicker than your banker.' : 'Don\'t smile yet.') :
        out ? 'Engineer: Not quick enough this time.' : cut && pr.pos > cut - 2 ? 'Engineer: Phew! Through by the skin of our teeth.' : 'Engineer: Okay, through.' + (ban != null ? ' Banker to final run: ' + (ban - pr.t).toFixed(2) + ' s.' : '');
      render();
    };
  }
  A['q-play'] = function () { UI.mgCtx = { k: 'quali' }; if (S.settings.mini) qualiAny(function (mod, qual) { UI.wk.mg.qs = (UI.wk.mg.qs || []).concat([qual]); qSess(mod * 0.6); }); else qSess(null); };
  A['q-auto'] = function () { qSess(null); };
})();
