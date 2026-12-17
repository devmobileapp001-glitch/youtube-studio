#!/bin/sh
set -eu
cd "$(dirname "$0")"
ffmpeg -v error -y -framerate 30 -i /tmp/kftoon3/f%d.jpg -frames:v 300 -pix_fmt yuv420p -c:v libx264 -crf 14 -movflags faststart motion.mp4
ffmpeg -v error -y -i motion.mp4 -vf "select='eq(n,0)+eq(n,10)+eq(n,75)+eq(n,159)+eq(n,165)+eq(n,230)',scale=540:304,tile=3x2:padding=2:color=0x292737" -frames:v 1 -q:v 2 poses.jpg
