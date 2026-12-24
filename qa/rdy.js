/* 3.2.0 (src/rdy210.js): ready for new rules is earned with wind tunnel hours, no draw. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  const open = async (w, h) => { const pg = await browser.newPage({ viewport: { width: w, height: h }, isMobile: w < 800, hasTouch: w < 800 }); pg.on('pageerror', e => errors.push(e.message)); await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready);
    await pg.evaluate(() => { DGO.on = false; window.NEW = (kind) => { seedRnd(11); S = mgrNewCareer('QA Ready', 'eng'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]); if (kind) { S.regMinor = S.season + 1; S.rgMinorAnn = S.season + 1; } window.T = offMyTeam(S); };
      window.RUN = (rs, n) => { offState(S).rs = rs; for (let i = 0; i < n; i++) { S.mgr.hh = null; mgrRace(S); } }; }); return pg; };
  const look = async ([w, h]) => { const p = await open(w, h), x = await p.evaluate(async () => { const o = [], go = async (k) => { UI.screen = 'hub'; UI.p3pg = null; try { closeModal(); } catch (e) { } UI.mtab = 'hq'; render(); A['p3-go']({ v: 'car|next|' }); for (let i = 0; i < 80; i++) { await new Promise(r => setTimeout(r, 60)); if (P3.packs.core == 2 && P3.packs.people == 2 && !P3.busy && !P3.queue.length) break; } const b = document.querySelectorAll('.rdy'), r = b[0] && b[0].getBoundingClientRect(); if (b.length !== 1 || !b[0].classList.contains('r-' + k) || r.height < 40 || r.height > 96 || r.width < 200 || r.right > innerWidth || /undefined|NaN/.test(b[0].innerText) || [...b[0].querySelectorAll('b,small')].some(z => z.scrollWidth > z.clientWidth + 1) || P3.err.length) o.push(k + ' ' + (b[0] ? b[0].className + ' ' + r.width + 'x' + r.height + ' ' + b[0].innerText : 'none') + P3.err.splice(0)); };
      NEW(true); offState(S).rs = 'now'; await go('short'); offState(S).rs = 'next'; await go('on'); const s = JSON.stringify(S); RUN('all', 8); await go('ok'); S = migrate(JSON.parse(s)); T = offMyTeam(S); RUN('now', rdyBy(S)); await go('no'); return o; }); ck(w + 'x' + h + ': the band draws in its four states', !x.length, x); await p.close(); };
  /* the pages and the rule are checked side by side */
  const looks = [[1920, 940], [1280, 665], [390, 844], [360, 640]].reduce((p, x, i) => { p[i % 2] = p[i % 2].then(() => look(x)); return p; }, [Promise.resolve(), Promise.resolve()]);
  const pg = await open(1280, 665);
  const r = await pg.evaluate(() => {
    const o = {}, st = () => rdyOf(S, T); NEW(false); o.none = rdyOf(S, T) === null && rdyBand(S, T) === ''; NEW(true); const base = JSON.stringify(S), fresh = () => { S = migrate(JSON.parse(base)); T = offMyTeam(S); seedRnd(5); };
    o.by = rdyBy(S); /* each setting: what is promised at the start is what happens */
    o.plans = {}; for (const rs of ['auto', 'now', 'bal', 'next', 'all']) { fresh(); offState(S).rs = rs; const p = st(); let at = null; for (let i = 0; i < o.by; i++) { RUN(rs, 1); if (at == null && T.dev.regReady) at = S.round; if (i === o.by - 2) o['open' + rs] = !!T.dev.regDecided; } o.plans[rs] = { said: [p.st, p.at, p.end], at, ready: !!T.dev.regReady, st: st().st, pct: st().pct, dec: !!T.dev.regDecided }; }
    /* changed on the way: the page is right about that too, and all in gets to 100% */
    o.sw = []; for (const [k, rs] of [[3, 'all'], [2, 'next'], [5, 'all'], [4, 'now'], [1, 'bal']]) { fresh(); RUN('auto', k); offState(S).rs = rs; const p = st(); let at = null; while (S.round < o.by) { RUN(rs, 1); if (at == null && T.dev.regReady) at = S.round; } o.sw.push([k, rs, p.at, at, T.dev.rs.h.join(' ')]); }
    /* ready early, then back to this year's car: it stays */
    fresh(); RUN('next', 9); const e = !!T.dev.regReady; RUN('now', 5); o.stay = e && T.dev.regReady && st().st === 'ok'; o.news = S.news.filter(x => x.kick === 'NEW RULES').length;
    /* no dice: other seeds, the same teams ready; and asking uses none */
    const who = (sd) => { fresh(); seedRnd(sd); RUN('auto', o.by); return S.teams.map(t => +!!t.dev.regReady).join(''); }; o.w = [who(1), who(2), who(3)]; const d0 = _s; rdyOf(S, T); rdyBand(S, T); rdyPack(S); rdyRace(S, S.teams[0], S.round); o.pure = _s === d0;
    /* a better principal needs fewer hours */
    fresh(); const X = S.teams.find(t => t !== T), race = (t, sk) => { const k = t.dev.tp.skill; t.dev.tp.skill = sk; const q = rdyQ(t); t.dev.tp.skill = k; return q; }; o.q = race(X, 0.8) < race(X, 1.2) && race(T, 0.8) === race(T, 1.2);
    /* a save halfway, a season already decided */
    fresh(); RUN('next', 4); const a = st().pct; S = migrate(JSON.parse(JSON.stringify(S))); T = offMyTeam(S); o.save = a > 0 && st().pct === a; fresh(); T.dev.regDecided = true; T.dev.regReady = false; RUN('all', o.by); o.kept = !T.dev.regReady && st().st === 'no'; fresh(); T.dev.regDecided = true; T.dev.regReady = true; RUN('now', o.by); o.kept2 = !!T.dev.regReady;
    /* the winter opens a new account */
    fresh(); RUN('next', seasonRounds(S)); S.mgr.hh = null; A['mgr-winter']({}); o.clear = !offMyTeam(S).dev.regReady && !offMyTeam(S).dev.regDecided;
    /* switched off: the old draw, once, at the deadline */
    RDY.off = true; let n = 0; for (let i = 0; i < 8; i++) { fresh(); seedRnd(100 + i); RUN('now', o.by); n += +!!T.dev.regReady; } o.off = n > 0; RDY.off = false;
    fresh(); RUN('next', 3); o.pack = /by race \d+/.test(rgPackText(S)) && (tx => S.teams.every(t => tx.includes(t.name + ': ')))(rgPackText(S)); return o;
  });
  const P = r.plans; ck('no rules change next year: nothing is shown', r.none, r); ck('this year first is not ready; next year and all in are, all in soonest', !P.now.ready && P.now.st === 'no' && P.next.ready && P.all.ready && P.all.at < P.next.at, P);
  ck('what the page promises at the start is what happens', Object.keys(P).every(k => (P[k].said[0] === 'on') === P[k].ready && P[k].said[1] === P[k].at && P[k].dec), P); ck('changing the plan on the way: still what the page said, and all in reaches 100%', r.sw.every(x => x[2] === x[3] && (x[1] !== 'all' || / 100$/.test(x[4]))), r.sw); ck('not ready is only decided at the deadline', r.opennow === false, r); ck('once ready it stays, one news item', r.stay && r.news === 1, r);
  ck('no dice: the same hours give the same result, and looking uses none', r.w[0] === r.w[1] && r.w[1] === r.w[2] && r.pure, r); ck('some of the grid is ready, some is not', /1/.test(r.w[0]), r.w); ck('a better principal needs fewer hours; your own team counts as the average one', r.q); ck('a save halfway keeps the count; a decided season keeps its result', r.save && r.kept && r.kept2, r); ck('the winter opens a new account', r.clear); ck('switched off: the old draw', r.off); ck('the story pack lists every team', r.pack);
  await pg.close(); await Promise.all(looks);
  await browser.close(); ck('no page errors', !errors.length, errors.slice(0, 5));
  let ok = 0; rows.forEach(q => { if (q.p) ok++; console.log((q.p ? 'ok   ' : 'BAD  ') + q.n + (q.p ? '' : ' ' + JSON.stringify(q.d || null).slice(0, 1200))); });
  console.log('RESULT ' + ok + '/' + rows.length); process.exit(ok === rows.length ? 0 : 1);
})();
