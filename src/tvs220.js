/* ===== 3.5: the race as a TV show, on the driver's phone pages. Pictures, sound and vibration only: nothing here uses the game's random numbers or changes the race.
   tvOn()        the show is on (Settings, Race show); off when the device asks for less motion
   #tvs          a scene over the page: the grid, the five lights, pole, the podium, the champion. A tap skips it
   #d3v-tv       the banner in the live race, in place of the small label
   tvAmb         the engine, made in WebAudio; it follows the corners of the circuit */
var TVS = { on: true, T: [], el: null, next: null, q: [], cur: null, bt: 0, amb: true, vib: true, k: '', R: null, wk: null, pole: null };
try { TVS.amb = localStorage.getItem('g2g_amb') !== '0'; TVS.vib = localStorage.getItem('g2g_vib') !== '0'; } catch (e) { }
function tvStill() { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
function tvOn() { return TVS.on && d3On() && S.settings.tv !== false && !tvStill(); }
function tvVib(p) { try { if (TVS.vib && navigator.vibrate) navigator.vibrate(p); } catch (e) { } }
function tvLater(ms, f) { TVS.T.push(setTimeout(function () { try { f(); } catch (e) { p3Fail('tv scene', e); tvShut(); } }, ms)); }

/* ---------- sound ---------- */
SFX.radio = function () { sNoise(0.06, 0.05, 2400, 1800); sTone(1180, 0.05, 'square', 0.035, null, 0.05); sTone(1560, 0.06, 'square', 0.035, null, 0.12); };
SFX.slot = function () { sTone(300, 0.04, 'triangle', 0.09); };
SFX.whoosh = function () { sNoise(0.28, 0.09, 500, 2600); };
SFX.crowd = function () { tvCrowd(3.2, 0.2); };
SFX.revs = function () { sTone(70, 1.5, 'sawtooth', 0.05, 210); sTone(71.5, 1.5, 'sawtooth', 0.05, 214); };
function tvCrowd(d, vol) {   /* many voices: slow noise in the speech band, up fast and down slowly */
  var c = sndCtx(); if (!c) return; var t = c.currentTime, n = Math.floor(c.sampleRate * d), b = c.createBuffer(1, n, c.sampleRate), a = b.getChannelData(0), w = 0, i;
  for (i = 0; i < n; i++) { w += (Math.random() - 0.5) * 0.02; w *= 0.9995; a[i] = (Math.random() * 2 - 1) * (0.6 + 4 * Math.min(0.1, Math.abs(w))); }
  var s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = 950; f.Q.value = 0.6; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol * SND.vol, t + 0.35); g.gain.setValueAtTime(vol * SND.vol, t + d * 0.4); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(f); f.connect(g); g.connect(c.destination); s.start(t);
}
/* how fast the car is around the lap, 0 to 1: slow where the line bends */
function tvLap(ci) {
  if (TVS.lap && TVS.lap.ci === ci) return TVS.lap.v; var T = buildTrack(ci), n = 160, P = [], v = [], i, k;
  for (i = 0; i < n; i++) P.push(posAt(T, i / n));
  for (i = 0; i < n; i++) { var a = P[(i + n - 2) % n], b = P[i], c = P[(i + 2) % n], x = Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0]); x = Math.abs(Math.atan2(Math.sin(x), Math.cos(x))); v.push(clamp(1 - x * 1.5, 0.22, 1)); }
  for (k = 0; k < 3; k++) for (i = 2 * n; i > 0; i--) v[(i - 1) % n] = Math.min(v[(i - 1) % n], v[i % n] + 0.11);   /* brakes late */
  for (i = 0; i < 2 * n; i++) v[(i + 1) % n] = Math.min(v[(i + 1) % n], v[i % n] + 0.045);   /* speeds up slowly */
  TVS.lap = { ci: ci, v: v }; return v;
}
function tvRev(v) { var g = Math.min(7, Math.floor(v * 8)), r = v * 8 - g; return 62 + g * 5 + (0.42 + 0.58 * r) * 88; }   /* eight gears: the note climbs in each gear and drops at the change */
function tvEng() {
  var c = sndCtx(); if (!c) return null; if (TVS.e) return TVS.e;
  var g = c.createGain(), f = c.createBiquadFilter(), o = [0, 1, 2].map(function (i) { var x = c.createOscillator(); x.type = i === 2 ? 'square' : 'sawtooth'; x.frequency.value = 80; var y = c.createGain(); y.gain.value = [0.5, 0.42, 0.16][i]; x.connect(y); y.connect(f); x.start(); return x; });
  f.type = 'lowpass'; f.frequency.value = 600; f.Q.value = 0.8; g.gain.value = 0; f.connect(g); g.connect(c.destination); return (TVS.e = { c: c, g: g, f: f, o: o });
}
function tvAmb() {
  var now = Date.now(); if (now - (TVS.at2 || 0) < 45) return; TVS.at2 = now;
  var on = false, R = typeof RUN !== 'undefined' && RUN && RUN.R, p = R && R.p;
  if (R && SND.on && TVS.amb && tvOn() && d3wRc() && !RUN.pause && !RUN.wait && !RUN.fast && !R.done && !p.dnf && !p.fin && !document.hidden && !document.querySelector('#modal > *')) on = true;
  var rp = TVS.rp != null && SND.on && TVS.amb && !document.hidden ? TVS.rp : null;   /* the replay has the engine too */
  if (!on && rp == null) { if (TVS.e) TVS.e.g.gain.setTargetAtTime(0, TVS.e.c.currentTime, 0.05); return; }
  var E = tvEng(); if (!E) return; var V = tvLap(rp == null ? R.ci : TVR.ci), x = rp == null ? p.s - Math.floor(p.s) : rp, v = V[Math.floor(x * V.length) % V.length]; if (rp == null) { if (R.sc) v = Math.min(v, 0.42); if (p.hold > 0) v = 0.1; if (p.atk > 0) v = Math.min(1, v + 0.06); }
  var h = tvRev(v), t = E.c.currentTime; E.o[0].frequency.setTargetAtTime(h, t, 0.03); E.o[1].frequency.setTargetAtTime(h * 1.012, t, 0.03); E.o[2].frequency.setTargetAtTime(h * 2, t, 0.03); E.f.frequency.setTargetAtTime(420 + v * 1100, t, 0.06); E.g.gain.setTargetAtTime((0.05 + 0.05 * v) * SND.vol, t, 0.08);
}

/* ---------- the banner in the live race ---------- */
var TV_PR = { sc: 5, bad: 4, dn: 3, up: 3, go: 3, fin: 3, pit: 3, fl: 2, wet: 3, inf: 1 };
function tvB(b) {
  if (!document.getElementById('d3v-tv')) return; var c = TVS.cur; b.at = Date.now(); b.p = TV_PR[b.c] || 1;
  if (!c || b.p >= c.p) { tvPut(b); return; }
  TVS.q.push(b); if (TVS.q.length > 2) TVS.q.shift();
}
function tvPut(b) {
  var e = document.getElementById('d3v-tv'); clearTimeout(TVS.bt); if (!e) { TVS.cur = null; TVS.q = []; return; }
  TVS.cur = b; e.className = 'tvb on tb-' + b.c;
  e.innerHTML = '<i>' + (b.d ? helmetSVG(b.d, 44) : b.ic || '') + '</i><span><b>' + b.h + '</b>' + (b.s ? '<small>' + b.s + '</small>' : '') + '</span>' + (b.r ? '<em>' + b.r + '</em>' : '');
  TVS.bt = setTimeout(function () { var x = document.getElementById('d3v-tv'); if (x) x.className = 'tvb'; TVS.cur = null; TVS.bt = setTimeout(tvNext, 160); }, b.ms || 2300);
}
function tvNext() { var n; while ((n = TVS.q.shift())) if (Date.now() - n.at < 5000) { tvPut(n); return; } }
function tvEv(R, e) {
  var p = R.p, b = e.b != null ? S.drivers[e.b] : null, a = e.a != null ? S.drivers[e.a] : null, L = function (d) { return esc(p3Last(d)); }, me = e.b === p.di, at = function () { return p3Ord(posOf(R, p)); };
  if (p.fin && e.k !== 'dnf') return;
  if (e.k === 'pass') {
    if (me) { tvB({ c: 'up', h: 'Overtake', s: 'You pass ' + L(a), r: at(), d: a }); tvVib([30, 40, 60]); }
    else if (e.a === p.di) { tvB({ c: 'dn', h: 'Place lost', s: L(b) + ' passes you', r: at(), d: b }); tvVib(90); }
    else if (posOfDi(R, e.b) === 1) tvB({ c: 'inf', h: 'New leader', s: L(b) + ' passes ' + L(a), r: '1st', d: b });
  } else if (e.k === 'contact' && (me || e.a === p.di)) { tvB({ c: 'bad', h: 'Contact', s: 'You and ' + L(me ? a : b), ic: p3I('warn') }); tvVib([160, 60, 160]); }
  else if (e.k === 'spin' && me) { tvB({ c: 'bad', h: 'You spin', s: 'Now ' + at(), ic: p3I('warn') }); tvVib([120, 40, 120]); }
  else if (e.k === 'dnf') { var f = R.cars.filter(function (x) { return x.di === e.b; })[0]; if (me) { tvB({ c: 'bad', h: 'You are out', s: p3Dnf(p), ic: p3I('rflag') }); tvVib([300, 80, 300]); } else tvB({ c: 'inf', h: L(b) + ' is out', s: f && f.dnf ? p3Dnf(f) : '', d: b }); }
  else if (e.k === 'pit' && me) { tvB({ c: 'pit', h: 'Pit stop', s: 'New ' + p3rCmp(e.comp) + ', ' + e.loss.toFixed(1) + ' seconds', ic: p3I('gun') }); tvVib([20, 60, 20, 60, 20, 60, 20]); }
  else if (e.k === 'sc' || e.k === 'vsc') { tvB({ c: 'sc', h: e.k === 'sc' ? 'Safety car' : 'Virtual safety car', s: 'No passing. A stop is cheap now', ic: p3I('yflag'), ms: 3200 }); tvVib([60, 80, 60]); }
  else if (e.k === 'restart') { tvB({ c: 'go', h: 'Green flag', s: 'The race is on again', ic: p3I('flag') }); tvVib(120); }
  else if (e.k === 'wx') tvB({ c: 'wet', h: e.tags[0] === 'kering' ? 'The track is drying' : 'Rain is falling', s: e.tags[0] === 'kering' ? 'Dry tyres come next' : 'Watch the tyres', ic: p3I(e.tags[0] === 'kering' ? 'sun' : 'rain') });
  else if (e.k === 'pen' && me) tvB({ c: 'bad', h: 'Penalty', s: e.out ? 'Places lost on the next grid' : '+' + e.sec + ' seconds', ic: p3I('warn') });
}
function tvPaint(R) {   /* laps to go, the fastest lap, the radio */
  if (TVS.R !== R) { TVS.R = R; TVS.lp = R.lap; TVS.fl = 0; TVS.fll = 0; TVS.q = []; TVS.cur = null; TVS.rn = (R.radio || []).length; }
  if (RUN.fast || R.done || R.p.fin || R.p.dnf) { TVS.rn = (R.radio || []).length; TVS.lp = R.lap; return; }
  if (R.lap !== TVS.lp) {
    TVS.lp = R.lap; var n = R.L - R.lap + 1;
    if (R.lap > 1 && n === 1) { tvB({ c: 'fin', h: 'Final lap', s: 'You are ' + p3Ord(posOf(R, R.p)), ic: p3I('flag') }); tvVib([40, 60, 40]); } else if (n === 5 || n === 10 && R.L >= 18) tvB({ c: 'fin', h: n + ' laps to go', s: 'You are ' + p3Ord(posOf(R, R.p)), ic: p3I('lap') });
  }
  var f = null; R.cars.forEach(function (x) { if (!x.dnf && x.best < 900 && (!f || x.best < f.best)) f = x; });
  if (f && R.lap >= 4 && (!TVS.fl || f.best < TVS.fl - 0.0005) && !R.sc) { var show = f.isP || R.lap - TVS.fll >= 6; TVS.fl = f.best; if (show) { TVS.fll = R.lap; tvB({ c: 'fl', h: 'Fastest lap', s: f.isP ? 'You' : esc(p3Last(f.d)), r: lapTxt(f.best), d: f.d }); if (f.isP) { snd('good'); tvVib([25, 40, 25]); } } } else if (f && !TVS.fl) TVS.fl = f.best;
  var m = R.radio || []; if (m.length > TVS.rn) { if (m.slice(TVS.rn).some(function (x) { return x.imp && x.k !== 'i'; })) snd('radio'); TVS.rn = m.length; }
}

/* ---------- a scene over the page ---------- */
function tvShut() { TVS.T.forEach(clearTimeout); TVS.T = []; if (TVS.el) { TVS.el.remove(); TVS.el = null; } var f = TVS.next; TVS.next = null; if (f) f(); }
function tvScene(k, t, h, next) {
  TVS.T.forEach(clearTimeout); TVS.T = []; if (TVS.el) TVS.el.remove();
  var e = document.createElement('div'); e.id = 'tvs'; e.className = 'ph vw d3 tvs tv-' + k; e.setAttribute('style', p3Vars(t) + ';--bgt:url(' + p3Url('bg_track') + ')'); e.setAttribute('data-act', 'tv-skip'); e.innerHTML = h; document.body.appendChild(e); TVS.el = e; TVS.at = Date.now(); TVS.next = next || null; return e;
}
function tvGp(S, ci) { return esc(p3Gp((circuitFor(S, ci) || CIRCUITS[ci]).name)); }
function tvGrid(wk, next) {
  var G = wk.R.cars.slice().sort(function (a, b) { return a.grid - b.grid; }), n = G.length, mini = S.settings.mini && S.settings.ask, my = G.filter(function (f) { return f.isP; })[0], step = 105;
  tvScene('grid', myTeam(), '<header class="tvh"><small>Round ' + (S.round + 1) + ', ' + p3Pl(wk.R.L, 'lap') + '</small><b>' + tvGp(S, wk.ci) + '</b><em>You start ' + p3Ord(my.grid) + '</em></header><div class="tvg" style="--r:' + Math.ceil(n / 2) + '">' +
    G.map(function (f, i) { return '<div class="' + (f.isP ? 'me' : '') + '" style="--c:' + p3Ink(f.t.color) + ';animation-delay:' + (i * step) + 'ms"><b>' + (i + 1) + '</b>' + p3CarN(f.t) + '<span>' + esc(p3Last(f.d)) + '</span></div>'; }).join('') + '</div><p class="tvk">Tap to skip</p>', next);
  G.forEach(function (f, i) { if (i % 2 === 0) tvLater(i * step, function () { snd('slot'); }); }); tvLater(my.grid * step, function () { tvVib(25); });
  tvLater(n * step + 1100, function () { if (mini) tvShut(); else tvLights(next); });
}
function tvLights(next) {
  var pod = '<i><u></u><u></u></i>', e = tvScene('light', myTeam(), '<div class="tvl">' + pod + pod + pod + pod + pod + '</div><p class="tvw">Wait for it</p><div class="tvm"><div class="c">' + p3Car(myTeam(), 'angle', '') + '</div></div><p class="tvk">Tap to skip</p>', next), L = e.querySelectorAll('.tvl i'), i;
  for (i = 0; i < 5; i++) (function (i) { tvLater(500 + i * 620, function () { L[i].className = 'on'; snd('light'); tvVib(25); }); })(i);
  tvLater(2400, function () { snd('revs'); });
  var out = 500 + 4 * 620 + 700 + Math.random() * 900; tvLater(out, function () { [].forEach.call(L, function (x) { x.className = ''; }); e.classList.add('go'); e.querySelector('.tvw').textContent = 'Lights out!'; snd('go'); snd('crowd'); tvVib(180); }); tvLater(out + 850, tvShut);
}
/* paper that keeps falling; its places come from a hash, never from the game's dice */
function tvConf(n, col) {
  var o = '', r = function (i, k) { return hashS('tvc' + i + '|' + k); }; for (var i = 0; i < n; i++) o += '<i style="left:' + (r(i, 1) * 100).toFixed(1) + '%;width:' + (7 + r(i, 2) * 6).toFixed(0) + 'px;height:' + (4 + r(i, 3) * 4).toFixed(0) + 'px;background:' + ['#ffd23f', '#fff', '#f4c63d', col, '#fff3b8'][Math.floor(r(i, 4) * 5)] + ';animation-duration:' + (3.2 + r(i, 5) * 3).toFixed(2) + 's;animation-delay:-' + (r(i, 6) * 1.6 - 0.2).toFixed(2) + 's;--x:' + (r(i, 7) * 90 - 45).toFixed(0) + 'px;--a:' + (360 + r(i, 8) * 720).toFixed(0) + 'deg"></i>';
  return '<div class="tvcf" aria-hidden="true">' + o + '</div>';
}
function tvPole(wk, next) {
  var q = wk.q, g = q[1] ? q[1].t - q[0].t : 0;
  tvScene('pole', myTeam(), tvConf(46, myTeam().color) + '<div class="tvt"><small>Qualifying, ' + tvGp(S, wk.ci) + '</small><h1>Pole position</h1><p>' + lapTxt(q[0].lap) + (g > 0 && g < 50 ? ', ' + g.toFixed(3) + 's ahead' : '') + '</p></div><div class="tvo">' + helmetSVG(me(), 230) + '</div><div class="tvm"><div class="c">' + p3Car(myTeam(), 'angle', '') + '</div></div><p class="tvk">Tap to go on</p>', next);
  snd('podium'); snd('crowd'); tvVib([40, 60, 40, 60, 120]);
}
function tvPodium(wk, next) {
  var C = wk.old.cls, P = wk.rep.P, m = function (i, h, k) { var f = C[i].car, t = S.teams[f.d.team]; return '<div class="p' + (i + 1) + (f.isP ? ' me' : '') + '"><s>' + p3Cup(k) + '</s><i>' + helmetSVG(f.d, h) + '</i><b>' + esc(p3Last(f.d)) + '</b><small>' + esc(p3Short(t)) + '</small><u style="--c:' + p3Ink(t.color) + '">' + (i + 1) + '</u></div>'; };
  tvScene('pod', myTeam(), tvConf(P.pos === 1 ? 90 : 46, myTeam().color) + '<div class="tvt"><small>' + tvGp(S, wk.ci) + ', season ' + S.season + '</small><h1>' + (P.pos === 1 ? 'You win!' : 'On the podium') + '</h1><p>' + (P.car.grid > P.pos ? 'From ' + p3Ord(P.car.grid) + ' to ' + p3Ord(P.pos) : P.pos === 1 ? 'From ' + (P.car.grid === 1 ? 'pole to the flag' : p3Ord(P.car.grid)) : 'You finish ' + p3Ord(P.pos)) + '</p></div><div class="tvp">' + m(1, 120, 'silver') + m(0, 150, 'gold') + m(2, 110, 'bronze') + '</div><div class="vft"><button class="yes" data-act="tv-skip">Continue</button></div>', next);
  tvLater(900, function () { snd('crowd'); tvVib(P.pos === 1 ? [60, 60, 60, 60, 60, 60, 260] : [60, 60, 160]); });
}
function tvChamp(next) {
  var p = me(), l = leagueOf(S), ds = driverStandings(S), t = myTeam();
  tvScene('champ', t, tvConf(110, t.color) + '<div class="tvt"><small>Season ' + S.season + '</small><h1>' + (l === 'f1' ? 'World champion' : l.toUpperCase() + ' champion') + '</h1><p>' + esc(p.name) + '</p></div><div class="tvo"><s>' + p3Cup('gold') + '</s>' + helmetSVG(p, 250) + '</div><div class="tvn">' + d3eNums([[p.pts || 0, 'Points'], [p.wins || 0, p.wins === 1 ? 'Win' : 'Wins'], ['+' + Math.max(0, (p.pts || 0) - (ds[1] ? ds[1].pts || 0 : 0)), 'Points ahead']]) + '</div><div class="vft"><button class="yes" data-act="tv-skip">Continue</button></div>', next);
  snd('win'); snd('crowd'); tvVib([80, 60, 80, 60, 80, 60, 400]);
}

/* ---------- the result: rows climb from where they were, numbers count up ---------- */
function tvRows(was) {   /* was(i) = the old place, from 0, of the row that is now i */
  var L = [].slice.call(document.querySelectorAll('.dwk .vtw.vr .vln')); if (L.length < 3 || !L[0].animate) return; var h = L[1].offsetTop - L[0].offsetTop;
  L.forEach(function (e, i) { var w = was(i); if (w == null || w === i) return; var me = e.classList.contains('me'); if (me) { e.style.position = 'relative'; e.style.zIndex = 2; } e.animate([{ transform: 'translateY(' + ((w - i) * h) + 'px)' }, { transform: 'none' }], { duration: me ? 1500 : 1150, delay: 350, easing: 'cubic-bezier(.3,.8,.25,1)', fill: 'backwards' }); });
}
function tvCount(e, to, pre, ms) { var t0 = performance.now(), f = function () { if (!e.isConnected) return; var x = Math.min(1, (performance.now() - t0) / ms); e.textContent = pre + Math.round(to * (1 - Math.pow(1 - x, 3))); if (x < 1) requestAnimationFrame(f); }; f(); }
function tvOldGrid(C) { var g = C.map(function (x, i) { return i; }).sort(function (a, b) { return (C[a].car.grid || 99) - (C[b].car.grid || 99); }), o = []; g.forEach(function (i, k) { o[i] = k; }); return o; }
function tvResult(wk) {
  if (!wk || !wk.rep || wk.step !== 'result' || (D3.st.wr || 'o') !== 'o') return; var m = document.querySelector('.dwk .qm'); if (!m) return; m.classList.add('tvr');
  var o = tvOldGrid(wk.old.cls); tvRows(function (i) { return o[i]; }); snd('whoosh');
  [].slice.call(m.querySelectorAll('.dst5x>div:nth-child(-n+2) b')).forEach(function (e) { var x = /^\+(\d+)$/.exec(e.textContent); if (x && +x[1] > 0) tvCount(e, +x[1], '+', 900); });
}
function tvAfter(wk) {
  var P = wk.rep && wk.rep.P, c = S.clinch, champ = c && c.s === S.season && c.lg === leagueOf(S) && c.d && c.d.me && c.d.r === S.round, end = function () { if (UI.wk === wk) tvResult(wk); }, ch = champ ? function () { tvChamp(end); } : end;
  if (P && !P.dnf && P.pos <= 3 && P.pos > 0) tvPodium(wk, ch); else ch();
}
/* the championship after this race and before it */
function tvTable(S, wk) {
  var C = wk.old.cls, got = {}, now = driverStandings(S), was; C.forEach(function (x) { got[x.car.di] = x.pts || 0; });
  was = now.slice().sort(function (a, b) { return ((b.pts || 0) - (got[S.drivers.indexOf(b)] || 0)) - ((a.pts || 0) - (got[S.drivers.indexOf(a)] || 0)); });
  return now.map(function (d) { var i = S.drivers.indexOf(d); return { d: d, di: i, was: was.indexOf(d), got: got[i] || 0 }; });
}
function tvTableHtml(S, wk) {
  var L = tvTable(S, wk), top = L[0] ? L[0].d.pts || 0 : 0, first = S.round <= 1;
  return '<section class="qc gr1 vqt"><div class="vtw vr" data-k="dwt2" data-near="1">' + L.map(function (x, j) { var q = first ? 0 : x.was - j, me = x.di === S.pi; return '<button class="vln ' + (me ? 'me' : '') + '"' + (me ? ' data-me="1"' : '') + ' data-act="prof" data-v="d:' + x.di + '"><b>' + (j + 1) + '</b><i>' + p3Logo(S.teams[x.d.team], 18) + '</i><strong>' + esc(p3Last(x.d)) + '</strong><span class="' + (q > 0 ? 'up' : q < 0 ? 'dn' : '') + '">' + (q ? P3_AR[q > 0 ? 'up' : 'dn'] + Math.abs(q) : '') + '</span><em>' + (x.d.pts || 0) + '</em><small>' + (x.got ? '+' + x.got : '') + '</small></button>'; }).join('') + '</div><p class="dwv">After round ' + S.round + '<span>' + (function () { var i = L.map(function (x) { return x.di; }).indexOf(S.pi); return i < 0 ? '' : i ? p3Pl(top - (L[i].d.pts || 0), 'point') + ' behind the leader' : L[1] ? p3Pl(top - (L[1].d.pts || 0), 'point') + ' ahead' : ''; })() + '</span></p></section>';
}

/* ---------- settings ---------- */
function tvSet() {
  var sw = function (ic, a, b, on, act) { return '<div class="d9s"><s>' + ic + '</s><span><b>' + a + '</b><small>' + b + '</small></span><button class="d9t' + (on ? ' on' : '') + '" role="switch" aria-checked="' + !!on + '" aria-label="' + a + '" data-act="' + act + '"><i></i></button></div>'; };
  return '<section class="drl d9g3"><h3>Race show</h3>' + sw(P3_SVG.play, 'TV moments', 'The grid, the lights, the podium', S.settings.tv !== false, 'tv-toggle') + sw(p3I('pu'), 'Engine sound', 'Your car in the live race', TVS.amb, 'amb-toggle') + (navigator.vibrate ? sw(p3I('bolt'), 'Vibration', 'Lights, passes and contact', TVS.vib, 'vib-toggle') : '') + '</section>';
}

/* ---------- wiring ---------- */
(function () {
  if (typeof A === 'undefined' || typeof document === 'undefined') return;
  var keep = function (k, v) { try { localStorage.setItem(k, v ? '1' : '0'); } catch (e) { } };
  A['tv-toggle'] = function () { S.settings.tv = S.settings.tv === false; save(); render(); };
  A['amb-toggle'] = function () { TVS.amb = !TVS.amb; keep('g2g_amb', TVS.amb); render(); };
  A['vib-toggle'] = function () { TVS.vib = !TVS.vib; keep('g2g_vib', TVS.vib); tvVib(60); render(); };
  A['tv-skip'] = function () { if (TVS.el && Date.now() - TVS.at > 350) tvShut(); };   /* the tap that opened the scene does not close it */
  var g0 = A['s-go']; A['s-go'] = function () {
    var a = arguments, me0 = this, wk = UI.wk; if (TVS.el) return; if (!tvOn() || !d3wOn() || !wk || wk.step !== 'strat' || !wk.R) return g0.apply(me0, a);
    var go = function () { if (UI.wk === wk && wk.step === 'strat') g0.apply(me0, a); }; try { D3.st.ws = ''; tvGrid(wk, go); } catch (e) { p3Fail('tv grid', e); TVS.next = null; tvShut(); go(); }
  };
  var d0 = A['r-done']; A['r-done'] = function () { var o = d0.apply(this, arguments), wk = UI.wk; try { if (tvOn() && wk && wk.step === 'result' && wk.rep && TVS.wk !== wk) { TVS.wk = wk; tvAfter(wk); } } catch (e) { p3Fail('tv result', e); TVS.next = null; tvShut(); } return o; };
  var l0 = readLog; readLog = function (R) { var i = RUN.logI, o = l0.apply(this, arguments); if (!RUN.fast && tvOn() && d3wRc()) try { for (; i < RUN.logI; i++) tvEv(R, R.log[i]); } catch (e) { p3Fail('tv banner', e); } return o; };
  var c0 = cap; cap = function (t, cls) { var o = c0.apply(this, arguments); if (t && RUN && !RUN.fast && tvOn() && d3wRc() && !/^(Overtake|Passed by|Contact|DNF|Spun|Safety car|Virtual|Track drying|Rain falling|\+\d|Grid drop)/.test(t)) { tvB({ c: cls === 'lost' ? 'bad' : cls === 'pass' ? 'up' : 'inf', h: esc(t), ic: p3I(cls === 'lost' ? 'warn' : /^Boost/.test(t) ? 'bolt' : 'radio') }); if (/^Boost/.test(t)) tvVib(60); } return o; };
  var p0 = d3wPaint; d3wPaint = function (R) { var o = p0.apply(this, arguments), on = tvOn(), e = document.getElementById('d3v'); if (e) e.classList.toggle('tvx', on); if (on) tvPaint(R); return o; };
  var w0 = drawCars; drawCars = function () { var o = w0.apply(this, arguments); if (TVS.e || SND.on && TVS.amb) try { tvAmb(); } catch (e) { } return o; };
  setInterval(function () { if (TVS.e) try { tvAmb(); } catch (e) { } }, 250);
  /* a page that opens comes in; pole gets its scene */
  var r0 = render, KS = ['ks', 'yt', 'kt', 'tt', 'xt', 'rv', 'wt', 'qt', 'wr', 'tab']; render = function () {
    var o = r0.apply(this, arguments); try {
      var m = document.querySelector('.d3 .qm'); if (!m || !tvOn()) { TVS.k = ''; return o; }
      var wk = UI.screen === 'wk' && UI.wk, k = UI.screen + '|' + (wk ? wk.step + (wk.Q ? wk.Q.s : '') + !!wk.q : UI.tab) + '|' + KS.map(function (x) { return D3.st[x] || ''; }).join();
      if (k !== TVS.k) { var t2 = wk && wk.step === 'result' && D3.st.wr === 'p' && TVS.k; TVS.k = k; m.classList.add('tvi'); if (t2) { var T = tvTable(S, wk); if (S.round > 1) tvRows(function (i) { return T[i] && T[i].was; }); } }
      if (wk && wk.step === 'quali' && wk.q && TVS.pole !== wk) { TVS.pole = wk; if (wk.q[0].di === S.pi) tvPole(wk); }
      if (TVS.el && UI.screen !== 'wk') { TVS.next = null; tvShut(); }
    } catch (e) { p3Fail('tv page', e); } return o;
  };
  document.addEventListener('keydown', function (e) { if (TVS.el && (/tv-(rep|card)/.test(TVS.el.className) ? e.key === 'Escape' : /^(Escape|Enter| )$/.test(e.key))) { e.preventDefault(); e.stopImmediatePropagation(); A['tv-skip'](); } }, true);
})();
