#!/bin/bash
# 15-frame EEVEE contact sheet: one key frame per shot.  usage: contact.sh [samples=4]
set -e; cd "$(dirname "$0")"; rm -rf out/cs; mkdir -p out/cs
FR="60,330,505,750,1000,1260,1340,1520,1650,1750,1990,2100,2230,2380,2500"
blender -b --python ep08.py -- --engine BLENDER_EEVEE_NEXT --still $FR --out out/cs "$@" 2>&1 | grep -E "Traceback|Error:|File \"|^Time:" | head -5
cd out/cs; i=0
for row in "60 330 505 750 1000" "1260 1340 1520 1650 1750" "1990 2100 2230 2380 2500"; do i=$((i+1)); ffmpeg -loglevel error -y $(for f in $row; do printf -- "-i still_%04d.png " $f; done) -filter_complex hstack=5 r$i.png; done
ffmpeg -loglevel error -y -i r1.png -i r2.png -i r3.png -filter_complex vstack=3 sheet.png; echo "wrote out/cs/sheet.png"
