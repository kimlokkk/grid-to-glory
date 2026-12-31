'use strict';
/* ===== 3.13.0 Four career slots: the cards on the opening menu, what the dots open, delete, save to a file =====
   Storage is in store60.js. The selected slot is what loadSave() reads, so Continue, Saves and the older pages need to know nothing.
   A new or loaded career goes to a free slot (slotNew); only when all are used, or when a retired driver goes on in the same world, does
   it take the selected one, and then the pages ask first (slotClash = the career that would go).
   Continue on another career than the one played since the page was opened starts the page afresh: nothing of the first can leak.
   Styles: "Career slots" in xt.css and en.css. */
var SLT = { mini: {}, open: '', busy: null };
function slotFree() { for (var n = 1; n <= STORE_N; n++) if (!STORE.have[n]) return n; return 0; }
function slotN() { return Object.keys(STORE.have).length; }
/* a retired driver who goes on in the same world keeps the slot; a new driver from a manager's world (nwd232.js) is a career of its own */
function slotSame(d) { return !!(d && d.source && !d.source.mgr); }
function slotClash(d) { return slotSame(d) || !slotFree() ? loadSave() : null; }
function slotNew(d) { var n = slotFree(); if (n && !slotSame(d)) storeTake(n); }

/* ---------- what a card needs from the other careers: read once, the big text is not kept ---------- */
function sltAt(sv) { var n = seasonRounds(sv); return 'season ' + sv.season + ', ' + (sv.round >= n ? 'season over' : 'round ' + (sv.round + 1) + ' of ' + n); }
function sltId(sv) { return sv && sv.career9 && sv.career9.worldId ? sv.career9.worldId + '|' + (sv.playerUid || '') : ''; }
function sltMini(sv, at) {
  var c = p3mCar(sv); if (!c) return { at0: at, bad: 1 }; var m = c.m, t = c.t;
  var d = m && !m.fresh ? (sv.retired || []).filter(function (x) { return x.uid === m.uid || x.name === m.name; })[0] : null;
  return { at0: at, id: sltId(sv), nm: t ? t.name : c.who.name, at: sltAt(sv), rk: c.rk, role: m ? 'Principal' : c.role, next: c.next, t: t ? { name: t.name, short: t.short, color: t.color, id: t.id } : null,
    c: { m: m ? { uid: m.uid, name: m.name, fresh: m.fresh } : null, who: { name: c.who.name, nat: c.who.nat, age: c.who.age, sex: c.who.sex }, pic: c.pic },
    sv: { pi: sv.pi, retired: d ? [d] : [], teams: sv.teams.map(function (x) { return { color: x.color }; }), mgr: m ? { p3f: Object.assign({}, m.p3f) } : null } };
}
function sltPeek(fn) {
  var x = storeIx(), todo = Object.keys(STORE.have).map(Number).filter(function (n) { return n !== STORE.cur && (!SLT.mini[n] || SLT.mini[n].at0 !== x.t[n]); });
  var next = function () {
    if (!todo.length) { if (fn) fn(); return; }
    var n = todo.shift(); storeGet(n, function (t) { var m = { at0: x.t[n], bad: 1 }; try { if (t) m = sltMini(JSON.parse(t), x.t[n]); } catch (e) { } SLT.mini[n] = m; next(); });
  }; next();
}
function sltInfo(n) { if (n !== STORE.cur) return SLT.mini[n] || null; try { return sltMini(loadSave(), 0); } catch (e) { return null; } }
/* the slot that holds the same career as this save */
function sltSame(o) { var id = sltId(o), k; if (!id) return 0; for (k in STORE.have) { var m = sltInfo(+k); if (m && m.id === id) return +k; } return 0; }

/* ---------- the menu ---------- */
function sltDots(n, nm) { return '<button class="sldt" data-act="slot-open" data-v="' + n + '" aria-label="More for ' + esc(nm) + '" aria-expanded="' + (SLT.open === 'm' + n) + '"><i></i></button>'; }
function sltPop(n, up) {
  if (SLT.open !== 'm' + n || p3qOn()) return '';
  var row = function (ic, a, b, act, c) { return '<button class="' + (c || '') + '" data-act="' + act + '" data-v="' + n + '"><s>' + ic + '</s><span><b>' + a + '</b><small>' + b + '</small></span></button>'; };
  return '<button class="zpb" data-act="slot-x" aria-label="Close"></button><div class="slo' + (up ? ' up' : '') + '">' + row(P3_BOX, 'Save to a file', 'Keep it safe, or move it', 'slot-file') + row(p3I('deal'), 'Copy as a code', 'For a chat with yourself', 'slot-code') + row(SLT_BIN, 'Delete this career', 'Asks you first', 'slot-ask', 'rd') + '</div>';
}
var SLT_BIN = '<svg viewBox="0 0 32 32"><path d="M7 10h18l-1.600 18H8.600z" fill="#d62839"/><path d="M5 6.500h22V10H5zM12.500 3.500h7v3h-7z" fill="#8c1522"/><path d="M12.500 13.500l.6 11M16 13.500v11M19.500 13.500l-.6 11" stroke="#fff" stroke-width="1.600"/></svg>';
function sltBig(sv, c) {
  return '<div class="zsl1"><div class="zco">' + p3mCard(sv, c, 1).replace('<span class="zbt go2">Continue</span>', '<span class="zcb">' + sltDots(STORE.cur, c.t ? c.t.name : c.who.name) + '<button class="zbt go2" data-act="continue">Continue</button></span>') + '</div>' + sltPop(STORE.cur) + '</div>';
}
function sltRow(n, m, flat, up) {
  var t = m && m.t || { color: '#565d78' }, body;
  if (!m) body = '<span class="zh"></span><span><b>&nbsp;</b><small>&nbsp;</small></span><em></em>';
  else if (m.bad) body = '<span class="zh">' + p3I('warn') + '</span><span><b>Career in slot ' + n + '</b><small>Cannot be opened now</small></span><em></em>';
  else body = '<span class="zh">' + p3mPic(m.sv, m.c, 60) + '</span><span><b>' + esc(m.nm) + '</b><small>' + m.role + ', S' + m.at.replace(/^season /, '') + '</small></span><em>' + (m.rk ? p3Ord(m.rk) : '') + '</em>';
  return '<div class="zsl1" style="' + p3Vars(t) + '"><div class="slw">' + (flat || !m || m.bad ? '<div class="rwb">' + body + '</div>' : '<button class="rwb" data-act="slot-pick" data-v="' + n + '">' + body + '</button>') + (flat || !m ? '' : sltDots(n, m.nm || 'slot ' + n)) + '</div>' + (flat ? '' : sltPop(n, up)) + '</div>';
}
function sltOrder() { var x = storeIx(), none = !loadSave(); return Object.keys(STORE.have).map(Number).filter(function (n) { return n !== STORE.cur || none; }).sort(function (a, b) { return (x.t[b] || 0) - (x.t[a] || 0) || a - b; }); }
function sltRows() { return sltOrder().map(function (n, i) { return sltRow(n, SLT.mini[n] || (n === STORE.cur ? { bad: 1 } : null), 0, i > 0); }).join(''); }
/* the tabs on the Saves page */
function sltTabs() {
  var L = Object.keys(STORE.have).map(Number); if (L.length < 2) return '';
  return '<div class="sgx2 zst9t">' + L.map(function (n) { var m = sltInfo(n); return '<button class="' + (n === STORE.cur ? 'on' : '') + '" aria-pressed="' + (n === STORE.cur) + '" data-act="slot-pick" data-v="' + n + '">' + esc(m && m.nm ? m.t ? p3Short(m.t) : m.nm : 'Slot ' + n) + '</button>'; }).join('') + '</div>';
}
/* the phone: the same choices in a sheet */
function sltSheet() {
  var k = SLT.open[0], n = +SLT.open.slice(1), m = n && STORE.have[n] && sltInfo(n); if (!m) return '';
  var row = function (ic, a, b, act, c) { return '<button class="qrw2 ' + (c || '') + '" data-act="' + act + '" data-v="' + n + '"><s>' + ic + '</s><span><b>' + a + '</b><small>' + b + '</small></span><u></u></button>'; }, hd = function (t) { return '<div class="qhh1"><h2>' + t + '</h2><button class="qx" data-act="slot-x" aria-label="Close"></button></div>'; };
  var h = k === 'd' ? p3qSheet(hd('Delete this career?') + sltRow(n, m, 1) + p3qNote('warn', 'You cannot get it back', 'Save it to a file first if you may want it later.' + (slotN() > 1 ? ' Your other careers stay.' : ''), 'am'), 'sld', '<button data-act="slot-file" data-v="' + n + '">Save to a file</button><button class="yes" data-act="slot-del" data-v="' + n + '">Delete it</button>') :
    p3qSheet(hd(esc(m.nm || 'Slot ' + n)) + (m.bad ? '' : row(p3I('flag'), 'Continue', m.next, 'slot-go')) + row(P3_BOX, 'Save to a file', 'Keep it safe, or move it to another phone', 'slot-file') + row(p3I('deal'), 'Copy as a code', 'For a chat with yourself', 'slot-code') + row(SLT_BIN, 'Delete this career', 'Asks you first', 'slot-ask', 'red'));
  return h.replace(/data-act="p3-qx"/g, 'data-act="slot-x"');
}

/* ---------- wiring ---------- */
(function () {
  if (typeof A === 'undefined' || typeof render !== 'function') return;
  var home = function () { return UI.screen === 'menu' || UI.screen === 'p3set'; }, last = '';
  var fill = function () { var k = Object.keys(SLT.mini).map(function (n) { return n + ':' + SLT.mini[n].at0; }).join(); sltPeek(function () { var j = Object.keys(SLT.mini).map(function (n) { return n + ':' + SLT.mini[n].at0; }).join(); if (j === k || !home()) return; if (UI.screen === 'menu') { render(); return; } var e = document.querySelector('.zst9t'); if (e) e.outerHTML = sltTabs(); }); };   /* the Saves page: only the tabs, so a file being picked or a code being pasted stays */
  var r0 = render; render = function () {
    if (UI.screen !== last) { if (UI.screen !== 'menu') SLT.open = ''; last = UI.screen; if (STORE.ready && home()) storeScan(function () { fill(); }); }
    return r0.apply(this, arguments);
  };
  var pick = function (n, fn) { SLT.open = ''; if (n === STORE.cur) { fn(); return; } storeSelect(n, function (ok) { if (!ok) { toast('That career cannot be opened now.'); render(); return; } S = null; sltPeek(fn); }); };
  var text = function (n, fn) { storeGet(n, function (t) { var sv = null; try { sv = migrate(JSON.parse(t)); } catch (e) { } if (!sv) { toast('That career cannot be opened now.'); return; } fn(sv); }); };
  A['slot-pick'] = function (d) { pick(+d.v, render); };
  A['slot-go'] = function (d) { pick(+d.v, function () { A['continue'](); }); };
  A['slot-open'] = function (d) { SLT.open = SLT.open === 'm' + d.v ? '' : 'm' + d.v; render(); };
  A['slot-x'] = function () { SLT.open = ''; render(); };
  A['slot-file'] = function (d) { text(+d.v, function (sv) { sfFile(sv).then(function (x) { sfDownload(x.blob, sfName(sv)); toast('Saved ' + sfName(sv)); }); }); if (SLT.open[0] === 'm') A['slot-x'](); };
  A['slot-code'] = function (d) { text(+d.v, function (sv) { expZip(JSON.stringify(sv)).then(function (c) { var no = function () { showModal('<h2>Save code</h2><p class="dim">Copy it and keep it somewhere safe.</p><textarea id="exp" readonly spellcheck="false">' + c + '</textarea><div class="row"><button class="btn pri" data-act="copy">Copy</button><button class="btn" data-act="mclose">Close</button></div>'); }; try { navigator.clipboard.writeText(c).then(function () { toast('Code copied.'); }, no); } catch (e) { no(); } }); }); A['slot-x'](); };
  A['slot-ask'] = function (d) {
    var n = +d.v, m = sltInfo(n); if (!m) return; if (p3qOn()) { SLT.open = 'd' + n; render(); return; } SLT.open = ''; render();
    p3eModal('<div class="zdl zall zask sld"><h2>Delete this career?</h2>' + sltRow(n, m, 1) + '<p>You cannot get it back. Save it to a file first if you may want it later.' + (slotN() > 1 ? ' Your other careers stay as they are.' : '') + '</p><div class="zft"><button class="zbt" data-act="slot-file" data-v="' + n + '">Save to a file</button><span></span><button class="zbt" data-act="mclose">Cancel</button><button class="zbt go2" data-act="slot-del" data-v="' + n + '">Delete it</button></div></div>');
  };
  /* after a delete the career played last is the selected one */
  var after = function () { var n = storePick(storeIx()); if (n === STORE.cur || !STORE.have[n]) { render(); return; } storeSelect(n, function () { S = null; sltPeek(render); }); };
  A['slot-del'] = function (d) { var n = +d.v; storeWipe(n); delete SLT.mini[n]; SLT.open = ''; S = null; closeModal(); after(); toast('Career deleted.'); };
  var w0 = A['wipe-go']; A['wipe-go'] = function () { delete SLT.mini[STORE.cur]; w0.apply(this, arguments); after(); };
  /* Continue on another career than the one this page has played: a fresh page, which goes straight in */
  var c0 = A['continue']; A['continue'] = function () {
    if (STORE.mix || STORE.played && STORE.played !== STORE.cur) { sltReload(0); return; }
    return c0.apply(this, arguments);
  };
  /* wait until the last save is in the database: a big career may not fit in the emergency copy */
  var sltReload = function (n) { if (STORE.pend && STORE.mode === 'idb' && n < 200) { setTimeout(function () { sltReload(n + 1); }, 25); return; } storeFlush(); try { sessionStorage.setItem('gtg-go', '1'); location.reload(); } catch (e) { c0(); } };
  ['new', 'mgr-new'].forEach(function (k) { var a0 = A[k]; A[k] = function () { storeScan(); return a0.apply(this, arguments); }; });
  storeReady(function () { var go = null; try { go = sessionStorage.getItem('gtg-go'); sessionStorage.removeItem('gtg-go'); } catch (e) { } if (go && loadSave()) A['continue'](); else if (home()) { last = ''; render(); } });
})();
