#!/bin/sh
set -eu
cd "$(dirname "$0")"
ffmpeg -loglevel error -y -framerate 30 -i /tmp/yun-v1/f%d.jpg -frames:v 180 -c:v libx264 -pix_fmt yuv420p -crf 14 -movflags faststart master-yun.mp4
ffmpeg -loglevel error -y -i /tmp/yun-v1/q%d.jpg -vf 'crop=ih:ih,scale=540:540,tile=4x2:padding=3:color=0x174446' -frames:v 1 -q:v 2 angles.jpg
cp /tmp/yun-v1/q1.jpg portrait.jpg
cp /tmp/yun-v1/q3.jpg full.jpg
ffmpeg -loglevel error -y -i portrait.jpg -i full.jpg -filter_complex '[0:v]crop=1280:1080[l];[1:v]crop=780:1080[r];[l][r]hstack,scale=1236:648' -frames:v 1 -q:v 2 cover.jpg
