#!/bin/bash
# Engine 5.0 20 s showcase: render 600 frames (480x854, 30 fps) and mux the stand-in SFX + VO track.  usage: run.sh [samples=6] [--frames a-b]
set -e; cd "$(dirname "$0")"; mkdir -p out/frames
[ -f assets/showcase.wav ] || python3 make_audio.py
blender -b --python showcase.py -- --out out/frames "$@" 2>&1 | grep -E "Traceback|Error:|Saved" | tail -3
ffmpeg -loglevel error -y -framerate 30 -i out/frames/f_%04d.png -i assets/showcase.wav -map 0:v -map 1:a -shortest -c:v libx264 -pix_fmt yuv420p -crf 16 -c:a aac out/engine5-20s-showcase.mp4
echo "wrote out/engine5-20s-showcase.mp4"
