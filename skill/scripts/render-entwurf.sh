#!/bin/bash
# Schneller Entwurf eines 3D-Projekts: halbe 3D-Auflösung, keine Unschärfe, kein Leuchten, 15 Bilder/s. Schrift bleibt scharf.
# Nur zum Anschauen, nie hochladen. Das Projekt selbst bleibt unverändert, gerendert wird eine Kopie.
# Aufruf im Videoordner: bash ../../skill/scripts/render-entwurf.sh <ausgabe-entwurf.mp4> [tonmischung.m4a]
set -e; AUS=$(realpath -m "$1"); TON=$2; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
cp -r projekt "$T/p"; J="$T/p/drei.mjs"
ersetze() { grep -qE "$2" "$1" || { echo "FEHLER: »$2« fehlt in $1, Entwurf wäre nicht schneller"; exit 1; }; sed -i -E "s/$2/$3/g" "$1"; }
ersetze "$J" 'setPixelRatio\(1\)' 'setPixelRatio(0.5)'
ersetze "$J" 'antialias: true' 'antialias: false'
ersetze "$J" 'mapSize\.set\(2048, 2048\)' 'mapSize.set(1024, 1024)'
ersetze "$J" '^  comp\.addPass\((bokeh|new UnrealBloomPass.*)\);$' ''
ersetze "$T/p/index.html" '#drei\{position:absolute;inset:0' '#drei{position:absolute;inset:0;width:1080px;height:1920px'
export HYPERFRAMES_RENDER_DETACHED=1
npx --yes hyperframes@0.8.223 render "$T/p" --workers "${WORKER:-3}" --fps 15 --quality draft --output "$T/e.mp4"
if [ -n "$TON" ]; then ffmpeg -v error -y -i "$T/e.mp4" -i "$TON" -map 0:v -map 1:a -c copy "$AUS"; else mv "$T/e.mp4" "$AUS"; fi
echo "ENTWURF fertig: $AUS"
