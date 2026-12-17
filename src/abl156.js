/* ===== Abilities: change the loadout between races (2.60, abl156.js) =====
   Before: the loadout locked for the whole season at the first weekend and opened again only at the season review.
   Now it locks for one weekend only: from the moment the weekend starts (trainingPrepare writes p.mind.locked for this
   round's key) until the race is done. Between races the player can change it; the change becomes the season lock, so
   everything that reads the lock (activeAbilityIds, abilityEffects) uses the new loadout from the next weekend.
   ABL2.off = true puts the old season lock back. */
var ABL2 = { v: 1, off: false };
(function () {
  if (typeof abilityEditable !== 'function' || typeof abilityPriority !== 'function') return;
  function inWeekend(game) {
    var p = progressionPlayer(game), m = p && p.mind;
    return !!(game.live || (m && m.locked && m.locked.key === trainingKey(game)));
  }
  /* open between races of a running season */
  function between(game) {
    if (ABL2.off || game.mode !== 'pro' || game.sit || game.playerRetired || game.live || game.worldAI) return false;
    if (game.round <= 0 || game.round >= seasonRounds(game)) return false;
    var p = progressionPlayer(game); if (!p || !p.abilities) return false;
    return !inWeekend(game);
  }
  var ed0 = abilityEditable;
  abilityEditable = function (game) { return ed0.apply(this, arguments) || between(game); };
  var pr0 = abilityPriority;
  abilityPriority = function (game, id, action) {
    var mid = between(game) && !ed0(game), ok = pr0.apply(this, arguments);
    if (ok && mid) { var p = progressionPlayer(game); p.abilities.locked = { season: game.season, league: leagueOf(game), ids: selectedAbilities(p), neutral: false }; }
    return ok;
  };
  /* wording: the lock is per weekend now */
  function words(h) {
    if (ABL2.off || typeof h !== 'string') return h;
    return h.replace('Locked for this season', 'Locked for this weekend').replace('Loadout locked until the season break', 'Loadout locked until the race is over')
      .replace('Change your selection before the first weekend or during season review.', 'Change your selection between races. It locks when a race weekend starts and opens again after the race.')
      .replace('Change the queue before your first weekend or at season review.', 'Change the queue between races; it locks for the weekend once the weekend starts.');
  }
  if (typeof dgAbilities === 'function') { var dg0 = dgAbilities; dgAbilities = function () { return words(dg0.apply(this, arguments)); }; }
  if (typeof abilitiesHTML === 'function') { var ah0 = abilitiesHTML; abilitiesHTML = function () { return words(ah0.apply(this, arguments)); }; }
})();
