'use strict';
/* ===== 3.14.0 A new driver in the manager's world =====
   After the last race of a season a principal can start a second career in a COPY of this world, in a free slot: a new driver of 16 in F3, or
   somebody who races in F2 or F3 today. The manager career is only read.
   nwdMake runs the principal's own winter on the copy (the same endSeason and startNewSeason as the button), then the old player becomes a
   principal like the others (the mark "me" goes, the person, the job, the record and the face stay) and careerBegin (career23.js) starts the
   driver. careerCarry there takes the whole memory of the world along; it also serves the retired driver who goes on in the same world.
   S.nwd = {v, s}: the season such a career started. While you are in F2 or F3 the paddock of F1 stands still (as in every career); when you
   arrive, nwdArrive adds the years to the staff (contracts that ran out were renewed on the way). The places of the F1 teams are written down every season (nwdPlaces).
   The page is step 1 of the driver creator; helmet, team and contract are the old steps (junior24.js reads draft.source.mgr). */
var NWD = { maxAge: { f2: 21, f3: 20 } };
function nwdCan(S) { return !!(S && typeof mgrOn === 'function' && mgrOn(S) && leagueOf(S) === 'f1' && S.round >= seasonRounds(S) && !S.mgr.open); }
function nwdMake(G, uid, name, arch) {
  if (!nwdCan(G) || !PROGRESSION.caps[arch] || !uid && (!name || name.trim().length < 2 || nwdTaken(G, name))) return null;
  var from = uid ? careerJuniorOf(G, uid) : null; if (uid && !from) return null;
  var S0 = S, rng = _s, d = careerCopy(G), me;
  try {
    S = d; seedRnd(nwdSeed(G)); mgrGhost(d); if (d.mgr.endDone !== d.season) endSeason(d); startNewSeason(d, null, null);
    me = mgrPerson(d); if (me) { delete me.me; me.you = 1; if (me.con && me.con.own) me.con = Object.assign(staffCon(d, me.skill, false), { end: d.season + 4 }); }   /* an owner stays, on a normal contract */
    d.drivers = d.drivers.slice(); d.world.leagues.f1 = { teams: d.teams, drivers: d.drivers, reserves: d.reserves, championUid: d.world.champions && d.world.champions.f1 };
    d.bench = null; d.sit = null;
    var n = careerBegin(d, uid, name, arch, G.mgr.nat, from); if (n) n.meta.rng = _s; return n;
  } finally { S = S0; seedRnd(rng); }
}
/* its own dice: this winter must not tell the principal what his own winter brings */
function nwdSeed(G) { return Math.floor(hashS(G.meta.rng + '|nwd|' + G.season) * 4294967295) >>> 0; }
function nwdTaken(G, name) { name = String(name || '').trim(); return !!allNames(G)[name] || !!G.mgr && G.mgr.name === name; }

/* ---------- the F1 paddock while you race in F2 or F3 ---------- */
function nwdPlaces(g, v) {
  var L = v.teams.slice().sort(function (a, b) { return b.pts - a.pts || (b.wins || 0) - (a.wins || 0); });
  L.forEach(function (t, i) { t.sh = t.sh || []; if (t.sh.some(function (x) { return x.s === g.season; })) return; t.sh.push({ s: g.season, pos: i + 1, pts: t.pts, wins: t.wins || 0, pods: v.drivers.reduce(function (n, d) { return n + (d.team === t.id ? d.pods || 0 : 0); }, 0) }); });
}
function nwdArrive(g) {
  if (!g.nwd || g.nwd.in || leagueOf(g) !== 'f1') return; var k = g.season - g.nwd.s, P = [], pool = g.lead && g.lead.pool; g.nwd.in = g.season; if (k <= 0) return;
  g.teams.forEach(function (t) { if (t.dev) P.push(t.dev.tp, t.dev.tdp); }); if (pool) P = P.concat(pool.tp || [], pool.td || []);
  P.forEach(function (p) { if (!p) return; if (p.age) p.age += k; });
}
(function () {
  if (typeof worldRecord === 'function') { var r0 = worldRecord; worldRecord = function (g, l, v, bg) { if (bg && l === 'f1' && g.nwd) nwdPlaces(g, v); return r0.apply(this, arguments); }; }
  ['marketAccept', 'worldPromotePlayer'].forEach(function (k) {   /* both ways into F1 */
    var p0 = window[k]; if (typeof p0 === 'function') window[k] = function (g) { var o = p0.apply(this, arguments); if (g && g.nwd && !g.nwd.in && leagueOf(g) === 'f1') { nwdArrive(g); if (g === S) save(); } return o; };
  });
})();

/* ---------- the page ---------- */
var NWD_IC = { pace: 'watch', cons: 'brain', wet: 'rain', race: 'over', tech: 'wheel' };
function nwdKids(S, k) {   /* k: f2, f3 or ac (your academy) */
  var t = offMyTeam(S), out = [];
  ['f2', 'f3'].forEach(function (l) {
    if (k !== 'ac' && k !== l) return; var V = worldView(S, l), st = V.drivers.slice().sort(function (a, b) { return (b.pts || 0) - (a.pts || 0) || (b.wins || 0) - (a.wins || 0); });
    V.drivers.forEach(function (d) { if (d.age <= NWD.maxAge[l] && (k !== 'ac' || t && d.acad === t.id)) out.push({ d: d, l: l, t: V.teams[d.team], pos: st.indexOf(d) + 1, mine: !!t && d.acad === t.id }); });
  });
  return out.sort(function (a, b) { return a.l < b.l ? -1 : a.l > b.l ? 1 : a.pos - b.pos; });
}
/* the style that fits a driver's skills best */
function nwdArch(p) { return Object.keys(ARCHS).map(function (k) { var b = ARCHS[k].b, n = 0, w = 0; Object.keys(b).forEach(function (x) { n += (p[x] || 0) * b[x]; w += b[x]; }); return [k, n / w]; }).sort(function (a, b) { return b[1] - a[1]; })[0][0]; }
/* the rating as your scouts know it: exact, or a range */
function nwdRt(S, d, sep) { if (sctLevel(S, d) > 0) return '' + ovr(d); var b = sctBand(d); return b[0] + sep + b[1]; }
function nwdTc(t) { var c = p3Ink(t.color); return '--c:' + c + ';--k:' + p3Mix(c, '#000000', 0.17); }
function nwdSet(v) { return 'data-act="nwd-set" data-v="' + v + '"'; }
function nwdPick(S, d) { var L = nwdKids(S, d.nk), x = L.filter(function (y) { return y.d.uid === d.nu; })[0] || L[0] || null; d.nu = x ? x.d.uid : null; return [L, x]; }
function nwdNote(S) {
  var t = offMyTeam(S), m = S.mgr; return [[p3I('board'), 'Your ' + (t ? esc(p3Short(t)) : 'manager') + ' career stays as it is, in its own slot.'], [t || !mgrPerson(S) ? p3Staff(mgrPerson(S) || m, t, '#8fa0cc') : p3Staff(mgrPerson(S), null, '#8fa0cc'), esc(m.name) + ' is a principal like the others here, run by the game.'], [p3I('cal'), 'You start in season ' + (S.season + 1) + '. The two worlds go their own way from now.']];
}
function nwdBad(S, d) {   /* why Next has to wait */
  if (!slotFree()) return ['All ' + STORE_N + ' slots are used', 'Delete a career on the main menu first.'];
  if (d.nm === 'pick') return d.nu ? null : ['Nobody to pick here', 'Look in F2 or F3.'];
  if (!(d.first || '').trim()) return ['Your driver needs a first name', 'Type it above.'];
  if (nwdTaken(S, draftName(d))) return ['That name is taken', 'Somebody in this world has it already.'];
  return null;
}
function nwdNats(d) { return NATS.slice().sort(function (a, b) { return a[1] < b[1] ? -1 : 1; }).map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === d.nat ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join(''); }
function nwdNums(d) { var h = ''; for (var i = 2; i <= 99; i++) h += '<option' + (i === d.num ? ' selected' : '') + '>' + i + '</option>'; return h; }
function nwdFaces(d, act) { return scnGrid(d.face || scnDef(d.nat), d.nat, '#d62839', act); }
function nwdFoot(S, d) { var b = nwdBad(S, d); return b || ['Next: helmet, money and team', d.nm === 'pick' ? 'Name, age and skills stay. You choose who pays for the seat.' : 'The same steps as any new driver.']; }
/* the computer */
function nwdPc(S, d) {
  var t = p3eVT(S), N = S.season, pick = d.nm === 'pick', left, side, F = nwdFoot(S, d), bad = !!nwdBad(S, d);
  var ch = function (on, ic, a, b, v) { return '<button class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '" ' + nwdSet('nm|' + v) + '><s>' + p3I(ic) + '</s><span><b>' + a + '</b><small>' + b + '</small></span><u></u></button>'; };
  if (!pick) {
    left = '<h3>Who is the driver?</h3><div class="nwf"><label>First name<input id="w8f" type="text" maxlength="14" autocomplete="off" value="' + esc(d.first) + '"></label><label>Last name<input id="w8l" type="text" maxlength="16" autocomplete="off" placeholder="If you want" value="' + esc(d.last) + '"></label><label>Country<select id="w8n">' + nwdNats(d) + '</select></label><label>Race number<select id="nwd-num">' + nwdNums(d) + '</select></label></div><h3>Your style</h3><div class="nwds">' +
      Object.keys(ARCHS).map(function (x) { var a = ARCHS[x], on = d.arch === x; return '<button class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '" data-act="d-arch" data-v="' + x + '"><div class="ig">' + p3I(NWD_IC[x] || 'star') + '</div><div class="bx"><b>' + esc(a.n) + '</b>' + Object.keys(a.b).slice(0, 2).map(function (b) { return '<p>' + d3eNm(b) + '<b>+' + a.b[b] + '</b></p>'; }).join('') + '</div></button>'; }).join('') + '</div>';
    side = '<div class="nwtp"><span>' + scnImg(d.face || scnDef(d.nat), '#d62839') + '</span><button class="zbt" data-act="nwd-look">Change face</button></div><div class="nwin"><small>' + p3Flag(d.nat, 'class="fg"') + 'New driver, 16 years</small><h2 id="nwd-nm">' + esc(draftName(d)) + '</h2><div class="zfc"><p>Starts in<b>F3, season ' + (N + 1) + '</b></p><p>Money and skills<b>From zero</b></p></div></div>';
  } else {
    var P = nwdPick(S, d), L = P[0], x = P[1];
    left = '<div class="nwh"><h3>Pick a driver</h3><div class="sgx2">' + [['f2', 'F2'], ['f3', 'F3'], ['ac', 'Your academy']].map(function (q) { return '<button class="' + (d.nk === q[0] ? 'on' : '') + '" aria-pressed="' + (d.nk === q[0]) + '" ' + nwdSet('nk|' + q[0]) + '>' + q[1] + '</button>'; }).join('') + '</div></div>' + (L.length ? '<div class="nwg" data-k="nwg-' + d.nk + '">' + L.map(function (y) { var on = x === y; return '<button class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '" style="' + nwdTc(y.t) + '" ' + nwdSet('nu|' + y.d.uid) + '><div class="ig"><span>' + p3Fb(y.d) + '</span><em>' + p3Ord(y.pos) + '</em>' + (y.mine && d.nk !== 'ac' ? '<i>Your academy</i>' : d.nk === 'ac' ? '<i>' + y.l.toUpperCase() + '</i>' : '') + '</div><div class="bx"><b>' + esc(p3Last(y.d)) + '</b><small>' + p3Flag(y.d.nat, 'class="fg"') + y.d.age + ' years<strong>' + nwdRt(S, y.d, ' to ') + '</strong></small></div></button>'; }).join('') + '</div>' : '<p class="nw0">Nobody of your academy is young enough.</p>');
    side = x ? '<div class="nwtp" style="' + nwdTc(x.t) + '"><span>' + p3Fb(x.d) + '</span></div><div class="nwin"><small>' + p3Flag(x.d.nat, 'class="fg"') + esc(x.t.name) + ', ' + x.l.toUpperCase() + '</small><h2>' + esc(x.d.name) + '</h2><div class="zfc"><p>Age<b>' + x.d.age + ', ' + (x.d.age + 1) + ' in season ' + (N + 1) + '</b></p><p>Rating<b>' + (sctLevel(S, x.d) > 0 ? '' : 'About ') + nwdRt(S, x.d, ' to ') + '</b></p><p>This season<b>' + p3Ord(x.pos) + ', ' + p3Pl(x.d.pts || 0, 'point') + '</b></p></div></div>' : '<div class="nwtp"></div>';
  }
  side += '<div class="kp">' + nwdNote(S).map(function (q) { return '<p><i>' + q[0] + '</i><span>' + q[1] + '</span></p>'; }).join('') + '</div>';
  return p3mWrap(t, 'rq li ze', p3eTop(null, null, -1, 'Season ' + N + ' is over', 'New driver', '', '<button class="pwm" data-act="nwd-x">Back</button>') + '<div class="zm nwd"><section class="nwc">' + ch(!pick, 'helm', 'A new driver, 16 years old', 'Your own name, starts in F3', 'new') + ch(pick, 'grad', 'Take over a young driver', 'Someone who races in F2 or F3 now', 'pick') + '</section><section class="zc nwdl">' + left + '</section><section class="zc zps">' + side + '</section></div>' +
    p3eFoot('<span id="nwd-f1">' + F[0] + '</span>', '<span id="nwd-f2">' + F[1] + '</span>', [['Cancel', 'nwd-x', ''], ['Next: helmet', 'nwd-go', 'yes']]).replace('class="yes"', 'class="yes" id="nwd-go"' + (bad ? ' disabled' : '')));
}
/* the phone */
function nwdPh(S, d) {
  var t = p3eVT(S), N = S.season, pick = d.nm === 'pick', body, sh = '', b = nwdBad(S, d), my = offMyTeam(S);
  var seg = function (L, k, c) { return '<div class="qsg ' + (c || '') + '">' + L.map(function (x) { return '<button class="' + (d[k] === x[0] ? 'on' : '') + '" aria-pressed="' + (d[k] === x[0]) + '" ' + nwdSet(k + '|' + x[0]) + '>' + x[1] + '</button>'; }).join('') + '</div>'; };
  if (!pick) {
    body = '<section class="d9n1 s1"><button class="hm fce" data-act="nwd-look">' + scnImg(d.face || scnDef(d.nat), '#d62839') + '<small>Change face</small></button><div class="t"><em>' + d.num + '</em><h1 id="nwd-nm">' + esc(p3Last({ name: draftName(d) })) + '</h1><p>' + p3Flag(d.nat, 'class="fg"') + '16 years</p></div></section>' +
      '<section class="qc d9i2"><div class="g2"><label class="d9i">First name<input id="w8f" type="text" maxlength="14" autocomplete="off" value="' + esc(d.first) + '"></label><label class="d9i">Last name<input id="w8l" type="text" maxlength="16" autocomplete="off" placeholder="If you want" value="' + esc(d.last) + '"></label></div><div class="g2"><label class="d9i">Country<select id="w8n">' + nwdNats(d) + '</select></label><label class="d9i">Race number<select id="nwd-num">' + nwdNums(d) + '</select></label></div></section>' +
      '<section class="qc d9u"><h3 class="qh">Your style<small>What you are good at from the start</small></h3><div>' + Object.keys(ARCHS).map(function (x) { var a = ARCHS[x], on = d.arch === x; return '<button class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '" data-act="d-arch" data-v="' + x + '"><s>' + p3I(NWD_IC[x] || 'star') + '</s><span><b>' + esc(a.n) + '</b><small>' + Object.keys(a.b).slice(0, 2).map(function (k) { return d3eNm(k) + ' +' + a.b[k]; }).join(', ') + '</small></span></button>'; }).join('') + '</div></section>';
  } else {
    var P = nwdPick(S, d), L = P[0], x = P[1];
    body = (x ? '<section class="nwx" style="' + nwdTc(x.t) + '"><small>' + p3Flag(x.d.nat, 'class="fg"') + esc(p3Short(x.t)) + ', ' + x.l.toUpperCase() + '</small><h1>' + esc(x.d.name).replace(' ', '<br>') + '</h1><p><span><b>' + x.d.age + '</b>Age</span><span><b>' + nwdRt(S, x.d, '–') + '</b>Rating</span><span><b>' + p3Ord(x.pos) + '</b>In ' + x.l.toUpperCase() + '</span></p><div class="im">' + p3Fb(x.d) + '</div></section>' : '') + seg([['f2', 'F2'], ['f3', 'F3'], ['ac', 'Your academy']], 'nk', 'dk') +
      '<section class="nwk" data-k="nwk-' + d.nk + '">' + (L.map(function (y) { var on = x === y; return '<button class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '" ' + nwdSet('nu|' + y.d.uid) + '><i class="hh">' + p3Fc(y.d) + '</i><span><b>' + esc(y.d.name) + '</b><small>' + p3Flag(y.d.nat, 'class="fg"') + y.d.age + ' years, ' + p3Ord(y.pos) + (d.nk === 'ac' ? ' in ' + y.l.toUpperCase() : y.mine ? '<u>Yours</u>' : '') + '</small></span><em>' + nwdRt(S, y.d, '–') + '</em></button>'; }).join('') || '<p class="nw0">Nobody of your academy is young enough.</p>') + '</section>';
  }
  if (d.fc) sh = p3qSheet('<div class="qhh1"><h2>Your face</h2><button class="qx" data-act="nwd-look" aria-label="Close"></button></div>' + nwdFaces(d, 'nwd-face'), 'vfull').replace(/data-act="p3-qx"/g, 'data-act="nwd-look"');
  p3Load(); p3Url('bg_track'); p3Style(['dlg', 'ph', 'vw', 'en', 'd3']);
  return '<div class="ph vw d3 en d9 d9-new nwp0" style="' + p3Vars(t) + '"><header class="pht vht"><div class="ph1"><span><small>Season ' + N + ' is over</small><b>New driver</b></span></div><div class="vwx"></div><button class="pwm" data-act="nwd-x">Back</button></header><main class="qm" data-k="nwd-' + d.nm + '">' + seg([['new', 'New, 16 years'], ['pick', 'A young driver']], 'nm') + body + '</main>' +
    '<footer class="vft"><p><b id="nwd-f1">' + (b ? b[0] : 'Your ' + (my ? esc(p3Short(my)) : 'manager') + ' career stays saved') + '</b><small id="nwd-f2">' + (b ? b[1] : 'Here ' + esc(S.mgr.name) + ' is a principal run by the game.') + '</small></p><div><button data-act="nwd-x">Cancel</button><button class="yes" id="nwd-go" data-act="nwd-go"' + (b ? ' disabled' : '') + '>Next: helmet</button></div></footer>' + sh + '</div>';
}
function nwdPage() { var d = UI.draft; if (d.nm === 'pick') nwdPick(S, d); return p3qOn() ? nwdPh(S, d) : nwdPc(S, d); }
/* the button on Home once the season is over */
function nwdBtn(ph) { return '<button class="' + (ph ? 'nwdp' : 'nwdb') + '" data-act="nwd-open"><s>' + p3I('helm') + '</s><span><b>Start a new driver here</b><small>' + (ph ? 'A second career in this world' : 'A second career, your team stays saved') + '</small></span>' + (ph ? '<u></u>' : '') + '</button>'; }

(function () {
  if (typeof A === 'undefined' || typeof render !== 'function' || typeof document === 'undefined') return;
  var on = function () { return UI.screen === 'nwd' && nwdCan(S) && UI.draft && UI.draft.source === S && P3.on && !P3.dead; };
  var r0 = render; render = function () {
    if (UI.screen === 'nwd') { if (on()) { try { var m = document.querySelector('.nwg,.nwk'), k = m && m.dataset.k, y = m ? m.scrollTop : 0, m2 = document.querySelector('.nwp0>.qm'), y2 = m2 ? m2.scrollTop : 0, k2 = m2 && m2.dataset.k; applyTheme(); $app.innerHTML = '<div class="app">' + nwdPage() + '</div>'; m = document.querySelector('.nwg,.nwk'); if (m && m.dataset.k === k) m.scrollTop = y; m2 = document.querySelector('.nwp0>.qm'); if (m2 && m2.dataset.k === k2) m2.scrollTop = y2; return; } catch (e) { p3Fail('new driver', e); } } UI.screen = 'hub'; }
    return r0.apply(this, arguments);
  };
  var h0 = p3HomeRace; p3HomeRace = function (S) { var h = h0.apply(this, arguments); return nwdCan(S) ? h.replace(/(data-v="e1">See your season<\/button>)/, '$1' + nwdBtn(0)) : h; };
  var q0 = p3qHero; p3qHero = function (S) { var h = q0.apply(this, arguments); return nwdCan(S) ? h + nwdBtn(1) : h; };
  A['nwd-open'] = function () {
    if (!nwdCan(S)) return; storeScan(); delete UI.draft; UI.draft = { team: 7 }; A['new'](); var d = draft();
    Object.assign(d, { source: S, first: '', last: '', nat: S.mgr.nat || 'GB', nm: 'new', nk: 'f2', nu: null, arch: 'pace' }); UI.screen = 'nwd'; render(); try { window.scrollTo(0, 0); } catch (e) { }
  };
  A['nwd-x'] = function () { UI.draft = { team: 7 }; UI.screen = 'hub'; UI.mtab = 'hq'; render(); };
  A['nwd-set'] = function (x) { var v = x.v.split('|'); UI.draft[v[0]] = v[1]; render(); };
  A['nwd-look'] = function () { var d = UI.draft; if (p3qOn()) { d.fc = !d.fc; render(); return; } p3eModal('<div class="zdl zall nwdf"><h2>Your face</h2>' + nwdFaces(d, 'nwd-face') + '<div class="zft"><span></span><button class="zbt" data-act="mclose">Close</button></div></div>'); };
  A['nwd-face'] = function (x) { UI.draft.face = +x.v; UI.draft.fc = false; closeModal(); render(); };
  A['nwd-go'] = function () {
    var d = UI.draft; if (nwdBad(S, d)) { render(); return; } delete d.proWorld; delete d.protege; d.sure = false; d.fc = false;
    if (d.nm === 'pick') {
      var x = nwdPick(S, d)[1], p = x.d; Object.assign(d, { protege: p.uid, first: p.name, last: '', nat: p.nat, age: p.age + 1, num: p.num, arch: nwdArch(p), helm: Object.assign({}, p.helm || helmetLivery(p, worldView(S, x.l))), face: fceN(S, p), background: 'scholarship', entryAcademy: p.acad == null ? 7 : p.acad });
    } else { d.age = 16; d.background = 'balanced'; d.entryAcademy = null; d.team = 7; }
    var g = null; try { g = juniorPreview(d); } catch (e) { p3Fail('new driver', e); } if (!g) { delete d.protege; toast('This driver cannot start here. Pick somebody else.'); render(); return; }
    if (d.protege) d.team = progressionPlayer(g).team; d.step = 2; UI.screen = 'new'; render(); try { window.scrollTo(0, 0); } catch (e) { }
  };
  var mine = function () { var d = UI.draft; return d && d.source && d.source.mgr; };
  /* from the helmet back to this page, and out of the creator back to the team */
  var b0 = A['w8-back']; A['w8-back'] = function () { var d = UI.draft; if (UI.screen === 'new' && mine() && d.step === 2 && d.source === S) { if (d.protege) { d.first = ''; d.last = ''; } delete d.protege; delete d.proWorld; UI.screen = 'nwd'; render(); return; } return b0.apply(this, arguments); };
  var m0 = A['menu']; A['menu'] = function () { if (UI.screen === 'new' && mine() && UI.draft.source === S) { A['nwd-x'](); return; } return m0.apply(this, arguments); };
  /* sign: a free slot or nothing. Then a fresh page, so nothing of the team is left in it */
  var g0 = A['new-go']; A['new-go'] = function () { var m = mine(); if (m && !slotFree()) { toast('All ' + STORE_N + ' slots are used. Delete a career on the main menu first.'); return false; } var r = g0.apply(this, arguments); if (m && r !== false && S && !S.mgr) { UI.draft = { team: 7 }; if (STORE.mix) A['continue'](); } return r; };
  document.addEventListener('input', function (e) {
    if (UI.screen !== 'nwd' || !/^w8[fl]$/.test(e.target.id || '')) return; var d = UI.draft, n = document.getElementById('nwd-nm'), b = nwdBad(S, d), F = nwdFoot(S, d), g = document.getElementById('nwd-go'); if (n) n.textContent = p3qOn() ? p3Last({ name: draftName(d) }) : draftName(d); if (g) g.disabled = !!b;
    if (b || !p3qOn()) { var a = document.getElementById('nwd-f1'), c = document.getElementById('nwd-f2'); if (a) { a.textContent = F[0]; c.textContent = F[1]; } } else render2();
  });
  var render2 = function () { var t = offMyTeam(S), a = document.getElementById('nwd-f1'), c = document.getElementById('nwd-f2'); if (a) { a.textContent = 'Your ' + (t ? p3Short(t) : 'manager') + ' career stays saved'; c.textContent = 'Here ' + S.mgr.name + ' is a principal run by the game.'; } };
  document.addEventListener('change', function (e) { if (UI.screen !== 'nwd') return; if (e.target.id === 'nwd-num') { UI.draft.num = +e.target.value; render(); } else if (e.target.id === 'w8n') { UI.draft.nat = e.target.value; render(); } });
})();
