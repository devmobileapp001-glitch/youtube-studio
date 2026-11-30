# Bản xem thử 3 thumbnail theo packaging.md (chữ + vòng tròn/mũi tên đỏ). Vị trí vòng/mũi tên là ước lượng, chỉnh khi duyệt.
import sys
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
IMG="/Users/user/youtube-studio/channels/kinh-te-2027/production-2027-jan10/images/"
F="/System/Library/Fonts/Supplemental/Arial Black.ttf"
RED="#E0201B"
def make(src,out,text,circle,arrow,tpos):
    im=Image.open(IMG+src).convert("RGB").resize((1280,720),Image.LANCZOS)
    im=ImageEnhance.Brightness(im).enhance(0.8); im=ImageEnhance.Contrast(im).enhance(1.15)
    d=ImageDraw.Draw(im)
    if circle: d.ellipse(circle,outline=RED,width=14)
    if arrow:
        (x1,y1),(x2,y2)=arrow; d.line([x1,y1,x2,y2],fill=RED,width=22)
        import math; a=math.atan2(y2-y1,x2-x1); L=60
        d.polygon([(x2+20*math.cos(a),y2+20*math.sin(a)),(x2-L*math.cos(a-0.5),y2-L*math.sin(a-0.5)),(x2-L*math.cos(a+0.5),y2-L*math.sin(a+0.5))],fill=RED)
    f=ImageFont.truetype(F,150)
    d.text((tpos[0]+8,tpos[1]+8),text,font=f,fill="black",anchor="la")
    d.text(tpos,text,font=f,fill="white",anchor="la",stroke_width=8,stroke_fill="black")
    im.save(out,quality=92); print(out)
make("d8_calendar.png","T1-jan10.jpg","JAN 10",(620,280,860,500),((330,650),(600,480)),(50,40))
make("j20_hourglass.png","T2-39-days-left.jpg","39 DAYS",(590,240,910,560),None,(50,520))
make("j37_pricetag.png","T3-who-pays.jpg","WHO PAYS?",(600,170,1020,650),((330,640),(590,470)),(40,40))
