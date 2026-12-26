require('./oldpages');
/* 2.65.0: the retirement screen as a send-off (src/rtx161.js). */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage({ viewport: { width: 390, height: 844 } }); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready);
    const r = await pg.evaluate(() => {
      const o = {};
      seedRnd(161); S = newProCareer('QA Rtx', 'pace', 7, 'f1'); closeModal();
      const p = S.drivers[S.pi]; p.pace = 99; p.cons = 99;
      while (S.round < seasonRounds(S)) sitRace(S);
      A['retire'](); render();
      const app = document.getElementById('app'), h = app.innerHTML, q = s => app.querySelectorAll(s).length;
      o.screen = UI.screen; o.hero = q('.rx-hero') === 1 && /QA Rtx/.test(app.querySelector('.rx-name').textContent) && q('.rx-helm svg') === 1;
      const L = arAll(S, 'f1').filter(e => e.src !== 'live'), titles = L.filter(e => e.ch === 'QA Rtx').length;
      o.titles = titles; o.cups = q('.rx-cup'); o.k = q('.rx-k');
      o.tl = q('.rx-yr') === S.hist.filter(x => !x.inactive).length && q('.rx-team') >= 1;
      o.acts = ['mgr-enter', 'successor-new', 'successor-world', 'hof-export', 'export', 'hall-export', 'hall-import', 'menu'].filter(a => !app.querySelector('[data-act="' + a + '"]'));
      o.input = !!app.querySelector('#successor-name');
      o.clean = !/undefined|NaN|\[object/.test(h);
      o.wide = document.documentElement.scrollWidth <= 392;
      /* the old screen is one switch away */
      RTX.off = true; render(); o.off = !document.querySelector('#app .rx-hero') && /Career complete/i.test(document.getElementById('app').textContent); RTX.off = false; render();
      /* the actions still work */
      A['mgr-enter'](); o.mgr = !!(S.mgr && S.mgr.stage === 'gap');
      return o;
    });
    ck('retiring opens the send-off: hero with helmet and name', r.screen === 'retire' && r.hero, r);
    ck('a trophy for every world title, six big numbers', r.cups === r.titles && r.k === 6, r);
    ck('every season on the timeline, the teams driven for', r.tl, r);
    ck('every old action is there (principal, rookie, protégé name field, new world, Hall of Fame, backups, menu)', !r.acts.length && r.input, r);
    ck('no undefined or NaN, no sideways scroll on a phone', r.clean && r.wide, r);
    ck('off switch restores the old screen; becoming a principal still works', r.off && r.mgr, r);
  } catch (e) { errors.push(e.message); }
  finally { await browser.close(); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors));
})();
