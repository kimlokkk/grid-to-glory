/* 2.63.0: heritage teams are rescued, not renamed; takeovers run in the manager career (src/her159.js). */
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
      /* a season played, then 7 of the last 8 in the bottom three and the least money for the teams we name */
      const rig = (S, down) => {
        TKO.from = 1; S.tko.from = 0; S.tko.last = -99; TK2.need = 2; TK2.win = 2;   /* a new career has one season of history: the last two count */
        S.teams.forEach((t, i) => {
          const pos = down.indexOf(t.id) >= 0 ? 10 - down.indexOf(t.id) : 1 + i % 7;
          t.sh = []; for (let s = S.season - 7; s <= S.season; s++) t.sh.push({ s, pos, pts: 0, wins: 0, pods: 0 });
          if (t.fin) t.fin.cash = down.indexOf(t.id) >= 0 ? -100 : 50;
        });
      };
      seedRnd(63); S = newProCareer('QA Her', 'pace', 7, 'f1'); closeModal();
      o.her = S.teams.map(t => herOf(t) ? t.short : '').filter(Boolean).join(',');
      /* the owner kind: never a racing outfit for a heritage team */
      const s0 = S.season; let race = 0; for (let s = 1; s <= 60; s++) { S.season = s; S.tko.kinds = {}; if (ownKind(S, S.teams[0]) === 'race' || ownKind(S, S.teams[2]) === 'race') race++; }
      S.season = s0; S.tko.kinds = {}; o.noRace = race === 0;
      while (S.round < seasonRounds(S)) sitRace(S);
      const pt = S.drivers[S.pi].team; endSeason(S);
      const titles0 = arRecords(S, 'f1').tTitles.map(x => x.n + ' ' + x.t).join('|'); rig(S, [0, 4]);
      const bre = S.teams[0], fai = S.teams[4], faiName = fai.name, col = bre.color;
      startNewSeason(S, pt, 1, null, {});
      o.bre = { name: bre.name, short: bre.short, colOk: bre.color === col, was: !!bre.was, tko: bre.tko };
      o.fai = { name: fai.name, renamed: fai.name !== faiName, was: !!(fai.was && fai.was.length) };
      const nw = S.news.filter(n => n.s === S.season && (n.kick === 'RESCUE' || n.kick === 'TAKEOVER'));
      o.news = nw.map(n => n.kick + ' ' + n.t + ' ' + n.head);
      o.rescueNews = nw.some(n => n.kick === 'RESCUE' && n.t === 0 && /rescued/.test(n.head) && /name stays/.test(n.head) && /heritage team/i.test(n.sub) && /Who they are/.test(n.sub));
      o.list = S.tko.list.filter(x => x.s === S.season).map(x => x.fromSh + '>' + x.sh + (x.her ? '*' : ''));
      o.titles = arRecords(S, 'f1').tTitles.map(x => x.n + ' ' + x.t).join('|') === titles0;
      /* its owner is not free for anyone else; the profile and the story pack say so */
      let reuse = 0; S.teams.forEach(t => { for (let k = 0; k < 3; k++) { S.season += 1; const ow = tkoPickOwner(S, t); S.season -= 1; if (ow && ow.sh === bre.tko.osh) reuse++; } });
      o.noReuse = reuse === 0 && !bre.was;
      const nb = tkoPanelNote(bre).join(' / '), nv = tkoPanelNote(S.teams[2]).join(' / '), nf = tkoPanelNote(fai).join(' / ');
      o.notes = /Heritage team/.test(nb) && /Rescued by/.test(nb) && /Heritage team/.test(nv) && !/Heritage/.test(nf);
      o.opf = !!opfOf(bre);
      o.pack = /Heritage teams \(Brennhart Motorsport, Scuderia Valerio\)/.test(tkoPackText(S));
      /* the old way back */
      HER.off = true; o.offHer = !herOf(S.teams[2]); HER.off = false;
      /* sale talk names the rescue */
      S.news.unshift({ k: 'garage', kick: 'SALE TALK', t: 2, s: S.season, head: 'Scuderia Valerio is up for sale', sub: 'x' });
      sitRace(S); const st = S.news.filter(n => n.kick === 'SALE TALK' && n.t === 2)[0];
      o.talk = st && /needs new owners/.test(st.head) && /The name is not for sale/.test(st.sub);

      /* the manager career: takeovers run, and the player stays principal of a team that is sold */
      seedRnd(64); S = newProCareer('QA Her2', 'pace', 7, 'f1'); closeModal();
      while (S.round < seasonRounds(S)) sitRace(S);
      mgrEnter(S); o.mgrOn = tkoOn(S); HER.mgr = false; o.mgrOff = !tkoOn(S); HER.mgr = true;
      const N = S.season; S.mgr.stage = 'pool'; S.mgr.since = N - SPC.cap; if (!mgrPerson(S)) leadPool(S).tp.push(mgrMakePerson(S, N));
      const mt = spcCall(S, N); mgrAccept(S); o.myTeam = mt ? mt.short : null;
      endSeason(S); rig(S, [mt.id]);
      const myName = mt.name; startNewSeason(S, null, null);
      o.sold = mt.name !== myName || !!(mt.tko && mt.tko.s === S.season);
      o.stillTP = mgrTeam(S) === mt;
      const tn = S.news.filter(n => n.s === S.season && n.t === mt.id && (n.kick === 'TAKEOVER' || n.kick === 'RESCUE'))[0];
      o.mgrNews = tn && !/Your contract/.test(tn.sub);
      TKO.from = 8; TK2.need = 7; TK2.win = 8;
      return o;
    });
    ck('Brennhart and Valerio are the heritage teams; they are never bought by a racing outfit', r.her === 'BRE,VAL' && r.noRace, r);
    ck('a rescued heritage team keeps its name, code and colours, and gets the new owner', r.bre.name === 'Brennhart Motorsport' && r.bre.short === 'BRE' && r.bre.colOk && !r.bre.was && r.bre.tko && r.bre.tko.her && r.bre.tko.osh && r.bre.tko.left >= 0, r);
    ck('another team in the same winter is still sold and renamed', r.fai.renamed && r.fai.was && r.list.length === 2 && r.list.some(x => x === 'BRE>BRE*'), r);
    ck('the news calls it a rescue and says who the owners are', r.rescueNews, r);
    ck('records and titles stay with the team', r.titles, r);
    ck('the owner is taken; profile and story pack name the heritage rule', r.noReuse && r.notes && r.opf && r.pack, r);
    ck('sale talk for a heritage team says the name is not for sale', r.talk, r);
    ck('off switch restores the old takeover for these teams', r.offHer, r);
    ck('takeovers run in the manager career (switch works)', r.mgrOn && r.mgrOff, r);
    ck('a takeover of your own team keeps you as principal, no driver contract line', r.sold && r.stillTP && r.mgrNews, r);
  } catch (e) { errors.push(e.message); }
  finally { await browser.close(); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors));
})();
