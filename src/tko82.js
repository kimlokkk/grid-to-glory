'use strict';
/* ===== Takeovers: a team stuck at the back gets new owners and a new name (2.10.0) =====
   Before: a team could sit in the bottom two for ten or twenty seasons (simulation: Ridgeline 20 seasons in one career).
   Now, by rule (no dice), at the end of a season:
     a team in the bottom two of the constructors for TKO.run seasons in a row, with the least money or the weakest
     facilities (bottom TKO.low), from season TKO.from, at most one takeover every TKO.gap seasons in the whole grid,
     any team, the player's included
   The new owners (a car maker or an investment group) rename the team, raise its prestige by TKO.pres, bring in a director
   and principal of at least TKO.td / TKO.tp when the old ones are weaker, more engineers (+TKO.staff), and money for
   TKO.years seasons (TKO.money, added to the R&D fund) with faster facility growth (TKO.fac). Car pace is never touched:
   it comes from the upgrades. Contracts stay. Simulated over 24 careers x 20 seasons: about one takeover a career; the team
   is about P6-P7 three seasons later against P8-P9 without one, a podium team sometimes, a champion rarely.
   The old name stays in the history (each team keeps a list of former names). */
var TKO = { off: false, v: 1, from: 8, gap: 10, run: 6, bot: 2, low: 3, years: 5, pres: 1, td: 72, tp: 70, staff: 0.08,
  money: [4, 8, 12, 16, 20], fac: [0.5, 0.8, 1.0, 1.2, 1.5] };   /* by seasons left: the first season gets the last value */
var TKO_OWNERS = [
  { n: 'Kestrel', sh: 'KES', c: '#c9a646', k: 'maker' }, { n: 'Halvorsen', sh: 'HAL', c: '#2f7fa8', k: 'maker' },
  { n: 'Orsino', sh: 'ORS', c: '#9b1d42', k: 'maker' }, { n: 'Corvane', sh: 'COR', c: '#5f7480', k: 'fund' },
  { n: 'Arcturus', sh: 'ARC', c: '#6a4bc4', k: 'fund' }, { n: 'Tessaro', sh: 'TES', c: '#e0672b', k: 'maker' },
  { n: 'Nordvik', sh: 'NVK', c: '#1f9a7a', k: 'maker' }, { n: 'Meridian', sh: 'MER', c: '#c2304a', k: 'fund' },
  { n: 'Solenne', sh: 'SOL', c: '#e8b830', k: 'fund' }, { n: 'Vantor', sh: 'VTR', c: '#2456a6', k: 'maker' }
];
function tkoOn(S) {
  return !TKO.off && !!(S && S.mode === 'pro' && S.tko && S.tko.v >= 1 && S.teams && S.teams[0] && !S.teams[0].spec && !S.sit && !S.worldAI && (typeof leagueOf !== 'function' || leagueOf(S) === 'f1'));
}
function tkoMigrate(S) { if (!S || S.mode !== 'pro' || S.tko) return; S.tko = { v: TKO.v, from: (S.round || 0) === 0 ? (S.season || 1) : (S.season || 1) + 1, last: -99, list: [] }; }
/* a team by its short code, now or in the past (history records keep the old code) */
function tkoTeamBy(S, sh) {
  if (!S || !S.teams || !sh) return null;
  for (var i = 0; i < S.teams.length; i++) { var t = S.teams[i]; if (t.short === sh || (t.was || []).some(function (w) { return w.short === sh; })) return t; }
  return null;
}
function tkoName(o) { return o.n + (o.k === 'maker' ? ' F1 Team' : ' Racing'); }
function tkoOwnerName(o) { return o.n + (o.k === 'maker' ? ' Automotive' : ' Group'); }
/* the team that qualifies this winter, or null */
function tkoCandidate(S) {
  if (!tkoOn(S) || S.season < TKO.from || S.season < S.tko.from || S.season - (S.tko.last || -99) < TKO.gap) return null;   /* the season that just ended was played under the rule */
  var n = S.teams.length, cash = S.teams.map(function (t) { return t.fin ? t.fin.cash : 0; }), fac = S.teams.map(function (t) { return t.fac ? t.fac.lvl : 3; });
  var low = function (a, i) { return a.filter(function (v) { return v < a[i]; }).length < TKO.low; };
  var c = S.teams.map(function (t, i) {
    var since = t.tko ? t.tko.s : 0, ok = true, last = null;
    for (var s = S.season - TKO.run + 1; s <= S.season; s++) {
      var r = (t.sh || []).filter(function (x) { return x.s === s; })[0];
      if (!r || s < since || r.pos < n - TKO.bot + 1) { ok = false; break; }
      last = r.pos;
    }
    return ok && (low(cash, i) || low(fac, i)) ? { t: t, pos: last } : null;
  }).filter(Boolean);
  if (!c.length) return null;
  c.sort(function (a, b) { return b.pos - a.pos; });
  return c[0].t;
}
function tkoPickOwner(S, t) {
  var used = {}; S.teams.forEach(function (x) { used[x.short] = 1; (x.was || []).forEach(function (w) { used[w.short] = 1; }); });
  var free = TKO_OWNERS.filter(function (o) { return !used[o.sh] && !S.teams.some(function (x) { return x.name === tkoName(o); }); });
  if (!free.length) return null;
  return free[Math.floor((typeof hashS === 'function' ? hashS('tko|' + S.season + '|' + t.id) : rnd()) * free.length) % free.length];
}
/* a director / principal at least min: the best free one in the staff pool, or a new one headhunted */
function tkoHire(S, t, kind, min) {
  var cur = kind === 'td' ? t.dev.td : (t.dev.tp && t.dev.tp.skill);
  if (cur != null && typeof leadRating === 'function' && leadRating(kind, cur) >= min) return null;
  var lead = typeof leadOn === 'function' && leadOn(S);
  if (!lead || typeof leadPool !== 'function') {   /* older rules: the team's quality only */
    if (kind === 'td') t.dev.td = Math.max(t.dev.td || 1, leadMul('td', min)); else if (t.dev.tp) t.dev.tp.skill = Math.max(t.dev.tp.skill || 1, leadMul('tp', min));
    return null;
  }
  var pool = leadPool(S), L = pool[kind] || [], best = null;
  L.forEach(function (p) { if (p.status === 'free' && leadRating(kind, p.skill) >= min && (!best || p.skill > best.skill)) best = p; });
  var p = best;
  if (p) pool[kind] = L.filter(function (x) { return x !== p; });
  else { p = leadNewPerson(S, kind, {}, true); p.skill = leadMul(kind, min + Math.floor((typeof hashS === 'function' ? hashS('tko' + kind + S.season + t.id) : rnd()) * 10)); }
  var old = kind === 'td' ? t.dev.tdp : t.dev.tp;
  if (old && old.name && old !== p) { try { leadPerson(S, old, kind, t); leadRelease(S, old, S.season, true); (pool[kind] = pool[kind] || []).push(old); } catch (e) { } }
  p.con = typeof staffCon === 'function' ? staffCon(S, p.skill, false) : { len: 4, pay: 6 }; p.con.end = S.season + (p.con.len || 4) - 1;
  if (kind === 'td') { t.dev.tdp = p; t.dev.td = clamp(p.skill, LEAD.rng.td[0], LEAD.rng.td[1]); } else t.dev.tp = p;
  if (typeof leadHire === 'function') leadHire(S, p, t, S.season, kind);
  return p;
}
/* the new season: rename, people, prestige; then the owner's money every season while it lasts */
function tkoApply(S) {
  var pend = S.tko.pend;
  if (pend && pend.s === S.season) {
    var t = S.teams[pend.id], o = TKO_OWNERS.filter(function (x) { return x.sh === pend.o; })[0];
    if (t && o) {
      var mine = S.drivers[S.pi] && S.drivers[S.pi].team === t.id, was = { name: t.name, short: t.short, color: t.color, until: S.season - 1 };
      t.was = (t.was || []).concat([was]); t.name = tkoName(o); t.short = o.sh; t.color = o.c;
      t.tko = { s: S.season, owner: tkoOwnerName(o), kind: o.k, left: TKO.years, paid: null };
      t.prestige = Math.min(typeof PRES !== 'undefined' ? PRES.hi : 10, (t.prestige || 5) + TKO.pres);
      var td = null, tp = null; try { td = tkoHire(S, t, 'td', TKO.td); tp = tkoHire(S, t, 'tp', TKO.tp); } catch (e) { }
      if (t.dev) t.dev.staff = Math.min(1.2, (t.dev.staff || 1) + TKO.staff);
      S.tko.list.push({ s: S.season, id: t.id, from: was.name, fromSh: was.short, to: t.name, sh: t.short, owner: t.tko.owner, kind: o.k, td: td ? td.name : null, tp: tp ? tp.name : null });
      if (typeof pushNews === 'function') pushNews(S, { k: 'garage', kick: 'TAKEOVER', t: t.id, s: S.season, r: 0, head: was.name + ' sold: it races as ' + t.name,
        sub: t.tko.owner + (o.k === 'maker' ? ', a car maker,' : ', an investment group,') + ' buys the team after ' + TKO.run + ' seasons in the bottom two. ' + [td ? 'New technical director ' + td.name : '', tp ? 'new team principal ' + tp.name : ''].filter(Boolean).join(', ') + (td || tp ? '; ' : '') + 'more engineers and money for the next ' + TKO.years + ' seasons.' + (mine ? ' Your contract stays as it is.' : ' Contracts stay.') });
    }
    S.tko.pend = null;
  }
  S.teams.forEach(function (t) {
    var k = t.tko; if (!k || !(k.left > 0) || k.paid === S.season || !t.fin) return;
    var add = TKO.money[k.left - 1] || 0; t.fin.fund += add; t.fin.cash += add; t.fin.owner = { s: S.season, v: add };
    k.paid = S.season; k.left--;
    if (k.left > 0 && t.fac) t.fac.push = Math.max(t.fac.push || 0, TKO.fac[k.left - 1]);   /* faster facility growth next winter */
  });
}
(function () {
  if (typeof startNewSeason === 'function') {
    var s0 = startNewSeason;
    startNewSeason = function (S) {
      try {
        tkoMigrate(S);
        if (tkoOn(S) && S.tko.chk !== S.season) {
          S.tko.chk = S.season;
          var t = tkoCandidate(S), o = t ? tkoPickOwner(S, t) : null;
          if (t && o) { S.tko.last = S.season; S.tko.pend = { id: t.id, o: o.sh, s: S.season + 1 }; if (t.fac) t.fac.push = Math.max(t.fac.push || 0, TKO.fac[TKO.years - 1]); }
        }
      } catch (e) { }
      var r = s0.apply(this, arguments);
      try { if (S && S.tko && tkoOn(S)) tkoApply(S); } catch (e) { }
      return r;
    };
  }
  if (typeof migrate === 'function') { var m0 = migrate; migrate = function () { var g = m0.apply(this, arguments); try { tkoMigrate(g); } catch (e) { } return g; }; }
  if (typeof newProCareer === 'function') { var n0 = newProCareer; newProCareer = function () { var g = n0.apply(this, arguments); try { tkoMigrate(g); } catch (e) { } return g; }; }
})();

/* ===== Facilities you can see change (2.10.0): news, a trend and the story pack =====
   A step up or down is reported. Since 2.12.0 (fac90.js) facilities age and teams pay to build; the words follow. */
(function () {
  if (typeof e4Winter !== 'function') return;
  var e0 = e4Winter;
  e4Winter = function (S, log) {
    var before = S && S.teams ? S.teams.map(function (t) { return t.fac ? t.fac.lvl : null; }) : [];
    var r = e0.apply(this, arguments);
    try {
      if (!S || S.mode !== 'pro' || !S.teams || S.teams[0].spec) return r;
      var ch = [];
      S.teams.forEach(function (t, i) {
        if (!t.fac || before[i] == null) return;
        t.fac.prev = { s: S.season + 1, lvl: +before[i].toFixed(2) };
        var a = Math.round(before[i]), b = Math.round(t.fac.lvl); if (a !== b) ch.push({ t: t, up: b > a, d: Math.abs(t.fac.lvl - before[i]) });
      });
      var mine = S.drivers[S.pi] ? S.drivers[S.pi].team : -1;
      ch.sort(function (x, y) { return y.d - x.d; }).filter(function (x, i) { return i < 2 || x.t.id === mine; }).forEach(function (x) {
        if (x.t.id === mine) return;   /* the player's own team is already reported in the winter summary */
        if (typeof pushNews !== 'function') return;
        var nm = facName(x.t), rd = Math.round((facMul(x.t) - 1) * 100), v2 = typeof fac3On === 'function' && fac3On(S) && x.t.fac.inv, spent = v2 ? Math.round(x.t.fac.inv.spend) : 0;
        pushNews(S, x.up ? { k: 'garage', kick: 'FACTORY', t: x.t.id, s: S.season + 1, r: 0, head: x.t.name + ' upgrade to ' + nm + ' facilities', sub: (v2 ? 'A new wind tunnel and simulator' + (spent > 0 ? ', $' + spent + 'M from the R&D fund' : '') + '. ' : 'A new wind tunnel and simulator, paid by a bigger budget. ') + 'Every upgrade now gains ' + (rd >= 0 ? '+' : '−') + Math.abs(rd) + '% on the R&D scale.' }
          : { k: 'garage', kick: 'FACTORY', t: x.t.id, s: S.season + 1, r: 0, head: x.t.name + '\'s facilities fall behind', sub: (v2 ? (x.t.fac.inv.major ? 'Old tools for new rules, and too little money to replace them: down to ' : 'The tools age faster than the team invests: down to ') : 'Less money, older tools: down to ') + '' + nm + ' (' + (rd >= 0 ? '+' : '−') + Math.abs(rd) + '% on every upgrade).' });
      });
    } catch (e) { }
    return r;
  };
})();
function facTrend(t) {
  if (!t.fac || !t.fac.prev) return '';
  var d = t.fac.lvl - t.fac.prev.lvl; return Math.abs(d) < 0.05 ? 'steady' : d > 0 ? 'rising' : 'ageing';
}
/* profile: former names, owner, facility trend */
function tkoPanelNote(t) {
  var L = [];
  if (t.tko) L.push('Owned by ' + t.tko.owner + ' since S' + t.tko.s + (t.tko.left > 0 ? ' (owner money for ' + t.tko.left + ' more season' + (t.tko.left === 1 ? '' : 's') + ')' : ''));
  (t.was || []).slice().reverse().forEach(function (w) { L.push('Formerly ' + w.name + ' (' + w.short + ', to S' + w.until + ')'); });
  var tr = facTrend(t), iv = tr && typeof fac3On === 'function' && fac3On(S) && t.fac.inv && t.fac.inv.s === S.season ? t.fac.inv : null;
  if (tr) L.push('Facilities ' + tr + ' (' + t.fac.prev.lvl.toFixed(1) + ' → ' + t.fac.lvl.toFixed(1) + ' this winter' + (iv ? ': ageing −' + iv.dep.toFixed(2) + (iv.major ? ' with the new rules' : '') + (iv.spend >= 0.5 ? ', $' + Math.round(iv.spend) + 'M invested' : ', nothing invested') + (iv.push ? ', the board pushed' : '') : '') + ')');
  return L;
}
(function () {
  if (typeof facPanelHTML !== 'function') return;
  var f0 = facPanelHTML;
  facPanelHTML = function (t) {
    var h = f0.apply(this, arguments);
    try { var L = tkoPanelNote(t); if (h && L.length) h += '<p class="pd-note tko-note">' + L.map(esc).join('<br>') + '</p>'; } catch (e) { }
    return h;
  };
})();
/* story pack */
function tkoPackText(S) {
  if (!S || !S.teams || S.mode !== 'pro') return '';
  var L = [];
  S.teams.forEach(function (t) { var n = tkoPanelNote(t); if (n.length) L.push('- ' + t.name + ' (' + t.short + '): ' + n.join('; ')); });
  if (S.tko && tkoOn(S)) L.push('Takeover rule: a team in the bottom two for ' + TKO.run + ' seasons in a row with the least money or facilities gets new owners (from S' + TKO.from + ', at most one every ' + TKO.gap + ' seasons' + (S.tko.last > 0 ? '; last in S' + (S.tko.last + 1) : '') + ').');
  if (typeof mfrPackText === 'function') mfrPackText(S).forEach(function (x) { L.push(x); });
  if (typeof fac3On === 'function' && fac3On(S) && !(typeof ST !== 'undefined' && ST.compact)) L.push('Facility rule: every winter facilities age by 0.05 + 0.05 x level (0.3 more before major new rules); a level costs $' + FAC3.cost + 'M from the R&D fund; each team builds towards the level its prestige calls for (higher with an aggressive principal), at most ' + Math.round(FAC3.maxShare * 100) + '% of its fund; R&D effect ' + Math.round((FAC3.mul0 + FAC3.mulK - 1) * 100) + '% (level 1) to +' + Math.round((FAC3.mul0 + 5 * FAC3.mulK - 1) * 100) + '% (level 5).' + (typeof fac4On === 'function' && fac4On(S) ? ' Three parts, each ageing and built on its own ($' + FAC3.partCost + 'M a level, the part furthest behind its target first; an aero team aims its wind tunnel higher, a chassis team its factory): wind tunnel for aero upgrades, simulator for practice feedback, the engineers\' setup and the player\'s XP, factory for chassis, reliability and engine upgrades and build speed (+' + Math.round(FAC3.build * 100) + '% a level above 3).' : ''));
  return L.join('\n');
}
(function () {
  if (typeof storyPackText !== 'function') return;
  var t0 = storyPackText;
  storyPackText = function (scope) {
    var t = t0.apply(this, arguments), x = '';
    try { x = tkoPackText(S); } catch (e) { x = ''; }
    if (!x) return t;
    var at = t.indexOf('## RIVALS'); if (at < 0) at = t.indexOf('## OFF THE GRID'); if (at < 0) at = t.indexOf(scope === 'review' ? '## HEADLINES' : '## NEWS');
    var sec = '## OWNERS AND FACTORIES\n' + x + '\n\n';
    return at >= 0 ? t.slice(0, at) + sec + t.slice(at) : t + '\n' + sec;
  };
})();
