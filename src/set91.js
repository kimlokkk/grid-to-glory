'use strict';
/* ===== Practice and setup (2.13.0) =====
   Before: every team got a hidden random setup each weekend (about ±0.15 s a lap), nobody chose anything.
   Now (Pro career, F1):
     Setup     three sliders, 1-20: rear wing (low drag - high downforce), balance (pointy - stable), suspension (soft - stiff).
     Ideal     each car has an ideal for qualifying and one for the race, built from the track (power tracks want less wing,
               street tracks softer suspension), the car's own character (engine vs aero vs chassis, so a new car or a big
               upgrade moves it) and an offset for the season and the track. No dice: the same weekend gives the same ideal
               on a reload, and last season's numbers do not work this season. The race ideal wants a little more wing,
               a more stable car and softer suspension (tyres), and more wing again when the race will be wet.
     Score     setup % = 100 - 4.5 x the weighted distance to the ideal; wing weighs more on extreme power or downforce tracks.
               Lap time: (78 - setup %) x 0.006 s, so 100% is 0.13 s faster than an average setup, 60% is 0.11 s slower.
     Practice  up to 3 runs. Each run is a qualifying run or a race run and gives the driver's feedback: what the car does,
               which way to move each slider and by how many clicks, as a range that narrows run by run (about 50% sure
               after run 1, 70% after run 2, 92% after run 3; a slider within one click of the ideal shows Optimal, all
               three: a perfect setup), a bit sharper with a driver good at feedback, a better simulator
               and a better technical director. Guessing without practice is allowed.
     Engineer  "Engineer decides" sets the sliders to the team's own setup: 78% on average, a little more with a good
               director, simulator and driver feedback, and it swings a lot from weekend to weekend (hash of the weekend,
               not dice), plus the old day-to-day noise. AI teams get exactly this.
     Balance   simulated over 48 seasons against the old hidden setup: different winning teams a season 3.50 (3.52), the
               top team's share of wins 65% (62%); the player on auto finishes where he did (12.9 for a back-half team),
               with three practice runs followed about half a place better on average, guessing without practice 1-2 worse.
     Parc fermé  the sliders lock before qualifying: the same setup is scored against both ideals, so a qualifying setup
               costs race pace and the other way round, and rain after qualifying makes a dry setup wrong.
   A career already under way starts at its next season. */
var SET = { bandK: 1.0, mid: 78, k: 0.6, K: 4.5, hw: 8, bw: 20, runs: 3, acc: [0.5, 0.7, 0.92], nz: 30, gz: 0.13, tdK: 2, facK: 1, fbK: 1.5 };
var SETN = { w: ['Rear wing', 'Low drag', 'High downforce'], b: ['Balance', 'Pointy', 'Stable'], s: ['Suspension', 'Soft', 'Stiff'] };
var SETK = ['w', 'b', 's'];

function setOn(S, yr) { return !!(S && S.mode === 'pro' && S.set91 && (yr != null ? yr : S.season) >= S.set91.from && S.teams && S.teams[0] && !S.teams[0].spec); }
function setMigrate(g) { if (g && g.mode === 'pro' && !g.set91) g.set91 = { from: (g.round || 0) === 0 ? (g.season || 1) : (g.season || 1) + 1 }; return g; }
/* FNV alone gives near keys near values (every team high in the same weekend): mix the bits (murmur3 finaliser) */
function setU(key) { var h = h32(key); h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
function setWeights(c) { return { w: 1 + Math.abs(c.pw - 0.5) * 2.5, b: 1.1, s: 0.9 + (c.ot >= 0.8 ? 0.3 : 0) }; }
/* the ideal sliders of a team's car this weekend; wet 0..1. One setup for qualifying and the race (kind is kept for old callers):
   only rain moves the ideal, so a dry setup is wrong in a wet race. */
function setIdeal(S, t, ci, kind, wet) {
  var c = circuitFor(S, ci), car = t.car, base = 'set|' + S.season + '|' + ci + '|', u = function (k) { return setU(base + k) - 0.5; }, ut = function (k) { return setU(base + t.id + '|' + k) - 0.5; };
  var w = 4 + (1 - c.pw) / 0.7 * 12 + clamp((car.engine - car.aero) / 6, -2, 2) + u('w') * 9 + ut('w') * 2;
  var b = 10 + (c.wear - 1.1) * 4 + clamp((car.chassis - car.aero) / 5, -2.5, 2.5) + u('b') * 11 + ut('b') * 3;
  var s = 13 - (c.ot - 0.5) * 10 - (c.wear - 1.1) * 3 + clamp((car.aero - car.chassis) / 6, -1.5, 1.5) + u('s') * 9 + ut('s') * 2;
  if (wet > 0.1) { w += 3.5 * Math.min(1, wet * 2); s -= 2 * Math.min(1, wet * 2); }
  return { w: clamp(w, 1, 20), b: clamp(b, 1, 20), s: clamp(s, 1, 20) };
}
function setPctOf(c, ideal, sl) { var W = setWeights(c), d = 0; SETK.forEach(function (k) { d += W[k] * Math.abs(ideal[k] - sl[k]); }); return clamp(100 - SET.K * d, 15, 100); }
function setTime(pct) { return (SET.mid - pct) / 100 * SET.k; }
function setTDR(t) { return t.dev && typeof leadRating === 'function' && typeof leadOn === 'function' && leadOn(S) ? leadRating('td', t.dev.td) : 60; }
/* what the team's engineers get on their own (AI teams, the player's teammate, and "Engineer decides") */
function setEng(S, t, d, kind) {
  var fb = Number.isFinite(d.fb) ? d.fb : 75, lv = t.fac ? (typeof facPart === 'function' ? facPart(t, 'sim') : t.fac.lvl) : 3;
  var p = SET.mid + (setTDR(t) - 50) / 50 * SET.tdK + (lv - 3) * SET.facK + (fb - 80) / 15 * SET.fbK + (setU('eng|' + S.season + '|' + S.round + '|' + d.id + '|' + kind) * 2 - 1) * SET.nz;
  return clamp(p, 40, 98);
}
/* how sure the driver's feedback is after run i (0-based) */
function setAcc(S, t, d, i) {
  var fb = Number.isFinite(d.fb) ? d.fb : 75, lv = t.fac ? (typeof facPart === 'function' ? facPart(t, 'sim') : t.fac.lvl) : 3;
  return clamp(SET.acc[Math.min(i, 2)] + (fb - 80) / 15 * 0.05 + (lv - 3) * 0.025 + (setTDR(t) - 60) / 40 * 0.03, 0.35, 0.95);
}
/* the sliders the engineers would pick: as far from the ideal as their score says, in directions fixed by the weekend */
function setEngSliders(S, t, d, ci, w) {
  var c = circuitFor(S, ci), q = setIdeal(S, t, ci, 'q', w.q), r = setIdeal(S, t, ci, 'r', w.r), W = setWeights(c), sw = W.w + W.b + W.s;
  var pct = setEng(S, t, d, 'q'), dist = (100 - pct) / SET.K, out = {};
  SETK.forEach(function (k) { var sg = setU('engdir|' + S.season + '|' + S.round + '|' + d.id + '|' + k) < 0.5 ? -1 : 1; out[k] = clamp(Math.round(q[k] + sg * dist / sw), 1, 20); });
  return out;
}
/* what rain in the race costs a car set for the conditions of qualifying: the same for every team's engineers */
function setWetLoss(S, t, ci, W) { if (Math.abs((W.r || 0) - (W.q || 0)) < 0.05) return 0; var c = circuitFor(S, ci); return 100 - setPctOf(c, setIdeal(S, t, ci, 'r', W.r), setIdeal(S, t, ci, 'q', W.q)); }
function setWetOf(w) { return { q: typeof qualiWet === 'function' ? qualiWet(w) : 0, r: !w ? 0 : w.type === 'basah' ? w.int : w.type === 'hujan' ? w.int * 0.6 : 0 }; }

/* ---------- the model inside qualifying and the race ---------- */
(function () {
  if (typeof newProCareer === 'function') { var n0 = newProCareer; newProCareer = function () { var g = n0.apply(this, arguments); try { if (g && g.mode === 'pro' && !g.set91) g.set91 = { from: g.season || 1 }; } catch (e) { } return g; }; }
  if (typeof migrate === 'function') { var m0 = migrate; migrate = function () { var g = m0.apply(this, arguments); try { setMigrate(g); } catch (e) { } return g; }; }
  if (typeof qkInit === 'function') {
    var qi0 = qkInit;
    qkInit = function (S, ci, wq) {
      var Q = qi0.apply(this, arguments);
      try {
        if (!setOn(S)) return Q;
        var wk = typeof UI !== 'undefined' && UI.wk && UI.wk.ci === ci && UI.wk.set ? UI.wk : null, me = S.drivers[S.pi], old = Q.setup, setT = {}, setD = {}, setW = {}, pct = {};
        S.drivers.forEach(function (d) {
          var t = S.teams[d.team], pq, pr;
          /* 2.16.1: the race has two figures, the setup on a dry track and on a fully wet one; the race blends them lap by lap with how wet
             the track is (setWetM). Before, any rain in the forecast judged the whole race against the wet ideal, even a 6-lap shower. */
          var pd, pw, W = wk ? setWetOf(wk.w) : null, c = circuitFor(S, ci);
          if (wk && d === me && wk.set.mine) { pq = setPctOf(c, setIdeal(S, t, ci, 'q', W.q), wk.set.sl); pd = setPctOf(c, setIdeal(S, t, ci, 'r', 0), wk.set.sl); pw = setPctOf(c, setIdeal(S, t, ci, 'r', 1), wk.set.sl); }
          else { pq = setEng(S, t, d, 'q'); var iq = W ? setIdeal(S, t, ci, 'q', W.q) : null; pd = W ? pq - (100 - setPctOf(c, setIdeal(S, t, ci, 'r', 0), iq)) : pq; pw = W ? pq - (100 - setPctOf(c, setIdeal(S, t, ci, 'r', 1), iq)) : pq; }
          pd = clamp(pd, 15, 100); pw = clamp(pw, 15, 100);
          var wet0 = W && wk.w && wk.w.type === 'basah' ? 1 : 0;   /* a race that starts wet: the figure it starts on */
          pr = wet0 ? pw : pd;
          var g = gauss() * SET.gz, tq = setTime(pq) + g, tr = setTime(pd) + g;
          if (Q.base[d.id]) Q.base[d.id].t += tq - (old[d.team] || 0);
          setD[d.id] = tr; setW[d.id] = setTime(pw) - setTime(pd); pct[d.id] = { q: Math.round(pq), r: Math.round(pr), d: Math.round(pd), w: Math.round(pw) };
          setT[d.team] = (setT[d.team] || 0) + tr / 2;
        });
        Q.setup = setT; Q.setupD = setD; Q.setupW = setW; Q.setPct = pct;
        if (wk) { wk.set.pq = pct[me.id].q; wk.set.pr = pct[me.id].r; wk.set.pd = pct[me.id].d; wk.set.pw = pct[me.id].w; wk.set.lock = true; }
      } catch (e) { }
      return Q;
    };
  }
  if (typeof qkGrid === 'function') {
    var qg0 = qkGrid;
    qkGrid = function (Q) { var r = qg0.apply(this, arguments); try { if (Q.setupD && P2._q) { P2._q.setupD = Q.setupD; P2._q.setupW = Q.setupW; P2._q.setPct = Q.setPct; } } catch (e) { } return r; };
  }
  if (typeof makeRace2 === 'function') {
    var mr0 = makeRace2;
    makeRace2 = function () {
      var qq = P2._q, R = mr0.apply(this, arguments);
      try { if (qq && qq.setupD) { R.setPct = qq.setPct; R.cars.forEach(function (f) { var v = qq.setupD[f.di]; if (v != null) f.setup += v - (R.setup[f.team] || 0); if (qq.setupW && qq.setupW[f.di]) f.setWx = qq.setupW[f.di]; }); } } catch (e) { }
      return R;
    };
  }
})();

/* how far a wet track has moved the ideal: none below 0.1, full from 0.5 (as setIdeal) */
function setWetM(x) { return x > 0.1 ? Math.min(1, x * 2) : 0; }
(function () {
  /* the race: a car pays its wet figure only while the track is wet */
  if (typeof paceFree === 'function') { var pf0 = paceFree; paceFree = function (R, f) { var p = pf0.apply(this, arguments); if (f && f.setWx && R) p += setWetM(R.wet || 0) * f.setWx; return p; }; }
})();

/* ---------- practice ---------- */
function setFeel(k, mid) {
  if (Math.abs(mid) < 1) return 'Feels about right';
  return ({ w: mid > 0 ? 'Sliding in the fast corners' : 'Slow on the straights', b: mid > 0 ? 'The rear steps out on corner entry' : 'Understeer in the slow corners', s: mid > 0 ? 'Lazy through quick direction changes' : 'Bouncing over the kerbs and bumps' })[k];
}
function setClicks(lo, hi) {   /* old saves: a run recorded before the grades */
  if (lo > 0) return 'up ' + lo + (hi > lo ? '–' + hi : '') + ' click' + (hi === 1 ? '' : 's');
  if (hi < 0) return 'down ' + (-hi) + (lo < hi ? '–' + (-lo) : '') + ' click' + (lo === -1 ? '' : 's');
  return 'close: ' + (lo < 0 ? lo : '0') + ' to +' + Math.max(0, hi);
}
/* 2.13: the driver grades each slider instead of counting clicks. Grade from how far it feels it is (|d| <= 1 Optimal, 2.5 Great,
   4.5 Good, 7 Okay, more Bad), and which way, if the driver can tell. What the driver feels is the truth plus an error that shrinks session by session
   and with feedback, simulator and technical director (setAcc); near the ideal the driver may not know which way to go. */
var SETG = { cut: [1, 2.5, 4.5, 7], name: ['Optimal', 'Great', 'Good', 'Okay', 'Bad'], move: [0, 2, 3.5, 5.5, 9], sd: 5, fp: ['FP1', 'FP2', 'FP3'] };
function setGrade(a) { for (var i = 0; i < SETG.cut.length; i++) if (a <= SETG.cut[i]) return i; return SETG.cut.length; }
function setZ(key) { var u1 = Math.max(1e-6, setU(key + '|z1')), u2 = setU(key + '|z2'); return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2); }
/* one practice session: what the driver tells the engineer, and the timesheet */
function setRun(S, wk) {
  var st = wk.set, i = st.runs.length, me = S.drivers[S.pi], t = S.teams[me.team], c = wk.c, W = setWetOf(wk.w), kind = 'q';
  var ideal = setIdeal(S, t, wk.ci, kind, W.q), acc = setAcc(S, t, me, i), wt = setWeights(c), key = 'hint|' + S.season + '|' + S.round + '|' + i + '|' + kind + '|', sd = (1 - acc) * SETG.sd;
  var lines = SETK.map(function (k) {
    var d = ideal[k] - st.sl[k], pd = d + setZ(key + k) * sd, g = setGrade(Math.abs(pd)), dir = g === 0 || Math.abs(pd) < sd ? 0 : pd > 0 ? 1 : -1;
    if (dir > 0 && st.sl[k] >= 20 || dir < 0 && st.sl[k] <= 1) dir = 0;
    var mid = dir * SETG.move[g];
    /* 2.15.2: where the ideal probably is, from what the driver felt; narrows FP1 to FP3 (the truth is inside about 85% of the time) */
    var hw = Math.max(1, Math.round(SET.bandK * sd + 0.5)), cen = g === 0 ? st.sl[k] : st.sl[k] + pd, blo = clamp(Math.round(cen - hw), 1, 20), bhi = clamp(Math.round(cen + hw), 1, 20);
    return { k: k, g: g, dir: dir, mid: mid, opt: g === 0, gain: wt[k] * SETG.move[g], feel: g === 0 ? 'Feels about right' : dir ? setFeel(k, pd) : null, blo: blo, bhi: bhi };
  });
  var top = lines.slice().sort(function (a, b) { return b.gain - a.gain; })[0];
  var p = setPctOf(c, ideal, st.sl), bw = Math.round((1 - acc) * SET.bw), sh2 = setU(key + 'pct') * bw;
  var run = { perfect: lines.every(function (l) { return l.opt; }), i: i, kind: kind, sl: Object.assign({}, st.sl), acc: Math.round(acc * 100), lines: lines, top: top.gain >= 3 ? top.k : null, lo: Math.max(15, Math.round(p - sh2)), hi: Math.min(100, Math.round(p - sh2 + bw)) };
  try { run.ts = setTimes(S, wk, i, p); } catch (e) { }
  st.runs.push(run); st.mine = true;
  return run;
}
/* FP timesheet: car, driver and setup as in qualifying, plus the track getting faster session by session and each team's programme
   (fuel load). Your own run is a low-fuel lap, so your time shows your setup; other teams' times hide theirs. From hashes: no dice. */
var SETFP = { evo: [1.0, 0.55, 0.2], fuel: [0.35, 0.25, 0.1], ai: [0.9, 0.8, 0.45] };
function setTimes(S, wk, i, pMe) {
  var c = wk.c, me = S.drivers[S.pi], cp = {}, rows = [];
  S.drivers.forEach(function (d, di) {
    if (d.team == null || !S.teams[d.team]) return;
    var t = S.teams[d.team]; if (!cp[t.id]) cp[t.id] = carPerf3(t, c, P2.v3);
    var a = typeof worldAttributes === 'function' ? worldAttributes(S, d) : drvAttrs(d, P2.v3), u = setU('fp|' + S.season + '|' + S.round + '|' + i + '|' + d.id);
    var x = (100 - cp[t.id].q) * P2.carK + (100 - a.qpace) * (typeof chnDrvK === 'function' ? chnDrvK() : P2.drvK) + SETFP.evo[i] + (setU('fpn|' + S.season + '|' + S.round + '|' + i + '|' + d.id) - 0.5) * 0.12;
    x += d === me ? setTime(pMe) + SETFP.fuel[i] : setTime(setEng(S, t, d, 'q')) + u * SETFP.ai[i];
    rows.push({ di: di, lap: +(c.base - 1.6 + x).toFixed(3) });
  });
  rows.sort(function (a, b) { return a.lap - b.lap; });
  return rows;
}
function setHintText(l) {
  if (l.g == null) return l.opt ? 'Optimal ✓' : setClicks(l.lo, l.hi);
  if (l.g === 0) return 'Optimal ✓';
  var band = l.blo != null ? ' · ideal likely ' + (l.blo === l.bhi ? l.blo : l.blo + '–' + l.bhi) : '';
  return SETG.name[l.g] + ' · ' + (l.dir ? (l.dir > 0 ? 'press + (towards ' + SETN[l.k][2].toLowerCase() + ')' : 'press − (towards ' + SETN[l.k][1].toLowerCase() + ')') : 'not sure which way') + band;
}
function setMeter(g) { var n = 5 - g, h = '<span class="set-m g' + g + '" aria-hidden="true">'; for (var j = 0; j < 5; j++) h += '<i' + (j < n ? ' class="on"' : '') + '></i>'; return h + '</span>'; }
function setTsHTML(r) {
  if (!r.ts || !r.ts.length) return '';
  var me = S.pi, ix = r.ts.findIndex(function (x) { return x.di === me; }), top = r.ts[0].lap, show = {};
  [0, 1, 2, ix - 1, ix, ix + 1].forEach(function (j) { if (j >= 0 && j < r.ts.length) show[j] = 1; });
  var h = '<table class="set-ts"><tbody>', last = -1;
  Object.keys(show).map(Number).sort(function (a, b) { return a - b; }).forEach(function (j) {
    if (last >= 0 && j > last + 1) h += '<tr class="gap"><td colspan="4">···</td></tr>';
    var x = r.ts[j], d = S.drivers[x.di]; last = j;
    h += '<tr class="' + (x.di === me ? 'me' : '') + '"><td class="mono dim">' + (j + 1) + '</td><td>' + (typeof tagD === 'function' ? tagD(d) + ' ' : '') + esc(lastName(d)) + '</td><td class="r mono">' + fmtT(x.lap) + '</td><td class="r mono dim">' + (j ? '+' + (x.lap - top).toFixed(3) : '') + '</td></tr>';
  });
  return h + '</tbody></table>';
}
function setRunHTML(r, me, open) {
  var fp = SETG.fp[r.i] || 'Run ' + (r.i + 1), ix = r.ts ? r.ts.findIndex(function (x) { return x.di === S.pi; }) : -1, mine = ix >= 0 ? r.ts[ix] : null;
  var head = '<span>' + fp + (mine ? ' · <b>P' + (ix + 1) + '</b> <span class="mono">' + fmtT(mine.lap) + '</span>' : r.kind === 'r' ? ' · race run' : '') + '</span><span class="dim mono">' + (r.perfect ? '<b class="good">Spot on</b>' : 'Setup ' + r.lo + '–' + r.hi + '% · ' + r.acc + '% sure') + '</span>';
  var say = r.lines.filter(function (l) { return l.feel && l.feel !== 'Feels about right'; }).map(function (l) { return l.feel; }).join('. ') || (r.lines.every(function (l) { return l.feel === 'Feels about right'; }) ? 'The car feels good everywhere' : 'Hard to say yet. Nothing big stands out');
  var body = '<p class="set-say"><b>You:</b> “' + esc(say) + '.”</p>' +
    '<div class="set-hints">' + r.lines.map(function (l) { return '<div class="set-h' + (r.top === l.k && !l.opt ? ' top' : '') + (l.opt ? ' opt' : '') + (l.g != null ? ' g' + l.g : '') + '"><span>' + SETN[l.k][0] + (r.top === l.k && !l.opt ? '<em>biggest gain</em>' : '') + '</span>' + (l.g != null ? setMeter(l.g) : '') + '<b>' + setHintText(l) + '</b></div>'; }).join('') + '</div>' +
    (r.perfect ? '<p class="set-perfect">Engineer: “You\'re happy with everything and the data agrees. The setup is spot on. Don\'t touch it.”</p>' : '') +
    setTsHTML(r) + '<p class="dim set-est">Setup on that run: about ' + r.lo + '–' + r.hi + '% (wing ' + r.sl.w + ', balance ' + r.sl.b + ', suspension ' + r.sl.s + ')' + (r.ts ? '. Other teams run their own fuel loads, so their times say little.' : '') + '</p>';
  return '<details class="card set-run"' + (open ? ' open' : '') + '><summary class="row sp">' + head + '</summary><div class="stack">' + body + '</div></details>';
}
function vPrac() {
  var wk = UI.wk, st = wk.set, me = S.drivers[S.pi], n = st.runs.length, left = SET.runs - n, h = wkHead(true);
  h += '<div class="stack"><div class="card stack"><h3>Round ' + (S.round + 1) + ' · Practice</h3><h2>' + wk.c.name + ' · ' + wk.L + ' laps</h2><div class="row">' + circuitChips(wk.c) + '</div><p>' + esc(wk.fc) + '</p></div>';
  h += '<div class="card stack set-card"><div class="row sp"><h3>Setup</h3><span class="dim">' + (st.mine === 'eng' ? 'Engineer\'s setup' : st.mine ? 'Your setup' : 'Not set: the engineer will choose') + '</span></div>' +
    SETK.map(function (k) {
      var v = st.sl[k], tr = st.runs.map(function (r, j) { return r.sl && r.sl[k] !== v ? '<s style="left:' + ((r.sl[k] - 1) / 19 * 100) + '%" title="' + (SETG.fp[j] || '') + '">' + (j + 1) + '</s>' : ''; }).join('');
      var lr = st.runs.length ? st.runs[st.runs.length - 1].lines.filter(function (l) { return l.k === k; })[0] : null;
      if (lr && lr.blo != null) tr = '<u class="set-band" title="Ideal likely ' + lr.blo + '–' + lr.bhi + '" style="left:' + ((lr.blo - 1.5) / 19 * 100) + '%;width:' + ((lr.bhi - lr.blo + 1) / 19 * 100) + '%"></u>' + tr;
      return '<div class="set-sl"><div class="set-lab"><b>' + SETN[k][0] + '</b><small>' + SETN[k][1] + ' ↔ ' + SETN[k][2] + '</small></div><div class="set-ctl"><button class="btn sm" data-act="set-mv" data-k="' + k + '" data-v="-1" aria-label="' + SETN[k][0] + ' down"' + (v <= 1 ? ' disabled' : '') + '>−</button>' +
        '<span class="set-bar" role="meter" aria-label="' + SETN[k][0] + '" aria-valuemin="1" aria-valuemax="20" aria-valuenow="' + v + '">' + tr + '<i style="left:' + ((v - 1) / 19 * 100) + '%"></i></span><b class="mono">' + v + '</b>' +
        '<button class="btn sm" data-act="set-mv" data-k="' + k + '" data-v="1" aria-label="' + SETN[k][0] + ' up"' + (v >= 20 ? ' disabled' : '') + '>+</button></div></div>';
    }).join('') +
    '<p class="dim set-trail">− moves a slider left (towards the first word), + moves it right.' + (n ? ' The shaded band: where the ideal probably is after your last run (it narrows each session). Numbers on the bars: where each slider was in FP1, FP2, FP3.' : '') + '</p>' +
    (left > 0 ? '<div class="row set-go"><button class="btn pri" data-act="set-run">Go out · ' + SETG.fp[n] + '</button><button class="btn sm" data-act="set-eng">Engineer decides</button></div><p class="dim set-trail">' + ['FP1: green track, the car is hard to read.', 'FP2: the track is rubbering in.', 'FP3: last run before parc fermé, your clearest read.'][n] + '</p>' : '<p class="dim set-trail">Practice is over. Make your last changes: they are locked when qualifying starts.</p><button class="btn sm" data-act="set-eng">Engineer decides</button>') + '</div>';
  h += st.runs.slice().reverse().map(function (r, j) { return setRunHTML(r, me, j === 0); }).join('');
  h += '<div class="card stack"><p class="dim" style="margin:0">Parc fermé: the setup locks when qualifying starts and is the same for the race. Rain moves the ideal (about 3–4 more wing, 2 softer suspension) for every team, but a car only loses for it while the track is wet: a short shower costs a few laps, not the race. Check the forecast at the top.</p>' +
    '<details class="driver-help dg-help"><summary>How setup works</summary><p>Every car has an ideal setup for each track, and it changes every season and with the car. FP1, FP2 and FP3 give one run each. After every run you tell the engineer how the car feels, and each slider gets a grade, Bad, Okay, Good, Great or Optimal, with the way to move it when you can tell. You read the car better session by session, and better still with good feedback, a better simulator and a better technical director, but a grade can be one out, and close to the ideal you may not know which way to go.</p><p>The timesheet shows your low-fuel lap against everyone. Other teams run their own programmes, so a car near the bottom may just be heavy with fuel.</p><p>A perfect setup is worth about 0.13 s a lap over an average one; a bad one costs more. If you skip practice or press Engineer decides, you race with the team\'s own setup, the same as the other teams get.</p></details>' +
    '<button class="btn pri wide" data-act="set-go">Go to qualifying →</button></div>';
  return h + '</div>';
}
function setNoteHTML(wk) {
  var st = wk && wk.set; if (!st || st.pq == null) return '';
  var tyr = wk.step === 'strat' && wk.R && wk.R.ty && wk.R.p && wk.R.p.sets && typeof qlSetsText === 'function' ? '<p class="sn-tyres"><b>Tyres left</b> ' + qlSetsText(wk.R.p.sets) + '</p>' : '';
  var row = function (lab, v, sub) { var c = v >= 90 ? 'g0' : v >= 78 ? 'g1' : v >= 65 ? 'g2' : 'g3'; return '<div class="sn-row ' + c + '"><span>' + lab + (sub ? '<small>' + sub + '</small>' : '') + '</span><span class="sn-bar"><i style="width:' + v + '%"></i></span><b class="mono">' + v + '%</b></div>'; };
  var dry = st.pd != null ? st.pd : st.pr != null ? st.pr : st.pq, wet = st.pw;
  var rows = (dry !== st.pq ? row('Qualifying', st.pq) + row('Race, dry', dry) : row('Qualifying & dry race', st.pq)) + (wet != null && wet !== dry ? row('Race, wet', wet, 'only while the track is wet') : '');
  return '<div class="set-note sn"><div class="sn-head"><b>Setup</b><span>' + (st.mine === true ? 'yours' : 'engineer\'s') + '</span></div>' + rows + tyr + '</div>';
}

(function () {
  if (typeof A === 'undefined') return;
  /* a new weekend opens on practice: caught at its first page, before qualifying is set up */
  if (typeof vWk === 'function') {
    var vw0 = vWk;
    vWk = function () {
      var wk = UI.wk;
      try { if (wk && wk.step === 'quali' && !wk.set && !wk.Q && !wk.q && setOn(S)) { wk.set = { sl: { w: 10, b: 10, s: 10 }, runs: [], prog: 'q', mine: false }; wk.step = 'prac'; } } catch (e) { }
      if (wk && wk.step === 'prac') return vPrac();
      return vw0.apply(this, arguments);
    };
  }
  function keep(fn) { var y = window.scrollY; fn(); render(); window.scrollTo(0, y); }
  A['set-mv'] = function (d) { var st = UI.wk && UI.wk.set; if (!st || st.lock) return; keep(function () { st.sl[d.k] = clamp(st.sl[d.k] + (+d.v), 1, 20); st.mine = true; }); };
  A['set-eng'] = function () { var st = UI.wk && UI.wk.set; if (!st || st.lock) return; var me = S.drivers[S.pi]; keep(function () { st.sl = setEngSliders(S, S.teams[me.team], me, UI.wk.ci, setWetOf(UI.wk.w)); st.mine = 'eng'; }); };
  A['set-prog'] = function (d) { var st = UI.wk && UI.wk.set; if (!st) return; keep(function () { st.prog = d.v === 'r' ? 'r' : 'q'; }); };
  A['set-run'] = function () { var st = UI.wk && UI.wk.set; if (!st || st.lock || st.runs.length >= SET.runs) return; setRun(S, UI.wk); if (st.mine === 'eng') st.mine = true; render(); var c = document.querySelector('.set-run'); if (c) c.scrollIntoView({ block: 'nearest' }); };
  A['set-go'] = function () {
    var wk = UI.wk, st = wk && wk.set; if (!st) return;
    if (st.mine === 'eng') { var me = S.drivers[S.pi]; var e = setEngSliders(S, S.teams[me.team], me, wk.ci, setWetOf(wk.w)); if (SETK.every(function (k) { return e[k] === st.sl[k]; })) st.mine = false; else st.mine = true; }
    wk.step = 'quali'; render(); window.scrollTo(0, 0);
  };
  /* a qualifying action while practice is open (a shortcut, an old flow): practice ends with the setup as it stands */
  ['q-ch', 'q-play', 'q-auto', 'q-fin'].forEach(function (k) {
    var q0 = A[k]; if (!q0) return;
    A[k] = function () {
      var wk = UI.wk;
      if (wk && wk.step === 'prac') { wk.step = 'quali'; if (wk.set && wk.set.mine === 'eng') wk.set.mine = false; if (!wk.Q) wk.Q = qkInit(S, wk.ci, qualiWet(wk.w)); }
      return q0.apply(this, arguments);
    };
  });
  /* the locked setup on the qualifying and strategy pages */
  ['vQuali', 'vStrat'].forEach(function (nm) {
    if (typeof window[nm] !== 'function') return;
    var v0 = window[nm];
    window[nm] = function () { var h = v0.apply(this, arguments); try { var n = setNoteHTML(UI.wk); if (n && h.indexOf('set-note') < 0) h = h.replace(/^(<div class="top">[\s\S]*?<\/div><\/div>)/, '$1' + n); } catch (e) { } return h; };
  });
})();

/* ---------- tip, the setup record and the story pack ---------- */
if (typeof TIPS !== 'undefined') TIPS['wk:prac'] = ['Practice and setup', 'Three sliders: rear wing, balance, suspension. FP1, FP2, FP3: one run each. Your driver grades each slider from Bad to Optimal and says which way to move it, more surely every session. Or press Engineer decides and go straight to qualifying.'];
function setRecord(S, wk) {
  var st = wk && wk.set; if (!st || st.pq == null || !setOn(S)) return;
  var L = S.setLog = (S.setLog || []).filter(function (x) { return x.s >= S.season - 1; });
  if (!L.some(function (x) { return x.s === S.season && x.ci === wk.ci; })) L.push({ s: S.season, ci: wk.ci, mine: st.mine === true, runs: st.runs.length, q: st.pq, r: st.pr });
}
(function () {
  if (typeof commitRace === 'function') {
    var c0 = commitRace;
    commitRace = function (wk) {
      var r = c0.apply(this, arguments);
      try { setRecord(S, wk); } catch (e) { }
      return r;
    };
  }
  if (typeof spPlayer === 'function') {
    var sp0 = spPlayer;
    spPlayer = function (S) {
      var t = sp0.apply(this, arguments);
      try {
        var L = (S.setLog || []).filter(function (x) { return x.s === S.season; }); if (!L.length) return t;
        var av = function (k) { return Math.round(L.reduce(function (a, x) { return a + x[k]; }, 0) / L.length); }, own = L.filter(function (x) { return x.mine; }).length, last = L[L.length - 1];
        return t + '\nSetup this season: ' + L.length + ' weekends, own setup in ' + own + ', average ' + av('q') + '% for qualifying and ' + av('r') + '% for the race (an average engineer setup is ' + SET.mid + '%). Last weekend (' + circuitFor(S, last.ci).name + '): ' + (last.mine ? 'own setup after ' + last.runs + ' practice run' + (last.runs === 1 ? '' : 's') : 'engineer\'s setup') + ', qualifying ' + last.q + '%, race ' + last.r + '%.';
      } catch (e) { return t; }
    };
  }
})();
