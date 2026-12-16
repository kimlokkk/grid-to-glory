/* New cars, new chances (2.55, cpt151.js): on a major change one team can find a breakthrough and up to two can miss with their concept.
   Checks: a major change draws them once and tells the news; the step lands on the raced car (aero and chassis, after the winter);
   a minor change draws nothing; CPT.off puts the old winter back. */
const { chromium } = require('playwright');
const { assert } = require('./flow');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [];
  try {
    const pg = await browser.newPage({ viewport: { width: 390, height: 844 } });
    pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForTimeout(500);
    const out = await pg.evaluate(() => {
      const rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
      const C0 = Object.assign({}, CPT);
      const winter = () => { S.round = seasonRounds(S); const pt = S.drivers[S.pi].team; endSeason(S); startNewSeason(S, pt, 1, null, {}); };
      const reg = k => { const y = S.season + 1; S.rdyn.next = { k, s: y, D: 9, why: 'spread' }; if (k === 'major') { S.world.era.next = S.regYear = y; S.world.era.announced = null; S.regMinor = null; worldEra(S, S.season); S.regYear = S.world.era.next; } else { S.world.era.next = S.regYear = y + 30; S.regMinor = y; } };
      seedRnd(21); S = newProCareer('Cpt', 'pace', 7, 'f1'); const snap = JSON.stringify(S);
      /* spy on the step: the cars just before and just after it */
      const a0 = cptApply; let seen = null;
      cptApply = function (G) { const pre = G.teams.map(t => [t.car.aero, t.car.chassis]); const r = a0.apply(this, arguments); seen = { pre, post: G.teams.map(t => [t.car.aero, t.car.chassis]), cpt: G.cpt }; return r; };
      try {
        /* a major change with a sure breakthrough */
        S = JSON.parse(snap); reg('major'); Object.assign(CPT, { brkP: 1, brkMax: 1, dudP: 0 }); seen = null;
        ck('merit regs are on in a new Pro career (the gate)', cptOn(S), { lead: S.lead && S.lead.reg });
        winter();
        ck('the major change came in', S.regLast && S.regLast.kind === 'major' && S.regLast.season === S.season, S.regLast);
        const c1 = S.cpt, b = c1 && c1.brk;
        ck('a major change draws one breakthrough and no miss', c1 && c1.s === S.season && b != null && c1.dud.length === 0, c1);
        ck('the breakthrough lands on the raced car: +' + CPT.brkA + ' aero and chassis, nobody else moves', seen && b != null && Math.abs(seen.post[b][0] - seen.pre[b][0] - CPT.brkA) < 0.01 && Math.abs(seen.post[b][1] - seen.pre[b][1] - CPT.brkA) < 0.01 && seen.post.every((v, i) => i === b || (v[0] === seen.pre[i][0] && v[1] === seen.pre[i][1])), seen && b != null && [seen.pre[b], seen.post[b]]);
        ck('the news tells it', S.news.some(n => n.cpt === 'brk' && n.t === b && /found something the others missed/.test(n.story.head)), S.news.slice(0, 4).map(n => n.story && n.story.head));
        ck('the team keeps a record of it (t.dev.cpt)', b != null && S.teams[b].dev.cpt && S.teams[b].dev.cpt.k === 'brk' && S.teams[b].dev.cpt.s === S.season, b != null && S.teams[b].dev.cpt);
        /* a major change with sure misses */
        S = JSON.parse(snap); reg('major'); Object.assign(CPT, C0, { brkP: 0, dudP: 1, dudMax: 1 }); seen = null; winter();
        const c2 = S.cpt;
        ck('misses: up to ' + CPT.dudN + ' teams, no breakthrough', c2 && c2.brk == null && c2.dud.length === CPT.dudN, c2);
        ck('a miss costs ' + CPT.dudA + ' aero and chassis on the raced car', seen && c2.dud.every(i => Math.abs(seen.pre[i][0] - seen.post[i][0] - CPT.dudA) < 0.01 || seen.post[i][0] === 45), seen && c2.dud.map(i => [seen.pre[i][0], seen.post[i][0]]));
        ck('the news tells each miss', c2.dud.every(i => S.news.some(n => n.cpt === 'dud' && n.t === i && /concept has not worked/.test(n.story.head))));
        /* a minor change: nothing */
        S = JSON.parse(snap); reg('minor'); Object.assign(CPT, C0, { brkP: 1, brkMax: 1, dudP: 1, dudMax: 1 }); winter();
        ck('a minor change draws nothing', S.regLast && S.regLast.kind === 'minor' && !S.cpt && !S.news.some(n => n.cpt), S.cpt);
        /* switched off */
        S = JSON.parse(snap); reg('major'); Object.assign(CPT, C0, { brkP: 1, brkMax: 1, off: true }); seen = null; winter();
        ck('CPT.off: no draw, no step', !S.cpt && !S.news.some(n => n.cpt), S.cpt);
      } finally { cptApply = a0; Object.assign(CPT, C0); }
      return rows;
    });
    for (const r of out) console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d)));
    console.log('RESULT ' + out.filter(r => r.p).length + '/' + out.length);
    console.log('ERRS', errors); assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
