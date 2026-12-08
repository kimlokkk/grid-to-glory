'use strict';
/* ===== New rules in the news (2.15.1) =====
   A career under way switches to each new set of rules at a winter. That season's news opens with one REGULATIONS story per change, so
   the player (and the story pack, which carries the season's news) knows what is new. Once per rule per career; a new career starts
   under all of them and gets none. */
var RULES_NEWS = [
  { k: 'fac3', on: function (S) { return typeof fac3On === 'function' && fac3On(S); }, f: 'fac3', head: 'Facilities now age, and teams pay to keep them',
    sub: 'Wind tunnels, simulators and factories date every winter, the best ones fastest. Building costs $10M a level from the R&D fund, so money spent on facilities is not spent on the car. Elite facilities add 7.5% to every upgrade, Basic ones take 4.5% away.' },
  { k: 'set91', on: function (S) { return typeof setOn === 'function' && setOn(S); }, f: 'set91', head: 'Practice returns: every weekend starts with FP1, FP2 and FP3',
    sub: 'Teams set rear wing, balance and suspension for one ideal setup per car per weekend, locked under parc fermé from qualifying. A perfect setup is worth about 0.13 s a lap. One pit crew per team: a car arriving behind its teammate waits.' },
  { k: 'ql92', on: function (S) { return typeof qlOn === 'function' && qlOn(S); }, f: 'ql92', head: 'Live qualifying and 13 tyre sets a weekend',
    sub: 'The track gets faster through every session. Teams plan their runs: a banker lap and a final run, one run mid-session, or one late run, with the tow and yellow flags in play. 8 soft, 3 medium and 2 hard sets a weekend; softs saved in qualifying start the race new.' },
  { k: 'fac4', on: function (S) { return typeof fac4On === 'function' && fac4On(S); }, f: 'fac4', head: 'Facilities split into wind tunnel, simulator and factory',
    sub: 'The wind tunnel drives aero upgrades, the simulator the drivers\' feedback and the engineers\' setup, the factory chassis and reliability upgrades and how fast a package is built. Each part ages and is built on its own.' },
  { k: 'eng93', on: function (S) { return typeof engOn === 'function' && engOn(S); }, f: 'eng93', head: 'Engine manufacturers take over the power units',
    sub: 'No team develops its own engine any more: the manufacturers build and develop them with their own money. Works teams run them as they are, customers pay $15M a season and run them 2 points down. A manufacturer can leave, and a new one can come in with a financially sound works team.' },
  { k: 'heat95', on: function (S) { return typeof heatOn === 'function' && heatOn(S); }, f: 'heat95', head: 'Engine heat and the car\'s tyre wear come into play',
    sub: 'Pushing the fuel mode heats the power unit, more so in dirty air, on a hot track and with the overtake boost; above 114°C it loses power and is likelier to fail. Tyre life now depends mostly on the car\'s chassis and aero (about ±15%), then on the driver (about ±6%).' },
  { k: 'craft', on: function (S) { return typeof heatOn === 'function' && heatOn(S); }, f: 'heat95', head: 'Racecraft: battery against battery decides the close fights',
    sub: 'An overtake now depends on pace and DRS, then on who is readier: battery against battery, a hot engine, overheated tyres. Teams plan their attacks: sit behind, cool the engine and charge the battery, then go with everything into the overtaking zone. The defender\'s battery fights back.' }
,
  { k: 'brk', on: function (S) { return typeof brkOn === 'function' && brkOn(S); }, f: 'brk', head: 'A summer break at mid-season',
    sub: 'After the halfway race the factories close: the race after the break brings no R&D for anyone. The wind tunnel allowance is set again from the standings then, so the teams behind get more of it for the second half.' },
  { k: 'rdyn', on: function (S) { return typeof rdOn === 'function' && rdOn(S); }, f: 'rdyn', head: 'Rules now change when one car runs away',
    sub: 'No more fixed timetable. At the end of every season the governing body looks at how far the fastest car is ahead of the field: far enough brings a minor change, further a major one, each announced a full season ahead. Never within three seasons of the last change, never more than five without one.' }
];
function ruleNews(S) {
  try {
    if (!S || S.mode !== 'pro' || typeof pushNews !== 'function') return;   /* any round of the season the rule arrives: a save loaded after its first race still hears it */
    S.ruleNews = S.ruleNews || {};
    RULES_NEWS.forEach(function (x) {
      var fl = S[x.f]; if (S.ruleNews[x.k] || !fl || fl.from !== S.season || !x.on(S)) return;
      S.ruleNews[x.k] = S.season;
      pushNews(S, { k: 'world', t: null, s: S.season, r: S.round || 0, head: x.head, sub: x.sub, story: { kick: 'REGULATIONS', kc: 'k-reg', col: '#2f6fbd', team: null, head: x.head, sub: x.sub } });
    });
  } catch (e) { }
}
(function () {
  /* a new career starts under every rule: nothing to announce */
  if (typeof newProCareer === 'function') { var n0 = newProCareer; newProCareer = function () { var g = n0.apply(this, arguments); try { if (g && g.mode === 'pro') { g.ruleNews = {}; RULES_NEWS.forEach(function (x) { g.ruleNews[x.k] = -1; }); } } catch (e) { } return g; }; }
  /* a save that switches: at the winter it rolls over, or on load during that season */
  if (typeof startNewSeason === 'function') { var e0 = startNewSeason; startNewSeason = function (S) { var r = e0.apply(this, arguments); ruleNews(S); return r; }; }
  if (typeof migrate === 'function') { var m0 = migrate; migrate = function () { var g = m0.apply(this, arguments); ruleNews(g); return g; }; }
  /* the engine heat and tyre rule stays in the story pack for the season it arrives; after that the news has said it */
  if (typeof tkoPackText === 'function') { var tp0 = tkoPackText; tkoPackText = function (S) { var t = tp0.apply(this, arguments); try { if (S && S.heat95 && S.season !== S.heat95.from && !S.ruleNewsKeep) t = t.replace(/\n?Engine heat rule: [^\n]*/, ''); } catch (e) { } return t; }; }
})();
