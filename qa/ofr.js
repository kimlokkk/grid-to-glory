/* 2.84.0 (src/ofr186.js): an offer blocked by the seats or the driver budget says why, on the card, on a tap, in the scout report */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    await Promise.all([[390, 844, 'phone'], [1440, 900, 'pc']].map(async ([w, h, tag]) => {
      const s = tag + ': ', pg = await browser.newPage({ viewport: { width: w, height: h } }); pg.on('pageerror', e => errors.push(e.message));
      await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready); await pg.evaluate(() => { P3.on = false; }); /* the older console: it stands in when the 3.0 screens cannot be used (qa/p3.js, qa/p3w.js test those) */
      const r = await pg.evaluate(() => {
        const o = {}, app = () => document.querySelector('#app'), md = () => (document.querySelector('#modal') || { textContent: '' }).textContent;
        seedRnd(5); S = mgrNewCareer('QA Offer', 'eng'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]); for (let i = 0; i < 2; i++) { mgrRace(S); closeModal(); }
        const t = offMyTeam(S), own = S.drivers.filter(d => d.team === t.id), N = S.season + 1, b0 = leadDriverBudget; UI.screen = 'hub'; UI.mtab = 'drv';
        own[0].con = Object.assign({}, own[0].con, { end: N, pay: 5 }); own[1].con = Object.assign({}, own[1].con, { end: S.season, pay: 5 });
        const mk = drvMarket(S), x = mk[0]; let big = 1e4; leadDriverBudget = () => big;
        /* open seat, money: no mark, same answers as the rule */
        render(); o.free = !document.querySelector('.ofr-no') && mk.every(d => !ofrBlock(S, d.uid, 'max'));
        /* over budget: a limit that takes +30% but not +60% */
        const p = l => drvPay(S, t, x, l); big = (5 + p('plus') + 0.05) / 1.1; drvState(S).lvl = 'max'; render();
        const btn = u => document.querySelector('[data-act="drv-sign"][data-v^="' + u + '|"]');
        o.pay = { mark: btn(x.uid).textContent === 'Over budget' };
        btn(x.uid).click(); o.pay.why = md().includes('driver budget of $') && md().includes('+30% ($' + p('plus').toFixed(1) + 'M) fits') && md().includes(own[0].name.split(' ').pop()); o.pay.txt = md(); closeModal();
        o.pay.none = !drvState(S).ans[x.uid] && !drvState(S).deal[x.uid]; o.pay.rule = drvOffer(S, x.uid, 'sign', 1, 'max').why === 'over the driver budget' && !ofrBlock(S, x.uid, 'plus');
        A['sct-open']({ v: x.uid }); o.rep = { why: !!document.querySelector('#modal .ofr-why'), btn: !document.querySelector('#modal [data-act="sct-do"][data-v^="sign"]') }; closeModal();
        /* seats full: one contract, one signing; the renewal of the other driver too */
        big = 1e4; drvState(S).lvl = 'fair'; drvState(S).deal[x.uid] = { k: 'sign', t: t.id, y: 1, pay: 6, n: x.name }; render();
        const y = mk[1], rn = document.querySelector('[data-act="drv-renew"]');
        o.seat = { mark: btn(y.uid).textContent === 'Seats full', renew: rn && rn.textContent === 'Seats full', rule: drvOffer(S, y.uid, 'sign', 1).why === 'no free seat for next season' };
        rn.click(); o.seat.why = /Both S\d+ seats are taken/.test(md()) && md().includes('(signed)') && md().includes('(contract to S' + N + ')') && /Undo a deal/.test(md()); o.seat.txt = md();
        o.fits = document.documentElement.scrollWidth <= innerWidth + 1 && [...document.querySelectorAll('.ofr-no')].every(b => b.scrollWidth <= b.clientWidth + 1); closeModal();
        /* undo: open again, and the offer is put to the driver */
        A['drv-cancel']({ v: x.uid }); render(); o.undo = !document.querySelector('.ofr-no'); btn(x.uid).click(); o.asked = !!drvState(S).ans[x.uid]; leadDriverBudget = b0; return o;
      });
      ck(s + 'a free seat and money: no mark', r.free, r.free);
      ck(s + 'over budget: on the button, and a tap gives the sums and the pay that fits', r.pay.mark && r.pay.why && r.pay.none && r.pay.rule, r.pay);
      ck(s + 'the scout report has the reason in place of the button', r.rep.why && r.rep.btn, r.rep);
      ck(s + 'seats full: Offer and Renew say so, a tap names who holds them', r.seat.mark && r.seat.renew && r.seat.rule && r.seat.why, r.seat);
      ck(s + 'it fits, and after an undo the offer reaches the driver', r.fits && r.undo && r.asked, r);
    }));
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 700))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + Math.max(10, rows.length)); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
