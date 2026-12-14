/* 2.16.4-2.16.5: the qualifying tower rows with a badge keep the driver code on one line; the pit wall tyre cards fit their buttons on a phone (sets left on their own line), and the story pack shows directors and principals on the team screen's scale. */
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    for (const w of [360, 412]) {
      const pg = await browser.newPage({ viewport: { width: w, height: 900 } }); pg.on('pageerror', e => errors.push(e.message));
      await pg.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href); await pg.waitForTimeout(400);
      const r = await pg.evaluate(() => {
        seedRnd(3); S = newProCareer('Pc', 'pace', 7, 'f1'); S.settings.mini = false; const ci = S.cal[0], R = makeRace2(S, ci, qualiGrid2(S, ci), {});
        R.p = R.p || R.cars.find(f => f.isP); R.p.lap = 6; RUN = { R }; UI.pitDraft = { run: RUN, comp: 'H' };
        const host = document.createElement('div'); host.className = 'rx'; host.innerHTML = '<div id="rxpit"></div>'; document.body.appendChild(host); document.getElementById('rxpit').innerHTML = racePitSheet(R);
        const bs = [...document.querySelectorAll('.rx-pit-tyres .btn')], bx = bs.map(x => x.getBoundingClientRect());
        const out = bs.map((x, i) => [...x.querySelectorAll('*')].filter(c => { const q = c.getBoundingClientRect(); return q.width && (q.left < bx[i].left - 1 || q.right > bx[i].right + 1); }).length);
        const lap = bx.slice(1).some((q, i) => q.left < bx[i].right - 0.5);
        return { out, lap, n: bs.length, left: bs.slice(0, 3).map(x => (x.querySelector('.rx-pit-left') || {}).textContent || '') };
      });
      ck(w + 'px: every tyre card keeps its icon, name and text inside the button', r.n === 5 && r.out.every(x => x === 0) && !r.lap, r);
      ck(w + 'px: the sets left are on their own line', r.left.every(x => /new/.test(x)), r.left);
      const q = await pg.evaluate(() => {
        const rows = [0, 1, 2].map(i => { const d = S.drivers[i]; return '<div class="qv-row" style="--tc:#888"><span class="qv-pos">' + (i + 9) + '</span><i></i><span class="qv-name"><b>' + qvCode(d) + '</b><span>' + esc(lastName(d)) + '</span><em>' + qlEvName('abort') + '</em></span><span class="qv-time">2:02.200</span><span class="qv-delta">+0.752</span></div>'; }).join('');
        const h = document.createElement('section'); h.className = 'qv-tower'; h.innerHTML = '<div class="qv-rows">' + rows + '</div>'; document.body.appendChild(h);
        const out = [...h.querySelectorAll('.qv-row')].map(x => ({ row: Math.round(x.getBoundingClientRect().height), code: Math.round(x.querySelector('b').getBoundingClientRect().height) })); h.remove(); return out;
      });
      ck(w + 'px: a qualifying row with a "Lap aborted" badge keeps the driver code on one line', q.every(x => x.code <= 22 && x.row <= 40), q);
      if (w === 360) {
        const s = await pg.evaluate(() => {
          const field = D => { S.teams.forEach(t => { t.car.aero = t.car.chassis = t.car.engine = 80; }); const t = S.teams[3]; t.car.aero = t.car.chassis = t.car.engine = 80 + D / 0.9; };
          S.round = seasonRounds(S); field(11); const pt = S.drivers[S.pi].team, rs = rdSpread; endSeason(S); rdSpread = () => 11; try { startNewSeason(S, pt, 1, null, {}); } finally { rdSpread = rs; }   /* 2.44.1: the rules are judged after the winter: keep the field spread there */
          const txt = rgPackText(S), t = S.teams.find(x => x.dev && x.dev.tdp), want = staffShow(regRatings(t).td);
          return { warn: rgWatch(S).state, ok: txt.indexOf(t.name + ': director ' + t.dev.tdp.name + ' ' + want + '/100') >= 0, want, raw: Math.round(regRatings(t).td), line: txt.split('\n').find(l => l.indexOf(t.name + ': director') >= 0) };
        });
        ck('story pack: director rating on the team screen scale', s.warn === 'warn' && s.ok && s.want !== s.raw, s);
      }
      await pg.close();
    }
  } catch (e) { errors.push(String(e && e.stack || e)); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d).slice(0, 600))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors)); await browser.close();
})();
