# Thumbnail v5 (25/11/2026): người dùng: tiêu đề + thumbnail "không đúng với idea tôi chọn lúc đầu" → quay về ý tưởng gốc:
# 2026 = hiệu ứng domino · 7 Signs 2027 = danh sách 7 dấu hiệu dự báo 2027 · January 10, 2027 = đếm ngược hạn chót.
exec(open("/Users/user/youtube-studio/channels/kinh-te-2027/make_thumbs_v4.py").read().split("\n# 1) 2026")[0])
I7=A+"doc/images/"; J=C

# 1) 2026: The Year Everything Fell Like Dominoes — hàng domino + "2026" + "DOMINO EFFECT"
im=vignette(load(B+"s06_dominoes.png",dark=0.95)); im=band(im,0,370,140); d=ImageDraw.Draw(im)
text(d,(40,20),[("2026","#E0201B")],190); text(d,(40,230),[("DOMINO EFFECT","white")],100)
im.save("/Users/user/youtube-studio/videos/2026-nhin-lai/thumbnails/T6-2026-domino-effect.jpg",quality=92); t1=im

# 2) 7 Signs 2027 — lưới 7 ô ảnh đánh số 1–7 + "2027" + "7 SIGNS"
im=Image.new("RGB",(1280,720),(8,10,14))
tiles=[I7+"d6_datacenter.png",I7+"d1_gold.png",I7+"d2_coin.png",I7+"d5_youth.png",B+"s39_cash.png",I7+"d7_port.png",J+"d8_calendar.png"]
pos=[(0,290),(320,290),(640,290),(960,290),(160,505),(480,505),(800,505)]
d=ImageDraw.Draw(im)
for k,(p,(x,y)) in enumerate(zip(tiles,pos)):
    im.paste(load(p,316,211,0.9),(x+2,y+2)); d.rectangle((x+2,y+2,x+318,y+213),outline=(60,60,60),width=2)
    d.ellipse((x+12,y+12,x+72,y+72),fill=RED); f=ImageFont.truetype(F,42); d.text((x+42,y+40),str(k+1),font=f,fill="white",anchor="mm")
text(d,(40,40),[("7 SIGNS","white")],160); text(d,(800,40),[("2027","#E0201B")],160)
im.save(A+"thumbnails/T6-7-signs-2027.jpg",quality=92); t2=im

# 3) January 10, 2027 — lịch khoanh đỏ + "JAN 10, 2027" + "DEADLINE"
im=vignette(load(J+"d8_calendar.png",dark=0.85)); im=band(im,0,330,150); d=ImageDraw.Draw(im)
text(d,(40,30),[("JAN 10","#E0201B")],190); text(d,(40,240),[("2027 DEADLINE","white")],90)
im.save("/Users/user/youtube-studio/channels/kinh-te-2027/2027-jan10/thumbnails/T6-jan10-2027-deadline.jpg",quality=92); t3=im

s=Image.new("RGB",(1920,360)); [s.paste(x.resize((640,360)),(k*640,0)) for k,x in enumerate([t1,t2,t3])]
s.save("/Users/user/youtube-studio/channels/kinh-te-2027/thumbnails-v5-theo-y-tuong-goc.jpg",quality=90); print("ok")
