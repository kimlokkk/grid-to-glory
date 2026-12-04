'use strict';
/* ===== Retirement by reason, and life after F1 (2.7.9) =====
   Before: an F1 driver retired by dice from 34 (4% at 34, 8% at 35 ...), whatever his rating, results, car or contract.
   Now every winter each F1 driver of RET.from or older gets a "ready to stop" score, and stops at RET.need or more (always at 42):
     age            +RET.age a year over 33
     his level      +RET.below a point under the grid's median rating; -RET.top in the top five
     the season     -RET.good for P1-P5 in the championship, +RET.bad for P15 or worse
     his seat       -RET.con with a contract for next season (he honours it), +RET.ends when it ends now; -RET.car in a top-three car
                    and when the market leaves him without a seat, +RET.noSeat: a veteran then retires by choice instead of waiting
     the young      +RET.young when a driver of 25 or under in F2 or the reserves already rates as high as he does
     his wish       -RET.wish..+RET.wish: some drivers want to race forever, some have had enough (fixed for each driver)
   Everything is shown in his profile. Drivers who stop, retired or leaving F1 young, get a next chapter (another series, TV, a team...),
   chosen from his nationality, age and strengths; fixed for each driver, it is just for colour. */
var RET = { off: false, from: 33, need: 70, age: 12, below: 3, top: 20, good: 15, bad: 10, con: 25, ends: 15, noSeat: 20, car: 10, young: 10, wish: 15 };
function retWish(d) { return Math.round((hashS((d.uid || d.name) + '|wish') * 2 - 1) * RET.wish); }
function retParts(game, d, v) {
  v = v || worldView(game, 'f1');
  var o = ovr(d), all = v.drivers.map(ovr).sort(function (a, b) { return b - a; }), med = all[Math.floor(all.length / 2)], rank = all.filter(function (x) { return x > o; }).length + 1;
  var last = (d.worldHistory || []).filter(function (h) { return h.league === 'f1'; }).slice(-1)[0], pos = last && last.season >= game.season - 1 ? last.pos : null;
  var seat = d.team >= 0 && v.drivers.some(function (x) { return x.uid === d.uid; }), con = seat && d.con && d.con.end >= game.season + 1;
  var cr = null; if (seat) { var ord = v.teams.slice().sort(function (a, b) { return teamPower(b) - teamPower(a); }); for (var i = 0; i < ord.length; i++) if (ord[i].id === d.team) cr = i + 1; }
  var f2 = worldView(game, 'f2'), kids = (f2 ? f2.drivers.concat(f2.reserves || []) : []).concat(v.reserves || []).filter(function (x) { return x.uid !== d.uid && x.age <= 25 && x.uid !== game.playerUid; });
  var young = kids.some(function (x) { return ovr(x) >= o; });
  var p = [['Age ' + d.age, RET.age * Math.max(0, d.age - 33)]];
  if (o < med) p.push(['Rating ' + o + ', under the grid median ' + med, RET.below * (med - o)]);
  if (rank <= 5) p.push(['Top five on the grid (#' + rank + ')', -RET.top]);
  if (pos != null && pos <= 5) p.push(['P' + pos + ' in the championship', -RET.good]); else if (pos != null && pos >= 15) p.push(['P' + pos + ' in the championship', RET.bad]);
  if (con) p.push(['Under contract for next season', -RET.con]); else if (seat) p.push(['Contract ends this season', RET.ends]);
  if (cr != null && cr <= 3) p.push(['Drives a top-three car', -RET.car]);
  if (young) p.push(['Young drivers already as good', RET.young]);
  var w = retWish(d); if (w) p.push([w > 0 ? 'Thinking about life after racing' : 'Wants to race as long as he can', w]);
  return p;
}
/* the market left a veteran without a seat: he retires by choice when the score says so, rather than waiting as a free agent */
(function () {
  if (typeof worldArchive !== 'function') return;
  var a0 = worldArchive;
  worldArchive = function (game, d, reason, league) {
    try {
      if (!RET.off && reason !== 'Retired' && league === 'f1' && game.mode === 'pro' && d.uid !== game.playerUid && d.age >= RET.from && faRaced(d)) {
        var sc = retScore(game, d) + RET.noSeat; d.retS = { s: game.season, v: Math.round(sc), seat: 0 };
        if (sc >= RET.need) { arguments[2] = 'Retired'; return a0.apply(this, arguments); }
      }
    } catch (e) { }
    return a0.apply(this, arguments);
  };
})();
function retScore(game, d, v) { return retParts(game, d, v).reduce(function (a, x) { return a + x[1]; }, 0); }
function retWill(game, d, v) {
  if (d.uid === game.playerUid || d.age < RET.from) return false;
  var sc = retScore(game, d, v); d.retS = { s: game.season, v: Math.round(sc) };
  return sc >= RET.need;
}
/* ---------- life after F1 ---------- */
var RET_NEXT = {
  indy: { w: 1, n: 'IndyCar', t: 'racing in IndyCar in America', race: 1, nat: ['US', 'CA', 'MX', 'BR', 'NZ', 'AU', 'CO', 'AR'], pace: 1 },
  wec: { w: 1.2, n: 'Le Mans and the WEC', t: 'racing hypercars at Le Mans and in the World Endurance Championship', race: 1, cons: 1, nat: ['FR', 'GB', 'DE', 'JP', 'DK', 'BE'] },
  imsa: { w: 0.8, n: 'IMSA', t: 'endurance racing in America, from the Daytona 24 Hours', race: 1, cons: 1, nat: ['US', 'CA', 'GB'] },
  sf: { w: 0.6, n: 'Super Formula', t: 'racing Super Formula in Japan', race: 1, pace: 1, nat: ['JP', 'NZ'] },
  fe: { w: 0.6, n: 'Formula E', t: 'racing in Formula E', race: 1, young: 1, nat: ['CH', 'DE', 'GB', 'FR', 'NL', 'IN', 'CN'] },
  dtm: { w: 0.8, n: 'DTM', t: 'racing GT cars in the DTM', race: 1, nat: ['DE', 'AT', 'CH', 'NL', 'IT'] },
  sc: { w: 0.6, n: 'Supercars', t: 'racing Supercars in Australia', race: 1, nat: ['AU', 'NZ'] },
  nascar: { w: 0.5, n: 'NASCAR', t: 'trying stock cars in NASCAR', race: 1, nat: ['US', 'MX', 'CA'] },
  gt: { w: 1, n: 'GT racing', t: 'racing GT cars around the world', race: 1, cons: 1 },
  wrc: { w: 0.5, n: 'rallying', t: 'switching to rallying', race: 1, wet: 1, nat: ['FI', 'SE', 'NO', 'EE', 'FR', 'ES', 'IE'] },
  dakar: { w: 0.4, n: 'the Dakar', t: 'heading into the desert for the Dakar Rally', race: 1, old: 1, nat: ['ES', 'FR', 'SA', 'QA', 'AR', 'NL'] },
  tv: { w: 1, n: 'TV', t: 'working as a TV pundit in the paddock', stop: 1, star: 1 },
  amb: { w: 0.8, n: 'ambassador', t: 'staying with his last team as an ambassador', stop: 1, star: 1 },
  coach: { w: 0.7, n: 'driver coach', t: 'coaching young drivers', stop: 1, fb: 1 },
  own: { w: 0.5, n: 'his own team', t: 'running his own junior team', stop: 1, rich: 1 },
  home: { w: 1, n: 'family', t: 'stepping away from racing for good', stop: 1 }
};
function retNext(x, season) {
  if (x.tp) return { k: 'tp', n: 'team principal', t: 'now a team principal' };
  var kind = typeof faKind === 'function' && typeof S !== 'undefined' && S ? faKind(season != null ? { season: season } : S, x) : 'retired';
  if (kind === 'fa' || kind === 'left') return null;
  var age = x.age || 34, cs = x.cs || {}, star = (cs.titles || 0) * 3 + Math.min(10, (cs.wins || 0) / 3), nat = x.nat || '', best = null, bv = -1;
  Object.keys(RET_NEXT).forEach(function (k) {
    var o = RET_NEXT[k], w = o.w || 1;
    if (o.stop && kind === 'gone') return;   /* a young driver leaving F1 keeps racing */
    if (o.race && age >= 41) w *= 0.2; if (o.race && !o.old && age >= 38) w *= 0.6; if (o.old && age < 34) w *= 0.4;
    if (o.nat && o.nat.indexOf(nat) >= 0) w *= 4;
    if (o.pace && x.pace >= 85) w *= 1.5; if (o.cons && x.cons >= 85) w *= 1.5; if (o.wet && x.wet >= 85) w *= 1.5; if (o.fb && x.fb >= 85) w *= 1.8;
    if (o.young && age <= 30) w *= 1.2;
    if (o.star) w *= star >= 6 ? 3 : star >= 2 ? 1.2 : 0.3; if (o.rich) w *= star >= 6 ? 1.5 : 0.4;
    if (kind === 'retired' && o.stop) w *= age >= 37 ? 2 : 1.2;
    var v = w * (0.3 + hashS((x.uid || x.name) + '|next|' + k));   /* the same answer every time for the same driver */
    if (v > bv) { bv = v; best = k; }
  });
  return best ? { k: best, n: RET_NEXT[best].n, t: RET_NEXT[best].t } : null;
}
(function () {
  /* the label: "Retired · S9 · now racing at Le Mans" */
  if (typeof faLabel === 'function') { var l0 = faLabel; faLabel = function (S0, x) { var s = l0.apply(this, arguments), n = retNext(x); return n ? s + ' · ' + n.t : s; }; }
  /* the news says what he does next */
  if (typeof pushNews === 'function') {
    var p0 = pushNews;
    pushNews = function (S0, n) {
      try {
        if (n && (n.k === 'retire' || (n.k === 'garage' && n.kick === 'DEPARTURE')) && !n.nx) {
          var x = (S0.retired || []).filter(function (r) { return r.name === n.n || (n.head && n.head.indexOf(r.name + ' ') === 0); }).pop(), nx = x ? retNext(x, n.s) : null;
          if (nx) { if (n.k === 'retire') n.nx = nx.t; else n.sub = n.sub.replace(/ He will race elsewhere\.$/, '') + ' He is ' + nx.t + '.'; }
        }
      } catch (e) { }
      return p0.apply(this, arguments);
    };
  }
})();
/* profile panels: what he does after F1, or how close an older driver is to stopping */
function retPanelHTML(d) {
  if (typeof S === 'undefined' || !S || S.mode !== 'pro' || typeof pdPanel !== 'function') return '';
  if ((S.retired || []).indexOf(d) >= 0) { var nx = retNext(d); return nx && nx.k !== 'tp' ? pdPanel('After F1', nx.n, '<p>' + esc(d.name) + ' is ' + esc(nx.t) + '.</p>', 'pd-span') : ''; }
  var v = worldView(S, 'f1'); if (RET.off || d.uid === S.playerUid || v.drivers.indexOf(d) < 0 || d.age + 1 < RET.from) return '';
  var dd = Object.create(d); dd.age = d.age + 1;   /* as he will be at the end of the season */
  var p = retParts(S, dd, v), sc = Math.round(p.reduce(function (a, x) { return a + x[1]; }, 0));
  return pdPanel('Retirement watch', sc >= RET.need ? 'Ready to stop' : sc >= RET.need - 20 ? 'Thinking about it' : 'Racing on', '<p>If he decided now: <b>' + sc + '</b> (he stops at ' + RET.need + ' or more, and always at ' + AGEING.retireAt + ').</p><div class="pd-tags">' + p.map(function (x) { return '<span>' + esc(x[0]) + ' ' + (x[1] > 0 ? '+' : '') + Math.round(x[1]) + '</span>'; }).join('') + '</div>', 'pd-span');
}
