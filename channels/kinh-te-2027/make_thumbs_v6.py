# Thumbnail v6 (25/11/2026) theo đúng ý người dùng: "Nhìn lại 2026", "7 điều cần biết trước khi sang 2027", "ngày 10 tháng 1 sẽ là ngày đặc biệt".
exec(open("/Users/user/youtube-studio/channels/kinh-te-2027/make_thumbs_v5.py").read().split("\n# 1) 2026")[0])
I7=A+"doc/images/"; J=C
# 1) Looking Back at 2026
im=vignette(load(B+"s06_dominoes.png",dark=0.95)); im=band(im,0,370,140); d=ImageDraw.Draw(im)
text(d,(40,20),[("2026","#E0201B")],190); text(d,(40,230),[("LOOKING BACK","white")],100)
im.save("/Users/user/youtube-studio/videos/2026-nhin-lai/thumbnails/T7-2026-looking-back.jpg",quality=92); t1=im
# 2) 7 Things You Need to Know Before 2027
im=Image.new("RGB",(1280,720),(8,10,14)); d=ImageDraw.Draw(im)
tiles=[I7+"d6_datacenter.png",I7+"d1_gold.png",I7+"d2_coin.png",I7+"d5_youth.png",B+"s39_cash.png",I7+"d7_port.png",J+"d8_calendar.png"]
pos=[(0,290),(320,290),(640,290),(960,290),(160,505),(480,505),(800,505)]
for k,(p,(x,y)) in enumerate(zip(tiles,pos)):
    im.paste(load(p,316,211,0.9),(x+2,y+2)); d.rectangle((x+2,y+2,x+318,y+213),outline=(60,60,60),width=2)
    d.ellipse((x+12,y+12,x+72,y+72),fill=RED); d.text((x+42,y+40),str(k+1),font=ImageFont.truetype(F,42),fill="white",anchor="mm")
text(d,(640,15),[("7 THINGS","white")],120,anchor_center=True); text(d,(640,150),[("BEFORE ","white"),("2027","#E0201B")],110,anchor_center=True)
im.save(A+"thumbnails/T7-7-things-before-2027.jpg",quality=92); t2=im
# 3) January 10, 2027 — ngày đặc biệt
im=vignette(load(J+"d8_calendar.png",dark=0.85)); im=band(im,0,340,150); d=ImageDraw.Draw(im)
text(d,(40,30),[("JAN 10","#E0201B")],190); text(d,(40,240),[("MARK THIS DAY","white")],90)
im.save("/Users/user/youtube-studio/channels/kinh-te-2027/2027-jan10/thumbnails/T7-jan10-mark-this-day.jpg",quality=92); t3=im
s=Image.new("RGB",(1920,360)); [s.paste(x.resize((640,360)),(k*640,0)) for k,x in enumerate([t1,t2,t3])]
s.save("/Users/user/youtube-studio/channels/kinh-te-2027/thumbnails-v6-y-nguoi-dung.jpg",quality=90); print("ok")
