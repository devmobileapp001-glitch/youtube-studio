"""Cắt 9 tư thế từ character sheet 3x3 (nền trắng) thành PNG trong suốt, GIỮ viền trắng sticker.
Dùng: python3 cut_poses.py <film>/assets/char/sheet.png  → pose1.png … pose9.png cùng thư mục"""
import sys, os
from PIL import Image, ImageDraw
import numpy as np
from scipy import ndimage
src = sys.argv[1]; out = os.path.dirname(src)
im = Image.open(src).convert('RGB'); W, H = im.size
for r in range(3):
    for c in range(3):
        p = im.crop((c*W//3, r*H//3, (c+1)*W//3, (r+1)*H//3)).convert('RGBA'); w, h = p.size
        for seed in [(0,0),(w-1,0),(0,h-1),(w-1,h-1),(w//2,0),(w//2,h-1),(0,h//2),(w-1,h//2)]:
            ImageDraw.floodfill(p, seed, (0,0,0,0), thresh=40)   # nền trắng + viền sticker trắng có bóng xám → bóng giữ lại viền
        a = np.array(p); lab, n = ndimage.label(a[:,:,3] > 0)
        if n > 1:  # bỏ mẩu thừa của ô bên cạnh
            sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n+1)); a[lab != 1 + int(np.argmax(sizes))] = 0
        p = Image.fromarray(a); p.crop(p.getbbox()).save(f'{out}/pose{r*3+c+1}.png')
print('9 tư thế →', out)
