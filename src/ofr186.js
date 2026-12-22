'use strict';
/* ===== 2.84.0 (ofr186.js): an offer that cannot be made says why (manager, Drivers tab) =====
   drvOffer checks the seats and the driver budget before it asks the driver. When one of them said no nothing was recorded and
   the Offer or Renew button did nothing at all. Now the button carries the reason (Seats full, Over budget), a tap explains it
   with names and sums, and the scout report shows the same line. The rules are the same. */
function ofrName(S, uid) { var x = drvState(S).deal[uid], f = x ? null : drvFind(S, uid); return x ? { n: x.n, pay: x.pay, deal: x.k } : f ? { n: f.d.name, pay: f.d.con ? f.d.con.pay : 0, end: f.d.con ? f.d.con.end : null } : null; }
function ofrLast(n) { return String(n).split(' ').pop(); }
/* null when the offer can be put to the driver; else the reason, in two or three words and in full */
function ofrBlock(S, uid, lvl) {
  var t = drvTeam(S); if (!t) return null;
  var st = drvState(S), f = drvFind(S, uid), N = S.season + 1; if (!f || st.deal[uid]) return null;
  var L = drvNext(S, t).map(function (u) { return ofrName(S, u); }).filter(Boolean);
  if (L.length >= 2) return { k: 'seat', s: 'Seats full', l: 'Both S' + N + ' seats are taken: ' + L.map(function (x) { return ofrLast(x.n) + (x.deal ? (x.deal === 'renew' ? ' (renewed)' : ' (signed)') : ' (contract to S' + x.end + ')'); }).join(' and ') + '. ' + (L.some(function (x) { return x.deal; }) ? 'Undo a deal' : 'Release one of them') + ' to free a seat.' };
  lvl = lvl || st.lvl || 'fair'; var pay = drvPay(S, t, f.d, lvl);
  if (drvBudget(S, t, pay)) return null;
  var sum = L.reduce(function (a, x) { return a + (x.pay || 0); }, 0), low = lvl === 'max' ? ['plus', 'fair'] : lvl === 'plus' ? ['fair'] : [], fit = low.filter(function (k) { return drvBudget(S, t, drvPay(S, t, f.d, k)); })[0];
  var m = function (v) { return '$' + v.toFixed(1) + 'M'; };
  return { k: 'pay', s: 'Over budget', l: ofrLast(f.d.name) + ' at ' + m(pay) + (sum ? ' plus ' + L.map(function (x) { return ofrLast(x.n); }).join(', ') + ' at ' + m(sum) : '') + ' is over the driver budget of ' + m(leadDriverBudget(S, t) * 1.1) + '. ' + (fit ? (fit === 'plus' ? '+30%' : 'Fair pay') + ' (' + m(drvPay(S, t, f.d, fit)) + ') fits.' : 'He is too expensive for next season.') };
}
(function () {
  if (typeof A === 'undefined' || typeof drvOffer !== 'function') return;
  ['drv-sign', 'drv-renew'].forEach(function (k) {
    var a0 = A[k]; if (!a0) return;
    A[k] = function (d) { var b = null; try { b = ofrBlock(S, String(d.v).split('|')[0]); } catch (e) { } if (b) { showModal('<h2>' + b.s + '</h2><p>' + esc(b.l) + '</p><button class="btn pri wide" data-act="mclose">OK</button>'); return; } return a0.apply(this, arguments); };
  });
  var css = '<style>.ofr-no.ofr-no{opacity:.62;border-style:dashed!important;white-space:nowrap;padding-left:4px;padding-right:4px;font-size:11.5px;letter-spacing:0}.ofr-why{margin:0;padding:9px 12px;border-radius:12px;font-size:12.5px;line-height:1.4;background:rgba(232,140,0,.14)}</style>';
  /* cards: the button carries the reason and still answers a tap */
  var mark = function (h) {
    return h.replace(/<button class="btn sm" data-act="drv-(sign|renew)" data-v="([^"|]+)\|(\d)">[^<]*<\/button>/g, function (m, k, u) { var b = ofrBlock(S, u); return b ? m.replace('class="btn sm"', 'class="btn sm ofr-no"').replace(/>[^<]*<\/button>$/, '>' + b.s + '</button>') : m; });
  };
  if (typeof mhqDrv === 'function') { var d0 = mhqDrv; mhqDrv = function () { var h = d0.apply(this, arguments); try { return css + mark(h); } catch (e) { return h; } }; }
  if (typeof sctReport === 'function') { var r0 = sctReport; sctReport = function (S, d) {
    var h = r0.apply(this, arguments);
    try { var b = h.indexOf('data-act="sct-do" data-v="sign|') >= 0 ? ofrBlock(S, d.uid) : null; if (!b) return h;
      h = h.replace(/<button class="btn pri" data-act="sct-do" data-v="sign\|([^"]*)">[^<]*<\/button>/, '');
      return css + h.replace('<div class="sctr-bt">', function (m) { return '<p class="ofr-why"><b>' + b.s + '.</b> ' + esc(b.l) + '</p>' + m; }); } catch (e) { return h; }
  }; }
})();
