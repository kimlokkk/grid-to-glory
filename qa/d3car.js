/* The driver career on a phone: Career (3.4). node qa/d3car.js [index.html] */
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); let ok = 0, n = 0;
  const T = (w, x, d) => { n++; if (x) ok++; else console.log('  FAIL ' + w, d === undefined ? '' : JSON.stringify(d).slice(0, 400)); };
  pg.on('pageerror', e => T('page error ' + e.message, false)); pg.setDefaultTimeout(20000);
  await pg.goto('file://' + path.resolve(process.argv[2] || 'index.html')); await pg.waitForFunction(() => STORE.ready);
  await pg.evaluate(() => {
    save = function () {}; if (typeof DGO !== 'undefined') DGO.on = false;
    window.mk = (seed, lg) => { seedRnd(seed); S = newProCareer('Test Driver', 'race', 7, 'f3'); if (A['onb-style']) A['onb-style']({ v: 'casual' }); closeModal(); if (lg === 'f1') { S = JSON.parse(window.__f1); } UI.screen = 'hub'; UI.tab = 'kerjaya'; D3.st = { sh: '' }; render(); closeModal(); };
    window.go = o => { D3.st = Object.assign({ sh: '', tab: 'kerjaya' }, o); UI.screen = 'hub'; UI.tab = 'kerjaya'; render(); closeModal(); };
    window.fin = (pts, others) => { S.round = seasonRounds(S); S.drivers.forEach((d, i) => { d.pts = d === me() ? pts : others - i; }); endSeason(S); };
    window.SHS = ['', 'off', 'sct', 'lic', 'aca', 'cb', 'led', 'spo', 'awd', 'no', 'wait', 'ret', 'acx', 'men', 'agt', 'bak', 'seat'];
    window.sweep = () => {
      const bad = [], a = JSON.stringify(S);
      for (const kt of ['co', 'mo', 'tr']) for (const sh of SHS) {
        go({ kt, sh, ki: 0, ko: (d3Offers(S)[0] || {}).id, kw: (d3Scouts(S)[0] || { s: {} }).s.id }); const R = document.querySelector('.d3'), w = kt + ' ' + sh;
        if (!R) { bad.push(w + ' no page'); continue; }
        if ([...R.children].some(x => !/^(pht|qm|ptb|qov)\b/.test(x.className))) bad.push(w + ' outside');
        if (/NaN|undefined|null|\[object/.test(R.innerText)) bad.push(w + ' ' + R.innerText.match(/.{0,20}(NaN|undefined|null|\[object).{0,20}/)[0]);
        R.querySelectorAll('.dwl b,.dwl small,.dfm b,.dfm small,.dhs b,.dhs small,.dct b,.dct small,.dt2 b,.dt2 small,.drd b,.drw small,.drw b,.dof b,.dkv b,.dsg button').forEach(x => { if (x.scrollWidth > x.clientWidth + 1 && x.clientWidth) bad.push(w + ' cut ' + x.textContent); });
        if (document.documentElement.scrollWidth > innerWidth) bad.push(w + ' wide');
      }
      P3.err.forEach(e => bad.push(String(e))); return { bad: [...new Set(bad)].slice(0, 6), same: JSON.stringify(S) === a };
    };
    mk(11);
  });
  const sizes = [[390, 844], [360, 640], [820, 1100]];
  const look = async w => { for (const [x, y] of sizes) { await pg.setViewportSize({ width: x, height: y }); await pg.waitForTimeout(120); const r = await pg.evaluate(() => sweep()); T(w + ' ' + x + ': draws, nothing cut', !r.bad.length, r.bad); T(w + ' ' + x + ': looking changes nothing', r.same); } await pg.setViewportSize({ width: 390, height: 844 }); };
  const tap = async s => { await pg.locator(s).first().click(); };
  await look('F3 start');
  /* the academy */
  await pg.evaluate(() => { S.wallet.balance = 9; S.market8.academyOffers = [{ id: 'x:1', team: 3, season: S.season, until: S.season + 1, support: .35, release: .2, status: 'open' }]; go({}); });
  T('an academy offer shows as a job to do', await pg.evaluate(() => d3Todo(S).some(x => /academy offer/.test(x[1])))); await look('academy offer');
  await pg.evaluate(() => go({})); await tap('.drd .drw'); await tap('.dar .bt'); T('ask an academy', await pg.evaluate(() => Object.values(S.market8.scouts).filter(s => s.requested).length === 1));
  await tap('.dao button'); T('join the academy', await pg.evaluate(() => S.market8.academy && S.market8.academy.team === 3)); await look('in the academy');
  /* winter in F3: the offers, the sum you pay, saying no, waiting, signing */
  const sum = await pg.evaluate(() => { fin(90, 50); const bad = []; d3Offers(S).forEach(o => { const k = o.package, s = k.cost - k.academy - k.grant - k.promotion + k.release; if (Math.abs(s - k.own) > 0.001) bad.push(k); }); go({}); return { bad, n: d3Offers(S).length, exit: d3Offers(S).some(o => o.exit) }; });
  T('the seat money adds up to what you pay', !sum.bad.length && sum.n > 1 && sum.exit, sum); await look('winter F3');
  await pg.evaluate(() => go({})); await tap('.dwl .l button'); const no = await pg.evaluate(() => D3.st.ko); await tap('.qft .off'); await tap('.qft .off'); T('back from "say no" returns to the offer', await pg.locator('.dof').count() === 1);
  await tap('.qft .off'); await tap('.qft .qgo'); T('say no takes that offer away', await pg.evaluate(x => !d3Offers(S).some(o => o.id === x), no) && await pg.locator('.qov').count() === 0);
  await tap('.dwl .qgo'); T('waiting goes to round 2', await pg.evaluate(() => d3Win(S).round === 2)); await tap('.dwl .qgo');
  T('waiting asks first when an offer would go', await pg.evaluate(() => D3.st.sh === 'wait' ? d3Late(S) : d3Win(S).round === 3)); await pg.evaluate(() => { if (D3.st.sh === 'wait') A['d3-wt']({}); });
  T('round 3 reached', await pg.evaluate(() => d3Win(S).round === 3)); await look('round 3');
  const sg = await pg.evaluate(() => { const o = d3Offers(S)[0]; go({ sh: 'off', ko: o.id }); return { s: S.season, l: o.league, t: o.team }; }); await tap('.qft .qgo'); await pg.waitForTimeout(150);
  T('sign: the new season starts with that team', await pg.evaluate(x => S.season === x.s + 1 && leagueOf(S) === x.l && me().team === x.t, sg), await pg.evaluate(() => [S.season, leagueOf(S), me().team]));
  /* F1 */
  await pg.evaluate(() => {
    /* a full F1 career: the first F1 seat that comes after licence and age are met */
    for (let y = 0; y < 8 && leagueOf(S) !== 'f1'; y++) { closeModal(); S.wallet.balance = 9; S.market8.license.earned = true; me().age = Math.max(me().age, 19); PROGRESSION.stats.forEach(k => { me()[k] = 90; }); fin(300, 50); const L = d3Offers(S).sort((a, b) => (b.league === 'f1') - (a.league === 'f1') || (b.league === 'f2') - (a.league === 'f2')); A['market-sign']({ v: L[0].id }); }
    closeModal(); window.__f1 = JSON.stringify(S);
  });
  T('an F1 career to test with', await pg.evaluate(() => leagueOf(S) === 'f1')); await look('F1 first year');
  const cn = await pg.evaluate(() => { const o = []; for (const k of [1, 2, 3, 5]) { S.contract = k; go({}); o.push([...document.querySelectorAll('.dct .y b')].map(x => x.textContent).join('|') + ' ' + document.querySelector('.dwl h3 small').textContent); } const s = S.season; S.contract = 2; return { o, w: [`S${s}|S${s + 1} Offers this winter`, `S${s}|S${s + 1}|S${s + 2} Offers after season ${s + 1}`, `S${s}|S${s + 1}|S${s + 2}|S${s + 3} Offers after season ${s + 2}`, `S${s}|S${s + 1}–${s + 3}|S${s + 4}|S${s + 5} Offers after season ${s + 4}`] }; });
  T('the contract years and when offers come', cn.o.join() === cn.w.join(), cn);
  T('no offers before the contract ends', await pg.evaluate(() => { const c = JSON.stringify(S); S.contract = 2; fin(300, 50); const r = !S.fired && !d3Win(S); S = JSON.parse(c); return r; }));
  await pg.evaluate(() => { S = JSON.parse(window.__f1); S.wallet.balance = 5; S.spons = []; S.sponOffers = [{ n: 'Test Brand', v: 1.5, yrs: 2, need: { k: 'pts', n: 6 } }, { n: 'Other Brand', v: 1, yrs: 1, need: { k: 'win', n: 1 } }]; go({ kt: 'mo' }); }); await look('sponsor offers');
  await pg.evaluate(() => go({ kt: 'mo' })); await tap('.dfm .nw'); await tap('.qft .qgo'); T('sign a sponsor', await pg.evaluate(() => sponActive(S).length === 1 && S.sponOffers.length === 1 && sponActive(S)[0].n === 'Test Brand'));
  await tap('.dfm .nw'); await tap('.qft .off'); T('pass on a sponsor', await pg.evaluate(() => sponActive(S).length === 1 && !S.sponOffers.length));
  await tap('.drl .drw:last-child'); await tap('.qft .qgo'); T('hire the agent', await pg.evaluate(() => S.market8.agent === S.season && Math.abs(S.wallet.balance - 5 + MARKET8.agentFee) < 1e-9));
  await pg.evaluate(() => { D3.st.sh = ''; me().age = 38; mateOf(S, me()).age = 21; go({}); }); await look('veteran'); await pg.evaluate(() => go({})); await tap('.drl .drw'); await tap('.qft .qgo'); T('teach the team-mate', await pg.evaluate(() => S.career9.mentorSeason === S.season));
  await tap('.drl .drw'); T('retiring asks first', await pg.evaluate(() => !S.playerRetired)); await tap('.qft .off'); T('back keeps racing', await pg.evaluate(() => !S.playerRetired && !D3.st.sh));
  await pg.evaluate(() => { me().age = 30; S.contract = 1; fin(300, 50); go({}); }); await look('winter F1');
  T('terms: one year or two', await pg.evaluate(() => { const o = d3Offers(S).filter(o => conPlayerTerms(S, o).length > 1)[0]; if (!o) return false; go({ sh: 'off', ko: o.id }); document.querySelector('.qsh .qsg button').click(); return o.years === 1 && /Sign for 1 year$/.test(document.querySelector('.qft .qgo').textContent); }));
  await pg.evaluate(() => { const w = d3Win(S); w.round = 3; w.offers.forEach(o => { o.status = 'expired'; }); go({}); }); await look('no seat'); await pg.evaluate(() => go({})); await tap('.dwl .qgo'); await tap('.qsh .qsg button:nth-child(3)'); T('pick the training for the year out', await pg.evaluate(() => UI.comebackFocus === 'fitness' && D3.st.sh === 'cb'));
  await tap('.qft .qgo'); T('take the year out', await pg.evaluate(() => S.career9.comeback.used)); await pg.evaluate(() => { closeModal(); UI.screen = 'hub'; go({}); });
  /* the trophies */
  const tr = await pg.evaluate(() => { S = JSON.parse(window.__f1); go({ kt: 'tr' }); const c = S.career; return { g: [...document.querySelectorAll('.dtr b')].map(x => +x.textContent), c: [c.titles, c.wins, c.pods, c.poles, c.fl, c.starts, c.pts], rows: document.querySelectorAll('.dhs .l>div').length, h: S.hist.length, runs: d3Runs([12, 10, 11, 14, 16, 17]).join('; ') }; });
  T('trophies equal the career', tr.g.join() === tr.c.map(x => x || 0).join() && tr.rows === tr.h + 1 && tr.runs === '10 to 12; 14; 16, 17', tr);
  await pg.setViewportSize({ width: 1366, height: 768 }); await pg.waitForTimeout(150); T('the computer keeps the old page', await pg.evaluate(() => { go({}); return !document.querySelector('.d3'); }));
  console.log('RESULT ' + ok + '/' + n); await b.close();
})();
