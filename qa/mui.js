/* 2.32.0: the manager UI pass (src/ui123.js): hub tabs, status strip, no-money note, pit wall running order, menu label, race report wording. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage({ viewport: { width: 390, height: 844 } }); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready);
    const r = await pg.evaluate(() => {
      const o = {}, txt = () => document.querySelector('.app').innerText;
      seedRnd(2); S = mgrNewCareer('QA Look', 'eng'); closeModal(); UI.screen = 'hub'; UI.mgrTab = 'home'; render(); o.pool = !document.querySelector('[data-act="mgr-tab"]');
      mgrTakeOpen(S, S.mgr.open[0]); const t = mgrTeam(S); mgrRace(S); save(); render();
      o.tabs = [...document.querySelectorAll('[data-act="mgr-tab"]')].map(b => b.dataset.v).join(',');
      o.strip = /owner's patience/i.test(txt()) && /target/i.test(txt()); o.homeNoOffice = !/the office/i.test(txt()) && !!document.querySelector('[data-act="pw-go"]');
      const seen = {}; ['office', 'drivers', 'race', 'board'].forEach(k => { A['mgr-tab']({ v: k }); const x = txt().toLowerCase(); seen[k] = { office: x.includes('the office'), drivers: x.includes('offer pay'), race: x.includes('weekend plan'), board: x.includes('board & money'), go: !!document.querySelector('[data-act="pw-go"]') }; });
      o.seen = seen;
      A['mgr-tab']({ v: 'office' }); o.money = t.fin.fund <= FIN.cap ? /no spare money/i.test(txt()) : true;
      A['pw-go'](); A['pw-run']({}); o.pw = { rows: document.querySelectorAll('.app table.t tr.me').length, lead: /leader/i.test(txt()) };
      A['pw-end']();
      const n = S.news.filter(x => x.k === 'race').slice(-1)[0], st = newsStory(n, S); o.news = { team: st.sub.includes(t.name + ':'), noStand: !/stand-in/i.test(st.sub) };
      UI.mgrTab = 'home'; UI.screen = 'menu'; render(); o.menu = { tp: /team principal/i.test(txt()), noReserve: !/reserve|awaiting a seat/i.test(txt()) };
      return o;
    });
    ck('no tabs before the player runs a team', r.pool, r);
    ck('hub tabs: home, office, drivers, race, board', r.tabs === 'home,office,drivers,race,board', r.tabs);
    ck('home: status strip and race buttons, no office wall', r.strip && r.homeNoOffice, r);
    ck('each tab shows its own card and keeps the race buttons', ['office', 'drivers', 'race', 'board'].every(k => r.seen[k][k] && r.seen[k].go && Object.keys(r.seen[k]).filter(x => x !== 'go' && x !== k).every(x => !r.seen[k][x])), r.seen);
    ck('the office says when there is no money outside the cost cap', r.money, r);
    ck('pit wall: running order with both cars marked', r.pw.rows >= 2 && r.pw.lead, r.pw);
    ck('race report names the team\'s cars, no stand-in line', r.news.team && r.news.noStand, r.news);
    ck('menu: a manager save shows the team principal, not reserve', r.menu.tp && r.menu.noReserve, r.menu);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 500))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
