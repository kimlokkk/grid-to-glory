/* 2.66.0: the spectator years in the driver's hub style (src/svw162.js). */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage({ viewport: { width: 390, height: 844 } }); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready); await pg.evaluate(() => { P3.on = false; });   /* the older phone screens: they stand in when the 3.1 ones cannot be used (qa/p3p.js has the new ones) */
    const r = await pg.evaluate(() => {
      const o = {}, app = () => document.getElementById('app'), q = s => app().querySelectorAll(s).length, act = a => !!app().querySelector('[data-act="' + a + '"]');
      const clean = () => !/undefined|NaN|\[object/.test(app().innerHTML), wide = () => document.documentElement.scrollWidth <= 392;
      seedRnd(162); S = newProCareer('QA Svw', 'pace', 7, 'f1'); closeModal();
      while (S.round < seasonRounds(S)) sitRace(S);
      A['retire'](); render(); A['mgr-enter'](); UI.screen = 'hub'; render();
      o.over = q('.svw-hub .hp-hero.done') === 1 && act('mgr-winter') && !act('mgr-race'); A['mgr-winter']();
      /* the frame: the driver hub's */
      o.frame = q('.hub6.svw-hub') === 1 && q('.svw-hub .snav nav button') === 6 && q('.svw-hub .bnav button') === 5 && q('.svw-hub .htop') === 1;
      o.home = q('.hp.svw .hp-hero') === 1 && act('mgr-race') && act('mgr-ff') && q('.svw-lic') === 1 && q('.hp-tower li') === 6 && q('.svw-j') >= 1 && /QA Svw/.test(app().querySelector('.svw-lic').textContent);
      o.homeClean = clean() && wide();
      /* every tab */
      o.tabs = {};
      ['season', 'cars', 'staff', 'career', 'settings', 'home'].forEach(t => { A['svw-tab']({ v: t }); o.tabs[t] = { on: !!app().querySelector('.svw-hub [data-v="' + t + '"].on'), len: app().querySelector('.hmain').textContent.length, clean: clean(), wide: wide() }; });
      A['svw-tab']({ v: 'season' }); o.season = q('.hub-sections') === 1 && q('.sc-head .svw-ss') === 1 && act('mgr-race') && !/data-act="tab"/.test(app().innerHTML);
      A['hub-section']({ v: 'standings' }); o.stand = q('.svw-hub') === 1 && q('.svw-hub [data-v="season"].on') >= 1 && /Championship · /.test(app().textContent); A['hub-section']({ v: 'calendar' });
      A['svw-tab']({ v: 'cars' }); o.cars = q('.svw-cp .cp-row') >= S.teams.length && q('.svw-car') === S.teams.length && !/>YOU</.test(app().innerHTML);
      A['svw-tab']({ v: 'staff' }); o.staff = q('.svw-pl .cp-row') === S.teams.length && q('.svw-pw') === S.teams.length && q('.svw-pw.weak') === 3;
      A['svw-tab']({ v: 'career' }); o.career = q('.svw-rec') === 1 && act('hof-export') && act('sp-open');
      A['svw-tab']({ v: 'home' });
      /* the story pack between jobs, the rating preview, the reserve-year sim blocked */
      const pk = storyPackText('latest'), f1 = svwF1(S);
      o.pack = /## THE WAIT\n/.test(pk) && pk.indexOf('as a driver in F1: ' + f1.ti + ' world titles, ' + f1.w + ' wins') > 0 && !/titles as a driver\)/.test(pk) && /Jobs to watch/.test(pk) && /by the winter before S\d+/.test(pk);
      o.pv = app().querySelector('.svw-lic .hp-lic-ovr').textContent; o.preview = /^TP~\d+fromS\d+$/.test(app().querySelector('.svw-lic .hp-lic-ovr').textContent.replace(/\s+/g, ''));
      const rd0 = S.round; o.legacy = careerLegacyIdle(S, 'simulator') === false && S.round === rd0;
      const r0 = S.round; A['mgr-race']({ lights: '1' }, app().querySelector('[data-act="mgr-race"]')); o.race = S.round === r0 + 1 && q('.svw-pod') === 1 && q('.svw-pod [data-act="sp-open"]') === 1;
      const rec = S.rr[S.rr.length - 1], pk1 = storyPackText('latest'); o.full = rec.s === S.season && rec.r === r0 && rec.qs && rec.qs.length === 3 && rec.lg && rec.lg.length > 5 && /### Round \d+/.test(pk1) && /Qualifying Q3/.test(pk1) && /Race log:\n  L1 /.test(pk1) && !/Race log: not recorded/.test(pk1);
      const sk = app().querySelector('.svw-skip'), r1 = S.round; sk.click(); o.arm = S.round === r1 && sk.classList.contains('armed') && /Tap again/.test(sk.textContent); sk.click();
      o.ff = S.round === seasonRounds(S) && act('mgr-winter') && !act('mgr-race');
      o.acts = (S.mgr.acts || []).map(a => a[0]).join(','); const s0 = S.season; A['mgr-winter'](); o.winter = S.season === s0 + 1 && S.round === 0 && q('.svw-hub') === 1;
      /* an offer: answer first, then the team view */
      while (S.round < seasonRounds(S)) mgrRace(S); endSeason(S); startNewSeason(S, null, null);
      const cap = SPC.cap; SPC.cap = 0; if (!S.mgr.offer && S.mgr.stage === 'pool') spcCall(S, S.season); SPC.cap = cap; render();
      o.offerState = { stage: S.mgr.stage, offer: !!S.mgr.offer };
      o.offer = !!S.mgr.offer && q('.svw-offer') === 1 && act('mgr-accept') && act('mgr-decline') && !act('mgr-race') && q('.svw-hold') === 1 && clean() && wide();
      /* the old page is one switch away */
      SVW.off = true; render(); o.off = q('.svw-hub') === 0 && q('.spc-tabs') === 1; SVW.off = false; render();
      A['mgr-accept'](); render(); o.accept = !!mgrTeam(S) && !S.mgr.offer && q('.svw-hub') === 0;
      return o;
    });
    ck('the driver hub frame: side menu, top bar, bottom bar with five tabs; the season just ended offers the winter', r.frame && r.over, r);
    ck('home: race hero with watch and skip, paddock pass, timing tower, jobs to watch', r.home && r.homeClean, r);
    ck('every tab renders, is marked on, no undefined or NaN, no sideways scroll', Object.values(r.tabs).every(t => t.on && t.len > 40 && t.clean && t.wide), r.tabs);
    ck('season tab is the driver\'s (sections, standings) with a spectator\'s numbers and the watch button; career tab: record, story pack, Hall of Fame', r.season && r.stand && r.career, r);
    ck('story pack: the F1 record, THE WAIT (call, rating, jobs, ties); pass shows the rating to come; reserve-year sim blocked', r.pack && r.preview && r.legacy, r);
    ck('cars: pace ladder with no car of your own, a card per car; pit walls: principal ladder, a card per team, three jobs to watch', r.cars && r.staff, r);
    ck('a watched race is recorded in full: the story pack has Q1-Q3 and the race log; story pack button on the last-race card', r.full, r);
    ck('watch runs one race and shows the podium; skip asks for a second tap, then runs to the end; the winter starts the next season', r.race && r.arm && r.ff && r.winter && r.acts === 'winter,race,ff', r);
    ck('an offer comes first and holds the race; off switch restores the old page; accepting opens the team view', r.offer && r.off && r.accept, r);
  } catch (e) { errors.push(e.message); }
  finally { await browser.close(); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors));
})();
