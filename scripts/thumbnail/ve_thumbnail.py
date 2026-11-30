"""Vẽ thumbnail theo công thức của đối thủ (Monk Mode, Day One, Ifverse):
nền tối, 1 mặt nhân vật cận cảnh cảm xúc mạnh, mối đe dọa phát sáng 1 màu (cam = AI),
chữ 1–3 từ, trắng, bo tròn, kết thúc bằng dấu chấm. Vẽ ở 2x rồi thu nhỏ.
Dùng: python3 scripts/thumbnail/ve_thumbnail.py <thư mục ra>"""
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops

S = 2
W, H = 1280 * S, 720 * S
INK, SKIN, SHIRT = "#121212", "#EFE7D6", "#2B3142"
ORANGE, GLOW, YELLOW, BLUE, WHITE = "#FF5A1F", "#FF7A2E", "#FFD34D", "#3A7BD5", "#FFFFFF"
FONT = "/System/Library/Fonts/Supplemental/Arial Rounded Bold.ttf"
DIGI = "/System/Library/Fonts/Supplemental/DIN Condensed Bold.ttf"

def P(*xy): return [v * S for v in xy]

def background(top="#0A0C14", bottom="#1A2033"):
    im = Image.new("RGB", (W, H), top)
    d = ImageDraw.Draw(im)
    for y in range(H):
        t = y / H
        c = tuple(int(int(top[i:i+2], 16) * (1 - t) + int(bottom[i:i+2], 16) * t) for i in (1, 3, 5))
        d.line([(0, y), (W, y)], fill=c)
    return im

def glow(im, draw_fn, radius=40, strength=2):
    """Vẽ draw_fn lên lớp riêng, làm mờ, cộng sáng vào ảnh."""
    layer = Image.new("RGB", im.size, "black")
    draw_fn(ImageDraw.Draw(layer))
    blur = layer.filter(ImageFilter.GaussianBlur(radius * S))
    for _ in range(strength): im = ImageChops.add(im, blur)
    return im

def vignette(im):
    m = Image.new("L", im.size, 0)
    ImageDraw.Draw(m).ellipse(P(-200, -150, 1480, 870), fill=255)
    m = m.filter(ImageFilter.GaussianBlur(120 * S))
    return Image.composite(im, Image.new("RGB", im.size, "black"), m)

def title(d, x, y, s, px, fill=WHITE, anchor="la"):
    f = ImageFont.truetype(FONT, px * S)
    d.text((x * S + 6 * S, y * S + 8 * S), s, font=f, fill="black", anchor=anchor)    # bóng đổ
    d.text((x * S, y * S), s, font=f, fill=fill, anchor=anchor, stroke_width=6 * S, stroke_fill="black")

# ---------- nhân vật Milo (người) ----------
def body(d, cx, top, w):
    d.rounded_rectangle(P(cx - w / 2, top, cx + w / 2, 760), radius=w * 0.35 * S, fill=SHIRT, outline=INK, width=8 * S)
    d.line(P(cx - w * 0.18, top + 10, cx, top + w * 0.45), fill=BLUE, width=12 * S)     # dây đeo thẻ nhân viên
    d.line(P(cx + w * 0.18, top + 10, cx, top + w * 0.45), fill=BLUE, width=12 * S)
    d.rounded_rectangle(P(cx - 34, top + w * 0.45, cx + 34, top + w * 0.45 + 84), radius=8 * S, fill=WHITE, outline=INK, width=5 * S)
    d.rectangle(P(cx - 20, top + w * 0.45 + 16, cx + 20, top + w * 0.45 + 44), fill="#9AA3B5")

def head(d, cx, cy, r, mood, look=0.0):
    """mood: cry | shock | hope. look: -1 nhìn trái … 1 nhìn phải."""
    d.ellipse(P(cx - r, cy - r, cx + r, cy + r), fill=SKIN, outline=INK, width=9 * S)
    d.arc(P(cx - r + 14, cy - r + 14, cx + r - 14, cy + r - 14), 35, 145, fill="#D9CFBA", width=int(r * 0.08) * S)  # bóng dưới cằm
    ex, ey, er = r * 0.36, cy - r * 0.08, r * 0.27
    for side in (-1, 1):
        x = cx + side * ex
        d.arc(P(x - er, ey - er * 0.2, x + er, ey + er * 1.35), 20, 160, fill="#B7AC97", width=7 * S)  # quầng thâm
        d.ellipse(P(x - er, ey - er * 1.1, x + er, ey + er * 1.1), fill=WHITE, outline=INK, width=7 * S)
        pr = er * (0.38 if mood == "shock" else 0.5)
        px, py = x + look * er * 0.4, ey + (-er * 0.35 if mood == "hope" else er * 0.1)
        d.ellipse(P(px - pr, py - pr, px + pr, py + pr), fill=INK)
        d.ellipse(P(px - pr * 0.25 - pr * 0.35, py - pr * 0.6, px + pr * 0.25 - pr * 0.35, py - pr * 0.1), fill=WHITE)
        # lông mày lo lắng (đầu trong nhướng lên)
        d.line(P(x - side * er * 0.9, ey - er * 1.35, x + side * er * 0.9, ey - er * (1.0 if mood != "hope" else 1.25)), fill=INK, width=10 * S)
    my = cy + r * 0.5
    if mood == "shock":
        d.ellipse(P(cx - r * 0.14, my - r * 0.12, cx + r * 0.14, my + r * 0.2), fill="#3A1414", outline=INK, width=6 * S)
    elif mood == "cry":
        d.line(P(cx - r * 0.22, my + r * 0.05, cx - r * 0.1, my - r * 0.04, cx, my + r * 0.04, cx + r * 0.1, my - r * 0.04, cx + r * 0.22, my + r * 0.05), fill=INK, width=8 * S, joint="curve")
    else:
        d.arc(P(cx - r * 0.2, my - r * 0.18, cx + r * 0.2, my + r * 0.08), 25, 155, fill=INK, width=8 * S)
    if mood in ("cry", "hope"):                                    # nước mắt
        for side in (-1, 1):
            x = cx + side * ex + side * er * 0.3
            d.line(P(x, ey + er * 1.0, x + side * 4, ey + er * 2.6), fill="#7FD3FF", width=12 * S)
            d.ellipse(P(x - 12 + side * 4, ey + er * 2.5, x + 12 + side * 4, ey + er * 2.5 + 26), fill="#7FD3FF")
    if mood in ("cry", "shock"):                                   # giọt mồ hôi
        d.polygon(P(cx + r * 0.8, cy - r * 0.75, cx + r * 0.68, cy - r * 0.4, cx + r * 0.92, cy - r * 0.4), fill="#7FD3FF")
        d.ellipse(P(cx + r * 0.68, cy - r * 0.52, cx + r * 0.92, cy - r * 0.3), fill="#7FD3FF")

# ---------- NOVA (AI) ----------
def nova(d, cx, cy, s, eyes="smug"):
    d.line(P(cx, cy - s * 0.48, cx, cy - s * 0.72), fill=INK, width=int(s * 0.05) * S)
    d.ellipse(P(cx - s * 0.08, cy - s * 0.82, cx + s * 0.08, cy - s * 0.66), fill=YELLOW)
    d.rounded_rectangle(P(cx - s / 2, cy - s * 0.48, cx + s / 2, cy + s * 0.42), radius=s * 0.16 * S, fill=ORANGE, outline=INK, width=int(s * 0.04) * S)
    d.rounded_rectangle(P(cx - s * 0.38, cy - s * 0.33, cx + s * 0.38, cy + s * 0.27), radius=s * 0.08 * S, fill="#0D0D0D")
    for side in (-1, 1):
        x = cx + side * s * 0.16
        if eyes == "smug":   # mắt nửa nhắm, tự mãn
            d.chord(P(x - s * 0.09, cy - s * 0.15, x + s * 0.09, cy + s * 0.03), 0, 180, fill=GLOW)
        else:
            d.ellipse(P(x - s * 0.06, cy - s * 0.12, x + s * 0.06, cy), fill=GLOW)
    d.arc(P(cx - s * 0.13, cy + s * 0.0, cx + s * 0.13, cy + s * 0.17), 20, 160, fill=GLOW, width=int(s * 0.03) * S)

def nova_body(d, cx, top, s):
    d.rounded_rectangle(P(cx - s * 0.48, top, cx + s * 0.48, top + s * 0.95), radius=s * 0.16 * S, fill=ORANGE, outline=INK, width=int(s * 0.04) * S)

def save(im, path):
    im.resize((1280, 720), Image.LANCZOS).save(path, quality=95)

# ---------- A: "REPLACED." — mặt khóc cận cảnh, NOVA đeo thẻ nhân viên của bạn ngồi vào bàn ----------
def thumb_a(out):
    im = background()
    im = glow(im, lambda d: d.rounded_rectangle(P(760, 290, 1180, 560), radius=30 * S, fill="#FF5A1F"), radius=70, strength=2)
    d = ImageDraw.Draw(im)
    d.rounded_rectangle(P(780, 310, 1160, 540), radius=14 * S, fill="#14161E", outline="#3A3F4F", width=8 * S)  # màn hình
    nova_body(d, 1000, 500, 280); nova(d, 1000, 370, 280, "smug")
    # NOVA đeo thẻ của Milo
    d.line(P(950, 510, 1000, 580), fill=BLUE, width=12 * S); d.line(P(1050, 510, 1000, 580), fill=BLUE, width=12 * S)
    d.rounded_rectangle(P(966, 580, 1034, 664), radius=8 * S, fill=WHITE, outline=INK, width=5 * S)
    d.rectangle(P(980, 596, 1020, 624), fill="#9AA3B5")
    im = glow(im, lambda g: g.ellipse(P(560, 200, 760, 600), fill="#B8400F"), radius=60, strength=1)   # ánh cam hắt lên má
    d = ImageDraw.Draw(im)
    body(d, 360, 560, 440)
    head(d, 380, 400, 225, "cry", look=1)
    im = vignette(im); d = ImageDraw.Draw(im)
    title(d, 610, 28, "REPLACED.", 128, anchor="ma")
    save(im, f"{out}/A-replaced.jpg")

# ---------- B: kiểu Ifverse — chữ 2 dòng góc trái, đồng hồ năm 2126 phát sáng ----------
def thumb_b(out):
    im = background("#0B0E1A", "#1B2240")
    im = glow(im, lambda d: d.rounded_rectangle(P(560, 300, 1240, 560), radius=30 * S, fill=ORANGE), radius=60, strength=2)
    d = ImageDraw.Draw(im)
    d.rounded_rectangle(P(580, 320, 1220, 540), radius=24 * S, fill="#120A06", outline="#3B2416", width=10 * S)
    f = ImageFont.truetype(DIGI, 240 * S)
    im = glow(im, lambda g: g.text(P(900, 432), "2126", font=f, fill=ORANGE, anchor="mm"), radius=18, strength=2)
    d = ImageDraw.Draw(im)
    d.text(P(900, 432), "2126", font=f, fill="#FFB27A", anchor="mm")
    d.line(P(800, 330, 840, 400, 815, 450, 860, 530), fill="#FFE2C8", width=5 * S, joint="curve")   # vết nứt
    body(d, 250, 640, 380)
    head(d, 250, 490, 180, "shock", look=1)
    im = vignette(im); d = ImageDraw.Draw(im)
    title(d, 40, 28, "NO JOBS.", 118)
    title(d, 40, 160, "NOW WHAT?", 118, fill=ORANGE)
    save(im, f"{out}/B-2126.jpg")

# ---------- C: hy vọng — giữa đám robot mắt cam, Milo giữ một đốm sáng ấm ----------
def thumb_c(out):
    im = background("#07080D", "#141826")
    spots = [(120, 300, 150), (300, 250, 120), (1000, 260, 120), (1170, 310, 150), (80, 520, 140), (1210, 540, 140)]
    def eyes(g):
        for x, y, s in spots:
            for side in (-1, 1): g.ellipse(P(x + side * s * 0.16 - s * 0.06, y - s * 0.1, x + side * s * 0.16 + s * 0.06, y + s * 0.02), fill=ORANGE)
    d = ImageDraw.Draw(im)
    for x, y, s in spots:                                              # bóng robot tối
        d.rounded_rectangle(P(x - s / 2, y - s * 0.48, x + s / 2, y + s * 0.42), radius=s * 0.16 * S, fill="#1E1A18", outline="#2C2420", width=6 * S)
        d.rounded_rectangle(P(x - s * 0.45, y + s * 0.5, x + s * 0.45, y + s * 1.5), radius=s * 0.16 * S, fill="#1E1A18")
    im = glow(im, eyes, radius=14, strength=3); d = ImageDraw.Draw(im); eyes(d)
    body(d, 640, 520, 420)
    head(d, 640, 370, 190, "hope", look=0)
    im = glow(im, lambda g: g.ellipse(P(590, 540, 690, 640), fill=YELLOW), radius=45, strength=2)   # đốm sáng ấm
    d = ImageDraw.Draw(im)
    # đôi tay nâng đốm sáng hình trái tim
    d.ellipse(P(560, 590, 640, 660), fill=SKIN, outline=INK, width=6 * S); d.ellipse(P(640, 590, 720, 660), fill=SKIN, outline=INK, width=6 * S)
    d.ellipse(P(598, 548, 642, 592), fill=YELLOW); d.ellipse(P(638, 548, 682, 592), fill=YELLOW)
    d.polygon(P(600, 578, 680, 578, 640, 630), fill=YELLOW)
    im = vignette(im); d = ImageDraw.Draw(im)
    title(d, 640, 24, "WHAT'S LEFT?", 120, anchor="ma")
    save(im, f"{out}/C-whats-left.jpg")

if __name__ == "__main__":
    out = sys.argv[1]
    thumb_a(out); thumb_b(out); thumb_c(out)
    print("ok")
