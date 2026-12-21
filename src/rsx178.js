'use strict';
/* ===== 2.79.1 The research split is for one season (manager, off117 / research106)
   Before: "All in" (or "Next year") on the Research panel stayed set into the next season. The split moves 30 points a race
   towards it, so a new season set to All in reached the 80% write-off at round 3: the whole season written off, no upgrades
   for the 19 races left, without the player having touched anything since the season before.
   Now:
     a new season    All in and Next year go back to Auto (This year and Balanced stay, they never write a season off);
                     a news item says so, and the Research panel says it for that season
     the panel       All in says it is for this season only
     story pack      "The office: upgrades on auto" read a lever the design office no longer shows; it now says what the design
                     office is working on and whose pick it was, and the research split in words */
var RSX = { on: true, reset: ['next', 'all'], name: { auto: 'auto', now: 'this year first', bal: 'balanced', next: 'next year', all: 'all in' } };
function rsxReset(S) {
  if (!RSX.on || typeof offMyTeam !== 'function') return null; var t = offMyTeam(S); if (!t || !S.mgr || !S.mgr.off) return null;
  var o = S.mgr.off, was = o.rs; if (RSX.reset.indexOf(was) < 0) return null;
  o.rs = 'auto'; o.rsReset = { s: S.season, was: was };
  if (typeof pushNews === 'function') pushNews(S, { k: 'garage', kick: 'GARAGE', t: t.id, s: S.season, r: 0, head: t.name + ' start S' + S.season + ' with the research split back on Auto',
    sub: 'Last season\'s ' + (was === 'all' ? 'All in' : 'Next year') + ' was for that season only. Set it again in the Car tab if you want this car written off too.' });
  return was;
}
(function () {
  if (typeof startNewSeason === 'function') { var s0 = startNewSeason; startNewSeason = function (S) { var r = s0.apply(this, arguments); try { if (r !== false) rsxReset(S); } catch (e) { } return r; }; }
  /* the Research panel */
  if (typeof prvNextCard === 'function') { var p0 = prvNextCard; prvNextCard = function (S, t) {
    var h = p0.apply(this, arguments); if (!RSX.on) return h; var o = offState(S);
    h = h.replace('All in writes this year off: no more upgrades this season.', 'All in writes this year off: no more upgrades this season. For this season only: the next one starts back on Auto.');
    if (o.rsReset && o.rsReset.s === S.season && o.rs === 'auto') h = h.replace('</section>', '<p class="mhq-note rsx-note">Back on Auto for S' + S.season + ': last season\'s ' + (o.rsReset.was === 'all' ? 'All in' : 'Next year') + ' was for that season only.</p></section>');
    return h;
  }; }
  /* the story pack */
  if (typeof spManager === 'function') { var m0 = spManager; spManager = function (S) {
    var x = m0.apply(this, arguments); if (!RSX.on) return x;
    try {
      var t = offMyTeam(S), o = S.mgr && S.mgr.off; if (!t || !o) return x;
      var bits = [], st = typeof prtOn === 'function' && prtOn(S) ? prtState(S) : null, r = typeof rshState === 'function' ? rshState(S, t) : null;
      if (st) {
        var des = st.des, part = des && prtPart(des.p);
        bits.push(t.dev.banked ? 'design office shelved for the season' : part ? 'design office on the ' + part.n.toLowerCase() + ' (' + (des.auto ? 'the engineers\' pick' : 'my pick') + ', ' + Math.round(100 * Math.min(1, des.done / Math.max(1e-9, prtNeed(S, des)))) + '% through the wind tunnel)' : 'design office idle');
      } else bits.push('upgrades ' + ({ auto: 'on auto', td: 'follow the director' }[o.part] || 'all on ' + o.part));
      bits.push('research split ' + (RSX.name[o.rs] || o.rs) + (r ? ', ' + Math.round(100 * r.sh) + '% to next year\'s car' + (r.wo ? ', this season written off at round ' + r.wo.r : '') : ''));
      bits.push('winter money ' + (o.inv || 'auto'));
      return x.replace(/^The office: upgrades [^\n]*?· winter money \S+/m, 'The office: ' + bits.join(' · '));
    } catch (e) { return x; }
  }; }
})();
