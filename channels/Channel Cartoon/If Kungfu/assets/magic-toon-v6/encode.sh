#!/bin/sh
set -eu
cd "$(dirname "$0")"
ffmpeg -loglevel error -y -framerate 30 -i /tmp/kftoon6/f%d.jpg -frames:v 180 -c:v libx264 -crf 14 -pix_fmt yuv420p -movflags faststart drift-plus.mp4
ffmpeg -loglevel error -y -i drift-plus.mp4 -vf "select='eq(n,0)+eq(n,7)+eq(n,15)+eq(n,26)+eq(n,51)+eq(n,76)',crop=784:720:248:0,scale=496:456,tile=3x2:padding=3:color=0x292737" -frames:v 1 -q:v 2 views.jpg
cp /tmp/kftoon6/f0.jpg portrait.jpg
ffmpeg -loglevel error -y -i ../magic-toon-v5/drift-plus.mp4 -i drift-plus.mp4 -filter_complex "[0:v]select='eq(n,7)+eq(n,15)+eq(n,0)',crop=784:720:248:0,scale=480:440,tile=3x1:padding=3:color=0x292737[top];[1:v]select='eq(n,7)+eq(n,15)+eq(n,0)',crop=784:720:248:0,scale=480:440,tile=3x1:padding=3:color=0x292737[bottom];[top][bottom]vstack" -frames:v 1 -q:v 2 compare.jpg
