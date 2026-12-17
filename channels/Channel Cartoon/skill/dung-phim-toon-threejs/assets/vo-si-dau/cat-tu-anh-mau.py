import sys, json
from PIL import Image, ImageFilter
import numpy as np
from collections import deque
src, out = sys.argv[1], sys.argv[2]
im = np.array(Image.open(src).convert('RGB')).astype(int)
# name: (x0,y0,x1,y1, chinY(abs), centerX(abs), topY(abs))
P = {'front':(0,0,482,575,455,245,5), 'side':(478,0,928,575,425,700,18), 'back':(925,0,1329,585,470,1130,20),
     'angry':(0,585,472,1150,1050,235,598), 'shout':(438,585,918,1183,1030,680,593), 'closed':(925,595,1329,1160,1060,1130,603)}
meta = {}
for n,(x0,y0,x1,y1,cy,cx,ty) in P.items():
    a = im[y0:y1, x0:x1]; H,W,_ = a.shape
    r,g,b = a[...,0],a[...,1],a[...,2]
    white = (r>232)&(g>232)&(b>225)
    bg = np.zeros((H,W),bool); q=deque()
    for x in range(W):
        for y in (0,H-1):
            if white[y,x] and not bg[y,x]: bg[y,x]=True; q.append((y,x))
    for y in range(H):
        for x in (0,W-1):
            if white[y,x] and not bg[y,x]: bg[y,x]=True; q.append((y,x))
    while q:
        y,x=q.popleft()
        for dy,dx in ((1,0),(-1,0),(0,1),(0,-1)):
            yy,xx=y+dy,x+dx
            if 0<=yy<H and 0<=xx<W and white[yy,xx] and not bg[yy,xx]: bg[yy,xx]=True; q.append((yy,xx))
    keep = ~bg
    hair = (r-b>85)&(r>150)&(g>110)
    dark = (r<110)&(g<100)
    hairD = np.array(Image.fromarray((hair*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3)))>0
    below = np.zeros((H,W),bool); below[cy-y0+4:,:]=True
    keep &= ~below | hair | (dark & hairD & ~(dark & ~hairD))
    # bỏ áo đen: mảng tối lớn bên dưới không sát tóc
    keep &= ~(below & dark & ~hairD)
    hairFrac = np.array(Image.fromarray((hair*255).astype(np.uint8)).filter(ImageFilter.BoxBlur(4))).astype(float)/255
    keep &= ~(below & ~hair & (hairFrac < 0.45))   # áo/cổ dưới cằm: chỉ giữ tóc và nét viền nằm trong tóc
    # thành phần liên thông lớn nhất
    lab = np.zeros((H,W),int); best=(0,0); cid=0
    for y in range(H):
        for x in range(W):
            if keep[y,x] and not lab[y,x]:
                cid+=1; q=deque([(y,x)]); lab[y,x]=cid; c=0
                while q:
                    yy,xx=q.popleft(); c+=1
                    for dy,dx in ((1,0),(-1,0),(0,1),(0,-1)):
                        y2,x2=yy+dy,xx+dx
                        if 0<=y2<H and 0<=x2<W and keep[y2,x2] and not lab[y2,x2]: lab[y2,x2]=cid; q.append((y2,x2))
                if c>best[0]: best=(c,cid)
    keep = lab==best[1]
    # nền trắng bị tóc bao kín (không phải lòng trắng mắt): bỏ mảng trắng xa tâm mặt
    wl = np.zeros((H,W),int); wid=0
    for y in range(H):
        for x in range(W):
            if white[y,x] and keep[y,x] and not wl[y,x]:
                wid+=1; q=deque([(y,x)]); wl[y,x]=wid; pts=[]
                while q:
                    yy,xx=q.popleft(); pts.append((yy,xx))
                    for dy,dx in ((1,0),(-1,0),(0,1),(0,-1)):
                        y2,x2=yy+dy,xx+dx
                        if 0<=y2<H and 0<=x2<W and white[y2,x2] and keep[y2,x2] and not wl[y2,x2]: wl[y2,x2]=wid; q.append((y2,x2))
                mx=sum(p[1] for p in pts)/len(pts)
                if abs(mx-(cx-x0))>160 or len(pts)>2500:
                    for p in pts: keep[p]=False
    alpha = np.array(Image.fromarray((keep*255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.7)))
    rgba = np.dstack([a.astype(np.uint8), alpha])
    Image.fromarray(rgba,'RGBA').save(f'{out}/{n}.png')
    meta[n] = {'w':W,'h':H,'anchor':[cx-x0, cy-y0],'top':ty-y0}
json.dump(meta, open(f'{out}/meta.json','w'), indent=1)
print(meta)
