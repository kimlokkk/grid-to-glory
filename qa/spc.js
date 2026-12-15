/* 2.48.0: the spectator screen between principal jobs and a call within SPC.cap seasons (src/spc144.js). */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage({ viewport: { width: 390, height: 844 } }); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready);
    const r = await pg.evaluate(() => {
      const o = {};
      seedRnd(48); S = newProCareer('QA Spc', 'pace', 7, 'f1'); closeModal(); S.career.wins = 30; S.career.titles = 2; S.career.starts = 150;
      while (S.round < seasonRounds(S)) sitRace(S);
      o.enter = mgrEnter(S); UI.screen = 'hub';
      /* the year away: spectator screen, links into the paddock dossier */
      render(); let h = document.getElementById('app').innerHTML;
      o.gapScreen = /spc-me/.test(h) && /mgr-winter/.test(h);
      A['mgr-winter'](); A['mgr-race'](); h = document.getElementById('app').innerHTML;
      o.links = (h.match(/data-act="pd-team"/g) || []).length >= S.teams.length * 3 && (h.match(/data-act="pd-driver"/g) || []).length >= S.drivers.length;
      o.pace = /spc-pace/.test(h) && /rr-open/.test(h) && /mgr-race/.test(h);
      const dRow = document.querySelector('#app [data-act="pd-driver"]'); dRow.click(); o.dossier = !!document.querySelector('#modal .pd42'); closeModal();
      /* the call: not before SPC.cap seasons out, then a slower-half team with the weakest pit wall */
      while (S.round < seasonRounds(S)) mgrRace(S); endSeason(S); startNewSeason(S, null, null);
      if (S.mgr.offer) mgrDecline(S);
      o.stage = S.mgr.stage;
      const N = S.season; o.early = spcCall(S, N) === null;
      S.mgr.since = N - SPC.cap; const need = spcNeedy(S), slow = S.teams.slice().sort((a, b) => teamPower(a) - teamPower(b)).slice(0, Math.ceil(S.teams.length / 2));
      const t = spcCall(S, N); o.call = !!t && t === need && slow.indexOf(t) >= 0 && S.mgr.offer && S.mgr.offer.team === t.id && mgrTeam(S) === t;
      render(); h = document.getElementById('app').innerHTML; o.offerScreen = /spc-offer/.test(h) && /mgr-accept/.test(h) && /mgr-decline/.test(h);
      o.dec = mgrDecline(S) && !mgrTeam(S) && !S.mgr.offer && S.mgr.stage === 'pool';
      const t2 = spcCall(S, N); o.again = !!t2;
      o.acc = mgrAccept(S) && S.mgr.stage === 'tp' && mgrTeam(S) === t2;
      /* with a team the old screen is not replaced */
      o.notSpc = !/spc-me/.test(vMgr());
      SPC.off = true; S.mgr.stage = 'pool'; o.offNull = spcCall(S, N) === null; SPC.off = false;
      return o;
    });
    ck('retiring to the paddock opens the spectator screen', r.enter && r.gapScreen, r);
    ck('every team and driver links to the paddock dossier; car pace, last race and race buttons shown', r.links && r.pace && r.dossier, r);
    ck('no call before the cap', r.early && r.stage === 'pool', r);
    ck('at the cap a slower-half team with the weakest pit wall offers the job', r.call && r.offerScreen, r);
    ck('turning it down brings another call; accepting makes you principal', r.dec && r.again && r.acc, r);
    ck('with a team the spectator screen stands aside; off switch works', r.notSpc && r.offNull, r);
  } catch (e) { errors.push(e.message); }
  finally { await browser.close(); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors));
})();
