/* 2.80.0 (src/dcf182.js): a design starts only after a confirm sheet (hours, timing, gain, risk, cost), a confirmed design is
   locked until it is out of the tunnel (cancel loses every hour), and a works team sets its power unit's priority. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    for (const [w, h, tag] of [[390, 844, 'phone'], [1440, 900, 'pc']]) {
      const pg = await browser.newPage({ viewport: { width: w, height: h } }); pg.on('pageerror', e => errors.push(e.message));
      await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready); await pg.evaluate(() => { P3.on = false; });   /* the older console: it stands in when the 3.0 screens cannot be used (qa/p3.js, qa/p3w.js test those) */
      const r = await pg.evaluate((tag) => {
        const o = {}, q = s => [...document.querySelectorAll(s)], txt = s => (document.querySelector(s) || {}).textContent || '';
        seedRnd(11); S = mgrNewCareer('QA Dcf', 'eng'); closeModal();
        /* take a works team when one is open, so the power unit part can be checked too */
        const op = S.mgr.open.map(x => S.teams[x.team != null ? x.team : x]).filter(Boolean), wk = S.mgr.open.find(x => { const t = S.teams[x.team != null ? x.team : x]; return t && t.eng && t.eng.works; });
        mgrTakeOpen(S, wk || S.mgr.open[0]); for (let i = 0; i < 2; i++) { mgrRace(S); closeModal(); }
        const t = offMyTeam(S), st = prtState(S); UI.screen = 'hub'; UI.mtab = 'car'; render();
        /* 1. a tap opens the sheet and changes nothing yet */
        const d0 = JSON.stringify(st.des), other = st.des.p === 'rw' ? 'fw' : 'rw';
        A['prt-p']({ v: other }); const sh = txt('.mbox');
        o.sheet = { open: !!document.querySelector('.mbox .dcf'), same: JSON.stringify(st.des) === d0, hours: /Hours needed/i.test(sh) && /Out of the tunnel/i.test(sh), gain: /Gain to expect/i.test(sh), cost: /Build · both cars/i.test(sh), risk: /Risk: it cannot fail|Risk: it can fail/i.test(sh), lock: /locked until it is out of the tunnel/.test(sh), over: document.querySelector('.mbox').scrollWidth <= document.querySelector('.mbox').clientWidth + 1 };
        /* the sheet's gain follows focus and rush, and is the tile estimate */
        A['dcf-f']({ v: 'agg' }); A['dcf-rush'](); const pl = dcfPlan(S, t, UI.dcf), e = slgEst(S, t, other, 'agg', true);
        o.live = { f: UI.dcf.f, rush: UI.dcf.rush, g: pl.g, e: e.g, same: Math.abs(pl.g - e.g) < 1e-9 && pl.lo < pl.g && pl.hi > pl.g, txt: new RegExp('\\+' + e.g.toFixed(1)).test(txt('.mbox')), sameDes: JSON.stringify(st.des) === d0 };
        A['dcf-f']({ v: 'safe' }); const ps = dcfPlan(S, t, UI.dcf); o.safe = { exact: Math.abs(ps.lo - ps.g) < 1e-9 && Math.abs(ps.hi - ps.g) < 1e-9, txt: /exactly what the tunnel says/.test(txt('.mbox')) };
        A['dcf-f']({ v: 'bal' });
        /* 2. confirm: the design starts, the engineers' hours all kept (2.85), locked */
        const keep = st.des.done; A['dcf-go']();
        o.go = { p: st.des.p === other, f: st.des.f === 'bal', rush: st.des.rush === true, keep: Math.abs(st.des.done - keep) < 1e-9, lock: st.des.lock === true, auto: !st.des.auto, closed: !document.querySelector('.mbox') };
        /* 3. locked: no part, focus or rush change, no sheet */
        const d1 = JSON.stringify(st.des); A['prt-p']({ v: 'fl' }); A['prt-f']({ v: 'agg' }); A['prt-rush']({});
        o.locked = { same: JSON.stringify(st.des) === d1, noSheet: !document.querySelector('.mbox .dcf') };
        render(); o.card = { chip: /🔒 Locked/.test(txt('.prv-tun')), cancel: q('[data-act="dcf-cancel"]').length === 1, dim: q('.prv-parts.dcf-lk').length === 1 };
        /* 4. cancel asks first, then every hour is lost; the next design starts from zero */
        A['dcf-cancel'](); o.cancel = { ask: /hours? lost|lost/.test(txt('.mbox')) && q('[data-act="dcf-cancel-go"]').length === 1, still: !!st.des };
        A['dcf-cancel-go'](); o.cancel.gone = st.des === null; A['prt-p']({ v: 'sus' }); A['dcf-go'](); o.cancel.zero = st.des.p === 'sus' && st.des.done === 0 && st.des.lock;
        /* 5. out of the tunnel: the engineers' next pick is not locked, and can be taken over through the sheet */
        st.des.done = prtNeed(S, st.des); const nr = st.ready.length; mgrRace(S); closeModal();
        o.next = { out: st.ready.length > nr || st.made, auto: !!(st.des && st.des.auto), free: !(st.des && st.des.lock) };
        A['prt-p']({ v: 'fw' }); o.next.sheet = !!document.querySelector('.mbox .dcf'); A['dcf-go'](); o.next.took = st.des.p === 'fw' && st.des.lock && !st.des.auto;
        /* 6. the power unit: label and priority for a works team */
        render(); const works = !!dcfWorks(S, t), body = document.getElementById('app').textContent;
        o.pu = { works, team: t.short, panel: q('.dcf-pu').length, cust: /Customer power unit/.test(body), sup: /Your supplier designs it/.test(body), div: new RegExp(t.eng.sup + ' engine division builds it').test(body), btns: q('[data-act="dcf-pu"]').length };
        if (works) {
          const snap = JSON.stringify(S.mfr), eng0 = S.teams.map(x => x.car.engine), back = () => { S.mfr = JSON.parse(snap); S.teams.forEach((x, i) => { x.car.engine = eng0[i]; }); };
          const run = pf => { back(); S.mgr.puf = pf; const m = S.mfr.m[t.eng.sup], a = { pu: m.pu, rr: m.rr }; for (let i = 0; i < 6; i++) { seedRnd(70 + i); mfrRound(S); } return { pu: m.pu - a.pu, rr: m.rr - a.rr, eng: t.car.engine === m.pu }; };
          const P = run('pow'), B = run('bal'), R = run('rel'); o.pf = { P, B, R };
          back(); A['dcf-pu']({ v: 'rel' }); o.pf.set = S.mgr.puf === 'rel' && /Reliability/.test(txt('.dcf-pu .dcf-seg .on'));
          const others = () => Object.values(S.mfr.m).filter(m => m.name !== t.eng.sup && !m.gone && (!m.enter || m.enter <= S.season)).map(m => m.name);
          const step = pf => { back(); S.mgr.puf = pf; seedRnd(90); mfrRound(S); return others().map(k => S.mfr.m[k].pu + '/' + S.mfr.m[k].rr).join(); };
          o.pf.other = step('pow') === step('bal'); back(); S.mgr.puf = 'bal';
        }
        /* a customer team: no panel, the old note stays */
        const cu = S.teams.find(x => x.eng && !x.eng.works); o.custOK = !cu || !dcfWorks(S, cu);
        o.over = document.documentElement.scrollWidth <= window.innerWidth + 1;
        /* 7. an estimate changes nothing (2.79.2-2.79.4: know-how, the package count and the upgrade log grew on every view) */
        const kn0 = JSON.stringify(t.dev.kn), np0 = JSON.stringify(t.dev.np), L0 = S.upg.cur.L.length, gs = [0, 1, 2].map(() => slgEst(S, t, 'sus', 'bal', false).g);
        UI.mtab = 'car'; render(); render();
        o.pure = { same: gs[0] === gs[1] && gs[1] === gs[2], kn: JSON.stringify(t.dev.kn) === kn0, np: JSON.stringify(t.dev.np) === np0, L: S.upg.cur.L.length === L0 };
        /* the one-off repair of a save played on 2.79.3: junk rows out, know-how down to the grid average, count redone */
        const g = JSON.parse(JSON.stringify(S)); g.appVer = '2.79.3'; delete g.mgr.dcfFix; const gt = g.teams[t.id], r0 = gt.dev.np ? gt.dev.np.n : 0;
        const real = g.upg.cur.L.filter(x => x[1] === t.id && x[0] > 0 && !/w/.test(x[4] || '')).length;
        for (let i = 0; i < 7; i++) g.upg.cur.L.push([S.round, t.id, 'chassis', 5 + i / 10, 'r']); gt.dev.kn = gt.dev.kn || {}; gt.dev.kn.chassis = 1.5; gt.dev.np = { s: S.season, n: 30 };
        const ai = g.teams.filter(x => x !== gt && x.dev.kn && x.dev.kn.chassis != null).map(x => x.dev.kn.chassis), avg = ai.length ? ai.reduce((a, b) => a + b, 0) / ai.length : 1.5;
        const ok = dcfRepair(g);
        o.fix = { ok, rows: g.mgr.dcfFix.rows, kn: Math.abs(gt.dev.kn.chassis - Math.min(1.5, avg)) < 1e-3, np: gt.dev.np.n === real, once: !dcfRepair(g) };
        const g2 = JSON.parse(JSON.stringify(S)); g2.appVer = '2.79.1'; delete g2.mgr.dcfFix; g2.teams[t.id].dev.kn = g2.teams[t.id].dev.kn || {}; g2.teams[t.id].dev.kn.chassis = 1.5; dcfRepair(g2); o.fix.old = g2.teams[t.id].dev.kn.chassis === 1.5;
        return o;
      }, tag);
      const s = tag + ': ';
      ck(s + 'tapping a part opens the confirm sheet (hours, out of the tunnel, gain, risk, cost, lock note) and changes nothing yet', Object.values(r.sheet).every(Boolean), r.sheet);
      ck(s + 'focus and rush are set in the sheet; its gain is the tile estimate with a range (Safe: exact)', r.live.same && r.live.txt && r.live.f === 'agg' && r.live.rush && r.live.sameDes && r.safe.exact && r.safe.txt, { live: r.live, safe: r.safe });
      ck(s + 'confirm starts the design (hours kept) and locks it', Object.values(r.go).every(Boolean), r.go);
      ck(s + 'a locked design cannot switch part, focus or rush; the card shows the lock and a Cancel button', r.locked.same && r.locked.noSheet && r.card.chip && r.card.cancel && r.card.dim, { locked: r.locked, card: r.card });
      ck(s + 'cancel asks first, then every hour is lost; the next design starts from zero', r.cancel.ask && r.cancel.still && r.cancel.gone && r.cancel.zero, r.cancel);
      ck(s + 'out of the tunnel: the engineers\' next pick is free and can be taken over through the sheet', r.next.out && r.next.auto && r.next.free && r.next.sheet && r.next.took, r.next);
      ck(s + 'a works team: no "customer" labels, its engine division named, a Power / Balanced / Reliability control', r.pu.works && r.pu.panel === 1 && !r.pu.cust && !r.pu.sup && r.pu.div && r.pu.btns === 3 && r.custOK, r.pu);
      if (r.pf) ck(s + 'PU priority: Power develops faster and loses reliability, Reliability the reverse; the car follows; other makers unchanged', r.pf.P.pu > r.pf.B.pu && r.pf.B.pu > r.pf.R.pu && r.pf.R.rr > r.pf.B.rr && r.pf.B.rr > r.pf.P.rr && r.pf.P.eng && r.pf.R.eng && r.pf.set && r.pf.other, r.pf);
      ck(s + 'no sideways scroll', r.over, {});
      ck(s + 'an estimate changes nothing: same number every time, know-how, package count and upgrade log untouched by viewing the Car tab', Object.values(r.pure).every(Boolean), r.pure);
      ck(s + 'a save played on 2.79.2-2.79.4 is repaired once (junk log rows, know-how to the grid average, package count); older saves untouched', r.fix.ok && r.fix.rows === 7 && r.fix.kn && r.fix.np && r.fix.once && r.fix.old, r.fix);
    }
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 700))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
