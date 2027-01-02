/* App version and release notes; save format version is independent. */
var APEX = { ver: '3.18.1', date: '1 Jan 2027', save: 2 };
var CHANGELOG = [
  { v: '3.18.1', d: 'The flag and the title', date: '2 Jan 2027', l: [
    'Fixed: on a few tracks the race log could show a pass in turn 1 just behind the finishing line, after the race. Results were always right. Such passes do not happen any more.',
    'Fixed: a title decided before the last race could show the wrong round and the wrong number of races to go. The game now works it out from the results, and corrects a save that has it wrong.'
  ] },
  { v: '3.18.0', d: 'Only the owner', date: '2 Jan 2027', l: [
    'Manager career: if you own a team, you can hire a principal after the last race. You become only the owner. Three people to choose from, each with a rating, a style and a pay.',
    'They do the races, the drivers and the car. You keep the money, the goal, your decisions, shares and projects.',
    'Home changes: one button takes you to your next decision, and then you see what happened since, race by race, and what your principal did.',
    'You can still watch a race, with the full race screen, but there is nothing to decide. Only the speed is yours.',
    'You set how much goes into the car, into the factory and its people every winter, and how much the drivers may cost at most. As only the owner you may put in $60M of your own a season. That can lift a small team, but it takes years. If a driver from your kart club is good enough, your principal looks there first.',
    'After every season: keep them with an easy, normal or hard goal, look for somebody else, or do it yourself again. The end of it costs one season of pay, and nothing if they missed two goals in a row. A goal they reach makes their pay 10% higher.',
    'The story pack has a part about the team you own. And when a child joins your kart club, it is in the news.'
  ] },
  { v: '3.17.1', d: 'Kart club, tidy on a phone', date: '1 Jan 2027', l: [
    'Fixed: on a phone the last card of the kart club stuck to the menu at the bottom. It now has the same space as every other card.'
  ] },
  { v: '3.17.0', d: 'Your kart club', date: '1 Jan 2027', l: [
    'Manager career: open a kart club with your own money, $12M once. It is the third part of You, and it stays yours when you change team.',
    'After the last race the coach shows you three children of 13 to 15 from your own country. Take one, or nobody. You see what they could become as a range of stars, and it gets narrower with every year in the club.',
    'Three coaches, $2M, $5M or $9M a season. A better one guesses better and teaches more, but money never buys talent: about one child in three gets to F1.',
    'Choose what each child works on: speed, rain, tyres or calm.',
    'At 16 they start in F3, in your team\u2019s academy or on their own. A child from your club says yes to you and drives for 30% less. One who went to the academy belongs to that team when you leave.',
    'If you have no team, the coach takes the child. If your own money runs out, a cheaper coach comes, and in the end the club closes.',
    'The story pack has your kart club too: who trains there, what the coach sees, and where the old ones race now.'
  ] },
  { v: '3.16.2', d: 'Faces stay', date: '1 Jan 2027', l: [
    'Fixed: now and then a driver had another face after the winter. It happened when somebody came back to the grid after a season away and took the old face back.',
    'The face of a driver who is away is now kept for four seasons, and whoever has a face keeps it. Only a look: ratings and results were never touched.'
  ] },
  { v: '3.16.1', d: 'Champions before the last race', date: '1 Jan 2027', l: [
    'Manager career: when a title is decided before the last race, the game now says so, on Home, in the news and in the story pack. It never did, only driver careers had it.',
    'A lead of exactly the points that are left is a title too, if the rival cannot reach your number of wins. This also holds for driver careers.',
    'If your team is champion already in the season you are in, Home shows it as soon as you load the game. No race is touched.'
  ] },
  { v: '3.16.0', d: 'The owner\u2019s year: shares, decisions, big projects', date: '31 Dec 2026', l: [
    'Your team now has three tabs: Money, Shares and Project.',
    'Sell a part of your team, once a season. The money goes into the bank. Three investors, each with one wish: a profit, a place, or a better place every time. They get their part of every profit.',
    'With half of the shares or more nobody can sack you. With less, the unhappy ones can vote you out after the last race. Then they pay you your part, and you look for a job. You can buy shares back with your own money.',
    'Five decisions a season come up between the races: your title sponsor wants the car in its colour, a storm hits the factory, your lead driver asks for a bonus, and more. You see every effect before you answer. You have three races; no answer means the second one.',
    'Four big projects, one at a time, paid over two to four seasons: a new wind tunnel, a driver centre, a race school, or your own engine. Stop halfway and what you paid is gone.',
    'When more than $150M a season comes in, the people in your team want their part: 60% of what is above it goes to bonuses.',
    'Running to the end of the season stops at each decision.',
    'Fixed: after you sold your team, your time as principal could end by age in the same winter. You now stay for the two years you were promised.'
  ] },
  { v: '3.15.0', d: 'Buy a team', date: '31 Dec 2026', l: [
    'Manager career: after the last race you can buy a team that is for sale. You become its owner and its principal, and nobody can sack you.',
    'You choose how much of your own money goes in, $150M at most, and what the bank lends you. The rest stays at home and is never touched. The page shows the price, what you get, a normal season and the risk.',
    'Give the team your own name, three letters, colours and badge, or keep the old name and all its sponsors. The history stays. The two oldest teams always keep their name.',
    'Your team page shows the bank, what the season brings and costs, how much goes into the car, what the team is worth and what each place brings next season.',
    'Your moves: put in your own money, borrow, take half of a profit home, or sell the team from the third season.',
    'An empty bank costs you the team. You get a warning at least three races before, and running to the end of the season stops there. If it goes wrong you look for a job again, with 7 points less rating.',
    'A principal now saves part of the wages, so a manager who never raced can buy a team one day too. In a running season this starts with the next one.',
    'Fixed: after a move to another team, the season review compared your place with the place of your old team.'
  ] },
  { v: '3.14.0', d: 'A new driver in your manager world', date: '31 Dec 2026', l: [
    'Manager career: when the last race of a season is done, Home has a new button. Start a second career as a driver in the same world.',
    'Begin with a new driver of 16 in F3, or take over somebody who races in F2 or F3 today, your own academy too. Ratings show what your scouts know.',
    'It goes into a free slot. Your team career stays exactly as it is, and the two worlds go their own way from there.',
    'In the new career your old self is a team principal like the others, with the same job, record and face, who can move to another team and may be your boss one day.',
    'The world remembers everything: staff and contracts, champions, records, takeovers and every old season. This now also holds for a new driver after you retire as a driver.',
    'The archive of old seasons and awards now goes back 100 seasons. It stopped at 30, so a long career was about to lose its first ones.',
    'While you race in F2 and F3 the F1 teams keep their results of every season, and the staff is older when you arrive.'
  ] },
  { v: '3.13.0', d: 'Four careers side by side', date: '31 Dec 2026', l: [
    'You can now keep four careers in the game at once, drivers and managers. The opening menu shows them all: pick one, then Continue.',
    'Your career from before is in the first slot, exactly as it was. A new career no longer replaces it: it goes into a free slot.',
    'The dots on a career save it to a file, copy it as a code or delete it. Delete asks first, and only that career goes.',
    'A loaded file goes into a free slot too. If you have that career already, the game shows how far each one is and asks if you want to replace it or keep both.',
    'Saves and settings has a tab for each career. The Hall of Fame is still one for all of them.'
  ] },
  { v: '3.12.0', d: 'A page for every director and principal', date: '31 Dec 2026', l: [
    'Technical directors and team principals now have a page like the drivers and teams, on the computer and the phone. The old popup is gone from the manager career.',
    'See how good somebody is next to the ten on the grid, the rating year by year, where the teams finished, and every job in F1. A former driver also shows the racing career.',
    'Approach a free director or open the new deal for your own from the page. Tap anybody in the chart to go there, and Back takes you the same way home.',
    'The page of a driver who became a team principal says so, and leads to the new job.'
  ] },
  { v: '3.11.0', d: 'A new deal for your technical director', date: '30 Dec 2026', l: [
    'You can now offer your technical director a new contract in the last year of the old one: Team, Staff. Pick the pay and the years and see the answer before you ask.',
    'The answer depends on your team, the pay, loyalty and who else has a job to offer. A good team keeps a good director for fair pay; a weak team has to pay more.',
    'A signed deal is safe: no winter market and no buy-out that winter. Without one, the winter market decides as before.',
    'Home tells you when the contract ends.'
  ] },
  { v: '3.10.1', d: 'Fix: your record at every track', date: '30 Dec 2026', l: [
    'Your record at a track no longer shrinks in a long career. The game kept only the last 25 seasons of each track, so every race wiped an old one, with its win or podium.',
    'A save that already lost some races gets your results back when you load it: races, wins and podiums at each track. The winner and the pole of a very old race can stay unknown.'
  ] },
  { v: '3.10.0', d: 'Pages for drivers and teams, and a real scouting file', date: '29 Dec 2026', l: [
    'Manager career, computer and phone: a tap on a driver or a team now opens a full page, with a Back button, instead of the old popup.',
    'A driver of the F1 grid shows everything: his season race by race, his career, his team-mate, his awards, and if he would sign for you.',
    'A driver of F2 or F3, or a reserve, has a scouting file. Black bars cover what nobody has seen yet. A scout sees his level after 2 races, his strengths after 5 and everything after 9.',
    'Scouts no longer follow the F1 grid, because you can see those drivers already. A scout comes home when a file is complete, and you get a message.',
    'A complete file gives a closer estimate of how good a young driver can get.',
    'A season starts with one story about the three best F1 drivers whose contracts end.'
  ] },
  { v: '3.9.2', d: 'Fix: an empty to-do list', date: '29 Dec 2026', l: [
    'Manager career on a computer: when nothing needs you, the to-do list on Home shows its one line again, not a huge medal.'
  ] },
  { v: '3.9.1', d: 'Awards in the story pack', date: '29 Dec 2026', l: [
    'Manager career: the story pack of the last race now has the awards of the season that just ended, not the ones of the year before.'
  ] },
  { v: '3.9.0', d: 'You pick your sponsors', date: '29 Dec 2026', l: [
    'Manager career: when a sponsor deal ends, you now get two or three offers for it. Go to Team, Money after the last race and sign before the winter.',
    'They stay: the same sponsor again. Paid by results: less money and a hard goal, but extra for every podium and win, and they leave if you miss it.',
    'They build with you: less money, but every winter they build on one of your weaker buildings. Miss the goal and the money drops by a fifth.',
    'The page shows your budget for next season, and what more money is really worth when you are over the cap.',
    'Leave a deal open and it sorts itself out in the winter, exactly as before.',
    'The to-do list no longer says that sponsors need you when there is nothing to do yet.',
    'The engine card and the research card in the team dossier are easy to read again.'
  ] },
  { v: '3.8.0', d: 'One face, one driver', date: '27 Dec 2026', l: [
    'There are 42 new driver faces, 102 in all. Everybody in F1, F2 and F3 and every reserve now has his own face, and nobody shares it.',
    'A driver keeps his face for his whole career. In an older save only the twins change: one of the two keeps the face, the other gets a new one.',
    'In the car a helmet, out of the car a face: standings, market, academy, history, news, awards, winter and the podium now show the driver himself.',
    'You can pick from all 102 faces for your own driver.'
  ] },
  { v: '3.7.0', d: 'Mini games from the cockpit', date: '27 Dec 2026', l: [
    'Driver career: all the mini games are now seen from your own cockpit. Your team colours, the real rival with his helmet, your real position, the weather and your tyres.',
    'The start, the restart, the hot lap, braking, attack, defence, hairpin, apex, chicane, traction, wet grip, a slow car, and the pit stop from above.',
    'Win a duel and you are past him. Win as the one in front and he stays behind. Lose it and he really keeps or takes the place. He cannot undo it at the next corner.',
    'So a duel only comes when the move is really on: at most three attacks and three defences in a race, with a few laps between them. All the other fights are decided by the race itself.',
    'The start puts you exactly where you saw yourself come out of it.',
    'Practice any of them before you go for real. Marks and difficulty are the same as before.',
    'Do you want the older, simpler ones? Options, Cockpit view, off.',
    'Manager race: when your car is damaged you now see it. The radio says what broke, who hit him and what it costs a lap, his card shows it until it is fixed, and the result remembers it.',
    'Pit options and calls count the extra time for a new front wing.',
    'Manager race: the team radio can be scrolled, keeps the last 60 messages, and no longer jumps back to the top.'
  ] },
  { v: '3.6.0', d: 'Your face, and a place for every race', date: '26 Dec 2026', l: [
    'Driver career on the phone: every driver now has a face. You see it on the driver cards, next to your team-mate and rival, and on the podium.',
    'Pick your own face, from 60, when you start a career. Change it, and your helmet, at any time: You page, Change look.',
    'Twelve new faces from East and South-East Asia. Manager mode uses them for new drivers too; the people you know keep their faces.',
    'Each circuit has its own place: sunset, night, street, desert, forest, sea or tropics. Rain when the race was wet. You see it on Home, the grid, the lights, pole, the result and the picture you share.',
    'The replay ground fits the place too: sand in the desert, dark grass at night.',
    'New scenes: a real podium, signing your contract, and the press room.',
    'The new pictures are one download of about 1.5 MB, once. Without it you see the old track picture.'
  ] },
  { v: '3.5.0', d: 'The race as a TV show', date: '26 Dec 2026', l: [
    'Driver career on the phone: before the race the grid comes in car by car, then the five lights go on and out. Tap to skip.',
    'In the race a banner shows what happens: an overtake, a place lost, contact, a pit stop, the fastest lap, the safety car, rain, the last laps.',
    'Pole position, the podium and the title have their own screens.',
    'After the race the rows move from where each driver was to where they are now. A new Table tab shows the championship and who moved.',
    'Replay on the result page: watch the start, your overtakes and the finish again from above your car, clip by clip.',
    'Share on the result page: a picture of your result with your helmet and car, to save or send.',
    'New sounds: your engine in the live race (it follows the corners), the crowd, the team radio. Android phones also vibrate; iPhones do not allow it.',
    'Settings has a switch for each: TV moments, Engine sound, Vibration.',
    'It is only a show: races, points and money are the same with it on or off.',
    'Fixed: on a phone the small cars in the live race and on the grid pointed backwards.',
    'Fixed: in manager mode the summer break story could still say "you are P0". Old saves are corrected too.'
  ] },
  { v: '3.4.0', d: 'A new driver career on the phone', date: '26 Dec 2026', l: [
    'The whole driver career has new phone screens, made for one hand: Home, Season, You, Team and Career, each with short tabs instead of long pages.',
    'The race weekend is new from practice to the result: the grid with real cars, strategy with the tyres you pick, a live race that looks like TV, and a clear result.',
    'In the race you see the map, the gaps, your tyres and your energy on one screen. Overtake and Box are the two big buttons.',
    'The season review, the winter, contract offers and the year out are new. Winter shows what your birthday does to your skills before you go on.',
    'New screens for making a driver, for retirement and for settings, with your save files in one place.',
    'Fixed: pressing Auto just after a sector or the last wheel in a mini game could play that session or stop twice.',
    'Fixed: some driver profiles said "NaN race starts" and "NaN poles".',
    'Nothing in the racing, the money or the ratings changed. On a computer the driver career looks as before.'
  ] },
  { v: '3.3.1', d: 'The manager screens without internet', date: '25 Dec 2026', l: [
    'Playing without internet now keeps the new manager screens. Their pictures were not saved, so the game fell back to the older screens.',
    'Open your manager career once with internet after an update, so the new version is saved on your device.'
  ] },
  { v: '3.3.0', d: 'New rules, a new car; Next year shows what you get', date: '25 Dec 2026', l: [
    'Before major new rules, more research now gives a better car all the way up to All in. It used to hit a limit at about 60% of the hours, so All in cost you the season and brought nothing extra.',
    'That research is also scaled by where you finish: the champion gets the least out of it, the last team the most, like the wind tunnel limits in F1.',
    'Auto sends at least 60% of the hours to the new car when major new rules are coming.',
    'Winters without major new rules are as before. A career under way starts with this from its next season.',
    'The Next year page now shows, for every setting, where next year\'s car could start and how many new parts you still get this year.',
    'You see how the new car adds up against the average team, the odds of every starting place, when more research stops helping, and the winter bill.',
    'It is a forecast: the engineers play next winter 80 times. Luck, new staff and the results still to come can change it.'
  ] },
  { v: '3.2.0', d: 'Ready for new rules: earned, not drawn', date: '24 Dec 2026', l: [
    'Before a rules change, a team used to be told by luck whether it had started its new car in time. Now the wind tunnel hours you send to next year\'s car decide it.',
    'The Next year page has a bar for it: how far you are, after which race you will be ready at this setting, and the deadline.',
    'Once you are ready it stays, even if you go back to this year\'s car. A better principal needs fewer hours; your own team counts as the grid\'s average, as in the rest of development.',
    'Every team follows the same rule, so about three in four are ready in time, as before. The story pack lists how far each one is.',
    'All in now really goes up to 100% of the hours. Chosen halfway, it used to stop at about 93%.',
    'What the new rules do to the cars is unchanged, luck included. A season already past its deadline keeps its result.'
  ] },
  { v: '3.1.0', d: 'The new manager screens on a phone', date: '24 Dec 2026', l: [
    'The manager career has the new look on a phone too: Home on one screen, then Season, Car, Drivers, Team and You.',
    'The race weekend on a phone is new: setup sliders you can drag, qualifying, strategy, and the live race with the map, both of your cars and the running order on one screen. Tap a car for its modes and race plan.',
    'Pit calls, safety cars and rain come up from the bottom, with the engineer\'s advice first.',
    'The end of the season, the awards, the winter, your new car and job offers have their own phone pages.',
    'New main menu, new manager career, saves and settings on a phone. Small phones and tablets are covered.',
    'Other tyres in a pit call now opens on the tyre your engineer asked for, on a computer as well.',
    'The game itself is the same: results, money and development work as before, and your save carries on.',
    'The driver career keeps its screens for now.'
  ] },
  { v: '3.0.0', d: 'The new manager screens for a computer', date: '24 Dec 2026', l: [
    'The manager career has a completely new look on a computer or laptop: Home, Season, Car, Drivers, Team and You. Bright, with real pictures of the cars, drivers, staff and sponsors.',
    'The race weekend is new: practice, qualifying, strategy, the live race, pit calls and the result. It works with the mouse and the keyboard, bright by default, dark with the moon button.',
    'A new end of the season: your season, the awards, what the winter changed, and your new car next to the others.',
    'Job offers show the two teams side by side. Going to another team asks twice.',
    'New main menu, new manager career (you can pick your country), and one page for saves and settings. Loading a save asks before it replaces yours.',
    'The game itself is the same: results, money and development work as in 2.90, and your save carries on.',
    'The phone and the driver career keep their screens for now. They are next.'
  ] },
  { v: '2.90.0', d: 'Your engineer does the sums', date: '24 Dec 2026', l: [
    'Manager mode: your engineer now starts from the fastest plan on paper for each car. Before, the game treated your two cars like a rival\'s and gave him the same planning error, so his plan was about 1 second slower on average and up to 3.7.',
    'In the race he works out the stops again every lap without that error, and with your crew\'s normal stop.',
    'When rain is on its way he waits for it. Before, he sometimes spent a stop on dry tyres a few laps before it came.',
    'He knows which tyre sets are left. A used set starts with wear on it, and he no longer plans for a tyre you have run out of.',
    'Strategy page: his card says how far behind the other plan is. When they are within 2 seconds, both work.',
    'Rival teams and the driver career are the same as before.'] },
  { v: '2.89.2', d: 'The right price for a pit stop', date: '24 Dec 2026', l: [
    'Manager mode, race: "A stop costs" and "Rejoins about P" no longer jump around. They now use your crew\'s normal stop. Before, the number sometimes included a stop gone wrong.',
    'Under a safety car both now show the cheaper stop (half the time, or 70% under a virtual safety car). The stops themselves were always right.',
    'Looking at the race screen no longer uses up the dice of the race.'] },
  { v: '2.89.1', d: 'The Shelve button is gone', date: '23 Dec 2026', l: [
    'Manager mode, Car tab: the Shelve button is removed. It threw away most of the part in the wind tunnel and also stopped the research for next year\'s car, the opposite of what it said. All in does that job properly. A season already shelved opens again on All in.',
    'Next year\'s car: "Against the grid" now says what the leading team has banked and how much more that is than yours.'] },
  { v: '2.89.0', d: 'Team orders he can live with', date: '23 Dec 2026', l: [
    'Manager mode, Swap them: a driver now accepts it when the car behind has tyres 4 laps better, and softer tyres count (3 laps a step). Before, it took 5 laps newer and the compound was ignored. A swap he sees a reason for costs 2 trust instead of 3, one without a reason 5 instead of 7.',
    'After the race the swap is judged. If it worked (the car let through gained another place or pulled 3 seconds clear), most or all of the trust comes back. Give the place back in the same race and the loss is gone.',
    'Trust can now grow: a strong finish for the car or a podium lifts it, and a bad mood fades race by race.',
    'The pit wall shows how he will take the swap before you press it. A swap already made this season is judged again from the race record.',
    'Fixed: the summer break news said "you are P0". It now gives your team\'s target and place.'] },
  { v: '2.88.0', d: 'Engineers and managers get the top jobs again', date: '22 Dec 2026', l: [
    'Former drivers no longer take over the paddock. Only some of them want to run a team, they spend at least three winters in smaller jobs first, and one who finds no job in two winters moves on.',
    'A famous name still opens the door, but a team now looks much more at how good he is. More engineers, strategists and managers are waiting when the market opens.',
    'Every rival team now looks at results when its principal\'s contract ends: he is kept less often after missing the target, or when someone clearly better is free. It starts in the next winter market and changes the grid over several seasons.',
    'Principals and directors who never raced in F1 now have a background (race engineer, head of strategy, team manager, aerodynamicist and more) in their file, the Director market, the news and the story pack.'] },
  { v: '2.87.0', d: 'The rivals build their parts too', date: '22 Dec 2026', l: [
    'Manager mode: the AI teams now wait a race for a new package to be built, as you do. Before, it was on their cars for the next race.',
    'They pay your price for two cars, about 10% more than before. A principal well short of his target can pay 50% more for an express build and have it for the next race.',
    'The news and the story pack report a rival\'s package when it is on the car. The story pack also lists what each rival has in the factory and the race it is due.'] },
  { v: '2.86.0', d: 'Your own race strategy', date: '22 Dec 2026', l: [
    'Manager mode, race strategy: each driver has a Your plan card. Set the start tyre, the lap and tyre of every stop, add or remove stops (up to four). It shows the time on paper and warns about worn tyres, missing sets and the two-tyre rule.',
    'In the race: Edit plan next to the strategy bar changes the stops still to come. The race waits while you edit.',
    'A plan you pick is now kept. Before, the engineers worked out the stops again every lap, so only your start tyre survived. He still calls you on the lap, and for a safety car or rain.',
    'Say Stay out to one planned stop and he still calls you for the next one. An early stop takes the place of the next planned one if that is close.',
    'Fixed: with a safety car just as your driver reached the pit entry, he could box before you had answered the call.',
    'Fixed: choosing another start tyre counted the old one as used for the two-tyre rule, and did not give the set back.'] },
  { v: '2.85.0', d: 'The engineers never cost you wind tunnel hours', date: '22 Dec 2026', l: [
    'Manager mode, Car tab: when a part left the wind tunnel the engineers picked the next design with its spare hours, and changing their pick threw half of those hours away. Now you keep every hour when you take over from them. If you already changed their pick for the design you are running, the lost hours come back when the save loads.',
    'Before a race, a reminder shows a finished part nobody has ordered yet and a design the engineers picked. Order the part for both cars there, choose your own design, or leave it to them. It asks once for each part.'] },
  { v: '2.84.0', d: 'An offer that cannot be made says why', date: '22 Dec 2026', l: [
    'Manager mode, Drivers tab: when both seats are taken or the pay is over your driver budget, the Offer or Renew button did nothing. It now reads Seats full or Over budget, and a tap explains it: who holds the seats, or the sums and the pay that would fit.',
    'The scout report shows the same reason.'] },
  { v: '2.83.0', d: 'The story pack after a race, for principals', date: '22 Dec 2026', l: [
    'Manager mode: the race result has a story pack card. Download the race as a .txt in one tap, copy it, or open the full window for the other scopes.',
    'HQ has the same download for the last race, so a simulated race has it too. When the season is over you can download the whole season there.'] },
  { v: '2.82.0', d: 'The You tab', date: '22 Dec 2026', l: [
    'Manager mode has a seventh tab, You: your career as a principal on one page.',
    'Your rating, where it comes from and every season\'s move; the bigger teams with the rating each one needs, and the offers you had.',
    'Your contract and the board: when it ends, what the owner\'s patience decides, the patience season by season.',
    'Your record as a principal, your years as a driver and the trophy cabinet.',
    'HQ no longer carries the rating card. In the winter and while an offer waits it shows one strip to the You tab.'] },
  { v: '2.81.0', d: 'Your rating as principal is what you do', date: '21 Dec 2026', l: [
    'Your rating as a team principal no longer comes from dice on your name with a ceiling (a 14-time champion could top out at 63). It is 45, plus your driver legacy (1.5 a world title, 0.04 a win, 0.3 a season raced; at most +20), plus every season you run a team: 2 a place above or below the board\'s target, 1 a place above or below where your car was on pace, 4 for the constructors\' title. Gains count less near the top. No ceiling but 99. A save in progress is rated from its board record.',
    'The rating is your standing in the paddock: bigger teams call for it and it sets your salary. It no longer slows your car\'s development, your drivers\' growth or your strategist: your team counts the grid\'s average principal there, because your decisions are the skill. AI principals are unchanged.',
    'Headhunting reads it. A bigger team calls when you beat its principal by 6 and reach what its prestige asks (a top team about 85). The winter your contract runs out, the bar is 3 points, the two-season rule is waived, there is no buy-out and the call is sure.',
    'HQ has a card with your rating, where it came from, each season, and every bigger team with the rating you need (on top in the winter, at the bottom during the season). The winter news says how the season moved it, and the story pack has all of it, the offers you took or turned down included.'
  ] },
  { v: '2.80.0', d: 'Confirm your designs, steer your power unit', date: '21 Dec 2026', l: [
    'Design office: tapping a part (or a focus, or Rush) opens a sheet first: hours needed and hours kept, the race it is out of the tunnel and on the car (express and normal build), the gain to expect with its range, the risk and the build cost for both cars. Focus and Rush are set in the sheet.',
    'A confirmed design is locked until it is out of the tunnel: no switching part, focus or rush. Cancel it (asked twice) and every hour is lost; the next design starts from zero. The engineers\' own pick is never locked: take it over through the same sheet.',
    'Works teams: the Car tab has your power unit (power and reliability against every maker) and a priority for the engine division: Power (develops about 25% faster, reliability drifts down about 1.5 a season), Balanced, or Reliability (about +3.5 reliability a season, develops about 30% slower). Your customers run the same unit.',
    'A works team no longer reads "Customer power unit" or "Your supplier designs it": the power unit tile says your engine division builds it.',
    'Fix: the gain estimate on each part tile (2.79.2) used the real package code, and it leaked: every view of the Car tab added to your team\'s know-how, the package count and the upgrade log. It now changes nothing. A save played on 2.79.2 to 2.79.4 is repaired once on load: the junk log rows go, your know-how is brought down to the grid average where it was above it, and the package count is recounted.'
  ] },
  { v: '2.79.4', d: 'Facilities news with the real numbers', date: '21 Dec 2026', l: [
    'The winter news on your facilities now tells the whole year, with the numbers: the level at the start of the season and now, what you built, the ageing every team takes, and each part (wind tunnel, simulator, factory). Before, it compared the level after your builds with the level after the ageing, rounded. A year that took the team from 3.2 to 3.5 with a new wind tunnel read "facilities age: down to level 3".'
  ] },
  { v: '2.79.3', d: 'Annual awards for a team principal', date: '21 Dec 2026', l: [
    'The annual awards gala now opens for a team principal. When the season is over and you are back at HQ, it shows every award once, and the ones your team or your drivers won are marked YOUR TEAM. Before, the awards were given but only the story pack showed them.',
    'Season has a new Awards view next to Calendar, Results and Standings. It shows the latest gala and your team\'s trophy cabinet: the team awards and the awards won by drivers in your cars, with the seasons.',
    'The winter puts your team\'s awards in the news, one item for each. If your team won nothing, one line names the champions.'
  ] },
  { v: '2.79.2', d: 'Pit wall races in the story pack, honest upgrades', date: '21 Dec 2026', l: [
    'A race weekend you run from the pit wall is now recorded in full for the story pack: Q1, Q2 and Q3 times, the grid, each car\'s tyres and stops, the race log (passes, pit stops, safety cars, contacts, retirements) and the fastest lap time. Before, only the Race button recorded this, and a pit wall weekend said "Race log: not recorded". Races already run stay as they were.',
    'A part is worth its hours. The limit on one in-season upgrade now grows with the size of the package, for every team. A floor (two units of design work) used to come out barely ahead of a rear wing (one unit). Now every part gives about the same gain per hour of design work, so a floor gives about twice a rear wing. Small parts reach the car sooner, big parts need fewer builds.',
    'Focus is an honest choice. Safe gives about 10% less, always what the tunnel promised, and the build costs 15% less. Balanced is the usual. Aggressive gives about 15% more on average, but about 1 in 4 lands below Balanced, and the build costs 20% more. Before, Aggressive cost more and gave less, and Safe gave more for less money.',
    'Rush trades money for time. A rushed part takes 25% fewer hours and gives what those hours give, with no extra risk. Each point of gain costs 25% more to build. Before, a rushed floor cost more than a full one and gave less than a rear wing.',
    'Every part tile in the design office shows the gain you can expect and the build cost for both cars, at the focus and rush you have set.',
    'The Car tab now has the car pace ladder from the driver career: every team\'s pace with the gap to the fastest and the places moved since round 1, with tabs for Aero, Engine, Chassis and Reliability. Your team is marked.'
  ] },
  { v: '2.79.1', d: 'All in is for one season', date: '21 Dec 2026', l: [
    'All in (and Next year) on the Research panel now last one season. The new season starts back on Auto, with a news item and a note on the panel. Before, All in stayed set: the new season reached the write-off at round 3 and got no upgrades for the rest of the year. This year first and Balanced stay as you set them.',
    'The story pack now says what your design office is working on, whose pick it was and how far through the wind tunnel, and the research split in words. It used to say "upgrades on auto", from a setting the Car tab no longer shows.'
  ] },
  { v: '2.79.0', d: 'Race and qualifying, pit wall style', date: '20 Dec 2026', l: [
    'On a computer the race screen is laid out like a pit wall: the timing tower down the left, the circuit big in the middle, the race view, weather, track and radio feed on the right, and a panel per driver along the bottom with his battle strip, tyres, fuel, ERS, strategy and BOX.',
    'Pause and the speed (‹ 1x ›) sit under the circuit. The calls come up over the circuit, not over your drivers.',
    'BOX opens Pit Options: every compound (dry, wet, very wet), what the fitted set has left against a new one, how many laps it lasts at his pace, where he rejoins and what the stop costs. The race waits while it is open. Keys: 1-5 a compound, Enter confirm, Esc cancel.',
    'Qualifying on a computer: the session (Q1 / Q2 / Q3, who goes out, where your cars finished) and the timing down the left, then one column per driver with his result, his run plan and his engine. A driver who goes out keeps his column ("Out in Q1 · starts P16") so his engine is still there to pick. Enter runs the session.',
    'After Q3: the timing on the left, your starting places with both engines under them in the middle, the formation grid on the right. Enter goes on to the strategy.',
    'Your new parts make one news item, when the first car gets it ("Thornton gets it first", or "Both cars have it" when they go on together). It used to make one for each car, each saying that driver got it first.',
    'The story pack logs your part when it goes on the car, by name, with the race each car first runs it ("R3 +11.7 aero floor (Thornton from R3, Matthews from R4)"). A design that is through the wind tunnel but not on a car yet is listed as in the factory, no longer as an upgrade you already brought.',
    'Phones keep the screens they had.'
  ] },
  { v: '2.78.0', d: 'The race is yours', date: '20 Dec 2026', l: [
    'Fewer calls in the manager race: only your pit window, a safety car and rain stop the race now. Worn tyres, your two cars nose to tail and a retirement come over the radio and the race keeps going (tyre % on each card, team orders in the Orders tab, BOX on each card).',
    'Stay out means stay out: the engineer asks about a stop once per stint. Say stay out (or carry on past the call) and he will not ask again until that driver has stopped; box him yourself whenever you want. Wait on the rain does the same.',
    'Keyboard in the race: Space to pause and go, 1 2 3 for the speed. When a call is up, its number answers it and Enter takes the highlighted answer. Esc closes the mode chooser. The keys are shown on a computer.',
    'Race speed back to how it was: 1x, 3x, 8x.'
  ] },
  { v: '2.77.1', d: 'Setup sliders you can see', date: '20 Dec 2026', l: [
    'Race weekend practice: the marker on each setup slider (rear wing, balance, suspension) was see-through, so you could not tell where the setting sat. It is now a solid dot, bigger, on a clearer bar. Same fix for the marker on the qualifying and strategy setup bars and the outline of the race mode you picked.'
  ] },
  { v: '2.77.0', d: 'The Season tab, built for PC', date: '20 Dec 2026', l: [
    'Results on PC: the race cards sit on the left and the full classification of the race you pick opens beside them, no pop-up. The latest race shows first.',
    'Standings on PC: the drivers and teams tables side by side at full width, names on one line.',
    'News on PC: the top story on the left, the rest of the paddock in a grid of cards on the right, filters along the top.',
    'World on PC: the hero and spotlights (leader, youngest, free agents, departures) on the left, the roster browser on the right.',
    'Records on PC: the archive hero and the Hall of Fame on the left, every season in a grid on the right.',
    'Each column scrolls on its own and keeps its place. Phones keep the pages they had.'
  ] },
  { v: '2.76.0', d: 'Your pit wall, F1 Manager style', date: '20 Dec 2026', l: [
    'Practice, manager game: after every run each driver tells you how the car feels, and each slider gets a grade (Bad, Okay, Good, Great, Optimal) with the way to move it and a green band where the ideal probably is, as in the driver career. The exact setup score is gone: you see a range, and how sure he is. Engineer decides puts his setup back, per driver.',
    'Qualifying: pick the power unit for both drivers. The engineer\'s pick is marked, a fresh unit past the allowance costs the grid drop, and the choice is locked when the race starts.',
    'The race: your cars no longer pit on their own. When the engineer wants a stop (the plan lap, worn tyres, an undercut, the weather, a safety car) the race waits and asks: box for which tyre, with the tyre left and where he rejoins, or stay out (he asks again two laps later). Stop for calls off, Engineers finish it and Simulate give the stops back to the engineers.',
    'Tyres: the strategy page shows how many laps each compound lasts at this track for each driver, and why: the car (chassis, a little aero) about plus or minus 15%, the track and the driver\'s tyre care about plus or minus 5%. The race cards show the laps left on the tyre.',
    'Race modes: one button each for Tyres, ERS and Fuel, with three dots: light blue saves (tyres, battery, fuel), green is normal, red pushes. Tap it and the race waits while you pick, with what each costs and gives; Engineer hands it back to him. Phones and the computer console.',
    'Phones: the race map takes only the room that is left, so the whole race screen fits without scrolling.',
    'Race speed: 1x is half as fast as before, a lap about every 7 seconds (as in the driver career). The other speeds are 4x and 16x.'
  ] },
  { v: '2.75.0', d: 'The manager console', date: '20 Dec 2026', l: [
    'On a computer (1100 x 600 and up) the manager game is a console of its own: a status bar across the top (team, round, Constructors place against the target, points, cash, the board, the race buttons) and a rail of tabs down the left. Phones keep the HQ they had.',
    'HQ is a dashboard that fits the window: the next race with its map and facts, the constructors table with the board\'s line, your two drivers (form, trust, full profile), the car against the grid with the wind tunnel, the objectives and the paddock inbox.',
    'Season, Car, Drivers, Staff and Money: every section becomes a panel with a title bar, laid out in two or three columns that each scroll on their own. The page never scrolls, and a column keeps its place when you sign, build or approach someone.',
    'The race weekend is in the console too: the rail shows the sessions and ticks them off, practice and qualifying put your two cars side by side with the timing down the right, strategy puts both pit walls next to the sponsor goal and race targets, and the buttons sit along the bottom.',
    'The race on a computer: a battle strip over each of your drivers, like the one in the driver game: his car in the middle, up to three cars ahead and three behind placed by the gap, the gap between each pair, DRS, and who is ahead and behind with the gap closing or growing per lap. The map gives up the room for it (on short screens the strips sit under the timing tower).',
    'The race on a computer has a TV-style timing tower: the lap and the flag on top, one slim row per car with the position, team colour, code, places gained or lost since the start, the interval (or the gap to the leader, switch on top), the tyre and its age; pit stops, the fastest lap and retirements marked, your two cars lit, a line under the points.',
    'Fixed: on a computer the race map was drawn taller than its box and cut off, so you only saw part of the circuit, zoomed in. It now shows the whole circuit.',
    'Light by default, matching the rest of the game; the moon button in the status bar switches to dark (kept on that computer).'] },
  { v: '2.74.0', d: 'The manager on a computer', date: '20 Dec 2026', l: [
    'On a wide screen (1100px and more) every HQ tab lays its cards out in two columns instead of one narrow strip, and the Scouting, Academy and Director market lists run the full width. The team name is back in the header.',
    'The Season tab uses the whole width, with the races still to come in two columns.',
    'Race weekend: practice setups, qualifying plans and strategy show your two drivers side by side; the starting grid sits next to your cars; the result sits next to the classification.',
    'The race: a big map on the left with your two drivers under it, and the whole timing tower on the right with the radio. Phones keep the layout they had.'] },
  { v: '2.73.0', d: 'Easier markets, a Season tab, research and parts you can feel', date: '20 Dec 2026', l: [
    'The Scouting cards and the Director market are a grid you scroll down, not a strip you swipe sideways.',
    'The Director market lists every free director (the pool is bigger too), and former F1 drivers the engineers loved (feedback 76 or more) come back as technical director candidates, tagged Ex-F1 driver.',
    'Your own drivers: Full profile and Scout report buttons in the Dressing room.',
    'The manager HQ has a Season tab: the calendar, results, standings, news, history and world from the driver career.',
    'Research: the card says where your split is heading and how fast (up to 30 points a race), what is banked for next year\'s car in seconds a lap, how that compares with the grid, what the last race added, the split race by race, and what it costs this year.',
    'Parts: build a part for both cars at once at the price the AI pays for one package. One car first is still there to test a part, at 55% a car. When you leave a part, the engineers build both cars at the both-cars price.',
    'Fix: the young driver test news no longer shows "undefined" as its headline.'] },
  { v: '2.72.0', d: 'Principals get headhunted', date: '20 Dec 2026', l: [
    'A principal under contract used to be safe from other teams. Now, once the winter market is done, one bigger team at most tries to buy out a principal who performs elsewhere: two seasons or more at his team, a team that did well, and clearly better than the principal the bigger team has.',
    'That can be you. The offer waits on the HQ tab: take the job (their money buys you out, and you start with their board, drivers and car) or stay (your board gains patience and your drivers trust you more). Racing on without an answer means you stay.',
    'Three races before the end of a season, the paddock tells you when a bigger team already likes your work. AI principals move the same way, and the team left behind hires the best free candidate.'
  ] },
  { v: '2.71.0', d: 'Drivers answer to your calls', date: '20 Dec 2026', l: [
    'Each of your drivers now keeps a trust in you. A team order he has to swallow, or a new part that goes to the other car first, costs trust, unless he can see why you did it.',
    'He understands when his team-mate is in the title fight and he is not, when his team-mate was on much fresher tyres, and when the part went to the car ahead of him in the championship. He does not when he is the one fighting for the title. Telling the cars to hold position only hurts the contender behind.',
    'The radio tells you how he took the call. Trust moves his form at once and counts when his contract is up; it fades a little each winter. The Drivers tab has a Dressing room with each driver\'s trust and the reasons.'
  ] },
  { v: '2.70.0', d: 'Your own academy', date: '20 Dec 2026', l: [
    'As team principal you now run the team\'s junior academy: up to 6 F2 and F3 drivers aged 22 or younger, $1.5M a season each. Sign one with 🎓 Academy on his Scouting card or in his scout report; the Drivers tab lists your juniors under Scouting, and Scouting has an Academy filter.',
    'A junior says yes when your team appeals to him enough: the same pull as the driver market, plus a bonus when he shares your flag. A star wants a bigger team; a junior of another academy also needs a team that appeals more than his own, and a $2M release fee.',
    'Every winter your simulator coaches them (more with a better simulator), never past their potential, so they are ready for F1 sooner. Your scouts know your juniors completely, and a junior leans your way when you offer him a race seat. If another team gives him an F1 race seat, he graduates and leaves.'
  ] },
  { v: '2.69.1', d: 'Sponsor targets follow the car', date: '20 Dec 2026', l: [
    'A sponsor used to keep the target it signed for the whole contract, even after the car fell back: partners signed when the car was the 2nd best kept asking P3 from a car that is now 8th.',
    'At every season start, once the new car is built, each deal is reviewed. The target becomes the easier of the one it signed and what the new car makes realistic: the board target for the title sponsor, one place more for a partner. It never asks for more than it signed, and goes back toward it if the car returns.',
    'The money in the contract does not change. You get a news item when your sponsors ease their targets, and the Money tab shows “Eased from P3” before the first race. Saves at the start of a season are reviewed when you load them.'
  ] },
  { v: '2.69.0', d: 'Scouting for the principal', date: '20 Dec 2026', l: [
    'The Drivers tab has Scouting instead of the market strip: filters for the market, your watchlist, the F1 grid, reserves, F2 and F3 juniors, a sort by rating, stars or age, and a rail of cards (a few at first, more at the end). Tap a card for the scout report.',
    'You learn a driver in four steps: Unknown (a rating band, no potential), Seen (rating, a range of stars, his type), Scouted (every attribute, the stars, his contract) and Full file (his ceiling and the Paddock file). A driver on the F1 grid starts as Seen, one you raced against as Scouted.',
    'Four scouts: 👁 Watch puts one on a driver and every race your team runs teaches you more (Seen after 2, Scouted after 5, Full file after 9). What they learn stays learned. A driver whose contract still runs can be watched, and your scouts flag the season he comes on the market.',
    'An offer to another team\'s driver now makes the news: the approach, then his answer, once a season. It does not change his answer.'
  ] },
  { v: '2.68.2', d: 'Story pack: a finished season reads as final', date: '20 Dec 2026', l: [
    'In the paddock years of the story pack, the drivers\' line for a season that has run all its rounds now reads "S25 final" instead of "S25 so far".'
  ] },
  { v: '2.68.1', d: 'No phantom champion from your last season', date: '19 Dec 2026', l: [
    'Becoming a principal filed your last season as a driver without you in it: everyone below you moved up a place, and the runner-up was filed as that year\'s champion. Driver profiles, career titles and the season browser counted that phantom title (Adrián Iglesias showed one title too many in a game where the player won S22).',
    'Your last season is now written with you in it, and saves that already carry the shifted record are repaired once when loaded, from each driver\'s own season line.'
  ] },
  { v: '2.68.0', d: 'The story pack while you wait for a team', date: '19 Dec 2026', l: [
    'Your principal section in the story pack gives your F1 record (titles, wins, podiums, poles) instead of totals that counted the junior years, and each track\'s "Your record here" now says it is your record as a driver.',
    'A new THE WAIT section between jobs: how long you have been away, when you join the list, the latest a team will call, the rating you join with, the jobs to watch, the teams that remember you and the offer when there is one.',
    'The paddock pass shows the rating you will join the list with (~72 for most champions). The old reserve-year sim can no longer run in the manager career, and the save keeps a short log of every watch, skip and winter.',
    'Every race you watch between jobs is now recorded in full like a driver\'s weekend: Q1, Q2 and Q3 times, the grid, tyres and stops, the race log and the lap chart. Story pack · this race sits on the last-race card, so you can copy each race as you go.'] },
  { v: '2.67.1', d: 'Skipping the season takes a second tap', date: '19 Dec 2026', l: [
    'Between principal jobs, "Skip to the end of the season" now asks for a second tap and sits further from the Watch the race button, so one stray tap no longer runs the whole season.'] },
  { v: '2.67.0', d: 'Season, cars and pit walls between jobs', date: '19 Dec 2026', l: [
    'Season between principal jobs is now the driver\'s Season tab: calendar, results, standings, news, world and records, with the leader, the gap to P2 and the constructors\' leader instead of your own points, and a Watch the race button.',
    'Cars: the car pace ladder (pace and every part, gaps to the fastest, places gained since round 1), then every car on the grid as a card with its livery, pace, standing, points and parts.',
    'Pit walls: a principal ladder, then every team\'s principal and technical director with rating rings, age, contract and years in charge. The three weakest pit walls are marked as jobs to watch.'] },
  { v: '2.66.0', d: 'The years between jobs look like the driver\'s hub', date: '19 Dec 2026', l: [
    'Without a team in the manager career the game now uses the driver\'s hub: the side menu on a computer, the bottom bar on a phone, and five tabs: Home, Season, Cars, Pit walls and Career.',
    'Home: the next race with the start lights (watch it, or skip to the end of the season), your paddock pass with your F1 record, seasons away and the latest call, the timing tower, the jobs to watch, the last podium and coming up.',
    'Season has every driver, every team and the calendar with each round\'s winner. Career has your F1 record, the teams that remember you, the champions since you stopped, the story pack and the Hall of Fame. An offer comes first on Home and holds the season until you answer.'] },
  { v: '2.65.0', d: 'A send-off when you retire', date: '19 Dec 2026', l: [
    'The retirement screen is new: your helmet and name in your last team\'s colours, a trophy for every world title, your F1 wins, podiums, poles, starts and legacy in big numbers.',
    'The legend: every all-time record you hold and by how much, your best season and your biggest title margin. Then every season on a timeline and every team you drove for, with titles and wins.',
    'The next chapter (team principal, a new rookie or protégé, a new world) as big choices, and your legacy: the Hall of Fame book and the backups in one place.'] },
  { v: '2.64.0', d: 'Export your Hall of Fame', date: '19 Dec 2026', l: [
    'New Hall of Fame button on the Archive page (and the Years tab while you wait for a team). It opens like the story pack: copy it as text into a chat, download it as .txt, or save it as a page that opens in any browser, even offline, and prints to PDF. It is also a scope in the story pack.',
    'Inside: your career season by season with your team-mate and the team principal and technical director you raced for, your years on the pit wall, every world champion with his team\'s principal, director and engine, the constructors\' champions, and the all-time records.',
    'From now on every finished season keeps the whole grid\'s principals, directors and engines, so the book is exact. Older seasons are rebuilt from people\'s job records and the rules-change reports: staff names exist from the season the paddock staff system started.',
    'Fix: a principal or director who retired lost his whole job record, so he vanished from the history of the teams he ran. It is kept now.'] },
  { v: '2.63.0', d: 'Heritage teams: Brennhart and Valerio', date: '18 Dec 2026', l: [
    'Brennhart and Scuderia Valerio are heritage teams. If one sinks far enough to be sold, it is rescued instead: new owners, money, engineers and a stronger director, but the same name, colours, logo and records. The other teams are still sold and renamed as before.',
    'A heritage team is bought by a car maker or an investment group, never a small racing outfit. The team profile and the story pack say who owns it.',
    'Fix: once you retired to the pit wall, no team was ever taken over again. Takeovers now go on through your manager career, and if your own team is sold, the new owners keep you as principal.'] },
  { v: '2.62.0', d: 'Reliability: the power unit and the car', date: '18 Dec 2026', l: [
    'Reliability now has two halves. Each engine maker has its power unit reliability, shared by its works team and all its customers. Each team keeps its own car reliability (hydraulics, gearbox, brakes, cooling, electrics) and develops it as before.',
    'A works team reads 50% power unit and 50% car. A customer reads 60% power unit, 40% car: it has no say in the power unit and often buys the gearbox too.',
    'A power unit keeps its standing through a rules era, so a weak one stays weak until new rules. New makers start below the field.',
    'How long a power unit lasts depends on the power unit alone. A mechanical retirement now says what failed: the power unit, or the car (hydraulics, gearbox, brakes, cooling, electrics).',
    'The Team page shows both halves under Reliability.'] },
  { v: '2.61.0', d: 'Fix: a sacked team principal really leaves', date: '18 Dec 2026', l: [
    'When a team parted ways with its principal over the winter, he stayed in charge for another whole season, and sometimes the man just hired was the one blamed. The winter market ran before the decision was taken.',
    'The decision now comes first, so the team names a successor in the same winter.',
    'Saves at the start of a season with a principal still waiting to leave are fixed on load: in Season 22, Lumière replace Stefan Gruber.'] },
  { v: '2.60.0', d: 'Change your abilities between races', date: '17 Dec 2026', l: [
    'Your ability loadout no longer locks for the whole season. It locks when a race weekend starts and opens again once the race is over.',
    'Between races you can swap abilities in and out, for example Raincraft for a wet weekend. The next weekend uses the new loadout.',
    'During a weekend, including a race saved halfway, the loadout stays locked.'] },
  { v: '2.59.0', d: 'Wear the flag: national helmets', date: '17 Dec 2026', l: [
    'Two Malaysian helmet designs in the editor: Jalur Gemilang (stripes, blue crown, crescent and 14-point star) and Harimau Malaya (yellow with black tiger stripes and a crest).',
    'They sit at the top of the design list, in career creation and in the pre-season redesign. Picking a classic design or Surprise me goes back to your own colours.',
    'National designs are for your driver only. AI helmets are unchanged.'] },
  { v: '2.58.0', d: 'Young drivers: a fair team-mate duel', date: '17 Dec 2026', l: [
    "A young driver's season is judged half against his car and half against his team-mate, and it moves his ceiling. Until now every race behind the team-mate counted the same, whoever the team-mate was, so a young driver next to a world champion lost a point of ceiling for losing races anyone would lose.",
    "Each duel is now measured against what the rating gap says should happen. Equal team-mates count as before; losing to a much better team-mate costs little, and beating him counts for a lot. Across the grid the number of rising and falling ceilings is unchanged.",
    "Saves in a season that has started get it from next season."
  ] },
  { v: '2.57.0', d: 'Who the new owners are', date: '16 Dec 2026', l: [
    "Every company that can buy a team now has a profile: where it is based, when it was founded, what it does and why it came to F1. Six car makers, four investment groups and five racing outfits, all fictional.",
    "A bought team's story on the team profile and the dossier is its owner's, with the factory it races from. New takeover news says who the buyers are, and the story pack lists the owners."
  ] },
  { v: '2.56.1', d: 'Fix: bought teams in the dossier', date: '16 Dec 2026', l: [
    "The team dossier, trophy room and HQ header of a team that was bought showed \"[object Object]\" where the factory base goes. They now show the base, Est. with the season the new name began, the records under the new name and the Formerly card."
  ] },
  { v: '2.56.0', d: 'A bought team keeps its factory, not its records', date: '16 Dec 2026', l: [
    "When a team is sold and races under a new name, its titles, wins and season history start from zero under that name, as F1 counts it. The old team keeps its records.",
    "The team profile shows a Formerly card for each earlier name: its years, titles, wins (including the ones from before your career), who bought it, and its own season table in its old colours.",
    "The factory base stays, Founded shows the season the new name began, and the story pack names each team's earlier names and owner."
  ] },
  { v: '2.55.0', d: 'New cars, new chances', date: '16 Dec 2026', l: [
    "A major regulation change can now bring a breakthrough: at most one team finds something in the new rules that the others missed, and starts the new era with a big step (about half a second a lap). A team that prepared for the rules, and one that was not at the front, has the better chance.",
    "It can also bring a miss: up to two teams read the rules wrong and start the era well off the pace (about 0.35 s a lap). Any team can miss, a team that did not prepare more often, the champion a little more often too.",
    "Both are decided in the winter the new cars are built and told in the news. Minor changes are not affected."
  ] },
  { v: '2.54.0', d: 'R&D: develop this car, research the next one', date: '15 Dec 2026', l: [
    "Next year's car now starts from this year's car. In the winter a team adds what it researched during the season, plus half of a package it had not finished. There is no free winter package any more, so a team that is ahead stays ahead unless the others out-research it.",
    "Every round the factory splits its work between Develop (this car) and Research (next year's car). The R&D programme card on the team screen shows the split race by race, what is banked for next year, and where the research goes.",
    "No more dice in car development: packages do not fail on a roll, there are no lucky breakthroughs, the timing and the part a team works on are decided, not rolled, and the engine makers improve without luck. A strong technical director gets more out of every package and every hour of research; a weak one wastes some of it and works more from habit than from where the car is slow.",
    "The 99 wall is gone. Aero, engine and chassis can go past 99 (reliability still stops at 99). A part can only get so far ahead of the grid average, so nobody runs away for ever.",
    "Because the grid is now further apart after the winter, a rules change needs a slightly bigger gap before it is called (fastest car about 6.5 points ahead of the average for minor rules, 7.9 for major).",
    "Tested on 16 careers of 12 seasons each, against the old rules: the leader after the winter is about 7.5 points ahead of the average (was 5.3) and 1.5 ahead of second place (was 0.8). The winter keeps about 89% of the gap (was 75%). Three different champions in 12 seasons, as before.",
    "Older saves switch to the new R&D from their next season."
  ] },
  { v: '2.53.0', d: 'Car ratings that climb through an era', date: '15 Dec 2026', l: [
    "Car ratings no longer drop every winter. Over the winter the whole grid finds lap time, and the ratings now show it: every tenth of a second the field gains adds 2.2 to every car's aero, engine, chassis and car pace. Through a rules era the numbers keep climbing, past 100 and well beyond.",
    "When major new rules come in, the cars are slower and the numbers fall with them, then start climbing again. Minor rule changes cost a little.",
    "Every car gets the same era points, so gaps, places and the race itself are unchanged. Reliability is not speed and keeps its own scale. The car pace ladder shows what the era adds, in points and in seconds a lap.",
    "Tested over 12 seasons: the grid started around 67 to 91, reached about 132 to 146 near the end of a long era, and fell back to about 87 to 93 when new rules arrived."
  ] },
  { v: '2.52.0', d: 'New owners with an identity', date: '15 Dec 2026', l: [
    'Who buys a team now depends on the team. A car maker goes for a team with a name and a history of wins. It brings a strong technical director, more engineers, faster factory growth and money over five seasons.',
    'New: racing engineering outfits, small companies of people who know cars, like Haas or Brawn GP. They are the most common buyer of a small team. Little money, but their upgrades come out better and break less, and they stay for good.',
    'Investment groups are rarer and mostly buy a team that is broke. They put big money in early but have little patience: three seasons in the bottom three and they stop paying, cut engineers and put the team up for sale again. It is sold the next winter, never to another fund.',
    'The sale talk hints at the kind of buyer. Every takeover owner has its own badge, colours and livery, including five new outfits: Brandt, Moreau, Lindqvist, Okafor and Castellan.'
  ] },
  { v: '2.51.0', d: 'Sale talk before a takeover', date: '15 Dec 2026', l: [
    'With four races left, a team heading for a takeover makes the news: "up for sale" when the deal is certain, "could be sold this winter" when it depends on where the team finishes, with the place it has to stay in. The buyer is named in the winter.'
  ] },
  { v: '2.50.0', d: 'Takeovers that actually happen', date: '15 Dec 2026', l: [
    'A team that lives at the back now gets sold: bottom three of the constructors in 7 of the last 8 seasons, with the least money or the weakest facilities. Before, it had to be bottom two six seasons in a row, so one lucky P7 or P8 kept a hopeless team unsold for decades.',
    'Two teams can be sold in the same winter, then no takeover for five seasons (was one every ten).',
    'The story pack lists the takeover rule and how many of the last 8 seasons each struggling team spent in the bottom three.'
  ] },
  { v: '2.49.0', d: 'Rival teams run their practice', date: '15 Dec 2026', l: [
    'AI teams no longer take a plain engineer setup every weekend. They work through practice like you do and land around 87% on average, higher with a good technical director, a better simulator and drivers who give good feedback, and their weekend-to-weekend swing is much smaller.',
    'A sharp practice still pays: a near-perfect setup is worth a few hundredths a lap over a good rival team, not a tenth over everyone as before. Engineer decides (no practice) is unchanged at about 78%, so skipping practice now costs you against the field.'
  ] },
  { v: '2.48.0', d: 'Watch the paddock between jobs', date: '15 Dec 2026', l: [
    'After you retire to become a team principal, the years without a team now have their own screen, in tabs: Race (next race with run or skip, last podium and full result, title fight), Teams, Cars (pace bar plus aero, engine, chassis and reliability), Drivers (rating and age), Pit walls (each principal and director with rating and contract) and Years (champions and car pace at the start of every season).',
    'Tap any team or driver to open the full paddock dossier: car parts, staff, money, sponsors, ratings, career.',
    'An offer now shows the team\'s car pace, last result, prestige and drivers before you answer.',
    'Story pack: a new Paddock years scope, and every pack now has a THE PADDOCK YEARS section: constructors and drivers by season, each car\'s pace journey start to end, staff moves each winter, retirements, and the full lineups now (principal, director, tech staff, drivers). Car pace is recorded from this version on; older staff moves are rebuilt from job records.',
    'No more endless waiting: if no team has called after five seasons away, a team that needs a principal (one of the slower half, with the weakest pit wall) offers you the job. Turn it down and another call comes the next winter.'
  ] },
  { v: '2.47.0', d: 'Ask for a lower salary', date: '14 Dec 2026', l: [
    'In the driver market you can now set your salary demand: full, 85%, 70%, 55% or 40%. Each level shows the salary and how many teams could pay it.',
    'A team can only spend 30% of its revenue on a driver, so a top driver on the maximum salary is out of reach for the smaller teams. Ask less, and a team that wants you but could not pay you now makes an offer, on top of the usual ones. Offers you already hold stay as they are.',
    'Fix: a driver with a negative wallet could not sign a contract that costs nothing to sign.'
  ] },
  { v: '2.46.0', d: 'Play offline, update when you are told', date: '14 Dec 2026', l: [
    'The game now keeps a copy of itself in your browser after one visit online. With no internet it still opens, with your saves.',
    'When a new version is out, a bar at the top says so. Update saves your game (a race in progress included) and loads the new version; Later hides it until you next open the game.',
    'What\'s new shows the three newest versions, with the older ones folded away, and a Close button that stays at the top.'
  ] },
  { v: '2.45.0', d: 'A smaller winter catch-up', date: '14 Dec 2026', l: [
    'Winter development packages are now 60% of their old size. The teams at the back still gain more than the front over the winter, but they no longer jump half the grid in one go: the order you finished in carries over much more often.',
    'Because the field stays spread after the winter more often, rule changes now come mostly from the field being too far apart rather than from the calendar.'
  ] },
  { v: '2.44.1', d: 'Rule changes judged on the new cars', date: '14 Dec 2026', l: [
    'The governing body now looks at the field after the winter, on the cars that will actually race, instead of at the end of the season. A field that spread out in the season but came back together over the winter no longer brings a major change.',
    'New thresholds for the new measure: a minor change from 5.3 points of car pace over the average, a major one from 6.5. Changes still come 3 to 5 seasons apart, with one full season of notice, about as often as before.'
  ] },
  { v: '2.44.0', d: 'Mentality centre, scouting and marketing you build', date: '13 Dec 2026', l: [
    'Three new buildings on the Staff tab, levels 1 to 3 ($4M, $7M, $10M; 3, 5 and 7 races, ready at once if built before round 1). They share the season\'s facility allowance with the wind tunnel, simulator and factory.',
    'Mentality centre: your drivers\' form falls 12% less per level after a bad race.',
    'Scouting: the driver market shows the potential of drivers aged 25 or under (a range, closer each level, exact at level 3), marks the scouts\' pick, and from level 2 keeps the best young prospects on the list.',
    'Marketing: sponsors pay 3% more per level, race by race.'
  ] },
  { v: '2.43.0', d: 'Race targets and bonuses for your drivers', date: '13 Dec 2026', l: [
    'Every race each of your drivers gets a finishing target: the place his car and his skill should give. It shows on HQ, the Drivers tab and the race strategy screen, and the result screen says who made it.',
    'You choose the race bonus on the Drivers tab: Off, Standard (1.5% of his yearly pay per target met, at least $100k) or Big (3%, at least $200k). It is paid from your R&D money.',
    'A paid target lifts his form a little and makes him loyal, which helps when you renew him. Half of the loyalty carries into the next season. With the bonus off, nothing extra.'
  ] },
  { v: '2.42.0', d: 'Drivers and Money tabs in the same look', date: '13 Dec 2026', l: [
    'Drivers: your two drivers as rating cards in the team colours with their contract, form and the renew/release calls; the driver market as cards you swipe (gold 85+, silver 75+, bronze), with pay and contract length as switches.',
    'Money: a bank banner (cash, budget against the cost cap, sponsors, prize money, bonuses), the board as a target-against-now graphic with a patience gauge, the board objective and sponsor goals as mission cards, and your partners as brand tiles.'
  ] },
  { v: '2.41.4', d: 'HQ on a par with the Staff tab', date: '13 Dec 2026', l: [
    'No plain white cards left on HQ: your drivers are rating cards in the team colours (OVR, helmet, form on a dark strip), missions are full-colour cards with a coin reward, R&D is a blueprint bay with a progress ring, the last race a chequered banner, the teammate battle a VS banner and the paddock a dark ticker.'
  ] },
  { v: '2.41.3', d: 'More show on HQ', date: '13 Dec 2026', l: [
    'The next race card has start lights, the Friday-Saturday-Sunday timeline, weather and your team\'s result at this track last year; long Grand Prix names no longer break on a wide screen.',
    'A last-race strip (both cars, points, the sponsor goal), a season trace of your constructors\' place in the garage banner, and a race head-to-head between your two drivers.'
  ] },
  { v: '2.41.2', d: 'The Staff tab gets the same look', date: '13 Dec 2026', l: [
    'Your principal and technical director are rating cards (gold 80+, silver 65+, bronze). The director market is a row of cards you swipe, each showing how much better or worse than yours.',
    'Factory staff as a gauge, the facility build card as a dark blueprint bay with level pips and hazard stripes while a part is being rebuilt, and the winter money as a four-way switch.'
  ] },
  { v: '2.41.1', d: 'A race-weekend look for the manager HQ', date: '13 Dec 2026', l: [
    'HQ now looks like a broadcast: a garage banner with your car and the constructors\' place like a TV graphic (gap to the team ahead, the target), owner, cash and sponsors as a HUD.',
    'Missions: this weekend\'s sponsor goal and the board objective as quests with their rewards. Driver cards with car number, helmet, OVR and the last five results as coloured pills.',
    'Standings as a timing tower, and the paddock feed now shows the newest stories (the old inbox showed the season\'s first four).'
  ] },
  { v: '2.41.0', d: 'Build your own facilities', date: '13 Dec 2026', l: [
    'As a team principal you now order facility work yourself on the Staff tab: wind tunnel, simulator or factory, a small step (+0.5 level, $5M, 3 races) or a big one (+1 level, $10M, 6 races).',
    'Ordered before round 1, the work is done over the winter and is ready at once. Ordered during the season, the part works a quarter of a level lower while it is rebuilt, then the gain lands.',
    'You may spend up to 40% of the R&D fund on facilities each season, the same limit as every AI team, and that money is not spent on the car. Winter plan: let the board build like the AI teams, or decide yourself.'
  ] },
  { v: '2.40.1', d: 'Focus counts less', date: '13 Dec 2026', l: [
    'Focus (confidence on race day) now gives about 30% less edge, for every driver: at the very top up to 0.14 s a lap in the race (was 0.20), 0.17 s in qualifying (was 0.25), 28% fewer mistakes (was 40%), and a smaller boost in wheel-to-wheel fights. A driver in the middle band barely notices it; skill and the car decide more.'
  ] },
  { v: '2.40.0', d: 'Board objectives and sponsor race goals', date: '13 Dec 2026', l: [
    'Every race weekend one of each team\'s sponsors asks for one result: a car in the top K, both cars in the top K, a car high on the grid, or beat a rival team. Meet it and the sponsor pays a bonus. The bar is set by how strong the car is, so a goal is met about half the time.',
    'Every team plays the same goals, the AI included. New sponsor deals are a little smaller to pay for it, so on average a team earns the same money (sim: $115.6M a year before, $115.4M now); more of it now depends on results.',
    'As a team principal the board adds a season objective on top of the constructors\' target: wins, podiums, Q3 starts, points finishes, or finish ahead of the team with the closest car. Done: patience +6 and $3M. Missed: patience -4. You see it on HQ, the Money tab, the strategy page and the race result.'
  ] },
  { v: '2.39.0', d: 'Pit crews for every team, and named parts in the news', date: '13 Dec 2026', l: [
    'Every F1 team has a pit crew rating. A better crew stops quicker, more consistently, and gets fewer stops wrong. The best and worst crews are about a quarter of a second apart on an average stop.',
    'Crews train every race: low budget (saves money, the crew slips), standard, or intensive (costs money, the crew improves). AI teams choose by their money; as a team principal you choose for your team on the Staff tab, or leave it on auto.',
    'Upgrade news, failed packages and rumours now name the part (a new floor, a rushed front wing), in the driver career too. Only the words change: the cars develop exactly as before.'
  ] },
  { v: '2.38.0', d: 'Manager: car parts you design, build and fit', date: '12 Dec 2026', l: [
    'Team HQ, Car: a design office replaces the single upgrade project. Pick the part (front wing, rear wing, floor, suspension, brakes, cooling, gearbox, or the power unit for a works team), the focus (safe, balanced, aggressive) and whether to rush it.',
    'A design takes wind tunnel hours: about 18 a race. A finished part comes out of the tunnel with an estimate; its real gain shows after its first race. A part that does not correlate is slower on track, so trying it on one car first is a real choice.',
    'Build each car\'s part yourself: normal (on the car after the next race) or express (+50%, on the car for the next race). Leave it for a race and the engineers build it for both cars.',
    'Your two cars can now differ: the Car tab shows each car\'s ratings and the parts on it, and the race and qualifying use each car\'s own parts.',
    'The Car tab is a garage now: both cars drawn from above with a marker on every new part, a wind tunnel with the hours ring, part tiles, blueprint cards in the factory, an engineering radio and each rating as a strip with every team on it.',
    'Part text says what it does in the game: which rating it raises and how big the step is. A rear wing and a floor both raise aero; the floor is the bigger step.',
    'Balanced against the AI\'s one-project model by simulation: the same work rate and money, the same failure odds.'
  ] },
  { v: '2.37.0', d: 'Race weekend: practice, qualifying, strategy and result in the driver weekend look', date: '12 Dec 2026', l: [
    'Manager weekend pages now look like the driver race weekend: the navy session banner with the circuit and the weekend steps, white driver cards and the dark timing rows.',
    'Practice: a card per driver with a confidence bar, the three sliders with coloured feedback chips, and the programme as a switch.',
    'Qualifying: a verdict per car (through or out, and by how much), run-plan cards with grip, traffic and flag-risk pips, the drop zone in the timing, then the starting grid with every car.',
    'Strategy: every plan with its stint bar on a lap ruler, the tyre sequence and the time it is worth. Only one plan per driver is marked fastest; a tie says same time.',
    'Result: a hero with both your cars, places gained or lost, points, and the team in the table, then the full classification.'
  ] },
  { v: '2.36.1', d: 'Fix: the budget bar at the cost cap', date: '12 Dec 2026', l: [
    'Team HQ, Business: the R&D fund bar (fund, what is left, the next package) was invisible once your team reached the cost cap. It shows again.'
  ] },
  { v: '2.36.0', d: 'Race weekend: the live race on one screen', date: '11 Dec 2026', l: [
    'The live race now fits one phone screen with no scrolling: lap and flag on top, the circuit, a timing strip around your cars, the radio line, and both your drivers side by side.',
    'Each driver card: position (flashes green or red when it changes), gaps, a tyre ring that empties as the tyre wears, fuel, battery, and tap-to-change pace, ERS and fuel modes. BOX opens a tyre picker.',
    'The big calls (safety car, rain, worn tyres, team orders, a retirement) come up over the map with the answers as buttons, and the race waits for you.',
    'The menu holds team orders, the full radio, the full running order, stops on or off, and letting the engineers finish.',
    'The same look as the driver career race: the navy circuit card with the live weather strip and lap progress, the radio card, the lap header. Five red lights at the start, the map glows yellow under the safety car, a chequered flag at the end. Turn the phone sideways for map on the left, cars on the right.',
    'The pit wall (☰) has four tabs. Strategy: each car\'s stints on a lap timeline, tyre life left at the current wear, the next stop one lap earlier or later and its tyre, box now. Orders: your two drivers face to face with the gap, the three orders explained, race control. Timing: the full tower, gap or interval. Radio: the whole log.',
    'New on the driver cards: DRS and DEFEND tags (from lap 3, not under the safety car), IN PIT, fastest lap, and how much each gap moved on the last lap (green when it goes your way).'
  ] },
  { v: '2.35.0', d: 'Manager career: the race weekend', date: '11 Dec 2026', l: [
    'Race weekend for both your cars, from practice to the flag, in place of the old pit wall cards.',
    'Practice: three sessions. Each car has its three setup sliders; after each run the driver tells you which way each slider should go and how sure he is, with a timing sheet for the whole field.',
    'Qualifying: Q1, Q2 and Q3 with a run plan and tow choice per driver. Your practice setup is the one that is scored.',
    'Strategy: the engineer\'s plan, the best one-stop, the best two-stop and another start tyre, each with the time it costs against the best.',
    'Race: the circuit with every car, a timing tower around your cars, the radio, a panel per driver (pace, fuel, ERS, box on any tyre) and team orders. It stops for the big calls unless you switch the stops off.',
    'Result: the classification with places gained or lost. You can still simulate the weekend from any point.'
  ] },
  { v: '2.34.0', d: 'Manager career: the team HQ', date: '11 Dec 2026', l: [
    'The manager screen is now a team HQ with a bottom bar: HQ, Car, Drivers, Staff and Money.',
    'HQ: the next race (race weekend or simulate), your place against the target, the owner\'s patience, cash, your drivers, the car project and the inbox.',
    'Car: each part against the best on the grid, the current upgrade package as a bar, and a new call: bring packages early, standard, or wait for a big one (early ones fail more often, big ones are worth more). You can also shelve this year\'s work for next year\'s car.',
    'Drivers: your two drivers with renew and release, and the market as a list with one Offer button (pay and years set once at the top).',
    'Staff: you and your technical director with ratings, the director market, staff and the three facilities, and winter money.',
    'Money: cash, budget against the cost cap, sponsors and the board.'] },
  { v: '2.33.0', d: 'Tight tracks are hard to pass on', date: '11 Dec 2026', l: [
    'On the tight street tracks a faster car stuck behind could still get by sooner or later, because it tried every lap. Each attempt there is now harder.',
    'Tested over 12 seasons: Monte Albrecht about 11 clean passes a race (was 22), Duinveld and Senja Marina 13 to 18 (were 22 to 27), the medium tracks a little fewer, the open tracks unchanged. Contacts and retirements are unchanged.',
    'Qualifying matters more at those three tracks.'] },
  { v: '2.32.0', d: 'Manager career: a tidier office', date: '11 Dec 2026', l: [
    'The manager screen has tabs: Home, Office, Drivers, Race and Board. The race buttons and a status strip (target, place now, the owner\'s patience as a bar, cash, contract) stay on every tab.',
    'The pit wall shows a lap bar and the running order: the top ten and your cars, with tyres and the gap to the leader.',
    'The office tells you when there is no money outside the cost cap to send anywhere.',
    'A manager save on the main menu shows you as team principal with the team\'s place and the next race.',
    'Race reports in a manager career say where your two cars finished.'] },
  { v: '2.31.0', d: 'Manager career: the board sets the target', date: '11 Dec 2026', l: [
    'Your team\'s target now comes from the board: where the car ranks, one place higher at a big team (prestige 8+), one lower at a small one (3 or less).',
    'Your own ambition no longer moves it. Ask for a harder target before round 1 if you want one; that deal holds for the season.',
    'Fewer principals lose their job for finishing where the car deserved (sims: 7 of 183 team-seasons, was 17 of 157).'] },
  { v: '2.30.0', d: 'Manager career: the principal\'s story', date: '11 Dec 2026', l: [
    "The story pack has a manager edition: 'Me, the team principal' with your background, rating, reputation, contract, the board's target and the owner's patience, the office calls, your driver deals, your pit wall calls race by race, and every season you have had.",
    "Your record as principal (seasons, teams, constructors' and drivers' titles in your cars, wins, podiums, best place, and how far you lifted a team) is kept apart from your driving record and shows on the manager screen.",
    "The Hall of Fame keeps principals beside drivers, with a legacy score.",
    "Every winter the paddock reviews your season: the place against the target, the wins, and the owner's patience."
  ] },
  { v: '2.29.0', d: 'Manager career: the weekend plan', date: '11 Dec 2026', l: [
    "A Weekend plan card for both of your cars before each race, used whether you run the race from the pit wall or let the engineers run it.",
    "Practice: Auto (the engineers' setup), One-lap trim (about 0.036 s quicker in qualifying, 0.018 s slower in the race) or Long runs (0.024 s slower in qualifying, 0.03 s quicker in the race).",
    "Qualifying: Auto, two runs (a banker then the final), one run mid-session (saves a soft set for the race, a slower track; Q1 and Q2), or one late run (the fastest track, but a yellow in the last minute leaves no time). The tow on or off. The same rules every team runs under.",
    "The plan is for that round; the next round starts on Auto.",
    "Tested paired (same races, same seeds) on a midfield team: average grid Auto 11.3, one-lap trim 10.9, long runs 11.6, mid-session 11.6, one late run 12.9; points per car per race within 2.6 to 2.8 for all. A choice for the track, not a shortcut."
  ] },
  { v: '2.28.0', d: 'Manager career: the pit wall, first step', date: '11 Dec 2026', l: [
    "Once you run a team, each race can be run from the pit wall: Next race · at the pit wall. Or let the engineers run it as before.",
    "The race runs until something needs a call: a safety car, rain or a drying track, a car's tyres going off, a retirement, or your two cars running nose to tail. Then you decide, or run on: to the next call, five laps, or to the flag.",
    "For each car: Auto (the engineer), Save, Normal or Push; box now on the tyre of your choice; or stay out for two more laps. The car still runs on the driver's own skill.",
    "Team orders: let them race, hold position, or swap. The AI no longer gives orders for your team. A swap is refused, by rule, when the driver ahead is the senior man: 30 or older, rated at least as high, and ahead in the championship.",
    "Tested over 6 worlds x 22 races: a midfield team scored 172 points on the engineers alone; well-judged team orders took it to 192; crude tyre and push calls lost points (140). Always pushing loses points. The pit wall rewards judgement, it does not beat the car.",
    "Plain screen for now (the race graphics come with the UI pass). A reload mid-race starts the race again from the grid. Qualifying and practice calls come next."
  ] },
  { v: '2.27.0', d: 'Manager career: the board and the money', date: '11 Dec 2026', l: [
    "The owner's patience (0 to 100) now decides your job, by rule, with no dice. Every winter it moves with your constructors' place against the board's target: +8 for each place better (up to +16), -8 for each place worse (down to -40), and -8 more when the team is deep in debt.",
    "At 0 you are sacked. When your contract ends you are kept at 35 or more (3 more years at 70 or more), otherwise the owner looks elsewhere. Below 30 the paddock hears that the owner is losing patience.",
    "Before round 1 you can talk to the board once: ask for a harder target and the owner adds $6M now, or an easier one and he takes $4M back and loses 8 patience.",
    "Backgrounds now matter. Engineer: your read of the weak links (and your own winter diagnosis) carries 60% of the usual error. Driver: drivers answer your offers 6 points warmer. Business: sponsors pay your team 12% more, the owner starts at 70 patience instead of 60, and a harder target brings $9M instead of $6M.",
    "A Board & money card shows the target, where you are now, the owner's mood, cash, sponsors and your contract.",
    "Tested on the two weakest teams, 6 worlds x 8 seasons on Auto: out (sacked or not kept) 2 to 5 times in 35 to 44 seasons in a job, close to the AI principals (about 3% sacked and 8% not kept a season). Always asking for a harder target: 7 out in 34 seasons."
  ] },
  { v: '2.26.0', d: 'Manager career: the office, drivers', date: '11 Dec 2026', l: [
    "The office now has a Drivers card. Renew a driver in his last year for 1 to 3 years, let him go, or release one with time left (his contract is paid off, half of what is left).",
    "Sign a driver whose contract ends at another team, an F1 reserve, or an F2 driver ready for F1, if you have a free seat for next season. Pick the pay: fair, +30% or +60%. The board will not go much over the driver budget.",
    "The driver answers at once, by rule: your team's place and prestige, your reputation, and the pay against what a driver of his rating expects. A good driver at a good team would rather stay. The same offer always gets the same answer.",
    "Deals happen in the winter market. Any seat you leave open is filled by your own judgement as principal, as before.",
    "Tested on the weakest team over 4 seasons and 6 worlds, average constructors' place: Auto 7.9, renew everyone 8.4, sign the best who will come and replace weaker drivers 7.4. Most top drivers turn down a back-of-the-grid team."
  ] },
  { v: '2.25.0', d: 'Manager career: the office, technical side', date: '11 Dec 2026', l: [
    "Once you run a team, the manager screen has an office. Every lever starts on Auto, which is your own judgement as principal with the error your rating carries; pick one to make the call yourself. Each replaces exactly the call the AI principal would make for your team, with the same consequences.",
    "Each upgrade goes to: Auto, follow the technical director, or a part of your choice (no engine for a customer team). Overrule a director who was right too often and he may walk out, as with any principal.",
    "Next year's car: Auto, this year first, balanced, next year, or all in (writes the year off). The share moves at the usual pace.",
    "Winter money outside the cost cap: Auto, a better director's salary, facilities or staff. A team below the cost cap has little or nothing to spend here. Your read of the weak links (director, staff, facilities) is shown, with your rating's error.",
    "Technical director: keep him, or replace him in the winter with a personal call to a candidate from the pool. His contract is paid off (half of what is left), and the candidate still picks the best offer.",
    "Tested on the weakest team over 4 seasons and 6 worlds, average constructors' place: Auto 7.8, follow the director 8.0, every upgrade on aero 8.9 (84% of calls against the director), this year's car first 9.3, next year's car 8.0. A bad call costs you; nothing beats Auto for free."
  ] },
  { v: '2.24.0', d: 'Manager career, first step: from the cockpit to the pit wall', date: '11 Dec 2026', l: [
    "When your driver retires at the end of an F1 season, the retire screen now offers a new chapter in the same world: become a team principal.",
    "You take one winter away while the world races a season without you. Then you join the list of principal candidates like anyone else: a rookie principal (rated from your feedback, consistency and seasons in F1, not your titles), with your titles and wins as reputation and a tie to every team you raced for. Teams that need a principal choose from the list every winter; when one picks you, you can accept or turn it down and wait.",
    "As principal, the team runs on your rating and style for now: development, staff and race calls are made the way any principal of your rating would make them. Your rating moves with the team's results every winter, and like any principal you can be let go in the winter. Running the team yourself (the office) and the pit wall come in the next steps.",
    "Tested over 5 worlds with a nine-time champion's record: the first offer came after 0 to 5 winters in the list (2 on average; most often from the team he raced for or a team that values a big name), a rookie rating of about 71-78, and sackings and returns follow the same rules as everyone else.",
    "A racing reputation no longer fades while a former driver waits for a team; it starts to fade once he is in a job and judged on his work as principal (this applies to every former driver, not only you).",
    "New: a Manager career from the main menu, with no driving career. Choose a background: former engineer (a slightly higher rookie rating), former driver (some reputation) or business and commercial. The two teams at the back of the grid want to talk; take one (its principal makes way) or wait in the pool for the winter. Each background's own edge (with the technical staff, drivers or sponsors) comes with the office in the next step."
  ] },
  { v: '2.23.1', d: 'Defending: almost nothing to cover at a street circuit', date: '11 Dec 2026', l: [
    "At a Monaco-type street circuit there is nowhere to pass, so the car in front hardly needs to cover the line: defending there now costs about 0.15 s a race on average (was 0.5 s), at the tight 0.88 tracks about 0.3 s (was 0.65 s). Open tracks are unchanged (about 1.1 s a race).",
    "In a train, a car that is itself under attack cannot commit fully to the car ahead, so that car covers half as much. Tested over 6 seasons: trains do not snowball with the defending rule (about 1.6 trains of three or more at any moment, the longest about 4 cars, with or without it).",
    "The car in front now reads what the car behind is doing. One that is attacking (an AI in its attack phase, the overtake boost, tyres pushed or the battery deployed) gets the line fully covered; one only following (charging the battery, cooling the engine, saving tyres) is still watched but costs about a third as much; a team-mate told to hold position costs nothing. On average a car now loses about 0.65 s a race defending (about 0.8 s at open tracks, 0.2 s at a street circuit)."
  ] },
  { v: '2.23.0', d: 'Defending costs time too', date: '11 Dec 2026', l: [
    "Until now only the car behind lost time in a fight (dirty air); the car in front lost nothing. Now a car with a quicker car within a second behind covers the line, brakes early and exits corners slower: up to 0.45 s a lap when the attacker is right on its gearbox, less at tracks where passing is hard (a street circuit needs little defending), half against a team-mate, and nothing when the car behind is slower or under the safety car. Defending also wears the tyres up to 8% faster.",
    "The domino effect: two cars fighting both slow down, so the car behind them closes in and the leader escapes. Over a race a car loses about 1 s defending on average (the worst about 2 s); a winner loses about 0.3 s.",
    "Tested over 12 seasons on the same dice: about 9% more clean passes (49 against 45 a race), slightly more contact (2.6 against 2.3 a race), pole still wins about half the races and the spread of the field is unchanged. Your own saves get it from next season; new careers at once."
  ] },
  { v: '2.22.0', d: 'Principals and technical directors answer to results', date: '11 Dec 2026', l: [
    "Until now a technical director or team principal only rose and fell with age. Now, every winter, the season's results move their rating too. A technical director is judged on how many places the team's car gained in pace over the year, plus, in a season with new rules, how far the new car landed above the old one. A principal is judged on how far the team finished in the constructors' table above where its car usually ran, plus part of the car's progress.",
    "The move is at most 2.5 points a winter. Because one team's gain is another's loss, the world does not inflate: tested over 9 careers of 20 seasons, the average technical director is rated the same with or without it.",
    "Retired drivers who become principals from now on start as rookies: an eight-time champion starts around 70, not 92. Titles and wins become reputation instead, which helps them get hired and fades over the years. Former drivers already in the job keep their ratings.",
    "Ratings now track the car better (correlation with car pace 0.39 against 0.29 for technical directors, 0.29 against 0.21 for principals), and the average principal in later seasons is 81 rather than 87, since former stars no longer arrive near the top."
  ] },
  { v: '2.21.1', d: 'AI qualifying: no more risky single runs in a tight field', date: '10 Dec 2026', l: [
    "Teams used to send a car out once, mid-session, whenever it looked five places clear of the cut, to save a set of softs. In a tight field five places can be only 0.2 s, and a mid-session run costs about that much (the track is still slow and there is no second try), so front-running cars were dropping out in Q2 far too often: 9.6% of the time for a car expected in the top five, against 4.8% with two runs. Found while looking at Arthur Fontaine starting 12th and 13th in the fastest car.",
    "Now a team only makes a single run when the car has 0.6 s in hand over the last safe place. Cars expected in the top five now drop out before Q3 about 5% of the time. Single runs still happen in Q1 for cars that are far ahead."
  ] },
  { v: '2.21.0', d: 'Young talent: ceilings that move, and the rare generational driver', date: '10 Dec 2026', l: [
    "Every F1 race now scores each driver twice: against what his car usually achieves, and against his team-mate. At the end of the season, young drivers (25 or under, before their peak) see their ceiling move with that score: up to +3 after a great season, down to -2 after a poor one, never below what they already are. Results can lift a ceiling to 96 at most, and by no more than 6 over a whole career, so nobody runs away from the world.",
    "Growth also follows the score: a driver who beats his car develops up to 8% faster, one who falls short up to 8% slower. The bonus for a top-three championship finish stays.",
    "About one new driver in 200 is a generational talent, born with a ceiling of 97 to 99.",
    "When a young driver's ceiling jumps, the paddock notices: a news story says who did more with his car than anyone expected.",
    "Tested over 9 careers of 20 seasons, against the same careers without it: the grid's average rating is unchanged (86.1 against 86.0), there are a few more stars rated 92 or more (2.1 against 1.8 in the later seasons), more different champions (7.7 against 7.1 in 20 seasons) and no driver piling up titles as before (the most for one driver: 6.6 on average, against 8.1). Your own driver is not affected: you still grow by training and experience."
  ] },
  { v: '2.20.1', d: 'Forecast: honest about winters with new rules', date: '10 Dec 2026', l: [
    "When new rules come in next season, the offer card no longer shows a 'most likely' place: in those winters it was off by about 2 places, no better than today's order. It now says the car could land anywhere in the range, with the chance of a top-three car.",
    "The card also says what the team's new car rests on: its technical director, principal, whether it prepared early and its money. A good director and early preparation raise the odds; the rest is luck. Winters without new rules are unchanged."
  ] },
  { v: '2.20.0', d: 'Next-season forecast on offers, incidents in the story pack', date: '10 Dec 2026', l: [
    "Contract offers now show where each car is likely to start next season, not only where it is today. Once the season is over, the game plays the coming winter 30 times on a copy of your save (the staff market, upgrades, research and any new rules), each time with its own luck, and the team outlook shows the range that covers 8 winters in 10, the most likely place, and the chance of a top-three car. Your real winter is not touched.",
    "Measured over 800 forecasts: the real place fell inside the range 88% of the time; the most likely place was off by 1.3 places on average, against 2.0 when reading today's order. Winters with new rules are harder to call, so their ranges are wider.",
    "The story pack now tells what cost or helped every driver: traffic on each qualifying run (and how much time it cost), mistakes that ruined a lap, who was stuck behind whom in the race and for how many laps, spins, contact, damage, stops under a safety car, penalties and retirements. A new section lists the incidents by driver, you first (or that your weekend was clean)."
  ] },
  { v: '2.19.2', d: 'Car pace ladder by part', date: '10 Dec 2026', l: [
    "The car pace ladder in Team is now a slider: Pace, Aero, Engine, Chassis and Reliability. Swipe it, or tap a tab, to rank the whole grid by one part. Each tab shows your place for that part, so you can see at a glance where your car is strong and where it is weak."
  ] },
  { v: '2.19.1', d: 'Staff news fixes', date: '10 Dec 2026', l: [
    "A new principal who once raced for the team (Kenta Arakawa at Fairbourne) was listed in the story pack as re-signing. Only the principal who already ran the team now counts as re-signing; a newcomer is listed as joining.",
    "Pre-season testing was easy to miss: it only appeared as a news item. Before round 1 the Home screen now shows a testing strip (the fastest team, your place on the timesheet, laps and stoppages) that opens the full timesheet.",
    "The appointment news says \"an all-rounder\", not \"a all-rounder\"."
  ] },
  { v: '2.19.0', d: 'Principal types and boards that hire for what the team needs', date: '10 Dec 2026', l: [
    "Every team principal is now a Builder, a Racer or an All-rounder (fixed for each person, no dice). This is separate from the bold / cautious target style.",
    "A builder is 10 rating points stronger on the long-term side of the job: the winter plan (director, staff, facilities), pulling and buying directors, reading new rules, research and write-off calls, saving unpaid work, the budget. He is 10 weaker on the race side. A racer is the opposite: pit-wall strategy, timing of in-season upgrades, the driver market, driver feedback and sponsors. An all-rounder keeps his plain rating.",
    "A board now hires for what the team needs. A top-three car with no new rules close wants a racer to collect results. A car from P6 down, a weak technical director, facilities behind the field, or new rules within a year want a builder. A candidate who fits counts 8 points more in the board's ranking, the opposite type 4 less: a fitting 70 beats an unfitting 75 but not an 85.",
    "At the end of a contract a principal who no longer fits the team's need is kept less often (60% of the usual chance).",
    "Visible: a type chip in Team HQ, the type and what it means in the principal's profile, the appointment news says what the board wanted, and the story pack carries each principal's type and the rule.",
    "Measured over 240 seasons (off vs on): different constructors' champions per career 3.5 to 3.8, bottom-half teams reaching the top three within five seasons 10% to 12%, car share of results 63% to 61%. Rookie results unchanged.",
    "New careers have it at once; older saves from their next winter (a save at the end of S14 gets it in the S15 winter).",
    "Fix: in qualifying, when a mid-session run is spoiled (a yellow flag) and the team sends the car out again at the end, the session sheet now shows the minute of that last run instead of the first."
  ] },
  { v: '2.18.1', d: 'Smarter engine choice for unreliable cars', date: '10 Dec 2026', l: [
    "Why: in your S14 save Galli retired four races in a row with breakdowns. Two were bad luck on fresh units, but two came from the engine plan: after a unit failed, it ran a 112% and then a 94% worn unit to save its last free one, because it priced the chance of a breakdown the same for every team and a retirement the same for every driver.",
    "The engine plan now uses each team's real risk: its reliability rating and a hot engine when the driver pushes at the front. A retirement costs what the driver stands to lose: a lot for a front-runner, little for a car out of the points (this season's points from round 4, the car's pace before that).",
    "When every plan would stretch a worn unit, it now also weighs a new unit with a grid penalty at the track where passing is easiest. Measured over 36 seasons: mechanical retirements down 14%, races on a unit past 100% wear from 0.9% to 0.1%; grid penalties up from 0.40 to 0.53 a car a season, mostly midfield and back cars, slightly fewer for the top three.",
    "Your engineer's suggestion on the power unit page uses the same plan; you still choose.",
    "Story pack: each team line says how much research went into its car and where (aero, chassis, engine shares), and when unpaid work was saved while out of money; the packs explain the power unit and research rules.",
    "The Season review story pack is full length again (it was trimmed to stay under 20,000 characters): every team line keeps its director, facilities and know-how, and the rules are in, so an AI writing the season's story has the whole picture. About 23,000 characters."
  ] },
  { v: '2.18.0', d: 'Pre-season testing', date: '10 Dec 2026', l: [
    "Pre-season testing: after the winter builds the new cars, every team spends three days at the first race's circuit before round 1, as in F1. The result is the same on a reload (no new dice).",
    "Mileage matters: a team that covers more laps than the grid's average gives its engineers a head start on the new car (a better setup of their own and sharper driver feedback in practice), worth up to about 4% on the setup in round 1 and gone by round 4. Less mileage costs the same. After major new rules it counts 1.5 times. On average across the grid it is zero, so the cars do not get faster.",
    "Stoppages: a weaker reliability rating means more breakdowns in testing (new rules add teething trouble for everyone). They count in the reliability log, so a team that keeps stopping and is below the grid's reliability average leans its first upgrades to reliability.",
    "The timesheet is not the real order: a bold principal chases a headline lap on low fuel, a cautious one does long runs on heavy fuel. Over 48 seasons the fastest team in testing was the fastest car 38% of the time. Open it from the testing news; the story pack has it at round 0.",
    "Unpaid work is no longer lost: a team that cannot pay to build its next package used to throw away the factory's work above the finished package. Now the principal moves it to next year's car (half with a weak principal, nearly all with a strong one). It matters most at the back, where four teams in five run out of money at some point: about 0.1 s a lap more on their next car on average, up to about 0.35 s.",
    "Research by department: the research for next year's car no longer goes in three equal parts. The weakest parts against the best car and what the technical director favours get more, every part keeps at least 20%, and a customer team leaves the engine to its supplier. A good director reads the gaps better. The R&D card shows where next year's research is going.",
    "Fixed: each team's board target was set from the car before the engines and the last winter changes were in, so in about two winters out of three at least one team had a target one place off (one in twenty-five by two or more). It is now set from the finished winter car.",
    "The testing timesheet is a pit-wall screen: the fastest lap up top with the team badge, gap bars in team colours, stoppages beside each programme and your team in its colours.",
    "Older careers start testing from their next season."
  ] },
  { v: '2.17.0', d: 'The balance chain: people, money and know-how build the car, and the car is king', date: '9 Dec 2026', l: [
    "Why: measured over 16 careers x 15 seasons and your own save, a driver was worth as much as the car (a 97-rated driver in the 8th car averaged 4th and could win the title), the best technical director against the worst was worth about one constructors' place over five seasons (less than luck), facilities nothing measurable, and a team at the back got about 8 times the gain of the leader from every upgrade, then dice of x0.5 to x1.6 on top.",
    "Development: every team keeps know-how in each area. Good upgrades add to it, it fades a little every winter and major new rules halve it, so a great team stays strong for a while after a bad year but has to keep earning it. Directors, principals, staff and facilities now decide much more of an upgrade; free catch-up is small (help for the back comes from the R&D money floor and takeovers); dice are smaller and a top director's results are less of a gamble. Now and then a package is a breakthrough, more often for a team that gambles behind its target and has a good director.",
    "More upgrades: packages cost about half and the factories work faster, so a team brings about four upgrades a season instead of under two: a rich top team about six, a poor team two or three (money is still the limit at the back). The field gains about 0.3 s a lap through a season (was 0.13 s) and the best team about 0.5 s.",
    "Lap times move with the rules era: the whole field finds about 0.8 s a lap the first winter of an era, a little less each year after; major new rules cost about 1.8 s, minor ones 0.4 s. It is the same for every car, so it changes no gaps, but lap records fall within an era and the news tells you how much faster the new cars are. Car ratings still show a team against the field (the field's average is kept steady every winter).",
    "The car is king: driver pace, abilities and focus weigh 60% of what they did on lap time, for every driver. From your S14 save: you in Ridgeline's 7th-fastest car now average about 6th (was 4th), a top AI driver 10th, an average one 12th.",
    "The director market: a technical director now wants to work under a strong principal and for a team on the rise (better than two seasons ago, new owners' money, new rules close), and the current rank counts less. The team that buys a director out of his contract is the one whose principal is best at it, not the most prestigious.",
    "Research for next year's car: every team splits its R&D between this car and next year's (15% normally, more late in the season and before new rules). A team that cannot catch the place above on points writes the season off and moves everything to next year's car; a good principal sees it early, a weak one late or wrongly; a team in the top three never does. It is news, and the work comes back in the winter as its own package on the new car: spread over aero, engine and chassis, it cannot fail, and only building the parts costs a little money (never into debt). Writing off half a season costs about 0.05 s a lap now and gives about 0.2 s more research on next year's car (about 0.1 s net at the start of the season, measured over 24 careers). This replaces the old shelve rule.",
    "The principal reads the team: every winter each principal (yours too, while you drive) compares his team's director, staff and facilities with the best teams, weighed by what each is worth on the car and what it costs to fix. Money the cost cap does not let a team spend on the car, which used to vanish, now goes to that weak link: facilities, engineers, or a hunt for a stronger director (up to 40% over his asking pay, money set aside, a weaker director let go sooner). A team below the cap whose weak link is bad enough moves up to 10% of its car budget. A strong principal reads it right 95% of the time, a weak one 84%; a team hunting a director gained 12 rating points in two years, against 3 for the others.",
    "R&D programme card (team screen, and every F1 team's dossier under Performance): this car against next year's, race by race on a chart with the write-off line; what is banked for the new car; research quality (director and wind tunnel); whether the principal prepared for new rules; and the principal's plan: the weak link against the best teams, where the money went, a director hunt, and when the paddock doubts the plan.",
    "Story pack: a new section, WHY THE ORDER IS WHAT IT IS: the rules era and the kind of field (\"the car is king\" or \"a tight field\"), and for each team the causes behind its place (new director or principal, owners' money, facilities, know-how, breakthroughs, research, a write-off and whether last year's paid off, its weakest link). Breakthroughs are news.",
    "Fixed: at round 0 the Reg Report could show a different order from car pace (7 of 10 teams on average). It ranked on four parts including reliability, and it was taken before the manufacturers set the engines and before the last winter step. It now uses car pace (aero, engine, chassis) and is taken once the whole winter is done, so the two orders match. The winter step in the report is now measured against the field, so it no longer says winter development held back almost every team when every car moved together (new rules era, engines).",
    "Result over 16 new careers x 15 seasons: titles won with a car 0.15 s a lap slower than the fastest 19% -> 5%; the car's share of points 52% -> 64%; different constructors' champions 4.2 -> 3.6 (F1 2009-2023: 3); a bottom-half team in the top three within five seasons 22% -> 10%, now with causes; about 4 upgrade packages a team each season, up from under 2; takeovers, rookie results and facilities in range. Your career switches at its next season."
  ] },
  { v: '2.16.8', d: 'Teams fix unreliable cars, and dropped drivers get a second chance', date: '9 Dec 2026', l: [
    "Reliability: a team whose cars broke down twice or more in its last five races, and whose reliability is below the grid average, now leans its next upgrades towards reliability (the reliability weight in its choice x1.6). A team with a reliable car that was unlucky does nothing. In 6 careers x 10 seasons it applies about 6% of the time; then about half its packages go to reliability (was 30%). Car pace spread unchanged.",
    "Free agents: a driver who lost his F1 seat came back about once in 48 seasons, because the market saw him as one of the weakest candidates and an F2 graduate with potential beat him almost every time. While he is a free agent, a driver with F1 starts now counts as a known quantity in the market (+2 in the ranking). Comebacks: 0.58 a season (F1 since 2015: about one a season or two), rookies 2.3 a season (was 2.4), grid quality the same.",
    "Free agents also stand in the season's driver market with the reserves when it runs; before, they only came back into the pool at the winter, when only the seats nobody had signed were left."
  ] },
  { v: '2.16.7', d: 'Safety car delta, and the safety car on the map', date: '9 Dec 2026', l: [
    "Safety car: when it is called every car now runs the safety car delta and keeps the gap it had, as in F1. A car may close up to the queue only once it has crossed the start line or come out of the pits. Before, the whole field started to close up the moment it was called.",
    "The safety car picks up the leader at the line and is drawn on the circuit map in front of him. Until you may close up, your dashboard reads SC · KEEP DELTA."
  ] },
  { v: '2.16.6', d: 'The safety car queue closes up after a stop', date: '9 Dec 2026', l: [
    "Safety car: a car only sped up to rejoin the queue when it was more than 1.5 s behind the car in front, so a driver who rejoined 0.8 to 1.5 s back after a stop (or a car behind him) stayed there until the restart. Now any car more than 0.85 s back closes up to the 0.8 s queue; after a stop the queue settles within a lap, one car after another."
  ] },
  { v: '2.16.5', d: 'Qualifying timing rows on a phone', date: '9 Dec 2026', l: [
    "Qualifying classification: a row with a badge (Lap aborted, Yellow flag, Traffic) squeezed the three-letter driver code until it stood one letter per line and the row grew three times taller. The code and the badge now keep their size and only the surname shortens."
  ] },
  { v: '2.16.4', d: 'Pit wall tyre cards fit on a phone, and one scale for directors', date: '8 Dec 2026', l: [
    "Pit wall: with tyre allocation the cards read \"≈ 5L life · 4 new + 4 used\" on one line, too wide for a phone, so each card's text and icon spilled into the next one and the PICK and selected marks sat on the wrong tyre. The sets left are now on their own line and every card keeps its text inside it.",
    "Story pack: the regulation section gave directors and principals on the hidden 0-100 scale (a director shown as 75 on the team screen read 51 there). It now uses the team screen's scale."
  ] },
  { v: '2.16.3', d: 'The regulations text tells the new rules', date: '8 Dec 2026', l: [
    "Regulations: the story pack, the season preview and the Regulation Watch screen still said majors come every 5 to 6 seasons and minors every 2 to 3, even after 2.16.0 moved the rules to the gap between the fastest car and the field. Saves on the new rules now read only the new line. A save that switches next season is told the old timetable runs until the end of this season (with the date still in reach), that a change it announces this winter still goes ahead, and when the first decision under the new rules comes and for which season."
  ] },
  { v: '2.16.2', d: 'A quicker race weekend', date: '8 Dec 2026', l: [
    "The race weekend was slow to respond because every screen refresh in practice, qualifying and strategy copied the whole weekend (the prepared race included), converted it to text twice and wrote the save: about 40 ms a click on a computer, three to four times that on a phone. Now what must not be lost saves at once (a qualifying result, the grid, a practice run, the locked setup), so a reload still cannot re-roll anything; a slider or a plan choice saves once you pause, and when you leave the page. The weekend's own work per click dropped from about 190 ms to 15 ms in a profile.",
    "The race view: the battle strip measured its width every frame, which made the browser lay out the whole page each frame, and it rewrote every car's position and every gap label even when nothing had changed. It now measures once (and on a resize) and writes only what changed: about half the work per frame (1.3 ms to 0.6 ms on a computer)."
  ] },
  { v: '2.16.1', d: 'Rain costs setup only while it rains, and a clearer setup card', date: '8 Dec 2026', l: [
    "Setup in the rain: any rain in the forecast used to judge the whole race against the wet ideal, so a six-lap shower at Monaco showed your race setup at 64% from lights to flag. Now the race has two figures, the setup on a dry track and on a wet one, and a car runs on the dry figure while the track is dry and moves to the wet one as the track gets wet (none below a damp 0.1, fully from 0.5). A race that starts wet starts on the wet figure. Every team pays the same rain: the AI engineers set up for qualifying too, and their wet loss is the same size as yours (checked: within a few points). With a setup on the dry ideal the wet figure is about 25 points lower, about 0.15 s a lap, on wet laps only.",
    "The setup card in qualifying and the race is now bars, not a line of text: qualifying (and the dry race when it is the same), and the race in the wet, coloured from green to red, with a note that the wet figure only counts while the track is wet. The practice page says what rain wants from the setup (about 3-4 more wing, 2 softer suspension) and to check the forecast at the top."
  ] },
  { v: '2.16.0', d: 'Summer break, and regulations that come when the field needs them', date: '8 Dec 2026', l: [
    "Summer break after the halfway race, as in F1: the factories close, so the race after the break brings no R&D progress for any team or engine manufacturer. It hands out no pace: the catch-up for the teams behind is the wind tunnel allowance, which is set again from the standings at that point, and now you see it. One story at the break: how far the car pace order moved since the start of the season (biggest climber and faller), your car's rank now and at the start, your allowance for the second half and your target against your place. You rest: fatigue back to zero.",
    "Regulations no longer run on a timer (a major change every 5-6 seasons, a minor one 2-3 seasons after it, which could land a year from the major). At the end of each season the governing body measures how far the fastest car is ahead of the field's average car pace and decides for the season after next, a full season of notice: 9.5 or more brings a major change, 8.5 or more a minor one. Never within 3 seasons of the last change, never more than 5 seasons without one (a quiet field then gets a minor change, or a major one when the last major is 8 seasons old). In 6 careers x 20 seasons: a change every 4 seasons on average (14 major, 16 minor in 120 seasons; 19 brought by the spread, 11 by the five-season limit), always 3 to 5 seasons apart, and the field slightly closer than before (fastest car over the average: mean 7.7, was 8.3; one season in ten above 9.6, was 10.1).",
    "The season preview and the story pack say what is coming, or, with nothing announced, how the rules decide and the latest season a change can come. A career already under way switches at its next winter, and a change it has already announced still comes.",
    "QA: the spin risk check in the mechanics test counted fewer wet spins than the formula gives. Not the game: a spin's debris VSC stayed on through the test loop and cut the risk ten times. In a race the VSC ends; the test now clears it, and rain shows its full effect (5.6 times the dry rate at wet skill 70, the formula says 4.5, within the noise). Two older tests updated for deliberate changes (Hanabi is a figure eight, the calendar has 570 laps since Durrat Sands, the article podium markup); six tests of screens that were since redesigned are retired from the runner, with the reason shown. Two tests that 2.15.3 tipped over were fixed, both test bugs: the keyboard test left a pit stop game's timer running and it redrew over the next screen, and the season score test let the new career's use of random numbers decide whether its driver qualified last (each now seeds or ends what it needs)."
  ] },
  { v: '2.15.3', d: 'Season targets follow the car you actually race', date: '8 Dec 2026', l: [
    "A career that switched to the engine manufacturer rules before its first race set its targets on the team's own engine (Ridgeline built a 99), then took the supplier's engine (a Valerio customer runs it 2 points down) only after round one. The car dropped several places and the target stayed: P3 in what was now the seventh car. The supplier engine now comes in on load, before any race, and every target is set again on that car. A save already past round one keeps its target; the rules start for it next season."
  ] },
  { v: '2.15.2', d: 'Clearer practice, more choice in qualifying, tyre sets in the race, team badges', date: '8 Dec 2026', l: [
    'Practice: after each run the slider bars show a shaded band, where the ideal probably is. It narrows session by session: about 7 clicks wide after FP1, 5 after FP2, 3 after FP3, and the ideal is inside it about 8 or 9 times in 10.',
    'The hints speak in buttons: "press + (towards stiff)" instead of an arrow, with the likely ideal ("ideal likely 12-16"). A line under the sliders says what − and + do.',
    'Each run shows its setup estimate at the top ("Setup 62-74%"). The exact figure still shows once the setup is locked, on the strategy page: an exact live number would turn practice into pressing buttons until it reads 100%.',
    'Team badges on news stories about a team and in the race classification.',
    'Qualifying: you choose the minute you go out (five times through the session, from early to the last minute) and one run or two (a banker lap early, then your final run at the minute you pick). Later means a faster track but more traffic, and the last minute carries the yellow flag risk.',
    'Qualifying tyres: soft or medium. A medium set is about 0.5 s slower but saves a soft set for the race. Shown only while you have a new medium set.',
    'Traffic now depends on when a car is out: early runs are cleaner (everyone goes out at the end). This applies to every car, so the AI\'s banker laps are a little cleaner too.',
    'Race tyres: only a compound you still have a set of can be fitted. The pit wall greys out the rest and shows what is left (new and used); the engineer and the AI follow the same rule. Intermediates and wets are not in the allocation.',
    'Fix: the engineer no longer says the final laps were aborted when your final run was not in the last minute.'
  ] },
  { v: '2.15.1', d: 'New rules in the news', date: '8 Dec 2026', l: [
    'A career that switches to new rules now hears about them: the first season they apply opens with one REGULATIONS story for each change (facilities that age, practice and setup, live qualifying and tyre sets, the three facility parts, engine manufacturers, engine heat and tyres, racecraft). Once per rule, in the news and in that season\'s story pack. A new career starts under all of them and gets none.',
    'The engine heat and tyre rule now sits in the story pack only for the season it arrives; after that the news has told the story.',
    'Fix: a customer team\'s balance sheet history showed its fund before the $15M engine fee.'
  ] },
  { v: '2.15.0', d: 'Engine heat, the car matters more for the tyres, smarter AI, team logos and lore', date: '8 Dec 2026', l: [
    'Engine heat. The fuel mode now also sets how hot the power unit runs: Save runs cool, Balanced warm, Push hot. Following closely in dirty air heats it more (the radiators get no clean air), so do a hot track and the overtake boost; a safety car, rain and a reliable car cool it.',
    'Past 115°C the engine loses power and is likelier to fail: pushing in clean air still gains about 0.05s a lap with the failure risk 1.5 times higher; pushing in dirty air now loses time (about 0.06s a lap) with the risk 2.2 times higher. Push in short bursts, or pull out of the tow to cool it.',
    'The wheel shows the coolant temperature under the fuel dial (ENG 104°), turning yellow when hot and red when overheating; the warning card and the engineer tell you to cool it, and give the all-clear after. The AI lifts and coasts when its engine gets hot.',
    'Tyres: the car now matters more than the driver. Tyre life and wear come mostly from the car (70% chassis for the suspension and platform, 30% aero because downforce stops the sliding), about ±15% between a weak and a strong car; the driver\'s tyre skill is now about ±6% (was ±15%, with the chassis ±5%). Simulated over 40 seasons: champions and the share of wins unchanged (3.5 vs 2.3 different champions in 10 seasons, top team 56% vs 57%).',
    'Race craft: cars on Auto (the AI, and yours when a dial is on Auto) now plan their attacks. Within reach of the car ahead they first charge (lift and coast to cool the engine, harvest to fill the battery, ease the tyres back into their window) while staying close, then attack with everything at once (push tyres, push fuel, deploy, overtake boost). If the move does not stick in three laps, or the engine, battery or tyres run out, they charge for at least a lap and go again. Your engineer tells you when the car behind is charging up and when it launches, and calls your own attack when you are on Auto. Also: no fuel push while stuck in dirty air with a hot engine, and the battery emptied over the last laps.',
    'Overtaking now weighs who is readier for the move: battery against battery (a full battery against an empty one is worth a little more than DRS, and a defender with charge can fight back), a hot engine down on straight-line power, overheated tyres sliding out of the corner. Planning cars wait for about three-quarters charge and deploy into the overtaking zone instead of round the whole lap. You can do the same by hand: harvest behind, then deploy where you attack. Measured over 480 races with half the grid planning: planners finish about 0.2 places higher each, with fewer retirements; overtakes per race unchanged (about 75).',
    'Pushing the tyres still wears them faster and pushing the energy still drains the battery faster, as before.',
    'Story pack: every F1 team now has its history (founded, base, titles and wins before your career and since, best season), its identity, owner, past, rival and nickname, and its engine story (works or customer, whose engine, who else uses it, since when). A team taken over keeps its roots and shows its new owner. The engine heat and tyre rules are in the pack too.',
    'Team and engine logos: every F1 team has its own badge built on its story (Brennhart\'s machined B, Whitmore\'s club roundel, Valerio\'s crowned V, Voltra\'s sliced V, Fairbourne\'s family shield, Ashgrove\'s luxury A, Lumière\'s art-deco L, Kaze\'s crest K, Alpenwerk\'s Swiss AW, Ridgeline\'s star and chevrons), and every engine maker a roundel. Shown in the standings, the timing tower, the team pages and next to the engine. Junior and renamed teams get a badge from their initials.',
    'A career already under way gets engine heat and the chassis change from its next season.'
  ] },
  { v: '2.14.0', d: 'Live qualifying, 13 tyre sets, facilities in three parts, engine manufacturers', date: '7 Dec 2026', l: [
    'Qualifying: the early / normal / late choice is gone. The track gets faster through every session, 0.45 s from the first minute to the last (0.8 s on a street circuit).',
    'Plan each session: two runs (a banker lap, then the final run), one run mid-session (saves a soft set, safe from the end, slower track; if it goes wrong the team sends you out again), or one late run (fastest track, saves a set, but if a yellow flag spoils the last minute you have no time and start from the back of that session). Then clean air or a tow from the car ahead: worth up to 0.2 s on long straights, with more traffic.',
    'Tyres: 13 sets a weekend, 8 soft, 3 medium, 2 hard. Practice uses 2 soft and 1 medium. Every dry qualifying run takes a new soft set; the softs you save start the race new, a used set starts the stint with some wear. The strategy page shows what you have left.',
    'Every AI team plays by the same rules: one run mid-session only when its pace puts it well clear of the cut, two runs otherwise and in Q3.',
    'Mini game: optional, on your final run only. Press Run to simulate the session, or Drive the final lap.',
    'Simulated over 32 seasons against the old qualifying: the fastest car takes pole 58% of the time (71% before), a top-five car goes out in Q1 on about 1 weekend in 12 (1 in 50), and race winners are a little more varied (3.6 teams a season, 3.2 before).',
    'The story pack notes each car\'s session: one run, tow, no time, final lap aborted.',
    'Facilities in three parts. Wind tunnel: aero upgrades. Simulator: your practice feedback, the engineers\' setup and your XP. Factory: chassis and reliability upgrades, and how fast a package is built.',
    'The facilities page shows the three parts as full-width bays: level, a gauge with the grid average, where your team ranks, what each part gives you in numbers, and its own Push button. The weakest part is marked.',
    'Each part ages every winter and costs $10M a level, the team building the part furthest behind first. Teams lean on their philosophy: an aero team aims its wind tunnel half a level higher, a chassis team its factory. Pushing the board now lets you pick the part: about half a level more on it.',
    'Simulated over 112 seasons against facilities as one block: the same number of different champions (4.3 vs 4.4 a career) and the same share of wins for the top team.',
    'Engine manufacturers: power units are now built by manufacturers with their own money, not by a team. No team develops the engine any more; every team\'s R&D goes into aero, chassis and reliability. The works team runs the power unit as it is, a customer 2 points down (before: 6.5 on average, up to 15 after new rules).',
    'Teams know the engine is not theirs: it drops out of their R&D thinking altogether (no technical director pitches an engine package any more), and the R&D pages show the engine as supplied by its manufacturer instead of a button.',
    'Customers pay $15M a season from the R&D fund, shown on the balance sheet. At most 3 customers per manufacturer; a customer of a weak engine may switch to a better one with room.',
    'A manufacturer\'s budget comes from its works team\'s standing, its board\'s commitment and its customers. A board that loses patience (a works team at the back, few customers) announces it leaves after one more season, and its teams find new engines. With fewer than four manufacturers a new one may arrive: it signs only a team that can carry a works deal (no loan, a budget at least the grid median), announces it a season ahead, spends big and starts behind. This runs in driver careers too: the world moves on around you.',
    'Simulated over 112 seasons against the old engines: different champions 4.6 vs 4.4 a career, the top team\'s share of wins 53% (57%); works teams win more often (55% of races, 38% before) as they no longer split their R&D four ways. The small manufacturers tend to leave within 15 seasons and new ones come in.',
    'A career already under way gets the new qualifying, the three facility parts and the manufacturers from its next season.'
  ] },
  { v: '2.13.0', d: 'Practice and setup, one pit crew per team', date: '7 Dec 2026', l: [
    'Every weekend now starts with practice. Set the car with three sliders: rear wing, balance and suspension. Each car has one ideal setup for the weekend, built from the track, the car\'s own character and the season, so it changes every year and last season\'s numbers will not work.',
    'FP1, FP2 and FP3: one run each. You tell the engineer how the car feels and each slider gets a grade on a five-step meter, Bad, Okay, Good, Great or Optimal, with the way to move it when you can tell. No click counts: you work out how far to go. You read the car better session by session, and better with good feedback, a better simulator and a better technical director, but a grade can be one out, and near the ideal you may not know which way. Played well, all three sliders end up Optimal on about 4 weekends in 10 (about 6 with a top feedback driver).',
    'Each session has a timesheet: your low-fuel lap against the field, with the track getting faster from FP1 to FP3. Other teams run their own fuel loads, so a slow car may just be heavy. The sliders show where you had them in each session.',
    'Parc fermé: the setup locks when qualifying starts and is the same for the race. Rain in the race makes a dry setup wrong, for every team.',
    'A perfect setup is worth about 0.13 s a lap over an average one. Engineer decides gives you the team\'s own setup, the same as every AI team gets. The old hidden random setup is gone.',
    'One pit crew per team: a car that arrives while its teammate is still in the box waits for what is left of that stop. With a real gap between them, nobody waits.',
    'A career already under way gets practice from its next season.'
  ] },
  { v: '2.12.0', d: 'Facilities age, and teams pay to keep them', date: '7 Dec 2026', l: [
    'Wind tunnel, simulator and factory now age every winter: the better the facility, the faster it dates (Basic -0.10 a level, Elite -0.30), and 0.3 more before major new regulations.',
    'Teams pay to build: $30M a level, the same for everyone, taken from the R&D fund, so less money for car upgrades that season. Each team aims for the level its standing calls for and spends at most 40% of its fund. Your board follows the same rule, and pushing the board adds a step.',
    'Facilities matter more: from -4.5% (Basic) to +7.5% (Elite) on every upgrade, was -4.5% to +1.5%.',
    'The balance sheet shows the facility money as its own line, and the factory panel says what happened this winter (ageing, money invested).',
    'A career already under way keeps the old rules until the end of this season; the new ones start at the next winter.',
    'Tested over 48 careers of 20 seasons against the old rules: a team stuck in the bottom two for 10 seasons or more in 1 career (3 before), the longest such run 11 seasons (14), the gap between the best and worst facilities a little smaller, and about as many different champions (5.4 a career, 5.7 before).'
  ] },
  { v: '2.11.1', d: 'Helmet redesign colours', date: '6 Dec 2026', l: [
    'The pre-season helmet redesign showed every colour as a grey circle. The colours are back.'
  ] },
  { v: '2.11.0', d: 'Contracts by negotiation, a fairer driver market', date: '6 Dec 2026', l: [
    'Sponsor money no longer beats talent: small teams use a driver\'s backing as a tie-breaker (worth at most 3 rating points, was up to 11). Fewer good young drivers are left without a seat.',
    'AI contracts are negotiated: a star in a weak car signs short to stay free for a better seat, a star in a top car signs long, teams lock in rising talent for 3-4 seasons and give older or weaker drivers one year. The better the driver, the more he gets his way.',
    'Seat offers let you pick the length: 1 season up to the longest the team will commit to you. Short keeps you free for the next market, long keeps the seat.'
  ] },
  { v: '2.10.8', d: 'Race weekend and Settings tidied', date: '6 Dec 2026', l: [
    'Strategy shows the 3 best plans first; the rest fold under "Show more plans" (the one you picked always stays).',
    'The plan bar no longer cuts off: tyres on the big line, pit laps under it.',
    'Tips appear under the weekend header instead of above it, and long tips fold to 3 lines.',
    'The engineer\'s engine radio says health, like the gauges ("21% health", not "79% worn").',
    'Bigger labels on the race steering wheel and the post-race screen on phones.',
    'Settings in three cards: Game, Save file, Danger zone. Retire now asks before ending your career.'
  ] },
  { v: '2.10.7', d: 'Season menu tidied, Records in one place', date: '6 Dec 2026', l: [
    'Season has six buttons now: Calendar, Results, Standings, News, World, Records (Regs shows only when new rules are coming).',
    'History and Archive are one page, Records. The two used to count records differently, so they did not agree.',
    'The trophy cabinet lives in Career only, and each season row there shows your wins too.',
    'The Silly Season card keeps the moves; the free technical directors and principals are in World › Staff, with a link.'
  ] },
  { v: '2.10.6', d: 'Team HQ in four parts', date: '6 Dec 2026', l: [
    'Team HQ is split into Overview, Car, Business and People instead of one long page.',
    'Overview: your team, the constructors fight with the boss target, the car pace ladder and the trophy room.',
    'Car: blueprint, engines and R&D. Business: sponsors, budget, facilities and prestige. People: who runs the team, contracts, line-up and teammate.'
  ] },
  { v: '2.10.5', d: 'Shorter News and Calendar', date: '6 Dec 2026', l: [
    'News shows the newest 12 stories with Show more for the rest, and marks where each older season starts. It was every story at once.',
    'Calendar: the next race comes first with its key facts, then the races still to come as a compact list. Finished races fold away with your result on each.'
  ] },
  { v: '2.10.4', d: 'Tidier screens: no more broken or tiny text', date: '6 Dec 2026', l: [
    'Race results: "You P14" no longer breaks across lines, and long Grand Prix names wrap instead of being cut.',
    'Career: the salary and contract labels show in full. Season history fits a phone (the champion is in Archive).',
    'Home: the championship tower, driver licence and race chips fit their space on every screen size.',
    'Bigger small print on the World, News and Team pages.'
  ] },
  { v: '2.10.3', d: 'Teams refresh their liveries', date: '6 Dec 2026', l: [
    'The original teams launch a new livery every 3 seasons, each in a different winter. Their colours stay the same.',
    'Now and then a team brings back its classic design. Every launch is in the news.',
    'Cosmetic only: nothing about racing changes.'
  ] },
  { v: '2.10.2', d: 'Liveries 2.0: new patterns, owner liveries', date: '6 Dec 2026', l: [
    '9 new car livery patterns: split, fade, pinstripe, sponsor block, spear, hoops, ribbon, two-tone side, shard.',
    'Each of the 10 takeover owners has its own hand-made livery instead of a plain made-up one.',
    'Vantor is copper now, so it is no longer a second blue next to Fairlane.',
    'Cosmetic only: nothing about racing changes.'
  ] },
  { v: '2.10.1', d: 'Helmets 2.0: more designs, a look that evolves', date: '6 Dec 2026', l: [
    '12 new helmet designs (21 in all), 5 new details (8 in all), 2 new visors (Iridium, Silver) and 4 finishes: gloss, matte, chrome, pearl.',
    'Rival drivers keep their colours but refresh details, finish and visor every season, and redraw their main design every few years.',
    'Redesign your own helmet in pre-season: open Career and tap Redesign helmet before round 1.',
    'Cosmetic only: nothing about racing changes.'
  ] },
  { v: '2.10.0', d: 'Takeovers: new owners for teams stuck at the back', date: '6 Dec 2026', l: [
    'A team in the bottom two of the constructors for six seasons in a row, with the least money or the weakest facilities, is sold at the end of the season (from season 8, at most one takeover every 10 seasons in the whole grid). Any team can be sold, yours included; contracts stay.',
    'The new owners, a car maker or an investment group, rename the team (new name, code and colour), raise its prestige, hire a stronger technical director and team principal if the old ones are weaker, add engineers, and put money into the R&D fund for five seasons with faster facility growth. Car pace is not touched: it comes from the upgrades.',
    'Simulated over 24 careers of 20 seasons: about one takeover a career. Three seasons later the team is usually in the midfield (about P6-P7, against P8-P9 without new owners); some reach the podium, a few win the title, some stay at the back and may be sold again.',
    'The old name stays in the history: the team profile and the story pack show former names, the owner and how many seasons of owner money are left.',
    'Facilities: the same rules as before (they follow a team\'s money), now reported. A step up or down is news ("upgrade to Advanced facilities", "facilities fall behind"), and the team profile shows the trend this winter.'
  ] },
  { v: '2.9.4', d: 'Smarter power unit choice', date: '6 Dec 2026', l: [
    'Teams now plan their power units over the rest of the calendar, not race by race. Each option for this race (each healthy unit, or a new one) is scored with the rest of the season played out: pace lost to wear, the higher failure risk of a worn unit, and a grid penalty (costlier where passing is hard).',
    'So fresh units are saved for the power tracks still to come, worn ones go to the engine-light tracks, and an unavoidable penalty is taken where passing is easy and the fresh unit pays back.',
    'Tested over the rest of a season, teammates against each other (one on the old choice, one on the new, swapped every run): about 12 s less pace lost to engine wear a driver, fewer engine failures, a few more planned penalties, about +1 point a driver.',
    'Your engineer\'s pick on the power unit card uses the same plan. You still choose.'
  ] },
  { v: '2.9.3', d: 'VSC freezes the gaps', date: '6 Dec 2026', l: [
    'Fix: under a virtual safety car every car ran 1.4 times its own pace, so a faster car or one on fresh tyres kept gaining, even more than at full speed. Now every car runs the same VSC delta, as in real racing, and the gaps stay where they were (a gap between two cars changed 0.68 s on average in one VSC; now 0.13 s).',
    'A stop under the VSC still costs less than at full speed, but the fresh tyres no longer gain time until the VSC ends.'
  ] },
  { v: '2.9.2', d: 'Smarter AI pit calls: rain, safety car, VSC', date: '6 Dec 2026', l: [
    'Every AI team now has a strategist: the team principal. A better principal reads the rain radar better and plans stops better; the best read the rain about as well as your engineer.',
    'Rain: AI cars spend about half as many laps on slicks in the wet (0.32 -> 0.14 a car in heavy rain) and on wet tyres in the dry (0.27 -> 0.13).',
    'Safety car: the AI takes a cheap stop when it gains at least 1 s (was 4 s). Cars that stayed out and then stopped at full price a few laps later: 206 -> 58 in 60 races.',
    'Fix: a stop under a VSC or safety car is only counted as cheap when the car reaches the pit entry before it is expected to end. Before, the AI could decide to stop under a short VSC and pay full price. Your engineer uses the same check.',
    'Tested in the same races, half the field with the old calls and half with the new: the new calls gain 0.5 positions a car on average (0.8 under a safety car, 0.7 in a light shower, 0.6 in dry races from better planning).'
  ] },
  { v: '2.9.1', d: 'Damage fixes: the kind of contact', date: '5 Dec 2026', l: [
    'Fix: the kind of contact only knew corners called "hairpin" and "turn 1"; circuits also have a "tight corner" and a "braking zone". All heavy braking zones count now.',
    'A late lunge is now a hopeless move only (the pass had under 25% chance), by a risky driver or in the wet, and the stewards always penalise it (at least 5 s). Before, a fair move could be called a lunge and then judged a racing incident.',
    'Fix: the stewards\' rule for the kind of contact (side by side, lap one and squeezed wide are racing incidents) read the wrong record and never applied; it does now.',
    'Tested over 120 races: 2.35 contacts a race (2.63 before damage), 0.67 penalties (0.71), damage on 1.4 cars a race, a 90+ racer damaged in 5.8% of races against about 8.5% below 90.'
  ] },
  { v: '2.9.0', d: 'Car damage: front wing and floor', date: '5 Dec 2026', l: [
    'A contact now has a kind, from what was happening: the lap-one crush, a late lunge into the hairpin or turn 1, running into the back of a much quicker car or with DRS, being squeezed wide by an aggressive defender, or touching wheels side by side. Each kind can break a front wing or damage the floor, of the one at fault more often.',
    'Skill counts: a driver with high racecraft is damaged about half as often as a weak one, and a good defender is in fewer contacts in the first place. Strategic Calm, Composure and the rivals\' skills help too. The number of contacts and penalties a race stays as before (tested: about 2.3 contacts and 0.8 penalties a race, damage on about 1.4 cars a race, a 90+ racer damaged in 5.6% of races against 8.9% below 90).',
    'Front wing: from an endplate (0.15-0.25 s a lap) to the whole wing gone (1.0-1.3 s, sometimes a VSC for the debris). Any stop fits a new nose for 6 s more. Your engineer tells you whether to box now or wait for the next stop; AI teams box at once when the laps left times the loss is worth more than a stop, and count the nose when a safety car makes a stop cheap. A spin can break the wing too.',
    'Floor: 0.15-0.45 s a lap, more on downforce tracks, and it cannot be fixed in the race.',
    'Stewards: side by side, the lap-one crush and being squeezed wide are racing incidents unless the move was hopeless; a dive-bomb gets at least 5 seconds.',
    'Shown on the timing tower (WING, FLOOR), on the radio, in the race log and in the Story pack.'
  ] },
  { v: '2.8.2', d: 'No serving a penalty under the safety car', date: '5 Dec 2026', l: [
    'Fix: a time penalty could be served in a pit stop under the safety car or VSC, when the field is slow and the held seconds cost about half. It now waits for the next stop under green, or is added at the flag if the car does not stop again. The engineer says so on the radio, and the race log and Story pack record it.'
  ] },
  { v: '2.8.1', d: 'Rivals news for updated saves', date: '5 Dec 2026', l: [
    'A save updated before the first race of a season (for example straight from an old version) now gets the "The paddock answers back" news when it is loaded: the rivals\' skills start that season, and the winter that gives the news had already passed.'
  ] },
  { v: '2.8.0', d: 'Rivals fight back', date: '4 Dec 2026', l: [
    'The best AI drivers in F1 now earn signature skills from their F1 record, as the player earns abilities: a slot for OVR 88+, a title or 10+ wins, one more with a title, one more with 30+ wins (at most 3). A champion starts with Champion\'s Edge; the rest follow his strongest ratings. The same limits as the player\'s abilities.',
    'Shown in driver profiles, in the winter news ("The paddock answers back") and in the story pack (RIVALS).',
    'Only drivers with 3+ F1 seasons: a champion of a new world must first become a veteran.',
    'AI drivers now have circuit mastery like the player (1, 3, 5, 8, 12 visits, +0.02s a level, outside the ability limits, as for the player), counted from their F1 starts at each circuit. The player\'s mastery still counts F3 and F2 visits too.',
    'A save in the middle of a season gets all of this from the next season.'
  ] },
  { v: '2.7.11', d: 'Clearer Form and Focus', date: '4 Dec 2026', l: [
    'Training & mind: the rings now read Form (0-100, with its level: Steady, Confident, In form...), Last race (how much the last result moved it) and Fatigue. Before, Form was shown as "Confidence" and the last change as "Form", so a P2 that fell short of a P1 car read as negative form.',
    'Race Focus shown with its parts (Form, Prep, Fatigue, Pressure) in a small row; the long text moved into "How training and Focus work".'
  ] },
  { v: '2.7.10', d: 'Story pack: off the grid', date: '4 Dec 2026', l: [
    "The story pack and the season review have a short new section, OFF THE GRID, for the people the races do not show: the F1 reserve drivers (and who stands in first for a banned driver), the free agents waiting for a seat, the older drivers closest to retiring with their score and its reasons, who left F1 last winter and what they do now, and your nation (or a small nation a champion has really changed, at least doubling its new juniors) with its juniors in F3 and F2. Big nations whose juniors would come anyway are left out, so a story does not credit a champion for them.",
    "So a story can follow a veteran waiting for one more chance, or the first juniors from your own country."
  ] },
  { v: '2.7.9', d: 'Free agents, and drivers who really retired', date: '4 Dec 2026', l: [
    "Before, every driver who left the grid went into one list shown as \"Retired / departed\", and most of them had not retired: they lost their seat and could never come back, even at 20. Now an F1 driver who loses his seat before 34 is a free agent: he is in the F1 market for the next two winters, like a reserve, and can win a seat back (with a news story when he does).",
    "After two winters without a seat (or at 34) he has stopped: retired if he was 30 or older by then, otherwise he has left F1. Drivers who retire for age are retired as before. The Paddock now lists departed drivers in groups: free agents, retired, left F1 and left the junior ladder, and a driver's profile says which with the season.",
    "Every F1 retirement is in the news, for age or after finding no seat, and so is a young driver leaving F1. A retirement story mentions titles and wins only when he has some.",
    "Retirement has reasons now instead of dice (before: from 34, a 4% chance that grew 4% a year, whatever the driver's level). Every winter an F1 driver of 33 or older gets a \"ready to stop\" score and stops at 70 (always at 42): +12 a year over 33, +3 a rating point under the grid median, -20 in the top five, -15 for P1-P5 in the championship and +10 for P15 or worse, -25 with a contract for next season and +15 when it ends, -10 in a top-three car, +10 when a young driver in F2 or the reserves already rates as high, and his own wish (-15 to +15, fixed for each driver: some want to race forever). A veteran the market leaves without a seat gets +20 and retires by choice rather than waiting. An older driver's profile shows the score and its reasons.",
    "Tested over 60 seasons: nobody retires under contract or from the top eight any more (3 and 3 before), the average age is 36.6 (36.0), champions retire on their own terms as often as they lose their seat (6 and 6; 4 and 9 before), and F2 rookies stay at 2.5 a season.",
    "Life after F1, just for colour: every driver who stops gets a next chapter, chosen from his nationality, age and strengths: IndyCar, Le Mans and the WEC, IMSA from the Daytona 24 Hours, Super Formula, Formula E, DTM, Supercars, NASCAR, GT racing, rallying, the Dakar, TV, ambassador, coaching, his own junior team, or stepping away for good. It is in his profile and in the news.",
    "Champions inspire the next generation, as Schumacher did in Germany or Verstappen in the Netherlands. Each F1 drivers' title adds weight to the champion's nation when new juniors are created, from two to eleven seasons after it (children need time in karting first), at most +12 for one nation and never past 10% of all juniors, so one nation never takes over: a big nation that already has many drivers gains little, a small one gains most. Four Malaysian titles now bring one or two Malaysian juniors a season where there were none.",
    "A team that won the constructors' title in the last five seasons signs more of the new juniors into its academy (+2 a title, at most +6), and the most talented ones (88 potential or more) are drawn to it a little more. It changes who comes, not how good a generation is: tested over 72 seasons, the average potential is unchanged (78.2 against 78.4).",
    "Only drivers who have really retired can become team principals. Tested over 60 seasons: about one free agent back on the grid every three winters, F2 rookies 2.5 a season as before (2.45), and the grid's average rating and age unchanged."
  ] },
  { v: '2.7.8', d: 'Customer teams do not develop the engine', date: '4 Dec 2026', l: [
    "A customer team buys its power unit and no longer develops the engine itself: its R&D goes into aero, chassis and reliability, and a project that was on the engine moves to another part (the progress is kept). Its engine follows the supplier: 70% of each works upgrade (was 50%) and a 50% pull towards the works engine every winter (was 20%). Works teams develop their engine as before.",
    "Before, customers developed their own engine on top of the supplier's gains and ended up with a slightly stronger engine than the works teams on average. Tested over 60 seasons: works engines now lead customers' by about 7 points, customers make it up on aero and chassis (average car pace rank works 5.6, customers 5.5), customers won a third of the constructors' titles (was a half), and changing supplier happens about twice as often, since the choice now matters.",
    "Applies at once, also mid-season: nothing in a save changes."
  ] },
  { v: '2.7.7', d: 'Team orders with a reason', date: '3 Dec 2026', l: [
    "Team orders now come from what is at stake, worked out by each team before the race: late in the season a driver still in the title fight gets priority over a teammate who is not; with the title decided, a driver fighting for a top-five place in the drivers' standings does (the champion is not favoured any more); in a close constructors' fight a faster teammate behind (better pace or fresher tyres) is let through to attack the car ahead and has three laps, or the places are swapped back; late in a race with nothing to gain the cars are told to hold position. With nothing at stake only the old lead-driver rule is left, rarely and not early in the season. Two contenders in the same team race each other.",
    "Every team uses them now, not only yours: you hear them on the radio, and they are in the race log and the Story pack (who let whom through and why, swaps back, refusals).",
    "When you are asked, the radio says why. Refusing a title order costs more trust than refusing a lead-driver order; obeying earns more. Your head-to-head and season score stay protected when a team order swaps you.",
    "No dice: each case works out how much the order is needed, and the team gives it at 70% or more. Title and championship place: only with points between the two places, more when the favoured driver is not slower, later in the race and the tighter the fight. Constructors: about half a second a lap quicker in the points, with the car ahead within about two seconds. Hold position is about avoiding the contact, not repairing it: the principal gets nervous when his drivers keep fighting (20% for each passing attempt between them in the last three laps, 8% for each lap nose to tail, more in the points, with something at stake and late in the race; a cautious principal steps in earlier, a bold one later), from a quarter of the race distance. Race pace decides what he does: if the car in front is as quick or quicker, hold position; if the car behind is clearly quicker (0.25 s a lap or more) he is let through instead, since holding a slower car costs time; a little quicker makes holding less likely. A title or championship-place driver in front is protected whatever the pace. If they touch anyway, the pit wall waits a lap and orders hold position only if they are still close. Two title contenders are left to race. The radio card shows the figure, and the race log keeps it.",
    "In testing about 50 orders a season across the whole grid: about 24 hold position, 8 swaps because the car behind was clearly quicker in a fight, 9 constructors' swaps (some given back), 4 for the title and 2 for championship places. Other teams' hold orders outside the top six go to the race log, not the radio."
  ] },
  { v: '2.7.6', d: 'Story pack: Season review', date: '3 Dec 2026', l: [
    "A new Story pack scope, Season review, for writing the story of a whole season: about 14K characters instead of about 100K for Whole season. Your season in numbers (with the season score and your teammate), the annual awards, the final standings, one line a race (winner, pole, your grid and finish, fastest lap, Driver of the Day, rain, safety cars), the title fight round by round, one line a team (car pace through the year, upgrades, money, principal and director, prestige), the headlines and the next regulation change.",
    "The season review screen has a button for it: Copy the season story pack."
  ] },
  { v: '2.7.5', d: 'Awards in the Story pack at the review', date: '3 Dec 2026', l: [
    "The Story pack lists the annual awards as soon as the season is over, at the season review; before, they only appeared after Start season, when they are given."
  ] },
  { v: '2.7.4', d: 'A former driver\'s style as a principal', date: '3 Dec 2026', l: [
    "A former driver's style as a principal comes from his archetype at his peak, not as a veteran: age lowers pace and racecraft first, so nearly every retired driver looked calculated and became cautious. Raw speed or a racer: bold; consistency or tyres: cautious; rain or an all-rounder: balanced. About 30% is left to personality, so there are surprises."
  ] },
  { v: '2.7.3', d: 'Earlier champions can return as principals', date: '3 Dec 2026', l: [
    "A driver's F1 experience counts his career starts too (about 20 starts a season), so a champion whose career began before your save is no longer counted short.",
    "The first winter of Form for everyone gives drivers who retired before it one chance to return as a principal: retired up to six winters ago and under 50. After that, as before, only one or two winters after retiring."
  ] },
  { v: '2.7.2', d: 'Former drivers on the pit wall: career, experience and old ties', date: '3 Dec 2026', l: [
    "A former driver's principal dossier now has his Racing career: F1 seasons, starts, wins and titles, season by season with his teams, and a link to his driver profile. His driver profile shows After racing, with a link back to the principal.",
    "Experience counts more: the rating comes from F1 seasons raced, wins, titles, feedback and consistency, with some luck left in (a great driver is not always a great principal).",
    "Old ties: every team he raced for has a tie with him (+3 a season, +5 a title won there, at most 20). That team rates him higher when it hires and he prefers it; any other team can still hire him.",
    "Fix (2.7.0): the principal and director dossiers worked out upgrade odds, judgement and asking salary from the new 50-99 display number; they use the real rating again."
  ] },
  { v: '2.7.1', d: 'Race objectives after qualifying', date: '3 Dec 2026', l: [
    "Fix: a race objective \"Gain 3 places from the grid\" is chosen before qualifying; when you then qualified on the front rows it could not be done (on pole, gain 3 places). From P1 to P4 it now becomes \"Finish at your grid place or better\" (on pole: convert the pole)."
  ] },
  { v: '2.7.0', d: 'Form for every driver, Driver of the Day, former drivers on the pit wall', date: '3 Dec 2026', l: [
    "Every driver now has Form, 0 to 100, not only you. It moves after every race with the result against what the car should give: beat the car and it rises, fall short or crash on your own and it drops; a mechanical failure is nobody's fault. A win, a podium and Driver of the Day add a little.",
    "It is kept fair both ways: each race Form drifts 10% back towards 50, so staying on top needs results every race; the higher it is, the harder it climbs, and a driver in form is expected to do better (hunted); one race moves it at most 15 up or 12 down. Consistent drivers swing less. In testing a driver was above 90 in about 1 race in 300, never for more than a few races in a row.",
    "Race-day Focus is Form minus the pressure of a title fight late in the season, for everyone; yours adds training (preparation, fatigue) on top. Its effect is small in the middle and steep at the ends: about 0.01 s a lap at 60, 0.05 at 80, 0.09 at 90 and 0.20 at 100 (qualifying a little more, mistakes up to 40% fewer or more, and overtaking and defending at the extremes). Attributes and the car still decide most races: an OVR 86 on 90 stays just behind an OVR 92 on 40 in the same car.",
    "A season starts from a little of the last one: Form at the end, the final place against the car, wins, awards and (for you) the season score, at most 15 either way, so a season starts between 35 and 65. Awards now feed this for every driver instead of giving you momentum alone.",
    "Driver of the Day after every race, on the race result and in the Story pack (places gained, the result against the car, a win). A new annual award, Fans' Favourite, goes to the driver with the most.",
    "Former drivers can become team principals: an F1 driver with six or more F1 seasons may return one or two winters after retiring, more likely with titles and wins. The rating comes from feedback, consistency and the record; the driving style becomes the principal's style; the old team is favoured. News and the principal's dossier tell the story.",
    "Principals and directors: ratings are shown on a 50 to 99 scale (50 is still good enough for F1); what a rating does is unchanged. New generations are stronger, with a rare exceptional talent.",
    "Older saves switch at the start of the next season (or at once when loaded before the first race of a season). Driver of the Day is shown from now on."
  ] },
  { v: '2.6.24', d: 'Stewards on the race result', date: '3 Dec 2026', l: [
    "The Stewards' decisions on the race result are redrawn in the broadcast style, with proper spacing. Each decision shows the driver, the reason (jump start, collision with whom, on which lap) and what became of it: served in the pit stop on lap N, added to the race time at the flag, not served because the car retired, or a grid drop at the next race. Your own decisions are highlighted; your penalty points follow below.",
    "The count on the folded panel no longer counts a penalty twice when it was added at the flag."
  ] },
  { v: '2.6.23', d: 'A pause between seasons', date: '2 Dec 2026', l: [
    "After the season review you go back to Home instead of straight into the winter. The next-race card becomes Start season: look around first (standings, awards, dossiers), then tap it when you are ready for the offers, contracts and the winter. The review can be opened again from the card, and the pause survives closing the game."
  ] },
  { v: '2.6.22', d: 'Trophy cabinet, award momentum, director rating', date: '2 Dec 2026', l: [
    "Your annual awards now give momentum for the start of next season: +3 for each award, up to +10. Momentum feeds race-day Focus (about +1.5 to +5 Focus at the first races, fading over four or five races). It replaces fame and morale, which a top driver already has at 100.",
    "Trophy cabinet: every annual award is kept. Your Career tab lists yours, every driver dossier has a Trophy cabinet panel, and every team dossier lists its team trophies (Constructors' Champions, Giant Killer, Development Award), with the seasons won.",
    "The pit wall in Team HQ shows the technical director's rating next to the principal and the technical staff.",
    "The track profile on the strategy page has one colour per factor: tyre wear orange, overtaking green, engine purple, rain blue (before, every bar was yellow)."
  ] },
  { v: '2.6.21', d: 'Annual awards', date: '1 Dec 2026', l: [
    "The season review now ends with an awards gala: World Drivers' Champion, Constructors' Champions, the Pole Position Trophy, the Fastest Lap Award, Charger of the Year (places gained from the grid), the Consistency Award (points finishes), Rookie of the Year, Giant Killer, the Development Award (car pace gained against the field) and the Under-achievers.",
    "Prizes (see 2.6.22): the Giant Killer gains 0.15 prestige and the Development Award 0.1. They are given once, when the season closes, and listed in the Story pack.",
    "Fix: Most poles and Most fastest laps counted the whole career (62 poles in a 22-race season); they now count this season only. The review's Poles and DNFs tiles too.",
    "Fix: Over- and Under-achievers compared the final place with the car pace at the end of the season, so a team that climbed the pace ladder during the year looked like an under-achiever. They now use the average car pace rank over the season, recorded before every race."
  ] },
  { v: '2.6.20', d: 'Money and R&D: a real cost cap', date: '1 Dec 2026', l: [
    "The cost cap now limits what a team spends on its car in a season ($85M, the winter car included). Before, it only limited the fund a team started with: prize money and sponsor bonuses earned during the season could be spent on top, and the richest teams spent up to $159M.",
    "Prestige no longer makes every upgrade bigger. Money already decides how many upgrades a team buys; the director, staff, principal and driver feedback decide how good each one is. Prestige still brings sponsors, better staff and a quicker pit crew.",
    "Help for the teams at the back moves to money: every team has an R&D fund of at least $45M (was $8M), and the extra gain a back-marker gets on each upgrade is halved. Before, the last teams got big bonuses on upgrades they could not afford to buy.",
    "Tested over 12 careers of 20 seasons each, against the old rules: the top team now brings 2.8 upgrades a season (was 4.7) and the last one 1.1 (was 0.5); the back three teams went without any upgrade in 24% of seasons (was 47%); a bottom-half team reached the top 3 within five seasons 35% of the time (was 29%); 6.2 different champions in 20 seasons (was 5.3).",
    "New careers start with these rules; an older save loaded before the first race of a season switches at once (a fund below $45M is lifted to $45M), one loaded later switches at the start of the next season. A team that reaches the cap gets a Cost cap news story, and the balance sheet and the Story pack show what is left under the cap."
  ] },
  { v: '2.6.19', d: 'Jump start penalty served in the pit stop', date: '29 Nov 2026', l: [
    "Fix: a jump start gave a 5-second penalty that was always added to the race time, even after a pit stop. With the stewards it is now a time penalty like any other: the car is held 5 seconds at the next stop, and only if it never stops again is the time added at the flag. No penalty points for a jump start.",
    "The lap header shows a penalty still to serve as \"+5s to serve\"; the timing tower shows \"+5s ✓\" once it is served. The Story pack race log lists the jump start."
  ] },
  { v: '2.6.18', d: 'Saves written back after an update', date: '29 Nov 2026', l: [
    "When a career is continued, the updates the new version makes to it (sponsor money, prestige from results and so on) are saved straight away. Before, they were only saved after the next action, so a save file made from the menu still showed the old numbers.",
    "Save as a file from the menu now applies the same updates, so the file matches what you see in the game."
  ] },
  { v: '2.6.17', d: 'Every mini game on the keyboard', date: '29 Nov 2026', l: [
    "Every mini game can now be played to the end on a computer without touching the mouse. Most already took Space and the arrow keys; the result screens (Continue, Leave the pit) now also go on with Space or Enter, after a short moment so a key still pressed for the game does not skip the result.",
    "The pit stop wheels have keys: Space starts, then Q W / A S hit the wheel in that corner of the screen. On a computer each wheel shows its letter."
  ] },
  { v: '2.6.16', d: 'Prestige on show', date: '29 Nov 2026', l: [
    "Prestige now has its own panel, in the team dossier (Overview) for every F1 team and in Team HQ for your team: the value out of 10, its place on the grid, what changed last winter and where it is heading next winter if the season ends like this.",
    "The panel shows what prestige does with the game's own numbers against a prestige 5 team: the sponsor deals it can attract, the budget of every upgrade, the technical staff it draws and the pit crew's time per stop, plus whether a sponsor can buy the team's name.",
    "How is prestige set? explains it in plain words: each winter it moves a quarter of the way to a target from the last three constructors' places (50%, 30%, 20%), P1 aiming at 10 and last at 1, with 0.5 more for each title.",
    "Older saves (begun before 2.6.9) carried prestige from the old random drift, so a champion could sit at 3.6. When such a save is loaded, every team's prestige moves half way to the target of its last three seasons, once; after that the winter rule carries on as usual. New careers are not touched."
  ] },
  { v: '2.6.15', d: 'The balance sheet and the factory, broadcast style', date: '29 Nov 2026', l: [
    "The Team economy panel in the team dossier is redrawn in the broadcast style. It shows where the R&D fund comes from line by line (prize money, sponsors, payroll, fixed costs, money carried over, the cost cap) and where it goes this season: the fund, what the team earned race by race, what it spent on the car and what is left, with the packages it bought.",
    "The season history fits a phone screen: the Spent column is no longer cut off.",
    "Inside the factory is redrawn the same way: facility level, the R&D effect, the wind tunnel share with what it does to upgrades, and the engine deal.",
    "The wind tunnel panel in the R&D workshop explains in plain words how the allowance works: it changes how much every upgrade gives, it is applied by itself so no team can go over it, and money decides how many upgrades a team brings.",
    "The Story pack money line for every team adds what it has spent on the car, what it earned during the season and its wind tunnel share.",
    "Fix: in an older save where team sponsors start this season after the winter car was already paid, the finances kept the old sponsor money while the Partners panel showed the new contracts (for one team $140M against $183M). The budget now follows the contracts at once: the fund moves by the difference through the cost cap, money already spent stays spent.",
    "A team whose title sponsor has naming rights now races under that name everywhere the full team name is shown: the Team HQ header, the constructors standings, the home card, the driver and team dossiers, the race result and the season review. Timing tower, ladders and small tables keep the short code."
  ] },
  { v: '2.6.14', d: 'Car pace rank: the last screens', date: '29 Nov 2026', l: [
    "The last places that still ranked cars with reliability now use car pace too: the contract offer cards (Car rank and the Car dial), the older offer list, the pre-season news (your team starts with the #N car) and the wind tunnel order in a career's first season, before any standings exist. Every screen and the Story pack now name the same car rank."
  ] },
  { v: '2.6.13', d: 'Car pace everywhere the same, finances match the sponsors', date: '28 Nov 2026', l: [
    "The team finances and the Partners panel now agree from the very first season: when team sponsors start before the first race, the season budget is built from the sponsor contracts and driver backing (it used the old sponsor formula until the next winter).",
    "The finances line also shows the podium and win bonuses earned so far, and the Partners panel calls its total Sponsor deals, so it is not confused with drivers' contracts.",
    "Fixed the car pace rank disagreeing between screens: the Team HQ header, the season card, the Home car card, the season review and the pre-season news used an older rank that counted reliability, so a car could be #9 at the top of the page and #10 in the blueprint and pace ladder. All of them now use the same car pace rank (aero, engine, chassis; reliability shown on its own). The regulation outlook in the Season tab (\"P2 on car pace\") and its slowest car now use it too, and so does the help that rule changes give the slowest car.",
    "The car pace ladder has the broadcast look of the other team panels, and arrows show how many places each car has gained or lost since the first race of the season.",
    "Story pack: your own car in the My driver section (pace and rank, every part and its rank, the trend since round 1, the wind tunnel allowance, your upgrades), and for every team its pace trend and every upgrade package this season, with the failed and major ones marked.",
    "Season score (STS) is fairer: a power-unit grid penalty is not your doing, so the expected finish moves back by a quarter of a place for every grid place it really cost you (measured in the race engine), and the race card says so. A crash the stewards called a racing incident, with no one to blame, is left out of the score like a mechanical failure. A crash the stewards penalised you for still counts. Checked over 124 races: the score still averages 50 when you finish where the car should."
  ] },
  { v: '2.6.12', d: 'Racing families, more names, women in the paddock', date: '28 Nov 2026', l: [
    "Racing families, kept rare: about 1 in every 100 new drivers is the younger brother of a driver from the same country, 1 to 9 years younger, and never more than three families race at once. The driver's profile names the brother; the news reports it and the Story pack lists the family.",
    "Your career: when you open this version, at most two pairs of drivers who already share a surname and a country (1 to 8 years apart) become brothers, team-mates in F1 first (for example Juan and Andres Rojas). It happens once.",
    "Many more names: about 20 first names and 20 surnames for the bigger countries and at least 12 of each for the rest (some countries had only 3 or 4), so drivers from one country no longer keep sharing the same few surnames. A new driver avoids a surname already used by a driver from his country, unless he is a brother. Drivers you already have keep their names.",
    "Women in the paddock: about 3 in 10 new team principals and technical directors are women, with names from their country. The team pages and news now say she or he correctly, also for the women already in your career (for example Elena Marchetti). Drivers are unchanged.",
    "Principals and directors no longer share a surname with a driver from the same country, so nobody looks related who is not."
  ] },
  { v: '2.6.11', d: 'Durrat Sands joins, Seri Mutiara retires', date: '28 Nov 2026', l: [
    "New circuit: Durrat Sands, a floodlit desert track in Qatar modelled on Losail, takes Seri Mutiara's place in the calendar, with its own history, records and track mastery from zero.",
    "Seri Mutiara retires with its own identity back: its original outline, the Indonesian flag and its tropical character (wet half the time, hard on tyres). Its history, lap records and your mastery there are kept, and it shows as retired in your circuit collection.",
    "Existing careers: rounds of this season not yet raced at Seri Mutiara move to Durrat Sands; a round already raced, or a weekend in progress, stays at Seri Mutiara. Seri Mutiara lap records that 2.6.9 had converted go back to their real times.",
    "Fixed the Qatar flag looking squeezed: flags with very long proportions (Qatar is 28 by 11) now keep their real shape."
  ] },
  { v: '2.6.10', d: 'Faster saves and save files', date: '28 Nov 2026', l: [
    "Saving is much faster: your career is now kept in the browser's larger database (IndexedDB) instead of the small storage it used before, so the game no longer packs it at every save (in testing 53 ms down to 8 ms for a two-season career, more for longer ones). Your career moves across by itself the first time you open this version; nothing to do.",
    "Save as a file: Export now saves a small .gtg file (about 250 KB for a nine-season career) instead of a code of a quarter of a million characters. On a phone you can share it straight to Drive, WhatsApp or Files. Import reads the file back. The text code is still there if you want it.",
    "A Back up button on the season review saves that season to a file in one tap, so a browser that clears its storage never takes your career with it.",
    "If the new storage is not available (some private-browsing modes), the game keeps saving the old way."
  ] },
  { v: '2.6.9', d: 'Stewards, team sponsors and real circuits', date: '28 Nov 2026', l: [
    "Stewards now judge every contact. A hopeful lunge is the attacker's fault: 5 seconds, or 10 when the other car lost real time. A fair attempt is a racing incident with no action. In testing about two in three contacts were racing incidents.",
    "Time penalties are served at the next pit stop: the car is held for the penalty before the crew works. If the car does not stop again, the time is added at the flag. A driver who caused a collision and retired gets a grid drop at the next race instead.",
    "Qualifying: holding someone up now has a cause. A hold-up that cost a driver three places or more is impeding, a 3-place grid drop for the race; a smaller one is a reprimand. A driver who causes a yellow flag loses the lap he was on.",
    "Penalty points: 1 or 2 for each offence, cleared after 22 races. 12 points is a one-race ban, for you too: a reserve drives your car, you score nothing, and the round is marked BAN in the calendar.",
    "Where to see it: during the race your engineer tells you on the radio when you get a penalty, when you serve it and when a rival is penalised for hitting you; the caption flashes and the timing tower shows the time still to serve (+5s) and then the penalty served. After the race: a Stewards' decisions panel, your penalty points on the Driver tab, the race log and the Story pack. In testing there were about 1.2 penalties a race across the grid.",
    "Team radio has far more to say: every common moment (overtakes, places lost, pace, tyres, safety cars, pit stops, retirements, penalties, spins, rain) now has several lines, and the same line never plays twice in a row. Your replies on the pit call card vary too.",
    "When your result decides the title, your engineer tells you on the radio as you cross the line.",
    "Titles are announced the moment they are decided. As soon as nobody can catch the leader any more (26 points a race for a driver, 44 for a team), the race result shows a champion banner, Home keeps it for the rest of the season, and the news and the Story pack record the round and how many races were left.",
    "Fixed personal sponsors stopping for good: a clash between two settings made your fame break after the first race, so brands stopped making offers whatever your results (it was not caused by turning offers down). Fame works again, offers come every season, and a save with a broken fame has it rebuilt from your career record when you load it.",
    "Team sponsors: every F1 team now has a title sponsor and three partners, each with its own contract, a target place in the constructors' and bonuses for podiums and wins. Sponsors renew when the team meets the target and may walk away when it falls far short. The Team tab and the team dossier show the Partners panel.",
    "Money now follows standing more: the richest teams earn about twice what the poorest do (it was about 1.5 times). The cost cap still limits what a rich team can spend.",
    "Naming rights: a smaller team can sell its name, so the title sponsor goes on the car (for example 'Coral Alpenwerk Racing'). Heritage teams keep their own name. The archive and records always use the team's own name.",
    "Driver backing: some drivers bring personal money to the team they race for. You do too: half of what your personal sponsors pay is backing for your team, so building fame makes F1 teams keener to sign you. Teams also count a driver's backing when they choose who to sign.",
    "Prestige now follows results: a team's prestige moves towards its constructors' places over the last three seasons, plus a little for titles. The old dynasty penalty (a hidden handicap for teams that kept winning) is gone.",
    "Wind tunnel allowance (ATR), as in real F1: the constructors' leader gets 70% of the testing time and the last team 115%, in equal steps. It is set from last season's final order, reset at mid-season, and the winter car is built with the final order. Upgrades for the leader gain about 45% less than average, the last team's about 45% more. The R&D workshop on the Team tab shows your allowance; the dossier and the Story pack show every team's.",
    "Why: without the old penalty and with money following results, the top teams were locking in (in testing only 7% of bottom-half teams reached the top 3 within five seasons). With the allowance it is 28%, a small team wins the title within five seasons 9% of the time, and the champion repeats 41% of the time (52% without it). A top team with a strong principal and director still stays in the top 3 three seasons in four; a badly led one about half the time.",
    "Fixed giant upgrades: one package could add +25 to +36 to a part (aero 56 to 93 at once). Small and normal upgrades are unchanged; a single in-season package now tops out at about +14, a winter package at +30, so small teams climb over two or three seasons instead of jumping in one race.",
    "New look in the style of F1 TV graphics for the wind tunnel allowance, the team's Partners panel (car, title partner, partners in a timing-tower list, contract and target lights) and your personal sponsors (fame level, fame ladder, deal targets as progress pips, the backing you bring to your team).",
    "Story pack goes deeper without getting huge: every race now adds the race pace of every driver (median clean lap, so you can see who was really fast), a lap chart at five points of the race, your race lap by lap (time, place, gap to the cars ahead and behind, tyre and its age), your main battle, and who decided each of your pit stops: the engineer's call that you accepted, changed or turned down, your own press of the pit button, or the team when you were not asked. About 1.3 KB a race in the save; the whole-season pack shows your stints instead of every lap.",
    "Circuit maps are now the real tracks each circuit is modelled on, from GPS data: Velocera is Monza, Hanabi is Suzuka, Monte Albrecht is Monaco, Senja Marina is Marina Bay, and so on, in the real racing direction from the start line. Cars on the live race map follow the real line.",
    "Circuit characters follow the real venues too: length, tyre wear, how hard it is to pass, power or downforce, and rain. Velocera (Monza) is now the biggest power track, Monte Albrecht and Senja Marina need the most downforce, Seri Mutiara (Losail) and the desert and Las Vegas races almost never see rain, Cempaka Raya and Costa Vermelha see the most. Laps were adjusted with the length, so race distances stay as before; pit stop losses are unchanged. Some circuit descriptions were rewritten to match. Your existing career keeps its circuit history and track mastery; lap records set before this version are converted once to the new circuit lengths so they stay fair to beat.",
    "Overtaking happens at the real corners: each circuit's three overtaking zones are now its first braking corner, its tightest corner (a hairpin when it is one) and its strongest chicane, and the race map labels them where they are. In testing about 10% more clean passes a race (43 to 47), and the same number of stewards' penalties.",
    "Circuits now fly real flags: each fictional circuit is modelled on a real venue, and it shows the flag of that host country (Cempaka Raya: Malaysia, Senja Marina: Singapore, Monte Albrecht: Monaco and so on). The Story pack names the country too.",
    "Existing careers: the new circuits, flags and circuit characters apply at once; stewards, team sponsors and the wind tunnel allowance start now if no race of this season has been run, otherwise from the next season. Your circuit history, track mastery, archive and records are kept. Exporting a backup of your save before updating is always a good idea."
  ] },
  { v: '2.6.8', d: 'Power units, and reliability shown apart', date: '28 Nov 2026', l: [
    "Every F1 driver now has 4 power units a season. Before each race you choose which one to run on the qualifying page, with your engineer's suggestion: fresh units for engine-heavy tracks, worn ones where the engine matters less. A 5th or later unit is a 10-place grid drop after qualifying.",
    "Wear costs race pace (never qualifying) and raises the failure chance. Almost nothing below 50% wear, about 0.05 s a lap at 60%, 0.15 s at 80% and 0.3 s at 100%, more on engine-heavy tracks. A failed unit is lost for the season.",
    "Reliability decides how long a unit lasts (about 5.5 races at reliability 75) and how often it breaks. In testing, teams with reliability under 70 took a penalty in half of their seasons, teams above 80 in about 1 in 20. Overall failure rates stay about as before.",
    "Car pace is now shown apart from reliability: Team HQ, the car pace ladder, contract offers, the Paddock and the Story pack rank cars on aero, engine and chassis, with reliability listed on its own.",
    "Existing careers: a save with no race played this season switches at once, otherwise from the next season. Story pack: your power units, the unit you ran each race and every grid penalty.",
    "The power unit choice is a Power unit bay on the qualifying page: one tile per unit with a health gauge, the pace it will cost by the flag at this track, the engineer's pick and your season allocation; grid penalties show as a stewards' panel on the strategy page.",
    "Engine health on the Team tab and in every team's Paddock dossier (Performance): both drivers' units with health gauges, failures, units used and penalties.",
    "The strategy page now opens with a Track profile: the circuit's character, tyre wear, overtaking, engine importance and rain with level bars, a race plan tip and the track's history in your series. The circuit guide uses the same wording as the chips everywhere."
  ] },
  { v: '2.6.7', d: 'Story pack track fix', date: '25 Nov 2026', l: [
    "Fixed the Story pack describing overtaking the wrong way round: a track that is hard to pass on (such as the Monte Albrecht street circuit) was called easy. Overtaking, tyre wear and engine importance now use exactly the same bands as the circuit chips in the game, and the overtaking difficulty value is shown."
  ] },
  { v: '2.6.6', d: 'Fewer spins, and consistency matters', date: '25 Nov 2026', l: [
    "Unforced spins were far too common and barely depended on the driver: in testing every driver spun about 9 times a season, a consistency-90 driver almost as often as a consistency-75 one. The base chance is now much lower and consistency counts for much more: about 1 spin a season at consistency 90, 2 to 3 at 75 and 4 to 5 at 60.",
    "Pushing, overheated or worn tyres, rain and the first lap still raise the risk as before; they start from a lower base.",
    "Knock-on effects measured over 132 races: crash retirements fall from 1.2 to 0.5 a race, safety cars from 1.2 to 1.0 and virtual safety cars from 1.6 to 0.7 a race; mechanical failures are unchanged."
  ] },
  { v: '2.6.5', d: 'Weekend hold, track data and honest winter news', date: '25 Nov 2026', l: [
    "Leaving a race weekend during qualifying or on the strategy page still takes you Home, and Start weekend now continues exactly where you left it, even after closing the game. Before, qualifying started again with a new result, so a bad grid could be re-rolled. Leaving during the race still finishes the race for you, as before.",
    "The winter upgrade story now says what your team gained on the rest of the field, not the raw number before every team's winter work is counted.",
    "Story pack: every free principal and technical director in the pool is listed with rating, age and asking salary (before, only the best six of each).",
    "Story pack: every race now describes the track (length, power or downforce, tyre wear, overtaking, rain chance, pit loss), its history in your series (recent winners, poles, most wins, lap record), your record and mastery there, and a new NEXT RACE section previews the coming round.",
    "Circuit history keeps each series apart, so a win in F2 at a track no longer counts in its F1 history."
  ] },
  { v: '2.6.4', d: 'Shorter export code', date: '25 Nov 2026', l: [
    "Export save codes are now compressed: about 7 times shorter (a career of 8 seasons goes from about 1.7 million characters to about 230 thousand), with nothing left out. The Export screen says how much shorter the code is.",
    "Old codes still import, and line breaks or spaces picked up while copying are ignored. A browser too old to compress keeps the old format."
  ] },
  { v: '2.6.3', d: 'Archive for every series, records per league', date: '25 Nov 2026', l: [
    "The Archive now has F1, F2 and F3 side by side. Every finished season of every series is on file, with champions and final standings, whether you raced in it or not. Race-by-race results are kept for the series you race in.",
    "Your records are kept per league and never added together: the profile shows a table for F1, F2 and F3 (seasons, titles, wins, podiums, best finish), and the overview counts only the series you race in now. The Story pack gives the career per league too.",
    "Fixed the profile's league history showing extra \"Legacy\" rows: every season appeared twice because the season record did not say which league it was. Old saves are read from your season records, so no row is lost.",
    "A new car concept takes half from the technical director who worked on it through the season before the change and half from the one in charge after the winter market, so signing a strong director a year early pays off.",
    "Calendar: the round strip on a phone now breaks into two even rows, so round numbers 10 to 22 no longer split across two lines."
  ] },
  { v: '2.6.2', d: 'Reg Report and story pack: who built the new car', date: '25 Nov 2026', l: [
    "The Reg Report now splits each team's move into old-rules exposure, leadership (director, principal, preparation, staff and money), catch-up for the slowest, concept luck and winter development, and records who led each team at the change.",
    "Reasons name the real source: for example \"Head start from starting the new car in time and the director's concept\" or \"Started behind: a weak director's concept\". The old \"Champion handicap\" reason no longer appears, because there is no handicap any more.",
    "Story pack: when a change is announced it lists every team's director, principal, whether the new car was started in time, staff, R&D money and the expected head start; after the change each team line shows its leadership and luck."
  ] },
  { v: '2.6.1', d: 'Regulations: the new car comes from the people', date: '25 Nov 2026', l: [
    "A major change no longer drags the champion down by rule. The new car now comes from the team: a strong technical director builds a better concept, a principal who started the new car in time gains, technical staff make it reliable and money pays for the programme. Luck still plays a part, more so with a weak director. In testing, a champion with a strong principal and director stayed in the top three about half the time, and almost never before.",
    "A minor change is now different in kind: it targets one or two areas (aero most often, then chassis, then engine) and reworks about 75% of those, the rest of the car carries over. A major change rebuilds about 70% of every car. Regulation Watch, the news and the Reg Report name the areas.",
    "The slowest team still gets some help on a major change, and more of it when it already has a good director or prepared in time, so a well-run underdog can jump up the order. In testing the slowest team reached the top half about a third of the time.",
    "Applies from the next regulation change in careers with Leadership. Classic and junior series are unchanged."
  ] },
  { v: '2.6.0', d: 'Leadership', date: '25 Nov 2026', l: [
    "Technical directors now keep their quality. Until now a team's director quality was redrawn at random every winter whoever the person was, so the name on the door meant nothing. A director is now a real person with a rating (0 to 100) that moves only a little each year, so a strong one stays strong and a weak one stays weak, on any team.",
    "The principal decides, the director advises. Every upgrade decision is right with a chance that depends on both ratings and on how well the drivers explain the car. A weak principal is wrong more often, but in a believable way: he mixes up two parts that are close, he never pours a package into a part that is already maxed. He also leans on the director more, and when he overrules a director who was right, the better part loses out. Look for \"Right calls\" on a team's profile (Performance tab) and for stories like \"X overrules Y\". A director who is overruled too often can walk out.",
    "A good director builds better and fails less, by chance. A strong one has a much better chance of a hit package and a lower chance of a failed one; a weak one the reverse. Nothing is guaranteed, so a weak director can still land a good package.",
    "The principal runs the programme: he decides what to build, when to bring it, when to give up on a lost season and when to prepare for new rules next year, and a good one gets these right far more often than a weak one. He also judges which director to hire and which drivers to sign, and a weak principal can misjudge both and overpay for drivers; a good one negotiates better deals. You, as a driver, no longer pick the R&D focus: the Team tab now shows what the pit wall has decided.",
    "A real staff market. Directors and principals have asking salaries, and they choose the best offer on pay, team prestige, how competitive the car is and loyalty. Pay comes out of the team's budget, so the best director is a real trade-off. Rich teams still land more of them, but for a reason. A team can buy a director out of his contract for a fee; look for the stories.",
    "Driver feedback now matters for every team, not only yours. Better feedback gives bigger and faster upgrades with fewer failures, and a bad weekend setup costs less. It is worth about a third of the same amount of pace, so pace still comes first.",
    "Driver pay no longer comes out of the upgrade budget. Each principal sets a separate driver budget and cannot sign a driver the team cannot afford, so the choice is who is worth the wage.",
    "Development now runs through the whole season. Prize money and sponsor bonuses are paid race by race on the live standings, so a team that climbs can afford more upgrades, and packages cost less per upgrade so the budget lasts the year. Teams that shelve a lost season early now get a clearly bigger step over the winter. Upgrades are bigger and more frequent in-season, and the director now matters more than the principal or the staff for how good a package is, so teams move up and down the order during a season and not only at the winter or a rule change (in simulation about a quarter of teams now move two or more places in a season, up from a few percent).",
    "Principals and directors are now people, like drivers: nationality, age, rating, potential, contract and a career record. They grow towards a peak, slowly decline and retire, and a new generation of young principals and directors arrives every winter.",
    "A free-agent pool: people without a job stay available, get older and can be hired in any winter. A principal can let a director go for a clearly better free agent (the team pays half of the rest of the contract), and a sacked principal goes into the pool while the team hires a successor from it. You stay a driver: the team makes every hiring and firing decision.",
    "New screens: every principal and director has a dossier in the Paddock (portrait, rating, upgrade odds or judgement, rating over time, career and contract). The Paddock (Season, World) has a Staff tab with a card for everyone, free agents included, and the winter recap shows the best free agents.",
    "Story pack: each team's principal and director are described as people, and a new section lists the winter moves, firings, retirements and the best free agents.",
    "Existing careers switch over without anyone changing strength. A save with nothing played yet this season switches straight away; a save part-way through a season finishes it as before and switches at the start of the next season."
  ] },
  { v: '2.5.6', d: 'Technical director rating', date: '23 Nov 2026', l: [
    "Technical director ratings now use the same 0 to 100 scale as technical staff. Before, a director at the weak end of the market showed Rating 0 and a strong one 100, which made small differences look huge and the weakest look useless. A typical weak director now reads about 25 and a strong one about 75. Their real effect on car development has not changed.",
    "Shown on the team profile, the Paddock panel and the Story pack."
  ] },
  { v: '2.5.5', d: 'Story pack tyre fix', date: '22 Nov 2026', l: [
    "Fixed the Story pack showing the starting tyre wrongly. It repeated the finishing tyre, so a driver who started on Medium and stopped for Hard looked like Hard to Hard. The pack now reads the real starting tyre from the race.",
    "Races recorded with the wrong starting tyre cannot be repaired. They now say \"starting tyre not recorded\" and still list every stop and the tyre fitted, which were always correct. Races you play from now on are exact."
  ] },
  { v: '2.5.4', d: 'Race log positions', date: '22 Nov 2026', l: [
    "Story pack race log now says where everyone was: \"CAS passes MAT for P16 (from P17)\", \"CAS spins from P5, rejoins P17 (lost 12)\", \"RUG pits for Soft tyres, 6.3s lost, from P2, rejoins P4 (lost 2)\", \"HAR retires from P20: Mechanical failure\", and the positions of the two cars in a contact.",
    "Rejoin positions are taken as soon as the car is moving again after a spin or a stop, so the places lost are real and not an estimate. Races you already played keep the older log without positions."
  ] },
  { v: '2.5.3', d: 'Story pack detail', date: '22 Nov 2026', l: [
    "Story pack now records the full qualifying: every car's time in Q1, Q2 and Q3 with gaps, who was knocked out in Q1 and Q2, and the final grid.",
    "Every driver's tyre story in the race result: the tyre they started on, each stop with its lap, the tyre fitted and the time lost, and the tyre they finished on. The race log now says which tyre each stop fitted (\"HAL pits for Hard tyres, 7.8s lost (undercut)\").",
    "Races you already played keep the older, shorter format (final order and finish tyre only); the new detail is recorded from your next race."
  ] },
  { v: '2.5.2', d: 'Save space fix', date: '20 Nov 2026', l: [
    "Fixed \"Could not save: browser storage is full\" on phones. A career grows by about 150 KB every season and iPhone browsers only allow a few megabytes, so long careers ran out of room.",
    "Saves are now compressed about six times smaller, and every compressed save is checked before it is trusted. Your existing save is converted automatically the next time the game saves, and old saves still load.",
    "If the browser still refuses, the game now clears old race detail and old news and tries again before it warns you. The warning also tells you to export a backup and to avoid private browsing."
  ] },
  { v: '2.5.1', d: 'New app icon', date: '19 Nov 2026', l: [
    "Grid to Glory has a logo: a double G in gold and white with the GRID TO GLORY wordmark, in the game's navy and gold. It shows in the browser tab, in bookmarks and as the icon when you add the game to your phone's home screen.",
    "The tab icon uses just the double G so it stays readable at 16 pixels; the home screen icon carries the full logo with the wordmark."
  ] },
  { v: '2.5.0', d: 'Archive', date: '19 Nov 2026', l: [
    "New Archive page in Season, with three views. Champions lists the drivers' and constructors' champion of every season. Seasons opens the final standings for any season: every driver's wins, poles and points, the constructors' table and a race-by-race list of winners and pole sitters. Records shows the all-time leaders for titles, wins, podiums, poles and fastest laps, team titles and wins, and the best single seasons.",
    "From now on every finished season is archived in full, including each driver's rating at season end. Seasons you already played are rebuilt from the race results, standings and champions the game kept, and are marked Race results, Standings only or Champions only so you can see how complete they are.",
    "Driver rating graphs now record every season in Pro careers too. Before this they only showed the first season and now. Ratings from earlier seasons were not kept and cannot be recovered, so the graph grows from this season onwards."
  ] },
  { v: '2.4.1', d: 'Contract outlook', date: '19 Nov 2026', l: [
    "Every F1 contract offer now carries a Team outlook card: car-pace rank with the team's place in the field, a graph of its car power race by race against the grid average, trend since winter, money status, exposure to announced regulation changes and the board target, with quick tags like Rising, Falling or Gains from new rules.",
    "The graph starts filling from your next race, so older saves show it after a few rounds. Cars are rebuilt every winter, so treat the outlook as a guide and not a promise."
  ] },
  { v: '2.4.0', d: 'Garage Watch', date: '19 Nov 2026', l: [
    "New Regs page in Season and a Home banner: Regulation Watch tells you what is coming, one season ahead, for major and minor changes alike, with a rough exposure read for every team (Exposed, Watch, Steady, Upside, Clean sheet) plus title leader, slowest car, well prepared and stretched tags.",
    "Minor technical updates are now announced a season early and have their own news, separate from the big rebuilds. Major changes get a louder breaking-news warning.",
    "After a change you get a Reg Report: every team's place before and after, and why. Each move is split into exposure to the old rules, title and catch-up balancing, concept luck and winter development, with a before-and-after slope chart.",
    "Behind-the-garage stories every few rounds, built from real team state: development watch, focus for the new rules and budget pressure. Filter them with the new Garage category in Paddock Wire.",
    "Story pack gains a Regulations section with the watch state and latest Reg Report."
  ] },
  { v: '2.3.0', d: 'Pit wall and story pack', date: '19 Nov 2026', l: [
    "Pit stops play out at the right moment: choose your tyres from an engineer call or the BOX button and the race keeps running. The pit-stop challenge now opens as your car reaches the pit entry, and its result sets your stop time.",
    "A queued pit call can be cancelled at any point until the pit-stop challenge starts. Mini-games off or Fast playback keep the quick automatic stop.",
    "Contract sheets are tidier: the offer document keeps its normal padding and the signature and Valid until fields fit small phones.",
    "New Story pack: copy your season as plain text, with the cars, teams, staff, drivers, news, full qualifying and race results and the race log. Choose the latest race, the last five races or the whole season, then Copy or Download. Find it on the race result screen, the season review and Save data in the main menu.",
    "Qualifying times, tyres and stops, race logs and key radio are now recorded for each new race and kept for the current and previous season. Earlier races still show their full results and grid."
  ] },
  { v: '2.2.0', d: 'The paddock update', date: '15 Nov 2026', l: [
    "New cartoon garage main menu with your team’s SVG livery, saved driver, league, championship standing and next race. Continue Career takes centre stage; Save Data and Hall of Fame remain one tap away.",
    "Create Driver is now a four-step studio: live identity preview, race number picker, driving style cards, helmet designs, colours and visor, team garages and contract review. Phone players get a pinned helmet preview while editing.",
    "Review your real funding package, academy support and exact contract amounts before signing. Existing-career backup and replacement confirmation remain available in setup.",
    "Home becomes the Race Day Paddock: next-race hero and forecast, driver licence, championship timing tower, missions, Road to F1, rival poster and a lights-out weekend introduction.",
    "Season gets a race calendar map, podium standings, event result cards and a trophy cabinet.",
    "Pro Driver Garage adds an Overall radar, XP skill shop, tier ladder, ability slots, circuit collection and training rings.",
    "Team Garage brings team-liveried cars, an F1 car blueprint and R&D workshop, finances and facilities, pit wall, pace comparison, line-up, teammate battle, contracts and history. Junior teams show their crew and seat support.",
    "Career becomes the Driver’s Office with contract and inbox cards, wallet flow, fame, sponsors, scouting and academy status. Market offers and contract documents compare your current seat with the proposed deal.",
    "Season-end review adds a champion celebration, podium, constructors comparison, objective verdicts, sponsor reactions and market choices, with detailed driver records still available.",
    "Qualifying adds session progress, run-plan cards, verdicts, a clearer timing tower and staggered final-grid slots. Strategy shows stint timelines, planned pit laps, rain forecast bands, tyre choices and a clear To the Grid action.",
    "Race cockpit polish: real circuit layouts with team-coloured dots, readable battles, steering-wheel tyre/fuel/energy dials, rival tyre compound and age, OT and BOX controls and position celebrations. Live weather and forecast details are available from the race screen.",
    "BOX flow repaired: select your tyre, explicitly confirm the stop, or return to the race without queuing it. Cancelling a queued stop clears the pit request and avoids an unwanted pit mini-game. Resource warnings stay on the steering screen; the extra warning bar is removed.",
    "Mini-games gain larger game scenes and clear touch controls. Cartoon artwork covers the start grid, pit lane and driving challenges, with team SVG liveries kept on the cars. Overtake and cover scenes use track and radar views.",
    "After-race results add winner, podium, points, recovery and retirement presentations, rewards, race highlights and full classification access, followed by the existing press conference and news flow.",
    "Season News becomes Paddock Wire with feature stories and article views. World browsing and driver/team profiles gain clearer cards, league navigation, stats and team liveries.",
    "Phone and desktop layouts refined throughout the redesigned screens. Existing career saves, race rules, mini-game timing and scoring remain supported without a new save format."
  ] },
  { v: '2.1.0', d: 'Playtest build', date: '10 Nov 2026', l: [
    "Talent, XP and ageing rebalanced: a typical driver reaches ~80 at 20, ~86 at 25 and ~90 at 30.",
    "Regulation changes now reshuffle the grid: dynasties fall, prestige drifts and back-to-back champions are handicapped.",
    "Team operations and five team characters; 12 hard abilities plus junior basic abilities.",
    "Academy membership is a home: seat routes through the academy, release fee to leave, interest from 4 to 8 teams, protected seats never cost more than you hold."
  ] },
  { v: '2.0.0', d: 'Major career update', date: '9 Nov 2026', l: [
    "Start a Pro career at 16 in F3, earn promotion to F2 and qualify for an F1 debut. Choose your driver identity, helmet, archetype and funding background.",
    "Race a fixed 22-round F1 calendar with fictional GTG circuits, unique maps, profiles and strategy guides. Junior seasons use an eight-round calendar.",
    "A living F3, F2 and F1 world: ten teams per league, 30 F3 seats, 20 F2/F1 seats, driver regeneration and car development. Junior cars share a specification within their league.",
    "Scout Watch, performance-based offers, academy invitations or Express Interest, funded seat packages, permanent F1 licence eligibility and champion promotion routes.",
    "Six-stat Overall, XP-funded training, Fitness, Recovery, race-day Focus, annual ageing previews, car-relative performance assessment, H2H and tiers.",
    "Abilities, mastery, loadouts and bounded Cap Breaker growth. Mechanical DNFs are excluded from driving-performance penalties.",
    "Separate Tyres, Fuel and Energy controls with engineer Auto/Manual, meaningful resource trade-offs and optional engineer advice.",
    "Guided, Casual and Expert assistance, practice tutorials and Highlights playback alongside live viewing and Fast.",
    "F1 contract progression, one comeback opportunity after losing a seat, optional retirement from 38, a final racing season at 44 and retirement at 45. Hall of Fame records and a next-career legacy.",
    "Race consistency fixes across forecasts, strategy, HUD/results, pits, spins, press conferences and news.",
    "Fully English UI, five main menus, small-phone and desktop polish, enhanced team cards and supplied SVG country flags.",
    "Existing saves and Classic careers remain supported. Export/import and Hall of Fame backups help preserve progress."] },
  { v: '1.0.0', d: 'Launch', date: '2 Nov 2026', l: [
    'Full career mode: create a driver, race 10 rounds a season, grow your skills with XP and chase the title.',
    'Qualifying, pit stops, tyres, weather, safety cars and the mini-games, with auto-run if you just want to watch.',
    'Living grid: AI teams develop their cars, run budgets, change plans, sign and sack drivers.',
    'Contracts, offers, buyouts, reputation, sponsors, fame and press conferences.',
    'Teammate rapport and team orders. A reserve year if you lose your seat.',
    'Facilities, engine alliances, team loans and young driver tests.',
    'Final-race radio, end-of-season radio and a full Season review.',
    'Circuit history for every track, plus a career that ages: skills fade after 31, retirement at 42.'] }
];
/* nombor versi save: tambah langkah migrasi di sini bila format berubah */
function verMigrate(o) {
  if (o.saveVer > APEX.save) throw new Error('This save requires a newer game build');
  foundationInit(o);
  if (o.meta.rng != null) seedRnd(o.meta.rng);
  o.saveVer = APEX.save; o.appVer = APEX.ver;
  return o;
}
function chlogHTML() {
  return '<div class="stack"><h3>What\'s new</h3>' + CHANGELOG.map(function (c) {
    return '<div><div class="row sp"><b>v' + c.v + '</b><span class="mono dim">' + c.d + ' · ' + (c.date || APEX.date) + '</span></div><ul style="margin:6px 0 0;padding-left:18px">' + c.l.map(function (x) { return '<li class="dim" style="font-size:13px;margin:3px 0">' + esc(x) + '</li>'; }).join('') + '</ul></div>';
  }).join('') + '<button class="btn" data-act="mclose">Close</button></div>';
}
if (typeof A !== 'undefined') A['chlog'] = function () { showModal(chlogHTML()); };
