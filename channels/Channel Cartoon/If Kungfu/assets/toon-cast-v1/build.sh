#!/bin/sh
set -eu
cd "$(dirname "$0")"
export THREE_DIR="${THREE_DIR:-$HOME/youtube-studio/ThreeJS/node_modules/three}"
python3 src/make.py
python3 src/gallery.py
cp "$THREE_DIR/LICENSE" THREE-LICENSE.txt
for c in Kian Nari Amara Orin;do
 node src/check.mjs "$c" > "$c/check.jsonl"
 if [ ! -e "$c/model.glb" ];then node src/export.mjs "$c";fi
done
