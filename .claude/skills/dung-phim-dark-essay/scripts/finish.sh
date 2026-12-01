#!/bin/zsh
# Xuất phim + nén bản đăng (10 Mbps, −15 LUFS) + bản xem 720p (<30 MB) + kiểm tra; bản gốc vào Thùng rác.
# Dùng (trong film/): <SK>/finish.sh <slug>
set -e; S=$1; R=renders; mkdir -p $R
npx --yes hyperframes@0.8.210 render -o $R/$S-v1.mp4 > ../render.log 2>&1
ffmpeg -v error -y -i $R/$S-v1.mp4 -c:v libx264 -crf 22 -maxrate 10M -bufsize 20M -preset medium -pix_fmt yuv420p -movflags +faststart -af loudnorm=I=-15:TP=-1.5:LRA=11 -c:a aac -b:a 192k -ar 48000 $R/$S-upload.mp4
ffmpeg -v error -y -i $R/$S-upload.mp4 -vf scale=-2:540 -c:v libx264 -crf 30 -preset veryfast -c:a aac -b:a 96k $R/$S-preview.mp4
echo "DUR $(ffprobe -v error -show_entries format=duration -of csv=p=0 $R/$S-upload.mp4)"
ffmpeg -v info -i $R/$S-upload.mp4 -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1
ffmpeg -v info -i $R/$S-upload.mp4 -vf blackdetect=d=0.5:pix_th=0.05 -an -f null - 2>&1 | grep -o "black_start:[0-9.]* black_end:[0-9.]*" || true
mv $R/$S-v1.mp4 ~/.Trash/
ls -la $R
