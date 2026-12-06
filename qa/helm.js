/* Helmets 2.0 (2.10.1): more designs, AI helmets evolve by season, the player redesigns in pre-season */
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
      seedRnd(41); S = newProCareer('Helm', 'pace', 7, 'f1');
      ck('21 designs, 8 details, 6 visors, 4 finishes', HPAT.length === 21 && HDET.length === 8 && HVIS.length === 6 && HFIN.length === 4);
      const ai = S.drivers.find(d => d.id !== S.pi && !d.helm);
      const L = s => helmetLivery(ai, { season: s, teams: S.teams, pi: S.pi });
      ck('an AI helmet is the same all season', JSON.stringify(L(3)) === JSON.stringify(L(3)));
      const looks = []; for (let s = 1; s <= 15; s++) looks.push(L(s));
      ck('AI colours stay (identity)', looks.every(x => x.c1 === looks[0].c1 && x.c2 === looks[0].c2));
      ck('AI details change over the seasons', new Set(looks.map(x => x.p2 + '|' + x.f + '|' + x.v)).size >= 5);
      const others = S.drivers.filter(d => !d.helm).map(d => helmetLivery(d, S).p);
      ck('AI designs use the new patterns', others.some(p => p >= 9));
      ck('an old saved helmet (no finish) still draws', /<svg/.test(helmetSVG({ name: 'x', num: 3, id: -9, helm: { c1: '#fff', c2: '#000', c3: '#e2342b', p: 2, v: 1, p2: 2 } }, 50)));
      const me = S.drivers[S.pi]; S.round = 0;
      ck('pre-season: the career page offers a redesign', /hx-open/.test(cvHero()));
      A['hx-open']();
      ck('the editor shows all designs', document.querySelectorAll('#modal [data-act="hx-pat"]').length === 21 || document.querySelectorAll('[data-act="hx-pat"]').length === 21);
      { const sw = [...document.querySelectorAll('[data-act="hx-col"] > span')]; ck('the redesign colour swatches show their colours', sw.length >= 30 && sw.every(e => getComputedStyle(e).backgroundColor !== 'rgba(0, 0, 0, 0)'), sw.length); }
      const s0 = _s; A['hx-rand'](); ck('surprise me does not touch the game random numbers', _s === s0);
      A['hx-pat']({ v: '19' }); A['hx-fin']({ v: '2' }); A['hx-col']({ k: 'c1', v: '#38bdf8' }); A['hx-save']();
      ck('saved', me.helm.p === 19 && me.helm.f === 2 && me.helm.c1 === '#38bdf8', me.helm);
      S.round = 3;
      ck('mid-season: no redesign', !/hx-open/.test(cvHero()) && !helmCanEdit());
      const keep = JSON.stringify(me.helm); A['hx-open'](); ck('mid-season open does nothing', JSON.stringify(me.helm) === keep);
      return rows;
    });
    for (const r of rows) console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d)));
    assert.deepEqual(rows.filter(r => !r.p).map(r => r.n), []);
    console.log('ERRS', errors); assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
