'use strict';
/* ===== 2.63.0: heritage teams, rescued and never renamed =====
   A takeover (tko82, rule tko147, owners own148, profiles opf153) renames the team: new name, short code, colours, logo, and its
   records start again (lin152). Real F1's oldest names never went that way: Fiat bought Ferrari in 1969, Dorilton bought
   Williams in 2020, McLaren changed owners several times, and the name stayed each time. Brennhart (founded 1962) and Scuderia
   Valerio (1949) are this game's heritage teams.
   - A heritage team is taken over by the same rule as any team (bottom three in 7 of 8 seasons with the least money or
     facilities, or investors who walked away) and gets the same new owner, money, staff and director, but keeps its name,
     short code, colours, logo and records. The news calls it a rescue; the profile and story pack name the owner.
   - Its buyer is a car maker or an investment group, never a small racing outfit.
   - Fix: after the player retired to the pit wall, no takeover ever happened (tkoOn said no while S.sit is set, and S.sit carries
     mgr: 1 for the whole manager career). The world now keeps its takeover rule while the player is a principal or waiting for
     a team. A rule-driven takeover of the player's own team keeps the player as principal.
   HER.off restores the old takeover for these teams; the manager fix stays (HER.mgr false turns it off). */
var HER = { v: 1, off: false, mgr: true, names: ['Brennhart Motorsport', 'Scuderia Valerio'] };
function herOf(t) {
  if (HER.off || !t || t.spec || typeof TEAMS === 'undefined') return false;
  var m = TEAMS[t.id]; return !!(m && HER.names.indexOf(m.name) >= 0 && t.name === m.name && !(t.was && t.was.length));
}
function herMgr(S) { return !!(HER.mgr && S && S.sit && S.sit.mgr && typeof mgrOn === 'function' && mgrOn(S)); }
(function () {
  /* the takeover rule runs in the manager career */
  if (typeof tkoOn === 'function') { var o0 = tkoOn; tkoOn = function (S) {
    if (!herMgr(S)) return o0.apply(this, arguments);
    var s = S.sit; S.sit = null; try { return o0.apply(this, arguments); } finally { S.sit = s; }
  }; }
  /* new owners keep the player as principal */
  if (typeof tkoHire === 'function') { var h0 = tkoHire; tkoHire = function (S, t, kind) {
    if (kind === 'tp' && t && t.dev && t.dev.tp && t.dev.tp.me) return null;
    return h0.apply(this, arguments);
  }; }
  /* a heritage team is bought by a car maker or a fund */
  if (typeof ownKind === 'function') { var k0 = ownKind; ownKind = function (S, t) {
    var k = k0.apply(this, arguments);
    if (k === 'race' && herOf(t)) { k = 'maker'; if (S.tko && S.tko.kinds && S.tko.kinds[t.id]) S.tko.kinds[t.id].k = k; }
    return k;
  }; }
  /* an owner that holds a heritage team is not free for another one */
  if (typeof tkoPickOwner === 'function') { var p0 = tkoPickOwner; tkoPickOwner = function (S, t) {
    var add = [];
    (S && S.teams || []).forEach(function (x) { if (x.tko && x.tko.her && x.tko.osh) { var w = { short: x.tko.osh, her: 1 }; x.was = (x.was || []).concat([w]); add.push([x, w]); } });
    try { return p0.apply(this, arguments); }
    finally { add.forEach(function (a) { a[0].was = a[0].was.filter(function (w) { return w !== a[1]; }); if (!a[0].was.length) delete a[0].was; }); }
  }; }
  /* the sale itself: same owner, money and people; name, code, colours and records stay */
  if (typeof tkoApply === 'function') { var a0 = tkoApply; tkoApply = function (S) {
    var pend = S && S.tko && S.tko.pend, t = pend && pend.s === S.season ? S.teams[pend.id] : null, keep = null;
    if (t && herOf(t)) keep = { name: t.name, short: t.short, color: t.color, was: t.was ? t.was.slice() : null, osh: pend.o };
    var n0 = (S.news || []).length, r = a0.apply(this, arguments);
    try {
      if (keep && t.tko && t.tko.s === S.season) {
        var newName = t.name, newSh = t.short;
        t.name = keep.name; t.short = keep.short; t.color = keep.color;
        if (keep.was) t.was = keep.was; else delete t.was;
        t.tko.her = 1; t.tko.osh = keep.osh;
        (S.tko.list || []).forEach(function (e) { if (e.id === t.id && e.s === S.season && e.to === newName) { e.to = t.name; e.sh = t.short; e.her = 1; } });
        (S.news || []).forEach(function (x) {
          if (!x || x.kick !== 'TAKEOVER' || x.t !== t.id || x.s !== S.season || x.her) return;
          x.her = 1;
          x.head = t.name + ' rescued: ' + t.tko.owner + ' buys the team, the name stays';
          x.sub = (x.sub || '').split(newName).join(t.name) + ' A heritage team: the name, colours and records stay.';
        });
      }
      /* tko82's line starts lower case when no director or principal was hired */
      (S.news || []).forEach(function (x) { if (x && x.kick === 'TAKEOVER' && x.s === S.season && x.sub) x.sub = x.sub.replace('. more engineers', '. More engineers'); });
      /* the manager career: no driver contract to talk about */
      if (herMgr(S)) (S.news || []).slice(0, Math.max(0, (S.news || []).length - n0) + 2).forEach(function (x) { if (x && (x.kick === 'TAKEOVER' || x.kick === 'RESCUE') && x.s === S.season && x.sub) x.sub = x.sub.replace(' Your contract stays as it is.', ' Contracts stay.'); });
    } catch (e) { }
    return r;
  }; }
  /* the news label, once the other winter hooks (tko147, own148, opf153 look for kick TAKEOVER) are done with it */
  if (typeof startNewSeason === 'function') { var s0 = startNewSeason; startNewSeason = function (S) {
    var r = s0.apply(this, arguments);
    try { (S && S.news || []).forEach(function (x) { if (x && x.her && x.kick === 'TAKEOVER') x.kick = 'RESCUE'; }); } catch (e) { }
    return r;
  }; }
  /* who the owner is: profiles are kept by the owner's code, a heritage team keeps its own */
  if (typeof opfOf === 'function') { var f0 = opfOf; opfOf = function (t) {
    if (t && t.tko && t.tko.her && t.tko.osh && typeof OWN_PROF !== 'undefined' && OWN_PROF[t.tko.osh]) return OWN_PROF[t.tko.osh];
    return f0.apply(this, arguments);
  }; }
  /* the profile line and the story pack */
  if (typeof tkoPanelNote === 'function') { var n1 = tkoPanelNote; tkoPanelNote = function (t) {
    var L = n1.apply(this, arguments);
    try { if (herOf(t)) L = ['Heritage team: new owners keep the name, colours and records'].concat(L.map(function (x) { return t.tko && t.tko.her ? x.replace(/^Owned by /, 'Rescued by ') : x; })); } catch (e) { }
    return L;
  }; }
  if (typeof tkoPackText === 'function') { var t1 = tkoPackText; tkoPackText = function (S) {
    var x = t1.apply(this, arguments);
    try { if (!HER.off && x && /Takeover rule:/.test(x)) x = x.replace(/(Takeover rule: [^\n]*)/, '$1 Heritage teams (' + HER.names.join(', ') + ') are rescued instead: new owners, the same name, colours and records.'); } catch (e) { }
    return x;
  }; }
  /* the sale talk */
  if (typeof finishRace === 'function') { var r0 = finishRace; finishRace = function (S) {
    var r = r0.apply(this, arguments);
    try { (S && S.news || []).forEach(function (x) { if (x && x.kick === 'SALE TALK' && !x.her && S.teams[x.t] && herOf(S.teams[x.t])) { x.her = 1; x.head = x.head.replace(/is up for sale$/, 'needs new owners').replace(/could be sold this winter$/, 'could need new owners this winter'); x.sub = (x.sub || '') + ' The name is not for sale: whoever buys ' + S.teams[x.t].name + ' keeps it.'; } }); } catch (e) { }
    return r;
  }; }
})();
