/* 3.0.0: the new manager look on a computer (src/p3*.js). Every page draws, fits the window, uses no dice; a whole race weekend with the new
   buttons; the end of a season (your season, awards, winter, new car) gives the same winter as before; menu, new manager, saves, no team, job offer. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  const url = pathToFileURL(path.resolve(__dirname, '../index.html')).href;
  const open = async (w, h) => { const pg = await browser.newPage({ viewport: { width: w, height: h } }); pg.on('pageerror', e => errors.push(e.message)); await pg.goto(url); await pg.waitForFunction(() => STORE.ready);
    await pg.evaluate(() => {
      window.ART = async () => { for (let i = 0; i < 80; i++) { await new Promise(r => setTimeout(r, 100)); if (P3.packs.core == 2 && P3.packs.people == 2 && !P3.busy && !P3.queue.length) break; } };
      /* what a page may do wrong: old look, an error, missing art, a page longer than the window, a button outside it */
      window.LOOK = () => { const o = []; if (!document.querySelector('.h3')) o.push('old look'); P3.err.splice(0).forEach(e => o.push(e.slice(0, 160))); if (document.documentElement.scrollHeight > innerHeight + 2 || document.documentElement.scrollWidth > innerWidth + 2) o.push('page too big');
        document.querySelectorAll('.h3 button').forEach(b => { const r = b.getBoundingClientRect(); if (!r.width || getComputedStyle(b).visibility === 'hidden') return; if (b.closest('[data-sc],.sc,.scr') || [...function* () { for (let p = b.parentElement; p; p = p.parentElement) yield p; }()].some(p => /auto|scroll/.test(getComputedStyle(p).overflowY + getComputedStyle(p).overflowX))) return; for (let p = b.parentElement; p; p = p.parentElement) if (/hidden|clip/.test(getComputedStyle(p).overflowY) && (r.top >= p.getBoundingClientRect().bottom - 1 || r.left >= p.getBoundingClientRect().right - 1)) return;   /* not shown at all */
          if (r.bottom > innerHeight + 2 || r.right > innerWidth + 2 || r.top < -2 || r.left < -2) o.push('button cut: ' + (b.innerText || b.dataset.act).slice(0, 24)); });
        return o; };
      window.CAREER = (races) => { seedRnd(11); S = mgrNewCareer('QA New', 'eng'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]); for (let i = 0; i < races; i++) mgrRace(S); try { closeModal(); } catch (e) { } UI.screen = 'hub'; UI.mtab = 'hq'; UI.p3pg = null; render(); };
    }); return pg; };
  try {
    const sizes = async ([w, h]) => {
      const pg = await open(w, h), r = await pg.evaluate(async () => {
        CAREER(3); render(); await ART(); const bad = {}, dice = [];
        for (const tab in P3.pages) for (const s of (P3.pages[tab].subs || [['']])) { A['p3-go']({ v: tab + '|' + s[0] + '|' }); const d0 = _s; render(); render(); if (_s !== d0) dice.push(tab + ' ' + s[0]); await new Promise(r => setTimeout(r, 60)); const L = LOOK(); if (L.length) bad[tab + ' ' + s[0]] = L; }
        await ART(); return { bad, dice, n: Object.keys(P3.pages).length };
      });
      ck(w + 'x' + h + ': every page draws in the new look and fits', r.n === 6 && !Object.keys(r.bad).length, r.bad); ck(w + 'x' + h + ': looking at a page uses no dice', !r.dice.length, r.dice);
      const e = await pg.evaluate(async () => {
        const o = {}, L = (k) => { o[k] = LOOK(); }; DGO.on = false; while (S.round < seasonRounds(S)) mgrRace(S); S.mgr.hh = null; delete S.mgr.awSeen; UI.p3pg = null; render(); o.first = UI.p3pg; await ART(); L('season');
        o.a = !!document.querySelector('.kac [data-v="e2"]'); document.querySelector('.kac [data-v="e2"]').click(); await ART(); L('awards'); o.pod = document.querySelectorAll('.yst .yp').length; o.cards = document.querySelectorAll('.ya').length;
        A['p3-awall'](); o.all = document.querySelectorAll('.zaa').length; closeModal(); const t = offMyTeam(S), pts = t.pts; t.pts = 9999; UI.p3pg = 'e2'; render(); await ART(); L('champions'); o.champ = !!document.querySelector('.ywn'); t.pts = pts;
        A['p3-end']({ v: '' }); o.home = !UI.p3pg && !!document.querySelector('.nr [data-act="p3-end"]');
        /* the same winter with the new pages and without them */
        const clean = g => { const p = P3.on, q = UI.p3pg; S = migrate(JSON.parse(JSON.stringify(g))); P3.on = false; UI.p3pg = ''; render(); const x = JSON.parse(JSON.stringify(S)); P3.on = p; UI.p3pg = q; S = g; render(); ['p3w', 'p3f', 'awSeen', 'acts'].forEach(k => delete x.mgr[k]); if (x.mgr.off) delete x.mgr.off.drv; return JSON.stringify(x); }, start = JSON.stringify(S);
        P3.on = false; S = migrate(JSON.parse(start)); seedRnd(77); A['mgr-winter']({}); const old = clean(S); P3.on = true; S = migrate(JSON.parse(start)); seedRnd(77); UI.p3pg = null; A['mgr-winter']({}); o.same = clean(S) === old; o.step = UI.p3pg; await ART(); L('winter'); o.teams = document.querySelectorAll('.zgt').length;
        /* the page survives a reload */
        UI.p3pg = null; S = migrate(JSON.parse(JSON.stringify(S))); render(); o.back = UI.p3pg; document.querySelector('.kac [data-v="e4"]').click(); await ART(); L('car'); document.querySelector('.kac .yes').click(); o.end = !UI.p3pg && !S.mgr.p3w && !!document.querySelector('.nr [data-act="mw-go0"],.nr .rb');
        /* a call from another team */
        const b = S.teams.filter(x => x !== offMyTeam(S))[0]; S.mgr.hh = { b: b.id, s: S.season, from: offMyTeam(S).id, fee: 9 }; A['p3-hh']({}); await ART(); L('call'); const p0 = brdState(S).pat; document.querySelector('[data-act="p3-sure"]').click(); o.sure = !!document.querySelector('[data-act="hh-take"]'); document.querySelector('[data-act="hh-stay"]').click(); o.stay = !S.mgr.hh && brdState(S).pat >= p0 && !UI.p3pg;
        return o;
      });
      const pages = ['season', 'awards', 'champions', 'winter', 'car', 'call'].filter(k => e[k].length);
      ck(w + 'x' + h + ': season over opens by itself, then awards, winter and new car, all fit', e.first === 'e1' && !pages.length, pages.map(k => k + ': ' + e[k]));
      ck(w + 'x' + h + ': awards show the podium, five awards and the full list; champions get their own page', e.pod === 3 && e.cards === 5 && e.all >= 9 && e.champ && e.home, e);
      ck(w + 'x' + h + ': the winter itself is the same as before; its pages come back after a reload and close for good', e.same && e.step === 'e3' && e.teams === 10 && e.back === 'e3' && e.end, { same: e.same, step: e.step, back: e.back, end: e.end });
      ck(w + 'x' + h + ': a call from another team: go asks twice, stay works', e.sure && e.stay, e); await pg.close();
    };
    const rest = async () => {
    /* menu, new manager, saves, no team: with the mouse and the keyboard */
    const pg = await open(1440, 790); await pg.evaluate(() => { render(); return ART(); });
    ck('menu: no save yet, both careers offered', await pg.evaluate(() => !LOOK().length && !document.querySelector('[data-act=continue]') && !!document.querySelector('[data-act=new]') && !!document.querySelector('[data-act="mgr-new"]')));
    await pg.click('[data-act="mgr-new"]'); await pg.fill('#mgr-name', 'Quinn Tester'); await pg.selectOption('#p3-nat', 'MY'); await pg.click('.zb3 button:nth-child(3)');
    ck('new manager: the name stays while you choose', await pg.inputValue('#mgr-name') === 'Quinn Tester' && await pg.evaluate(() => !LOOK().length));
    await pg.click('[data-act="mgr-new-go"]'); await pg.waitForFunction(() => UI.screen === 'hub' && S && S.mgr && S.mgr.open);
    ck('new manager: name, country and background arrive; two teams side by side', await pg.evaluate(async () => { await ART(); return S.mgr.name === 'Quinn Tester' && S.mgr.nat === 'MY' && S.mgr.bg === 'biz' && document.querySelectorAll('.ztm').length === 2 && !LOOK().length; }));
    const w = await pg.evaluate(async () => { const o = {}; document.querySelector('[data-act="mgr-wait"]').click(); await ART(); o.wait = LOOK(); o.who = document.querySelectorAll('.zcn').length; document.querySelector('[data-act="mgr-race"]').click(); o.r = S.round; document.querySelector('[data-v="ff"]').click(); const n = S.round; document.querySelector('[data-act="mgr-ff"]').click(); o.ff = n === 1 && S.round === seasonRounds(S);
      let g = 0; while (!S.mgr.offer && g++ < 9) { document.querySelector('[data-act="mgr-winter"]').click(); if (!S.mgr.offer) A['mgr-ff']({}); } await ART(); o.offer = LOOK(); o.one = !!S.mgr.offer && document.querySelectorAll('.ztm').length === 2; document.querySelector('[data-act="p3-sure"]').click(); document.querySelector('[data-act="mgr-accept"]').click(); o.job = !!offMyTeam(S) && !!document.querySelector('.h3 .nr'); return o; });
    ck('no team: who could call you, watch a race, skip asks first, then the offer and the job', !w.wait.length && w.who === 5 && w.r === 1 && w.ff && !w.offer.length && w.one && w.job, w);
    await pg.click('[data-act=menu]'); await pg.waitForSelector('[data-act=continue]'); await pg.click('[data-act="p3-set-open"]'); ck('saves and settings: your save, load and settings', await pg.evaluate(async () => { await ART(); return !LOOK().length && !!document.querySelector('[data-act="p3-file"]') && !!document.getElementById('p3-drop'); }));
    const code = await pg.evaluate(async () => { const x = JSON.parse(JSON.stringify(S)); x.season += 5; return expZip(JSON.stringify(x)); }), s0 = await pg.evaluate(() => S.season);
    await pg.setInputFiles('#p3-in', { name: 'a.gtg', mimeType: 'application/octet-stream', buffer: Buffer.from(code) }); await pg.waitForSelector('[data-act="p3-in-yes"]'); await pg.waitForTimeout(700); const kept = await pg.evaluate(() => S.season); await pg.click('[data-act="p3-in-yes"]'); await pg.waitForFunction(() => UI.screen === 'hub');
    ck('loading a file asks before it replaces the save', kept === s0 && await pg.evaluate(() => S.season) === s0 + 5);
    await pg.evaluate(() => { UI.screen = 'p3set'; render(); }); await pg.setInputFiles('#p3-in', { name: 'b.gtg', mimeType: 'text/plain', buffer: Buffer.from('not a save') }); await pg.waitForFunction(() => [...document.querySelectorAll('.toast')].some(x => /not a Grid to Glory save/.test(x.textContent))); ck('a wrong file says so and changes nothing', await pg.evaluate(() => S.season) === s0 + 5);
    /* without the art the older screens stand in; a phone has its own pages (p3p.js) */
    const f = await pg.evaluate(() => { const o = {}; UI.screen = 'hub'; UI.p3pg = null; P3.dead = true; render(); o.dead = !document.querySelector('.h3') && !!document.querySelector('.pcx'); UI.screen = 'menu'; render(); o.menu = !!document.querySelector('.mm44'); P3.dead = false; return o; });
    await pg.setViewportSize({ width: 390, height: 844 }); f.phone = await pg.evaluate(() => { render(); const a = !!document.querySelector('.ph.en'); UI.screen = 'hub'; render(); return a && !document.querySelector('.h3') && !!document.querySelector('.ph'); });
    ck('no art files: the older screens stand in; a phone gets its own pages', f.dead && f.menu && f.phone, f); await pg.close();
    };
    await Promise.all([sizes([1920, 940]), sizes([1280, 665]), sizes([1366, 625]), rest()]);
  } catch (e) { ck('no crash', false, String(e && e.stack || e).slice(0, 500)); }
  await browser.close(); ck('no page errors', !errors.length, errors.slice(0, 5));
  let ok = 0; rows.forEach(r => { if (r.p) ok++; console.log((r.p ? 'ok   ' : 'BAD  ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 900))); });
  console.log('RESULT ' + ok + '/' + rows.length); process.exit(ok === rows.length ? 0 : 1);
})();
