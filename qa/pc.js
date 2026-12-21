/* 2.74.0: the manager on a computer (src/pc170.js): two-column HQ tabs, wide lists, the Season tab, the race weekend side by side,
   the race with the whole tower. The phone layout stays as it was. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  const url = pathToFileURL(path.resolve(__dirname, '../index.html')).href;
  const setup = async (w, h) => {
    const pg = await browser.newPage({ viewport: { width: w, height: h } }); pg.on('pageerror', e => errors.push(e.message));
    await pg.goto(url); await pg.waitForFunction(() => STORE.ready);
    await pg.evaluate(() => { seedRnd(11); S = mgrNewCareer('QA Pc', 'eng'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]); for (let i = 0; i < 3; i++) mgrRace(S); try { closeModal(); } catch (e) { } UI.screen = 'hub'; render(); });
    return pg;
  };
  try {
    const pg = await setup(1440, 900);
    for (const [width, height] of [[1366, 768], [1024, 768], [768, 1024], [1440, 900]]) {
      await pg.setViewportSize({ width, height });
      await pg.waitForSelector('.team-home .hqx-hero');
      ck('HQ: race action on screen at ' + width, await pg.evaluate(() => {
        const area = document.querySelector('.team-home .pcx-main');
        const btn = area.querySelector('[data-act="mw-go0"]').getBoundingClientRect();
        return area.scrollWidth <= area.clientWidth + 1 && btn.left >= 0 && btn.right <= innerWidth && btn.bottom <= innerHeight;
      }));
    }
    const r = await pg.evaluate(() => {
      const o = {}, side = () => document.documentElement.scrollWidth <= window.innerWidth + 1, box = e => e.getBoundingClientRect();
      o.tabs = {};
      UI.mtab = 'hq'; render(); const ps = [...document.querySelectorAll('.pcx-hq>.pcx-p')];
      o.console = !!document.querySelector('.pcx .pcx-top .pcx-team') && ps.length === 6 && ps.every(p => p.getBoundingClientRect().bottom <= window.innerHeight + 1) && document.documentElement.scrollHeight <= window.innerHeight + 1 && side();
      o.consoleBtns = !!document.querySelector('.pcx-top .pcx-badge svg') && !!document.querySelector('.hqx-hero [data-act="mw-go0"]') && !!document.querySelector('.hqx-hero [data-act="mgr-race"]') && document.querySelectorAll('.pcx-rail [data-act="mhq-tab"]').length === MHQ.tabs.length && document.querySelectorAll('.pcx-dr .nm[data-act="pd-driver"]').length === 2;
      ['sea', 'car', 'drv', 'staff', 'fin'].forEach(t => { UI.mtab = t; render(); const cols = [...document.querySelectorAll('.pcx-main.cols .pcx-cols>.pcx-col')]; o.tabs[t] = cols.length >= 2 && cols.every(c => c.querySelector('.pcx-p')) && document.documentElement.scrollHeight <= window.innerHeight + 1 && side() && cols.every(c => box(c).bottom <= window.innerHeight + 1); });
      o.brand = !!document.querySelector('.pcx-top .pcx-team');
      /* light is the default, the moon button switches to dark and back, the choice stays on this computer */
      UI.mtab = 'hq'; render(); const lt0 = document.querySelector('.pcx').classList.contains('lt') && getComputedStyle(document.querySelector('.pcx-p')).backgroundColor === 'rgb(255, 255, 255)';
      A['pcx-theme'](); const dk = !document.querySelector('.pcx').classList.contains('lt') && getComputedStyle(document.querySelector('.pcx-p')).backgroundColor !== 'rgb(255, 255, 255)' && localStorage.getItem('g2g_pcx_theme') === 'dk';
      A['pcx-theme'](); o.theme = lt0 && dk && document.querySelector('.pcx').classList.contains('lt') && localStorage.getItem('g2g_pcx_theme') === 'lt' && !!document.querySelector('.pcx-top [data-act="pcx-theme"]');
      /* panels take their section's heading as a title bar; the market gets the wide column; each column keeps its scroll through a redraw */
      UI.mtab = 'staff'; render(); o.tdWide = !!document.querySelector('.pcx-p>.pcx-ph>.hqx-sec') && box(document.querySelector('.stf-mk')).width > box(document.querySelector('.stf-mk').closest('.pcx-col')).width * 0.85;
      UI.mtab = 'drv'; render(); const sc = document.querySelector('.sct').closest('.pcx-col'); o.sctWide = box(sc).width > 700 && sc !== document.querySelector('.tab7-drs').closest('.pcx-col');
      sc.scrollTop = 300; const y0 = sc.scrollTop; render(); o.keep = y0 > 0 && document.querySelector('.sct').closest('.pcx-col').scrollTop === y0;
      UI.mtab = 'sea'; render(); o.sea = !!document.querySelector('.pcx-cbar.hub-sections') && box(document.querySelector('.ux-sea')).width > 1000 && side();
      /* the race weekend */
      /* the race weekend: the console shell with the weekend's steps on the rail; drivers side by side, timing on the right, calls along the bottom */
      const stepOn = k => { const c = document.querySelector('.pcx-steps .st.on'); return !!c && c.textContent.indexOf(k) >= 0; };
      A['mw-go0'](); A['mw-fp'](); const dr = [...document.querySelectorAll('.mwv .mwv-dr')], qt = document.querySelector('.mwv .qv-tower'), ab = document.querySelector('.pcx-abar');
      o.wkShell = !!document.querySelector('.pcx.pcx-wkd .pcx-top [data-act="mw-sim"]') && document.querySelectorAll('.pcx-steps .st').length === 5 && stepOn('Practice') && !document.querySelector('.qv-banner') && !!qt && box(qt).left > box(dr[1]).right && !!ab && box(ab).top >= box(dr[0]).bottom && document.documentElement.scrollHeight <= window.innerHeight + 1;
      o.fp = dr.length === 2 && Math.abs(box(dr[0]).top - box(dr[1]).top) < 2 && box(dr[1]).left > box(dr[0]).right && side();
      A['mw-q0'](); const qp = [...document.querySelectorAll('.mwv .qv-plan')]; o.q = qp.length === 2 && Math.abs(box(qp[0]).top - box(qp[1]).top) < 2;
      A['mw-q'](); A['mw-q'](); A['mw-q'](); const qs = document.querySelector('.mwv .qv-start'), qg = document.querySelector('.mwv .qv-gridcard'); o.grid = !!qs && !!qg && box(qg).left > box(qs).right;
      A['mw-strat'](); const sg = [...document.querySelectorAll('.mwv .sg-wall')]; o.strat = sg.length === 2 && Math.abs(box(sg[0]).top - box(sg[1]).top) < 2;
      A['mw-go'](); if (UI.mwRaf) { cancelAnimationFrame(UI.mwRaf); UI.mwRaf = 0; } UI.mw.run.pause = true; for (let i = 0; i < 6; i++) mwTick(S, UI.mw); render();
      const map = document.querySelector('.mwr .rmapc'), tw = document.getElementById('mw-tower'), cards = document.querySelector('.mwx-bot'), sd = document.querySelector('.mwx-side');
      o.race = !!map && !!tw && !!cards && !!sd && box(tw).right <= box(map).left + 1 && box(sd).left >= box(map).right - 1 && box(cards).top >= box(map).bottom - 1 && box(cards).left >= box(map).left - 1 && side();
      o.tower = tw.querySelectorAll('.pcx-trw').length === UI.mw.R.cars.length && tw.querySelectorAll('.pcx-trw.me').length === 2 && !!tw.querySelector('.pcx-twh .fg') && tw.querySelectorAll('.pcx-trw .tz i').length === UI.mw.R.cars.length;
      /* the interval / leader switch changes the gaps and does not open the pit wall menu */
      const g2 = () => tw.querySelectorAll('.pcx-trw .gp')[2].textContent; const gi = g2(); tw.querySelector('[data-act="pcx-gap"][data-v="lead"]').click();
      const twl = document.getElementById('mw-tower'); o.gapMode = UI.pcxGap === 'lead' && twl.querySelectorAll('.pcx-trw .gp')[2].textContent !== gi && !UI.mw.sheet; twl.querySelector('[data-act="pcx-gap"][data-v="int"]').click();
      o.map = box(map).width > 700 && box(map).height > 250;
      /* a battle strip inside each driver panel: your car in the middle, the cars around it by the gap */
      const trs = [...document.querySelectorAll('.mwr-card .pcx-trs')], mid = [0, 1].map(i => document.getElementById('pcx-tc' + i + '-3'));
      o.trn = trs.length === 2 && mid.every(e => e && e.style.display !== 'none' && e.style.left === '50%' && e.querySelector('b.me') && e.querySelector('svg')) && [...document.querySelectorAll('.mwr-card .pcx-tc')].filter(e => e.style.display !== 'none').length > 2 && !!document.querySelector('#pcx-tri0 div') && trs.every(t => box(t).top >= box(cards).top - 1);
      A['mw-fin'](); const rs = document.querySelector('.mwv .mwv-res'), rt = document.querySelector('.mwv .qv-tower'); o.wkRes = stepOn('Result') && document.querySelectorAll('.pcx-steps .st.done').length === 4; o.res = !!rs && !!rt && box(rt).left > box(rs).right && Math.abs(box(rt).top - box(rs).top) < 2;
      return o;
    });
    Object.keys(r.tabs).forEach(k => ck('PC: ' + k + ' tab as console panels in columns, no page scroll', r.tabs[k], r.tabs));
    ck('PC: team name in the header', r.brand);
    ck('PC: HQ console, six panels, no page scroll', r.console);
    ck('PC: console status bar, rail and driver profiles', r.consoleBtns);
    ck('PC: console light by default, dark on the switch, remembered', r.theme);
    ck('PC: Director market fills its panel, heading as the title bar', r.tdWide);
    ck('PC: Scouting in the wide column', r.sctWide);
    ck('PC: a column keeps its scroll through a redraw', r.keep);
    ck('PC: Season tab, its menu across the top', r.sea);
    ck('PC weekend: console shell, steps on the rail, timing right, calls along the bottom', r.wkShell);
    ck('PC weekend: practice side by side', r.fp);
    ck('PC weekend: qualifying plans side by side', r.q);
    ck('PC weekend: start and grid side by side', r.grid);
    ck('PC weekend: strategy side by side', r.strat);
    ck('PC race: tower left, map in the middle, info right, drivers under the map', r.race);
    ck('PC race: a TV-style timing tower, every car, your two lit, tyres', r.tower);
    ck('PC race: interval / leader switch', r.gapMode);
    ck('PC race: a big map', r.map);
    ck('PC race: a battle strip inside each driver panel', r.trn);
    ck('PC weekend: result next to the classification', r.res);
    ck('PC weekend: the rail ticks off the sessions', r.wkRes);
    await pg.close();
    /* the phone keeps its layout */
    const ph = await setup(390, 844);
    const p = await ph.evaluate(() => {
      const o = {}; UI.mtab = 'hq'; render(); o.hq = getComputedStyle(document.querySelector('.hmain>.stack>:not(style)')).columnCount !== '2';
      A['mw-go0'](); o.fp = getComputedStyle(document.querySelector('.mwv')).display !== 'grid';
      A['mw-fp'](); A['mw-q0'](); A['mw-q'](); A['mw-q'](); A['mw-q'](); A['mw-strat'](); A['mw-go'](); if (UI.mwRaf) { cancelAnimationFrame(UI.mwRaf); UI.mwRaf = 0; } UI.mw.run.pause = true; mwTick(S, UI.mw); render();
      o.tower = document.querySelectorAll('#mw-tower .mwr-row').length <= 6 && getComputedStyle(document.querySelector('.mwr.rfull')).display !== 'grid';
      o.side = document.documentElement.scrollWidth <= window.innerWidth + 1;
      return o;
    });
    ck('Phone: single-column HQ', p.hq, p);
    ck('Phone: weekend unchanged', p.fp);
    ck('Phone: race strip unchanged', p.tower);
    ck('Phone: no sideways scroll', p.side);
  } catch (e) { errors.push(String(e)); }
  rows.forEach(x => console.log((x.p ? 'PASS ' : 'FAIL ') + x.n + (x.p ? '' : ' ' + JSON.stringify(x.d || '').slice(0, 500))));
  if (errors.length) console.log('ERRS ' + JSON.stringify(errors));
  console.log('RESULT ' + rows.filter(x => x.p).length + '/' + rows.length);
  await browser.close();
})();
