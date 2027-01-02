# Changes after 2.0.0 (working notes, not yet versioned)

- One world clock: F2 and F3 now run 10 rounds on 10 of the 22 F1 weekends (`JUNIOR_WEEKENDS` in foundation15.js). After each of your races the other two leagues complete every round scheduled up to that weekend (`worldSyncTo`, src/sync30.js; `worldSimulate` now resumes from `world.progress`).
- Market: selective offers (best few teams per league only, `MARKET8.offerCap`), F2 thresholds and seat costs rise with team prestige, junior team setup/crew/coaching follow prestige, F3 limited to three seasons (a final funded F2 seat is offered), F3 points can unlock F1 at 18 (harder threshold), stranded drivers retire.
- Ageing: retirement 42 (prompt 36), steeper wear bands. F1 costs: tax/agent 45% of salary + living cost.
- Dynamic ceiling: stat caps move +/-1 per season from car-relative STS (max +/-3), +1 once for academy membership.
- QA: legacy scripts start Classic via `career-mode`; scripts needing `../outputs/...` fixtures are reported as SKIP.

## Built in 2.7.0 (3 Dec 2026): Focus for every driver (design notes kept below; numbers as built are in src/focus69.js)
Agreed with the player; not built yet. Build it when the player says the season is done; it starts from the NEXT season for existing saves (new careers at once).
- Every driver has Focus 0-100, the player included (the old 15-85 clamp goes). 50 is neutral. Same effect for all: pace and mistake risk (`focusPace`, `focusRisk` in src/training18.js; today AI focus is always 50 in `driverFocus`).
- Focus rises and falls with performance against what the car should give: expectation from car pace rank (and driver skill), as `evaluationExpected` does for the player. Beat the car: confidence and momentum up; below it or a self-inflicted DNF: down; mechanical DNF neutral. Momentum fades each race as today (x0.65).
- AI drivers: confidence, momentum and title pressure only (no training, preparation or fatigue). The player keeps training, preparation, fatigue and pressure on top.
- No player-only cap: a rival can reach the same Focus as the player.
- Before release: balance simulation (12 careers x 20 seasons, before/after: champions, player wins in a #4 car) and the head-to-head test against Castellani from the S10R0 save (same car / #2 vs #4 car), shown to the player first.
- Measured today (S10R0 save, 66 races): with AI focus fixed at 50 the player in the #4 car beats Castellani (OVR 92, #2 car) 47% of the time; with Castellani at focus 80, 26%. Abilities and circuit mastery are also player-only (about 0.18 s/lap); not part of this change unless asked.
- Added 2 Dec 2026 (player's request: anyone can be on top, but the game keeps it fair both ways):
  1. Pull back: each race Focus moves about 10% of the way back to the driver's own baseline, so staying on top needs results every race.
  2. Harder to climb high: a gain is scaled down as Focus rises (near 90 about half of the gain at 60); 100 is possible but rare and short.
  3. Fall cushion: one bad race (DNF, poor result) takes at most about 12 points; a deep fall needs a bad run.
  4. Rising expectations: a driver on a winning run is expected to keep winning ("hunted"), so a normal win adds little; beating the expectation (from far back, in the rain) still lifts.
  - Baseline and swing size per driver: high consistency = steadier, smaller swings.
  - Example to check in the simulation: five wins in a row 60 -> 75 -> 85 -> 91 -> 94, levelling off; one DNF then about 82, back up after two or three good races.
- Added 2 Dec 2026 (player: Focus matters, but must not drown the attributes): Focus is form, not skill. Attributes and the car stay the main factors.
  - Today 1 driver stat point is about 0.018 s/lap and 1 car pace point about 0.045 s/lap; the current Focus formula over 0-100 would be +/-0.25 s/lap (about 14 OVR points): too much.
  - Cap: Focus 100 = about -0.12 s/lap, Focus 0 = about +0.12 s/lap (about 6-7 OVR points, 2.5 car pace points). Normal range 40-70 = about +/-0.05 s/lap (2-3 OVR points), enough to settle close fights, not to overturn a big skill gap.
  - Check in the simulation: OVR 92 vs OVR 86 in the same car, the 86 on Focus 90 and the 92 on Focus 40, the 92 should still be slightly quicker; with equal Focus the 92 clearly ahead. Mistake risk scaled the same way (no more than today's range).
- Revised 2 Dec 2026 (player: "F1 is all about confidence and focus"; real cases such as Gasly 2019 and Ricciardo at McLaren lost 0.3-0.5 s/lap to a team-mate in the same car). Replaces the flat +/-0.12 cap above:
  - Non-linear curve: small in the normal range, steep at the extremes. Attributes and the car decide most races; confidence decides the rare streaks and slumps.
  - Effects: race pace +/-0.04 s/lap at 40-70, up to +/-0.20 at 0/100; qualifying +/-0.05 s, up to +/-0.25; mistake risk +/-10%, up to +/-40%; overtaking and defending chance +/-5%, up to +/-25%.
  - Extremes stay rare and short through the fairness rules (pull back, harder to climb high, fall cushion, rising expectations). Check in the simulation how often and how long any driver sits above 90 or below 20.
- Added 2 Dec 2026 (player: the season's wins, awards, STS score and ranking against the expected ranking carry some confidence into the next season):
  - At the season's close every driver gets a carry-over, the starting point of next season's Focus: final place against expected (expected - actual) x 1.5; STS (score - 50) x 0.15 (player only, AI use final place against average car pace rank); +0.5 per win, at most +5; +2 per annual award, at most +6.
  - Total capped at +/-15, so a season starts between Focus 35 and 65; the per-race pull back to the baseline fades it over the first 5-8 races.
  - The 2.6.22 award momentum (+3 per award, player only) is folded into this when Focus for every driver ships, so awards are not counted twice.

## Built in 2.7.0: retired drivers can become team principals
- The principal pool already exists (src/lead48.js: `leadPool`, `leadNewPerson`, pool ageing and retirement). Add a way in from retired AI F1 drivers.
- Who: an AI driver who retired (about 36-42) may enter the principal pool after 1-2 winters out (ambassador or junior team boss), aged about 38-45. More likely with a long F1 career (6+ seasons), high feedback and consistency, titles or many wins. At most 1-2 former drivers enter the pool a season.
- Rating: starts as a rising talent, 35-65 from feedback, consistency and experience (a champion is not automatically a good principal). Style from the driver archetype: Racer / Raw speed bold, Calculated / Tyre whisperer cautious, All-rounder balanced. His old teams lean towards hiring him.
- Story: news when hired ("former world champion X named team principal of Y"); the principal's dossier shows the driving record (titles, wins); Story pack line.
- Open questions for the player: the player becoming a principal after retiring is a new game mode, suggested for later; former drivers as technical directors, suggested no (principals only).

## Built in 2.12.0 (7 Dec 2026): Facilities v2 (src/fac90.js)
- Rules: ageing 0.05 + 0.05 x level each winter (+0.3 before major regs); $30M a level from the R&D fund, the same for every team; each team builds towards 1 + 4 x (prestige - 1) / 9 (+0.5 with an aggressive principal), at most 40% of its fund (the $45M minimum budget included); board push and takeover push add 0.3 x push; R&D x0.955 (level 1) to x1.075 (level 5).
- Careers under way switch at their next winter (S.fac3.from).
- Tried and rejected (24 careers x 20 seasons each): paid from spare cash above the soft cap (rich teams pulled away, stuck teams 5 -> 8); a fixed share by team plan with ageing 6% of level (all facilities fell to ~2, stuck 10); the minimum budget kept for the car only (bottom-3 facilities 1.9, facility spread up); a stronger regs reset 0.6 (champions 4.8); a 9% effect (no better).
- 48 careers: different champions 5.7 -> 5.4 (fresh seeds 5.5 vs 5.4: noise), stuck 10+ in 1 career (3), longest stuck 11 (14), title streak max 9 both. A small team carried by a star reaches Midfield in 6-8 seasons (6/8), Established 1/8 in 10 seasons. "Momentum" (teams beating their prestige invest ahead) rejected: Established 2/8 but champions 5.0. The slow climb is prestige, not facilities: look at it if the player wants.
- For 3.0.0: the facility spend becomes the principal's decision.

## Built in 2.15.0 (8 Dec 2026): Engine heat, chassis and tyres (src/heat95.js, engine2.js)
- P2.heat: target by fuel mode [0.40, 0.58, 0.93] + 0.12 dirty air + 0.14 (track temp − 0.5) + 0.08 boost − 0.004 (rel − 75) − 0.10 wet; SC 0.30; approach rate 0.9/lap. Hot 0.85 (shown as 80 + 40·engT °C = 114°): pace + (engT − 0.85)·0.9, mech hazard × (1 + 6·excess).
- AI: engT > 0.95 → fuel Save; > 0.86 and Push → Balanced.
- UI: wheel fuel dial sub-label ENG xx° (hot/over colours), controls "Engine xx°C", raceAlert card (warning/danger), radio heat_hot/over/cool (heatRadio).
- Tyres: tyreCar = 0.7 chassis + 0.3 aero; life and rate use (car − 75)/130 (P2.chasT) and driver tk /320 life, /380 rate when R.heat (was chassis /400, tk /170 and /200). 4 careers × 10 seasons: 3.5 champions, top share 56%.
- AI (heat95 aiSmartModes, refinements over aiRaceModes; f.dumbAI skips): stuck (dirty > 0.5, gap > 0.5) with engT > 0.82 → no fuel push; last 1.5 laps deploy. 240 races, player car on Auto smart vs old: +1.5s a race mean, DNFs 6 vs 7. Tried and dropped (lost time): save tyres / harvest when alone, warm cold tyres, hold push when tyres warm.
- Sims: 60 races, AI mech DNFs 0.53 vs 0.62 a race (noise); a player pushing fuel all race is hot 82% of the time. 4 careers × 10 seasons, chasT 200 vs 400: 3.25 vs 2.25 champions, top share 56% vs 57%.
- Gate S.heat95 {from}; R.heat per race (o.noHeat for tests).
- Race craft (heat95 aiCraft, AIC; f.noCraft skips): per-car plan vs f.aheadDi (set in engine2 gap pass): charge (fuel 0 if engT > 0.62 and gap < 1.3, harvest if en < 0.55, tyre save if temp > 0.68) → attack when en ≥ 0.55, engT < 0.78, tyre temp < 0.72, health > 0.25, gap < 1.2 (all dials up) → back to charge after 3 laps / en < 0.2 / engT > 0.93 / tyre > 0.85 / gap > 1.6, then ≥ 1 lap charging. Radio heat_charge/attack/ours/go. A/B 2x90 races (craft vs none): pos 10.57/10.43 and 10.46/10.54, DNF 4.0/4.1% and 3.1/4.2%; param sweeps all within noise.
- Pass readiness (engine2 passReady, P2.ready {base 0.08, en 1.0, eng 2, ty 2}; P2.ready.off = old binary battery +0.15): b.en - a.en, engine past hot, tyre temp past 0.78. AIC.ready.en 0.75, AIC.zone 0.2 (deploy only within 0.2 laps of a zone). Diagnosis that led here: planners attacked at en 0.40 (same as non-planners) because they deployed round the whole lap. A/B 2x240 races: +0.25 / +0.11 places, attack success 63% vs 45%, passes/race ~75 (old 74.4). Bonus 1.3 gave +0.21; kept 1.0.
- Reliability value with heat (relsim.js, 150 races x 2 cars): mech DNF 3.0% at rel 60, 2.7% at 75, 0.3% at 90. AI picks rel by gap to the top x DEV.relW 0.6; it does not react to its own breakdowns.
- 2.15.1 rules news (src/rules98.js): RULES_NEWS list (key, on(S), flag f, head, sub); ruleNews(S) pushes a k:'world' story with kick REGULATIONS when S[f].from === S.season and on(S), once per key (S.ruleNews). Hooks: startNewSeason and migrate (any round of the debut season). New careers pre-mark all keys (-1). tkoPackText drops the 'Engine heat rule' line after the debut season. Add a row here for each future rule switch.
- QA runner: tests that print RESULT n/m now pass only on RESULT n/n (fac90, set91, qual92, facp, eng93, heat95, rules98); before, only ERRS [] was checked and fac90 hid 2 fails (engine fee after facility money: history fund fixed in eng93, 40% check adds bd.eng).
- CHECKED (2.16.0): test artifact, not the game. A spin's debris VSC stayed on in the loop (nothing ticks it off) and cut the risk x0.1; reset R.sc per draw -> wet 5.6x dry, matches the formula. Old note: qa/mechanics spin risk (x10 rate, 20000 draws) gives wet 0.8 only ~1.2x dry (30 vs 25) though the formula's wet factor is ~4.5x at wet skill 70. Ordering holds; find what damps it (incidents in engine2.js, combinedRisk, the wet tyre state).
- 2.15.2 practice band (set91 setRun: line.blo/bhi = slider + felt offset ± max(1, round(SET.bandK x sd + 0.5)), SET.bandK 1.0). bandsim.js over 132 weekends: ideal inside 82% / 79% / 89% (FP1/2/3), width 6.9 / 5.0 / 3.0 clicks; bandK 1.5 gave 94-97% at 10/7/5 wide. Hints say press + / press −.
- 2.15.2 qualifying (qual92): player plan {runs 1|2, at QL.at[i], comp S|M}; single run at <= 0.75 counts as 'mid' (second chance). Traffic x (QL.trafAt 0.45 + 0.6 x tRun) for every car (1.0 at 0.92, 0.63 at 0.3). Medium: QL.medQ 0.5 s, uses an M set. Race: qlHas / qlAlt guard chooseComp and the pit itself; pit sheet disables empty compounds. Not simulated for balance: the AI change is cleaner banker laps only.
- Parked: qa/weekend.js (4 configs, mini games) closes its browser mid-race after the quali loop fix; needs its own look.
- Logos (src/logo97.js): teamLogo(name, color, size) hand-made for the 10 F1 teams (TLOGO), auto initials badge otherwise; mfrLogo(name) roundels (MLOGO, MSYM). Wired: tagT, towerHTML name cell, facCardHTML/team35/fin64 engine, team11/paddock42/home8 heroes, eng93 'From X'. Not yet: news cards, results screens.
- Story pack lore (src/lore96.js): LORE per team id (owner, ident, era, rival, nick) + History/Identity/Engine story lines inserted after each team header in spTeams; heat/tyre rule appended to tkoPackText.

## Built in 2.14.0 (7 Dec 2026): Qualifying v3 and tyre sets (src/qual92.js)
- Facilities UI (src/fac90.js facPartsHTML): three bays with icon, level, 5-segment gauge with grid-average tick, grid rank, effects in numbers, a Push button per part, weakest part marked.
- Engine makers: a new manufacturer signs only a works team with no loan and a fund at least the grid median (mfrSound). Sim 6 careers x 20 seasons: 9 entries, every one healthy.
- R&D: under eng93 pickPart/leadPickPart run with phil.engine = 0 (and S.rd "engine" ignored), so the director never pitches the engine; the workshop and car tab show "From <maker>" instead of an Engine button. AI part mix barely moved (aero 66→68%): engine was already redirected since 2.7.8.
- Track evolution inside each session: 0.45 s (street +0.35). Runs at 30% and 92% of the session; mid-session single run at 60%.
- Plans: two runs / one mid-session run (retry at the end if the lap went wrong: mistake, or traffic 0.3 s+) / one late run. A spoiled end (12%, street 20%) aborts every final-minute lap.
- Tow: 0.06 + 0.25 x pw, traffic chance +10%.
- Sets: 8S/3M/2H; practice uses 2S 1M; each dry run takes a new soft (else used, +0.3 s). Race: f.sets, qlTakeSet at the start and every stop; a used set starts at 6% of race distance.
- AI: mid-session single run in Q1/Q2 when 5+ places clear of the cut by pace and enough softs, else two runs; tow by hash on pw >= 0.5.
- Sim 8 careers x 4 seasons: pole by fastest 58% (old 71%), top-5 pace out in Q1 8.5% (old 2%), winning teams 3.6 (3.2), top team's share 68% (69%). The Q1 shocks come partly from steward lap deletions on single-run cars: accepted as drama, watch it.

- Facilities in three parts (src/fac90.js, fac4On): t.fac.p {wt, sim, fab}, t.fac.lvl = their average (old displays keep working). facMul(t, k): aero -> wt, chassis/rel/engine -> fab. Simulator -> setAcc/setEng and the XP bonus. Factory -> in-season build rate x (1 + 0.03 x (fab - 3)). Ageing per part; $10M a part-level, greedy to the part furthest below its target; targets tilted by t.dev.phil (+/-0.5). Board push: pick a part, 0.9 x push on it (takeover push: all three).
- Sim 8 careers x 14 seasons vs one block: different champions 4.25 vs 4.38, winning teams 4.17 vs 4.18, top share 0.556 vs 0.561, spread 6.36 vs 6.44: neutral.

- Engine manufacturers (src/eng93.js, engOn): S.mfr.m[name] {pu, c (commitment), exit, enter, team, boost}. Works = pu, customer = pu - 2 (mfrSync after every round and winter). Nobody develops the engine (engCustomer true for all). Dev: round 0.07 x power x (97 - pu)/12 x (0.6-1.4 hash); winter 1.5 x the same. Power = budget/110 (0.6-1.4); budget = (60 + 14 x (works prestige - 1), or 100) x (0.5 + 0.7c) + 15 x customers. Major rules: pu = the works team's rerolled engine (no works: 70% new). League engine mean held after the winter. Fee $15M (bd.eng, "Engine supply" line). Commitment: +0.06 top-3, -0.06 works bottom-3, -0.05 no works and <= 1 customer, +0.02/customer, -0.03, +/-0.05 hash; < 0.3 announces exit (season + 2), only if > 3 remain. Entry: 50% a winter under 4, 8% at 4, max 5; picks the customer team with the best prestige + hash; arrives the season after next, 4 below the mean, strength 1.15-1.35 for 2 seasons. Names: Aurex, Halvorsen, Tenshi, Corvane, Ostrava, Meridian.
- Sim 8 careers x 14 seasons vs old: champions 4.63 vs 4.38, winning teams 4.30 vs 4.30, top share 0.526 vs 0.569, engine sd 4.2 vs 6.8, customer gap 2.0 vs 6.5, works win share 0.55 vs 0.38.

## Built in 2.13.0 (7 Dec 2026): Practice and setup, one pit crew per team (src/set91.js, engine2.js)
- 3 sliders (wing, balance, suspension, 1-20). One ideal per car/track/season from hashes (qualifying and race ideals were merged: the run-type choice was confusing and the trade-off small). Parc fermé; rain in the race moves the ideal for every team (AI: setWetLoss).
- FP timesheet from hashes: car + driver as in qualifying, setup, track evolution 1.0/0.55/0.2 s, AI fuel programme up to 0.9/0.8/0.45 s, the player on low fuel.
- FP1/FP2/FP3, one run each. Feedback is 5 grades (Optimal <=1, Great <=2.5, Good <=4.5, Okay <=7, Bad) plus a direction, from the true distance plus a deterministic error, sd = (1 - acc) x 5; direction "not sure" when the felt distance is under the error. Click counts were dropped: following them gave a perfect setup on 100% of weekends.
- Measured (4 seasons, starting from the engineer's setup, moving by the grade's typical distance): all three Optimal 28% / 44% / 63% for feedback 60 / 75 / 90; average setup 87-91% (engineer about 78%). Worth about one place a race against Engineer decides.
- Kept at 3 sliders on purpose: 5 sliders with 3 runs is luck, and a chore on a phone. Possible later: feedback by feeling where one slider moves two feelings (F1 Manager style), only if 3 sliders turn out too easy.
- Parked: setup ideal by driver style (invisible to the player, ideal is already reshuffled every season). Engine makers: built in 2.14.0 (src/eng93.js). Still for 3.0: the player as principal choosing/negotiating a supplier.
- Pit: one crew per team; the second car waits only for what is left of the first car's stop, so a real gap means no wait.

## Future major: 3.0.0 Manager Career (player's idea, 2 Dec 2026; the player will build it with Claude later, not part of the Focus update)
- When the player's driver retires, the career can go on as a team principal: run a team instead of driving it (hire and fire drivers and the technical director, the R&D programme and its timing, the budget and the cost cap, sponsors, the board's targets).
- Builds on what exists: Leadership (principal and director as people, decisions on parts and timing), team finances and sponsors, the driver market, the staff market, prestige, regulations.
- To design when it starts: what the player decides each race weekend and each winter, how the season is shown without driving (race view as the pit wall), how a manager is judged (board, budget, results), and whether it can also start fresh as a manager.

## Built in 2.7.0: a stronger principal and director pool (as built: display scale 50 + 0.49 x rating; new-generation potential mean 60 internal, 3.5% exceptional 85-98)
- Problem: new generations have potential mean 50, sd 15, clamp 6-94 (`LEAD.poolSd`, `poolMin`, `poolMax`, `leadNewPerson` in src/lead48.js), so the grid drifts weaker as the hand-made staff retire. In the S10 save: directors on the grid rated 10, 19, 31, 38, 40, 42; best free director 47, best free principal 66. A rating of 10 is not an F1 job.
- Fix: new-generation potential mean 62, sd 14, range 40-95; about 3-4% exceptional talents with potential 85-95. F1 floor: no director or principal below 35 (existing weaker ones lifted to 35 or replaced). Teams replace a director below 35 or a principal below 40 in the winter more readily when the pool has a better candidate.
- Check in the simulation (20 seasons): the grid's average director and principal ratings do not decline over time; nobody in F1 below 35; an 85+ talent appears about every 3-5 seasons; relative balance between teams roughly unchanged (development is league-mean-kept).
- Revised 2 Dec 2026 (player: even the worst should be 50, a floor of 35 is still too low). Replaces the 35 floor and the potential numbers above:
  - Displayed ratings for F1 principals and directors run 50-99: 50 = good enough for F1 but the weakest on the grid.
  - Keep the effect spread: today rating 0-100 maps to x0.8-x1.2 (director), x0.75-x1.25 (principal) via `LEAD.rng` / `leadRating` / `leadMul`. Re-map so 50 = the old bottom (x0.8 / x0.75), about 75 = x1.0, 99 = the old top. A plain floor at 50 on the old scale would halve the difference between the best and worst director and make staff choices matter less.
  - New-generation potential about 72 on the new scale, range 50-97, 3-4% exceptional (90+). Existing people are converted (old 0-100 to new 50-99, relative order kept); anyone who would sit below the floor is lifted to 50.
  - Every screen and the Story pack show the new scale; the changelog explains the conversion (e.g. 96 becomes about 98, 10 becomes 50).
- 3.0.0 scope from the player (2 Dec 2026): a full team-manager game, in the manager genre (our own design on our own systems, not a copy of any existing game). Hire drivers; hire the technical director (and principal staff); upgrade the technical staff; plan development (parts, timing, wind tunnel allowance); manage money (fund, cost cap, sponsors); and the race itself changes: a pit wall giving orders to two cars instead of driving one.
  - What exists to build on: driver market and contracts, staff market and pool, staff ratings, R&D projects and package timing, ATR, fund / cost cap / sponsors, the race engine.
  - What is new: negotiating from the team's side, the player choosing staff and parts and timing, staff upgrades (budget, facilities), the pit-wall race view for two cars.
  - Plan: a design document first (each race weekend, each winter, how the manager is judged), then stages: 3.0 alpha office (hiring, R&D, money, races simulated); 3.1 pit wall (strategy, team orders, pit calls for two cars); 3.2 polish, balance and story. A balance simulation at every stage.


## 2.15.3 target vs car
- engStart(S) in eng93.js: round 0, engOn, no S.mfr -> mfrInit+mfrSync, objFor for every driver with an open target. Runs from newProCareer and migrate (every load). Repro: own engine 99 -> Valerio customer 84, rank 1 -> 3, target P2 -> P5. QA: eng93 18/18.

## 2.16.0 summer break + regs by spread
- break99.js: S.brk {from}. devInSeason wrapper: round H=ceil(n/2) -> story (kick SUMMER BREAK, k garage) + player fatigue 0; round H+1 -> DEV.rate/LEAD.rate/MFR.roundK = 0 for that call (shutdown). Start order S.brkRank0 saved at newProCareer/startNewSeason/migrate round 0. QA break99 12/12.
- regdyn100.js: S.rdyn {from,last,maj,log,next,dec}. Decides in a startNewSeason pre-hook (season s ending) for Y=s+2, so worldEra/rgAnnounceMinor announce it in the same winter as before. Spread = max teamPace - mean. RD {major 9.5, minor 8.5, minGap 3, maxGap 5, majAge 8}. rdAfter parks era.next at season+50 and clears the old timer's regMinor when nothing is decided. rdLine for season preview + story pack. QA regdyn 18/18.
  Sim 6x20 (seeds 7-12): 14 major/16 minor, 19 spread/11 due, spread mean 7.7 (old timer 8.3), p90 9.6 (10.1). First try (major 10, majAge 10): majors 7 in 100 seasons, too rare.
- Rules news: 'brk' and 'rdyn' added (9 rules). rules98 test strips them for old-save copies.
- QA: retired 7 runner entries (e4c, th, career_ui, team_ui, season, junior, weekend) with reasons in qa/all.sh; they test redesigned screens. If wanted, rewrite against current UI. content + press_news + mechanics updated and passing.
- Not done (user worried it makes the AI paranoid): AI reliability priority after mechanical DNFs.
- LESSON: 2.15.3 was merged after related tests only; full QA later caught keys + sts failing (both test bugs, RNG-stream shift from mfrInit in newProCareer). Always full QA before merge.

## 2.16.1 setup in the rain
- set91.js qkInit wrapper: per driver pct {q, r, d (dry), w (wet)}; Q.setupD = dry time, Q.setupW = wet-dry time; makeRace2 sets f.setWx; paceFree wrapper adds setWetM(R.wet)*f.setWx. AI: pq - loss(ideal(W.q) vs ideal(0/1)). r = d, or w for a 'basah' race.
- setNoteHTML is now a bar card (.set-note.sn). QA setwet 8/8. Dry-ideal setup: 96 dry / 70 wet = ~0.16 s/lap on wet laps.
- Answered: SC gap 0.8 s is within real F1 (10 car lengths ~1 s at SC speed); proposed tightening to ~0.4 on the last SC lap, waiting for the user's go.

## 2.16.2 weekend performance
- wkhold49.js: render wrapper used to wkHoldSave() (deep copy + 2x stringify + save) every render. Now wkHoldQueue: cheap fp (step, q, Q.s/res/log, set runs/lock/mine) -> save at once on change, else debounce WKH.wait=700ms; flush on wk-quit, pagehide, hidden.
- mgr7.js drawTrain: width cached per R (tr._w), resize marks dirty; transform/opacity/gap writes only on change. Race frame avg 1.32 -> 0.63 ms.
- Still there: a full re-render costs a full layout (~65 ms at 4x CPU throttle) on quali->strategy and strategy->grid. content-visibility did not help. Next step if it still feels slow: patch only the changed parts instead of innerHTML of #app.
- QA wkperf 5/5.

## 2.16.3 (8 Dec 2026): regulations wording
- `rdSoon(S)` in regdyn100.js: a save whose `S.rdyn.from` is next season. `rdLine` now has a line for it (old timetable until the end of this season, dates below `from + 2` only, first decision at the end of season `from` for `from + 2`).
- The rgPackText wrapper replaces the old "Majors every 5 to 6 seasons" line (`RD_OLD`) instead of putting the new line above it; a new wrapper on `rgHeroHTML` replaces the quiet panel's paragraph the same way.
- QA: qa/regdyn.js 21 checks (switching save, story pack, regulations screen).

## 2.16.4 (8 Dec 2026): pit cards, rating scale
- race39.js racePitSheet: sets left (`qlLeft`) in their own `small.rx-pit-left`; CSS `.rx-pit-tyres .btn` has `grid-template-columns: minmax(0,1fr)` and the small text wraps (it was `nowrap`, so the grid track took the text's width and the content overflowed into the next card).
- garage46.js `rgShow(v)` (staffShow when on): rgPackText leadership list and Reg Report people use the screen scale. Technical staff stays on its own 0-100 scale everywhere (team screen too); it is not a person.
- QA: qa/pitcards.js (5): no overflow at 360 and 412 px, sets line, story pack director = staffShow.

## 2.16.5 (9 Dec 2026): qualifying rows
- style.css `.qv-name b` and `.qv-name em` are `flex: none` (nowrap); only the surname span shrinks with an ellipsis. Before, the code `<b>` shrank and wrapped letter by letter when a badge was on the row.
- QA: qa/pitcards.js adds the badge row check at 360 and 412 px (7 checks).

## 2.16.6 (9 Dec 2026): SC queue
- engine2.js tick2: under SC a car runs at 0.8 x the SC lap time when `gA > 0.85` (was `> 1.5`), clamped to 0.8 s by the gap limit. A gap of 0.8-1.5 s used to stay until the restart (seen after a stop under SC).
- A stop under SC makes a short ripple: each car behind closes in turn (one tick each); it settles well inside a lap.
- QA: qa/scgap.js (6 seeds, one car dropped 1.2 s, measured on track positions once the pit lane is empty and 90 s later).

## 2.16.7 (9 Dec 2026): SC delta
- engine2.js: `startSC` stores `R.scId` and every car's `f.scL` (lap index when called); `scQueued(R, f)` is true once the car crosses the line (`floor(s) > scL`) or entered the pits under this SC (`f.scQ`). The SC catch-up (0.8 x lap time) needs `scQueued`; before that everyone runs the same SC lap time, so gaps hold. `scLeader(R)`.
- race39.js: SC marker `#mc-sc` on the map, 0.012 lap ahead of the leader once he is queued; dock status `SC · KEEP DELTA` while the player is not queued.
- QA: qa/scgap.js 4 checks (no early close-up in the delta phase, SC picks up the leader at the line, queue at 0.8 after 3 laps).

## 2.16.8 (9 Dec 2026): reliability lean, free agents
- relfocus102.js: `S.relLog.t[teamId]` = mechanical DNFs per race (last `REL.n` = 5), recorded in a finishRace wrapper (once per round). `relFlag`: >= 2 and `t.car.rel < relAvg(S)`. Wrappers on `pickPart` and `leadPickPart` raise `DEV.relW` x `REL.boost` (1.6) for that call only (`REL.inside` guards the nested call so it is applied once). `S.relf.from` (new careers now, old saves next season).
- Sim (6 careers x 10 seasons, A/B; the A/B build still applied the boost twice on the in-season path, so the effect is a little smaller now): flagged 5.5-5.9% of team-races; reliability share of packages when flagged 30% -> 50%; overall 18.4% -> 20.3%; mech DNF/race 0.88 both; pace sd 6.47 vs 6.25.
- fax103.js: `FAX.fa` = 2 added to `worldRankCandidate` for a driver with F1 starts who has `noSeat` set (a free agent in the pool). `FAX.exp` (experience for all) = 0: tried at 2 and 3, it kept incumbents (rookies 2.33 -> 1.92) and brought no comeback.
- fax103.js: a marketAI wrapper puts eligible free agents (from `S.retired`, `faKind` 'fa') into the F1 reserves for the call; signed ones stay (exit fields cleared, `S.faSigned` for the winter news, fa74 merges it into `faBack`), the rest go back unchanged. marketAI runs only when the player's market window runs (season end with the player's contract up), so most seasons the winter assembly decides, where free agents already were.
- Sim, comebacks/season over 60 seasons: 0.03 (now) / 0.58 (FA +2) / 1.18 (FA +4); some drivers come back twice (yo-yo, as Kvyat or Magnussen).
- QA: qa/relfocus.js (12), qa/faxmarket.js (9); qa/fa.js unchanged.

## 2.17.0 (9 Dec 2026): the balance chain
Design, measurements, targets and every sweep: BALANCE-CHAIN-DESIGN.md. Tools: tools/balance (baseline.js + baseline_an.py for KPIs, lever.js for paired lever tests, story.js for write-offs and director moves).
- chain104.js (S.chn): know-how per area (kn, 0-1.5; +0.015 x gain, -0.02 a failed package, x0.85 a winter, x0.5 major rules, x0.7 minor areas), gain = size x budget x director (hit/miss) x td x staff^0.9 x principal^1.1 x room^1 x (1 + 0.15 x back) x tunnel (k 1.5) x facilities (0.85 + 0.06 x level) x know-how (1 + 0.5 x (kn - 0.5)) x dice (+/-0.45 weak director to +/-0.2 top) x 1.6 in season; breakthrough 2.5% a package (x2.5 gambling, x0.5-1.5 by director), gain x3; era +0.8 aero/chassis a winter, back to base with major rules; spread pulled to power sd 5.8 (max 10% a winter); driver weight 0.6 on lap time (drvK, abilities, focus).
- people105.js (S.ppl): director's score of an offer: rank weight 0.35 -> 0.20, + 0.30 x (principal - 50)/50, + 0.20 x trajectory; the buy-out hunter is ordered by principal rating + prestige.
- research106.js (S.rsh): split 15% base, up to 40% late, +0.15-0.35 before new rules; lost = behind target and cannot catch the place above on points (left x ppr x 0.6), never in the top three; seen late and with error by a weak principal; write-off at 80%, kept; research x0.22 into the winter bank, and into regPrep before new rules. Replaces leadShelve.
- story107.js: WHY THE ORDER IS WHAT IT IS in the story pack; breakthrough news.
- Measured (16 careers x 15 seasons, before -> after): slow-car WCC 19% -> 6%, car share 52% -> 68%, distinct champions 4.2 -> 3.2, bottom-half to top 3 22% -> 14%, takeovers 0.75 -> 0.56, rookie WDC 17.8 -> 17.4, major rule changes 1.7 -> 3.1 a career (about every 5 years, as F1).
- tpd108.js (S.tpd, phase 2c): every winter after finSeason each principal scores td / staff / fac against the field's top quarter (car worth per unit 7.3 / 2.3 / 0.55, x cost-to-fix 2 / 1 / 1, log-normal error 0.7 at rating 0 to 0.1 at 100; below 0.2 = no weak link). Money: 0.8 x (raw - FIN.cap) x (0.55-1.0 by rating) plus, below the cap and a bad link, up to 10% of the car fund. td plan: 30% (max $6M) kept as director room (leadRoom), offer up to ask x1.4 (lead48 offerFor and buy-out), fireGap 18 -> 10 (the plan applies at the next winter market). The rest to facilities (weakest part first, $10M a part level) and staff ($1M = +0.0025, max 1.2) by squared gap, only where there is room; e4Winter wrapper lands it; FACTORY news for $12M+. Story pack: "Principal's plan" per team.
- Measured 2c (16 careers x 15 seasons, same seeds, off -> on): distinct champions 2.8 -> 3.2, bottom-half to top 3 in 5 seasons 8% -> 9%, slow-car WCC 3% -> 2%, car share 69% -> 67%, rookie WDC 17.5 -> 17.7, takeovers 0.56 -> 0.62. No dynasty from the rich investing. Plans: fac 48%, td 32%, none 15%, staff 4%; right 95% (principal 60+) / 84% (below).
- Note: the re-measured 2.17.0 build (2c off) shows bottom-half to top 3 at 8% (the 14% earlier was an older build of the chain, before the write-off and spread changes). F1-like, but on the low side: a candidate for a later look.
- More upgrades (player: "upgrade setahun tak sebanyak real life"; measured: 1.8 in-season packages a team, 83% of teams out of money before the end, field +0.13 s a season, and the winter mean-keep wiped it): CHN.costK 0.5625 (LEAD.costMul 0.8 -> 0.45 on the chain, winter car too), CHN.rateK 1.444 (LEAD.rate 0.45 -> 0.65), via chnCostMul / chnRate (dev2, fin12, fin64, team35, which also left out the Leadership discount before). Now ~4.3 packages (top 3: 5.8, P4-7: 4.4, P8-10: 2.6), back still money-bound. Swept costMul 0.28 / 0.4 / 0.45 / 0.55 and rate: 0.28 killed money (4% of teams ever short, top teams $47M unspent).
- More packages favoured strong teams (16x15: distinct champions 3.2 -> 2.8, bottom-half to top 3 9% -> 6%), so CHN.catchUp 0.15 -> 0.30 (room 1.4 tried: champions 3.5 but mobility 6%, car share 63%). Final, 16 x 15 same seeds, before -> after: in-season field +0.13 -> +0.30 s, best team +0.30 -> +0.52 s, relative sd 0.09 -> 0.14 s, distinct champions 3.2 -> 3.1, bottom-half to top 3 9% -> 10%, car share 67% -> 65%, slow-car (>0.15 s) WCC 2% -> 7%, rookie 17.7 -> 17.6.
- Lap time era (chain104): S.chn.sec, +0.8 s x 0.85^years-into-era each winter, major -1.8, minor -0.4, clamp -2.5..4; circuitFor wrapper subtracts it from c.base (Pro F1 only, fresh object). TECHNICAL news, story pack line. Same for every car: no gap changes. Car ratings still mean-kept.
- Changelog corrected: the earlier line claimed the +0.8 rating era kept a season's work on screen; it was worth ~0.02 s a lap.
- Board choosing a principal profile (builder / racer) by plan is not built.
- Caught by the full QA: research106 bypassed leadShelve whole, so no principal ever prepared for new rules (regReady, regBonus 0.10). Fixed: the preparation decision runs, only the shelving is gone. Season review pack: compact team lines (no static director / facilities / know-how) to stay under 20K (19.7K with off the grid). qa/rd2 and qa/leadership adapted (know-how restored between draws; shelve check becomes "never shelved" with research on).
- rdp109.js: R&D programme card, display only. Team screen (wraps tgFactory) and paddock dossier Performance tab (paddock42 hook, no help text). research106 now keeps t.dev.rs.h (share % per round). Dark blueprint style (.rdp in style.css), container query for narrow cards. QA: qa/rdp.js (9).
- Research that pays off (player asked what a half-season write-off is worth: measured, nothing). Cause: research was worth about a tenth of the same work on this year's car (0.22 x winter gain vs 1.07 x 1.6 x 2.6 in season) and rode the one winter package's fail roll. Fix in research106: t.dev.rbank, rshPackage after the normal winter package = three no-fail packages (aero / engine / chassis, customer engine share redirected by eng72), RSH.conv 1.7, RSH.costK 0.1 (never into debt, broke team gets at least half), rshEst for the card (estK 0.024 s a unit, x1.55 at the back). dev2: `opt.fm != null`, winter gain for winter packages with a part. Full numbers in BALANCE-CHAIN-DESIGN.md section 12: write-off net +0.08 / +0.09 / +0.14 s next season (P3 / P6 / P9), upgrades still 4.45 a season, champions 3.1 -> 3.6, mobility 10% -> 10%, rookie 17.6 -> 18.1 (noise ~0.5).
- (Built in 2.18.0, see below) idea: an AI principal whose team is out of money could move more work to research.
- Review pack size: the off-the-grid QA failed once at 20,044 characters (the earlier "flaky" fail was most likely the same check, the pack sat right on the 20K line). ST.compact now covers the whole review pack (story107 wrapper), and in it the team lines say "(from P4)" and drop "the work goes to the next car", and tko82 leaves out the long Facility rule (the season pack keeps it; fac90 tests it there). Seed 12: 19,161. Also fixed: season numbers without the S ("the 5 car" -> "the S5 car").
- Engines: in manufacturer careers every team counts as a customer (eng93), so the engine third of the research package goes to aero, chassis or reliability through engAltPart; nothing is lost.
- Reg Report vs car pace (player: at round 0 the regs ranking and the car-pace ranking differ). Measured over 13 rule changes: 7.3 of 10 teams placed differently. Two causes: rgBuild ranked on rgPow (4 parts with reliability) while every other screen uses car pace; and the report (and S.rgStart, the outlook baseline) was taken inside devWinter, before eng93's mfrWinter (engines up to ~7 points) and chain104's chnWinter (spread pull, era on aero/chassis). Fix in garage46: rgPace everywhere (report, outlook delta and spark start; leadership concept term over 3 parts), RG_CTX kept from rgFinish and rgSettle(S) called from career.js right after devWinter rebuilds the last report and rgStart. Winter step pk is now against the field (pkRaw - mean), the common move kept as rp.fd and shown in the story pack line; before, 83-90% of teams read "winter development held the car back" after a change. After: 0 of 10 teams differ (17 changes), pk mean 0, held back 34-40% / added 32-33%. qa/garage: sum check includes fd, pk mean ~0, round-0 order = car pace.
- qa/keys.js: the read mini game failed every run on a new (faster) container, also on the previous commit that had passed. The test budgeted 15 s as 25 loop passes of a nominal 600 ms, but a pass takes ~250 ms plus overhead, while the games run on real timers (read waits up to ~1.7 s a round). Budget now real time (Date.now). Test fix only, no game change.
- QA: qa/chain.js (32).

## 2.18.0 (10 Dec 2026): pre-season testing, broke teams' work to research
- tst110.js (S.tst, flag {v, from}: new careers at once, old saves next season): after the winter, at round 0, three days at the first circuit (130 laps a day). Failures are Poisson: 0.32 x max(0.2, (100 - rel)/25) + teeth (0.25 a major rule change, half for minor); each costs 20-60 laps; 2+ failures count into S.relLog (the reliability lean). Laps against the field give a setup head start k (-1..+1): setEng + 4 x k fading to 0 by round 3 (x1.5 after major rules), setAcc a little. Timesheet: real car and driver pace + fuel plan by principal ambition (bold / mid / calm) + track evolution + noise, so P1 in testing is often sandbagging. No rnd used (hash setU), so saves reload the same. TEST news, timesheet modal from the news, "## PRE-SEASON TESTING" in the round-0 story pack (never the review pack).
- Probe (6 careers x 8 seasons): laps 355 normal / 322 minor / 315 major; failures 0.93 / 1.72 / 1.96; teams with rel < 65 fail 1.8 times, > 80 0.73. Timesheet vs real pace rank correlation 0.71; testing P1 = fastest car 18 of 48.
- Broke teams (dev2): when in-season development stops for lack of money, the progress above 3.4 used to be cut and lost. rshBroke moves it into research (x 0.5-1.0 by the principal's rating), paid at the research costK on the winter package (still never into debt). Probe (8 careers x 6 seasons): broke at some point top 3 41% / mid 51% / back 83%; points saved 0.0 / 0.4 / 1.5 a season (max 5.9), about +0.09 s for the back on average, up to ~0.35 s.
- KPIs, 16 careers x 15 seasons, seeds 1-16 (before testing -> testing -> testing + broke): slow-car WCC (>0.15 s) 5% -> 10% -> 6%, champions 3.6 -> 3.7 -> 3.4, car share 64% -> 62% -> 62%, bottom-half to top 3 10% -> 14% -> 15%, takeovers 0.44 -> 0.81 -> 0.44, rookie 18.1 -> 18.1 -> 17.9. Any race-changing rule reshuffles every season after (butterfly), so single-sample moves of a few % are noise; see the second sample below.
- QA: qa/tst.js (13), qa/chain.js (33, with the broke check).
- Second sample, seeds 17-32, testing off -> on (same build): slow-car WCC 5% -> 6%, champions 3.5 -> 3.1, car share 61% -> 63%, bottom-half to top 3 11% -> 14%, takeovers 0.62 -> 0.81, rookie 17.7 -> 17.2. The slow-car jump in sample 1 (5 -> 10%) did not repeat and champions moved the other way, so both are noise; no tuning. Consistent in both samples: bottom-half to top 3 +3-4 points (testing gives a struggling team with a good car a head start) and takeovers up a little (watch).
- Team targets (career.js): setTargets ran inside devWinter, before eng93 mfrWinter and chain104 chnWinter (same order bug as the Reg Report). Now called again after rgSettle (F1 pro). Probe 6 careers x 8 winters: 65% of winters had a team whose target changed, 20% of targets moved one place, 4% two or more. KPI seeds 1-16 (brkkpi -> tgkpi): slow-car WCC 6% -> 5%, champions 3.4 -> 3.6, car share 62% -> 62%, bottom-half to top 3 15% -> 14%, rookie 17.9 -> 18.1, takeovers 0.44 -> 0.25 (below the 0.4 guard; 7 vs 4 takeovers in 16 careers, sd about 0.17, and earlier samples ran 0.44-0.81: watch).
- Research split (research106 rshSplit): weights as leadPickPart, phil x (3 + gap to the best car in the part), ^1.4, x exp(sTD x gauss) (director judgement); floor RSH.floor 0.2 a part; customer (engCustomer, all teams under eng93) aero and chassis only (before: the engine third went to aero / chassis / rel through engAltPart). RSH.even restores equal parts. t.dev.rs.sp keeps the split. rdp109 card: "Where the S(n) research goes" from rshSplit(..., plan) with no noise (no random numbers on screen). Probe 8 careers x 8 seasons (640 packages), even -> split, car points: P1-3 3.38 -> 3.21, P4-7 5.95 -> 6.12, P8-10 8.21 -> 8.52; small, because devPackage's room term already favours parts that are far behind. qa/chain 35.
- Testing timesheet redesigned after the player found it dull ("boring sampai ngantuk"): dark pit-wall modal, fastest-lap hero with badge, team badges, gap bars, stops beside the plan, two-line rows. Class names: tst-p3 not top (a global .top rule broke the rows), flex on an inner div not the td.
- (Built in 2.18.1, see below) found from the player's S14 save (Galli, 4 mechanical DNFs in a row): the PU planner (pu81 PUS) prices failure with a flat 3% mid-life chance and 90 s for every team, so a below-average reliability team with a front-runner stretches units past 100% wear. Idea: use the team's real rate ((100 - rel) x mechK x laps x heat) and the driver's points at stake. Two of the four were fresh units (pure luck).

## 2.18.1 (10 Dec 2026): PU planner prices real risk (pu81.js)
- pusRisk(S, d): k = (100 - rel) x P2.mechK x PUS.heat 1.2 (heat95 on), a race's failure chance = min(0.9, k x laps) x (puFailAt(w) - puFailAt(fresh)); DNF cost PUS.dnfCost 90 s x stake, stake = clamp(0.5 + points a race / 8, 0.5, 2.5) (this season's rate from round 4, PUS.ppr by pace rank before). Pace loss and pusPenCost unchanged (seconds).
- The rollout also plays the season with stricter wear caps (PUS.caps 0 = old 1.15 stretch, 1.0, 0.9) via pusBase(..., cap): the old rule fitted a new unit only past 115%, so once a unit failed every plan it saw stretched one. The best (option, cap) total wins.
- Galli at S14 R15 / R16 (units 112%, 94%, one failed, 8 races left): old pick the 112% / 94% unit, now a fresh unit (plan total 73 s vs 137 s with a later penalty at an easy-passing track). Juan Rojas (rel 91) unchanged.
- Probe 6 careers x 6 seasons, same seeds, risk off -> on: mechanical DNF a car a season 0.88 -> 0.76, races on a unit at 100%+ wear 0.9% -> 0.1%, PU grid penalties a car a season 0.40 -> 0.53 (top three cars 29 -> 26). PUS.risk false restores the old pricing. qa/pusmart 12.
- Story pack (season pack only, not the review pack, which is 18.9K for seed 12): t.dev.rsp {s: car season, sp, got, brk} from rshPackage; stTeam adds "research into this car +x pace (aero a%, chassis c%)" and "out of money: unpaid work moved to the S(n+1) car"; tkoPackText adds "Power unit rule" (pu81) and "Research rule" (research106). qa/pusmart checks both rules.
- Review pack full length (player: "tak masuk neraka kalau lebih 20K"; they feed it to an AI to write the story). ST.reviewCompact false (true restores the short lines); QA caps (awards, og) 20K -> 40K as a fence. Seed 12: 18,949 -> 22,613 characters with the rules.
- KPI seeds 1-16, 2.18.0 (spkpi) -> 2.18.1 PU planner (pukpi): slow-car WCC 5% -> 8%, champions 3.1 -> 3.5, car share 62% -> 63%, bottom-half to top 3 8% -> 10%, takeovers 0.56 -> 0.50, rookie 17.6 -> 18.0. All inside the sample noise seen before (slow-car WCC has read 5-10% on unchanged builds).

## 2.19.0 (10 Dec 2026): principal types, boards hire by need (tps111.js)
- `tpsStyle(p)`: builder / racer / bal from `hashS('tpsty|'+name)` (35/35/30), stored in `p.sty`. Not the `amb` target style.
- `tpsR(t, 'b'|'r', g)`: leadTPRating +-TPS.k (10). Builder side: leadOdds tpR, regAlert (lead48, research106), winterErr, budget share, people105 pull/buy-out order, research tr, tpdTPR, mkt12 planMiss. Racer side: leadCall (stopRight), stopFalse, dev2 timing (devThresholdLead, timeSd), aipit aipQ, leadEye, leadPayMul, leadFbPay, leadFit, market22 cap, mkt12 mktScore, spxTP. Chain gain uses raw skill.
- `tpsNeed(S,t,N)`: racer if pace rank <= 3 and regYear-N > 1; builder if rules within 1 year, rank >= 6, TD rating < 45, or fac lvl < mean-1.
- leadFill prefs + `tpsFit` (+8 fit, -4 opposite, 0 all-rounder). Renewal `rnd() < keepTP * tpsKeep` (0.6 mismatch); same rnd count as before.
- Gate `S.tps = {v, from}`; migrate always from season+1; `tpsYear(S)` treats end-of-season as next season, so the winter uses it.
- KPI 16x15 off/on (same build): slow-car WCC 8->11% (noise band), champions 3.5->3.8, car share 63->61, mobility 10->12, takeovers 0.50->0.69, rookie 18.0->17.8.
- User save S14R17 replay: S14 off, S15 winter on; regYear 16 so every board wanted a builder; Fairbourne hired Stefan Gruber (builder).
- QA: qa/tps.js (10).
- Fix: qual92 row.at shows the last run's minute when the car is sent out again (found by qa/qual92 after the dice order changed).

## 2.19.1 (10 Dec 2026): staff news fixes
- lead48 TP fill: 'tpre' only when old === p (was a.c.from === a.t.id, which caught ex-drivers of the team: Kenta Arakawa, S15R0 save). A newcomer whose from is the same team gets f = -1.
- "an all-rounder" in tpsNewsLine and the story pack.
- Checked on the S15R0 save: tps on from 15, types and chips shown, testing ran, research on from 15 (first package into the S16 car, so no rsp yet), no page errors.
- Home strip for testing (tstStripHTML, hUtama wrapper in tst110.js): round 0 only; player missed testing in S15 because it was only a news item. qa/tst checks it.

## 2.19.2 (10 Dec 2026): car pace ladder slider (car63.js tgPower)
- Slides: pace (with trend arrows) + aero / engine / chassis / rel, CSS scroll-snap; tabs A['cp-go'] scroll the track; a capture scroll listener lights the tab. qa/cpslide.js (5).

## 2.20.0 (10 Dec 2026): forecast on offers (fcst112.js), incidents in the story pack
- fcstRun: after the last race (F1 Pro), FCS.n=30 copies of S run startNewSeason with seeds from hashS('fcst|season|i'); global S swapped and restored, _s and RG_CTX restored; cached in S.fcst. ~0.7 s once.
- fcstTeam: 10-90% range, mode, top-3 share; chip 'Next season' in rgOutlookHTML (garage46), note says how it was made.
- Calibration 8 careers x 10 seasons (800): in range 88%, width 3.6, err mode 1.34 vs err now 2.03; reg winters in 86%, err 1.99 vs 2.02. Real winter identical with/without forecast (checked).
- qlNote: traffic per run with seconds, mistakes (lap ruined). storyRecord: rec.hu held-up pairs (3+ failed attempts). spIncidents: per-driver lines, player first or "clean weekend".
- QA: qa/fcst.js (7), qa/incid.js (4).

## 2.20.1 (10 Dec 2026): forecast under new rules
- fcstRun records S.fcst.reg (kind) when most copies brought in new rules (c.regLast.season === c.season); FCS.v 2 so old caches rebuild.
- fcstChip: with reg, sub 'New rules: anywhere in this range' + top-3 share, no mode (reg mode err 1.99 vs now 2.02, mid 1.86; n=90).
- fcstRegWhy: TD/TP ratings (regRatings), prepared, money vs average; appended to the outlook note in garage46.
- QA: qa/fcst.js case 8 (forced major next season).

## 2.21.0 (10 Dec 2026): young talent (yt113.js)
- S.yt {v,from,s,d}: finishRace wrapper ytRace scores each F1 driver per race: car (exp = teamRank*1.4+1.7, clamp((exp-pos)/6,-1,1.5), mech DNF skipped, other DNF -0.6) and team-mate h2h (+1/-1, both finished). ytScore = 0.5*car + 0.5*h2h (n>=8).
- world21 drvGrow: ytCeiling first (age<=25 and < pk): up [0.5:+3, 0.3:+2, 0.15:+1], down [-0.7:-2, -0.45:-1]; floor = current rating; results never lift above 96 (YT.upTo) nor more than +6 in a career (YT.life). News "X turns heads" for +2/+3. Growth mult = top-3 1.1 x ytGrowMul (1+0.2*score, 0.92-1.08).
- newJunior wrapper: hashS(name|ytgen|age) < 0.005 -> pot 97-99 (j.ytGen). No game dice used anywhere.
- Note: Pro juniors come from patch31 (4% 91-97, 18% 85-91, else 66-85), not drv10's 72-94.
- Sim 9 careers x 20 seasons, ON vs OFF (scratch ytsim.js): runs 1-4 rejected:
  - run 1 (no caps, top-3 bonus replaced): distinct champs 7.0->6.3, one career 13 titles; cause Leo Castellani (data.js prodigy pot 96) taking +3 -> 99. 
  - run 3 (upTo 96): drops > rises, grid shrank, 92+ 1.8->1.3. run 4 (fewer drops, +-8%): parity up but 92+ 1.8->1.2 (top-3 bonus was what made stars).
  - final (top-3 bonus kept): grid mean 86.06 vs 85.95, 92+ late 2.13 vs 1.80, distinct champs 7.7 vs 7.1, most titles 6.6 vs 8.1, Castellani 43 vs 58 titles, car 6-10 best P8.0 vs 8.2, ceiling up 0.82 / down 0.51 per season.
- QA: qa/yt.js (7).

## 2.21.1 (10 Dec 2026): AI single-run rule in qualifying
- qlAiPlan: 'mid' also needs Q.base[lastSafe].t - Q.base[di].t >= QL.midGap (0.6 s). Mid run cost ~0.19 s (evo E*(1-0.6) vs 0.036 at 0.92, plus no best-of-two).
- Measured on the S15R19 save, 400 weekends: top-5-expected out before Q3 9.6% (old) / 4.8% (no mid at all) / 6.2% (gap 0.45) / 5.3% (gap 0.6). Fontaine post-break: R13 and R18 out in Q2 on a mid run, R12 traffic (0.56 s) on the final run.
- Possible later: the first of two runs carries 0.315 s of evolution, so it rarely matters; a traffic-hit final run leaves no banker (real teams' banker laps are closer).
- QA: qa/qmid.js (2).

## 2.22.0 (11 Dec 2026): staff ratings answer to results (stf114.js), Manager 3.0-a part 1
- STF {k 1.2, max 5, regK 0.7, tpDev 0.5, potCap 96}: S.stf {v,from,prev,snap}. Snapshot before winter, leadAgeP wrapper nudges after the age step: td = start-end pace rank + 0.7*(prevEnd-start) in a regs season; tp = (avg pace rank - WCC) + 0.5*dev. d = clamp(1.2*score, +-5) internal (+-2.5 on screen); rating over pot lifts pot (max 96). p.stfLog.
- Reputation: titles*10 + min(wins,60)*0.5 + seasons*1.5, x0.12 capped 12, added to leadFill prefs; fades x0.85 a winter.
- stfRookie for ex-drivers joining from now on (exTPJoin wrapper): base 28 + feedback/consistency/seasons, 20-50 internal (Hakim profile ~70 shown). Existing ex-driver TPs kept as legends.
- Sim 9 careers x 20 seasons ON vs OFF (scratch stfsim.js): TD mean late 83.3 vs 83.0, TP mean late 80.9 vs 87.2 (OFF inflated by ex-drivers at 90), tdCorr -0.39 vs -0.29, tpCorr -0.29 vs -0.21, ex-driver TPs late 4.9 rated 79 vs 6.1 rated 90, driver grid mean 87.0 vs 87.1, distinct champs 7.4 vs 7.3, most titles 6.8 vs 7.7.
- QA: qa/stf.js (7).

## 2.23.0 (11 Dec 2026): defending costs time (def115.js)
- DEF {gap 1.0, pace 0.45, wear 0.08, mate 0.5, lap 2}; S.def115 {from}. engine2: R.def flag in makeRace2; tick2 calls defCost(R, trk) after pace, before movement; wear line x f.defW.
- defCost: for each car with gB < 1 s: k = (1 - gB) x threat (clamp(0.5 + (pF - behind.pA)/0.4, 0, 1)) x track (clamp((1.15 - ot)/0.6, 0.3, 1.1)) x 0.5 for team-mates; pA += 0.45 k; defW = 1 + 0.08 k/1.1. Off under SC, lap 1, held cars.
- Sim 12 seasons same dice (scratch defsim.js / defprobe.js): OFF / 0.25 / 0.45 / 0.6: passes 44.8 / 46.7 / 48.7 / 49.4, contacts 2.30 / 2.44 / 2.59 / 3.02, pole wins .51 / .55 / .50 / .47. Loss per car per race 0.56 s (0.25) / 1.05 s (0.45, worst 2.25, winner 0.32). 0.6 rejected for contacts (+31%).
- QA: qa/def.js (6).

## 2.23.1 (11 Dec 2026): defending track factor steeper
- defTrack = clamp((1.0 - ot)/0.45, 0.1, 1.1) (was (1.15 - ot)/0.6, 0.3-1.1). Loss per car per race (4 seasons, scratch deftrk.js): Monte Albrecht (ot .95) 0.48 -> 0.15 s, ot .88 tracks 0.66 -> 0.33, ot .72 0.88 -> 0.73, ot .58 and .40 unchanged (~1.1).
- Not changed (noted): clean passes at Monte Albrecht are still ~15-25 a race, more than a real Monaco.
- Train relief: DEF.train 0.5: a defender whose attacker is itself under threat (th[i+1] > 0) pays half. Sim 6 seasons (scratch train.js, lap samples, trains = 3+ cars each < 1 s): trains per sample OFF 1.63 / train 1 1.60 / 0.5 1.58 / 0.25 1.63; longest 3.85 / 3.82 / 3.87 / 3.95. No snowball either way; 0.5 kept for the logic.
- Intent (defIntent): threat x 1 if behind car atk > 0, craft.ph 'attack', or (no craft) push 2 / energyMode 2; x DEF.follow 0.35 if following (craft 'charge' or normal modes); 0 for a team-mate under a hold order (R.toHold[team]). Sim 6 seasons: loss per car 1.05 -> 0.65 s (open 0.8, street 0.2, winner 0.21); passes 46.9 vs 44.9 off, contacts 2.52 vs 2.14, trains 1.61 vs 1.63, longest 3.97 vs 3.85.
- QA: qa/def.js (8).

## 2.24.0 (11 Dec 2026): Manager 3.0-a step 2, the switch (mgr116.js)
- No player car: S.pi = -1; the retired driver is S.bench and a ghost in S.drivers[-1] (array property: not in forEach/length/JSON; rebuilt by mgrGhost on migrate, races, season calls). S.sit {mgr:1} so player-only systems stand aside; S.rd null; ghost fb 70.
- finishRace (career.js): P falls back to a ghost result when no car isP and S.pi < 0.
- mgrEnter (retire screen button 'mgr-enter', season over, F1): careerRetire + HoF, careerStandIn replacement (con ends this season), worldArchive with x.tp = -1 (no AI ex-TP), S.mgr {stage gap, since N+1, joinAt N+2, record}, playerRetired false, contract 99.
- Wrappers: applyAnnualChange / careerRetirementDue off in mgr; endSeason runs the world's chain with S.sit null, drops the ghost hist row, records S.mgr.hist, endDone guard; startNewSeason keeps the ghost; leadMarket pre: join pool at joinAt (mgrMakePerson: stfRookie, rep, exBond +3/season +5/title max 20, me:1), idle 0; post: restore if the pool trim dropped him (age retire = done), offer when a new team holds him (m.offer), back to pool when released.
- mgrAccept / mgrDecline (decline: release, best free pool TP hired instead). vMgr replaces hub/season/retire screens while mgrOn.
- Sim (scratch mgr1.js, champion profile age 38, 15 seasons, 9 titles, 60 wins): first offer after 1-9 winters in the pool (seeds 3-7: S7, S5, S8, S12, S4), mostly the home team (bond 20); rating 71-79; seed 7: KAZ S4-S8, released, KAZ again S10, decline after 50.
- Open for 3.0-b: rep fades x0.85 a winter while waiting (long waits); the player cannot choose re-signing; one offer at a time (leadFill matching).
- QA: qa/mgr.js (11).
- Rep fade only when hired (stf114 leadAgeP wrapper: p.status !== 'free'), for everyone. Champion-profile sim 8 seeds: winters in pool before the first offer 3,0,4,2,0,5,1,1 (avg 2.0; was ~4.6 with fade); offers now also from VOL / FAI (not only the bond team).
- Fresh Manager mode (mgr116.js MGRBG eng/drv/biz): mgrNewCareer = newProCareer + mgrFresh (ghost, stage pool, mgrFreshPerson: stfRookie with bg fb/cons/ns, +4 internal for eng, rep raw 12/40/12, amb 0/2/1), S.mgr.open = 2 weakest teamPower; mgrTakeOpen releases the team's TP to the pool and hires the player; mgrWaitOpen. Menu button 'mgr-new', screen 'mgrnew'. Sim 3 seeds each: start eng 69 / drv 66 / biz 62 on screen, opens RID + KAZ, 72-75 after 4 seasons; waiting with low reputation: no offer in 4 winters. Background edges deferred to 3.0-b.

## 2.25.0 (11 Dec 2026): Manager 3.0-b1, the office, technical side (off117.js)
- offTeam(S) = the player's team (stage tp, no pending offer). S.mgr.off {part, rs, inv, td, log, n, over}.
- leadPickPart wrapper: player part (or 'td' = advice) replaces the principal's own pick; leadOverrule when against the director (advice === best -> tdp.over++). Engine skipped for customers.
- rshShare wrapper: research target now RSH.base / bal 0.35 / next 0.6 / all 1.0, moved by RSH.step, write-off at RSH.wo.
- tpdDiag wrapper: dx.k = the player's link, seen dominant, dx.right against the truth. offRead: the read shown with the rating's error, fixed per season (hgauss).
- leadMarket wrapper (outermost): TD replace = fee 0.5 x pay x years left, con.end N-1, fired N (no re-offer); personal call = exBond[t] += 60 for the market, removed after; log; td cleared.
- mgrFresh builds the first staff pool (8 TD, 6 TP) so candidates exist in season 1.
- Sim (scratch offsim.js, weakest team, 4 seasons, 6 seeds, avg WCC / last): auto 7.79 / 6.50, td 7.95 / 8.00, aero 8.86 / 9.17 (84% overrules), rs now 9.29 / 9.00, rs next 7.95 / 8.00, inv staff / fac = auto (no money over the cap at the back).
- To do in the UI pass: say when there is no money to invest; a full office screen.
- QA: qa/off.js (6).

## 2.26.0 (11 Dec 2026): Manager 3.0-b2, the office, drivers (drv118.js)
- drvTeam = offTeam. State S.mgr.off.drv {s, deal{uid:{k,t,y,pay}}, out{uid:{fee}}, ans, lvl}, reset each season; log in S.mgr.off.dlog.
- Answer (drvAnswer, deterministic hgauss uid|team|season): appeal = (11-pos)*6 + prestige*2.5 + pay app (0/12/22) + min(12, 0.3*rep) + 10 if renewing + 8*hgauss; demand = max((ovr-72)*3.2 (+6 young high pot), 0.6*appeal of his own F1 team). pos = constructors by points (by teamPower before any points). Age >= 35: one year only.
- Pay = payFor(ovr, 0.75) * leadPayMul * 1/1.3/1.6. Board: next-season driver pay <= leadDriverBudget * 1.1. Seats: contracts running on + deals - releases <= 2.
- worldNewSeason wrapper: releases (fee 0.5 x pay x years after this one, con.end = season, _drvOut), renewals (con extended), signings (_drvSign). leadPickAffordable wrapper: the player's team takes its signing first; other teams skip signed men; the team skips men it released. After: negotiated contracts set, news, marks removed.
- Sim (scratch drvsim.js, weakest team from fresh eng, 4 seasons, 6 seeds, WCC / team driver ovr): auto 7.85 / 80.1, renew all 8.41 / 77.5, best (sign best who agrees, replace weaker) 7.42 / 82.7, young 8.05 / 80.2. 'best' with drv background 7.80, biz 8.50 (noise; yes rate ~10% of asks for top drivers).
- Not yet: academy picks, buying out a driver under contract, drivers asking the player first, money beyond the driver budget (3.0-b3).
- QA: qa/drv.js (7).
- Fix: off117 named its helper offTeam, which overwrote con14's offTeam(o) (the offer card's team) and broke the reserve-year, Garage Watch and monkey runs. Renamed offMyTeam; the duplicate-function check in qa/all.sh caught it.

## 2.27.0 (11 Dec 2026): Manager 3.0-b3, board and money (brd119.js)
- Order matters: the winter market (leadMarket) runs BEFORE devWinter. The board verdict lives in a leadMarket wrapper (outermost after drv118): patience move, sack at 0 (me._fire -> the usual fire path, released to the pool, mgrAfterMarket sets stage 'pool'), contract end kept at pat >= 35 (len 2, 3 at >= 70) else _fire (fee 0). devWinter wrapper sets the player team's dev.target = 99 during the call so the AI sack dice (DEV.sackGap/sack) never reach him, then deletes any _fire.
- S.mgr.pat (start 60, biz 70; reset on mgrAccept / mgrTakeOpen), S.mgr.patLog [{s, rank, tg, mv, pat}], S.mgr.bd {s, adj, hist}. brdMove(rank, tg, cash): +8/place (max 16), -8/place (min -40), -8 if cash < -10.
- brdAsk(S, adj) at round 0 once a season: -1 = harder (+6M, biz +9M), +1 = easier (-4M, patience -8).
- Background edges (brdBg: m.bg, ex-driver path = 'drv'): eng offRead and tpdDiag sig x0.6; drv drvAppeal +6; biz spxDeal x1.12 on the player's team.
- Sim (scratch brdsim.js, open[sd%2], 8 seasons, 6 seeds): out per team-season eng 2/44, biz 3/44, drv 5/35, eng always harder 7/34. AI sack rate 2.5-4.2% per team-season. drvsim 'best': drv bg yes 22/160 asks (14%), team driver ovr 83.4, WCC 7.71; eng 24/254 (9%), 82.1, 8.25.
- Not yet: owner money beyond the fund, sponsor talks by the player, events between races.
- QA: qa/brd.js (7).

## 2.28.0 (11 Dec 2026): Manager 3.0-c1, pit wall (pw120.js)
- pwStart: makeRace2 + qualiGrid2 + engineerLap for all; R.pw {team, to, log, seen, sc, wet, ord}; toRaceInit then R.toSt[team] = {mode:'free'} (no AI orders for the player's team).
- pwSet = setRaceMode (bot); pwBox: pitReq + plan [] + why 'wall' (the engine pits any car with pitReq at entry; no pitOk for non-player cars); pwStay: pitReq null + noPitUntil lap+2.
- pwOrder: hold = R.toHold[team]; free = delete; swap = toDoSwap(S, R, behind, ahead, 'team') if adjacent, same lap, within 2 s; pwObeys refuses when the car ahead is age >= 30, ovr >= the other, ahead in the standings.
- pwRun(R, maxLaps): tick2 until sc (start), rain/dry (R.wet crosses 0.2), tyre (health < 0.22 once per stint, no pitReq), dnf, mates (adjacent, same lap, < 1.0 s, lap >= 3, once per 5 laps), end. About 3.3 calls a race.
- pwFinish: as runRace2 tail + sitRace's finishRace; S.mgr.pw {races, calls}.
- Screen 'pw' (vPw) in memory (UI.pwR); hub button pw-go replaces Next race (mgr-race kept as the engineers' race).
- Sim (scratch pwsim.js, 6 seeds, one season): back teams auto 9.5 pts, wall-no-calls 7.5, heuristic 14.8, always push 5.2. Midfield (power 5th/6th) auto 172, heuristic 140, heuristic without orders 134, orders only 192.
- Next (3.0-c2): qualifying run timing, practice programme per car; UI pass for race graphics.
- QA: qa/pw.js (7).

## 2.29.0 (11 Dec 2026): Manager 3.0-c2, weekend plan (wk121.js)
- S.mgr.wk {s, r, prog{uid: quali|race}, ql{uid: {runs: two|mid|late|auto, tow}}}; reset when the round changes (wkState).
- qkInit wrapper (outer to set91): Q.base[d.id].t += WK.prog[p].q, Q.setupD[d.id] += WK.prog[p].r (quali -0.036/+0.018, race +0.024/-0.030).
- qlAiPlan wrapper: the player's runs (two -> 2, mid -> 'mid' in Q1/Q2 else 2, late -> 1) and tow for his cars; Q.wkLog.
- Applies to both the pit wall race (pwStart -> qualiGrid2) and the engineers' race (mgrRace).
- Paired sim (scratch wkpair.js, mid team, 3 seasons x 22 x 2 reps): grid auto 11.33, quali 10.93, race 11.58, mid 11.62, late 12.88, two 11.26; pts/car/race 2.58-2.84 (noise ~0.1).
- QA: qa/wk.js (4).

## 2.30.0 (11 Dec 2026): Manager 3.0-d1, the principal's story (st122.js)
- spPlayer wrapper -> spManager in manager mode; storyPackText: '## MY DRIVER' -> '## ME, THE TEAM PRINCIPAL', drops 'Your mastery here' and 'Power units: not recorded for you' lines.
- mgrSeasonRec wrapper: w, pd (team), wdc/wdcN (champion drove for the team).
- stpLegacy: seasons as TP, teams, wcc, wdc, wins, pods, best, lift (best climb at one team); score = 100 wcc + 40 wdc + 3 wins + pods + 2 seasons + 8 lift.
- Hall: localStorage 'gtg-hall-tp-v1' (top 50 by score), upserted at every manager endSeason; careerHallHTML appends a Principals card.
- pwFinish wrapper: S.mgr.pwLog [{s, r, t}] (last 40), one line of calls a race.
- leadMarket wrapper (outermost): REVIEW news each winter (place vs target, wins, patience).
- Found: the drv background has amb 2, so the board target is car rank - 2 (a third-best car gets P1): patience -16 a year while finishing P3. Same rule as AI principals; flagged to the player, not changed.
- QA: qa/stp.js (6).

## 2.31.0 (11 Dec 2026): the board sets the player's target (brd119.js)
- `brdTarget(S,t)` = powerRank − 1 (prestige ≥ 8) / + 1 (prestige ≤ 3), clamp 1–10. A setTargets wrapper applies it to the player's team only; tp.amb is ignored there. AI teams still use rank − amb (changing them needs its own sim).
- A brdAsk deal (`S.mgr.bd`) is re-applied if setTargets runs again in the same season, but not in the winter market (S.season is still the old year then, so the check is `S.round < seasonRounds(S)`).
- mgrAccept / mgrTakeOpen set the board target straight away at round 0.
- Sims (6 seeds × 8 seasons), player out (sacked + not kept): eng 0/48 (was 2/44), biz 1/48 (3/44), drv 3/43 (5/35), eng always asking harder 3/42 (7/34).
- QA: qa/brd.js 8 checks (new: target from rank and prestige whatever the ambition).

## 2.32.0 (11 Dec 2026): manager UI pass (ui123.js)
- vMgr wrapper splits the finished hub HTML into tabs (UI.mgrTab: home/office/drivers/race/board) by each card's h3 text (uiMgrTabOf). The header card shows on Home only; the status strip, tab bar and race buttons on every tab. New cards land on Home unless uiMgrTabOf learns their title.
- uiNoMoney: note under the winter-money row when t.fin.fund <= FIN.cap (tpdWinter only has money above the cap, apart from the board's divert).
- vPw wrapper adds uiPwOrder (lap bar, top 10 + own cars, tyre ring, gap to leader summed from gA).
- vMenu wrapper rewrites the career block for manager saves (pi < 0). news7 race report: `uiMgrRaceLine` replaces the stand-in/driver line in manager careers.
- qa/wk.js and qa/stp.js now pick their tab before reading the hub. QA: qa/mui.js (8).

## 2.33.0 (11 Dec 2026): tight tracks are hard to pass on (engine2.js)
- attemptPass gets `- P2.otHi * otHard(c)`; otHard = clamp(ot - 0.6, 0, 0.35)/0.35 (0 at ot 0.6 or less, 0.34 at 0.72, 0.8 at 0.88, 1 at 0.95). P2.otHi = 1.0.
- Why: a car stuck behind attempts at every zone crossing, so even a low chance per attempt summed to ~22 clean passes at Monte Albrecht (open tracks ~49).
- Sims (scratch otsim.js, 12 seasons) clean passes per race: Monte 21.8 -> 11.1, Duinveld 27.2 -> 18.0, Senja 21.9 -> 13.3, ot 0.72 tracks down ~15%, ot <= 0.6 tracks 48.9 -> 49.5. Failed attempts go up (133 -> 170 at Monte) but contacts (6.4 -> 6.3) and DNFs (2.1 -> 1.9) do not. Pole wins at Monte 63% -> 75% (8 seasons).
- Tried and dropped: harder dirty air at tight tracks (otDirty): passes fell less and pole wins moved the wrong way.
- Not done: board target rule for AI teams. Their target keeps the principal's ambition on purpose: it drives AI dev gambles, research, mid-season moves and sackings, and the AI sack rate (2.5-4%/team-season) is fine.
- QA: qa/ot.js (2).

## Built in 3.8.0 (27 Dec 2026): one face, one driver (src/fce225.js, qa/fce.js)
- 42 new faces, `driver_111` to `driver_176` (sheet number, then place 1 to 6), 102 in all. `FCE_N` = faces by nation, `FCE_R` adds them to the region lists `P3_DF`, `FCE_NEAR` = neighbour regions.
- `fceAct(S)` = everybody on a grid now (F1, F2, F3 and reserves, through `worldView`), cached per season, round and line-up. `p3FaceNo` is wrapped for drivers: a face held by an active driver is never handed out; it is free again when he is gone. `fceFix` parts the twins of older saves once per line-up: the player, `P3_SEED` names, your own cars, then grid order keep theirs. Doubles only if every tier is full, and then with F2 or F3.
- `p3Fc(d)` small round face, `p3Fb(d)` big head and shoulders, both in the colour of his team. Rule: in the car a helmet (race, pit, practice, qualifying, hot lap), out of the car a face. The team principal who used to drive keeps his helmet on the You pages, because an old save never asked for his face.

## Built in 3.7.0 (27 Dec 2026): mini games from the cockpit, and duels that are real
- `src/ckp223.js` (CKP): draws and judges 13 games on one canvas in its own shadow root; no game dice, no knowledge of the race. `CKP.play(o, cb)`. Pictures in `src/assets/ck/*.webp`, put into index.html by build.sh as `CKART`.
- `src/ckg224.js`: gives CKP the real race and replaces the older game functions while `ckOn()` (driver career, `S.settings.ckp !== false`, browser can draw it). Same callbacks and marks, so quali, pit, solo, restart and wet effects are unchanged.
- Race rule (`DUEL` in ui5.js): offered only when `passChance` >= 0.45 (attack, gap <= 0.65 s) or >= 0.35 (defence, gap <= 0.55 s), 3 laps apart, 3 + 3 per race. The result is the race: `duelPass` swaps the places as the engine does; `duelHold` blocks the return for 0.6 lap. It holds for the older mini games too (mark 0.6 or more wins).
- `attemptPass` in engine2.js is split into `passChance` (no dice), the rolls and `passLog`; dice order unchanged.
- Start: `ckPlaces` puts the player on the place the picture showed.
- QA: `qa/ckpit.js` (rule, play). Tests that drive the older mini games switch `ckp` off.
- Manager race fixes in 3.7.0 (qa/rdo.js): `mwReadLog` (mwk125) says `dmg` and `nose`; `p3rDmg` chip on the cards (p3r202 PC, p3v208 phone), `p3rNose` in `p3rAfter`, `p3rPays`, Pit options and `mwfRejoin`; `pitEst` itself is unchanged. The radio lists are filled on their own (`p3rKeep`, ids p3r-rl, p3r-wr, p3v-rl), so repainting the pit wall no longer resets the scroll. Shown only: no race dice.

## 3.6.0 (26 Dec 2026): faces and places (driver career, phone)
- `src/scn222.js`, CSS at the end of `src/p3/d3.css`. Pictures `src/assets/v3/sc_*.webp` (780×1386) go into `art3-scene.js`, loaded by `scnLoad()` only when a driver phone page asks for one. `scnCss(k)` gives `var(--sc-k, var(--p3race))`, so the old track picture stands there until it is in, or if it never comes.
- `SCN.by`: circuit index to picture (a new circuit needs an entry; `qa/d3fc.js` checks the length). `scnWet(R)`: rain only when the track was wet for over a third of the replay frames. `SCN_G`: ground colours of the replay.
- Faces: `p3FaceMap()` is now `S.p3f` in a driver career, `S.mgr.p3f` in a manager career (starts from the drivers' part of `S.p3f`). Your face is the entry of your uid. `scnTake` gives whoever had the face another one. Faces 91–96 East Asia, 97–102 South-East Asia; a new face must be in `P3_DF` and in `SCN_ALL`.
- Look sheet: `UI.draft` with `look: 1` holds the helmet and face until Save; `d3eHelm` is the helmet designer of the creator, used by both.
- Podium and champion: the picture is the background of the scene (100% wide, at the bottom), people stand in `.pdx`, measured in `cqw` of the picture.
- `ceremonyModal` opens the contract scene when TV moments are on, the old card when off.

## 3.5.0 (26 Dec 2026): the race as a TV show (driver career, phone)
- `src/tvs220.js`, CSS at the end of `src/p3/d3.css`. Wrappers only: `s-go` (grid, lights), `r-done` (podium, champion, moving rows), `readLog`, `cap`, `d3wPaint` (banner `#d3v-tv`), `drawCars` (engine), `render` (pages come in, pole).
- `tvOn()`: `S.settings.tv !== false`, new phone pages, no "less motion" on the device. Scenes live in `#tvs` on the body; `tvShut()` closes and always runs what comes next once. A tap in the first 350 ms is ignored.
- No `rnd()`/`gauss()` anywhere in it: `Math.random` or `hashS`. `qa/d3tv.js` runs one race with the show on and off and compares result, points and dice.
- With the start mini game on, the grid shows and the game does its own lights.
- Banner priority `TV_PR`: a safety car is not covered by a fastest lap; the smaller one waits up to 5 s.
- Engine: three oscillators, speed from the bends of the circuit (`tvLap`), eight gears (`tvRev`). Silent on pause, Max, a dialog, a hidden tab.
- Result page: tab `p` (Table), `tvTable` works out the order before the race from the points of this race.
- Device switches in localStorage: `g2g_amb`, `g2g_vib`.
- Replay (`src/tvr221.js`): `stepOne` is wrapped and keeps one frame a step (`TVR.F`, about 5 s of race each, one race in memory, not in the save). `tvMoms` picks up to 10 clips; `tvFrame` draws on a canvas in metres with the car heading up; cars are drawn wider and longer than real so they can be seen. No frames (reloaded page) = no Replay button.
- Share picture (`tvPic`, 1080×1350): made on the phone from the same art; sent only by the phone's own share sheet after a tap. The helmet needs the shapes it points at copied in (`tvSvgAlone`).
- `qa/d3rp.js`: frames equal the race, every circuit draws, the buttons, the picture, no dice.

## 3.4.0 (26 Dec 2026): the driver career on a phone
- Presentation only. Every page of a pro driver career is redrawn when `pcxOn()` is false (phones and tablets); a computer keeps the old pages. An error in a new page falls back to the old one and lands in `P3.err`.
- Files: `d3h213.js` (frame, Home), `d3y214.js` (You), `d3c215.js` (Career), `d3s216.js` (Season), `d3t217.js` (Team), `d3w218.js` (race weekend and live race), `d3e219.js` (settings, season review, winter, retirement, new driver, reserve year). Styles: `src/p3/d3.css` over the manager phone kit (`ph.css`, `vw.css`, `dlg.css`).
- State lives in `D3.st` (open tab, sheet) and is never saved. `d3Set('k|v')` = open a view, `d3Go('tab|k|v')` = go to a tab. `D3.on = false` gives the old pages back (old QA scripts use it).
- The weekend runs the old page once per step (it prepares the setup, session and engineer plans), then draws its own. The live race paints `#d3v` from `paintPanels` and `drawCars`.
- `driverFocus(S, S.pi)` runs the training, so pages use `d3Plan(S)`.
- Class names in quirks mode are case-insensitive: check `ph.css`, `vw.css` and `d3.css` before adding a short one.
- Dialogs over a new driver page get the light style (`.p3b.d3b`) in the `showModal` wrapper of `d3w218.js`; mini games keep theirs.
- QA: `d3you`, `d3car`, `d3pag`, `d3wk`, `d3end`, `d3mk` (random taps). Tests of the pages a computer still shows start with `require('./oldpages')`, which turns the phone pages off.

## 3.3.1 (25 Dec 2026): the manager screens without internet (sw.js, src/p3a194.js, qa/upd.js)
- `art3-core.js` and `art3-people.js` were never cached, so an offline start set `P3.dead` and showed the older screens. `p3Keep` puts each file in the `gtg-art-v1` cache once it has loaded (the first visit has no worker in control yet, so the page does it); the worker hands it out first, by its versioned address, and offline any saved version. Older versions go when the new one is in.

## 3.3.0 (25 Dec 2026): a major rules change is a new car, and a Next year page that says what you get (src/rgw211.js, src/nyf212.js, qa/nyf.js)
Player: "how is a player supposed to know?" All in before major rules filled the winter limit (30 points a part) at about 60% of the hours; the rest was wasted and the page never said so.
- Rules, major winters only: the research of one part bends from 12 and ends at 42 (was 20 and 30, still so in other winters), scaled by the final order's wind tunnel allowance (70% to 115%), as F1 does. The player's Auto goes to at least 60%. Gated by `S.rgw.from`: new careers at once, older saves from their next season. `RGW.off` = 3.2.
- Tried and dropped: no limit (first to last 23.9 instead of 16.7, rich teams run away), AI teams sending more the lower they stand (an arms race, the grid moved no more).
- 16 careers x 14 seasons each from the player's save, old / new: champions per career 4.1 / 3.9, same champion again 35% / 40%, longest title run 6 / 6. Major winters: places moved 2.19 / 2.38, best car stays best 20% / 11%, first to last after it 19.1 / 19.4. Other winters 1.06 / 1.05.
- Page: `nyfCopy` makes a light copy, `nyfSeason` plays the rest of the season's factory work with the real `devInSeason`, `nyfWinter` runs the real `devWinter` 80 times a setting with fixed seeds. The global `S` and the dice are put back; nothing is saved. About 1.5 s for all five settings, in small steps after the page is on screen; kept until `nyfKey` moves. An error switches it off (`NYF.on`) and the page before 3.3 comes back.
- Left out: results still to come, the winter market. Checked against 20 full seasons and real winters: mean place within 0.5, Auto the furthest off when the market is left alone (7.2 against 6.4).
- Removed from the page: hours race by race, and "Banked so far".

## 3.2.0 (24 Dec 2026): ready for new rules is earned (src/rdy210.js, qa/rdy.js)
`t.dev.regReady` was a draw at `seasonMilestone(S, 5)` (race 11 of 22): 20% to 95% by the principal's builder rating. It is worth `REGB.prep` on the concept, breakthroughs x1.6 and fewer duds (cpt151).
- Now: sum of the research share race by race (`dev.rs.h`) x (0.6 + 0.8 x builder rating / 100) against `RDY.need` (0.3985) x deadline race. Set the race it gets there; at the deadline, not ready. No dice. All Pro teams with the research split; `RDY.off` or no split = the old draw.
- AI hours are all alike before new rules (31% to 40%), so the principal decides: rated 66 or better is ready (75% of principals over 29 seasons, old draw 76%).
- Old draw / new rule on the same seasons (S27 save, engineers on auto): major, 144 winters each: ready 7.6 / 7.0 of 10, places moved a team 1.95 / 2.00, old leader now P2.9 / P3.0, spread 4.91 / 5.09. Minor, 280 each: 7.9 / 7.3, 0.83 / 0.85, P1.7 / P1.7.
- A manager's own team counts as the grid's average principal (tpr183.js: his decisions are the skill), in the race and on the page alike. This year first 46% (not ready), auto and balanced ready at the deadline, next year race 7, all in race 5, auto for three races then all in race 7.
- off117.js: All in chosen from another setting used to stop at the share it had when the season was written off (93% from auto). It goes on to 100% now. AI teams' write-offs are as they were.
- `rdyOf` gives the state and the projection at the present setting, `rdyBand` the bar (Next year page, computer and phone), `rdyPack` the story pack lines.
- Talked about and left for after S29: choosing a safe or a bold concept for new rules.

## 3.1.0 (24 Dec 2026): the manager on a phone (src/p3p205.js to p3w209.js, src/p3/ph.css, vw.css, en.css, qa/p3p.js)
View only, as 3.0.0. On when `p3qOn()` (`P3.on`, art loaded, not a computer-size window). A page that throws falls back to the older phone screens.
- `p3p205` shell, sheets, Home, Car; `p3q206` Drivers and Season; `p3u207` Team and You; `p3v208` race weekend and live race; `p3w209` season end, awards, winter, new car, offers, no team, menu, new manager, saves.
- Pages: `P3.ph[tab].html(S, t, sub)` gives a page or [page, sheet]. `p3qSheet` is the panel from the bottom; `P3.st.sh` names it (weekend: `P3.st.vs`, live race: `M.vs` and `M.sheet`, season end: `P3.st.wv`).
- `p3w209` builds the computer page first and lays its pieces out again (`p3wQ`), so words, numbers and buttons cannot drift apart. A change in `p3e203` / `p3m204` markup must be checked on a phone.
- Live race root is `#p3v`; `p3vPaint` runs through `mwPaint`. The map turns 90 degrees when the circuit is wide.
- Styles: a list with `ph` in `p3Style` leaves the computer styles out. Short phones: `max-height: 690px`.
- `p3eOn(S)` is now true on a phone too; `UI.p3pg` and `S.mgr.p3w` work the same.
- The menu and settings are shared with the driver career; its own screens are untouched until agreed with the player.

## 3.0.0 (24 Dec 2026): the manager on a computer, new look (src/p3*.js, src/p3/*.css, src/assets/v3, qa/p3.js)
View only: no rule, number or dice changed. On when `p3On()` (`P3.on`, art loaded, `pcxOn()`: a computer-size window); otherwise, or when a page throws, the older console stands in.
- `p3a194` art (packs `art3-core.js`, `art3-people.js`, loaded when first needed, colours painted on a canvas), shell, helpers. `p3b195` Home, `p3c196` Car, `p3d197` Drivers, `p3t198` Team, `p3s199` Season, `p3y200` You, `p3k201` race weekend, `p3r202` live race, `p3e203` season end, winter, new car, job offers, no team, `p3m204` menu, new manager, saves and settings, clothes for the older dialogs.
- Style: `src/p3/*.css` are embedded as text, `p3Style([...])` puts the ones a page needs plus `core`. `p3Vars(t)` gives the team colour.
- Season end: `UI.p3pg` = e1 (your season), e2 (awards), e3 (winter), e4 (new car), hh (another team calls). `S.mgr.awSeen` opens e1 once. `S.mgr.p3w` is a small picture of the grid and the team before the winter; it goes when the new season is opened.
- Faces: `S.mgr.p3f` keeps who has which face.
- qa/p3.js: every page at 1920x940, 1280x665 and 1366x625 draws, fits and uses no dice; the winter gives the same save with and without the new pages; menu, new manager, load a save, no team, offer.

## 2.90.0 (24 Dec 2026): the manager's engineer plans without the rivals' error (src/epl193.js, qa/epl.js)
In the manager career `S.pi` is -1, so `f.isP` is false for the manager's cars: `planAI2` and `planFrom` used `P2.aiNoise`, not `P2.engNoise`.
- `f.eng1` marks the manager's cars. Start plan = the best of `mwPlans`; `planFrom` -> `eplFrom` (no noise, wear of used sets, no set left = no option); `pitLossOf` without `real` = `pitNorm` (steady, no dice).
- The page's sums were checked first: S27 save, 800 grids x 4 forced plans. Gaps of 3 s and more on paper hold in the race (3.0 -> 3.3, 4.5 -> 4.8), gaps under 2 s do not show. `EPL.near` = 2 is only for the text.
- Rain ahead (`eplRain`): `brainPit` / `brainSC` use `wetEval` only (it already works out every stop on the forecast). Without this the steadier dry plan stopped just before the rain and cost places.
- Before / after, same save, the engineer alone: dry 800 grids: finish 13.51 -> 13.41, 0.45 s (+-0.24) quicker; rain 800 grids: finish 12.97 -> 12.77 (+-0.10), stops 2.26 -> 1.98. Rivals and the driver career unchanged.

## 2.89.2 (24 Dec 2026): the right price for a pit stop (`pitEst` in src/crw132.js, qa/mwx.js)
The race screen used `pitLossOf`, which rolls the crew's time: "A stop costs" jumped (13.1 s where 8.4 s is normal), looking at it used race dice, and the safety car price was missing.
- `pitEst(f, R)`: the crew's normal stop, no dice, x0.5 under SC and x0.7 under VSC (the engine's factors). Used by the track panel, Pit Options and `mwfRejoin`. Never call `pitLossOf` from a screen.

## 2.89.1 (23 Dec 2026): no Shelve button while research runs (src/shv192.js, qa/shv.js)
`mhq-shelve` set `dev.banked`; `devInSeason` returns early for a banked team, so `rshAdd` never ran again. S27 save, 14 runs: All in #5.6 next year, with Shelve #10. Button and action are off while `rshOn`; a banked season is reopened on load with the split on All in. The rank text in ux169 named the leader's total as if it were the gap.

## 2.89.0 (23 Dec 2026): team orders he can live with (src/tru191.js, qa/tru.js)
Player: at R11 Ng (medium, just pitted) sat behind Phromma (hard, 4 laps older); the swap cost trust as "cannot see a reason", and "susah nak dorang happy".
- `truEdge`: laps newer + 3 a compound step; 4 or more is a reason (`MOOD.swap.tyre` -2, `none` -5). Title-fight rules unchanged.
- The swap is kept in `S.mgr.mood.sw` and judged from the race record (`truRace`): worked = finished above the place given, or 3 s clear of the other car. Tyre call: all back; no reason: all but 2. Swapped back in the race: undone.
- Results: +1 for a finish 3 places better than the car rank gives (2 x rank - 3), +3 for a podium, up to +12; below zero +0.5 a race. No form effect.
- `truHint` on the pit wall orders tab and the nose-to-tail call. `truRepair` re-judges this season's swaps booked at the old values, once.
- Summer break news: the team's target and place for a principal (was the retired player's, "P0").

## 2.88.0 (22 Dec 2026): former drivers have to earn the top jobs (src/exd190.js, qa/exd.js)
Player: ex-drivers as principals had become a trend, with no room for technical and management people. On the S27 save 8 of 10 principals were former drivers (the player included); four runs to S39 kept it at 7-10, and directors went from 0 to 5-9.
- First version: a cap of 3 principals and 2 directors per grid. Player: "macam tak natural". Dropped before release; there is no quota, the causes are fixed.
- Who applies: `exdWants`, a fixed trait (15% principal, 25% director), 3-6 winters after stopping, one a winter per job. No job in 2 winters: moves on (archived in `pool.ret`).
- Choosing: old-team ties and reputation count at 0.3 (`EXD.name`). At least 7 career people in each pool when the market opens.
- Renewals, all AI principals (`tpsKeep`, only while the market runs): x(1 - 0.25 a place below the target), and down to x0.2 when a free principal is 8 to 20 rating points better.
- `exdBg`: a background for everyone else, from a name hash (no save data, no effect on ratings).
- qa/focus.js, ux.js and stf.js switch `EXD.on` off for the checks of the rules underneath.

## 2.87.0 (22 Dec 2026): the rivals build their parts too (src/aib189.js)
- Manager careers only (`prtOn`). `devPackage` called from `devInSeason` for another team runs as before, then the gain is taken off the car and waits in `t.dev.fbq` ({k, g, s, at, row, e}); `aibDue` fits it at the start of the next `devInSeason` (car, `engShare`, log entry, `S.upg` row) or at the start of `devWinter`.
- Price: 2 x `PRT.carCost`; express (x `PRT.express`) when the rank is `AIB.desp` or more behind `t.dev.target` and the money is there.
- `S.upg` rows of rivals now carry the first race the package runs in, as yours do. Test: qa/aib.js.

## 2.86.0 (22 Dec 2026): your own race strategy (src/ste188.js)
- `f.mine` (list of {lap, comp}) is the plan the player picked, for a card (`mwPick`) or an edit; null means the engineer plans. `brainPlan` returns it, `undercutEval` is off for that car, `f.plan` is a copy of it.
- Stops leave `f.mine` when the plan lap is called (`pelan`), or when another stop comes within max(3, 30% of the race) of the next planned one (`steTake`). Cancel puts it back. Empty list and one dry compound only: the engineer plans again.
- A due stop clears `R.pw.mwcMute`, so Stay out silences one stop, not the rest of the plan.
- Editor: `steBody` (strategy page, and a sheet in the race from `ste-o`); `steCost` / `steDelta` for the time on paper, `steWarn` for warnings. Test: qa/ste.js.
- `mwPick` now resets `f.used` and swaps the start set.
- `brainSC` does nothing for a live player car (the SC call asks); before, `startSC` could box him in the same tick. Regression: qa/ste.js.

## 2.85.0 (22 Dec 2026): the engineers never cost you wind tunnel hours
- src/dgo187.js. `prtStart`/`dcfPlan`: taking over an engineers' pick (`des.auto`) keeps all its hours, not half. Confirmed designs stay locked; cancelling still loses the hours.
- Reminder sheet before a race (`mw-go0`, `pw-go`, `mgr-race`) when a finished part is not ordered or the design is the engineers' pick. Asked once per state (`S.mgr.prt.gk`). `mgrRace` itself is not gated.
- `dgoRepair` (on load, once, saves before 2.85): the running confirmed design gets back the half it lost, worked out from the hours now less the races since the confirm, at most one race's hours.
- qa/dgo.js; dcf.js and prt.js expect all hours kept.

## 2.84.0 (22 Dec 2026): an offer that cannot be made says why (ofr186.js)

- `ofrBlock(S, uid, lvl)`: null, or the reason `drvOffer` stops before asking the driver (seats, driver budget). `drv-sign` / `drv-renew` show it in a window; `mhqDrv` marks the buttons (`.ofr-no`); `sctReport` has a line in place of the button. Rules unchanged.
- qa/ofr.js.

## 2.83.0 (22 Dec 2026): the story pack after a race, manager mode (spb185.js)

- `vMwRes` wrapper: `spbCard` before the buttons (Download `spb-dl`, Copy `spb-copy`, More `sp-open`). `hqxRecap` (phone HQ) and `pcxInbox` (PC HQ) wrappers: `spbRow`, plus the whole season when it is over. The text is `storyPackText`'s own.
- qa/spb.js.

## 2.82.0 (22 Dec 2026): the You tab (you184.js)

- `MHQ.tabs` gets `['you','You','you']` (last, after Money; new `ICO.you`). `vMhq` wrapper swaps `mhqHQ` for `youPage` on that tab, like the Season tab in ux169. PC: `PCX_COLS.you` three columns.
- `youPage`: profile (`youHero`), rating (`youRating`, from `tprState`), bigger teams (`youTeams`, `tprWatch` + the offers log), contract and board (`youContract`, `brdState`, `S.mgr.patLog`), record (`youRecord`, `stpLegacy` and `S.mgr.hist`), as a driver (`youDriver`, `me.exd`), trophy cabinet (`awmCabinetHTML`).
- tpr183: `tprCard` and `tprCss` removed; HQ (phone `mhqHQ`, PC `pcxHQ`) shows `tprStrip` only when `tprTop` (round 0 or an offer waiting), a button to the You tab.
- qa/tpr.js section 6 tests the strip and the You tab.

## 2.81.0 (21 Dec 2026): your rating as principal is what you do (tpr183.js)

- `S.mgr.tpr {v, base, leg, r, log[{s,rank,tg,pace,d,r,old}], offers[], last, nr}`. `tprState` inits once: `TPR.base` 45 + `tprLegacy(me)` (me.exd: ti x1.5, w x0.04, min(ns,15) x0.3, cap 20) and replays `S.mgr.patLog` (pace null). `tprDelta(r, rank, tg, pace)`: +-2 a place vs target (cap 8), +-1 a place vs car pace (cap 3), +4 champion; a gain x clamp((100-r)/40, 0.35, 1).
- Winter: `leadMarket` wrapper reads rank, target and `tprPace` (paceS start and end rank averaged) before the market, adds the season once (`st.last`), pushes a TP RATING news item. `tprSync` sets `me.skill = leadMul('tp', r)` (salary, lists, story pack read it) after leadMarket, startNewSeason and migrate.
- Neutral: `devPackage`, `devRound`, `devWinter`, `pickPart`, `leadPickPart`, `envMult`, `aipQ` run with your principal's skill set to the AI average (`tprNeutral`, cached `st.nr`), outermost call only (depth counter).
- Headhunting: `hhVal(me)` = rating (+3 at contract end, i.e. margin 3); `hhTarget` wrapper sets `tprBuyer` and `hhVal(me)` returns -1e9 under `tprFloor(B)` = 20 + 7 x prestige. Contract end = `S.mgr.log` has `renew` this season: `hhTenure` waived, `hhFee` 0, `HH.me` 1 for that winter; news and `hhCard` say no buy-out. `hhTake/hhStay` log into `st.offers`.
- UI: `tprCard` via `mhqHQ` (phone) and `pcxHQ` (PC); on top at round 0 or with an offer, else at the bottom. Story pack: `spManager` wrapper (`tprPack`).
- Sim from the user's save (3 seeds, S27 to S29): 68 -> 72 after S27; calls from RID or KES in 2 of 3 runs by S29 (one at the contract end); BRE/VOL stay out of reach.
- QA: `qa/tpr.js` (10 checks). `qa/hh.js` stages the player's rating in `S.mgr.tpr`.

## 2.80.0 (21 Dec 2026): confirm your designs, steer your power unit (dcf182.js)

- `A['prt-p']`, `A['prt-f']`, `A['prt-rush']` open a confirm sheet (`dcfSheet`, draft in `UI.dcf`) instead of acting at once. `dcfPlan(S,t,d)` gives hours (`need`, `keep`: all on the same part, half on another), the race it is out of the tunnel (`out`, from `prtRate`), the gain (`slgEst`) with a range (`SLG.focus` m +- 1.28 sd, clamped to `SLG.lo/hi`; Safe exact), normal and express build cost for both cars, and `det` (R&D 3: no failure roll).
- `A['dcf-go']` runs `prtStart` and sets `des.lock = true`, `des.auto = false`. A locked design ignores part, focus and rush (toast). `A['dcf-cancel']` asks, `A['dcf-cancel-go']` sets `st.des = null` (all hours lost; `prtStart` then keeps 0; with no pick `prtRound` starts the engineers' own). A design `prtFinish` replaces with `prtAuto` is never locked.
- Card (`prtDesignCard` wrapper): locked chip, a Cancel bar in the tunnel section, dimmed tiles/focus/rush (`.dcf-lk`), a hint line when free.
- PU priority, works team only (`dcfWorks`: `t.eng.works`, `engOn`), `S.mgr.puf` = pow / bal / rel (`DCF.pu`). `mfrRound` and `mfrWinter` wrappers scale your maker's PU gain (x1.25 / x0.7; a major-rules winter is left alone) and move `m.rr` and `m.rq` together (-0.07 / +0.14 a round, x4 in the winter), then `mfrSync`. AI makers unchanged. Sim from the user's S27: a season moves PU +0.6 to +0.9 (Power) or -0.7 to -1.2 (Reliability) against Balanced, reliability -1.5 / +3.8.
- Labels: `prtCarsCard` wrapper drops "PU*" and the customer note and adds the PU panel (`dcfPuHTML`); the PU tile reads "<maker> engine division builds it".
- Fix in `slgEst` (slg179): it now also puts back `t.dev.kn` (chain104 `chnLearn`), `t.dev.np` and `S.upg.cur.L` (car63). `dcfRepair` (on `migrate`, once, `S.mgr.dcfFix`, only for `appVer` 2.79.2 to 2.79.4): removes your rows without a part (`x[5]`) that share a race in `S.upg.cur/prev`, lowers `t.dev.kn[k]` to the AI average where above it, recounts `t.dev.np.n`.
- QA: `qa/dcf.js` (11 checks, phone and PC). `qa/prt.js` goes through the sheet.

## 2.79.4 (21 Dec 2026): facilities news with the real numbers (fcn181.js)
- The player's winter 'fac' news came from fac4Team's log: Math.round(level at the winter start, after the season's fbl134 projects) against Math.round(level after ageing). The player's S26: 3.71 → 3.48 read "down to level 3", though the season went 3.2 → 3.5 (wind tunnel +1, simulator +0.5).
- fac4Team wrapper (outside fbl134's, so after winter-landing projects): for your team, the start of the season per part = end + ageing (inv.parts.dep) − board winter spending (inv.parts.add) − this season's projects (S.mgr.fbl.log, FBL.sz add), kept in S.mgr.fcn.
- A['mgr-winter'] wrapper: drops your team's 'fac' item and pushes a FACTORY item: climb / age / hold from start to end, what you built, the board's spending, the ageing, each part now. AI news unchanged.
- qa/fcn.js: 4 checks.

## 2.79.3 (21 Dec 2026): annual awards for a team principal (awm180.js)
- awGrant already ran in a manager career (mgr116 clears S.sit around endSeason), but awGalaHTML lives on the driver's season review (fnl13), so a principal saw the awards only in the story pack.
- awmEntry(S): the live awList while the season is over and not yet granted (marked open), else the last S.awards entry for the league. "Yours" = the award's team short is your team's (drivers in your cars included), not the ghost driver.
- The gala modal opens from a render wrapper once per season (S.mgr.awSeen), at HQ with the season over; buttons Trophy cabinet (Season > Awards) and Close.
- Season > Awards: u87Nav gets an Awards button before Records in manager careers; hMusim renders the gala and awmCabinetHTML (team awards plus driver awards with the driver's name and seasons) in .awm-view (two columns from 1100px). A['hub-section'] handles 'awards'.
- A['mgr-winter'] wrapper: a news item (kick ANNUAL AWARDS) per award your team won, else one line on the champions.
- qa/awm.js: 10 checks (phone and PC).

## 2.79.2 (21 Dec 2026): pit wall races recorded, upgrades without traps (slg179.js)
- pwFinish (pw120, used by the mwk125 weekend) called finishRace only, so the story pack had no Q1-Q3 times, tyres or race log for any pit wall race (the player's S26: all 21 rounds). slg179 wraps mwQRun to keep P2._qres/_qrows on the weekend (M.slgQ) after Q3, and pwFinish to call storyRecord with oldShape(R) and the fastest lap time once finishRace has added the round to S.rr (the last record changed: S.rr is capped at 400 in a long career, so its length does not grow).
- devCap (atr56) squeezed every in-season package above +8 towards +14, so a floor (2.0 units, sz 2.13) gave +11.9 against a rear wing's +11.0. devPackage now sets a size factor size / DEV.pkg (floor 0.2) for in-season packages and devCap scales knee and ceiling by it: the capped gain is then proportional to the size (f * h(c*pkg)). Per hour of design work every part now gives within a few % (floor slightly more: the big-part fail factor). Winter packages unchanged; SLG.cap false restores the old cap. Season sims (seeds 11/23/37): all big against all small now 1-1-1; AI average gain +0.1 to +0.8.
- Focus and rush (player design office only; prtFinish sets slgCtx, the devPackage wrapper reads it): the size no longer carries fo.sz, the fail factor drops fo.fm and the rush factor under R&D 3 (no roll there, only a gain cut), and the finished gain is multiplied after the cap by SLG.focus (safe 0.9 exact, bal 1 sd 0.08, agg 1.15 sd 0.25, clamped 0.55-1.75). Without R&D 3 the fail roll keeps fo.fm. Build cost unchanged (fo.sz in it.sz, FIN.rush). Before: rear wing safe +11.7 / bal +11.0 / agg +9.7, rushed floor +9.9 for more money than a full floor.
- slgEst(S, t, p, f, rush): the same sum with the focus at its mean, car, random stream (_s), _brk and engShare restored. The prv130 design card tiles show "≈ +gain · $cost both cars"; the rush and focus texts say what they do.
- The Car tab (prtGridCard wrapper) starts with svwLadder() (svw162, the driver career's ladder: pace with gap and moves since round 1, part tabs through car63's cp-go), the player's team marked (.slg-me). SLG.ladder false hides it.
- qa/slg.js: 10 checks (one with S.rr at its 400 cap).

## 2.79.1 (21 Dec 2026): the research split is for one season (rsx178.js)

- `S.mgr.off.rs` ('all' / 'next') carried into the next season; `rshShare` (off117) moves the share 0.3 a race towards it, so 'all' hit `RSH.wo` (0.8) at round 3 and wrote the new season off. `startNewSeason` is wrapped: 'all' and 'next' go back to 'auto' (`o.rsReset = {s, was}`), a GARAGE news item, a note on `prvNextCard`. 'now' and 'bal' stay (they never reach 0.8).
- `spManager`'s "The office: upgrades on auto" read `off.part`, which only steers the engineers' auto pick (`prtAuto`) and is not on the Car tab any more. The line now reads the design office (`st.des`: part, my pick / engineers' pick, % through the tunnel; shelved; idle) and the split (setting, share, write-off round).
- Found on a player's S26 save: Valerio on All in from round 19 would have been written off at S27 round 3 (tested: 45, 75, 100% then write-off; with the fix 18, 18, 15, 15%).
- QA: qa/rsx.js.

## 2.79.0 (20 Dec 2026): the PC race and qualifying screens laid out like F1 Manager's (mwx175.js, qx176.js, prn177.js)

- PC console only (`pcxOn()`), manager race step. `mwxArrange()` moves the pieces mwr126 / mwf172 / pcx171 already paint: `#mw-tower` into `.mwx-tw` (left, full height), the menu, `#mwr-wx`, `#mwx-trk` and `#mwx-feed` into `.mwx-side` (right), both `.mwr-card` into `.mwx-bot` (under the map) with their `.pcx-trs` battle strip and a strategy timeline (`mwpTimeline`). Pause and speed (`#mwx-ctl`) and Pit Options (`#mwx-pit`) live inside `.rmapc`.
- mwr126 resets `#mwr`'s className on every paint (flag classes), so `mwxArrange` re-adds `mwx` when the layout is already built.
- BOX on PC opens Pit Options instead of the inline chooser: pauses the race, engineer's pick preselected (`mwrSug`), table of fitted vs picked (wear, laps it lasts from `mwfLaps`, laps to go, rejoin from `mwfRejoin`, stop cost `pitLossOf`). Confirm = `mw-box di|k`, Cancel = `mw-pick -1`; both resume. Keys 1-5 / Enter / Esc captured while open.
- CSS selectors are prefixed `.pcx .mwr.mwx` to win over pcx171's `!important` rules. Phones untouched.
- Not like F1M on purpose: no 3D camera, no Tactics/Timings/Telemetry tabs on the driver panels (everything fits on one panel), the 3-dot modes stay.
- QA: qa/mwx.js; qa/pc.js race checks updated to the new layout.
- Part news and story pack (prn177.js): prt129's `prtFit` pushed an UPGRADE news item per car ("X gets it first" twice) and car63 logged the part in `S.upg` from `prtFinish`'s `devPackage` call (tunnel verdict, before it was built). Now `prtFinish` takes back its fresh `S.upg` rows for your team; `prtFit` drops the UPGRADE news for the second car (sets "Both cars have it." on the first item, `o.sub` and `o.story.sub`, when both run from the same race) and logs the row on the first fit with a 6th element `{id, s, p, c:{driver: race}}`; `upgText` is reassigned to print the part name, each car's first race, and "In the factory" (ready + queued, not on a car). AI rows unchanged. QA: qa/prn.js.
- Qualifying on PC (qx176.js): pcx171's panel layout dealt sections into columns in turn, so with one driver out his engine bay slid into the other column. `vMwQ` is wrapped on PC and the HTML rebuilt per driver: `.qx-ses` (session steps with your cars' places) + `.qv-tower` left, `.qx-drv` x2 (verdict or "out" card from `qxOut`, run plan or garage note, his `mwf-pu` bay matched by `data-v`). After Q3: tower left, `.qv-start` + `.qx-pus` middle, `.qv-gridcard` right (its duplicate Next removed). `PCX_COLS['mw-q'/'mw-qg']` replaced. Enter clicks Run Qn / Next: strategy (not when focus is on a button). QA: qa/qx.js; qa/mwf.js PC check now looks for the bays in the driver columns.

## 2.78.0 (20 Dec 2026): the race is yours, fewer calls, keys (mwc174.js)

- Measured on 6 races, answering stay out to everything: 13-20 calls per 24-lap race before (pit asks every lap once the 2-lap `PW.stay` ran out, plus tyre, team-order and retirement calls), 3-6 now.
- `MWC.quiet` (tyre, mates, dnf): a `mwCall` wrapper turns these into radio lines (mates: nothing) and loops on to the next call. A pit call sets `R.pw.mwcMute[di] = f.stops`; an `engineerLap` wrapper drops `R.pw.ask[di]` while the stint is muted. Wait on rain/dry mutes too. A stop (`f.stops++`) ends the mute. The safety car call does not mute.
- Keys (`mwcKey`, document keydown, race step only, not in inputs or a modal): Space = `mw-pause`, 1-3 = `MW.spd`, with a call up 1-9 click the answer buttons and Enter the `.pri` one, Esc = `mwf-x`. Hints only with `(pointer: fine)`: `<kbd>` numbers through a `mwrCall` wrapper, a line in `#mw-spd` through a `mwPaint` wrapper.
- `MW.spd` back to `[['1x',2],['3x',6],['8x',16]]` (mwk125's values); the stay-out radio line in mwf172 says no more calls this stint. Test: qa/mwc.js (8 checks).

## 2.77.1 (20 Dec 2026): setup slider marker visible

- `var(--ink)` is only defined inside `.team-hq.tg` and the paddock pages (`.pd42`, `.pw42`, `.pn42`), not on `:root`. Used as a background it resolved to transparent, so the practice slider dot (`.mwf-bar i`), the `.mwv-trk i` marker and the `.mwf-row.set` border were invisible. They use `var(--fg)` now; the dot is 22px with a white ring and a shadow. qa/mwf.js checks the dot is solid.

## 2.77.0 (20 Dec 2026): the Season tab built for PC (pcs173.js)

- `PCS[view]` holds a layout per Season sub-view (results, standings, news, world, archive): `scope` (the wrapper whose children are moved), `bar` (classes that go to the top toolbar), `a`/`b` (classes for the left and right columns, `*` = the rest), `w` (grid columns). Calendar and Regs are not in it, so they keep pcx171's layout.
- `pcsLayout()` runs from a `pcxPanelize` wrapper (key 'sea') and moves the existing phone markup into `.pcs-bar` + `.pcs-body > .pcs-col.a/.b`; nothing is re-rendered, so every action keeps working. Each column scrolls on its own; a `render` wrapper keeps the scroll per view.
- Results: `pcsRace()` builds `section.pcs-rr` with `rrHTML()` for `UI.pcsRace` (default the latest race). `A['season-race']` is wrapped: on PC Results it sets `UI.pcsRace` and re-renders instead of opening the modal. An empty season gets one column and no panel.
- CSS is appended through a `pcxCss` wrapper. Test: qa/pcs.js (9 checks, PC and phone).

## 2.76.0 (20 Dec 2026): the pit wall, F1 Manager style (mwf172.js)

- Practice: `mwFpRun` wrapped; before each run `mwfRead` grades each slider for that driver exactly as set91's `setRun` (setAcc per driver, setGrade, band blo..bhi, top gain, lo..hi range), stored as `run.rd`. `vMwFp` replaced: quote, meters (`setMeter`/`setHintText`), band and FP marks on the bar, range instead of the true score, `mwf-eng` (setEngSliders), `car.mine` set by `mw-sl`.
- Power units: `puPlan` wrapped; `UI.mw.pu[di]` (set by `mwf-pu`, only before the race exists) wins for that round. `vMwQ` gets one `.mwf-pu` bay per driver (before `.mwv-acts`, or before `.qv-start` on the grid view). PCX_COLS mw-q / mw-qg place them.
- Pit calls: `engineerLap` wrapped. When `mwfLive` (UI.mw live race step, Stop for calls on, `R.pw.eng` unset) and the engineer sets `pitReq`, it is moved to `R.pw.ask[di]` and cleared. `mwCall` emits `{k:'pit'}` once per ask; `mwrCall` renders it (tyre, laps left, rejoin `mwfRejoin`, box S/M/H or I/W/M, stay). `mw-cb` handles `pbox|di|k` (pwBox, keeps the later plan) and `pstay|di` (pwStay); a stay on sc/rain/dry/tyre calls also holds the cars. `mw-fin` and `mwSimRest` set `R.pw.eng = 1`.
- Tyres: `mwfLaps(R,f,k,mode)` = tyreLife / (planWear x push wear x distance x ability.tyre); `mwfWhy` splits car, driver, track; rows on each strategy plan card. `mwfLeft` (health x laps at the current pace mode) on the cards and in the pit call (replaces mwpLife's early-race extrapolation).
- Modes: `mwrCtl` replaced (picker branch kept): one `.mwf-row` per mode with three dots (`MWF_DOT`, lit = `raceMode`, `small auto` when the engineer runs it). `mwf-open` pauses a running race and sets `M.mwfMd`; `mwfChooser` overlays the card (absolute) with Save/Normal/Push (or Charge/Boost, Rich) and Engineer (-1); `mwf-md` / `mwf-x` close it and resume only if it paused the race and no call is up. `mwrSig` adds the open chooser and live modes. `mwrStats` text: laps left, fuel in laps.
- No guide: the strategy guide card and the Guide tab were dropped on request.
- Phone race: `.mwr.rfull .rmapc` is a flex column (min 90px) so the map svg shrinks to the room left; fits 390x700 and 360x640.
- Race speed: `MW.spd` = 1x/4x/16x (ticks a second = 3 x spd; 1x was spd 2). `mw-go` wrapped to start at 1x.
- Tests: qa/mwf.js 11/11 (phone and PC).

## 2.75.0 (20 Dec 2026): the manager console (pcx171.js)
- `pcxOn()` = `PCX.on && pcOn()` (1100x600 and up). The outermost `vMhq` wrapper returns `.pcx.mhq` (fixed, grid of a 76px rail and the work area under a 58px status bar). Theme vars are scoped (`--xbg`, `--xpn`, `--xink`, ...), never the global `--bg`/`--ink`.
- HQ: `pcxHQ` = 6 panels (`pcxNext`, `pcxTable`, `pcxDrivers`, `pcxCar`, `pcxObjectives`, `pcxInbox`) in a 12-column grid; `hhCard` above when there is one.
- Other tabs: `vMhq` output's `.stack` goes in `.pcx-main.light`; after each `render`, `pcxPanelize(key)` turns `.hqx-sec` headings (or each section with `each:1`) into `.pcx-p` panels and places them by `PCX_COLS[key].c` (n-th section of a class -> n-th column listing it; unknown sections -> shortest column); empty columns are dropped. Column `scrollTop`s are kept across a render on the same key.
- Weekend: a `vMw` wrapper puts the session in the shell (`pcxWkTop`, `pcxWkRail` with the `MWV.steps`), drops `.qv-banner`, and `PCX_COLS['mw-fp'|'mw-q'|'mw-qg'|'mw-strat'|'mw-res']` lay it out; `.mwv-acts` becomes the bottom `.pcx-abar`. The race keeps pc170's grid; `.rfull` is absolute inside the work area.
- Theme: `PCX.theme` 'lt' (default) or 'dk', `localStorage g2g_pcx_theme` (try/catch), `A['pcx-theme']`. Tabs and weekend keep a light work area under the dark shell (their cards are drawn for paper).
- Race strips: `pcxTrnHTML(R)` goes in before `.mwr-cards`; a `mwPaint` wrapper calls `pcxTrnPaint(R)` (every 120 ms) using `mwrGaps` and the driver game's `trainPlace`; cars within `PCX_TRN.max` 3 s, `PCX_TRN.n` 3 a side; the gap trend is kept on `R._pcxGh`. Under 860px tall the strips go under the tower and the radio between the map and the cards.
- Fix (pc170): `.mwr .rmapc` is a grid item there, so it was `display:block` and `svg.rmap{flex:1}` did nothing: the SVG took its natural height (width x 0.6) and was cropped. It is now a flex column.
- Tower: an outer `mwrStrip` wrapper returns `pcxTower(S, M)` when `pcxOn()` (rows `.pcx-trw`; `.pcx-tr` and `.md` were taken). Places gained use `R.cars` order, which is the grid order. Tyre age = `f.lap - f.lastPit`. `UI.pcxGap` 'int'|'lead', `A['pcx-gap']`. Tower and radio sit in a `.pcx-rc` flex column (string-wrapped in the `vMw` wrapper); `pcxTrnSpot()` moves the strips under them on screens under 860px tall.
- qa/pc.js 29/29.

## 2.74.0 (20 Dec 2026): the manager on a computer (pc170.js)
- Cause: style.css flows `.hmain > .stack` into 2 CSS columns at 1100px, but each manager tab is one block, so it sat in the left column only (about 560px of 1136).
- `pcCss()` (appended to `mhqCss`, `mwCss`, `mwvCss`), all inside `@media (min-width:1100px)`: `.mhq .hmain>.stack` one column; the tab roots (`.hqx`, `.prt`, `.stf`) are 2-column multicol with `break-inside: avoid` and headings `break-after: avoid`; `column-span: all` for Scouting, the Academy and the Director market (heading matched with `:has(+...)`). `.htop .brand` visible again in the manager.
- Season tab: full width; a lone "Still to come" list is two columns.
- Weekend (`.mwv`): a 2-column grid; `.mwv-dr`, `.qv-plan`, `.sg-wall` take one column each; the result and grid pages are scoped with `:has()`.
- Race (also `min-height:600px`): `.mwr.rfull` grid, map left, cards under it, tower and radio right. `mwrStrip` returns every car when `pcOn()`.
- qa/pc.js 21/21 (1440x900, then phone checks at 390).

## 2.73.0 (20 Dec 2026): manager quality pass (ux169.js)
- Markets: `.sct-rail` and `.stf-mk` are grids (CSS appended to `mhqCss`). The Director market (`mhqStaff` wrapper) lists every free director; `LEADP.pool.td` 10 -> 14 (`UX.tdPool`).
- Ex-driver directors: `uxExTD(S, N)` runs before `exTPJoin` in a `leadMarket` wrapper. Retired F1 drivers with feedback >= 76, 1-3 seasons out, age <= 50, 4+ seasons, at most 2 a winter (60% each). Rating `30 + (fb-70)*1.6 + seasons*0.8 + 8*hgauss`. Marked `x.td`, person `exTD: 1`, `exd` kept; pool.td membership keeps them off the principal list.
- Dressing room rows (`moodSection` wrapper): `pd-driver f1:i` and `sct-open`.
- Season tab: `['sea','Season','kej']` in `MHQ.tabs`; the `vMhq` wrapper swaps `mhqHQ` for `uxSeason()` (svwSeason with the race button and driver/spectator tab links removed).
- Research: `prvNextCard` wrapper adds direction, the banked estimate (`rshEst`), rank on the grid, the last race's gain (`t.dev.rs.eh[round-1]`, stored in a finishRace wrapper), the split history and the cost.
- Parts: `PRT._pair` makes `prtBuildCost` 0.5 a car (`UX.pairCost`) when neither car has the part (`it.pair` marks it). `prt-b2` builds both; `prtRound` runs with the flag so the engineers' build is the pair price. Single-car builds stay 0.55.
- Fix: the young driver test news (fac12, `k: 'test'` with `n`) showed "undefined" because tst110's testing story takes every `k: 'test'`. A `newsStory` wrapper gives it its JUNIORS story back; a `migrate` wrapper repairs stored stories. Found by the monkey test (seed 7).
- qa/ux.js 22/22.

## 2.72.0 (20 Dec 2026): principals headhunted (hh168.js)
- `hhWinter` in a startNewSeason wrapper (round 0, F1, once a season: `S.lead.hh[N]`), after lead48's market. Buyers by prestige, the biggest first; at most one approach a winter.
- Target (`hhTarget`): another team's principal under contract, under 65, `hhTenure` >= 2 (no history = from the start), buyer prestige >= his team's + 1, team performed (`hhPerf`: last season top 3 or a place better; the player: board target met, from `S.mgr.patLog`), value rating + 0.3 x stfRep >= buyer's principal + 6.
- AI: hashed chance 0.45 (`N|hh|buyer|name`): `hhMove` buyer pays 0.5 x pay x years left to the team, pays off its own principal (LEADP.fireShare), the team left behind hires the best free candidate; news; `S.lead.hhLog`.
- Player: hashed 0.7 → `S.mgr.hh = {b, s, from, fee}`, HQ card. Take: hhMove + m.log 'in', new board (pat/bd reset), prt/fbl/off reset. Stay: patience +10, both drivers' trust +3 (mood167). A race run with the offer open = stay (finishRace pre-hook).
- Rumour (RUMOUR news) after the race 3 from the end when a bigger team already targets the player on this season's form. qa/hh.js 19 checks. `HH.off` restores the old market.

## 2.71.0 (20 Dec 2026): drivers answer to your calls (mood167.js)
- `S.mgr.mood = {t: {uid: trust -30..30}, log, pj: {part id judged}, low}`; the player's team only.
- Title fight (`moodFight`): P4 or better and no more than 40% of 26 x rounds left (this one included) behind the leader.
- Swap (pwOrder wrapper, the car ahead lets the team-mate by): team-mate in the fight and he is not -1; tyres 5+ laps fresher -3; he is in the fight -12; both -9; no reason -7; the one let through +2. A refused swap costs nothing.
- Hold (first hold while the pair is within 2.5 s): the car behind in the fight and the car ahead not -5; 5+ laps fresher -2; else understood.
- Parts (finishRace wrapper, once per part id): a part that ran a race on one car only; the other driver: in the fight while the receiver is not -9; receiver ahead in the championship -1; round <= 2 or level on points -3; he is ahead -6.
- Effects: form += trust change x 0.6 (focus69 foState); renewal appeal += trust x 0.5 in drvAnswer (kind renew; can turn an answer either way); news at -15 once a season; x0.85 each winter. Radio line through mwSay after mw-to / mw-cb. Drivers tab: Dressing room above Scouting. qa/mood.js 20 checks. `MOOD.off` restores the old rules.

## 2.70.0 (20 Dec 2026): your own academy (acd166.js)
- Juniors already carried `d.acad` (F1 team id, random from mkt12 pickAcad / gen76); market22 ranks a team's own juniors +1. Now the principal edits it for his team: `acdSign`, `acdDrop`, `S.mgr.acd = {paid, ans, log, last, w}`.
- Eligible: F2/F3 driver or reserve, age <= 22; 6 places; $1.5M a season from `t.fin.cash` at signing and each winter (`t.fin.acdPaid`). Answer: appeal = drvAppeal + drvRepEdge + 8 same flag as the principal, against demand = (pot - 70) x 2.6 + 6 x hgauss; another academy's junior needs our appeal above his team's, plus a $2M fee.
- Winter (startNewSeason wrapper, round 0, once): every attribute + 0.15 x simulator level (facParts sim), scaled back so rating never passes pot; news "Academy report"; last season's juniors now in an F1 race seat graduate (news; acad cleared when the seat is elsewhere).
- sctBase returns 3 for own juniors; drvAnswer adds 12 (ACD.loyal) to the appeal for an own junior (turns a "better team / more money" no into yes when that is enough). UI: Academy section after Scouting, Academy filter in Scouting, 🎓 Academy on F2/F3 cards, sign/release in the report. qa/acd.js 16 checks. `ACD.off` restores the old rules.

## 2.69.1 (20 Dec 2026): sponsor targets follow the car
- src/spr165.js: `sprReview(S)` at the season start (startNewSeason wrapper, and migrate for a save at round 0), once a season (`S.spx.rv`).
- Each title/partner deal keeps its signed target in `tgt0`; `tgt = max(tgt0, sprReal)`, where `sprReal` = the team's board target (`t.dev.target`, fallback pace rank) for the title sponsor, +1 for a partner, clamped 1-10. Eases only; returns toward `tgt0` when the car comes back.
- spxWinter's judge (walk-away at 3+ places short, renewal) uses the eased `tgt`. Deal money is unchanged.
- News (SPONSOR) for the player's team when a target eases; `spxStatus` shows 'Eased from Pn' at round 0. `SPR.off` restores the old behaviour. qa/spr.js 12 checks.

## 2.69.0 (20 Dec 2026): scouting for the principal (sct164.js)
- `mhqDrv` wrapper (outermost) swaps the tab137 market strip (`<div class="hqx-sec">Driver market` … `stf-note</p>`) for `sctSection`: filters `SCT.filters`, sort `UI.sctS`, rail of `sctCard` (first `SCT.first`, `sct-more` adds `SCT.more`), the pay / years controls kept (`drv-lvl`, `mhq-y`). Offers still go through `drv-sign` / `drv-cancel`.
- Knowledge: `sctLevel = min(3, sctBase + steps(points))`, base 3 own drivers, 2 raced against him in F1 in the player's last 9 seasons, 1 on the F1 grid, 0 otherwise; steps at `SCT.need` [2,5,9] points. `S.mgr.sct = {v, w: watched uids (max SCT.slots 4), p: points by uid, n: rumour keys, fl: flags}`. A point per F1 `finishRace` (once per season:round) for each watched uid.
- Fog: L0 rating band 6 wide by `hashS(uid|sctb)`; L1 stars range by `hashS(uid|scts)`; L2 attributes, contract; L3 ceiling ±1 and Paddock file (`pd-driver`).
- Rumours (player's choice B): `drvOffer` wrapper, kind sign, real answers only (`a.app != null`): `RUMOUR` approach on a no (once a season), `TRANSFER` on a yes. `startNewSeason` wrapper flags watched F1 drivers whose contract ends that season (`SCOUTING`). No effect on answers.
- QA: `qa/sct.js` (14 checks).

## 2.68.2 (20 Dec 2026): story pack wording
- `svw162.js` storyPackText wrapper: once `S.round >= seasonRounds(S)`, the PADDOCK YEARS line `S<N> so far:` (spl145.js) reads `S<N> final:`.

## 2.68.1 (19 Dec 2026): world record at the move to the pit wall
- Bug: `mgrEnter` gave the player's seat to a stand-in before `worldPrepareAnnual` ran (only at the next `startNewSeason`), so `worldRecord` filed the last driver season without the player. Every F1 driver below him moved up one place in `worldHistory`, the runner-up got `pos 1`, and the stand-in got P20. Counters that read `worldHistory` (`careerByLeague`, `aiabRecord`, `arFromWH`, `gen76`, season browser) showed a phantom title.
- `src/whx163.js`: wraps `mgrEnter` to run `worldRecord(S,'f1',…)` before the swap and give the stand-in a reserve line (`pos null`, `starts 0`); sets `S.mgr.whx`.
- Repair (`whxRepair`, on `migrate` and after `worldPrepareAnnual`): for the player's last F1 season in `S.hist`, every driver's `worldHistory` place is reset from his `sh` line, the stand-in becomes a reserve line, and the player's own record gets that season. Waits until the season is written. Not for fresh manager careers.
- QA: `qa/whx.js` (fixed path, old path repaired at the winter, old path repaired on load).

## 2.68.0 (19 Dec 2026): story pack between jobs, rating preview, action log (svw162.js)
- Player: the season ran at once after Malaysia, China, menu, story pack, back in. Their S23R22 save: all 22 S23 races in
  S.rr, no reserve-year trace (career9.comeback unused, no inactive hist row), mgr.endDone 22. So the manager's own race
  code ran the races (mgr-ff or 20 races). Not replayed: menu / Save data / story pack (every scope, copy) / continue, a
  page reload, on a fresh career and on their save. Most likely the one-tap skip link (2.67.1 made it two taps).
  S.mgr.acts now keeps [kind, season, round, version, time] for the last 30 race/ff/winter calls (the skip's arming tap
  not counted), so the next report can be read from the save. careerLegacyIdle (career23: sims the rest of a season for a
  reserve year, reached by endSeason with g.sit or the legacy-comeback button) returns false while mgrOn.
- Story pack: spManager wrapped: "(N wins, N titles as a driver)" from S.mgr (junior years counted: 175 / 14) becomes the
  archive's F1 record (svwF1: 14 titles, 161 wins). storyPackText wrapped (outermost): "Your record here" → "... as a
  driver"; with no team or an offer open, a THE WAIT section after the principal section (svwWait): status and seasons
  away, the latest call (since + SPC.cap), the rating (svwPreview: stfRookie's formula with no side effects before the
  list, the real one after; their save 72 before, 75 after the first winter, so shown as "about"), potential, the grid's
  principal range, three weakest pit walls with contract ends, ties (exBond or svwBond), the offer.
- Paddock pass: TP ~N "from S<joinAt>" in the big box before the list.
- Player: "Aku nak story pack current race kalau aku run each race". mgrRace wrapped (SVW.rec): qualiGrid2 (P2._qres and
  P2._qrows kept), runRace2, R.fl, oldShape(R), finishRace, then storyRecord(S, {R, old, qr, q}): rec.x/qs/q/m/lg/hu/dp as in
  a driver's weekend (kept for SPK.keep seasons like any race). "Lap chart (top 10, and your place)" without a team says
  "(top 10)". Story pack · this race (sp-open latest) on the last-race card.
- QA: qa/svw.js 9 checks.

## 2.67.1 (19 Dec 2026): two-tap skip on the spectator hero
- Player: tapped the race in Malaysia (R1) and the whole season ran. Not reproduced: one tap on Watch the race (iPhone 13
  emulation, lights on, webdriver hidden) runs one race, on Home and in the Season tab. Likely a stray tap on the full-width
  skip link 26 px under the button. A['mgr-ff'] wrapped: from .svw-skip the first tap arms it ("Tap again to run all N
  races", red, 4 s), the second runs it; other callers unchanged. The link is now centred, content width, 22 px lower.

## 2.67.0 (19 Dec 2026): spectator Season, Cars and Pit walls like the driver's (svw162.js)
- Player: "Season pun nak macam driver, ada section semua, cars ui cantik macam driver car pace, pit walls pun susun cantik."
- Season: hMusim() itself (all its wrappers: sections, standings browser, world, archive). The sc-stats block (player points,
  best finish, podiums: all 0 for the ghost) becomes leader / gap to P2 / constructors' leader; "Go to the race weekend"
  (data-act tab) becomes mgr-race (none with an offer open); other data-act="tab" go to svw-tab; "Your championship" wording.
  hub-section keeps working: render goes to vMgr, which reads UI.musimView.
- Cars: svwLadder (tgPower's markup and cp-go slider, no "you": gap to the fastest, TOP on P1), svwGarage (a dark card per
  car: carSVG, pace with the change since round 1, standing, points, four part bars with a star on the best), the season pace
  table from spcTabYears.
- Pit walls: principal ladder (f1g), then a card per team (sorted by principal rating): TP and TD with rating rings
  (conic-gradient), flag, age, contract, "since" from the open hist entry; the three weakest principals marked.
- QA: qa/svw.js now 7 checks.

## 2.66.0 (19 Dec 2026): spectator years in the driver hub style (svw162.js)
- Player: "View manager career takde team ni boring. Aku nak sebiji macam driver punya style, tapi ubah untuk aku tengok apa yang aku boleh tengok."
- vMgr wrapped outermost (after spc144): with the manager career on and no team, or an offer open, it returns svwHub(), the
  vHub frame (hub6: snav, htop, bnav) with its own tabs (UI.svwTab, A['svw-tab']): home, season, cars, staff, career, settings
  (settings in the side menu and the gear only). Prefix svw: spx is the sponsor module (spx55).
- Home uses home32's hp-* pieces: hero (next race, mgr-race with the start lights, mgr-ff; season over: mgr-winter; offer
  open: a hold note instead of the buttons), paddock pass (hp-lic: TP rating or F1 titles before the pool, reputation or F1
  wins, year away, the call by since+SPC.cap), timing tower top 6 with the constructors' leader, jobs to watch (three weakest
  pit walls), last podium, hpNext (calendar link to the season tab), news. Entry animations once per round (HP.seen).
- F1 numbers from the archive (svwF1); S.mgr.w/starts/pods count junior years too. Ties to old teams from S.mgr.sh as
  mgrMakePerson sets them, when there is no principal record yet.
- Season: spcTabDrivers, spcTabTeams, a calendar with each round's winner (rr-open). Cars: spcTabCars plus the season
  pace table from spcTabYears. Pit walls: spcTabStaff. Career: F1 record and season chips, ties, S.mgr.hist, spcTabYears
  (champions, story pack, Hall of Fame).
- SVW.off restores the spc144 page. QA: qa/svw.js (6 checks).

## 2.65.0 (19 Dec 2026): retirement send-off screen (rtx161.js)
- Player: "page bila retire tu, ui dia cantikkan, gempakkan. Sebab sekarang ni layu je" (4 plain cards).
- vRetire wrapped (pro mode, after mgr116's wrapper; it rebuilds the page, so mgr116's string insert is not needed there).
  Hero: last team colour glow, helmetSVG of the player, flag, name, reason and age, S-span; a gold cup per title with the season
  and a team-colour underline; six big numbers (titles gold, F1 wins/podiums/poles from the archive, starts and legacy from the
  retirement entry). The legend: all-time records held (arRecords top with the gap to P2), best season (most wins), biggest
  title margin, junior titles. Season by season: a bar per S.hist row (height by place, star for a title, junior faded),
  horizontal scroll. The teams: one card per F1 team with seasons, titles and wins (name at the time via t.was). The next
  chapter: principal (featured, same condition as mgr116), rookie (name input, protégé list), new world. The legacy:
  Hall of Fame book (hof-export), export, back up records (the old "Export Hall of Fame" JSON), restore; the device's
  retired careers.
- The retire page calls careerRetire like the old one. RTX.off restores the old page.
- qa/career.js and qa/junior.js fail on 2.64 too; both are retired in qa/all.sh.
- QA: qa/rtx.js (6 checks).

## 2.64.0 (19 Dec 2026): Hall of Fame export, one HTML file (hof160.js)
- Player: "export hall of fame, siapa team dia and staff dia masa tu, compile jadi satu file".
- Button "Export Hall of Fame" under the archive hero (F1 view) and in the spectator Years tab. Saves
  grid-to-glory-hall-of-fame-<name>-S<n>.html (share sheet on phones, download elsewhere). Self-contained page (flags inline,
  no scripts), light/dark, prints to PDF.
- Content: hero with F1 titles/wins/podiums/poles/seasons from the archive (S.career counts junior races too); the driver table
  (S.hist: team, place, team-mate with his place, the team principal and technical director that season); the pit wall
  (S.mgr.hist); one card per champion season (WDC with flag and team, margin over P2, his team's principal, director, engine;
  the WCC team and its principal/director when it is another team); records (arRecords); retired careers (S.hallOfFame).
- Recording: arRecord wrapped, the F1 entry of the season gets st = per team {sh, n, tp, tpr, td, tdr, eng}.
- Rebuild for seasons without st (hofStaff): job records (hist with s/e) of every principal and director at a team or in the
  pool, the people in post now, then pool.ret (a retired person at his last team, backwards from the season before he retired,
  until a known season; marked with a dagger). Engines only from st.
- Player's S22R0 save: staff exist from S8 (S.lead.from). BRE principal S8-S13 not recorded (left with no record kept);
  TD Anders Kjellberg S8-S9 placed from his retirement record. 42 KB file.
- Player (mid-build): "jadikan dia macam file story pack" and "S8 sepatutnya Mei Lin Teoh TP". The button opens the story pack
  modal on a new scope Hall of Fame (hofText: the same book as plain text; Copy, Download .txt as
  grid-to-glory-hall-of-fame-<name>-S<n>.txt, Save as page = the HTML). The story pack modal has the scope button too.
- Teoh: BRE principal S8-S13, out at S14 (Farah Ismail), retired from the pool in S16. lead48 dropped a person's job record on
  retirement (pool.ret kept name, age, season; a pool retiree no team at all). Fix: pool.ret entries keep h = [[from, to, team]]
  (lead48, both retirement paths; guarded line edit). Old saves: S.regReports (rules-change reports, pp.tp/pp.td per team) are a
  source; a person named in a report and in no job record is placed at that team around that season while no one else covers
  it and he is not known elsewhere (dagger). Player's save: Teoh shows at BRE S8-S13 (S12 exact).
- QA: qa/hof.js (9 checks).

## 2.63.0 (18 Dec 2026): heritage teams rescued, takeovers in the manager career (her159.js)
- Player: Brennhart and Valerio are "Mercedes and Ferrari in our universe". Real F1: Fiat bought Ferrari (1969), Dorilton bought
  Williams (2020), McLaren changed owners; the name stayed. Tyrrell (BAR) and Jordan (Midland) were renamed.
- Rule unchanged (7 of 8 in the bottom three plus least money or facilities). In the S21R22 save BRE was bottom three once in
  18 seasons (worst P8), VAL twice (worst P9): a rescue is rare.
- herOf(t): TEAMS[t.id].name in HER.names and never renamed. tkoApply wrapped: the owner, money, staff, director come from
  tko82/own148/opf153 as before, then name/short/colour restored, t.was restored, t.tko.her and t.tko.osh (owner code) set,
  S.tko.list entry to = the same name with her: 1, news head "rescued ... the name stays", kick RESCUE at the end of the winter
  (tko147/own148/opf153 look for TAKEOVER first). ownKind: a heritage team never gets 'race'. tkoPickOwner: an owner holding a
  heritage team is not free. opfOf reads the owner profile by t.tko.osh. tkoPanelNote: "Heritage team ..." line, "Rescued by".
  Sale talk: "needs new owners", "The name is not for sale". Story pack takeover rule names the heritage teams.
- Fix: tkoOn was false for the whole manager career (S.sit carries mgr: 1), so no takeover and no fund walking away after the
  player retired. tkoOn wrapped: in the manager career it reads as if S.sit were not set (HER.mgr). tkoHire never replaces the
  player as principal. In the manager career the news says "Contracts stay" (it said "Your contract stays as it is").
- tko82's news line read ". more engineers" when no director or principal was hired: capitalised.
- Sim S21R22, retire, 12 seasons, 6 seeds: old 0 takeovers in every seed; new 2-3 (FAI S26 in all six; WHI S31 in all six;
  KAZ S31 in two; VAL rescued S31 in one, by a car maker).
- QA: qa/her.js (10 checks).

## 2.62.0 (18 Dec 2026): reliability = power unit + team car (rel158.js)

- Idea from the player: reliability should go with the engine. Real F1 (hybrid era): roughly 40-60% of mechanical DNFs are
  power unit (ICE, turbo, MGU-H/K, battery, control electronics); the rest are the team's car (hydraulics, brakes, fuel
  system, cooling, suspension, wiring). Gearbox sits between (Haas, Williams, Aston buy theirs from the PU maker).
- Model: `m.rr` per manufacturer (power unit reliability, 40-99) and `m.rq` (its standing against the field for the rules
  era, +-8). `t.car.rel` stays the team's own car reliability, developed as before. `relEff(S, t)`: works 0.5 PU + 0.5 car,
  customer 0.6 PU + 0.4 car (REL2.wW / wC).
- Read by: the race failure chance (engine2), the PU-management risk (pu81), pre-season testing (tst110), the old sim (sim.js).
  `puLife` reads the PU alone. `f.mk` = 'pu' | 'car' on a mechanical retirement; the log tag adds the part (radio, pit wall).
  The reason text stays 'Mechanical failure' (relfocus, pu50, focus69, press all match on it).
- Start (rel2Init): rr = the works team's rel (works teams unchanged on day one), else the customers' average; a maker that
  enters after the gate starts REL2.newGap (6) below the field. rq = rr - field mean, clamped +-8.
- Moves (rel2Sync, after devRound and devWinter): rr += the field's mean change since the last sync + pull towards
  (mean + rq + budget term) at 1% a round, 10% a winter. Major rules: rq = 0.5 rq + hash dice up to +-6, pull 50%.
  First version had no rq and a 3%/25% pull: makers converged (Brennhart - Lumiere 8 -> 2.4 in 3 seasons), because most
  makers sit at the mfrPower cap. With rq the gap holds through the era.
- Team page (Car): the Reliability tile and the header show the race number; the tile line reads "Power unit N · car M".
- Gate `S.rel2`: new careers at once; older saves this season if before the first race, else next season.
- Sim, player's S22R0 save, 12 seeds x 4 seasons, AI driving every car:
  mechanical DNFs per car per season: old 0.84, new 0.80 (56% power unit).
  per team per season: old 1.04 (BRE) to 2.71 (FAI); new 1.25 (BRE) to 2.04 (FAI); KES 1.23 -> 1.62 (Lumiere's PU is the
  weakest, and a customer's own reliability work now counts 40%). Brennhart keeps ~8 over Lumiere through 4 seasons.
- Pre-season testing runs inside newProCareer (tst110 wrapper) before rel158's wrappers, so a tstRun wrapper sets the
  gate first; otherwise the first test read the old number and a re-run differed (qa/tst caught it). tst110, pu81 and
  sim.js pass their own S to relEff (relEffOf, which reads the global S, is only for the race loop).
- The car pace card's Reliability tab ranks the race number too (tgPower wrapper swaps each car's rel for the call).
- Tests updated for the intended change: qa/pusmart (risk ratio follows the race number, a customer feels its own
  car's drop at 40%), qa/era (the reliability tile and tab show the race number).
- qa/cpslide: the reliability tab's rank uses the race number. qa/qmid: the 7% line was passing on seed 41 by luck
  (2.61 over seeds 41-45: 6.0 6.8 5.5 7.4 7.5%, mean 6.6; 2.62: 6.3 6.9 7.3 7.3 5.5%, mean 6.7). Testing mileage now reads
  the race reliability, which moves setups and so the seed-41 draw (6.0 -> 7.3). Line moved to 8% (was 9.6% before the fix).
- QA: qa/rel2.js (15 checks).

## 2.61.0 (18 Dec 2026): team principal sack decided in the winter market (sk157.js)

- Bug: with Leadership, `drvNewSeason` -> `mktRun` -> `leadMarket` (the staff market) runs BEFORE `devWinter`. devWinter's
  sack rule (final WCC rank - target >= DEV.sackGap, chance DEV.sack) only set `tp._fire` and posted "part ways ... will search
  for a successor in the winter market", but that market had already run (often re-signing him). He was let go a year
  late, and when the market had just replaced a principal, the new man got the flag. Measured from the player's S21R22 save,
  40 winters: old order 20/20 sacks did not happen that winter; new order 26/26 replaced the same winter, 0 left flagged.
- Fix: a `leadMarket` wrapper runs the same rule first (on the final standings and the season's target, before the
  market's `setTargets`), sets `_fire` and posts the sack news; the market then pays the fee, releases him and appoints
  from the pool with its own "appoint" news. `devWinter` skips its sack loop when `sk2Skip(S)` (one-line guard in dev2.js).
  The player-manager's own principal is untouched (brd119's board rule).
- Load repair (`migrate` wrapper, `sk2Repair`): at round 0, an AI principal still flagged is released and replaced via
  `sk2Appoint` (the market's hiring steps), and his stale season interview news is removed. Mid-season saves are left
  to the end-of-season market. Player save S22R0: Lumière, Stefan Gruber -> Luca Lorenz (all-rounder, 54).
- `SK2.off = true` restores the old order. QA: qa/sk2.js (11 checks).
- qa/rd3 "winter builds the same cars whatever the seed" now compares aero and chassis only (the research build, still
  identical across seeds). The engine column already varied by seed before 2.61 (0.25 between seeds 1 and 6): customer
  engines follow supplier switches and manufacturer budgets, which depend on principal ambition and funds. The old check
  passed on seeds 1/2 by luck; moving the sack earlier only reshuffled the random stream.

## 2.60.0 (17 Dec 2026): abilities change between races (abl156.js)

- Before: `abilityLock` (called from `trainingPrepare` at the first weekend) wrote a season lock, and `abilityEditable` was
  true only at round 0 before that lock or at the season review.
- Now `abilityEditable` is wrapped: also true between races of a running season (round 1..last-1, no `game.live`, and
  `p.mind.locked.key` is not this round's `trainingKey`). A weekend starts when `trainingPrepare` writes `p.mind.locked`.
- `abilityPriority` is wrapped: a change made between races rewrites `p.abilities.locked.ids` with `selectedAbilities(p)`,
  so `activeAbilityIds` and `abilityEffects` use it from the next weekend. A neutral lock (mid-season migrated save) is
  replaced too, so such a save gets its abilities back from the next race.
- Driver page wording: "Locked for this weekend"; help text updated. `ABL2.off = true` restores the season lock.
- Balance: this is a buff. Swapping in Raincraft for wet weekends only is now possible. AI drivers do not use loadouts.
- QA: qa/abl.js (12 checks).

## 2.59.0 (17 Dec 2026): national helmet designs, Malaysia (nat155.js)

- `HNAT` holds national designs ({k, country, n, base, num:[fill, stroke], det, art}). Two for Malaysia: MY1 Jalur Gemilang
  (natMyFlag: 7 red stripes sweeping back to the chin, blue crown, crescent and 14-point star, blue number roundel) and MY2
  Harimau Malaya (natMyTiger: yellow base, black tapered tiger blades, crest on the crown).
- Stored as `helm.nat` on the player's helmet. `helmetSVG` is wrapped: with a known `nat` it draws the national art, the HDET
  detail in the design's colour, the number, the finish and the visor; any other key falls back to the classic helmet.
- Kept out of `HPAT` on purpose: AI helmets pick a pattern by hash modulo `HPAT.length`, so adding to HPAT would change every
  AI helmet. HPAT stays at 21.
- `helmEditorHTML` is wrapped: national designs first under "<country> · national designs", then "Classic designs". Actions
  `hx-nat` (pre-season redesign) and `w8-nat` (career creation); `hx-pat`, `hx-rand`, `w8-pat`, `w8-rand` clear `nat`.
- Adding another country: push entries to HNAT with a new `country`; the editor groups them by country.
- QA: qa/nat.js (13 checks, real clicks spaced past the modal's 650 ms ghost-click guard).

## 2.58.0 (17 Dec 2026): young talent, the team-mate duel against expectation (yt154.js)
- Why: yt113 scored each duel +1 / -1 whoever the team-mate was. Player S21 (Kestrel): Ruben van Dam (24, rating 84.7, pot 86) next to the player lost ~95% of duels, season score -0.55, and lost a ceiling point in 18/20 sims.
- Now each duel scores 2 x (won - e), e = 1 / (1 + exp(-(rating gap) / YT2.k)); implemented as a correction after the old scoring (`a[3] += -tanh(gap / 2k)`) so the two team-mates' sums stay exact mirrors (qa/yt.js). Raw finishes ahead kept in `a[4]` for `ytMateLine`.
- k = 11.75 fitted (log loss) on 2,767 AI team-mate duels from the player's S20R22 save: 4-point gap ~58%, 8 points ~66%. AI team-mate gaps rarely pass 8.
- Sims (player calibrated +0.22 s/lap, the real S20 result): Ruben at Kestrel, duel -0.95 -> -0.44, season -0.55 -> -0.29, ceiling kept 20/20 (old: -1 in 18/20), growth +0.14 -> +0.34. Grid, 8 careers x 6 seasons from S20R22: ceiling moves 124 -> 123 (up +111/+110, down -35/-31), pot 92+ drivers 5.6 -> 5.5, rated 90+ 2.6 -> 2.3 (noise); the player's young team-mates' season score -0.37 -> -0.14.
- Still slightly negative next to the player: the player beats his rating (human skill), which the rating gap cannot know.
- Gate `S.yt2.from`: new careers at once, saves at round 0 this season, others next season. `YT2.off` restores the old rule. qa/yt2.js 9 checks.
- Mentor (career23 careerMentor) unchanged: +1 team-mate relation and x1.03 growth, too small to measure (20 sims: identical).

## 2.57.0 (16 Dec 2026): who the new owners are (opf153.js)
- `OWN_PROF[sh]` = { hq, est, bio, why } for all 15 TKO_OWNERS (6 makers, 4 funds, 5 outfits). `opfOf(t)` by the team's current short code when it has `t.tko`.
- linMeta wrapper writes the blurb (owner, hq, founded, bio, why, which team it bought, the factory town and year) and `m.owner`. tkoApply wrapper adds "Who they are: ..." to that season's TAKEOVER news (only new takeovers; old news is not rewritten). sprTeams adds an Owners block.
- qa/lin.js now 19 checks.

## 2.56.1 (16 Dec 2026): fix, bought teams in the dossier (lin152.js)
- teamMeta returns `linMeta(t)` for a renamed team, so every reader (profile, pdTeamHTML, tgHistory, teamHQMeta, paddock list, own148) gets the factory base and no pre-name records. Before, paddock42 and team28 fell back to the team object (`teamMeta(t) || t`) and printed `t.base` (the car's base numbers) as "[object Object]"; team28 could throw on `base.endsWith`.
- pdTeamHTML and tgHistory also count records under the current name only (`linCut`) and show the Formerly card (dossier: a panel after Season archive).

## 2.56.0 (16 Dec 2026): lineage, a bought team keeps its factory, not its records (lin152.js)
- Before: the profile counted the old team's career seasons as the new team's (titles, wins, History) and dropped the data.js records (teamMeta matches by name), and `t.was` was never shown.
- `linSegs(t)` builds the names a team raced under from `t.was` (from / until). The teamProfileHTML wrapper filters `t.sh` to the current name and gives a stand-in teamMeta (base kept, founded 'S' + first season, no old titles or wins, blurb with owner and factory), then adds a Formerly card per old name (the first one keeps TEAMS[id] titles / wins0 / founded) before the Close button.
- sprTeams appends a Lineage block. Test: qa/lin.js (11).

## 2.55.0 (16 Dec 2026): new cars, new chances (cpt151.js)
- On a major change (merit regs, regMeritOn) `cptRoll` draws once per winter, in random team order: one breakthrough at most (P 0.10, x1.6 if the team prepared, x1.5 if it was outside last season's top 3, max 0.30) and up to two misses (P 0.08, x1.6 if not prepared, x1.5 for the champion, max 0.25). News kick 'NEW CARS' (`n.cpt` 'brk' / 'dud'); `t.dev.cpt = {s, k}`.
- `cptApply` (devWinter wrapper, outermost) moves aero and chassis by +16 / -12 on the car the team will race, after the research and the field reset. Inside the concept (regConcept) the same step was buried: +16 there moved a breakthrough team one place on average.
- Sim, 16 careers x 20 seasons: breakthrough +2.7 places on average, 6 of 36 became champions; a miss -1.5, every champion hit (5 of 5) lost the title. Dynasty length is not changed by it (6.4 -> 7.2-7.7 longest streak, noise): titles follow money and people, not the regs.
- Tried and dropped in this version: eras fixed at 5-6 seasons (RD.majMin/majMax). Sim: longest title streak 6.4 -> 8.1 (max 18), because a major on a timer resets the field to the richest teams before the midfield has caught up.
- Test: qa/cpt.js (11).

## 2.52.0 (15 Dec 2026): owners with an identity (own148.js)
- Before: owner kind was a name; all got TKO.money, the same staff and growth; badges were hashed initials.
- Kind: P(maker) = .45 + .08(prestige-3) + .12 (ever won) - .2 (broke) [+ .3 on a resale], clamp .15-.85; P(fund) = (1-Pm) x (.5 broke / .08 else, 0 on a resale); rest outfit ('race'). Hash of season|team, cached in S.tko.kinds from the first ask (sale talk) so rumour and buyer agree.
- Maker: TD >= 76 (tkoHire), staff +0.04, fac push x1.3 while paid, TKO.money. Outfit: raceMoney 6..2, leadPackage q x1.12 and fail x0.8 while owner. Fund: fundMoney 26,18,10,4,0; quits after 3 straight bottom-three seasons (was 2: 18/32 quit) -> left 0, staff -0.05, OWNERS news, t.tko.quit.
- tko147: quit teams are candidates first, no 7/8 count, no gap, a forced-only winter keeps S.tko.last (distOnly). Sale talk for them.
- 5 outfit owners added to TKO_OWNERS (BRD MOR LIN OKA CAS) with TKO_LIV; LOGO_SYM + TLOGO for all 15 owners under both names (F1 Team / Racing); tkoOwnerName uses o.on.
- Sim 16 careers x 20: 3.3 takeovers a career (0.3 resales); outfit 64%, maker 28%, fund 8%. Outfit P8.0 -> 6.1 by year 5, maker 8.0 -> 5.6 by year 3.
- qa/own.js (5).

## 2.51.0 (15 Dec 2026): sale talk (tko147.js)
- finishRace wrapped: with TK2.warn 4 or fewer rounds left, tk2Watch (past bottom-three seasons + this season's place from teamStandings, low cash or facilities, gap open) -> SALE TALK news once a season per team (S.tko.warn). sure = already need without this season.
- Save S19R8, 2 seeds: R19 news for ASH (up for sale) and ALP (could be sold, P9/P10); both sold in the winter.
- qa/tk2.js (5).

## 2.50.0 (15 Dec 2026): takeover rule (tko147.js)
- Player's S19 save: Alpenwerk P10 P8 P7 P10 P10 P8 P10 (S12-S18), P10 11 times since S3, never sold (tko82 needed bottom two 6 in a row). Ashgrove bottom three 8/8.
- tkoCandidate wrapped: bottom three (TK2.bot) in TK2.need 7 of TK2.win 8 seasons since the team's last takeover, plus tko82's low cash or facilities; sort by count then sum of places. Gap TK2.gap 5 (TKO.gap 10 unused now). TK2.max 2: second candidate kept as S.tko.pend2, applied after tko82's startNewSeason via tkoApply.
- News sub 'after 6 seasons in the bottom two' replaced with the count; tkoPackText rule line rewritten plus the counts.
- Sim 8 careers x 20: old 0.5 a career; final 2.9. Save sim (need 6): ASH -> Solenne, ALP -> Halvorsen end of S19 in 3/3 seeds.
- qa/tk2.js (4).

## 2.49.0 (15 Dec 2026): AI teams run practice (aip146.js)
- Player's own practice: 93% a weekend (S16-S17 setLog of the S18 save); AI got setEng 78% mean (p10 55, p90 98): a standing ~0.09 s a lap.
- setEng wrapped: cars not the player's (aipMine: player driver, or the manager's team) get aipPct = APR.mid 86 + TD (setTDR-50)/50*3 + (sim-3)*1.5 + (fb-80)/15*2.5 + hash +-7 + tstSetBonus, clamp 60..98. Player's Engineer decides and sliders unchanged.
- Sim, S18 save, 12 seeds, player forced to 93%: titles 7/12 -> 2/12, wins 8.0 -> 5.3. Earlier ability sims had the player on setEng (78), so they understated the player.
- Fresh careers 8x3: winning teams 3.42 -> 3.50, top share 58% -> 54%.
- spPlayer note now gives the rival average. qa/aip.js (4).
- Config is APR, not AIP: AIP is the AI pit strategist (aipit80); the first build overwrote it (QA caught dmg, aipit, pw).
- qa/sts takes the first seed where the player finishes; qa/mwk tests the pit wall sheet before running to a call (one seed ran to the flag with no stop left).
- qa/scgap waits 150 s (was 90): with the new setups seed 1 has a train rejoining well back after the SC stops, still closing at 90 s.

## 2.48.0 (15 Dec 2026): spectator screen between principal jobs, call within 5 seasons (spc144.js)
- Player (S18 save, retire to principal): first offer 2 to 7 empty seasons later over 8 seeds (S21 x3, S23, S24 x2, S25, S26); the waiting screen (vMgr) had points tables and news only, though paddock42 has every dossier.
- vMgr wrapped: no team or an offer on the table -> spcHTML (status, next race / run / skip / winter, last race podium + rr-open, constructors with car-pace rank, car pace by part with bar, all drivers with OVR, pit walls sorted by principal rating with contract end, your seasons, news). Rows open pd-team / pd-driver. With a team, the old screen as before.
- Offer card: car-pace rank, last constructors position, prestige, the two drivers (dossier links), team dossier button.
- spcCall after mgrAfterMarket: stage pool, no team, no offer, season N - m.since >= SPC.cap (5) -> spcNeedy (slower half by teamPower, lowest principal rating) releases its principal and hires the player as an offer (m.offer.late); decline uses mgrDecline, the next winter calls again.
- Seasons away chip counts the season under way once round 1 has run.
- 2.48 UI: tabs (SPCT race/teams/cars/drivers/staff/years, A['spc-tab'] -> UI.spcTab), game-styled cards (.spc-* in style.css).
- spl145.js: S.spl {pace [{s, at start|end, p [[id,pace,aero,eng,chas,rel]]}], moves, ret}, recorded in endSeason / startNewSeason wrappers (keep 16). storyPackText wrapper adds ## THE PADDOCK YEARS after STANDINGS on every scope; scope 'years' = latest minus ## RACES. Moves before 2.48 rebuilt from person hist (marked). spPeople manager note replaced.
- qa/spc.js (7).

## 2.47.0 (14 Dec 2026): ask for a lower salary (ask143.js)
- Player (S18 save, OVR 98): payFor caps at $48M; finPayCap = 30% of revenue; ALP, WHI, LUM, FAI, ASH cannot pay it. marketPublish also keeps only the 4 most prestigious candidates (MARKET8.offerCap.f1) before marketOffer checks money, so a priced-out team is never asked: S18 end market = RID, BRE, VOL, VAL (+ KAZ in round 3 after expiries).
- w.ask (this market only) from ASK.levels [1, .85, .7, .55, .4]. marketOffer wrapper: F1, non-programme offers priced at payFor x ask (payFor swapped during the call, only the .75 salary call). askExtra (after every marketPublish and on askSet): teams that could not pay the full salary, can pay the asked one, pass the same scout threshold as marketPublish, and have no offer this market, make an offer (o.priced), beyond the cap. Existing offers keep their pay.
- S18 save, 70% ($33.6M): LUM, FAI, ASH join (WHI and ALP have no free seat and cannot afford a buyout); signing LUM gives a 2-season $33.6M contract.
- Panel above the offers (Full/85/70/55/40, salary, "n can pay"); toast names the new teams.
- Fix: marketAccept refused any offer when wallet < 0 even with nothing to pay (own 0 > negative balance); now only when own > 0. Same in the contract modal warning.
- qa/ask.js (6).

## 2.46.0 (14 Dec 2026): offline play, update bar, shorter What's new (upd142.js, sw.js)
- sw.js (repo root, served beside index.html): page network-first with a 4 s fallback to the cached copy (cache gtg-page-v1), Google Fonts cache-first (gtg-fonts-v1), version.json never cached. Registered only over http(s), not file://.
- build.sh writes version.json {"ver": APEX.ver}. updCheck asks it (no-store) 4 s after start, on return to the front (at most every 10 min) and every 30 min; newer -> #updbar. Update: save + storeFlush, re-fetch './' into the cache, reload (a live race is kept by fnl13's pagehide checkpoint). Later: hidden until the next start for that version.
- chlogHTML replaced by assignment: newest UPD.open (3) entries, the rest in <details>, sticky header with a close button.
- qa/upd.js (9): serves the repo over local http; version.json matches, version order, offline reload after one visit, bar on newer only, Later, Update reloads, What's new folded, close in view after scrolling, top close works.

## 2.45.0 (14 Dec 2026): smaller winter catch-up (wdc141.js)
- Player (S18 save): every winter reshuffled the order (back teams +7.5, top +1.9) and the post-winter spread fell to 4-5, so regs never triggered by spread.
- Tried first: recentre before packages (dvw141, worse: rho 0.51, moves 3.6) and halving/quartering dice, breakthroughs and failures (no effect, rho 0.64-0.69 noise). Stage analysis: only the winter packages drop the rank correlation (0.75); every other winter stage keeps 0.96-1.0.
- Fix: devPackage wrapper, winter packages under chain (chnOn) get size x WDC.size 0.6. Sim (5 careers x 9 winters), size 100/60/40%: rho 0.73/0.87/0.90; teams moving 3+ places 2.0/0.8/0.6; post-winter spread median/p90 4.9/7.3, 5.2/7.8, 6.5/8.1; longest title run 5/9/6.
- Regs 6 x 12 seasons at 60%: 10 majors / 9 minors (was 11/7), gaps 3-5, 16 by spread (was 10), 5 due (was 8), longest title run 6.
- qa/wdc.js (3): inner gain sees 0.6 of the size, winter moves less, in-season unchanged.

## 2.44.1 (14 Dec 2026): regulations judged after the winter (rdw140.js)
- Player (S17 save): the field looked broken at the end of the season (spread 10.6, major due) but was close after the winter (4.4-5.5). The old decision (regdyn100, before the winter) read the in-season spread, which the winter (balance chain, research, new cars) mostly undoes.
- Sim 6 careers x 10 seasons: end of season median 6.9 / p75 8.5 / p90 10.0; after the winter median 4.3 / p75 5.3 / p90 6.8, loosely linked.
- rdWinter runs after the whole winter (last file in the build, outermost startNewSeason wrapper), for N+1 (same target year and notice as before). Major: e.next = N+1 and worldEra(S, N) announces; minor: news pushed here (rgAnnounceMinor needs regMinor = season + 2). RD.minor 5.3, RD.major 6.5. regdyn100's pre-winter wrapper removed; rdDecide/rdAfter stay defined but unused.
- Frequency, 6 x 12 seasons: new 11 majors / 7 minors, gaps 3-5; old build 11 / 6. User's save: 5 winters, 4 no change, 1 minor (was a major for S19).
- rdLine: "judged on the new cars after each winter" and this season's starting spread (rdyn.start), not the live in-season spread. qa/regdyn.js: rdSpread stubbed to the post-winter value; minor case 9 -> 6; new check (22).

## 2.44.0 (13 Dec 2026): staff and operations facilities (ops139.js)
- t.ops {men, sco, mkt, q} on the player's team (stays with the team). OPS.cost [_,4,7,10], races [_,3,5,7]; uses fblAllow (shared 40% allowance), money off fund and cash. Round 0 = ready at once; a build left at season end finishes lazily in opsOf.
- Mentality: foAfterRace wrapper gives back OPS.men x level of any fall for your drivers. Sim (10 seeds x 2 seasons, level 3 vs 0, bonus off): form 57.1 vs 53.9, team place 9.20 vs 9.30, points 13.8 vs 11.4: a small edge, as for the bonus.
- Scouting: opsPot range width OPS.sco [_,5,2,0] placed by hash; drvMarket wrapper (level 2+) puts the best two aged <= 23 into the top 10. Chips on the Drivers market cards, the best one marked "scout pick".
- Marketing: OPS.mkt (3%) x level x sponsor total / rounds paid each race (cash, spxBonus, paidSp, like spxRace). Payback: level 1 about 2 seasons, all three levels about 3.3.
- AI teams have none of this; no rnd(). QA: qa/ops.js (12).

## 2.43.0 (13 Dec 2026): driver race targets and bonuses (dtg138.js)
- Target K = round(evaluationExpected().expected) per driver, fixed per round (S.mgr.dtg.t). Judged in a finishRace wrapper before the race is filed (DNF = miss); the form lift is added after foAfterRace (x sqrt((100-f)/50)).
- DTG: std 1.5% of pay (min $0.1M), big 3% (min $0.2M); form +1.5/+3; loyalty +0.5/+1 per paid hit, cap 12, half carried. Loyalty is added to drvAnswer's appeal for renewals of your own drivers (DRV.loyal is 10, +30% pay is +12).
- Sim (8 seeds x 3 seasons, manager mode, mostly back-of-grid teams): targets met off 63% / std 62% / big 59%; paid $2.7M / $5.2M a season; form 54.9 / 56.6 / 56.9; team place 9.17 / 9.00 / 8.96 (noise). So the money buys loyalty and a little form, not results. Default level std (old saves too).
- Player's team only; AI untouched; no rnd(). QA: qa/dtg.js (15).

## 2.42.0 (13 Dec 2026): Drivers and Money tabs in the HQ style (tab137.js)
- mhqDrv and mhqFin reassigned (gol133's mhqFin wrapper folded in: objective card built here, golSpCard restyled). Same actions. Market tier: 85+ gold, 75+ silver. Patience gauge with the keep line. Partner tiles from t.spxP with spxStatus. QA: 5 checks added to qa/hqx.js (25); mui's board check reads "patience" (the gauge label is in the SVG).

## 2.41.4 (13 Dec 2026): HQ on a par with the Staff tab (hqx135.js, third block)
- The user rated Staff as the bar and HQ below it: the difference was the plain white cards. Third block reassigns mhqHQ with hq3Drivers (rating cards in the team colour, old hqx-dr/hm classes kept for QA), hq3VS, hq3Missions, hq3RD (reads the mhqProjMini markup: name, hours, % and ready parts), recap and feed restyled by class swap, a striped sim button. QA: 1 check added to qa/hqx.js (20).

## 2.41.3 (13 Dec 2026): more show on HQ (hqx135.js, second block)
- Own race hero `hqxHero` (keeps `data-act="pw-go">Race weekend →` so mwk125 still swaps it to mw-go0), recap `hqxRecap`, season trace `hqxTrace` (team points summed per round from S.rr, ranked, ties by id), `hqxH2H` (finishing order, DNF counts as 99). Staggered entrance and the P shimmer only without reduced motion. QA: 4 checks added to qa/hqx.js (19).

## 2.41.2 (13 Dec 2026): Staff tab in the HQ style (stf136.js)
- `mhqStaff` reassigned; it calls crwCard and fblCard itself (their mhqStaff wrappers are overwritten, by design). Rating cards by tier (`stfTier`: 80+ gold, 65+ silver), TD market as a scroll-snap row with the difference to your director, factory staff gauge, fblCard wrapped in `.stf-bp` (blueprint grid, level pips replacing the "x/5" text), winter money as a 2x2 segmented control (same off-inv action). QA: 6 checks added to qa/hqx.js; mui's director check accepts "Tech director".

## 2.41.1 (13 Dec 2026): manager HQ in broadcast style (hqx135.js)
- `mhqHQ` reassigned: mhqNext hero, then a garage banner (carSVG, P-place like a TV graphic, gap to the team ahead, HUD owner/cash/sponsors), missions (sponsor goal + board objective from gol133), driver cards (number watermark, helmetSVG, OVR, last five results from S.rr), the R&D mini, a timing tower and the paddock feed.
- Bug fixed: the old inbox took `S.news.slice(-4)`, but news7 unshifts, so it showed the four oldest stories of the season. The feed now takes the first four.
- Font shorthands use var(--disp)/var(--mono)/var(--body) (a `font:` shorthand with `inherit` as family is dropped by the browser). QA: qa/hqx.js (9); mui and gol HQ checks updated to the new markup.

## 2.41.0 (13 Dec 2026): facilities you build (fbl134.js)
- Manager step 5. Player's team only; the AI keeps fac90's winter rule. Same money rules: $10M a level, at most `FAC3.maxShare` (40%) of the R&D fund a season (`fblAllow`, the winter auto spending counted), paid from fund and cash (the fund also drives the in-season development rate).
- Projects `FBL.sz`: small +0.5/$5M/3 races, big +1/$10M/6 races, one per part. At round 0 done at once (the winter's work, like the AI). In the season the part is `FBL.dis` 0.25 lower until done (`fblRound` after `devInSeason`); a project still running at the season end lands in the winter after the ageing (`fac4Team` wrapper). Winter plan 'auto' (board builds, as before) or 'manual' (fund set to 0 for the rule's call, so nothing is spent).
- Sim (6 seeds x 4 seasons, a weak team): auto P8.67, facilities 1.32; buying the full allowance every pre-season P8.75, facilities 2.03; buying at round 9 P8.96. Bigger facilities, but the money comes out of car development, so no free lunch.
- UI: Staff tab card (allowance bar, a row per part with +0.5/+1.0 orders or a build progress bar, winter plan); the old level rows of "The factory" card are removed there. QA: qa/fbl.js (11).

## 2.40.1 (13 Dec 2026): focus counts less
- `FOC.pace/quali/risk/race` 0.20/0.25/0.40/0.6 -> 0.14/0.17/0.28/0.42 (focus69.js, set by assignment after FOC). The curve `foCurve` is unchanged, so focus 50 is still neutral and the middle band still barely moves; only the size at the ends shrinks, for every driver.

## 2.40.0 (13 Dec 2026): board objectives and sponsor race goals (gol133.js)
- Manager step 4. Sponsor race goal for every F1 team every round (`golGoals`, hash picks, no rnd): top K / both cars top K / best grid top K / beat the rival (closest car on power). K tables (`GOL.top/both/grid`) are the median for each power rank from a 36-season sim, so goals hit about 55% (sim 10 seeds x 3 seasons: 57% for top/both/grid, 38% for beat, which pays x1.3).
- Bonus `GOL.bonus` 0.7% of the team's yearly sponsor total per goal met. Fresh deals cut by `GOL.dealK` 0.92 (partner renewals pass their old value as share and are not cut twice). Money neutral: total sponsor income per team-season $115.6M (2.38) vs $115.4M.
- Board objective for the player's team (`golOb`, picked at the first look each season with the power rank then): wins/pods/q3/pts counts (medians, scaled to the calendar) or beat the closest car (a closer car above is swapped half the time for the closest below; chasing the next team up was met 3 in 10, holding off the next one down 8 in 10, the mix 54%). Judged in the winter before the board's verdict (`leadMarket` wrapper): +6 patience and $3M, or -4.
- UI: HQ sponsor card, Money tab (objective ring + sponsor goals with one dot per round), the strategy page and the race result strip. QA: qa/gol.js (15).

## 2.39.0 (13 Dec 2026): pit crews (crw132.js) and named AI parts (apn131.js)
- Step 3 of MANAGER-DESIGN.md cut down with the player: no head of aero (the TD designs every part) and no race engineers (the AI has none; adding them for one team breaks parity). One addition for all teams: the pit crew.
- `t.crew = { r, n, sum, best, bad, hist, plan }` on every non-spec team, start 30 + 5 x prestige +-8 (hash). `crewTime(car, real)`: mean -(0.4r - 0.075), spread x(1.2 - 0.4r), wrong 0.095 - 0.05r (r in 0-1); team character bonus kept. `real` only for the stop itself (engine2 line with `f.hold`, sim.js quick race), so strategy estimates are not counted.
- After each round (`devInSeason` wrapper): r += low -0.4 / std 0 / high +0.5, +3% pull to the base, +-0.3 hash; cash -0.35 (high) / +0.2 (low). AI: low if under 6% of its fund is available, high if over 20% and (prestige >= 7 or 6 under its base), else standard. Manager: `S.mgr.crw` (auto = the AI rule).
- Sim (crwsim2, 5 careers x 3 seasons, both builds): grid average stop 2.787 s (old 2.815), prestige 1 vs 10: 2.91 vs 2.66 s (old 2.89 vs 2.73); points by prestige unchanged in shape. First draft (base 10 x prestige, 0.5 coefficient) gave a 0.75 s spread and every AI on low at season end: cut.
- Named parts: `devPackage` log entries and upg/upgf/rumour news get `pn` from `apnPick` (hash; big = largest part of the rating, rushed = smallest). news7 uses `n.pn`, your team's report line says ", new <part>". qa/apn.js proves the cars and the dice are identical with and without names.
- UI: Staff tab crew card (rating ring, average vs grid, best, chance a stop goes wrong, three plans, auto, top crews).
- QA: qa/crw.js (10), qa/apn.js (6).

## 2.38.0 (12 Dec 2026): car parts for the manager (prt129.js), step 2 of MANAGER-DESIGN.md
- Your team only (`prtOn`: manager save, Pro, `!S.mgr.noPrt`); the AI keeps dev2's single project. State `S.mgr.prt = { s, rc, des, ready, q, inst[2], made, fit, msg, n, fails }`, reset each season.
- Work: dev2's `devInSeason` still adds `t.dev.prog` (rate, staff, factory, research share); the wrapper moves it into `des.done` and the AI threshold returns 1e9 for your team. Parts: hours 1.0 to 2.0 (x40 shown as hours); rushed = 75% of the hours.
- Tunnel: `devPackage` with the part's rating, size `DEV.pkg*hours/DEV.std*focus`, fail odds x focus (safe 0.6, aggressive 1.5), rush 1.45, big (2.0 h) 0.75; `engShare` held back until fitting; the rating is restored, the gain kept on the item with a shown estimate. Failure (g<0) shows only after the first race with the part (`fit[].fr`, `seen`).
- Build per car: AI price x0.55 per car (both cars 1.1x), express x1.5 fitted at once; normal fits after the next race (`q[].at`, race count `rc`). Undecided after one race: built for both cars when money allows.
- Fit: `inst[car][k] += g`, `t.car[k] += g/2` (team rating = mean of the cars). `carPerf3(team, c, on, d)` adds `prtDelta` (profile-weighted car offset); race cars carry `relOff` for failures. Call sites in engine2 (race, quick quali) and quali2 pass the driver.
- Winter: factory parts fitted, design hours into `t.dev.prog` (the AI's 0.5 carry), unbuilt designs lost, cars equal again.
- UI: Car tab = the cars (per-car ratings, part chips, "?" until raced; unseen parts shown at the tunnel number everywhere), design office (part tiles, focus, rush), factory (build per car), engineering reports, the grid card, next year's car, shelve. HQ mini card shows the design.
- Sim (prtsim, auto play, 2 seasons a career): 20 seasons 7.87 vs old 7.45; 40 more on other seeds 7.16 vs 7.32; all 60: 7.40 vs 7.36 in-season gain. Money spent 39.0 vs 37.4 (two cars cost 1.1x). First version without on-track failure gave 8.61: fixed by failures showing on track like the AI's.
- Look (prv130.js, same data and actions): garage hero with `carSVG` and part markers (`PRV.at`), per-car meters, wind tunnel ring with moving air lines (reduced motion: still), part tiles with a code badge per rating colour and a size pip row, "Biggest gap" on the rating furthest behind the best car, focus cards with `qvPips`, blueprint factory cards, report feed, grid strips with every team's dot, next year split bar. Part text is honest: rating + step size only (front/rear wing and floor all raise aero; no per-part effect yet).
- QA: qa/prt.js (17); qa/mui.js Car check and the old timing lever (now tested with the office off).

## 2.37.0 (12 Dec 2026): manager weekend pages in the driver weekend look (mwv128.js)
- `vMwFp`, `vMwQ`, `vMwStrat`, `vMwRes` replaced by assignment; `vMw` wrapped so every step except the race renders `mwvHead` + `.mwv` with the driver pieces: `qv-banner`/`qv-steps` (5 weekend steps, or Q1/Q2/Q3/Grid in quali), `tg-head` cards, `qv-opt` + `qvPips`, `qv-row`/`qv-cut`/`qv-gap`, `qv-start` + `qv-gridcard`, `sg-plan` + `sgLine` + `sgRuler`.
- Same actions and state as mwk125; new action `mw-qfull` (key rows / all rows in the quali timing).
- Strategy: one "Fastest" per driver (first plan within 0.05 s); later ties read "Same time".
- QA: mwk check 19 (the look on practice, grid, strategy, result).

## 2.36.1 (12 Dec 2026): fund bar hidden at the cost cap
- `finStatus` returns k 'cap'; tgFactory/finHTML/finCardHTML used k as a CSS class, and the global race caption rule `.cap` (absolute, opacity 0) hid the block. The class is now 'atcap' (key unchanged for garage46).

## 2.36.0 (11 Dec 2026): one-screen live race (mwr126.js)
- Replaces `vMwRace`/`mwPaint` from mwk125 by assignment (no new duplicate globals). Fixed full-viewport `.mwr` layout; landscape grid under 560px height.
- New actions: mw-cyc (cycle a mode auto→save→std→attack), mw-pick (tyre picker), mw-cb (answer a call: both/one/stay/to/ok, tyre from `mwrSug`), mw-sheet (menu), mw-noop. mw-go now waits 2.6 s for the lights unless you act first.
- Light theme like the driver race (user asked for it over the dark draft): reuses `.rfull`, `.lapno`, `.rmapc`, the rm-* map classes, `raceWeatherHTML` (with a stand-in `R.p`) and the `.frad` radio card. Also replaces `mwDraw` (labels of the two cars kept apart, lap progress bar).
- Pit wall sheet in src/mwp127.js (replaces `mwrSheet`, key via `mwpKey`): tabs strat/ord/tim/rad, actions mw-shtab, mw-tw, mw-plap (next stop ±1 lap, kept before the stop after it and the last two laps), mw-pcomp (cycle S/M/H, or I/W in the wet). Stints recorded by a `mwTick` wrapper in `M.stints`.
- Next: bring practice, qualifying, strategy and result to the same driver-race look.

## 2.35.0 (11 Dec 2026): manager race weekend, step 1 of MANAGER-DESIGN.md (mwk125.js)
- `UI.mw` holds the weekend (in memory; only the weather is saved in `S.mgr.mww`, so a reload restarts from practice with the same forecast).
- Practice: sliders per car (set91 `setEngSliders` start), feedback from `setAcc`/`setZ`, programme via wk121 `wkSetProg`. A qkInit wrapper rescores the player's two cars from the sliders (base time, setupD, setupW, setPct).
- Qualifying: `qkSession` x3, run plan and tow via wk121 `wkSetQl`. Race: `makeRace2` + pit wall helpers (pwSet/pwBox/pwStay/pwOrder/pwFinish); strategy options from `lossAt`/`plannedWear` (`mwPlans`), pick sets `f.comp`/`f.plan`.
- Live loop: requestAnimationFrame, partial repaint by id; `mw-next` runs to the next call. The HQ button now opens `mw-go0`; `pw-go` still exists but nothing links to it. Weekend plan card removed from the Drivers tab.
- QA: qa/mwk.js (17 checks). qa/mui.js, pw.js, wk.js point at the new button.

## 2.34.0 (11 Dec 2026): manager HQ, phase 1 of the redesign (mhq124.js)
- User verdict on 2.32: home cluttered and wordy, race not like the driver weekend, office a mess with no proper staff or car pages. Ref: management-sim genre layout.
- New render for stage 'tp' (mhqOn = offMyTeam): hub6 layout (snav/hmain/bnav) with UI.mtab hq/car/drv/staff/fin. vMgr (and ui123 tabs) now only serve gap/pool/offer stages.
- New lever: S.mgr.cd.tm (auto/early/std/big) wraps devThresholdLead/devThreshold for the player's team (1.0/1.5/2.0). Shelve = the AI shelve rule (bank += DEV.bankK + prog*0.3, banked) after a confirm tap.
- Drivers tab rebuilt from drvState/drvMarket (UI.mhqY years); weekend plan kept in a <details> until the race weekend rebuild.
- Phase 2 (next): race weekend for both cars like the driver weekend (practice, qualifying, race live view, result) to replace the pit wall cards.
- QA: qa/mui.js rewritten for the HQ (12); qa/mgr.js, wk.js, stp.js read the new screens.

## 3.9.0 (29 Dec 2026): you pick your sponsors (src/spo226.js)
- From the last race until the winter the principal's team gets 2-3 offers for every deal that ends (contract up, or it walks away over the results): `spoSlots(S,t)`, pure, from `hashS`. Kinds: stay (= the renewal of `spxWinter`), new, res (pay 65%, goal = last place or 2 harder than normal, money a podium/win or points finish set so last season pays 47% of the full deal), bld (pay 70%, goal in the middle, builds every winter, 90% of the money held back at $10M a level), safe (buildings at the top: 85%, goal 2 easier, 4 years).
- Picks live in `S.mgr.spo = {s,t,p:{oldName:deal}}` and are used by a wrapper round `spxWinter` (`spoPre`/`spoPost`); no pick = the old winter to the last number (tested). Deals carry `k`, `ref`, `pay`, `b`, `add`.
- Why not simply more money: above the $80M cap only 20% counts (S29 save: +$20M gives +$4M, -$20M costs $25M).
- S29R22 save, 16 full S30 seasons per option (auto): stay 275 pts, results 287 (+$23M race money), building 305 with simulator 2.6 to 3.8 and factory 3.1 to 4.0, but only $17M cash left instead of $50M. No option is clearly best.
- QA: qa/spo.js.

## 3.10.0 (29 Dec 2026): pages for drivers, teams and scouting files (src/pg227.js, src/p3/pg.css, prefix q7)
- Manager career with the 3.1 screens only (`pgOn()`), computer and phone. `P3.st.pg` is the trail ({k:'d',u} / {k:'t',l,i}); the page is drawn instead of the tab while the trail has entries. Every old way in (`pd-driver`, `prof`, `pd-team`, `tprof`, `season-team`, `world-driver`, `sct-open`) is redirected; menu and tab actions clear the trail. The driver career and `P3.on = false` keep the popups. Staff still use `pd-staff`.
- F1 race drivers: `sctBase` is 3 (known). Everybody else has a file: level 0 bands and black bars, 1 rating and one note, 2 attributes, 3 all. "Drives like" (`pgLike`) = nearest F1 driver by the shape of the six attributes; notes come from the best and worst attributes.
- `sctTidy` frees scouts from drivers who are known, on the F1 grid or gone. `sctRace` tells you when a file is complete. A full file narrows `p3Reach` to about one point for drivers up to 25. `sctSeason` = one market story with the best three F1 drivers whose contracts end.
- `p3Pump` paints the pictures of the open page first.
- QA: qa/pg.js; qa/sct.js follows the new season story.

## 3.10.1 (30 Dec 2026): your record at every track (src/thk228.js, src/th13.js)
- `S.th[ci]` was cut to the last 25 seasons, so from S26 on "Your record here" lost a race every week. Now `TH_KEEP` (200).
- `thkFix(g)` runs once per save (`g.thFix`): missing seasons come back from the driver's season reports (`evaluation.races`: circuit, finish, retirement), winner, pole and grid from `S.rr` and the races kept at retirement. A retirement has no circuit in its report: full result, else the same round a season before or after. Unknown stays null (`bk: 1` marks a restored entry).
- Checked on a real 20-season career: the tracks add up to the archive's F1 starts, wins and podiums, and match an older save of the same career race by race.
- QA: qa/thk.js.

## 3.11.0 (30 Dec 2026): a new deal for the technical director (src/tdk229.js, prefix tdk)
- Why: a principal could buy a director out but not keep one. S30R6 save: the director stayed in 17 of 100 winters, and "Winter money" on Director changed nothing.
- In the last year of the contract (`tdkOpen(S)`) the side panel of Team > Staff (phone: the sheet) offers pay (fair, +20%, +40%) and 1-3 years. `tdkAnswer` scores the offer with the market's own `leadScore` against the best offer from the teams whose director's contract also ends, no dice. Fair pay is never below what he has.
- State `S.mgr.off.tdk`; the deal goes in just before `leadMarket`, and `p.keepS === N` keeps that person out of retirement, walking out, dismissal and buy-outs for that winter (three guards in lead48.js). No deal = the old winter to the last number (tested).
- QA: qa/tdk.js.

## 3.12.0 (31 Dec 2026): a page for every technical director and team principal (src/stp230.js, styles in src/p3/pg.css)
- Same trail as 3.10.0: `P3.st.pg` also takes `{k:'s', r:'td'|'tp', n:name}`; `pgGo`/`pgView` in pg227.js know it. `pd-staff` and `sprof` go there when `pgOn()`; the driver career and `P3.on = false` keep the popup.
- `stpPage`: hero, `stpGrid` (the ten on the grid, a free person stands between them), `stpRate` (from `p.rh`), places of the teams (`stpYears`, from `t.sh`), former driver (`p.exd`), `stpDo` (approach, new deal), `stpVs`, jobs (`stpJobs` joins contracts with the same team).
- `exd.w` also counts F2 and F3 wins; `stpWins` takes them off when the driver record is known. `exd.st` is not reliable (0 for some), so seasons are shown instead of starts.
- A retired driver who is a principal has a way to the new page from the driver page.
- Words are neutral on purpose (staff can be women or men); qa/stfpage.js checks for he and she.
- QA: qa/stfpage.js.

## 3.13.0 (31 Dec 2026): career slots (src/store60.js, src/slt231.js; styles "Career slots" in xt.css and en.css)
- Slot 1 is the old key (`apex-karier-v1`), so nothing is converted and an older build still reads it; slots 2 to 4 are KEY + ':2' to ':4', in IndexedDB and in the localStorage fallback. "A localStorage save wins at start" and the emergency copy (`storeFlush`, `STORE.fly`) hold per slot.
- `STORE.cur` = the selected slot; `loadSave()` and `save()` always mean that one. Index in localStorage `gtg-slots` {cur, t: {slot: last played}}, checked against the database at start and by `storeScan` (other tabs). Slots the index knows count as used when the database cannot be opened, so nothing is written over them.
- A page that starts or loads a career calls `slotNew(draft)` just before `S = ...; save()`. It points at a free slot; with none free, or for a retired driver who goes on in the same world (`draft.source`), it stays on the selected one, and `slotClash(draft)` gives the career that would go, for the warning.
- `save()` with no career loaded writes nothing (it used to write "null").
- Continue on another career than the one this page has played reloads the page (`sessionStorage gtg-go`), so no page state or cache leaks between careers. Picking a slot sets S = null.
- `SLT.mini` keeps only what a card needs of the other careers. Same career = same `career9.worldId` + `playerUid` (`sltSame`).
- Fixed on the way: on a PC, loading a file straight from the menu before Continue failed with "not a save" (p3eModal needed S).
- Class names: check them before use (`zrw`, `zpo`, `zsd` were taken).
- Next in the plan: a new driver from the manager's world. The mockups are approved: a button on Home after the last race, a page with "a new driver, 16" or a young F2/F3 driver (ratings as the scouts know them), into a new slot.
- QA: qa/slots.js; qa/nudge.js now expects a question only when all four slots are used.

## 3.14.0 (31 Dec 2026): a new driver in the manager's world (src/nwd232.js, src/career23.js; styles in xt.css, en.css, home.css, ph.css)
- `nwdMake(G, uid, name, arch)` copies the manager save, runs the principal's own winter on the copy (`endSeason`, `startNewSeason`) with its own dice (`nwdSeed`, so it does not tell what the real winter brings), turns the old player into an AI principal (`me` goes, `you: 1` stays) and calls `careerBegin`. The manager save is only read (tested letter by letter).
- `careerBegin` is the second half of the old `careerSuccessor`, now shared by both ways. `careerCarry` takes EVERY field of the world along except `CAREER_OWN` (what belongs to the player), so a new world field survives without work; a new PLAYER field must be added to `CAREER_OWN`. Before, the retired driver's successor lost staff, archive, awards, track history, makers and rules.
- `careerSeat`: the driver you picked always has an F2 or F3 seat after the winter, also when that winter took him to F1, to the reserves or out.
- `S.nwd = {v, s, in}`: in F2 and F3 the F1 staff market does not run (as in every career), so on arrival in F1 `nwdArrive` adds the years to their age (contracts that ran out were already renewed by the old code); `nwdPlaces` writes the F1 team places each season.
- The page (`UI.screen = 'nwd'`) is step 1 of the creator and works on `UI.draft` with `source = S`; helmet, team and contract are the old steps. Signing takes a free slot or refuses, then starts a fresh page.
- Simulated: 4 careers of 8 seasons (S4 and S30 worlds, new and taken over): the world stays valid; the old self kept the job, moved to other teams or went back to the pool.
- Not there: a way in from the page between jobs (no team). On a PC the driver career still has the older look.
- QA: qa/nwd.js.

## 3.15.0 (31 Dec 2026): buy a team (rules src/own233.js, pages src/own234.js, styles src/p3/by.css)
- Step 3a of the plan. Who is for sale is the takeover rule itself (`ownbSale`: tk2 rule with this season's table, or owners who quit), so buying takes the place of a sale that would have happened. `ownbBuy` after the last race takes the money (`S.wallet`) and leaves `S.mgr.buy`; `ownbTake` at the end of `startNewSeason` makes it yours, like `hhTake`. Undo until the winter.
- `S.mgr.own` = {t, s, price, put, bank, loan, pay, car, inS, out, hist, y, warn, bust}. `y` is the season: `tot` (what it brings and costs) and `got` (done so far); `ownbRace` moves 1/n after every race. `t.fin.cash` is only the car money of this season (`own.car`); in the winter what is left goes back to the bank, and `finSeason` gives exactly `own.car`, without the floor and the cap curve. The prize money the game pays into the fund during a season is taken out again (`paidPz`), so it is not paid twice.
- `t.tko = {kind: 'me', me: 1}` marks the team; `hide` keeps it out of the takeover rule. A sold or bankrupt team gets `t.tko.quit`, so the old rule finds the next owner in the winter. `t.liv.own` goes when they rename it. Badges are kept by name in `S.bdg` (also for former names, and in a new driver's world).
- An owner: contract `con.own` (pay 0, never ends), no board patience, no goals (`golOb` null), no calls (`tprWatch`, `hhTarget`), no retirement by dice.
- Going bankrupt in the middle of a race weekend: `own.bust` is only a mark; `ownbBust` runs when Home is drawn, or before the next race.
- `mgr.sal`: from which season a principal saves wages (`OWNB.net`), one ledger line a season.
- Simulated with an average principal and $50M a year for the car, three different teams, two runs each, five seasons: bankrupt 4 of 6 with $60M, 3 of 6 with $100M, 0 of 6 with $150M (bank between 0 and 90 by then).
- The user's save (S30, round 12): the rest of the season and the winter are the same byte by byte as in 3.14.
- Next, 3b: sell shares (below 50% the investors can vote you out), four or five hard owner decisions a season, one big project at a time. Money above the car cap has no use yet; the project is meant for it.
- QA: qa/buy.js.

## 3.16.0 (31 Dec 2026): the owner's year (rules src/own235.js, pages src/own236.js, styles at the end of src/p3/by.css)
- Step 3b of the plan. `S.mgr.own` got `sh` (investors {k, p, m, w, paid, got}), `dq` (the season's questions), `rec` (yearly income), `pj` (the project), `paint`, `engpre`, `agm`, `voted`. `own3(S)` adds the fields to a 3.15 save; a season under way gets no questions.
- Shares: `own3Worth` = what the team would sell for (60% of its worth in the bottom three, else 85%), so buying cheap and selling a part at once brings nothing. A sale goes into the bank, buying back is paid from home. `own3Div` in the winter; your own way out stays `ownbOut`, now half of YOUR part of the profit.
- The vote: `own3Agm` after the last race (moods first, `own3Move`), `voted` is only a mark; `own3Oust` runs when Home is drawn, or before the winter. The team keeps name and colours, `t.tko.inv`.
- Questions: `OWN3_Q[k]` = can / w (words) / fx (effects of both answers). `own3Do` carries fx out, `own3Line` writes the page from the same list; qa/own3.js checks that nothing else changes. A new question needs only an entry there. Which one comes is a hash, not the game's dice.
- Projects: `OWN3_PJ`. `t.fac.big` stays with the team. Own engine: a maker in `S.mfr.m` with `home`, pinned so it never leaves; it starts at the team's present engine. The race school works through getters on `ACD.slots` and `ACD.grow`.
- `OWNB.bonus` [150, 0.6]: 60% of the income above $150M goes to bonuses. Without it a top team piled up $70 to 210M a year.
- Simulated, 8 seasons each: a team in the middle makes -5 to +50M a year with a project always running; a back team that sold 60% was voted out in 3 of 4 runs with random answers. A team that starts at the top still saves $50 to 100M a year.
- Next, step 4: hire your own principal. Agreed with the user: an owner who is not the principal does not control the race (no pit wall, setup, drivers); watching is possible but not needed; the season jumps from decision to decision; the owner can sack the principal or take over again.
- QA: qa/own3.js; qa/buy.js runs without questions.

## 3.16.1 (1 Jan 2027): champions before the last race (src/clinch53.js, src/cln237.js; styles `.chp9` in home.css and ph.css)
- `clinchDone(list, max, left)`: a lead of exactly what is left counts when every rival who wins all races left still has fewer wins; after the last race the table is final.
- The check never ran in a manager career (`S.sit` is always set there). It now keeps the result in `S.mgr.clinch`. The team orders (to71) read `S.clinch`, which stays empty in a manager career, so no race changes. Filling it too was tried and taken out again: it gives other races (and qa/mgr.js and qa/fce.js then meet another world).
- `migrate` checks once for a save in the middle of a season (`late`: no count of races in the words).
- Home: `clinchPill`. News and story pack as in the driver career.
- QA: qa/champ.js.

## 3.16.2 (1 Jan 2027): faces stay (src/fce225.js)
- A driver who left the grids freed his face, a junior got it, and when he came back the junior (lower in the line) had to change. In `fceN`'s map there is now `g:<id>` (last season on a grid; the face is the last choice for others for `FCE_KEEP` seasons) and `h:<face>` (who has it; he wins against a twin). Faces of region L are the third choice for W.
- 9 careers of 4 seasons: 8 changes of an active driver and one pair of twins before, none after. A driver who came back had another face 2 times in 14 (102 faces for about 76 drivers plus those who are away): more faces would be the only cure.
- QA: qa/fce.js.

## Built in 3.17.0 (1 Jan 2027): the kart club (src/krt238.js rules, src/krt239.js pages, src/p3/kt.css, qa/kart.js)
- Paid from `S.wallet`, state in `S.mgr.krt` (`kids`, `L` the three of this winter, `out` who went to F3, `pick` season answered, `c` coach 0 to 2, `shut`). Separate from the team academy (acd166) and from the big project "Race school" (own235).
- The three children come from a hash of the career and season (`krtDice` puts the game's dice back). Potential is the draw of `newJunior`. The range of stars is `KRT.coach[].sp` wide, one narrower each winter, at least one star wide; the truth is inside and a narrower range lies in the wider one.
- At 16: `krtBefore` fills `krt.q` before the winter, `worldRookie` (F3, not first) gives those out first, `krtAfter` puts in anybody left and pays the coach. Without a club nothing is drawn and nothing changes.
- `d.krt` stays on the driver: 1 on their own (always yes to you), 2 through the academy (yes only while `d.acad` is your team). `drvPay` x `KRT.pay` for both. Scouts know them fully.
- Measured, 12 careers of 18 seasons: of the children five seasons after F3, about a third had raced in F1.
- Pictures `car_kart` (red, green, blue like the cars) and `bg_kart` were made by the player.
- Story pack: `## MY KART CLUB` (`krtPack`), only when there is or was a club; the coach's range, never the real potential.
- 3.17.1: on a phone `.krx` must not shrink (`flex:none`), or its cards run over the bottom space of `.qm`. qa/kart.js checks the gap.

## Built in 3.18.0 (2 Jan 2027): only the owner (src/own240.js rules, src/own241.js pages, src/p3/o4.css, qa/own4.js)
- `S.mgr.own.tp` and `S.mgr.own.me` (you as a person) exist while somebody else is the principal; `S.mgr.stage` is 'owner'. `mgrTeam` and `offMyTeam` are null then, so the team is run by the AI code of every other team. `own4(S)` is the question to ask. `mgrPerson` gives `own.me`.
- `OWN4.view` is on only inside `render`: then `offMyTeam` gives your team, so the shell, Season and the kart club draw. Actions run with it off.
- First hire waits for the new season (`own.next`, `own4Start`), a change after that is immediate. Nobody sacks or buys your principal (target 99 during `leadMarket`, `hhTarget`), they only stop by age.
- Limits: `own.car` as before, `own.dcap` replaces `leadDriverBudget`. Questions about a driver's mood and the race school are off.
- Watching: `own4Watch` makes a weekend with `M.watch`, `R.pw.eng = 1`; the `wt4` class hides the controls and the actions do nothing.
- `wn4` on <html>: three parts in the menu, no ways to Car and Drivers.
- Balance, 12 seasons each: a passive owner keeps the team where the same team stands without you (8th to 10th). `OWN4.top` $60M a season of your own into factory and engineers (`o.fm`) brings a 9th team to 3rd to 7th in five to seven seasons, never a sure title. More than $80M for the car changes nothing.

## Built in 3.18.1 (2 Jan 2027): two small fixes (engine2.js, cln237.js, qa/champ.js)
- `tick2`: a zone crossing at or behind s = L starts no pass (turn 1 stands just behind the line on four tracks; about one race in five had such a line in the log). Over 2700 races before and after: passes, retirements and places won are the same. `raceOrderPos` compares `tFin` for two finished cars.
- `clinchWhen` finds the round a title was decided in from `S.rr`, `clinchFix` corrects `S.mgr.clinch` and its news after a race and on load; if the results do not add up to the table nothing is touched.
