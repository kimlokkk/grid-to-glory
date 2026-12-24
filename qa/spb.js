/* 2.83.0 (src/spb185.js): the story pack one tap after a race in manager mode: the race result, HQ, the whole season at the end */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path'), fs = require('node:fs');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    await Promise.all([[390, 844, 'phone'], [1440, 900, 'pc']].map(async ([w, h, tag]) => {
      const s = tag + ': ', pg = await browser.newPage({ viewport: { width: w, height: h }, acceptDownloads: true }); pg.on('pageerror', e => errors.push(e.message));
      await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready); await pg.evaluate(() => { P3.on = false; }); /* the older console: it stands in when the 3.0 screens cannot be used (qa/p3.js, qa/p3w.js test those) */
      const get = async sel => { const [d] = await Promise.all([pg.waitForEvent('download', { timeout: 15000 }), pg.click(sel)]); return { name: d.suggestedFilename(), text: fs.readFileSync(await d.path(), 'utf8') }; };
      const fits = () => pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1 && [...document.querySelectorAll('.spb .btn,.mwv-acts .btn,.spb-row button')].every(b => b.scrollWidth <= b.clientWidth + 1));
      const r0 = await pg.evaluate(() => { seedRnd(5); S = mgrNewCareer('QA Pack', 'eng'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]); UI.screen = 'hub'; UI.mtab = 'hq'; render(); const none = !document.querySelector('.spb-row'); A['mw-go0'](); if (UI.dgo) A['dgo-go'](); A['mw-sim'](); closeModal(); return { none, card: document.querySelectorAll('[data-act="spb-dl"]').length === 1, seen: [...document.querySelectorAll('[data-act="spb-dl"]')].every(b => innerWidth < 1100 || b.getBoundingClientRect().bottom <= innerHeight), race: CIRCUITS[S.rr[S.rr.length - 1].ci].name, s: S.season }; });
      ck(s + 'no button before the first race, one card on the race result, it fits', r0.none && r0.card && r0.seen && await fits(), r0);
      const a = await get('[data-act="spb-dl"]');
      ck(s + 'one tap downloads this race', a.name === `grid-to-glory-s${r0.s}-r1-story-pack.txt` && /scope: latest race/.test(a.text) && a.text.includes(r0.race) && /1\/\d+ rounds completed/.test(a.text), [a.name, a.text.slice(0, 200)]);
      await pg.evaluate(() => { Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: t => { window._cp = t; return Promise.resolve(); } } }); });
      await pg.click('[data-act="spb-copy"]');
      const cp = await pg.evaluate(() => window._cp); ck(s + 'Copy gives the same text', cp === a.text, (cp || '').length);
      await pg.click('[data-act="sp-open"]'); ck(s + 'More opens the full window', await pg.evaluate(() => { const x = !!document.querySelector('#modal #exp'); closeModal(); return x; }));
      const r1 = await pg.evaluate(() => { A['mw-done'](); closeModal(); A['mgr-race']({}); if (UI.dgo) A['dgo-go'](); closeModal(); render(); return { n: document.querySelectorAll('.spb-row button').length, r: S.round }; });
      const b = await get('.spb-row [data-v="latest"]');
      ck(s + 'HQ has it after a simulated race, it fits', r1.n === 1 && b.name.includes('-r2-') && await fits(), [r1, b.name]);
      await pg.evaluate(() => { while (S.round < seasonRounds(S)) mgrRace(S); UI.mtab = 'hq'; render(); closeModal(); });
      const c = await get('.spb-row [data-v="season"]');
      ck(s + 'season over: the whole season too', /-season-story-pack/.test(c.name) && /scope: whole season/.test(c.text) && c.text.length > b.text.length && await fits(), [c.name, c.text.length, b.text.length]);
    }));
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 700))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + Math.max(12, rows.length)); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
