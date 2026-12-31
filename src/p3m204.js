'use strict';
/* ===== 3.0 The opening menu, a new manager career, saves and settings (PC) =====
   Only the look: continue, new, export, import and the settings are the actions that were there before. */
function p3mCar(sv) {   /* who the saved game belongs to: a driver or a manager */
  var c = sv && sv.drivers && sv.teams ? mmCareer44(sv) : null; if (!c) return null;
  var m = sv.mgr && sv.pi < 0 ? sv.mgr : null, n = seasonRounds(sv), t = c.t, rk = c.rank, role = c.league + ' driver', who = m ? { name: m.name, nat: m.nat, age: m.age } : c.p, cc = sv.cal && CIRCUITS[sv.cal[sv.round]];
  if (m) { t = sv.teams.filter(function (x) { return x.dev && x.dev.tp && x.dev.tp.me; })[0] || null; if (m.stage !== 'tp') t = null; rk = t ? teamStandings(sv).indexOf(t) + 1 : null; role = 'Team principal'; }
  var next = !m && sv.playerRetired ? 'Career complete' : !m && sv.bench ? 'Waiting for a seat' : m && !t ? m.offer || m.open ? 'A team wants you' : 'Waiting for a team' : sv.round >= n ? 'Season ' + sv.season + ' is over' : cc ? 'Next: ' + p3Gp(cc.name) + ', round ' + (sv.round + 1) + ' of ' + n : 'Race weekend';
  return { m: m, t: t, rk: rk, role: role, who: who, next: next, s: sv.season, pic: m ? null : c.p };
}
function p3mSafe(fn) { var s0 = S; S = { mgr: {} }; try { return fn(); } finally { S = s0; } }   /* a face without a loaded career */
function p3mPic(sv, c, size) {
  if (c.pic) return helmetSVG(c.pic, size, false, sv); var d = c.m && !c.m.fresh ? (sv.retired || []).filter(function (x) { return x.uid === c.m.uid || x.name === c.m.name; })[0] : null; if (d) return helmetSVG(d, size, false, sv);
  var n = sv.mgr && sv.mgr.p3f; return p3mSafe(function () { if (n) S.mgr.p3f = { }; if (n && n['s:' + c.who.name]) S.mgr.p3f['s:' + c.who.name] = n['s:' + c.who.name]; return p3Staff(c.who, null, '#8fa0cc'); });
}
function p3mCard(sv, c, btn, foot) { return '<div class="a"><span class="zh">' + p3mPic(sv, c, 80) + '</span><span><small>' + (btn ? c.role + ', season ' + c.s : esc(c.who.name) + ', season ' + c.s) + '</small><b>' + esc(c.t ? c.t.name : c.who.name) + '</b></span><em>' + (c.rk ? p3Ord(c.rk) : '') + '</em></div><div class="b"><span>' + esc(foot || c.next) + '</span>' + (btn ? '<span class="zbt go2">Continue</span>' : '') + '</div>'; }
function p3mTeam(c) { return c && c.t && c.t.color ? c.t : TEAMS[Math.floor(Date.now() / 86400000) % TEAMS.length]; }
function p3mWrap(t, cls, body) { p3Load(); p3Url('bg_track'); p3Style(['home', 'team', 'drv', 'sea', 'you', 'race', 'wk', 'xt']); return pcxCss() + '<div class="' + p3Cls('zz ' + cls) + '" style="' + p3Vars(t) + '">' + body + '</div>'; }
function p3mMenu() {
  var sv = loadSave(), c = p3mCar(sv), t = p3mTeam(c), free = slotFree(), n = slotN();
  return p3mWrap(t, 'zmn', '<div class="zmu">' + p3Car(t, 'front', '', 'class="zkr"') + '<div class="zlf zsl"><h1>Grid to<br><span>Glory</span></h1><div class="zsn">' + (c ? sltBig(sv, c) : '') + sltRows() +
    (n ? '<div class="zhl"><span>' + (free ? 'New career' : 'All ' + STORE_N + ' slots are used') + '</span><small>' + (free ? p3Pl(STORE_N - n, 'free slot') : 'Delete one to start again') + '</small></div>' : '') +
    (free ? '<div class="zmb"><button data-act="new"><s>' + p3I('helm') + '</s><span><b>Driver career</b><small>From F3 to F1</small></span></button><button data-act="mgr-new"><s>' + p3I('board') + '</s><span><b>Manager career</b><small>Run an F1 team</small></span></button></div>' : '') +
    '<div class="zmm"><button data-act="p3-set-open">Saves</button><button data-act="p3-set-open">Settings</button><button data-act="mm-hall">Hall of fame</button><button data-act="chlog">What\'s new</button></div></div></div><p class="zve">Version ' + APEX.ver + '. All teams, drivers and tracks are made up.</p></div>');
}
/* ---------- a new manager ---------- */
var P3_BG = { eng: ['wt', 'Engineer', 'You worked in a design office', 'Reading the car'], drv: ['helm', 'Driver', 'You raced, without a title', 'Signing drivers'], biz: ['coin', 'Business', 'You sold sponsorship for a team', 'Sponsor money'] };
function p3mRate(name, k) {   /* the rating a new principal with this name gets, as in stfRookie and mgrFreshPerson */
  try { var B = MGRBG[k], R = STF.rookie, r = clamp(Math.round(R.base + Math.max(0, B.fb - 70) * R.fb + Math.max(0, B.cons - 70) * R.cons + Math.min(B.ns, 15) * R.season + hgauss(name + '|tpr2') * R.sd), R.lo, R.hi); return Math.round(50 + clamp(leadRating('tp', leadMul('tp', leadRating('tp', leadMul('tp', r)) + B.r)), 0, 100) * 0.49); } catch (e) { return null; }
}
function p3mSide(sv) {
  var nm = (UI.mgrName || '').trim(), P = (nm || 'Your name').split(' '), nat = UI.mgrNat, k = UI.mgrBg || 'eng', r = nm.length > 1 ? p3mRate(nm, k) : null, c = p3mCar(slotClash());
  return '<span class="zh">' + (nm.length > 1 ? p3mSafe(function () { return p3Staff({ name: nm, nat: nat, age: 38 }, null, '#8fa0cc'); }) : p3I('you')) + '</span><small>Team principal, 38 years</small><h2>' + esc(P[0]) + (P[1] ? '<br>' + esc(P.slice(1).join(' ')) : '') + '</h2><div class="zfc"><p>Rating<b>' + (r == null ? '–' : r) + '</b></p><p>Background<b>' + P3_BG[k][1] + '</b></p><p>First offers<b>2 teams</b></p></div>' +
    (c ? '<div class="zwn"><b>' + (UI.mgrSure ? 'Are you sure?' : 'You have a save already') + '</b>A new game replaces ' + esc(c.t ? c.t.name : c.who.name) + ', S' + c.s + '. Save it to a file first.</div>' : '');
}
function p3mNew() {
  var sv = slotClash(), t = p3mTeam(p3mCar(loadSave())), bg = UI.mgrBg || 'eng', nm = (UI.mgrName || '').trim(); if (!UI.mgrNat) UI.mgrNat = 'GB';
  var rt = {}, hi = 0; Object.keys(P3_BG).forEach(function (k) { rt[k] = p3mRate(nm || 'New', k); hi = Math.max(hi, rt[k] || 0); });
  var card = function (k) { var b = P3_BG[k], known = MGRBG[k].rep >= 40; return '<button class="' + (bg === k ? 'on' : '') + '" data-act="mgr-bg" data-v="' + k + '"><div class="im2">' + p3I(b[0]) + '</div><div class="bx"><b>' + b[1] + '</b><small>' + b[2] + '</small>' + (nm.length > 1 && rt[k] != null ? '<p>Rating<b class="' + (rt[k] === hi && k === 'eng' ? 'g' : '') + '">' + rt[k] + '</b></p>' : '<p>Rating<b class="' + (k === 'eng' ? 'g' : '') + '">' + (k === 'eng' ? 'A bit higher' : 'Normal') + '</b></p>') + '<p>Known by drivers<b class="' + (known ? 'g' : '') + '">' + (known ? 'Yes' : 'No') + '</b></p><p>Good at<b>' + b[3] + '</b></p></div></button>'; };
  return p3mWrap(t, 'rq li ze', p3eTop(null, null, -1, 'New game', 'Manager career', '', '<button class="pwm" data-act="menu">Menu</button>') + '<div class="zm zst2"><section class="zc zfm"><h3>Who are you?</h3><div class="zin"><label>Name<input type="text" id="mgr-name" maxlength="36" autocomplete="off" placeholder="Your name" value="' + esc(UI.mgrName || '') + '"></label><label>Country<span class="zse"><i>' + p3Flag(UI.mgrNat, 'class="fg"') + '</i><select id="p3-nat">' + NATS.slice().sort(function (a, b) { return a[1] < b[1] ? -1 : 1; }).map(function (n) { return '<option value="' + n[0] + '"' + (n[0] === UI.mgrNat ? ' selected' : '') + '>' + esc(n[1]) + '</option>'; }).join('') + '</select></span></label></div><h3>What did you do before?</h3><div class="zb3">' + ['eng', 'drv', 'biz'].map(card).join('') + '</div></section><section class="zc zps" id="p3-me">' + p3mSide(sv) + '</section></div>' +
    p3eFoot('Next: pick your first team', 'Two of the slowest teams want to talk.', [sv ? ['Save my old game', 'p3-file', ''] : null, [sv && UI.mgrSure ? 'Yes, start a new game' : 'Start', 'mgr-new-go', 'yes']]));
}
/* ---------- saves and settings ---------- */
var P3_BOX = '<svg viewBox="0 0 64 64"><path d="M32 4l26 13-26 13L6 17z" fill="#8fa0cc"/><path d="M6 17l26 13v30L6 46z" fill="#1f2a55"/><path d="M58 17L32 30v30l26-14z" fill="#d62839"/><path d="M19 10.500l26 13v9l6-3v-9L25 7.500z" fill="#f4b92a"/></svg>';
var P3_MOON = '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="#33416e"/><path d="M20 7a10 10 0 1 0 5 14A9 9 0 0 1 20 7z" fill="#ffd23f"/></svg>';
function p3mSet() {
  var sv = loadSave(), c = p3mCar(sv), t = p3mTeam(c), n = sv ? seasonRounds(sv) : 0, st = sv && sv.settings || {};
  var tw = function (a, b, on, act) { return '<div class="sgx2"><button class="' + (on ? 'on' : '') + '" aria-pressed="' + !!on + '" data-act="' + (on ? 'p3-nop' : act) + '">' + a + '</button><button class="' + (on ? '' : 'on') + '" aria-pressed="' + !on + '" data-act="' + (on ? act : 'p3-nop') + '">' + b + '</button></div>'; };
  var row = function (ic, b, s, x) { return '<div class="zsw"><s>' + ic + '</s><span><b>' + b + '</b><small>' + s + '</small></span>' + x + '</div>'; }, btn = function (l, a, g) { return '<button class="zbt ' + (g ? 'go2' : '') + '" data-act="' + a + '">' + l + '</button>'; };
  var tabs = sltTabs(), left = c ? '<h4>' + (tabs ? 'Your careers' : 'Your save') + '</h4>' + tabs + '<div class="zcu"><div class="zco">' + p3mCard(sv, c, 0, (sv.round >= n ? 'All ' + n + ' races done' : 'Round ' + (sv.round + 1) + ' of ' + n) + ', saved on this device') + '</div></div>' + row(P3_BOX, 'Save to a file', 'Keep it safe, or move it to another device', btn('Save file', 'p3-file', 1)) + row(p3I('deal'), 'Copy as a code', 'For a chat with yourself', btn('Copy code', 'p3-code')) + row(p3I('horn'), 'Story pack', 'The latest race and season as text', btn('Copy text', 'sp-open')) : '<h4>No save on this device</h4><div class="zcu"><p class="zno">Start a career from the menu, or load a save file here.</p></div>';
  left += '<h4 class="zh4">Load a save</h4><label class="zdz" id="p3-drop"><input type="file" id="p3-in" accept=".gtg,.txt,text/plain,application/octet-stream"><span><s>' + P3_BOX + '</s>Drop a save file here, or choose one<br><small>' + (!c ? 'A .gtg file from Grid to Glory' : slotFree() ? 'It goes into a free slot' : 'All ' + STORE_N + ' slots are used, so it replaces ' + esc(c.t ? c.t.name : c.who.name)) + '</small></span></label><div class="zpa"><input type="text" id="p3-paste" placeholder="Or paste a save code here" autocomplete="off" aria-label="Save code"><button class="zbt" data-act="p3-paste">Load code</button></div>';
  var right = '<h4>Settings</h4>' + row(P3_MOON, 'Look', 'Race weekend: bright or dark', tw('Bright', 'Dark', PCX.theme !== 'dk', 'pcx-theme')) + row(p3I('horn'), 'Sound', 'Buttons and race moments', tw('On', 'Off', SND.on, 'snd-toggle'));
  if (c && !c.m) right += '<h4 class="zh4">Driver career</h4>' + row(p3I('gun'), 'Race decisions', 'Who decides in the race', tw('You', 'Team', st.ask, 'p3-opt-ask')) + row(p3I('flag'), 'Mini games', 'Start, overtakes and more', tw('On', 'Off', st.mini, 'p3-opt-mini')) + row(p3I('fb'), 'Tips', 'Short help on new screens', tw('On', 'Off', st.tips !== false, 'p3-opt-tips'));
  return p3mWrap(t, 'rq li ze znf', p3eTop(null, null, -1, 'Grid to Glory', 'Saves, settings', '', '<button class="pwm" data-act="menu">Menu</button>') + '<div class="zm zsv"><section class="zc">' + left + '</section><section class="zc">' + right + '<div class="zab"><b>Version ' + APEX.ver + '</b><button class="zbt" data-act="chlog">What\'s new</button></div></section></div>');
}
function p3mLoad(text) {   /* read first, ask, then replace */
  text = String(text || '').trim(); if (!text) { toast('That save is empty.'); return; }
  Promise.resolve().then(function () { return expUnzip(text); }).then(function (json) {
    var o = JSON.parse(json); if (!o.drivers || !o.teams) throw 0; if (o.saveVer > APEX.save) { toast('This save needs a newer version of the game.'); return; }
    UI.p3in = text; sltPeek(function () {
      var c = p3mCar(o), cur = p3mCar(loadSave()), same = sltSame(o), free = slotFree(); if (!same && free || !cur) { A['p3-in-yes']({ v: 'new' }); return; }
      var old = same ? sltInfo(same) : { nm: cur.t ? cur.t.name : cur.who.name, at: sltAt(loadSave()) };
      p3eModal('<div class="zdl zall zask" style="' + p3Vars(p3mTeam(c)) + '"><h2>' + (same ? 'You have this career already' : 'Load this save?') + '</h2><div class="zcu"><div class="zco">' + p3mCard(o, c, 0) + '</div></div><p>' + (same ? 'The one in the game is at ' + old.at + '. The file is at ' + sltAt(o) + '. Replacing cannot be undone.' : 'All ' + STORE_N + ' slots are used. It replaces ' + esc(old.nm) + ', ' + old.at + ', on this device. This cannot be undone.') + '</p><div class="zft"><span></span><button class="zbt" data-act="mclose">Cancel</button>' + (same && free ? '<button class="zbt" data-act="p3-in-yes" data-v="new">Keep both</button>' : '') + '<button class="zbt go2" data-act="p3-in-yes" data-v="' + (same || STORE.cur) + '">' + (same ? 'Replace it' : 'Load it') + '</button></div></div>');
    });
  }).catch(function () { toast('This is not a Grid to Glory save.'); });
}
function p3mRead(f) { var r = new FileReader(); r.onload = function () { p3mLoad(r.result); }; r.onerror = function () { toast('Could not read that file.'); }; r.readAsText(f); }
/* ---------- wiring ---------- */
(function () {
  if (typeof A === 'undefined' || typeof render !== 'function') return;
  var tr = function (n, fn, old) { if (p3On()) { try { return fn(); } catch (e) { p3Fail(n, e); } } if (P3.stack) p3Style([]); return old(); };
  if (typeof vMenu === 'function') { var m0 = vMenu; vMenu = function () { var a = arguments, me = this; return tr('menu', p3mMenu, function () { return m0.apply(me, a); }); }; }
  if (typeof vMgrNew === 'function') { var n0 = vMgrNew; vMgrNew = function () { var a = arguments, me = this; return tr('new manager', p3mNew, function () { return n0.apply(me, a); }); }; }
  if (typeof mgrNewCareer === 'function') { var c0 = mgrNewCareer; mgrNewCareer = function (name, bg, nat) {
    nat = nat || (UI.screen === 'mgrnew' && UI.mgrNat) || undefined; var g = c0.call(this, name, bg, nat);
    if (g && nat) try { g.mgr.p3f = p3mSafe(function () { p3Staff({ name: name, nat: nat, age: 38 }); return S.mgr.p3f; }) || {}; } catch (e) { }   /* the face he was shown */
    return g;
  }; }
  var r0 = render; render = function () {
    if (UI.screen === 'p3set') { if (p3On()) { try { applyTheme(); $app.innerHTML = '<div class="app">' + p3mSet() + '</div>'; return; } catch (e) { p3Fail('settings', e); } } UI.screen = 'menu'; }
    return r0.apply(this, arguments);
  };
  A['p3-set-open'] = function () { UI.screen = 'p3set'; render(); };
  A['p3-nop'] = function () { };
  A['p3-file'] = function () { var sv = loadSave(); if (!sv) return; sv = migrate(sv); sfFile(sv).then(function (x) { sfDownload(x.blob, sfName(sv)); toast('Saved ' + sfName(sv)); }); };
  A['p3-code'] = function () { var sv = loadSave(); if (!sv) return; expZip(JSON.stringify(migrate(sv))).then(function (c) { var no = function () { A['export'](); }; try { navigator.clipboard.writeText(c).then(function () { toast('Code copied.'); }, no); } catch (e) { no(); } }); };
  A['p3-paste'] = function () { var e = document.getElementById('p3-paste'); if (e) p3mLoad(e.value); };
  A['p3-in-yes'] = function (d) { var v = UI.p3in, to = d && +d.v; UI.p3in = null; if (!v) return; expUnzip(v).then(function (j) { var o = migrate(JSON.parse(j)); if (to) storeTake(to); else slotNew(); S = o; UI.wk = null; save(); closeModal(); UI.screen = 'hub'; UI.tab = 'utama'; UI.mtab = 'hq'; UI.p3pg = null; render(); toast('Save loaded.'); }).catch(function () { toast('This is not a Grid to Glory save.'); }); };
  ['ask', 'mini', 'tips'].forEach(function (k) { A['p3-opt-' + k] = function () { var sv = loadSave(); if (!sv) return; S = migrate(sv); A[k === 'tips' ? 'tips-toggle' : k](); }; });
  if (typeof document === 'undefined') return;
  document.addEventListener('input', function (e) { if (e.target && e.target.id === 'mgr-name' && document.getElementById('p3-me')) { UI.mgrName = e.target.value; clearTimeout(P3.nmT); P3.nmT = setTimeout(function () { var x = document.getElementById('p3-me'); if (x) { x.innerHTML = p3mSide(loadSave()); } }, 160); } });
  document.addEventListener('change', function (e) {
    if (!e.target) return;
    if (e.target.id === 'p3-nat') { UI.mgrNat = e.target.value; render(); } else if (e.target.id === 'mgr-name' && document.getElementById('p3-me')) { UI.mgrName = e.target.value; }
    else if (e.target.id === 'p3-in' && e.target.files && e.target.files[0]) { p3mRead(e.target.files[0]); e.target.value = ''; }
  });
  ['dragover', 'drop'].forEach(function (n) { document.addEventListener(n, function (e) { var z = document.getElementById('p3-drop'); if (!z || UI.screen !== 'p3set') return; e.preventDefault(); z.classList.toggle('ov', n === 'dragover'); if (n === 'drop' && e.dataTransfer && e.dataTransfer.files[0]) p3mRead(e.dataTransfer.files[0]); }); });
  if (typeof storeReady === 'function') storeReady(function () { if (UI.screen === 'menu') render(); });
})();
/* ---------- the older dialogs in the new look: only their clothes ---------- */
(function () {
  if (typeof showModal !== 'function') return;
  var s0 = showModal; showModal = function () {
    var out = s0.apply(this, arguments);
    try { if ((p3On() || document.querySelector('.ph')) && (/^(menu|mgrnew|p3set)$/.test(UI.screen) || S && S.mgr && S.pi < 0)) { var b = document.querySelector('#modal .mbox'); if (b) { b.classList.add('p3b'); b.setAttribute('style', p3Vars(S && S.mgr && S.teams && UI.screen !== 'menu' ? p3eVT(S) : p3mTeam(p3mCar(loadSave())))); } } } catch (e) { }
    return out;
  };
})();
/* one face and one car for everybody: the files show the same person and car as the pages */
(function () {
  var on = function () { return !!(S && S.mgr && S.pi < 0 && p3On()); };
  if (typeof leadAvatarSVG === 'function') { var a0 = leadAvatarSVG; leadAvatarSVG = function (p, kind, col, size) { if (on() && p && p.name) { try { return '<span class="p3av" style="width:' + (size || 48) + 'px;height:' + (size || 48) + 'px">' + p3Staff(p, { color: col || '#6b7290' }, '#dfe5f3') + '</span>'; } catch (e) { } } return a0.apply(this, arguments); }; }
  if (typeof pdCar === 'function') { var c0 = pdCar; pdCar = function (t) { if (on() && t && t.color) { try { return '<div class="pd-car p3cr">' + p3Car(t, 'angle', '') + '</div>'; } catch (e) { } } return c0.apply(this, arguments); }; }
})();
