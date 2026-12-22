/* 2.88.0 (src/exd190.js): former drivers fill a few of the top jobs, career people the rest; the player is never held back */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage(); pg.on('pageerror', e => errors.push(e.message)); await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready);
    const r = await pg.evaluate(() => {
      const o = {}; render = function () { }; save = function () { };
      seedRnd(5); S = mgrNewCareer('QA Bosses', 'drv'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]); mgrRace(S); closeModal();
      const N = S.season + 1, me = mgrPerson(S), ex = { ns: 12, st: 240, w: 30, ti: 2, tm: '', sh: [] }, ai = S.teams.filter(t => t.dev.tp !== me), rank = {}; S.teams.forEach((t, i) => rank[t.id] = i + 1);
      const mk = (n, r, x) => ({ gen: 1, name: n, nat: 'GB', age: 45, skill: leadMul('tp', r), loy: 0.5, pot: 80, peak: 50, status: 'free', hist: [], idle: 0, amb: 1, exd: x ? ex : undefined });
      const G = JSON.stringify(S), fresh = () => { S = JSON.parse(G); S.teams.forEach(t => { if (t.dev.tp && !t.dev.tp.me) delete t.dev.tp.exd; }); return S.teams.filter(t => !t.dev.tp.me); };
      const fill = (T, list, k) => { const open = {}; T.forEach(t => open[t.id] = 1); return leadFill(S, N, k || 'tp', list, open, rank); }, L = p => ({ p, from: -1 });
      /* six open seats, every candidate in the list a former driver: three get in, career people take the rest */
      let T = fresh().slice(0, 6), list = [...Array(9)].map((_, i) => L(mk('Racer ' + i, 60 + i, 1))), g = fill(T, list); o.cap = [g.length, g.filter(a => a.c.p.exd).length]; o.top = list.filter(c => !c.p.exd).length;
      /* the cap is full already: none, unless he is truly good */
      T = fresh(); T.slice(0, 3).forEach(t => t.dev.tp.exd = ex); g = fill(T.slice(4, 7), [...Array(6)].map((_, i) => L(mk('Late ' + i, 70, 1)))); o.full = g.filter(a => a.c.p.exd).length;
      T = fresh(); T.slice(0, 3).forEach(t => t.dev.tp.exd = ex); const st = mk('Star Racer', 96, 1); st.rep = 90; g = fill(T.slice(4, 7), [L(st)]); o.star = g.some(a => a.c.p === st);
      /* the player is a candidate whatever the count */
      T = fresh(); T.slice(0, 5).forEach(t => t.dev.tp.exd = ex); const y = mk('You', 50, 1); y.me = 1; const lst = [L(y)]; o.me = exdPool(S, 'tp', lst, {}).length === 1 && !exdBg(y, 'tp');
      /* directors: two */
      T = fresh().slice(0, 5); g = fill(T, [...Array(7)].map((_, i) => { const p = mk('Eng ' + i, 60, 1); p.skill = leadMul('td', 60 + i); return L(p); }), 'td'); o.td = g.filter(a => a.c.p.exd).length;
      /* renewals: less often only when over the cap */
      T = fresh(); const q = T[0].dev.tp; q.exd = ex; q.skill = leadMul('tp', 55); const k1 = tpsKeep(S, T[0], q, N); T.slice(1, 5).forEach(t => t.dev.tp.exd = ex); const k2 = tpsKeep(S, T[0], q, N); o.keep = [k1, k2]; o.join = exTPJoin(S, N).length;
      /* backgrounds on screen */
      T = fresh(); const t0 = T[0], b = exdBg(leadPerson(S, t0.dev.tp, 'tp', t0), 'tp'); o.bg = b && leadStaffHTML({ k: 'tp', team: t0.id }).includes('Background: ' + b) && spPerson(S, t0.dev.tp, 'tp', t0).includes('background: ' + b) && uxTDChips(leadPool(S).td.find(p => !p.exd) || t0.dev.tdp).length > 1; o.b = b;
      /* off: the old market */
      EXD.on = false; T = fresh().slice(0, 6); g = fill(T, [...Array(9)].map((_, i) => L(mk('Racer ' + i, 60 + i, 1)))); o.off = g.filter(a => a.c.p.exd).length; EXD.on = true;
      /* a grid full of former drivers comes down over six winters, every seat filled, one save on the way */
      S = JSON.parse(G); seedRnd(3); S.teams.forEach((t, i) => { if (!t.dev.tp.me && i < 9) { t.dev.tp.exd = ex; } }); o.run = [exdCount(S, 'tp')];
      for (let y = 0; y < 6; y++) { while (S.round < seasonRounds(S)) { mgrRace(S); closeModal(); } A['mgr-winter']({}); closeModal(); if (y === 2) S = migrate(JSON.parse(JSON.stringify(S))); o.run.push(exdCount(S, 'tp')); o.seats = (o.seats !== false) && S.teams.every(t => t.dev.tp && t.dev.tdp && t.dev.tp.con); o.tdr = Math.max(o.tdr || 0, exdCount(S, 'td')); }
      return o;
    });
    ck('six seats, only former drivers waiting: three get in, career people fill the rest', r.cap[0] === 6 && r.cap[1] === 3 && r.top >= 6, r); ck('cap full: no more', r.full === 0, r); ck('a truly good one is hired on merit', r.star, r);
    ck('the player is never held back', r.me, r); ck('directors: two at most', r.td >= 1 && r.td <= 2, r); ck('renewed less often only over the cap; no new ones join', r.keep[1] < r.keep[0] * 0.5 && r.join === 0, r.keep);
    ck('backgrounds in the file, the market and the story pack', r.bg, r); ck('switched off: the old market', r.off === 6, r); ck('a full grid comes down over the winters, every seat filled', r.run[0] >= 7 && r.run[6] <= 5 && r.seats && r.tdr <= 4, r);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 900))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + Math.max(9, rows.length)); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
