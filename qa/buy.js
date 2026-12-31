/* 3.15: buy a team (own233.js, own234.js): who is for sale, the deal, the season's money, the moves, bankrupt, selling, the pages */
const { chromium } = require('playwright'), path = require('path'), { pathToFileURL } = require('url');
let n = 0, ok = 0; const T = (s, p, d) => { n++; if (p) ok++; console.log((p ? 'PASS ' : 'FAIL ') + s + (p ? '' : ' ' + JSON.stringify(d === undefined ? null : d).slice(0, 700))); };
(async () => {
  const b = await chromium.launch(), url = pathToFileURL(path.resolve(__dirname, '../index.html')).href;
  const open = async (w, h) => { const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 500, hasTouch: w < 500 }), p = await c.newPage(); p.on('pageerror', e => T('page error ' + e.message, false)); await p.goto(url); await p.waitForFunction(() => STORE.ready); return p; };
  try {
    const p = await open(1440, 900);
    const save0 = await p.evaluate(() => {
      TKO.from = 1; seedRnd(9); S = mgrNewCareer('Alex Stone', 'eng', 'GB'); mgrTakeOpen(S, S.mgr.open[0]); while (S.round < seasonRounds(S)) mgrRace(S); S.mgr.awSeen = S.season; S.tko.from = 1; S.wallet.balance = 400;
      const t = teamStandings(S).filter(x => x !== mgrTeam(S) && !herOf(x))[6]; t.tko = { s: 1, owner: 'Old Fund', kind: 'fund', left: 0, own: 1, quit: 1 }; return JSON.stringify(S);
    });
    await p.evaluate(j => {
      window.J0 = j; save = () => true; OWN3.at = [];   /* the decisions have their own test (own3.js) */
      TKO.from = 1; window.start = (put, loan, keep, W) => { S = migrate(JSON.parse(J0)); if (W != null) S.wallet.balance = W; const t = ownbList(S)[0].t; window.D = { put, loan, keep, name: 'Stone Racing', short: 'QZX', b: '#0f7f7c', s: '#f4f1e8', a: '#ffb300', sh: 'hex' }; return ownbBuy(S, t.id, D) ? t : null; };
      window.winter = () => { if (S.mgr.endDone !== S.season) endSeason(S); startNewSeason(S, null, null); }; window.season = () => { while (S.round < seasonRounds(S)) mgrRace(S); };
    }, save0);
    /* 1. the rule and the deal */
    let r = await p.evaluate(() => {
      const o = {}; S = migrate(JSON.parse(J0)); const J = () => JSON.stringify(S, (k, v) => k === 'p3f' ? undefined : v), a = J(), d = _s, L = ownbList(S), t = L[0].t; ownbRisk(S, t, 120, 10); ownbSeas(S, t); UI.buy = null; ownbDeal(S); ownbName(S); o.pure = J() === a && _s === d; o.one = L.length === 1;
      const pr = ownbPrice(S, t), lm = ownbLoanMax(S, t), x = { keep: true }; o.price = pr === Math.round(ownbVal(S, t) * 0.6);
      const B = (q) => { S = migrate(JSON.parse(J0)); return ownbBuy(S, t.id, Object.assign({}, x, q)); };
      o.no = [B({ put: 151, loan: 0 }), B({ put: pr + 19, loan: 0 }), B({ put: pr, loan: lm + 1 }), B({ put: 120, loan: 0, keep: false, name: S.teams[0].name, short: 'QZX' }), B({ put: 120, loan: 0, keep: false, name: 'Stone Racing', short: S.teams[0].short }), B({ put: NaN, loan: 0 })];
      S = migrate(JSON.parse(J0)); S.round = 5; o.mid = ownbBuy(S, t.id, { put: 120, loan: 0, keep: true }); S = migrate(JSON.parse(J0)); S.wallet.balance = 50; o.poor = ownbBuy(S, t.id, { put: 120, loan: 0, keep: true });
      S = migrate(JSON.parse(J0)); const w = S.wallet.balance; ownbBuy(S, t.id, { put: 120, loan: 0, keep: true }); o.paid = S.wallet.balance === w - 120; o.undo = ownbUndo(S) && S.wallet.balance === w && !S.mgr.buy && ownbList(S).length === 1; return o;
    });
    T('looking at the deal changes nothing', r.pure && r.one && r.price, r); T('too much, too little, too much loan, taken names, no number, mid season, no money: all refused', r.no.every(x => x === false) && !r.mid && !r.poor, r); T('the money goes at once, and Undo gives it back', r.paid && r.undo, r);
    r = await p.evaluate(() => {   /* seven of eight in the bottom three, without a quitting owner */
      S = migrate(JSON.parse(J0)); S.teams.forEach(t => delete t.tko); const n = S.teams.length, T9 = teamStandings(S), t = T9[9], u = T9[8]; S.season = 12; S.tko.last = -99; S.teams.forEach(x => { x.sh = []; for (let s = 5; s < 12; s++) x.sh.push({ s, pos: x === t || x === u && s > 7 ? 10 : 3 }); x.fin.cash = x === t || x === u ? -5 : 40; });
      const L = ownbSale(S), one = L.length === 1 && L[0].t === t && L[0].k === 8; S.tko.last = 10; return { one, gap: ownbSale(S).length === 0 };
    });
    T('the takeover rule says who is for sale, with this season\'s table', r.one && r.gap, r);
    /* 2. the winter: yours */
    r = await p.evaluate(() => {
      const o = {}, t = start(120, 10, false), was = t.name, X = mgrTeam(S), pr = ownbPrice(S, t), np = (t.spxP.partners || []).length; winter(); const m = S.mgr, w = m.own;
      o.own = !!w && ownbTeam(S) === S.teams[t.id] && mgrTeam(S) === S.teams[t.id] && X.dev.tp && !X.dev.tp.me && m.stage === 'tp'; o.name = [t.name, t.short, t.color, carLivery(t).a].join() === 'Stone Racing,QZX,#0f7f7c,#ffb300' && t.was.slice(-1)[0].name === was;
      o.bank = Math.abs(w.bank - (130 - pr)) < 0.01; o.logo = teamLogo(t.name, t.color, 20) !== teamLogo('Stone Racing Two', t.color, 20) && />S</.test(teamLogo(t.name, t.color, 20)); o.meta = /Alex Stone/.test(linMeta(t).blurb) && !/Magny|Moreau/.test(linMeta(t).blurb);
      o.spon = np === 0 || t.spxP.partners.length <= np; o.news = S.news.filter(x => x.kick === 'TAKEOVER' && x.t === t.id && x.s === S.season).length === 1; o.car = t.fin.cash <= w.car && w.y.tot.car === w.car; o.tps = S.teams.filter(q => q.dev.tp.me).length === 1 && S.teams.every(q => q.dev.tp && q.dev.tp.con);
      const g = JSON.parse(JSON.stringify(S)), S0 = S; S = migrate(g); o.load = worldValidate(S) === true && ownbTeam(S).name === 'Stone Racing' && Math.abs(S.mgr.own.bank - w.bank) < 0.01; S = S0; return o;
    });
    T('owner and principal, the old team has a new principal', r.own && r.tps, r); T('new name, colours and badge; the old name stays in the history', r.name && r.logo && r.meta && r.news, r); T('the bank holds what the page said', r.bank && r.car && r.spon, r); T('it survives a save and a load', r.load, r);
    /* 3. a season of money */
    r = await p.evaluate(() => {
      const o = {}, t = ownbTeam(S), w = S.mgr.own, b0 = w.bank, exp = ownbSeason(S); for (let i = 0; i < 11; i++) mgrRace(S); o.half = Math.abs((w.bank - b0) - (exp / 2 + w.y.bon)) < 0.5;
      const e0 = ownbState(S).end, h0 = S.wallet.balance; o.put = ownbPut(S, 10) && Math.abs(ownbState(S).end - e0 - 10) < 0.01 && Math.abs(S.wallet.balance - h0 + 10) < 0.01; o.most = !ownbPut(S, 16) && ownbInLeft(S) === 15;
      const ll = ownbLoanLeft(S), l0 = w.loan; o.bor = ownbBorrow(S, ll) && !ownbBorrow(S, 5) && Math.abs(w.loan - l0 - ll) < 0.01; const c = t.fin.cash, k = w.car; o.up = ownbCar(S, 5) && w.car === k + 5 && Math.abs(t.fin.cash - c - 5) < 0.01; ownbCar(S, -5); o.carback = Math.abs(t.fin.cash - c) < 0.01; o.noOut = ownbOutMax(S) === 0 && !ownbOut(S, 1);
      season(); o.sum = Math.abs(w.bank - (b0 + 10 + ll + ownbSeason(S))) < 0.6; o.pz = !t.fin.paidPz; const left = t.fin.cash, bk = w.bank, ln = w.loan; winter(); o.left = Math.abs(w.bank - bk - left) < 0.6 && w.loan < ln; o.hist = w.hist.slice(-1)[0].s === S.season - 1; o.budget = Math.abs(w.y.tot.car - w.car) < 0.01 && Math.abs(t.fin.bd.fund - w.car) < 16; o.calls = !S.mgr.hh && !tprWatch(S).length && !golOb(S) && !brdAsk(S, 1); o.mine = ownbTeam(S) === mgrTeam(S); return o;
    });
    T('half a season moves half of the money', r.half, r); T('your own money, a loan and the car money do what they say, up to their limits', r.put && r.most && r.bor && r.up && r.carback && r.noOut, r); T('the season adds up; unspent car money comes back; the loan goes down', r.sum && r.pz && r.left && r.hist && r.budget, r); T('no board, no calls from other teams', r.calls && r.mine, r);
    /* 4. never sold or lost by dice */
    r = await p.evaluate(() => { const t = ownbTeam(S), nm = t.name; S.tko.last = -99; mgrPerson(S).age = 71; let bad = 0; for (let y = 0; y < 5; y++) { S.mgr.own.bank = 80; t.pts = 0; season(); if (y === 2) t.sh.forEach(x => { x.pos = 10; }); const k = tkoCandidate(S); if (k === t || S.tko.pend2 && S.tko.pend2.id === t.id) bad++; S.tko.pend = S.tko.pend2 = null; winter(); if (t.name !== nm || ownbTeam(S) !== t || mgrPerson(S).age !== 72 + y) bad++; } return { bad, age: mgrPerson(S).age, v: worldValidate(S), err: P3.err }; });
    T('five more seasons at the back, aged 71 and up: still yours', !r.bad && r.v === true && !r.err.length, r);
    /* 5. profit and selling */
    r = await p.evaluate(() => { const o = {}, t = ownbTeam(S), w = S.mgr.own; w.bank = 90; const h = w.hist[w.hist.length - 1]; h.net = 30; o.max = ownbOutMax(S); const c = S.wallet.balance; o.out = ownbOut(S, o.max) && Math.abs(S.wallet.balance - c - o.max) < 0.01 && !ownbOut(S, 1); o.early = !!ownbSellWhy(S) && !ownbSell(S); season(); const x = ownbSellSum(S), c2 = S.wallet.balance; o.x = x; o.sell = ownbSell(S) && Math.abs(S.wallet.balance - c2 - x.sum) < 0.1; o.stay = mgrTeam(S) === t && !S.mgr.own && S.mgr.ownLog.length === 1; mgrPerson(S).age = 75; winter(); o.new = t.name !== 'Stone Racing' && !t.liv && mgrTeam(S) === t && /the owner sold it/.test((S.news.filter(n => n.t === t.id && /TAKEOVER|RESCUE/.test(n.kick) && n.s === S.season)[0] || {}).sub); o.b = teamLogo('Stone Racing', '#0f7f7c', 20).includes('>S<'); return o; });
    T('half of a profit goes home, once a season', r.max > 10 && r.out, r); T('selling pays what it says; you stay as principal; new owners bring their own name and colours', r.early && r.sell && r.stay && r.new && r.b, r);
    /* 6. bankrupt */
    r = await p.evaluate(() => {
      const o = {}, t = start(150, 0, false); winter(); const w = S.mgr.own, r0 = tprR(S), h0 = S.wallet.balance; w.y.tot.pay += 120; let warned = 0; while (S.round < seasonRounds(S) && !w.bust) { mgrRace(S); if (w.warn && !warned) { warned = S.round; o.by = w.warn.by; o.need = ownbState(S).need; } }
      o.when = [warned, S.round]; o.time = w.bust && S.round - warned >= 3 && S.round >= o.by; UI.screen = 'hub'; UI.p3pg = ''; render(); o.page = /The money/.test(document.body.textContent) && !!S.mgr.bust; o.job = !mgrTeam(S) && S.mgr.stage === 'pool' && !!t.dev.tp && !t.dev.tp.me && !S.mgr.own; o.rate = Math.abs(tprR(S) - r0 + 7) < 0.11; o.home = S.wallet.balance === h0;
      A['ownb-x'](); o.gone = !S.mgr.bust; season(); winter(); o.sold = t.name !== 'Stone Racing' && !t.liv; for (let y = 0; y < 5 && !mgrTeam(S); y++) { season(); winter(); } o.back = !!mgrTeam(S); if (S.mgr.offer) mgrAccept(S); o.v = worldValidate(migrate(JSON.parse(JSON.stringify(S)))); o.err = P3.err; return o;
    });
    T('a warning comes at least three races before the end', r.time, r); T('bankrupt: the page, no team, 7 points less, the money at home is safe', r.page && r.job && r.rate && r.home && r.gone, r); T('the team is sold in the winter and you get a job again', r.sold && r.back && r.v === true && !r.err.length, r);
    r = await p.evaluate(() => { const o = {}, t = start(150, 0, true), nm = t.name; winter(); o.keep = t.name === nm && !t.liv; S.mgr.own.y.tot.pay += 130; UI.screen = 'hub'; UI.p3pg = ''; A['mgr-ff']({}); o.stop = S.round < seasonRounds(S) && !!S.mgr.own && !!S.mgr.own.warn && UI.p3pg === 'own'; const q = S.round; ownbPut(S, 25); S.mgr.own.y.tot.pay -= 130; ownbCheck(S); o.clear = !S.mgr.own.warn; A['mgr-ff']({}); o.end = S.round === seasonRounds(S); return o; });
    T('the old name can stay; running to the end stops at the warning, and goes on when it is solved', r.keep && r.stop && r.clear && r.end, r);
    r = await p.evaluate(() => { const o = {}; S = migrate(JSON.parse(J0)); const h = S.teams.find(t => herOf(t) && t !== mgrTeam(S)); if (!h) return { ok: true }; S.teams.forEach(t => delete t.tko); h.tko = { s: 1, owner: 'x', left: 0, quit: 1 }; const nm = h.name; S.wallet.balance = 400; const L = ownbList(S), pr = ownbPrice(S, h); if (L[0].t !== h) return { L: L.length }; o.buy = ownbBuy(S, h.id, { put: Math.min(150, pr + 30), loan: Math.max(0, pr + 30 - 150), name: 'Stone Racing', short: 'QZX', b: '#000000' }); winter(); o.ok = o.buy && h.name === nm && ownbTeam(S) === h; return o; });
    T('a heritage team keeps its name', r.ok, r);
    r = await p.evaluate(() => { const o = {}, t = start(150, 0, false); winter(); season(); if (S.mgr.endDone !== S.season) endSeason(S); S.mgr.awSeen = S.season; const w = nwdMake(S, null, 'Robin Hale', 'race'), F = worldView(w, 'f1'), q = F.teams[t.id], tp = q.dev.tp; OWNB_LG = {}; const g = migrate(JSON.parse(JSON.stringify(w))); return { ok: q.name === 'Stone Racing' && tp.name === 'Alex Stone' && !tp.me && tp.con.pay > 0 && tp.con.end <= w.season + 4 && worldValidate(g) === true, badge: teamLogo(q.name, q.color, 20).includes('>S<') && !!OWNB_LG['Stone Racing'], mine: !!ownbTeam(S) }; });
    T('a new driver in that world meets your team, with its badge, and you on a normal contract', r.ok && r.badge && r.mine, r);
    r = await p.evaluate(() => { const o = {}; S = migrate(JSON.parse(J0)); winter(); if (S.mgr.offer) mgrAccept(S); const c = S.wallet.balance; season(); const e = S.wallet.ledger.filter(x => /^tp-pay/.test(x.key)); o.pay = mgrTeam(S) ? e.length >= 1 && S.wallet.balance > c : true; const g = JSON.parse(J0); delete g.mgr.sal; g.round = 4; o.old = migrate(g).mgr.sal === g.season + 1; return o; });
    T('a principal saves from the wages; in a running season of an old save from the next one', r.pay && r.old, r);
    await p.context().close();
    /* 7. the pages */
    await Promise.all([[1440, 900], [1280, 720], [390, 844], [360, 640]].map(async ([w, h]) => {
      const g = await open(w, h), W = w + 'x' + h + ': ', ph = w < 500;
      const fit = () => g.evaluate(() => { const R = document.querySelector('.by') || document.body, bad = [...R.querySelectorAll('b,small,button,h2,h3,em')].filter(e => e.clientWidth && e.scrollWidth > e.clientWidth + 1).map(e => e.textContent.slice(0, 30)); document.querySelectorAll('.zm.by .cdx').forEach(e => { if (e.scrollHeight > e.clientHeight + 3) bad.push('tall ' + e.textContent.slice(0, 20)); }); if (document.documentElement.scrollWidth > innerWidth) bad.push('wide'); return bad.concat(P3.err); });
      await g.evaluate(j => { save = () => true; TKO.from = 1; S = migrate(JSON.parse(j)); S.wallet.balance = 140; UI.screen = 'hub'; UI.mtab = 'you'; UI.p3pg = ''; render(); }, save0);
      await g.click('.b9c [data-act=ownb-deal]'); T(W + 'the deal fits', !(await fit()).length, await fit());
      const a = await g.innerText('#b9pot'); await g.evaluate(() => { const e = document.getElementById('b9put'); e.value = e.max; e.dispatchEvent(new Event('input', { bubbles: true })); }); T(W + 'the slider moves the sum', a !== await g.innerText('#b9pot') && /\$140M of/.test(await g.innerText('#b9own'))); await g.click('.sg button:nth-child(2)'); T(W + 'a loan can be picked', await g.evaluate(() => UI.buy.loan > 0));
      await g.click('[data-act=ownb-next]'); T(W + 'name and colours fit', !(await fit()).length, await fit()); await g.fill('#b9name', 'A'); T(W + 'a bad name waits', await g.locator('#b9go').isDisabled()); await g.fill('#b9name', 'Ember Racing'); await g.locator('#b9name').blur(); T(W + 'three letters by themselves', /^[A-Z]{3}$/.test(await g.inputValue('#b9short'))); await g.click('[data-v="b|#6a4bc4"]'); await g.click('[data-v="sh|circle"]'); T(W + 'the name stays', await g.inputValue('#b9name') === 'Ember Racing');
      await g.click('#b9go'); T(W + 'bought, with a way back until the winter', await g.locator('[data-act=ownb-undo]').count() === 1 && await g.evaluate(() => S.mgr.buy.name === 'Ember Racing')); await g.evaluate(() => A['mgr-winter']({})); T(W + 'the new season opens on your team', await g.evaluate(() => UI.p3pg === 'own' && ownbTeam(S).name === 'Ember Racing')); T(W + 'your team fits', !(await fit()).length, await fit());
      const c0 = await g.evaluate(() => S.mgr.own.car); await g.click('[data-act=ownb-car][data-v="5"]'); T(W + 'more for the car', await g.evaluate(c => S.mgr.own.car === c + 5, c0)); if (await g.locator('[data-act=ownb-m][data-v=loan]').isEnabled()) { await g.click('[data-act=ownb-m][data-v=loan]'); T(W + 'borrow fits', !(await fit()).length, await fit()); await g.locator('[data-act=ownb-bor]').first().click(); T(W + 'borrowed', await g.evaluate(() => UI.ownm === '' && S.mgr.own.loan > 0)); }
      for (const v of ['hq', 'you|job', 'staff|money', 'staff|staff', 'drv|my', 'sea|stand']) { await g.evaluate(v => { UI.p3pg = ''; A['p3-go']({ v: v + '|' }); }, v); const q = await g.evaluate(() => [document.body.innerText, P3.err.length]); T(W + v + ' opens, without a board or a contract to S50 and more', !q[1] && !/Contract to S5|To S5\d|Your board|The board is/.test(q[0]) && q[0].length > 200, q[0].slice(0, 200)); }
      await g.evaluate(() => { for (let i = 0; i < 6; i++) mgrRace(S); S.mgr.own.bank = 4; S.mgr.own.y.tot.pay += 60; ownbWarn(S); UI.mtab = 'hq'; UI.p3pg = ''; render(); }); T(W + 'Home says the bank runs out', /bank is running out/i.test(await g.evaluate(() => p3Todo(S, ownbTeam(S)).need.map(x => x[1]).join())));
      await g.evaluate(() => A['ownb-go']()); T(W + 'the warning fits', /almost empty/.test(await g.innerText('.by')) && !(await fit()).length, await fit());
      await g.evaluate(() => { while (!S.mgr.own.bust) mgrRace(S); render(); }); T(W + 'bankrupt fits', /The bank takes the team/.test(await g.innerText('.by')) && !(await fit()).length, await fit()); await g.click('footer [data-act=ownb-x]'); T(W + 'and life goes on without a team', await g.evaluate(() => !S.mgr.bust && !P3.err.length && document.body.innerText.length > 200)); await g.context().close();
    }));
  } catch (e) { T('stopped: ' + e.message, false); }
  console.log('RESULT ' + ok + '/' + n); await b.close(); process.exit(ok === n ? 0 : 1);
})();
