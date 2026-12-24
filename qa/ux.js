/* 2.73.0: manager quality pass (src/ux169.js): grid markets, the full director market with former drivers, your drivers' files,
   the Season tab, the research card, parts for both cars at the AI's price. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage({ viewport: { width: 390, height: 844 } }); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready); await pg.evaluate(() => { P3.on = false; });   /* the older phone screens: they stand in when the 3.1 ones cannot be used (qa/p3p.js has the new ones) */
    const r = await pg.evaluate(() => {
      const o = {}, app = () => document.getElementById('app'), side = () => document.documentElement.scrollWidth <= window.innerWidth + 1;
      seedRnd(7); S = mgrNewCareer('QA Ux', 'eng'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]); UI.screen = 'hub';
      const t = offMyTeam(S), N = S.season;
      /* 1. grids */
      UI.mtab = 'drv'; render(); const rail = app().querySelector('.sct-rail');
      o.sctGrid = !!rail && getComputedStyle(rail).display === 'grid' && rail.querySelectorAll('.sct-c').length >= 4 && rail.querySelectorAll('.sct-c')[1].getBoundingClientRect().top === rail.querySelectorAll('.sct-c')[0].getBoundingClientRect().top && side();
      /* 2. the director market: everyone free, former drivers */
      const pool = leadPool(S);
      const ret = { name: 'Qa Feedback', nat: 'MY', age: 36, s: N - 1, fb: 90, cons: 80, league: 'f1', sh: [1, 2, 3, 4, 5, 6].map(k => ({ s: N - 1 - k, t: t.short, pos: 8, wins: 0, pts: 20 })), cs: { starts: 120, wins: 1, titles: 0 } };
      const low = Object.assign({}, ret, { name: 'Qa Lowfb', fb: 70 });
      S.retired.push(ret, low); UX.exTD.chance = 1; EXD.on = false;   /* 2.88.0: who applies and when is tested in exd.js */
      const got = uxExTD(S, N + 1);
      o.exTD = got.length === 1 && got[0].name === 'Qa Feedback' && got[0].exTD && pool.td.indexOf(got[0]) >= 0 && ret.td === N + 1 && !low.td && S.news.some(n => /returns as a technical director candidate/.test(n.head || ''));
      o.exTDnotTP = exTPJoin(S, N + 1).every(p => p.name !== 'Qa Feedback');
      EXD.on = true; o.exTDrating = leadR('td', got[0]) >= 50;
      UI.mtab = 'staff'; render(); const mk = app().querySelector('.stf-mk');
      o.tdAll = !!mk && mk.querySelectorAll('.stf-c').length === pool.td.length && pool.td.length > 6 && getComputedStyle(mk).display === 'grid' && side();
      o.tdChip = /Ex-F1 driver/.test(mk.innerHTML);
      o.poolSize = LEADP.pool.td === UX.tdPool;
      /* 3. your drivers' files */
      UI.mtab = 'drv'; render(); const v = worldView(S, 'f1'), bs = [...app().querySelectorAll('.mood [data-act="pd-driver"]')];
      o.prof = bs.length === 2 && bs.every((b, k) => v.drivers[+b.dataset.v.split(':')[1]] === mwMine(S, t)[k]);
      bs[0].click(); o.profOpen = !!document.querySelector('#modal .pd42'); closeModal();
      o.scout = app().querySelectorAll('.mood [data-act="sct-open"]').length === 2;
      /* 4. the Season tab */
      UI.mtab = 'sea'; render(); const nav = [...app().querySelectorAll('.bnav button')];
      o.seaTab = nav.length === MHQ.tabs.length && nav.length === 7 && /* 2.82: You */  nav.some(b => b.dataset.v === 'sea' && b.classList.contains('on')) && new Set(nav.map(b => Math.round(b.getBoundingClientRect().top))).size === 1;
      const sh = app().innerHTML; o.seaBody = /data-act="hub-section"/.test(sh) && !/data-act="svw-tab"/.test(sh) && !/data-act="mgr-race"/.test(sh) && !/data-act="tab"/.test(sh) && side();
      A['hub-section']({ v: 'standings' }); o.seaView = UI.mtab === 'sea' && /hub-section/.test(app().innerHTML);
      UI.mtab = 'hq'; render(); o.hqBack = !!app().querySelector('[data-act="mhq-tab"][data-v="sea"]');
      /* 5. research */
      offState(S).rs = 'next'; mgrRace(S); mgrRace(S); try { closeModal(); } catch (e) { } UI.screen = 'hub'; UI.mtab = 'car'; render();
      const rs = t.dev.rs, rc = app().querySelector('.ux-rs');
      o.rsStore = rs.eh && rs.eh.length === 2 && rs.eh[1] >= rs.eh[0];
      o.rsCard = !!rc && /Banked for S/.test(rc.textContent) && /Against the grid/.test(rc.textContent) && /\+[0-9.]+s/.test(rc.textContent) && rc.querySelectorAll('.ux-hist i').length === seasonRounds(S);
      o.rsGo = /Moving to 60%|At your setting: 60%/.test(app().querySelector('.ux-go').textContent);
      /* 6. parts for both cars */
      const st = prtState(S), it = { id: 9901, p: 'fw', k: 'aero', est: 1, g: 0.4, cars: [], sz: 1, rush: false, big: false, r: st.rc };
      st.ready.push(it); const one = prtBuildCost(S, t, it, false); PRT._pair = true; const pr = prtBuildCost(S, t, it, false); PRT._pair = false;
      o.price = Math.abs(pr / one - UX.pairCost / PRT.carCost) < 1e-9;
      render(); o.bothBtn = !!app().querySelector('[data-act="prt-b2"][data-v="9901|0"]') && side();
      t.fin.cash += 100; const c0 = t.fin.cash; A['prt-b2']({ v: '9901|0' });
      o.both = it.cars[0] === 'q' && it.cars[1] === 'q' && Math.abs(c0 - t.fin.cash - 2 * pr) < 1e-6;
      const it2 = Object.assign({}, it, { id: 9902, cars: [], pair: 0 }); st.ready.push(it2); const c1 = t.fin.cash; prtBuild(S, t, 9902, 0, false);
      o.single = Math.abs(c1 - t.fin.cash - one) < 1e-6 && !it2.pair;
      const it3 = Object.assign({}, it, { id: 9903, cars: [], pair: 0, r: st.rc - 1 }); st.ready = [it3]; const c2 = t.fin.cash; prtRound(S, S.round);
      o.auto = it3.cars[0] && it3.cars[1] && it3.pair && Math.abs(c2 - t.fin.cash - 2 * pr) < 1e-6;
      return o;
    });
    ck('Scouting cards in a grid', r.sctGrid, r);
    ck('A high-feedback ex-driver becomes a director candidate', r.exTD);
    ck('...and not a principal candidate too', r.exTDnotTP);
    ck('...with a real rating', r.exTDrating);
    ck('Every free director listed, as a grid', r.tdAll);
    ck('Ex-F1 driver tag on his card', r.tdChip);
    ck('Director pool raised', r.poolSize);
    ck('Dressing room: full profile for each driver', r.prof);
    ck('Full profile opens the paddock file', r.profOpen);
    ck('Dressing room: scout report', r.scout);
    ck('Season tab in the bottom bar (one row)', r.seaTab);
    ck('Season tab shows the season screen, no driver links', r.seaBody);
    ck('Season sub-views stay on the tab', r.seaView);
    ck('Back to HQ', r.hqBack);
    ck('Research estimate stored each race', r.rsStore);
    ck('Research card: banked, grid, last race, split', r.rsCard);
    ck('Research card: where the split is heading', r.rsGo);
    ck('Both cars at the AI price', r.price);
    ck('Both-cars buttons', r.bothBtn);
    ck('Build both charges the pair price', r.both);
    ck('One car first is still 55%', r.single);
    ck('The engineers build both at the pair price', r.auto);
  } catch (e) { errors.push(String(e)); }
  rows.forEach(x => console.log((x.p ? 'PASS ' : 'FAIL ') + x.n + (x.p ? '' : ' ' + JSON.stringify(x.d || '').slice(0, 500))));
  if (errors.length) console.log('ERRS ' + JSON.stringify(errors));
  console.log('RESULT ' + rows.filter(x => x.p).length + '/' + rows.length);
  await browser.close();
})();
