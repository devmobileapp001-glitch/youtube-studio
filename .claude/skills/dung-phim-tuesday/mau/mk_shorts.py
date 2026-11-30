#!/usr/bin/env python3
"""Cắt Shorts dọc 1080x1920 từ phim 16:9 (nền mờ + khung giữa + chữ League Gothic).
Dùng: python3 mk_shorts.py <video.mp4> <thư mục ra> "<tên>|<giây bắt đầu>|<giây kết thúc>|<dòng 1>|<dòng 2>" ...
Ví dụ: python3 mk_shorts.py film/renders/x-final.mp4 shorts "short-1-deal|0|30|WOULD YOU SELL 1 HOUR|OF SLEEP FOR $100?"
"""
import subprocess, sys, pathlib
from PIL import Image, ImageDraw, ImageFont
F = str(pathlib.Path(__file__).resolve().parent / "fonts" / "LeagueGothic.ttf")
src, out = sys.argv[1], pathlib.Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
def line(d, y, t, fill, size):
    f = ImageFont.truetype(F, size)
    while d.textlength(t, font=f) > 960: size -= 4; f = ImageFont.truetype(F, size)
    d.text((540, y), t, font=f, fill=fill, anchor="ma", stroke_width=9, stroke_fill="#0B0B1E")
for spec in sys.argv[3:]:
    name, a, b, l1, l2 = spec.split("|"); a, b = float(a), float(b)
    im = Image.new("RGBA", (1080, 1920), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    line(d, 320, l1, "white", 120); line(d, 440, l2, "#FFE04A", 120); line(d, 1530, "FULL STORY ON TUESDAY GLITCH", "#B9A6FF", 64)
    ov = out / f"{name}.png"; im.save(ov)
    vf = ("[0:v]split[a][b];[a]scale=-2:1920,crop=1080:1920,boxblur=30:2,eq=brightness=-0.15[bg];"
          "[b]scale=1080:-2[fg];[bg][fg]overlay=0:(H-h)/2[v];[v][1:v]overlay=0:0,format=yuv420p")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(a), "-to", str(b), "-i", src, "-i", str(ov), "-filter_complex", vf,
                    "-c:v", "libx264", "-crf", "19", "-preset", "medium", "-c:a", "aac", "-b:a", "160k",
                    "-af", f"afade=t=out:st={b-a-0.6}:d=0.6", "-movflags", "+faststart", str(out / f"{name}.mp4")], check=True)
    print("ok", name)
