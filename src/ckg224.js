/* ===== The cockpit mini games in the driver's career (3.7.0) =====
   CKP (ckp223.js) draws and judges; this file gives it the real race (teams, liveries, rival, positions, grid, weather, tyres, skill) and
   hands the marks to the same callbacks the older mini games used, so a mark is worth what it was worth before.
   Settings, "Cockpit view": off brings the older, simpler mini games back (also used when the browser cannot draw these).
   What you see is what the race does: a won duel is a pass (ui5.js, DUEL), and the start puts you where the picture put you (ckStart). */
var CK = { ctx: null, sub: '', key: '', start: null };
function ckOn() { return !!(S && S.pi >= 0 && S.settings && S.settings.ckp !== false && typeof CKP !== 'undefined' && CKP.usable()); }
function ckSvg(html, w, h) {   /* a picture of its own: no links to the page, a size, a name space */
  var d = new DOMParser().parseFromString(html, 'text/html').querySelector('svg'), ns = 'http://www.w3.org/2000/svg';
  Array.prototype.forEach.call(d.querySelectorAll('use'), function (u) { var s = document.querySelector(u.getAttribute('href')); if (!s) return; s = s.cloneNode(true); s.removeAttribute('id'); s.setAttribute('fill', u.getAttribute('fill')); u.parentNode.replaceChild(s, u); });
  var c = document.getElementById('c2clip'); if (c && /c2clip/.test(html)) { var D = document.createElementNS(ns, 'defs'); D.appendChild(c.cloneNode(true)); d.insertBefore(D, d.firstChild); }
  d.setAttribute('xmlns', ns); d.setAttribute('width', w); d.setAttribute('height', h); return new XMLSerializer().serializeToString(d);
}
function ckTeams() {
  var o = {};
  S.teams.forEach(function (t) { var L = carLivery(t); o[t.short] = { n: t.name, b: L.b, s: L.s, a: L.a, pod: L.pod, f: function () { return ckSvg(mxStartPaint(t, true), 1000, 1000); }, r: function () { return ckSvg(mxStartPaint(t, false), 1000, 500); }, t: function () { return ckSvg(carSVG(t, 700), 700, 274); } }; });
  return o;
}
function ckKey(f) { var t = f && (f.t || S.teams[f.d.team]); return t ? t.short : null; }
function ckName(d) { var a = d.name.split(' '); return esc(a.length > 1 ? a.slice(1).join(' ') : d.name); }
function ckFoe(f) { return f && f.d ? { n: ckName(f.d), k: ckKey(f), h: helmetSVG(f.d, 52) } : null; }
function gridPos(R) { return R.cars.slice().sort(function (a, b) { return a.grid - b.grid; }).indexOf(R.p) + 1; }
/* one mini game. o: what is special about it; cb gets CKP's result */
function ckOpen(mode, o, cb) {
  var ctx = CK.ctx || UI.mgCtx || {}, key = CK.key, wk = UI.wk, R = RUN && wk && RUN.R === wk.R && wk.step === 'race' ? RUN.R : null, p = R && R.p, mine = myTeam(), teams = ckTeams();
  CK.ctx = null; CK.key = ''; UI.mgCtx = null; UI.mgStrip = null; UI.mkey = UI.mkeyDown = UI.mkeyUp = UI.mkeyLR = null;
  helmetSVG(me(), 20); carSVG(mine, 20);   /* the shapes they share must be on the page */
  var Q = wk && wk.Q, wet = R ? R.wet > 0.28 : !!(Q && Q.wq > 0.2), ci = R ? R.ci : wk ? wk.ci : 0, foe = o.foe !== undefined ? o.foe : ctx.foe, ord = R ? trackOrder(R) : [], at = ord.indexOf(p);
  var others = S.teams.filter(function (t) { return t.id !== mine.id; }), alt = others[Math.floor(hashS('ck' + S.season + '|' + S.round + '|' + (p ? p.lap : 0) + mode) * others.length)].short;
  var grid = R ? R.cars.slice().sort(function (a, b) { return a.grid - b.grid; }) : [], gp = grid.indexOf(p) + 1, start = mode === 'start';
  var before = start ? grid[gp - 2] || grid[gp] : foe, call = key && MGINFO[key] ? mgCall(ctx, key) : null;
  var full = {
    mode: mode, me: mine.short, alt: alt, teams: teams, pos: start ? gp : at >= 0 ? at + 1 : 1, n: R ? R.cars.length : 20, foe: ckFoe(before),
    grid: grid.map(ckKey), near: start ? grid.slice(Math.max(0, gp - 5), gp + 2).map(ckKey) : [],
    ahead: at > 0 ? ord.slice(0, at).reverse().filter(function (f) { return !f.dnf && !f.fin && !(f.hold > 0); }).map(ckKey) : [],
    comp: p ? p.comp : wet ? (Q.wq > 0.6 ? 'W' : 'I') : wk && wk.qcomp === 'M' ? 'M' : 'S', next: ctx.comp || (p && p.pitReq) || 'M',
    place: ci === 3 ? 'pink' : { trop: 'trop', sea: 'sea', street: 'street', sun: 'sun', des: 'des', forest: 'forest', night: 'night' }[scnKey(ci, false)] || 'sun', wet: wet, dir: hashS('ckd' + ci + (ctx.zone || mode)) < 0.5 ? 1 : -1,
    zone: esc(ctx.zone || 'the corner'), lat: MGT.lat / 1000, defs: (document.getElementById('helmsprite') || {}).innerHTML,
    say: call ? '<b>' + (call.s === 'crew' ? 'Pit crew' : call.s === 'rc' ? 'Race control' : 'Your engineer') + '</b>“' + esc(call.t) + '”' : '',
    calib: function (back) { calibGame(function () { closeModal(); back(MGT.lat / 1000); }); }
  };
  if (mode === 'restart' && !foe) { var a = at > 0 && ord.slice(0, at).reverse().filter(function (f) { return !f.dnf && !f.fin && !(f.hold > 0); })[0]; full.foe = ckFoe(a); }
  for (var k in o) if (k !== 'foe') full[k] = o[k];
  CKP.play(full, cb);
}
/* the start puts you where the picture put you (place `to`), and nobody undoes it in the first corners */
function ckPlaces(R, p, to) {
  var o = R.cars.filter(function (f) { return !f.dnf && !f.fin && !(f.hold > 0); }).sort(function (a, b) { return b.s - a.s; }), i = o.indexOf(p), j = clamp(to - 1, 0, o.length - 1);
  if (i < 0 || i === j) return 0;
  var s = o.map(function (f) { return f.s; }), was = o.slice(); o.splice(i, 1); o.splice(j, 0, p); o.forEach(function (f, k) { f.s = f.sPrev = s[k]; });
  if (j < i) was.slice(j, i).forEach(function (f) { duelHold(R, f, p, 0.6); }); else was.slice(i + 1, j + 1).forEach(function (f) { duelHold(R, p, f, 0.25); });
  return i - j;
}
(function () {
  var by = function (name, mk) { var old = window[name]; window[name] = function () { return ckOn() ? mk.apply(this, arguments) : old.apply(this, arguments); }; };
  /* no card before: the cockpit has its own, over the picture */
  by('mgIntro', function (key, go) { CK.ctx = UI.mgCtx || {}; CK.key = key; go(); });
  var marks = function (cb) { return function (r) { cb(r.q, r.win, r.wide); }; }, stop = function (cb) { return function (r) { cb(r.stop, r.q); }; };
  var rival = function () { var c = CK.ctx || UI.mgCtx || {}; return c.k === 'atk' || c.k === 'def' ? c.foe : null; };
  var lights = function (clutch) { return function (cb) { ckOpen('start', { clutch: clutch }, function (r) { var R = UI.wk.R, g = gridPos(R); CK.start = r.jump ? null : { was: g, to: g - r.dpos }; cb(r.react, r.jump, r.q); }); }; };
  by('startGame', lights(false)); by('clutchStart', lights(true));
  by('brakeGame', function (t, h, skill, cb) { ckOpen('brake', { skill: skill, foe: rival() }, marks(cb)); });
  by('timingGame', function (t, h, zw, sp, cb) { ckOpen('hairpin', { skill: 60 + (zw - 0.07) * 450, foe: rival() }, marks(cb)); });
  by('apexGame', function (t, h, skill, cb) { ckOpen('apex', { skill: skill, foe: null }, marks(cb)); });
  by('chicaneGame', function (cb) { ckOpen('chicane', { foe: null }, marks(cb)); });
  by('readGame', function (t, mode, skill, cb) { ckOpen('fight', { skill: skill, defend: mode === 'def' }, marks(cb)); });
  by('tractionGame', function (t, h, dur, cb) { ckOpen('traction', { foe: rival() }, marks(cb)); });
  by('qualiGame', function (cb) { ckOpen('hot', { foe: null }, function (r) { cb(r.mod, r.q); }); });
  by('laneGame', function (cb) { ckOpen('lane', {}, marks(cb)); });
  by('pitGame', function (cb) { ckOpen('wheels', { foe: null }, stop(cb)); });
  by('pitTorque', function (cb) { ckOpen('gun', { foe: null }, stop(cb)); });
  by('pitRelease', function (cb) { ckOpen('release', { foe: null }, stop(cb)); });
  by('restartGo', function (R, p) { ckOpen('restart', {}, function (r) { restartMark(R, p, r.q, r.early); RUN.wait = false; resume(); }); });
  by('wetGo', function (R, p) { var b = p.gB < 1.5 ? behindOf(R, p) : null; ckOpen('traction', { grip: true, foe: b }, function (r) { wetMark(R, p, r.q); RUN.wait = false; resume(); }); return true; });
  /* a duel is always one where the picture shows him: brake, hairpin or the gap when you attack, the mirror when you defend */
  by('attackGame', function (zone, skill, code, cb) {
    var k = mgPick('atk', zone === 'hairpin' ? ['timing', 'baca'] : zone === 'chicane' ? ['brek', 'baca'] : ['brek', 'baca', 'timing']);
    mgIntro(k === 'baca' ? 'baca-atk' : k, function () { if (k === 'brek') brakeGame('', '', skill, cb); else if (k === 'baca') readGame('', 'atk', skill, cb); else timingGame('', '', clamp(0.07 + (skill - 60) / 450, 0.06, 0.15), 1.9, cb); });
  });
  by('defendGame', function (code, skill, cb) {
    var k = mgPick('def', ['cermin', 'traksi']);
    mgIntro(k === 'cermin' ? 'baca-def' : k, function () { if (k === 'cermin') readGame('', 'def', skill, cb); else tractionGame('', '', 2.4, cb); });
  });
  var as = applyStart; applyStart = function (react, jump, q) {
    var st = CK.start, R = UI.wk.R, p = R.p, s0 = p.s; CK.start = null; as.apply(this, arguments); if (!st || jump) return;
    p.s = s0; p.l1b = 0; ckPlaces(R, p, st.to); var P = posOf(R, p), n = st.was - P;
    if (n) radio(R, n > 0 ? (n > 1 ? 'Two places' : 'One place') + ' off the line. You are P' + P + '!' : 'Lost one off the line. P' + P + ', long race.', n > 0 ? 'me' : 'e', 1);
  };
  A['s-ckp'] = function () { S.settings.ckp = S.settings.ckp === false; save(); render(); };
  if (typeof d3wOpts === 'function') { var o0 = d3wOpts; d3wOpts = function () { return o0.apply(this, arguments) + (S.settings.mini && CKP.usable() ? d3wSw('Cockpit view', 'Off: the older, simpler mini games', 's-ckp', S.settings.ckp !== false) : ''); }; }
})();
