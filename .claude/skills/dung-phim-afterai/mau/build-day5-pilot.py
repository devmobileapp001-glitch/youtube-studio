"""Cảnh thử "DAY 5" theo phong cách đối thủ (Day One / Monk Mode): nền tối, 1 nguồn sáng cam, cảnh 3–4 giây, chữ dẫn 2 nhịp.
Nhân vật: src/rig.js (Milo + NOVA thiết kế chuẩn). Chạy: python3 src/build.py"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RIG = (ROOT / "src" / "rig.js").read_text(encoding="utf-8")
LINE = "#3a3f4b"  # nét bối cảnh mảnh, xám tối

CSS = """
@font-face{font-family:'Chalk';src:local('Chalkboard SE Regular'),local('ChalkboardSE-Regular'),local('Chalkboard SE')}
@font-face{font-family:'Chalk';font-weight:700;src:local('Chalkboard SE Bold'),local('ChalkboardSE-Bold')}
@font-face{font-family:'Hand';src:local('Bradley Hand Bold'),local('BradleyHandITCTT-Bold'),local('Bradley Hand')}
#root{position:absolute;inset:0;overflow:hidden;background:#0f1114;font-family:'Chalk',sans-serif}
.cam,.shake{position:absolute;left:0;top:0;width:1920px;height:1080px}
.layer{position:absolute;left:0;top:0}
.chr{position:absolute;left:0;top:0;width:300px;height:620px}
.rim{filter:drop-shadow(2px 0 0 #59627a) drop-shadow(-2px 0 0 #59627a) drop-shadow(0 2px 0 #59627a) drop-shadow(0 -2px 0 #59627a)}
.hot{filter:drop-shadow(0 0 18px rgba(253,141,29,.75)) drop-shadow(0 0 4px rgba(255,180,90,.9))}
.pool{position:absolute;border-radius:50%;pointer-events:none}
.vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse 75% 70% at 50% 50%,rgba(0,0,0,0) 55%,rgba(0,0,0,.72) 100%)}
.narr{position:absolute;left:0;width:1920px;text-align:center;color:#e9e6df;font-size:52px;line-height:1.35}
.narr b{display:block;font-weight:700;color:#fff;font-size:58px}
.whisper{position:absolute;font-family:'Hand',cursive;color:#FF9A3C;font-size:58px;text-shadow:0 0 18px rgba(253,141,29,.8)}
.hud{position:absolute;left:70px;top:56px;font-size:30px;line-height:1.3;color:#8b92a3;letter-spacing:.06em}
.hud .n{color:#FFB35C}
"""


class Shot:
    def __init__(self, sid, start, dur):
        self.id, self.start, self.dur, self.html_, self.js = sid, start, dur, [], []

    def h(self, s):
        self.html_.append(s)

    def p(self, s):
        self.js.append(s)

    def out(self):
        return f"""<template>
<style>{CSS}</style>
<div id="root" data-composition-id="{self.id}" data-width="1920" data-height="1080" data-layout-allow-overflow data-layout-allow-overlap>
{chr(10).join(self.html_)}
</div>
<script>
(() => {{
{RIG}
R.breathe = (tl, id, t0, t1, amt = 0.014, cycle = 2.6) => {{
  const n = Math.max(1, Math.floor((t1 - t0) / cycle));
  tl.fromTo(`#${{id}}-svg`, {{ scaleY: 1 }}, {{ scaleY: 1 + amt, transformOrigin: "50% 100%", duration: cycle / 2, ease: "sine.inOut", yoyo: true, repeat: n * 2 - 1 }}, t0);
}};
R.drift = (tl, sel, t0, t1, ax = 6, ay = 4) => {{
  const k = Math.max(1, Math.floor((t1 - t0) / 1.7));
  tl.fromTo(sel, {{ x: -ax, y: 0 }}, {{ x: ax, duration: 1.7, ease: "sine.inOut", yoyo: true, repeat: k - 1 }}, t0);
  tl.fromTo(sel, {{ y: -ay }}, {{ y: ay, duration: 1.3, ease: "sine.inOut", yoyo: true, repeat: Math.max(0, Math.floor((t1 - t0) / 1.3) - 1) }}, t0);
}};
const tl = gsap.timeline({{ paused: true }});
{chr(10).join(self.js)}
window.__timelines["{self.id}"] = tl;
}})();
</script>
</template>
"""


def narr(s, l1, l2, t1, t2, tout, y=110):
    s.h(f'<div id="{s.id}-n" class="narr" style="top:{y}px"><span id="{s.id}-n1">{l1}</span><b id="{s.id}-n2">{l2}</b></div>')
    s.p(f'gsap.set(["#{s.id}-n1","#{s.id}-n2"],{{opacity:0}});')
    s.p(f'tl.fromTo("#{s.id}-n1",{{opacity:0,y:10}},{{opacity:1,y:0,duration:0.6,ease:"power2.out"}},{t1});')
    s.p(f'tl.fromTo("#{s.id}-n2",{{opacity:0,y:10}},{{opacity:1,y:0,duration:0.6,ease:"power2.out"}},{t2});')
    s.p(f'tl.to("#{s.id}-n",{{opacity:0,duration:0.35,ease:"power1.in"}},{tout});')


def office(pre):
    """Văn phòng tối: vài bàn xa nét mảnh, cửa sổ lớn có mưa, sàn; bàn chính ở x 1050–1550."""
    far = "".join(f'<g opacity="{op}"><rect x="{x}" y="{y}" width="{w}" height="10" fill="none" stroke="{LINE}" stroke-width="3"/>'
                  f'<rect x="{x + w * .3}" y="{y - h}" width="{w * .32}" height="{h * .7}" fill="#15181d" stroke="{LINE}" stroke-width="3"/>'
                  f'<line x1="{x + 8}" y1="{y + 10}" x2="{x + 8}" y2="{y + 60}" stroke="{LINE}" stroke-width="3"/>'
                  f'<line x1="{x + w - 8}" y1="{y + 10}" x2="{x + w - 8}" y2="{y + 60}" stroke="{LINE}" stroke-width="3"/></g>'
                  for x, y, w, h, op in [(120, 700, 260, 70, .55), (520, 690, 240, 64, .45), (1640, 700, 230, 66, .5)])
    rain = "".join(f'<line class="{pre}-rain" x1="{x}" y1="{y}" x2="{x - 6}" y2="{y + 34}" stroke="#4c5a78" stroke-width="2" opacity=".55"/>'
                   for x, y in [(700 + (i * 97) % 520, 160 + (i * 61) % 360) for i in range(26)])
    return f"""<svg class="layer" width="1920" height="1080" viewBox="0 0 1920 1080">
<rect x="-200" y="-200" width="2320" height="1480" fill="#101216"/>
<rect x="660" y="130" width="600" height="440" fill="#121826" stroke="{LINE}" stroke-width="4"/>
<line x1="960" y1="130" x2="960" y2="570" stroke="{LINE}" stroke-width="4"/><line x1="660" y1="350" x2="1260" y2="350" stroke="{LINE}" stroke-width="3"/>
<g opacity=".5">{"".join(f'<rect x="{x}" y="{y}" width="{w}" height="{570 - y}" fill="#171d2b"/>' for x, y, w in [(680, 420, 70), (770, 380, 50), (840, 450, 90), (990, 400, 60), (1070, 360, 80), (1170, 430, 70)])}
{"".join(f'<rect x="{x}" y="{y}" width="8" height="10" fill="#3d4a66"/>' for x, y in [(700, 440), (720, 470), (790, 400), (860, 470), (880, 500), (1010, 420), (1090, 390), (1110, 430), (1190, 450)])}</g>
<g clip-path="inset(0)">{rain}</g>
{far}
<line x1="-200" y1="830" x2="2120" y2="830" stroke="{LINE}" stroke-width="4"/>
</svg>"""


DESK_TOP = f"""<svg class="layer" width="1920" height="1080" viewBox="0 0 1920 1080">
<rect x="1350" y="610" width="200" height="136" rx="12" fill="#1b1d22" stroke="{LINE}" stroke-width="4"/>
<rect id="MON" x="1363" y="622" width="174" height="110" rx="6" fill="#FD8D1D"/>
<g opacity=".55">{"".join(f'<rect x="1378" y="{636 + i * 16}" width="{130 - (i * 37) % 60}" height="6" rx="3" fill="#7a3d06"/>' for i in range(6))}</g>
<rect x="1438" y="746" width="24" height="42" fill="#1b1d22" stroke="{LINE}" stroke-width="3"/>
</svg>"""
DESK_FRONT = f"""<svg class="layer" width="1920" height="1080" viewBox="0 0 1920 1080">
<rect x="1040" y="786" width="520" height="16" fill="#23262d" stroke="{LINE}" stroke-width="4"/>
<line x1="1060" y1="802" x2="1060" y2="830" stroke="{LINE}" stroke-width="5"/><line x1="1540" y1="802" x2="1540" y2="830" stroke="{LINE}" stroke-width="5"/>
<rect x="1250" y="772" width="130" height="14" rx="3" fill="#2a2d34" stroke="{LINE}" stroke-width="3"/>
<rect x="1080" y="752" width="34" height="34" rx="4" fill="#2a2d34" stroke="{LINE}" stroke-width="3"/>
</svg>"""
BOX = """<svg id="%s" class="layer" width="300" height="620" viewBox="0 0 300 620" style="overflow:visible">
<path d="M150 360 q-30 -70 -8 -110 q14 30 8 110 M150 360 q30 -60 64 -80 q-8 40 -64 80" fill="#3c6b3f" stroke="#16181d" stroke-width="6"/>
<rect x="166" y="300" width="56" height="70" rx="4" fill="#2a2d33" stroke="#16181d" stroke-width="6" transform="rotate(12 194 335)"/>
<rect x="60" y="350" width="180" height="120" rx="6" fill="#8a6440" stroke="#16181d" stroke-width="8"/>
<path d="M60 350 L40 318 L120 318 L132 350 M240 350 L262 320 L180 320 L168 350" fill="#9b7450" stroke="#16181d" stroke-width="7" stroke-linejoin="round"/>
<line x1="80" y1="398" x2="220" y2="398" stroke="#6e4f31" stroke-width="5"/>
</svg>"""


def pool(pid, x, y, w, h, color, op):
    return f'<div id="{pid}" class="pool" style="left:{x - w / 2}px;top:{y - h / 2}px;width:{w}px;height:{h}px;background:radial-gradient(closest-side,{color},rgba(0,0,0,0));opacity:{op}"></div>'


def wide(s, walk_out=False):
    """Toàn cảnh: Milo ôm thùng đứng trong bóng tối bên trái, NOVA gõ phím ở bàn sáng cam."""
    i = s.id
    s.h(f'<div id="{i}-cam" class="cam"><div id="{i}-sh" class="shake">')
    s.h(office(i))
    s.h(pool(f"{i}-glow", 1300, 700, 1100, 760, "rgba(253,141,29,.55)", .9))
    s.h(DESK_TOP)
    s.h(f'<div id="{i}-nova" class="chr hot">{RIG_NOVA}</div>')
    s.h(DESK_FRONT)
    s.h(pool(f"{i}-cold", 360, 690, 520, 520, "rgba(90,110,160,.22)", 1))
    s.h(f'<div id="{i}-milo" class="chr rim">{RIG_MILO}</div>')
    s.h(f'<div id="{i}-paper" class="layer"><svg width="60" height="70" viewBox="0 0 60 70"><rect x="4" y="4" width="50" height="62" fill="#f3e4cc" stroke="#16181d" stroke-width="4"/><path d="M14 22 H44 M14 34 H40 M14 46 H44" stroke="#b9a68a" stroke-width="4"/></svg></div>')
    s.h('</div></div><div class="vig"></div>')
    s.p(f'R.place(tl,"{i}-nova",1110,470,0.56); R.place(tl,"{i}-milo",330,458,0.6);')
    # Milo ôm thùng: 2 tay đưa ra trước, thùng che thân
    s.p(f'gsap.set("#{i}-milo-armL",{{rotation:-28,svgOrigin:"88 300"}}); gsap.set("#{i}-milo-armR",{{rotation:28,svgOrigin:"212 300"}});')
    s.p(f'document.querySelector("#{i}-milo-svg").insertAdjacentHTML("beforeend", `{BOX % (i + "-box")}`.replace(/^<svg[^>]*>|<\\/svg>$/g,""));')
    s.p(f'R.mouth(tl,"{i}-milo","sad",0); gsap.set("#{i}-milo-browsSad",{{opacity:1}}); gsap.set("#{i}-milo-brows",{{opacity:0}});')
    s.p(f'R.eyes(tl,"{i}-nova","happy",0); R.mouth(tl,"{i}-nova","grin",0);')
    # NOVA gõ phím: 2 tay nhịp so le
    s.p(f'tl.fromTo("#{i}-nova-armL",{{rotation:-30}},{{rotation:-22,svgOrigin:"96 264",duration:0.11,ease:"sine.inOut",yoyo:true,repeat:{int(s.dur / 0.11) - 1}}},0);')
    s.p(f'tl.fromTo("#{i}-nova-armR",{{rotation:-66}},{{rotation:-56,svgOrigin:"204 264",duration:0.13,ease:"sine.inOut",yoyo:true,repeat:{int(s.dur / 0.13) - 1}}},0.05);')
    s.p(f'R.hover(tl,"{i}-nova",0,{s.dur},4,0.9);')
    s.p(f'tl.fromTo("#{i}-glow",{{opacity:.8}},{{opacity:.95,duration:0.37,ease:"sine.inOut",yoyo:true,repeat:{int(s.dur / 0.37) - 1}}},0);')
    s.p(f'tl.fromTo(".{i}-rain",{{y:-40}},{{y:40,duration:0.5,ease:"none",repeat:{int(s.dur / 0.5)}}},0);')
    # giấy bay từ bàn NOVA
    s.p(f'tl.fromTo("#{i}-paper",{{x:1290,y:620,rotation:0,opacity:0}},{{keyframes:[{{x:1420,y:470,rotation:40,opacity:1,duration:0.5,ease:"power2.out"}},{{x:1560,y:560,rotation:110,opacity:0,duration:0.7,ease:"power1.in"}}]}},0.9);')
    s.p(f'R.breathe(tl,"{i}-milo",0,{s.dur});')
    s.p(f'R.blink(tl,"{i}-milo",[0.7,2.9]);')
    if walk_out:
        # Milo nhìn lần cuối rồi quay lưng đi vào bóng tối bên trái
        s.p(f'R.look(tl,"{i}-milo",10,-2,0.2);')
        s.p(f'tl.to("#{i}-milo-svg",{{scaleX:-1,transformOrigin:"50% 50%",duration:0.18,ease:"power2.inOut"}},1.0);')
        s.p(f'R.walk(tl,"{i}-milo",1.25,{s.dur - 1.35},330,-120,0.36);')
        s.p(f'R.frame(tl,"#{i}-cam",0,860,600,1.4); R.frame(tl,"#{i}-cam",0,820,600,1.3,{s.dur},"sine.inOut");')
    else:
        s.p(f'R.look(tl,"{i}-milo",9,-3,0.5); R.look(tl,"{i}-milo",4,2,2.4,0.3);')
        s.p(f'R.frame(tl,"#{i}-cam",0,880,600,1.3); R.frame(tl,"#{i}-cam",0,860,630,1.4,{s.dur},"sine.inOut");')
    s.p(f'R.drift(tl,"#{i}-sh",0,{s.dur},4,3);')


RIG_MILO = "${R.milo(ID_MILO)}"
RIG_NOVA = "${R.nova(ID_NOVA)}"

shots = []

# 1. Màn đen + chữ dẫn
s = Shot("s1", 0, 3.4)
narr(s, "He trained it for five days.", "It learned everything.", 0.35, 1.55, 3.0, y=430)
shots.append(s)

# 2. Toàn cảnh + bộ đếm
s = Shot("s2", 3.4, 4.2)
wide(s)
s.h('<div id="s2-hud" class="hud">MILO&nbsp;&nbsp;<span>0</span><br>NOVA&nbsp;&nbsp;<span id="s2-cnt" class="n">4,612</span></div>')
s.p('const c={v:4612}; tl.to(c,{v:4812,duration:4.0,ease:"none",onUpdate:()=>{document.querySelector("#s2-cnt").textContent=Math.round(c.v).toLocaleString("en-US");}},0);')
shots.append(s)

# 3. Cận cảnh biển tên
s = Shot("s3", 7.6, 3.0)
s.h(f"""<div id="s3-cam" class="cam"><div id="s3-sh" class="shake">
<svg class="layer" width="1920" height="1080" viewBox="0 0 1920 1080">
<rect width="1920" height="1080" fill="#0f1114"/>
<rect x="-50" y="620" width="2020" height="520" fill="#2a221b"/><line x1="-50" y1="620" x2="1970" y2="620" stroke="#4a3b2c" stroke-width="5"/>
</svg>
{pool("s3-glow", 1500, 520, 1700, 1100, "rgba(253,141,29,.5)", 1)}
<svg id="s3-mug" class="layer" width="1920" height="1080" viewBox="0 0 1920 1080"><path d="M300 470 L420 470 L410 650 L310 650 Z" fill="#cfc4b4" stroke="#16181d" stroke-width="8"/><path d="M420 510 q60 10 40 70 q-10 30 -45 30" fill="none" stroke="#16181d" stroke-width="10"/></svg>
<div id="s3-plate1" class="layer" style="left:0;top:0"><svg width="560" height="200" viewBox="0 0 560 200"><path d="M20 180 L60 30 L500 30 L540 180 Z" fill="#6e4f31" stroke="#16181d" stroke-width="8" stroke-linejoin="round"/><text x="280" y="140" text-anchor="middle" font-family="Chalk" font-weight="700" font-size="92" fill="#f4ede0">MILO</text></svg></div>
<div id="s3-plate2" class="layer" style="left:0;top:0"><svg width="560" height="200" viewBox="0 0 560 200"><path d="M20 180 L60 30 L500 30 L540 180 Z" fill="#1b1d22" stroke="#FD8D1D" stroke-width="8" stroke-linejoin="round"/><text x="280" y="140" text-anchor="middle" font-family="Chalk" font-weight="700" font-size="92" fill="#FFB35C">NOVA</text></svg></div>
<div id="s3-hand" class="layer hot" style="left:0;top:0"><svg width="900" height="300" viewBox="0 0 900 300" overflow="visible">
<line x1="900" y1="150" x2="230" y2="150" stroke="#16181d" stroke-width="96" stroke-linecap="round"/><line x1="900" y1="150" x2="230" y2="150" stroke="#FD8D1D" stroke-width="66" stroke-linecap="round"/>
<circle cx="520" cy="150" r="40" fill="#2B2A35" stroke="#16181d" stroke-width="8"/>
<circle cx="200" cy="150" r="62" fill="#2B2A35" stroke="#16181d" stroke-width="10"/>
<path d="M150 110 q-50 -10 -70 20 M140 150 q-60 0 -80 30 M150 190 q-40 20 -50 50" stroke="#2B2A35" stroke-width="34" stroke-linecap="round" fill="none"/>
</svg></div>
</div></div><div class="vig"></div>""")
s.p('gsap.set("#s3-plate1",{x:680,y:520}); gsap.set("#s3-plate2",{x:2100,y:520}); gsap.set("#s3-hand",{x:2100,y:480});')
s.p('tl.to("#s3-hand",{x:1060,y:470,duration:0.55,ease:"power3.out"},0.55);')
s.p('tl.to(["#s3-hand","#s3-plate1"],{x:"+=1300",duration:0.5,ease:"power2.in"},1.25);')
s.p('tl.set("#s3-hand",{x:2100},1.8); tl.set("#s3-plate2",{x:2100},1.8);')
s.p('tl.to(["#s3-hand","#s3-plate2"],{x:(i)=>i?680:1060,duration:0.5,ease:"power3.out"},1.82);')
s.p('tl.fromTo("#s3-plate2",{y:500},{y:520,duration:0.18,ease:"bounce.out"},2.3);')
s.p('tl.to("#s3-hand",{x:2300,duration:0.4,ease:"power2.in"},2.45);')
s.p('R.frame(tl,"#s3-cam",0,960,600,1.0); R.frame(tl,"#s3-cam",0,960,640,1.08,3.0,"sine.inOut"); R.drift(tl,"#s3-sh",0,3.0,3,2);')
shots.append(s)

# 4. Cận mặt Milo
s = Shot("s4", 10.6, 3.8)
s.h(f"""<div id="s4-cam" class="cam"><div id="s4-sh" class="shake">
<svg class="layer" width="1920" height="1080"><rect width="1920" height="1080" fill="#0d1016"/></svg>
{pool("s4-bok1", 1500, 380, 260, 260, "rgba(253,141,29,.45)", 1)}{pool("s4-bok2", 1720, 640, 180, 180, "rgba(253,141,29,.35)", 1)}{pool("s4-bok3", 1380, 760, 120, 120, "rgba(255,180,90,.35)", 1)}
<div id="s4-milo" class="chr rim">{RIG_MILO}</div>
{pool("s4-warm", 1260, 420, 1100, 1300, "rgba(253,141,29,.42)", 1)}
<div id="s4-w" class="whisper" style="left:1180px;top:200px;transform:rotate(-4deg)">thanks for the<br>training data :)</div>
</div></div><div class="vig"></div>""")
s.p('R.place(tl,"s4-milo",520,120,2.15); gsap.set("#s4-milo-armL,#s4-milo-armR",{rotation:0});')
s.p('gsap.set("#s4-w",{opacity:0}); gsap.set("#s4-warm",{mixBlendMode:"screen"});')
s.p('R.mouth(tl,"s4-milo","neutral",0); R.look(tl,"s4-milo",14,-2,0.35,0.25);')
s.p('R.blink(tl,"s4-milo",[1.0]);')
s.p('tl.to("#s4-milo-brows",{opacity:0,duration:0.2},1.25); tl.to("#s4-milo-browsSad",{opacity:1,duration:0.2},1.25);')
s.p('R.mouth(tl,"s4-milo","wobble",1.45); R.pupilSize(tl,"s4-milo",1.12,1.45,0.4);')
s.p('tl.fromTo("#s4-w",{opacity:0,y:8},{opacity:1,y:0,duration:0.5,ease:"power2.out"},1.55);')
s.p('tl.fromTo("#s4-milo-tear",{opacity:0,y:-6},{opacity:1,y:0,duration:0.3},2.1); tl.to("#s4-milo-tear",{y:38,duration:1.2,ease:"power1.in"},2.4);')
s.p('tl.fromTo("#s4-warm",{opacity:.85},{opacity:1,duration:0.33,ease:"sine.inOut",yoyo:true,repeat:10},0);')
s.p('R.breathe(tl,"s4-milo",0,3.8,0.01); R.tilt(tl,"s4-milo",-3,1.4,0.8);')
s.p('R.frame(tl,"#s4-cam",0,860,560,1.0); R.frame(tl,"#s4-cam",0,820,520,1.07,3.8,"sine.inOut"); R.drift(tl,"#s4-sh",0,3.8,5,4);')
shots.append(s)

# 5. Cận NOVA
s = Shot("s5", 14.4, 2.6)
s.h(f"""<div id="s5-cam" class="cam"><div id="s5-sh" class="shake">
<svg class="layer" width="1920" height="1080"><rect width="1920" height="1080" fill="#140d08"/></svg>
{pool("s5-halo", 960, 520, 1300, 1100, "rgba(253,141,29,.5)", 1)}
{"".join(pool(f"s5-b{k}", x, y, r, r, "rgba(255,170,80,.4)", 1) for k, (x, y, r) in enumerate([(260, 300, 160), (420, 820, 110), (1600, 260, 140), (1720, 760, 190), (1380, 140, 90)]))}
<div id="s5-nova" class="chr hot">{RIG_NOVA}</div>
</div></div><div class="vig"></div>""")
s.p('R.place(tl,"s5-nova",640,130,2.1); R.eyes(tl,"s5-nova","happy",0); R.mouth(tl,"s5-nova","grin",0);')
s.p('R.arm(tl,"s5-nova","R",-150,0.25,0.35,"back.out(1.6)");')
s.p('tl.to("#s5-nova-armR",{rotation:-125,svgOrigin:"204 264",duration:0.22,ease:"sine.inOut",yoyo:true,repeat:5},0.62);')
s.p('R.tilt(tl,"s5-nova",6,0.3,0.4); R.hover(tl,"s5-nova",0,2.6,8,1.0);')
s.p('R.frame(tl,"#s5-cam",0,960,540,1.04); R.frame(tl,"#s5-cam",0,960,560,1.0,2.6,"sine.out"); R.drift(tl,"#s5-sh",0,2.6,4,3);')
shots.append(s)

# 6. Toàn cảnh lặp lại: Milo quay lưng đi
s = Shot("s6", 17.0, 4.4)
wide(s, walk_out=True)
narr(s, "On Day 1, he did everything.", "On Day 5, he did nothing.", 0.5, 1.8, 4.0, y=90)
shots.append(s)

# 7. Màn kết
s = Shot("s7", 21.4, 4.4)
s.h("""<div id="s7-t" style="position:absolute;left:0;top:360px;width:1920px;text-align:center;color:#f4f1ea;font-weight:700;font-size:190px">DAY 5.</div>
<svg class="layer" width="1920" height="1080"><path id="s7-u" d="M700 640 Q960 668 1220 632" fill="none" stroke="#FD8D1D" stroke-width="12" stroke-linecap="round"/></svg>
<div id="s7-q" style="position:absolute;left:0;top:700px;width:1920px;text-align:center;color:#FFB35C;font-size:54px">Which day are you on?</div>""")
s.p('gsap.set("#s7-u",{strokeDasharray:560,strokeDashoffset:560}); gsap.set(["#s7-t","#s7-q"],{opacity:0});')
s.p('tl.fromTo("#s7-t",{opacity:0,scale:1.06},{opacity:1,scale:1,duration:0.6,ease:"power2.out"},0.2);')
s.p('tl.to("#s7-u",{strokeDashoffset:0,duration:0.6,ease:"power2.inOut"},0.85);')
s.p('tl.fromTo("#s7-q",{opacity:0,y:8},{opacity:1,y:0,duration:0.5,ease:"power2.out"},1.6);')
shots.append(s)

TOTAL = 25.8
comp = ROOT / "compositions"
for s in shots:
    html = s.out()
    # mỗi cảnh: id nhân vật cố định theo cảnh
    html = html.replace("${R.milo(ID_MILO)}", "").replace("${R.nova(ID_NOVA)}", "")
    inject = "".join(f'document.querySelector("#{s.id}-{k}").innerHTML = R.{k}("{s.id}-{k}");' for k in ("milo", "nova") if f'id="{s.id}-{k}"' in html)
    html = html.replace("const tl = gsap.timeline", inject + "\nconst tl = gsap.timeline", 1)
    (comp / f"{s.id}.html").write_text(html, encoding="utf-8")

SFX = [(3.5, "click-soft", .25), (3.75, "click-soft", .2), (4.1, "click-soft", .22), (5.2, "click-soft", .2),
       (8.15, "whoosh-short", .45), (9.4, "click-soft", .55), (12.15, "notification", .3), (14.65, "pop", .35),
       (17.0, "whoosh-short", .3), (21.6, "impact-bass-1", .55)]
import subprocess
DUR = {f: float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(ROOT / "assets/sfx" / f"{f}.mp3")],
                               capture_output=True, text=True).stdout) for f in {x[1] for x in SFX}}
hosts = "\n".join(f'      <div id="{s.id}" data-composition-id="{s.id}" data-composition-src="compositions/{s.id}.html" data-start="{s.start}" '
                  f'data-duration="{s.dur}" data-track-index="1" data-track-kind="graphics" data-width="1920" data-height="1080"></div>' for s in shots)
audio = "\n".join(f'      <audio id="sfx{k}" class="clip" src="assets/sfx/{f}.mp3" data-start="{t}" data-duration="{min(DUR[f], TOTAL - t):.2f}" data-track-index="{10 + k % 3}" data-volume="{v}"></audio>'
                  for k, (t, f, v) in enumerate(SFX))
(ROOT / "index.html").write_text(f"""<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: 1920px; height: 1080px; overflow: hidden; background: #0f1114; }}
      #root {{ position: relative; width: 100%; height: 100%; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{TOTAL}" data-width="1920" data-height="1080">
{hosts}
      <!-- Nhạc: Kayak (The Grey Room / Density & Time), Thư viện âm thanh YouTube, giấy phép YouTube -->
      <audio id="mSad" class="clip" src="assets/music/sad.mp3" data-start="0" data-duration="{TOTAL}" data-media-start="2.5" data-track-index="20" data-volume="0.85" data-fade-in="1.2" data-fade-out="1.5"></audio>
{audio}
    </div>
    <script>
      window.__timelines["main"] = gsap.timeline({{ paused: true }});
    </script>
  </body>
</html>
""", encoding="utf-8")
print(len(shots), "cảnh,", len(SFX), "SFX")
