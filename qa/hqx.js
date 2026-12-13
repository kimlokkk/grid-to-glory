/* 2.41.1: the manager HQ in broadcast style (src/hqx135.js): garage banner, missions, driver cards, timing tower, paddock feed. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage({ viewport: { width: 390, height: 844 } }); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready);
    const r = await pg.evaluate(() => {
      const o = {}, Q = s => document.querySelector(s), QA = s => [...document.querySelectorAll(s)];
      seedRnd(41); S = mgrNewCareer('QA HQ', 'biz'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]); const t = offMyTeam(S);
      for (let i = 0; i < 6; i++) mgrRace(S); UI.screen = 'hub'; UI.mtab = 'hq'; render();
      const rk = teamStandings(S).indexOf(t) + 1;
      o.gar = !!Q('.hqx-gar svg') && Q('.hqx-pos .big').textContent.replace(/\s/g, '') === 'P' + rk && QA('.hqx-hud>div').length === 3 && /Target P/.test(Q('.hqx-gar').textContent);
      o.mis = QA('.hqx-q').length === 2 && /Board objective/i.test(QA('.hqx-q')[1].textContent);
      o.drv = QA('.hqx-dr').length === 2 && QA('.hqx-dr').every(c => c.querySelectorAll('.hqx-form i').length === 5 && !!c.querySelector('.hm svg'));
      const d0 = S.drivers.filter(d => d.team === t.id).sort((a, b) => driverStandings(S).indexOf(a) - driverStandings(S).indexOf(b))[0];
      const last = hqxLast(S, d0, 5), pills = [...QA('.hqx-dr')[0].querySelectorAll('.hqx-form i')].map(i => i.textContent);
      o.form = last.length === 5 && last.every((p, i) => pills[i] === (p === 0 ? 'DNF' : String(p)));
      o.tow = QA('.hqx-tr.me').length === 1 && QA('.hqx-tr:not(.dots)')[0].textContent.includes('LEAD');
      o.feed = QA('.hqx-n').length === 4 && QA('.hqx-n b')[0].textContent === (newsStory(S.news[0], S) || {}).head;
      o.click = !!Q('.hqx-gar[data-act="mhq-tab"][data-v="fin"]') && !!Q('.hqx-dr[data-act="mhq-tab"][data-v="drv"]');
      const sec = QA('.hqx-sec').map(e => e.firstChild.textContent.trim()); o.sec = ['Missions', 'Your drivers', 'R&D', 'Standings', 'Paddock'].every(x => sec.indexOf(x) >= 0);
      o.wide = document.documentElement.scrollWidth <= 390;
      return o;
    });
    ck('garage banner: the car, the constructors place, three HUD numbers, the target', r.gar, r);
    ck('missions: the sponsor goal and the board objective', r.mis, r);
    ck('driver cards with helmet and five form pills', r.drv, r);
    ck('the form pills are the last five results', r.form, r);
    ck('timing tower marks my team, the leader shows LEAD', r.tow, r);
    ck('paddock feed shows the newest story first', r.feed, r);
    ck('cards open their tabs', r.click, r);
    ck('all sections are there', r.sec, r);
    ck('no sideways scroll on a phone', r.wide, r);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 500))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
