/* ===== 2.79.2: the pit wall weekend is recorded for the story pack, and a bigger part is worth its hours =====
   1. Race log. The race weekend you run from the pit wall (mwk125: practice, Q1-Q3, the race) ended in pwFinish, which
      called finishRace only. The story pack then had the classification and nothing else: "Qualifying: times not
      recorded", "Race log: not recorded", no tyres or stops. pwFinish now hands the full race to storyRecord, the same
      record the Race button gets (svw162): the Q1/Q2/Q3 times from the weekend's own qualifying, the grid, tyres and
      stops, the race log, held-up battles, the radio.
      Player: "dalam story pack, ada tak race log?" (S26: not one round recorded).
   2. Package cap. devCap (atr56) squeezes any in-season package above +8 towards +14, whatever its size. A floor
      (2.0 units of design work) came out at +11.9 against a rear wing's +11.0 (1.0 unit): twice the hours for +0.9.
      The knee and the ceiling now scale with the package's size over a standard package, for every team, the AI
      included. A capped gain is then in proportion to the work: every part gives about the same per hour (floor,
      wings, suspension within a few %), so the choice is when it arrives, what it costs and how it can go wrong.
      Season sims (seeds 11/23/37): all big parts against all small parts now win one seed each way and draw one;
      the AI field's average gain moves by +0.1 to +0.8. Winter packages unchanged.
      Player: "aku nak yang tu sebab dia bagi gain paling besar".
   3. Focus and Rush in your design office. With R&D 3 nothing fails: the risk is taken off the gain instead, and with
      the cap eating the bigger size, Aggressive cost more and gave less than Balanced (rear wing: +9.7 against +11.0),
      while Safe gave more and cost less (+11.7). A rushed floor cost more than a full one for +9.9, less than a rear
      wing that takes fewer hours. Now the focus works on the finished part, after the cap: Safe x0.9 and exactly that, Balanced
      x1 with a small spread, Aggressive x1.15 on average with a wide spread (about 1 in 4 lands below Balanced). The
      build cost still follows the focus (x0.85 / x1 / x1.2). Rush loses only what the missing hours give (no extra
      risk) and each point of gain costs 25% more to build: time bought with money. Without R&D 3 the failure roll stays, with the
      focus's odds. Each part tile shows the gain and the build cost for both cars at the focus and rush you have set.
      The AI's packages are not changed by this part.
      Player: "aku taknak ada lopong lopong macamni".
   4. The car pace ladder (the driver career's grid card: every team's pace with the gap, the moves since round 1, and
      the Aero / Engine / Chassis / Reliability tabs) now sits on the manager's Car tab, above "Where you stand",
      with your team marked. Player: "aku nak cari perbandingan carpace yang jelas, macam kat driver career". ===== */
var SLG = { on: true, cap: true, fx: true, ladder: true, lo: 0.55, hi: 1.75, focus: { safe: { m: 0.9, sd: 0 }, bal: { m: 1, sd: 0.08 }, agg: { m: 1.15, sd: 0.25 } } };
var slgCtx = null;   /* set while your design office turns a design into a part (prtFinish) or estimates one */
(function () {
  /* --- 1. the weekend's qualifying, kept on the weekend until the race is over --- */
  if (typeof mwQRun === 'function') {
    var q0 = mwQRun;
    mwQRun = function (S, M) {
      var out = q0.apply(this, arguments);
      try { if (M && M.qn >= 3 && !M.slgQ && typeof P2 !== 'undefined') M.slgQ = { qr: P2._qres ? P2._qres.slice() : null, q: P2._qrows ? P2._qrows.slice() : null }; } catch (e) { }
      return out;
    };
  }
  if (typeof pwFinish === 'function') {
    var f0 = pwFinish;
    pwFinish = function (S, R) {
      var last0 = S && S.rr ? S.rr[S.rr.length - 1] : null, out = f0.apply(this, arguments);
      try {
        if (SLG.on && R && R.cls && S.rr && S.rr.length && S.rr[S.rr.length - 1] !== last0 && typeof storyRecord === 'function' && typeof oldShape === 'function') {
          var fl = null; R.cars.forEach(function (f) { if (!f.dnf && f.best < 900 && (!fl || f.best < fl.best)) fl = f; });
          if (fl) R.fl = { di: fl.di, t: fl.best };
          var M = typeof UI !== 'undefined' && UI.mw && UI.mw.R === R ? UI.mw : null, sq = M && M.slgQ;
          storyRecord(S, { R: R, old: oldShape(R), qr: sq ? sq.qr : null, q: sq ? sq.q : null });
        }
      } catch (e) { }
      return out;
    };
  }
  /* --- 2. the cap follows the size of the package --- */
  if (typeof devPackage === 'function' && typeof devCap === 'function') {
    var sizeF = 1, dp0 = devPackage, dc0 = devCap;
    devPackage = function (S, t, size, ranks, tops, log, opt) {
      var cx = slgCtx, fo = null, fx = null;
      if (cx && SLG.fx && opt && !opt.winter && cx.des) {   /* your design office: the focus acts on the finished part (3) */
        fo = PRT.focus[cx.des.f] || PRT.focus.bal; fx = SLG.focus[cx.des.f] || SLG.focus.bal;
        var det = typeof rd3Now === 'function' && rd3Now(S);
        size = size / (fo.sz || 1);
        opt = Object.assign({}, opt, { fm: (det ? 1 : fo.fm) * (opt.big ? PRT.bigFm : 1) });
      }
      var was = sizeF, wc = slgCtx; sizeF = opt && !opt.winter && SLG.cap ? Math.max(0.2, (size || 0) / DEV.pkg) : 1; slgCtx = null;
      var res;
      try { res = dp0.call(this, S, t, size, ranks, tops, log, opt); } finally { sizeF = was; slgCtx = wc; }
      if (fx && res && res.g > 0) res.g *= cx.est ? fx.m : clamp(fx.m + (fx.sd ? gauss() * fx.sd : 0), fx.sd ? SLG.lo : fx.m, fx.sd ? SLG.hi : fx.m);
      return res;
    };
    devCap = function (S, g, winter) {
      if (winter || sizeF === 1 || !atrOn(S)) return dc0.apply(this, arguments);
      var k = DEVCAP.knee * sizeF, c = DEVCAP.cap * sizeF;
      return g <= k ? g : k + (c - k) * Math.tanh((g - k) / (c - k));
    };
  }
  /* --- 3. the design office: focus and rush --- */
  if (typeof prtFinish === 'function') {
    var pf0 = prtFinish;
    prtFinish = function (S, t, st) {
      var was = slgCtx; slgCtx = { des: st && st.des };
      try { return pf0.apply(this, arguments); } finally { slgCtx = was; }
    };
  }
  if (typeof PRT !== 'undefined') {
    PRT.focus.safe.d = 'About 10% less gain, always what the tunnel promised; the build costs 15% less';
    PRT.focus.bal.d = 'The usual gain, a small spread';
    PRT.focus.agg.d = 'About 15% more on average, but about 1 in 4 lands below Balanced; the build costs 20% more';
  }
  if (typeof prtDesignCard === 'function') {
    var dc1 = prtDesignCard;
    prtDesignCard = function (S, t, st) {
      var h = dc1.apply(this, arguments);
      try {
        if (!SLG.fx) return h;
        h = h.replace(/a smaller part, more likely to fail\.|a smaller part that fails more often\./, 'the gain follows the hours (about 25% less), no extra risk; each point of gain costs 25% more to build.');
        var des = st.des || prtShow(S, t), cache = {};
        h = h.replace(/(data-act="prt-p" data-v="(\w+)"(?![^>]*disabled)[\s\S]*?)<\/button>/g, function (m, a, id) {
          var e = cache[id] || (cache[id] = slgEst(S, t, id, des.f, des.rush));
          var tag = e ? '<span class="slg-est">≈ +' + e.g.toFixed(1) + (t.fin ? ' · ' + payTxt(e.cost) + ' both cars' : '') + '</span>' : '', k = a.indexOf('</span></span></span>');
          return k >= 0 ? a.slice(0, k) + '</span></span>' + tag + '</span>' + a.slice(k + 21) + '</button>' : a + tag + '</button>';   /* inside the tile's text column (prv130), else at the end */
        });
        if (h.indexOf('slg-est') >= 0) h = '<style>.slg-est{display:block;margin-top:4px;font:700 10.5px var(--mono);color:#1f7a4d}.prv-pt.on .slg-est,.prt-tile.on .slg-est{color:#7ee2a8}</style>' + h;
      } catch (e) { }
      return h;
    };
  }
  /* --- 4. the car pace ladder on the Car tab --- */
  if (typeof prtGridCard === 'function' && typeof svwLadder === 'function') {
    var gc0 = prtGridCard;
    prtGridCard = function (S, t, st) {
      var h = gc0.apply(this, arguments);
      if (!SLG.ladder || !t) return h;
      try {
        var lad = svwLadder().replace(/<span class="cp-tm">([^<]*)<\/span>/g, function (m, n) { return n === esc(t.short) ? '<span class="cp-tm slg-me">' + n + '</span>' : m; });
        return '<style>.slg-lad .cp-tm.slg-me{font-weight:800;color:#fff}.slg-lad .cp-row:has(.slg-me){background:rgba(255,255,255,.12);box-shadow:inset 3px 0 0 #fff;border-radius:8px}</style><div class="slg-lad">' + lad + '</div>' + h;
      } catch (e) { return h; }
    };
  }
})();
/* what a design would give, at the focus and rush set: the same sum prtFinish does, with the focus at its average,
   nothing kept (cars, the random stream and the engine share are put back) */
function slgEst(S, t, p, f, rush) {
  var part = prtPart(p); if (!part || (part.k === 'engine' && prtCust(t))) return null;
  var fo = PRT.focus[f] || PRT.focus.bal, need = prtNeed(S, { p: p, rush: !!rush }), big = !rush && part.h >= 2;
  var sz = DEV.pkg * need / DEV.std * fo.sz, tops = {}; PARTS.forEach(function (k) { tops[k] = Math.max.apply(null, S.teams.map(function (x) { return x.car[k]; })); });
  var car = Object.assign({}, t.car), s0 = _s, brk = t._brk, es = typeof engShare === 'function' ? engShare : null, was = slgCtx, g = 0;
  /* 2.80.0: devPackage's wrappers also learn (chain104 know-how), count the package and log it (car63): put those back too */
  var kn = t.dev && t.dev.kn ? JSON.stringify(t.dev.kn) : null, np = t.dev && t.dev.np ? JSON.stringify(t.dev.np) : null, hadKn = !!(t.dev && 'kn' in t.dev), hadNp = !!(t.dev && 'np' in t.dev);
  var uc = S.upg && S.upg.cur, uL = uc ? uc.L : null, un = uL ? uL.length : 0;
  if (es) engShare = function () { };
  slgCtx = { des: { p: p, f: f, rush: !!rush }, est: true };
  try { g = devPackage(S, t, sz, devRank(S), tops, null, { k: part.k, fm: fo.fm * (rush ? PRT.rushFm : big ? PRT.bigFm : 1), rush: !!rush, big: big }).g; }
  finally {
    slgCtx = was; t.car = car; _s = s0; t._brk = brk; if (es) engShare = es;
    if (t.dev) { if (kn) t.dev.kn = JSON.parse(kn); else if (!hadKn) delete t.dev.kn; if (np) t.dev.np = JSON.parse(np); else if (!hadNp) delete t.dev.np; }
    if (S.upg) { if (uc && S.upg.cur === uc && uc.L === uL) uL.length = un; else if (uc) { S.upg.cur = uc; uc.L = uL; uL.length = un; } }
  }
  return { g: Math.max(0, g), cost: 2 * prtBuildCost(S, t, { sz: sz, rush: !!rush, big: big }, false), h: need };
}
