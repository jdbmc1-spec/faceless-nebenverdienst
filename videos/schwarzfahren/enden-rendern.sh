#!/bin/bash
# Rendert nur die neuen Schlüsse (ab dem ersten abweichenden Bild) und hängt sie an schwarzfahren-stumm.mp4.
cd "$(dirname "$0")" || exit 1
for paar in 1:28 3:28 2:23; do
  n=${paar%:*}; sz=${paar#*:}; d=ende$n; rm -f $d/FERTIG $d/FEHLER
  # erstes ganze Bild der ersten neuen Szene (Startzeit steht in index.html)
  bild=$(node -e 'const h=require("fs").readFileSync(process.argv[1],"utf8");const sz=JSON.parse(h.match(/__timelines\.main, (\[.*?\]), [\d.]+, \{/)[1]);console.log(Math.ceil(sz[process.argv[2]].start*30-1e-6))' $d/projekt/index.html $sz)
  ab=$(node -p "($bild/30).toFixed(6)")
  (cd $d/projekt && npx --yes hyperframes@0.8.223 render . --workers 3 --start "$ab" -o ../schluss-roh.mp4) > $d/render.log 2>&1 &&
  ffmpeg -y -loglevel error -i schwarzfahren-stumm.mp4 -i $d/schluss-roh.mp4 -filter_complex "[0:v]trim=end_frame=$bild,setpts=PTS-STARTPTS,format=yuv420p[a];[1:v]setpts=PTS-STARTPTS,format=yuv420p[b];[a][b]concat=n=2:v=1[v]" -map '[v]' -an -c:v libx264 -crf 20 -preset medium -r 30 $d/schwarzfahren-ende$n-stumm.mp4 >> $d/render.log 2>&1 &&
  touch $d/FERTIG || touch $d/FEHLER
done
