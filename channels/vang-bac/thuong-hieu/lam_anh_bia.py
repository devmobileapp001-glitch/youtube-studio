# Ảnh bìa YouTube 2560x1440; chữ và nhân vật nằm trong vùng an toàn 1546x423 ở giữa
import math,os
from PIL import Image,ImageDraw,ImageFont,ImageFilter
H=os.path.dirname(os.path.abspath(__file__)); ST=H+'/../videos/mua-dinh-lo-bao-nhieu/full-v2/stickers/'
W,Hh=2560,1440; SX,SY,SW,SH=507,508,1546,423
bg=Image.new('RGB',(W,Hh),(21,23,28)); d=ImageDraw.Draw(bg)
for x in range(0,W,80): d.line([(x,0),(x,Hh)],fill=(28,31,37),width=1)
for y in range(0,Hh,80): d.line([(0,y),(W,y)],fill=(28,31,37),width=1)
def wave(base,amp,ph,col,top):
    pts=[(x,base+amp*math.sin(x/330+ph)+amp*.4*math.sin(x/140+ph*2)) for x in range(0,W+20,20)]
    d.polygon(pts+([(W,0),(0,0)] if top else [(W,Hh),(0,Hh)]),fill=col)
wave(265,55,0.4,(201,209,219),True); wave(195,60,1.7,(232,184,75),True)
wave(1180,55,2.6,(201,209,219),False); wave(1260,60,4.1,(232,184,75),False)
def stk(name,cx,cy,h,rot=0):
    im=Image.open(ST+name+'.png').convert('RGBA'); w=round(h*im.width/im.height); im=im.resize((w,h),Image.LANCZOS)
    if rot: im=im.rotate(rot,expand=True,resample=Image.BICUBIC)
    sh=Image.new('RGBA',im.size,(0,0,0,0)); sh.putalpha(im.getchannel('A').point(lambda v:v*110//255)); sh=sh.filter(ImageFilter.GaussianBlur(14))
    p=(cx-im.width//2,cy-im.height//2); bg.paste(sh,(p[0],p[1]+18),sh); bg.paste(im,p,im)
# trang trí ngoài vùng an toàn (chỉ thấy trên TV)
stk('cal',250,420,230,10); stk('glass',2330,430,270,-8); stk('stairs',300,1010,260); stk('money',2270,1010,230,-6)
# trong vùng an toàn
stk('point',SX+150,SY+212,400)
stk('bar',SX+SW-250,SY+150,190,6); stk('silver',SX+SW-150,SY+305,140,-5); stk('lens',SX+SW-80,SY+110,150,-10)
B='/System/Library/Fonts/Supplemental/Arial Bold.ttf'; R='/System/Library/Fonts/Supplemental/Arial.ttf'
def fit(t,path,size,maxw):
    f=ImageFont.truetype(path,size)
    while d.textlength(t,font=f)>maxw: size-=2; f=ImageFont.truetype(path,size)
    return f
cx=SX+765; mw=900
f1=fit('QUE SOI',B,138,mw); d.text((cx,SY+82),'QUE SOI',font=f1,fill=(244,245,247),anchor='mm')
f2=fit('VÀNG BẠC',B,170,810)
a=d.textlength('VÀNG ',font=f2); b=d.textlength('BẠC',font=f2); x=cx-(a+b)/2
d.text((x,SY+232),'VÀNG ',font=f2,fill=(232,184,75),anchor='lm'); d.text((x+a,SY+232),'BẠC',font=f2,fill=(201,209,219),anchor='lm')
f3=fit('Soi giá vàng và bạc bằng số thật',R,52,mw); d.text((cx,SY+372),'Soi giá vàng và bạc bằng số thật',font=f3,fill=(244,245,247),anchor='mm')
bg.save(H+'/anh-bia-2560x1440.png'); bg.save(H+'/anh-bia-2560x1440.jpg',quality=93)
# xem thử: toàn ảnh có khung vùng an toàn, và phần hiện trên điện thoại / máy tính
pv=bg.copy(); ImageDraw.Draw(pv).rectangle([SX,SY,SX+SW,SY+SH],outline=(229,72,77),width=6)
mob=bg.crop((SX,SY,SX+SW,SY+SH)); desk=bg.crop((0,SY,W,SY+SH))
c=Image.new('RGB',(1280,720+30+212+30+389),(245,245,245)); c.paste(pv.resize((1280,720)),(0,0)); c.paste(desk.resize((1280,212)),(0,750)); c.paste(mob.resize((1280,350)),(0,992)); c=c.crop((0,0,1280,1342)); c.save(H+'/anh-bia-xem-thu.png')
