#!/usr/bin/env python3
"""Dựng NHỊP NHANH (người dùng 30/11/2026: dẫn chuyện nhanh, chuyển cảnh nhanh, cuốn hút).
Chỉ clip Muse (M) và ảnh Muse (G). Không thẻ/chữ trên hình, chỉ phụ đề.
Mỗi câu chia thành các đoạn ~SEG giây, cắt thẳng; mỗi đoạn một biến thể khung (zoom/lệch) và, với clip, một đoạn thời gian khác.
Chạy trong film/: D1=<giây nhạc chính> python3 <SK>/build_fast.py"""
import json, sys, html, pathlib, os, subprocess
sys.path.insert(0, 'src')
from beats import BEATS, GAP, TITLE
LANG = os.environ.get('LANG_VO', 'en-ai')
VO = {x['id']: x for x in json.load(open(f'../vo-lines-{LANG}.json'))}
VODIR = f'assets/vo-{LANG}'
MEDIA = json.load(open('assets/media-map.json'))
SEG = float(os.environ.get('SEG', '2.8'))
SFX = {"tick": ("tick.wav", 3.0, .45), "tick_stop": ("tick_stop.wav", 2.1, .45), "heart": ("heart.wav", 3.2, .9),
       "glitch": ("glitch-1.mp3", .8, .4), "drone_hit": ("drone_hit.wav", 2.5, .8), "paper": ("paper.wav", .4, .35),
       "stinger": ("stinger.wav", 2.5, .7), "whoosh": ("whoosh-short.mp3", .57, .5)}
VAR = [(1.00, 0, 0), (1.22, -4, -3), (1.38, 5, 3), (1.12, 4, -4), (1.30, -5, 4)]  # (scale, x%, y%)
e = html.escape

def dur_of(f):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)

def fit_clip(src, need):
    out = src.replace('.mp4', f'-fit{int(need*10)}.mp4')
    if pathlib.Path(out).exists(): return out
    d = dur_of(src); k = min(1.25, max(1.0, need / d)); pad = max(0, need - d * k) + 0.5
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-vf', f'setpts={k}*PTS,tpad=stop_mode=clone:stop_duration={pad:.2f}', '-an', '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', out], check=True)
    return out

shots, subs, audio, js = [], [], [], []
t = 0.4; sfx_track = 0; chap_start = {}; vid_track = 0
for i, (c, text, v, sfx) in enumerate(BEATS):
    vo = VO[f"vo{i:02d}"]; vd = vo['dur']
    lead = 0.08; dur = round(lead + vd + GAP[c], 2)
    chap_start.setdefault(c, t)
    n = max(1, round(dur / SEG)); sl = dur / n
    k_type = v[0]; num = MEDIA[k_type][v[1]]
    if k_type == 'M':
        src = f"assets/muse/clip{num:02d}.mp4"
        clen = dur_of(src) if pathlib.Path(src).exists() else 10.0
        span = max(clen - sl, 0.1)
    for k in range(n):
        st = round(t + k * sl, 3); sid = f"s{i}_{k}"
        sc, x, y = VAR[(i + k) % len(VAR)] if k else VAR[0] if i % 2 == 0 else VAR[3]
        tf = f"transform:scale({sc}) translate({x}%,{y}%)"
        if k_type == 'M' and pathlib.Path(src).exists():
            ms = round((k * sl * 1.1 + (i % 3) * 0.7) % span, 2)
            fs = fit_clip(src, ms + sl + 1.0) if ms + sl + 0.5 > clen else src
            vid_track = 1 - vid_track
            inner = f'<video id="v{sid}" class="clip mvid" src="{fs}" muted playsinline data-start="{st:.3f}" data-duration="{sl+0.05:.3f}" data-media-start="{ms:.2f}" data-track-index="{30+vid_track}" data-volume="0" style="{tf}"></video>'
        elif k_type == 'G' and pathlib.Path(f"assets/gpt/img{num:02d}.png").exists():
            inner = f'<div class="kb"><img class="real" src="assets/gpt/img{num:02d}.png" style="{tf}"/></div>'
        else:
            inner = f'<div class="ph"><div class="kw">{e(k_type)}{num:02d}</div></div>'
        shots.append(f'<div class="shot" id="{sid}">{inner}</div>')
        js.append(f'tl.set("#{sid}",{{autoAlpha:0}},0);tl.set("#{sid}",{{autoAlpha:1}},{st:.3f});tl.set("#{sid}",{{autoAlpha:0}},{st+sl:.3f});')
        js.append(f'tl.fromTo("#{sid} .kb, #{sid} video",{{scale:1}},{{scale:1.07,duration:{sl:.3f},ease:"none"}},{st:.3f});')
        if k:  # chớp sáng rất ngắn ở mỗi lần cắt trong câu
            js.append(f'tl.fromTo("#flash",{{autoAlpha:0.22}},{{autoAlpha:0,duration:0.12}},{st:.3f});')
    subs.append(f'<div class="subt" id="t{i}">{e(text)}</div>')
    js.append(f'tl.set("#t{i}",{{autoAlpha:0}},0);tl.set("#t{i}",{{autoAlpha:1}},{t+lead:.3f});tl.set("#t{i}",{{autoAlpha:0}},{t+dur:.3f});')
    audio.append(f'<audio id="vo{i:02d}" class="clip" src="{VODIR}/vo{i:02d}.wav" data-start="{t+lead:.2f}" data-duration="{vd}" data-track-index="2" data-volume="1"></audio>')
    for s in sfx:
        f, d, vol = SFX[s]; sfx_track = (sfx_track + 1) % 4
        audio.append(f'<audio id="fx{i}{s}" class="clip" src="assets/sfx/{f}" data-start="{t:.2f}" data-duration="{d}" data-track-index="{10+sfx_track}" data-volume="{vol}"></audio>')
    t += dur
T = round(t + 2.0, 2)
ce = chap_start["end"]
D1 = float(os.environ.get('D1', '170'))
pos, ms_, tr = 0.0, 0.0, 20
while pos < ce + 1:  # nhạc chính lặp tới chương kết
    d = min(D1 - ms_, ce + 1 - pos)
    audio.append(f'<audio id="m{tr}" class="clip" src="assets/music/lyria-main.mp3" data-start="{pos:.2f}" data-duration="{d:.2f}" data-media-start="{ms_:.2f}" data-track-index="{tr}" data-volume="0.2" data-fade-in="2" data-fade-out="3"></audio>')
    tr += 1
    if pos + d >= ce + 1 - 0.01: break
    pos += d - 3; ms_ = 20.0
audio.append(f'<audio id="mend" class="clip" src="assets/music/lyria-end.mp3" data-start="{ce-1:.2f}" data-duration="{T-ce+1:.2f}" data-media-start="0" data-track-index="{tr}" data-volume="0.24" data-fade-in="2" data-fade-out="2"></audio>')

page = f'''<!doctype html>
<html lang="en"><head><meta charset="UTF-8"/><meta name="viewport" content="width=1920, height=1080"/>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/gsap.min.js"></script>
<style>
*{{margin:0;padding:0;box-sizing:border-box}}
html,body{{width:1920px;height:1080px;overflow:hidden;background:#06070b;color:#e9e6df;font-family:"Helvetica Neue",Arial,sans-serif}}
#root{{position:relative;width:100%;height:100%;overflow:hidden}}
.shot{{position:absolute;inset:0;visibility:hidden;opacity:0;overflow:hidden}}
.mvid{{position:absolute;left:0;top:0;width:1920px;height:1080px;object-fit:cover}}
.kb{{position:absolute;inset:0}} .real{{position:absolute;left:0;top:0;width:1920px;height:1080px;object-fit:cover;filter:contrast(1.05)}}
.ph{{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 55%,#2a2218 0%,#0a0806 70%)}}
.kw{{position:absolute;left:0;right:0;top:480px;text-align:center;font-size:90px;color:rgba(233,230,223,.25)}}
.subt{{position:absolute;left:220px;right:220px;bottom:110px;text-align:center;font-size:40px;font-weight:600;line-height:1.28;color:#fff;text-shadow:0 2px 10px #000,0 0 3px #000;visibility:hidden;opacity:0}}
#flash{{position:absolute;inset:0;background:#fff;opacity:0;visibility:hidden;pointer-events:none}}
#grain{{position:absolute;left:0;top:0;width:2600px;height:1700px;background:url(assets/grain.png);opacity:.07;pointer-events:none;mix-blend-mode:screen}}
#vig{{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 50%,transparent 55%,rgba(0,0,0,.7) 100%);pointer-events:none}}
.lb{{position:absolute;left:0;right:0;height:60px;background:#000}} #lbt{{top:0}} #lbb{{bottom:0}}
#endc{{position:absolute;inset:0;background:#000;opacity:0;visibility:hidden}}
</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{T}" data-width="1920" data-height="1080">
{chr(10).join(shots)}
<div id="flash"></div><div id="grain"></div><div id="vig"></div><div class="lb" id="lbt"></div><div class="lb" id="lbb"></div>
{chr(10).join(subs)}
<div id="endc"></div>
{chr(10).join(audio)}
</div>
<script>
const tl = gsap.timeline({{paused:true}});
const T={T};
{chr(10).join(js)}
tl.fromTo("#grain",{{x:0,y:0}},{{x:-640,y:-560,duration:0.6,ease:"steps(7)",repeat:Math.ceil(T/0.6)}},0);
tl.set("#endc",{{autoAlpha:0}},0); tl.to("#endc",{{autoAlpha:1,duration:1}},T-2);
window.__timelines = window.__timelines || {{}}; window.__timelines["main"] = tl;
</script></body></html>'''
open("index.html", "w").write(page)
json.dump({"total": T, "chap_start": chap_start, "cuts": len(shots)}, open("src/timing.json", "w"), indent=1)
print("built", len(BEATS), "beats,", len(shots), "cuts,", T, "s")
