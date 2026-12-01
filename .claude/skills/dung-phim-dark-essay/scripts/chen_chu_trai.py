"""Thumbnail Tuesday Glitch, chữ canh trái (để hình bên phải trống). Dùng: chen_chu_trai.py vào ra "DÒNG1|DÒNG2" "dòng vàng" ["cx,cy,r"] [y_bắt_đầu]"""
import sys, math
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
F = "/Users/user/youtube-studio/.claude/skills/dung-phim-tuesday/mau/fonts/LeagueGothic.ttf"
src, dst, l1, l2 = sys.argv[1:5]; mark = sys.argv[5] if len(sys.argv) > 5 else ""; y = int(sys.argv[6]) if len(sys.argv) > 6 else 40
im = Image.open(src).convert("RGB"); w, h = im.size; nh = int(w * 720 / 1280)
im = im.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh)).resize((1280, 720), Image.LANCZOS)
im = ImageEnhance.Brightness(ImageEnhance.Contrast(im).enhance(1.12)).enhance(1.15)
g = Image.new("L", (1280, 720), 0); gd = ImageDraw.Draw(g)
for x in range(700): gd.line([(x, 0), (x, 720)], fill=int(150 * (1 - x / 700)))
im = Image.composite(Image.new("RGB", im.size, "black"), im, g); d = ImageDraw.Draw(im)
def fit(t, s):
    f = ImageFont.truetype(F, s)
    while d.textlength(t, font=f) > 640: s -= 6; f = ImageFont.truetype(F, s)
    return f
for t, c, s in [(x, "#FFFFFF", 170) for x in l1.split("|")] + [(l2, "#FFE04A", 110)]:
    f = fit(t, s)
    for dx, cc in ((-6, "#00E5FF"), (6, "#FF2E88")): d.text((50 + dx, y), t, font=f, fill=cc)
    d.text((50, y), t, font=f, fill=c, stroke_width=7, stroke_fill="#05060A"); y += int(f.size * 0.95)
if mark:
    cx, cy, rr = map(int, mark.split(","))
    for k in range(9): d.ellipse([cx - rr - k, cy - rr - k, cx + rr + k, cy + rr + k], outline="#FF2A2A")
    ax, ay = cx - rr - 150, min(cy + rr + 80, 690); tx, ty = cx - int(rr * 0.75), cy + int(rr * 0.75)
    d.line([(ax, ay), (tx, ty)], fill="#FF2A2A", width=16); a = math.atan2(ty - ay, tx - ax)
    for s_ in (2.6, -2.6): d.line([(tx, ty), (tx + 55 * math.cos(a + s_), ty + 55 * math.sin(a + s_))], fill="#FF2A2A", width=16)
im.save(dst, quality=92); print(dst)
