/* One face, one driver (3.8): nobody active shares a face, old twins are parted once and the known names keep theirs, faces stay through the winters
   and a reload, a retired driver frees his, no game dice, and the pages outside the car show faces. node qa/fce.js [index.html] */
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(); let ok = 0, n = 0; const url = 'file://' + path.resolve(process.argv[2] || path.join(__dirname, '../index.html'));
  const T = (w, x, d) => { n++; if (x) ok++; else console.log('  FAIL ' + w, d === undefined ? '' : JSON.stringify(d).slice(0, 700)); };
  const open = async (w, h, mob) => { const pg = await b.newPage({ viewport: { width: w, height: h }, isMobile: !!mob, hasTouch: !!mob }); pg.on('pageerror', e => T('page error ' + e.message, false)); await pg.goto(url); await pg.waitForFunction(() => STORE.ready);
    await pg.evaluate(() => { save = function () {}; DGO.on = false;
      window.ALLF = () => { const A = fceAct(S), o = {}; Object.keys(A).forEach(k => { o[k] = fceN(S, A[k].d); }); return o; };
      window.TWINS = o => { const v = Object.values(o); return v.length - new Set(v).size; };
      window.MGR = () => { seedRnd(11); S = mgrNewCareer('QA Face', 'eng'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]); UI.screen = 'hub'; UI.mtab = 'hq'; UI.p3pg = null; render(); }; }); return pg; };
  const rules = async () => { const pg = await open(1440, 900); let r;
    r = await pg.evaluate(() => { MGR(); const d0 = _s, a = ALLF(), z = ALLF(), A = fceAct(S); return { n: Object.keys(a).length, tw: TWINS(a), same: JSON.stringify(a) === JSON.stringify(z), dice: _s === d0, art: Object.values(a).filter(x => SCN_ALL.indexOf(x) < 0), all: SCN_ALL.length, uni: new Set(SCN_ALL).size, bad: Object.keys(FCE_N).filter(k => FCE_N[k].some(x => SCN_ALL.indexOf(x) < 0)), nat: Object.keys(A).filter(k => !P3_RG[A[k].d.nat]).map(k => A[k].d.nat) }; });
    T('everybody on the grids has his own face', r.n >= 70 && r.tw === 0, r); T('looking twice gives the same face, no dice', r.same && r.dice, r); T('102 faces, each once, every list points to a real one', r.all === 102 && r.uni === 102 && !r.art.length && !r.bad.length, r); T('every nation on the grids has a region', !r.nat.length, r);
    /* an older save with twins */
    r = await pg.evaluate(() => { const M = p3FaceMap(), D = S.drivers, mt = offMyTeam(S), my = D.find(d => S.teams[d.team] === mt), o = D.filter(d => d !== my), a = o[0], c = o[1], e = o[2]; D.forEach(d => { d.uid = d.uid || d.name; }); const g = JSON.parse(JSON.stringify(M));
      M['d:' + a.uid] = M['d:' + my.uid]; M['d:' + e.uid] = M['d:' + c.uid]; const want = [M['d:' + my.uid], M['d:' + c.uid]]; S = migrate(JSON.parse(JSON.stringify(S))); const x = ALLF(); return { tw: TWINS(x), my: x[my.uid] === want[0], c: x[c.uid] === want[1], rest: Object.keys(x).filter(k => k !== a.uid && k !== e.uid && x[k] !== g['d:' + k]), lost: x[a.uid] !== want[0] && x[e.uid] !== want[1] }; });
    T('twins of an older save are parted: yours and the first on the grid keep theirs, nobody else changes', r.tw === 0 && r.my && r.c && r.lost && !r.rest.length, r);
    /* four seasons */
    r = await pg.evaluate(async () => { const out = []; for (let s = 0; s < 4; s++) { const a = ALLF(); while (S.round < seasonRounds(S)) mgrRace(S); closeModal(); S.mgr.hh = null; A['mgr-winter']({}); closeModal(); const p = P3.on; UI.p3pg = null; render(); const z = ALLF(), ch = Object.keys(a).filter(k => z[k] && z[k] !== a[k]); out.push({ s: S.season, n: Object.keys(z).length, nw: Object.keys(z).filter(k => !a[k]).length, tw: TWINS(z), ch }); if (!offMyTeam(S) && S.mgr.open && S.mgr.open[0]) mgrTakeOpen(S, S.mgr.open[0]); await 0; } return out; });
    T('four winters: new names come in, still no twins, and nobody changes his face', r.length === 4 && r.every(x => !x.tw && !x.ch.length) && r.some(x => x.nw > 0) && r[3].s >= 4, r);
    r = await pg.evaluate(() => { const M = p3FaceMap(), x = ALLF(), gone = (S.retired || []).filter(d => !fceAct(S)[d.uid || d.name] && M['d:' + (d.uid || d.name)]); const u = fceUsed(M, fceAct(S)); return { free: SCN_ALL.filter(f => !u[f]).length, n: Object.keys(x).length, gone: gone.length }; }); T('faces of drivers who left are free again', r.free === 102 - r.n, r);
    await pg.close(); };
  const pages = async (w, h, mob) => { const N = w + 'x' + h + ' ', pg = await open(w, h, mob); const r = await pg.evaluate(async mob => { MGR(); for (let i = 0; i < 2; i++) mgrRace(S); closeModal(); const o = {}, d0 = _s;
      for (const v of ['drv|market|', 'drv|acad|', 'sea|stand|', 'sea|news|', 'drv|my|']) { A['p3-go']({ v }); if (mob && v === 'sea|stand|') { const q = [...document.querySelectorAll('.ph button')].find(e => /F1 drivers/.test(e.innerText)); if (q) q.click(); } for (let i = 0; i < 80 && (P3.packs.people !== 2 || P3.packs.core !== 2 || P3.busy || P3.queue.length); i++) await new Promise(r => setTimeout(r, 100));
        const im = [...document.querySelectorAll('image[data-p3^="driver_"]')].filter(i => i.getBoundingClientRect().width > 8); o[v] = { f: im.length, empty: im.filter(i => !/^blob:/.test(i.getAttribute('href'))).length, side: document.documentElement.scrollWidth > innerWidth + 2, e: P3.err.splice(0).map(e => String(e).slice(0, 160)) }; }
      return { o, dice: _s === d0 }; }, mob);
    T(N + 'market, academy, standings, news and your drivers show faces', Object.values(r.o).every(x => x.f >= 2 && !x.empty && !x.side && !x.e.length), r); T(N + 'no dice', r.dice, r); await pg.close(); };
  await Promise.all([rules(), pages(1440, 900), pages(1366, 768), pages(390, 844, true), pages(360, 640, true)]); await b.close(); console.log('RESULT ' + ok + '/' + n); process.exit(ok === n ? 0 : 1);
})().catch(e => { console.log('ERR', e); process.exit(1); });
