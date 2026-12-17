#!/bin/bash
# usage (in ~/cartoon-shorts): bash qa.sh <CompositionId> <frames> <final.mp4>
# 1) collision audit: stills every 15 frames, any "COLLIDE" line = a body passed through a prop by > 1 cm (must be 0)
# 2) black / frozen frames in the final mp4 (must be 0)
# 3) loudness of the final mp4
ID="$1"; N="$2"; MP4="$3"; mkdir -p out/qa_$ID
F=$(seq -s, 0 15 $((N - 1))); F=${F%,}
node scripts/spk-stills.mjs out/qa_$ID/a_ "$F" 0.25 "$ID" 2>&1 | grep -E "COLLIDE|Error" | sort | uniq > out/qa_$ID/collide.txt
echo "collisions: $(wc -l < out/qa_$ID/collide.txt) (see out/qa_$ID/collide.txt)"
echo "black/frozen: $(ffmpeg -v info -i "$MP4" -vf "blackdetect=d=0.1:pix_th=0.05,freezedetect=n=0.001:d=0.4" -an -f null - 2>&1 | grep -cE "black_start|freeze_start")"
ffmpeg -v info -i "$MP4" -af ebur128=peak=true -vn -f null - 2>&1 | grep -E "^\s+I:|^\s+Peak:" | tail -2
