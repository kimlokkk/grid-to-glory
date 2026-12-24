/* 2.72.0: principals headhunted (src/hh168.js): the rules, an AI move, the player's offer (take, stay, no answer), the rumour. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const pg = await browser.newPage({ viewport: { width: 390, height: 844 } }); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready); await pg.evaluate(() => { P3.on = false; });   /* the older phone screens: they stand in when the 3.1 ones cannot be used (qa/p3p.js has the new ones) */
    const r = await pg.evaluate(() => {
      const o = {}, snap = () => JSON.parse(JSON.stringify(S)), N0 = () => S.season;
      seedRnd(4); S = mgrNewCareer('QA Hunt', 'eng'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]);
      const base = snap();
      /* a stage: my team small and well run, one big team with a weak principal */
      const stage = () => {
        S = migrate(JSON.parse(JSON.stringify(base))); S.round = 0; S.lead.hh = {};
        const t = offMyTeam(S), me = mgrPerson(S), N = S.season, B = S.teams.find(x => x !== t);
        S.teams.forEach(x => { x.prestige = 3; if (x.dev.tp && !x.dev.tp.me) x.dev.tp.skill = leadMul('tp', 20); x.sh = [{ s: N - 2, pos: 8 }, { s: N - 1, pos: 8 }]; });
        t.prestige = 3; B.prestige = 9; me.skill = leadMul('tp', 90); if (S.mgr.tpr) S.mgr.tpr.r = 90;   /* 2.81: your rating as principal (tpr183) */ me.hist[me.hist.length - 1].s = N - 2; S.mgr.patLog = [{ s: N - 1, rank: 4, tg: 6, mv: 5, pat: 80 }];
        return { t, me, N, B };
      };
      /* the player is the target */
      HH.me = 1; let x = stage(); o.target = hhTarget(S, x.B, x.N) === x.me;
      hhWinter(S); o.offer = !!S.mgr.hh && S.mgr.hh.b === x.B.id && S.news.some(n => /want QA Hunt/.test(n.head || ''));
      UI.screen = 'hub'; UI.mtab = 'hq'; render(); let html = document.getElementById('app').innerHTML; o.card = /data-act="hh-take"/.test(html) && /data-act="hh-stay"/.test(html) && /want you/.test(html);
      o.noSide = document.documentElement.scrollWidth <= window.innerWidth + 1;
      /* stay */
      const pat0 = S.mgr.pat; hhStay(S, false); o.stay = !S.mgr.hh && S.mgr.pat === Math.min(100, pat0 + HH.loyal) && offMyTeam(S) === x.t && mwMine(S, x.t).every(d => moodOf(S, d) === HH.trust);
      /* take */
      x = stage(); hhWinter(S); const oldB = x.B.dev.tp, cashB = x.B.fin.cash, cashT = x.t.fin.cash, fee = S.mgr.hh.fee; hhTake(S);
      o.take = offMyTeam(S) === x.B && x.B.dev.tp === x.me && x.t.dev.tp && x.t.dev.tp !== x.me && !x.t.dev.tp.me && leadPool(S).tp.indexOf(oldB) >= 0 && S.mgr.log.slice(-1)[0].t === x.B.id;
      o.money = Math.abs(x.t.fin.cash - (cashT + fee)) < 0.05 && x.B.fin.cash < cashB - fee + 0.05;
      o.board = S.mgr.pat === BRD.start + (brdBg(S) === 'biz' ? BRD.bg.biz.pat : 0) && !S.mgr.prt;
      UI.mtab = 'hq'; render(); o.after = !/data-act="hh-take"/.test(document.getElementById('app').innerHTML);
      /* no answer before the first race: he stays */
      x = stage(); hhWinter(S); mgrRace(S); o.auto = !S.mgr.hh && offMyTeam(S) === x.t && S.news.some(n => /No answer before the first race/.test(n.sub || ''));
      /* the rules: tenure, a bigger team, a better principal, the board target */
      x = stage(); x.me.hist[x.me.hist.length - 1].s = x.N - 1; o.tenure = hhTarget(S, x.B, x.N) === null;
      x = stage(); x.B.prestige = 3; o.bigger = hhTarget(S, x.B, x.N) === null;
      x = stage(); x.B.dev.tp.skill = x.me.skill; o.margin = hhTarget(S, x.B, x.N) === null;
      x = stage(); S.mgr.patLog = [{ s: x.N - 1, rank: 8, tg: 6, mv: -5, pat: 60 }]; o.perf = hhTarget(S, x.B, x.N) === null;
      /* an AI principal moves at once */
      HH.chance = 1; x = stage(); S.mgr.patLog = [{ s: x.N - 1, rank: 8, tg: 6, mv: -5, pat: 60 }];
      const X = S.teams.find(q => q !== x.t && q !== x.B), p = X.dev.tp; p.skill = leadMul('tp', 85); p.age = 50; p.hist = [{ s: x.N - 3, t: X.id }]; X.sh = [{ s: x.N - 2, pos: 6 }, { s: x.N - 1, pos: 3 }];
      hhWinter(S); o.ai = x.B.dev.tp === p && X.dev.tp && X.dev.tp !== p && (S.lead.hhLog || []).some(e => e.n === p.name && e.t === x.B.id) && !S.mgr.hh;
      hhWinter(S); o.once = (S.lead.hhLog || []).filter(e => e.s === x.N).length === 1;
      /* the rumour, three races from the end */
      HH.chance = 0.45; x = stage(); x.t.dev.target = 10; S.round = seasonRounds(S) - HH.rumour - 1; x.me.hist[x.me.hist.length - 1].s = x.N - 1;
      mgrRace(S); o.rumour = S.news.some(n => n.kick === 'RUMOUR' && /keep an eye on QA Hunt/.test(n.head || ''));
      /* off switch */
      HH.off = true; x = stage(); hhWinter(S); o.off = !S.mgr.hh; HH.off = false;
      /* survives a reload */
      x = stage(); hhWinter(S); const back = migrate(JSON.parse(JSON.stringify(S))); o.reload = !!back.mgr.hh && back.mgr.hh.b === x.B.id;
      return o;
    });
    ck('A bigger team targets the player', r.target, r);
    ck('The offer arrives with news', r.offer);
    ck('HQ card with take and stay', r.card);
    ck('No sideways scroll', r.noSide);
    ck('Staying: board patience and drivers\' trust', r.stay);
    ck('Taking: the move and a replacement at the old team', r.take);
    ck('Taking: the buy-out fee changes hands', r.money);
    ck('Taking: a fresh board', r.board);
    ck('The card goes once answered', r.after);
    ck('No answer before the first race means staying', r.auto);
    ck('Rule: two seasons at the team', r.tenure);
    ck('Rule: only a bigger team', r.bigger);
    ck('Rule: clearly better than their principal', r.margin);
    ck('Rule: the team performed', r.perf);
    ck('An AI principal is bought out', r.ai);
    ck('One approach a winter', r.once);
    ck('A rumour three races from the end', r.rumour);
    ck('HH.off keeps the old market', r.off);
    ck('Survives a reload', r.reload);
  } catch (e) { errors.push(String(e)); }
  rows.forEach(x => console.log((x.p ? 'PASS ' : 'FAIL ') + x.n + (x.p ? '' : ' ' + JSON.stringify(x.d || '').slice(0, 500))));
  if (errors.length) console.log('ERRS ' + JSON.stringify(errors));
  console.log('RESULT ' + rows.filter(x => x.p).length + '/' + rows.length);
  await browser.close();
})();
