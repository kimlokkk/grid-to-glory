/* Engine heat and chassis tyre wear (2.15.0): fuel push heats the engine, dirty air heats it more, hot costs power and reliability, the AI cools it, the player is told */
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
      seedRnd(7); S = newProCareer('Heat', 'pace', 7, 'f1'); facInit(S);
      if (A['onb-style']) A['onb-style']({ v: 'casual' }); if (typeof closeModal === 'function') closeModal();
      ck('a new career has engine heat', heatOn(S) && S.heat95.from === S.season);
      const old = JSON.parse(JSON.stringify(S)); delete old.heat95; old.round = 3; const g = migrate(old);
      ck('a career under way gets it next season', g.heat95.from === g.season + 1);
      const ci = S.cal[0], mk = () => { const R = makeRace2(S, ci, qualiGrid2(S, ci), {}); R.p = R.cars.find(f => f.isP); return R; };
      const run = (R, fm, dirty, n) => { const f = R.p, g0 = P2.dirty.gap; P2.dirty.gap = dirty ? 99 : 0; f.noCraft = true; f.bot = { fuelMode: fm }; let sum = 0, k = 0; for (let i = 0; i < n; i++) { R.temp = 0.5; R.wet = 0; tick2(R); if (f.fin) break; if (i >= 60) { sum += f.engT; k++; } } P2.dirty.gap = g0; return k ? sum / k : f.engT; };   /* dirty: always following (gap rule wide open) vs clean air */
      const R1 = mk(); ck('the race knows heat is on and every car starts at 0.5', R1.heat && R1.cars.every(f => f.engT === 0.5));
      /* 2.21.1: every run starts from the same dice, so only the fuel mode and the air differ (qualifying changes used to shift the races) */
      const same = (fm, dirty) => { seedRnd(77); return run(mk(), fm, dirty, 400); };
      const tSave = same(0, 0), tBal = same(1, 0), tPush = same(2, 0), tDirty = same(2, 1);
      ck('fuel mode sets the engine temperature: save < balanced < push < push in dirty air', tSave < tBal && tBal < tPush && tPush < tDirty, { tSave, tBal, tPush, tDirty });
      ck('pushing in dirty air takes the engine past hot', tDirty > P2.heat.hot && tBal < P2.heat.hot, { tDirty, tBal });
      const R2 = mk(), f = R2.p; f.engT = 0.5; const p0 = paceFree(R2, f); f.engT = 1.05; const p1 = paceFree(R2, f);
      ck('a hot engine loses power', p1 - p0 > 0.15 && p1 - p0 < 0.25, p1 - p0);
      const R3 = mk(), a = R3.cars.find(x => !x.isP); a.engT = 1.0; a.gA = 0.5; const m1 = aiRaceModes(R3, a); a.engT = 0.9; a.fuelMode = 2; const m2 = aiRaceModes(R3, a); a.engT = 0.6; const m3 = aiRaceModes(R3, a);
      ck('the AI lifts and coasts when hot, backs off push when warm, and is free when cool', m1.fuelMode === 0 && m2.fuelMode <= 1 && m3.fuelMode >= 1, [m1.fuelMode, m2.fuelMode, m3.fuelMode]);
      const R4 = mk(); R4.p.engT = 1.0; const al = raceAlert(R4);
      ck('the warning card tells the player to cool the engine', al && /Engine overheating/.test(al.title) && al.key === 'fuelMode' && al.value === 0, al);
      R4.p.engT = 0.9; const al2 = raceAlert(R4); ck('a warm engine is a warning, not a danger', al2 && al2.cls === 'warning' && /running hot/.test(al2.title), al2);
      R4.radio = []; R4.p.engT = 0.9; heatRadio(R4); const said = (R4.radio || []).map(x => x.t).join(' | '); R4.p.engT = 0.6; heatRadio(R4); const said2 = (R4.radio || []).map(x => x.t).join(' | ');
      ck('the engineer calls a hot engine on the radio and the all-clear after', /hot|temp|air|power/i.test(said) && /normal|good/i.test(said2) && R4.radio.length === 2, said2);
      ck('the race controls show the engine temperature', /Engine \d+°C/.test(raceControlsHTML(R4, 'r', 'fuelMode')), raceControlsHTML(R4, 'r', 'fuelMode').slice(0, 200));
      /* tyres: the car (chassis 70%, aero 30%) counts more than the driver's tyre skill */
      const R5 = mk(), c = R5.p, car0 = Object.assign({}, c.t.car), tk0 = c.tk, life = () => tyreLife(c, R5, 'M');
      c.t.car.chassis = 95; c.t.car.aero = 95; const Cg = life(); c.t.car.chassis = 55; c.t.car.aero = 55; const Cb = life(); Object.assign(c.t.car, car0);
      c.tk = 95; const Dg = life(); c.tk = 55; const Db = life(); c.tk = tk0;
      ck('a strong car makes the tyres last about 30% longer than a weak one', Cg / Cb > 1.28 && Cg / Cb < 1.42, Cg / Cb);
      ck('the car counts more than the driver\'s tyre skill', Cg / Cb > Dg / Db && Dg / Db > 1.05, { car: Cg / Cb, driver: Dg / Db });
      R5.heat = false; c.t.car.chassis = 95; const O95 = tyreLife(c, R5, 'M'); c.t.car.chassis = 55; const O55 = tyreLife(c, R5, 'M'); Object.assign(c.t.car, car0);
      ck('before 2.15 the chassis counted much less', O95 / O55 < 1.12, O95 / O55);
      /* the AI runs its dials for the best condition */
      const R7 = mk(), q = R7.cars.find(x => !x.isP); q.lap = 10; q.s = 3; q.gA = 2; q.gB = 2; q.dirty = 1; q.engT = 0.9; q.en = 0.6; q.fuel = 99;
      const base = { push: 1, fuelMode: 2, energyMode: 1 }, s1 = aiSmartModes(R7, q, Object.assign({}, base));
      ck('stuck in dirty air with a hot engine, the AI stops pushing the fuel', s1.fuelMode === 1, s1);
      q.engT = 0.6; const s2 = aiSmartModes(R7, q, Object.assign({}, base)); ck('with a cool engine it keeps pushing', s2.fuelMode === 2, s2);
      q.s = R7.L - 1; q.dirty = 0; q.engT = 0.6; const s3 = aiSmartModes(R7, q, Object.assign({}, base)); ck('on the last lap it empties the battery', s3.energyMode === 2, s3);
      const R6 = makeRace2(S, ci, qualiGrid2(S, ci), { noHeat: true }); ck('a race can be run without heat (old saves this season)', !R6.heat);
      /* story pack: team lore, engine story and the heat rule */
      mfrInit(S); const pack = storyPackText('season');
      ck('the story pack has history and identity for all ten teams', (pack.match(/  History: est\. \d{4}/g) || []).length === 10 && (pack.match(/  Identity: /g) || []).length === 10);
      ck('the story pack tells every team\'s engine story', (pack.match(/  Engine story: (works team|customer) of /g) || []).length === 10 && /customer of Brennhart \(works team Brennhart Motorsport\), pays \$15M/.test(pack));
      ck('the story pack explains the engine heat and tyre rules', /Engine heat rule: .*114°C/.test(pack) && /chassis and aero \(about ±15%\)/.test(pack));
      /* logos */
      ck('every F1 team has its own badge in the standings tag', S.teams.every(t => /<svg class="tlogo"/.test(tagT(t)) && /aria-label="/.test(tagT(t))));
      ck('a team without a hand-made badge gets one from its initials', /<text[^>]*>NJ<\/text>/.test(teamLogo('Novak Junior Team', '#c0392b', 20)));
      ck('every engine maker, the newcomers too, has a roundel', MFR.pool.concat(['Brennhart', 'Valerio', 'Kaze', 'Lumière']).every(n => /<svg class="mlogo"/.test(mfrLogo(n, 16))));
      const R9 = mk(), fw0 = UI.twFull; UI.twFull = true; const tw9 = towerHTML(R9); UI.twFull = fw0; ck('the timing tower shows each team\'s badge', (tw9.match(/class="tlogo"/g) || []).length >= 5);   /* full tower: the short one is leader + 2 around the player, can be 3 rows */
      { const t = S.teams[2]; ck('a news story about a team shows its badge beside the kicker', /pn-kicker"><i class="tlg"><svg class="tlogo"/.test(pnCard({ n: { id: 1, k: 'world', t: t.id, s: S.season, r: 0 }, st: { kick: 'TECHNICAL', head: 'x', sub: 'y', team: t, col: t.color }, items: [] }, false))); }
      ck('the factory card shows the engine maker\'s roundel', /class="mlogo"/.test(facCardHTML(S.teams[S.drivers[S.pi].team])));
      /* race craft: charge, then attack with everything, then charge again */
      { const R = mk(), cars = R.cars.filter(x => !x.isP), b = cars[1], a = cars[0]; b.lap = 8; b.s = 7.5; b.aheadDi = a.di; b.gA = 1.0; b.gB = 5; b.en = 0.3; b.engT = 0.8; b.tyreTemp = 0.6; b.fuel = 99; b.craft = null;
        const base = { push: 1, fuelMode: 1, energyMode: 1 }, c1 = aiCraft(R, b, Object.assign({}, base));
        ck('within reach but not ready, the AI charges: lift, harvest, stay close', b.craft.ph === 'charge' && c1.energyMode === 0 && c1.fuelMode === 0, c1);
        b.en = 0.9; b.engT = 0.5; const zd = nextZoneDist; nextZoneDist = () => 0.1; const c2 = aiCraft(R, b, Object.assign({}, base));
        ck('ready and close, it attacks with everything at once', b.craft.ph === 'attack' && c2.push === 2 && c2.fuelMode === 2 && c2.energyMode === 2, c2);
        nextZoneDist = () => 0.6; const c2b = aiCraft(R, b, Object.assign({}, base)); nextZoneDist = zd;
        ck('it saves the deploy for the overtaking zone, not the whole lap', b.craft.ph === 'attack' && c2b.energyMode === 1 && c2b.push === 2, c2b);
        b.lap += 3; const c3 = aiCraft(R, b, Object.assign({}, base));
        ck('if the move does not stick in three laps it charges again', b.craft.ph === 'charge' && b.craft.tries === 1, b.craft);
        b.gA = 4; aiCraft(R, b, Object.assign({}, base)); ck('out of reach, no plan', b.craft === null);
        R.p.aheadDi = null; const bh = cars[2]; bh.aheadDi = R.p.di; bh.craft = { ph: 'attack', tgt: R.p.di, since: 5 }; R.radio = []; heatRadio(R);
        ck('the engineer warns when the car behind launches its attack', (R.radio || []).some(x => /attack|going for it|Hold him|coming/i.test(x.t)), R.radio); }
      /* overtakes: who is readier, battery against battery */
      { const R = mk(), cars = R.cars.filter(x => !x.isP), b = cars[1], a = cars[0]; b.en = 1; a.en = 0; const full = passReady(b, a); b.en = 0; a.en = 1; const empty = passReady(b, a); b.en = 0.5; a.en = 0.5; b.engT = 1.0; a.engT = 0.5; const hot = passReady(b, a); b.engT = 0.5; const even = passReady(b, a);
        ck('a full battery against an empty one is worth a little more than DRS, and the defender\'s battery fights back', full - even > 0.9 && full - even < 1.1 && empty < -0.8, { full, empty, even });
        ck('a hot engine makes the move harder', hot < even, { hot, even }); }
      return rows;
    });
    rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + String(JSON.stringify(r.d)).slice(0, 700))));
    console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
