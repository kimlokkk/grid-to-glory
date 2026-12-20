# Manager career: design reference and plan (Dec 2026)

User verdict on 2.32 to 2.34: the manager side felt like cards in a messy office. The user asked for a study of the reference
game in the genre (F1 Manager 2024) before any more building. This file records what that game does, what Grid to Glory already
has, and the plan. We take mechanics and layout ideas common to the genre; we do not copy its look, names or assets.
Design target stays "believable, not 100% realistic", phone first, short races (19 to 31 laps).

## 1. What the reference game does (from its official guides and community guides)

**Car development**
- Each part goes through three stages: research or design, then manufacture, and parts made earlier stay in inventory.
- Aero parts are designed separately: chassis, front wing, rear wing, sidepods and underfloor. Research projects aim at next
  year's car. The car has 12 attributes.
- A design project is set up in three steps:
  - Testing time: wind tunnel and CFD hours, allocated per ATR period. Putting more into one part leaves less for the others.
  - Attribute focus: big gains in one attribute, or smaller gains spread across several.
  - Development setting: normal, or rushed (sooner, more expensive, less expertise gained).
- Expertise gained on a part makes later projects on it better.
- Manufacturing takes its own time and money. An emergency build is fast and very costly.
- Start to fitted on the car takes about 30 to 50 days. Unused testing hours are lost at the end of the period.
- Everything counts against the cost cap.
- A car analysis screen shows weak areas against rivals.

**Race weekend**
- Practice: three sessions, run live or simulated. Setup has five sliders: front wing, rear wing, anti-roll, camber and toe.
- The driver's feedback covers five areas: oversteer, braking, cornering, traction and straights. Setup confidence goes up as
  the setup nears the optimum window. Practice also covers tyre allocation and run length.
- Qualifying: Q1 to Q3. You decide when to send each driver out and on which tyre. Parc fermé limits changes after qualifying.
- Race: a live view with a timing tower (position, gap, tyre and its age, stops).
- Per-driver controls:
  - tyre and pace mode, from Attack to Conserve, which has the biggest effect on wear;
  - fuel mode;
  - ERS mode;
  - pit stop (tyre choice).
- Also: team orders, weather calls, and radio messages (tyres overheating, fuel, reminders about the pit plan).
- A tyre wear graph against the forecast shows the pit window.

**Staff**
- Technical chief: mechanical design of all parts.
- Head of aerodynamics: aero parts.
- Sporting director: pit stops and pit crew. Crew skill is capped by the director's rating and trained up over time.
- A race engineer for each driver: setup feedback in practice and communication in the race.
- Each person has attributes. Their overall rating is the average of those attributes.

**Facilities**
- Car development facilities: factory (project capacity and speed), wind tunnel, CFD and design centre.
- Staff facilities: mentality, development and scouting.
- Operations facilities: marketability, sponsors and the board.
- Building takes time and money. Facilities degrade and need refurbishing.

**Board and sponsors**
- The board sets objectives for the season and longer term. Higher expectations come with a higher budget.
- Sponsor money comes three ways:
  - upfront funding when you pick a sponsor;
  - engagement funding from sponsor plans that run for 6 weeks, with a target to beat;
  - race-day funding based on how the team does each weekend.
- Drivers have expectations for each race, with bonuses for finishing positions.

## 2. What Grid to Glory already has (engine level)

- **Race engine (engine2):** can control any car.
  - Per-car modes: tyre push, fuel, energy.
  - Pit requests and a choice of tyre.
  - Team orders (free, hold, swap).
  - Safety car, rain and engine heat.
  - Wear and fuel per car.
  - A live race view (race39), built for one car only.
- **Qualifying:** knockout qualifying (quali37 and qual92) with run plans and tow.
- **Practice:** set91 has setup %, the ideal range and run programmes, built for the player's driver.
- **Development:** dev2 and chain104. One in-season project per team (part, progress, package size, failure, cost).
  Research share for next year, banking, cost cap and budget (fin12).
- **Facilities:** wind tunnel, simulator and factory. They age and are built with money (fac90).
- **Staff and board:** TD and TP ratings and a staff market (lead48). Staff level is one number. Board target and patience
  (brd119). Sponsors are an income number (spx).

## 3. Gap and plan, in order (each step: function first, sim to balance, then UI; QA test each)

1. **Race weekend for two cars** (built in 2.35.0 to 2.37.0, mwk125, mwr126, mwp127, mwv128), replacing the pit wall cards. This is the user's top complaint, and the engine is ready.
   - Practice: setup per car with the engineer's feedback; programme per car.
   - Qualifying: Q1 to Q3. Choose when each car goes out and on which tyre.
   - Race live: the track strip, a timing tower (gap, tyre and its age, stops), and a panel for each driver with tyre pace,
     fuel, energy and box with tyre choice. Plus team orders and a radio feed that raises calls (rain, safety car, wear,
     the car behind is quicker).
   - Result.
2. **Car design and build** (built in 2.38.0). Split the one project into part projects:
   - Aero: front wing, rear wing, floor.
   - Chassis: suspension.
   - Reliability: cooling and gearbox.
   - Power unit: works teams only.

   A design takes wind tunnel or CFD hours (an allowance per period, from the facility and the place in the table), a
   focus, and normal or rushed. A build then costs money and takes rounds. Choose which car gets the part first, and build
   a second one for the other car. All of it maps onto the existing car ratings, so the AI is unchanged. Balance by sim
   against the AI's single-project model.
3. **Key staff** (decided Dec 2026: cut down to the pit crew for every team, built in 2.39.0; no head of aero, the TD designs every part; no race engineers, the AI has none. The original idea:)
   - Head of aerodynamics: aero designs.
   - Sporting director and pit crew: pit stop time and its spread. Training.
   - A race engineer per driver: how fast practice finds the setup, and the quality of race calls.
4. **Board objectives and sponsor goals** (built in 2.40.0, gol133.js; the budget part was already there as the board target you can raise for money):
   - A season objective plus a secondary one (beat team X, a podium, Q3 appearances).
   - Sponsors with a race goal and a bonus.
   - Budget rises with the board's expectations.
5. **Facilities you build yourself** (built in 2.41.0, fbl134.js; condition = the existing winter ageing, shown per part): choose the upgrade, its cost against the cap, build time and condition.
6. **Driver race targets and bonuses** (built in 2.43.0, dtg138.js): a finishing target per driver per race; the bonus level is your call (off, standard, big), paid from R&D money; a paid target gives form and loyalty for renewals.
7. **Staff and operations facilities** (built in 2.44.0, ops139.js): mentality centre (form), scouting (potential in the market), marketing (sponsor money); levels 1 to 3 from the shared facility allowance.

Sources (searches, Dec 2026): f1manager.com (car development and research guide, beginner's guide, race strategy guide), Epic Games
Store "Create a team" guide, simracingsetup.com, traxion.gg, GameFAQs (Giok90), Steam community guides. Pages could not be opened
from this environment (host not allowed); details come from search summaries, so the numbers are approximate.

## 4. Second study (20 Dec 2026): gaps left after steps 1 to 7

Sources this time: F1 Manager 2024 reviews and guides (Bleacher Report, TechRadar, Car Throttle, Shacknews, Epic Games Store
Create a Team guide, f1manager.com car development and race strategy guides, racinggames.gg sponsors/affiliates feature,
Frontier forum and Steam wishlist threads). Reviewers praise its Create a Team and Mentality and call its driver dynamics weak.

Checked against our code, in a suggested order (fit with what exists first):
1. **Your own academy.** S.juniors already carry `acad` (team id), finAcad charges $1.5M each, but the pick is random
   (mkt12 pickAcad, gen76). The player cannot sign, drop or develop juniors. The reference game has up to 10 affiliates who
   use the team's facilities. Builds on sct164 (F3 juniors filter) and the Mentality/Scouting buildings (ops139).
2. **Choose your sponsors.** spxWinter picks every deal for every team; the player only sees the result. Offers in the
   winter (money against target, years, naming, an upfront payment) for the player's team; the AI keeps spxWinter.
3. **Drivers answer to your calls.** Team orders (hold/swap), which car gets a new part first (prt129), the bonus level
   (dtg138) and a No. 1 promise change nothing about a driver's mood today. Tie them to Focus and the loyalty used by
   drvAnswer for renewals. This is where the reference game is weakest.
4. **Buying a driver out.** The driver career market has buyouts (market22); the manager has none (drv118: no buyout).
   A release fee from the budget, refused by top teams for their lead driver.
5. **Race engineers** (cut from step 3): one per driver, setup speed in practice, the quality of race calls, chemistry.
6. **Crash damage costs parts.** Damage (2.9.0) ends with the race; the reference game has part condition and spares.
   Repairs from the budget, a spare count per part, a part worn by a crash fitted with a penalty.
7. **Long-term board plan** (three seasons) next to the season objectives (gol133).
8. **Sprint weekends:** none today. Format variety; the engine runs short races already.
9. **A vote on new rules** among principals before a regulation change (regdyn100).
10. **Create your own team** as an 11th entry: the reference game's headline, but many places assume 10 teams (target
    clamps 1-10, 20 cars). Largest and riskiest; takeovers (tko147, own148) already cover part of the fantasy.
