/* ===== Owners with an identity (2.52.0) =====
   Before: a takeover picked a name by hash; "a car maker" and "an investment group" got the same money, staff and growth.
   Now the kind of buyer follows the team and the kind changes what the new owners do (real F1: BMW-Sauber, Honda-BAR,
   Renault-Benetton were makers building for years; Midland, Spyker, Genii-Lotus were funds buying cheap and selling on).
     Who buys   a maker likes a team with a name: prestige and past wins pull a maker, an empty bank account pulls a fund.
                P(maker) = OWN.base + OWN.pres x (prestige - 3) + OWN.win (if the team ever won) - OWN.broke (if it has no cash),
                clamped OWN.lo..OWN.hi, decided by a hash of season and team (the same save always gets the same buyer: no
                reloading for a better one). The name is then picked among the free owners of that kind.
     Maker      long term: technical director at least OWN.makerTD, OWN.makerStaff more engineers on top of the takeover's,
                facilities grow OWN.makerFac x faster, the usual money (TKO.money: 20, 16, 12, 8, 4 over five seasons).
     Fund       money first: OWN.fundMoney (26, 18, 10, 4, 0) instead, the usual staff, and little patience: after
                OWN.fundWait seasons, if the team is still in the bottom three in both of the last two, the fund stops paying
                and cuts OWN.fundCut of the engineers (news). Sim 16 careers: with two seasons, 18 of 32 funds quit; now OWN.fundRun 3.
     Resale     a team its investors walked away from is for sale at once (tko147: no 7-of-8 count and no gap, still at most two
                a winter) and a maker is OWN.resale likelier to buy it (Midland -> Spyker -> Force India).
     Outfit     (kind 'race': Haas, Brawn GP) the most common buyer of a small team: little money (OWN.raceMoney 6, 5, 4,
                3, 2), but upgrades OWN.raceGain x better and OWN.raceFail x the failures for as long as it owns the team; never quits.
                A fund now buys mostly broke teams: P(fund) = (1 - P(maker)) x OWN.fundBroke (broke) or OWN.fundElse, never a resale.
   The sale talk news hints at the buyer's kind. The story pack and the team profile name the owner's kind and style.
   OWN.off restores the old owners (kind is a name only). */
var OWN = { v: 1, off: false, base: 0.45, pres: 0.08, win: 0.12, broke: 0.2, lo: 0.15, hi: 0.85,
  makerTD: 76, makerStaff: 0.04, makerFac: 1.3, fundMoney: [0, 4, 10, 18, 26], fundWait: 3, fundRun: 3, fundCut: 0.05, resale: 0.3,
  fundBroke: 0.5, fundElse: 0.08, raceMoney: [2, 3, 4, 5, 6], raceGain: 1.12, raceFail: 0.8 };
function ownMakerP(S, t) {
  var cash = S.teams.map(function (x) { return x.fin ? x.fin.cash : 0; }), i = S.teams.indexOf(t);
  var broke = t.fin && cash.filter(function (v) { return v < cash[i]; }).length < 2;
  var m = typeof teamMeta === 'function' ? teamMeta(t) || t : t, won = (m.wins0 || 0) + (t.wins || 0) + (t.sh || []).reduce(function (a, h) { return a + (h.wins || 0); }, 0) > 0;
  return clamp(OWN.base + OWN.pres * ((t.prestige || 3) - 3) + (won ? OWN.win : 0) - (broke ? OWN.broke : 0) + (t.tko && t.tko.quit ? OWN.resale : 0), OWN.lo, OWN.hi);
}
/* decided once (the sale talk or the sale, whichever comes first) and kept, so the rumour and the buyer agree even when the
   second sale of a winter is made after the new season has started */
function ownKind(S, t) {
  var c = S.tko && (S.tko.kinds = S.tko.kinds || {}), x = c && c[t.id];
  if (x && x.s >= S.season - 1) return x.k;
  var u = typeof hashS === 'function' ? hashS('ownk|' + S.season + '|' + t.id) : 0.5, pm = ownMakerP(S, t);
  var cash = S.teams.map(function (y) { return y.fin ? y.fin.cash : 0; }), i = S.teams.indexOf(t), broke = t.fin && cash.filter(function (v) { return v < cash[i]; }).length < 2;
  var pf = t.tko && t.tko.quit ? 0 : (1 - pm) * (broke ? OWN.fundBroke : OWN.fundElse);   /* a fund buys a broke team; never one a fund just left */
  var k = u < pm ? 'maker' : u < pm + pf ? 'fund' : 'race';
  if (c) c[t.id] = { s: S.season, k: k };
  return k;
}
/* 2.52: racing outfits (Haas, Brawn GP): new owners for the takeover list */
if (typeof TKO_OWNERS !== 'undefined') [
  { n: 'Brandt', sh: 'BRD', c: '#d4482c', k: 'race', on: 'Brandt Engineering' }, { n: 'Moreau', sh: 'MOR', c: '#3a6fd8', k: 'race', on: 'Moreau Precision' },
  { n: 'Lindqvist', sh: 'LIN', c: '#7a8b99', k: 'race', on: 'Lindqvist Motorsport' }, { n: 'Okafor', sh: 'OKA', c: '#1e6b3a', k: 'race', on: 'Okafor Engineering' },
  { n: 'Castellan', sh: 'CAS', c: '#b8862f', k: 'race', on: 'Castellan Precision' }
].forEach(function (o) { if (!TKO_OWNERS.some(function (x) { return x.sh === o.sh; })) TKO_OWNERS.push(o); });
if (typeof tkoOwnerName === 'function') { (function () { var o0 = tkoOwnerName; tkoOwnerName = function (o) { return o && o.on ? o.on : o0.apply(this, arguments); }; })(); }
/* the outfit's knowledge: upgrades come out better and break less, for as long as it owns the team */
if (typeof leadPackage === 'function') { (function () { var l0 = leadPackage; leadPackage = function (S, t) { var r = l0.apply(this, arguments); try { if (!OWN.off && r && t && t.tko && t.tko.kind === 'race' && t.tko.own) { r.q *= OWN.raceGain; r.fail *= OWN.raceFail; } } catch (e) { } return r; }; })(); }
(function () {
  if (typeof tkoPickOwner !== 'function') return;
  var p0 = tkoPickOwner;
  tkoPickOwner = function (S, t) {
    if (OWN.off) return p0.apply(this, arguments);
    try {
      var used = {}; S.teams.forEach(function (x) { used[x.short] = 1; (x.was || []).forEach(function (w) { used[w.short] = 1; }); });
      var free = TKO_OWNERS.filter(function (o) { return !used[o.sh] && !S.teams.some(function (x) { return x.name === tkoName(o); }); });
      if (!free.length) return null;
      var k = ownKind(S, t), pool = free.filter(function (o) { return o.k === k; });
      if (!pool.length) pool = free;
      return pool[Math.floor(hashS('tko|' + S.season + '|' + t.id) * pool.length) % pool.length];
    } catch (e) { return p0.apply(this, arguments); }
  };
})();
/* the kind's effects: on the sale, every winter's money, a fund losing patience */
function ownOnSale(S, t) {
  if (!t || !t.tko || t.tko.own) return;
  t.tko.own = OWN.v;
  if (t.tko.kind === 'maker') {
    try { var p = tkoHire(S, t, 'td', OWN.makerTD); if (p) S.tko.list.forEach(function (e) { if (e.id === t.id && e.s === S.season) e.td = p.name; }); } catch (e) { }
    if (t.dev) t.dev.staff = Math.min(1.24, (t.dev.staff || 1) + OWN.makerStaff);
  }
}
function ownWinter(S) {
  S.teams.forEach(function (t) {
    var k = t.tko; if (!k || !k.own) return;
    /* a fund's money instead of the usual: tkoApply paid TKO.money this winter, put the difference right */
    if ((k.kind === 'fund' || k.kind === 'race') && k.paid === S.season && t.fin && t.fin.owner && t.fin.owner.s === S.season && k.fixed !== S.season) {
      var want = (k.kind === 'fund' ? OWN.fundMoney : OWN.raceMoney)[k.left] || 0, d = want - t.fin.owner.v;   /* k.left was already lowered by tkoApply */
      t.fin.fund += d; t.fin.cash += d; t.fin.owner.v = want; k.fixed = S.season;
    }
    if (k.kind === 'maker' && k.left > 0 && t.fac) t.fac.push = (t.fac.push || 0) * OWN.makerFac;
    /* a fund that sees no result walks away from the budget */
    if (k.kind === 'fund' && !k.quit && S.season - k.s >= OWN.fundWait) {
      var n = S.teams.length, last2 = (t.sh || []).filter(function (h) { return h.s >= S.season - OWN.fundRun && h.s <= S.season - 1 && h.s >= k.s; });
      if (last2.length === OWN.fundRun && last2.every(function (h) { return h.pos >= n - (typeof TK2 !== 'undefined' ? TK2.bot : 3) + 1; })) {
        k.quit = S.season; var lost = k.left; k.left = 0;
        if (t.dev) t.dev.staff = Math.max(0.8, (t.dev.staff || 1) - OWN.fundCut);
        if (typeof pushNews === 'function') pushNews(S, { k: 'garage', kick: 'OWNERS', t: t.id, s: S.season, r: 0, head: k.owner + ' pulls the plug at ' + t.name,
          sub: OWN.fundRun + ' seasons in the bottom three and the investors have had enough: no more owner money' + (lost ? ' (' + lost + ' season' + (lost === 1 ? '' : 's') + ' of it left)' : '') + ', and engineers are let go. The team is for sale.' });
      }
    }
  });
}
(function () {
  if (typeof startNewSeason !== 'function') return;
  var s0 = startNewSeason;
  startNewSeason = function (S) {
    var r = s0.apply(this, arguments);
    try {
      if (!OWN.off && S && S.tko && typeof tkoOn === 'function' && tkoOn(S)) {
        S.teams.forEach(function (t) { if (t.tko && t.tko.s === S.season && !t.tko.own) ownOnSale(S, t); });
        ownWinter(S);
        (S.news || []).forEach(function (x) { if (x && x.kick === 'TAKEOVER' && x.s === S.season && x.sub && !x.own) { var t = S.teams[x.t]; if (t && t.tko) { x.own = 1; if (t.tko.kind === 'race') x.sub = x.sub.replace(', an investment group,', ', a racing engineering outfit,'); x.sub += ' ' + ownStyle(t.tko.kind); } } });
      }
    } catch (e) { }
    return r;
  };
})();
function ownStyle(k) {
  return k === 'maker' ? 'A car maker builds for the long run: a stronger technical department, more engineers and faster factory growth, the money spread over five seasons.'
    : k === 'race' ? 'A racing engineering outfit runs it lean: little money, but people who know cars, so its upgrades come out better and break less, and it stays for the long haul.'
    : 'An investment group wants results fast: big money in the first seasons, but little patience if the team stays at the back.';
}
/* sale talk hints at the buyer; the profile and the story pack name the kind */
(function () {
  if (typeof finishRace === 'function') {
    var f0 = finishRace;
    finishRace = function (S) {
      var r = f0.apply(this, arguments);
      try {
        if (!OWN.off && S && S.news) S.news.forEach(function (x) { if (x && x.kick === 'SALE TALK' && !x.own) { var t = S.teams[x.t]; if (!t) return; x.own = 1; var kk = ownKind(S, t); x.sub += kk === 'maker' ? ' A car maker is said to be interested.' : kk === 'race' ? ' A racing engineering outfit is said to be interested.' : ' An investment group is said to be circling.'; } });
      } catch (e) { }
      return r;
    };
  }
  if (typeof tkoPanelNote === 'function') {
    var n0 = tkoPanelNote;
    tkoPanelNote = function (t) {
      var L = n0.apply(this, arguments);
      try { if (!OWN.off && t.tko && t.tko.own) L.splice(1, 0, ownStyle(t.tko.kind) + (t.tko.quit ? ' The investors stopped paying in S' + t.tko.quit + '.' : '')); } catch (e) { }
      return L;
    };
  }
})();
/* 2.52: every takeover owner gets its own badge (they had initials from a hash) and the five outfits their liveries.
   A team is named by its owner and kind (tkoName: "<n> F1 Team" for a maker, "<n> Racing" otherwise), so both names are mapped. */
(function () {
  if (typeof LOGO_SYM === 'undefined' || typeof TLOGO === 'undefined' || typeof lgS !== 'function') return;
  var S2 = {
    kestrel: function () { return lgF('M5 17C15 15 21 21 24 29C27 21 33 15 43 17C36 21 31 27 30 37L24 33L18 37C17 27 12 21 5 17Z'); },
    orsino: function () { return '<circle cx="24" cy="27" r="11" fill="none" stroke="#fff" stroke-width="4"/>' + lgF('M15 15L17 8L21 12L24 6L27 12L31 8L33 15Z'); },
    arcturus: function () { return lgF('M24 7L27 21L41 24L27 27L24 41L21 27L7 24L21 21Z') + '<path d="M9 36A20 20 0 0 0 39 36" fill="none" stroke="#fff" stroke-width="2" opacity=".7"/>'; },
    tessaro: function () { return lgS('M12 13H36M24 13V37', 4.2) + lgF('M10 31H17V38H10ZM31 31H38V38H31Z', '#fff', '.75'); },
    nordvik: function () { return lgS('M14 36V14L34 36V14', 4) + lgF('M24 4L28 11H20Z'); },
    solenne: function () { var h = '<circle cx="24" cy="24" r="7.5" fill="#fff"/>'; for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4, x1 = 24 + Math.cos(a) * 11, y1 = 24 + Math.sin(a) * 11, x2 = 24 + Math.cos(a) * 17, y2 = 24 + Math.sin(a) * 17; h += lgS('M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + 'L' + x2.toFixed(1) + ' ' + y2.toFixed(1), 3); } return h; },
    vantor: function () { return lgS('M15 13L24 36L33 13', 4.4) + lgS('M6 20H13M5 26H15', 2.2); },
    brandt: function () { return lgS('M18 12V36M18 12H26C29.5 12 31 14 31 17.5S29.5 23 26 23H18M18 23H27C31 23 33 25 33 29.5S31 36 27 36H18', 3.6) + lgS('M9 12V36', 2.2); },
    moreau: function () { return lgS('M11 36V13L24 28L37 13V36', 4) + lgS('M8 41H40', 1.6) + lgS('M14 41V38M24 41V38M34 41V38', 1.4); },
    lindqvist: function () { return lgS('M17 11V36H33', 4.4) + lgF('M29 10L37 10L31 20L36 20L26 32L29 22L24 22Z'); },
    okafor: function () { return '<circle cx="22" cy="24" r="11" fill="none" stroke="#fff" stroke-width="4"/>' + lgS('M31 24H42M37 19L42 24L37 29', 3.2); },
    castellan: function () { return lgF('M12 38V16H17V20H21.5V16H26.5V20H31V16H36V38Z') + '<path d="M21 38V30C21 27.5 27 27.5 27 30V38Z" fill="#00000055"/>'; }
  };
  Object.keys(S2).forEach(function (k) { if (!LOGO_SYM[k]) LOGO_SYM[k] = S2[k]; });
  var shp = { kestrel: 'slant', halvorsen: 'hex', orsino: 'crest', corvane: 'circle', arcturus: 'circle', tessaro: 'rsq', nordvik: 'shield', meridian: 'circle', solenne: 'circle', vantor: 'slant',
    brandt: 'hex', moreau: 'rsq', lindqvist: 'wideshield', okafor: 'circle', castellan: 'shield' };
  Object.keys(shp).forEach(function (k) { var n = k.charAt(0).toUpperCase() + k.slice(1); [n + ' F1 Team', n + ' Racing'].forEach(function (nm) { if (!TLOGO[nm]) TLOGO[nm] = [shp[k], k]; }); });
})();
if (typeof TKO_LIV !== 'undefined') {
  TKO_LIV.BRD = { s: '#1a1a1a', a: '#ffffff', p: 'duo', pod: 's', halo: 's' };
  TKO_LIV.MOR = { s: '#ffffff', a: '#ff6b2c', p: 'pin', pod: 'b', halo: 'a' };
  TKO_LIV.LIN = { s: '#11161c', a: '#e8ff3a', p: 'split', pod: 's', halo: 'a' };
  TKO_LIV.OKA = { s: '#f2e8c9', a: '#0f1330', p: 'hoops', pod: 'b', halo: 's' };
  TKO_LIV.CAS = { s: '#2a1f14', a: '#f4efe6', p: 'ribbon', pod: 's', halo: 'a' };
}
