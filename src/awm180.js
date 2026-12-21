/* ===== 2.79.3: the annual awards for a team principal =====
   The awards were given every season in a manager career (awGrant through endSeason), but nothing showed them: the gala
   lives on the driver's season review, so a principal saw it only in the story pack. Now:
   - The gala opens once when the season is over (back at HQ after the last race): every award, with the ones won by
     your team or by a driver in your cars marked YOUR TEAM. It reads the live list (the prizes are given at the winter).
   - The Season tab has an Awards view (next to Calendar, Results, Standings): the last gala (this season's when it is
     over, else last season's) and your team's trophy cabinet: team awards, and the awards won by drivers in your cars.
   - The winter puts the awards in the news: one item per award your team won, or one line on the champions.
   Player: "annual award ada tak masa aku jadi tp ni?" ===== */
var AWM = { on: true };
function awmOn(S) { return AWM.on && S && S.mode === 'pro' && typeof mgrOn === 'function' && mgrOn(S) && typeof offMyTeam === 'function' && !!offMyTeam(S) && typeof awList === 'function'; }
function awmTeamBy(S, short) { return S.teams.filter(function (x) { return x.short === short; })[0] || null; }
function awmPrize(k) { return k === 'wcc' ? 'Top prize money next season' : k === 'giant' ? '+' + AWD.giant + ' team prestige' : k === 'dev' ? '+' + AWD.dev + ' team prestige' : k === 'under' ? 'No prize: questions from the board' : ''; }
/* the gala to show: this season's while it is over and not yet given, else the last one given */
function awmEntry(S) {
  var lg = typeof leagueOf === 'function' ? leagueOf(S) : 'f1', last = (S.awards || []).filter(function (a) { return a.l === lg; }).slice(-1)[0] || null;
  if (S.round >= seasonRounds(S) && !(last && last.s === S.season)) {
    var live = awList(S); if (live.length) return { s: S.season, open: true, list: live.map(function (a) { return { k: a.k, n: a.name, w: a.who, t: a.team, v: a.stat }; }) };
  }
  return last;
}
function awmGalaHTML(S, e) {
  if (!e || !e.list || !e.list.length) return '';
  var t = offMyTeam(S), mineOf = function (x) { return x.t === t.short && x.k !== 'under'; }, n = e.list.filter(mineOf).length, bad = e.list.some(function (x) { return x.k === 'under' && x.t === t.short; });
  var card = function (x, big) {
    var tm = awmTeamBy(S, x.t), col = tm ? tm.color : '#888', mine = mineOf(x), team = !!AW_TEAM[x.k], pz = awmPrize(x.k);
    return '<div class="aw-c' + (big ? ' big' : '') + (mine ? ' mine' : '') + (x.k === 'under' ? ' under' : '') + (x.k === 'under' && x.t === t.short ? ' awm-bad' : '') + '" style="--c:' + col + '"><span class="aw-i" aria-hidden="true">' + (AW_ICON[x.k] || (x.k === 'under' ? '📉' : '🏅')) + '</span><small>' + esc(x.n) + '</small><b>' + esc(x.w) + (mine ? ' <i>YOUR TEAM</i>' : '') + '</b><span class="aw-t">' + (team ? '' : esc(x.t) + ' · ') + esc(x.v) + '</span>' + (pz ? '<em>' + esc(pz) + '</em>' : '') + '</div>';
  };
  var head = e.list.filter(function (x) { return x.k === 'wdc' || x.k === 'wcc'; }), rest = e.list.filter(function (x) { return x.k !== 'wdc' && x.k !== 'wcc'; });
  return '<section class="f1g aw-gala awm-gala" style="--tc:#f0b429"><header class="f1g-h"><span class="f1g-chip">GALA</span><div><small>Season ' + e.s + ' · the paddock\'s night</small><h3>Annual awards</h3></div><span class="f1g-per"><b>' + n + '</b><small>FOR ' + esc(t.short) + '</small></span></header>' +
    (n || bad ? '<p class="awm-sum">' + (n ? esc(t.name) + ' ' + (n === 1 ? 'take one award' : 'take ' + n + ' awards') + ': ' + e.list.filter(mineOf).map(function (x) { return esc(x.n) + (AW_TEAM[x.k] ? '' : ' (' + esc(x.w) + ')'); }).join(', ') + '.' : '') + (bad ? ' ' + (n ? 'And the' : 'The') + ' Under-achievers label: the board will ask why.' : '') + '</p>' : '') +
    '<div class="aw-head">' + head.map(function (x) { return card(x, true); }).join('') + '</div><div class="aw-grid">' + rest.map(function (x) { return card(x); }).join('') + '</div>' +
    '<p class="f1g-foot">' + (e.open ? 'Given at the winter · ' : '') + 'season counts only · team awards judge the constructors\' place against the average car pace over the whole season</p></section>';
}
/* your team's trophy cabinet: team awards, and what drivers in your cars won */
function awmCabinetHTML(S) {
  var t = offMyTeam(S), first = (S.awards || []).length ? S.awards[0].s : null, by = {};
  (S.awards || []).forEach(function (a) { a.list.forEach(function (x) { if (x.k === 'under' || x.t !== t.short) return; var team = !!AW_TEAM[x.k], key = x.k + (team ? '' : '|' + x.w), o = by[key] || (by[key] = { k: x.k, n: x.n, w: team ? '' : x.w, s: [] }); o.s.push(a.s); }); });
  var L = Object.keys(by).map(function (k) { return by[k]; }).sort(function (a, b) { return (AW_TEAM[b.k] ? 1 : 0) - (AW_TEAM[a.k] ? 1 : 0) || b.s.length - a.s.length || Math.max.apply(null, b.s) - Math.max.apply(null, a.s); });
  var body = L.length ? '<div class="aw-cab">' + L.map(function (o) { return '<div class="aw-tr"><span aria-hidden="true">' + (AW_ICON[o.k] || '🏅') + '</span><b>' + esc(o.n) + (o.s.length > 1 ? ' <i>×' + o.s.length + '</i>' : '') + '</b><small>' + (o.w ? esc(o.w) + ' · ' : '') + o.s.map(function (s) { return 'S' + s; }).join(' · ') + '</small></div>'; }).join('') + '</div>'
    : '<p class="mhq-note" style="margin-top:8px">No annual award for ' + esc(t.name) + ' yet. They are given at the end of every season.</p>';
  return '<section class="card awm-cab"><div class="tg-head"><div><small>Trophy cabinet</small><h2>' + esc(t.name) + '</h2></div><span class="tg-tag">' + L.reduce(function (a, o) { return a + o.s.length; }, 0) + ' awards</span></div>' + body +
    (first ? '<p class="aw-cab-n">Team awards and the awards won by drivers in your cars · annual awards since season ' + first + '</p>' : '') + '</section>';
}
function awmCss() {
  return '<style>.awm-gala .awm-sum{margin:2px 0 10px;font-size:12.5px;line-height:1.45;color:#e8ecf5}.awm-gala .aw-c b i{white-space:nowrap}.aw-c.awm-bad{box-shadow:inset 0 0 0 1px #ff8a80}' +
    '.mbox .awm-gala{margin:0}.mbox.awm-box{width:min(640px,100%);padding:14px}.awm-acts{display:flex;gap:8px}.awm-acts .btn{flex:1}' +
    '.awm-cab .aw-cab{grid-template-columns:repeat(auto-fill,minmax(200px,1fr))}.awm-cab .aw-tr b,.awm-gala .aw-c b{word-break:normal;overflow-wrap:normal;hyphens:none}.awm-cab .aw-tr small{white-space:normal}' +
    '.awm-view{display:grid;gap:12px;align-items:start}.awm-view>.f1g,.awm-view>.card{margin:0}' +
    '@media (min-width:1100px){.awm-view{grid-template-columns:minmax(0,1.6fr) minmax(300px,1fr)}.awm-view .aw-grid{grid-template-columns:repeat(3,minmax(0,1fr))}.awm-view .awm-cab .aw-cab{grid-template-columns:1fr 1fr}}</style>';
}
(function () {
  /* the Season tab: an Awards view next to Calendar, Results, Standings (manager careers only) */
  if (typeof u87Nav === 'function') {
    var n0 = u87Nav;
    u87Nav = function (view) {
      var h = n0.apply(this, arguments);
      try {
        if (!awmOn(S)) return h;
        var b = '<button class="btn sm ' + (view === 'awards' ? 'on' : '') + '" aria-pressed="' + (view === 'awards') + '" data-act="hub-section" data-v="awards">Awards</button>', k = h.indexOf('data-v="archive"');
        if (k >= 0) { var s0 = h.lastIndexOf('<button', k); return h.slice(0, s0) + b + h.slice(s0); }
        return h.replace(/<\/div>$/, b + '</div>');
      } catch (x) { return h; }
    };
  }
  if (typeof hMusim === 'function') {
    var m0 = hMusim;
    hMusim = function () {
      if (UI.musimView === 'awards' && awmOn(S) && typeof u87Nav === 'function') {
        try { var e = awmEntry(S); return u87Nav('awards') + awmCss() + '<div class="awm-view">' + (e ? awmGalaHTML(S, e) : '<section class="card"><p class="mhq-note">The first annual awards are given at the end of this season.</p></section>') + awmCabinetHTML(S) + '</div>'; } catch (x) { }
      }
      if (UI.musimView === 'awards') UI.musimView = 'calendar';
      return m0.apply(this, arguments);
    };
  }
  if (typeof A !== 'undefined' && A['hub-section']) {
    var hs0 = A['hub-section'];
    A['hub-section'] = function (d) { if (d && d.v === 'awards' && awmOn(S)) { UI.musimView = 'awards'; UI.tab = 'musim'; render(); try { window.scrollTo(0, 0); } catch (x) { } return; } return hs0.apply(this, arguments); };
  }
  /* the gala opens once when the season is over and you are back at HQ */
  if (typeof render === 'function') {
    var r0 = render;
    render = function () {
      var out = r0.apply(this, arguments);
      try {
        if (awmOn(S) && UI.screen === 'hub' && S.round >= seasonRounds(S) && S.mgr.awSeen !== S.season && typeof $modal !== 'undefined' && !$modal.innerHTML) {
          var e = awmEntry(S);
          if (e && e.s === S.season) {
            S.mgr.awSeen = S.season;
            showModal(awmCss() + awmGalaHTML(S, e) + '<div class="awm-acts"><button class="btn" data-act="awm-sea">Trophy cabinet</button><button class="btn pri" data-act="mclose">Close</button></div>');
            var mb = document.querySelector('#modal .mbox'); if (mb) mb.classList.add('awm-box');
            if (typeof save === 'function') save();
          }
        }
      } catch (x) { }
      return out;
    };
  }
  if (typeof A !== 'undefined') {
    A['awm-sea'] = function () { closeModal(); UI.mtab = 'sea'; UI.musimView = 'awards'; render(); try { window.scrollTo(0, 0); } catch (x) { } };
    /* the winter: the awards in the news */
    if (A['mgr-winter']) {
      var w0 = A['mgr-winter'];
      A['mgr-winter'] = function () {
        var s0 = S && S.season, t = S && typeof offMyTeam === 'function' ? offMyTeam(S) : null, out = w0.apply(this, arguments);
        try {
          if (AWM.on && t && S.season === s0 + 1 && typeof pushNews === 'function') {
            var a = (S.awards || []).filter(function (x) { return x.s === s0; })[0];
            if (a) {
              var mine = a.list.filter(function (x) { return x.t === t.short && x.k !== 'under'; }), wdc = a.list.filter(function (x) { return x.k === 'wdc'; })[0], wcc = a.list.filter(function (x) { return x.k === 'wcc'; })[0];
              mine.forEach(function (x) { pushNews(S, { k: 'garage', kick: 'ANNUAL AWARDS', t: t.id, s: S.season, r: 0, head: (AW_TEAM[x.k] ? t.name + ' win' : x.w + ' wins') + ' the ' + x.n + ' award', sub: 'Season ' + s0 + ': ' + x.v + '.' }); });
              if (!mine.length && (wdc || wcc)) pushNews(S, { k: 'world', kick: 'ANNUAL AWARDS', s: S.season, r: 0, head: 'Season ' + s0 + ' gala: ' + [wdc ? wdc.w : '', wcc ? wcc.w : ''].filter(Boolean).join(' and ') + ' collect the titles', sub: 'Nothing for ' + t.name + ' this year. The full list is in Season > Awards.' });
              if (typeof save === 'function') save();
              if (typeof render === 'function') render();
            }
          }
        } catch (x) { }
        return out;
      };
    }
  }
})();
