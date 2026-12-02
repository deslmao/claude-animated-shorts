#!/bin/bash
# 15-frame EEVEE contact sheet (1 hero keyframe per shot) -> ep08-staging-sheet.jpg.   usage: contact.sh [samples=32] [shots...]  (each environment group renders in its own process)
cd "$(dirname "$0")"; S=${1:-samples=32}; shift; mkdir -p out
GROUPS_=${@:-"1,2" "3" "4" "5" "6,7,8,9,10" "11,12,13,14,15"}
for g in $GROUPS_; do blender -b --python ep08.py -- --hero --shots $g $S --out out 2>&1 | grep -E "Traceback|Error:|File \"|RENDERED"; done
python3 sheet.py out
