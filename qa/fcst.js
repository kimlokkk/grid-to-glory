/* 2.20.0 (2.20.1: new-rules winters): next-season forecast on the offer cards (fcst112.js): only after the last race of an F1 Pro season; the coming winter played on copies;
   the same on a reload; the real winter and the game's dice are untouched; the card shows the range; FCS.off brings back the old note. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage({ viewport: { width: 390, height: 900 } }); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready);
    const r = await pg.evaluate(() => {
      seedRnd(21); S = newProCareer('QA', 'pace', 7, 'f1'); closeModal();
      const race = () => { const ci = S.cal[S.round], R = runRace2(S, ci, qualiGrid2(S, ci), {}); let fl = null; R.cars.forEach(f => { if (!f.dnf && f.best < 900 && (!fl || f.best < fl.best)) fl = f; }); R.fl = { di: fl.di, t: fl.best }; finishRace(S, { ci: R.ci, c: R.c, fl: R.fl, cls: R.cls.map(f => ({ car: { d: f.d, di: f.di, isP: f.isP, grid: f.grid, dnf: f.dnf }, pos: f.pos, dnf: !!f.dnf })) }, 4); };
      const out = {};
      out.mid = fcstRun(S) === null && fcstTeam(S, 0) === null;
      while (S.round < seasonRounds(S)) race(); endSeason(S);
      const snap = JSON.stringify(S), st = _s;
      const f = fcstRun(S); out.ran = !!f && f.n === FCS.n && f.r.every(a => a.length === FCS.n && a.every(x => x >= 1 && x <= S.teams.length));
      out.dice = _s === st;
      const keep = JSON.stringify(f.r); delete S.fcst; fcstRun(S); out.same = JSON.stringify(S.fcst.r) === keep;
      const t = fcstTeam(S, 0); out.team = t && t.lo <= t.mode && t.mode <= t.hi && t.top3 >= 0 && t.top3 <= 1;
      out.cache = fcstRun(S) === S.fcst;
      /* the real winter: the same with or without the forecast */
      const c = JSON.parse(snap), k = S; S = c; _s = st; startNewSeason(c, c.drivers[c.pi].team, 1, null, {}); const a = c.teams.map(x => teamPace(x).toFixed(4)).join(); S = k; _s = st;
      startNewSeason(S, S.drivers[S.pi].team, 1, null, {}); const b = S.teams.map(x => teamPace(x).toFixed(4)).join();
      out.real = a === b && S.round === 0 && fcstRun(S) === null;
      return out;
    });
    ck('no forecast during the season', r.mid, r);
    ck('after the last race the coming winter is played ' + 30 + ' times on copies, every team gets a place', r.ran, r);
    ck('the game\'s dice are untouched and a reload gives the same forecast; it is cached', r.dice && r.same && r.cache, r);
    ck('each team: a range with the most likely place inside it', r.team, r);
    ck('the real winter comes out the same with or without the forecast', r.real, r);
    /* the offer card */
    const ui = await pg.evaluate(() => {
      seedRnd(22); S = newProCareer('QA', 'pace', 7, 'f1'); closeModal(); S.settings.mini = false; S.settings.ask = false;
      const race = () => { const ci = S.cal[S.round], R = runRace2(S, ci, qualiGrid2(S, ci), {}); let fl = null; R.cars.forEach(f => { if (!f.dnf && f.best < 900 && (!fl || f.best < fl.best)) fl = f; }); R.fl = { di: fl.di, t: fl.best }; finishRace(S, { ci: R.ci, c: R.c, fl: R.fl, cls: R.cls.map(f => ({ car: { d: f.d, di: f.di, isP: f.isP, grid: f.grid, dnf: f.dnf }, pos: f.pos, dnf: !!f.dnf })) }, 4); };
      while (S.round < seasonRounds(S)) race(); endSeason(S);
      const id = S.drivers[S.pi].team, h = rgOutlookHTML(id); const k = FCS.off; FCS.off = true; delete S.fcst; const h0 = rgOutlookHTML(id); FCS.off = k;
      /* 2.20.1: a winter with new rules: no 'most likely', the range is called wide and the card says what the new car rests on */
      const reg0 = !/rests on/.test(h) && /Most likely P/.test(h);
      delete S.fcst; S.regYear = S.season + 1; if (S.world && S.world.era) { S.world.era.next = S.season + 1; S.world.era.announced = S.season + 1; }
      const f2 = fcstRun(S), h2 = rgOutlookHTML(id);
      const reg = { reg0, kind: f2 && f2.reg, h2: h2.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(-700) };
      reg.ok = reg0 && f2.reg === 'major' && !/Most likely P/.test(h2) && /New rules: anywhere in this range/.test(h2) && /rests on: technical director \d+/.test(h2) && /the rest is luck/.test(h2);
      return { reg, chip: /NEXT SEASON|Next season/.test(h) && /Most likely P\d/.test(h) && /played 30 times/.test(h), off: !/Most likely P/.test(h0) && /today’s picture/.test(h0) };
    });
    ck('the team outlook on an offer shows next season\'s range and how it was worked out', ui.chip, ui);
    ck('FCS.off brings back today\'s picture only', ui.off, ui);
    ck('new rules next season: the card drops "most likely", calls the range wide and names what the new car rests on', ui.reg.ok, ui.reg);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 600))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
