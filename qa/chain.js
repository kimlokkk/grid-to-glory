/* 2.17.0: the balance chain. Phase 1 (chain104: knowledge, people, facilities, less catch-up and dice, era, driver weight),
   2a (people105: the principal's pull and the team's trajectory in the director market), 2b (research106: research for next year's car,
   writing a season off), 4 (story107: why the order is what it is, breakthrough news). Gates: new careers at once, older saves later. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage(); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForTimeout(400);
    const r = await pg.evaluate(() => {
      const out = {};
      seedRnd(11); S = newProCareer('Chain', 'pace', 7, 'f1');
      out.gates = chnOn(S) && pplOn(S) && rshOn(S) && S.chn.from === S.season && S.rsh.from === S.season && S.ppl.from === S.season && tpdOn(S) && S.tpd.from === S.season;
      /* an older save mid-season: chain and research from its next season, people from its next winter market */
      const o = JSON.parse(JSON.stringify(S)); delete o.chn; delete o.rsh; delete o.ppl; o.round = 5; const g = migrate(o);
      out.old = g.chn.from === g.season + 1 && g.rsh.from === g.season + 1 && g.ppl.from === g.season + 1 && !chnOn(g) && !rshOn(g);
      /* package gain: the same draw, one link changed */
      const t = S.teams[4], gain = (f) => { const keep = JSON.stringify({ td: t.dev.td, st: t.dev.staff, fac: t.fac.lvl, p: t.fac.p }); f(); seedRnd(5); const v = chnGain(S, t, 'aero', 1, 0.5, null, {}); const k = JSON.parse(keep); t.dev.td = k.td; t.dev.staff = k.st; t.fac.lvl = k.fac; t.fac.p = k.p; return v; };
      const tdLo = gain(() => { t.dev.td = 0.85; }), tdHi = gain(() => { t.dev.td = 1.15; });
      const facLo = gain(() => { t.fac.lvl = 1.5; if (t.fac.p) t.fac.p.wt = 1.5; }), facHi = gain(() => { t.fac.lvl = 4.5; if (t.fac.p) t.fac.p.wt = 4.5; });
      out.td = { tdLo, tdHi }; out.fac = { facLo, facHi };
      out.back = (() => { seedRnd(5); const f = chnGain(S, t, 'aero', 1, 0, null, {}); seedRnd(5); const b = chnGain(S, t, 'aero', 1, 1, null, {}); return b / f; })();
      /* dice: a top director's outcomes are narrower */
      const spread = (td) => { t.dev.td = td; seedRnd(3); const v = []; for (let i = 0; i < 400; i++) v.push(chnDice(t)); const m = v.reduce((a, b) => a + b) / v.length; return Math.sqrt(v.reduce((a, b) => a + (b - m) * (b - m), 0) / v.length); };
      const td0 = t.dev.td; out.dice = { weak: spread(0.8), top: spread(1.2) }; t.dev.td = td0;
      /* knowledge: a good package adds, a failed one costs, a winter fades it, major rules halve it */
      const kn = chnKnow(S, t), k0 = kn.aero; chnLearn(S, t, { k: 'aero', g: 4 }); const k1 = kn.aero; chnLearn(S, t, { k: 'aero', g: -1 }); const k2 = kn.aero;
      out.learn = k1 > k0 && k2 < k1;
      const kc = kn.chassis, ta = S.target.aero, a0 = S.teams.map(x => x.car.aero);
      S.regLast = null; CHN.sd = 0; chnWinter(S); CHN.sd = 5.8;
      out.fade = Math.abs(kn.chassis - +(kc * CHN.kKeep).toFixed(4)) < 1e-3;
      out.era = Math.abs(S.target.aero - (ta + CHN.era)) < 1e-6 && S.teams.every((x, i) => Math.abs(x.car.aero - Math.min(99, a0[i] + CHN.era)) < 1e-6);
      const kc2 = kn.chassis; S.regLast = { kind: 'major', season: S.season + 1 }; CHN.sd = 0; chnWinter(S); CHN.sd = 5.8;
      out.major = Math.abs(kn.chassis - +(kc2 * CHN.kKeep * CHN.kMajor).toFixed(4)) < 1e-3 && Math.abs(S.target.aero - S.chn.base.aero) < 1e-6 && S.chn.era === 0;
      S.regLast = null;
      /* driver weight */
      out.drv = Math.abs(chnDrvK() - P2.drvK * CHN.drvMul) < 1e-12;
      const fx = { q: 0.1, r: 0.1, wet: 0, risk: 1, tyre: 1, feedback: 0, mastery: 0 }, cpOn = combinedPace(60, fx, false, 0); CHN.off = true; const cpOff = combinedPace(60, fx, false, 0); CHN.off = false;
      out.ab = Math.abs(cpOn - cpOff * CHN.drvMul) < 1e-9;
      /* people: the same team and offer, a strong principal against a weak one */
      const tp = S.teams[6], sk = tp.dev.tp.skill;
      tp.dev.tp.skill = 1.2; const hi = pplScore(1, S, tp, 6, 10, S.season + 1); tp.dev.tp.skill = 0.8; const lo = pplScore(1, S, tp, 6, 10, S.season + 1); tp.dev.tp.skill = sk;
      out.pull = hi - lo;
      tp.sh = [{ s: 1, pos: 9 }, { s: 2, pos: 8 }, { s: 3, pos: 4 }]; const up = pplTrajectory(S, tp, 4); tp.sh = [{ s: 1, pos: 3 }, { s: 2, pos: 5 }, { s: 3, pos: 8 }]; const down = pplTrajectory(S, tp, 4);
      out.traj = { up, down };
      /* research: mid-season split, a team in the top three never writes off, a team out of reach late does */
      S.round = 16; const st = teamStandings(S);
      S.teams.forEach((x, i) => { x.pts = 300 - i * 30; x.dev.rs = null; });
      const ranks = {}; teamStandings(S).forEach((x, i) => ranks[x.id] = i + 1);
      const top = teamStandings(S)[1], low = teamStandings(S)[8];
      top.dev.target = 1; low.dev.target = 3; low.dev.tp.skill = 1.2;
      let shTop = 0, shLow = 0; for (let rd = 10; rd <= 18; rd++) { shTop = rshShare(S, top, ranks, rd, false); shLow = rshShare(S, low, ranks, rd, false); }
      out.rsh = { shTop, shLow, woTop: !!top.dev.rs.wo, woLow: !!low.dev.rs.wo, news: (S.news || []).some(n => /write off/.test(n.head) && n.t === low.id) };
      const b0 = low.dev.rbank || 0, lb = low.dev.bank || 0; rshAdd(S, low, 5); rshWinter(S); out.bank = (low.dev.rbank || 0) > b0 && (low.dev.bank || 0) === lb;
      /* 2.17.1: research is its own winter package over aero, engine and chassis; it cannot fail, costs a little and never runs into debt */
      { const R = {}; teamStandings(S).forEach((x, i) => R[x.id] = i + 1); const tops = {}; PARTS.forEach(k => tops[k] = Math.max(...S.teams.map(x => x.car[k])));
        const t = low, c0 = Object.assign({}, t.car), r0 = rnd; t.dev.rbank = 6; t.fin.cash = 50; const cash0 = t.fin.cash;
        rnd = () => 1e-6;   /* every dice roll says "fail": a normal package would fail, research must not */
        let ok; try { ok = rshPackage(S, t, R, tops, null); } finally { rnd = r0; }
        out.rpk = { c0, c1: Object.assign({}, t.car), cust: typeof engCustomer === 'function' && engCustomer(t), up: ['aero', 'engine', 'chassis'].every(k => t.car[k] > c0[k] || c0[k] >= 99 || (k === 'engine' && typeof engCustomer === 'function' && engCustomer(t))), rel: t.car.rel === c0.rel, paid: t.fin.cash < cash0 && cash0 - t.fin.cash < 10, cleared: t.dev.rbank === 0, got: t.dev.rs && t.dev.rs.got };
        const c1 = Object.assign({}, t.car); t.dev.rbank = 6; t.fin.cash = 0; rshPackage(S, t, R, tops, null);
        out.rpk.noDebt = t.fin.cash === 0 && ['aero', 'engine', 'chassis'].some(k => t.car[k] > c1[k]);   /* some part still went up (the split can fill one part to 99 first) */
        /* 2.18.0: a broke team's unpaid work goes to next year's car, more with a strong principal */
        { const keepTp = t.dev.tp.skill; t.dev.rs = { s: S.season, sh: 0.15, pts: 0, wo: null, h: [] }; t.dev.tp.skill = leadMul('tp', 10); const w = rshBroke(S, t, 2); t.dev.tp.skill = leadMul('tp', 95); const g = rshBroke(S, t, 2); t.dev.tp.skill = keepTp;
          out.brk = { w, g, pts: t.dev.rs.pts, brk: t.dev.rs.brk, ok: w > 0.9 && g > w && g <= 2 && t.dev.rs.brk > 0 };
          const d = t.dev; d.rs = { s: S.season, sh: 0.15, pts: 0, wo: null, h: [] }; d.next = 'aero'; d.prog = 5; d.banked = false; const cash = t.fin.cash, fund = t.fin.fund; t.fin.cash = -50; t.fin.fund = 1;
          const keepAv = finAvail; finAvail = () => 0; try { devInSeason(S, 3, []); } finally { finAvail = keepAv; t.fin.cash = cash; t.fin.fund = fund; }
          out.brk.path = d.prog <= 3.4 && d.rs.brk > 0; }
        t.dev.rs = { s: S.season, sh: 0.9, pts: 8, wo: { r: 9 }, h: [] }; out.rpk.est = rshEst(S, t); out.rpk.card = new RegExp('≈ ' + (out.rpk.est + (rd3Now(S) ? rd3Carry(S, t) : 0)).toFixed(2) + ' s').test(rdpHTML(t, true)); }   /* 2.54.0 R&D 3: the card adds the unfinished project */
        /* 2.18.0: the research split follows the weak parts and the director (floor 20% a part), the card shows the plan without dice */
        { const tops2 = {}; ['aero', 'engine', 'chassis'].forEach(k => tops2[k] = Math.max(...S.teams.map(x => x.car[k]))); const keep = { a: t.car.aero, c: t.car.chassis };
          t.car.aero = tops2.aero - 12; t.car.chassis = tops2.chassis; const r1 = rnd; let n = 0; rnd = () => { n++; return r1(); };
          let p1, p2; try { p1 = rshSplit(S, t, tops2, true); p2 = rshSplit(S, t, tops2, true); } finally { rnd = r1; }
          const sum = Object.values(p1).reduce((a, b) => a + b, 0);
          out.split = { p1, sum, floor: Object.values(p1).every(v => v >= RSH.floor - 1e-9), weak: p1.aero > p1.chassis, same: JSON.stringify(p1) === JSON.stringify(p2), norand: n === 0,
            cust: (typeof engCustomer === 'function' && engCustomer(t)) ? !('engine' in p1) : ('engine' in p1), card: /Where the S\d+ research goes/.test(rdpHTML(t, true)) };
          t.car.aero = keep.a; t.car.chassis = keep.c; }
      out.shelve = leadShelve(S, low, ranks, 12, false) === false;
      /* story pack */
      const txt = storyPackText('season'); out.story = txt.indexOf('## WHY THE ORDER IS WHAT IT IS') >= 0 && txt.indexOf('car pace P1') >= 0;
      /* principal's diagnosis (tpd108): a weak director is found by a good principal far more often than by a weak one */
      const dt = S.teams[5], keepD = { td: dt.dev.td, st: dt.dev.staff, fl: dt.fac.lvl, p: JSON.stringify(dt.fac.p || null), tp: dt.dev.tp.skill };
      dt.dev.staff = 1.2; const fq = Math.max(1, tpdQ75(S, 'fac') - 0.7); dt.fac.lvl = fq; if (dt.fac.p) dt.fac.p = { wt: fq, sim: fq, fab: fq }; dt.dev.td = tpdQ75(S, 'td') - 0.04;   /* close call: the director a little behind, the facilities a little less */
      const acc = sk2 => { dt.dev.tp.skill = sk2; let n = 0; for (let i = 0; i < 60; i++) { seedRnd(100 + i); if (tpdDiag(S, dt).k === 'td') n++; } return n / 60; };
      out.dx = { good: acc(1.25), weak: acc(0.75) };
      dt.dev.tp.skill = 1.25; S.tpd.from = 1;
      /* money above the cap is invested, and lands */
      const N = S.season + 1, f = dt.fin, fund0 = f.fund;
      f.bd = Object.assign({}, f.bd || {}, { s: N, raw: FIN.cap + 40 }); dt.dev.td = 1.15; dt.dev.staff = 0.9; dt.fac.lvl = 2; if (dt.fac.p) dt.fac.p = { wt: 2, sim: 2, fab: 2 };
      seedRnd(5); tpdWinter(S); const pl = dt.dev.dx; const st0 = dt.dev.staff, fl0 = dt.fac.lvl; tpdApply(S, []);
      out.inv = { pool: pl.pool, fac: pl.fac, staff: pl.staff, k: pl.k, staffUp: dt.dev.staff > st0, facUp: dt.fac.lvl > fl0, fundSame: Math.abs(f.fund - fund0) < 1e-9, news: (S.news || []).some(n => n.kick === 'FACTORY') };
      /* a maxed team buys nothing more */
      dt.dev.staff = 1.2; dt.fac.lvl = 5; if (dt.fac.p) dt.fac.p = { wt: 5, sim: 5, fab: 5 }; seedRnd(6); tpdWinter(S); out.maxed = { fac: dt.dev.dx.fac, staff: dt.dev.dx.staff, left: dt.dev.dx.left };
      /* a team hunting a director pays more and has more room for him */
      dt.dev.dx = { s: N, k: 'td', td: 5, fac: 0, staff: 0, pool: 5, div: 0 }; const prem = tpdPrem(S, dt, 'td'); TPD.off = true; const room0 = leadRoom(S, dt, 'td'), prem0 = tpdPrem(S, dt, 'td'); TPD.off = false; const room1 = leadRoom(S, dt, 'td');
      out.hunt = { prem, prem0, room: room1 - room0, gap: tpdFireGap(S, dt) < LEADP.fireGap };
      dt.dev.dx.s = S.season; out.line = /Principal's plan: the technical director/.test(storyPackText('season'));
      TPD.off = true; dt.dev.dx = null; tpdWinter(S); out.tpdOff = !tpdOn(S); TPD.off = false;
      dt.dev.td = keepD.td; dt.dev.staff = keepD.st; dt.fac.lvl = keepD.fl; dt.fac.p = JSON.parse(keepD.p); dt.dev.tp.skill = keepD.tp;
      /* more upgrades (2.17): cheaper packages and a faster factory on the chain only; the era moves every circuit's base lap */
      out.pkg = { cost: Math.abs(chnCostMul(S) - LEAD.costMul * CHN.costK) < 1e-12, rate: Math.abs(chnRate(S) - LEAD.rate * CHN.rateK) < 1e-12 };
      const secK = S.chn.sec; S.chn.sec = 0; const ci0 = S.cal[0], lb0 = circuitFor(S, ci0).base; S.chn.sec = 1.2; const lb1 = circuitFor(S, ci0).base; S.chn.sec = secK;
      out.era2 = { b0: lb0, b1: lb1, raw: circuitFor(S, ci0) !== CIRCUITS[ci0] };
      const sec0 = S.chn.sec || 0, ey0 = S.chn.ey; S.chn.ey = 0; S.regLast = null; chnWinter(S); const g1 = S.chn.sec - sec0; chnWinter(S); const g2 = S.chn.sec - sec0 - g1;
      S.regLast = { kind: 'major', season: S.season + 1 }; const sb = S.chn.sec; chnWinter(S); const gm = S.chn.sec - sb; S.regLast = null; S.chn.sec = sec0; S.chn.ey = ey0;
      out.lap = { g1, g2, gm, news: (S.news || []).some(n => n.kick === 'TECHNICAL' && /faster than last year/.test(n.head)) };
      /* CHN.off: the old formula, no knowledge learnt */
      CHN.off = true; const kOff = JSON.stringify(t.dev.kn); seedRnd(2); devPackage(S, t, 1, ranks, { aero: 90, engine: 90, chassis: 90, rel: 90 }, null, { k: 'aero' }); out.off = JSON.stringify(t.dev.kn) === kOff && !chnOn(S); CHN.off = false;
      return out;
    });
    ck('a new career has the chain, people market and research from its first season', r.gates, r);
    ck('an older save mid-season gets them from its next season', r.old, r);
    ck('a top director builds clearly better packages than a weak one (same draw)', r.td.tdHi > r.td.tdLo * 1.25, r.td);
    ck('a better wind tunnel builds better aero packages', r.fac.facHi > r.fac.facLo * 1.12, r.fac);
    ck('the back of the grid gets only a small free bonus per package', r.back > 1 && r.back <= 1 + 0.35, r.back);   /* 2.17: catch-up 0.30 with four times the packages (was 0.15) */
    ck('a top director\'s results are less of a gamble', r.dice.top < r.dice.weak * 0.7, r.dice);
    ck('know-how grows with a good package and drops with a failed one', r.learn, r);
    ck('know-how fades every winter', r.fade, r);
    ck('the era moves the field on a little each winter', r.era, r);
    ck('major new rules halve know-how and reset the era', r.major, r);
    ck('driver pace weighs CHN.drvMul on lap time', r.drv, r);
    ck('abilities and focus follow the same driver weight', r.ab, r);
    ck('directors prefer a strong principal', r.pull > 0.2, r.pull);
    ck('a rising team attracts, a falling one repels', r.traj.up > 0.5 && r.traj.down < -0.5, r.traj);
    ck('a team in the top three never writes the season off', !r.rsh.woTop && r.rsh.shTop < 0.6, r.rsh);
    ck('a team out of reach late in the season writes it off, and it is news', r.rsh.woLow && r.rsh.shLow >= 0.8 && r.rsh.news, r.rsh);
    ck('research becomes part of the winter car', r.bank, r);
    ck('research is its own winter package: all three performance parts go up even when every dice roll says fail (a customer team\'s engine share goes to aero or chassis)', r.rpk.up && r.rpk.rel && r.rpk.cleared, r.rpk);
    ck('the research package costs a little money and never pushes a team into debt (a broke team still gets half)', r.rpk.paid && r.rpk.noDebt, r.rpk);
    ck('a team that cannot pay for its next package moves the unpaid work to next year\'s car (half with a weak principal, nearly all with a strong one)', r.brk && r.brk.ok && r.brk.path, r.brk);
    ck('research goes more to the part furthest behind, every part keeps 20%, a customer leaves the engine to its supplier', r.split && Math.abs(r.split.sum - 1) < 0.01 && r.split.floor && r.split.weak && r.split.cust, r.split);
    ck('the R&D card shows the planned split, with no random numbers', r.split && r.split.same && r.split.norand && r.split.card, r.split);
    ck('the card shows what is banked in seconds a lap (8 points written off: about 0.2-0.6 s)', r.rpk.card && r.rpk.est > 0.2 && r.rpk.est < 0.6, r.rpk);
    ck('the old shelve rule is replaced', r.shelve, r);
    ck('the story pack explains the order', r.story, r);
    ck('a good principal finds a weak director far more often than a weak principal', r.dx.good >= 0.85 && r.dx.good > r.dx.weak + 0.15, r.dx);
    ck('money above the cost cap is invested in the weak links and lands (facilities, staff), not in the car fund', r.inv.pool > 20 && r.inv.facUp && r.inv.staffUp && r.inv.fundSame && r.inv.news, r.inv);
    ck('a team with nothing left to build buys nothing', r.maxed.fac === 0 && r.maxed.staff === 0, r.maxed);
    ck('a team hunting a director offers more, keeps money for him and lets a weaker one go sooner', r.hunt.prem > 1.3 && r.hunt.prem0 === 1.1 && r.hunt.room >= 4.9 && r.hunt.gap, r.hunt);
    ck('the story pack tells the principal\'s plan', r.line, r);
    ck('TPD.off switches the principal\'s spending off', r.tpdOff, r);
    ck('on the chain upgrade packages cost less and the factory works faster', r.pkg.cost && r.pkg.rate, r.pkg);
    ck('the era makes every lap faster through the circuit base (not the stored circuit)', Math.abs(r.era2.b0 - r.era2.b1 - 1.2) < 1e-9, r.era2);
    ck('the field finds time each winter, a little less each year; major rules slow it down; it is news', r.lap.g1 > 0.7 && r.lap.g2 > 0 && r.lap.g2 < r.lap.g1 && r.lap.gm < -1 && r.lap.news, r.lap);
    ck('CHN.off restores the old formula', r.off, r);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 600))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
