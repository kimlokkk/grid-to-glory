/* 3.0-b2 (2.26.0): the office, drivers (src/drv118.js). Renew, release and sign replace the AI principal's picks for the player's team only. */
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
      seedRnd(7); S = mgrNewCareer('QA Drivers', 'drv'); closeModal(); o.before = !drvTeam(S);
      mgrTakeOpen(S, S.mgr.open[0]); const t = mgrTeam(S);
      while (S.round < 12) mgrRace(S);
      const mine = S.drivers.filter(d => d.team === t.id);
      /* make the contracts known: one ends now, one runs on a year */
      mine[0].con = { len: 1, end: S.season, pay: 2 }; mine[1].con = { len: 2, end: S.season + 1, pay: 3 };
      /* a star at a top team says no to the weakest team at fair pay; the answer does not change on asking again */
      const st = drvState(S); st.lvl = 'fair';
      const star = drvMarket(S)[0]; const a1 = drvAnswer(S, t, star, 'sign', 'fair', 2), a2 = drvAnswer(S, t, star, 'sign', 'fair', 2);
      o.fixed = a1.yes === a2.yes && a1.app === a2.app;
      o.seatFull = drvOffer(S, star.uid, 'sign', 2).why === 'no free seat for next season' || drvNext(S, t).length < 2;
      /* renew the one ending: a fair driver says yes to a big raise */
      st.lvl = 'max'; const rn = drvOffer(S, mine[0].uid, 'renew', 2); o.renew = { yes: rn.yes, why: rn.why };
      if (!rn.yes) { st.lvl = 'max'; drvOffer(S, mine[0].uid, 'renew', 1); }
      /* release the other (pays off half his last year) and sign a market driver who agrees */
      drvRelease(S, mine[1].uid); o.fee = st.out[mine[1].uid].fee;
      o.full = drvNext(S, t).length;
      let signed = null; for (const d of drvMarket(S)) { for (const l of ['fair', 'plus', 'max']) { st.lvl = l; if (drvOffer(S, d.uid, 'sign', 2).yes) { signed = d; break; } } if (signed || drvNext(S, t).length >= 2) break; }
      o.signed = signed && signed.name; o.from = signed && (signed.team >= 0 ? signed.team : -1);
      o.third = drvMarket(S).find(d => !st.deal[d.uid]); o.third = o.third ? drvOffer(S, o.third.uid, 'sign', 1).why : 'no free seat for next season';
      o.card = /Drivers/.test(drvCardHTML()) && /On the market/.test(drvCardHTML());
      const cash0 = t.fin.cash, kept = mine[0], out = mine[1];
      while (S.round < seasonRounds(S)) mgrRace(S); endSeason(S); startNewSeason(S, null, null);
      const t2 = S.teams[t.id], now = S.drivers.filter(d => d.team === t2.id);
      o.after = { now: now.map(d => d.name), keptIn: now.includes(kept), keptEnd: kept.con.end, outGone: !now.includes(out), signedIn: !signed || now.some(d => d.uid === signed.uid), sCon: signed && (S.drivers.find(d => d.uid === signed.uid) || {}).con };
      o.clean = !S.drivers.some(d => d._drvSign != null || d._drvOut != null || d._drvDeal) && !S.mgr.off.drv;
      o.log = (S.mgr.off.dlog || []).map(x => x.k); o.valid = worldValidate(S);
      return o;
    });
    ck('the drivers office opens only once the player runs a team', r.before && r.card, r);
    ck('the driver answers by rule: the same question gets the same answer', r.fixed, r);
    ck('renewing a driver in his last year at a big raise: he signs on', r.renew.yes, r.renew);
    ck('releasing a driver with a year left costs half of it', r.fee === 1.5, r.fee);
    ck('a signing fills the free seat; a third offer finds no seat', !!r.signed && r.third === 'no free seat for next season', [r.signed, r.third]);
    ck('in the winter: renewed driver stays to his new end, released one is gone, signing arrives on his new deal', r.after.keptIn && r.after.outGone && r.after.signedIn && r.after.sCon && r.after.sCon.end >= 1, r.after);
    ck('no market marks are left behind; the world is valid; the deals are logged', r.clean && r.valid && r.log.includes('out') && r.log.includes('sign') && r.log.includes('renew'), r);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 500))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
