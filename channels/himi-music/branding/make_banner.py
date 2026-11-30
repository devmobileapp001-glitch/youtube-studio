"""Ảnh bìa Himi Music 2560x1440. Vùng an toàn mọi thiết bị: 1546x423 ở giữa (x 507–2053, y 508–931)."""
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
W, H = 2560, 1440
bg = Image.open("src-sunrise.png").convert("RGB").resize((W, int(W * 720 / 1280)), Image.LANCZOS)
bg = bg.crop((0, (bg.height - H) // 2, W, (bg.height - H) // 2 + H)).filter(ImageFilter.GaussianBlur(18))
bg = ImageEnhance.Brightness(bg).enhance(0.5)
def panel(path, box, size):
    im = Image.open(path).convert("RGB").crop(box).resize(size, Image.LANCZOS)
    m = Image.new("L", size, 0); d = ImageDraw.Draw(m)
    d.rounded_rectangle((0, 0, size[0] - 1, size[1] - 1), radius=28, fill=255)
    return im, m
ph = 330; y0 = 555
girl, gm = panel("src-lk-street.png", (60, 0, 760, 720), (int(ph * 700 / 720), ph))
ghosts, cm = panel("src-ghosts.png", (300, 0, 1000, 720), (int(ph * 700 / 720), ph))
for im, m, x in [(girl, gm, 515), (ghosts, cm, 2045 - ghosts.width)]:
    sh = Image.new("RGBA", (W, H), (0, 0, 0, 0)); ImageDraw.Draw(sh).rounded_rectangle((x + 8, y0 + 14, x + im.width + 8, y0 + ph + 14), 28, fill=(0, 0, 0, 170))
    bg = Image.alpha_composite(bg.convert("RGBA"), sh.filter(ImageFilter.GaussianBlur(16))).convert("RGB")
    bg.paste(im, (x, y0), m)
d = ImageDraw.Draw(bg)
ft = ImageFont.truetype("/System/Library/Fonts/Supplemental/Georgia Bold Italic.ttf", 118)
fs = ImageFont.truetype("/System/Library/Fonts/Supplemental/Georgia Italic.ttf", 42)
cx = W // 2
d.text((cx + 5, 630 + 7), "Himi Music", font=ft, fill=(0, 0, 0), anchor="ma")
d.text((cx, 630), "Himi Music", font=ft, fill="#FFD27A", anchor="ma", stroke_width=3, stroke_fill="#3a1d08")
d.line((cx - 200, 783, cx + 200, 783), fill="#FFD27A", width=3)
d.text((cx, 805), "sad love songs, told in animation", font=fs, fill="#F4E7D4", anchor="ma")
bg.save("banner-2560x1440.jpg", quality=92)
bg.resize((1280, 720)).save("banner-preview.jpg", quality=85)
