require('./oldpages');
/* Balance sheet and factory (2.6.15): the fund lines add up to the R&D fund (with the breakdown and, for older saves, without it),
   the R&D money shown matches the team's cash, the dossier panels fit a phone, the factory shows the same wind tunnel share as the workshop. */
const { chromium } = require('playwright');
const { assert } = require('./flow');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [];
  try {
    const pg = await browser.newPage({ viewport: { width: 390, height: 844 } });
    pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready);
    const rows = await pg.evaluate(() => {
      const rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
      const race = () => { const ci = S.cal[S.round], R = runRace2(S, ci, qualiGrid2(S, ci), {}); let fl = null; R.cars.forEach(f => { if (!f.dnf && f.best < 900 && (!fl || f.best < fl.best)) fl = f; }); R.fl = { di: fl.di, t: fl.best }; finishRace(S, { ci: R.ci, c: R.c, fl: R.fl, cls: R.cls.map(f => ({ car: { d: f.d, di: f.di, isP: f.isP, grid: f.grid, dnf: f.dnf }, pos: f.pos, dnf: !!f.dnf })) }, 4); };
      const sum = h => { const d = document.createElement('div'); d.innerHTML = h; let s = 0; d.querySelectorAll('.fb-ln:not(.tot)').forEach(e => { const v = +e.querySelector('b').textContent.replace(/[^0-9.]/g, ''); s += e.classList.contains('neg') ? -v : v; }); return { s, tot: +d.querySelector('.fb-ln.tot b').textContent.replace(/[^0-9.]/g, ''), other: /Other/.test(d.querySelector('.fb-sec').textContent) }; };
      seedRnd(11); S = newProCareer('Fin', 'pace', 7, 'f1');
      ck('season 1: the lines add up to the fund (within rounding)', S.teams.every(t => { const x = sum(finHTML(t)); return Math.abs(x.s - x.tot) <= 4 && Math.abs(x.tot - t.fin.fund) < 0.6; }), S.teams.map(t => [sum(finHTML(t)), t.fin.fund]));
      { const t = S.teams[2], f = t.fin, deals = Math.round((spxSum(S, t) + spxBackSum(S, t)) * 10) / 10; f.spent = 20; f.cash -= 20; f.spon -= 30; f.rev -= 30; f.fund -= 12; f.cash -= 12;
        spxFinSync(S); ck('an older save at round 0 with the winter car paid: finances follow the sponsor deals, spent money stays spent', Math.abs(f.spon - deals) < 0.06 && Math.abs(f.cash - (f.fund - 20)) < 0.01 && f.spent === 20, [f.spon, deals, f.fund, f.cash]);
        const j = JSON.stringify(f); spxFinSync(S); ck('syncing twice changes nothing', JSON.stringify(f) === j); }
      for (let s = 0; s < 2; s++) { for (let i = 0; i < seasonRounds(S); i++) race(); endSeason(S); startNewSeason(S, S.drivers[S.pi].team, 2); }
      ck('the winter keeps the breakdown of the new fund', S.teams.every(t => t.fin.bd && t.fin.bd.s === S.season && Math.abs(t.fin.bd.fund - t.fin.fund) < 0.01));
      ck('season 3: the lines add up to the fund, no "Other" line', S.teams.every(t => { const x = sum(finHTML(t)); return Math.abs(x.s - x.tot) <= 5 && !x.other; }), S.teams.map(t => [sum(finHTML(t)), t.fin.bd]).filter(r => Math.abs(r[0].s - r[0].tot) > 5 || r[0].other));
      for (let i = 0; i < 6; i++) race();
      ck('fund + earned - spent (+ other) = left', S.teams.every(t => { const d = document.createElement('div'); d.innerHTML = finHTML(t); const b = [...d.querySelectorAll('.fb-flow b')].map(e => +e.textContent.replace(/[^0-9.]/g, '') * (/−/.test(e.textContent) ? -1 : 1)); const f = t.fin, o = f.cash - (f.fund + (f.paidPz || 0) + (f.paidSp || 0) - f.spent); return Math.abs(b[0] + b[1] + b[2] + (Math.abs(o) >= 1 ? o : 0) - b[3]) <= 3 && Math.abs(b[3] - f.cash) < 0.6; }));
      ck('the packages bought are this team\'s own log', S.teams.every(t => { const L = upgList(S, S.season).filter(x => x[1] === t.id && x[0]); return new RegExp('\\+ ' + L.length + ' upgrade').test(finHTML(t)); }));
      const t0 = S.teams[3], keep = t0.fin.bd; delete t0.fin.bd;
      const x0 = sum(finHTML(t0)); ck('an older save without the breakdown still adds up, with one Other line', Math.abs(x0.s - x0.tot) <= 4 && (x0.other || Math.abs(x0.s - x0.tot) < 1), x0); t0.fin.bd = keep;
      ck('the factory shows the wind tunnel share of the workshop', S.teams.every(t => facPanelHTML(t, 'f1').indexOf('<b>' + atrTxt(S, t) + '</b>') >= 0));
      ck('the wind tunnel help explains it is applied to every upgrade and money decides how many', /applied by itself to every upgrade/.test(atrStripHTML(S, S.teams[0])) && /money does/.test(atrStripHTML(S, S.teams[0])));
      { const me0 = S.teams[S.drivers[S.pi].team], tl = me0.spxP.title, keep = [tl.n, tl.naming]; tl.n = 'Interstellar Telecom'; tl.naming = true; const nm = spxName(me0);
        ck('a title sponsor with naming rights names the team in the constructors standings', seasonStandingsCard(true).indexOf(nm) >= 0, nm);
        if (A['onb-style']) A['onb-style']({ v: 'casual' }); closeModal(); UI.screen = 'hub'; UI.tab = 'team'; render(); const h1 = document.querySelector('.tg-hero-copy h1');
        ck('and in the Team HQ header, without widening the page', h1 && h1.textContent === nm && document.documentElement.scrollWidth <= 391, h1 && h1.textContent);
        UI.tab = 'utama'; render(); const hl = document.querySelector('.hp-lic-team'); ck('and on the home card', !hl || hl.textContent.indexOf(nm) >= 0, hl && hl.textContent);
        tl.n = keep[0]; tl.naming = keep[1]; }
      render(); const t = S.teams[0]; pdOpen({ kind: 'team', league: 'f1', index: t.id }); PD42.tab = 'operations'; pdPaint();
      const cards = [...document.querySelectorAll('#modal .fb-card, #modal .fc-card')];
      ck('both panels are in the dossier, broadcast style', cards.length === 2 && cards.every(c => c.classList.contains('f1g')));
      ck('nothing is cut off at phone width', cards.every(c => c.scrollWidth <= c.clientWidth + 1 && [...c.querySelectorAll('.fb-hist span, .fb-flow b')].every(e => e.scrollWidth <= e.clientWidth + 1)), cards.map(c => c.scrollWidth - c.clientWidth));
      ck('the status line is visible', (() => { const e = document.querySelector('#modal .fb-st'); return e && getComputedStyle(e).opacity === '1' && e.offsetHeight > 10; })());
      return rows;
    });
    for (const r of rows) console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d)));
    assert.deepEqual(rows.filter(r => !r.p).map(r => r.n), []);
    console.log('ERRS', errors); assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
