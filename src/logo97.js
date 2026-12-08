'use strict';
/* ===== Team and engine-maker logos (2.15.0) =====
   Original inline SVG marks built on each team's story (see lore96.js). A team without a hand-made badge (junior teams, a renamed or
   new team) gets one from its name and colour. Shown in the standings tag, the timing tower, team pages and next to the engine. */
var LOGO_RIM = ' stroke="#ffffff38" stroke-width="1.5"';
var LOGO_SH = {
  shield: function (c) { return '<path fill="' + c + '"' + LOGO_RIM + ' d="M24 3L42 9V24C42 35 33 42 24 45C15 42 6 35 6 24V9Z"/>'; },
  wideshield: function (c) { return '<path fill="' + c + '"' + LOGO_RIM + ' d="M5 5H43V25C43 36 34 42 24 46C14 42 5 36 5 25Z"/>'; },
  circle: function (c) { return '<circle fill="' + c + '"' + LOGO_RIM + ' cx="24" cy="24" r="21"/>'; },
  crest: function (c) { return '<path fill="' + c + '"' + LOGO_RIM + ' d="M9 4H39V27C39 37 31 42 24 45C17 42 9 37 9 27Z"/>'; },
  hex: function (c) { return '<path fill="' + c + '"' + LOGO_RIM + ' d="M24 3L42 13.5V34.5L24 45L6 34.5V13.5Z"/>'; },
  rsq: function (c) { return '<rect fill="' + c + '"' + LOGO_RIM + ' x="4" y="4" width="40" height="40" rx="10"/>'; },
  slant: function (c) { return '<path fill="' + c + '"' + LOGO_RIM + ' d="M13 7H45L35 41H3Z"/>'; },
  diamond: function (c) { return '<path fill="' + c + '"' + LOGO_RIM + ' d="M24 2L46 24L24 46L2 24Z"/>'; }
};
function lgS(d, w, ink) { return '<path d="' + d + '" fill="none" stroke="' + (ink || '#fff') + '" stroke-width="' + (w || 3.5) + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
function lgF(d, ink, op) { return '<path d="' + d + '" fill="' + (ink || '#fff') + '"' + (op ? ' opacity="' + op + '"' : '') + '/>'; }
var LOGO_SYM = {
  /* German works team, precise engineering: a machined B between two datum lines */
  brennhart: function () { return lgS('M19 13V35M19 13H26C29.5 13 31 15 31 18S29.5 23 26 23H19M19 23H27C30.5 23 32.5 25 32.5 29S30.5 35 27 35H19', 3.6) + lgS('M8 24H14M34.5 24H40', 2.4); },
  /* proud British privateer from 1966: club roundel, livery band, a W across it */
  whitmore: function () { return '<rect x="3" y="20" width="42" height="9" fill="#0000002e"/>' + lgS('M11 15L17 33L24 21L31 33L37 15', 4.2) + lgS('M17 39H31', 2); },
  /* the oldest name, Modena: heritage crest, Italian band, a crowned V */
  valerio: function () { return '<path d="M9 4H19V11H9Z" fill="#159b4a"/><path d="M19 4H29V11H19Z" fill="#fff"/><path d="M29 4H39V11H29Z" fill="#a8121f"/>' + lgF('M16 19L18 15L21 18L24 14L27 18L30 15L32 19Z') + lgS('M15.5 24L24 37L32.5 24', 4.2); },
  /* energy drink money, aggressive: a sliced V on a forward-leaning badge */
  voltra: function (c) { return lgF('M13 12H20L25 26L32 12H39L28 36H22Z') + '<path d="M8 31L42 17" stroke="' + c + '" stroke-width="3"/>'; },
  /* legendary family team: a split family shield and an F */
  fairbourne: function () { return '<path d="M24 3L42 9V24C42 35 33 42 24 45Z" fill="#00000030"/>' + lgS('M18 14V35M18 14H31M18 23.5H28', 4.2) + lgS('M18 39H30', 2); },
  /* billionaire's new factory: a luxury frame and a fine A on a horizon */
  ashgrove: function () { return '<rect x="8.5" y="8.5" width="31" height="31" rx="6.5" fill="none" stroke="#ffffff80" stroke-width="1.2"/>' + lgS('M15 34L24 13L33 34', 2.8) + lgS('M11 27H37', 2) + lgF('M24 37L26 39L24 41L22 39Z'); },
  /* France's team, brilliant and chaotic: an art-deco L and a spark */
  lumiere: function () { return lgS('M17 12V34H33', 4.4) + lgS('M23 12V28M28.5 12V22', 2.2) + lgF('M34 8L35.4 12.6L40 14L35.4 15.4L34 20L32.6 15.4L28 14L32.6 12.6Z'); },
  /* Japanese manufacturer, patient: a family-crest roundel with a K */
  kaze: function () { return '<circle cx="24" cy="24" r="16.5" fill="none" stroke="#fff" stroke-width="1.6"/><circle cx="24" cy="24" r="13.2" fill="none" stroke="#ffffff70" stroke-width="1"/>' + lgS('M20 16.5V31.5M29.5 16.5L21.5 24L29.5 31.5', 3.4) + '<circle cx="24" cy="6" r="2" fill="#fff"/>'; },
  /* Swiss independent that brings young drivers up: clean Swiss lettering under a Swiss cross */
  alpenwerk: function () { var k = '#123b17'; return lgS('M7 39L14 19L21 39M9.8 32.5H18.2', 3.4, k) + lgS('M22 19L26 39L30.5 26L35 39L39 19', 3.4, k) + lgF('M22.2 6H25.8V8.7H28.5V12.3H25.8V15H22.2V12.3H19.5V8.7H22.2Z', k); },
  /* America's underdog, climbing: a star and two chevrons pointing up */
  ridgeline: function () { var k = '#2b2300'; return lgF('M24.0 8.5L25.6 12.8L30.2 13.0L26.6 15.8L27.8 20.3L24.0 17.7L20.2 20.3L21.4 15.8L17.8 13.0L22.4 12.8Z', k) + lgS('M14 31L24 24L34 31M14 38L24 31L34 38', 3.6, k); },
  aurex: function () { return lgS('M13 36L24 11L35 36M18 28H30', 3.8) + lgF('M24 37L27 40L24 43L21 40Z'); },
  halvorsen: function () { return lgS('M16 12V36M32 12V36M16 30L32 18', 4); },
  tenshi: function () { return '<ellipse cx="24" cy="12" rx="7" ry="2.6" fill="none" stroke="#fff" stroke-width="2.5"/>' + lgF('M24 21C18 17 11 19 8 28C14 26 19 28 24 33C29 28 34 26 40 28C37 19 30 17 24 21Z'); },
  corvane: function () { return lgF('M11 30C11 19 19 12 28 14L41 20L30 22C30 31 23 37 13 37Z') + '<circle cx="25" cy="19" r="2" fill="#14172a"/>'; },
  ostrava: function () { return lgS('M24 10L36 17V31L24 38L12 31V17Z', 3.5) + '<circle cx="24" cy="24" r="5.5" fill="none" stroke="#fff" stroke-width="3.5"/>'; },
  meridian: function () { return '<circle cx="24" cy="24" r="12" fill="none" stroke="#fff" stroke-width="3"/><ellipse cx="24" cy="24" rx="5" ry="12" fill="none" stroke="#fff" stroke-width="2.5"/>' + lgS('M12 24H36', 2.5); }
};
/* the engine roundels of the four team-makers: their team mark, without the team's backdrop details */
var MSYM = {
  brennhart: function () { return lgS('M19 13V35M19 13H26C29.5 13 31 15 31 18S29.5 23 26 23H19M19 23H27C30.5 23 32.5 25 32.5 29S30.5 35 27 35H19', 3.6); },
  valerio: function () { return lgF('M16 16L18 12L21 15L24 11L27 15L30 12L32 16Z') + lgS('M15.5 21L24 35L32.5 21', 4.2); },
  kaze: function () { return lgS('M20 14V34M30.5 14L21.5 24L30.5 34', 3.8); },
  lumiere: function () { return lgS('M17 12V34H33', 4.4) + lgS('M23 12V28M28.5 12V22', 2.2); }
};
var TLOGO = {
  'Brennhart Motorsport': ['hex', 'brennhart'], 'Whitmore Racing': ['circle', 'whitmore'], 'Scuderia Valerio': ['crest', 'valerio'],
  'Voltra Racing': ['slant', 'voltra'], 'Fairbourne Racing': ['shield', 'fairbourne'], 'Ashgrove Racing': ['rsq', 'ashgrove'],
  'Lumière F1 Team': ['circle', 'lumiere'], 'Kaze Racing': ['circle', 'kaze'], 'Alpenwerk Racing': ['rsq', 'alpenwerk'], 'Ridgeline F1': ['wideshield', 'ridgeline']
};
var MLOGO = {
  Brennhart: ['brennhart', '#19c3b4'], Valerio: ['valerio', '#d62839'], Kaze: ['kaze', '#8b5cf6'], 'Lumière': ['lumiere', '#ff5aa5'],
  Aurex: ['aurex', '#e0b000'], Halvorsen: ['halvorsen', '#6ec6ff'], Tenshi: ['tenshi', '#ff4d6d'], Corvane: ['corvane', '#a0a8b8'], Ostrava: ['ostrava', '#4a90a4'], Meridian: ['meridian', '#ff9f1c']
};
function logoHash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function logoInit(name) { var w = String(name).replace(/\b(Racing|Team|F1|Motorsport|Scuderia|GP|Formula)\b/g, '').trim().split(/\s+/).filter(Boolean); return ((w[0] || name)[0] + (w[1] ? w[1][0] : '')).toUpperCase(); }
function logoSVG(inner, size, cls, label) { return '<svg class="' + cls + '" viewBox="0 0 48 48" width="' + size + '" height="' + size + '" role="img" aria-label="' + label + '">' + inner + '</svg>'; }
/* a team's badge; any team without a hand-made one gets one from its name and colour */
function teamLogo(name, color, size) {
  var k = TLOGO[name], c = color || '#777', s = size || 24;
  if (k) return logoSVG(LOGO_SH[k[0]](c) + LOGO_SYM[k[1]](c), s, 'tlogo', name);
  var h = logoHash(name), sh = ['shield', 'circle', 'hex', 'rsq', 'diamond', 'crest'][h % 6], ini = logoInit(name);
  return logoSVG(LOGO_SH[sh](c) + '<text x="24" y="' + (sh === 'shield' || sh === 'crest' ? 29 : 30.5) + '" text-anchor="middle" fill="#fff" font-family="inherit" font-style="italic" font-weight="800" font-size="' + (ini.length > 1 ? 16 : 20) + '">' + ini + '</text>', s, 'tlogo', name);
}
/* an engine maker's roundel: dark disc, coloured ring */
function mfrLogo(name, size) {
  var k = MLOGO[name], c = k ? k[1] : '#' + ((logoHash(name) & 0x7f7f7f) + 0x404040).toString(16).slice(-6), s = size || 20;
  var sym = k ? (MSYM[k[0]] || LOGO_SYM[k[0]])(c) : '<text x="24" y="31" text-anchor="middle" fill="#fff" font-family="inherit" font-style="italic" font-weight="800" font-size="22">' + logoInit(name) + '</text>';
  return logoSVG('<circle cx="24" cy="24" r="22" fill="#14172a"/><circle cx="24" cy="24" r="20" fill="none" stroke="' + c + '" stroke-width="3"/><g transform="translate(24 24) scale(.72) translate(-24 -24)">' + sym + '</g>', s, 'mlogo', name);
}

/* helpers for a team object and an engine maker */
function teamLogoT(t, size) { try { return t ? '<i class="tlg">' + teamLogo(t.name, t.color, size || 16) + '</i>' : ''; } catch (e) { return ''; } }
function mfrLogoN(name, size) { try { return name ? '<i class="tlg">' + mfrLogo(name, size || 16) + '</i>' : ''; } catch (e) { return ''; } }
(function () {
  if (typeof tagT === 'function') { var tt0 = tagT; tagT = function (t) { var h = tt0.apply(this, arguments); return t ? h.replace('">', '">' + teamLogoT(t, 13)) : h; }; }
})();

/* news cards: the team's badge beside the kicker when the story is about a team */
(function () {
  if (typeof pnCard !== 'function') return;
  var pc0 = pnCard;
  pnCard = function (g) {
    var h = pc0.apply(this, arguments);
    try { var t = g && g.st && g.st.team ? (typeof g.st.team === 'object' ? g.st.team : S.teams[g.st.team]) : (g && g.n && g.n.t != null ? S.teams[g.n.t] : null);
      if (t && t.name) h = h.replace('<small class="pn-kicker">', '<small class="pn-kicker">' + teamLogoT(t, 14) + ' '); } catch (e) { }
    return h;
  };
})();
