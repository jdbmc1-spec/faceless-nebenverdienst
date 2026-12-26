#!/bin/bash
# Rendert ein Projekt in Teilen von 6 s, damit ein Neustart höchstens einen Teil kostet. Erneut starten = fertige Teile bleiben.
# Aufruf im Videoordner: bash ../../skill/scripts/render-teile.sh <dauer in s> <ausgabe-roh.mp4> <tonmischung.m4a>
# Nach Änderungen am Projekt den Ordner teile-roh/ löschen, sonst werden alte Teile benutzt.
set -e; D=$1; AUS=$2; TON=$3; mkdir -p teile-roh; : > teile-roh/liste.txt
export HYPERFRAMES_RENDER_DETACHED=1; i=0
while [ "$(echo "$i * 6 < $D" | bc)" = 1 ]; do
  t=$(printf 'teil-%02d.mp4' $i); a=$((i * 6)); b=$(((i + 1) * 6)); ende="--end $b"; [ "$(echo "$b >= $D" | bc)" = 1 ] && ende=""
  if [ ! -s "teile-roh/$t" ]; then (cd projekt && npx --yes hyperframes@0.8.223 render . --workers 3 --start $a $ende --output "../teile-roh/neu-$t"); mv "teile-roh/neu-$t" "teile-roh/$t"; fi
  printf "file '%s'\nduration 6\n" "$t" >> teile-roh/liste.txt; # feste Länge, sonst verschiebt eine längere Tonspur der Teile das Bild
  i=$((i + 1)); echo "TEIL $i fertig $(date -u +%T)"
done
ffmpeg -v error -y -f concat -safe 0 -i teile-roh/liste.txt -i "$TON" -map 0:v -map 1:a -c copy "$AUS"
