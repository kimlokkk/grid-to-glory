/* 2.81.0 (src/tpr183.js): your rating as a principal comes from your driver legacy and your seasons (no dice, no ceiling),
   it no longer changes your car, drivers or strategist, headhunting reads it (with a floor by prestige), and the end of your
   contract lowers the bar. 2.82.0 (src/you184.js): the card moved to the You tab; HQ keeps a strip in the winter. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    for (const [w, h, tag] of [[390, 844, 'phone'], [1440, 900, 'pc']]) {
      const pg = await browser.newPage({ viewport: { width: w, height: h } }); pg.on('pageerror', e => errors.push(e.message));
      await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForFunction(() => STORE.ready); await pg.evaluate(() => { P3.on = false; });   /* the older console: it stands in when the 3.0 screens cannot be used (qa/p3.js, qa/p3w.js test those) */
      const r = await pg.evaluate((tag) => {
        const o = {};
        /* 1. the sums */
        o.leg = { champ: tprLegacy({ exd: { ti: 14, w: 175, ns: 20 } }), one: tprLegacy({ exd: { ti: 1, w: 20, ns: 8 } }), none: tprLegacy({}) };
        o.delta = { s26: tprDelta(65, 6, 7, 7.5).d, miss: tprDelta(80, 9, 6, 8).d, champ: tprDelta(60, 1, 3, 2).d, top: tprDelta(90, 2, 6, 4).d };
        /* 2. a career: the rating from the record, the same for any name */
        seedRnd(4); S = mgrNewCareer('QA Rating', 'eng'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]); for (let i = 0; i < 2; i++) { mgrRace(S); closeModal(); }
        const t = offMyTeam(S), me = mgrPerson(S);
        S.mgr.tpr = null; me.exd = { ti: 3, w: 40, ns: 10 }; S.mgr.patLog = [{ s: S.season - 1, rank: 5, tg: 7 }];
        const a = tprState(S).r; const nm = me.name; S.mgr.tpr = null; me.name = 'Someone Else'; S.mgr.name = 'Someone Else'; const b = tprState(S).r; me.name = nm; S.mgr.name = nm; S.mgr.tpr = null; tprState(S);
        o.init = { a, b, want: +(45 + Math.min(20, 3 * 1.5 + 40 * 0.04 + 10 * 0.3) + tprDelta(45 + Math.min(20, 4.5 + 1.6 + 3), 5, 7, null).d).toFixed(1), skill: leadRating('tp', me.skill) === Math.round(S.mgr.tpr.r) };
        /* 3. your rating no longer moves the car or the drivers; an AI principal still does */
        const snap = JSON.stringify(t.car), tops = {}; PARTS.forEach(k => { tops[k] = Math.max(...S.teams.map(x => x.car[k])); });
        const gain = (team, set) => { set(); seedRnd(77); const c0 = JSON.stringify(team.car), kn = JSON.stringify(team.dev.kn || null), np = JSON.stringify(team.dev.np || null); const g = devPackage(S, team, DEV.pkg, devRank(S), tops, null, { k: 'aero' }).g; team.car = JSON.parse(c0); team.dev.kn = JSON.parse(kn); team.dev.np = JSON.parse(np); return g; };
        const lo = gain(t, () => { S.mgr.tpr.r = 20; tprSync(S); }), hi = gain(t, () => { S.mgr.tpr.r = 99; tprSync(S); });
        let inside = null; const cg = chnGain; chnGain = function (S2, tt) { if (tt === t) inside = tt.dev.tp.skill; return cg.apply(this, arguments); };
        gain(t, () => { S.mgr.tpr.r = 30; tprSync(S); }); chnGain = cg;
        const d0 = S.drivers.find(d => d.team === t.id), eLo = (S.mgr.tpr.r = 20, tprSync(S), envMult(S, d0)), eHi = (S.mgr.tpr.r = 99, tprSync(S), envMult(S, d0));
        const ai = S.teams.find(x => x !== t && x.dev.tp && !x.dev.tp.me), k0 = ai.dev.tp.skill;
        const aLo = gain(ai, () => { ai.dev.tp.skill = leadMul('tp', 20); }), aHi = gain(ai, () => { ai.dev.tp.skill = leadMul('tp', 99); }); ai.dev.tp.skill = k0;
        o.neutral = { lo, hi, same: lo === hi, inside: inside != null && Math.abs(inside - S.mgr.tpr.nr) < 1e-9, back: leadRating('tp', me.skill) === 99, env: eLo === eHi, aiMoves: aHi > aLo };
        /* 4. the winter: the season counts, with the car's pace, and the news says so */
        S.mgr.tpr.r = 60; tprSync(S); while (S.round < seasonRounds(S)) { mgrRace(S); closeModal(); }
        const rank = teamStandings(S).indexOf(t) + 1, tg = t.dev.target, n0 = S.mgr.tpr.log.length; A['mgr-winter'](); closeModal();
        const l = S.mgr.tpr.log[S.mgr.tpr.log.length - 1];
        o.winter = { one: S.mgr.tpr.log.length === n0 + 1, rank: l.rank === rank && l.tg === tg && l.pace != null, sum: Math.abs(S.mgr.tpr.r - +(60 + l.d).toFixed(1)) < 0.06, news: S.news.some(n => n.kick === 'TP RATING' && /rating as principal/.test(n.head)), skill: leadRating('tp', mgrPerson(S).skill) === Math.round(S.mgr.tpr.r) };
        /* 5. headhunting: the rating, the prestige floor, the end of the contract */
        const base = JSON.stringify(S);
        const stage = (rating, prestige, renew) => {
          S = migrate(JSON.parse(base)); S.round = 0; S.lead.hh = {}; const t2 = offMyTeam(S), me2 = mgrPerson(S), N = S.season, B = S.teams.find(x => x !== t2);
          S.teams.forEach(x => { x.prestige = 3; if (x.dev.tp && !x.dev.tp.me) x.dev.tp.skill = leadMul('tp', 20); });
          t2.prestige = 3; B.prestige = prestige; S.mgr.tpr.r = rating; tprSync(S); S.mgr.patLog.push({ s: N - 1, rank: 4, tg: 6, mv: 5, pat: 80 });
          const hs = me2.hist[me2.hist.length - 1]; hs.s = renew ? N : N - 2; if (renew) S.mgr.log.push({ s: N, k: 'renew', t: t2.id, len: 2 });
          return { t2, me2, N, B };
        };
        let x = stage(75, 9, false); const floor9 = hhTarget(S, x.B, x.N) === x.me2;
        x = stage(90, 9, false); const top = hhTarget(S, x.B, x.N) === x.me2;
        x = stage(40, 5, false); const mid = hhTarget(S, x.B, x.N) === x.me2;   /* their principal 20, floor 55: 40 is not enough */
        x = stage(70, 5, false); const mid2 = hhTarget(S, x.B, x.N) === x.me2;
        x = stage(70, 5, true); const H0 = HH.me; HH.me = 0; hhWinter(S); HH.me = H0;
        const ofr = S.mgr.hh; UI.screen = 'hub'; UI.mtab = 'hq'; render(); const html = document.getElementById('app').innerHTML;
        o.hh = { floor9: !floor9, top, mid: !mid, mid2, end: !!(ofr && ofr.end && ofr.fee === 0), card: /no buy-out/.test(html), news: S.news.some(n => /no buy-out/.test(n.sub || '')) };
        hhStay(S, false); o.hh.logged = S.mgr.tpr.offers.length === 1 && S.mgr.tpr.offers[0].k === 'stay';
        /* 6. 2.82: HQ has a strip in the winter (to the You tab), the You tab has the card, the contract, the record */
        UI.screen = 'hub'; UI.mtab = 'hq'; const r0 = S.round; S.round = 0; render();
        const sp = document.querySelector('.tpr-strip'), hq = { strip: !!sp, noCard: !document.querySelector('.you-hero'), num: sp && sp.querySelector('b').textContent === String(Math.round(S.mgr.tpr.r)) };
        S.round = 3; render(); hq.midSeason = !document.querySelector('.tpr-strip'); S.round = 0; render();
        document.querySelector('.tpr-strip').click(); const y = document.querySelector('.you');
        o.ui = Object.assign(hq, { tab: UI.mtab === 'you' && !!y, nav: MHQ.tabs[MHQ.tabs.length - 1][0] === 'you', num: y && y.querySelector('.you-rt .top b').textContent === String(Math.round(S.mgr.tpr.r)), parts: y && y.querySelectorAll('.you-parts span').length === 3, watch: y && y.querySelectorAll('.you-wh .row').length >= 1, offer: y && /turned down/.test(y.querySelector('.you-wh').textContent), con: y && !!y.querySelector('.you-con .you-bar i'), rec: y && !!y.querySelector('.you-rec'), over: document.documentElement.scrollWidth <= window.innerWidth + 1, inside: y && [].every.call(y.querySelectorAll('.card,.you-hero'), function (c) { return c.scrollWidth <= c.clientWidth + 1; }), pc: tag !== 'pc' || document.querySelectorAll('.pcx-cols .pcx-col').length === 3 });
        S.round = r0; UI.mtab = 'hq';
        const pk = storyPackText(); o.pack = { line: /Rating as principal \(2\.81\): \d+ = rookie 45 \+ driver legacy/.test(pk), season: /S\d+: P\d+ against a target of P\d+, car #/.test(pk), teams: /Bigger teams \(rating needed/.test(pk), head: /Headhunted S\d+: .* · stayed/.test(pk), contract: /Contract until S\d+: at its end/.test(pk) };
        return o;
      }, tag);
      const s = tag + ': ';
      if (tag === 'phone') {
        ck('legacy: a 14-time champion gets the full +20, a one-title driver +4.7, a principal with no driving record 0', r.leg.champ === 20 && Math.abs(r.leg.one - 4.7) < 0.01 && r.leg.none === 0, r.leg);
        ck('a season: +2 a place against the target, +1 a place against the car, +4 the title; gains slower near the top, losses in full', r.delta.s26 === 3.1 && r.delta.miss === -7 && r.delta.champ === 9 && r.delta.top === 3.5, r.delta);
        ck('the rating comes from the record alone (no dice on the name), and your principal\'s rating shows it', r.init.a === r.init.b && Math.abs(r.init.a - r.init.want) < 0.06 && r.init.skill, r.init);
        ck('your rating no longer changes your car or your drivers (the grid\'s average principal counts); an AI principal still does', r.neutral.same && r.neutral.inside && r.neutral.back && r.neutral.env && r.neutral.aiMoves, r.neutral);
        ck('the winter adds the season (place, target, car pace) once, with a TP RATING news item', Object.values(r.winter).every(Boolean), r.winter);
        ck('headhunting reads the rating, with a floor by prestige (a top team needs about 83+); a smaller big team takes less', r.hh.floor9 && r.hh.top && r.hh.mid && r.hh.mid2, r.hh);
        ck('the winter the contract ends: the call is sure, no buy-out, the card and the news say so; the answer is kept', r.hh.end && r.hh.card && r.hh.news && r.hh.logged, r.hh);
        ck('the story pack has the rating, each season, the bigger teams, the contract and the offers', Object.values(r.pack).every(Boolean), r.pack);
      }
      ck(s + 'HQ: a strip to the You tab in the winter only; the You tab: the rating, where it came from, the bigger teams, the offers, the contract, the record, no sideways scroll', Object.values(r.ui).every(Boolean), r.ui);
    }
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 700))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
