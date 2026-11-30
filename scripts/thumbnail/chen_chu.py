"""Chèn chữ thumbnail theo phong cách kênh (Arial Rounded Bold, trắng viền đen, bóng đổ) và xuất 1280x720 JPG.
Dùng: python3 scripts/thumbnail/chen_chu.py <ảnh vào> <ảnh ra> "<dòng 1>" ["<dòng 2 màu cam>"] [cỡ chữ]"""
import sys
from PIL import Image, ImageDraw, ImageFont

FONT = "/System/Library/Fonts/Supplemental/Arial Rounded Bold.ttf"
src, dst, line1 = sys.argv[1], sys.argv[2], sys.argv[3]
line2 = sys.argv[4] if len(sys.argv) > 4 and sys.argv[4] else None
px = int(sys.argv[5]) if len(sys.argv) > 5 else 120

im = Image.open(src).convert("RGB").resize((1280, 720), Image.LANCZOS)
d = ImageDraw.Draw(im)
f = ImageFont.truetype(FONT, px)
for i, (text, color) in enumerate([(line1, "#FFFFFF"), (line2, "#FD8D1D")]):
    if not text: continue
    y = 26 + i * int(px * 1.1)
    d.text((646, y + 7), text, font=f, fill="black", anchor="ma")
    d.text((640, y), text, font=f, fill=color, anchor="ma", stroke_width=6, stroke_fill="black")
im.save(dst, quality=92)
print(dst)
