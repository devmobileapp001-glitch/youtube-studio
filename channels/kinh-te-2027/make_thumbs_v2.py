# Thumbnail xem thử cho 7 Signs 2027 và 2026 Domino theo packaging.md (25/11/2026). Tọa độ ước lượng, chỉnh sau khi xem ảnh ghép.
import math
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
F="/System/Library/Fonts/Supplemental/Arial Black.ttf"; RED="#E0201B"
def ell(d,c,rx,ry): d.ellipse((c[0]-rx,c[1]-ry,c[0]+rx,c[1]+ry),outline=RED,width=13)
def arr(d,p1,p2):
    d.line([*p1,*p2],fill=RED,width=20); a=math.atan2(p2[1]-p1[1],p2[0]-p1[0]); L=58
    d.polygon([(p2[0]+18*math.cos(a),p2[1]+18*math.sin(a)),(p2[0]-L*math.cos(a-.5),p2[1]-L*math.sin(a-.5)),(p2[0]-L*math.cos(a+.5),p2[1]-L*math.sin(a+.5))],fill=RED)
def txt(d,xy,parts,size):
    f=ImageFont.truetype(F,size); x,y=xy
    for t,c in parts:
        d.text((x+7,y+7),t,font=f,fill="black"); d.text((x,y),t,font=f,fill=c,stroke_width=8,stroke_fill="black")
        x+=d.textlength(t,font=f)
def make(src,out,lines,size,circ,arrow,dark=0.8):
    im=Image.open(src).convert("RGB").resize((1280,720),Image.LANCZOS)
    im=ImageEnhance.Brightness(im).enhance(dark); im=ImageEnhance.Contrast(im).enhance(1.15); d=ImageDraw.Draw(im)
    if circ: ell(d,*circ)
    if arrow: arr(d,*arrow)
    for xy,parts in lines: txt(d,xy,parts,size)
    im.save(out,quality=92); return im
def sheet(ims,out):
    s=Image.new("RGB",(1920,360)); [s.paste(i.resize((640,360)),(k*640,0)) for k,i in enumerate(ims)]; s.save(out,quality=90)
A="/Users/user/youtube-studio/videos/macro-paycheck-2027/"; I=A+"doc/images/"; O=A+"thumbnails/"
sheet([make(I+"d2_coin.png",O+"T1-safe.jpg",[((60,90),[("SAFE","white"),("?",RED)])],170,((845,465),110,90),((480,240),(745,410))),
       make(I+"d5_youth.png",O+"T2-not-hiring.jpg",[((470,50),[("NOT","white")]),((470,200),[("HIRING",RED)])],140,((1150,300),120,150),None),
       make(I+"s2_market.png",O+"T3-what-raise.jpg",[((50,60),[("WHAT","white")]),((50,210),[("RAISE",RED),("?","white")])],140,((720,570),140,110),((470,380),(610,480)),dark=0.6)],O+"thumbnails-xem-thu.jpg")
B="/Users/user/youtube-studio/videos/2026-nhin-lai/"; J="/Users/user/youtube-studio/channels/kinh-te-2027/production-2026-nhin-lai-v2/images/"; P=B+"thumbnails/"
sheet([make(J+"s67_domino.png",P+"T1-still-falling.jpg",[((40,230),[("STILL","white")]),((40,370),[("FALLING",RED)])],130,((800,130),110,80),((560,440),(710,220))),
       make(J+"s18_goldcrack.png",P+"T2-safe-haven.jpg",[((40,500),[("SAFE HAVEN","white"),("?",RED)])],120,((700,330),150,100),None),
       make(J+"s06_dominoes.png",P+"T3-which-next.jpg",[((40,50),[("WHICH ONE'S","white")]),((40,190),[("NEXT?",RED)])],120,None,((430,300),(720,320)))],P+"thumbnails-xem-thu.jpg")
print("ok")
