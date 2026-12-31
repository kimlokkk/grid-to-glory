/* 3.12.0: the page of a technical director or team principal (src/stp230.js), computer and phone: every person has one, the numbers are right, the buttons work, Back goes the same way, no dice, no he or she. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  const size = async (w, h, ph) => {
    const k = w + 'x' + h, pg = await browser.newPage({ viewport: { width: w, height: h }, ...(ph ? { isMobile: true, hasTouch: true } : {}) }); pg.on('pageerror', e => errors.push(k + ' ' + e.message));
    try {
      await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready);
      const r = await pg.evaluate(() => {
        save = () => {}; DGO.on = false; seedRnd(17); S = mgrNewCareer('QA Staff', 'drv'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]);
        while (S.round < seasonRounds(S)) mgrRace(S); endSeason(S); startNewSeason(S, null, null); if (S.mgr.offer) mgrAccept(S); for (let i = 0; i < 5; i++) mgrRace(S);
        closeModal(); UI.screen = 'hub'; UI.p3pg = ''; A['p3-go']({ v: 'staff|staff|' }); closeModal();
        const o = {}, $q = s => document.querySelector(s), $a = s => [...document.querySelectorAll(s)], txt = () => $q('.q7m') ? $q('.q7m').innerText : '', me = offMyTeam(S), rivals = S.teams.filter(t => t !== me);
        /* a former driver as principal, with a career that also counts a junior win */
        const ret = S.drivers.find(d => d.team !== me.id), ex = rivals[2].dev.tp; ex.exd = { ns: 3, st: 60, w: 5, ti: 1, tm: 'WHI', uid: ret.uid, sh: [{ s: 1, t: 'WHI', pos: 1, w: 3, pts: 200 }, { s: 2, t: 'BRE', pos: 7, w: 1, pts: 80 }] };
        const wh = ret.worldHistory; ret.worldHistory = (wh || []).filter(x => x.league === 'f1').concat([{ season: 1, league: 'f2', pos: 1, wins: 1 }]);
        p3StaffPg(S, me); leadStaffList(S); render();
        const dice = _s, sv = JSON.stringify(S), bad = []; let n = 0;
        const look = (r, t, p) => { n++; const m = $q('.q7sf'), w = r + ' ' + p.name, s = txt(); if (!m || $q('#modal > *')) return bad.push(w + ' no page'); if (/undefined|NaN|\[object|null|\bInfinity/.test(s)) bad.push(w + ' ' + /.{0,20}(undefined|NaN|\[object|null|Infinity).{0,20}/.exec(s)[0]); if (/\b(he|his|him|she|her)\b/i.test(s)) bad.push(w + ' word ' + /.{0,20}\b(he|his|him|she|her)\b.{0,10}/i.exec(s)[0]);
          if (document.documentElement.scrollWidth > innerWidth + 1) bad.push(w + ' wide'); if ($q('.q7hs .r').textContent !== String(leadR(r, p))) bad.push(w + ' rating'); if ($a('.q7gd .on').length !== 1 || $q('.q7gd .on b').textContent !== String(leadR(r, p))) bad.push(w + ' chart'); if ($a('.q7gd button').length !== (t ? 10 : 11)) bad.push(w + ' bars'); };
        ['td', 'tp'].forEach(r => { S.teams.forEach(t => { P3.st.pg = []; A['pd-staff']({ v: r + ':t:' + t.id }); look(r, t, stpOf(t, r)); }); leadPool(S)[r].forEach(p => { P3.st.pg = []; A['pd-staff']({ v: r + ':p:' + p.pid }); look(r, null, p); }); });
        o.all = { n, bad: bad.slice(0, 6), k: bad.length }; o.dice = dice === _s; P3.st.pg = [];
        const strip = j => { const x = JSON.parse(j); delete x.mgr.p3f; return JSON.stringify(x); }; o.pure = strip(sv) === strip(JSON.stringify(S)) || [...strip(sv)].findIndex((c, i) => c !== strip(JSON.stringify(S))[i]);
        /* the way: Staff page, your director, the other job, the team, a rival, and back */
        const td = me.dev.tdp, end0 = td.con.end; td.con.end = S.season + 2; render(); const card = $q(p3qOn() ? '.qsf.rd' : '.four .ppl:nth-child(2)'); card.click(); o.card = txt().includes(p3qName(td)[1]) && /Your staff/.test(txt()); $q('.q7m [data-act="pg-t"]').click(); o.team = !!$q('.q7th'); const rv = stpOf(teamStandings(S).filter(x => x !== me)[0], 'td');
        A['pg-back']({}); o.back = !!$q('.q7sf'); $q('.q7m [data-act="pg-s"][data-v^="tp:"]').click(); o.other = /This is you/.test(txt()); A['pg-back']({}); $a('.q7gd button').find(b => b.dataset.v === 'td:' + rv.name).click(); o.riv = txt().includes(p3qName(rv)[1]) && /Not now/.test(txt()) && !$q('.q7m [data-act="off-td"]');
        A['pg-back']({}); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); o.out = !$q('.q7m') && !!$q(p3qOn() ? '.qsf' : '.four');
        /* the last year: the button opens the new deal */
        td.con.end = S.season; A['pd-staff']({ v: 'td:t:' + me.id }); o.ends = /The contract ends/.test(txt()); $q('.q7m [data-act="pg-td"]').click(); o.deal = !$q('.q7m') && !!$q('.tdk'); if (p3qOn()) A['p3-qx']({}); td.con.end = end0;
        /* a free director: approach, take back */
        const fr = leadPool(S).td[0]; A['pg-s']({ v: 'td:' + fr.name }); const b = () => $q('.q7m [data-act="off-td"]'); o.f0 = /Free to approach/.test(txt()); b().click(); o.f1 = offState(S).td && offState(S).td.target === fr.name && /You asked/.test(txt()); b().click(); o.f2 = !offState(S).td && /Free to approach/.test(txt()); P3.st.pg = [];
        /* a former driver: F1 wins only, the way to the driver page and back */
        A['pg-s']({ v: 'tp:' + ex.name }); o.ex = /As a driver/.test(txt()) && stpWins(ex.exd, ret) === 4 && /4 wins/.test(txt()) && !/5 wins/.test(txt()); $a('.q7m [data-act="pg-d"]').pop().click(); o.exd = P3.st.pg.length === 2 && !!$q('.q7h1') && !$q('.q7sf'); P3.st.pg = [];
        const i = S.drivers.indexOf(ret); S.drivers[i] = Object.assign({}, ret, { uid: 'person-qa', name: 'QA Other' }); S.retired = (S.retired || []).concat([ret]); A['world-driver']({ v: ret.uid }); const go = $q('.q7m [data-act="pg-s"]'); o.after = /After racing/.test(txt()) && !!go; if (go) go.click(); o.after2 = !!$q('.q7sf'); S.drivers[i] = ret; S.retired.pop(); P3.st.pg = [];
        /* jobs and places */
        const q = { hist: [{ s: 1, t: 0, e: 1 }, { s: 2, t: 0, e: 2 }, { s: 5, t: 1, e: 4 }] }; o.jobs = JSON.stringify(stpJobs(S, q)) === JSON.stringify([{ t: 0, s: 1, e: 2 }]); o.place = stpPlace(S, me, S.season) === teamStandings(S).indexOf(me) + 1 && stpPlace(S, me, S.season - 1) === me.sh.find(x => x.s === S.season - 1).pos;
        render(); A['pg-s']({ v: 'td:Nobody Here' }); o.none = !$q('.q7m'); o.err = (P3.err || []).slice(0, 3);
        const on = P3.on; P3.on = false; render(); A['pd-staff']({ v: 'td:t:0' }); o.old = !$q('.q7m') && !!$q('#modal > *'); P3.on = on; closeModal();
        return o;
      });
      ck(k + ' everybody has a page: right numbers, no gap, not too wide, no he or she', r.all.k === 0 && r.all.n > 30, r.all);
      ck(k + ' looking changes neither the dice nor the career', r.dice && r.pure === true, [r.dice, r.pure]);
      ck(k + ' from the Staff page to your director, the team, the principal, a rival, and back', r.card && r.team && r.back && r.other && r.riv && r.out, [r.card, r.team, r.back, r.other, r.riv, r.out]);
      ck(k + ' in the last year the button opens the new deal', r.ends && r.deal, [r.ends, r.deal]);
      ck(k + ' a free director: approach and take it back', r.f0 && r.f1 && r.f2, [r.f0, r.f1, r.f2]);
      ck(k + ' a former driver: F1 wins only, to the driver page, and from a retired driver to the new job', r.ex && r.exd && r.after && r.after2, [r.ex, r.exd, r.after, r.after2]);
      ck(k + ' jobs with the same team are one job, places come from the records', r.jobs && r.place, [r.jobs, r.place]);
      ck(k + ' nobody by that name: nothing opens; older screens keep the popup; no page failed inside', r.none && r.old && !r.err.length, [r.none, r.old, r.err]);
    } catch (e) { errors.push(k + ' ' + String(e && e.stack || e)); }
    await pg.close();
  };
  await Promise.all([size(1440, 900), size(390, 844, true)]); await Promise.all([size(1280, 720), size(360, 640, true)]);
  await browser.close();
  rows.forEach(x => console.log((x.p ? 'PASS ' : 'FAIL ') + x.n + (x.p ? '' : ' :: ' + JSON.stringify(x.d))));
  console.log('ERRS', JSON.stringify(errors));
  const pass = rows.filter(x => x.p).length; console.log('RESULT ' + pass + '/' + Math.max(rows.length, 32));
  process.exit(pass === 32 && !errors.length ? 0 : 1);
})();
