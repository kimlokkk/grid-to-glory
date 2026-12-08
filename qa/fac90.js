/* Facilities v2 (2.12.0): ageing, paid levels, the balance sheet line, the factory note */
const { chromium } = require('playwright');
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
      const sum = h => { const d = document.createElement('div'); d.innerHTML = h; let s = 0; d.querySelectorAll('.fb-ln:not(.tot)').forEach(e => { const v = +e.querySelector('b').textContent.replace(/[^0-9.]/g, ''); s += e.classList.contains('neg') ? -v : v; }); return { s, tot: +d.querySelector('.fb-ln.tot b').textContent.replace(/[^0-9.]/g, ''), fac: /Facilities/.test(d.textContent) }; };
      seedRnd(21); S = newProCareer('Fac', 'pace', 7, 'f1'); facInit(S);
      ck('Elite gives +7.5%, Basic -4.5%', (() => { const t = S.teams[0], k = t.fac.lvl; t.fac.lvl = 5; const a = facMul(t); t.fac.lvl = 1; const b = facMul(t); t.fac.lvl = k; return Math.abs(a - 1.075) < 1e-9 && Math.abs(b - 0.955) < 1e-9; })());
      ck('ageing grows with level', fac3Dep(5, false) > fac3Dep(1, false) && Math.abs(fac3Dep(5, true) - 0.6) < 1e-9);
      const lv0 = S.teams.map(t => t.fac.lvl), fund0 = {};
      for (let i = 0; i < seasonRounds(S); i++) race(); endSeason(S);
      S.teams.forEach(t => t.prestige = t.id === 0 ? 10 : t.id === 1 ? 1 : t.prestige);
      const lvE = S.teams.map(t => t.fac.lvl);
      startNewSeason(S, S.drivers[S.pi].team, 2);
      const inv = S.teams.map(t => t.fac.inv);
      ck('every team has this winter\'s record', inv.every(v => v && v.s === S.season), inv);
      ck('level = old - ageing + spend/30 (+ push); with three parts, $10M a part-level and the level their average', S.teams.every((t, i) => { const v = t.fac.inv; if (v.parts) { const a = v.parts.add, p = t.fac.p; return Math.abs((p.wt + p.sim + p.fab) / 3 - t.fac.lvl) < 1e-6 && (v.push || Math.abs((a.wt + a.sim + a.fab) * FAC3.partCost - v.spend) < 0.2); } return v.push || Math.abs(clamp(lvE[i] - v.dep + v.spend / FAC3.cost, 1, 5) - t.fac.lvl) < 0.02; }), S.teams.map((t, i) => [lvE[i], t.fac.inv, t.fac.lvl]));
      ck('a team below its target invests, at most 40% of the fund', S.teams.some(t => t.fac.inv.spend > 0) && S.teams.every(t => t.fac.inv.spend <= 0.4 * (t.fin.fund + t.fac.inv.spend + (t.fin.bd.eng || 0)) + 0.1));
      ck('the prestige-1 team does not invest above Basic', S.teams[1].fac.inv.spend === 0 || lvE[1] - S.teams[1].fac.inv.dep < 1);
      ck('spend comes off the fund and is kept in the breakdown', S.teams.every(t => Math.abs((t.fin.bd.fac || 0) - t.fac.inv.spend) < 0.11));
      ck('the balance sheet adds up with a Facilities line', S.teams.every(t => { const x = sum(finHTML(t)); return Math.abs(x.s - x.tot) <= 5 && Math.abs(x.tot - t.fin.fund) < 0.6 && x.fac === (t.fin.bd.fac > 0.05); }), S.teams.map(t => [sum(finHTML(t)), t.fin.fund, t.fin.bd.fac]));
      ck('the factory panel says what happened this winter', S.teams.every(t => /this winter: ageing −[0-9.]+/.test(facPanelHTML(t, 'f1')) && /age every winter/.test(facPanelHTML(t, 'f1'))), facPanelHTML(S.teams[0], 'f1'));
      { const sp = storyPackText('season'); ck('the story pack has the facility rule, this winter\'s change and the facility money', /Facility rule: every winter/.test(sp) && /this winter: ageing/.test(sp) && (S.teams.every(t => !(t.fin.bd.fac > 0.5)) || /on facilities this winter \$/.test(sp)), sp.slice(0, 300)); }
      { const fn = S.news.filter(n => n.k === 'garage' && n.kick === 'FACTORY' && n.s === S.season); ck('facility news uses the new words', fn.every(n => !/paid by a bigger budget|Less money, older tools/.test(n.sub)), fn.map(n => n.head + ' / ' + n.sub)); }
      ck('the balance sheet history keeps the fund after the facility money', S.teams.every(t => { const h = t.fin.hist[t.fin.hist.length - 1]; return h.s !== S.season || Math.abs(h.fund - t.fin.fund) < 0.11; }));
      ck('the help text explains ageing and cost', /age every winter/.test(tgHelp('What does pushing the board do?', '')));
      const me = S.teams[S.drivers[S.pi].team]; me.fac.push = 0.6; const l1 = me.fac.lvl;
      for (let i = 0; i < seasonRounds(S); i++) race(); endSeason(S); startNewSeason(S, S.drivers[S.pi].team, 2);
      ck('the board push adds on top', me.fac.inv.push === true, me.fac.inv);
      /* a save from before 2.12.0, in the middle of a season: old rules until the winter */
      seedRnd(22); S = newProCareer('Old', 'pace', 7, 'f1'); facInit(S); for (let i = 0; i < 3; i++) race(); delete S.fac3; S = migrate(S);
      ck('a career under way keeps the old facility effect this season', S.fac3 && S.fac3.from === S.season + 1 && Math.abs(facMul(S.teams[0]) - (FAC.mul0 + FAC.mulK * S.teams[0].fac.lvl)) < 1e-9, S.fac3);
      for (let i = 3; i < seasonRounds(S); i++) race(); endSeason(S); startNewSeason(S, S.drivers[S.pi].team, 2);
      ck('and switches at the next winter', S.teams.every(t => t.fac.inv && t.fac.inv.s === S.season) && Math.abs(facMul(S.teams[0]) - (FAC3.mul0 + FAC3.mulK * S.teams[0].fac.lvl)) < 1e-9);
      return rows;
    });
    rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + String(JSON.stringify(r.d)).slice(0, 600))));
    console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length);
  } catch (e) { errors.push(String(e)); }
  console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
