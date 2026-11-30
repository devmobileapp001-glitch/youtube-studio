# Thumbnail v4 (25/11/2026): người dùng chê v3 "khó hiểu quá". Nguyên tắc: 1 chủ thể to rõ + chữ nói thẳng chủ đề, hiểu trong 1 giây.
exec(open("/Users/user/youtube-studio/channels/kinh-te-2027/make_thumbs_v3.py").read().split("# 1) 2026")[0])
def band(im,y0,y1,a=170):
    o=Image.new("RGBA",im.size,(0,0,0,0)); ImageDraw.Draw(o).rectangle((0,y0,1280,y1),fill=(0,0,0,a)); return Image.alpha_composite(im.convert("RGBA"),o).convert("RGB")

# 1) 2026 — quân domino đang đổ + "12 SHOCKS" + nhãn "2026"
im=vignette(load(B+"s67_domino.png",dark=0.9)); d=ImageDraw.Draw(im)
text(d,(40,60),[("2026","white")],190); text(d,(40,300),[("12 SHOCKS","#E0201B")],120)
im.save("/Users/user/youtube-studio/videos/2026-nhin-lai/thumbnails/T5-2026-12-shocks.jpg",quality=92); t1=im

# 2) 7 Signs — 3 ô có nhãn rõ GOLD / BITCOIN / YOUR PAY + mũi tên đỏ xuống, chữ "ALL FALLING"
im=Image.new("RGB",(1280,720),"black")
for i,(p,dk) in enumerate([(A+"doc/images/d1_gold.png",1.0),(A+"doc/images/d2_coin.png",1.05),(B+"s39_cash.png",1.0)]):
    im.paste(load(p,422,720,dk),(i*429,0))
im=band(im,520,720,200); d=ImageDraw.Draw(im)
for i,lab in enumerate(["GOLD","BITCOIN","YOUR PAY"]):
    cx=i*429+211; arrow(d,(cx,200),(cx,420),w=34); text(d,(cx,560),[(lab,"white")],70,anchor_center=True)
text(d,(640,30),[("ALL FALLING","#E0201B")],130,anchor_center=True)
im.save(A+"thumbnails/T5-all-falling.jpg",quality=92); t2=im

# 3) January 10 — lịch to, ngày khoanh đỏ + "JAN 10" + "TRADE DEADLINE"
im=vignette(load("/Users/user/youtube-studio/channels/kinh-te-2027/production-2027-jan10/images/d8_calendar.png",dark=0.85)); im=band(im,0,330,150); d=ImageDraw.Draw(im)
text(d,(40,30),[("JAN 10","#E0201B")],190); text(d,(40,240),[("TRADE DEADLINE","white")],80)
im.save("/Users/user/youtube-studio/channels/kinh-te-2027/2027-jan10/thumbnails/T5-jan10-trade-deadline.jpg",quality=92); t3=im

s=Image.new("RGB",(1920,360)); [s.paste(x.resize((640,360)),(k*640,0)) for k,x in enumerate([t1,t2,t3])]
s.save("/Users/user/youtube-studio/channels/kinh-te-2027/thumbnails-v4-ro-nghia.jpg",quality=90); print("ok")
