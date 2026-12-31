'use strict';
/* ===== 3.0 On a phone: the end of the season, the winter, the new car, job offers, no team, the menu, a new manager, saves =====
   The computer pages (p3e203, p3m204) already hold the right words, numbers and buttons. Each is built as before, then its pieces are
   laid out again for a small screen, so both always say the same thing. Styles: src/p3/en.css. */
function p3wQ(h) {
  var e = document.createElement('template'); e.innerHTML = h; var r = e.content;
  return { one: function (s) { return r.querySelector(s); }, all: function (s) { return [].slice.call(r.querySelectorAll(s)); }, o: function (s) { var x = r.querySelector(s); return x ? x.outerHTML : ''; }, i: function (s) { var x = r.querySelector(s); return x ? x.innerHTML : ''; } };
}
var P3_WST = ['Season', 'Awards', 'Winter', 'New car'];
function p3wV(v) { return p3qSet('wv|' + v); }
function p3wTop(q) {
  var li = q.all('.kst li'), j = li.map(function (x) { return x.classList.contains('nw2'); }).indexOf(true), w = q.one('.wth');
  return '<header class="pht vht"><div class="ph1"><span><small>' + q.i('.kwl small') + '</small><b>' + q.i('.kwl b') + '</b></span></div>' + (w ? '<div class="wwt">' + q.o('.wth .zlg') + '<b>' + q.i('.wth small') + '</b></div>' : '<div class="wwt"></div>') + '<button class="phm" ' + p3wV('menu') + ' aria-label="Menu"><svg viewBox="0 0 24 24" fill="none"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button></header>' +
    (li.length ? '<ol class="vst">' + P3_WST.map(function (x, i) { return '<li class="' + (i < j ? 'd' : i === j ? 'n' : '') + '"' + (i === j ? ' aria-current="step"' : '') + '>' + x + '</li>'; }).join('') + '</ol>' : '');
}
/* the bar at the bottom: drop = actions that have their own place on this page */
function p3wFoot(q, drop, say) {
  var B = q.all('.kac button').filter(function (b) { return (drop || []).indexOf(b.dataset.act + '|' + (b.dataset.v || '').split('|')[0]) < 0; });
  return '<footer class="vft">' + (say ? '<p><b>' + q.i('.kac b') + '</b><small>' + q.i('.kac small') + '</small></p>' : '') + '<div>' + B.map(function (b) { return b.outerHTML; }).join('') + '</div></footer>';
}
function p3wMenu(q) {
  var row = function (ic, a, b, act) { return '<button class="qrw2" ' + act + '><s>' + ic + '</s><span><b>' + a + '</b><small>' + b + '</small></span><u></u></button>'; }, at = function (b) { return 'data-act="' + b.dataset.act + '" data-v="' + (b.dataset.v || '') + '"'; };
  return p3qSheet('<div class="qhh1"><h2>Menu</h2><button class="qx" ' + p3wV('') + ' aria-label="Close"></button></div>' + q.all('.rtp .pwm').filter(function (b) { return b.dataset.act !== 'menu'; }).map(function (b) { var sp = b.dataset.act === 'spb-dl'; return row(p3I(sp ? 'news' : b.dataset.act === 'p3-end' ? 'watch' : 'cal'), b.innerHTML, sp ? 'As text, to keep or to share' : b.dataset.act === 'p3-end' ? 'The offer stays open until the first race' : 'Results, table and calendar', at(b)); }).join('') +
    row(P3_BOX, 'Saves and settings', 'Save to a file, sound, look', 'data-act="p3-set-open"') + row(p3I('flag'), 'Main menu', 'Your career is saved', 'data-act="menu"'));
}
function p3wShow(t, cls, q, body, foot, sheet, css) {
  p3Load(); p3Url('bg_track'); p3Style(['dlg', 'ph', 'vw', 'en'].concat(css || []));
  return '<div class="ph vw en ' + cls + '" style="' + p3Vars(t) + '">' + p3wTop(q) + '<main class="qm">' + body + '</main>' + foot + (P3.st.wv === 'menu' ? p3wMenu(q) : sheet || '') + '</div>';
}
function p3wSheet(ttl, body) { return p3qSheet('<div class="qhh1"><h2>' + ttl + '</h2><button class="qx" ' + p3wV('') + ' aria-label="Close"></button></div>' + body, 'vfull').replace(/data-act="p3-qx"/g, p3wV('')); }
function p3wTile(ic, a, b, v) { return '<button class="wtl" ' + p3wV(v) + '><s>' + p3I(ic) + '</s><span><b>' + a + '</b><small>' + b + '</small></span></button>'; }
/* ---------- your season ---------- */
function p3wSeason(S, t) {
  var q = p3wQ(p3eSeason(S, t)), T = teamStandings(S), R = p3Races(S), ds = mhqMyDrivers(S, t).slice(0, 2), sh = '', v = P3.st.wv;
  if (v === 'tab') sh = p3wSheet('Final table', '<div class="wtb">' + q.all('.ztr').map(function (x) { return x.outerHTML; }).join('') + '</div>');
  if (v === 'rbr') {
    var C = [p3Ink(t.color), '#0f7f7c']; if (p3eDist(C[0], C[1]) < 60) C[1] = '#151a33';
    var pos = function (r, d) { var x = r.c.filter(function (c) { return c[7] ? c[7] === d.uid : c[0] === d.name; })[0]; return !x ? '–' : x[2] ? '<b class="' + (x[2] <= 10 ? 'pt' : '') + '">' + p3Ord(x[2]) + '</b>' : '<b class="ot">Out</b>'; };
    sh = p3wSheet('Race by race', '<div class="wch">' + q.o('.zgr svg').replace('0 0 880 386', '-14 0 822 398') + '</div><div class="wrr"><p><span></span>' + ds.map(function (d, i) { return '<strong style="color:' + C[i] + '">' + esc(p3Last(d)) + '</strong>'; }).join('') + '</p>' + R.map(function (r, i) { return '<p><span>' + p3FlagC(r.ci) + esc(p3Gp((circuitFor(S, r.ci) || CIRCUITS[r.ci]).name)) + '</span>' + ds.map(function (d) { return pos(r, d); }).join('') + '</p>'; }).join('') + '</div>');
  }
  return p3wShow(t, 'e-1', q, q.o('.zhr') + q.o('.zbd') + '<section class="qc gr1 wls">' + p3qH('What it brings you') + '<div class="zmo">' + q.i('.zmo') + '</div></section><div class="qg2">' + p3wTile('cup', 'Final table', esc(p3Short(T[0])) + ' won', 'tab') + p3wTile('flag', 'Race by race', 'All ' + R.length + ' races', 'rbr') + '</div>', p3wFoot(q, ['p3-go|sea']), sh);
}
/* ---------- awards ---------- */
function p3wAwards(S, t) {
  var q = p3wQ(p3eAwards(S, t)), need = !!q.one('.kac [data-act="p3-end"]'), mine = !!q.one('.ywn');
  var st = '<section class="wst' + (mine ? ' mn' : '') + '"><div class="wbm"></div>' + q.o('.yst>.cf') + '<div class="wt">' + q.i('.yl') + '</div><div class="ypd">' + q.i('.ypd') + '</div></section>', yr = q.one('.yr'), C = q.all('.ya').slice(0, 3);
  st += '<section class="wbt' + (mine ? ' dc' : '') + '" style="' + (yr ? yr.getAttribute('style') || '' : '') + '">' + q.i('.yr') + '</section>';
  if (C.length) st += '<div class="wya" style="grid-template-columns:repeat(' + C.length + ',minmax(0,1fr))">' + C.map(function (x) { return '<button class="' + x.className + '" data-l="' + x.dataset.l + '" data-act="p3-awall">' + x.innerHTML.replace(/<(\/?)p>/g, '<$1em>') + '</button>'; }).join('') + '</div>';
  return p3wShow(t, 'e-2', q, p3eGrad() + st, p3wFoot(q, need ? ['p3-awall|'] : [], need));
}
/* ---------- the winter ---------- */
function p3wWinter(S, t, w) {
  var q = p3wQ(p3eWinter(S, t, w)), v = /^(grid|new)$/.test(P3.st.wv) ? P3.st.wv : 'you', sec = q.all('.zs3>section'), pr = sec[3], ru = sec[4], f = sec[2], h = function (x) { var a = x.querySelector('h4'), s = a.querySelector('small'), r = s ? s.innerHTML : ''; if (s) s.remove(); return p3qH(a.innerHTML, r); };
  var body = p3qSeg([['you', 'Your team'], ['grid', 'The grid'], ['new', 'Also new']], v, 'wv');
  if (v === 'you') body += '<section class="qc gr1 wls">' + p3qH('What the winter changed') + '<div class="zmo">' + q.i('.zyo .zmo') + '</div></section>' + (f && f.querySelector('.zf3 p') ? '<section class="qc wfc">' + h(f) + f.querySelector('.zf3').innerHTML + '</section>' : '');
  else if (v === 'grid') body += '<section class="qc gr1 qp0 wgd">' + h(q.one('.zgd')) + '<div>' + q.i('.zgx') + '</div></section>';
  else body += '<section class="qc wls">' + h(pr) + '<div class="zmo">' + pr.querySelector('.zmo').innerHTML + '</div></section><section class="qc wls" style="' + (ru.getAttribute('style') || '') + '">' + h(ru) + '<div class="zmo">' + ru.querySelector('.zmo').innerHTML + '</div></section>';
  return p3wShow(t, 'e-3', q, body, p3wFoot(q));
}
/* ---------- the new car ---------- */
function p3wCar(S, t, w) {
  var q = p3wQ(p3eCarPg(S, t, w)), v = P3.st.wv === 'mean' ? 'mean' : 'pace', hh = !!q.one('.kac [data-v="hh"]');
  var body = q.o('.zla') + '<section class="qc wpt">' + p3qH('Part by part', 'Place out of ' + S.teams.length) + q.o('.zp4') + '</section>' + p3qSeg([['pace', 'Car pace'], ['mean', 'What this means']], v, 'wv');
  body += v === 'pace' ? '<section class="qc gr1 qp0 wpc">' + q.all('.zpr').map(function (x) { return x.outerHTML; }).join('') + '</section>' : '<section class="qc wls"><div class="zmo">' + q.i('.zmo') + '</div></section>';
  return p3wShow(t, 'e-4', q, body, p3wFoot(q, [], hh));
}
/* ---------- one or two teams side by side ---------- */
function p3wDuel(S, t, html, cls) {
  var q = p3wQ(html), Z = q.all('.ztm'), wait = !!q.one('.zwait'), L = q.all('.zmc .zrs>div').slice(1), V = Z.map(function (z) { return [].slice.call(z.querySelectorAll('.zrs>div')); }), X = wait ? [Z[0]] : Z;
  var card = function (z) { var p = z.querySelector('.ztp'); return '<div class="wtm" style="' + p.getAttribute('style') + '"><i>' + p.querySelector('i').innerHTML + '</i><small>' + p.querySelector('small').innerHTML + '</small><h2>' + p.querySelector('h3').innerHTML + '</h2><div class="wcx">' + z.querySelector('.zcr').innerHTML + '</div></div>'; };
  var body = '<section class="wvs' + (wait ? ' one' : '') + '">' + X.map(card).join('') + '</section><section class="qc wdu' + (wait ? ' one' : '') + '"><div class="dv">' + X.map(function (z, i) { return '<div>' + V[i][0].innerHTML + '</div>'; }).join('') + '</div>' +
    L.map(function (l, i) { var c = function (k) { var x = V[k][i + 1]; return '<b class="' + (x.classList.contains('w') ? 'w' : '') + '">' + x.textContent + '</b>'; }; return wait ? '<p><span>' + l.innerHTML + '</span>' + c(0).replace(' class="w"', '') + '</p>' : '<p>' + c(0) + '<span>' + l.innerHTML + '</span>' + c(1) + '</p>'; }).join('') + '</section>';
  body += '<div class="qwr wsy"><s>' + p3I(cls === 'hh' ? 'deal' : 'fb') + '</s><span><b>' + q.i('.kac b') + '</b><small>' + (wait ? q.i('.zwait p') + ' ' + q.i('.zwait strong') : q.i('.kac small')) + '</small></span></div>';
  body += '<div class="wln">' + q.all('.kac button').concat(q.all('.zlt button')).map(function (b) { return b.outerHTML; }).join('') + '</div>';
  return p3wShow(t, 'e-5', q, body, '<footer class="vft wtk"><div>' + (wait ? q.all('.zch button').reverse() : q.all('.zch button')).map(function (b) { return b.outerHTML; }).join('') + '</div></footer>');
}
/* ---------- no team ---------- */
function p3wWait(S) {
  var q = p3wQ(p3eWait(S)), me = q.one('.zme'), nx = q.all('.znx .b button'), sec = q.all('.zwt>section');
  var body = '<section class="wme"><span class="fc">' + q.i('.zme .zh') + '</span><div><small>' + me.querySelector('small').innerHTML + '</small><h2>' + q.i('.zme h2').replace('<br>', ' ') + '</h2>' + q.o('.zme .tw7') + '</div></section>';
  var sm = [].slice.call(me.children).filter(function (x) { return x.tagName === 'SMALL'; }).slice(1), yx = me.querySelector('.zyx'); body += '<section class="qc wyr">' + (sm[0] ? '<b>' + sm[0].innerHTML + '</b>' : '') + (yx ? yx.outerHTML : '') + (sm[1] ? '<small>' + sm[1].innerHTML + '</small>' : '') + '</section>';
  var w = sec[2], h = w.querySelector('h4'), hs = h.querySelector('small'), r = hs.innerHTML; hs.remove(); body += '<section class="qc gr1 qp0 wwh">' + p3qH(h.innerHTML, r) + '<div>' + [].map.call(w.querySelectorAll('.zcn'), function (x) { return x.outerHTML; }).join('') + '</div></section>';
  body += '<div class="wln">' + q.o('.zme .zbt') + q.o('.rtp [data-act="p3-classic"]') + '</div>';
  var ns = sec[1].children;
  return p3wShow(p3eVT(S), 'e-6', q, body, '<footer class="vft"><p><b>' + ns[1].innerHTML + '</b><small>' + (/^Next/.test(ns[0].innerHTML) ? ns[0].innerHTML + ', ' + ns[2].innerHTML : ns[2].innerHTML) + '</small></p><div>' + nx.reverse().map(function (b) { return b.outerHTML.replace('zbt go2', 'yes').replace('zbt', ''); }).join('') + '</div></footer>');
}
/* ---------- the opening menu, a new manager, saves and settings ---------- */
function p3wHome() {
  var q = p3wQ(p3mMenu()), t = p3mTeam(p3mCar(loadSave())); p3Load(); p3Url('bg_track'); p3Style(['dlg', 'ph', 'vw', 'en']);
  return '<div class="ph vw en e-m" style="' + p3Vars(t) + '"><div class="wmu zsl"><h1>Grid to<br><span>Glory</span></h1><i class="kr1">' + q.o('.zkr') + '</i>' + '<div class="zsn">' + q.i('.zsn') + '</div><p>' + q.i('.zve') + '</p></div>' + sltSheet() + '</div>';
}
function p3wNew() {
  var q = p3wQ(p3mNew()), t = p3mTeam(p3mCar(loadSave())), wn = q.o('.zps .zwn');
  q.all('.zb3 button').forEach(function (b) { var p = b.querySelectorAll('.bx>p'); if (p[0]) p[0].remove(); });
  return p3wShow(t, 'e-7', q, '<section class="wps" id="p3-me">' + q.i('#p3-me') + '</section><section class="qc wfm">' + q.o('.zin') + '</section><section class="qc wbg">' + p3qH('What did you do before?') + q.o('.zb3') + '</section>' + (wn || p3qNote('fb', 'Two teams want to talk', 'You pick your first team after this.')), p3wFoot(q));
}
function p3wSet() {
  var q = p3wQ(p3mSet()), t = p3mTeam(p3mCar(loadSave())), s = q.all('.zsv>section'), z = q.one('.zdz span'); if (z) z.innerHTML = z.innerHTML.replace('Drop a save file here, or choose one', 'Choose a save file');
  return p3wShow(t, 'e-8', q, '<section class="qc wst8">' + s[0].innerHTML + '</section><section class="qc wst8">' + s[1].innerHTML + '</section>', '<footer class="vft"><div><button data-act="menu">Back to the menu</button></div></footer>');
}
/* ---------- wiring ---------- */
(function () {
  if (typeof A === 'undefined' || typeof render !== 'function') return;
  var fresh = function (k) { if (P3.st.wS !== k) { P3.st.wS = k; P3.st.wv = ''; } };
  var h0 = vMhq; vMhq = function () {
    if (p3qOn() && p3eOn(S)) { var g = p3ePage(S), t = offMyTeam(S), w = S.mgr.p3w; if (g) { try { fresh(g); if (typeof mgrGhost === 'function') mgrGhost(S); return g === 'e1' ? p3wSeason(S, t) : g === 'e2' ? p3wAwards(S, t) : g === 'e3' ? p3wWinter(S, t, w) : g === 'e4' ? p3wCar(S, t, w) : p3wDuel(S, t, p3eHead(S, t), 'hh'); } catch (e) { p3Fail('phone ' + g, e); UI.p3pg = ''; } } }
    return h0.apply(this, arguments);
  };
  var m0 = vMgr; vMgr = function () {
    if (p3qOn() && p3eOn(S) && !offMyTeam(S) && !UI.p3old) { try { mgrGhost(S); var o = S.mgr.open || S.mgr.offer; fresh(o ? 'first' : 'wait'); return o ? p3wDuel(S, p3eVT(S), p3eFirst(S), '') : p3wWait(S); } catch (e) { p3Fail('phone no team', e); P3.dead = P3.dead || 'phone'; } }
    return m0.apply(this, arguments);
  };
  var tr = function (n, fn, old) { if (p3qOn()) { try { fresh(n); return fn(); } catch (e) { p3Fail('phone ' + n, e); } } return old(); };
  var u0 = vMenu; vMenu = function () { var a = arguments, me = this; return tr('menu', p3wHome, function () { return u0.apply(me, a); }); };
  var n0 = vMgrNew; vMgrNew = function () { var a = arguments, me = this; return tr('new', p3wNew, function () { return n0.apply(me, a); }); };
  var r0 = render; render = function () {
    if (UI.screen === 'p3set' && p3qOn()) { try { fresh('set'); applyTheme(); $app.innerHTML = '<div class="app">' + p3wSet() + '</div>'; return; } catch (e) { p3Fail('phone settings', e); } }
    var m = document.querySelector('.ph.en>.qm'), y = m ? m.scrollTop : 0, k = P3.st.wS + P3.st.wv, out = r0.apply(this, arguments); if (y && k === P3.st.wS + P3.st.wv) { m = document.querySelector('.ph.en>.qm'); if (m) m.scrollTop = y; }
    return out;
  };
  var o0 = p3eModal; p3eModal = function (html) { if (!p3qOn()) return o0.apply(this, arguments); showModal(html.replace('Click one', 'Tap one')); var b = document.querySelector('.modal .mbox'); if (b) { b.classList.add('p3b', 'enx'); b.setAttribute('style', p3Vars(UI.screen === 'p3set' || !S || !S.mgr || !S.teams ? p3mTeam(p3mCar(loadSave())) : p3eVT(S))); } };
})();
