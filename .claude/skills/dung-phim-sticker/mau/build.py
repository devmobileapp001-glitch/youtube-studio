#!/usr/bin/env python3
"""Sinh index.html (animatic dark cinematic essay) từ beats.py + vo-lines.json. Chạy trong thư mục film/: python3 src/build.py"""
import json, sys, html, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from beats import BEATS, GAP, TITLE
import beats as _b
DRAMA = getattr(_b, 'DRAMA', set()); ILLUS = getattr(_b, 'ILLUS', set()); LABELS = getattr(_b, 'LABELS', {})

import os
LANG = os.environ.get('LANG_VO', 'en')  # en | vi
VO = {x['id']: x for x in json.load(open('../vo-lines.json' if LANG == 'en' else f'../vo-lines-{LANG}.json'))}
VODIR = 'assets/vo' if LANG == 'en' else f'assets/vo-{LANG}'
MEDIA = json.load(open('assets/media-map.json'))  # mô tả cảnh -> số clip/ảnh (cố định, không phụ thuộc thứ tự câu)
SFX = {"tick": ("tick.wav", 3.0, .45), "tick_stop": ("tick_stop.wav", 2.1, .45), "screech": ("screech.wav", 1.2, .35),
       "heart": ("heart.wav", 3.2, .9), "glitch": ("glitch-1.mp3", .8, .4), "drone_hit": ("drone_hit.wav", 2.5, .8),
       "paper": ("paper.wav", .4, .35), "coin": ("coin.wav", .9, .25), "stinger": ("stinger.wav", 2.5, .7),
       "box": ("box.wav", .6, .6), "click": ("click-soft.mp3", .4, .8), "click2": ("click-soft.mp3", .4, .8), "whoosh": ("whoosh-short.mp3", .57, .5), "wind": ("whoosh-short.mp3", .57, .35), "glass": ("screech.wav", 1.2, .25)}
SFX_OFF = {"click2": 1.6, "click": .9}
e = html.escape
HOLLY = getattr(_b, 'POSES', {}) or {}  # ảnh tĩnh số n -> (tư thế trên sheet, trái/phải)

import subprocess
def fit_clip(src, need):
    """Trả về file clip có độ dài >= need (làm chậm tối đa 1.5x rồi giữ khung cuối)."""
    out = src.replace('.mp4', f'-fit{int(need*10)}.mp4')
    if pathlib.Path(out).exists(): return out
    d = float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',src],capture_output=True,text=True).stdout)
    k = min(1.5, max(1.0, need / d)); pad = max(0, need - d * k) + 0.5
    subprocess.run(['ffmpeg','-v','error','-y','-i',src,'-vf',f'setpts={k}*PTS,tpad=stop_mode=clone:stop_duration={pad:.2f}','-an','-c:v','libx264','-crf','18','-pix_fmt','yuv420p',out],check=True)
    return out

def fmt(n):
    return f"{n:,}"

def shot(i, v):
    k = v[0]
    if k in "MG":
        lab = "MUSE · CLIP" if k == "M" else "GPT ART · IMG"
        n = MEDIA[k][v[1]]
        real = pathlib.Path(f"assets/{'muse' if k=='M' else 'gpt'}/{'clip' if k=='M' else 'img'}{n:02d}.{'mp4' if k=='M' else 'png'}")
        if k == "M" and real.exists():
            return '<div class="ph"><div class="kb vidbox"></div></div>'
        if k == "G" and real.exists():
            pose, side = HOLLY.get(n, (1, 'l'))
            return f'<div class="ph"><div class="kb"><img class="real" src="{real}"/></div><img class="holly {side}" src="assets/char/pose{pose}.png"/></div>'
        return f'''<div class="ph {'ph-m' if k=='M' else 'ph-g'}"><div class="kb"><div class="blob b1"></div><div class="blob b2"></div>
<div class="kw">{e(v[2])}</div></div><div class="tag"><b>{lab} {n:02d}</b><span>{e(v[1])}</span></div></div>'''
    if k == "T":
        return f'''<div class="tt"><div class="big"><span class="rg r">{e(v[1])}</span><span class="rg c">{e(v[1])}</span><span class="main">{e(v[1])}</span></div><div class="sub">{e(v[2])}</div></div>'''
    if k == "D":
        lines = "".join(f'<div class="ln">{e(x)}</div>' for x in v[2])
        return f'''<div class="doc"><div class="paper"><div class="stamp">{e(v[3])}</div><div class="dt">{e(v[1])}</div><div class="rule"></div>{lines}</div></div>'''
    if k == "P":
        n = v[1]; d = 2 ** n; pct = 100 / d
        p = f"{pct:.4f}".rstrip("0").rstrip(".") if pct >= 0.0001 else f"{pct:.7f}".rstrip("0")
        coins = "".join(f'<i class="coin" style="left:{(j%10)*86}px;top:{(j//10)*86}px"></i>' for j in range(n))
        return f'''<div class="prob"><div class="pl"><div class="coins">{coins}</div><div class="cap">{n} {"HEAD" if n==1 else "HEADS"} IN A ROW</div></div>
<div class="pr"><div class="odds">1 in {fmt(d)}</div><div class="pct">{p}%</div></div></div>'''
    if k == "B":
        segs = []
        def br(x, y, dx, lvl):
            if lvl == 4: return
            for s in (-1, 1):
                x2, y2 = x + 230, y + s * dx
                segs.append((lvl, f'M{x} {y} C{x+120} {y} {x+110} {y2} {x2} {y2}'))
                br(x2, y2, dx / 2, lvl + 1)
        br(380, 540, 260, 0)
        paths = "".join(f'<path class="br l{l}" d="{d}" pathLength="1"/>' for l, d in segs)
        return f'<div class="tree"><svg viewBox="0 0 1920 1080"><circle cx="380" cy="540" r="10" class="node"/>{paths}</svg><div class="tcap">ONE WORLD · EVERY OUTCOME</div></div>'
    if k == "H":
        pts = "M0 540 " + " ".join(f"L{x} 540 L{x+20} 470 L{x+40} 640 L{x+60} 380 L{x+85} 600 L{x+105} 540" for x in range(200, 1920, 420)) + " L1920 540"
        return f'<div class="ecg"><svg viewBox="0 0 1920 1080"><path class="hp" d="{pts}" pathLength="1"/></svg></div>'
    if k == "C":
        return f'<div class="clk"><div class="cn" data-n="{v[1]}">1</div><div class="cl">CLICK.</div><div class="sh">STILL HERE.</div></div>'
    if k == "S":
        return f'<div class="split"><div><div class="sv dim">{e(v[1])}</div><div class="sl">{e(v[2])}</div></div><div class="bar"></div><div><div class="sv">{e(v[3])}</div><div class="sl">{e(v[4])}</div></div></div>'
    if k == "Q":
        return f'<div class="quote"><div class="qn">{e(v[1])}</div><div class="qr">{e(v[2])}</div><div class="qt">{e(v[3])}</div><div class="qp">paraphrased</div></div>'
    raise ValueError(k)

shots, audio, js = [], [], []
t = 0.5; sfx_track = 0
chap_start = {}
for i, (c, text, v, sfx) in enumerate(BEATS):
    if v[0] not in "MG": raise SystemExit(f"Câu {i:02d}: skill sticker không dùng trang tài liệu/thẻ chữ — đổi sang [MUSE] hoặc [GPT]")
    vo = VO[f"vo{i:02d}"]; vd = vo.get("dur", max(2, len(text.split()) / 2.3))
    lead = 0.15; dur = round(lead + vd + GAP[c] + (0.6 if v[0] in "DPBSQ" else 0), 2)
    chap_start.setdefault(c, t)
    fast = c == "hook"
    vid = ""
    if v[0] == "M":
        mn = MEDIA["M"][v[1]]
        src = f"assets/muse/clip{mn:02d}.mp4"
        if pathlib.Path(src).exists():
            fs = fit_clip(src, dur + 1.0)
            vid = f'<video id="mv{i}" class="clip mvid" src="{fs}" muted playsinline data-start="{max(0,t-0.45):.2f}" data-duration="{dur+0.9:.2f}" data-track-index="{30 + i % 2}" data-volume="0"></video>'
    shots.append(f'<div class="shot" id="s{i}">{vid}{shot(i, v)}<div class="subt">{e(vo['text'] if LANG != 'en' else text)}</div></div>')
    audio.append(f'<audio id="vo{i:02d}" class="clip" src="{VODIR}/vo{i:02d}.wav" data-start="{t+lead:.2f}" data-duration="{vd}" data-track-index="2" data-volume="1"></audio>')
    for s in sfx:
        f, d, vol = SFX[s]; sfx_track = (sfx_track + 1) % 4
        audio.append(f'<audio id="fx{i}{s}" class="clip" src="assets/sfx/{f}" data-start="{t+SFX_OFF.get(s,0):.2f}" data-duration="{d}" data-track-index="{10+sfx_track}" data-volume="{vol}"></audio>')
    fi = 0.12 if fast else 0.45
    js.append(f'tl.set("#s{i}",{{autoAlpha:0}},0);tl.to("#s{i}",{{autoAlpha:1,duration:{fi}}},{t:.2f});tl.to("#s{i}",{{autoAlpha:0,duration:{fi}}},{t+dur:.2f});')
    js.append(f'anim("#s{i}","{v[0]}",{t:.2f},{dur});')
    t += dur
T = round(t + 3.0, 2)
ce = chap_start["end"]
D1 = 167.6  # lyria-main.mp3 (lặp từ giây 20 nếu phim dài hơn)
end_main = ce + 1
audio.append(f'<audio id="m1" class="clip" src="assets/music/lyria-main.mp3" data-start="0" data-duration="{min(D1, end_main):.2f}" data-media-start="0" data-track-index="20" data-volume="0.22" data-fade-in="1" data-fade-out="4"></audio>')
if end_main > D1 - 4:
    audio.append(f'<audio id="m1b" class="clip" src="assets/music/lyria-main.mp3" data-start="{D1-4:.2f}" data-duration="{min(D1-20, end_main-(D1-4)):.2f}" data-media-start="20" data-track-index="21" data-volume="0.22" data-fade-in="4" data-fade-out="3"></audio>')
if end_main > (D1 - 4) + (D1 - 20) - 4:
    s2 = (D1 - 4) + (D1 - 20) - 4
    audio.append(f'<audio id="m1c" class="clip" src="assets/music/lyria-main.mp3" data-start="{s2:.2f}" data-duration="{end_main-s2:.2f}" data-media-start="20" data-track-index="23" data-volume="0.22" data-fade-in="4" data-fade-out="3"></audio>')
audio.append(f'<audio id="m2" class="clip" src="assets/music/lyria-end.mp3" data-start="{ce-1:.2f}" data-duration="{min(174.0, T-ce+1):.2f}" data-media-start="0" data-track-index="22" data-volume="0.26" data-fade-in="3" data-fade-out="3"></audio>')

page = f'''<!doctype html>
<html lang="en"><head><meta charset="UTF-8"/><meta name="viewport" content="width=1920, height=1080"/>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/gsap.min.js"></script>
<style>
*{{margin:0;padding:0;box-sizing:border-box}}
html,body{{width:1920px;height:1080px;overflow:hidden;background:#06070b;color:#e9e6df;font-family:"Helvetica Neue",Arial,sans-serif}}
#root{{position:relative;width:100%;height:100%;overflow:hidden}}
.shot{{position:absolute;inset:0;visibility:hidden;opacity:0;overflow:hidden}}
.mvid{{position:absolute;left:0;top:0;width:1920px;height:1080px;object-fit:cover}} .vidbox{{display:none}} .ph{{position:absolute;inset:0}} .holly{{position:absolute;bottom:150px;height:560px;filter:drop-shadow(0 18px 24px rgba(0,0,0,.55))}} .holly.l{{left:170px}} .holly.r{{right:170px}} .real{{position:absolute;inset:60px;width:1920px;height:1080px;object-fit:cover;filter:contrast(1.05)}}
.ph-m{{background:radial-gradient(ellipse at 50% 55%,#1b2a33 0%,#0a1016 55%,#04060a 100%)}}
.ph-g{{background:radial-gradient(ellipse at 45% 45%,#2a1d3d 0%,#110b1d 55%,#05040a 100%)}}
.kb{{position:absolute;inset:-60px}}
.blob{{position:absolute;border-radius:50%;filter:blur(90px);opacity:.55}}
.b1{{width:700px;height:700px;left:560px;top:250px;background:#3d6f86}}
.ph-g .b1{{background:#7b4dff;opacity:.35}}
.b2{{width:420px;height:420px;left:1100px;top:160px;background:#c2304a;opacity:.25}}
.kw{{position:absolute;left:0;right:0;top:470px;text-align:center;font-family:Georgia,serif;font-style:italic;font-size:118px;letter-spacing:10px;color:rgba(233,230,223,.42)}}
.tag{{position:absolute;left:120px;bottom:280px;max-width:1100px;font-family:"Courier New",monospace;font-size:24px;color:#9fb3bd;border-left:3px solid #00e5ff;padding:8px 16px;background:rgba(0,0,0,.35)}}
.tag b{{display:block;color:#00e5ff;letter-spacing:3px;margin-bottom:6px}}
.ph-g .tag{{border-color:#ff2e88}} .ph-g .tag b{{color:#ff2e88}}
.tt{{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#05060a}}
.big{{position:relative;font-family:Georgia,serif;font-size:96px;letter-spacing:6px;text-align:center;max-width:1600px;line-height:1.1}}
.rg{{position:absolute;inset:0;mix-blend-mode:screen}} .rg.r{{color:#ff2e88}} .rg.c{{color:#00e5ff}} .main{{position:relative;color:#f1ede4}}
.sub{{margin-top:28px;font-family:Georgia,serif;font-style:italic;font-size:44px;color:#9a948a}}
.doc{{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 50%,#1d1813 0%,#07060a 75%);display:flex;align-items:center;justify-content:center}}
.paper{{position:relative;width:1000px;min-height:600px;padding:70px 80px;background:#d8ccb2;color:#211c15;font-family:"Courier New",monospace;box-shadow:0 30px 80px rgba(0,0,0,.7);transform:rotate(-1.2deg)}}
.paper:after{{content:"";position:absolute;inset:0;background:url(assets/grain.png);opacity:.18;mix-blend-mode:multiply}}
.dt{{font-size:52px;font-weight:bold;letter-spacing:3px;padding-right:290px}}
.rule{{height:3px;background:#211c15;margin:22px 0 30px}}
.ln{{font-size:38px;line-height:1.55}}
.stamp{{position:absolute;right:50px;top:40px;border:5px solid #a3242c;color:#a3242c;font-size:30px;font-weight:bold;letter-spacing:4px;padding:6px 16px;transform:rotate(7deg)}}
.prob{{position:absolute;inset:0;display:flex;align-items:center;justify-content:space-around;background:#06070b;font-family:"Courier New",monospace}}
.pl{{width:860px}} .coins{{position:relative;height:190px}}
.coin{{position:absolute;width:68px;height:68px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#f4f1e8,#9c968a);box-shadow:0 0 22px rgba(255,255,255,.25)}}
.cap{{margin-top:40px;font-size:40px;letter-spacing:4px;color:#9fb3bd}}
.odds{{font-family:Georgia,serif;font-size:120px}} .pct{{font-size:56px;color:#ff2e88;margin-top:10px}}
.tree,.ecg{{position:absolute;inset:0;background:#05060a}} .tree svg,.ecg svg{{width:100%;height:100%}}
.br{{fill:none;stroke:#00e5ff;stroke-width:4;stroke-dasharray:1;stroke-dashoffset:1;opacity:.9}}
.br.l2,.br.l3{{stroke:#7b9cff;stroke-width:3}} .node{{fill:#fff}}
.tcap{{position:absolute;left:0;right:0;bottom:200px;text-align:center;font-family:"Courier New",monospace;font-size:32px;letter-spacing:6px;color:#9fb3bd}}
.hp{{fill:none;stroke:#ff2e88;stroke-width:5;stroke-dasharray:1;stroke-dashoffset:1;filter:drop-shadow(0 0 10px #ff2e88)}}
.clk{{position:absolute;inset:0;background:#040509;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:"Courier New",monospace}}
.cn{{font-size:200px;color:#f1ede4}} .cl{{font-size:54px;letter-spacing:10px;color:#9a948a}} .sh{{font-size:70px;letter-spacing:8px;color:#00e5ff;margin-top:18px}}
.split{{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:120px;background:#05060a;text-align:center}}
.sv{{font-family:Georgia,serif;font-size:150px}} .sv.dim{{color:#5b6670}} .sl{{font-family:"Courier New",monospace;font-size:36px;letter-spacing:5px;color:#9fb3bd;margin-top:10px}}
.bar{{width:3px;height:420px;background:#ff2e88}}
.quote{{position:absolute;inset:0;background:radial-gradient(ellipse at 30% 50%,#151b24 0%,#05060a 70%);padding:300px 220px}}
.qn{{font-family:"Courier New",monospace;font-size:46px;letter-spacing:8px;color:#00e5ff}} .qr{{font-family:"Courier New",monospace;font-size:28px;color:#7d8a92;margin-top:8px}}
.qt{{font-family:Georgia,serif;font-style:italic;font-size:68px;margin-top:50px;max-width:1400px;line-height:1.25}} .qp{{font-family:"Courier New",monospace;font-size:24px;color:#6b6660;margin-top:26px;letter-spacing:4px}}
.drama{{position:absolute;right:110px;top:95px;font-family:"Courier New",monospace;font-size:20px;letter-spacing:3px;color:rgba(233,230,223,.7);background:rgba(0,0,0,.45);padding:5px 12px}}
.subt{{position:absolute;left:200px;right:200px;bottom:120px;text-align:center;font-size:34px;line-height:1.3;color:rgba(241,237,228,.92);text-shadow:0 2px 8px #000}}
#grain{{position:absolute;left:0;top:0;width:2600px;height:1700px;background:url(assets/grain.png);opacity:.07;pointer-events:none;mix-blend-mode:screen}}
#vig{{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 50%,transparent 55%,rgba(0,0,0,.75) 100%);pointer-events:none}}
.lb{{position:absolute;left:0;right:0;height:70px;background:#000}} #lbt{{top:0}} #lbb{{bottom:0}}
#endc{{position:absolute;inset:0;background:#000;opacity:0;visibility:hidden;display:flex;align-items:center;justify-content:center;font-family:"Courier New",monospace;font-size:40px;letter-spacing:10px;color:#9a948a}}
</style></head><body>
<!-- sticker 2D: clip Muse + ảnh nền Muse + nhân vật sticker (skill dung-phim-sticker) -->
<div id="root" data-composition-id="main" data-start="0" data-duration="{T}" data-width="1920" data-height="1080">
{chr(10).join(shots)}
<div id="endc">TUESDAY GLITCH</div>
<div id="grain"></div><div id="vig"></div><div class="lb" id="lbt"></div><div class="lb" id="lbb"></div>
{chr(10).join(audio)}
</div>
<script>
const tl = gsap.timeline({{paused:true}});
const T={T};
function anim(sel,k,t,d){{
  const q=s=>document.querySelector(sel+" "+s), qa=s=>document.querySelectorAll(sel+" "+s);
  if(k==="M"||k==="G"){{ tl.fromTo(q(".kb"),{{scale:1}},{{scale:1.09,duration:d,ease:"none"}},t);
    if(q(".b1")) tl.fromTo(q(".b1"),{{x:-60}},{{x:80,duration:d,ease:"sine.inOut"}},t); if(q(".kw")) tl.fromTo(q(".kw"),{{opacity:0,y:20}},{{opacity:1,y:0,duration:1.2}},t+0.2);
    if(k==="G"&&q(".holly")){{ tl.fromTo(q(".holly"),{{y:90,opacity:0,rotation:-4}},{{y:0,opacity:1,rotation:0,duration:0.5,ease:"back.out(2)"}},t+0.15); tl.to(q(".holly"),{{y:-10,duration:0.9,ease:"sine.inOut",yoyo:true,repeat:Math.max(1,Math.floor(d/0.9)-1)}},t+0.7); }}
    if(k==="G"&&q(".kw")) tl.fromTo(q(".kw"),{{x:-14}},{{x:0,duration:0.25,ease:"steps(4)"}},t); }}
  if(k==="T"){{ tl.fromTo(q(".rg.r"),{{x:-18}},{{x:0,duration:0.5,ease:"steps(5)"}},t); tl.fromTo(q(".rg.c"),{{x:18}},{{x:0,duration:0.5,ease:"steps(5)"}},t);
    tl.fromTo(q(".big"),{{scale:1.04}},{{scale:1,duration:d,ease:"none"}},t); tl.fromTo(q(".sub"),{{opacity:0}},{{opacity:1,duration:0.8}},t+0.5); }}
  if(k==="D"){{ tl.fromTo(q(".paper"),{{y:60,scale:0.96}},{{y:0,scale:1.02,duration:d,ease:"power1.out"}},t);
    qa(".ln").forEach((el,j)=>tl.fromTo(el,{{opacity:0,x:-10}},{{opacity:1,x:0,duration:0.3}},t+0.5+j*0.55));
    tl.fromTo(q(".stamp"),{{opacity:0,scale:1.6}},{{opacity:1,scale:1,duration:0.2,ease:"power4.in"}},t+0.4); }}
  if(k==="P"){{ const cs=qa(".coin"); cs.forEach((el,j)=>tl.fromTo(el,{{opacity:0,scale:0.4}},{{opacity:1,scale:1,duration:0.15}},t+0.3+j*Math.min(0.12,1.6/cs.length)));
    tl.fromTo(q(".odds"),{{opacity:0}},{{opacity:1,duration:0.5}},t+0.6); tl.fromTo(q(".pct"),{{opacity:0}},{{opacity:1,duration:0.5}},t+1.0); }}
  if(k==="B"){{ [0,1,2,3].forEach(l=>tl.to(qa(".br.l"+l),{{strokeDashoffset:0,duration:0.7,ease:"power2.out"}},t+0.3+l*0.6)); tl.fromTo(q(".tree svg"),{{scale:1}},{{scale:1.06,duration:d,ease:"none"}},t); }}
  if(k==="H"){{ tl.to(q(".hp"),{{strokeDashoffset:0,duration:Math.min(d,3),ease:"none"}},t+0.1); }}
  if(k==="C"){{ const el=q(".cn"), n=+el.dataset.n; for(let j=1;j<=n;j++){{ tl.set(el,{{textContent:j}},t+(j-1)*Math.min(0.55,(d-0.6)/n)); tl.fromTo(q(".sh"),{{opacity:0.2}},{{opacity:1,duration:0.25}},t+(j-1)*Math.min(0.55,(d-0.6)/n)); }} }}
  if(k==="S"){{ tl.fromTo(q(".sv.dim"),{{opacity:0}},{{opacity:1,duration:0.5}},t+0.3); tl.fromTo(qa(".sv")[1],{{opacity:0,scale:0.8}},{{opacity:1,scale:1,duration:0.6}},t+1.8); }}
  if(k==="Q"){{ tl.fromTo(q(".qt"),{{opacity:0,y:20}},{{opacity:1,y:0,duration:0.8}},t+0.4); tl.fromTo(q(".quote"),{{x:0}},{{x:-30,duration:d,ease:"none"}},t); }}
}}
{chr(10).join(js)}
tl.fromTo("#grain",{{x:0,y:0}},{{x:-640,y:-560,duration:0.6,ease:"steps(7)",repeat:Math.ceil(T/0.6)}},0);
tl.set("#endc",{{autoAlpha:0}},0); tl.to("#endc",{{autoAlpha:1,duration:1}},T-3);
window.__timelines = window.__timelines || {{}}; window.__timelines["main"] = tl;
</script></body></html>'''
open("index.html", "w").write(page)
json.dump({"total": T, "chap_start": chap_start}, open("src/timing.json", "w"), indent=1)
print("built", len(BEATS), "shots", T, "s")
