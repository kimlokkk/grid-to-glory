/* 2.34.0: the manager HQ (src/mhq124.js), plus the 2.32 pieces that remain (pit wall order, menu label, race report wording). */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage({ viewport: { width: 390, height: 844 } }); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready); await pg.evaluate(() => { P3.on = false; });   /* the older phone screens: they stand in when the 3.1 ones cannot be used (qa/p3p.js has the new ones) */
    const r = await pg.evaluate(() => {
      const o = {}, txt = () => document.querySelector('.app').textContent, tab = k => { A['mhq-tab']({ v: k }); return txt(); };
      seedRnd(2); S = mgrNewCareer('QA Look', 'eng'); closeModal(); UI.screen = 'hub'; UI.mtab = 'hq'; render(); o.pool = !document.querySelector('[data-act="mhq-tab"]');
      mgrTakeOpen(S, S.mgr.open[0]); const t = mgrTeam(S); mgrRace(S); save(); render();
      o.tabs = [...new Set([...document.querySelectorAll('.bnav [data-act="mhq-tab"]')].map(b => b.dataset.v))].join(',');
      const hq = tab('hq'); o.hq = { next: !!document.querySelector('[data-act="mw-go0"]') && !!document.querySelector('[data-act="mgr-race"]'), kpi: /Constructors/.test(hq) && /Owner/.test(hq) && /Cash/.test(hq), drivers: S.drivers.filter(d => d.team === t.id).every(d => hq.includes(d.name.split(' ').pop())) };
      const car = tab('car'); o.car = { parts: ['Aero', 'Power unit', 'Chassis', 'Reliability'].every(x => car.includes(x)), proj: /Design office/i.test(car) && /Build and fit|Nothing to build/i.test(car), next: /Next year's car/.test(car) };
      /* the timing lever replaces the principal's threshold for this team only */
      S.mgr.noPrt = true; const other = S.teams.find(x => x !== t), r0 = devThresholdLead(S, t, 5, null);   /* 2.38: the old lever, with the design office off */
      A['mhq-tm']({ v: 'big' }); const rb = devThresholdLead(S, t, 5, null); A['mhq-tm']({ v: 'early' }); const re = devThresholdLead(S, t, 5, null);
      const ro = devThresholdLead(S, other, 5, null); A['mhq-tm']({ v: 'auto' }); S.mgr.noPrt = false;
      o.tm = { rb, re, ro, ok: rb === 2.0 && re === 1.0 && ro !== 2.0 && ro !== 1.0 };
      /* shelving: two taps, then banked */
      SHV.on = false; /* 2.89.1: the button is off while research runs; its own rule is checked here */ tab('car'); A['mhq-shelve'](); const once = t.dev.banked; A['mhq-shelve'](); o.shelve = { once: !!once, done: !!t.dev.banked, bank: t.dev.bank > 0 }; SHV.on = true;
      const dr = tab('drv'); o.drv = { market: /Driver market|Scouts \d\/4 watching/i.test(dr), offers: document.querySelectorAll('[data-act="drv-sign"]').length >= 5, plan: !/Weekend plan/.test(dr) };
      const sf = tab('staff'); o.staff = { td: /Tech(nical)? director/i.test(sf), approach: document.querySelectorAll('[data-act="off-td"]').length >= 3, fac: /Wind tunnel/.test(sf), money: t.fin.fund <= FIN.cap ? /No money above the cap/.test(sf) : true };
      const fn = tab('fin'); o.fin = { board: /The board/.test(fn) && /patience/i.test(fn), cash: /Sponsors/.test(fn) };
      tab('hq'); A['pw-go'](); A['pw-run']({}); o.pw = { rows: document.querySelectorAll('.app table.t tr.me').length, lead: /leader/i.test(document.querySelector('.app').innerText) };
      A['pw-end']();
      const n = S.news.filter(x => x.k === 'race').slice(-1)[0], st = newsStory(n, S); o.news = { team: st.sub.includes(t.name + ':'), noStand: !/stand-in/i.test(st.sub) };
      UI.screen = 'menu'; render(); o.menu = { tp: /team principal/i.test(txt()), noReserve: !/reserve|awaiting a seat/i.test(document.querySelector('.app').innerText) };
      return o;
    });
    ck('no HQ before the player runs a team', r.pool, r);
    ck('HQ bottom bar: HQ, Season, Car, Drivers, Staff, Money, You', r.tabs === 'hq,sea,car,drv,staff,fin,you', r.tabs);
    ck('HQ: next race with weekend and simulate, the three numbers, both drivers', r.hq.next && r.hq.kpi && r.hq.drivers, r.hq);
    ck('Car: four parts, the design office and factory, next year\'s car', r.car.parts && r.car.proj && r.car.next, r.car);
    ck('package timing replaces the principal\'s threshold for your team only', r.tm.ok, r.tm);
    ck('shelving asks once, then moves the work to next year', !r.shelve.once && r.shelve.done && r.shelve.bank, r.shelve);
    ck('Drivers: market with offers, weekend plan moved to the weekend', r.drv.market && r.drv.offers && r.drv.plan, r.drv);
    ck('Staff: director market, facilities, no-money note', Object.values(r.staff).every(Boolean), r.staff);
    ck('Money: board and sponsors', r.fin.board && r.fin.cash, r.fin);
    ck('pit wall: running order with both cars marked', r.pw.rows >= 2 && r.pw.lead, r.pw);
    ck('race report names the team\'s cars, no stand-in line', r.news.team && r.news.noStand, r.news);
    ck('menu: a manager save shows the team principal, not reserve', r.menu.tp && r.menu.noReserve, r.menu);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 500))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
