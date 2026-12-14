/* 2.47.0: ask for a lower salary (src/ask143.js). A 98-rated driver asks the $48M maximum; asking less brings priced-out teams in. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage({ viewport: { width: 390, height: 844 } }); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready);
    const r = await pg.evaluate(() => {
      const o = {};
      seedRnd(47); S = newProCareer('QA Ask', 'pace', 7, 'f1'); closeModal();
      const me = S.drivers[S.pi]; ['pace', 'qpace', 'race', 'cons', 'tyre', 'wet', 'ot', 'def', 'start', 'fb'].forEach(k => { if (typeof me[k] === 'number') me[k] = 98; });
      while (S.round < seasonRounds(S)) sitRace(S);
      if (me.con) me.con.end = S.season; S.wallet.balance = -2;   /* out of contract this winter, and in debt: a seat that costs nothing can still be signed */
      const ts = worldView(S, 'f1').teams; ts.forEach((t, i) => { if (t.fin) t.fin.rev = 110 + i * 15; });   /* a spread of budgets: some cannot pay $48M */
      const base = JSON.stringify(S);
      const full = askFull(S); o.full = full;
      const w = marketOpen(S); o.before = w.offers.filter(x => x.league === 'f1').map(x => [x.team, x.pay]);
      o.fullOnly = o.before.every(x => askFits(ts[x[0]], full) && x[1] === full);
      const add = askSet(S, 0.7); o.add = add.map(x => [x.team, x.pay]);
      o.addOk = add.length > 0 && add.every(x => !askFits(ts[x.team], full) && askFits(ts[x.team], x.pay) && Math.abs(x.pay - Math.round(full * 0.7 * 10) / 10) < 1e-9 && x.priced);
      o.kept = o.before.every(x => w.offers.some(y => y.team === x[0] && y.pay === x[1]));
      o.again = askSet(S, 0.7).length === 0;
      /* signing a lower offer gives that salary */
      const pick = add[0]; o.sign = pick ? marketAccept(S, pick.id) : false; const c = S.drivers[S.pi].con; o.con = c; o.signOk = o.sign && c && Math.abs(c.pay - pick.pay) < 1e-9;
      /* full salary: no extra offers, same as before */
      S = JSON.parse(base); const w2 = marketOpen(S); o.fullSame = askSet(S, 1).length === 0 && w2.offers.length === o.before.length;
      /* off switch */
      S = JSON.parse(base); ASK.off = true; marketOpen(S); o.offNone = askSet(S, 0.4).length === 0; ASK.off = false;
      /* the panel */
      S = JSON.parse(base); marketOpen(S); const h = marketWindowHTML(); o.panel = /ask-box/.test(h) && (h.match(/data-act="ask-set"/g) || []).length === ASK.levels.length;
      return o;
    });
    ck('full salary: only teams that can pay it offer, at the full salary', r.fullOnly && r.full > 0, r);
    ck('asking 70% brings priced-out teams in at 70%', r.addOk, r);
    ck('offers already held stay as they are; no repeats', r.kept && r.again, r);
    ck('signing a lower offer gives that salary', r.signOk, { sign: r.sign, con: r.con, add: r.add });
    ck('Full adds nothing; off switch adds nothing', r.fullSame && r.offNone, r);
    ck('market panel shows the salary demand levels', r.panel);
  } catch (e) { errors.push(e.message); }
  finally { await browser.close(); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors));
})();
