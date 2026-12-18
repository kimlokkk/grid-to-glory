/* Reliability: power unit + the team's own car (2.62, rel158.js). Checks: the gate; each manufacturer has a power unit
   reliability and an era standing; a works team reads 50/50 and starts unchanged; a customer reads 60/40; two customers of
   one maker share the power unit half; the race failure chance follows the power unit (a bad unit retires its teams more);
   a mechanical retirement says which side failed; the unit's life reads the power unit only; the power unit follows the
   field's reliability; new rules re-roll the standing within limits; a new maker starts below the field; the team page
   shows both halves; REL2.off is the old single number. */
const { chromium } = require('playwright');
const { assert } = require('./flow');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [];
  try {
    const pg = await browser.newPage({ viewport: { width: 390, height: 844 } });
    pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForTimeout(500);
    const rows = await pg.evaluate(() => {
      const rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d }), near = (a, b, e) => Math.abs(a - b) < (e || 1e-6);
      seedRnd(23); S = newProCareer('Rel Two', 'pace', 7, 'f1'); const snap = JSON.stringify(S);
      ck('a new Pro career has it from its first season', S.rel2 && S.rel2.from === S.season && rel2On(S), S.rel2);
      { const g = JSON.parse(snap); delete g.rel2; mfrLive(g).forEach(m => { delete m.rr; delete m.rq; }); g.round = 4; migrate(g); const h = JSON.parse(snap); delete h.rel2; h.round = 0; migrate(h);
        ck('an older save: next season, or this one before the first race', g.rel2.from === g.season + 1 && h.rel2.from === h.season, [g.rel2, h.rel2]); }
      const ms = mfrLive(S);
      ck('every manufacturer has a power unit reliability and an era standing', ms.length >= 2 && ms.every(m => m.rr >= 40 && m.rr <= 99 && Math.abs(m.rq) <= 8), ms.map(m => [m.name, m.rr, m.rq]));
      const works = S.teams.filter(t => t.eng.works), cust = S.teams.filter(t => !t.eng.works);
      ck('a works team starts unchanged (its power unit starts at its own level)', works.every(t => near(relEff(S, t), t.car.rel, 0.01)), works.map(t => [t.short, t.car.rel, relEff(S, t)]));
      ck('a works team reads 50/50, a customer 60/40', works.every(t => near(relEff(S, t), 0.5 * rel2PU(S, t) + 0.5 * t.car.rel)) && cust.every(t => near(relEff(S, t), 0.6 * rel2PU(S, t) + 0.4 * t.car.rel)), cust.map(t => t.short));
      { const m = ms.find(x => mfrCust(S, x).length >= 2) || ms.find(x => mfrCust(S, x).length >= 1 && mfrWorks(S, x)); const ts = S.teams.filter(t => t.eng.sup === m.name);
        const before = ts.map(t => relEff(S, t)); m.rr -= 10; const after = ts.map(t => relEff(S, t)); m.rr += 10;
        ck('one maker\'s power unit moves all its teams together', after.every((v, i) => near(before[i] - v, 10 * rel2W(ts[i]), 1e-6)), [before, after]); }
      { const t = cust[0] || S.teams[0], l0 = puLife(t); t.car.rel -= 10; const l1 = puLife(t); t.car.rel += 10; const m = rel2Mfr(S, t); m.rr -= 10; const l2 = puLife(t); m.rr += 10;
        ck('a power unit\'s life reads the power unit only', near(l0, l1) && l2 < l0, [l0, l1, l2]); }
      /* the race: one maker at 40, the others at 99, failures made common */
      { const G = JSON.parse(snap); S = G; const bad = mfrLive(G)[0]; mfrLive(G).forEach(m => { m.rr = m === bad ? 40 : 99; }); G.teams.forEach(t => { t.car.rel = 90; });
        const k0 = P2.mechK; P2.mechK = k0 * 6; let nb = 0, ng = 0, kinds = { pu: 0, car: 0 }, tagged = 0, mech = 0;
        try { for (let i = 0; i < 4; i++) { const ci = G.cal[i], R = runRace2(G, ci, qualiGrid2(G, ci), {});
          R.cars.forEach(f => { if (f.dnf !== 'Mechanical failure') return; mech++; if (f.t.eng.sup === bad.name) nb++; else ng++; if (f.mk) kinds[f.mk]++; });
          R.log.forEach(e => { if (e.k === 'dnf' && e.tags[0] === 'Mechanical failure' && e.tags[1]) tagged++; }); } } finally { P2.mechK = k0; }
        const nBad = G.teams.filter(t => t.eng.sup === bad.name).length, nGood = G.teams.length - nBad;
        ck('a bad power unit retires its teams far more often', nb / nBad > 2 * (ng / Math.max(1, nGood)), { nb, nBad, ng, nGood });
        ck('each mechanical retirement says which side failed', mech > 0 && kinds.pu + kinds.car === mech && tagged === mech && kinds.pu > kinds.car, { mech, kinds, tagged }); }
      /* follows the field */
      { S = JSON.parse(snap); rel2Init(S); const r0 = mfrLive(S).map(m => m.rr); S.teams.forEach(t => { t.car.rel += 5; }); rel2Sync(S, false);
        ck('the power unit follows the field (all teams +5, the unit about +5)', mfrLive(S).every((m, i) => m.rr - r0[i] > 4.5 && m.rr - r0[i] < 5.6), mfrLive(S).map((m, i) => +(m.rr - r0[i]).toFixed(2))); }
      { S = JSON.parse(snap); rel2Init(S); const q0 = mfrLive(S).map(m => m.rq); rel2Sync(S, true, true);
        ck('new rules re-roll the standing, within +-8', mfrLive(S).every(m => Math.abs(m.rq) <= 8) && mfrLive(S).some((m, i) => m.rq !== q0[i]), [q0, mfrLive(S).map(m => m.rq)]); }
      { S = JSON.parse(snap); const m = mfrLive(S)[0]; delete m.rr; delete m.rq; m.enter = S.season; S.rel2.from = S.season - 1; rel2Init(S);
        ck('a new maker\'s first power unit starts below the field', near(m.rr, rel2Mean(S) - REL2.newGap, 0.01), [m.rr, rel2Mean(S)]); }
      /* team page */
      { S = JSON.parse(snap); const t = S.teams[S.drivers[S.pi].team], h = tgBlueprint(t);
        ck('the team page shows the power unit and car halves, and one reliability number', h.includes('<p>Power unit ' + Math.round(rel2PU(S, t)) + ' · car ' + Math.round(t.car.rel)) && h.includes('reliability ' + Math.round(relEff(S, t)) + ' (#'), h.match(/<p>[^<]*car[^<]*<\/p>/)); }
      { S = JSON.parse(snap); REL2.off = true; const t = S.teams.find(x => !x.eng.works) || S.teams[0], v = relEff(S, t); REL2.off = false;
        ck('REL2.off: the single team number again', v === t.car.rel); }
      return rows;
    });
    rows.push({ n: 'no page errors', p: errors.length === 0, d: errors });
    let pass = 0; rows.forEach(r => { if (r.p) pass++; console.log((r.p ? '  ok   ' : '  FAIL ') + r.n + (r.p ? '' : '  ' + JSON.stringify(r.d))); });
    console.log('RESULT ' + pass + '/' + rows.length);
    assert(pass === rows.length, 'reliability checks failed');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
