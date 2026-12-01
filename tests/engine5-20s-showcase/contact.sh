#!/bin/bash
# 10-frame contact sheet: one key frame per shot (~1 min).  usage: contact.sh [samples=4]
set -e; cd "$(dirname "$0")"; rm -rf out/cs; mkdir -p out/cs
FR="24,90,150,215,290,347,395,450,505,570"
blender -b --python showcase.py -- --still $FR --out out/cs "$@" 2>&1 | grep -E "Traceback|Error:|^Time:" | head -3
cd out/cs; ffmpeg -loglevel error -y $(for f in ${FR//,/ }; do printf -- "-i still_%03d.png " $f; done) -filter_complex "hstack=5[a]" /dev/null 2>/dev/null || true
ffmpeg -loglevel error -y $(for f in 24 90 150 215 290; do printf -- "-i still_%03d.png " $f; done) -filter_complex hstack=5 row1.png
ffmpeg -loglevel error -y $(for f in 347 395 450 505 570; do printf -- "-i still_%03d.png " $f; done) -filter_complex hstack=5 row2.png
ffmpeg -loglevel error -y -i row1.png -i row2.png -filter_complex vstack=2 sheet.png; echo "wrote out/cs/sheet.png"
