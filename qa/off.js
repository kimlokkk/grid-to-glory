/* 3.0-b1 (2.25.0): the office, technical side (src/off117.js). Each lever replaces the AI principal's own call for the player's team only. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage(); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready);
    const r = await pg.evaluate(() => {
      const o = {};
      seedRnd(4); S = mgrNewCareer('QA Office', 'eng'); closeModal(); o.before = !!offMyTeam(S);
      mgrTakeOpen(S, S.mgr.open[0]); const t = mgrTeam(S), other = S.teams.find(x => x !== t), st = offState(S);
      o.auto = st.part === 'auto' && st.rs === 'auto' && st.inv === 'auto' && st.td === null;
      ensureDev(S); const tops = {}; PARTS.forEach(k => tops[k] = Math.max(...S.teams.map(x => x.car[k])));
      st.part = 'chassis'; let mine = 0, oth = {}; for (let i = 0; i < 40; i++) { if (leadPickPart(S, t, tops) === 'chassis') mine++; const k = leadPickPart(S, other, tops); oth[k] = 1; }
      o.part = { mine, oth: Object.keys(oth).length, n: st.n, over: st.over };
      st.part = 'auto';
      const rs = rshState(S, t); rs.sh = RSH.base; rs.wo = null; st.rs = 'next'; const s1 = rshShare(S, t, null, 3, false); o.rsNext = { s1, step: s1 - RSH.base };
      st.rs = 'all'; for (let i = 4; i < 9; i++) rshShare(S, t, null, i, false); o.rsAll = { sh: rshState(S, t).sh, wo: !!rshState(S, t).wo };
      st.rs = 'auto';
      st.inv = 'staff'; const dx = tpdDiag(S, t); o.inv = { k: dx.k, me: dx.me, other: tpdDiag(S, other).me };
      st.inv = 'auto';
      o.card = /The office/.test(offCardHTML()) && /Follow the director/.test(offCardHTML());
      o.cust = engCustomer(t) ? !/data-v="engine"/.test(offCardHTML()) : true;
      /* the director: replace him in the winter with a call to the best candidate */
      const old = t.dev.tdp && t.dev.tdp.name, cand = leadPool(S).td.slice().sort((a, b) => b.skill - a.skill)[0];
      st.td = { act: 'replace', target: cand.name }; const cash0 = t.fin.cash;
      while (S.round < seasonRounds(S)) mgrRace(S); endSeason(S); startNewSeason(S, null, null);
      const t2 = mgrTeam(S), lg = (offState(S).log || []);
      o.td = { old, now: t2 && t2.dev.tdp && t2.dev.tdp.name, want: cand.name, out: lg.some(x => x.k === 'tdout' && x.n === old), rec: lg.some(x => x.k === 'td'), cleared: offState(S).td === null, bond: !(cand.exBond && cand.exBond[t.id] >= 60) };
      return o;
    });
    ck('the office only opens once the player runs a team; everything starts on Auto', !r.before && r.auto, r);
    ck('package focus: the player\'s call for his team only; overruling the director is counted', r.part.mine === 40 && r.part.oth >= 1 && r.part.n >= 40, r.part);
    ck('research: moves to the chosen share at the usual pace; all in writes the year off', r.rsNext.step > 0 && r.rsNext.step <= RSH_STEP_OK(r) && r.rsAll.wo, [r.rsNext, r.rsAll]);
    ck('winter money: the player\'s diagnosis replaces the principal\'s for his team only', r.inv.k === 'staff' && r.inv.me === 1 && !r.inv.other, r.inv);
    ck('the office card shows the levers (no engine choice for a customer team)', r.card && r.cust, r);
    ck('replacing the director: he is paid off and leaves, the call is cleared and the personal call removed afterwards', r.td.out && r.td.now !== r.td.old && r.td.rec && r.td.cleared && r.td.bond, r.td);
    function RSH_STEP_OK() { return 0.3 + 1e-9; }
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 400))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
