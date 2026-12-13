/* ===== Paddock Wire: archived stories keep the facts captured when the event happened. ===== */
var PARTN = { aero: 'aero', engine: 'engine', chassis: 'chassis', rel: 'reliability' };
function pushNews(S, o) {
  S.news = (S.news || []).filter(function (n) { return typeof n === 'object'; });
  if (o.s == null) o.s = S.season;
  if (o.r == null) o.r = S.round + 1;
  o.id = (S.newsId = (S.newsId || 0) + 1);
  if (!o.eventId) {
    var facts = {}; Object.keys(o).forEach(function (key) { if (key !== 'story') facts[key] = o[key]; });
    o.eventId = recordEvent(S, 'news.' + o.k, JSON.parse(JSON.stringify(facts))).id;
  }
  if (!o.story) {
    var story = newsStory(o, S), team = story.team;
    o.story = { kick: story.kick, kc: story.kc, col: story.col, head: story.head, sub: story.sub, ci: story.ci, team: team ? { id: team.id, name: team.name, short: team.short, color: team.color, liv: team.liv ? JSON.parse(JSON.stringify(team.liv)) : null } : null };
  }
  S.news.unshift(o); S.news = S.news.slice(0, 300);
}
function newsList(S) {
  /* buang teks lama (versi Bahasa Melayu dulu) */
  return (S.news || []).filter(function (n) { return n && typeof n === 'object'; });
}
function nPick(o, arr) { return arr[(o.id || 0) % arr.length]; }
function newsStory(n, game) {
  if (n.story && typeof n.story.head === 'string') return n.story;
  game = game || S;
  var T = function (i) { return game.teams[i] || { name: '?', short: '?', color: '#888' }; }, t = n.t != null ? T(n.t) : null, part = n.pn || PARTN[n.p] || 'car';   /* 2.39: a part name (apn131) when the package has one */
  var surname = function (di) { var d = game.drivers[di]; return d ? d.name.split(' ').slice(-1)[0] : '?'; };
  switch (n.k) {
    case 'world': return { kick: 'WORLD', kc: 'sc', col: '#8b5cf6', head: n.head, sub: n.sub };
    case 'race': {
      var record = (game.rr || []).filter(function (x) { return x.s === n.s && x.r === n.r - 1; })[0];
      if (!record && (n.s !== game.season || n.r < game.round)) return { kick: 'RACE REPORT', kc: 'k-race', col: '#888', team: null, head: n.c + ' race report', sub: 'The original driver identities are not available in this older save.' };
      var finishers = record ? record.c.filter(function (r) { return r[2] > 0; }).sort(function (a, b) { return a[2] - b[2]; }) : null;
      var w = n.w || [], names = finishers ? finishers.slice(0, 3).map(function (r) { return r[0].split(' ').slice(-1)[0]; }) : w.map(surname);
      var wd = game.drivers[w[0]], wt = finishers && finishers[0] ? T(finishers[0][1]) : wd ? T(wd.team) : null;
      var playerRow = record && record.c.filter(function (r) { return r[5]; })[0];
      var player = (n.driver || (playerRow && playerRow[0]) || game.drivers[game.pi].name).split(' ').slice(-1)[0];
      var you = n.reserve ? ' Stand-in ' + player + (n.me ? ' finished P' + n.me + '.' : ' failed to finish.') : n.me ? (n.me <= 3 ? '' : ' ' + player + ' finished P' + n.me + '.') : ' ' + player + ' failed to finish.';
      var mgrLine = typeof uiMgrRaceLine === 'function' ? uiMgrRaceLine(game, n) : null; if (mgrLine != null) you = mgrLine;
      var podium = names.length >= 3 ? names[1] + ' and ' + names[2] + ' complete the podium.' : names.length === 2 ? names[1] + ' finishes second.' : '';
      var championship = '';
      /* Old articles without a snapshot can recover race names, but must not invent historical standings. */
      if (n.s === game.season && (n.r === game.round || n.r === game.round + 1)) {
        var ds = driverStandings(game), lead = ds[0], gap = ds[1] ? lead.pts - ds[1].pts : 0;
        if (lead && lead.pts > 0) championship = ' ' + surname(lead.id) + (n.r >= game.cal.length ? ' wins the championship.' : ' leads the championship' + (gap ? ' by ' + gap + ' pts.' : ' on countback.'));
      }
      return { kick: 'RACE REPORT', kc: 'k-race', col: wt ? wt.color : '#888', team: wt,
        head: names.length ? nPick(n, [names[0] + ' storms to victory at ' + n.c, names[0] + ' wins ' + n.c, names[0] + ' takes the chequered flag at ' + n.c, 'Masterclass from ' + names[0] + ' at ' + n.c]) : n.c + ': no finishers',
        sub: podium + you + championship };
    }
    case 'upg': return { kick: 'TECHNICAL', kc: 'k-tech', col: t.color, team: t,
      head: n.big ? nPick(n, [t.name + ' unveil a major ' + part + ' overhaul', 'The wait is over: ' + t.name + '’s big ' + part + ' upgrade arrives']) : nPick(n, [t.name + ' bring a new ' + part + ' upgrade', 'Step forward for ' + t.name, t.name + ' unleash new ' + part + ' package']),
      sub: (n.big ? 'Months in the making, and it shows: ' : n.rush ? 'Rushed to the track early, but it works: ' : 'Early data points to ') + '+' + n.g + ' on the ' + part + '. Rivals are already asking questions.' };
    case 'rumour': return { kick: 'RUMOUR', kc: 'k-int', col: t.color, team: t,
      head: t.name + ' preparing ' + (n.big ? 'a major ' : 'a new ') + part + ' upgrade',
      sub: nPick(n, ['Paddock whispers say it could arrive as soon as next round.', 'Spotted in the garage under covers. Expect it soon.', 'Sources inside the team say the numbers look promising.']) };
    case 'upgf': return { kick: 'TECHNICAL', kc: 'k-tech', col: t.color, team: t,
      head: nPick(n, [t.name + ' upgrade misfires', 'Back to the drawing board for ' + t.name, t.name + '’s new ' + part + ' parts fail to deliver']),
      sub: n.rush ? 'Rushed to the track before it was ready, and it showed. A setback of ' + n.g + '.' : 'The new ' + part + ' package didn’t correlate with the wind tunnel. A setback of ' + n.g + '.' };
    case 'upgf2': return { kick: 'ANALYSIS', kc: 'k-ana', col: t.color, team: t,
      head: 'Pressure mounts at ' + t.name + ' after another failed upgrade',
      sub: 'Paddock sources point to a lack of experience in the design office.' };
    case 'bank': return { kick: 'STRATEGY', kc: 'k-ana', col: t.color, team: t,
      head: t.name + ' switch focus to next season',
      sub: 'Development on the current car has stopped. Every resource now goes into next year.' };
    case 'reg': return n.kind === 'minor' ? { kick: 'REGULATIONS', kc: 'k-reg', col: '#2f6fbd', team: null,
      head: 'Technical update reshuffles the cars',
      sub: n.parts ? 'The ' + n.parts + ' rules change for Season ' + n.s + ': about 75% of ' + (/ and /.test(n.parts) ? 'those areas' : 'that area') + ' is reworked and the rest carries over. Teams strong in ' + n.parts + ' have the most to lose.' : 'About a third of every car is reworked for Season ' + n.s + '. Teams adapt rather than rebuild, but the order still moves.' } : { kick: 'BREAKING', kc: 'k-brk', col: '#e2342b', team: null,
      head: 'New regulations rip up the rulebook',
      sub: 'About ' + (n.pct || '60%') + ' of every car is redesigned for Season ' + n.s + '. The pecking order is up for grabs.' };
    case 'regnews': return { kick: n.rg === 'warn' ? 'REGULATIONS' : 'REGULATION REPORT', kc: 'k-reg', col: n.col || '#e2342b', team: n.t != null ? T(n.t) : null, head: n.head, sub: n.sub };
    case 'garage': return { kick: n.kick || 'GARAGE', kc: 'k-gar', col: n.col || (t ? t.color : '#888'), team: t, head: n.head, sub: n.sub };
    case 'poach': return { kick: 'TRANSFER', kc: 'k-trf', col: t.color, team: t,
      head: t.name + ' poach senior engineer from ' + T(n.f).name,
      sub: 'A bigger pay cheque at ' + t.short + ', a dent in morale at ' + T(n.f).short + '.' };
    case 'sack': return { kick: 'BREAKING', kc: 'k-brk', col: t.color, team: t,
      head: t.name + ' part ways with team principal ' + n.o,
      sub: n.n ? n.n + ' takes charge with immediate effect.' : 'The team will search for a successor in the winter market.' };
    case 'winter': return { kick: 'TECHNICAL', kc: 'k-tech', col: t.color, team: t,
      head: n.g >= 0 ? t.name + '’s winter upgrade delivers' : t.name + '’s winter upgrade falls short',
      sub: n.rel ? (n.g >= 0 ? '+' + n.g + ' ' + part + ' gained on the rest of the field over the off-season.' : 'The ' + part + ' lost ground on the rest of the field (' + n.g + '). Not the start the team wanted.') : n.g >= 0 ? '+' + n.g + ' ' + part + ' found over the off-season.' : 'The ' + part + ' went backwards (' + n.g + '). Not the start the team wanted.' };
    case 'tp': return { kick: 'INTERVIEW', kc: 'k-int', col: t.color, team: t,
      head: '“We’re targeting P' + n.x + ' this year”',
      sub: n.n + ' (' + t.name + ') ' + (n.am == null || n.am >= 2 ? 'sets a bold goal. Journalists exchange knowing looks.' : n.am <= 0 ? 'plays it safe and asks for patience as the new season begins.' : 'lays out the plan for the new season.') };
    case 'retire': return { kick: 'RETIREMENT', kc: 'k-ana', col: t ? t.color : '#888', team: t,
      head: n.nd ? n.n + ' retires after finding no seat' : nPick(n, [n.n + ' calls time on his career', 'End of an era: ' + n.n + ' retires', n.n + ' hangs up his helmet']),
      sub: 'The ' + n.a + '-year-old leaves ' + (t ? t.name : 'the grid') + (n.ti || n.w ? ' after ' + (n.ti ? n.ti + ' world title' + (n.ti > 1 ? 's' : '') + ' and ' : '') + n.w + ' win' + (n.w === 1 ? '' : 's') : '') + '.' + (n.ti || n.w >= 5 ? ' The paddock will miss him.' : '') + (n.nx ? ' Next: ' + n.nx + '.' : '') };
    case 'rookie': return { kick: 'CONFIRMED', kc: 'k-trf', col: t ? t.color : '#888', team: t,
      head: (t ? t.name : 'Team') + ' promote ' + n.n + ' to the grid',
      sub: (typeof flagE === 'function' ? flagE(n.nat) + ' ' : '') + n.n + (n.jt ? ', the ' + JR_NAME + ' champion,' : n.ac ? ', a product of their own academy,' : ' from the ' + JR_NAME) + ' gets his big chance in Season ' + n.s + '.' };
    case 'jchamp': return { kick: 'JUNIORS', kc: 'k-int', col: '#f0b429', team: null,
      head: n.n + ' crowned ' + JR_NAME + ' champion',
      sub: (typeof flagE === 'function' ? flagE(n.nat) + ' ' : '') + n.w + ' wins this season. Team bosses are already circling.' };
    /* ---- kontrak, transfer, musim silly ---- */
    case 'capped': return { kick: 'COST CAP', kc: 'k-ana', col: t.color, team: t,
      head: nPick(n, [t.name + ' hit the cost cap', t.name + ' reach the spending limit: ' + part + ' upgrade waits for next year', 'Cost cap stops ' + t.name + '’s development']),
      sub: nPick(n, ['The money is there, but the season’s spending limit is reached. What is left carries into next year.', 'No more parts this season: the rules cap what a team may spend on its car.', 'The factory has spent its allowance for the year. The ideas go into the next car.']) };
    case 'broke': return { kick: 'ANALYSIS', kc: 'k-ana', col: t.color, team: t,
      head: nPick(n, [t.name + ' push back upgrade as budget runs dry', t.name + ' cash-strapped: new ' + part + ' parts delayed', 'Finance office says wait at ' + t.name]),
      sub: nPick(n, ['The parts are nearly ready, but the money is not. Expect a smaller package, later.', 'Spending on drivers and the factory has left little for development. Questions are being asked.', 'A lesson in budgeting: you can’t buy a quick car and a big payroll at the same time.']) };
    case 'budget': return { kick: 'BUDGET WATCH', kc: 'k-ana', col: t.color, team: t,
      head: t.name + ' lead the money race with $' + n.a + 'M, ' + game.teams[n.z].short + ' squeezed on $' + n.b + 'M',
      sub: 'Development funds for Season ' + n.s + '. ' + (n.cap ? t.short + ' are up against the cost cap.' : 'Big gaps in the bank balance mean big gaps on the track.') };
    case 'cexp': { var sn = n.n.split(' ').slice(-1)[0]; return { kick: 'INTERVIEW', kc: 'k-int', col: t.color, team: t,
      head: nPick(n, ['“Contract talks can wait”, says ' + sn, sn + ': “Focused on the job, the future will sort itself out”', '“No rush on my future”: ' + sn + ' plays it cool']),
      sub: n.n + ' (' + t.short + ') is out of contract at the end of the year. Rival team bosses are asking nicely about his availability.' }; }
    case 'rumd': { var sn2 = n.n.split(' ').slice(-1)[0], ft = T(n.f); return { kick: 'RUMOUR', kc: 'k-int', col: t.color, team: t,
      head: nPick(n, [sn2 + ' linked with ' + t.name + ' switch', t.name + ' eye ' + sn2 + ' for next year', 'Is ' + sn2 + ' heading to ' + t.short + '?']),
      sub: nPick(n, ['Paddock chatter says talks have already taken place. ' + ft.short + ' insist they are relaxed about it.', 'A meeting over lunch in the motorhome area was “purely social”. Naturally.', 'Sources close to the driver suggest a decision is close, and ' + ft.short + ' would rather he stayed.']) }; }
    case 'seats': return { kick: 'SILLY SEASON', kc: 'k-trf', col: '#8b5cf6', team: null,
      head: 'Silly season looms: ' + n.c + ' contracts run out this year',
      sub: n.ts.length ? 'Seats could come up at ' + n.ts.map(function (i) { return T(i).short; }).join(', ') + '. Managers are already refreshing their phones.' : 'Most of the grid is locked in, so expect a quiet winter.' };
    case 'mine': return { kick: 'RUMOUR', kc: 'k-int', col: '#f0b429', team: null,
      head: n.ts.length ? 'Teams circle for your signature' : 'No calls yet. Results will do the talking',
      sub: n.ts.length ? n.ts.map(function (i) { return T(i).short; }).join(', ') + (n.ts.length > 1 ? ' are all' : ' is') + ' reported to be monitoring you. Your deal runs out at the end of the year.' : 'Your contract expires this year and nobody has rung yet. A strong finish would change that.' };
    case 'csack': return { kick: 'BREAKING', kc: 'k-brk', col: t.color, team: t,
      head: nPick(n, [n.n + ' shown the door by ' + t.name, t.name + ' part ways with ' + n.n, n.n + ' out at ' + t.short]),
      sub: n.w === 'budget' ? 'The numbers no longer add up: the budget at ' + t.short + ' could not carry the salary. Nothing personal, just maths.' : 'Targets were missed too many times. ' + t.name + ' decided a fresh start was needed.' };
    case 'pbuy': return { kick: 'BREAKING', kc: 'k-brk', col: t.color, team: t,
      head: t.name + ' pay off ' + n.n + ' to sign ' + n.pl,
      sub: 'A buy-out of ' + payTxt(n.c) + ' clears the seat. ' + n.n.split(' ').slice(-1)[0] + ' hits the open market, and the money comes out of the ' + t.short + ' development budget.' };
    case 'opx': return { kick: 'CONFIRMED', kc: 'k-trf', col: t.color, team: t,
      head: n.by === 'team' ? t.name + ' take up option on ' + n.n : n.n + ' triggers option to stay at ' + t.name,
      sub: 'The deal now runs to Season ' + n.u + ', with a pay rise. ' + (n.by === 'team' ? 'The team likes what it sees.' : 'He sees his future in the garage.') };
    case 'opn': return { kick: 'BREAKING', kc: 'k-brk', col: t.color, team: t,
      head: n.by === 'team' ? t.name + ' let ' + n.n + ' option lapse' : n.n + ' passes on option, will test the market',
      sub: n.by === 'team' ? 'The team chose not to keep him for an extra year. He will be on the market this winter.' : 'He believes there are better places to be. Expect offers from rivals.' };
    case 'psign': if (n.reserve) return { kick: 'CONFIRMED', kc: 'k-trf', col: t.color, team: t, head: n.n + ' signs as reserve driver for ' + t.name, sub: 'A ' + n.y + '-year test and reserve deal for Season ' + n.s + '. A stand-in takes the race seat while ' + n.n + ' trains with the team.' }; return { kick: n.mv ? 'BREAKING' : 'CONFIRMED', kc: n.mv ? 'k-brk' : 'k-trf', col: t.color, team: t,
      head: n.mv ? n.n + ' signs for ' + t.name : n.n + ' stays at ' + t.name,
      sub: n.mv ? 'The deal is done: ' + n.n + ' leaves ' + T(n.f).name + ' to join ' + t.name + ' on a ' + n.y + '-year contract. The paddock is talking.' : t.name + ' have tied down ' + n.n + ' with a new ' + n.y + '-year deal. Continuity for the new season.' };
    case 'cmove': return { kick: 'TRANSFER', kc: 'k-trf', col: t.color, team: t,
      head: nPick(n, [n.n + ' joins ' + t.name, 'CONFIRMED: ' + n.n + ' signs for ' + t.name, t.name + ' land ' + n.n]),
      sub: 'He leaves ' + T(n.f).name + ' on a deal that runs to Season ' + n.u + '. ' + (n.o >= 86 ? 'A blockbuster signing.' : n.o >= 80 ? 'A solid addition to the line-up.' : 'A quiet one, but it might pay off.') };
    case 'cre': return { kick: 'CONFIRMED', kc: 'k-trf', col: t.color, team: t,
      head: nPick(n, [n.n + ' extends with ' + t.name, n.n + ' commits his future to ' + t.name]),
      sub: 'The deal runs to Season ' + n.u + '. ' + t.short + ' say the decision was “easy”.' };
    case 'csign': return { kick: 'CONFIRMED', kc: 'k-trf', col: t.color, team: t,
      head: n.n + ' returns to the grid with ' + t.name,
      sub: 'Back from the sidelines on a deal to Season ' + n.u + '. Patience paid off.' };
    case 'cdrop': return { kick: 'ANALYSIS', kc: 'k-ana', col: t.color, team: t,
      head: nPick(n, [n.n + ' loses his seat at ' + t.name, 'No seat for ' + n.n + ' as ' + t.short + ' go another way']),
      sub: 'The ' + n.a + '-year-old drops to the reserve list. A comeback is possible, but the clock is ticking.' };
    case 'cstaff': return { kick: 'TRANSFER', kc: 'k-trf', col: t.color, team: t,
      head: n.n + ' joins ' + t.name + ' as ' + (n.z === 'td' ? 'technical director' : 'team principal'),
      sub: (n.f >= 0 ? (typeof staffHe === 'function' && typeof staffByName === 'function' ? staffHe(staffByName(S, n.n), true) : 'He') + ' leaves ' + T(n.f).name + '. ' : 'A new face in the paddock. ') + (n.z === 'td' ? 'The factory is already talking about fresh ideas.' : 'The garage is already talking about a new direction.') };
    case 'eng': return { kick: 'TECHNICAL', kc: 'k-tech', col: t.color, team: t,
      head: t.name + ' switch to ' + n.to + ' power', sub: 'For Season ' + n.s + ', ' + n.to + ' replaces ' + n.f + '. ' + t.short + ' hope the new engine closes the gap.' };
    case 'fac': return { kick: 'TECHNICAL', kc: 'k-tech', col: t.color, team: t,
      head: n.up ? t.name + ' open upgraded factory facilities' : (typeof fac3On === 'function' && fac3On(S) ? t.name + '\'s facilities age' : t.name + ' scale back factory spending'),
      sub: n.up ? 'New simulator and wind-tunnel time lift the team to level ' + n.lv + ' of 5.' : (typeof fac3On === 'function' && fac3On(S) ? 'The tools date faster than the board invests: down to level ' + n.lv + ' of 5. Push the board to build.' : 'Money is tight and the facilities slip to level ' + n.lv + ' of 5.') };
    case 'loan': return { kick: 'ANALYSIS', kc: 'k-ana', col: t.color, team: t,
      head: t.name + ' take out a $' + n.a + 'M loan', sub: 'Overspending left a hole in the budget. The team will repay it over the next few seasons, so development will feel the squeeze.' };
    case 'test': return { kick: 'JUNIORS', kc: 'k-int', col: t.color, team: t,
      head: n.n + ' impresses in young driver test', sub: (typeof flagE === 'function' ? flagE(n.nat) + ' ' : '') + t.name + ' were delighted with the academy driver\u2019s feedback and pace.' };
    case 'gold': return { kick: 'JUNIORS', kc: 'k-int', col: '#f0b429', team: null,
      head: 'A golden generation arrives in the ' + JR_NAME,
      sub: n.ns.join(', ') + ' headline the best junior intake in years. Team bosses are calling it a once-in-a-decade crop.' };
    case 'hype': return { kick: 'JUNIORS', kc: 'k-int', col: '#f0b429', team: null,
      head: 'Scouts tip ' + n.n + ' as the next big thing',
      sub: (typeof flagE === 'function' ? flagE(n.nat) + ' ' : '') + 'Rated ' + n.st + '/5 by the media, though not every team is convinced. Time will tell.' };
    case 'preview': {
      var c = circuitFor(game, n.ci), L = laps2(c), rain = Math.round(c.rain * 100);
      return { kick: 'PREVIEW', kc: 'k-race', col: '#e2342b', team: null, ci: n.ci,
        head: nPick(n, ['Next up: ' + c.name, 'All eyes on ' + c.name, c.name + ': what to expect']),
        sub: L + ' laps around ' + c.loc + '. ' + (rain >= 40 ? 'A ' + rain + '% chance of rain could throw strategy into chaos.' : rain >= 20 ? 'Rain risk sits at ' + rain + '%, so keep an eye on the radar.' : 'Dry weather expected.') + ' Overtaking is ' + (c.ot < 0.5 ? 'easy here, so expect action.' : c.ot < 0.7 ? 'possible with a good run.' : 'hard, so qualifying is everything.') };
    }
    case 'season': {
      var fav = game.teams.filter(function (x) { return teamPaceRank(game, x.id) === 1; })[0] || game.teams[0], sec = game.teams.filter(function (x) { return teamPaceRank(game, x.id) === 2; })[0], mt = game.teams[game.drivers[game.pi].team];
      return { kick: 'SEASON PREVIEW', kc: 'k-int', col: fav.color, team: fav,
        head: nPick(n, [fav.name + ' start as title favourites', 'Season ' + n.s + ': can anyone stop ' + fav.name + '?']),
        sub: 'Pre-season data puts ' + fav.short + ' ahead' + (sec ? ' of ' + sec.short : '') + '. ' + (mt === fav ? 'No pressure, then.' : 'Your team, ' + mt.name + ', starts with the #' + teamPaceRank(game, mt.id) + ' car.') };
    }
    case 'standings': {
      var ds = driverStandings(game), a = ds[0], b = ds[1], p = game.drivers[game.pi], pos = ds.indexOf(p) + 1, at = game.teams[a.team];
      return { kick: 'STANDINGS', kc: 'k-ana', col: at.color, team: at,
        head: a === p ? 'You lead the championship!' : a.name.split(' ').slice(-1)[0] + ' leads the championship',
        sub: (b ? (a.pts - b.pts) + ' pts clear of ' + b.name.split(' ').slice(-1)[0] + '. ' : '') + (a === p ? '' : 'You are P' + pos + ' on ' + p.pts + ' pts.') };
    }
  }
  return { kick: 'PADDOCK', kc: 'k-ana', col: '#888', team: null, head: String(n.text || ''), sub: '' };
}
function newsAuto() {
  var out = [], ds = driverStandings(S), p = S.drivers[S.pi];
  if (S.round < S.cal.length) { var ci = S.cal[S.round], c = CIRCUITS[ci]; out.push({ k: 'preview', ci: ci, s: S.season, r: S.round + 1, id: 900 + S.round }); }
  if (ds[0] && ds[0].pts > 0) out.push({ k: 'standings', s: S.season, r: S.round, id: 950 + S.round });
  else out.push({ k: 'season', s: S.season, r: 0, id: 980 + S.season });
  return out;
}
function newsMeta(n) { return n.k === 'preview' ? 'S' + n.s + ' · Round ' + n.r + ' · Coming up' : n.r ? 'S' + n.s + ' · Round ' + n.r : 'S' + n.s + ' · Pre-season'; }
function newsCard(cls, max) {
  var L = newsList(S), A2 = newsAuto();
  L = L.length ? [L[0]].concat(A2, L.slice(1)) : A2;
  if (!L.length) return '';
  var top = L[0], st = newsStory(top), all = typeof UI !== 'undefined' && UI.nwAll, rest = L.slice(1, all ? 16 : (max || 4));
  var h = '<div class="' + cls + ' card nw"><div class="nw-bar"><span class="nw-brand">PADDOCK<b>WIRE</b></span><span class="nw-live"><i></i>LATEST</span></div>';
  h += '<div class="nw-top" style="--tc:' + st.col + '"><div class="nw-tx"><span class="nw-k ' + st.kc + '">' + st.kick + '</span><h4>' + esc(st.head) + '</h4><p>' + esc(st.sub) + '</p><small>' + newsMeta(top) + '</small></div>' +
    (st.team ? '<div class="nw-img">' + carSVG(st.team, 150, true) + '</div>' : st.ci != null ? '<div class="nw-img trk">' + circuitSVG(st.ci, 70, '#ffffff') + '</div>' : '') + '</div>';
  if (rest.length) h += '<div class="nw-list">' + rest.map(function (n) { var s = newsStory(n); return '<div class="nw-it" style="--tc:' + s.col + '"><span class="nw-k ' + s.kc + '">' + s.kick + '</span><b>' + esc(s.head) + '</b><small>' + newsMeta(n) + '</small></div>'; }).join('') + '</div>';
  if (L.length > (max || 4)) h += '<button class="nw-more" data-act="tab" data-v="news">All news →</button>';
  var tick = L.slice(0, 6).map(function (n) { return esc(newsStory(n).head); }).join('<i>◆</i>');
  h += '<div class="nw-tick"><span>NEWS</span><div><p>' + tick + '<i>◆</i>' + tick + '</p></div></div>';
  return h + '</div>';
}

if (typeof A !== 'undefined') A['nw-all'] = function () { UI.nwAll = !UI.nwAll; render(); };
