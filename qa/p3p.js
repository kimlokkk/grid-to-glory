/* 3.1.0: the manager career on a phone (src/p3p205.js to p3w209.js). Every page and sheet draws and uses no dice; a whole race weekend with
   taps; the end of a season gives the same winter as the old screens; job offers, no team, menu, new manager, saves; a tablet; the fallback. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  const url = pathToFileURL(path.resolve(__dirname, '../index.html')).href;
  const open = async (w, h) => { const pg = await browser.newPage({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true }); pg.on('pageerror', e => errors.push(e.message)); await pg.goto(url); await pg.waitForFunction(() => STORE.ready);
    await pg.evaluate(() => {
      window.ART = async () => { for (let i = 0; i < 80; i++) { await new Promise(r => setTimeout(r, 100)); if (P3.packs.core == 2 && P3.packs.people == 2 && !P3.busy && !P3.queue.length) break; } };
      /* what a page may do wrong: old look, an error, bad text, a page wider than the phone, a button outside it */
      window.LOOK = () => { const o = [], R = document.querySelector('.ph'); if (!R) return ['old look'].concat(P3.err.splice(0)); P3.err.splice(0).forEach(e => o.push(e.slice(0, 200))); if (/\bNaN\b|undefined|\bnull\b/.test(R.innerText)) o.push('bad text'); if (document.documentElement.scrollWidth > innerWidth + 2) o.push('page too wide');
        R.querySelectorAll('button').forEach(b => { const r = b.getBoundingClientRect(); if (!r.width || getComputedStyle(b).visibility === 'hidden') return; for (let p = b.parentElement; p; p = p.parentElement) { const c = getComputedStyle(p); if (/auto|scroll|hidden|clip/.test(c.overflowY) && p !== R || /auto|scroll/.test(c.overflowX)) return; }
          if (r.bottom > innerHeight + 2 || r.right > innerWidth + 2 || r.top < -2 || r.left < -2) o.push('button cut: ' + (b.innerText || b.dataset.act).slice(0, 24)); });
        const f = R.querySelector('.vft,.ptb,.zmm'); if (f && f.getBoundingClientRect().bottom > innerHeight + 2) o.push('bottom bar cut'); return o; };
      window.CAREER = (races) => { seedRnd(11); S = mgrNewCareer('QA Phone', 'eng'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]); for (let i = 0; i < races; i++) mgrRace(S); try { closeModal(); } catch (e) { } UI.screen = 'hub'; UI.mtab = 'hq'; UI.p3pg = null; render(); };
    }); return pg; };
  const pages = async ([w, h]) => {
    const T = w + 'x' + h + ': ', pg = await open(w, h), r = await pg.evaluate(async () => {
      CAREER(3); await ART(); const bad = {}, dice = [], look = async (k) => { const d0 = _s; render(); render(); if (_s !== d0) dice.push(k); await new Promise(r => setTimeout(r, 40)); const L = LOOK(); if (L.length) bad[k] = L; }; let n = 0;
      for (const tab in P3.ph) for (const s of (P3.ph[tab].subs || [['']])) { A['p3-go']({ v: tab + '|' + s[0] + '|' }); await look(tab + ' ' + s[0]); n++; }
      A['p3-go']({ v: 'hq' }); for (const s of ['menu', 'todo', 'obj']) { A['p3-q']({ v: 'sh|' + s }); await look('sheet ' + s); if (!document.querySelector('.ph .qsh')) bad['sheet ' + s] = ['no sheet']; } A['p3-qx']({}); return { bad, dice, n };
    });
    ck(T + 'every page and sheet draws in the phone look', r.n >= 14 && !Object.keys(r.bad).length, r); ck(T + 'looking at a page uses no dice', !r.dice.length, r.dice);
    const e = await pg.evaluate(async () => {
      const o = {}, L = (k) => { o[k] = LOOK(); }, q = (s) => document.querySelector(s); DGO.on = false; while (S.round < seasonRounds(S)) mgrRace(S); S.mgr.hh = null; delete S.mgr.awSeen; UI.p3pg = null; try { closeModal(); } catch (x) { } render(); o.first = UI.p3pg; await ART(); L('season');
      q('[data-v="wv|tab"]').click(); L('table'); o.tab = document.querySelectorAll('.qsh .ztr').length; q('.qsh .qx').click(); q('[data-v="wv|rbr"]').click(); L('races'); o.rbr = document.querySelectorAll('.wrr p').length - 1 === S.round; q('.qsh .qx').click(); o.shut = !q('.qsh');
      q('.vft .yes').click(); await ART(); L('awards'); o.pod = document.querySelectorAll('.wst .yp').length; o.cards = document.querySelectorAll('.ya').length; q('.ya').click(); o.all = document.querySelectorAll('.enx .zaa').length; closeModal();
      const t = offMyTeam(S), pts = t.pts; t.pts = 9999; UI.p3pg = 'e2'; render(); await ART(); L('champions'); o.champ = !!q('.wst.mn'); t.pts = pts; A['p3-end']({ v: '' }); o.home = !UI.p3pg && !!q('.ph .pgr [data-act="p3-end"]');
      /* the same winter as with the old screens (both saves are looked at once with each look: the new season's research and goal are made when first read) */
      const clean = g => { const p = P3.on, z = UI.p3pg; S = migrate(JSON.parse(JSON.stringify(g))); UI.p3pg = ''; P3.on = true; render(); P3.on = false; render(); const x = JSON.parse(JSON.stringify(S)); P3.on = p; UI.p3pg = z; S = g; render(); ['p3w', 'p3f', 'awSeen', 'acts'].forEach(k => delete x.mgr[k]); if (x.mgr.off) delete x.mgr.off.drv; return JSON.stringify(x); }, start = JSON.stringify(S);
      P3.on = false; S = migrate(JSON.parse(start)); seedRnd(77); A['mgr-winter']({}); const old = clean(S); P3.on = true; S = migrate(JSON.parse(start)); seedRnd(77); UI.p3pg = null; A['mgr-winter']({}); o.same = clean(S) === old; o.step = UI.p3pg; await ART(); L('winter');
      A['p3-q']({ v: 'wv|grid' }); L('grid'); o.teams = document.querySelectorAll('.zgt').length; A['p3-q']({ v: 'wv|new' }); L('new'); A['p3-q']({ v: 'wv|menu' }); L('menu'); o.menu = !!q('.qsh [data-act="p3-set-open"]'); q('.qsh .qx').click();
      UI.p3pg = null; S = migrate(JSON.parse(JSON.stringify(S))); render(); o.back = UI.p3pg; q('.vft .yes').click(); await ART(); L('car'); o.pace = document.querySelectorAll('.zpr').length; A['p3-q']({ v: 'wv|mean' }); L('means'); q('.vft .yes').click(); o.end = !UI.p3pg && !S.mgr.p3w && !!q('.ph .pgr [data-act="mw-go0"]');
      const b = S.teams.filter(x => x !== offMyTeam(S))[0]; S.mgr.hh = { b: b.id, s: S.season, from: offMyTeam(S).id, fee: 9 }; A['p3-hh']({}); await ART(); L('call'); const p0 = brdState(S).pat; q('[data-act="p3-sure"]').click(); o.sure = !!q('[data-act="hh-take"]'); q('[data-act="hh-stay"]').click(); o.stay = !S.mgr.hh && brdState(S).pat >= p0 && !UI.p3pg;
      return o;
    });
    const no = Object.keys(e).filter(k => Array.isArray(e[k]) && e[k].length);
    ck(T + 'season over opens by itself; season, awards, winter, new car and a call all draw', e.first === 'e1' && !no.length, no.map(k => k + ': ' + e[k]));
    ck(T + 'final table, race by race, podium, awards and champions', e.tab === 10 && e.rbr && e.shut && e.pod === 3 && e.cards === 3 && e.all >= 9 && e.champ && e.home, e);
    ck(T + 'the winter itself is the same as before; its pages come back after a reload and close for good', e.same && e.step === 'e3' && e.teams === 10 && e.menu && e.back === 'e3' && e.pace === 10 && e.end, e);
    ck(T + 'a call from another team: go asks twice, stay works', e.sure && e.stay, e); await pg.close();
  };
  /* the race weekend with real taps */
  const week = async ([w, h]) => {
    const T = w + 'x' + h + ' weekend: ', pg = await open(w, h), bad = {}, note = async k => { const L = await pg.evaluate(() => LOOK()); if (L.length) bad[k] = L; };
    await pg.evaluate(async () => { DGO.on = false; CAREER(1); S.mgr.mww = { s: S.season, r: S.round, w: { type: 'kering', start: 999, end: 999, int: 0 } }; await ART();
      window.HOLD = () => { if (UI.mwRaf) { cancelAnimationFrame(UI.mwRaf); UI.mwRaf = 0; } const M = UI.mw; M.run.pause = true; M.run.lights = false; };
      window.TICK = kind => { const M = UI.mw; HOLD(); let n = 0; while (!M.R.done && n++ < 30000) { const c = mwTick(S, M); if (!c) continue; M.call = c; if (!kind || c.k === kind) break; A['mw-cb']({ v: c.k === 'pit' ? 'pstay|' + c.di : c.k === 'mates' ? 'to|free' : c.k === 'dnf' ? 'ok' : 'stay' }); HOLD(); } mwPaint(S, M, true); return M.call && M.call.k; }; });
    await pg.tap('.ph [data-act="mw-go0"]'); await note('practice'); const v = () => pg.locator('.vw .kt i').first().innerText(), a = await v(); await pg.locator('.vpm').nth(1).tap(); const b = await v(), bx = await pg.locator('.vw .kt').first().boundingBox(); await pg.touchscreen.tap(bx.x + bx.width * 0.9, bx.y + bx.height / 2); const c = await v();
    ck(T + 'a setup slider moves with its button and with a tap', +b === +a + 1 && +c > +b, { a, b, c });
    const seen = []; for (let i = 0; i < 12; i++) { const s = await pg.evaluate(() => UI.mw.step); if (s === 'race') break; seen.push(s); await pg.tap('.vft .yes'); await pg.waitForTimeout(60); await note(i + ' after ' + s); }
    ck(T + 'the red button goes through practice, qualifying and strategy to the race', ['fp', 'q', 'strat'].every(k => seen.includes(k)) && await pg.evaluate(() => UI.mw.step === 'race'), seen);
    const r = await pg.evaluate(async () => {
      const o = {}, q = s => document.querySelector(s), M = UI.mw, P = () => { HOLD(); mwPaint(S, M, true); }, L = k => { const e = LOOK(); if (e.length) o.bad = Object.assign(o.bad || {}, { [k]: e }); }; P(); L('race'); o.cars = document.querySelectorAll('.vc[data-di]').length;
      o.pit = TICK('pit') === 'pit'; L('call'); const di = M.call.di, want = M.call.comp; A['mw-pick']({ v: String(di) }); P(); o.sel = M.mwxSel === want; L('options'); A['mw-pick']({ v: '-1' }); P(); o.back = M.pick == null && !!M.call; A['mw-cb']({ v: 'pstay|' + di }); P();
      const f = pwCars(M.R).filter(x => pwLive(x) && !x.pitReq)[0]; A['p3-vs']({ v: 'd' + f.di }); HOLD(); L('driver'); const x = raceMode(f, 'push') === 2 ? 0 : 2; q('.qsh [data-act="mw-mode"][data-v="' + f.di + '|push|' + x + '"]').click(); o.mode = raceMode(f, 'push') === x; A['ste-o']({ v: String(f.di) }); HOLD(); L('plan'); o.plan = !!q('.qsh .p3sm, .qsh .p3pe, .qsh'); A['ste-ok']({}); P(); o.shut = !q('.qsh');
      A['p3-vs']({ v: 'wx' }); HOLD(); L('weather'); A['p3-vs']({ v: '' }); HOLD(); A['mw-sheet']({ v: 'menu' }); P(); L('pit wall'); const b = document.querySelectorAll('.qsh [data-act="mw-to"]'), B = [...b].map(z => z.getBoundingClientRect()); o.orders = b.length === 3 && B.every(z => z.width > 50 && z.top === B[0].top) && B[0].right <= B[1].left + 1; const d0 = q('#p3v').classList.contains('dk'); A['p3-dark']({}); o.dark = q('#p3v').classList.contains('dk') !== d0; L('dark'); A['p3-dark']({}); A['mw-sheet']({ v: '' }); P();
      let n = 0; while (!M.R.done && n++ < 60) { const k = TICK(); if (!k) break; const y = q('.vcall button'); if (!y) { o.stuck = k; break; } L('call ' + k); y.click(); HOLD(); } o.calls = n; P(); L('flag'); o.done = M.R.done; q('.vcall button, .vft .yes').click(); o.res = M.step === 'res'; await ART(); L('result'); for (const z of ['l', 't', 'm']) { A['p3-q']({ v: 'vr|' + z }); L('result ' + z); } q('.vft .yes').click(); o.home = S.round === 2 && UI.screen === 'hub' && !!q('.ph .pgr'); L('home'); return o;
    });
    ck(T + 'every page and sheet draws', !Object.keys(bad).length && !r.bad, { bad, r: r.bad }); ck(T + 'pit call: options open on the tyre he asked for, cancel goes back to the call', r.pit && r.sel && r.back, r); ck(T + 'modes, race plan, team orders in one row, dark screen', r.cars === 2 && r.mode && r.plan && r.shut && r.orders && r.dark, r);
    ck(T + 'every call has an answer, then the flag, the result and Home', !r.stuck && r.done && r.res && r.home, r); await pg.close();
  };
  const rest = async () => {
    const pg = await open(390, 844), look = () => pg.evaluate(async () => { await ART(); return LOOK(); }); await pg.evaluate(() => render()); const m = await look();
    ck('menu: no save yet, both careers offered', !m.length && await pg.evaluate(() => !document.querySelector('[data-act=continue]') && !!document.querySelector('.en [data-act=new]') && !!document.querySelector('[data-act="mgr-new"]')), m);
    await pg.tap('[data-act="mgr-new"]'); await pg.fill('#mgr-name', 'Quinn Tester'); await pg.selectOption('#p3-nat', 'MY'); await pg.locator('.zb3 button').nth(2).tap(); await pg.waitForTimeout(250); const n = await look();
    ck('new manager: the name stays while you choose, your card follows', !n.length && await pg.inputValue('#mgr-name') === 'Quinn Tester' && /Quinn[\s\S]*Tester[\s\S]*Business/.test(await pg.innerText('#p3-me')), n);
    await pg.tap('.vft .yes'); await pg.waitForFunction(() => UI.screen === 'hub' && S && S.mgr && S.mgr.open); const f = await look();
    ck('new manager: name, country and background arrive; two teams side by side', !f.length && await pg.evaluate(() => S.mgr.name === 'Quinn Tester' && S.mgr.nat === 'MY' && S.mgr.bg === 'biz' && document.querySelectorAll('.wtm').length === 2 && document.querySelectorAll('.wtk button').length === 2), f);
    const w = await pg.evaluate(async () => { const o = {}, q = s => document.querySelector(s); q('[data-act="mgr-wait"]').click(); await ART(); o.wait = LOOK(); o.who = document.querySelectorAll('.zcn').length; A['p3-teams']({}); o.all = document.querySelectorAll('.enx .zat:not(.th)').length; closeModal(); q('[data-act="mgr-race"]').click(); o.r = S.round; q('[data-v="ff"]').click(); const n = S.round; q('[data-act="mgr-ff"]').click(); o.ff = n === 1 && S.round === seasonRounds(S);
      let g = 0; while (!S.mgr.offer && g++ < 9) { q('[data-act="mgr-winter"]').click(); if (!S.mgr.offer) A['mgr-ff']({}); } await ART(); o.offer = LOOK(); o.one = !!S.mgr.offer && document.querySelectorAll('.wtm').length === 1 && !!q('[data-act="mgr-decline"]'); q('[data-act="p3-sure"]').click(); q('[data-act="mgr-accept"]').click(); o.job = !!offMyTeam(S) && !!q('.ph .pgr'); return o; });
    ck('no team: who could call you, watch a race, skip asks first, then the offer and the job', !w.wait.length && w.who === 5 && w.all === 10 && w.r === 1 && w.ff && !w.offer.length && w.one && w.job, w);
    await pg.evaluate(() => A.menu()); await pg.waitForSelector('.en [data-act=continue]'); await pg.evaluate(() => A['p3-set-open']({})); const s = await look(); ck('saves and settings: your save, load and settings', !s.length && await pg.evaluate(() => !!document.querySelector('.en [data-act="p3-file"]') && !!document.getElementById('p3-in')), s);
    const code = await pg.evaluate(async () => { const x = JSON.parse(JSON.stringify(S)); x.season += 5; return expZip(JSON.stringify(x)); }), s0 = await pg.evaluate(() => S.season);
    await pg.setInputFiles('#p3-in', { name: 'a.gtg', mimeType: 'application/octet-stream', buffer: Buffer.from(code) }); await pg.waitForSelector('.enx [data-act="p3-in-yes"]'); await pg.waitForTimeout(700); const kept = await pg.evaluate(() => S.season); await pg.tap('[data-act="p3-in-yes"]'); await pg.waitForFunction(() => UI.screen === 'hub');
    ck('loading a file asks before it replaces the save', kept === s0 && await pg.evaluate(() => S.season) === s0 + 5);
    const d = await pg.evaluate(() => { const o = {}; P3.dead = true; UI.p3pg = null; UI.screen = 'hub'; render(); o.hub = !document.querySelector('.ph') && document.querySelector('#app').innerText.length > 200; UI.screen = 'menu'; render(); o.menu = !!document.querySelector('.mm44'); P3.dead = false; render(); o.again = !!document.querySelector('.ph.en'); return o; }); ck('no art files: the older phone screens stand in', d.hub && d.menu && d.again, d); await pg.close();
  };
  try { await Promise.all([pages([390, 844]), pages([360, 640]), rest()]); await Promise.all([pages([768, 1024]), week([390, 844]), week([360, 640])]); } catch (e) { ck('no crash', false, String(e && e.stack || e).slice(0, 500)); }
  await browser.close(); ck('no page errors', !errors.length, errors.slice(0, 5));
  let ok = 0; rows.forEach(r => { if (r.p) ok++; console.log((r.p ? 'ok   ' : 'BAD  ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d || null).slice(0, 900))); });
  console.log('RESULT ' + ok + '/' + rows.length); process.exit(ok === rows.length ? 0 : 1);
})();
