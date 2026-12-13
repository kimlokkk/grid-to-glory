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
