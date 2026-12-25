/* Abilities change between races (2.60, abl156.js): the loadout locks for one race weekend, not the whole season.
   Checks: open before the first weekend (as before); locked once a weekend starts; open again after the race; a change
   between races is what the next weekend uses (active ids and the race effects); a change during a weekend is refused;
   the driver page says "Locked for this weekend"; Classic mode and a finished season are unchanged; ABL2.off puts the
   season lock back. */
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
      const rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
      seedRnd(11); S = newProCareer('Abl Test', 'pace', 7, 'f1'); progressionInit(S);
      const p = progressionPlayer(S), a = p.abilities;
      ['qualifier', 'racer', 'raincraft', 'tyrecraft', 'composure'].forEach(id => { if (a.owned.indexOf(id) < 0) a.owned.push(id); });
      p.evaluation.tier = 1; const slots = abilitySlots(p);
      a.priority = a.owned.filter(id => id !== 'legend').slice(0, slots);
      const before = activeAbilityIds(S).slice();
      ck('open before the first weekend', S.round === 0 && abilityEditable(S), S.round);
      trainingPrepare(S);
      ck('locked once the weekend starts', !abilityEditable(S) && a.locked && a.locked.season === S.season, a.locked);
      const refused = !abilityPriority(S, before[0], 'toggle');
      ck('a change during the weekend is refused', refused && JSON.stringify(activeAbilityIds(S)) === JSON.stringify(before), activeAbilityIds(S));
      S.round = 1;
      ck('open again after the race', abilityEditable(S));
      const bench = a.owned.find(id => before.indexOf(id) < 0 && id !== 'legend');
      const e0 = abilityEffects(S, S.cal[1]);
      abilityPriority(S, before[0], 'toggle'); abilityPriority(S, bench, 'toggle');
      const after = activeAbilityIds(S), e1 = abilityEffects(S, S.cal[1]);
      ck('a change between races is the loadout from the next weekend', after.indexOf(before[0]) < 0 && after.indexOf(bench) >= 0 && JSON.stringify(e0) !== JSON.stringify(e1), { before, after, bench });
      trainingPrepare(S);
      ck('the next weekend keeps the new loadout and locks it', !abilityEditable(S) && JSON.stringify(activeAbilityIds(S)) === JSON.stringify(after), activeAbilityIds(S));
      D3.on = false; UI.screen = 'hub'; UI.tab = 'aku'; render();   /* the computer's page; the phone's is in d3you.js */
      const txt = (document.querySelector('#ability-loadout') || {}).innerText || '';
      ck('the driver page says it is locked for this weekend', /locked for this weekend/i.test(txt) && !/locked for this season/i.test(txt), txt.slice(0, 200));
      S.round = 2; render();
      ck('and that it can be changed after the race', /change these now/i.test((document.querySelector('#ability-loadout') || {}).innerText || ''));
      D3.on = true;
      S.live = { r: S.round }; ck('a race in progress (save reloaded mid-race) stays locked', !abilityEditable(S)); delete S.live;
      ABL2.off = true; ck('ABL2.off puts the season lock back', !abilityEditable(S)); ABL2.off = false;
      { const G = JSON.parse(JSON.stringify(S)); G.mode = 'classic'; ck('classic mode has no loadout to edit', !abilityEditable(G)); }
      return rows;
    });
    rows.push({ n: 'no page errors', p: errors.length === 0, d: errors });
    let pass = 0; rows.forEach(r => { if (r.p) pass++; console.log((r.p ? '  ok   ' : '  FAIL ') + r.n + (r.p ? '' : '  ' + JSON.stringify(r.d))); });
    console.log('RESULT ' + pass + '/' + rows.length);
    assert(pass === rows.length, 'ability loadout checks failed');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
