#!/bin/bash
cd "$(dirname "$0")"
for game_art in src/assets/menu-garage-v1.webp src/assets/start-track-v4.webp src/assets/start-cockpit-v4.webp src/assets/start-rival-v4.webp src/assets/pit-floor-v1.webp src/assets/pit-car-v1.webp src/assets/pit-crew-v1.webp src/assets/drive-corner-v1.webp src/assets/drive-wet-v1.webp src/assets/drive-radar-v1.webp; do
  [ -s "$game_art" ] || { echo "Missing mini-game artwork: $game_art" >&2; exit 1; }
done
# artwork of the 3.0 screens: separate files, loaded only in a manager career on a computer
art3() { local out="art3-$1.js" sep=''; local nm=$1; shift
  { printf "P3ART('%s',{" "$nm"; for f in "$@"; do printf '%s%s:"' "$sep" "$(basename "$f" .webp)"; base64 < "$f" | tr -d '\n'; printf '"'; sep=','; done; printf '});\n'; } > "$out"; }
art3 core src/assets/v3/bg_*.webp src/assets/v3/icon_*.webp src/assets/v3/part_*.webp src/assets/v3/car_*.webp src/assets/v3/sponsor_*.webp
art3 people src/assets/v3/driver_*.webp src/assets/v3/staff_*.webp
art3 scene src/assets/v3/sc_*.webp   # only the driver's phone pages load it
artv() { cksum < "art3-$1.js" | cut -d' ' -f1; }
{
  cat src/head.html
  echo '<style>'; cat src/style.css
  printf '\n:root{--mx-start-backdrop:url(data:image/webp;base64,'
  base64 < src/assets/start-track-v4.webp | tr -d '\n'
  printf ');--mx-start-player-image:url(data:image/webp;base64,'
  base64 < src/assets/start-cockpit-v4.webp | tr -d '\n'
  printf ');--mx-start-rival-image:url(data:image/webp;base64,'
  base64 < src/assets/start-rival-v4.webp | tr -d '\n'
  printf ');--mx-pit-floor-image:url(data:image/webp;base64,'
  base64 < src/assets/pit-floor-v1.webp | tr -d '\n'
  printf ');--mx-pit-car-image:url(data:image/webp;base64,'
  base64 < src/assets/pit-car-v1.webp | tr -d '\n'
  printf ');--mx-pit-crew-image:url(data:image/webp;base64,'
  base64 < src/assets/pit-crew-v1.webp | tr -d '\n'
  printf ');--mx-drive-corner-image:url(data:image/webp;base64,'
  base64 < src/assets/drive-corner-v1.webp | tr -d '\n'
  printf ');--mx-drive-wet-image:url(data:image/webp;base64,'
  base64 < src/assets/drive-wet-v1.webp | tr -d '\n'
  printf ');--mx-drive-radar-image:url(data:image/webp;base64,'
  base64 < src/assets/drive-radar-v1.webp | tr -d '\n'
  printf ');--mm-garage-image:url(data:image/webp;base64,'
  base64 < src/assets/menu-garage-v1.webp | tr -d '\n'
  printf ');}\n'
  echo '</style>'
  echo '<div id="app"></div><div id="modal"></div>'
  for css in src/p3/*.css; do echo "<script type=\"text/plain\" id=\"p3css-$(basename "$css" .css)\">"; cat "$css"; echo '</script>'; done
  echo '<script type="text/plain" id="p3campus">'; cat src/p3/campus.svg; echo '</script>'
  echo "<script id=\"p3artv\">var P3ART_V={core:$(artv core),people:$(artv people),scene:$(artv scene)};</script>"
  # pictures of the driver's mini games (ckp223.js)
  printf '<script id="ckart">var CKART={'; sep=''; for f in src/assets/ck/*.webp; do printf '%s%s:"data:image/webp;base64,' "$sep" "$(basename "$f" .webp)"; base64 < "$f" | tr -d '\n'; printf '"'; sep=','; done; printf '};</script>\n'
  echo '<script>'; cat src/data.js src/foundation15.js src/progression16.js src/ageing17.js src/training18.js src/evaluation19.js src/abilities20.js src/world21.js src/sim.js src/career.js src/engine2.js src/quali2.js src/dev2.js src/story.js src/ui1.js src/store60.js src/ui4.js src/minigames.js src/ui5.js src/ui6.js src/ui3.js src/mg3.js src/cardata.js src/pit6.js src/calib.js src/radio6.js src/mgr7.js src/news7.js src/drv10.js src/con12.js src/mkt12.js src/fin12.js src/obj12.js src/rep12.js src/spon12.js src/tm12.js src/sit12.js src/fac12.js src/fnl13.js src/th13.js src/ver13.js src/team11.js src/start9.js src/flags.js src/home8.js src/onb14.js src/hub14.js src/hub16.js src/strat14.js src/con14.js src/snd14.js src/jr14.js src/market22.js src/career23.js src/junior24.js src/content25.js src/season26.js src/driver27.js src/team28.js src/career29.js src/sync30.js src/patch31.js src/home32.js src/season33.js src/driver34.js src/team35.js src/career36.js src/quali37.js src/strat38.js src/race39.js src/result40.js src/mini41.js src/paddock42.js src/create43.js src/menu44.js src/export45.js src/garage46.js src/arch47.js src/lead48.js src/wkhold49.js src/pu50.js src/track51.js src/stew52.js src/clinch53.js src/radio54.js src/spx55.js src/atr56.js src/trackflag57.js src/sp58.js src/trk59.js src/savefile61.js src/names62.js src/car63.js src/fin64.js src/pres65.js src/kb66.js src/rd67.js src/awards68.js src/focus69.js src/spreview70.js src/to71.js src/eng72.js src/fa74.js src/ret75.js src/gen76.js src/offgrid77.js src/aiab78.js src/dmg79.js src/aipit80.js src/pu81.js src/fac90.js src/tko82.js src/helm83.js src/liv84.js src/ui85.js src/ui86.js src/ui87.js src/ui88.js src/con89.js src/qual92.js src/eng93.js src/heat95.js src/lore96.js src/logo97.js src/set91.js src/rules98.js src/break99.js src/regdyn100.js src/relfocus102.js src/fax103.js src/chain104.js src/people105.js src/research106.js src/story107.js src/tpd108.js src/rdp109.js src/tst110.js src/tps111.js src/fcst112.js src/yt113.js src/stf114.js src/def115.js src/mgr116.js src/off117.js src/drv118.js src/brd119.js src/pw120.js src/wk121.js src/st122.js src/ui123.js src/mhq124.js src/mwk125.js src/mwr126.js src/mwp127.js src/mwv128.js src/prt129.js src/prv130.js src/apn131.js src/crw132.js src/gol133.js src/fbl134.js src/hqx135.js src/stf136.js src/tab137.js src/dtg138.js src/ops139.js src/rdw140.js src/wdc141.js src/upd142.js src/ask143.js src/spc144.js src/spl145.js src/aip146.js src/tko147.js src/own148.js src/cpt151.js src/lin152.js src/opf153.js src/yt154.js src/nat155.js src/abl156.js src/sk157.js src/rel158.js src/her159.js src/hof160.js src/rtx161.js src/svw162.js src/whx163.js src/sct164.js src/spr165.js src/acd166.js src/mood167.js src/hh168.js src/ux169.js src/pc170.js src/pcx171.js src/mwf172.js src/pcs173.js src/mwc174.js src/mwx175.js src/qx176.js src/prn177.js src/rsx178.js src/slg179.js src/awm180.js src/fcn181.js src/dcf182.js src/tpr183.js src/you184.js src/spb185.js src/ofr186.js src/dgo187.js src/ste188.js src/aib189.js src/exd190.js src/tru191.js src/shv192.js src/era149.js src/rd150.js src/epl193.js src/p3a194.js src/p3b195.js src/p3c196.js src/p3d197.js src/p3t198.js src/p3s199.js src/p3y200.js src/p3k201.js src/p3r202.js src/p3e203.js src/p3m204.js src/p3p205.js src/p3q206.js src/p3u207.js src/p3v208.js src/p3w209.js src/rdy210.js src/rgw211.js src/nyf212.js src/d3h213.js src/d3y214.js src/d3c215.js src/d3s216.js src/d3t217.js src/d3w218.js src/d3e219.js src/tvs220.js src/tvr221.js src/scn222.js src/ckp223.js src/ckg224.js src/fce225.js src/spo226.js src/pg227.js src/thk228.js src/tdk229.js src/stp230.js src/slt231.js src/nwd232.js src/own233.js src/own235.js src/own234.js src/own236.js src/cln237.js src/krt238.js src/krt239.js src/own240.js src/own241.js; echo '</script>'
} > index.html
V=$(grep -o "ver: '[0-9.]*'" src/ver13.js | head -1 | grep -o "[0-9][0-9.]*"); printf '{"ver":"%s"}\n' "$V" > version.json
wc -c index.html
