/* Regulations when the field needs them (2.16.0): spread decides minor/major, 3-season minimum gap, 5-season maximum, one season of notice, the change applies, older saves from the next winter, the lines the player reads. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [];
  try {
    const pg = await browser.newPage({ viewport: { width: 390, height: 844 } });
    pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForTimeout(500);
    const rows = await pg.evaluate(() => {
      const rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
      const field = D => { S.teams.forEach(t => { t.car.aero = t.car.chassis = 80; if (t.eng || true) t.car.engine = 80; }); const t = S.teams[3]; t.car.aero = t.car.chassis = t.car.engine = 80 + D / 0.9; };
      const K = () => (typeof rd3Now === 'function' && rd3Now(S)) ? RD3.regK : 1;   /* 2.54.0: R&D 3 raises both thresholds by RD3.regK, so the scenario spreads scale with it */
      const winter = D0 => { const D = D0 * K(); S.round = seasonRounds(S); field(D); const pt = S.drivers[S.pi].team, rs = rdSpread; endSeason(S); rdSpread = () => D; try { startNewSeason(S, pt, 1, null, {}); } finally { rdSpread = rs; } };   /* 2.44.1: judged after the winter, on the new cars: D is the field the winter leaves */
      seedRnd(5); S = newProCareer('Rd', 'pace', 7, 'f1'); const s0 = S.season;
      ck('a new career decides from its first winter', rdOn(S) && S.rdyn.from === s0 && S.rdyn.last === s0 - 1, S.rdyn);
      ck('no change announced at the start, and the line says how it works', !rdPending(S) && /fastest car gets too far ahead/.test(rdLine(S)) && /A rules era lasts 5 to 6 seasons/.test(rdLine(S)), rdLine(S));
      S.rdyn.maj = s0 - 3;   /* 2.55.0: an era needs RD.majMin (5) seasons before a spread can end it; start this one 3 seasons old */
      field(4); ck('spread is the fastest car minus the field average', Math.abs(rdSpread(S) - 4) < 0.01, rdSpread(S));
      /* a dominant car: major for the season after next */
      winter(11);
      const l1 = S.rdyn.log.slice(-1)[0];
      ck('spread 11 -> major decided for two seasons on', l1.k === 'major' && l1.y === s0 + 2 && l1.why === 'spread', l1);
      ck('judged after the winter, on the new cars', l1.w === 1 && Math.abs(l1.D - 11 * K()) < 0.06 && S.rdyn.start && S.rdyn.start.s === S.season && Math.abs(S.rdyn.start.D - 11 * K()) < 0.06, { l1, st: S.rdyn.start });
      ck('it is announced a full season ahead', rdPending(S) === 'major' && S.news.some(n => n.k === 'regnews' && n.kind === 'major' && n.eff === s0 + 2) && /Major regulation change confirmed for season/.test(rdLine(S)), rdLine(S));
      const cars0 = S.teams.map(t => t.car.aero);
      winter(11);
      const l2 = S.rdyn.log.slice(-1)[0];
      ck('the winter before it: no new decision (too recent)', l2.k === null && l2.why === 'recent', l2);
      ck('the major change comes in', S.regLast && S.regLast.kind === 'major' && S.regLast.season === S.season && S.rdyn.last === S.season && S.rdyn.maj === S.season, S.regLast);
      ck('after it, no change is pending and the old timer has no date in reach', !rdPending(S) && S.regMinor == null && S.world.era.next > S.season + 5, { mn: S.regMinor, nx: S.world.era.next });
      /* within 3 seasons nothing, whatever the spread */
      const sMaj = S.season; winter(12); const l3 = S.rdyn.log.slice(-1)[0];
      ck('a big spread one season after a change waits (minimum gap 3)', l3.k === null && l3.why === 'recent', l3);
      winter(6); const l4 = S.rdyn.log.slice(-1)[0];
      ck('two seasons after: spread 6 -> minor for the season after next', l4.k === 'minor' && l4.y === sMaj + 3, l4);
      ck('the minor change is announced', rdPending(S) === 'minor' && S.news.some(n => n.k === 'regnews' && n.kind === 'minor' && n.eff === sMaj + 3), S.regMinor);
      winter(5); ck('the minor change comes in', S.regLast.kind === 'minor' && S.regLast.season === sMaj + 3 && S.rdyn.maj === sMaj, S.regLast);
      /* a quiet field: nothing until five seasons have passed */
      const sMin = S.season; const ks = []; for (let i = 0; i < 5; i++) { winter(5); ks.push(S.rdyn.log.slice(-1)[0]); }
      const due = ks.find(x => x.k);
      ck('a quiet field: the era ends in its 6th season (2.55.0)', due && due.y === sMaj + RD.majMax && due.why === 'due' && due.k === 'major' && ks.filter(x => x.k).length === 1, ks);
      ck('it came in on time', S.regLast.season === due.y && S.regLast.kind === 'major', { last: S.regLast, s: S.season });
      /* no change ever more than five seasons apart, none within three (from the log) */
      const ys = [s0 + 2, sMaj + 3, ...ks.filter(x => x.k).map(x => x.y)], gaps = ys.slice(1).map((y, i) => y - ys[i]);
      ck('changes 3 to 5 seasons apart', gaps.every(g => g >= 3 && g <= 5), gaps);
      ck('the story pack says what is coming', /regulation/i.test(rgPackText(S)), rgPackText(S).slice(0, 200));
      ck('a new rules story exists for a save that switches', RULES_NEWS.some(x => x.k === 'rdyn') && RULES_NEWS.some(x => x.k === 'brk'));
      /* 2.55.0: era length 5 to 6 seasons */
      const era = (age, sinceLast, D) => { const c = S.season; S.rdyn.maj = c + 2 - age; S.rdyn.last = c + 2 - sinceLast; S.rdyn.next = null; S.regMinor = null; S.regLast = null; S.regYear = S.world.era.next = c + 50; S.world.era.announced = null; winter(D); return S.rdyn.log.slice(-1)[0]; };
      const e1 = era(5, 2, 11); ck('a spread field ends a 5-season era, even two seasons after a minor change', e1.k === 'major' && e1.why === 'spread', e1);
      const e2 = era(4, 4, 11); ck('a 4-season era is too young for new cars: a minor change instead', e2.k === 'minor' && e2.why === 'spread', e2);
      const e3 = era(5, 2, 5); ck('a quiet 5-season era carries on', e3.k === null, e3);
      const e4 = era(6, 1, 3); ck('a 6-season era ends whatever the field', e4.k === 'major' && e4.why === 'due', e4);
      /* older save mid-season: from its next winter, and an announced change stays */
      const o = JSON.parse(JSON.stringify(S)); delete o.rdyn; o.round = 4; const g = migrate(o);
      ck('an older save mid-season decides from its next season', g.rdyn.from === g.season + 1 && !rdOn(g), g.rdyn);
      const sv = S; S = g; g.world.era.announced = null; g.regYear = g.season + 6; g.regMinor = g.season + 1; g.regLast = null;
      const tl = rdLine(g), pk = rgPackText(g), hero = rgHeroHTML(rgWatch(g));
      ck('the switching save is told the old timetable ends and when the new rules start', /old timetable runs until the end of season/.test(tl) && new RegExp('From season ' + (g.season + 1) + ' ').test(tl) && /next minor: season/.test(tl) && !/next major/.test(tl), tl);
      ck('the story pack and the regulations screen no longer say every 5 to 6 seasons', !/every 5 to 6/.test(pk) && /old timetable/.test(pk) && !/every 5 to 6/.test(hero) && /old timetable/.test(hero), pk.slice(0, 300));
      S = sv;
      ck('a save on the new rules: the old line is replaced, not repeated', !/every 5 to 6/.test(rgPackText(S)) && !/every 5 to 6/.test(rgHeroHTML(rgWatch(S))), rgPackText(S).slice(0, 300));
      return rows;
    });
    rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + String(JSON.stringify(r.d)).slice(0, 700))));
    console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
