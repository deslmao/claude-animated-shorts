#!/bin/bash
# Engine 5.0 look-dev: render the 5 s test (480x854, 30 fps) and mux the VO. usage: tests/engine5-lookdev/run.sh [samples=16] [key=val ...]
set -e; cd "$(dirname "$0")"; mkdir -p out/frames
blender -b --python lookdev.py -- --out out/frames "$@" 2>&1 | grep -E "Traceback|Error:|Saved" | tail -3
ffmpeg -loglevel error -y -framerate 30 -i out/frames/f_%04d.png -i assets/vo.wav -filter_complex "[1:a]adelay=100|100,apad[a]" -map 0:v -map "[a]" -shortest -c:v libx264 -pix_fmt yuv420p -crf 16 -c:a aac out/engine5-lookdev.mp4
echo "wrote out/engine5-lookdev.mp4"
