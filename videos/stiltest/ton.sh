#!/bin/bash
# Stimme von Folge 23 (erste 5,7 s) plus Effekte genau auf dem Schauspiel. Aufruf im Ordner: bash ton.sh <ausgabe.m4a>
K=../../skill/sounds; in=(-i ../onlinefreundin/stimme/voice.mp3 -i $K/spannung.mp3); f="[0]atrim=0:5.7,volume=1[a0];[1]atrim=0:5.7,volume=0.10[a1];"; m="[a0][a1]"; n=2
while read -r s t v; do in+=(-i "$K/$s.mp3"); f+="[$n]volume=$v,atrim=0:1.6,adelay=$(printf %.0f "$(echo "$t*1000" | bc)"):all=1[a$n];"; m+="[a$n]"; n=$((n+1)); done <<'L'
whoosh 0.02 0.3
pop 0.28 0.8
boing 0.34 0.35
quietsch 0.78 0.22
pop 1.14 0.5
whoosh 1.28 0.35
glitzer 1.38 0.4
pop 1.92 0.45
pop 2.16 0.45
pop 2.40 0.45
ding 2.78 0.35
ding 3.02 0.35
kasse 3.30 0.5
handy 4.10 0.5
whoosh 4.56 0.45
boing 5.14 0.35
L
ffmpeg -v error -y "${in[@]}" -filter_complex "$f${m}amix=inputs=$n:normalize=0:duration=longest,atrim=0:5.7,alimiter=limit=0.89:level=0,afade=t=out:st=5.6:d=0.1[o]" -map "[o]" -ar 48000 -c:a aac -b:a 192k "$1"
