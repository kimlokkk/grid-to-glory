/* 2.79.0: your new parts in the news and the story pack (src/prn177.js): one news item a part, the story pack logs a part
   when it first goes on a car (name, the race each car first runs it), designs still in the factory are listed apart. */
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
      seedRnd(11); S = mgrNewCareer('QA Part news', 'eng'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]); const t = offMyTeam(S), ds = mwMine(S, t); if (t.fin) t.fin.cash += 400;
      const st = prtState(S), news = () => (S.news || []).filter(n => n.t === t.id && n.kick === 'UPGRADE'), mine = () => upgList(S, S.season).filter(x => x[1] === t.id);
      const line = () => upgText(S, t, S.season);
      mgrRace(S);
      /* part 1: the tunnel finishes; nothing in the story pack's upgrades yet, the part is "in the factory" */
      st.des.done = prtNeed(S, st.des); mgrRace(S); const a = st.ready[st.ready.length - 1], an = prtPart(a.p).n.toLowerCase();
      o.tunnel = { rows: mine().length, factory: /In the factory/.test(line()) && line().indexOf(an) >= 0, news: news().length };
      /* express on car 1, normal build on car 2: one news item, both cars in the story pack line with their own races */
      A['prt-b']({ v: a.id + '|0|1' }); const n1 = news().length, fr0 = st.fit.filter(f => f.id === a.id)[0].fr;
      A['prt-b']({ v: a.id + '|1|0' }); mgrRace(S); const fr1 = (st.fit.filter(f => f.id === a.id && f.car === 1)[0] || {}).fr;
      const ln = line();
      o.split = { n1, n2: news().length, sub: news()[0] && news()[0].sub, rows: mine().filter(x => x[5] && x[5].id === a.id).length,
        name: ln.indexOf(an) >= 0, cars: ln.indexOf(lastName(ds[0]) + ' from R' + fr0) >= 0 && ln.indexOf(lastName(ds[1]) + ' from R' + fr1) >= 0, fr: [fr0, fr1], ln,
        gone: !/In the factory[^\n]*/.test(ln) || ln.match(/In the factory[^\n]*/)[0].indexOf(an) < 0 };
      /* part 2: both cars express for the same race: one news item, "Both cars have it." */
      st.des.done = prtNeed(S, st.des); mgrRace(S); const b = st.ready[st.ready.length - 1], nb = news().length;
      A['prt-b']({ v: b.id + '|0|1' }); A['prt-b']({ v: b.id + '|1|1' });
      const top = news()[0];
      o.both = { one: news().length === nb + 1, sub: top && top.sub, story: top && top.story && top.story.sub, rows: mine().filter(x => x[5] && x[5].id === b.id).length };
      /* the AI's packages still land in the story pack */
      for (let i = 0; i < 4; i++) mgrRace(S);
      o.ai = upgList(S, S.season).some(x => x[1] !== t.id);
      o.pack = storyPackText('latest').indexOf(an) >= 0;
      return o;
    });
    ck('wind tunnel done: not logged as an upgrade yet, listed "in the factory", no news', r.tunnel.rows === 0 && r.tunnel.factory && r.tunnel.news === 0, r.tunnel);
    ck('one news item a part: the second car\'s fit makes none', r.split.n1 === 1 && r.split.n2 === 1 && /gets it first/.test(r.split.sub || ''), r.split);
    ck('story pack: one row for the part, its name, the race each car first runs it; gone from "in the factory"', r.split.rows === 1 && r.split.name && r.split.cars && r.split.gone && r.split.fr[1] > r.split.fr[0], r.split);
    ck('both cars for the same race: one news item that says so', r.both.one && r.both.sub === 'Both cars have it.' && r.both.story === 'Both cars have it.' && r.both.rows === 1, r.both);
    ck('the AI\'s packages still in the story pack, and the full pack names your part', r.ai && r.pack, { ai: r.ai, pack: r.pack });
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 700))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
