/* 3.14.0: a new driver in the manager's world (src/nwd232.js, careerBegin and careerCarry in src/career23.js). node qa/nwd.js */
const { chromium } = require('playwright'), { pathToFileURL } = require('node:url'), path = require('node:path');
(async () => {
  const b = await chromium.launch(); let ok = 0, n = 0; const T = (w, x, d) => { n++; if (x) { ok++; console.log('  ok   ' + w); } else console.log('  FAIL ' + w, d === undefined ? '' : JSON.stringify(d).slice(0, 700)); };
  const open = async (w, h) => { const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 700, hasTouch: w < 700 }), p = await c.newPage(); p.setDefaultTimeout(9000); p.on('pageerror', e => T('page error ' + e.message, false)); await p.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await p.waitForFunction(() => STORE.ready); return p; };
  try {
    const p = await open(1440, 900);
    const save0 = await p.evaluate(() => { window._sv = save; save = () => true; seedRnd(23); S = mgrNewCareer('Old Boss', 'eng', 'GB'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]); for (let y = 0; y < 2; y++) { while (S.round < seasonRounds(S)) mgrRace(S); if (!y) { endSeason(S); startNewSeason(S, null, null); } } S.mgr.awSeen = S.season; if (!offMyTeam(S)) throw new Error('no team'); return JSON.stringify(S); });
    /* 1. the world */
    const r = await p.evaluate(j => {
      const o = {}; S = migrate(JSON.parse(j)); const G = S, a = JSON.stringify(S), d0 = _s, t = offMyTeam(S), N = S.season;
      const w = nwdMake(S, null, 'Robin Hale', 'race'); o.same = S === G && JSON.stringify(S) === a && _s === d0; o.twice = JSON.stringify(nwdMake(S, null, 'Robin Hale', 'race')) === JSON.stringify(w);
      const F = worldView(w, 'f1'), P = w.drivers[w.pi], ps = F.teams.map(x => x.dev.tp).concat(w.lead.pool.tp), me = ps.filter(q => q.name === 'Old Boss');
      o.start = [leagueOf(w), w.season - N, w.round, P.name, P.age, !!w.mgr, !!w.bench, !!w.sit, w.xp]; o.me = me.length === 1 && !me[0].me && me[0].hist.length >= 1 && me[0].rh.length >= 1 && ps.every(q => !q.me);
      o.keep = { arcv: w.arcv.length === G.arcv.length + 1 && w.arcv.every(e => !e.me), aw: w.awards.length === G.awards.length + 1, rr: w.rr.length === G.rr.length && w.rr.every(x => x.c.every(c => !c[5])), th: Object.keys(w.th).length === Object.keys(G.th).length, ret: w.retired.length >= G.retired.length, sh: F.teams.every(x => x.sh.length === N), staff: !!w.lead.pool.td.length, mfr: !!w.mfr, face: Object.keys(G.mgr.p3f).every(k => w.p3f[k] === G.mgr.p3f[k]) };
      /* what of the save does not go along is the player's */
      o.left = Object.keys(G).filter(k => !(k in w) && CAREER_OWN.indexOf(k) < 0);
      try { o.valid = worldValidate(migrate(JSON.parse(JSON.stringify(w)))); } catch (e) { o.valid = e.message; }
      o.no = [nwdMake(S, null, 'Old Boss', 'race'), nwdMake(S, null, S.drivers[3].name, 'race'), nwdMake(S, 'person-nobody', null, 'race')].every(x => x === null);
      S.round = 5; o.mid = nwdCan(S) || nwdMake(S, null, 'Robin Hale', 'race'); return o;
    }, save0);
    T('the manager save is only read, and the same start gives the same world', r.same && r.twice, r);
    T('the new driver: 16, F3, next season, nothing left of the manager', r.start.slice(0, 8).join() === 'f3,1,0,Robin Hale,16,false,false,false', r.start);
    T('the old self is a principal like the others, with jobs and ratings', r.me);
    T('the world keeps its memory', Object.values(r.keep).every(Boolean), r.keep); T('every other field goes along', !r.left.length, r.left); T('the world is valid after a load', r.valid === true, r.valid);
    T('a taken name, an unknown driver, or the middle of a season: no', r.no && !r.mid, [r.no, !!r.mid]);
    /* 2. everybody on the list can be taken over */
    const q = await p.evaluate(j => { S = migrate(JSON.parse(j)); const out = [], K = nwdKids(S, 'f2').concat(nwdKids(S, 'f3')); K.forEach(k => { try { const w = nwdMake(S, k.d.uid, null, 'pace'), P = w && w.drivers[w.pi]; if (!w || P.uid !== k.d.uid || P.name !== k.d.name || P.age !== k.d.age + 1 || !/f2|f3/.test(leagueOf(w)) || worldValidate(w) !== true) out.push(k.d.name); if (w && w.hist.some(h => /:/.test(h.team))) out.push(k.d.name + ' team ' + w.hist[0].team); } catch (e) { out.push(k.d.name + ': ' + e.message); } }); return { n: K.length, out, ages: K.every(k => k.d.age <= 21) }; }, save0);
    T('every driver on the list can be taken over (' + q.n + ')', q.n > 20 && !q.out.length && q.ages, q.out);
    /* a driver the winter takes to F1, or leaves without a seat, still gets his F2 or F3 seat */
    const s = await p.evaluate(j => { const o = []; ['f1', 'res', 'gone'].forEach(k => { S = migrate(JSON.parse(j)); const d = careerCopy(nwdMake(S, null, 'Robin Hale', 'race')); d.world.leagues.f3 = worldView(d, 'f3'); const g = { season: d.season, world: d.world, retired: d.retired, mode: 'pro', league: 'none', people: d.people, meta: d.meta }; let x; const f1 = d.world.leagues.f1, f2 = d.world.leagues.f2; if (!f2.reserves.length) { const z = worldRookie(d, 'f2', true); personId(d, z); z.team = -1; z.id = -1; f2.reserves.push(z); }
      if (k === 'f1') x = f1.drivers[4]; else if (k === 'res') x = f2.reserves[0]; else { x = f2.reserves.pop(); x.exitReason = 'x'; g.retired.push(x); }
      const y = careerSeat(g, x.uid, 'f2'); o.push(!!y && f2.drivers[y.id] === y && f2.drivers.length === 20 && f1.drivers.length === 20 && f1.drivers.every((z, i) => z.id === i) && [f1, f2].every(v => v.teams.every(t => v.drivers.filter(z => z.team === t.id).length === 2)) && !g.retired.some(z => z.uid === x.uid)); }); return o; }, save0);
    T('up in F1, a reserve, or gone after the winter: he still has a junior seat', s.every(Boolean), s);
    /* 3. on to F1 */
    const l = await p.evaluate(j => {
      DGO.on = false; S = migrate(JSON.parse(j)); S = migrate(JSON.parse(JSON.stringify(nwdMake(S, nwdKids(S, 'f2')[0].d.uid, null, 'pace')))); S.settings.style = 'casual'; const f = worldView(S, 'f1'), A0 = {}, s0 = S.season; f.teams.forEach(t => { A0[t.dev.tp.name] = [t.dev.tp.age, t.dev.tp.con.end]; });
      const year = () => { while (S.round < seasonRounds(S)) { const ci = S.cal[S.round]; trainingPrepare(S); evaluationPrepare(S, ci); const R = runRace2(S, ci, qualiGrid2(S, ci), {}); let fl = null; R.cars.forEach(f => { if (!f.dnf && f.best < 900 && (!fl || f.best < fl.best)) fl = f; }); R.fl = { di: fl.di, t: fl.best }; finishRace(S, { ci: R.ci, c: R.c, fl: R.fl, cls: R.cls.map(f => ({ car: { d: f.d, di: f.di, isP: f.isP, grid: f.grid, dnf: f.dnf }, pos: f.pos, dnf: !!f.dnf })) }, 4); } closeModal(); };
      const o = {}; for (let y = 0; y < 4 && leagueOf(S) !== 'f1'; y++) { PROGRESSION.stats.forEach(k => { me()[k] = 90; }); S.market8.license.earned = true; S.wallet.balance = 9; year(); endSeason(S); const L = d3Offers(S).filter(x => x.league === 'f1'); if (L.length) A['market-sign']({ v: L[0].id }); else startNewSeason(S, null, null); closeModal(); }
      const k = S.season - s0; o.f1 = leagueOf(S) === 'f1'; o.k = k; o.sh = S.teams.every(t => { const y = t.sh.map(x => x.s); return new Set(y).size === y.length && y.length === S.season - 1; }); o.age = S.teams.every(t => { const a = A0[t.dev.tp.name]; return a && t.dev.tp.age === a[0] + k && t.dev.tp.con.end >= S.season; });
      year(); endSeason(S); startNewSeason(S, null, null); try { o.valid = worldValidate(S); } catch (e) { o.valid = e.message; } o.err = P3.err.slice(); return o;
    }, save0);
    T('from F2 to F1: the F1 teams have every season, the staff is ' + l.k + ' older, with a contract', l.f1 && l.sh && l.age, l); T('and a season in F1 with its winter runs', l.valid === true && !l.err.length, l);
    /* 4. a retired driver who goes on in the same world keeps the world too */
    const e = await p.evaluate(() => { seedRnd(4); S = newProCareer('Old Racer', 'pace', 7, 'f1'); S.round = 0; while (S.round < seasonRounds(S)) { const ci = S.cal[S.round], R = runRace2(S, ci, qualiGrid2(S, ci), {}); let fl = R.cars[0]; R.fl = { di: fl.di, t: fl.best }; finishRace(S, { ci: R.ci, c: R.c, fl: R.fl, cls: R.cls.map(f => ({ car: { d: f.d, di: f.di, isP: f.isP, grid: f.grid, dnf: f.dnf }, pos: f.pos, dnf: !!f.dnf })) }, 4); } closeModal(); endSeason(S); careerRetire(S, 'Retired'); const kept = S.arcv; S.hist[0].champ = S.hist[0].champ || 'X'; S.arcv = []; const ch = S.hist[0].champ, a = kept.length, u = S.playerUid, y = careerSuccessor(S, null, 'Next Kid', 'wet'); return { y, a: S.arcv.length >= a && !!S.lead && Object.keys(S.th).length > 0 && Object.values(S.th).every(L => L.every(x => !x.me)), ret: S.retired.some(x => x.uid === u), old: S.arcv.some(e => e.s === 1 && e.ch === ch && e.d.length === 20 && !e.me), rr: S.rr.length === 22 && S.rr.every(x => x.c.every(c => !c[5])), pr: !S.playerRetired && !S.career9.retirement && S.career.starts === 0, v: worldValidate(S) }; });
    T('a season older than the archive is written down from the old driver\'s history', e.old, e); T('a retired driver\'s successor keeps staff, archive and tracks, and starts with a clean record', e.y && e.a && e.ret && e.rr && e.pr && e.v, e);
    await p.context().close();
    /* 5. the pages */
    for (const [w, h] of [[1440, 900], [1280, 720], [390, 844], [360, 640]]) {
      const g = await open(w, h), W = w + 'x' + h + ': ';
      await g.evaluate(j => { S = migrate(JSON.parse(j)); save(); UI.screen = 'hub'; UI.mtab = 'hq'; UI.p3pg = ''; render(); window.orig = JSON.stringify(S); }, save0);
      const bx = await g.locator('[data-act=nwd-open]').boundingBox(); T(W + 'Home has the button', bx && bx.height > 40 && bx.height < 75 && bx.y + bx.height < h, bx);
      await g.evaluate(() => { S.round = 3; render(); }); T(W + 'and not during a season', await g.locator('[data-act=nwd-open]').count() === 0); await g.evaluate(() => { S.round = seasonRounds(S); render(); window.orig = JSON.stringify(S); });
      await g.click('[data-act=nwd-open]'); T(W + 'no name: Next waits', await g.locator('#nwd-go').isDisabled()); await g.fill('#w8f', 'Old'); await g.fill('#w8l', 'Boss'); T(W + 'your old name is taken', await g.locator('#nwd-go').isDisabled() && /taken/.test(await g.innerText('#nwd-f1')));
      await g.fill('#w8f', 'Robin'); await g.fill('#w8l', 'Hale'); await g.selectOption('#w8n', 'IE'); T(W + 'the name stays when the page is drawn again', await g.inputValue('#w8f') === 'Robin' && !(await g.locator('#nwd-go').isDisabled()) && /Hale/.test(await g.innerText('#nwd-nm')));
      const fit = () => g.evaluate(() => { const R = document.querySelector('.nwd,.nwp0'), bad = [...R.querySelectorAll('b,small,button,h1,h2,h3,em')].filter(e => e.clientWidth && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).textOverflow !== 'ellipsis').map(e => e.textContent.slice(0, 30)); if (document.documentElement.scrollWidth > innerWidth) bad.push('wide'); return bad; });
      let f = await fit(); T(W + 'nothing is cut (new driver)', !f.length, f); await g.click('[data-v="nm|pick"]'); T(W + 'the first young driver is picked', !(await g.locator('#nwd-go').isDisabled()) && await g.locator('[data-v^="nu|"].on').count() === 1);
      T(W + 'ratings nobody has scouted are a range', await g.evaluate(() => nwdKids(S, 'f2').every(k => sctLevel(S, k.d) > 0 ? nwdRt(S, k.d, '-') === '' + ovr(k.d) : /^\d+-\d+$/.test(nwdRt(S, k.d, '-')))));
      await g.click('[data-v="nk|f3"]'); f = await fit(); T(W + 'nothing is cut (young drivers)', !f.length, f); await g.click('[data-v="nk|f2"]');
      await g.locator('[data-v^="nu|"]').nth(1).click(); const who = await g.evaluate(() => { const d = nwdPick(S, UI.draft)[1].d; return [d.uid, d.name]; }); await g.click('#nwd-go');
      T(W + 'on to the helmet, with the name of the driver', await g.evaluate(x => UI.screen === 'new' && draft().step === 2 && draftName(draft()) === x[1], who)); await g.evaluate(() => A['w8-back']({})); T(W + 'Back returns to the list', await g.evaluate(() => UI.screen === 'nwd' && UI.draft.nm === 'pick'));
      T(W + 'looking changed nothing', await g.evaluate(() => JSON.stringify(S) === orig)); await g.click('#nwd-go'); await g.evaluate(() => { A['w8-next']({}); A['w8-next']({}); });
      if (w === 1280) { await g.evaluate(() => { STORE.have = { 1: 1, 2: 1, 3: 1, 4: 1 }; }); T(W + 'four slots used: it refuses and keeps your team', await g.evaluate(() => A['new-go']({}) === false && !!S.mgr && STORE.cur === 1)); await g.evaluate(() => { STORE.have = { 1: 1 }; }); }
      await g.evaluate(() => { window.oldPage = 1; A['new-go']({}); }); await g.waitForFunction(() => typeof STORE !== 'undefined' && STORE.ready && !window.oldPage && typeof S !== 'undefined' && S && S.pi >= 0);
      T(W + 'signed: slot 2, a fresh page, that driver', await g.evaluate(x => STORE.cur === 2 && S.playerUid === x[0] && me().name === x[1] && UI.screen === 'hub' && !P3.err.length, who), await g.evaluate(() => [STORE.cur, me().name, P3.err]));
      T(W + 'the team career is in slot 1 as it was', await g.evaluate(j => new Promise(z => storeGet(1, t => { const a = JSON.parse(t); z(a.mgr.name === 'Old Boss' && a.season === JSON.parse(j).season && a.round === seasonRounds(a) && !!a.teams.some(x => x.dev.tp.me)); })), save0)); await g.context().close();
    }
  } catch (e) { T('stopped: ' + e.message, false); }
  console.log('RESULT ' + ok + '/' + n); await b.close(); process.exit(ok === n ? 0 : 1);
})();
