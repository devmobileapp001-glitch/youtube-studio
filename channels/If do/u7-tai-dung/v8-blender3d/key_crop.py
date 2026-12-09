# Tách nền xanh #00FF00 khỏi ảnh Codex và cắt từng góc nhìn thành PNG trong suốt
import sys, numpy as np
from PIL import Image
from scipy import ndimage
SRC, OUT = sys.argv[1], sys.argv[2]
def key(path):
    a = np.asarray(Image.open(path).convert('RGB')).astype(np.float32)/255
    r,g,b = a[...,0],a[...,1],a[...,2]
    gex = g - np.maximum(r,b)                     # độ "xanh trội"
    alpha = np.clip(1 - (gex-0.12)/0.25, 0, 1)    # mép mềm
    # khử viền xanh
    g2 = np.minimum(g, np.maximum(r,b)*1.02)
    rgb = np.stack([r,g2,b],-1)
    return rgb, alpha
def split(name, nviews):
    rgb, al = key(f'{SRC}/{name}/{name}.png')
    m = al > 0.5
    m = ndimage.binary_closing(m, iterations=6)
    cols = m.any(0)
    # đoạn cột liên tục
    segs=[]; on=False
    for x,c in enumerate(cols):
        if c and not on: s=x; on=True
        if not c and on:
            segs.append((s,x)); on=False
    if on: segs.append((s,len(cols)))
    segs = sorted(segs, key=lambda s: s[1]-s[0], reverse=True)[:nviews]
    segs.sort()
    for i,(x0,x1) in enumerate(segs):
        sub = m[:,x0:x1]; rows = np.where(sub.any(1))[0]
        y0,y1 = rows[0], rows[-1]+1
        px = 4
        x0=max(0,x0-px); x1=min(m.shape[1],x1+px); y0=max(0,y0-px); y1=min(m.shape[0],y1+px)
        img = np.concatenate([rgb[y0:y1,x0:x1], al[y0:y1,x0:x1,None]],-1)
        Image.fromarray((img*255).astype(np.uint8)).save(f'{OUT}/{name}_{i}.png')
        print(name,i,x1-x0,y1-y0)
for n,k in [('stone',2),('tree',2),('house',2),('hero',3),('bamboo',1)]: split(n,k)
