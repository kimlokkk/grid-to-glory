/* 2.41.1-2.41.2: the manager HQ and Staff tab in broadcast style (src/hqx135.js): garage banner, missions, driver cards, timing tower, paddock feed. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage({ viewport: { width: 390, height: 844 } }); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready); await pg.evaluate(() => { P3.on = false; });   /* the older phone screens: they stand in when the 3.1 ones cannot be used (qa/p3p.js has the new ones) */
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
      o.hero = !!Q('.hqx-hero [data-act="mw-go0"]') && QA('.hqx-lights i').length === 5 && QA('.hqx-tl div').length === 3 && !Q('.u85-next');
      const lr = S.rr.filter(x => x.s === S.season).pop(); o.recap = !!Q('.hqx-rec') && Q('.hqx-rec').textContent.includes(CIRCUITS[lr.ci].name) && Q('.hqx-rec .res').children.length === 2;
      o.trace = !!Q('.hqx-gar .hqx-tr2 path') && Q('.hqx-tr2').textContent.includes('now P' + rk);
      const ds2 = S.drivers.filter(d => d.team === t.id); let wa = 0, wb = 0; const A2 = mhqMyDrivers(S, t);
      S.rr.filter(x => x.s === S.season).forEach(r => { const a = r.c.find(x => x[0] === A2[0].name), b = r.c.find(x => x[0] === A2[1].name); if (!a || !b) return; const pa = a[2] || 99, pb = b[2] || 99; if (pa < pb) wa++; else if (pb < pa) wb++; });
      o.h2h = !!Q('.hqx-h2h') && QA('.hqx-h2h b').map(b => +b.textContent).join() === wa + ',' + wb;
      o.rich = QA('.hq3-dr').length === 2 && QA('.hq3-q').length === 2 && !!Q('.hq3-rd svg.ring') && !!Q('.hq3-vs .v') && !!Q('.hq3-feed') && !!Q('.hq3-rec') && !!Q('.hq3-ff[data-act="mgr-ff"]');
      /* the Staff tab in the same style */
      UI.mtab = 'staff'; render();
      const cards = QA('.stf-lead .stf-c'), mk = QA('.stf-mk .stf-c');
      o.stfLead = cards.length === 2 && cards[0].classList.contains('me') && cards.every(c => /gold|silver|bronze/.test(c.className));
      o.stfTier = cards.concat(mk).every(c => { const r = +c.querySelector('.r b').textContent; return c.classList.contains(r >= 80 ? 'gold' : r >= 65 ? 'silver' : 'bronze'); });
      o.stfMk = mk.length >= 3 && mk.every(c => c.querySelector('[data-act="off-td"]'));
      o.stfRest = !!Q('.stf .crw') && !!Q('.stf-fac svg') && !!Q('.stf-bp [data-act="fbl-plan"]') && QA('.stf-seg [data-act="off-inv"]').length === 4 && QA('.stf-bp .stf-pips').length === 3;
      A['off-inv']({ v: 'fac' }); o.stfInv = !!Q('.stf-seg button.on[data-v="fac"]');
      o.stfWide = document.documentElement.scrollWidth <= 390;
      /* 2.42.0: Drivers and Money */
      UI.mtab = 'drv'; render();
      o.drvCards = QA('.tab7-drs .hq3-dr').length === 2 && QA('.tab7-drs [data-act="drv-out"]').length + QA('.tab7-drs [data-act="drv-keep"]').length === 2;
      const mk2 = QA('.sct-rail .sct-c');   /* 2.69.0: the market is the Scouting rail */
      o.drvMk = mk2.length >= 5 && mk2.every(c => c.querySelector('[data-act="drv-sign"],[data-act="drv-cancel"]') && /\b(gold|silver|bronze|fog)\b/.test(c.className));
      A['drv-lvl']({ v: 'plus' }); o.drvLvl = !!Q('.tab7-ctl [data-act="drv-lvl"].on[data-v="plus"]'); A['mhq-y']({ v: 3 }); o.drvY = !!Q('.tab7-ctl [data-act="mhq-y"].on[data-v="3"]') && QA('[data-act="drv-sign"]').every(b => /\|3$/.test(b.dataset.v));
      o.drvWide = document.documentElement.scrollWidth <= 390;
      UI.mtab = 'fin'; render(); const fh = Q('.tab7').textContent;
      o.fin = !!Q('.tab7-bank') && Q('.tab7-bank .big').textContent === payTxt(t.fin.cash) && !!Q('.tab7-board svg') && Q('.tab7-tg').textContent.includes('P' + t.dev.target) && !!Q('.tab7-spg .gol-dots') && QA('.tab7-pt .tab7-b').length === 1 + (t.spxP.partners || []).length && /Board objective/i.test(fh);
      o.finWide = document.documentElement.scrollWidth <= 390;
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
    ck('race hero: weekend button, start lights, the three-day timeline', r.hero, r);
    ck('last-race recap: circuit and both cars', r.recap, r);
    ck('season trace of the constructors place in the garage banner', r.trace, r);
    ck('teammate race head to head counts', r.h2h, r);
    ck('2.41.4: rich cards for drivers, missions, R&D, VS, recap, paddock and the sim button', r.rich, r);
    ck('Staff: leadership rating cards, mine marked', r.stfLead, r);
    ck('Staff: card tier follows the rating (gold 80+, silver 65+, bronze)', r.stfTier, r);
    ck('Staff: director market cards with approach', r.stfMk, r);
    ck('Staff: crew, factory gauge, blueprint build card with level pips, 4-way winter money', r.stfRest, r);
    ck('Staff: picking the winter money marks it', r.stfInv, r);
    ck('Staff: no sideways scroll on a phone', r.stfWide, r);
    ck('Drivers: my two drivers as cards with their contract calls', r.drvCards, r);
    ck('Drivers: market as tiered cards with offer buttons', r.drvMk, r);
    ck('Drivers: pay and years controls set the offer', r.drvLvl && r.drvY, r);
    ck('Money: bank banner, board graphic with gauge, objective, sponsor goals, partner tiles', r.fin, r);
    ck('Drivers and Money: no sideways scroll on a phone', r.drvWide && r.finWide, r);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 500))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
