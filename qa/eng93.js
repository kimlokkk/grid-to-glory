/* Engine manufacturers (2.14.0): PU per manufacturer, customers 2 down and paying, no team develops the engine, exits and entries */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [];
  try {
    const pg = await browser.newPage({ viewport: { width: 390, height: 844 } });
    pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready);
    const rows = await pg.evaluate(() => {
      const rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
      const race = () => { const ci = S.cal[S.round], R = runRace2(S, ci, qualiGrid2(S, ci), {}); let fl = null; R.cars.forEach(f => { if (!f.dnf && f.best < 900 && (!fl || f.best < fl.best)) fl = f; }); R.fl = { di: fl.di, t: fl.best }; finishRace(S, { ci: R.ci, c: R.c, fl: R.fl, cls: R.cls.map(f => ({ car: { d: f.d, di: f.di, isP: f.isP, grid: f.grid, dnf: f.dnf }, pos: f.pos, dnf: !!f.dnf })) }, 4); };
      seedRnd(5); S = newProCareer('Eng', 'pace', 7, 'f1'); facInit(S);
      if (A['onb-style']) A['onb-style']({ v: 'casual' }); if (typeof closeModal === 'function') closeModal();
      ck('a new career has manufacturers', engOn(S) && S.eng93.from === S.season);
      const old = JSON.parse(JSON.stringify(S)); delete old.eng93; old.round = 2; const g = migrate(old);
      ck('a career under way gets them next season', g.eng93.from === g.season + 1);
      race(); race();
      ck('after a race every manufacturer exists', !!S.mfr && mfrList(S).length === 4);
      ck('works team runs the PU, customers 2 points down', S.teams.every(t => { const m = S.mfr.m[t.eng.sup]; return Math.abs(t.car.engine - (m.pu - (t.eng.works ? 0 : 2))) < 1e-6 || t.car.engine === 99 || t.car.engine === 45; }), S.teams.map(t => [t.short, t.eng.sup, t.eng.works, +t.car.engine.toFixed(1)]));
      const w = S.teams.find(t => t.eng.works); let eng = 0; for (let i = 0; i < 200; i++) if (pickPart(S, w, engTops(S)) === 'engine') eng++;
      ck('no team develops the engine, works teams included', eng === 0);
      while (S.round < seasonRounds(S)) race();
      const fund0 = S.teams.map(t => t.fin.fund), pt = S.drivers[S.pi].team; endSeason(S); startNewSeason(S, pt, 1, null, {});
      const cust = S.teams.filter(t => !t.eng.works);
      ck('customers paid the fee, works teams did not', cust.every(t => t.fin.bd && t.fin.bd.eng > 0) && S.teams.filter(t => t.eng.works).every(t => !(t.fin.bd && t.fin.bd.eng > 0)), S.teams.map(t => [t.short, t.eng.works, t.fin.bd && t.fin.bd.eng]));
      ck('the balance sheet shows the engine fee', /Engine supply/.test(finFundLines(cust[0])));
      ck('no manufacturer has more than 3 customers', mfrLive(S).every(m => mfrCust(S, m).length <= 3));
      /* a board loses patience */
      const weak = mfrLive(S).find(m => mfrWorks(S, m)); weak.c = 0;
      while (S.round < seasonRounds(S)) race(); endSeason(S); startNewSeason(S, pt, 1, null, {});
      ck('it announces it leaves after one more season', weak.exit === S.season + 1 && !weak.gone && (S.news || []).some(n => n.story && /to leave at the end of Season/.test(n.story.head)), { exit: weak.exit, s: S.season });
      while (S.round < seasonRounds(S)) race(); endSeason(S); startNewSeason(S, pt, 1, null, {});
      ck('then it is gone and its teams have new engines', weak.gone && S.teams.every(t => S.mfr.m[t.eng.sup] && !S.mfr.m[t.eng.sup].gone), S.teams.map(t => t.eng.sup));
      /* a new one arrives */
      MFR.enterP = [1, 1]; let k = 0; while (!mfrList(S).some(m => m.enter > S.season) && k++ < 3) { while (S.round < seasonRounds(S)) race(); endSeason(S); startNewSeason(S, pt, 1, null, {}); }
      MFR.enterP = [0.5, 0.08];
      const nw = mfrList(S).find(m => m.enter > S.season);
      ck('a new manufacturer announces its works team', !!nw && S.teams[nw.team] && !S.teams[nw.team].eng.works, nw);
      if (nw) { while (S.season < nw.enter) { while (S.round < seasonRounds(S)) race(); endSeason(S); startNewSeason(S, pt, 1, null, {}); }
        const t = S.teams[nw.team]; ck('and arrives with it, behind the field', t.eng.sup === nw.name && t.eng.works && nw.pu < S.teams.reduce((a, x) => a + x.car.engine, 0) / S.teams.length, [t.eng, nw.pu]); }
      ck('the story pack explains the engines', /Engine rule: power units are built by manufacturers/.test(storyPackText('season')));
      const me = S.teams[pt]; ck('the team panel names the PU ranking', /power unit: #\d of \d/.test(mfrLine(S, me)), mfrLine(S, me));
      /* the teams know the engine is not theirs */
      { const tops = engTops(S), seen = {}; S.teams.forEach(t => { for (let i = 0; i < 60; i++) seen[pickPart(S, t, tops)] = 1; });
        if (rd3Now(S)) S.teams.forEach(t => { const c = Object.assign({}, t.car); ['aero', 'chassis', 'engine'].forEach(k => { t.car[k] = tops[k] - 25; seen[pickPart(S, t, tops)] = 1; t.car[k] = c[k]; }); });   /* 2.54.0 R&D 3: the choice has no dice, so make each part the weak one in turn */ ck("no team ever picks the engine for its R&D", !seen.engine && seen.aero && seen.chassis, Object.keys(seen));
        const me = S.teams[S.drivers[S.pi].team]; ck("the R&D page shows the engine as supplied, not as a choice", !/data-v="engine"/.test(tgWorkshop(me)) && /From [A-Z]/.test(tgWorkshop(me)) && !/data-v="engine"/.test(tKereta())); }
      /* a save switching before its first race: targets follow the supplier engine (2.15.3) */
      { seedRnd(7); let g = newProCareer('T', 'pace', 9, 'f1'); const p = g.drivers[g.pi], t = g.teams[p.team];
        const o = JSON.parse(JSON.stringify(g)); delete o.eng93; delete o.mfr; o.round = 0; const ot = o.teams[p.team]; ot.car.engine = 99; ot.eng = { sup: Object.keys(g.mfr.m).find(k => !(g.teams.some(x => x.eng && x.eng.sup === k && x.id === t.id && x.eng.works))), works: false, since: 1 };
        const op = o.drivers[o.pi]; op.obj.tgt = 1;
        const n = migrate(o), np = n.drivers[n.pi], exp = clamp(Math.round(evaluationExpected(n, n.cal[0], np).expected + OBJ.slack + (np.obj.role === 'young' ? OBJ.young : 0)), 1, 19);
        ck('round-0 switch: car takes the supplier engine and the target is set again on it', n.teams[np.team].car.engine < 99 && (np.obj.ty !== 'pos' || np.obj.tgt === exp), { eng: n.teams[np.team].car.engine, tgt: np.obj.tgt, exp });
        const o2 = JSON.parse(JSON.stringify(g)); delete o2.eng93; delete o2.mfr; o2.round = 3; o2.drivers[o2.pi].obj.tgt = 1; const n2 = migrate(o2);
        ck('a save mid-season keeps its target (rules start next season)', n2.drivers[n2.pi].obj.tgt === 1 && !n2.mfr, n2.drivers[n2.pi].obj.tgt); }
      return rows;
    });
    rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + String(JSON.stringify(r.d)).slice(0, 700))));
    console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
