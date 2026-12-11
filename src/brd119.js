/* ===== 3.0-b3: the office, board and money. For the player's team only; the AI principals keep their rules.
     owner patience  0-100. Every winter it moves with the constructors' place against the board's target:
                     +8 a place better (up to +16), -8 a place worse (down to -40), -8 more when the team is deep in debt.
                     At 0 the player is sacked (replaces the dice the AI principals get). When his contract ends he is
                     kept if patience is 35 or more, otherwise released.
     the target      the board's target (car rank minus ambition, as for any principal). Before round 1 the player may
                     ask for a harder target (the owner adds money now) or an easier one (the owner takes some back and
                     patience drops at once).
     backgrounds     engineer: reads the weak links with less error; driver: drivers like him (+6 on their answer);
                     business: sponsors pay 12% more, and the owner starts more patient and adds more money. ===== */
var BRD = { v: 1, start: 60, up: 8, upMax: 16, down: 8, downMax: 40, debt: -10, debtHit: 8, keep: 35, warn: 30,
  harder: { fund: 6, bizFund: 3 }, easier: { fund: -4, pat: -8 },
  bg: { eng: { read: 0.6 }, drv: { appeal: 6 }, biz: { spon: 0.12, pat: 10 } } };
function brdBg(S) { var m = S.mgr; return m ? (m.bg || (m.fresh ? 'biz' : 'drv')) : null; }
function brdTeam(S) { return typeof offMyTeam === 'function' ? offMyTeam(S) : null; }
function brdState(S) { var m = S.mgr; if (m.pat == null) m.pat = BRD.start + (brdBg(S) === 'biz' ? BRD.bg.biz.pat : 0); if (!m.bd) m.bd = { s: null, adj: 0, hist: [] }; return m; }
function brdRank(S, t) { return teamStandings(S).indexOf(t) + 1; }
/* the patience move for a finished season */
function brdMove(rank, target, cash) {
  var d = target - rank, mv = d >= 0 ? Math.min(BRD.upMax, d * BRD.up) : Math.max(-BRD.downMax, d * BRD.down);
  if (Number.isFinite(cash) && cash < BRD.debt) mv -= BRD.debtHit;
  return mv;
}
/* asking the board for a different target: only before the first race, once a season */
function brdAsk(S, adj) {
  var t = brdTeam(S); if (!t || S.round > 0) return false; var m = brdState(S), b = m.bd;
  if (b.s === S.season) return false; if (adj !== 1 && adj !== -1) return false;
  var tg = t.dev.target; if ((adj === -1 && tg <= 1) || (adj === 1 && tg >= 10)) return false;
  b.s = S.season; b.adj = adj; t.dev.target = tg + adj;
  var fund = adj === -1 ? BRD.harder.fund + (brdBg(S) === 'biz' ? BRD.harder.bizFund : 0) : BRD.easier.fund;
  if (t.fin) t.fin.cash += fund;
  if (adj === 1) m.pat = clamp(m.pat + BRD.easier.pat, 0, 100);
  b.hist.push({ s: S.season, adj: adj, fund: fund, tg: t.dev.target });
  pushNews(S, { k: 'garage', kick: 'BOARD', t: t.id, s: S.season, r: 0, head: adj === -1 ? t.name + ' raise their sights: P' + t.dev.target + ' is the target' : t.name + ' lower the target to P' + t.dev.target,
    sub: adj === -1 ? 'The owner adds about $' + fund + 'M to the budget.' : 'The owner takes back about $' + (-fund) + 'M and is less patient.' });
  return true;
}
(function () {
  /* the AI's sack dice never reach the player (the board's own rule below decides) */
  if (typeof devWinter === 'function') { var w0 = devWinter; devWinter = function (S) {
    var t = brdTeam(S), tg = t ? t.dev.target : null, me = t && t.dev.tp && t.dev.tp.me ? t.dev.tp : null;
    if (me) t.dev.target = 99;
    try { return w0.apply(this, arguments); } finally { if (me) { t.dev.target = tg; delete me._fire; } }
  }; }
  /* the board's verdict in the winter market (it runs before the development winter): patience, the sack by rule, the contract by rule */
  if (typeof leadMarket === 'function') { var l0 = leadMarket; leadMarket = function (S, N) {
    var t = brdTeam(S), me = t && t.dev.tp && t.dev.tp.me ? t.dev.tp : null;
    if (me) {
      var m = brdState(S), rank = brdRank(S, t), tg = t.dev.target, mv = brdMove(rank, tg, t.fin ? t.fin.cash : null), before = m.pat;
      delete me._fire;
      m.pat = clamp(Math.round(m.pat + mv), 0, 100);
      (m.patLog = m.patLog || []).push({ s: N - 1, rank: rank, tg: tg, mv: mv, pat: m.pat });
      if (m.pat <= 0) { me._fire = 1; m.sacked = N - 1; m.log.push({ s: N, k: 'sacked', t: t.id }); pushNews(S, { k: 'garage', kick: 'BOARD', t: t.id, s: N, r: 0, head: t.name + ' sack ' + m.name, sub: 'P' + rank + ' against a target of P' + tg + '. The owner has run out of patience.' }); }
      else if (me.con && me.con.end < N) {
        if (m.pat >= BRD.keep) { var len = 2 + (m.pat >= 70 ? 1 : 0); me.con = Object.assign({}, me.con, { len: len, end: N + len - 1 }); m.log.push({ s: N, k: 'renew', t: t.id, len: len }); }
        else { me._fire = 1; m.log.push({ s: N, k: 'notkept', t: t.id }); pushNews(S, { k: 'garage', kick: 'BOARD', t: t.id, s: N, r: 0, head: t.name + ' do not renew ' + m.name, sub: 'The contract ends and the owner wants someone else.' }); }
      }
      else if (m.pat < BRD.warn && before >= BRD.warn) pushNews(S, { k: 'garage', kick: 'BOARD', t: t.id, s: N, r: 0, head: 'The owner of ' + t.name + ' is losing patience', sub: 'P' + rank + ' against a target of P' + tg + '. Another season like this and ' + m.name + ' is out.' });
    }
    return l0.apply(this, arguments);
  }; }
  /* a new team: the owner starts afresh */
  if (typeof mgrAccept === 'function') { var a0 = mgrAccept; mgrAccept = function (S) { var r = a0.apply(this, arguments); if (r && S.mgr) { S.mgr.pat = null; brdState(S); } return r; }; }
  if (typeof mgrTakeOpen === 'function') { var o0 = mgrTakeOpen; mgrTakeOpen = function (S) { var r = o0.apply(this, arguments); if (S.mgr) { S.mgr.pat = null; brdState(S); } return r; }; }
  /* backgrounds */
  if (typeof spxDeal === 'function') { var s0 = spxDeal; spxDeal = function (S, t) { var d = s0.apply(this, arguments);
    try { var mt = brdTeam(S); if (mt && mt.id === t.id && brdBg(S) === 'biz') d.v = Math.round(d.v * (1 + BRD.bg.biz.spon) * 10) / 10; } catch (e) { } return d; }; }
  if (typeof drvAppeal === 'function') { var d0 = drvAppeal; drvAppeal = function (S, t) { var v = d0.apply(this, arguments); var mt = brdTeam(S); return mt && mt.id === t.id && brdBg(S) === 'drv' ? v + BRD.bg.drv.appeal : v; }; }
  if (typeof offRead === 'function') { var r0 = offRead; offRead = function (S, t) {
    if (brdBg(S) !== 'eng' || typeof tpdGaps !== 'function') return r0.apply(this, arguments);
    var tr = tpdTPR(t), sg = tpdLerp(TPD.sig, tr) * BRD.bg.eng.read, truth = tpdGaps(S, t), seen = {};
    TPD_LINKS.forEach(function (k) { seen[k] = (truth[k] + 0.05) * TPD.C[k] * Math.exp(sg * hgauss(t.dev.tp.name + '|read|' + S.season + '|' + k)); });
    return seen;
  }; }
  if (typeof tpdDiag === 'function') { var g0 = tpdDiag; tpdDiag = function (S, t) {
    /* an engineer principal on Auto: his own diagnosis carries less error too */
    var mt = brdTeam(S); if (!(mt && mt.id === t.id && brdBg(S) === 'eng' && typeof TPD !== 'undefined')) return g0.apply(this, arguments);
    var sig = TPD.sig, keep = sig.slice ? sig.slice() : sig; TPD.sig = sig.map ? sig.map(function (x) { return x * BRD.bg.eng.read; }) : sig * BRD.bg.eng.read;
    try { return g0.apply(this, arguments); } finally { TPD.sig = keep; }
  }; }
})();
/* ---- the board card on the manager screen ---- */
function brdCardHTML() {
  var t = brdTeam(S); if (!t) return '';
  var m = brdState(S), b = m.bd, rank = brdRank(S, t), fin = t.fin || {}, spon = typeof spxSum === 'function' ? spxSum(S, t) : null;
  var bar = m.pat >= 60 ? 'Content' : m.pat >= BRD.warn ? 'Watching' : 'Losing patience';
  var h = '<div class="card stack"><h3>Board &amp; money</h3>';
  h += '<div class="chips">' + chip('Target', 'P' + t.dev.target) + chip('Now', 'P' + rank) + chip('Owner', bar + ' (' + m.pat + ')') + (Number.isFinite(fin.cash) ? chip('Cash', payTxt(fin.cash)) : '') + (spon ? chip('Sponsors', payTxt(spon) + '/yr') : '') + (t.dev.tp && t.dev.tp.con ? chip('Your contract', 'to S' + t.dev.tp.con.end) : '') + '</div>';
  h += '<p class="dim" style="margin:0">Each place better than the target earns patience (+' + BRD.up + '), each place worse costs it (-' + BRD.down + '). At 0 you are out. When your contract ends you are kept at ' + BRD.keep + ' or more.</p>';
  if (S.round === 0 && b.s !== S.season) {
    var fund = BRD.harder.fund + (brdBg(S) === 'biz' ? BRD.harder.bizFund : 0);
    h += '<div class="row" style="flex-wrap:wrap;gap:6px">' + (t.dev.target > 1 ? '<button class="btn sm" data-act="brd-ask" data-v="-1">Ask for P' + (t.dev.target - 1) + ' (+$' + fund + 'M now)</button>' : '') + (t.dev.target < 10 ? '<button class="btn sm" data-act="brd-ask" data-v="1">Ask for P' + (t.dev.target + 1) + ' (-$' + (-BRD.easier.fund) + 'M, patience ' + BRD.easier.pat + ')</button>' : '') + '</div>';
  } else if (b.s === S.season) h += '<small class="dim">Target agreed with the board for this season.</small>';
  return h + '</div>';
}
(function () {
  if (typeof A === 'undefined') return;
  A['brd-ask'] = function (d) { if (!brdTeam(S)) return; brdAsk(S, +d.v); save(); render(); };
  if (typeof vMgr === 'function') { var v0 = vMgr; vMgr = function () { var h = v0.apply(this, arguments); try { var c = brdCardHTML(); if (c) h = h.replace('<div class="card"><h3 style="margin-bottom:8px">Constructors</h3>', c + '<div class="card"><h3 style="margin-bottom:8px">Constructors</h3>'); } catch (e) { } return h; }; }
})();
/* 2.30.1: the board sets the target, not the principal. For the player's team: the car's power rank, one place higher for a
   team of prestige 8+ (it expects more), one lower for prestige 3 or less. The principal's ambition no longer counts; the
   player shows his ambition by asking for a harder target before round 1 (brdAsk), which is kept if targets are set again. */
BRD.pres = { hi: 8, lo: 3 };
function brdTarget(S, t) { var pr = powerRank(S)[t.id], p = t.prestige || 5; return clamp(pr - (p >= BRD.pres.hi ? 1 : p <= BRD.pres.lo ? -1 : 0), 1, 10); }
(function () {
  if (typeof setTargets === 'function') { var s0 = setTargets; setTargets = function (S) {
    var r = s0.apply(this, arguments);
    try { if (S && S.mgr && S.teams) S.teams.forEach(function (t) { if (!(t.dev && t.dev.tp && t.dev.tp.me)) return; var tg = brdTarget(S, t), b = S.mgr.bd;
      if (b && b.s === S.season && b.adj && S.round < seasonRounds(S)) tg = clamp(tg + b.adj, 1, 10);   /* an agreed target holds for the rest of that season only (in the winter market S.season is still the old year) */
      t.dev.target = tg; }); } catch (e) { }
    return r;
  }; }
  var fresh = function (S) { try { var t = typeof mgrTeam === 'function' ? mgrTeam(S) : null; if (t && t.dev && t.dev.tp && t.dev.tp.me && S.round === 0) t.dev.target = brdTarget(S, t); } catch (e) { } };
  if (typeof mgrAccept === 'function') { var a1 = mgrAccept; mgrAccept = function (S) { var r = a1.apply(this, arguments); if (r) fresh(S); return r; }; }
  if (typeof mgrTakeOpen === 'function') { var o1 = mgrTakeOpen; mgrTakeOpen = function (S) { var r = o1.apply(this, arguments); fresh(S); return r; }; }
})();
