/* 2.52.0: owners with an identity: maker, racing outfit, investment group; resale; badges and liveries (src/own148.js). */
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
      seedRnd(61); S = newProCareer('QA Own', 'pace', 7, 'f1'); closeModal();
      const mine = S.drivers[S.pi].team, ot = S.teams.filter(t => t.id !== mine && !(typeof herOf === 'function' && herOf(t)));   /* 2.63: heritage teams are rescued (qa/her.js) */
      /* who buys: kinds spread over many seasons; the same season and team always the same */
      const cnt = { maker: 0, race: 0, fund: 0 }; const T = ot[0];
      for (let s = 1; s <= 300; s++) { S.season = s; S.tko.kinds = {}; cnt[ownKind(S, T)]++; }
      S.season = 7; S.tko.kinds = {}; const k1 = ownKind(S, T); S.tko.kinds = {}; o.same = ownKind(S, T) === k1;
      o.cnt = cnt; o.spread = cnt.maker > 20 && cnt.race > 20 && cnt.fund > 0;
      /* a sale to each kind: effects */
      const sell = (t, k) => { const ow = TKO_OWNERS.find(x => x.k === k && !S.teams.some(y => y.short === x.sh)); S.tko.pend = { id: t.id, o: ow.sh, s: S.season }; tkoApply(S); ownOnSale(S, t); ownWinter(S); return t; };
      S.season = 12; S.round = 0;
      const A = sell(ot[1], 'race'), B = sell(ot[2], 'maker'), C = sell(ot[3], 'fund');
      o.money = { race: A.fin.owner.v, maker: B.fin.owner.v, fund: C.fin.owner.v };
      o.moneyOk = A.fin.owner.v === OWN.raceMoney[4] && B.fin.owner.v === TKO.money[4] && C.fin.owner.v === OWN.fundMoney[4];
      o.makerTD = leadRating('td', B.dev.td) >= OWN.makerTD - 1;
      const lpA = leadPackage(S, A); OWN.off = true; seedRnd(5); const q0 = leadPackage(S, A); OWN.off = false; seedRnd(5); const q1 = leadPackage(S, A);
      o.raceGain = Math.abs(q1.q / q0.q - OWN.raceGain) < 1e-6 && Math.abs(q1.fail / q0.fail - OWN.raceFail) < 1e-6;
      o.names = [A.name, A.tko.owner, B.name, C.name];
      /* the fund walks away after three seasons in the bottom three; the team is sold next winter, gap or not */
      const n = S.teams.length; C.sh = (C.sh || []).filter(h => h.s < 12).concat([12, 13, 14].map(s => ({ s, pos: n })));
      S.season = 15; ownWinter(S); o.quit = C.tko.quit === 15 && C.tko.left === 0 && (S.news || []).some(x => x.kick === 'OWNERS' && x.t === C.id);
      S.tko.last = 15; S.tko.chk = null; S.tko.from = 1;
      const cand = tkoCandidate(S); o.resale = cand === C && S.tko.distOnly === 16;
      S.tko.kinds = {}; o.resaleNoFund = (() => { let f = 0; for (let s = 15; s < 80; s++) { S.season = s; S.tko.kinds = {}; if (ownKind(S, C) === 'fund') f++; } S.season = 15; return f === 0; })();
      /* badges and liveries */
      o.logos = TKO_OWNERS.every(x => /<path|<circle/.test(teamLogo(tkoName(x), x.c, 24)) && !/<text/.test(teamLogo(tkoName(x), x.c, 24)));
      o.liv = TKO_OWNERS.every(x => TKO_LIV[x.sh]);
      o.panel = /racing engineering outfit/.test(tkoPanelNote(A).join(' '));
      return o;
    });
    ck('buyers: makers, outfits and a few funds; the same team and season always the same kind', r.spread && r.same, r.cnt);
    ck('each kind pays its own money; a maker brings a strong director', r.moneyOk && r.makerTD, r);
    ck('an outfit makes better upgrades that break less', r.raceGain, r);
    ck('a fund walks away after three seasons at the back; the team is for sale next winter, gap or not, never to a fund', r.quit && r.resale && r.resaleNoFund, r);
    ck('every owner has a badge (not initials) and a livery; the profile names the kind', r.logos && r.liv && r.panel, r);
  } catch (e) { errors.push(e.message); }
  finally { await browser.close(); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors));
})();
