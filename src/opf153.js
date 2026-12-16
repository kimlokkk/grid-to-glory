'use strict';
/* ===== 2.57.0: who the new owners are =====
   The original ten teams have a base, a founding year and a story (data.js); a team bought by one of the takeover owners only said
   "a car maker" or "an investment group". Every owner now has a profile: where it is based, when it was founded, what it does and why
   it came to F1. It is the team's story on the profile and the dossier (lin152 linMeta blurb), a line in the takeover news and in the
   story pack. The factory base stays the bought team's (lin152). All names and companies are fictional. */
var OWN_PROF = {
  /* car makers */
  KES: { hq: 'Coventry, United Kingdom', est: 1938, bio: 'Hand-built grand tourers and luxury sports cars, long run by the Kestrel family.', why: 'It wants F1 to sell its first hybrid road cars to a younger buyer.' },
  HAL: { hq: 'Gothenburg, Sweden', est: 1927, bio: 'Trucks, buses and family cars with a name for safety.', why: 'F1 is the test bench for its electric drivetrains and a way to look less sensible.' },
  ORS: { hq: 'Modena, Italy', est: 1951, bio: 'Small-series supercars and a long history in sportscar racing.', why: 'After forty years away it has come back to F1 for its centenary plan.' },
  TES: { hq: 'Valencia, Spain', est: 1964, bio: 'Motorcycles first, then light sports cars sold across southern Europe.', why: 'It wants a world stage for its engineers and a reason for buyers outside Spain to know the name.' },
  NVK: { hq: 'Oslo, Norway', est: 2009, bio: 'An electric car maker built on its own battery cells, backed by technology investors.', why: 'It bought its way in to prove its energy recovery can beat the old makers.' },
  VTR: { hq: 'Yokohama, Japan', est: 1949, bio: 'Mass-market cars and engines sold in more than a hundred countries.', why: 'It sees F1 as the way to make the brand matter in Europe.' },
  /* investment groups */
  COR: { hq: 'London, United Kingdom', est: 1998, bio: 'A private equity house that buys sports assets it thinks are undervalued.', why: 'It wants results quickly and a higher price when it sells.' },
  ARC: { hq: 'Geneva, Switzerland', est: 2004, bio: 'An investment group with holdings in media, hotels and sport.', why: 'An F1 team gives its other businesses a global shop window.' },
  MER: { hq: 'New York, United States', est: 1987, bio: 'A fund manager with a portfolio of football clubs and arenas.', why: 'It runs the team as a business: the budget follows the commercial income.' },
  SOL: { hq: 'Monaco', est: 2011, bio: 'The family office of a shipping fortune.', why: 'The founder\'s grandson is a racing fan; the family decides each winter how long that lasts.' },
  /* racing outfits */
  BRD: { hq: 'Stuttgart, Germany', est: 1979, bio: 'A sportscar and touring car team with class wins at Le Mans.', why: 'F1 has been its goal since the founder raced in the junior formulas.' },
  MOR: { hq: 'Magny-Cours, France', est: 1985, bio: 'A chassis builder and the most successful team in the junior formulas of the last decade.', why: 'It wants to finish what its F2 champions started and build its own F1 car.' },
  LIN: { hq: 'Karlskoga, Sweden', est: 1992, bio: 'A rally and touring car outfit known for running on a small budget.', why: 'It believes clever engineering can still beat a bigger factory.' },
  OKA: { hq: 'Silverstone, United Kingdom', est: 2003, bio: 'An engineering consultancy that designs aero parts for half the paddock, with its own F2 team.', why: 'It wants its own name on the car its people have been helping others build.' },
  CAS: { hq: 'Varano, Italy', est: 1971, bio: 'Gearboxes and suspension for racing cars, a supplier to most of the grid at some point.', why: 'After fifty years of building parts for others it races its own car.' }
};
function opfOf(t) { return t && OWN_PROF[t.short] && t.tko ? OWN_PROF[t.short] : null; }
/* one line: who they are */
function opfLine(t) { var p = opfOf(t); return p ? t.tko.owner + ' (' + p.hq + ', founded ' + p.est + '): ' + p.bio + ' ' + p.why : ''; }
(function () {
  /* the team's story on the profile and the dossier */
  if (typeof linMeta === 'function') { var m0 = linMeta; linMeta = function (t) {
    var m = m0.apply(this, arguments), p = opfOf(t); if (!p) return m;
    var segs = linSegs(t), cur = segs[segs.length - 1], prev = segs[segs.length - 2], orig = linOrig(t);
    m.blurb = t.tko.owner + ', ' + p.hq + ', founded ' + p.est + '. ' + p.bio + ' ' + p.why + ' It bought ' + prev.name + ' for S' + cur.from + ' and races from its factory' + (m.base ? ' in ' + m.base.split(',')[0] : '') + (orig && orig.founded ? ', opened in ' + orig.founded : '') + '.';
    m.owner = { name: t.tko.owner, hq: p.hq, est: p.est };
    return m;
  }; }
  /* the takeover news says who they are */
  if (typeof tkoApply === 'function') { var a0 = tkoApply; tkoApply = function (S) {
    var n0 = (S.news || []).length, r = a0.apply(this, arguments);
    try { (S.news || []).forEach(function (n) { if (n.kick !== 'TAKEOVER' || n.s !== S.season || n.opf) return; var t = S.teams[n.t], p = opfOf(t); if (!p) return; n.opf = 1; n.sub = (n.sub || '') + ' Who they are: ' + p.hq + ', founded ' + p.est + '. ' + p.bio + ' ' + p.why; }); } catch (e) { }
    return r;
  }; }
  /* the story pack */
  if (typeof sprTeams === 'function') { var s0 = sprTeams; sprTeams = function (G) {
    var r = s0.apply(this, arguments);
    try { var L = (G.teams || []).filter(function (t) { return opfOf(t); }).map(opfLine); if (L.length) r += '\nOwners:\n' + L.join('\n'); } catch (e) { }
    return r;
  }; }
})();
