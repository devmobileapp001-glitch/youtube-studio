#!/bin/bash
set -eo pipefail
cd "$(dirname "$0")"
clang++ -std=c++17 -O3 -ffast-math render-hd.cpp -o /tmp/pine-hd
/tmp/pine-hd 3840 1 192 2 | ffmpeg -nostdin -v error -y -f rawvideo -pixel_format rgb24 -video_size 3840x2160 -framerate 24 -i - -i Pine-Crossing.mp4 -filter_complex "[0:v]format=gbrp,split=2[base][h];[h]scale=960:540,lutrgb=r='max(0,val-140)*2':g='max(0,val-135)*1.6':b='max(0,val-130)',gblur=sigma=9.75,scale=3840:2160[light];[base][light]blend=all_mode=screen:all_opacity=0.38,format=yuv444p,vignette=angle=PI/6,format=yuv420p[v]" -filter_complex_threads 3 -map '[v]' -map 1:a -c:a copy -c:v libx264 -crf 14 -preset veryfast -threads 4 -movflags faststart Pine-Crossing-4K.mp4
