'use strict';
/* ===== 3.17 (krt238.js): your kart club, the rules. The pages are krt239.js =====
   Built and paid from the principal's own wallet (S.wallet), never from the team, so it stays with you when you change team. S.mgr.krt.
   Children   after the last race the coach shows three of 13 to 15 from your own country, you take one or nobody. Potential is drawn as for
              every junior (newJunior): money never moves it. What you see is a range of stars: KRT.coach[].sp wide, one star narrower after
              every winter in the club, never one exact star. The same child always shows the same range.
   Winter     a child learns like any other, plus the coach's extra (up), and KRT.focus points in what they worked on. At 16 they take one of
              the seats F3 gives to new drivers anyway (worldRookie), so no grid gets bigger.
   Then       d.krt 1: on their own. They always say yes to you when the market lets you ask. d.krt 2: in your team's academy (its rules,
              its money); they say yes to that team, and at another team of yours they are like everybody else. Both drive for KRT.pay less.
   Nobody answers (no team, or the winter starts without the page): the coach takes the child with the best range, and at 16 they race alone.
   The three children come from the career's name and season, not from the game's dice. */
var KRT = { v: 1, build: 12, focus: 3, pay: 0.7, keep: 30,
  coach: [{ n: 'A local coach', c: 2, sp: 3, up: 0, f3: 62, g: 'A wide guess', s: 'Like most at 16' }, { n: 'A former racer', c: 5, sp: 2, up: 1.75, f3: 65, g: 'A good guess', s: 'Three better than most' }, { n: 'Best in the country', c: 9, sp: 1, up: 3.5, f3: 68, g: 'A sharp guess', s: 'Six better than most' }],
  work: [['pace', 'Speed'], ['wet', 'Rain'], ['tyre', 'Tyres'], ['cons', 'Calm']] };
function krt(S) { var m = S && S.mgr, k = m && m.krt; return k && !k.shut ? k : null; }
function krtOver(S) { return S.round >= seasonRounds(S); }
function krtCash(S) { return S.wallet ? S.wallet.balance : 0; }
function krtNat(S) { return S.mgr.nat || (mgrPerson(S) || {}).nat || 'GB'; }
function krtPost(S, key, v, label) { var k = S.mgr.krt; k.n = (k.n || 0) + 1; return walletPost(S, 'krt-' + key + ':' + S.season + ':' + k.n, ownbR(v), label); }
function krtOpen(S, c) {
  if (!S.mgr || krt(S) || !KRT.coach[c] || krtCash(S) < KRT.build) return false; var old = S.mgr.krt;
  S.mgr.krt = { v: 1, s: S.season, c: c, name: String(S.mgr.name || '').split(' ').pop() + ' Karting', kids: [], out: old ? old.out : [], n: old ? old.n : 0, pick: 0 };
  krtPost(S, 'build', -KRT.build, 'Your kart club'); pushNews(S, { k: 'garage', kick: 'KART CLUB', head: S.mgr.name + ' opens a kart club', sub: S.mgr.krt.name + ' takes children of 13 to 15.' }); return true;
}
function krtShut(S) { var k = krt(S); if (!k) return false; k.shut = S.season; k.kids = []; delete k.L; return true; }
function krtCoach(S, c) { var k = krt(S); if (!k || !KRT.coach[c]) return false; k.c = c; return true; }
/* the game's dice stay where they are */
function krtDice(key, f) { var z = _s; seedRnd(Math.floor(hashS(key) * 4294967295)); try { return f(); } finally { _s = z; } }
function krtKid(S, i, no) {
  return krtDice('krt|' + S.mgr.name + '|' + (S.mgr.uid || '') + '|' + S.season + '|' + i, function () {
    rnd(); var nat = krtNat(S), age = 13 + Math.floor(rnd() * 3), r = rnd(), pot = Math.round(r < 0.04 ? rr(89, 94) : r < 0.22 ? rr(83, 89) : rr(72, 83)), base = rr(58, 66) - 1 - (16 - age) * 2.5, ty = pick(['speed', 'speed', 'rain', 'tyre', 'racer', 'racer', 'calc', 'all', 'all']), nm = genName(S, nat), n = 0;
    while (no.indexOf(nm) >= 0 && n++ < 20) nm = genName(S, nat);
    var d = { name: nm, nat: nat, age: age, pot: pot, pk: Math.round(rr(25, 30)), ty: ty, jr: { pts: 0, wins: 0, titles: 0, seasons: 0 }, fb: 55 + Math.round(rnd() * 25), hy: gauss() * 4, acad: null, k: 'k' + S.season + i, h: rnd(), sp: 9, f: 0 };
    ATTRS.forEach(function (q) { d[q] = Math.round(clamp(base + DTYPES[ty].off[q] + gauss() * 2.2 + (pot - 85) * 0.15, 40, 82)); }); d.helm = helmetLivery({ name: nm, id: d.k }); return d;
  });
}
function krtSee(S, d) { return d.sp < 9 ? d.sp : KRT.coach[krt(S).c].sp; }
/* the stars as the coach sees them: the truth is always inside, and a narrower range always lies inside the wider one */
function krtStars(S, d) { var s = potStars(d.pot), w = krtSee(S, d), b = Math.floor(d.h * (w + 1)); b = clamp(s - b, 1, 5 - w); return [b, b + w]; }
function krtLate(S, d) { return krtSee(S, d) > 2 ? 0 : d.pk <= 26 ? -1 : d.pk >= 29 ? 1 : 2; }   /* 0: nobody knows yet */
/* after the last race */
function krtL(S) { var k = krt(S); if (!k || !krtOver(S) || k.pick === S.season) return []; if (!k.L || k.ls !== S.season) { var no = k.kids.map(function (d) { return d.name; }); k.L = [0, 1, 2].map(function (i) { var d = krtKid(S, i, no); no.push(d.name); return d; }); k.ls = S.season; } return k.L; }
function krtTake(S, i) { var k = krt(S), L = krtL(S), d = L[i]; if (!L.length || i !== -1 && !d) return false; k.pick = S.season; delete k.L; if (d) { d.in = S.season + 1; k.kids.push(d); pushNews(S, { k: 'garage', kick: 'KART CLUB', head: d.name + ', ' + d.age + ', joins ' + k.name, sub: 'The coach of ' + S.mgr.name + ' looked at three children from ' + natName(d.nat) + '. Training starts in season ' + d.in + '.' }); } return true; }
function krtBest(S) { var b = 0, L = krtL(S); L.forEach(function (d, i) { var x = krtStars(S, d), y = krtStars(S, L[b]); if (x[0] + x[1] > y[0] + y[1]) b = i; }); return b; }
function krtGrads(S) { var k = krt(S); return k && krtOver(S) ? k.kids.filter(function (d) { return d.age >= 15 && d.in <= S.season && !d.go; }) : []; }
function krtAcad(S) {   /* why not, or '' */
  if (own4(S)) return 'Only as principal'; var t = acdTeam(S), k = krt(S); if (!t) return 'You have no team'; var n = acdJuniors(S, t).length + k.kids.filter(function (d) { return d.go === 2; }).length; return n >= ACD.slots ? 'The academy is full, ' + ACD.slots + ' places' : '';
}
function krtGo(S, id, go) { var d = krtGrads(S).filter(function (x) { return x.k === id; })[0]; if (!d || go !== 1 && go !== 2 || go === 2 && krtAcad(S)) return false; d.go = go; if (go === 2) d.to = acdTeam(S).id; return true; }
function krtWork(S, id, f) { var k = krt(S), d = k && k.kids.filter(function (x) { return x.k === id; })[0]; if (!d || !KRT.work[f]) return false; d.f = f; return true; }
/* what is still to answer before the winter */
function krtNeed(S) { return krtGrads(S).length ? 'kgo' : krtL(S).length ? 'kpick' : ''; }

/* ---------- the winter ---------- */
function krtGrow(S, d) {   /* one season in the club */
  var C = KRT.coach[krt(S).c]; ATTRS.forEach(function (q) { d[q] = +clamp(d[q] + 2.5 - KRT.focus / ATTRS.length + C.up, 40, Math.max(40, d.pot)).toFixed(1); }); var w = KRT.work[d.f][0]; d[w] = +clamp(d[w] + KRT.focus, 40, 95).toFixed(1);
  d.sp = Math.max(1, Math.min(krtSee(S, d), C.sp) - 1);
}
function krtF3(S, d) {   /* as worldRookie makes one */
  var o = Object.assign({}, d); ['k', 'h', 'sp', 'f', 'go', 'to', 'in'].forEach(function (q) { delete o[q]; }); o.age = 16; o.krt = d.go || 1; o.acad = d.go === 2 ? d.to : null; personId(S, o); if (S.world && S.world.names) S.world.names[o.name] = true;
  return Object.assign(o, { originLeague: 'f3', worldHistory: [], starts: 0, wins: 0, pods: 0, poles: 0, dnf: 0, fl: 0, pts: 0, cs: { starts: 0, wins: 0, pods: 0, poles: 0, titles: 0 }, sh: [], rh: [], perf: { n: 0, s: 0 } });
}
function krtBefore(S) {
  var k = krt(S); if (!k || !krtOver(S) || k.w === S.season) return; k.w = S.season; if (krtL(S).length) krtTake(S, krtBest(S)); k.q = []; var stay = [];
  k.kids.forEach(function (d) { if (d.in > S.season) { stay.push(d); return; } krtGrow(S, d); if (d.age >= 15) k.q.push(krtF3(S, d)); else { d.age++; stay.push(d); } }); k.kids = stay;
}
function krtAfter(S) {
  var k = krt(S), C; if (!k) return; var v = worldView(S, 'f3');
  (k.q || []).forEach(function (d) {
    if (!sctFind(S, d.uid)) {   /* no seat was given to a new driver this winter: the slowest one without a season in F3 makes room, or the slowest of all */
      var A = v.drivers.filter(function (x) { return x.uid !== S.playerUid && !x.krt; }).sort(function (a, b) { return (a.worldHistory || []).length - (b.worldHistory || []).length || rating(a) - rating(b); }), x = A[0], i = v.drivers.indexOf(x);
      ['id', 'team', 'teamKey', 'num', 'con', 'fp'].forEach(function (q) { d[q] = x[q]; }); d.code = mkCode(d.name, {}); v.drivers[i] = d; x.team = -1; x.id = -1; v.reserves.push(x); worldPut(S, 'f3', v);
    }
    k.out.push({ u: d.uid, n: d.name, s: S.season, h: d.helm });
    pushNews(S, { k: 'garage', kick: 'KART CLUB', s: S.season, r: 0, head: d.name + ' of ' + k.name + ' starts in F3', sub: 'Aged 16, from the kart club of ' + S.mgr.name + '.' });
  });
  delete k.q; if (k.out.length > KRT.keep) k.out = k.out.filter(function (x) { return sctFind(S, x.u); }).slice(-KRT.keep);
  if (S.mgr.stage === 'done') { krtShut(S); return; }   /* you have stopped: the club does too */
  if (k.paid === S.season) return; k.paid = S.season;
  while (k.c > 0 && krtCash(S) < KRT.coach[k.c].c) { k.c--; k.less = S.season; } C = KRT.coach[k.c];
  if (krtCash(S) < C.c) { krtShut(S); pushNews(S, { k: 'garage', kick: 'KART CLUB', s: S.season, r: 0, head: k.name + ' has to close', sub: 'There is no money left for a coach.' }); return; }
  krtPost(S, 'coach', -C.c, 'Kart club, the coach');
}
/* ---------- later ---------- */
function krtWhere(S, x) {   /* one of your old children now: words, and the rating you know */
  var d = sctFind(S, x.u), w = d && sctWhere(S, d); if (!d) { d = (S.retired || []).filter(function (q) { return q.uid === x.u; })[0]; return { d: d || null, t: 'Stopped racing' + (d && d.age ? ' at ' + d.age : ''), r: 0 }; }
  var v = worldView(S, w.l), L = v.drivers.slice().sort(function (a, b) { return (b.pts || 0) - (a.pts || 0) || (b.wins || 0) - (a.wins || 0); }), on = v.drivers.some(function (q) { return q.pts > 0; }), t = acdTeam(S);
  return { d: d, r: ovr(d), l: w.l, t: w.l.toUpperCase() + (w.res ? ' reserve' : on ? ', ' + p3Ord(L.indexOf(d) + 1) : '') + (w.l === 'f1' && w.t && !w.res ? ', ' + p3Short(w.t) : d.acad != null && t && d.acad === t.id ? ', your academy' : '') };
}
(function () {
  var wr0 = worldRookie; worldRookie = function (g, l, first) { var k = l === 'f3' && !first && g && krt(g), q = k && k.q; var d = q && q.filter(function (x) { return !x.in9; })[0]; if (!d) return wr0.apply(this, arguments); d.in9 = 1; var o = Object.assign({}, d); delete o.in9; return o; };
  var s0 = startNewSeason; startNewSeason = function (S) {
    var m = S && S.mode === 'pro' && S.mgr, n = S && S.season, old = m && krt(S) ? JSON.stringify(m.krt) : ''; if (old) krtBefore(S);
    var r = s0.apply(this, arguments); if (old && S.mgr) { if (S.season === n) S.mgr.krt = JSON.parse(old); else krtAfter(S); } return r;
  };
  /* they know you */
  var a0 = drvAnswer; drvAnswer = function (S, t, d, kind) {
    var a = a0.apply(this, arguments); if (d && d.krt && S.mgr && !a.yes && a.app != null && drvTeam(S) === t && (d.krt === 1 || d.acad === t.id) && !/age/.test(a.why || '')) { a.yes = true; a.why = null; a.krt = 1; } return a;
  };
  var p0 = drvPay; drvPay = function (S, t, d) { var v = p0.apply(this, arguments); return d && d.krt && S.mgr && drvTeam(S) === t ? Math.round(v * KRT.pay * 10) / 10 : v; };
  var b0 = sctBase; sctBase = function (S, d) { return d && d.krt && S.mgr ? 3 : b0.apply(this, arguments); };
  var c0 = acdAppeal; acdAppeal = function (S, t, d) { return c0.apply(this, arguments) + (d && d.krt ? 60 : 0); };
})();
