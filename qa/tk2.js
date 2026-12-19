/* 2.50.0: takeovers in 7 of 8 seasons in the bottom three, two in a winter, then a 5-season gap (src/tko147.js). */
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
      seedRnd(51); S = newProCareer('QA Tk2', 'pace', 7, 'f1'); closeModal();
      const mine = S.drivers[S.pi].team, n = S.teams.length, others = S.teams.filter(t => t.id !== mine && !(typeof herOf === 'function' && herOf(t)))   /* 2.63: heritage teams are rescued, not renamed (qa/her.js) */, A = others[0], B = others[1], C = others[2];
      S.season = 12; S.round = seasonRounds(S); S.tko.from = 1;
      /* A: the old Alpenwerk pattern (one P7 in eight); B: bottom three every season; C: bottom three 6 of 8 */
      const pat = { [A.id]: [n, n - 2, n - 3, n, n, n - 2, n, n - 1], [B.id]: [n - 1, n, n, n - 2, n - 2, n, n - 2, n], [C.id]: [n - 2, n - 4, n - 2, n - 5, n - 2, n - 2, n - 1, n - 2] };
      let free = 1; S.teams.forEach(t => { t.sh = []; const p = pat[t.id]; for (let k = 0; k < 8; k++) t.sh.push({ s: 5 + k, pos: p ? p[k] : (free + k) % (n - 3) + 1 }); if (!p) free++; if (t.fin) t.fin.cash = (t === A || t === B || t === C) ? -5 + (t === C ? -1 : 0) : 40; });
      o.countA = tk2Count(S, A).k; o.countB = tk2Count(S, B).k; o.countC = tk2Count(S, C).k;
      TK2.off = true; o.oldNone = tkoCandidate(S) === null; TK2.off = false;   /* the old rule: nobody six in a row in the bottom two */
      o.first = tkoCandidate(S) === B && S.tko.pend2 && S.tko.pend2.id === A.id;
      S.tko.pend2 = null; S.tko.chk = null;
      /* the winter: both sold */
      const nA = A.name, nB = B.name, nC = C.name;
      S.teams.forEach(t => { t.pts = pat[t.id] ? 0 : 100; });
      endSeason(S); A.sh.pop(); B.sh.pop(); C.sh.pop(); A.sh.push({ s: 12, pos: n }); B.sh.push({ s: 12, pos: n - 1 }); C.sh.push({ s: 12, pos: n - 2 });
      startNewSeason(S, mine, 1, null, {});
      o.sold = A.name !== nA && B.name !== nB && C.name === nC && A.short !== B.short;
      const news = (S.news || []).filter(x => x.kick === 'TAKEOVER' && x.s === S.season);
      o.news = news.length === 2 && news.every(x => /of the last 8 seasons in the bottom three/.test(x.sub));
      /* five seasons of no takeover, then the rule opens again */
      S.tko.chk = null; o.gap = tkoCandidate(S) === null;
      const pack = typeof tkoPackText === 'function' ? tkoPackText(S) : '';
      o.pack = /bottom three of the constructors in 7 of the last 8/.test(pack) && /up to 2 teams in one winter/.test(pack);
      /* 2.51: the warning, four rounds out, once a season */
      seedRnd(52); S = newProCareer('QA Tk2w', 'pace', 7, 'f1'); closeModal();
      const m2 = S.drivers[S.pi].team, ot = S.teams.filter(t => t.id !== m2 && !(typeof herOf === 'function' && herOf(t))), W1 = ot[0], W2 = ot[1], nn = S.teams.length;
      S.season = 12; S.tko.from = 1;
      const pw = { [W1.id]: [nn, nn - 2, nn - 3, nn, nn, nn - 2, nn], [W2.id]: [nn - 1, nn, nn, nn - 2, nn - 2, nn, nn - 2] };
      let fr2 = 1; S.teams.forEach(t => { t.sh = []; const p = pw[t.id]; for (let k = 0; k < 7; k++) t.sh.push({ s: 5 + k, pos: p ? p[k] : (fr2 + k) % (nn - 3) + 1 }); if (!p) fr2++; if (t.fin) t.fin.cash = pw[t.id] ? -5 : 40; t.pts = pw[t.id] ? 0 : 500; });
      const wl = tk2Watch(S); o.watch = wl.length === 2 && wl.some(x => x.t === W2 && x.sure) && wl.some(x => x.t === W1 && !x.sure);
      S.round = seasonRounds(S) - 6; sitRace(S); o.early = !(S.news || []).some(x => x.kick === 'SALE TALK');
      S.round = seasonRounds(S) - 5; sitRace(S); sitRace(S);
      const sn = (S.news || []).filter(x => x.kick === 'SALE TALK');
      o.warn = sn.length === 2 && sn.some(x => x.t === W2.id && /up for sale/.test(x.head)) && sn.some(x => x.t === W1.id && /could be sold/.test(x.head) && /bottom three/.test(x.sub));
      return o;
    });
    ck('sale talk: four rounds out, "up for sale" when sure, "could be sold" when it hangs on the table, once', r.watch && r.early && r.warn, r);
    ck('the Alpenwerk pattern (one P7 in eight) counts 7 of 8; old rule sold nobody', r.countA === 7 && r.countB === 8 && r.countC === 6 && r.oldNone, r);
    ck('the worst first, the second kept for the same winter, 6 of 8 not enough', r.first, r);
    ck('both sold that winter, with the new news line', r.sold && r.news, r);
    ck('then a gap; the story pack states the rule', r.gap && r.pack, r);
  } catch (e) { errors.push(e.message); }
  finally { await browser.close(); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors));
})();
