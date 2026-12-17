#!/bin/sh
set -eu
cd "$(dirname "$0")"
dir=/tmp/cast-v1
for c in Kian Nari Amara Orin;do
 for i in 0 1 2 3 4; do echo "file $c$i.jpg";done > "$dir/list"
 ffmpeg -y -loglevel error -f concat -i "$dir/list" -vf 'crop=1080:1080,scale=540:540,tile=5x1:padding=4:color=0x242537' -frames:v 1 -q:v 2 "$c/turn.jpg"
 cp "$dir/${c}1.jpg" "$c/portrait.jpg"
done
for c in Kian Nari Amara Orin;do echo "file ${c}1.jpg";done > "$dir/list"
ffmpeg -y -loglevel error -f concat -i "$dir/list" -vf 'crop=910:1080,scale=600:712,tile=4x1:padding=5:color=0x242537' -frames:v 1 -q:v 2 faces.jpg
for c in Kian Nari Amara Orin;do echo "file ${c}3.jpg";done > "$dir/list"
ffmpeg -y -loglevel error -f concat -i "$dir/list" -vf 'crop=600:1080,scale=480:864,tile=4x1:padding=5:color=0x242537' -frames:v 1 -q:v 2 cast.jpg
