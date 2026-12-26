require('./oldpages');
/* Names and racing families (2.6.12): bigger pools, no repeated surnames inside a nation unless brothers, about 1% of new drivers are
   younger brothers (at most 3 families racing), older careers get at most two brother pairs once (F1 team-mates first), shown in the dossier only. */
const { chromium } = require('playwright');
const { assert } = require('./flow');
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
      const small = WORLD_NATIONS.map(x => x[0]).filter(n => { const g = NAMEGEN[n] || WORLD_NAMES[n]; return !g || g[0].length < 12 || g[1].length < 12; });
      ck('every nation has at least 12 first names and 12 surnames', !small.length, small);
      seedRnd(4); S = newProCareer('Names', 'pace', 7, 'f1');
      const s0 = _s; genName(S, 'CO'); ck('choosing a name uses no race random numbers', _s === s0);
      /* many new drivers */
      const made = []; for (let i = 0; i < 600; i++) { const j = newJunior(S, 17); made.push(j); S.juniors.push(j); }
      const bros = made.filter(j => j.fam).length;
      ck('brothers are rare: some among 600 new drivers, never more than 3 families racing at once', bros >= 1 && bros <= 3 && famActive(S) <= 3, [bros, famActive(S)]);
      ck('no numbered names', !made.some(j => / \d+$/.test(j.name)), made.filter(j => / \d+$/.test(j.name)).map(j => j.name).slice(0, 5));
      const fam = made.find(j => j.fam), rel = fam ? famRelatives(S, fam) : [];
      ck('a brother shares the surname and nation, is 1-9 years younger, and the news says so', fam && rel.length && rel[0].older && rel[0].p.nat === fam.nat && nmSplit(rel[0].name).last === nmSplit(fam.name).last && (S.news || []).some(n => n.kick === 'FAMILY' && n.head.indexOf(fam.name) === 0), fam && [fam.name, rel[0] && rel[0].name]);
      const other = made.filter(j => !j.fam), seen = {}; let clash = 0; other.slice(0, 80).forEach(j => { const k = j.nat + '|' + nmSplit(j.name).last; if (seen[k]) clash++; seen[k] = 1; });
      ck('the first 80 new drivers who are not brothers mostly avoid a surname already used in their nation', clash <= 8, clash);
      /* an older career: two Colombians called Rojas become brothers */
      seedRnd(6); const G = newProCareer('Old', 'pace', 7, 'f1'); delete G.famV; delete G.fam;
      const a = G.drivers.find(d => d !== G.drivers[G.pi]), b = G.drivers.find(d => d !== a && d !== G.drivers[G.pi]);
      a.name = 'Juan Rojas'; a.nat = 'CO'; a.age = 25; b.name = 'Andres Rojas'; b.nat = 'CO'; b.age = 19;
      const o = migrate(JSON.parse(JSON.stringify(G))), A2 = o.drivers.find(d => d.name === 'Juan Rojas'), B2 = o.drivers.find(d => d.name === 'Andres Rojas');
      S = o;
      ck('an older career: Juan and Andres Rojas become brothers', A2.fam && A2.fam === B2.fam && /older brother of Andres Rojas/.test(famText(S, A2)) && /younger brother of Juan Rojas/.test(famText(S, B2)), [famText(S, A2), famText(S, B2)]);
      ck('the news reports the brothers', (S.news || []).some(n => n.kick === 'FAMILY' && /Juan Rojas and Andres Rojas/.test(n.head)));
      const again = migrate(JSON.parse(JSON.stringify(o))); ck('it happens once', (again.news || []).filter(n => n.kick === 'FAMILY').length === (o.news || []).filter(n => n.kick === 'FAMILY').length);
      ck('the story pack lists the family', /Family: (older|younger) brother of (Juan|Andres) Rojas/.test(storyPackText('latest')));
      if (A['onb-style']) A['onb-style']({ v: 'casual' }); closeModal();
      pdOpen({ kind: 'driver', league: 'f1', index: S.drivers.indexOf(B2) });
      ck('the dossier names the brother', /Younger brother of Juan Rojas/.test((document.querySelector('#modal .pd-fam') || {}).textContent || ''));
      closeModal(); UI.screen = 'hub'; UI.tab = 'musim'; render(); const w = [...document.querySelectorAll('[data-act]')].find(e => e.textContent.trim().toLowerCase() === 'world'); if (w) w.click();
      ck('driver cards and standings carry no family label', !!document.querySelector('.pw-driver') && !/Brother/i.test(document.querySelector('#app').textContent));
      seedRnd(8); const M = newProCareer('Many', 'pace', 7, 'f1'); delete M.famV; delete M.fam; const ps = M.drivers.filter(d => d !== M.drivers[M.pi]).slice(0, 8);
      ps.forEach((d, i) => { d.nat = 'CO'; d.name = ['Juan', 'Andres', 'Mateo', 'Nicolas', 'Felipe', 'Camilo', 'Julian', 'Tomas'][i] + ' ' + (i < 4 ? 'Rojas' : 'Castro'); d.age = 20 + i; });
      const mm = migrate(JSON.parse(JSON.stringify(M)));
      ck('an older career gets at most two brother pairs', Object.keys(mm.fam.f).length <= 2, Object.keys(mm.fam.f).length);
      /* principals and directors */
      seedRnd(11); S = newProCareer('Staff', 'pace', 7, 'f1');
      const st = []; for (let i = 0; i < 300; i++) st.push(leadNewPerson(S, i % 2 ? 'td' : 'tp', {}, true));
      const fem = st.filter(p => p.g === 'f');
      ck('about 3 in 10 new principals and directors are women (20-40%)', fem.length >= 60 && fem.length <= 120, fem.length);
      ck('their first names are women\'s names of their country', fem.every(p => (STAFF_F[p.nat] || []).some(f => p.name.indexOf(f + ' ') === 0)), fem.filter(p => !(STAFF_F[p.nat] || []).some(f => p.name.indexOf(f + ' ') === 0)).map(p => p.name + ' ' + p.nat).slice(0, 4));
      ck('drivers stay as they are (no women\'s names among new drivers)', (() => { const L = []; for (let i = 0; i < 100; i++) L.push(newJunior(S, 17)); return !L.some(j => staffIsF({ name: j.name })); })());
      ck('staff from before this version: the gender comes from the first name', staffIsF({ name: 'Elena Marchetti' }) && staffIsF({ name: 'Mei Lin Teoh' }) && !staffIsF({ name: 'Hiroshi Kanda' }) && !staffIsF({ name: 'Andrea Conti', nat: 'IT' }) && staffIsF({ name: 'Andrea Robles', nat: 'MX' }));
      const act = {}; nmActive(S).forEach(d => act[d.nat + '|' + nmSplit(d.name).last] = 1);
      const clashS = st.filter(p => act[p.nat + '|' + nmSplit(p.name).last]).length;
      ck('principals and directors avoid the surnames of drivers of their country', clashS <= 6, clashS);
      const t = S.teams[0]; t.dev.tp = Object.assign({}, t.dev.tp, { name: 'Giulia Bellini', g: 'f', amb: 0 });
      ck('the texts say she for a woman principal', /She likes to wait for a big step|She\'s playing it safe/.test((typeof tgWorkshop === 'function' ? tgWorkshop(t) : '') + (typeof hPasukan === 'function' ? '' : '')) || /She/.test(typeof tgWorkshop === 'function' ? tgWorkshop(t) : ''), (typeof tgWorkshop === 'function' ? tgWorkshop(t) : '').match(/(He|She) likes[^<]*/));
      return rows;
    });
    for (const r of rows) console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d)));
    assert.deepEqual(rows.filter(r => !r.p).map(r => r.n), []);
    console.log('ERRS', errors); assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
