#!/bin/zsh
# Tạo khung video. Dùng: <SK>/init.sh <thư mục video, vd channels/tuesday-glitch/videos/what-if-x>
set -e; V=$1; SK=${0:a:h}/..
mkdir -p $V/film/src $V/film/assets/{muse,gpt,vo-en-ai,music} $V/film/renders $V/thumbnails
cp -R $SK/mau/sfx $V/film/assets/; cp $SK/mau/grain.png $V/film/assets/; cp $SK/mau/hyperframes.json $SK/mau/package.json $V/film/
echo '{"id":"film","name":"film"}' > $V/film/meta.json
[ -f $V/film/src/beats.py ] || cp $SK/mau/beats-mau.py $V/film/src/beats.py
echo "Xong khung: $V. Viết film/src/beats.py theo mẫu."
