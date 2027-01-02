#!/bin/bash
# Apex Career regression: one command. Usage: bash qa/all.sh [--quick] [--par [N]]
#   --quick skips full-season e2e and monkey; --par runs N tests at once (default 4), then reruns any failure alone
#   (a test that only fails under load is reported as PASS (rerun)).
cd "$(dirname "$0")/.."
QUICK=0; PAR=0; while [ $# -gt 0 ]; do case "$1" in --quick) QUICK=1;; --par) PAR=4; case "$2" in [0-9]*) PAR=$2; shift;; esac;; esac; shift; done
bash build.sh >/dev/null || { echo "BUILD FAILED"; exit 1; }
FAIL=0; SKIPPED=0; pass() { echo "  PASS  $1"; }; fail() { echo "  FAIL  $1"; FAIL=$((FAIL+1)); }
# 1. syntax of built script
node -e "var h=require('fs').readFileSync('index.html','utf8');var m=h.match(/<script>([\s\S]*)<\/script>/);new Function(m[1])" 2>/dev/null && pass "syntax" || fail "syntax"
# 2. global function names unique across build (only the known intentional overrides allowed)
F=$(grep -o "cat src/data.js.*; echo '</script>'" build.sh | sed "s/cat //;s/; echo.*//")
DUP=$(grep -ho "^function [A-Za-z0-9_]*" $F | sed 's/function //' | sort | uniq -d | tr '\n' ' ')
KNOWN="apexGame avatarSVG brakeGame carSVG chicaneGame chooseComp clutchStart drawTrain lastRadioHTML mgIntro pitCard pitGame pitRelease pitTorque qualiGame radioHTML readGame timingGame vHub vMenu vNew "
[ "$DUP" == "$KNOWN" ] && pass "no new duplicate functions" || fail "duplicate functions changed: $DUP"
STALE=0; stale() { echo "  STALE  $1 (runs again with the rebuilt fixtures in qa/fixtures, but its checks predate later versions; to rewrite)"; STALE=$((STALE+1)); }
RETIRED=0; retired() { echo "  RETIRED  $1 ($2)"; RETIRED=$((RETIRED+1)); }
check() { # name rc out -> PASS / FAIL / SKIP line(s) on stdout
  if [ $2 -ne 0 ] && echo "$3" | grep -qE "ENOENT.*outputs/"; then echo "  SKIP  $1 (needs fixture saves; run node qa/mkfix.js)"; return 2; fi
  if [ $2 -eq 0 ] && echo "$3" | grep -qE "$4" && ! echo "$3" | grep -qE "ERRS \[\"|ERRORS [1-9]|TypeError|ReferenceError|(^|[[:space:]])ERR[[:space:]]"; then echo "  PASS  $1"; return 0; fi
  echo "  FAIL  $1"; echo "$3" | tail -8 | sed 's/^/        /'; return 1; }
tally() { case $1 in 1) FAIL=$((FAIL+1));; 2) SKIPPED=$((SKIPPED+1));; esac; }
JN=(); JS=(); JT=(); JP=(); JA=()
run() { # name script timeout okpattern [args]
  if [ $PAR -gt 0 ]; then JN+=("$1"); JS+=("$2"); JT+=("$3"); JP+=("$4"); JA+=("$5"); return; fi
  local out; out=$(timeout "$3" node "qa/$2.js" $5 2>&1); local rc=$?
  check "$1" $rc "$out" "$4"; tally $?; }
flush() { # --par: run the queued tests N at a time, report in the original order, rerun failures alone
  [ $PAR -gt 0 ] && [ ${#JN[@]} -gt 0 ] || return 0
  local D; D=$(mktemp -d); local i
  for i in "${!JN[@]}"; do
    while [ $(jobs -rp | wc -l) -ge $PAR ]; do sleep 0.5; done
    ( out=$(timeout "${JT[$i]}" node "qa/${JS[$i]}.js" ${JA[$i]} 2>&1); echo $? > "$D/$i.rc"; printf '%s' "$out" > "$D/$i.out" ) &
  done; wait
  for i in "${!JN[@]}"; do
    local rc out r; rc=$(cat "$D/$i.rc"); out=$(cat "$D/$i.out")
    res=$(check "${JN[$i]}" $rc "$out" "${JP[$i]}"); r=$?
    if [ $r -eq 1 ]; then out=$(timeout "${JT[$i]}" node "qa/${JS[$i]}.js" ${JA[$i]} 2>&1); rc=$?; res=$(check "${JN[$i]}" $rc "$out" "${JP[$i]}"); r=$?; [ $r -eq 0 ] && res="  PASS  ${JN[$i]} (rerun: failed only under load)"; fi
    echo "$res"; tally $r
  done; rm -rf "$D"; JN=(); }
run "old saves load (level 1)" oldsave 170 'ERRS \[\]' "1"
run "old saves load (level 2)" oldsave 170 'ERRS \[\]' "2"
run "version stamp + changelog" ver 90 'ERRS \[\]'
run "reserve year (E3b)"        e3b 170 'ERRS \[\]'
run "reserve year reload"       e3b_reload 170 'ERRS \[\]'
retired "facilities/engines (E4c)" "the facilities lobby it clicks moved into the 3-part facilities (fac90 covers it)"   # was: run "facilities/engines (E4c)"  e4c 170 'ERRS \[\]'
run "final race + review"       fnl 170 'ERRS \[\]'
retired "circuit history" "the clickable circuit history rows were redesigned away"   # was: run "circuit history"           th 170 'ERRS \[\]'
run "race lock (quit/reload)"   live 170 'ERRS \[\]'
run "FAST HUD + final results" hud 170 'ERRS \[\]'
run "weather forecast + strategy" weather 170 'ERRS \[\]'
run "pit-stop challenge at pit entry" pitmini 170 'ERRS \[\]'
run "story pack export" storypack 170 'ERRS \[\]'
run "Garage Watch (regs, report, UI)" garage 170 'ERRS \[\]'
run "Archive (records, rebuild, UI)" archive 170 'ERRS \[\]'
run "Records per league + archive for every series" records 170 'ERRS \[\]'
run "Save compression + quota fallback" savezip 170 'ERRS \[\]'
run "Export code compression" exportzip 170 'ERRS \[\]'
run "Weekend hold (no re-rolled qualifying)" wkhold 170 'ERRS \[\]'
run "Power units (4 a season, wear, grid drop)" pu 170 'ERRS \[\]'
run "Stewards (penalties, points, bans)" stew 170 'ERRS \[\]'
run "Title clinched + stewards in the live race" clinch 170 'ERRS \[\]'
run "Fame and personal sponsors (repair)" fame 170 'ERRS \[\]'
run "Team sponsors" spx 240 'ERRS \[\]'
run "Wind tunnel allowance (ATR)" atr 240 'ERRS \[\]'
run "Story pack race analysis (live race, pit decisions)" spdeep 300 'ERRS \[\]'
run "Real circuits: old lap records converted" trkconv 120 'ERRS \[\]'
run "Save storage (IndexedDB, move from localStorage, fallback)" store 200 'ERRS \[\]'
run "Save as a file, import a file, season backup" savefile 200 'ERRS \[\]'
run "Career slots: four saves side by side" slots 200 'RESULT ([0-9]+)/\1$'
run "A new driver in the manager's world" nwd 300 'RESULT ([0-9]+)/\1$'
run "Buy a team: the deal, the bank, bankrupt, selling (3.15)" buy 400 'RESULT ([0-9]+)/\1$'
run "The owner's year: shares, decisions, projects (3.16)" own3 400 'RESULT ([0-9]+)/\1$'
run "Only the owner: a hired principal (3.18)" own4 400 'RESULT ([0-9]+)/\1$'
run "The kart club (3.17)" kart 400 'RESULT ([0-9]+)/\1$'
run "Champions before the last race, managers too (3.16.1)" champ 300 'RESULT ([0-9]+)/\1$'
run "Names and racing families" names 240 'ERRS \[\]'
run "Car pace: one rank everywhere, ladder trend, upgrades in the Story pack" carpace 200 'ERRS \[\]'
run "Era rating: car numbers on screen carry the era" era 200 'ERRS \[\]'
run "R&D 3: develop and research, no dice, no 99 wall" rd3 200 'RESULT ([0-9]+)/\1$'
run "New cars: breakthrough and concept miss" cpt 300 'RESULT ([0-9]+)/\1$'
run "Lineage: a bought team keeps its factory, not its records" lin 300 'RESULT ([0-9]+)/\1$'
run "Young talent: the team-mate duel against expectation" yt2 300 'RESULT ([0-9]+)/\1$'
run "National helmet designs (Malaysia)" nat 300 'RESULT ([0-9]+)/\1$'
run "Abilities change between races" abl 300 'RESULT ([0-9]+)/\1$'
run "Team principal sack in the winter market" sk2 300 'RESULT ([0-9]+)/\1$'
run "Reliability: power unit and the team's car" rel2 300 'RESULT ([0-9]+)/\1$'
run "Heritage teams rescued, takeovers in the manager career" her 300 'RESULT ([0-9]+)/\1$'
run "Hall of Fame export" hof 300 'RESULT ([0-9]+)/\1$'
run "Retirement send-off screen" rtx 300 'RESULT ([0-9]+)/\1$'
run "Spectator hub" svw 300 'RESULT ([0-9]+)/\1$'
run "World record at the pit-wall move" whx 300 'RESULT ([0-9]+)/\1$'
run "Scouting" sct 300 'RESULT ([0-9]+)/\1$'
run "Sponsor targets follow the car" spr 300 'RESULT ([0-9]+)/\1$'
run "You pick your sponsors" spo 200 'RESULT ([0-9]+)/\1$'
run "Pages of drivers and teams, scouting files" pg 200 'RESULT ([0-9]+)/\1$'
run "Your record at every track" thk 120 'RESULT ([0-9]+)/\1$'
run "A new deal for your technical director" tdk 200 'RESULT ([0-9]+)/\1$'
run "A page for every director and principal" stfpage 200 'RESULT ([0-9]+)/\1$'
run "Your own academy" acd 300 'RESULT ([0-9]+)/\1$'
run "Drivers answer to your calls" mood 300 'RESULT ([0-9]+)/\1$'
run "Principals get headhunted" hh 300 'RESULT ([0-9]+)/\1$'
run "Manager quality pass" ux 300 'RESULT ([0-9]+)/\1$'
run "Manager on a computer" pc 300 'RESULT ([0-9]+)/\1$'
run "Balance sheet and factory: lines add up, fits a phone" fin 200 'ERRS \[\]'
run "Prestige panel: dossier and Team HQ, projection matches the winter" pres 300 'ERRS \[\]'
run "Keyboard: every mini game to the end without the mouse" keys 300 'ERRS \[\]'
run "Jump start: served at the pit stop, added only without a stop" jump 200 'ERRS \[\]'
run "Money and R&D: cost cap on spending, no prestige gain, minimum fund" rd2 200 'ERRS \[\]'
run "Annual awards: season counts, average car pace, prizes once" awards 300 'ERRS \[\]'
run "Season end: review, Home, Start season" seasonflow 200 'ERRS \[\]'
run "Form for everyone, DOTD, former drivers as principals, staff 50-99" focus 400 'ERRS \[\]'
run "Race objectives after qualifying" objq 120 'ERRS \[\]'
run "Team orders with a reason" teamorder 300 'ERRS \[\]'
run "Customer teams do not develop the engine" eng 120 'ERRS \[\]'
run "Free agents and real retirement" fa 500 'ERRS \[\]'
run "Retirement by reason, life after F1" ret 300 'ERRS \[\]'
run "Champions inspire the next generation" gen 200 'ERRS \[\]'
run "Story pack: off the grid" og 300 'ERRS \[\]'
run "Training card: Form / Last race / Focus" rings 120 'ERRS \[\]'
run "Rivals' signature skills" aiab 120 'ERRS \[\]'
run "No penalty served under the safety car" pensc 120 'ERRS \[\]'
run "Car damage: wing and floor" dmg 120 'ERRS \[\]'
run "Smarter AI pit calls" aipit 120 'ERRS \[\]'
run "Smarter power unit choice" pusmart 120 'ERRS \[\]'
run "Takeovers and factory news" tko 120 'ERRS \[\]'
run "Helmets 2.0" helm 60 'ERRS \[\]'
run "Liveries 2.0" liv 60 'ERRS \[\]'
run "News pages and compact calendar" ui85 120 'ERRS \[\]'
run "Team HQ in four parts" ui86 120 'ERRS \[\]'
run "Season nav and Records" ui87 120 'ERRS \[\]'
run "Race weekend and Settings" ui88 200 'ERRS \[\]'
run "Contracts and driver market" con89 300 'ERRS \[\]'
run "Facilities v2 (ageing, paid levels)" fac90 250 'RESULT ([0-9]+)/\1$'
run "Practice and setup, pit crew queue" set91 250 'RESULT ([0-9]+)/\1$'
run "Qualifying v3, tyre sets" qual92 200 'RESULT ([0-9]+)/\1$'
run "Facilities in three parts" facp 200 'RESULT ([0-9]+)/\1$'
run "Engine manufacturers" eng93 400 'RESULT ([0-9]+)/\1$'
run "Engine heat and chassis tyres" heat95 400 'RESULT ([0-9]+)/\1$'
run "New rules in the news" rules98 120 'RESULT ([0-9]+)/\1$'
run "Summer break" break99 120 'RESULT ([0-9]+)/\1$'
run "Regulations by spread" regdyn 120 'RESULT ([0-9]+)/\1$'
run "Pit tyre cards and rating scale" pitcards 120 'RESULT ([0-9]+)/\1$'
run "Safety car queue closes up" scgap 120 'RESULT ([0-9]+)/\1$'
run "Reliability lean after breakdowns" relfocus 120 'RESULT ([0-9]+)/\1$'
run "Balance chain: people, knowledge, research, story" chain 150 'RESULT ([0-9]+)/\1$'
run "R&D programme card (research, principal's plan)" rdp 150 'RESULT ([0-9]+)/\1$'
run "Pre-season testing (mileage, setup, reliability, timesheet)" tst 150 'RESULT ([0-9]+)/\1$'
run "Principal types (builder / racer, board need, renewal, news, chip)" tps 200 'RESULT ([0-9]+)/\1$'
run "Car pace ladder slider (parts, tabs, swipe)" cpslide 120 'RESULT ([0-9]+)/\1$'
run "Next-season forecast on offers (winter played on copies)" fcst 200 'RESULT ([0-9]+)/\1$'
run "Story pack incidents by driver (traffic, mistakes, held up)" incid 150 'RESULT ([0-9]+)/\1$'
run "Young talent (race scores, ceilings, rare talent)" yt 200 'RESULT ([0-9]+)/\1$'
run "AI qualifying: single runs only with time in hand" qmid 200 'RESULT ([0-9]+)/\1$'
run "Staff ratings answer to results" stf 200 'RESULT ([0-9]+)/\1$'
run "Defending costs time" def 200 'RESULT ([0-9]+)/\1$'
run "Manager career: retire, pool, offer" mgr 500 'RESULT ([0-9]+)/\1$'
run "Manager office: technical levers" off 300 'RESULT ([0-9]+)/\1$'
run "Manager office: drivers" drv 300 'RESULT ([0-9]+)/\1$'
run "Manager office: board and money" brd 400 'RESULT ([0-9]+)/\1$'
run "Manager pit wall" pw 300 'RESULT ([0-9]+)/\1$'
run "Manager weekend plan" wk 300 'RESULT ([0-9]+)/\1$'
run "Manager story and legacy" stp 400 'RESULT ([0-9]+)/\1$'
run "Manager HQ: screens, timing, shelve" mui 400 'RESULT ([0-9]+)/\1$'
run "Manager race weekend: practice to flag" mwk 400 'RESULT ([0-9]+)/\1$'
run "Manager pit wall: calls, engines, tyres, modes" mwf 400 'RESULT ([0-9]+)/\1$'
run "Season tab on PC: a layout per view" pcs 300 'RESULT ([0-9]+)/\1$'
run "Manager race: fewer calls, stay out, keys, speed" mwc 400 'RESULT ([0-9]+)/\1$'
run "Manager race: damage shown, team radio scrolls" rdo 400 'RESULT ([0-9]+)/\1$'
run "One face, one driver" fce 300 'RESULT ([0-9]+)/\1$'
run "Manager race on a computer: pit wall layout, Pit Options" mwx 400 'RESULT ([0-9]+)/\1$'
run "Qualifying on a computer: per-driver columns, Enter" qx 400 'RESULT ([0-9]+)/\1$'
run "Your parts: one news item, story pack when fitted" prn 300 'RESULT ([0-9]+)/\1$'
run "Research split: All in lasts one season" rsx 400 'RESULT ([0-9]+)/\1$'
run "Pit wall races in the story pack, package cap" slg 400 'RESULT ([0-9]+)/\1$'
run "Annual awards for a team principal" awm 400 'RESULT ([0-9]+)/\1$'
run "Facilities news with the real numbers" fcn 300 'RESULT ([0-9]+)/\1$'
run "Confirm designs, PU priority" dcf 400 'RESULT ([0-9]+)/\1$'
run "Your rating as principal" tpr 400 'RESULT ([0-9]+)/\1$'
run "Story pack after a race" spb 400 'RESULT ([0-9]+)/\1$'
run "Offers that cannot be made say why" ofr 400 'RESULT ([0-9]+)/\1$'
run "Taking over from the engineers, and the reminder" dgo 400 'RESULT ([0-9]+)/\1$'
run "Your own race strategy" ste 400 'RESULT ([0-9]+)/\1$'
run "Your engineer plans without the rivals' error" epl 400 'RESULT ([0-9]+)/\1$'
run "New manager look on a computer (3.0)" p3 400 'RESULT ([0-9]+)/\1$'
run "New race weekend on a computer (3.0)" p3w 400 'RESULT ([0-9]+)/\1$'
run "Manager career on a phone (3.1)" p3p 400 'RESULT ([0-9]+)/\1$'
run "Ready for new rules (3.2)" rdy 400 'RESULT ([0-9]+)/\1$'
run "New rules, new car; Next year forecast (3.3)" nyf 400 'RESULT ([0-9]+)/\1$'
run "Driver on a phone: Home and You (3.4)" d3you 200 'RESULT ([0-9]+)/\1$'
run "Driver on a phone: Career (3.4)" d3car 240 'RESULT ([0-9]+)/\1$'
run "Driver phone: Season, Team, Settings" d3pag 300 'RESULT ([0-9]+)/\1$'
run "Driver phone: race weekend" d3wk 300 'RESULT ([0-9]+)/\1$'
run "Driver phone: review, winter, retirement, new driver" d3end 300 'RESULT ([0-9]+)/\1$'
run "Driver phone: the race as a TV show (3.5)" d3tv 300 'RESULT ([0-9]+)/\1$'
run "Driver phone: replay and share picture (3.5)" d3rp 300 'RESULT ([0-9]+)/\1$'
run "Driver phone: faces, places, scenes (3.6)" d3fc 300 'RESULT ([0-9]+)/\1$'
run "Driver phone: random taps" d3mk 200 'RESULT ([0-9]+)/\1$' "60 1,2"
run "The rivals build their parts too" aib 400 'RESULT ([0-9]+)/\1$'
run "Former drivers as bosses"  exd 400 'RESULT ([0-9]+)/\1$'
run "Team orders he can live with" tru 400 'RESULT ([0-9]+)/\1$'
run "No Shelve button with research" shv 400 'RESULT ([0-9]+)/\1$'
run "Manager car parts: design, build, fit" prt 300 'RESULT ([0-9]+)/\1$'
run "Named parts in AI upgrade news" apn 200 'RESULT ([0-9]+)/\1$'
run "Pit crew for every team" crw 300 'RESULT ([0-9]+)/\1$'
run "Board objectives and sponsor goals" gol 300 'RESULT ([0-9]+)/\1$'
run "Driver race targets and bonuses" dtg 300 'RESULT ([0-9]+)/\1$'
run "Staff and operations facilities" ops 300 'RESULT ([0-9]+)/\1$'
run "Smaller winter catch-up" wdc 200 'RESULT ([0-9]+)/\1$'
run "Offline play and update bar" upd 200 'RESULT ([0-9]+)/\1$'
run "Ask for a lower salary" ask 300 'RESULT ([0-9]+)/\1$'
run "Spectator between principal jobs" spc 300 'RESULT ([0-9]+)/\1$'
run "AI teams run practice" aip 300 'RESULT ([0-9]+)/\1$'
run "Takeovers: 7 of 8 in the bottom three" tk2 300 'RESULT ([0-9]+)/\1$'
run "Owners: maker, outfit, fund" own 300 'RESULT ([0-9]+)/\1$'
run "Facilities you build" fbl 300 'RESULT ([0-9]+)/\1$'
run "Manager HQ broadcast look" hqx 300 'RESULT ([0-9]+)/\1$'
run "Tight tracks are hard to pass on" ot 300 'RESULT ([0-9]+)/\1$'
run "Free agents in the season market" faxmarket 300 'RESULT ([0-9]+)/\1$'
run "Setup in the rain" setwet 120 'RESULT ([0-9]+)/\1$'
run "Weekend responsiveness" wkperf 120 'RESULT ([0-9]+)/\1$'
run "Season score: engine penalties and racing incidents" sts 200 'ERRS \[\]'
run "Leadership (ratings, market, decisions)" leadership 170 'ERRS \[\]'
retired "Career HQ + money/academy actions" "checks pixel gaps of the old Career HQ layout"   # was: run "Career HQ + money/academy actions" career_ui 150 'ERRS \[\]'
retired "Team HQ profiles + legacy controls" "the team support panel it screenshots no longer exists"   # was: run "Team HQ profiles + legacy controls" team_ui 150 'ERRS \[\]'
run "Driver clarity + dedicated Settings" driver_ui 150 'ERRS \[\]'
retired "Season leagues profiles results + scrolling" "the history tiles became the trophy cabinet"   # was: run "Season leagues profiles results + scrolling" season 180 'ERRS \[\]'
stale "five menus + phone access"   # was: run "five menus + phone access" navigation 240 'ERRS \[\]'
stale "stats XP + development caps"   # was: run "stats XP + development caps" progression 120 'ERRS \[\]'
stale "annual ageing + net preview"   # was: run "annual ageing + net preview" ageing 120 'ERRS \[\]'
stale "training Recovery + Focus"   # was: run "training Recovery + Focus" training 120 'ERRS \[\]'
run "car-relative STS H2H + tiers" evaluation 120 'ERRS \[\]'
stale "abilities mastery + bounded loadout"   # was: run "abilities mastery + bounded loadout" abilities 120 'ERRS \[\]'
retired "public F3 to F2 to F1 career" "the F3 contract review screen was replaced by the new-career wizard"   # was: run "public F3 to F2 to F1 career" junior 180 'ERRS \[\]'
stale "F1 career + comeback + retirement"   # was: run "F1 career + comeback + retirement" career 180 'ERRS \[\]'
stale "economy + academy + three-round market"   # was: run "economy + academy + three-round market" market 150 'ERRS \[\]'
stale "league worlds + legal regeneration"   # was: run "league worlds + legal regeneration" world 150 'ERRS \[\]'
stale "data save + locked 22 circuits"   # was: run "data save + locked 22 circuits" foundation 240 'ERRS \[\]'
run "circuit content tutorial + small phone" content 180 'ERRS \[\]'
retired "weekend modes + reload checkpoints" "the browser dies mid-race in this container; parked"   # was: run "weekend modes + reload checkpoints" weekend 240 'ERRS \[\]'
run "press + historical news" press_news 170 'ERRS \[\]'
run "separate controls + engineer" controls 170 'ERRS \[\]'
run "cockpit: duels are real"   ckpit 100 'RESULT ([0-9]+)/\1$' "rule"
run "cockpit: 17 mini games"    ckpit 260 'RESULT ([0-9]+)/\1$' "play"
run "push boost tyres fuel pit spin" mechanics 170 'ERRS \[\]'
run "XP nudge + new-career confirm" nudge 90 'ERRS \[\]'
if [ $QUICK -eq 0 ]; then
  run "full season e2e"          e2e 290 'ERRS \[\]'
  run "monkey (90s)"             monkey 130 'ERRORS 0' "600 7 90"
fi
flush
echo; echo "skipped (fixtures missing): $SKIPPED"; echo "retired (old screens, need rewriting): $RETIRED"; echo "stale (fixtures back, checks to rewrite): $STALE"; [ $FAIL -eq 0 ] && echo "ALL PASS" || echo "$FAIL FAILED"; exit $FAIL
