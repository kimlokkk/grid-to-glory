# Manager Career 3.0: design (draft 1, 10 Dec 2026)

Status: draft 2 for the player's review (answers of 10 Dec 2026 added). Nothing here is built yet.

## Decisions taken (player, 10 Dec 2026)

1. Entry after a driving career: **B, apply like any new principal**. When Hakim retires, he joins the principal pool as a candidate and waits his turn. He gets no automatic seat, not even at his last team.
2. **A fresh Manager mode** as well: start a new game as a principal, with no driving career.
3. **Pit wall from the start**: 3.0 already ships the race as a pit wall for two cars. It is not deferred to 3.1.
4. **The player's principal rating** must not come from his driving record. A great driver is not automatically a good principal. See section 2.
5. **The AI ex-driver rule:** yes, apply it to former drivers who join the pool **from now on**. The ex-drivers already running teams (Albrecht 95, Kellett 86, Arakawa 79) keep their ratings: the world treats them as legends who already proved themselves. They age out by the normal rules.
6. **Sacking:** winter only in 3.0.
8. **The gap year:** B. One winter out after retiring, as for AI ex-drivers; the season he sits out runs as one summary screen (champion, principal changes, how his old team did without him), then he enters the pool.
7. **Old team bond:** yes. His old driver teams get the same ex-bond as for AI ex-drivers: +3 per season raced there, +5 per title won there, at most 20, used when that team ranks candidates.

## 1. What already exists to build on

| System | Where | What it gives 3.0 |
|---|---|---|
| Principal and director market | lead48.js `leadMarket` and `leadFill` | Two-sided matching: teams rank candidates by rating, noise, ex-bond and style fit; candidates rank teams by pay, prestige, rank and loyalty. The player becomes one more candidate in this market. |
| Former drivers become principals | focus69.js `exTPJoin` | The route from retirement to the pool: 1–2 winters after retiring, at least 6 F1 seasons, under 46. |
| Principal style and board need | tps111.js | Builder, racer and all-rounder styles; boards pick a style by need. The player gets a style too. |
| Staff, director, R&D, research, ATR, upgrade timing | dev2, research106, chain, eng93, fac90 | All the decisions AI principals and directors already make; the player takes them over. |
| Money: fund, cost cap, sponsors | fin, spons | The budget screen. |
| Driver market and contracts | mkt12, market22 | Hiring from the team's side; today only the AI does this. |
| Race engine with player controls | runRace2 | Push, tyres, fuel, pit calls for one car. Must become two cars. |
| Board targets, takeover, owners | setTargets, tko82 | How a principal is judged and fired. |
| Story pack | export45 | Gets a manager edition. |

## 2. The player's principal rating (decision 4)

### Problem with today's formula

`exTPJoin` (focus69.js) rates a former driver:

```
32 + feedback/consistency + F1 seasons (max 15) + 6 per title + 0.3 per win (max 40) + luck
```

The result is clamped at 85 internal (92 on screen), with potential up to 97.

For Hakim at S15 (fb 97, cons 97, 12 F1 seasons, 8 titles, 123 wins), this gives 128, clamped to 92 on screen. He would be the best principal on the grid on day one, without having run a team. The same rule already made Jonas Albrecht (3 titles, 47 wins) a 95 at Volkov.

This contradicts the player's point, and real history agrees with the player:
- Prost (4 titles) ran his own team into the ground.
- Fittipaldi's team failed.
- Most principals who win were never top drivers.

### Proposal: two separate numbers

**Principal rating (skill, 50–99 on screen).** This is what the game uses in its mechanics.
- Starting value for any first-time principal, ex-driver or not, is a rookie band: about 62–70 on screen. The grid's weakest today is 65, the average about 83.
- The driving record moves it only a little, through things a principal really uses:
  - feedback: up to +3 (he understands the car and the engineers);
  - consistency: up to +2 (calm under pressure);
  - F1 seasons: up to +2 (knows the paddock).
- Titles and wins add **nothing** to skill.
- Hakim would start at about 68–72.

**Reputation (0–100).** This is what teams, drivers and the media see first. It comes from fame, titles and wins, and fades over the years. Hakim's 8 titles give him the highest reputation of any candidate. Reputation does three things:
1. It gets him **interviews**. A team with an open seat may shortlist a famous name even with a rookie rating, so a big team can take a gamble on a legend. This is the realistic part: legends get chances, then must deliver.
2. It gives **board patience** in the first two seasons: a softer first target, a slower sack.
3. It makes **drivers** more willing to sign for his team.

### How the rating grows: earned by results as principal, not by age

- Each winter it moves by how the team did against what was expected of it:
  - the constructors' place against where the car started the season (the same "beat expectations" idea as driver evaluation);
  - the board target met or missed;
  - the budget kept healthy or not;
  - the drivers and director hired did better or worse than their ratings said.
- A typical move is −4 to +5 on screen in a season, about 15 points of improvement over 3–5 good seasons, so a good rookie reaches the elite (90+) after about 4–6 strong seasons.
- A bad season costs rating, and two bad seasons with a missed target can get him sacked.
- There is no hidden "talent" number for the player: his decisions **are** his skill. The rating mostly matters for the market (who hires him) and for the few things the player does not control directly (staff morale and loyalty, how hard the team pushes in negotiations).

### The AI ex-drivers (decided: new ones only)

To be consistent, the same rule should apply to AI former drivers: titles give reputation, not skill. That would lower Albrecht-type ratings from about 95 to about 75 at entry, after which they grow by age and potential as today.

- **For:** one rule for everyone, and it matches what the player said.
- **Against:** it changes the current balance. A balance simulation (20 seasons, before and after: champion spread, car share, how often ex-drivers lead top teams) is needed before it ships.

Decision: apply it to ex-drivers who join from now on (a feature flag `{v, from}` like the others); existing ex-driver principals keep their ratings as legends. The simulation still runs before it ships, on the new entrants only.

## 3. Entry paths

### A. After the driving career (decision 1: B)

1. The player retires (prompt from age 36, forced at 42; or he chooses earlier).
2. **The gap.** One winter at least, as for AI ex-drivers. Hakim can spend it as a pundit or ambassador: media lines only, no gameplay. This is optional and can be cut.
3. **The pool.** He enters the principal pool at the next `leadMarket`, as a candidate with his rookie rating and his reputation.
4. **The queue.** Teams change principal only when a contract ends (78% keep), on a sacking, or on a retirement, so there may be 0–3 open seats a winter.
   - Each team ranks candidates. Hakim is shortlisted where reputation outweighs the rating gap: usually mid and back teams; a big team only when reputation is high and the pool is weak.
   - **The player sees the offers that come in**, like driver contract offers today: team, car forecast (the 2.20 forecast chip), board target, budget, pay. He chooses one, or waits a year.
   - If no team wants him, he stays in the pool and his reputation fades slowly. He is not guaranteed a seat. That is the "beratur" part.
5. The driver save continues as the same world: same teams, same people, same history. His old rivals are now his drivers' rivals.

### B. Fresh Manager mode (decision 2)

- A new game from the main menu: **Manager Career**.
- The player chooses a background. This sets the starting rating and reputation, never above the rookie band:

| Background | Rating | Reputation | Edge |
|---|---|---|---|
| Former engineer | Rookie, +2 | Low | Small edge with the director and technical staff |
| Former driver (made up, mid-level career) | Rookie | Medium | Drivers sign more easily |
| Business or commercial | Rookie | Low | Small edge with sponsors and money |

- The player starts in the pool, and the first offers come from the back of the grid (one or two teams).

## 4. What the player decides

### Every winter (the office)

- **Drivers:** renew, release, sign from the market; academy picks. From the team's side: offer pay and years; the driver can refuse.
- **Technical director:** keep, fire, or hire from the pool (bidding against other teams in `leadFill`).
- **Technical staff:** invest to raise staff (cost from the fund; it moves slowly).
- **Development plan:** how the winter budget is split (aero, engine, chassis, reliability); research for next year's car; how much to save for a rules change.
- **Money:** the cost cap, the fund, sponsor deals (pick from offers), driver pay against the budget.
- **Board:** see the target, negotiate it once (a lower target gives less pay and less patience).

### Between races

- Upgrade timing: bring the package now, or wait for the next one (the risk and benefit model already exists).
- ATR and wind tunnel use.
- Reliability against performance focus (already exists for AI after mechanical DNFs).
- Events: a driver complaint, a sponsor request, a staff poaching attempt.

### Race weekend: the pit wall (decision 3)

- **Practice:** the programme for each car (setup, long runs, tyre test), using today's practice system run for two cars.
- **Qualifying:** when each car goes out and on which tyre (the `qlRun` timing already models traffic and yellows).
- **Race:**
  - Both cars are live. The player gives each car push, settle or save orders (tyres, fuel, energy, engine heat), using the same controls as the driver game but for two cars at once.
  - Pit calls: box now, stay out, tyre choice, and reacting to safety cars.
  - Team orders: swap, hold position, or let them race.
  - The drivers carry out the orders through their own skill. A rookie may not execute a hard push as well; a veteran may ignore a hold order (the existing `teamorder` event).
- **Speed:** the race view must run at a speed where two cars are manageable on a phone. Suggested: a pause-on-event option (SC, rain, a car's tyres falling off) and a race speed setting.

## 5. How the player is judged

- **Board target** (constructors' place) set each winter from car, budget and the reputation grace period.
- **Owner patience:** a meter fed by targets met or missed, money, and media. At zero he is sacked and returns to the pool with lower reputation.
- **His rating:** grows or falls each winter, as in section 2.
- **Legacy:** titles as principal, drivers he developed, a team he lifted. These are kept apart from his driving record and both show in the Hall of Fame.

## 6. Build stages

| Stage | Contents | Balance check |
|---|---|---|
| **3.0-a: the switch** (built in 2.22.0 ratings and 2.24.0 the switch; the fresh Manager-mode start with backgrounds still to do) | Retire → gap → pool → offers → accept. Manager mode start with backgrounds. Principal rating and reputation (section 2). The player's team plays itself through the season (AI decisions) so the loop works end to end. | 20-season simulations: how long until the first offer; which teams hire him; whether the rating grows believably. |
| **3.0-b: the office** | Winter decisions: drivers, director, staff, development plan, money, sponsors, board target. Between-race upgrade timing and focus. | The player-run team with "average" choices performs like an AI team with the same rating. |
| **3.0-c: the pit wall** | Two-car race control, qualifying timing, practice programme, team orders, pause-on-event. | Two-car control does not let a perfect player win far beyond the car (the same "believable, not 100% realistic" line). |
| **3.0-d: story and polish** | Manager story pack, media and interviews as principal, Hall of Fame, QA, tutorial. | A full QA pass. |

3.0 ships when a–d are done. Each stage gets its own QA tests and a simulation before moving on.

## 7. Open questions for the player

1. The AI ex-driver rule (section 2): apply the same "titles give reputation, not skill" rule? (Recommended: yes, with a simulation.)
2. The pundit gap year: keep it (a little story) or skip straight to the pool?
3. Can the player be sacked mid-season, or only in the winter? (Recommended: winter only in 3.0; mid-season sackings later.)
4. When the player becomes principal of a team, does he keep any tie to his old driver team (an ex-bond bonus in hiring, as AI ex-drivers have today)? (Recommended: yes, the same +3 per season raced there.)
