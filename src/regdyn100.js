'use strict';
/* ===== Regulations when the field needs them (2.16.0) =====
   Before: a major change every 5-6 seasons on a timer, a minor one 2-3 seasons after it, so a minor could land a year from a major.
   Now the governing body looks at the field at the end of each season and decides for the season after next (one full season of
   notice, as before): the spread is the fastest car's pace minus the field's average.
     spread >= 9.5 (about one season in five)  -> major change
     spread >= 8.5 (about two in five)         -> minor change
   No change comes within 3 seasons of the last one, and never more than 5 seasons pass without one: a quiet field then gets a minor
   change, or a major one when the last major is 8 seasons old. Thresholds from 6 careers x 10 seasons (spread at season end: median
   7.8, p75 9.1, p90 10.1). Pro F1 careers; older saves from their next winter. No random numbers. */
var RD_OLD = 'No regulation change announced. Majors every 5 to 6 seasons, minors every 2 to 3, always announced one season ahead.';
var RD = { v: 1, major: 9.5, minor: 8.5, minGap: 3, maxGap: 5, majAge: 8 };
function rdOn(S) { return !!(S && S.mode === 'pro' && S.rdyn && S.season >= S.rdyn.from && S.world && S.world.era && S.teams && S.teams[0] && !S.teams[0].spec && (typeof leagueOf !== 'function' || leagueOf(S) === 'f1')); }
function rdSpread(S) { var p = S.teams.map(function (t) { return teamPace(t); }), m = p.reduce(function (a, b) { return a + b; }, 0) / p.length; return Math.max.apply(null, p) - m; }
/* the change already announced for next season, if any */
function rdPending(S) {
  var e = S.world.era, s = S.season + 1;
  if (e.announced != null && e.announced === e.next && e.next === s) return 'major';
  if (S.regMinor === s && S.rgMinorAnn === s) return 'minor';
  return null;
}
function rdDecide(S) {
  if (!rdOn(S) || S.round < seasonRounds(S) || S.rdyn.dec === S.season) return null;
  var e = S.world.era, Y = S.season + 2, pend = rdPending(S), D = Math.round(rdSpread(S) * 10) / 10;
  var last = pend ? S.season + 1 : S.regLast && S.regLast.season != null ? S.regLast.season : S.rdyn.last;
  var lastMaj = pend === 'major' ? S.season + 1 : S.rdyn.maj;
  var gap = Y - last, kind = null, why = 'quiet';
  if (gap >= RD.minGap) {
    if (D >= RD.major) { kind = 'major'; why = 'spread'; }
    else if (D >= RD.minor) { kind = 'minor'; why = 'spread'; }
    else if (gap >= RD.maxGap) { kind = Y - lastMaj >= RD.majAge ? 'major' : 'minor'; why = 'due'; }
  } else why = 'recent';
  S.rdyn.dec = S.season;
  S.rdyn.log = (S.rdyn.log || []).concat([{ s: S.season, D: D, k: kind, y: kind ? Y : null, why: why }]).slice(-30);
  if (kind === 'major') { e.next = Y; S.regMinor = null; S.rdyn.maj = Y; }
  else {
    /* nothing major this winter: keep the era's date out of reach of the announcement (next winter decides again) */
    if (!(pend === 'major')) { e.next = Y + 1; if (e.announced != null && e.announced !== e.next) e.announced = null; }
    S.regMinor = kind === 'minor' ? Y : pend === 'minor' ? S.season + 1 : null;
  }
  if (kind) S.rdyn.last = Y;
  S.rdyn.next = kind ? { k: kind, s: Y, D: D, why: why } : null;
  return S.rdyn.log[S.rdyn.log.length - 1];
}
/* after the winter: record a change that just came in, and clear the old timer's dates (it set the next major 5-6 seasons out and
   the next minor 2-3 out); only what this system decided stays */
function rdAfter(S) {
  var e = S.world.era, n = S.rdyn.next;
  if (S.regLast && S.regLast.season === S.season) { S.rdyn.last = Math.max(S.rdyn.last || 0, S.season); if (S.regLast.kind === 'major') S.rdyn.maj = Math.max(S.rdyn.maj || 0, S.season); }
  var maj = n && n.k === 'major' && n.s > S.season && e.next === n.s;
  if (!maj) { e.next = S.season + 50; if (e.announced != null && e.announced !== e.next) e.announced = null; }
  S.regYear = e.next;
  S.regMinor = n && n.k === 'minor' && n.s > S.season ? n.s : null;
}
/* an older save that switches next season (the old timer still runs this one) */
function rdSoon(S) { return !!(S && S.mode === 'pro' && S.rdyn && S.season < S.rdyn.from && S.world && S.world.era && S.teams && S.teams[0] && !S.teams[0].spec && (typeof leagueOf !== 'function' || leagueOf(S) === 'f1')); }
/* what the player and the story pack are told */
function rdLine(S) {
  if (rdSoon(S)) {
    var f = S.rdyn.from, old = S.regYear && S.regYear < f + 2 ? 'next major: season ' + S.regYear : '', mn = S.regMinor && S.regMinor < f + 2 ? 'next minor: season ' + S.regMinor : '';
    return 'The old timetable runs until the end of season ' + (f - 1) + (old || mn ? ' (' + [old, mn].filter(Boolean).join(', ') + ')' : '') + ': a change it announces this winter still goes ahead. From season ' + f + ' the rules change when the fastest car gets too far ahead of the field (minor from ' + RD.minor + ' points of car pace over the average, major from ' + RD.major + '), and at least every ' + RD.maxGap + ' seasons. The first decision comes at the end of season ' + f + ', for season ' + (f + 2) + '. Spread now: ' + (Math.round(rdSpread(S) * 10) / 10) + '.';
  }
  if (!rdOn(S)) return null;
  var pend = rdPending(S), n = S.rdyn.next, lastY = S.rdyn.last, due = lastY != null ? lastY + RD.maxGap : null;
  if (pend) return (pend === 'major' ? 'Major' : 'Minor') + ' regulation change confirmed for season ' + (S.season + 1) + '.';
  if (n && n.s > S.season) return (n.k === 'major' ? 'Major' : 'Minor') + ' regulation change confirmed for season ' + n.s + (n.why === 'due' ? (n.k === 'major' && RD.majMax ? ' (a rules era lasts ' + (RD.majMin || RD.majMax) + ' to ' + RD.majMax + ' seasons).' : ' (five seasons since the last one).') : ' (the field is too spread out).');
  return 'No regulation change announced. The rules change when the fastest car gets too far ahead of the field, judged on the new cars after each winter (minor from ' + RD.minor + ' points of car pace over the average, major from ' + RD.major + '), and at least every ' + RD.maxGap + ' seasons' + (due ? ': season ' + due + ' at the latest' : '') + '.' + (RD.majMax && S.rdyn.maj != null ? ' A rules era lasts ' + (RD.majMin || RD.majMax) + ' to ' + RD.majMax + ' seasons: new cars by season ' + (S.rdyn.maj + RD.majMax) + ' at the latest.' : '') + (S.rdyn.start && S.rdyn.start.s === S.season ? ' This season\'s cars started ' + S.rdyn.start.D + ' apart.' : '');
}
function rdInit(S, fresh) {
  if (!S || S.mode !== 'pro' || S.rdyn || !S.world || !S.world.era) return;
  var last = S.regLast && S.regLast.season != null ? S.regLast.season : (fresh ? S.season - 1 : S.season - 2);
  var maj = S.regLast && S.regLast.kind === 'major' ? S.regLast.season : last;
  S.rdyn = { v: RD.v, from: fresh || (S.round || 0) === 0 ? S.season : S.season + 1, last: last, maj: maj, log: [], next: null };
}
(function () {
  if (typeof newProCareer === 'function') { var n0 = newProCareer; newProCareer = function () { var g = n0.apply(this, arguments); try { rdInit(g, true); } catch (e) { } return g; }; }
  if (typeof migrate === 'function') { var m0 = migrate; migrate = function () { var g = m0.apply(this, arguments); try { rdInit(g, false); if (typeof ruleNews === 'function') ruleNews(g); } catch (e) { } return g; }; }
  if (typeof rgPackText === 'function') { var rp0 = rgPackText; rgPackText = function (S) { var t = rp0.apply(this, arguments); try { var l = rdLine(S); if (l && rgWatch(S).state !== 'warn') { var k = t.indexOf(RD_OLD); t = k >= 0 ? t.slice(0, k) + l + t.slice(k + RD_OLD.length) : l + '\n' + t; } } catch (e) { } return t; }; }
  /* the Regulation Watch screen: the quiet panel told the old timetable */
  if (typeof rgHeroHTML === 'function') { var rh0 = rgHeroHTML; rgHeroHTML = function (w) { var h = rh0.apply(this, arguments); try { var l = w && w.state !== 'warn' ? rdLine(S) : null; if (l) h = h.replace(/<p>No change has been announced\.[^<]*<\/p>/, '<p>' + l + '</p>'); } catch (e) { } return h; }; }
  /* the decision itself runs after the whole winter (rdw140.js, 2.44.1) */
})();
