'use strict';
/* ===== 3.4 The driver career on a phone: You (Skills, Training, Abilities) =====
   D3.st: yt = the open tab (sk, tr, ab), ts = the training session a tap fills, yk = the skill, ya = the ability in a sheet.
   d3Plan(S) tells what the coming weekend's training will do and never runs it: driverFocus() trains, spends XP and locks the weekend. */
var D3_SKI = { pace: 'watch', cons: 'target', race: 'wheel', wet: 'rain', tyre: 'tyre', fb: 'chat' };
var D3_TRN = [['simulator', 'sim', 'Simulator', 'Pace, consistency'], ['racecraft', 'wheel', 'Racecraft', 'And tyres'], ['wet', 'rain', 'Wet', 'Rain skill'], ['technical', 'chat', 'Technical', 'Feedback'], ['fitness', 'gym', 'Fitness', 'You age slower'], ['recovery', 'heart', 'Recovery', 'Clears fatigue']];
var D3_GOL = [['balanced', 'target', 'Balanced', 'Your weakest skill'], ['simulator', 'sim', 'Speed', 'Pace, consistency'], ['racecraft', 'wheel', 'Racecraft', 'And tyres'], ['wet', 'rain', 'Wet', 'Rain skill'], ['technical', 'chat', 'Technical', 'Feedback'], ['fitness', 'gym', 'Fitness', 'You age slower']];
var D3_ABI = { qualifier: 'watch', racer: 'wheel', raincraft: 'rain', strategist: 'brain', technical: 'chat', composure: 'target', tyrecraft: 'tyre', legend: 'cup', opportunist: 'up', grandslam: 'flag', ironman: 'shield', podiummachine: 'podium', charger: 'bolt', b_quali: 'watch', b_race: 'wheel', b_wet: 'rain', b_clean: 'target', b_tyre: 'tyre' };

function d3Plan(S) {
  var p = me(), m = p.mind, t = p.training, key = trainingKey(S), n = seasonRounds(S), done = !!(m.locked && m.locked.key === key), form = typeof focOn === 'function' && focOn(S) ? foForm(S, p) : m.confidence;
  if (done) return { done: true, focus: m.locked.focus, form: form, fat: m.fatigue, slots: m.locked.slots || [], spend: m.locked.spent || 0, gains: m.locked.gains || [], prep: m.locked.preparation || 0 };
  var e = effectiveTraining(p), I = TRAINING.intensity[e.intensity], sc = 22 / n, q = trainingQuality(p, S), v = {}, xp = S.xp, o = { done: false, form: form, slots: e.slots, intensity: e.intensity, spend: 0, gains: [], prep: 0, short: null }, load = 0;
  PROGRESSION.stats.forEach(function (k) { v[k] = p[k]; });
  e.slots.forEach(function (f) {
    if (f === 'recovery') { load -= TRAINING.recovery * sc; return; }
    load += I.load * sc; if (f === 'fitness') return;
    o.prep += I.prep * q;
    for (var i = 0; i < I.points; i++) {
      var k = trainingSkills(f).filter(function (k) { return v[k] < statCap(S, k); }).sort(function (a, b) { return v[a] - v[b]; })[0]; if (!k) break;
      var c = skillCost(v[k], S, k); if (xp >= c) { xp -= c; o.spend += c; v[k]++; o.gains.push(ATTRN[k] + ' +1'); } else if (!o.short) o.short = { n: ATTRN[k], cost: c };
    }
  });
  o.prep = Math.min(20, o.prep); o.fat = clamp(Math.max(0, m.fatigue - TRAINING.rest * sc) + load, 0, 100);
  var f0 = m.fatigue; try { m.fatigue = o.fat; o.focus = focusFromState(S, o.prep, null).focus; } finally { m.fatigue = f0; }
  return o;
}
function d3FocusW(f) { return typeof foLabel === 'function' ? foLabel(f) : f >= 60 ? 'Confident' : 'Steady'; }
/* ---------- skills ---------- */
function d3YHero(S) {
  var p = me(), e = p.evaluation;
  return '<div class="dyw"><button class="dyh" ' + d3Set('sh|rate') + '><b class="n">' + ovr(p) + '</b><small class="r">Rating, ' + EVALUATION.tiers[e.tier] + '</small><i class="fm">' + scnFace(p, myTeam()) + '</i><i class="hm">' + helmetSVG(p, 84) + '</i><span class="w"><small>' + p3Flag(p.nat, 'class="fg"') + p.age + ' years old</small><b>' + esc(p3Last(p)) + '</b></span></button><button class="dyl" data-act="lk-open">Change look</button></div>';
}
function d3Skills(S) {
  var p = me(), x = d3Next(S);
  var nt = '<section class="dxp' + (x && x.ok ? ' on' : '') + '"><s>' + p3I('up') + '</s><span><b>You have ' + S.xp + ' XP</b><small>' + (!x ? 'Every skill is at its limit' : x.ok ? 'Enough for ' + x.n + ' ' + (x.v + 1) : (x.cost - S.xp) + ' more for ' + x.n + ' ' + (x.v + 1)) + '</small></span></section>';
  return d3YHero(S) + nt + '<section class="dsk">' + P3_AT.map(function (a) {
    var k = a[0], v = p[k], cap = statCap(S, k), c = skillCost(v, S, k), max = v >= cap, can = !max && S.xp >= c, w = function (z) { return clamp((z - 40) / 59 * 100, 2, 100).toFixed(0) + '%'; };
    return '<div' + (DG.pop === k ? ' class="pop"' : '') + '><button class="i" ' + d3Set('yk|' + k + '|sh|skill') + ' aria-label="' + a[1] + ', about this skill"><s>' + p3I(D3_SKI[k]) + '</s><span><b>' + a[1] + '</b><u><i style="width:' + w(v) + '"></i><em style="left:' + w(cap) + '"></em></u></span></button><strong>' + v + '</strong><button class="bt ' + (max ? 'k' : can ? 'y' : '') + '" data-act="buy" data-k="' + k + '"' + (can ? '' : ' disabled') + ' aria-label="' + (max ? a[1] + ' is full' : 'Raise ' + a[1] + ' for ' + c + ' XP') + '">' + (max ? v >= PROGRESSION.maxStat ? 'Full' : 'At limit' : c + ' XP') + '</button></div>';
  }).join('') + '</section>';
}
function d3Kv(L) { return '<div class="dkv">' + L.map(function (x) { return '<div><span>' + x[0] + '</span><b>' + x[1] + '</b></div>'; }).join('') + '</div>'; }
function d3SkillSheet(S) {
  var p = me(), k = D3.st.yk || 'pace', a = P3_AT.filter(function (x) { return x[0] === k; })[0], v = p[k], cap = statCap(S, k), c = skillCost(v, S, k), max = v >= cap, can = !max && S.xp >= c, by = D3_TRN.filter(function (x) { return trainingSkills(x[0]).indexOf(k) >= 0; })[0];
  return d3Sheet(a[1], p3qNote(D3_SKI[k], SKILLS.filter(function (s) { return s[0] === k; })[0][2], 'You have ' + S.xp + ' XP to spend.') + d3Kv([['Now', v], ['Your limit', cap], [max ? 'Next point' : 'Next point costs', max ? 'None left' : c + ' XP'], ['Training that raises it', by[2]]]) +
    '<p class="dtx">' + (cap >= PROGRESSION.maxStat ? 'Your limit is the highest possible.' : 'Learning circuits and reaching Legend raise your limit. Age lowers it.') + ' Training pays with the same XP.</p>',
    max ? '' : '<button class="qgo' + (can ? '' : ' off') + '" data-act="buy" data-k="' + k + '"' + (can ? '' : ' disabled') + '>' + (can ? 'Raise to ' + (v + 1) + ' for ' + c + ' XP' : (c - S.xp) + ' more XP needed') + '</button>');
}
function d3RateSheet(S) {
  var p = me(), b = p.body, v = annualPreview(S), k = dgToNext(p), dn = v.rows.filter(function (r) { return r.loss; }), mo = S.morale == null ? 50 : S.morale;
  return d3Sheet('Rating ' + ovr(p), (k < 12 && ovr(p) < 99 ? p3qNote('up', p3Pl(k, 'skill point') + ' to rating ' + (ovr(p) + 1), 'Your rating is the average of your six skills.') : p3qNote('star', 'Your rating is as high as it goes', 'It is the average of your six skills.', 'gr')) +
    d3Kv([['Age', p.age], ['Fitness', Math.round(b.fitness) + ' of 100'], ['Wear from the years', b.wear.toFixed(1)], ['Morale', mo + ' of 100']]) +
    (v.retire ? p3qNote('warn', 'You retire at ' + AGEING.retireAt, 'This is your last season.', 'am') : p3qNote(dn.length ? 'down' : 'ok', dn.length ? 'This winter age takes ' + p3Pl(dn.reduce(function (s, r) { return s + r.loss; }, 0), 'point') : 'Age takes nothing this winter', dn.length ? dn.map(function (r) { return ATTRN[r.k] + ' ' + r.before + ' to ' + r.after; }).join(', ') : 'Your skills stay as they are.', dn.length ? 'am' : 'gr')) +
    '<p class="dtx">Fitness sessions slow the wear. Wear lowers your skill limits, pace first.</p>', '<button class="qgo dk" data-act="prof" data-v="d:' + p.id + '">Your profile</button>');
}
/* ---------- training ---------- */
function d3Ring(v, c) { return '<div class="rg"><svg viewBox="0 0 104 104" aria-hidden="true"><circle cx="52" cy="52" r="45" fill="none" stroke="#ffffff2e" stroke-width="10"/>' + (v > 0 ? '<circle cx="52" cy="52" r="45" fill="none" stroke="' + c + '" stroke-width="10" stroke-linecap="round" stroke-dasharray="' + (282.7 * clamp(v, 0, 100) / 100).toFixed(1) + ' 283" transform="rotate(-90 52 52)"/>' : '') + '</svg><b>' + Math.round(v) + '</b></div>'; }
function d3Train(S) {
  var p = me(), t = p.training, P = d3Plan(S), over = S.round >= seasonRounds(S), n = trainingSlots(p), auto = t.mode === 'auto', E = effectiveTraining(p), ts = clamp(+D3.st.ts || 0, 0, n - 1), F = over ? P.form : P.focus;
  var ln = function (a, v, c) { return '<div class="ln">' + a + '<u><i style="width:' + clamp(v, 0, 100).toFixed(0) + '%;background:' + c + '"></i></u><em>' + Math.round(v) + '</em></div>'; };
  var h = '<button class="dfc" ' + d3Set('sh|foc') + '>' + d3Ring(F, F >= 60 ? '#36c28a' : F >= 40 ? '#ffd23f' : '#ff6b78') + '<div class="r2"><b>' + (over ? 'Form: ' : 'Focus: ') + d3FocusW(F).toLowerCase() + '</b>' + ln('Form', P.form, '#ffd23f') + ln('Fitness', p.body.fitness, '#36c28a') + ln('Fatigue', P.fat, '#ff6b78') + '</div></button>';
  var nm = function (k) { return D3_TRN.filter(function (x) { return x[0] === k; })[0]; };
  h += '<section class="dse"><div class="qsg">' + [['manual', 'You choose'], ['auto', 'Coach chooses']].map(function (x) { return '<button class="' + (t.mode === x[0] ? 'on' : '') + '" aria-pressed="' + (t.mode === x[0]) + '" data-act="d3-tr" data-v="mode|' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
  h += '<div class="dsl" style="--n:' + n + '">' + E.slots.map(function (k, i) { var x = nm(k), b = '<s>' + p3I(x[1]) + '</s><span><small>Session ' + (i + 1) + '</small><b>' + x[2] + '</b></span>'; return auto ? '<div>' + b + '</div>' : '<button class="' + (i === ts ? 'on' : '') + '" aria-pressed="' + (i === ts) + '" ' + d3Set('ts|' + i) + '>' + b + '</button>'; }).join('') + '</div>';
  h += '<div class="dtg">' + (auto ? D3_GOL : D3_TRN).map(function (x) { var on = auto ? t.goal === x[0] : E.slots[ts] === x[0]; return '<button class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '" data-act="d3-tr" data-v="' + (auto ? 'goal|' : 'pick|') + x[0] + '"><s>' + p3I(x[1]) + '</s><b>' + x[2] + '</b><small>' + x[3] + '</small></button>'; }).join('') + '</div>';
  h += '<div class="qsg">' + ['light', 'normal', 'hard'].map(function (k) { return '<button class="' + (t.intensity === k ? 'on' : '') + '" aria-pressed="' + (t.intensity === k) + '" data-act="d3-tr" data-v="int|' + k + '">' + TRAINING.intensity[k].n + '</button>'; }).join('') + '</div></section>';
  if (auto && t.goal === 'fitness' && !over && !P.done && P.slots.indexOf('fitness') < 0 && P.fat < TRAINING.autoRecover) return h + p3qNote('gym', 'Your fitness is full for now', 'The coach trains your weakest skill' + (P.spend ? ' for ' + P.spend + ' XP.' : '.'));
  return h + (over ? p3qNote('cal', 'Training starts again next season', 'This plan is kept.') : P.done ? p3qNote('ok', 'This weekend is set', 'Changes count from the next race.', 'gr') : P.fat >= TRAINING.autoRecover ? p3qNote('warn', 'You will be tired', 'Pick Recovery to clear it.', 'am') :
    P.gains.length ? p3qNote('star', 'This plan uses ' + P.spend + ' XP', p3JoinY(P.gains) + (P.short ? '. No XP left for more' : '')) : P.short ? p3qNote('star', 'Not enough XP for ' + P.short.n, 'You need ' + P.short.cost + '. It still helps your focus.') : p3qNote('ok', 'This plan uses no XP', P.prep ? 'It still helps your focus.' : 'Fitness and Recovery are always free.'));
}
function p3JoinY(L) { return L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1]; }
function d3FocSheet(S) {
  var p = me(), P = d3Plan(S), over = S.round >= seasonRounds(S), l = typeof focOn === 'function' && focOn(S) ? foState(S, p).l || 0 : 0, pr = over ? 0 : P.done ? p.mind.locked.pressure || 0 : typeof focOn === 'function' && focOn(S) ? foPressure(S, p) : 0, sg = function (v) { return (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(Math.abs(v) < 0.05 ? 0 : 1); };
  return d3Sheet(over ? 'Your form' : 'Focus ' + P.focus, (over ? '' : '<p class="dtx t0">Focus is how ready you are on Sunday. High focus makes you a little faster and cuts mistakes.</p>' + d3Kv([['Form', Math.round(P.form)], ['Training', sg(P.prep * 0.6)], ['Fatigue', sg(-P.fat * 0.4)], ['Title pressure', sg(-pr * 0.3)], ['Focus', P.focus]])) +
    p3qNote(l > 0.5 ? 'up' : l < -0.5 ? 'down' : 'target', l > 0.5 ? 'Form went up ' + l.toFixed(1) : l < -0.5 ? 'Form fell ' + Math.abs(l).toFixed(1) : 'Form did not move', 'After your last race.', l > 0.5 ? 'gr' : l < -0.5 ? 'am' : '') + '<p class="dtx">Beat what your car should do and form goes up. Finish lower and it falls. Hard training helps more but tires you more.</p>');
}
/* ---------- abilities ---------- */
function d3Eff(e) {
  var L = [], s = function (v) { return v.toFixed(2) + ' s'; }, pc = function (v) { return Math.round(v * 100) + '%'; };
  if (e.q && e.q === e.r) L.push(s(e.q) + ' faster every lap'); else { if (e.q) L.push(s(e.q) + ' faster qualifying'); if (e.r) L.push(s(e.r) + ' faster race laps'); }
  if (e.wet) L.push(s(e.wet) + ' faster in rain'); if (e.risk) L.push(pc(1 - e.risk) + ' fewer mistakes'); if (e.tyre) L.push(pc(1 - e.tyre) + ' less tyre wear'); if (e.feedback) L.push(pc(e.feedback) + ' better feedback');
  return p3JoinY(L);
}
/* how far a locked ability is: the same numbers abilityUnlock checks (patch31.js) */
function d3Prog(S, id) {
  var a = me().abilities, F = ['f1'], J = ['f3', 'f2'], r = ABILITY_NEED[id]; if (!r) return null;
  var lg = r[3] ? J : F, h = r[4] ? abilityExtMax(a, lg, r[0]) : abilityExtSum(a, lg, r[0]);
  return { have: Math.min(h, r[1]), need: r[1], w: r[2], f: clamp(h / r[1], 0, 1) };
}
function d3AbList(S) {
  var a = me().abilities, act = activeAbilityIds(S), f1 = leagueOf(S) === 'f1', own = a.owned.filter(function (id) { return ABILITIES[id]; }), lk = Object.keys(ABILITIES).filter(function (id) { return own.indexOf(id) < 0 && !(f1 && ABILITIES[id].basic); });
  own.sort(function (x, y) { var i = act.indexOf(x), j = act.indexOf(y); return (i < 0 ? 99 : i) - (j < 0 ? 99 : j); });
  lk.sort(function (x, y) { var i = d3Prog(S, x), j = d3Prog(S, y); return (j ? j.f : -1) - (i ? i.f : -1); });
  return { act: act, own: own, lk: lk, slots: abilitySlots(me()), ed: abilityEditable(S) };
}
function d3Abi(S) {
  var p = me(), e = p.evaluation, s = evaluationSummary(S), Q = d3AbList(S), T = EVALUATION.tiers, i, id;
  var h = '<button class="dti" ' + d3Set('sh|tier') + '><b>' + T[e.tier] + '</b><small>' + (s.sts == null ? 'No races rated yet this season' : 'Season score ' + Math.round(s.sts) + ' of 100') + '</small><i class="st">' + T.map(function (t, i) { return '<u class="' + (i <= e.tier ? 'on' : '') + '"></u>'; }).join('') + '</i><span class="lb">' + T.map(function (t, i) { return '<em class="' + (i === e.tier ? 'on' : '') + '">' + t + '</em>'; }).join('') + '</span></button>';
  h += '<section class="dab"><h3>In use <small>' + (Q.ed ? 'You can change these now' : 'Fixed until this race is over') + '</small></h3><div class="ag">';
  for (i = 0; i < 4; i++) {
    id = Q.act[i];
    h += id ? '<button ' + d3Set('ya|' + id + '|sh|abi') + '><s>' + p3I(D3_ABI[id] || 'star') + '</s><b>' + esc(ABILITIES[id].n) + '</b><small>' + d3Eff(ABILITIES[id].effect) + '</small></button>' : i < Q.slots ? '<button class="mt" ' + d3Set('sh|abs') + '><b>Empty</b><small>' + (Q.ed ? 'Tap to pick one' : 'Pick one after this race') + '</small></button>' : '<div class="lk"><s>' + p3I('lock') + '</s><b>Locked</b><small>Reach ' + T[EVALUATION.slots.indexOf(i + 1)] + '</small></div>';
  }
  h += '</div></section>';
  var nx = Q.lk[0], q = nx && d3Prog(S, nx), tr = d3Tracks(S);
  h += '<section class="drl">' + d3Row(p3I('star'), 'All abilities', nx && q && q.have ? 'Next: ' + esc(ABILITIES[nx].n) + ', ' + q.have + ' of ' + q.need : nx ? Q.lk.length + ' more to earn' : 'You have every one', d3Set('sh|abs'), Q.own.length + ' yours') +
    d3Row(p3I('flag'), 'Circuits you know', 'Each star makes you faster there', d3Set('sh|trk'), tr.stars + ' <i class="ds">★</i>');
  if (typeof stewOn === 'function' && stewOn(S)) { var pt = d3Pts(S); h += d3Row(p3I('yflag'), 'Penalty points', pt.t ? pt.t >= 9 ? 'Careful, 12 is a one-race ban' : '12 is a one-race ban' : 'Your licence is clean', d3Set('sh|pts'), '<i class="' + (pt.t >= 9 ? 'bad' : pt.t ? '' : 'gd') + '">' + pt.t + ' of ' + STW.ban + '</i>'); }
  return h + '</section>';
}
function d3TierSheet(S) {
  var p = me(), e = p.evaluation, s = evaluationSummary(S), r = e.latest, mate = mateOf(S, p), f1 = leagueOf(S) === 'f1', T = EVALUATION.tiers, x = null, df;
  if (r && !r.excluded) { x = r.expAdj || r.snapshot.expected; df = x - r.pos; }
  return d3Sheet(T[e.tier], '<div class="dld">' + T.map(function (t, i) { return '<div class="' + (i === e.tier ? 'on' : i < e.tier ? 'ps' : '') + '"><b>' + t + '</b><small>' + p3Pl(EVALUATION.slots[i], 'ability slot') + '</small></div>'; }).join('') + '</div>' +
    d3Kv([['Season score', s.sts == null ? 'None yet' : Math.round(s.sts) + ' of 100'], ['Races rated', s.n]].concat(mate ? [['Against ' + esc(p3Last(mate)), s.h2hWins + '–' + (s.h2hRaces - s.h2hWins)]] : [])) +
    (r ? r.excluded ? p3qNote('target', 'Your last race was not rated', esc(p3Pp(r.excluded))) : p3qNote(df >= 0.5 ? 'up' : df <= -0.5 ? 'down' : 'target', df >= 0.5 ? 'You beat your car' : df <= -0.5 ? 'You finished below your car' : 'You matched your car', 'Last race: ' + p3Ord(r.pos) + ', expected ' + p3Ord(Math.round(x)) + (r.puDrop ? ' after the engine penalty' : '') + '.', df >= 0.5 ? 'gr' : df <= -0.5 ? 'am' : '') : '') +
    '<p class="dtx">' + (f1 ? 'Your level is judged after each season' + (e.tier < 3 ? ', from score ' + EVALUATION.thresholds[e.tier + 1] + ' for ' + T[e.tier + 1] + (e.tier === 2 ? ' and three titles' : '') : '. Two weak seasons in a row and you drop one') + '. Car failures do not count.' : 'Levels start in F1. Your results here still build your record.') + '</p>');
}
function d3AbiSheet(S) {
  var id = ABILITIES[D3.st.ya] ? D3.st.ya : 'qualifier', b = ABILITIES[id], Q = d3AbList(S), own = Q.own.indexOf(id) >= 0, on = Q.act.indexOf(id) >= 0, q = d3Prog(S, id), lg = id === 'legend' && me().evaluation.tier !== 3;
  return d3Sheet(esc(b.n), p3qNote(D3_ABI[id] || 'star', d3Eff(b.effect), on ? 'In use, it works by itself.' : own ? lg ? 'Works only while you are a Legend.' : 'Yours, not in use.' : 'Not yours yet.', on ? 'gr' : '') + (own ? '' : d3Bar(q)) + (own && !Q.ed ? '<p class="dtx">The weekend has started. You can change abilities after this race.</p>' : own && !on && !lg && Q.act.length >= Q.slots ? '<p class="dtx">All ' + Q.slots + ' slots are full. This takes the place of ' + esc(ABILITIES[Q.act[Q.act.length - 1]].n) + '.</p>' : ''),
    (own && Q.ed && !lg ? '<button class="qgo' + (on ? ' dk' : '') + '" data-act="d3-ab" data-v="' + (on ? 'off|' : 'on|') + id + '">' + (on ? 'Stop using it' : 'Use it') + '</button>' : '') + '<button class="qgo off" ' + d3Set('sh|abs') + '>All abilities</button>');
}
function d3Bar(q) { return q ? '<div class="dpb"><span>' + q.w.charAt(0).toUpperCase() + q.w.slice(1) + '</span><b>' + q.have + ' of ' + q.need + '</b><u><i style="width:' + (q.f * 100).toFixed(0) + '%"></i></u></div>' : '<p class="dtx">You get it when you reach Legend.</p>'; }
function d3AbsSheet(S) {
  var Q = d3AbList(S), row = function (id) { var on = Q.act.indexOf(id) >= 0, own = Q.own.indexOf(id) >= 0, q = own ? null : d3Prog(S, id); return '<button class="dar' + (own ? '' : ' lk') + '" ' + d3Set('ya|' + id + '|sh|abi') + '><s>' + p3I(D3_ABI[id] || 'star') + '</s><span><b>' + esc(ABILITIES[id].n) + '</b><small>' + d3Eff(ABILITIES[id].effect) + '</small></span><em class="' + (on ? 'on' : '') + '">' + (on ? 'In use' : own ? 'Yours' : q ? q.have + ' of ' + q.need : 'Legend') + '</em></button>'; };
  return d3Sheet('Abilities', '<h4 class="dh4">Yours</h4>' + Q.own.map(row).join('') + (Q.lk.length ? '<h4 class="dh4">To earn</h4>' + Q.lk.map(row).join('') : ''), Q.ed ? '<button class="qgo dk" data-act="ability-auto">Pick the best for me</button>' : '');
}
function d3Tracks(S) {
  var a = me().abilities, ci = S.cal[Math.min(S.round, S.cal.length - 1)], nk = S.round < seasonRounds(S) ? CIRCUITS[ci].key : '', L = GTG_TRACKS.concat(GTG_RETIRED.filter(function (t) { return (a.mastery[t[1]] || 0) > 0; })).map(function (t) { var n = a.mastery[t[1]] || 0, i = -1; CIRCUITS.forEach(function (c, j) { if (c.key === t[1]) i = j; }); return { k: t[1], n: t[2], v: n, s: masteryLevel(n), i: i, old: GTG_RETIRED.indexOf(t) >= 0, next: t[1] === nk }; });
  L.sort(function (x, y) { return (y.next ? 1 : 0) - (x.next ? 1 : 0) || y.s - x.s || y.v - x.v; }); return { L: L, stars: L.reduce(function (s, x) { return s + x.s; }, 0), four: L.filter(function (x) { return x.s >= 4; }).length };
}
function d3TrkSheet(S) {
  var T = d3Tracks(S), c = abilityCapParts(S, 'pace').mastery;
  return d3Sheet('Circuits you know', p3qNote('watch', 'Each star is 0.02 s a lap', 'You also make fewer mistakes there.') + '<div class="dtk">' + T.L.map(function (x) { var st = ''; for (var i = 0; i < 5; i++) st += '<i class="' + (i < x.s ? 'on' : '') + '">★</i>'; return '<div class="' + (x.next ? 'nx' : x.v ? '' : 'no') + '"><s>' + (x.i >= 0 ? p3Trk(x.i) : '') + '</s><b>' + esc(x.n) + '</b><small>' + (x.next ? 'Next race' : x.old ? 'Retired, ' + p3Pl(x.v, 'race') : x.v ? p3Pl(x.v, 'race') : 'Not raced yet') + '</small><em>' + st + '</em></div>'; }).join('') + '</div><p class="dtx">Stars come after 1, 3, 5, 8 and 12 races at a circuit. Every four circuits with 4 stars raise all your skill limits by 1, up to 3. You have ' + T.four + (c ? ', so +' + c : '') + '.</p>');
}
function d3Pts(S) { var L = stewPtsList(S, me()); return { L: L, t: L.reduce(function (a, x) { return a + x.p; }, 0) }; }
function d3PtsSheet(S) {
  var P = d3Pts(S), g = S.stew.grid.filter(function (g) { return g.k === stewKey(me()); }), b = ''; for (var i = 0; i < STW.ban; i++) b += '<i class="' + (i < P.t ? 'on' : '') + '"></i>';
  return d3Sheet('Penalty points', '<div class="dpt"><b>' + P.t + '<small> of ' + STW.ban + '</small></b><u>' + b + '</u></div>' + g.map(function (x) { return p3qNote('warn', 'Grid drop next race: ' + p3Pl(x.places, 'place'), esc(x.why.charAt(0).toUpperCase() + x.why.slice(1)), 'am'); }).join('') +
    P.L.slice().reverse().map(function (x) { return '<div class="dpr"><b>+' + x.p + '</b><span>' + esc(x.why.charAt(0).toUpperCase() + x.why.slice(1)) + '<small>Season ' + x.s + ', race ' + (x.r + 1) + '. Clears in ' + p3Pl(Math.max(1, STW.window - (S.stew.n - x.n)), 'race') + '</small></span></div>'; }).join('') + '<p class="dtx">Points clear after ' + STW.window + ' races. ' + STW.ban + ' points means you miss one race.</p>');
}
function d3You(S) {
  var y = D3.st.yt || 'sk', k = D3.st.sh, sh = { skill: d3SkillSheet, rate: d3RateSheet, foc: d3FocSheet, tier: d3TierSheet, abi: d3AbiSheet, abs: d3AbsSheet, trk: d3TrkSheet, look: function (g) { return scnSheet(g, myTeam()); }, pts: typeof stewOn === 'function' && stewOn(S) ? d3PtsSheet : null }[k];
  return ['<div class="qsg dsg">' + [['sk', 'Skills'], ['tr', 'Training'], ['ab', 'Abilities']].map(function (x) { return '<button class="' + (y === x[0] ? 'on' : '') + '" aria-pressed="' + (y === x[0]) + '" ' + d3Set('yt|' + x[0]) + '>' + x[1] + '</button>'; }).join('') + '</div>' + (y === 'tr' ? d3Train(S) : y === 'ab' ? d3Abi(S) : d3Skills(S)), sh ? sh(S) : ''];
}
D3.ph.aku = { html: d3You };
(function () {
  if (typeof A === 'undefined') return;
  /* open a tab on one of its views: "aku|yt|tr" */
  A['d3-go'] = function (d) { var p = String(d.v).split('|'), o = {}; for (var i = 1; i < p.length; i += 2) o[p[i]] = p[i + 1]; Object.assign(D3.st, o); D3.st.tab = p[0]; A.tab({ v: p[0] }); if (o.sh) { Object.assign(D3.st, o); render(); } };
  A['d3-tr'] = function (d) {
    if (!S || S.mode !== 'pro' || S.sit || S.playerRetired) return;
    var p = String(d.v).split('|'), t = me().training, n = trainingSlots(me()), i = clamp(+D3.st.ts || 0, 0, n - 1);
    if (p[0] === 'mode' && (p[1] === 'manual' || p[1] === 'auto')) t.mode = p[1];
    else if (p[0] === 'int' && TRAINING.intensity[p[1]]) t.intensity = p[1];
    else if (p[0] === 'goal' && TRAINING.goals[p[1]]) t.goal = p[1];
    else if (p[0] === 'pick' && TRAINING.focuses[p[1]]) { t.slots[i] = p[1]; D3.st.ts = (i + 1) % n; }
    save(); render();
  };
  A['d3-ab'] = function (d) {
    var p = String(d.v).split('|'), id = p[1], a = me().abilities, n = abilitySlots(me()), g = 0; if (!abilityEditable(S)) return;
    if (p[0] === 'off') { if (a.priority.indexOf(id) >= 0) abilityPriority(S, id, 'toggle'); }
    else { if (a.priority.indexOf(id) < 0) abilityPriority(S, id, 'toggle'); while (activeAbilityIds(S).indexOf(id) < 0 && g++ < 40 && abilityPriority(S, id, 'up')); }
    D3.st.sh = 'abs'; save(); render();
  };
})();
