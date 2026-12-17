#!/bin/sh
set -eu
cd "$(dirname "$0")"
ffmpeg -y -v error -framerate 30 -i /tmp/cast-v1/f%d.jpg -frames:v 288 -pix_fmt yuv420p -c:v libx264 -crf 14 -movflags faststart cast.mp4
