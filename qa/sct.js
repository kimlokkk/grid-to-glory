/* 2.69.0: scouting for the principal (src/sct164.js): filters, knowledge levels, watch progress, rumours, the season flag. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage({ viewport: { width: 390, height: 844 } }); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready); await pg.evaluate(() => { P3.on = false; });   /* the older phone screens: they stand in when the 3.1 ones cannot be used (qa/p3p.js has the new ones) */
    const r = await pg.evaluate(() => {
      const o = {};
      seedRnd(9); S = mgrNewCareer('QA Scout', 'drv'); closeModal();
      mgrTakeOpen(S, S.mgr.open[0]);
      o.team = !!drvTeam(S);
      UI.screen = 'hub'; UI.mtab = 'drv'; render();
      let html = document.getElementById('app').innerHTML;
      o.section = /SCOUTING|Scouting/.test(html) && /data-act="sct-open"/.test(html) && !/Driver market: swipe for more/.test(html);
      o.filters = SCT.filters.map(f => { UI.sctF = f[0]; render(); const h = document.getElementById('app').innerHTML; return [f[0], sctList(S, f[0]).length, /sct-rail|sct-empty/.test(h)]; });
      o.noSide = document.documentElement.scrollWidth <= window.innerWidth + 1;
      UI.sctF = 'mk'; render();
      const t = drvTeam(S), mine = S.drivers.filter(d => d.team === t.id), f1 = worldView(S, 'f1').drivers.filter(d => d.team !== t.id), f3 = worldView(S, 'f3').drivers;
      o.lv = { mine: mine.map(d => sctLevel(S, d)), f1min: Math.min(...f1.map(d => sctLevel(S, d))), f3max: Math.max(...f3.map(d => sctLevel(S, d))) };
      o.band = f3.every(d => { const b = sctBand(d); return b[0] <= ovr(d) && ovr(d) <= b[1] && b[1] - b[0] === 6; });
      o.bandStable = f3.slice(0, 5).every(d => sctBand(d).join() === sctBand(d).join());
      /* watch: four scouts, the fifth is refused */
      const kids = f3.slice(0, 5); kids.slice(0, 4).forEach(d => A['sct-watch']({ v: d.uid })); A['sct-watch']({ v: kids[4].uid });
      o.slots = sctState(S).w.length;
      const k0 = kids[0]; o.prog = [sctLevel(S, k0)];
      for (let i = 0; i < 9; i++) { mgrRace(S); o.prog.push(sctLevel(S, k0)); }
      o.pts = sctState(S).p[k0.uid];
      /* the report at each level */
      o.rep = [0, 1, 2, 3].map(n => { const d = [kids[4], f1.find(x => sctLevel(S, x) === 1) || f1[0], null, k0][n]; if (!d) return null; showModal(sctReport(S, d)); const h = document.getElementById('modal').innerHTML; closeModal(); return { lv: sctLevel(S, d), lock: /attributes open at/.test(h), ceil: /Ceiling: about/.test(h), q: /\?\s\?\s\?/.test(h) }; });
      /* unwatching keeps what was learned */
      A['sct-watch']({ v: k0.uid }); o.keep = sctLevel(S, k0) === 3 && !sctWatched(S, k0.uid);
      /* rumours: an offer to a market driver, once a season */
      const n0 = (S.news || []).length, mk = drvMarket(S).filter(d => worldView(S, 'f1').drivers.indexOf(d) >= 0 && d.team !== t.id);
      const tgt = mk[0]; let a1 = null, a2 = null;
      if (tgt) { a1 = drvOffer(S, tgt.uid, 'sign', 1, 'fair'); a2 = drvOffer(S, tgt.uid, 'sign', 1, 'fair'); }
      const rum = (S.news || []).slice(0, (S.news || []).length - n0).filter(n => n.kick === 'RUMOUR' || n.kick === 'TRANSFER');
      o.rumour = { have: !!tgt, a1: a1 && a1.yes, n: rum.length, kinds: rum.map(n => n.kick) };
      /* the season story: who is on the market, the best three of the F1 grid (3.10.0; before: one story for each watched driver) */
      const run = worldView(S, 'f1').drivers.find(d => d.team !== t.id && d.con && d.con.end === S.season + 1);
      if (run) { sctState(S).w = [run.uid]; while (S.round < seasonRounds(S)) mgrRace(S); endSeason(S); startNewSeason(S, null, null); if (S.mgr.offer) mgrAccept(S); }
const me = drvTeam(S), top = worldView(S, 'f1').drivers.filter(d => d.team !== me.id && d.con && d.con.end === S.season).sort((a, b) => ovr(b) - ovr(a)).slice(0, 3), st = (S.news || []).filter(n => n.kick === 'SCOUTING' && n.s === S.season && /^On the market this season: /.test(n.head));
      o.flag = { have: top.length > 0, n: st.length, all: st.length === 1 && top.every(d => st[0].head.includes(d.name)), head: st[0] && st[0].head, top: top.map(d => d.name) };
      /* switched off: the old market strip */
      SCT.off = true; UI.mtab = 'drv'; render(); o.off = /Driver market/.test(document.getElementById('app').innerHTML) && !/data-act="sct-open"/.test(document.getElementById('app').innerHTML); SCT.off = false;
      const T = migrate(JSON.parse(JSON.stringify(S))); o.reload = !!(T.mgr.sct && T.mgr.sct.v === 1);
      return o;
    });
    ck('the principal has a team', r.team, r);
    ck('Scouting replaces the market strip in the Drivers tab', r.section, r.section);
    ck('every filter renders (market, watchlist, F1, reserves, F2, F3)', r.filters.every(x => x[2]) && r.filters.find(x => x[0] === 'f3')[1] > 10, JSON.stringify(r.filters));
    ck('no sideways scroll on a phone', r.noSide, r.noSide);
    ck('levels: own drivers full file, F1 grid at least Seen, F3 unknown', r.lv.mine.every(x => x === 3) && r.lv.f1min >= 1 && r.lv.f3max === 0, JSON.stringify(r.lv));
    ck('an unknown rating is a 6-point band that holds the real one, fixed', r.band && r.bandStable, r.band);
    ck('four scouts: the fifth watch is refused', r.slots === 4, r.slots);
    ck('a watched junior: Seen after 2 races, Scouted after 5, Full file after 9', r.prog[2] === 1 && r.prog[4] === 1 && r.prog[5] === 2 && r.prog[8] === 2 && r.prog[9] === 3 && r.pts === 9, JSON.stringify(r.prog));
    ck('the report hides what is not known (stars, attributes) and shows the ceiling only at Full file', r.rep[0].q && r.rep[0].lock && !r.rep[0].ceil && r.rep[3].ceil && !r.rep[3].lock, JSON.stringify(r.rep));
    ck('what a scout learned stays learned after unwatching', r.keep, r.keep);
    ck('an offer makes one rumour a season (approach or deal)', r.rumour.have && (r.rumour.n >= 1 && r.rumour.n <= 2 && !(r.rumour.n === 2 && r.rumour.kinds[0] === r.rumour.kinds[1])), JSON.stringify(r.rumour));
    ck('the season starts with one story: the best three of the F1 grid whose contracts end', r.flag.have && r.flag.all, JSON.stringify(r.flag));
    ck('switched off: the old market strip', r.off, r.off);
    ck('the scouting record survives a save and reload', r.reload, r.reload);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  await browser.close();
  rows.forEach(x => console.log((x.p ? 'PASS ' : 'FAIL ') + x.n + (x.p ? '' : ' :: ' + JSON.stringify(x.d))));
  console.log('ERRS', JSON.stringify(errors));
  const pass = rows.filter(x => x.p).length; console.log('RESULT ' + pass + '/' + rows.length);
  process.exit(pass === rows.length && !errors.length ? 0 : 1);
})();
