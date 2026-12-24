/* 2.86.0 (src/ste188.js): the strategy editor before and during the race, and a picked plan that is kept */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    await Promise.all([[390, 844, 'phone'], [1440, 900, 'pc']].map(async ([w, h, tag]) => {
      const s = tag + ': ', pg = await browser.newPage({ viewport: { width: w, height: h } }); pg.on('pageerror', e => errors.push(e.message));
      await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready); await pg.evaluate(() => { P3.on = false; }); /* the older console: it stands in when the 3.0 screens cannot be used (qa/p3.js, qa/p3w.js test those) */
      const r = await pg.evaluate(() => {
        const o = {}, seqs = f => f.plan.map(p => p.lap + p.comp).join(), DRY = { type: 'kering', start: 999, end: 999, int: 0 };
        const tap = q => { UI.modalT = -1e4; const e = document.querySelector(q); if (e && !e.disabled) e.click(); return !!e; };
        seedRnd(11); S = mgrNewCareer('QA Strategy', 'eng'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]); mgrRace(S); closeModal(); const SAVE = JSON.stringify(S);
        const go = seed => { UI.mw = null; S = migrate(JSON.parse(SAVE)); seedRnd(seed); S.mgr.mww = { s: S.season, r: S.round, w: DRY }; UI.screen = 'hub'; A['mw-go0'](); if (UI.dgo) A['dgo-go'](); A['mw-q0'](); for (let i = 0; i < 3; i++) A['mw-q'](); A['mw-strat'](); return UI.mw; };
        const live = M => { A['mw-go'](); M.run.lights = 0; M.run.pause = true; M.auto = true; }, run = (M, stop) => { for (let i = 0; i < 2e5 && !M.R.done; i++) { const c = mwTick(S, M); if (c) { M.call = c; if (stop(c)) return c; if (c.k === 'pit') A['mw-cb']({ v: 'pstay|' + c.di }); else if (c.k !== 'pit') A['mw-cb']({ v: 'stay' }); M.run.pause = true; } else if (stop(null)) return null; } return null; };
        /* the page: a tyre, a lap, a stop more, a stop less */
        let M = go(3), R = M.R, f = pwCars(R)[0], id = f.di, q = x => '#ste' + id + ' [data-act="' + x + '"]';
        const all0 = f.sets ? ['S', 'M', 'H'].reduce((a, k) => a + f.sets[k].n + f.sets[k].u, 0) : 0, other = f.comp === 'H' ? 'M' : 'H', L = R.L;
        o.start = tap('#ste' + id + ' [data-act="ste-c"][data-v="' + id + '|-1|' + other + '"]') && f.comp === other && f.mwPlan === 'own' && Object.keys(f.used).join() === other && !!document.querySelector('#ste' + id + '.on') && (!f.sets || ['S', 'M', 'H'].reduce((a, k) => a + f.sets[k].n + f.sets[k].u, 0) === all0);
        while (f.mine.length) tap(q('ste-d')); o.rule = /two different dry tyres/.test(document.querySelector('#ste' + id).textContent);
        tap(q('ste-a')); o.add = f.mine.length === 1 && f.mine[0].comp !== f.comp && !/two different/.test(document.querySelector('#ste' + id).textContent);
        const l0 = f.mine[0].lap; tap('#ste' + id + ' [data-act="ste-l"][data-v$="|1"]'); o.lap = f.mine[0].lap === l0 + 1 && seqs(f) === f.mine[0].lap + f.mine[0].comp;
        for (let i = 0; i < 6; i++) tap(q('ste-a')); for (let i = 0; i < 60; i++) tap('#ste' + id + ' [data-act="ste-l"][data-v="' + id + '|0|1"]'); o.lims = f.mine.length <= 4 && f.mine.every((x, i) => x.lap >= 2 && x.lap <= L - 2 && (!i || x.lap - f.mine[i - 1].lap >= 2));
        o.fits = document.documentElement.scrollWidth <= innerWidth + 1 && [...document.querySelectorAll('.ste')].every(e => e.scrollWidth <= e.clientWidth + 1);
        A['mw-plan']({ v: id + '|eng' }); o.eng = f.mine === null && f.comp === f.mwEng.comp && !document.querySelector('.ste.on'); try { document.querySelectorAll('.ste')[1].scrollIntoView(); } catch (e) { }
        const put = (f, comp, st) => mwPick(M.R, f, { k: 'own', seq: [comp].concat(st.map(x => x[1])), cuts: st.map(x => x[0]) });
        /* a race left to the engineers keeps the plan: dry races with no safety car and no damage */
        o.kept = []; for (let sd = 20; sd < 60 && o.kept.length < 3; sd++) { M = go(sd); f = pwCars(M.R)[0]; put(f, 'M', [[7, 'H'], [L - 6, 'S']]); A['mw-sim'](); const lg = M.R.log; if (f.dnf || lg.some(e => e.k === 'sc' || e.k === 'vsc' || (e.k === 'nose' && e.b === f.di) || (e.k === 'pit' && e.b === f.di && /nose|puncture/.test(e.tags.join())))) continue; o.kept.push(lg.filter(e => e.k === 'pit' && e.b === f.di).map(e => e.lap + e.comp).join() === '7H,' + (L - 6) + 'S'); }
        /* live: called on the lap, Stay out leaves the next stop alive */
        for (let sd = 60; sd < 90; sd++) {
          M = go(sd); f = pwCars(M.R)[0]; id = f.di; put(f, 'H', [[6, 'M'], [12, 'M']]); live(M); let c = run(M, c => (c && c.k === 'pit' && c.di === id) || M.R.sc || f.dnf); if (M.R.sc || f.dnf) continue;
          const a = f.lap === 6 && c.comp === 'M' && seqs(f) === '12M'; A['mw-cb']({ v: 'pstay|' + id }); M.run.pause = true; c = run(M, c => (c && c.k === 'pit' && c.di === id) || M.R.sc || f.dnf); if (M.R.sc || f.dnf) continue; o.asks = a && f.lap === 12 && c.comp === 'M' && f.stops === 0; break;
        }
        M = go(6); f = pwCars(M.R)[0]; const calm = () => { seedRnd(9); const r0 = rnd(); seedRnd(9); steBody(M.R, f); return rnd() === r0; }; o.calm = calm(); live(M); o.calm = o.calm && calm();
        /* a safety car never sends him in on its own */
        M = go(5); f = pwCars(M.R)[0]; live(M); run(M, () => f.lap >= 8); f.pitReq = null; M.R.sc = 0; f.noPitUntil = 0; startSC(M.R, 'SC'); o.sc = !f.pitReq; M.R.pw.eng = 1; f.pitReq = null; brainSC(M.R, f, M.R.L - f.lap + 1); o.sc2 = !!f.pitReq || f.lap < 2 || 'none';
        /* BOX early: a close stop goes, a far one stays; cancel puts it back */
        M = go(4); f = pwCars(M.R)[0]; id = f.di; put(f, 'M', [[8, 'H'], [L - 4, 'S']]); live(M); run(M, () => f.lap >= 5); pwBox(M.R, f, 'H'); const a = seqs(f); pwStay(M.R, f); o.box = a === (L - 4) + 'S' && seqs(f) === '8H,' + (L - 4) + 'S';
        f.mine = [{ lap: L - 4, comp: 'S' }]; f.noPitUntil = 0; pwBox(M.R, f, 'H'); o.far = seqs(f) === (L - 4) + 'S'; pwStay(M.R, f);
        /* the sheet in the race: it waits, only laps to come, back to the engineer */
        M.run.pause = false; M.call = null; if (innerWidth < 1000) A['mw-sheet']({ v: 'strat' }); mwPaint(S, M, true); const eb = [...document.querySelectorAll('.ste-ed')]; o.link = eb.length === 2 && eb.every(e => e.offsetParent !== null);
        UI.modalT = -1e4; eb[0].click(); o.wait = M.run.pause === true && !!document.querySelector('#modal .ste') && !document.querySelector('#modal [data-v^="' + id + '|-1|"]');
        for (let i = 0; i < 60; i++) tap('#modal [data-act="ste-l"][data-v="' + id + '|0|-1"]'); o.ahead = f.mine[0].lap === Math.floor(f.lap) + 1 && f.mwPlan === 'own'; o.fits2 = document.querySelector('#modal .ste').scrollWidth <= document.querySelector('#modal .ste').clientWidth + 1;
        tap('#modal [data-act="ste-e"]'); o.back = f.mine === null; tap('#modal [data-act="ste-ok"]'); o.res = !document.querySelector('#modal .ste') && M.run.pause === false; A['mw-fin'](); o.end = M.R.done && UI.mw.step === 'res'; return o;
      });
      ck(s + 'start tyre: his tyre, one compound used, no set lost, the card is picked', r.start, r);
      ck(s + 'laps, tyres, stops: add, remove, move, inside the limits; the two-tyre rule warns', r.rule && r.add && r.lap && r.lims, r);
      ck(s + 'back to the engineer before the race; the page fits; looking rolls no dice', r.eng && r.fits && r.calm, r);
      ck(s + 'the engineers keep the plan to the lap', r.kept.length === 3 && r.kept.every(Boolean), r.kept);
      ck(s + 'called on the plan lap; Stay out leaves the next stop alive', r.asks, r);
      ck(s + 'a safety car waits for your answer', r.sc && r.sc2, r);
      ck(s + 'an early BOX replaces a close stop, not a far one; cancel restores it', r.box && r.far, r);
      ck(s + 'Edit plan in the race: it waits, only laps to come, then goes on', r.link && r.wait && r.ahead && r.fits2 && r.back && r.res && r.end, r);
    }));
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 900))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + Math.max(16, rows.length)); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
