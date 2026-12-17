#!/bin/bash
# usage (inside the film's audio folder): bash mix.sh <video_without_sound.mp4> <out.mp4>
# voice + music (ducked under the voice) + sfx -> loudness ~ -14.5 LUFS, true peak < -1.5 dBFS -> muxed onto the picture.
set -e
V="$1"; OUT="$2"; TOT=$(python3 -c "import json;print(json.load(open('timeline.json'))['total'])")
ffmpeg -v error -y -i voice.wav -i music.wav -i sfx.wav -filter_complex \
 "[0]aresample=44100,asplit=2[v][vk];[1]volume=0.32[m];[m][vk]sidechaincompress=threshold=0.04:ratio=6:attack=20:release=300[md];[2]volume=0.5[s];[v][md][s]amix=inputs=3:normalize=0:duration=longest,loudnorm=I=-14:TP=-1.5:LRA=9[o]" \
 -map "[o]" -ar 48000 -t "$TOT" mix.wav
ffmpeg -v error -y -i mix.wav -af "volume=3.6dB,alimiter=limit=0.78:level=disabled" -ar 48000 mix2.wav
ffmpeg -v info -i mix2.wav -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+I:|^\s+Peak:" | tail -2
ffmpeg -v error -y -i "$V" -i mix2.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -shortest "$OUT"
echo "muxed -> $OUT (target: I between -15.5 and -13.5 LUFS, Peak <= -1.0 dBFS; if I is off, change volume=3.6dB above)"
