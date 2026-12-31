'use strict';
/* ===== Save storage in IndexedDB (2.6.10) =====
   The career used to live in localStorage, packed with LZW so it fitted the browser's ~5 MB limit. Packing a season-9 career took about
   190 ms on a desktop (more on a phone) at every save. IndexedDB has far more room, so the save is written as plain JSON (about 20 ms).
   - At start the save is read once into STORE.cache; loadSave() reads the cache, so the rest of the game stays synchronous.
   - The first render waits for that read (storeReady), a few milliseconds; after 2.5 s it gives up and uses localStorage as before.
   - A save still found in localStorage at start always wins: it comes from an older version or from a fallback write, so it is the
     latest progress. It is copied into IndexedDB, read back, and only then removed from localStorage.
   - 3.13.0: four career slots. Slot 1 is the key the game always had, so an older save IS slot 1 and nothing is converted; slots 2 to 4
     add ":2" to ":4". Every rule here holds for each slot on its own, the localStorage copies too. The selected slot is STORE.cur;
     which slots are used, when they were last played and the selected one are kept in localStorage (STORE_IX), checked against the
     database at start.
   - If IndexedDB is missing or a write fails, the game falls back to the old localStorage path (LZW), so nothing is lost. */
var STORE = { mode: 'ls', ready: false, cache: null, db: null, q: [], fails: 0, moved: false, persist: false, pend: 0, lsDirty: false, cur: 1, have: {}, fly: {}, dirty: {}, played: 0, mix: false };
var STORE_DB = 'grid-to-glory', STORE_OS = 'kv', STORE_N = 4, STORE_IX = 'gtg-slots';

function storeReady(fn) { if (STORE.ready) { try { fn(); } catch (e) { } } else STORE.q.push(fn); }
function storeDone(mode) {
  if (STORE.ready) return; STORE.mode = mode;
  if (mode === 'ls') {   /* only localStorage: the slots the index knows count as used, even if their save cannot be reached now */
    var x = storeIx(), n; for (n = 1; n <= STORE_N; n++) if (x.t[n] || storeLsHas(n)) STORE.have[n] = 1;
    STORE.cur = storePick(x);
  }
  STORE.ready = true;
  var q = STORE.q; STORE.q = []; q.forEach(function (fn) { try { fn(); } catch (e) { } });
}
function storeKey(n) { n = n || STORE.cur; return n > 1 ? KEY + ':' + n : KEY; }
/* the index: cur = the selected slot, t = when each used slot was last played */
function storeIx() { var x = null; try { x = JSON.parse(localStorage.getItem(STORE_IX)); } catch (e) { } if (!x || typeof x !== 'object') x = STORE.ix || {}; if (!x.t || typeof x.t !== 'object') x.t = {}; return x; }
function storeIxSet(fn) { var x = storeIx(); fn(x); STORE.ix = x; try { localStorage.setItem(STORE_IX, JSON.stringify(x)); } catch (e) { } }
/* the slot to show: the one played last, or the newest one that is there */
function storePick(x) { if (STORE.have[x.cur]) return x.cur; return Object.keys(STORE.have).map(Number).sort(function (a, b) { return (x.t[b] || 0) - (x.t[a] || 0) || a - b; })[0] || 1; }
function storeLsHas(n) { try { return !!localStorage.getItem(storeKey(n)); } catch (e) { return false; } }
/* the save text kept in localStorage by older versions: LZW-packed or plain JSON */
function storeLsRead(n) { try { var j = localStorage.getItem(storeKey(n)); if (!j) return null; return j.indexOf(LZ.TAG) === 0 ? lzUnpack(j) : j; } catch (e) { return null; } }
function storeLsDrop(key) { try { localStorage.removeItem(key); } catch (e) { } }
function storeTx(mode) { return STORE.db.transaction(STORE_OS, mode).objectStore(STORE_OS); }
function storeInit() {
  var idb = null; try { idb = window.indexedDB; } catch (e) { }
  if (!idb) { storeDone('ls'); return; }
  var timer = setTimeout(function () { storeDone('ls'); }, 2500);
  var fail = function () { clearTimeout(timer); storeDone('ls'); };
  var rq; try { rq = idb.open(STORE_DB, 1); } catch (e) { fail(); return; }
  rq.onupgradeneeded = function () { try { rq.result.createObjectStore(STORE_OS); } catch (e) { } };
  rq.onerror = fail; rq.onblocked = fail;
  rq.onsuccess = function () {
    STORE.db = rq.result;
    /* move a localStorage save into its slot: write, read back, then remove the old copy */
    var move = function (n) {
      if (n > STORE_N) { look(); return; }
      var ls = storeLsRead(n), key = storeKey(n); if (!ls) { move(n + 1); return; }
      var w; try { w = storeTx('readwrite'); w.put(ls, key); } catch (e) { fail(); return; }
      w.transaction.onerror = w.transaction.onabort = fail;
      w.transaction.oncomplete = function () {
        var r = storeTx('readonly').get(key);
        r.onerror = fail;
        r.onsuccess = function () {
          if (r.result !== ls) { fail(); return; }
          if (STORE.ready && STORE.mode !== 'idb') return;   /* gave up waiting and runs on localStorage this session: keep that copy */
          storeLsDrop(key); STORE.moved = true; move(n + 1);
        };
      };
    };
    /* which slots are used, then read the selected one */
    var look = function () {
      var k; try { k = storeTx('readonly').getAllKeys(); } catch (e) { fail(); return; }
      k.onerror = fail;
      k.onsuccess = function () {
        if (STORE.ready) return;
        storeSeen(k.result); var cur = storePick(storeIx()), g; STORE.cur = cur;
        try { g = storeTx('readonly').get(storeKey(cur)); } catch (e) { fail(); return; }
        g.onerror = fail;
        g.onsuccess = function () { if (STORE.ready) return; STORE.cache = g.result || null; clearTimeout(timer); storeDone('idb'); };
      };
    };
    move(1);
  };
}
/* the database says which slots are used; the index follows it */
function storeSeen(keys) {
  STORE.have = {}; for (var n = 1; n <= STORE_N; n++) if (keys.indexOf(storeKey(n)) >= 0 || storeLsHas(n)) STORE.have[n] = 1;
  storeIxSet(function (x) { for (var n = 1; n <= STORE_N; n++) { if (!STORE.have[n]) delete x.t[n]; else if (!x.t[n]) x.t[n] = 1; } });
}
/* another tab may have started or deleted a career: look again */
function storeScan(fn) {
  var end = function () { if (fn) fn(); }; if (STORE.mode !== 'idb' || !STORE.db) { end(); return; }
  try { var k = storeTx('readonly').getAllKeys(); k.onsuccess = function () { storeSeen(k.result); end(); }; k.onerror = end; } catch (e) { end(); }
}
/* write the save; on any failure fall back to localStorage (the old path) and stay there for this session */
function storeWrite(json) {
  var n = STORE.cur, key = storeKey(n); if (!json || json === 'null') return;   /* no career is loaded: never write over a slot with nothing */
  if (STORE.played && STORE.played !== n) STORE.mix = true; STORE.played = n; STORE.have[n] = 1;
  storeIxSet(function (x) { x.cur = n; x.t[n] = Date.now(); });
  if (STORE.mode !== 'idb' || !STORE.db) { saveStore(json, key); return; }
  STORE.cache = json;
  try {
    var os = storeTx('readwrite'); os.put(json, key); STORE.pend++; var f = STORE.fly[key] || (STORE.fly[key] = { n: 0 }); f.n++; f.json = json;
    var over = function () { STORE.pend = Math.max(0, STORE.pend - 1); f.n--; if (!f.n && STORE.fly[key] === f) delete STORE.fly[key]; };
    os.transaction.oncomplete = function () {
      over();
      /* every write is in: an emergency copy in localStorage is now older than the database, remove it */
      if (!STORE.fly[key] && STORE.dirty[key] && STORE.mode === 'idb') { storeLsDrop(key); delete STORE.dirty[key]; STORE.lsDirty = Object.keys(STORE.dirty).length > 0; }
    };
    var bad = false; os.transaction.onerror = os.transaction.onabort = function () { if (bad) return; bad = true; over(); STORE.fails++; STORE.mode = 'ls'; try { saveStore(json, key); } catch (e) { try { toast('Could not save: browser storage is full or blocked. Use Save data to export a backup.'); } catch (e2) { } } };
  } catch (e) { STORE.fails++; STORE.mode = 'ls'; saveStore(json, key); }
  if (!STORE.persist) { STORE.persist = true; try { if (navigator.storage && navigator.storage.persist) navigator.storage.persisted().then(function (p) { if (!p) navigator.storage.persist(); }); } catch (e) { } }
}
function storeRead() { if (STORE.mode === 'idb') return STORE.cache; return storeLsRead(); }
/* the save text of any slot */
function storeGet(n, fn) {
  if (n === STORE.cur) { fn(storeRead()); return; }
  if (STORE.mode !== 'idb' || !STORE.db) { fn(storeLsRead(n)); return; }
  try { var g = storeTx('readonly').get(storeKey(n)); g.onsuccess = function () { fn(g.result || null); }; g.onerror = function () { fn(null); }; } catch (e) { fn(null); }
}
/* select a slot that has a career */
function storeSelect(n, fn) {
  storeGet(n, function (t) { if (!t) { fn(false); return; } STORE.cur = n; if (STORE.mode === 'idb') STORE.cache = t; storeIxSet(function (x) { x.cur = n; }); fn(true); });
}
/* point at an empty slot: the next save goes there */
function storeTake(n) { STORE.cur = n; STORE.cache = null; }
function storeWipe(n) {
  n = n || STORE.cur; var key = storeKey(n);
  storeLsDrop(key); delete STORE.fly[key]; delete STORE.dirty[key]; delete STORE.have[n]; storeIxSet(function (x) { delete x.t[n]; });
  if (n === STORE.cur) STORE.cache = null;
  if (STORE.db) { try { storeTx('readwrite').delete(key); } catch (e) { } }
}
/* Emergency copy: a write still in flight when the page is closed, reloaded or sent to the background may never land (the browser can
   abort it). Then the latest save is written to localStorage the old way, at once; the next start takes it (a localStorage save wins). */
function storeFlush() {
  if (STORE.mode !== 'idb' || !STORE.pend) return;
  Object.keys(STORE.fly).forEach(function (key) { try { saveStore(STORE.fly[key].json, key); STORE.dirty[key] = 1; STORE.lsDirty = true; } catch (e) { } });
}
try {
  window.addEventListener('pagehide', storeFlush);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') storeFlush(); });
} catch (e) { }
storeInit();
