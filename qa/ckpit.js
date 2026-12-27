/* 3.7.0: the cockpit mini games and the race rule: what the picture shows is what the race does. Usage: node qa/ckpit.js [rule|play] */
const { chromium } = require('playwright'), path = require('path'), url = require('url').pathToFileURL(path.resolve(__dirname, '../index.html')).href;
const part = process.argv[2] || 'all', out = [], errs = [], ok = (n, c, x) => out.push([n, !!c, x]);
const SETUP = `(() => { A['new-go'](); S.settings.mini = true; S.settings.ask = true; delete S.settings.ckp; UI.screen = 'hub'; render();
  window.mk = (ci, at, seed) => { const G = S.drivers.map((d, i) => i).filter(i => S.drivers[i].team >= 0 && S.drivers[i].team < S.teams.length && !S.drivers[i].out && i !== S.pi).slice(0, 19); G.splice(at - 1, 0, S.pi);
    const R = makeRace2(S, ci, G, {}); R.p = R.cars.find(f => f.di === S.pi); UI.wk = { R, ci, c: R.c, mg: { pn: [], bq: [] }, step: 'race' }; RUN = { R, wait: false, pause: true, radio: [], pitToken: 0, mgCd: 0 }; return R; }; })()`;
(async () => {
  const b = await chromium.launch();
  const open = async (w, h) => { const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true }), p = await c.newPage(); p.on('pageerror', e => errs.push(e.stack.split('\n').slice(0, 3).join('|'))); await p.goto(url); await p.waitForFunction(() => typeof STORE !== 'undefined' && STORE.ready); await p.evaluate(SETUP); return p; };
  if (part !== 'play') {
    const p = await open(390, 844);
    const r = await p.evaluate(() => {
      const res = { atkW: 0, atkL: 0, defW: 0, defL: 0, bad: [], max: 0, seen: 0, races: 0, start: 0, back: 0 }; resume = () => {}; let win = true, cur = null;
      CKP.play = (o, cb) => { const R = RUN.R, p = R.p, P = posOf(R, p), duel = o.foe && UI.mgFoe && (o.mode === 'fight' || o.mode === 'brake' || o.mode === 'hairpin' || (o.mode === 'traction' && !o.grip));
        if (o.pos !== P) res.bad.push('shown P' + o.pos + ' race P' + P);
        if (!duel) return cb({ mode: o.mode, q: .6, mod: 1 });
        const f = UI.mgFoe, atk = f.s > p.s; res.seen++; cur = { f, atk, win, P }; cb({ mode: o.mode, q: win ? .6 : .2, win, wide: false }); };
      for (let n = 0; n < 36; n++) { const R = mk(n % 10, 4 + n % 12, n), p = R.p; res.races++; applyStart(.25, false, .5); let watch = [];
        for (let i = 0; i < 4000 && !p.fin && !p.dnf; i++) { tick2(R); if (p.fin || p.dnf) break; win = (i + n) % 2 === 0; cur = null; const P0 = posOf(R, p); RUN.wait = false; miniCheck(R, p);
          if (cur) { const P1 = posOf(R, p), want = cur.atk ? (cur.win ? P0 - 1 : P0) : cur.win ? P0 : P0 + 1; res[(cur.atk ? 'atk' : 'def') + (cur.win ? 'W' : 'L')]++;
            if (P1 !== want) res.bad.push([cur.atk ? 'attack' : 'defend', cur.win ? 'won' : 'lost', 'P' + P0 + ' to P' + P1].join(' '));
            const me1st = cur.win; watch.push({ a: me1st ? p : cur.f, b: me1st ? cur.f : p, until: me1st ? cur.f.s + .55 : p.s + .04 }); }
          watch = watch.filter(w => { if (w.b.s > w.until || w.a.hold > 0 || w.a.dnf || w.b.dnf || R.sc || w.a.lastPit === w.a.lap || w.a.pitReq || w.b.pitReq) return false; if (w.b.s > w.a.s) { res.back++; return false; } return true; }); }
        res.max = Math.max(res.max, (RUN.duel || {}).atk || 0, (RUN.duel || {}).def || 0, (RUN.duel || {}).solo || 0, (RUN.duel || {}).wet || 0); }
      for (const at of [1, 2, 6, 19, 20]) for (const d of [2, 1, 0, -1]) { const want = clamp(at - d, 1, 20), R = mk(4, at, 5); CK.start = { was: at, to: want }; applyStart(.25, false, .5); const P = posOf(R, R.p); if (P !== want) res.bad.push('start P' + at + ' shown P' + want + ' race P' + P); else res.start++; }
      return res; });
    ok('a duel won is the place, a duel lost is not (' + r.atkW + '/' + r.atkL + ' attacks, ' + r.defW + '/' + r.defL + ' defences)', !r.bad.length && r.atkW > 5 && r.atkL > 5 && r.defW > 2 && r.defL > 2, r.bad.slice(0, 5));
    ok('nobody undoes it at the next corner', r.back === 0, r.back); ok('at most three of a kind in a race', r.max <= 3, r.max); ok('duels are offered only sometimes', r.seen / r.races > .5 && r.seen / r.races < 5, (r.seen / r.races).toFixed(1)); ok('the start puts you where it showed you', r.start === 20, r.start);
    await p.close();
  }
  if (part !== 'rule') {
    /* every game by touch, on the small phone: it opens, it can be won, and the mark comes back */
    const ctx = "R=mk(4,6,1);R.p.lap=5;window.DONE=null;window.cb=(...a)=>{DONE=a};resume=()=>{DONE=[RUN.R.p.rsb]};";
    const G = [
      ['lights', "mgIntro('start-lampu',()=>startGame(cb))", 'after(215)', d => d[0] < .32 && !d[1]],
      ['clutch', "mgIntro('start-klac',()=>clutchStart(cb))", "let on=0;const f=()=>{const r=CKP.r;if(!r||r.st!=='grid')return;if(!on&&r.rev<.65){pd('thr');on=1}else if(on&&r.rev>.69){pu('thr');on=0}setTimeout(f,8)};f();after(215)", d => d[0] < .4 && d[2] > 0],
      ['brake', "UI.mgCtx={k:'atk',foe:nearAhead(R,R.p),g:.4,zone:'turn 1'};mgIntro('brek',()=>brakeGame('','',85,cb))", null, d => d[1] === false],
      ['hairpin', "UI.mgCtx={k:'atk',foe:nearAhead(R,R.p),g:.4,zone:'hairpin'};mgIntro('timing',()=>timingGame('','',.12,1,cb))", null, d => d[1] === false],
      ['read', "UI.mgCtx={k:'atk',foe:nearAhead(R,R.p),g:.4,zone:'chicane'};mgIntro('baca-atk',()=>readGame('','atk',85,cb))", "const f=()=>{const r=CKP.r;if(!r||r.end)return;if(r.ph==='live'&&r.side&&!r.k_){r.k_=1;setTimeout(()=>pd(r.side>0?'lf':'rg'),180)}else if(r.ph!=='live')r.k_=0;setTimeout(f,8)};f()", d => d[1] === true],
      ['mirror', "UI.mgCtx={k:'def',foe:behindOf(R,R.p),g:.4,zone:'hairpin'};mgIntro('baca-def',()=>readGame('','def',85,cb))", "const f=()=>{const r=CKP.r;if(!r||r.end)return;if(r.ph==='live'&&r.side&&!r.k_){r.k_=1;setTimeout(()=>pd(r.side>0?'rg':'lf'),180)}else if(r.ph!=='live')r.k_=0;setTimeout(f,8)};f()", d => d[1] === true],
      ['traction', "UI.mgCtx={k:'def',foe:behindOf(R,R.p),g:.4,zone:'hairpin'};mgIntro('traksi',()=>tractionGame('','',2.4,cb))", "let on=0;const f=()=>{const r=CKP.r;if(!r||r.end)return;const w=r.x<r.b0;if(w&&!on){pd('brk');on=1}else if(!w&&on){pu('brk');on=0}setTimeout(f,8)};f()", d => d[1] === true],
      ['apex', "UI.mgCtx={k:'solo',zone:'hairpin'};mgIntro('apex',()=>apexGame('','',85,cb))", null, d => d[0] <= .5],
      ['chicane', "UI.mgCtx={k:'solo',zone:'chicane'};mgIntro('chicane',()=>chicaneGame(cb))", "const f=()=>{const r=CKP.r;if(!r||r.end)return;if(r.st==='cor'&&r.i<4&&r.sq)pd(r.sq[r.i]>0?'rg':'lf');setTimeout(f,220)};f()", d => d[0] > .6],
      ['hot', "mgIntro('quali',()=>qualiGame(cb))", null, d => d[0] > .5 && d[1] < .3],
      ['lane', "UI.mgCtx={k:'lane',foe:R.cars[18]};mgIntro('lane',()=>laneGame(cb))", null, d => d[0] < .35],
      ['wheels', "UI.mgCtx={k:'pit',comp:'H'};mgIntro('pit-roda',()=>pitGame(cb))", "const f=()=>{const r=CKP.r;if(!r||r.end)return;if(r.st==='cor'&&r.i>=0&&r.i<4)dispatchEvent(new KeyboardEvent('keydown',{key:'qwas'[r.o[r.i]],bubbles:true}));setTimeout(f,260)};f()", d => d[0] > 1.5 && d[0] < 4 && d[1] > .3],
      ['gun', "UI.mgCtx={k:'pit',comp:'S'};mgIntro('pit-tork',()=>pitTorque(cb))", "const f=()=>{const r=CKP.r;if(!r||r.end)return;if(r.st==='cor'&&r.i>=0&&r.i<4){if(!r.held)pd('brk');else if(r.nv>=r.z0+.03)pu('brk')}setTimeout(f,6)};f()", d => d[0] > 1.5 && d[0] < 5 && d[1] > .1]   /* a slow machine lets go late: the mark falls, the game still works */,
      ['release', "UI.mgCtx={k:'pit',comp:'M'};mgIntro('pit-lollipop',()=>pitRelease(cb))", null, d => d[0] > 1.5],
      ['release, a car coming', "window._mr=Math.random;Math.random=()=>.3;UI.mgCtx={k:'pit',comp:'M'};mgIntro('pit-lollipop',()=>pitRelease(cb))", "Math.random=window._mr;window._tr=0;const f=()=>{const r=CKP.r;if(!r||r.end)return;if(r.tr)window._tr=1;setTimeout(f,20)};f()", d => d[0] > 1.5],
      ['restart', "UI.mgCtx={k:'restart'};mgIntro('restart',()=>restartGo(R,R.p))", "const f=()=>{const r=CKP.r;if(!r||r.end)return;if(r.out){setTimeout(()=>pd('brk'),200);return}setTimeout(f,4)};f()", d => d[0] > 0],
      ['grip', "R.wet=.6;R.p.comp='I';UI.mgCtx={k:'grip',zone:'hairpin'};mgIntro('grip',()=>wetGo(R,R.p))", null, d => !!d]];
    const job = async list => { const p = await open(360, 640); await p.evaluate(() => { const ev = (t, id) => CKP.root.getElementById(id).dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, composed: true, pointerId: 7 })); window.pd = i => ev('pointerdown', i); window.pu = i => ev('pointerup', i); window.after = ms => { const f = () => { const r = CKP.r; if (!r) return; if (r.out) setTimeout(() => pd('brk'), ms - (performance.now() - r.out)); else setTimeout(f, 2); }; f(); }; });
      for (const [n, c, play, good] of list) { let x = null; try { await p.evaluate(c => (0, eval)(c), ctx + c); await p.waitForFunction(() => CKP.up, null, { timeout: 9000 }); await p.waitForTimeout(500); const fit = await p.evaluate(() => { const q = CKP.root, i = q.getElementById('intro').getBoundingClientRect(), g = q.getElementById('go').getBoundingClientRect(); return i.top > 60 && g.bottom <= innerHeight && g.width > 90 && !!q.getElementById('it').textContent; });
          await p.evaluate(() => CKP.root.getElementById('go').click()); if (play) await p.evaluate(play); await p.waitForFunction(() => CKP.r && CKP.r.end, null, { timeout: 25000 }); await p.waitForTimeout(450);
          const rf = await p.evaluate(() => { const g = CKP.root.getElementById('okb').getBoundingClientRect(), t = CKP.root.getElementById('res').innerText; return g.bottom <= innerHeight && g.height >= 40 && !/undefined|NaN|null/.test(t); }); await p.evaluate(() => CKP.root.getElementById('okb').click()); await p.waitForFunction(() => DONE, null, { timeout: 3000 }); x = await p.evaluate(() => DONE);
          ok(n + ': opens, plays, gives its mark', fit && rf && good(x) && await p.evaluate(() => !CKP.open), [fit, rf, x]); } catch (e) { ok(n + ': opens, plays, gives its mark', false, [e.message.slice(0, 90), x]); await p.evaluate(() => CKP.shut()); } }
      return p; };
    /* the keyboard alone, on a computer: Practice by mouse, then Space for everything; the page behind must not hear it */
    const keys = async () => { const c = await b.newContext({ viewport: { width: 1366, height: 768 } }), p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto(url); await p.waitForFunction(() => STORE.ready); await p.evaluate(SETUP);
      await p.evaluate(c => (0, eval)(c), ctx + G[2][1]); await p.evaluate(() => { window.HEARD = 0; addEventListener('keydown', () => HEARD++); }); await p.waitForFunction(() => CKP.up); await p.waitForTimeout(300); await p.evaluate(() => CKP.root.getElementById('prac').click()); await p.waitForTimeout(500); await p.keyboard.press('Space'); await p.waitForFunction(() => CKP.r.end, null, { timeout: 20000 }); const pr = await p.evaluate(() => [CKP.G.practice, DONE]);
      await p.waitForTimeout(900); await p.keyboard.press('Space'); await p.waitForFunction(() => CKP.r && !CKP.r.end && !CKP.G.practice); await p.waitForTimeout(500); await p.keyboard.press('Space'); await p.waitForFunction(() => CKP.r.end, null, { timeout: 20000 }); await p.waitForTimeout(900); await p.keyboard.press('Space'); await p.waitForFunction(() => DONE, null, { timeout: 3000 }).catch(() => {});
      const e = await p.evaluate(() => [DONE, CKP.open, HEARD]); ok('by keyboard: practice does not count, then for real', pr[0] === 1 && pr[1] === null && e[0] && e[0][1] === false && !e[1] && e[2] === 0, [pr, e]); };
    const [p] = await Promise.all([job(G.slice(0, 8)), job(G.slice(8))]); await keys();
    await p.evaluate(() => { S.settings.ckp = false; UI.mgCtx = { k: 'quali' }; mgIntro('quali', () => qualiGame(() => {})); });
    ok('switched off: the older mini games', await p.evaluate(() => !CKP.open && !!document.querySelector('#modal') && document.querySelector('#modal').textContent.length > 20));
  }
  await b.close(); for (const [n, c, x] of out) console.log((c ? 'ok   ' : 'BAD  ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (errs.length) console.log('ERRORS ' + errs.length, errs.slice(0, 3));
  console.log('RESULT ' + out.filter(x => x[1]).length + '/' + out.length); process.exit(out.every(x => x[1]) && !errs.length ? 0 : 1);
})();
