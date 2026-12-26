/* 2.46.0: offline play (sw.js), the update bar (version.json) and the shorter What's new (src/upd142.js). Serves the repo over http. */
const { chromium } = require('playwright');
const http = require('node:http'), fs = require('node:fs'), path = require('node:path');
const ROOT = path.resolve(__dirname, '..');
(async () => {
  let fake = null;
  const srv = http.createServer((q, s) => {
    const u = q.url.split('?')[0], f = u === '/' ? 'index.html' : u.slice(1);
    if (f === 'version.json' && fake) { s.writeHead(200, { 'content-type': 'application/json' }); return s.end(JSON.stringify({ ver: fake })); }
    if (!['index.html', 'sw.js', 'version.json', 'art3-core.js', 'art3-people.js', 'art3-scene.js'].includes(f)) { s.writeHead(404); return s.end(); }
    s.writeHead(200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : f.endsWith('.json') ? 'application/json' : 'text/html' }); fs.createReadStream(path.join(ROOT, f)).pipe(s);
  });
  await new Promise(r => srv.listen(0, r)); const URL0 = 'http://localhost:' + srv.address().port + '/';
  const browser = await chromium.launch(), errors = [], rows = [], ck = (n, p, d) => rows.push({ n, p: !!p, d });
  try {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } }); const pg = await ctx.newPage(); pg.on('pageerror', e => errors.push(e.message));
    const vj = JSON.parse(fs.readFileSync(path.join(ROOT, 'version.json'), 'utf8'));
    await pg.goto(URL0); await pg.waitForFunction(() => STORE.ready);
    const ver = await pg.evaluate(() => APEX.ver);
    ck('version.json matches the build', vj.ver === ver, { vj, ver });
    ck('version order', await pg.evaluate(() => updNewer('2.46.1', '2.46.0') && updNewer('2.50.0', '2.46.9') && updNewer('3.0.0', '2.99.99') && !updNewer('2.46.0', '2.46.0') && !updNewer('2.45.9', '2.46.0')));
    /* offline: the worker keeps the page */
    await pg.evaluate(() => navigator.serviceWorker.ready); await pg.reload(); await pg.waitForFunction(() => STORE.ready);
    const ctl = await pg.evaluate(() => !!navigator.serviceWorker.controller);
    await ctx.setOffline(true); let off = false;
    try { await pg.reload({ timeout: 20000 }); await pg.waitForFunction(() => typeof STORE !== 'undefined' && STORE.ready, null, { timeout: 20000 }); off = await pg.evaluate(() => typeof APEX === 'object'); } catch (e) { errors.push('offline: ' + e.message); }
    await ctx.setOffline(false);
    ck('plays offline after one visit', ctl && off, { ctl, off });
    /* offline: the pictures of the manager screens too (3.3.1), after one visit, on a phone and on a computer; an older saved file is replaced */
    for (const [w, h, el] of [[390, 844, '.ph'], [1280, 665, '.h3']]) {
      const c2 = await browser.newContext({ viewport: { width: w, height: h } }), p2 = await c2.newPage(); p2.on('pageerror', e => errors.push(e.message));
      const hub = () => p2.evaluate(async (q) => { DGO.on = false; seedRnd(7); S = mgrNewCareer('QA Offline', 'eng'); closeModal(); mgrTakeOpen(S, S.mgr.open[0]); UI.screen = 'hub'; UI.mtab = 'hq'; render();
        for (let i = 0; i < 200 && !P3.dead && !(P3.packs.core == 2 && P3.packs.people == 2 && !P3.busy && !P3.queue.length); i++) await new Promise(r => setTimeout(r, 50)); render(); return { look: !!document.querySelector(q), dead: P3.dead, core: P3.packs.core, people: P3.packs.people }; }, el);
      await p2.goto(URL0); await p2.waitForFunction(() => STORE.ready); await p2.evaluate(() => caches.open('gtg-art-v1').then(c => c.put(new URL('art3-core.js?v=old', location.href).href, new Response('old')))); const on = await hub();
      const kept = await p2.evaluate(async () => { await navigator.serviceWorker.ready; for (let i = 0; i < 100; i++) { const k = (await (await caches.open('gtg-art-v1')).keys()).map(x => x.url); if (k.length === 2 && !k.some(x => /v=old/.test(x))) return true; await new Promise(r => setTimeout(r, 50)); } return false; });
      await c2.setOffline(true); let o = null; try { await p2.goto(URL0, { timeout: 20000 }); await p2.waitForFunction(() => typeof STORE !== 'undefined' && STORE.ready, null, { timeout: 20000 }); o = await hub(); } catch (e) { errors.push('offline art: ' + e.message); }
      ck(w + ' wide: the new manager screens work offline after one visit', on.look && kept && o && o.look && !o.dead && o.core === 2 && o.people === 2, { on, kept, o }); await c2.close();
    }
    /* the update bar */
    await pg.evaluate(() => { const b = document.getElementById('updbar'); if (b) b.remove(); UPD.later = null; });
    fake = ver; const same = await pg.evaluate(() => updCheck(true).then(v => [v, !!document.getElementById('updbar')]));
    fake = '9.9.9'; const nw = await pg.evaluate(() => updCheck(true).then(v => [v, !!document.getElementById('updbar'), (document.getElementById('updbar') || {}).textContent || '']));
    ck('a newer version shows the bar, the same one does not', same[0] === null && !same[1] && nw[0] === '9.9.9' && nw[1] && /9\.9\.9/.test(nw[2]), { same, nw });
    await pg.click('[data-upd="later"]'); const later = await pg.evaluate(() => updCheck(true).then(() => !!document.getElementById('updbar')));
    ck('Later hides it for this visit', !later);
    await pg.evaluate(() => { UPD.later = null; return updCheck(true); });
    await Promise.all([pg.waitForNavigation({ timeout: 15000 }), pg.click('[data-upd="go"]')]); await pg.waitForFunction(() => STORE.ready);
    ck('Update reloads the page', await pg.evaluate(() => typeof APEX === 'object'));
    fake = null;
    /* What's new */
    await pg.evaluate(() => { const b = document.getElementById('updbar'); if (b) b.remove(); A.chlog(); });
    const ch = await pg.evaluate(() => { const m = document.querySelector('.mbox'); const top = m.querySelectorAll(':scope > .stack > div:not(.chhead)').length, old = m.querySelector('details.chold');
      m.scrollTop = m.scrollHeight; const x = m.querySelector('.chx').getBoundingClientRect(), mb = m.getBoundingClientRect();
      return { open: UPD.open, top, old: !!old, oldN: old ? old.querySelectorAll('.stack > div').length : 0, n: CHANGELOG.length, h: m.scrollHeight, xIn: x.top >= mb.top - 1 && x.bottom <= mb.bottom + 1 }; });
    ck('What\'s new: newest 3 open, the rest folded', ch.top === ch.open && ch.old && ch.oldN === ch.n - ch.open, ch);
    ck('What\'s new: Close stays in view at the top', ch.xIn, ch);
    await pg.waitForTimeout(800); await pg.click('.chx'); ck('the top Close closes it', await pg.evaluate(() => !document.querySelector('.mbox')));
  } catch (e) { errors.push(e.message); }
  finally { await browser.close(); srv.close(); }
  rows.forEach(r => console.log((r.p ? 'PASS ' : 'FAIL ') + r.n + (r.p ? '' : ' ' + JSON.stringify(r.d))));
  console.log('RESULT ' + rows.filter(r => r.p).length + '/' + rows.length); console.log('ERRS ' + JSON.stringify(errors));
})();
