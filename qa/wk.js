/* 3.0-c2 (2.29.0): the weekend plan for both cars (src/wk121.js): practice programme and qualifying runs. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage(); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready); await pg.evaluate(() => { P3.on = false; });   /* the older console: it stands in when the 3.0 screens cannot be used (qa/p3.js, qa/p3w.js test those) */
    const r = await pg.evaluate(() => {
      const o = {};
      seedRnd(3); S = mgrNewCareer('QA Weekend', 'eng'); closeModal(); o.none = !wkSetProg(S, 'x', 'quali');
      mgrTakeOpen(S, S.mgr.open[0]); const t = mgrTeam(S), my = S.drivers.filter(d => d.team === t.id), d = my[0], other = S.drivers.find(x => x.team !== t.id);
      UI.screen = 'hub'; UI.mtab = 'hq'; render(); A['mw-go0'](); const txt = document.querySelector('.app').textContent; UI.mw = null; UI.screen = 'hub'; o.card = /Programme/.test(txt) && my.every(x => txt.toLowerCase().includes(x.name.toLowerCase()));
      const ci = S.cal[S.round], q = p => { wkSetProg(S, d.uid, p); seedRnd(9); const Q = qkInit(S, ci, 0); return { b: Q.base[d.id].t, s: Q.setupD[d.id], ob: Q.base[other.id].t }; };
      const a = q('auto'), qq = q('quali'), rr = q('race');
      o.prog = { q: +(qq.b - a.b).toFixed(3), qr: +(qq.s - a.s).toFixed(3), r: +(rr.b - a.b).toFixed(3), rr: +(rr.s - a.s).toFixed(3), other: a.ob === qq.ob && a.ob === rr.ob };
      wkSetProg(S, d.uid, 'auto');
      const Q = qkInit(S, ci, 0); wkSetQl(S, d.uid, 'mid', true);
      const p1 = qlAiPlan(Q, d.id, 0), p3 = qlAiPlan(Q, d.id, 2); wkSetQl(S, d.uid, 'late', false); const pl = qlAiPlan(Q, d.id, 1);
      const po = qlAiPlan(Q, other.id, 0), po2 = (() => { wkSetQl(S, d.uid, 'auto', null); return qlAiPlan(Q, other.id, 0); })();
      o.ql = { p1, p3, pl, same: JSON.stringify(po) === JSON.stringify(po2) };
      wkSetQl(S, d.uid, 'mid', true); wkSetProg(S, my[1].uid, 'race'); const r0 = S.round; mgrRace(S);
      o.next = { round: S.round === r0 + 1, fresh: Object.keys(wkState(S).prog).length === 0 && Object.keys(wkState(S).ql).length === 0, valid: worldValidate(S) };
      return o;
    });
    ck('the weekend plan opens only once the player runs a team, and shows both drivers', r.none && r.card, r);
    ck('practice: one-lap trim -0.036 s in qualifying, +0.018 s in the race; long runs +0.024 / -0.030; other teams untouched', r.prog.q === -0.036 && r.prog.qr === 0.018 && r.prog.r === 0.024 && r.prog.rr === -0.03 && r.prog.other, r.prog);
    ck('qualifying: mid-session in Q1 (two runs in Q3), one late run, the tow; other teams keep their own plan', r.ql.p1.runs === 'mid' && r.ql.p1.tow === true && r.ql.p3.runs === 2 && r.ql.pl.runs === 1 && r.ql.pl.tow === false && r.ql.same, r.ql);
    ck('the plan is for its round: the next round starts on Auto; the race with a plan is valid', r.next.round && r.next.fresh && r.next.valid, r.next);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 500))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
