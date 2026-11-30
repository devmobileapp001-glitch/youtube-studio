import json, math, subprocess, wave
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter

B=Path(__file__).parent
W,H=1280,720
OUT=B/'out'; CARDS=B/'cards'; SEG=OUT/'segments'
for p in (OUT,CARDS,SEG): p.mkdir(parents=True,exist_ok=True)
scenes=json.loads((B/'scene-data.json').read_text())['scenes']
dur=json.loads((B/'audio/voice_kokoro/dur.json').read_text())
lines=json.loads((B/'audio/lines.json').read_text())
FONT='/System/Library/Fonts/Supplemental/Arial.ttf'; BOLD='/System/Library/Fonts/Supplemental/Arial Bold.ttf'
RED=(240,90,79); AMBER=(232,179,91); WHITE=(239,243,247); MUTED=(174,187,201)

def font(n,b=False): return ImageFont.truetype(BOLD if b else FONT,n)
def wrap(draw,text,x,y,maxw,f,fill):
    words=text.split(); rows=[]; cur=''
    for word in words:
        test=(cur+' '+word).strip()
        if draw.textbbox((0,0),test,font=f)[2] > maxw and cur: rows.append(cur); cur=word
        else: cur=test
    if cur: rows.append(cur)
    for row in rows: draw.text((x,y),row,font=f,fill=fill); y+=f.size+12
    return y

def base_image(scene,variant):
    im=Image.new('RGB',(W,H),(7,11,17))
    if scene.get('image'):
        src=Image.open(B/'images'/scene['image']).convert('RGB')
        scale=max(W/src.width,H/src.height)*(1.08 if variant else 1.0)
        src=src.resize((int(src.width*scale),int(src.height*scale)),Image.Resampling.LANCZOS)
        left=(src.width-W)//2 + (22 if variant else -18); top=(src.height-H)//2
        im.paste(src.crop((max(0,left),max(0,top),min(src.width,left+W),min(src.height,top+H))),(max(0,-left),max(0,-top)))
    px=im.load()
    for y in range(H):
        for x in range(W):
            factor=max(.18, .76 - .38*x/W - .22*y/H)
            r,g,b=px[x,y]; px[x,y]=(int(r*factor),int(g*factor),int(b*factor))
    d=ImageDraw.Draw(im,'RGBA')
    for x in range(0,W,64): d.line((x,0,x,H),fill=(210,225,240,12),width=1)
    for y in range(0,H,64): d.line((0,y,W,y),fill=(210,225,240,12),width=1)
    return im

def art(d,scene,variant):
    kind=scene['art']; red=(240,90,79,230); amber=(232,179,91,225); blue=(122,169,214,190)
    if kind=='route':
        d.arc((660,260,1120,530),20,210,fill=amber,width=4); d.line((760,430,920,340,1060,385),fill=amber,width=4)
        for x,y in [(760,430),(1060,385)]: d.ellipse((x-8,y-8,x+8,y+8),fill=red)
        if scene['title']=='THE STRAIT CLOSES':
            d.text((700,452),'PERSIAN GULF',font=font(16,True),fill=WHITE); d.text((1000,348),'GULF OF OMAN',font=font(16,True),fill=WHITE)
            d.rounded_rectangle((786,300,1085,356),12,fill=(8,13,20,180),outline=amber,width=2);d.text((806,319),'STRAIT OF HORMUZ',font=font(19,True),fill=AMBER)
            d.text((801,550),'SCHEMATIC · NOT TO SCALE',font=font(13,True),fill=MUTED)
        else:
            d.text((720,452),'CARACAS',font=font(16,True),fill=WHITE); d.text((1018,348),'NEW YORK',font=font(16,True),fill=WHITE)
    elif kind=='orbit':
        d.ellipse((770,285,1160,470),outline=blue,width=3);d.ellipse((850,336,962,448),fill=(45,106,148,230));d.ellipse((1120,326,1156,362),fill=(203,211,217,255))
        d.ellipse((916,342,932,358),fill=AMBER);d.text((830,480),'EARTH',font=font(15,True),fill=MUTED);d.text((1102,380),'MOON',font=font(15,True),fill=MUTED)
        d.text((835,255),'252,756 MI',font=font(30,True),fill=AMBER)
    elif kind=='quake':
        cx,cy=950,385
        for i in range(5): r=30+i*52;d.ellipse((cx-r,cy-r,cx+r,cy+r),outline=(240,90,79,150-i*18),width=2)
        d.ellipse((cx-7,cy-7,cx+7,cy+7),fill=red);d.text((810,298),'M 7.2',font=font(25,True),fill=WHITE);d.text((1030,444),'39 SEC',font=font(20,True),fill=AMBER)
        d.text((820,555),'SCHEMATIC · NOT TO SCALE',font=font(13,True),fill=MUTED)
    elif kind=='score':
        d.rounded_rectangle((730,290,1160,462),16,fill=(6,10,15,190),outline=amber,width=2)
        d.text((770,320),'SPAIN',font=font(18,True),fill=MUTED);d.text((1005,320),'ARGENTINA',font=font(18,True),fill=MUTED)
        d.text((785,356),'1',font=font(72,True),fill=WHITE);d.text((917,370),'—',font=font(46),fill=AMBER);d.text((1055,356),'0',font=font(72,True),fill=WHITE)
        d.text((872,435),'AFTER EXTRA TIME',font=font(15,True),fill=AMBER)
    elif kind=='mountain':
        d.polygon([(720,530),(875,300),(945,410),(1035,270),(1180,530)],fill=(54,89,117,100),outline=blue)
        for j in range(5): d.line((760+j*20,490-j*24,1135-j*18,490-j*24),fill=(197,215,230,75),width=2)
        d.text((805,555),'LANGTANG LIRUNG · SCHEMATIC',font=font(17,True),fill=WHITE)
    elif kind=='seats':
        for i in range(96):
            x=760+(i%12)*29;y=270+(i//12)*25;color=(122,169,214,220) if i<56 else (255,255,255,65)
            d.rectangle((x,y,x+18,y+12),fill=color)
        d.text((760,235),'SENATE',font=font(16,True),fill=MUTED);d.text((1050,486),'56–44',font=font(26,True),fill=WHITE);d.text((760,535),'HOUSE · AT LEAST 258',font=font(17,True),fill=AMBER)
    elif kind=='calendar':
        d.rounded_rectangle((790,250,1100,530),18,fill=(5,9,14,225),outline=amber,width=2);d.rectangle((790,250,1100,305),fill=red)
        d.text((824,267),'JANUARY 2027',font=font(20,True),fill=WHITE);d.text((880,325),'10',font=font(104,True),fill=WHITE)
        d.text((820,465),'TRADE-TRUCE MEASURES',font=font(15,True),fill=AMBER);d.text((853,492),'SCHEDULED TO EXPIRE',font=font(14,True),fill=MUTED)
    elif kind=='network':
        for i in range(20):
            a=i*2.4+variant*.4;x=950+int(math.cos(a)*(110+(i%4)*34));y=380+int(math.sin(a)*(82+(i%3)*42))
            d.line((950,380,x,y),fill=(122,169,214,65),width=2);d.ellipse((x-4,y-4,x+4,y+4),fill=AMBER if i%5==0 else blue)
    elif kind=='number':
        for i,h in enumerate([105,165,225]):
            x=842+i*82;d.rounded_rectangle((x,515-h,x+48,515),8,fill=red if i==2 else blue)

def make_card(scene,variant,tag=None):
    im=base_image(scene,variant);d=ImageDraw.Draw(im,'RGBA')
    art(d,scene,variant)
    # Editorial card system: factual labels, large clean type, no logos or real people.
    d.rectangle((0,0,7,H),fill=RED);d.text((66,63),scene['section'],font=font(15,True),fill=RED);d.text((66,91),scene['date'],font=font(16,True),fill=MUTED)
    d.text((66,143),scene['title'],font=font(43,True),fill=WHITE)
    wrap(d,scene['subtitle'],68,177,490,font(20),MUTED)
    d.rounded_rectangle((66,390,650,502),12,fill=(4,8,13,205),outline=(255,255,255,28),width=1)
    if tag:
        d.text((90,410),tag,font=font(15,True),fill=AMBER)
        wrap(d,scene['subtitle'],90,450,520,font(23,True),WHITE)
    else:
        d.text((90,412),scene['title'],font=font(15,True),fill=AMBER)
        wrap(d,scene['subtitle'],90,453,520,font(25,True),WHITE)
    if scene.get('image'):d.text((66,624),'AI ILLUSTRATION · GENERIC VISUAL · NOT EVENT FOOTAGE',font=font(11,True),fill=AMBER)
    if scene['id']=='ending_the_next_domino_40_s':d.text((66,603),'Some visuals are AI-generated illustrations, not footage of the events.',font=font(12,True),fill=WHITE)
    d.text((66,650),scene['source'],font=font(12),fill=(206,214,222,225))
    d.line((66,686,1214,686),fill=(255,255,255,45),width=2)
    return im

def write_voice():
    import soundfile as sf, numpy as np
    pieces=[]; sr=None
    for i,line in enumerate(lines):
        a,rate=sf.read(B/'audio/voice_kokoro'/f"{line['id']}.wav",dtype='float32')
        if a.ndim>1:a=a.mean(axis=1)
        sr=rate if sr is None else sr
        pieces.append(a)
        if i<len(lines)-1:pieces.append(np.zeros(int(sr*.32),dtype='float32'))
    sf.write(OUT/'voice.wav',np.concatenate(pieces),sr,subtype='PCM_16')

def render_cards():
    playlist=[];idx=0
    for scene_index,scene in enumerate(scenes):
        sec=scene['duration']/2
        variants=5 if scene['id']=='cold_open_30_s' else 2
        sec=scene['duration']/variants
        for k in range(variants):
            card=make_card(scene,k, ['CARACAS','HORMUZ','GOLD','ARTEMIS II','AI'][k] if scene['id']=='cold_open_30_s' else None)
            path=CARDS/f'card_{idx:02d}.jpg';card.save(path,quality=93,optimize=True)
            dur=sec if k<variants-1 else scene['duration']-sec*(variants-1)
            clip=SEG/f'v_{idx:02d}.mp4';fade=min(.20,dur/4)
            vf=("zoompan=z='min(zoom+0.00012,1.12)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1280x720:fps=24,"
                f"fade=t=in:st=0:d={fade:.3f},fade=t=out:st={max(0,dur-fade):.3f}:d={fade:.3f},format=yuv420p")
            subprocess.run(['/opt/homebrew/bin/ffmpeg','-y','-loglevel','error','-loop','1','-framerate','24','-i',str(path),'-vf',vf,'-t',f'{dur:.3f}','-an','-c:v','libx264','-preset','fast','-crf','22','-r','24',str(clip)],check=True)
            playlist.append(clip);idx+=1
        # 0.32-second breathing gap between narration blocks; hold the final card.
        if scene_index < len(scenes)-1:
            gap=SEG/f'g_{idx:02d}.mp4'; tail=playlist[-1]
            subprocess.run(['/opt/homebrew/bin/ffmpeg','-y','-loglevel','error','-sseof','-0.1','-i',str(tail),'-vf','tpad=stop_mode=clone:stop_duration=0.5','-t','0.32','-an','-c:v','libx264','-preset','fast','-crf','22','-r','24',str(gap)],check=True)
            playlist.append(gap);idx+=1
    lst=OUT/'video-list.txt';lst.write_text('\n'.join("file '"+str(p.resolve())+"'" for p in playlist)+'\n')
    subprocess.run(['/opt/homebrew/bin/ffmpeg','-y','-loglevel','error','-f','concat','-safe','0','-i',str(lst),'-c','copy',str(OUT/'picture.mp4')],check=True)

write_voice();render_cards()
print('Rendered',OUT/'picture.mp4','and',OUT/'voice.wav')
