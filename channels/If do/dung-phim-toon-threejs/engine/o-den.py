#!/usr/bin/env python3
# o-den.py — dò "ô vuông / chữ nhật ĐEN đặc" bất thường trong video đã render (lỗi 09/12: điện thoại ốp đen gắn ngực nhân vật).
# Dùng: python3 engine/o-den.py <video.mp4> [fps=6]  → in các mốc + ghép ảnh cắt <video>.o-den.jpg để nhìn 1 lần.
# Mảng đen đặc (độ sáng < 28, lấp > 90% khung bao, 6–120 px ở 960×540), không chạm mép khung, không thuộc nhóm ≥ 5 ô cùng cỡ (lưới màn hình). Có thể báo nhầm điện thoại ở xa, kính đen, khe cửa: nhìn ảnh ghép để quyết.
import sys, subprocess, numpy as np
from scipy import ndimage
from PIL import Image, ImageDraw
p = sys.argv[1]; fps = float(sys.argv[2]) if len(sys.argv) > 2 else 6; W, H = 960, 540
pr = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', p, '-vf', f'fps={fps},scale={W}:{H}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
i, hits, crops = 0, [], []
while True:
    b = pr.stdout.read(W * H * 3)
    if len(b) < W * H * 3: break
    a = np.frombuffer(b, np.uint8).reshape(H, W, 3); lab, n = ndimage.label(a.max(axis=2) < 28)
    cand = []
    for k, sl in enumerate(ndimage.find_objects(lab)):
        h, w = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
        if not (6 <= h <= 120 and 6 <= w <= 120): continue
        if sl[0].start == 0 or sl[1].start == 0 or sl[0].stop >= H or sl[1].stop >= W: continue      # chạm mép khung → phần cảnh tối bị cắt, không phải ô nổi
        area = (lab[sl] == k + 1).sum()
        if area > 50 and area / (h * w) > 0.9: cand.append((sl, w, h))
    # ≥ 5 ô cùng cỡ (±3 px) trong 1 khung = lưới màn hình / cửa sổ / gạch → bỏ
    cand = [c for c in cand if sum(abs(c[1] - d[1]) <= 3 and abs(c[2] - d[2]) <= 3 for d in cand) < 5]
    for sl, w, h in cand:
            hits.append((i / fps, sl[1].start, sl[0].start, w, h))
            if len(crops) < 24 and (not crops or i / fps - crops[-1][0] > 0.6):
                cx, cy = sl[1].start + w // 2, sl[0].start + h // 2; im = Image.fromarray(a).crop((cx - 80, cy - 50, cx + 80, cy + 50)).resize((320, 200))
                ImageDraw.Draw(im).text((4, 4), '%.2f s' % (i / fps), fill='red'); crops.append((i / fps, im))
    i += 1
for t, x, y, w, h in hits: print('%7.2f s  x=%d y=%d  %dx%d' % (t, x, y, w, h))
print(f'{i} khung · {len(hits)} ô đen nghi ngờ')
if crops:
    c = Image.new('RGB', (4 * 320, ((len(crops) + 3) // 4) * 200), 'white')
    for j, (_, im) in enumerate(crops): c.paste(im, ((j % 4) * 320, (j // 4) * 200))
    out = p.rsplit('.', 1)[0] + '.o-den.jpg'; c.save(out, quality=85); print('ảnh ghép:', out)
