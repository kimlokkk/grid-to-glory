'use strict';
/* ===== Save as a file, share it, import it back (2.6.10) =====
   A season-9 career is about 250k characters as an export code, too long to copy on a phone. The same code now goes into a small file
   (grid-to-glory-<name>-S9R9.gtg, about 250 KB) that is downloaded, or shared on a phone (Drive, WhatsApp, Files). Import reads the file.
   The text code stays available for older habits. A backup button sits on the season review. */
function sfSlug(s) { return String(s || 'career').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24) || 'career'; }
function sfName(sv) { var p = sv && (sv.mgr && sv.pi < 0 ? sv.mgr : sv.drivers && sv.drivers[sv.pi]); return 'grid-to-glory-' + sfSlug(p && p.name) + '-S' + (sv.season || 1) + 'R' + (sv.round || 0) + '.gtg'; }
function sfCareer() { if (UI.screen !== 'menu') return S; var sv = loadSave(); if (!sv || !sv.drivers) return sv; try { return migrate(sv); } catch (e) { return sv; } }   /* 2.6.18: a file saved from the menu carries the same updates as a loaded career */
function sfCanShare(f) { try { return !!(navigator.share && navigator.canShare && navigator.canShare({ files: [f] })); } catch (e) { return false; } }
function sfFile(sv) { return expZip(JSON.stringify(sv)).then(function (code) { var f = null; try { f = new File([code], sfName(sv), { type: 'application/octet-stream' }); } catch (e) { } return { code: code, file: f, blob: new Blob([code], { type: 'application/octet-stream' }) }; }); }
function sfDownload(blob, name) {
  var url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = name; a.rel = 'noopener';
  document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1500);
}
/* the export window: file first, share on phones, the text code folded below */
A['export'] = function () {
  var sv = sfCareer(); if (!sv || !sv.drivers) { toast('No saved career to export.'); return; }
  sfFile(sv).then(function (x) {
    UI.sfLast = { sv: sv, x: x };
    var share = x.file && sfCanShare(x.file), kb = Math.max(1, Math.round(x.code.length / 1024));
    showModal('<h2>Export save</h2><p class="dim">Season ' + sv.season + ', round ' + sv.round + ' · a ' + kb + ' KB file, everything included. Keep it in Drive, Files or a chat with yourself.</p>' +
      '<div class="stack"><button class="btn pri wide" data-act="sf-save">Save as file</button>' + (share ? '<button class="btn wide" data-act="sf-share">Share file…</button>' : '') +
      '<details class="sf-code"><summary>Or copy the code (' + Math.round(x.code.length / 1000) + 'k characters)</summary><textarea id="exp" readonly spellcheck="false">' + x.code + '</textarea><button class="btn sm" data-act="copy">Copy code</button></details>' +
      '<button class="btn wide" data-act="mclose">Close</button></div>');
  });
};
A['sf-save'] = function () { var l = UI.sfLast; if (!l) return; sfDownload(l.x.blob, sfName(l.sv)); toast('Saved ' + sfName(l.sv)); };
A['sf-share'] = function () {
  var l = UI.sfLast; if (!l || !l.x.file) return;
  navigator.share({ files: [l.x.file], title: 'Grid to Glory save', text: 'Season ' + l.sv.season + ', round ' + l.sv.round }).catch(function (e) { if (!e || e.name !== 'AbortError') sfDownload(l.x.blob, sfName(l.sv)); });
};
/* one tap from the season review */
A['sf-backup'] = function () {
  if (!S || !S.drivers) return;
  sfFile(S).then(function (x) {
    UI.sfLast = { sv: S, x: x };
    if (x.file && sfCanShare(x.file) && window.matchMedia && matchMedia('(pointer: coarse)').matches) A['sf-share']();
    else { sfDownload(x.blob, sfName(S)); toast('Backup saved: ' + sfName(S)); }
    S.sfBackup = S.season; save(); render();
  });
};
/* import: a file or the code */
A['import'] = function () {
  showModal('<h2>Import save</h2><p class="dim">Choose a save file (.gtg) or paste a save code. ' + (slotFree() ? 'It goes into a free slot.' : 'All ' + STORE_N + ' slots are used, so it replaces the career you played last.') + '</p>' +
    '<label class="btn pri wide sf-pick">Choose file<input type="file" id="imp-file" accept=".gtg,.txt,text/plain,application/octet-stream" hidden></label>' +
    '<details class="sf-code"><summary>Or paste a code</summary><textarea id="imp" spellcheck="false"></textarea><button class="btn sm" data-act="import-go">Import code</button></details>' +
    '<button class="btn wide" data-act="mclose">Cancel</button>');
};
document.addEventListener('change', function (e) {
  if (!e.target || e.target.id !== 'imp-file' || !e.target.files || !e.target.files[0]) return;
  var f = e.target.files[0], rd = new FileReader();
  rd.onload = function () { var ta = document.getElementById('imp'); if (!ta) return; ta.value = String(rd.result || ''); A['import-go'](); };
  rd.onerror = function () { toast('Could not read that file.'); };
  rd.readAsText(f);
});
/* the save-data window on the main menu */
A['mm-save'] = function () {
  var c = typeof mmCareer44 === 'function' ? mmCareer44(loadSave()) : loadSave();
  showModal('<h2>Save data</h2><p class="dim" style="margin:12px 0 20px">Keep a backup of your career or bring one from another device.</p><div class="stack">' +
    (c ? '<button class="btn pri wide" data-act="export">Export career (file or code)</button>' : '') + '<button class="btn wide" data-act="import">Import a save file or code</button>' +
    (c ? '<button class="btn wide" data-act="sp-open">Copy story pack</button>' : '') + '<button class="btn wide" data-act="mclose">Back to menu</button></div>');
};
/* backup card on the season review */
function sfBackupHTML() {
  if (!S || !S.drivers) return '';
  var done = S.sfBackup === S.season;
  return '<section class="card sf-backup' + (done ? ' done' : '') + '"><div><small>Back up your career</small><b>' + (done ? 'Season ' + S.season + ' backed up' : 'Save season ' + S.season + ' to a file') + '</b><span>Browsers can clear their storage. A file in Drive or Files keeps your career safe and moves it to another device.</span></div>' +
    '<button class="btn ' + (done ? '' : 'pri') + '" data-act="sf-backup">' + (done ? 'Save again' : 'Back up') + '</button></section>';
}
(function () {
  if (typeof vSeason !== 'function') return;
  var v0 = vSeason;
  vSeason = function () { var h = v0.apply(this, arguments); if (!S || !S.lastSummary) return h; var k = h.lastIndexOf('</div>'); return k >= 0 ? h.slice(0, k) + sfBackupHTML() + h.slice(k) : h + sfBackupHTML(); };
})();
