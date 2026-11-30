# Thumbnail v3 (25/11/2026): người dùng muốn thumbnail GÂY TÒ MÒ và bám vào tiêu đề. Ghép từ ảnh có sẵn (Codex hết hạn mức).
import math
from PIL import Image, ImageDraw, ImageFont, ImageEnhance, ImageFilter
F="/System/Library/Fonts/Supplemental/Arial Black.ttf"; RED="#E0201B"
A="/Users/user/youtube-studio/videos/macro-paycheck-2027/"; B="/Users/user/youtube-studio/channels/kinh-te-2027/production-2026-nhin-lai-v2/images/"
C="/Users/user/youtube-studio/channels/kinh-te-2027/production-2027-jan10/images/"
def load(p,w=1280,h=720,dark=0.8):
    im=Image.open(p).convert("RGB"); r=max(w/im.width,h/im.height); im=im.resize((int(im.width*r)+1,int(im.height*r)+1),Image.LANCZOS)
    x=(im.width-w)//2; y=(im.height-h)//2; im=im.crop((x,y,x+w,y+h))
    return ImageEnhance.Contrast(ImageEnhance.Brightness(im).enhance(dark)).enhance(1.15)
def arrow(d,p1,p2,w=22):
    d.line([*p1,*p2],fill=RED,width=w); a=math.atan2(p2[1]-p1[1],p2[0]-p1[0]); L=62
    d.polygon([(p2[0]+20*math.cos(a),p2[1]+20*math.sin(a)),(p2[0]-L*math.cos(a-.5),p2[1]-L*math.sin(a-.5)),(p2[0]-L*math.cos(a+.5),p2[1]-L*math.sin(a+.5))],fill=RED)
def text(d,xy,parts,size,anchor_center=False):
    f=ImageFont.truetype(F,size); x,y=xy
    if anchor_center: x-=sum(d.textlength(t,font=f) for t,_ in parts)/2
    for t,c in parts:
        d.text((x+8,y+8),t,font=f,fill="black"); d.text((x,y),t,font=f,fill=c,stroke_width=9,stroke_fill="black"); x+=d.textlength(t,font=f)
def vignette(im):
    m=Image.new("L",im.size,0); ImageDraw.Draw(m).ellipse((-200,-150,1480,870),fill=255); m=m.filter(ImageFilter.GaussianBlur(160))
    return Image.composite(im,Image.new("RGB",im.size,(0,0,0)),m)

# 1) 2026: "What Happened in 2026? The Year in 12 Dominoes" -> "IT STARTED HERE" chỉ vào quân domino đầu tiên
im=vignette(load(B+"s06_dominoes.png",dark=0.85)); d=ImageDraw.Draw(im)
d.ellipse((165,170,375,520),outline=RED,width=14)
text(d,(540,50),[("IT STARTED","white")],100); text(d,(540,180),[("HERE","#E0201B")],150)
arrow(d,(560,360),(400,350))
im.save("/Users/user/youtube-studio/videos/2026-nhin-lai/thumbnails/T4-it-started-here.jpg",quality=92); t1=im

# 2) 7 Signs: "Why Are Gold, Bitcoin and Your Paycheck All Losing?" -> 3 ô vàng | xu | tiền, mũi tên đỏ xuống, chữ "SAME CAUSE?"
im=Image.new("RGB",(1280,720),"black")
for i,(p,dk) in enumerate([(A+"doc/images/d1_gold.png",0.8),(A+"doc/images/d2_coin.png",0.85),(B+"s39_cash.png",0.75)]):
    panel=load(p,422,720,dk); im.paste(panel,(i*429,0))
d=ImageDraw.Draw(im)
for i in range(3):
    cx=i*429+211; arrow(d,(cx,330),(cx,560),w=30)
d.line([(211,640),(1069,640)],fill=RED,width=10)
for i in range(3): d.ellipse((i*429+211-16,624,i*429+211+16,656),fill=RED)
text(d,(640,40),[("SAME CAUSE","white"),("?",RED)],150,anchor_center=True)
im.save(A+"thumbnails/T4-same-cause.jpg",quality=92); t2=im

# 3) January 10: "The U.S.–China Deadline Most People Aren't Watching" -> phòng họp trống + lịch khoanh đỏ, "WHAT ENDS JAN 10?"
im=vignette(load(C+"j11_table.png",dark=0.7)); cal=load(C+"d8_calendar.png",430,300,0.95)
d=ImageDraw.Draw(im); im.paste(cal,(800,360)); d.rectangle((800,360,1230,660),outline="white",width=6)
d.ellipse((960,430,1100,560),outline=RED,width=12)
text(d,(40,40),[("WHAT ENDS","white")],130); text(d,(40,200),[("JAN 10","#E0201B"),("?","white")],150)
arrow(d,(600,380),(790,470))
im.save("/Users/user/youtube-studio/channels/kinh-te-2027/2027-jan10/thumbnails/T4-what-ends-jan10.jpg",quality=92); t3=im

s=Image.new("RGB",(1920,360)); [s.paste(x.resize((640,360)),(k*640,0)) for k,x in enumerate([t1,t2,t3])]
s.save("/Users/user/youtube-studio/channels/kinh-te-2027/thumbnails-v3-to-mo.jpg",quality=90); print("ok")
