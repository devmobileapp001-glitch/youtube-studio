#!/bin/sh
set -eu
cd "$(dirname "$0")"
ffmpeg -loglevel error -y -framerate 30 -i /tmp/kftoon4/f%d.jpg -frames:v 180 -c:v libx264 -crf 14 -pix_fmt yuv420p -movflags faststart drift.mp4
ffmpeg -loglevel error -y -i drift.mp4 -vf "select='eq(n,0)+eq(n,7)+eq(n,26)+eq(n,48)+eq(n,66)+eq(n,115)',crop=784:720:248:0,scale=496:456,tile=3x2:padding=3:color=0x292737" -frames:v 1 -q:v 2 views.jpg
cp /tmp/kftoon4/f0.jpg portrait.jpg
