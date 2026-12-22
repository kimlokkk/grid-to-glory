/* 2.85.0 (src/dgo187.js): taking over an engineers' pick keeps every hour; a reminder before the race for parts and picks left open */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    await Promise.all([[390, 844, 'phone'], [1440, 900, 'pc']].map(async ([w, h, tag]) => {
      const s = tag + ': ', pg = await browser.newPage({ viewport: { width: w, height: h } }); pg.on('pageerror', e => errors.push(e.message));
      await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready);
      const r = await pg.evaluate(() => {
        const tap = q => { UI.modalT = -1e4; document.querySelector(q).click(); };   /* past the double-tap guard of a new sheet */
        const o = {}, md = () => (document.querySelector('#modal') || { textContent: '' }).textContent, near = (a, b) => Math.abs(a - b) < 1e-9;
        seedRnd(5); S = mgrNewCareer('QA Office', 'eng'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]); for (let i = 0; i < 2; i++) { mgrRace(S); closeModal(); }
        const t = offMyTeam(S), st = prtState(S); t.fin.cash = 200; UI.screen = 'hub'; UI.mtab = 'car';
        /* a part leaves the tunnel with spare hours: the engineers' pick carries them */
        st.des = { p: 'rw', f: 'bal', rush: false, done: prtNeed(S, { p: 'rw' }) + 0.3, auto: false, lock: true }; mgrRace(S); closeModal();
        const it = st.ready[st.ready.length - 1], done = st.des.done, oth = st.des.p === 'fl' ? 'sus' : 'fl'; o.pre = { auto: st.des.auto === true, done: done > 0.3, wait: it && !it.cars[0] };
        /* the reminder instead of the race */
        const R = S.round; A['mgr-race']({}); o.rem = { stop: S.round === R, part: /Your factory is waiting/.test(md()) && /Build both/.test(md()), pick: /The engineers picked the/.test(md()), fits: document.documentElement.scrollWidth <= innerWidth + 1 && [...document.querySelectorAll('.dgo ~ .dcf-rs .btn')].every(b => b.getBoundingClientRect().right <= innerWidth) };
        /* build from it: both cars, the money once, on the cars two rounds on */
        const c0 = t.fin.cash, c = 2 * prtBuildCost(S, t, it, false); tap('[data-act="dgo-build"]');
        o.build = { q: it.cars[0] === 'q' && it.cars[1] === 'q', paid: Math.abs(c0 - t.fin.cash - c) < 1e-6, still: /The engineers picked/.test(md()) && !/Build both/.test(md()), hold: S.round === R };
        /* choose: the Car tab, the sheet says all kept, and they are */
        tap('[data-act="dgo-car"]'); o.car = UI.mtab === 'car' && !md(); A['prt-p']({ v: oth });
        o.sheet = { kept: /already in, all kept/.test(md()) && !/half of/.test(md()), plan: near(dcfPlan(S, t, UI.dcf).keep, done) }; A['dcf-go'](); o.take = { all: near(st.des.done, done), p: st.des.p === oth, lock: st.des.lock === true };
        /* your own design and nothing to build: straight to the race */
        A['mgr-race']({}); o.free = S.round === R + 1; closeModal();
        /* leave it to them: asked once, then the engineers order it as before */
        st.des = { p: 'rw', f: 'bal', rush: false, done: prtNeed(S, { p: 'rw' }) + 0.1, auto: false, lock: true }; mgrRace(S); closeModal(); const R2 = S.round, i2 = st.ready[st.ready.length - 1];
        A['mgr-race']({}); const asked = S.round === R2 && /factory is waiting/.test(md()); tap('[data-act="dgo-go"]'); o.leave = { asked, ran: S.round === R2 + 1, built: i2.cars[0] === 'q' && i2.cars[1] === 'q' }; closeModal();
        if (st.des.auto) st.des.done = 0; render(); A['mgr-race']({}); o.once = { ran: S.round === R2 + 2, key: st.gk }; closeModal();
        /* the weekend button too, with too little money: no build button */
        st.des = { p: 'rw', f: 'bal', rush: false, done: prtNeed(S, { p: 'rw' }) + 0.1, auto: false, lock: true }; mgrRace(S); closeModal(); t.fin.cash = 0; A['mw-go0']({}); o.poor = { ask: !UI.mw && /Not enough money/.test(md()), none: !document.querySelector('[data-act="dgo-build"]') };
        tap('[data-act="dgo-go"]'); o.wk = !!UI.mw && UI.screen === 'mw';
        /* a save from before 2.85: the lost half comes back once, also after a race; nothing after a cancel or for a 2.85 save */
        const mk = (ver, half, k) => { const g = JSON.parse(JSON.stringify(S)); delete g.mgr.dgoFix; g.appVer = ver; g.round = 5; g.mgr.prt.s = g.season; g.mgr.prt.hrsLast = 0.45; g.mgr.prt.des = { p: 'fl', f: 'bal', rush: false, done: half + k * 0.45, auto: false, lock: true, at: 5 - k }; return g; };
        const f = (ver, half, k) => { const g = mk(ver, half, k), d = g.mgr.prt.des.done; const m = migrate(g), x = m.mgr.prt.des.done - d; return [x, migrate(m).mgr.prt.des.done - d]; };
        const a = f('2.84.0', 0.115, 0), b = f('2.84.0', 0.115, 1), c1 = f('2.84.0', 0, 1), d1 = f('2.85.0', 0.115, 0); o.fix = { now: near(a[0], 0.115) && near(a[1], 0.115), later: near(b[0], 0.115), cancel: near(c1[0], 0), neu: near(d1[0], 0) }; return o;
      });
      const all = x => Object.values(x).every(Boolean);
      ck(s + 'the race stops for a part to build and an engineers\' pick, and it fits', all(r.pre) && all(r.rem), r);
      ck(s + 'Build both orders the part for both cars and keeps the reminder for the design', all(r.build) && r.car, r.build);
      ck(s + 'taking over keeps every hour, and the sheet says so', all(r.sheet) && all(r.take), [r.sheet, r.take]);
      ck(s + 'nothing open: straight to the race; left to the engineers: asked once', r.free && all(r.leave) && r.once.ran, [r.free, r.leave, r.once]);
      ck(s + 'an older save gets its lost half back, once', all(r.fix), r.fix);
      ck(s + 'the race weekend asks too; no build button without the money', all(r.poor) && r.wk, r);
    }));
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 900))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + Math.max(12, rows.length)); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
