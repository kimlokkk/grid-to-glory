/* 3.0-b3 (2.27.0): the office, board and money (src/brd119.js). Owner patience by rule, the target talk, background edges. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage(); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready);
    const r = await pg.evaluate(() => {
      const o = {};
      seedRnd(11); S = mgrNewCareer('QA Board', 'biz'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]); const t = mgrTeam(S);
      o.pat = { biz: brdState(S).pat };
      o.move = [brdMove(5, 3, 0), brdMove(2, 5, 0), brdMove(10, 3, 0), brdMove(3, 3, -20)];
      const tg0 = t.dev.target, c0 = t.fin.cash; o.ask = brdAsk(S, -1); o.ask2 = brdAsk(S, -1);
      o.askRes = { tg: t.dev.target, tg0, fund: Math.round((t.fin.cash - c0) * 10) / 10 };
      o.card = /Board &amp; money/.test(brdCardHTML()) && /Owner/.test(brdCardHTML());
      /* backgrounds: sponsors pay 12% more for a business principal, only on his team */
      const b = SPX_BRANDS[0], other = S.teams.find(x => x !== t);
      const v1 = spxDeal(S, t, b, 0.3, false, 2).v; S.mgr.bg = 'eng'; const v0 = spxDeal(S, t, b, 0.3, false, 2).v; const w1 = spxDeal(S, other, b, 0.3, false, 2).v; S.mgr.bg = 'biz'; const w2 = spxDeal(S, other, b, 0.3, false, 2).v;
      o.spon = { ratio: v1 / v0, other: w1 === w2 };
      S.mgr.bg = 'drv'; const ad = drvAppeal(S, t); S.mgr.bg = 'biz'; o.drv = drvAppeal(S, t) + 6 === ad;
      /* engineer: the read of the weak links carries 0.6 of the error */
      const truth = tpdGaps(S, t), err = () => { const s = offRead(S, t); return TPD_LINKS.reduce((a, k) => a + Math.abs(Math.log(s[k] / ((truth[k] + 0.05) * TPD.C[k]))), 0); };
      const eb = err(); S.mgr.bg = 'eng'; const ee = err(); S.mgr.bg = 'biz'; o.eng = { eb, ee, ratio: ee / eb };
      /* the board sets the target: car rank, -1 place for prestige 8+, +1 for 3 or less; the principal's ambition does not count */
      { const amb0 = t.dev.tp.amb, p0 = t.prestige, bd0 = S.mgr.bd, tg0 = t.dev.target; S.mgr.bd = null; const pr = powerRank(S)[t.id], res = [];
        [[5, 0], [9, 3], [8.5, -2], [2, 1]].forEach(([p, a]) => { t.prestige = p; t.dev.tp.amb = a; setTargets(S); res.push(t.dev.target); });
        o.tgt = { pr, res, want: [pr, Math.max(1, pr - 1), Math.max(1, pr - 1), Math.min(10, pr + 1)] };
        t.dev.tp.amb = amb0; t.prestige = p0; S.mgr.bd = bd0; t.dev.target = tg0; }
      /* the season: no dice; a contract that ends is kept on good patience */
      t.dev.tp.con.end = S.season; S.mgr.pat = 80;
      while (S.round < seasonRounds(S)) mgrRace(S); endSeason(S); startNewSeason(S, null, null);
      o.kept = { team: mgrTeam(S) === t, end: t.dev.tp.con && t.dev.tp.con.end, s: S.season, log: (S.mgr.patLog || []).length, renew: S.mgr.log.some(x => x.k === 'renew') };
      /* a bad season on low patience: out by rule */
      S.mgr.pat = 3; t.dev.target = 1;
      while (S.round < seasonRounds(S)) mgrRace(S); endSeason(S); startNewSeason(S, null, null);
      if (S.mgr.offer) { o.new = S.mgr.offer.team !== t.id; mgrDecline(S); }   /* another team can call in the same winter */
      o.out = { team: !!mgrTeam(S), stage: S.mgr.stage, sacked: S.mgr.log.some(x => x.k === 'sacked'), pat: S.mgr.pat, valid: worldValidate(S) };
      return o;
    });
    ck('a business principal starts with more patience (70)', r.pat.biz === 70, r.pat);
    ck('the patience rule: -8 a place worse, +8 better (max 16), at most -40, -8 more in debt', JSON.stringify(r.move) === JSON.stringify([-16, 16, -40, -8]), r.move);
    ck('a harder target before round 1: one place up, money now (6 + 3 for business), once a season', r.ask && !r.ask2 && r.askRes.tg === r.askRes.tg0 - 1 && r.askRes.fund === 9, r);
    ck('the board card shows target, owner and money', r.card, r);
    ck('backgrounds: business sponsors +12% (own team only), driver +6 appeal, engineer reads with 0.6 of the error', Math.abs(r.spon.ratio - 1.12) < 0.02 && r.spon.other && r.drv && Math.abs(r.eng.ratio - 0.6) < 0.01, [r.spon, r.drv, r.eng]);
    ck('the board sets the target from car rank and prestige, not the principal\'s ambition', JSON.stringify(r.tgt.res) === JSON.stringify(r.tgt.want), r.tgt);
    ck('a contract that ends on good patience is renewed by rule', r.kept.team && r.kept.end >= r.kept.s + 1 && r.kept.renew && r.kept.log === 1, r.kept);
    ck('a bad season on low patience: sacked by rule, back in the pool, the world is valid', !r.out.team && r.out.stage === 'pool' && r.out.sacked && r.out.pat === 0 && r.out.valid && r.new !== false, r.out);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 500))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
