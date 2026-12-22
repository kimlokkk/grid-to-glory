/* 2.88.0 (src/exd190.js): former drivers earn the top jobs (few apply, they learn first, a name counts for less, results decide renewals); no quota; the player is outside it */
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
      const N = S.season + 1, ex = { ns: 12, st: 240, w: 30, ti: 2, tm: '', sh: [] };
      const G = JSON.stringify(S), fresh = () => { S = JSON.parse(G); return S.teams.filter(t => !t.dev.tp.me); }; let T = fresh();
      /* who applies: a fixed few, after three winters, one a winter */
      const old = (n, s) => ({ name: n, nat: 'GB', age: 38, exitSeason: s, exitReason: 'Retired', league: 'f1', cs: { starts: 240, wins: 60, titles: 4 }, sh: [1, 2, 3, 4, 5, 6, 7].map(k => ({ s: k, league: 'f1', t: S.teams[2].short })), fb: 90, cons: 88, pace: 85, race: 84, wet: 80, tyre: 86 });
      const names = [...Array(200)].map((_, i) => 'Old Racer ' + i), w = names.filter(n => exdWants(n, 'tp')); o.want = w.length / 200;
      S.foc.backDone = 1; const join = (list, s) => { S.retired = list.map(n => old(n, s)); return exTPJoin(S, N).map(p => p.name); };
      o.no = join(names.filter(n => !exdWants(n, 'tp')).slice(0, 40), N - 4).length; o.soon = join(w, N - 1).length; o.yes = join(w, N - 4); o.yesOK = o.yes.length === 1 && w.includes(o.yes[0]); o.kept = [EXTP.gapMin, EXTP.gapMax, EXTP.max, S.retired.length === w.length];
      /* a name opens the door: ties and reputation count for less, and the record itself is untouched */
      T = fresh(); const mk = (n, r, x) => ({ gen: 1, name: n, nat: 'GB', age: 45, skill: leadMul('tp', r), loy: 0.5, pot: 80, peak: 50, status: 'free', hist: [], idle: 0, amb: 1, exd: x ? ex : undefined }), t9 = T[0], rank = {}; S.teams.forEach((t, i) => rank[t.id] = i + 1);
      const duel = on => { EXD.on = on; let n = 0; for (let k = 0; k < 40; k++) { seedRnd(900 + k); const a = mk('Champion', 50, 1), b = mk('Engineer', 68, 0); a.rep = 100; a.exBond = {}; a.exBond[t9.id] = 20; const g = leadFill(S, N, 'tp', [{ p: a, from: -1 }, { p: b, from: -1 }], { [t9.id]: 1 }, rank); if (g[0].c.p === a) n++; if (a.exBond[t9.id] !== 20) o.bond = false; } EXD.on = true; return n; };
      const fit0 = tpsFit; tpsFit = () => 0;   /* the team's taste in style is another rule */ o.duel = [duel(false), duel(true)]; tpsFit = fit0;
      /* the market: career people waiting, one who waited two winters without a job has moved on, renewals look at results and at who is free */
      T = fresh(); leadPool(S).tp = [Object.assign(mk('Waited Long', 60, 1), { idle: 3, pid: 9001 }), Object.assign(mk('Just In', 60, 1), { idle: 0, pid: 9002 })]; const seen = [], k0 = tpsKeep; let first = null;
      const f1 = leadFill; leadFill = function (S, N, kind, pool) { if (kind === 'tp' && !first) first = { career: pool.filter(c => !c.p.exd && !c.p.me).length, long: pool.some(c => c.p.name === 'Waited Long'), just: pool.some(c => c.p.name === 'Just In') }; return f1.apply(this, arguments); };
      tpsKeep = function (S, t, p, N) { const v = k0.apply(this, arguments), q = p.skill; p.skill = leadMul('tp', 96); const hi = k0.apply(this, arguments); p.skill = leadMul('tp', 10); const lo = k0.apply(this, arguments); p.skill = q; seen.push([lo, hi]); return v; };
      T.forEach(t => t.dev.tp.con.end = S.season); seedRnd(4); S.mkt = S.mkt || {}; leadMarket(S, N); leadFill = f1; tpsKeep = k0; o.first = first; o.seen = seen; o.out = tpsKeep(S, T[1], T[1].dev.tp, N) >= 0.5;
      /* backgrounds on screen */
      T = fresh(); const t0 = T[0], b = exdBg(leadPerson(S, t0.dev.tp, 'tp', t0), 'tp'); o.bg = b && leadStaffHTML({ k: 'tp', team: t0.id }).includes('Background: ' + b) && spPerson(S, t0.dev.tp, 'tp', t0).includes('background: ' + b) && uxTDChips(leadPool(S).td.find(p => !p.exd) || t0.dev.tdp).length > 1; o.b = b;
      /* a grid full of former drivers comes down over eight winters without a quota, every seat filled, one save on the way */
      const cnt = k => S.teams.filter(t => exdIs(exdSeat(t, k))).length;
      S = JSON.parse(G); seedRnd(3); S.teams.forEach((t, i) => { if (!t.dev.tp.me) t.dev.tp.exd = ex; }); o.run = [cnt('tp')]; o.seats = true;
      for (let y = 0; y < 8; y++) { while (S.round < seasonRounds(S)) { mgrRace(S); closeModal(); } A['mgr-winter']({}); closeModal(); if (y === 2) S = migrate(JSON.parse(JSON.stringify(S))); o.run.push(cnt('tp')); o.seats = o.seats && S.teams.every(t => t.dev.tp && t.dev.tdp && t.dev.tp.con); }
      return o;
    });
    ck('few retired drivers want it, always the same ones', r.want > 0.05 && r.want < 0.3 && r.no === 0, r); ck('they learn first: nobody the winter after stopping, one a winter later on', r.soon === 0 && r.yesOK, r); ck('the old settings and the list of retired drivers are put back', r.kept.join() === '1,2,2,true', r.kept);
    ck('a famous name no longer beats a clearly better career person', r.duel[0] > 25 && r.duel[1] < 15 && r.bond !== false, r.duel); ck('career people are waiting; two winters without a job and he moves on', r.first && r.first.career >= 7 && !r.first.long && r.first.just, r.first);
    ck('renewals: a weak one with better people free is kept less often; outside the market nothing changes', r.seen.length > 2 && r.seen.every(x => x[0] < x[1] * 0.5) && r.out, r.seen); ck('backgrounds in the file, the market and the story pack', r.bg, r);
    ck('a full grid comes down over the winters, every seat filled', r.run[0] >= 8 && r.run[8] <= r.run[0] - 3 && r.seats, r.run);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 900))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + Math.max(8, rows.length)); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
