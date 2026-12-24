/* ===== 3.0-b1: the office, technical side. The player's team stops running on the AI principal's judgement where the player
   has made a call. Each lever replaces exactly the AI principal's own decision for that team, with the same consequences:
     package focus   which part each upgrade goes to (the AI principal's own read; the director still advises, and overruling
                     a director who was right is remembered as it is for any principal: he may walk out)
     research        how much of the development goes to next year's car (the write-off rule at 80% still applies)
     winter money    where the money outside the cost cap goes: the director's salary, facilities, or staff
     director        keep him, or replace him in the winter (his contract is paid off, half the rest of it) with a personal call
                     to a candidate of your choice (he still chooses the best offer)
   'Auto' everywhere is the AI principal of your rating, so the levers only matter when you choose better (or worse) than he would. ===== */
var OFF = { v: 1, call: 60, research: { now: null, bal: 0.35, next: 0.6, all: 1 } };
function offMyTeam(S) { return typeof mgrOn === 'function' && mgrOn(S) && S.mgr.stage === 'tp' && !S.mgr.offer ? mgrTeam(S) : null; }
function offState(S) { var m = S.mgr; if (!m.off) m.off = { part: 'auto', rs: 'auto', inv: 'auto', td: null, log: [] }; return m.off; }
function offMine(S, t) { var mt = offMyTeam(S); return !!(mt && t && mt.id === t.id); }
/* what the player reads of the team's weak links: the same error as any principal of his rating, but fixed for the season (no dice on screen) */
function offRead(S, t) {
  if (typeof tpdGaps !== 'function') return null;
  var tr = tpdTPR(t), sg = tpdLerp(TPD.sig, tr), truth = tpdGaps(S, t), seen = {};
  TPD_LINKS.forEach(function (k) { seen[k] = (truth[k] + 0.05) * TPD.C[k] * Math.exp(sg * hgauss(t.dev.tp.name + '|read|' + S.season + '|' + k)); });
  return seen;
}
(function () {
  /* package focus */
  if (typeof leadPickPart === 'function') { var p0 = leadPickPart; leadPickPart = function (S, t, tops) {
    if (!offMine(S, t)) return p0.apply(this, arguments);
    var o = offState(S); if (o.part === 'auto' || (o.part === 'engine' && typeof engCustomer === 'function' && engCustomer(t))) return p0.apply(this, arguments);
    if (typeof rd3Now === 'function' && rd3Now(S)) {   /* R&D 3: the director's advice without dice (lead48 leadSee) */
      var od3 = leadOdds(S, t), adv3 = leadSee(t, tops, od3.sTD), ki3 = o.part === 'td' ? adv3 : PARTS.indexOf(o.part); if (ki3 < 0) ki3 = adv3;
      if (ki3 !== adv3) leadOverrule(S, t, PARTS[adv3], PARTS[ki3], adv3 === leadSee(t, tops, 0));
      o.n = (o.n || 0) + 1; if (ki3 !== adv3) o.over = (o.over || 0) + 1;
      return PARTS[ki3];
    }
    var d = t.dev, od = leadOdds(S, t), w = PARTS.map(function (k) { return d.phil[k] * (3 + Math.max(0, tops[k] - t.car[k])) * (k === 'rel' ? DEV.relW : 1); });
    var base = w.map(function (x) { return Math.pow(x, 1.4) * Math.exp(LEAD.eps * gauss()); }), best = leadBest(base);
    var advice = leadBest(base.map(function (x) { return x * Math.exp(od.sTD * gauss()); }));
    var ki = o.part === 'td' ? advice : PARTS.indexOf(o.part); if (ki < 0) ki = advice;
    if (ki !== advice) leadOverrule(S, t, PARTS[advice], PARTS[ki], advice === best);
    o.n = (o.n || 0) + 1; if (ki !== advice) o.over = (o.over || 0) + 1;
    return PARTS[ki];
  }; }
  /* research share */
  if (typeof rshShare === 'function') { var r0 = rshShare; rshShare = function (S, t, ranks, round, last) {
    if (!offMine(S, t)) return r0.apply(this, arguments);
    var o = offState(S); if (o.rs === 'auto') return r0.apply(this, arguments);
    var r = rshState(S, t), total = seasonRounds(S);
    if (r.wo) { if (o.rs === 'all') r.sh = Math.min(1, r.sh + RSH.step);   /* 3.2: all in goes on to 100%; it used to stay at the share it had when the season was written off (93% coming from auto) */
      if (r.h && round >= 1 && round <= total) r.h[round - 1] = Math.round(r.sh * 100); return r.sh; }
    var tg = o.rs === 'now' ? RSH.base : OFF.research[o.rs] || RSH.base;
    r.sh = clamp(r.sh + clamp(tg - r.sh, -RSH.step, RSH.step), RSH.base, 1);
    if (!r.h) r.h = []; if (round >= 1 && round <= total) r.h[round - 1] = Math.round(r.sh * 100);
    if (r.sh >= RSH.wo && !last) rshWriteOff(S, t, r, round);
    return r.sh;
  }; }
  /* winter money: the player's diagnosis replaces the principal's */
  if (typeof tpdDiag === 'function') { var d0 = tpdDiag; tpdDiag = function (S, t) {
    var dx = d0.apply(this, arguments); if (!offMine(S, t)) return dx;
    var o = offState(S); if (o.inv === 'auto' || TPD_LINKS.indexOf(o.inv) < 0) return dx;
    var tot = 0; TPD_LINKS.forEach(function (k) { tot += dx.seen[k]; }); dx.seen[o.inv] = tot + 1; dx.k = o.inv;
    var tc = {}; TPD_LINKS.forEach(function (x) { tc[x] = dx.truth[x] * TPD.C[x]; }); dx.right = o.inv === tpdBest(tc) || tc[tpdBest(tc)] < 0.1; dx.me = 1;
    return dx;
  }; }
  /* the director: replace him in the winter, with a personal call to a candidate */
  if (typeof leadMarket === 'function') { var l0 = leadMarket; leadMarket = function (S, N) {
    var t = offMyTeam(S), o = t ? offState(S) : null, call = null, kept = null, pool;
    if (t && o.td && o.td.act === 'replace') {
      var p = t.dev.tdp;
      if (p && p.con && p.con.end >= N) { var fee = Math.round(LEADP.fireShare * p.con.pay * (p.con.end - N + 1) * 10) / 10; if (t.fin) t.fin.cash -= fee; p.con = Object.assign({}, p.con, { end: N - 1 }); p.fired = N; o.log.push({ s: N, k: 'tdout', n: p.name, fee: fee });
        pushNews(S, { k: 'garage', kick: 'GARAGE', t: t.id, s: N, r: 0, head: t.name + ' let technical director ' + p.name + ' go', sub: 'The principal wants his own man. The contract is paid off for about $' + fee + 'M.' }); }
      else if (p) { p.fired = N; }
      pool = leadPool(S); call = o.td.target ? pool.td.filter(function (q) { return q.name === o.td.target; })[0] : null;
      if (call) { call.exBond = call.exBond || {}; kept = call.exBond[t.id] || 0; call.exBond[t.id] = kept + OFF.call; }
    }
    var r = l0.apply(this, arguments);
    if (call) { call.exBond[t.id] = kept; if (!kept) delete call.exBond[t.id]; }
    if (t && o.td) { var now = t.dev.tdp; o.log.push({ s: N, k: 'td', n: now ? now.name : null, want: o.td.target || null, got: !!(now && o.td.target && now.name === o.td.target) }); o.td = null; }
    return r;
  }; }
})();
/* ---- the office card on the manager screen (plain controls; the full office screen comes with the UI pass) ---- */
function offCardHTML() {
  var t = offMyTeam(S); if (!t) return '';
  var o = offState(S), cust = typeof engCustomer === 'function' && engCustomer(t), seen = offRead(S, t), tdp = t.dev.tdp;
  var row = function (lab, act, cur, opts) { return '<div class="stack" style="gap:6px"><small class="dim">' + lab + '</small><div class="row" style="flex-wrap:wrap;gap:6px">' + opts.map(function (x) { return '<button class="btn sm ' + (cur === x[0] ? 'pri' : '') + '" data-act="' + act + '" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div></div>'; };
  var h = '<div class="card stack"><h3>The office</h3><p class="dim" style="margin:0">Auto leaves the call to your judgement as principal (with the error your rating carries). Pick a lever to make the call yourself.</p>';
  h += row('Each upgrade goes to', 'off-part', o.part, [['auto', 'Auto'], ['td', 'Follow the director'], ['aero', 'Aero']].concat(cust ? [] : [['engine', 'Engine']]).concat([['chassis', 'Chassis'], ['rel', 'Reliability']]));
  h += row('Next year\'s car', 'off-rs', o.rs, [['auto', 'Auto'], ['now', 'This year first'], ['bal', 'Balanced'], ['next', 'Next year'], ['all', 'All in (write off this year)']]);
  if (seen) { var tot = 0; TPD_LINKS.forEach(function (k) { tot += seen[k]; }); h += '<small class="dim">Your read of the weak links against the top teams: ' + TPD_LINKS.map(function (k) { return ({ td: 'director', fac: 'facilities', staff: 'staff' })[k] + ' ' + Math.round(100 * seen[k] / (tot || 1)) + '%'; }).join(' · ') + '</small>'; }
  h += row('Winter money outside the cost cap goes to', 'off-inv', o.inv, [['auto', 'Auto'], ['td', 'A better director\'s salary'], ['fac', 'Facilities'], ['staff', 'Staff']]);
  if (tdp) {
    var cands = (leadPool(S).td || []).slice().sort(function (a, b) { return b.skill - a.skill; }).slice(0, 5);
    h += '<div class="stack" style="gap:6px"><small class="dim">Technical director: ' + esc(tdp.name) + ' (' + leadR('td', tdp) + ')' + (tdp.con ? ', contract to S' + tdp.con.end : '') + '</small><div class="row" style="flex-wrap:wrap;gap:6px">' +
      '<button class="btn sm ' + (!o.td ? 'pri' : '') + '" data-act="off-td" data-v="">Keep</button>' + cands.map(function (q) { var on = o.td && o.td.target === q.name; return '<button class="btn sm ' + (on ? 'pri' : '') + '" data-act="off-td" data-v="' + esc(q.name) + '">Replace with ' + esc(q.name) + ' (' + leadR('td', q) + ')</button>'; }).join('') + '</div><small class="dim">A replacement happens in the winter: his contract is paid off (half of what is left) and your call goes to the candidate first; he still picks the best offer.</small></div>';
  }
  return h + '</div>';
}
(function () {
  if (typeof A === 'undefined') return;
  var set = function (k) { return function (d) { if (!offMyTeam(S)) return; offState(S)[k] = d.v; save(); render(); }; };
  A['off-part'] = set('part'); A['off-rs'] = set('rs'); A['off-inv'] = set('inv');
  A['off-td'] = function (d) { if (!offMyTeam(S)) return; offState(S).td = d.v ? { act: 'replace', target: d.v } : null; save(); render(); };
  if (typeof vMgr === 'function') { var v0 = vMgr; vMgr = function () { var h = v0.apply(this, arguments); try { var c = offCardHTML(); if (c) h = h.replace('<div class="card"><h3 style="margin-bottom:8px">Constructors</h3>', c + '<div class="card"><h3 style="margin-bottom:8px">Constructors</h3>'); } catch (e) { } return h; }; }
})();
