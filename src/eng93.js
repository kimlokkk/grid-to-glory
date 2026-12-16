'use strict';
/* ===== Engine manufacturers (2.14.0): the power unit is built by a manufacturer with its own money, not by a team =====
   Pro career, F1, from the season it starts (a career under way: from its next winter). Driver mode too: the world moves on.
   Power unit  each manufacturer has one PU rating. Its works team runs it as it is; a customer runs it 2 points down (integration).
               After a new set of rules the PU is what the works team's new car came out with (a manufacturer without a works team
               rebuilds its own: 70% new, from its budget).
   Teams       no team develops the engine any more: every team's R&D goes into aero, chassis and reliability.
   Development the manufacturer develops the PU every round and every winter, by its budget, more slowly near the top (97).
               The league average of the engine is kept where the season's target puts it, as for every other part.
   Money       budget = $60M + $14M x the works team's prestige above 1 (no works team: $100M), x how committed the board is (0.5-1.2),
               + the customer fees. Strength = budget / $110M (0.6-1.4).
   Customers   pay $15M a season, taken from the team's R&D fund each winter. At most 3 customers a manufacturer. A customer of the
               3rd or 4th best PU switches to a better one with room 12% of winters (more with an ambitious principal).
   Commitment  0-1, moves every winter: up when its works team (or best customer) is in the constructors' top 3, down in the bottom 3,
               up a little per customer; plus a small hash. Under 0.3: the board announces it leaves after one more season.
               Under 4 manufacturers a new one may come (50% a winter; 8% with 4; never more than 5): it picks a customer team as its
               works team for the season after next, spends big (strength 1.15-1.35) and starts 4 points behind the average. */
var MFR = { cust: 2, fee: 15, maxCust: 3, swP: 0.12, base: 60, presK: 14, noWorks: 100, div: 110, roundK: 0.07, winterK: 1.5, ceil: 97, regMix: 0.7, exitC: 0.3, enterP: [0.5, 0.08], maxN: 5, newGap: 4, pool: ['Aurex', 'Halvorsen', 'Tenshi', 'Corvane', 'Ostrava', 'Meridian'] };
function engOn(S, yr) { return !!(S && S.mode === 'pro' && S.eng93 && (yr != null ? yr : S.season) >= S.eng93.from && S.teams && S.teams[0] && !S.teams[0].spec && (typeof leagueOf !== 'function' || leagueOf(S) === 'f1')); }
function mfrU(S, k) { return typeof setU === 'function' ? setU('mfr|' + S.season + '|' + k) : 0.5; }
function mfrList(S) { return Object.keys((S.mfr && S.mfr.m) || {}).map(function (k) { return S.mfr.m[k]; }).filter(function (m) { return !m.gone; }); }
/* the ones building power units now (not one still preparing its arrival) */
function mfrLive(S) { return mfrList(S).filter(function (m) { return !m.enter || m.enter <= S.season; }); }
function mfrWorks(S, m) { return S.teams.filter(function (t) { return t.eng && t.eng.sup === m.name && t.eng.works; })[0] || null; }
function mfrCust(S, m) { return S.teams.filter(function (t) { return t.eng && t.eng.sup === m.name && !t.eng.works; }); }
function mfrBudget(S, m) { var w = mfrWorks(S, m), b = w ? MFR.base + MFR.presK * Math.max(0, (w.prestige || 5) - 1) : MFR.noWorks; return b * (0.5 + 0.7 * m.c) + MFR.fee * mfrCust(S, m).length; }
function mfrPower(S, m) { return m.boost && m.boost > S.season ? Math.max(1.15 + 0.2 * mfrU(S, m.name + 'b'), clamp(mfrBudget(S, m) / MFR.div, 0.6, 1.4)) : clamp(mfrBudget(S, m) / MFR.div, 0.6, 1.4); }
/* healthy enough to be a manufacturer's works team */
function mfrSound(t, med) { return !!(t.fin && !(t.fin.loan > 0.5) && (t.fin.fund || 0) >= med); }
/* set every team's engine from its manufacturer */
function mfrSync(S) { mfrLive(S).forEach(function (m) { S.teams.forEach(function (t) { if (t.eng && t.eng.sup === m.name) t.car.engine = clamp(m.pu - (t.eng.works ? 0 : MFR.cust), 45, typeof partHi === 'function' ? partHi('engine', S) : 99); }); }); }
function mfrInit(S) {
  if (S.mfr) return S.mfr;
  if (typeof facInit === 'function') facInit(S);
  var m = {};
  S.teams.forEach(function (t) { if (!t.eng) return; var k = t.eng.sup; if (!m[k]) m[k] = { name: k, pu: 0, c: 0.7, since: 1, exit: null }; });
  Object.keys(m).forEach(function (k) {
    var w = S.teams.filter(function (t) { return t.eng && t.eng.sup === k && t.eng.works; })[0], cs = S.teams.filter(function (t) { return t.eng && t.eng.sup === k && !t.eng.works; });
    m[k].pu = w ? w.car.engine : cs.length ? Math.max.apply(null, cs.map(function (t) { return t.car.engine; })) + MFR.cust : 80;
  });
  S.mfr = { m: m, log: [] };
  return S.mfr;
}
/* one round of development for every manufacturer (called after each race) */
function mfrRound(S) {
  var d3 = typeof rd3Now === 'function' && rd3Now(S), ce = d3 ? rd3MfrCeil(S) : MFR.ceil, hi = d3 ? partHi('engine', S) : 99;   /* R&D 3: a ceiling that moves with the field, no luck in the rate */
  mfrLive(S).forEach(function (m) { var u = d3 ? 0.5 : mfrU(S, m.name + '|r' + S.round); m.pu = Math.min(hi, m.pu + MFR.roundK * mfrPower(S, m) * Math.max(0, ce - m.pu) / 12 * (0.6 + 0.8 * u)); });
  mfrSync(S);
}
function mfrNews(S, t, head, sub) { if (typeof pushNews === 'function') pushNews(S, { k: 'world', t: t ? t.id : null, s: S.season + 1, r: 0, story: { kick: 'TECHNICAL', kc: 'k-tech', col: t ? t.color : '#8b5cf6', team: t || null, head: head, sub: sub } }); }
/* the supplier with room and the best PU, other than this one */
function mfrBest(S, not, t) { return mfrLive(S).filter(function (m) { return m.name !== not && !m.exit && mfrCust(S, m).length < MFR.maxCust; }).sort(function (a, b) { return b.pu - a.pu; })[0] || null; }
function mfrMove(S, t, m, works, log) {
  var f = t.eng.sup; t.eng = { sup: m.name, works: !!works, since: S.season + 1 };
  if (log) log.push({ eng: true, t: t.id, f: f, to: m.name });
}
/* the winter: rules, development, money, the boards' decisions */
function mfrWinter(S, log, mean0) {
  var ms = mfrLive(S), ts = typeof teamStandings === 'function' ? teamStandings(S) : S.teams, pos = {}, n = S.teams.length, major = S.regLast && S.regLast.season === S.season + 1 && S.regLast.kind === 'major';
  ts.forEach(function (t, i) { pos[t.id] = i + 1; });
  /* a new set of rules: the PU is what the works team's car came out with */
  if (major) ms.forEach(function (m) { var w = mfrWorks(S, m); m.pu = w ? w.car.engine : (1 - MFR.regMix) * m.pu + MFR.regMix * ((S.target ? S.target.engine : 80) + (mfrPower(S, m) - 1) * 6 + (mfrU(S, m.name + 'reg') - 0.5) * 6); });
  var d3 = typeof rd3Now === 'function' && rd3Now(S), ce = d3 ? rd3MfrCeil(S) : MFR.ceil, hi = d3 ? partHi('engine', S) : 99;
  ms.forEach(function (m) { m.pu = Math.min(hi, m.pu + MFR.winterK * mfrPower(S, m) * Math.max(0, ce - m.pu) / 12 * (0.7 + 0.6 * (d3 ? 0.5 : mfrU(S, m.name + 'w')))); });
  /* fees */
  S.teams.forEach(function (t) {
    if (!t.eng || t.eng.works || !t.fin) return; var f = t.fin, fee = Math.min(MFR.fee, Math.max(0, f.fund));
    f.fund -= fee; f.cash -= fee; if (f.bd && f.bd.s === S.season + 1) { f.bd.eng = fee; f.bd.fund = f.fund; }
    var fh = f.hist && f.hist[f.hist.length - 1]; if (fh && fh.s === S.season + 1 && fh.fund != null) fh.fund = f.fund;   /* the balance sheet history shows the fund after the fee */
    t.eng.fee = { s: S.season + 1, a: +fee.toFixed(1) };
  });
  /* commitment */
  ms.forEach(function (m) {
    var w = mfrWorks(S, m), cs = mfrCust(S, m), best = Math.min.apply(null, [w].concat(cs).filter(Boolean).map(function (t) { return pos[t.id] || n; }).concat([n]));
    m.c = clamp(m.c + (best <= 3 ? 0.06 : 0) - (w && pos[w.id] > n - 3 ? 0.06 : 0) - (!w && cs.length <= 1 ? 0.05 : 0) + 0.02 * cs.length - 0.03 + (mfrU(S, m.name + 'c') - 0.5) * 0.1, 0, 1.1);
  });
  /* leaving: announced a season ahead, then the teams find new engines */
  ms.forEach(function (m) {
    if (m.exit === S.season + 1) {
      m.gone = true;
      S.teams.filter(function (t) { return t.eng && t.eng.sup === m.name; }).sort(function (a, b) { return (b.prestige || 5) - (a.prestige || 5); }).forEach(function (t) { var to = mfrBest(S, m.name, t); if (to) mfrMove(S, t, to, false, log); });
      mfrNews(S, null, m.name + ' leave Formula 1', 'Their last power unit has run. ' + S.teams.filter(function (t) { return t.eng && log && log.some(function (x) { return x.eng && x.t === t.id && x.f === m.name; }); }).map(function (t) { return t.short + ' to ' + t.eng.sup; }).join(', ') + '.');
    } else if (!m.exit && m.c < MFR.exitC && mfrList(S).filter(function (x) { return !x.exit; }).length > 3) {
      m.exit = S.season + 2;
      var w = mfrWorks(S, m);
      mfrNews(S, w, m.name + ' to leave at the end of Season ' + (S.season + 1), 'The board has lost patience: one more season, then ' + m.name + ' stop building power units.' + (w ? ' ' + w.name + ' will need a new engine.' : '') + ' Their customers start looking now.');
    }
  });
  /* coming in: a new manufacturer picks a works team for the season after next */
  var live = mfrList(S).filter(function (x) { return !x.gone; });
  live.filter(function (m) { return m.enter === S.season + 1; }).forEach(function (m) {
    var t = S.teams[m.team]; if (!t) { m.gone = true; return; }
    m.pu = (mean0 != null ? mean0 : 80) - MFR.newGap; mfrMove(S, t, m, true, log);
    mfrNews(S, t, m.name + ' arrive with ' + t.name, 'The new power unit runs for the first time. Expect a hard first season while the money flows in.');
  });
  var active = live.filter(function (m) { return !m.exit; }).length, p = active < 4 ? MFR.enterP[0] : active === 4 ? MFR.enterP[1] : 0;
  if (live.length < MFR.maxN && mfrU(S, 'enter') < p) {
    var nm = MFR.pool.filter(function (x) { return !S.mfr.m[x]; })[0];
    var funds = S.teams.map(function (t) { return t.fin ? t.fin.fund || 0 : 0; }).sort(function (a, b) { return a - b; }), med = funds[Math.floor(funds.length / 2)] || 0;
    /* a manufacturer only signs a team that can carry a works deal: no loan and a fund at least the grid median */
    var cand = S.teams.filter(function (t) { return t.eng && !t.eng.works && mfrSound(t, med) && !mfrList(S).some(function (m) { return m.team === t.id && m.enter; }); }).sort(function (a, b) { return (b.prestige || 5) + 3 * mfrU(S, 'cand' + b.id) - (a.prestige || 5) - 3 * mfrU(S, 'cand' + a.id); })[0];
    if (nm && cand) {
      S.mfr.m[nm] = { name: nm, pu: 0, c: 0.85, since: S.season + 2, enter: S.season + 2, team: cand.id, boost: S.season + 4, exit: null };
      mfrNews(S, cand, nm + ' to build Formula 1 engines from Season ' + (S.season + 2), cand.name + ' will be their works team. A big budget, but a new power unit always takes time.');
    }
  }
  /* customers of a weak engine look for a better one */
  var rank = mfrLive(S).filter(function (m) { return !m.exit; }).sort(function (a, b) { return b.pu - a.pu; });
  S.teams.forEach(function (t) {
    if (!t.eng || t.eng.works) return; var cur = S.mfr.m[t.eng.sup], r = rank.indexOf(cur);
    if (r < 2 && cur && !cur.exit) return;
    if (mfrU(S, 'sw' + t.id) < MFR.swP * (t.dev && t.dev.tp && t.dev.tp.amb >= 2 ? 1.3 : 1) || (cur && cur.exit)) {
      var to = rank.filter(function (m) { return rank.indexOf(m) < (r < 0 ? 9 : r) && mfrCust(S, m).length < MFR.maxCust; })[0];
      if (to) mfrMove(S, t, to, false, log);
    }
  });
  mfrSync(S);
  /* keep the league's engine average where it was (as every part is) */
  if (mean0 != null) { var mean1 = S.teams.reduce(function (a, t) { return a + t.car.engine; }, 0) / n, d = mean0 - mean1; mfrLive(S).forEach(function (m) { m.pu += d; }); mfrSync(S); }
}

/* a save that switches to these rules before its first race: the cars take their supplier's engine now, and the season's targets are
   set again on those cars (they were set on the team's own engine, which can be far off: Ridgeline 99 -> Valerio customer 84) */
function engStart(S) {
  if (!S || (S.round || 0) !== 0 || S.mfr || !engOn(S)) return false;
  mfrInit(S); mfrSync(S);
  if (typeof objAssign === 'function') S.drivers.forEach(function (d) { if (d.team >= 0 && d.obj && !d.obj.res) objFor(S, d, S.season); });
  return true;
}
(function () {
  if (typeof newProCareer === 'function') { var n0 = newProCareer; newProCareer = function () { var g = n0.apply(this, arguments); try { if (g && g.mode === 'pro' && !g.eng93) g.eng93 = { from: g.season || 1 }; engStart(g); } catch (e) { } return g; }; }
  if (typeof migrate === 'function') { var m0 = migrate; migrate = function () { var g = m0.apply(this, arguments); try { if (g && g.mode === 'pro' && !g.eng93) g.eng93 = { from: (g.round || 0) === 0 ? (g.season || 1) : (g.season || 1) + 1 }; if (g && g.mode === 'pro') engStart(g); } catch (e) { } return g; }; }
  /* no team develops the engine */
  if (typeof engCustomer === 'function') { var ec0 = engCustomer; engCustomer = function (t) { if (typeof S !== 'undefined' && S.teams && S.teams[t && t.id] === t && engOn(S)) return true; return ec0.apply(this, arguments); }; }
  /* the teams know the engine is not theirs: it drops out of their thinking, so the director never pitches an engine package
     and the weight it had goes to aero, chassis and reliability in proportion to how far behind each is */
  var noEng = function (f0) { return function (S, t) { if (!(engOn(S) && t && t.dev && t.dev.phil)) return f0.apply(this, arguments); var ph = t.dev.phil, e = ph.engine, rd = S.rd; ph.engine = 0; if (rd === 'engine') S.rd = null; try { var k = f0.apply(this, arguments); return k === 'engine' && typeof engAltPart === 'function' ? engAltPart(t, engTops(S)) : k; } finally { ph.engine = e; S.rd = rd; } }; };
  if (typeof pickPart === 'function') pickPart = noEng(pickPart);
  if (typeof leadPickPart === 'function') leadPickPart = noEng(leadPickPart);
  if (typeof A !== 'undefined' && A['rd']) { var rd0 = A['rd']; A['rd'] = function (d) { if (d && d.v === 'engine' && typeof S !== 'undefined' && engOn(S)) { if (typeof toast === 'function') toast('The engine comes from your supplier: the team cannot develop it.'); return; } return rd0.apply(this, arguments); }; }
  /* the R&D pages: the engine is shown as supplied, not as something to pick */
  var supTile = function (h) { try { if (typeof S === 'undefined' || !engOn(S)) return h; var t = S.teams[S.drivers[S.pi].team], sup = t && t.eng ? t.eng.sup : '';
      h = h.replace(/<button class="tg-rd-btn[^"]*" data-act="rd" data-v="engine"[^>]*>([\s\S]*?)<em>[^<]*<\/em><\/button>/, function (m, inner) { return '<div class="tg-rd-btn off" style="cursor:default;opacity:.7">' + inner + '<em>From ' + esc(sup) + '</em></div>'; });
      h = h.replace(/(<b>Engine<\/b><span>[^<]*<\/span><em>)[^<]*(<\/em>)/, function (m, a, b) { return a + (typeof mfrLogoN === 'function' ? mfrLogoN(sup, 13) : '') + 'From ' + esc(sup) + b; });
      return h.replace(/<button class="btn sm[^"]*" data-act="rd" data-v="engine">Engine<\/button>/, ''); } catch (e) { return h; } };
  if (typeof tgWorkshop === 'function') { var tw0 = tgWorkshop; tgWorkshop = function () { return supTile(tw0.apply(this, arguments)); }; }
  if (typeof tKereta === 'function') { var tk0 = tKereta; tKereta = function () { return supTile(tk0.apply(this, arguments)); }; }
  if (typeof engWorks === 'function') { var ew0 = engWorks; engWorks = function (S, sup) { if (engOn(S) && S.mfr && S.mfr.m[sup]) { var m = S.mfr.m[sup]; return mfrWorks(S, m) || { name: sup, short: sup, car: { engine: m.pu }, color: '#888' }; } return ew0.apply(this, arguments); }; }
  if (typeof devInSeason === 'function') { var di0 = devInSeason; devInSeason = function (S) { var r = di0.apply(this, arguments); try { if (engOn(S)) { mfrInit(S); mfrRound(S); } } catch (e) { } return r; }; }
  if (typeof e4Winter === 'function') { var e0 = e4Winter; e4Winter = function (S) { if (!engOn(S, S.season + 1)) return e0.apply(this, arguments); var k = FAC.swP; FAC.swP = 0; try { return e0.apply(this, arguments); } finally { FAC.swP = k; } }; }
  if (typeof devWinter === 'function') {
    var dw0 = devWinter;
    devWinter = function (S, log) {
      var on = engOn(S, S.season + 1); if (on) mfrInit(S);
      var r = dw0.apply(this, arguments);
      try { if (on) { var mean0 = S.teams.reduce(function (a, t) { return a + t.car.engine; }, 0) / S.teams.length; mfrWinter(S, log, mean0); } } catch (e) { if (typeof console !== 'undefined') console.error(e); }
      return r;
    };
  }
  /* the balance sheet: the engine fee is its own line */
  if (typeof finFundLines === 'function') {
    var fl0 = finFundLines;
    finFundLines = function (t) {
      var b = t.fin && t.fin.bd, x = b && b.eng > 0.05 && b.s === S.season ? b.eng : 0;
      if (!x) return fl0.apply(this, arguments);
      t.fin.fund += x; var h; try { h = fl0.apply(this, arguments); } finally { t.fin.fund -= x; }
      return h.replace(/<div class="fb-ln tot"><span>R&amp;D fund<\/span>/, finLine('neg', 'Engine supply', x, (t.eng ? t.eng.sup : '') + ' customer fee') + '<div class="fb-ln tot"><span>R&amp;D fund</span>').replace(/(<div class="fb-ln tot"><span>R&amp;D fund<\/span><b>)[^<]*(<\/b><\/div>)$/, function (m, a, b) { return a + finM(t.fin.fund) + b; });
    };
  }
})();

/* words */
function mfrLine(S, t) {
  if (!engOn(S) || !t || !t.eng || !S.mfr) return '';
  var m = S.mfr.m[t.eng.sup]; if (!m) return '';
  var rk = mfrLive(S).sort(function (a, b) { return b.pu - a.pu; }).indexOf(m) + 1;
  return m.name + ' power unit: #' + rk + ' of ' + mfrLive(S).length + (t.eng.works ? ', works team' : ', customer (2 points down, $' + MFR.fee + 'M a season)') + (m.exit ? '. ' + m.name + ' leave after Season ' + (m.exit - 1) : '') + '.';
}
function mfrPackText(S) {
  if (!engOn(S) || !S.mfr) return [];
  var L = ['Engine rule: power units are built by manufacturers with their own budget; no team develops the engine. Works team runs the PU as it is, a customer 2 points down and pays $' + MFR.fee + 'M a season (at most ' + MFR.maxCust + ' customers). A board that loses commitment announces it leaves after one more season; a new manufacturer may come, and it signs only a works team with no loan and a budget at least the grid median.'];
  mfrList(S).sort(function (a, b) { return (b.pu || 0) - (a.pu || 0); }).forEach(function (m) {
    var w = mfrWorks(S, m), cs = mfrCust(S, m);
    L.push('  ' + m.name + ': PU ' + (m.enter > S.season ? 'in development' : m.pu.toFixed(1)) + ', strength ' + mfrPower(S, m).toFixed(2) + ', board commitment ' + Math.round(m.c * 100) + '%' + (w ? ', works ' + w.short : m.enter > S.season ? ', arriving Season ' + m.enter + ' with ' + (S.teams[m.team] || {}).short : ', no works team') + (cs.length ? ', customers ' + cs.map(function (t) { return t.short; }).join(' ') : '') + (m.exit ? ', LEAVING after Season ' + (m.exit - 1) : ''));
  });
  return L;
}
