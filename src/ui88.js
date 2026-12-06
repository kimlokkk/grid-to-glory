'use strict';
/* ===== UI audit phase 5 (2.10.8): race weekend and settings =====
   Strategy  6 plans in a row (two phone screens): the 3 best show, the rest fold away (the chosen one always shows).
             The plan bar at the bottom cut itself off ("S › M › S · pi…"): tyres on the big line, pit laps under it.
   Tips      the tip card sat above the weekend header; now it comes after it, and long tips fold to 3 lines.
   Engines   the radio said "79% worn" next to a gauge that says "21 health": both say health now.
             (The engine pick stays in qualifying: a new unit's grid penalty has to be known before the grid forms.)
   Settings  one card of 10 buttons became three: Game, Save file, Danger zone. Retire in Settings ended the career
             in one tap; it asks first now, like Delete. */
var U88 = { plans: 3 };

/* ---------- strategy ---------- */
(function () {
  if (typeof vStrat !== 'function') return;
  var s0 = vStrat;
  vStrat = function () {
    var h = s0.apply(this, arguments);
    h = h.replace(/<small>Your plan<\/small><b>([^<]*?) · ([^<]*)<\/b>/, function (all, seq, pit) { return '<small>Your plan</small><b>' + seq + '</b><small class="u88-pit">' + pit + '</small>'; });
    if (typeof document === 'undefined' || UI.u88Plans) return h;
    var box = document.createElement('div'); box.innerHTML = h;
    var plans = box.querySelector('.sg-plans'); if (!plans) return h;
    var cards = [].slice.call(plans.querySelectorAll(':scope > .sg-plan[data-act="s-plan"]'));
    var hide = cards.filter(function (c, i) { return i >= U88.plans && !c.classList.contains('on'); });
    if (hide.length < 2) return h;
    hide.forEach(function (c) { c.remove(); });
    plans.insertAdjacentHTML('beforeend', '<button class="btn wide u88-more" data-act="u88-plans">Show ' + hide.length + ' more plans <small>slower on paper, but options if the race changes</small></button>');
    return box.innerHTML;
  };
  if (typeof A !== 'undefined') A['u88-plans'] = function () { UI.u88Plans = true; var y = window.scrollY; render(); window.scrollTo(0, y); };
  if (typeof A !== 'undefined' && A['s-go']) { var g0 = A['s-go']; A['s-go'] = function () { UI.u88Plans = false; return g0.apply(this, arguments); }; }
})();

/* ---------- tips: after the header, folded when long ---------- */
(function () {
  if (typeof onbTip !== 'function') return;
  var t0 = onbTip;
  onbTip = function () {
    var r = t0.apply(this, arguments);
    try {
      var tip = document.querySelector('.tipc'); if (!tip || tip.dataset.u88) return r;
      tip.dataset.u88 = '1';
      var top = UI.screen === 'wk' && document.querySelector('.app > .top');
      if (top && tip.parentElement === top.parentElement) top.after(tip);
      var p = tip.querySelector('p');
      if (p && p.textContent.length > 170) { tip.classList.add('u88-fold'); p.insertAdjacentHTML('afterend', '<button class="u88-tipmore" data-act="u88-tip">Read more</button>'); }
    } catch (e) { }
    return r;
  };
  if (typeof A !== 'undefined') A['u88-tip'] = function () { var t = document.querySelector('.tipc'); if (t) { t.classList.remove('u88-fold'); var b = t.querySelector('.u88-tipmore'); if (b) b.remove(); } };
})();

/* ---------- engines: one word for wear ---------- */
(function () {
  function health(s) { return String(s).replace(/(\d+)% worn/g, function (a, n) { return Math.max(0, 100 - n) + '% health'; }); }
  if (typeof puWhy === 'function') { var w0 = puWhy; puWhy = function () { return health(w0.apply(this, arguments)); }; }
  if (typeof puPoolText === 'function') { var p0 = puPoolText; puPoolText = function () { return health(p0.apply(this, arguments)); }; }
})();

/* ---------- settings: three cards, and Retire asks first ---------- */
(function () {
  if (typeof tSettings !== 'function') return;
  var st0 = tSettings;
  tSettings = function () {
    var h = st0.apply(this, arguments);
    if (typeof document === 'undefined') return h;
    var box = document.createElement('div'); box.innerHTML = h;
    var card = box.querySelector('#career-settings'); if (!card) return h;
    var pick = function (sel) { return [].slice.call(card.querySelectorAll(sel)).map(function (b) { b.remove(); return b.outerHTML; }).join(''); };
    var save = pick('[data-act="export"],[data-act="import"]');
    pick('[data-act="wipe"],[data-act="wipe-go"],[data-act="retire"],[data-act="tab"][data-v="settings"]');
    var note = card.querySelector('p.dim'); if (note) note.remove();
    var h3 = card.querySelector('h3'); if (h3) h3.textContent = 'Game';
    var danger = UI.wipe ? '<p class="u88-ask">Delete this career for good? Export it first if you might want it back.</p><div class="row"><button class="btn sm bad" data-act="wipe-go">Yes, delete career</button><button class="btn sm" data-act="u88-cancel">Cancel</button></div>' :
      UI.u88Retire ? '<p class="u88-ask">Retire now? Your career ends here and goes to the Hall of Fame. You cannot race again with this driver.</p><div class="row"><button class="btn sm bad" data-act="retire">Yes, retire</button><button class="btn sm" data-act="u88-cancel">Cancel</button></div>' :
      '<div class="row"><button class="btn sm" data-act="u88-retire">Retire from racing</button><button class="btn sm bad" data-act="wipe">Delete career</button></div>';
    return box.innerHTML +
      '<div class="card stack u88-save"><h3>Save file</h3><div class="row">' + save + '</div><p class="dim">Your career saves itself after every race, in this browser only. Export it to keep a copy or to play on another device.</p></div>' +
      '<div class="card stack u88-danger"><h3>Danger zone</h3>' + danger + '</div>';
  };
  if (typeof A !== 'undefined') {
    A['u88-retire'] = function () { UI.u88Retire = true; UI.wipe = false; render(); };
    A['u88-cancel'] = function () { UI.u88Retire = false; UI.wipe = false; render(); };
    var tab0 = A['tab']; if (tab0) A['tab'] = function () { UI.u88Retire = false; return tab0.apply(this, arguments); };
  }
})();
