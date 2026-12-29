/* 3.10.0: the pages of a driver, a team and a scouting file (src/pg227.js), computer and phone: what is open, what is covered, the way back, the buttons, and that a page never touches the dice. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  const start = async (w, h, ph) => {
    const pg = await browser.newPage({ viewport: { width: w, height: h }, ...(ph ? { isMobile: true, hasTouch: true } : {}) }); pg.on('pageerror', e => errors.push(w + ' ' + e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready);
    await pg.evaluate(() => {
      save = () => {}; DGO.on = false; seedRnd(11); S = mgrNewCareer('QA Pages', 'drv'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]);
      while (S.round < seasonRounds(S)) mgrRace(S); endSeason(S); startNewSeason(S, null, null); if (S.mgr.offer) mgrAccept(S); for (let i = 0; i < 6; i++) mgrRace(S);
      closeModal(); UI.screen = 'hub'; UI.p3pg = ''; A['p3-go']({ v: 'drv|market|' }); closeModal();
      window.$q = s => document.querySelector(s); window.txt = () => $q('.q7m') ? $q('.q7m').innerText : '';
      /* a word or a number on the page that the player must not know yet */
      window.leak = d => { const t = txt(), b = []; if (/\n\d\d\n/.test('\n' + ([...document.querySelectorAll('.q7ln')].map(e => e.innerText).join('\n')) + '\n')) b.push('attribute'); if (new RegExp('Today\\s*' + ovr(d) + '\\s').test(t)) b.push('rating'); return b; };
    }); return pg;
  };
  const size = async (w, h, ph) => {
    const k = w + 'x' + h, pg = await start(w, h, ph);
    try {
      const r = await pg.evaluate(async () => {
        const o = {}, me = offMyTeam(S), f1 = worldView(S, 'f1'), f3 = worldView(S, 'f3'), him = f1.drivers.find(d => d.team !== me.id), kid = f3.drivers.find(d => sctLevel(S, d) === 0), dice = _s, sv = JSON.stringify(S);
        /* every driver and team of the three series, and the reserves: a page, no error, not wider than the screen */
        const bad = []; let n = 0; const look = (w) => { n++; const m = $q('.q7m'); if (!m) bad.push(w + ' no page'); else if (/undefined|NaN|\[object|null/.test(m.innerText)) bad.push(w + ' ' + /.{0,20}(undefined|NaN|\[object|null).{0,20}/.exec(m.innerText)[0]); if (document.documentElement.scrollWidth > innerWidth + 1) bad.push(w + ' wide'); };
        for (const l of ['f1', 'f2', 'f3']) { const v = worldView(S, l); v.drivers.concat(v.reserves || []).forEach(d => { P3.st.pg = []; A['sct-open']({ v: d.uid }); look(l + ' ' + d.name); if (sctLevel(S, d) === 0 && l !== 'f1') { const x = leak(d); if (x.length) bad.push(d.name + ' leaks ' + x); } }); v.teams.forEach((t, i) => { P3.st.pg = []; A['pd-team']({ v: l + ':' + i }); look(l + ' ' + t.name); }); }
        (S.retired || []).slice(-5).forEach(d => { P3.st.pg = []; if (d.uid) { A['world-driver']({ v: d.uid }); look('retired ' + d.name); } });
        o.all = { n, bad: bad.slice(0, 6), k: bad.length }; o.dice = dice === _s; P3.st.pg = [];
        const c1 = JSON.parse(sv), c2 = JSON.parse(JSON.stringify(S)); [c1, c2].forEach(x => { if (x.mgr) { delete x.mgr.p3f; delete x.mgr.sct; } }); o.pure = JSON.stringify(c1) === JSON.stringify(c2);
        /* the F1 grid is open and says if you can sign him; no scout button */
        A['p3-go']({ v: 'drv|market|' }); A['pd-driver']({ v: 'f1:' + f1.drivers.indexOf(him) }); let t = txt();
        o.f1 = { page: !!$q('.q7h1'), pop: !!$q('#modal > *'), sign: /Can you sign him\?/.test(t), at: document.querySelectorAll('.q7at b').length, scout: !!$q('.q7m [data-act="sct-watch"]'), lv: sctLevel(S, him) };
        /* driver, his team, the team-mate, and back the same way */
        $q('.q7k [data-act="pg-t"]').click(); o.team = !!$q('.q7th') && txt().includes(S.teams[him.team].name);
        const mate = f1.drivers.find(d => d.team === him.team && d !== him); $q('.q7m [data-act="pg-d"][data-v="' + mate.uid + '"]').click(); o.mate = P3.st.pg.length === 3 && txt().includes(p3Last(mate));
        A['pg-back']({}); o.b1 = !!$q('.q7th'); A['pg-back']({}); o.b2 = !!$q('.q7h1') && txt().includes(p3Last(him)); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); o.b3 = !$q('.q7m') && P3.st.tab !== 'x';
        A['sct-open']({ v: him.uid }); A['p3-go']({ v: 'car||' }); o.leave = !$q('.q7m') && !P3.st.pg.length;
        /* the file of a junior: closed, then opened by the scouts */
        sctState(S).w = []; A['sct-open']({ v: kid.uid }); const bars = () => document.querySelectorAll('.q7m .q7rd,.q7m .bk,.q7m [class*="q7bk"]').length; t = txt();
        o.k0 = { file: /Notes from the track/.test(t), sign: /Can you sign him\?/.test(t), q: document.querySelectorAll('.q7ln').length, num: [...document.querySelectorAll('.q7ln b')].filter(b => /\d/.test(b.innerText)).length, leak: leak(kid), like: pgLike(S, kid) && t.includes('Drives like\n' + p3Last(pgLike(S, kid))) };
        $q('.q7m [data-act="sct-watch"]').click(); o.watch = sctWatched(S, kid.uid) && !!$q('.q7m');
        const steps = []; for (let i = 0; i < 9 && S.round < seasonRounds(S); i++) { mgrRace(S); closeModal(); render(); steps.push([sctLevel(S, kid), [...document.querySelectorAll('.q7ln b')].filter(b => /\d/.test(b.innerText)).length]); }
        o.steps = steps; o.home = !sctWatched(S, kid.uid); o.news = S.news.some(x => x.kick === 'SCOUTING' && x.head.includes(kid.name) && /know/.test(x.head));
        o.full = [...document.querySelectorAll('.q7ln b')].map(b => +b.innerText).join() === P3_AT.map(a => Math.round(kid[a[0]])).join(); o.noMore = !$q('.q7m [data-act="sct-watch"]'); A['sct-watch']({ v: kid.uid }); o.refuse = !sctWatched(S, kid.uid);
        const rr = p3Reach(S, kid); o.reach = rr;
        /* the academy: in with one tap, out with two */
        closeModal(); const yes = ['f2', 'f3'].flatMap(l => worldView(S, l).drivers).find(d => !acdMine(S, d) && acdAnswer(S, me, d).yes);
        if (yes) { P3.st.pg = []; sctState(S).p[yes.uid] = 9; A['sct-open']({ v: yes.uid }); const b = $q('.q7m [data-act="pg-acad"]'), drop = () => $q('.q7m [data-act="pg-drop"]'); if (b) b.click(); closeModal(); render(); o.acd = { btn: !!b, in: acdMine(S, yes), keep: !!drop() }; if (drop()) drop().click(); o.acd.one = acdMine(S, yes); if (drop()) drop().click(); o.acd.out = !acdMine(S, yes); }
        /* a principal without a team: a tap never breaks */
        P3.st.pg = []; const keep = JSON.stringify(S); S.mgr.stage = 'pool'; S.mgr.team = null; UI.screen = 'hub'; render(); const nt = offMyTeam(S); A['pd-driver']({ v: 'f1:0' }); o.free = { nt: !nt, see: !!$q('.q7m') || !!$q('#modal > *') }; P3.st.pg = []; closeModal();
        o.err = (P3.err || []).slice(0, 3); S = migrate(JSON.parse(keep));
        /* the driver career and the old screens keep their popups */
        P3.st.pg = []; const on = P3.on; P3.on = false; render(); A['pd-driver']({ v: 'f1:0' }); o.old = !$q('.q7m') && !!$q('#modal > *'); P3.on = on; closeModal(); render();
        return o;
      });
      ck(k + ' every driver, reserve and team has a page: no gap, not wider than the screen, nothing unknown shown', r.all.k === 0 && r.all.n > 90, r.all);
      ck(k + ' looking changes neither the dice nor the career', r.dice && r.pure, [r.dice, r.pure]);
      ck(k + ' an F1 race driver: open page with six numbers and "Can you sign him?", no popup, no scout', r.f1.page && !r.f1.pop && r.f1.sign && r.f1.at === 6 && !r.f1.scout && r.f1.lv === 3, r.f1);
      ck(k + ' driver, team, team-mate, and Back goes the same way; Escape closes; the menu leaves', r.team && r.mate && r.b1 && r.b2 && r.b3 && r.leave, [r.team, r.mate, r.b1, r.b2, r.b3, r.leave]);
      ck(k + ' a junior nobody saw: a covered file without numbers or answers', r.k0.file && !r.k0.sign && r.k0.q === 6 && r.k0.num === 0 && !r.k0.leak.length && !r.k0.like, r.k0);
      ck(k + ' a scout opens it: rated after 2 races, the numbers after 5, complete after 9', r.watch && r.steps.map(x => x[0]).join('') === r.steps.map((x, i) => i + 1 >= 9 ? 3 : i + 1 >= 5 ? 2 : i + 1 >= 2 ? 1 : 0).join('') && r.steps.every(x => x[1] === (x[0] >= 2 ? 6 : 0)), r.steps);
      ck(k + ' a complete file: real numbers, a story, the scout comes home and is not sent again', r.home && r.news && r.full && r.noMore && r.refuse, [r.home, r.news, r.full, r.noMore, r.refuse, r.reach]);
      ck(k + ' the academy: in with one tap, out only after a second tap', r.acd && r.acd.btn && r.acd.in && r.acd.keep && r.acd.one && r.acd.out, r.acd);
      ck(k + ' without a team a tap on a driver still answers', r.free.nt && r.free.see, r.free);
      ck(k + ' the older screens keep the popup, and no page failed inside', r.old && !r.err.length, [r.old, r.err]);
    } catch (e) { errors.push(k + ' ' + String(e && e.stack || e)); }
    await pg.close();
  };
  await Promise.all([size(1440, 900), size(390, 844, true)]);
  await browser.close();
  rows.forEach(x => console.log((x.p ? 'PASS ' : 'FAIL ') + x.n + (x.p ? '' : ' :: ' + JSON.stringify(x.d))));
  console.log('ERRS', JSON.stringify(errors));
  const pass = rows.filter(x => x.p).length; console.log('RESULT ' + pass + '/' + rows.length);
  process.exit(pass === rows.length && !errors.length ? 0 : 1);
})();
