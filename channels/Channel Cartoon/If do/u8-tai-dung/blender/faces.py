# faces.py — vẽ mặt 2D từng khung (kiểu u8: mặt vẽ phẳng dán lên đầu cầu 3D)
# Ảnh 512x512 = hình chiếu thẳng của nửa trước đầu (tâm 256,256; bán kính đầu 256).
# Chạy: python3 faces.py <thư mục ra> ; tạo boy_0001.png..., girl_0001.png...
import sys, os, math
from PIL import Image, ImageDraw

S = 512; C = S / 2; R = S / 2
INK = (38, 28, 36, 255)
BLUSH = (240, 140, 150, 150)
MOUTH = (92, 30, 44, 255)
TONGUE = (226, 110, 120, 255)

def P(x, y):  # toạ độ theo bán kính đầu -> pixel (y dương = xuống)
    return (C + x * R, C + y * R)

def arc_pts(cx, cy, w, h, n=24):
    """Đường cong parabol từ (cx-w, cy) qua (cx, cy+h) tới (cx+w, cy)."""
    return [P(cx + w * (2 * i / n - 1), cy + h * (1 - (2 * i / n - 1) ** 2)) for i in range(n + 1)]

def thick(d, pts, wpx):
    d.line(pts, fill=INK, width=int(wpx), joint='curve')
    for p in (pts[0], pts[-1]):
        d.ellipse([p[0] - wpx / 2, p[1] - wpx / 2, p[0] + wpx / 2, p[1] + wpx / 2], fill=INK)

def face(p, out):
    """p: open (0 nhắm..1 mở), happy (0..1: mắt cong ^), wide (0..1: mắt tròn ngạc nhiên),
    brow (cao, -0.1..0.1), brow_tilt (độ nghiêng, + = giận), smile (-1..1), mouth_open (0..1),
    mouth_o (0..1 miệng chữ O), look (dx, dy), lash (bool: mi cong cho bé gái)."""
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    ex, ey = 0.33, -0.02
    lx, ly = p.get('look', (0, 0))
    # má hồng
    for s in (-1, 1):
        x, y = P(s * 0.50, 0.24); d.ellipse([x - 34, y - 18, x + 34, y + 18], fill=BLUSH)
    for s in (-1, 1):
        cx, cy = P(s * ex, ey)
        if p.get('happy', 0) > 0.5:          # mắt cười ^
            thick(d, arc_pts(s * ex, ey + 0.03, 0.10, -0.09), 13)
        elif p.get('wide', 0) > 0.5:         # mắt tròn ngạc nhiên
            r = 0.13 * R
            d.ellipse([cx - r, cy - r * 1.1, cx + r, cy + r * 1.1], fill=(255, 255, 255, 255), outline=INK, width=9)
            pr = 0.045 * R
            px, py = cx + lx * 18, cy + ly * 18
            d.ellipse([px - pr, py - pr, px + pr, py + pr], fill=INK)
        else:
            op = max(0.0, min(1.0, p.get('open', 1)))
            if op < 0.15:                    # chớp mắt: một nét ngang
                thick(d, [P(s * ex - 0.08, ey), P(s * ex + 0.08, ey)], 11)
            else:
                rx, ry = 0.062 * R, 0.088 * R * op
                px, py = cx + lx * 14, cy + ly * 14
                d.ellipse([px - rx, py - ry, px + rx, py + ry], fill=INK)
                hr = 0.024 * R
                d.ellipse([px - rx * 0.35 - hr, py - ry * 0.45 - hr, px - rx * 0.35 + hr, py - ry * 0.45 + hr],
                          fill=(255, 255, 255, 255))
            if p.get('lash'):
                thick(d, [P(s * (ex + 0.07), ey - 0.06), P(s * (ex + 0.13), ey - 0.10)], 7)
        # lông mày
        bh = ey - 0.20 - p.get('brow', 0); tl = p.get('brow_tilt', 0)
        thick(d, [P(s * (ex - 0.09), bh + tl * 0.06), P(s * (ex + 0.09), bh - tl * 0.06)], 10)
    # miệng
    my = 0.33
    mo, oo, sm = p.get('mouth_open', 0), p.get('mouth_o', 0), p.get('smile', 0.4)
    if oo > 0.05:
        x, y = P(0, my + 0.02); rx, ry = 0.05 * R * (0.6 + oo * 0.6), 0.07 * R * (0.5 + oo * 0.7)
        d.ellipse([x - rx, y - ry, x + rx, y + ry], fill=MOUTH, outline=INK, width=7)
    elif mo > 0.08:
        w = 0.13 + 0.05 * sm; top = my - 0.01
        pts = [P(-w, top)] + arc_pts(0, top, w, 0.10 + 0.12 * mo)[1:-1] + [P(w, top)]
        d.polygon(pts, fill=MOUTH, outline=INK)
        d.line(pts + [pts[0]], fill=INK, width=8)
        x, y = P(0, top + 0.06 + 0.08 * mo); d.ellipse([x - 26, y - 12 * mo - 4, x + 26, y + 10], fill=TONGUE)
    else:
        thick(d, arc_pts(0, my, 0.11, 0.07 * sm), 10)
    im.save(out)

def lerp(a, b, u): return a + (b - a) * u
def ss(a, b, t):
    u = min(1, max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u)

def boy(t):
    p = dict(open=1, smile=0.3, look=(0, 0))
    # chớp mắt
    for bt in (0.35, 2.55):
        if bt < t < bt + 0.12: p['open'] = abs((t - bt) / 0.06 - 1)
    if 0.62 <= t < 1.05:                         # ngạc nhiên
        p.update(wide=1, brow=0.08, mouth_o=ss(0.62, 0.72, t), smile=0)
    elif 1.05 <= t < 2.0:                        # cười to, mắt ^
        p.update(happy=1, brow=0.05, mouth_open=0.7 + 0.3 * math.sin(t * 18), smile=1)
    elif t >= 2.0:                               # chỉ tay, tự tin
        p.update(brow_tilt=0.7, brow=-0.01, smile=0.8, mouth_open=0.25 if t < 2.4 else 0, look=(0, 0.1))
    return p

def girl(t):
    p = dict(open=1, smile=0.2, lash=True, look=(-0.6, 0))
    for bt in (0.9, 2.3):
        if bt < t < bt + 0.12: p['open'] = abs((t - bt) / 0.06 - 1)
    if 0.75 <= t < 1.25:
        p.update(wide=1, mouth_o=1, brow=0.07, look=(-0.6, 0))
    elif t >= 1.25:
        p.update(happy=1, mouth_open=0.4 + 0.3 * abs(math.sin(t * 14)), smile=1, brow=0.04)
    return p

if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    N = int(sys.argv[2]) if len(sys.argv) > 2 else 90
    for f in range(1, N + 1):
        t = (f - 1) / 30
        face(boy(t), os.path.join(out, f'boy_{f:04d}.png'))
        face(girl(t), os.path.join(out, f'girl_{f:04d}.png'))
    print('faces', N)
