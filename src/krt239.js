'use strict';
/* ===== 3.17 (krt239.js): the pages of krt238: the third part of You, the winter pick, a child who is ready for F3 =====
   Children are shown by their helmets (they have no faces before F3). Styles: src/p3/kt.css. UI.p3pg: kpick, kgo; UI.krc the coach you look at, UI.krm the coach list or the question before closing. */
var KRT_TY = { speed: ['lap', 'Very fast', 'Makes mistakes'], rain: ['rain', 'Quick in the rain', 'Normal when it is dry'], tyre: ['tyre', 'Easy on the tyres', 'Not the fastest lap'], racer: ['flame', 'Loves to fight', 'Makes mistakes'], calc: ['brain', 'Calm, few mistakes', 'Does not like to fight'], all: ['star', 'Good at everything', 'Best at nothing'] };
function krtCol(d) { var c = (d.helm || {}).c1 || '#33416e', w = p3eDist(c, '#ffffff') < 60 ? d.helm.c2 : c; return '--h:' + p3Mix(w, '#ffffff', 0.55) + ';--j:' + p3Mix(w, '#ffffff', 0.42); }
function krtHel(d, s) { return helmetSVG({ name: d.name, id: 0, num: '', helm: d.helm }, s, false); }
function krtStarH(r) { var h = ''; for (var i = 0; i < 5; i++) h += '<svg viewBox="0 0 24 24"><path class="' + (i < r[0] ? 'a' : i < r[1] ? 'b' : 'c') + '" d="M12 1.800l3.100 6.500 7.100.9-5.200 5 1.300 7.100L12 17.800 5.700 21.300 7 14.200 1.800 9.200l7.100-.9z"/></svg>'; return '<span class="sta8" role="img" aria-label="' + (r[0] === r[1] ? p3Pl(r[0], 'star') : r[0] + ' to ' + r[1] + ' stars') + '">' + h + '</span>'; }
function krtLateT(S, d) { var l = krtLate(S, d); return l === 0 ? ['Early or late?', 'Too soon to say'] : l < 0 ? ['An early one', 'At their best by 26'] : l > 1 ? ['Takes the normal time', 'At their best at 27 or 28'] : ['A late one', 'Learns until about 30']; }
function krtHero(a, h, s, x) { return '<section class="kh8" style="grid-area:a"><img class="bg" data-p3="bg_kart" src="' + p3Url('bg_kart') + '" alt=""><div class="t"><small>' + a + '</small><h2>' + h + '</h2><small class="l">' + s + '</small>' + (x || '') + '</div><div class="k">' + p3Img('car_kart|#1f6fd6|#ffffff|#ffd23f', '') + '</div></section>'; }
function krtCoachH(S, i, on, lab) {
  var C = KRT.coach[i]; return '<section class="cdx co8' + (on ? ' on' : '') + '"><h3>' + C.n + '</h3><div class="pr">$' + C.c + 'M<small>a season</small></div><div class="gs">' + krtStarH([Math.max(1, 4 - C.sp), 4]) + '<small>' + C.g + '</small></div>' + ownbLn(p3I('up'), 'F3 rating about ' + C.f3, C.s, '') + ownbBt(on ? lab : 'Choose', 'krt-co', i, on ? 'k' : '') + '</section>';
}
function krtPitch(S, ph) {
  var c = UI.krc == null ? 1 : UI.krc, ok = krtCash(S) >= KRT.build, h = krtHero('From your own money', 'Open a kart club', 'Children of 13 to 15 from your country. At 16 they go to F3.'), co = KRT.coach.map(function (_, i) { return krtCoachH(S, i, i === c, 'Chosen'); }).join('');
  var pay = '<div class="by8">' + ownbLn(p3I('coin'), 'To build it', 'You have ' + ownbM(krtCash(S)) + ' at home', '$' + KRT.build + 'M') + ownbBt(ok ? 'Open the club for $' + KRT.build + 'M' : 'You need $' + KRT.build + 'M', 'krt-open', c, 'rd', !ok) + '<small class="c">The coach is paid from next season</small></div>';
  var w = '<h3>What it is</h3>' + ownbLn(p3I('cal'), 'One child every winter', 'The coach shows you three', '') + ownbLn(p3I('deal'), 'They follow you', 'Also to your next team', '') + ownbLn(p3I('coin'), 'They drive for less', '30% under the normal pay', '') + ownbLn(p3I('warn'), 'Most will not make it', 'About one in three gets to F1', '');
  return ph ? h + co + '<section class="cdx">' + pay + '</section><section class="cdx">' + w + '</section>' : '<div class="kg8">' + h + '<div class="lo8 n3">' + co + '</div><section class="cdx sd8">' + w + pay + '</section></div>';
}
function krtKidH(S, d) {
  var over = krtOver(S), n = 16 - d.age, l = krtLateT(S, d), nw = d.in > S.season;
  return '<section class="cdx kd8" style="' + krtCol(d) + '"><div class="hd"><i>' + krtHel(d, 90) + '</i><div><h3>' + esc(d.name) + '</h3><small>' + d.age + ' years, ' + (nw ? 'starts next season' : 'F3 ' + (n === 1 ? 'next season' : 'in ' + p3Pl(n, 'year'))) + '</small>' + krtStarH(krtStars(S, d)) + '</div></div><div class="rd8">' + ['13', '14', '15', 'F3'].map(function (q, i) { return '<span class="' + (i < d.age - 13 ? 'y' : i === d.age - 13 ? 'n' : '') + '">' + q + '</span>'; }).join('') + '</div>' + ownbLn(p3I(KRT_TY[d.ty][0]), KRT_TY[d.ty][1], l[0] === 'Early or late?' ? 'Early or late: too soon to say' : l[1], '') + '<div class="lab">What they work on<small>+' + KRT.focus + ' a year</small></div><div class="sg">' + KRT.work.map(function (w, i) { return '<button class="' + (i === d.f ? 'on' : '') + '" aria-pressed="' + (i === d.f) + '" data-act="krt-w" data-v="' + d.k + '|' + i + '">' + w[1] + '</button>'; }).join('') + '</div></section>';
}
function krtClub(S, ph) {
  var k = krt(S), need = krtNeed(S), g = krtGrads(S), C = KRT.coach[k.c], m = UI.krm, no = !k.kids.length;
  var h = krtHero(esc(k.name) + ', since S' + k.s, 'Your kart club', need === 'kgo' ? esc(g[0].name) + ' is ready for F3.' : need ? 'The coach has three children for you.' : no ? 'Nobody trains here yet.' : (k.kids.length === 1 ? "1 child" : k.kids.length + " children") + ' in the club.', need ? '<button class="bt9 rd" data-act="krt-go">' + (need === 'kgo' ? 'Decide now' : 'See the three') + '</button>' : '');
  var mid = m === 'co' ? KRT.coach.map(function (_, i) { return krtCoachH(S, i, i === k.c, 'Your coach'); }).join('') : no ? '<section class="cdx em8"><i>' + p3I('cal') + '</i><h3>' + (need ? 'Your first child' : k.pick === S.season || S.round === 0 && k.s < S.season ? 'Nobody this year' : 'The first child comes soon') + '</h3><small>' + (need ? 'The coach has found three. You take one.' : k.pick === S.season ? 'The coach looks again after the next season.' : 'After the last race the coach shows you three. You take one.') + '</small></section>' : k.kids.map(function (d) { return krtKidH(S, d); }).join('');
  var L = k.out.slice().reverse().map(function (x) { return { x: x, w: krtWhere(S, x) }; }).sort(function (a, b) { return b.w.r - a.w.r; }).slice(0, 4), out = '<h3>From your club</h3>' + (L.length ? L.map(function (q) { var d = q.w.d; return '<div class="ln9 ot8"' + (q.w.r ? ' role="button" tabindex="0" data-act="sct-open" data-v="' + q.x.u + '"' : '') + '><s>' + krtHel({ name: q.x.n, helm: q.x.h }, 40) + '</s><span><b>' + esc(q.x.n) + '</b><small>' + esc(q.w.t) + '</small></span><em class="' + (q.w.r >= 80 ? 'g' : '') + '">' + (q.w.r || '–') + '</em></div>'; }).join('') : '<small class="e">Nobody has left for F3 yet.</small>');
  var co = '<h3>The coach</h3>' + ownbLn(p3I('you'), C.n, k.less === S.season ? 'The one before cost too much' : C.g, '$' + C.c + 'M') + ownbLn(p3I('coin'), 'Your money at home', 'It pays the coach', ownbM(krtCash(S)), krtCash(S) < C.c ? 'r' : '');
  var bt = '<div class="by8 b">' + (m === 'x' ? '<small>The children go to another club. To open again costs $' + KRT.build + 'M.</small>' + ownbBt('Yes, close it', 'krt-x', 1, 'rd') + ownbBt('Keep it', 'krt-m', '') : ownbBt(m === 'co' ? 'Done' : 'Change the coach', 'krt-m', m === 'co' ? '' : 'co', m === 'co' ? 'k' : '') + ownbBt('Close the club', 'krt-m', 'x')) + '</div>';
  return ph ? h + mid + '<section class="cdx">' + out + '</section><section class="cdx">' + co + bt + '</section>' : '<div class="kg8 c">' + h + '<div class="lo8 n' + (m === 'co' ? 3 : Math.max(1, k.kids.length)) + '">' + mid + '</div><section class="cdx sd8">' + out + '<div style="height:12px;flex:none"></div>' + co + bt + '</section></div>';
}
function krtTab(S, ph) { p3Url('bg_kart'); var h = krt(S) ? krtClub(S, ph) : krtPitch(S, ph); return ph ? '<div class="by bp krx">' + h + '</div>' : '<div class="by krx">' + h + '</div>'; }
function krtPg(S, a, b, g, body, f1, f2, B) { var t = offMyTeam(S); return p3qOn() ? ownbPh(t, a, b, body, [f1, f2], B).replace('class="by bp"', 'class="by bp krx"') : ownbPc(t, a, b, g + ' krx', body, f1, f2, B); }
function krtPick(S) {
  var k = krt(S), L = krtL(S); return krtPg(S, esc(k.name), 'Pick one', 'kp8', L.map(function (d, i) { var T = KRT_TY[d.ty], l = krtLateT(S, d); return '<section class="cdx ki8" style="' + krtCol(d) + '"><div class="tp"><u>' + d.age + ' years</u>' + krtHel(d, 220) + '</div><div class="bd"><h3>' + p3Flag(d.nat, 'class="fg"') + esc(d.name) + '</h3><div class="rx8"><small>Could be</small>' + krtStarH(krtStars(S, d)) + '</div>' + ownbLn(p3I(T[0]), T[1], T[2], '') + ownbLn(p3I('cal'), l[0], l[1], '') + ownbBt('Take ' + esc(d.name.split(' ')[0]), 'krt-take', i, 'rd') + '</div></section>'; }).join(''),
    'You can take one', 'The other two go to another club.', [['None of them', 'krt-take', 'x', -1]]);
}
function krtReady(S) {
  var k = krt(S), d = krtGrads(S)[0], t = offMyTeam(S), why = krtAcad(S), o = p3eDist(t.color, '#2f86c9') > 90 ? '#2f86c9' : '#e0672b', n = S.season - d.in + 1;
  var a = '<section class="cdx ki8" style="' + krtCol(d) + '"><div class="tp"><u>Now 15 years</u>' + krtHel(d, 260) + '</div><div class="bd"><h3>' + p3Flag(d.nat, 'class="fg"') + esc(d.name) + '</h3><small>' + p3Pl(n, 'season') + ' in your club</small><div class="rx8"><small>Could be</small>' + krtStarH(krtStars(S, d)) + '</div><div class="rx8"><small>Rating now</small><b class="bn">' + ovr(d) + '</b></div></div></section>';
  var bx = function (T, s, L, car, c, b) { return '<section class="cdx ro8"><div class="cp8" style="--h:' + p3Mix(c, '#ffffff', 0.5) + ';--j:' + p3Mix(c, '#ffffff', 0.36) + '">' + car + '</div><h3>' + T + '</h3><small>' + s + '</small>' + L.map(function (y) { return ownbLn(p3I(y[0]), y[1], y[2], ''); }).join('') + b + '</section>'; };
  var x = bx('Into your team\'s academy', esc(p3Short(t)) + ' pay, and train them on', [['coin', '$' + ACD.cost + 'M a season', 'From the team, not from you'], ['up', 'They learn faster', 'Your simulator helps'], ['deal', 'They say yes to this team', '30% under the normal pay'], ['warn', 'They stay if you leave', 'Later they may say no to you']], p3Car(t, 'side', ''), t.color, ownbBt(why || 'To the academy', 'krt-f3', d.k + '|2', 'rd', !!why));
  var y = bx('On their own', 'You only watch', [['coin', 'Costs nothing', 'The F3 team pays'], ['up', 'They learn as usual', 'No simulator'], ['deal', 'They say yes to you', 'At any team, 30% under the normal pay'], ['warn', 'Others may take them first', 'Ask as soon as they are free']], p3Img('car_side|' + o + '|#ffffff|#151a33', ''), o, ownbBt('On their own', 'krt-f3', d.k + '|1', 'k'));
  return krtPg(S, esc(k.name), 'Ready for F3', 'kr8', a + x + y, esc(d.name) + ' starts in F3 next season', 'At 16 years. You decide how.', [['Later', 'krt-later', '']]);
}
/* the story pack: what you see on the page, nothing more (potential only as the coach's range) */
function krtPack(S) {
  var k = S.mgr && S.mgr.krt, L = []; if (!k) return ''; var C = KRT.coach[k.c], star = function (d) { var r = krtStars(S, d); return 'the coach sees ' + r[0] + ' to ' + r[1] + ' stars of 5'; }, kd = function (d) { var l = krtLateT(S, d); return d.name + ' (' + d.nat + ', ' + d.age + '): ' + KRT_TY[d.ty][1].toLowerCase() + ', ' + KRT_TY[d.ty][2].toLowerCase() + '; ' + star(d) + '; ' + l[0].toLowerCase() + (/\?/.test(l[0]) ? ' ' : ', ') + l[1].toLowerCase(); };
  if (k.shut) L.push('My kart club ' + k.name + ' is closed since S' + k.shut + '.');
  else {
    L.push(k.name + ', my own kart club since S' + k.s + ', paid with my own money, not by the team. Children of 13 to 15 from ' + natName(krtNat(S)) + '. Coach: ' + C.n.toLowerCase() + ', $' + C.c + 'M a season.');
    L.push(k.kids.length ? 'Training there now:' : 'Nobody trains there now.'); k.kids.forEach(function (d) { L.push('- ' + kd(d) + '; ' + (d.in > S.season ? 'starts in S' + d.in : 'here since S' + d.in) + '; works on ' + KRT.work[d.f][1].toLowerCase() + (d.age >= 15 ? '; 16 and in F3 in S' + (d.in > S.season ? d.in + 1 : S.season + 1) + (d.go ? ', ' + (d.go === 2 ? 'in the academy of ' + S.teams[d.to].name : 'on their own') : '') : '')); });
    var W = krtL(S); if (W.length) { L.push('This winter the coach shows me three, I can take one:'); W.forEach(function (d) { L.push('- ' + kd(d)); }); }
  }
  if (k.out.length) { L.push('Left my club for F3:'); k.out.slice(-12).reverse().forEach(function (x) { var w = krtWhere(S, x); L.push('- ' + x.n + ', F3 from S' + x.s + '; now: ' + w.t + (w.r ? ', rating ' + w.r : '')); }); }
  return L.join('\n');
}
(function () {
  if (typeof storyPackText === 'function') { var t0 = storyPackText; storyPackText = function (scope) {
    var t = t0.apply(this, arguments), x = ''; if (scope === 'hof' || typeof mgrOn !== 'function' || !mgrOn(S)) return t; try { x = krtPack(S); } catch (e) { p3Fail('kart club pack', e); } if (!x) return t;
    var at = t.indexOf(scope === 'review' ? '## HEADLINES' : '## NEWS'), c = '## MY KART CLUB\n' + x + '\n\n'; return at >= 0 ? t.slice(0, at) + c + t.slice(at) : t + '\n' + c;
  }; }
  if (typeof A === 'undefined' || typeof P3 === 'undefined') return;
  var top = function () { try { window.scrollTo(0, 0); } catch (e) { } }, tab = function () { UI.p3pg = ''; UI.krw = 0; UI.screen = 'hub'; UI.mtab = 'you'; P3.st.sub.you = 'kart'; P3.st.sh = ''; };
  P3.pages.you.subs.push(['kart', 'Kart club']); P3.ph.you.subs.push(['kart', 'Kart club']); P3.pages.you.css.push('kt');
  var h0 = P3.pages.you.html; P3.pages.you.html = function (S, t, s) { if (s !== 'kart') return h0.apply(this, arguments); return '<div class="cg">' + p3Tabs('you') + krtTab(S, 0) + '</div>'; };
  var q0 = P3.ph.you.html; P3.ph.you.html = function (S, t, s) { if (s !== 'kart') return q0.apply(this, arguments); return [krtTab(S, 1), '']; };
  var ps0 = p3Style; p3Style = function (L) { return ps0.call(this, L.indexOf('by') >= 0 && L.indexOf('kt') < 0 || L.indexOf('ph') >= 0 && L.indexOf('kt') < 0 ? L.concat('kt') : L); };
  var td0 = p3Todo; p3Todo = function (S, t) { var r = td0.apply(this, arguments); try { var n = krtNeed(S); if (n) r.need.push(['grad', n === 'kgo' ? krtGrads(S)[0].name + ' is ready for F3' : 'Three children at your kart club', n === 'kgo' ? 'Decide how they start' : 'You can take one', 'data-act="krt-go"', 1]); } catch (e) { p3Fail('kart club', e); } return r; };
  var r0 = render; render = function () {
    var g = UI.p3pg; if (S && UI.screen === 'hub' && (g === 'kpick' || g === 'kgo')) try {
      if (p3eOn(S) && !UI.mw && offMyTeam(S) && krtNeed(S)) { g = UI.p3pg = krtNeed(S); var q = document.querySelector('.qm'), k = q && q.dataset.k, y = q ? q.scrollTop : 0; mgrGhost(S); applyTheme(); var h = g === 'kgo' ? krtReady(S) : krtPick(S); $app.innerHTML = '<div class="app">' + h + '</div>'; q = document.querySelector('.qm'); if (q && q.dataset.k === k) q.scrollTop = y; return; }
      UI.p3pg = '';
    } catch (e) { p3Fail('kart club', e); UI.p3pg = ''; }
    return r0.apply(this, arguments);
  };
  /* the winter button comes here first when something is open, and goes on after the last answer */
  var next = function () { save(); var n = krtNeed(S); if (n) { UI.p3pg = n; render(); top(); return; } if (UI.krw) { UI.krw = 0; UI.p3pg = ''; A['mgr-winter']({}); return; } tab(); render(); top(); };
  var w0 = A['mgr-winter']; if (w0) A['mgr-winter'] = function () { try { var n = S && p3eOn(S) && (offMyTeam(S) || own4(S)) && krtNeed(S); if (n) { UI.krw = 1; UI.p3pg = n; UI.screen = 'hub'; render(); top(); return; } } catch (e) { p3Fail('kart club', e); } return w0.apply(this, arguments); };
  A['krt-go'] = function () { UI.krw = 0; UI.p3pg = krtNeed(S); render(); top(); };
  A['krt-take'] = function (d) { if (krtTake(S, +d.v)) next(); }; A['krt-f3'] = function (d) { var v = d.v.split('|'); if (krtGo(S, v[0], +v[1])) next(); };
  A['krt-later'] = function () { tab(); render(); top(); };
  A['krt-co'] = function (d) { if (krt(S)) { if (krtCoach(S, +d.v)) save(); } else UI.krc = +d.v; render(); }; A['krt-open'] = function (d) { if (krtOpen(S, +d.v)) { UI.krm = ''; save(); render(); top(); toast('Your kart club is open.'); } };
  A['krt-m'] = function (d) { UI.krm = d.v || ''; render(); }; A['krt-x'] = function () { UI.krm = ''; if (krtShut(S)) save(); render(); top(); }; A['krt-w'] = function (d) { var v = d.v.split('|'); if (krtWork(S, v[0], +v[1])) save(); render(); };
  var x0 = A['ownb-x']; A['ownb-x'] = function () { if (UI.p3pg === 'kpick' || UI.p3pg === 'kgo') { tab(); render(); top(); return; } return x0.apply(this, arguments); };
  var g0 = A['p3-go']; if (g0) A['p3-go'] = function () { UI.krm = ''; return g0.apply(this, arguments); };
})();
