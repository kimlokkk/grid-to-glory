# Balance chain (planned 2.17.x): what makes a team win, and does it make sense?

Player's brief (9 Dec 2026): balance the whole chain so that every link matters in a logical order, and the AI
(and later the player as manager, 3.0) knows what to fix first. Keep underdog stories and "pace out of nowhere",
but always with a reason. Do not open a new hole while fixing one: every existing KPI is guarded.
The story pack explains the causes (eras, why a team rose or fell, what the principal decided).

## 1. The chain as it is in the code

```
HERITAGE / PRESTIGE  (prestigeTarget: WCC places of the last 3 seasons only, no long memory)
  ├─ sponsors: 62 + 8 x prestige $M (spx55)
  ├─ staff level target 0.86 + 0.028 x prestige (dev2)
  ├─ facility target level (fac90)
  ├─ works engine budget (eng93)
  ├─ pit crew time (sim.js crewTime)
  ├─ driver and staff market pull (market22, con89, lead48 offers)
  └─ naming rights kept by heritage teams (spx55)
MONEY  prize (by WCC place) + sponsors + engine fees - pay - ops  -> R&D fund, floor $45M, cost cap $85M (fin12, rd67, fin64)
  ├─ number / size of packages (lead48 costMul, winter size)
  └─ facilities: $10M a level per part, aging every winter (fac90)
PEOPLE
  ├─ technical director: package gain x td, hit/miss/fail chance (lead48)
  ├─ principal: which part, when to stop, timing, regs preparation, driver choice, budget discipline (lead48)
  ├─ staff: gain x staff^0.8, failure chance, scouting (lead48, mkt12)
  └─ driver feedback: gain, failure, progress rate (lead48 fb*)
FACILITIES  wind tunnel (aero), factory (chassis, rel, build speed), simulator (setup, XP); gain x (0.925 + 0.03 x level)
CATCH-UP (stacked)  diminishing returns (99 - car)/24, eff 1 + 0.5 x back, ATR 1 + 2 x (allowance - 0.925), takeover (tko82)
DICE  package gain x rr(0.5, 1.6 + 0.5 x back), fail chance, hit/miss
ENGINE  manufacturer budget and PU rating; customer -2 (eng93)
REGULATIONS  major/minor resets, merit from people + money + luck (dev2 regConcept, regdyn100)
WINTER NORMALISATION  meanKeep (league mean back to target), sdTarget 6.5 (spread rescaled)
  -> CAR (aero, engine, chassis, rel)
RACE  car 0.045 s/pt, driver pace 0.018 s/pt + racecraft, consistency, tyre, wet, form/focus, abilities (player and AI aiab78),
      setup (set91, simulator), reliability, damage, heat, strategy, pit crew, team orders, stewards
  -> POINTS -> WCC / WDC -> prize money and prestige (loop back to the top)
```

## 2. Measurements (S14R14 save of the player, 9 Dec 2026)

Correlations, 4 seeds x 8 seasons, 320 team-seasons:
- WCC vs car pace 0.82 (AI teams). WDC: car 0.48 vs driver 0.54 (standardised points, AI drivers).
- AI WCC champions by gap to the fastest car: 40% the fastest, 67% within 2 pt (0.09 s), 27% more than 3 pt (0.14 s), worst 9.9 pt (0.45 s/lap). The player won a WCC 7.9 pt (0.36 s/lap) down.
- Pace spread P1-P10 18.8 pt (0.85 s), P1-P2 2.1 pt.
- Next year's pace gain, holding current pace: current pace -0.58 (catch-up), revenue +0.25, staff +0.13, facilities +0.04, TD -0.02, cash -0.03. Gain sd 4.7 pt (luck about as big as the grid spread).

Upgrades per season (2 seeds x 4 seasons): in-season +3 pt average (0.13 s), relative swing sd 2-3 pt (0.1 s), largest 7.6 pt (0.34 s).
Winter: -3 pt absolute (meanKeep removes the season's gains), relative shuffle sd 3.5 pt, larger than a whole season of work.

Catch-up stack per package: front team about x0.3, back team about x2.6 (8x apart), then dice x0.5-1.6+.

Paired lever experiments (same seed and start, one lever low vs high for one AI team, sustained 5 seasons, 6 seeds x 3 teams):

| Lever (low -> high) | Pace after 3-5 yrs | Avg WCC places gained |
|---|---|---|
| Money -15 / +15 $M a season | +5.5 pt | 1.5 +- 0.4 |
| Drivers -4 / +4 on all race stats | instant | 1.6 +- 0.4 |
| Principal 0.85 -> 1.15 | +5-6 pt | 1.2 +- 0.4 |
| Director 0.85 -> 1.15 | +5 pt | 1.0 +- 0.4 |
| Prestige 3 -> 8 | +1-3 pt | 0.7 +- 0.4 |
| Staff 0.85 -> 1.15 | +2-2.7 pt | 0.6 +- 0.4 |
| Facilities level 2 -> 4 | +1.5 pt | 0.2 +- 0.6 (none) |
| Driver feedback 70 -> 90 | +1.4 / +5 pt | 0.2 +- 0.5 |

Luck alone: the same team's 5-year average WCC place varies with sd 1.0-1.6 between seeds.
So the worst-to-best director is worth less than luck, and facilities are a money sink with no measurable return.

## 3. Targets (agreed direction; exact numbers set in phase 0)

- WCC champions: 0.15 s/lap or more slower than the fastest car at most 10%; 0.3 s+ almost never (chaos seasons only).
- WDC: points share car about 70 / driver 30 (now 50/50).
- Every link pays: over 5 seasons, worst -> best director about 2.5-3 places, money and principal about 2, facilities about 1-1.5, staff about 1; luck sd under 1 place.
- In-season development: typical relative swing 0.2-0.3 s, about 1 s for a team that gets everything right. Winter no longer erases a season of work; absolute car numbers rise through a rules era and reset with new rules.
- Underdogs: a jump of 3+ pace places about once every 3-4 seasons, each with a cause the story pack can name.
- Guards (must stay in range): different champions over 15 seasons, takeovers per career, longest run in the bottom two,
  bottom-half teams reaching the top 3 within 5 seasons (ATR target about 28%), facility spread, regs at least every 5 years,
  free agent comebacks, reliability lean, and a new player's rookie career no harder than now.

## 4. Plan

- Phase 0: baseline harness for every KPI above (fresh careers plus this save), recorded before any change.
- Phase 1: rebalance the chain: weaker stacked catch-up, smaller dice, bigger upgrades, facilities that pay, people that matter, winter by era.
- Phase 2: principal diagnosis: each team scores every link (money, director, staff, facilities, engine, drivers, regs readiness),
  picks the bottleneck and invests there; principal rating sets how accurate and how patient. Same model the 3.0 manager will see.
- Phase 3: driver weight (spread of driver stats on lap time), then abilities with diminishing returns for elite drivers.
- Phase 4: story pack and news: era lines ("car is king" / "driver makes the difference", from the measured spread),
  why a team rose or fell, the principal's diagnosis, underdog explanations; rookie check.
Everything behind a {from} flag: a career under way switches at its next winter.

## 5. Baseline before any change (phase 0, 16 fresh F1 Pro careers x 15 seasons, player in team 7)

`node tools/balance/baseline.js <seed> 15` then `python3 tools/balance/baseline_an.py <dir>`.

| KPI | Baseline |
|---|---|
| AI WCC champion is the fastest car | 47% |
| AI WCC champion 0.15 s+ / 0.3 s+ slower than fastest | 19% / 4% (max 0.38 s) |
| WDC champion's car 0.15 s+ / 0.3 s+ slower | 20% / 2% |
| Car share of AI points (car vs driver) | 52% |
| Pace spread P1-P10 / P1-P2 | 0.87 s / 0.08 s |
| In-season relative swing sd / winter shuffle sd | 0.09 s / 0.19 s |
| Distinct WCC champions per 15 seasons | 4.2 (3-6) |
| Takeovers per career | 0.75 |
| Longest bottom-two run (95th pct / max) | 7 / 11 |
| Bottom-half team in the top 3 within 5 seasons | 22% |
| Facility level sd | 1.18 |
| Regulation changes per career | 3.4 (1.7 major) |
| Rookie player WDC, first 3 seasons (team 7) | 17.8 |

Guard ranges for later phases: distinct champions 3.5-5.5, takeovers 0.4-1.2, longest bottom-two run max <= 11,
bottom-half to top 3 18-30%, regs unchanged, rookie WDC no worse than 18.5.

## 6. Reference: the manager genre (F1 Manager, searched 9 Dec 2026; ideas only, our own design)

- A part's value comes mostly from accumulated expertise in that area (about 80%), staff and facilities the rest; chiefs add a few % each.
- Research for next year's car turns into expertise at the new season: a year's work is not lost in the winter.
- Wind tunnel and CFD hours by ATR, use it or lose it; facilities add to design value and factory speed.
Taken for phase 1: per-area KNOWLEDGE that carries across winters (replacing the meanKeep wipe), halved by major rules;
the principal's split between this car and next year's; people and facilities multiply quality and speed,
with people weighted more than in that genre (the player wants a top director to feel decisive).

## 7. Phase 2 addition from the player (9 Dec 2026): a Research module for next year's car

Today: leadShelve (lead48.js) stops all in-season work when a team is 3+ places behind its target after about a third of the season,
and adds a small fixed bank (0.6 + 0.3 x progress) to the winter package. No research, no link to money, not a real decision.
Wanted: each team runs a research project for next year's car beside the current car. The principal sets the split (for example 80/20) and can move it;
writing off a season = moving everything to research. The AI judges whether the season is lost (points gap to target, races left, pace gap),
whether new rules make research worth more, money (save now, spend in the winter) and tunnel hours. Research turns into knowledge and the winter
package, scaled by people and facilities. A weak principal decides late or writes off a season that could still be saved; a good one sees it early.
Story pack: the write-off and, next year, whether it paid off. In Manager Career 3.0 this is one of the manager's main decisions.

## 8. Phase 1 sweep results and the decision (9 Dec 2026)

Nine variants (12-16 careers x 15 seasons each). Slow-car WCC champions 19% -> about 7%, car share of points 52% -> about 63%,
distinct WCC champions 4.2 -> about 3.0, bottom-half teams in the top 3 within 5 seasons 22% -> 8-12%, major rule changes 27 -> about 45 (spread 1.0 s
makes regdyn fire too often: to fix). No setting of catch-up, wind tunnel, people weight, knowledge or breakthrough moved mobility much: the old 22% came
from the big back-of-grid dice. Real F1 2009-2023: 3 different constructors' champions, about 8-10% bottom-half to top 3.
Player's decision: realistic base. Dice stay moderate (R&D is uncertain: wind tunnels mislead) and a good director lowers the risk.
Mobility must come from causes: the people market, the research module (writing a season off), rules, takeovers, complacency.

## 9. Phase 2 addition: the people market with logic (player, 9 Dec 2026)

Today (lead48.js leadScore): a director picks a team by pay, prestige x0.03, current rank x0.35 and loyalty. The principal does not count at all,
so the best directors always go to teams that are already on top.
Wanted:
- A principal's pull: directors value working under a strong principal (reputation, vision); a good principal sells the project
  (money from a takeover, new rules coming) and negotiates better.
- The board picks a principal for what the team needs (plan win / build / rebuild): a builder for a rebuild (patient, research, attracts talent),
  a racer for a team that wants to win now. A weak board picks the wrong profile.
- Directors look at trajectory (rising, new money, rules coming), not only the current rank.

## 10. Phase 2c: the principal reads the team (tpd108.js, built 9 Dec 2026)
Problem: money bought only packages. Above the $80M cap 80% of a rich team's money vanished; facilities followed prestige, staff drifted to prestige, and a team with a weak director paid no more for a better one. Lever audit on 2.17.0: +-$15M = 0.58 WCC places over 5 seasons, less than staff.
Design (F1 logic: capital spending and senior salaries sit outside the cap):
- Diagnosis each winter: gap to the field's top quarter for director, staff, facilities, x worth on the car (from the lever audit) x cost to fix (a director is a salary: x2). The principal's error shrinks with his rating.
- Money: the part above the cap (x0.55-1.0 by principal) plus, below the cap with a bad link, up to 10% of the car fund.
- Spend: director -> hunt (pay up to 1.4x ask, $6M room kept, a weaker director let go at an 10-point gap, not 18); facilities -> weakest part; staff -> engineers (drift back, so it is a yearly cost). Nothing is bought where a link is at its limit.
- Results: section numbers in NOTES_NEXT.md 2.17.0 (KPIs same seeds on/off, plan accuracy, hunt +12 rating in two years vs +3) and the lever audit below.
- Lever audit on the 2c build (your S14 save, 6 seeds x 3 teams, 5 seasons, money = revenue +-$15M a season through the cap):
  money year 5: +5.1 pace / +1.44 WCC places (2.17.0 without 2c: +1.3 / +0.50). The effect builds over the years, as investment should; 5-season average 0.63 (0.58).
  td 1.58 (2.26), fac 0.46 (1.24): smaller gaps because the weak end now fixes itself (a team forced to a weak director hunts a new one, a team with poor facilities invests), which is the point of a principal who reads the team. tp 1.36, staff 0.72 unchanged within noise (+-0.4).

## 11. More upgrades a season, and lap times through an era (9 Dec 2026)
Measured: 1.8 in-season packages a team a season (top 3: 3.4, back: 0.7), 83% of teams ran out of money before the end; the field gained 0.13 s a season. F1 teams bring many more. Money, not the factory, was the limit at the back; time at the front.
Swept (8 x 10, then 16 x 15): package cost x0.35 / x0.5 / x0.56 / x0.69, factory rate x1 / x1.44. x0.35 made money irrelevant; x0.56 with x1.44 rate keeps money binding at the back (2.6 packages) while the top brings ~6. Four times the packages let strong people compound (fewer champions, less mobility), so the catch-up per package went 0.15 -> 0.30 (a harder ceiling, room 1.4, was rejected: mobility stayed 6%).
Absolute lap time: car ratings stay relative (the field average is kept every winter: the 0-99 scale needs it), and a separate era offset moves every circuit's base lap (0.8 s first winter, x0.85 after; major -1.8 s, minor -0.4 s).
Final numbers: NOTES_NEXT.md 2.17.0.

## 12. Research that pays off (9 Dec 2026, found by the player's question)

The player asked how much a team gains next season if it stops developing half way and puts the work into research. The answer, measured, was "nothing".
Traced step by step over 24 careers, a team ranked 6th on pace that wrote off half a season against the same seed without the write-off:

- Money (finWinter) was NOT the cause: every team paid its winter package in full. Mean normalisation moves every team the same; the spread step changes gaps by at most 10%; rule changes come before the packages.
- The cause was the exchange rate. One unit of factory work on this year's car: size 1.07 x 1.6 x 2.6 = about 4.4. The same unit as research: 0.22 x 1.0 x 2.0 = about 0.44, so a tenth.
  And the research rode in the one winter package, so the normal fail roll (about 20%) could lose all of it.
- Two mistakes of mine on the way, kept here so they are not repeated: a probe that logged the wrong winter (blamed money), and reading one-part package points as car pace (a package raises one part, car pace is the mean of three).
  Also 15 of the first 16 test seasons were seasons before new rules, when every team already does 40-50% research, so the write-off added little. The final test uses seasons with no rule change next.

The fix (research106.js):
- rshWinter puts the research in t.dev.rbank, not the old bank. After the normal winter package, rshPackage brings it as three packages (aero, engine, chassis; a customer's engine share goes to aero or chassis through eng72), fail multiplier 0, each with its own soft cap. dev2 now reads `opt.fm != null` (0 is allowed) and uses the winter gain for winter packages that name a part.
- RSH.conv 0.22 -> 1.7 (about parity with work on this year's car). A higher value pushed every team into the winter soft cap, so it stopped separating; 1.7 is measured, not guessed.
- Money: charging the research at full size put teams in the red (cash at season start +22 -> -11) and cut in-season upgrades 4.45 -> 1.35. Research is mostly design work already paid for, so only RSH.costK 0.1 of its size is charged, never into debt; a broke team still gets at least half.

Measured (24 careers per row, seasons with no rule change next, write-off at half season, against the same seed without it):

| Team on pace | Research package normal -> write-off | Cost this season | Net at the start of next season |
|---|---|---|---|
| 3rd | 0.13 -> 0.32 s | -0.06 s | +0.08 s |
| 6th | 0.18 -> 0.36 s | -0.05 s | +0.09 s |
| 9th | 0.24 -> 0.49 s | -0.07 s | +0.14 s |

In-season upgrades stay 4.45 a season (top 5.9, mid 4.7, back 2.7; was 6.1 / 4.7 / 2.5), cash at season start 23.6 (was 22.0).
KPIs over 16 careers x 15 seasons, against the build before this fix: distinct champions 3.1 -> 3.6, bottom-half to top three 10% -> 10%, car share 65% -> 64%, slow-car WCC 7% -> 5%, winter shuffle sd 0.14 -> 0.17 s, rookie 17.6 -> 18.1 (inside the run-to-run noise of about 0.5), takeovers 0.69 -> 0.44.
The card shows the bank as an estimate in seconds (RSH.estK 0.024 s a unit, x1.55 at the back), measured from the same runs.
