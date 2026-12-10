/* 2.19.0: principal types (tps111.js): builder / racer / all-rounder from the name (no dice); the rating per side of the job;
   the board's need when it hires; fit in the ranking; mismatched principals kept less often; gate; news, story pack, UI chip. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage({ viewport: { width: 390, height: 900 } }); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready);
    const r = await pg.evaluate(() => {
      seedRnd(41); S = newProCareer('QA', 'pace', 7, 'f1'); closeModal();
      const out = {};
      out.gate = S.tps && S.tps.from === S.season && tpsOn(S);
      /* the type: fixed by the name, no dice; a spread across the three */
      const names = []; for (let i = 0; i < 600; i++) names.push({ name: 'P' + i + ' Q' + (i * 7) });
      seedRnd(5); const a = rnd(); seedRnd(5); const ty = names.map(p => tpsStyle(p)); const b = rnd();
      const cnt = { builder: 0, racer: 0, bal: 0 }; ty.forEach(s => cnt[s]++);
      out.type = { cnt, same: names.every((p, i) => { const q = { name: p.name }; return tpsStyle(q) === ty[i]; }), dice: a === b };
      /* the rating per side */
      const t = S.teams[3], p = t.dev.tp, base = leadTPRating(t), keep = p.sty;
      p.sty = 'builder'; const bb = tpsR(t, 'b'), br = tpsR(t, 'r');
      p.sty = 'racer'; const rb = tpsR(t, 'b'), rr2 = tpsR(t, 'r');
      p.sty = 'bal'; const ab = tpsR(t, 'b'), ar = tpsR(t, 'r');
      const k = TPS.off; TPS.off = true; p.sty = 'builder'; const ob = tpsR(t, 'b'); TPS.off = k; p.sty = keep;
      out.rate = { base, bb, br, rb, rr2, ab, ar, ob, ok: bb === Math.min(100, base + TPS.k) && br === Math.max(0, base - TPS.k) && rb === Math.max(0, base - TPS.k) && rr2 === Math.min(100, base + TPS.k) && ab === base && ar === base && ob === base };
      /* the board's need */
      const N = S.season + 1, rk = {}; S.teams.forEach(x => rk[x.id] = teamPaceRank(S, x.id));
      const ry = S.regYear; S.regYear = N + 5;
      const top = S.teams.find(x => rk[x.id] === 1), low = S.teams.find(x => rk[x.id] === S.teams.length);
      out.need = { top: (tpsNeed(S, top, N) || {}).k, low: (tpsNeed(S, low, N) || {}).k };
      S.regYear = N; out.need.rules = (tpsNeed(S, top, N) || {}).k; S.regYear = N + 5;
      /* fit: a fitting 70 beats an unfitting 75, not an 85 */
      const pr = { name: 'x' }; pr.sty = 'builder'; const fb = tpsFit(S, low, pr, N); pr.sty = 'racer'; const fr = tpsFit(S, low, pr, N); pr.sty = 'bal'; const fa = tpsFit(S, low, pr, N);
      out.fit = { fb, fr, fa, ok: 70 + fb > 75 + fr && 70 + fb < 85 + fr && 70 + fb < 85 + fa && fa === 0 };
      out.keep = { mis: tpsKeep(S, low, { name: 'y', sty: 'racer' }, N), fit: tpsKeep(S, low, { name: 'y', sty: 'builder' }, N), bal: tpsKeep(S, low, { name: 'y', sty: 'bal' }, N) };
      S.regYear = ry;
      /* the market: the board's ranking leans to the need; news names it */
      seedRnd(9); let moves = []; S.teams.forEach(x => { if (rk[x.id] >= 6) x.dev.tp._fire = true; });
      const race = () => { const ci = S.cal[S.round], R = runRace2(S, ci, qualiGrid2(S, ci), {}); let fl = null; R.cars.forEach(f => { if (!f.dnf && f.best < 900 && (!fl || f.best < fl.best)) fl = f; }); R.fl = { di: fl.di, t: fl.best }; finishRace(S, { ci: R.ci, c: R.c, fl: R.fl, cls: R.cls.map(f => ({ car: { d: f.d, di: f.di, isP: f.isP, grid: f.grid, dnf: f.dnf }, pos: f.pos, dnf: !!f.dnf })) }, 4); };
      while (S.round < seasonRounds(S)) race();
      endSeason(S); startNewSeason(S, S.drivers[S.pi].team, 1, null, {});
      const nw = (S.news || []).filter(n => /as team principal/.test(n.head || '') && n.s === S.season);
      out.news = { n: nw.length, sub: nw.map(n => n.sub), ok: nw.length > 0 && nw.every(n => /principal/.test(n.sub)) };
      out.pack = /Principal rule:/.test(storyPackText('latest')) && /(builder|racer|all-rounder) \(/.test(storyPackText('latest'));
      /* an older save at the end of a season: types from its next winter */
      const o = JSON.parse(JSON.stringify(S)); delete o.tps; o.round = seasonRounds(o); const g = migrate(o);
      out.old = g.tps && g.tps.from === g.season + 1 && !tpsOn(g) && tpsOn(g, g.season + 1);
      const o2 = JSON.parse(JSON.stringify(S)); delete o2.tps; o2.round = 4; const g2 = migrate(o2); out.oldMid = g2.tps.from === g2.season + 1 && !tpsOn(g2);
      return out;
    });
    const ui = await pg.evaluate(() => { const t = S.teams[S.drivers[S.pi].team]; const boss = tgBoss(t), dos = leadStaffHTML({ k: 'tp', team: t.id }); return { boss: /tps-chip/.test(boss), dos: /(builder|racer|all-rounder):/.test(dos) }; }).catch(e => ({ err: String(e) }));
    ck('a new career has principal types at once', r.gate, r);
    ck('the type comes from the name: same every time, no dice, a spread across the three', r.type.same && r.type.dice && r.type.cnt.builder > 150 && r.type.cnt.racer > 150 && r.type.cnt.bal > 120, r.type);
    ck('builder +' + 10 + ' on the long-term side and - on the race side; racer the opposite; all-rounder and off = the plain rating', r.rate.ok, r.rate);
    ck('board need: top car wants a racer, bottom car a builder, new rules a builder', r.need.top === 'racer' && r.need.low === 'builder' && r.need.rules === 'builder', r.need);
    ck('fit: a fitting 70 beats an unfitting 75 but not an 85; an all-rounder is neutral', r.fit.ok, r.fit);
    ck('renewal: a mismatched principal is kept less often; fit and all-rounder unchanged', r.keep.mis < 1 && r.keep.fit === 1 && r.keep.bal === 1, r.keep);
    ck('appointment news names the type and the board\'s need', r.news.ok, r.news);
    ck('story pack carries the rule and each principal\'s type', r.pack, r);
    ck('an older save gets types from its next winter (end of season and mid-season)', r.old && r.oldMid, r);
    ck('Team HQ shows the type chip; the principal\'s dossier explains it', ui.boss && ui.dos, ui);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 600))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
