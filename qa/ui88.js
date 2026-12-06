/* UI audit phase 5 (2.10.8): strategy plans fold, plan bar, tip placement, engine wording, settings danger zone */
const { chromium } = require('playwright');
const { assert, chooseStyle, clickUI } = require('./flow');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [];
  const ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    for (const W of [390, 1280]) {
      const pg = await browser.newPage({ viewport: { width: W, height: 844 } });
      pg.on('pageerror', e => errors.push(e.message));
      await pg.clock.install();
      await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.clock.runFor(600);
      await pg.evaluate(() => { seedRnd(88); A.new(); A['career-mode']({ v: 'classic' }); A['new-go'](); });
      await chooseStyle(pg, true);
      await pg.evaluate(() => { S.settings.mini = false; S.settings.tips = true; S.tips = {}; save(); });
      /* settings */
      const st = await pg.evaluate(() => {
        UI.screen = 'hub'; UI.tab = 'settings'; render();
        const out = { cards: [...document.querySelectorAll('.settings-page .card h3')].map(h => h.textContent) };
        out.dangerHasBoth = !!document.querySelector('.u88-danger [data-act=u88-retire]') && !!document.querySelector('.u88-danger [data-act=wipe]');
        out.saveHas = !!document.querySelector('.u88-save [data-act=export]') && !!document.querySelector('.u88-save [data-act=import]');
        out.noRetireOneTap = !document.querySelector('.settings-page [data-act=retire]');
        A['u88-retire'](); out.ask = !!document.querySelector('.u88-danger [data-act=retire]') && !S.playerRetired && UI.screen === 'hub';
        A['u88-cancel'](); out.cancel = !document.querySelector('.u88-danger [data-act=retire]');
        A['wipe'](); out.wipeAsk = !!document.querySelector('.u88-danger [data-act=wipe-go]'); A['u88-cancel']();
        out.hscroll = document.documentElement.scrollWidth > innerWidth + 1;
        return out;
      });
      ck(W + ' settings: Game, Save file, Danger zone cards', ['Save file', 'Danger zone'].every(x => st.cards.includes(x)), st.cards);
      ck(W + ' settings: save buttons in Save file', st.saveHas);
      ck(W + ' settings: retire and delete in the danger zone', st.dangerHasBoth);
      ck(W + ' settings: retire is never one tap', st.noRetireOneTap && st.ask && st.cancel, st);
      ck(W + ' settings: delete still asks', st.wipeAsk);
      ck(W + ' settings: no horizontal scroll', !st.hscroll);
      /* weekend */
      await pg.evaluate(() => { UI.tab = 'utama'; render(); });
      await clickUI(pg, '[data-act=wk-start]', true); await pg.clock.runFor(300);
      const tip = await pg.evaluate(() => { const t = document.querySelector('.tipc'), top = document.querySelector('.app > .top'); return { has: !!t, after: !!(t && top && (top.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_FOLLOWING)) }; });
      ck(W + ' tip comes after the weekend header', tip.has && tip.after, tip);
      const why = await pg.evaluate(() => typeof puOn === 'function' && puOn(S) && puPoolText(S, S.drivers[S.pi]));
      ck(W + ' engine text never says worn', why === false || !/worn/.test(why), why);
      for (let i = 0; i < 10 && !await pg.locator('[data-act=q-next]').count(); i++) await clickUI(pg, await pg.locator('[data-act=q-fin]').count() ? '[data-act=q-fin]' : '[data-act=q-play]', true);
      await pg.evaluate(() => A['q-next']({})); await pg.clock.runFor(300);
      const sg = await pg.evaluate(() => {
        const o = { n: UI.wk.opts ? UI.wk.opts.length : 0, shown: document.querySelectorAll('.sg-plans > .sg-plan[data-act=s-plan]').length, more: !!document.querySelector('[data-act=u88-plans]') };
        o.bar = document.querySelector('.sg-go-sum b') && document.querySelector('.sg-go-sum b').textContent; o.small = document.querySelector('.sg-go-sum small') && document.querySelector('.sg-go-sum small').textContent; o.pit = document.querySelector('.sg-go-sum .u88-pit') && document.querySelector('.sg-go-sum .u88-pit').textContent; const pe = document.querySelector('.sg-go-sum .u88-pit'); o.pitFits = !pe || pe.scrollWidth <= pe.clientWidth + 1;
        o.tipFold = !!document.querySelector('.tipc.u88-fold');
        A['s-plan']({ v: String(o.n - 1) }); o.selShown = !!document.querySelector('.sg-plans > .sg-plan.on');
        A['u88-plans'](); o.all = document.querySelectorAll('.sg-plans > .sg-plan[data-act=s-plan]').length;
        o.hscroll = document.documentElement.scrollWidth > innerWidth + 1;
        return o;
      });
      ck(W + ' strategy: at most 3 plans plus the chosen one at first', sg.n <= 3 || (sg.shown <= 4 && sg.more), sg);
      ck(W + ' strategy: show more brings back every plan', sg.all === sg.n, sg);
      ck(W + ' strategy: a plan picked from the hidden ones stays visible', sg.selShown, sg);
      ck(W + ' strategy: plan bar shows tyres only, pit laps on the small line', sg.bar && !/pit|·/.test(sg.bar) && /Your plan/.test(sg.small) && /pit|no stop/.test(sg.pit) && sg.pitFits, sg);
      ck(W + ' strategy: the long tip folds', sg.tipFold, sg);
      ck(W + ' strategy: no horizontal scroll', !sg.hscroll);
      await pg.close();
    }
    for (const r of rows) console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d)));
    assert.deepEqual(rows.filter(r => !r.p).map(r => r.n), []);
    console.log('ERRS', errors); assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
