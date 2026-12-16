'use strict';
/* ===== 2.44.1: regulations judged on the new cars, after the winter =====
   Before: the spread (fastest car minus the field average) was read at the end of the season, before the winter. In-season
   development spreads the field and the winter pulls it back together (the balance chain, research, the new cars), so a field
   that looked broken in November was often close again by round 1, and a major change still followed (player, S17).
   Sim, 6 careers x 10 seasons: spread at season end median 6.9 / p75 8.5 / p90 10.0; the same field after the winter
   median 4.3 / p75 5.3 / p90 6.8, and the two are only loosely linked (11.7 at the end became 4.0 and 5.5).
   Now the decision runs once the whole winter is done (this file is last in the build, so every winter step has run), on the
   cars that will actually race, for the season after (the same target year and the same full season of notice as before).
   Thresholds moved onto the new scale: minor from 5.3 (about p75), major from 6.5 (about p88). The 3-season minimum, the
   5-season maximum and the 8-season major age are unchanged. No random numbers in the decision. ===== */
RD.minor = 5.3; RD.major = 6.5;
/* 2.55.0: a rules era lasts 5 to 6 seasons. Sim, 8 careers x 20 seasons (R&D 3): before, eras ran 3 to 17 seasons (seven of 16 only 3);
   now 5 (7 of 20) or 6 (13 of 20). A major change can come from the 5th season of an era when the field is spread out (even two seasons
   after a minor change), and comes in the 6th whatever the field. A change due from the 5th season is the major one (no minor change a
   season before new cars). */
RD.majMin = 5; RD.majMax = 6; RD.majAge = 6;
function rdWinter(S) {
  if (!S || !S.rdyn || S.playerRetired || !rdOn(S) || S.round !== 0 || S.rdyn.dec2 === S.season) return null;
  var e = S.world.era, N = S.season, Y = N + 1, D = Math.round(rdSpread(S) * 10) / 10, n = S.rdyn.next;
  S.rdyn.dec2 = N; S.rdyn.dec = N; S.rdyn.start = { s: N, D: D };
  /* a change that came in this winter */
  if (S.regLast && S.regLast.season === N) { S.rdyn.last = Math.max(S.rdyn.last || 0, N); if (S.regLast.kind === 'major') S.rdyn.maj = Math.max(S.rdyn.maj || 0, N); }
  /* an older save that already decided for next season under the old rule keeps that decision */
  if (n && n.s === Y) return null;
  var last = S.rdyn.last, lastMaj = S.rdyn.maj, gap = Y - last, kind = null, why = 'quiet';
  var k3 = typeof rd3Now === 'function' && rd3Now(S) ? RD3.regK : 1;   /* R&D 3: the winter no longer squeezes the field, so the spread that calls for new rules is scaled to the new level */
  var age = Y - lastMaj, mMin = RD.majMin || 0, mMax = RD.majMax || 99;   /* 2.55: an era lasts RD.majMin to RD.majMax seasons */
  if (age >= mMax) { kind = 'major'; why = 'due'; }
  else if (RD.majMin && age >= mMin && gap >= 2 && D >= RD.major * k3) { kind = 'major'; why = 'spread'; }   /* an old era can end two seasons after a minor change (2019 aero, 2022 cars) */
  else if (gap >= RD.minGap) {
    if (D >= RD.major * k3 && age >= mMin) { kind = 'major'; why = 'spread'; }
    else if (D >= RD.minor * k3) { kind = 'minor'; why = 'spread'; }
    else if (gap >= RD.maxGap) { kind = age >= RD.majAge ? 'major' : 'minor'; why = 'due'; }
  } else why = 'recent';
  if (kind === 'minor' && RD.majMin && age >= mMin) kind = 'major';   /* no minor change in the last season of an era: the new cars come instead */
  S.rdyn.log = (S.rdyn.log || []).concat([{ s: N, D: D, k: kind, y: kind ? Y : null, why: why, w: 1 }]).slice(-30);
  S.rdyn.next = kind ? { k: kind, s: Y, D: D, why: why } : null;
  if (kind) S.rdyn.last = Y;
  if (kind === 'major') {
    S.rdyn.maj = Y; S.regMinor = null; e.next = Y; if (e.announced != null && e.announced !== Y) e.announced = null;
    if (typeof worldEra === 'function') worldEra(S, N);   /* announces the era for next season (and sets regYear) */
    S.regYear = e.next;
  } else {
    e.next = N + 50; if (e.announced != null && e.announced !== e.next) e.announced = null; S.regYear = e.next;
    S.regMinor = kind === 'minor' ? Y : null;
    if (kind === 'minor' && S.rgMinorAnn !== Y && typeof pushNews === 'function') { S.rgMinorAnn = Y; pushNews(S, { k: 'regnews', rg: 'warn', kind: 'minor', eff: Y, col: '#2f6fbd', s: N, r: 0, head: 'Technical update confirmed for Season ' + Y, sub: 'A minor change. ' + (typeof regWords === 'function' ? regWords(S, 'minor').line : '') }); }
  }
  return S.rdyn.log[S.rdyn.log.length - 1];
}
(function () {
  if (typeof startNewSeason === 'function') { var s0 = startNewSeason; startNewSeason = function (S) { var r = s0.apply(this, arguments); try { rdWinter(S); } catch (e) { } return r; }; }
})();
