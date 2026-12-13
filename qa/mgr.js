/* 3.0-a (2.24.0): Manager career, the switch (src/mgr116.js). Retire -> a year away -> the principal pool -> an offer -> accept or
   decline; nobody drives for the player (S.pi = -1, the retired driver kept as a ghost), the world races on. */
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
      seedRnd(7); S = newProCareer('QA Legend', 'pace', 7, 'f1'); closeModal();
      S.career.wins = 40; S.career.titles = 3; S.career.starts = 180; S.drivers[S.pi].fb = 85; S.drivers[S.pi].cons = 88;
      o.early = mgrEnter(S);   /* not before the season is over */
      while (S.round < seasonRounds(S)) sitRace(S);
      UI.screen = 'retire'; render(); o.button = /data-act="mgr-enter"/.test(document.getElementById('app').innerHTML);
      o.enter = mgrEnter(S);
      const m = S.mgr; m.age = 38; m.ns = 15; m.ti = 9; m.w = 60; m.sh = []; for (let k = 0; k < 15; k++) m.sh.push({ s: k - 14, t: S.teams[m.home].short, pos: k < 9 ? 1 : 3, wins: 4 });
      o.ghost = S.pi === -1 && S.drivers.length === 20 && S.drivers[-1] && S.drivers[-1].name === 'QA Legend' && !S.drivers.some(d => d.name === 'QA Legend');
      o.archived = (S.retired || []).some(x => x.name === 'QA Legend' && x.tp);
      o.seasons = []; o.n20 = true; o.gapPool = null;
      for (let k = 0; k < 12 && !(k >= 6 && o.offer); k++) {   /* six winters; more only if the market has not called yet (RNG-proof) */
        while (S.round < seasonRounds(S)) mgrRace(S);
        endSeason(S); startNewSeason(S, null, null);
        o.n20 = o.n20 && S.drivers.length === 20 && !S.drivers.some(d => d.name === 'QA Legend');
        if (k === 0) o.gapPool = !mgrPerson(S) && S.mgr.stage === 'gap';
        const me = mgrPerson(S); if (me && o.join == null) o.join = { s: S.season, r: leadRating('tp', me.skill), rep: stfRep(S, me), rookie: me.rookie };
        o.seasons.push([S.season, S.mgr.stage, S.mgr.offer ? S.mgr.offer.team : null]); if (k === 5) { o.hist6 = S.mgr.hist.length; o.firstRec6 = S.mgr.hist[0] && S.mgr.hist[0].s; }
        if (S.mgr.offer && !o.offer) { o.offer = { s: S.season, team: S.mgr.offer.team };
          const T = JSON.parse(JSON.stringify(S)), g = S; S = migrate(T); mgrDecline(S); const t = S.teams[o.offer.team];
          o.decline = { stage: S.mgr.stage, pool: leadPool(S).tp.some(q => q.me), tp: t.dev.tp && !t.dev.tp.me }; S = g;
          mgrAccept(S); o.accept = { stage: S.mgr.stage, team: mgrTeam(S) && mgrTeam(S).id }; }
      }
      const T = migrate(JSON.parse(JSON.stringify(S))); o.reload = T.pi === -1 && T.drivers[-1] && T.drivers[-1].name === 'QA Legend' && !!mgrPerson(T);
      UI.screen = 'hub'; render(); const html = document.getElementById('app').innerHTML; o.screen = (/Manager career/.test(html) && /QA Legend/.test(html)) || (/data-act="mhq-tab"/.test(html) && /Race weekend|Go to the winter/.test(html));
      o.hist = S.mgr.hist.length; o.firstRec = S.mgr.hist[0] && S.mgr.hist[0].s;
      /* fresh Manager career: backgrounds, the two weakest teams want to talk */
      o.fresh = {}; ['eng', 'drv', 'biz'].forEach(bg => { seedRnd(11); S = mgrNewCareer('QA ' + bg, bg); closeModal(); const me = mgrPerson(S), weak = S.teams.slice().sort((a, b) => teamPower(a) - teamPower(b)).slice(0, 2).map(t => t.id);
        o.fresh[bg] = { r: leadR('tp', me), rep: stfRep(S, me), open: S.mgr.open, weak, pi: S.pi, n: S.drivers.length, inGrid: S.drivers.some(d => d.name === 'QA ' + bg) }; });
      const old = S.teams[S.mgr.open[0]].dev.tp; mgrTakeOpen(S, S.mgr.open[0]); o.take = { t: mgrTeam(S) && mgrTeam(S).id === o.fresh.biz.open[0], oldPool: leadPool(S).tp.indexOf(old) >= 0, stage: S.mgr.stage };
      while (S.round < seasonRounds(S)) mgrRace(S); endSeason(S); o.freshWinter = startNewSeason(S, null, null) && S.mgr.hist.length === 1;
      UI.screen = 'menu'; render(); o.menuBtn = /data-act="mgr-new"/.test(document.getElementById('app').innerHTML);
      return o;
    });
    ck('the new career is offered on the retire screen once the season is over, not before', r.button && r.early === false && r.enter, r);
    ck('nobody drives for the player: 20 cars, the retired driver kept out of the grid as a ghost', r.ghost && r.n20, r);
    ck('the retired driver is archived but never picked up as an AI former-driver candidate', r.archived, r);
    ck('a year away first: not in the principal pool during the first winter', r.gapPool, r);
    ck('then a rookie principal (20-50 inside) with a racing reputation', r.join && r.join.r >= 20 && r.join.r <= 50 && r.join.rookie === 1 && r.join.rep > 5, r.join);
    ck('an offer comes from a team that picks him in the normal principal market', r.offer && r.offer.team >= 0, r.seasons);
    ck('accept: he runs the team', r.accept && r.accept.stage === 'tp' && r.accept.team === r.offer.team, r.accept);
    ck('decline: the team appoints someone else, he waits in the pool', r.decline && r.decline.stage === 'pool' && r.decline.pool && r.decline.tp, r.decline);
    ck('six winters with no errors; a record per manager season, the last driving season not counted twice', r.hist6 === 5 && r.firstRec6 === 2, [r.hist6, r.firstRec6]);
    ck('save and load keep the ghost and the principal', r.reload, r);
    ck('the manager screen shows the career', r.screen, r);
    ck('fresh Manager career on the menu; no driver for the player', r.menuBtn && ['eng', 'drv', 'biz'].every(k => r.fresh[k].pi === -1 && r.fresh[k].n === 20 && !r.fresh[k].inGrid), r.fresh);
    ck('backgrounds: rookie band (60-72 on screen), engineer highest rating, former driver highest reputation', ['eng', 'drv', 'biz'].every(k => r.fresh[k].r >= 60 && r.fresh[k].r <= 72) && r.fresh.eng.r > r.fresh.biz.r && r.fresh.drv.rep > r.fresh.eng.rep, r.fresh);
    ck('the two weakest teams want to talk; taking one moves its principal to the pool', JSON.stringify(r.fresh.eng.open.slice().sort()) === JSON.stringify(r.fresh.eng.weak.slice().sort()) && r.take.t && r.take.oldPool && r.take.stage === 'tp', [r.fresh.eng, r.take]);
    ck('a fresh career plays a season and its winter', r.freshWinter, r);
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 400))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
