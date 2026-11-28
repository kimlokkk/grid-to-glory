'use strict';
/* ===== Save storage in IndexedDB (2.6.10) =====
   The career used to live in localStorage, packed with LZW so it fitted the browser's ~5 MB limit. Packing a season-9 career took about
   190 ms on a desktop (more on a phone) at every save. IndexedDB has far more room, so the save is written as plain JSON (about 20 ms).
   - At start the save is read once into STORE.cache; loadSave() reads the cache, so the rest of the game stays synchronous.
   - The first render waits for that read (storeReady), a few milliseconds; after 2.5 s it gives up and uses localStorage as before.
   - A save still found in localStorage at start always wins: it comes from an older version or from a fallback write, so it is the
     latest progress. It is copied into IndexedDB, read back, and only then removed from localStorage.
   - If IndexedDB is missing or a write fails, the game falls back to the old localStorage path (LZW), so nothing is lost. */
var STORE = { mode: 'ls', ready: false, cache: null, db: null, q: [], fails: 0, moved: false, persist: false, pend: 0, lsDirty: false };
var STORE_DB = 'grid-to-glory', STORE_OS = 'kv';

function storeReady(fn) { if (STORE.ready) { try { fn(); } catch (e) { } } else STORE.q.push(fn); }
function storeDone(mode) {
  if (STORE.ready) return; STORE.mode = mode; STORE.ready = true;
  var q = STORE.q; STORE.q = []; q.forEach(function (fn) { try { fn(); } catch (e) { } });
}
/* the save text kept in localStorage by older versions: LZW-packed or plain JSON */
function storeLsRead() { try { var j = localStorage.getItem(KEY); if (!j) return null; return j.indexOf(LZ.TAG) === 0 ? lzUnpack(j) : j; } catch (e) { return null; } }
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
    var ls = storeLsRead(), g;
    try { g = storeTx('readonly').get(KEY); } catch (e) { fail(); return; }
    g.onerror = fail;
    g.onsuccess = function () {
      var inDb = g.result || null;
      if (!ls) { STORE.cache = inDb; clearTimeout(timer); storeDone('idb'); return; }
      /* move the localStorage save in: write, read back, then remove the old copy */
      var w; try { w = storeTx('readwrite'); w.put(ls, KEY); } catch (e) { fail(); return; }
      w.transaction.onerror = fail;
      w.transaction.oncomplete = function () {
        var r = storeTx('readonly').get(KEY);
        r.onerror = fail;
        r.onsuccess = function () {
          if (r.result !== ls) { fail(); return; }
          if (STORE.ready && STORE.mode !== 'idb') return;   /* gave up waiting and runs on localStorage this session: keep that copy */
          try { localStorage.removeItem(KEY); } catch (e) { }
          STORE.cache = ls; STORE.moved = true; clearTimeout(timer); storeDone('idb');
        };
      };
    };
  };
}
/* write the save; on any failure fall back to localStorage (the old path) and stay there for this session */
function storeWrite(json) {
  if (STORE.mode !== 'idb' || !STORE.db) { saveStore(json); return; }
  STORE.cache = json;
  try {
    var os = storeTx('readwrite'); os.put(json, KEY); STORE.pend++;
    os.transaction.oncomplete = function () {
      STORE.pend = Math.max(0, STORE.pend - 1);
      /* every write is in: an emergency copy in localStorage is now older than the database, remove it */
      if (!STORE.pend && STORE.lsDirty && STORE.mode === 'idb') { try { localStorage.removeItem(KEY); } catch (e) { } STORE.lsDirty = false; }
    };
    os.transaction.onerror = os.transaction.onabort = function () { STORE.pend = Math.max(0, STORE.pend - 1); STORE.fails++; STORE.mode = 'ls'; try { saveStore(json); } catch (e) { try { toast('Could not save: browser storage is full or blocked. Use Save data to export a backup.'); } catch (e2) { } } };
  } catch (e) { STORE.fails++; STORE.mode = 'ls'; saveStore(json); }
  if (!STORE.persist) { STORE.persist = true; try { if (navigator.storage && navigator.storage.persist) navigator.storage.persisted().then(function (p) { if (!p) navigator.storage.persist(); }); } catch (e) { } }
}
function storeRead() { if (STORE.mode === 'idb') return STORE.cache; return storeLsRead(); }
function storeWipe() {
  try { localStorage.removeItem(KEY); } catch (e) { }
  STORE.cache = null;
  if (STORE.db) { try { storeTx('readwrite').delete(KEY); } catch (e) { } }
}
/* Emergency copy: a write still in flight when the page is closed, reloaded or sent to the background may never land (the browser can
   abort it). Then the latest save is written to localStorage the old way, at once; the next start takes it (a localStorage save wins). */
function storeFlush() {
  if (STORE.mode !== 'idb' || !STORE.pend || !STORE.cache) return;
  try { saveStore(STORE.cache); STORE.lsDirty = true; } catch (e) { }
}
try {
  window.addEventListener('pagehide', storeFlush);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') storeFlush(); });
} catch (e) { }
storeInit();
