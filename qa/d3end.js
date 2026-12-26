/* The driver career on a phone: season review, winter, retirement, a new driver, a reserve year (3.4). node qa/d3end.js [index.html] */
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); let ok = 0, n = 0;
  const T = (w, x, d) => { n++; if (x) ok++; else console.log('  FAIL ' + w, d === undefined ? '' : JSON.stringify(d).slice(0, 500)); };
  pg.on('pageerror', e => T('page error ' + e.message, false)); pg.setDefaultTimeout(20000);
  await pg.goto('file://' + path.resolve(process.argv[2] || 'index.html')); await pg.waitForFunction(() => STORE.ready);
  await pg.evaluate(() => {
    save = function () {}; if (typeof DGO !== 'undefined') DGO.on = false;
    window.race = () => { const ci = S.cal[S.round]; trainingPrepare(S); evaluationPrepare(S, ci); const R = runRace2(S, ci, qualiGrid2(S, ci), {}); let fl = null; R.cars.forEach(f => { if (!f.dnf && f.best < 900 && (!fl || f.best < fl.best)) fl = f; }); R.fl = { di: fl.di, t: fl.best }; finishRace(S, { ci: R.ci, c: R.c, fl: R.fl, cls: R.cls.map(f => ({ car: { d: f.d, di: f.di, isP: f.isP, grid: f.grid, dnf: f.dnf }, pos: f.pos, dnf: !!f.dnf })) }, 4); };
    window.year = () => { while (S.round < seasonRounds(S)) race(); closeModal(); };
    window.sweep = (scr, L) => { const bad = [], a = S && JSON.stringify(S), c = _s; P3.err.length = 0;
      L.forEach(o => { UI.screen = scr; D3.st.eS = { review: 'rev', season: 'win', retire: 'ret', 'new': 'new' }[scr]; Object.assign(D3.st, { sh: '' }, o); render(); const R = document.querySelector('.d9'), w = scr + JSON.stringify(o); if (!R) { bad.push(w + ' no page ' + P3.err.join().slice(0, 300)); return; }
        if ([...R.children].some(x => !/^(pht|qm|vft|qov)\b/.test(x.className))) bad.push(w + ' outside'); const m = R.innerText.match(/.{0,20}(NaN|undefined|null|\[object).{0,20}/); if (m) bad.push(w + ' ' + m[0]); if (document.documentElement.scrollWidth > innerWidth) bad.push(w + ' wide');
        R.querySelectorAll('.d9n b,.d9n small,.d9i,.dsg button,.vft button,.d9u b,h1').forEach(x => { if (x.scrollWidth > x.clientWidth + 1 && x.clientWidth) bad.push(w + ' cut ' + x.textContent); }); });
      Object.assign(D3.st, { sh: '', rv: 's', wt: 'w', qt: 'c' }); render(); return { bad: [...new Set(bad)].slice(0, 6), same: (S && JSON.stringify(S)) === a, dice: _s === c }; };
    window.REV = [{ rv: 's' }, { rv: 'r' }, { rv: 'r', sh: 'rr', rk: 2 }, { rv: 'a' }, { rv: 't', rs: 'd' }, { rv: 't', rs: 't' }, { rv: 's', sh: 'menu' }];
    window.WIN = [{ wt: 'w' }, { wt: 'sk' }, { wt: 'sk', sh: 'rate' }, { wt: 'ab' }, { wt: 'ab', sh: 'abs' }].concat(['age', 'sps', 'tst', 'lic', 'ret', 'cb', 'wait', 'menu'].map(sh => ({ wt: 'w', sh })));
    window.RET = [{ qt: 'c' }, { qt: 's' }, { qt: 'n' }, { qt: 'n', sh: 'suc' }, { qt: 'n', sh: 'pro' }, { qt: 'c', sh: 'menu' }];
  });
  const look = async (w, scr, L) => { for (const [x, y] of [[390, 844], [360, 640], [820, 1100]]) { await pg.setViewportSize({ width: x, height: y }); await pg.waitForTimeout(80); const r = await pg.evaluate(([s, l]) => sweep(s, window[l]), [scr, L]); T(w + ' ' + x + ': every view draws', !r.bad.length, r.bad); T(w + ' ' + x + ': looking changes nothing', r.same && r.dice, r); } await pg.setViewportSize({ width: 390, height: 844 }); };
  const tap = s => pg.locator(s).first().click(), scr = () => pg.evaluate(() => UI.screen + ' ' + UI.tab);
  /* a new driver, all by taps */
  await pg.evaluate(() => { S = null; UI.screen = 'menu'; render(); A['new']({}); });
  T('the new driver page opens', await pg.locator('.d9-new').count() === 1);
  await pg.fill('#w8f', ''); await tap('.vft .yes'); T('a name is needed', await pg.evaluate(() => draft().step === 1 && !!document.querySelector('.d9x')));
  await pg.fill('#w8f', 'Test'); await pg.fill('#w8l', 'Driver'); T('the card follows the name', /Driver/.test(await pg.innerText('#c43-live')));
  await pg.selectOption('#w8n', 'NL'); await tap('.d9i .nb'); await tap('.d9p button:nth-child(40)'); T('number and country', await pg.evaluate(() => draft().num === 41 && draft().nat === 'NL' && !document.querySelector('.qov')), await pg.evaluate(() => [draft().num, draft().nat]));
  await tap('.d9u button:nth-child(4)'); const st = await pg.evaluate(() => draft().arch); await look('step 1', 'new', 'REV'); await tap('.vft .yes');
  await tap('.d9d button:nth-child(9)'); await tap('.dsg button:nth-child(2)'); await tap('.d9j>div:nth-of-type(1) button:nth-child(5)'); T('helmet colour', await pg.evaluate(() => draft().helm.c1 === HPAL[4])); await tap('.dsg button:nth-child(3)'); await tap('.d9j>div:nth-of-type(3) button:nth-child(3)'); T('helmet paint', await pg.evaluate(() => draft().helm.f === 2)); await look('step 2', 'new', 'REV'); await tap('.vft .yes');
  await tap('.d9u.bk button:nth-child(1)'); await tap('.d9tm .qsl>button:nth-child(3)'); T('money and team', await pg.evaluate(() => draft().background === 'family' && draft().team === +document.querySelectorAll('.d9tm .qsl>button')[2].dataset.v)); await look('step 3', 'new', 'REV'); await tap('.vft .yes');
  const q = await pg.evaluate(() => { const q = juniorEntryQuote(draft()); return { left: d3Cash(q.cash - q.own), shown: [...document.querySelectorAll('.d9lg .dkv b')].pop().textContent, team: q.team.key }; }); T('what is left is the real sum', q.left === q.shown, q); await look('step 4', 'new', 'REV');
  await tap('.vft .yes'); await pg.waitForTimeout(200); T('the career starts as drawn', await pg.evaluate(([a, k]) => !!S && UI.screen === 'hub' && me().name === 'Test Driver' && me().num === 41 && me().nat === 'NL' && S.arch === a && myTeam().key === k && !!document.querySelector('.d3'), [st, q.team]));
  /* the season review and the winter in F3 */
  await pg.evaluate(() => { A['onb-style']({ v: 'casual' }); year(); A.tab({ v: 'utama' }); }); await tap('.dgo'); T('the season review opens', await pg.locator('.d9-rev').count() === 1, await scr()); await look('review F3', 'review', 'REV');
  await tap('.vft .yes'); T('Done goes Home', /^hub utama/.test(await scr())); await pg.evaluate(() => { closeModal(); }); await tap('.dgo'); T('the winter opens', await pg.locator('.d9-win').count() === 1, await scr()); await look('winter F3', 'season', 'WIN');
  await pg.evaluate(() => { S.wallet.balance = 9; Object.assign(D3.st, { wt: 'w', sh: '' }); render(); }); T('every offer is on the page', await pg.evaluate(() => d3Offers(S).length > 0 && document.querySelectorAll('.dwl .l>button').length === d3Offers(S).length));
  const pr = await pg.evaluate(() => { const a = d3eAge(S); return { r: a.nx, age: a.v.age, rows: a.v.rows.map(x => x.after) }; });
  const of = await pg.evaluate(() => { const o = d3Offers(S)[0]; return { l: o.league, t: o.team, s: S.season }; }); await tap('.dwl .l>button'); T('an offer opens', await pg.locator('.dof').count() === 1); await tap('.qft .qgo'); await pg.waitForTimeout(150);
  T('signing starts the season with them', await pg.evaluate(x => S.season === x.s + 1 && leagueOf(S) === x.l && me().team === x.t, of)); T('the winter told the truth about age', await pg.evaluate(p => me().age === p.age && ovr(me()) === p.r && PROGRESSION.stats.every((k, i) => me()[k] === p.rows[i]), pr), pr);
  /* F1: the champion, a contract that goes on, leaving */
  await pg.evaluate(() => { for (let y = 0; y < 8 && leagueOf(S) !== 'f1'; y++) { closeModal(); S.wallet.balance = 9; S.market8.license.earned = true; me().age = Math.max(me().age, 19); PROGRESSION.stats.forEach(k => { me()[k] = 90; }); S.round = seasonRounds(S); S.drivers.forEach((d, i) => { d.pts = d === me() ? 300 : 50 - i; }); endSeason(S); const L = d3Offers(S).sort((a, b) => (b.league === 'f1') - (a.league === 'f1') || (b.league === 'f2') - (a.league === 'f2')); A['market-sign']({ v: L[0].id }); } closeModal(); S.contract = 3; if (me().con) me().con.end = S.season + 2; year(); me().pts += 900; A.tab({ v: 'utama' }); });
  T('reached F1', await pg.evaluate(() => leagueOf(S) === 'f1')); await tap('.dgo'); T('the champion page', /World champion/.test(await pg.innerText('.d9r'))); await look('review F1', 'review', 'REV');
  T('races on the page equal the season', await pg.evaluate(() => { D3.st.rv = 'r'; D3.st.sh = ''; render(); const R = p3Rows(S, 'f1', S.season); return document.querySelectorAll('.d9q button').length === R.length && R.every((e, i) => { const m = d3Mine(e); return !m || document.querySelectorAll('.d9q b')[e.r].textContent === (m[2] ? p3Ord(m[2]) : 'Out'); }); }));
  await tap('.vft .yes'); await pg.evaluate(() => closeModal()); await tap('.dgo'); await look('winter F1', 'season', 'WIN');
  await pg.evaluate(() => { S.xp = 200; me().pace = statCap(S, 'pace') - 1; Object.assign(D3.st, { wt: 'sk', sh: '' }); render(); }); const p0 = await pg.evaluate(() => me().pace); await tap('.dsk>div:first-child .bt'); T('XP can be spent in the winter', await pg.evaluate(() => me().pace) === p0 + 1);
  await pg.evaluate(() => { const o = me().age; me().age = AGEING.retireAt - 1; Object.assign(D3.st, { wt: 'w', sh: '' }); render(); window.__o = o; }); T('at the age limit only retiring is left', await pg.evaluate(() => document.querySelectorAll('.vft button').length === 1 && !!document.querySelector('.vft [data-act="retire"]')));
  await pg.evaluate(() => { me().age = __o; render(); }); const s0 = await pg.evaluate(() => S.season); await tap('.vft .yes'); await pg.waitForTimeout(150); T('the next season starts', await pg.evaluate(s => S.season === s + 1 && UI.screen === 'hub', s0), await scr());
  /* the press question before the season has the light look and no P1 */
  await pg.evaluate(() => { closeModal(); year(); A['season-end']({}); A.retire({}); }); T('the retirement page', await pg.locator('.d9-ret').count() === 1); await look('retired', 'retire', 'RET');
  T('the farewell numbers are the career', await pg.evaluate(() => { D3.st.qt = 'c'; D3.st.sh = ''; render(); const D = rtxData(S, careerRetire(S, 'Retired')), b = [...document.querySelectorAll('.d9z .d9n b')].map(x => +x.textContent); return b[1] === D.f1.w && b[2] === D.f1.pd && b[3] === D.f1.pl; }));
  await tap('.vft .yes'); await tap('[data-v="sh|suc"]'); await pg.fill('#successor-name', 'Second Driver'); await tap('.qft .qgo'); T('a new driver in the same world', await pg.evaluate(() => UI.screen === 'new' && !!draft().source && draft().first === 'Second Driver') && await pg.locator('.d9-new').count() === 1); await look('successor', 'new', 'REV');
  /* an old save in a reserve year */
  await pg.evaluate(() => { seedRnd(3); S = newProCareer('Test Driver', 'race', 7, 'f3'); S.sit = { s: S.season, team: me().team, focus: 'pace' }; UI.screen = 'hub'; UI.tab = 'utama'; render(); closeModal(); }); T('the reserve year page', await pg.locator('.d9-sit .vft .yes').count() === 1);
  await pg.setViewportSize({ width: 1366, height: 768 }); await pg.waitForTimeout(150); T('the computer keeps the old pages', await pg.evaluate(() => { seedRnd(3); S = newProCareer('Test Driver', 'race', 7, 'f3'); year(); return ['review', 'new', 'retire'].every(s => { UI.screen = s; if (s === 'retire') careerRetire(S, 'Retired'); render(); return !document.querySelector('.d9'); }); }));
  console.log('RESULT ' + ok + '/' + n); await b.close();
})();
