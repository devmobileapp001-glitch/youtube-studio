"""Video 3 bản điện ảnh: "5 Days Until AI Took My Job" theo knowledge/thuong-hieu/phong-cach-dung-phim.md.
Nền tối, 1 ánh cam (AI), cắt 2–5 giây, góc nhìn thứ nhất / qua vai / camera sau màn hình, 3 lớp chiều sâu.
Mỗi chương = 1 composition; mỗi cảnh = 1 clip con có timeline riêng gắn vào timeline chương.
Chạy: python3 src/build.py"""
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RIG = (ROOT / "src" / "rig.js").read_text(encoding="utf-8") + "\n" + (ROOT / "src" / "rig_extra.js").read_text(encoding="utf-8")
LINE, INK, OR = "#3a3f4b", "#16181d", "#FD8D1D"
SFX = []

CSS = """
@font-face{font-family:'Chalk';src:local('Chalkboard SE Regular'),local('ChalkboardSE-Regular'),local('Chalkboard SE')}
@font-face{font-family:'Chalk';font-weight:700;src:local('Chalkboard SE Bold'),local('ChalkboardSE-Bold')}
@font-face{font-family:'Hand';src:local('Bradley Hand Bold'),local('BradleyHandITCTT-Bold'),local('Bradley Hand')}
#root{position:absolute;inset:0;overflow:hidden;background:#0f1114;font-family:'Chalk',sans-serif}
.shot{position:absolute;inset:0;overflow:hidden;background:#0f1114}
.cam,.sh,.lay{position:absolute;left:0;top:0;width:1920px;height:1080px}
.bg{filter:blur(2.5px)}.fg{filter:blur(8px)}
.mem{filter:grayscale(1) brightness(.75) contrast(1.1)}
.chr{position:absolute;left:0;top:0;width:300px;height:620px}
.rim{filter:drop-shadow(2px 0 0 #59627a) drop-shadow(-2px 0 0 #59627a) drop-shadow(0 2px 0 #59627a) drop-shadow(0 -2px 0 #59627a)}
.hot{filter:drop-shadow(0 0 18px rgba(253,141,29,.75)) drop-shadow(0 0 4px rgba(255,180,90,.9))}
.dim{filter:brightness(.55)}
.pool{position:absolute;border-radius:50%;pointer-events:none}
.vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse 75% 70% at 50% 50%,rgba(0,0,0,0) 55%,rgba(0,0,0,.72) 100%)}
.narr{position:absolute;left:0;width:1920px;text-align:center;color:#e9e6df;font-size:54px;line-height:1.35;text-shadow:0 2px 12px #000}
.narr b{display:block;font-weight:700;color:#fff;font-size:60px}
.whisper{position:absolute;font-family:'Hand',cursive;color:#FF9A3C;font-size:58px;text-shadow:0 0 18px rgba(253,141,29,.8)}
.card{position:absolute;left:0;width:1920px;text-align:center;color:#f4f1ea;font-weight:700;font-size:190px;top:330px}
.cardsub{position:absolute;left:0;width:1920px;text-align:center;top:690px;font-size:40px;letter-spacing:.08em;color:#8b92a3}
.cardsub i{font-style:normal;color:#FFB35C}
.lbl{position:absolute;font-family:Nunito,sans-serif;font-weight:800;font-size:30px;color:#FFB35C;background:#16181d;border:3px solid #FD8D1D;border-radius:14px;padding:2px 14px;white-space:nowrap}
.bw{position:absolute;transform:translate(-50%,-100%)}
.bi{position:relative;background:#f7f3ea;border:5px solid #16181d;border-radius:40px;padding:16px 32px 18px;font-weight:700;font-size:46px;line-height:1.15;color:#16181d;text-align:center;max-width:780px;width:max-content}
.bi:before{content:"";position:absolute;left:calc(50% - 18px);bottom:-30px;border:18px solid transparent;border-top:26px solid #16181d;border-bottom:0}
.bi:after{content:"";position:absolute;left:calc(50% - 11px);bottom:-20px;border:11px solid transparent;border-top:18px solid #f7f3ea;border-bottom:0}
.nova .bi{background:#16181d;border-color:#FD8D1D;color:#FDE14F}
.nova .bi:before{border-top-color:#FD8D1D}.nova .bi:after{border-top-color:#16181d}
.think .bi{border-radius:70px;font-style:italic;background:#e9e6df}
.think .bi:before,.think .bi:after{border:0;width:28px;height:28px;border-radius:50%;background:#e9e6df;box-shadow:0 0 0 5px #16181d;left:calc(50% - 50px);bottom:-44px}
.think .bi:after{width:15px;height:15px;left:calc(50% - 74px);bottom:-70px}
.scr{position:absolute;left:240px;top:90px;width:1440px;height:780px;border-radius:10px;overflow:hidden;font-family:Nunito,sans-serif;color:#1d2230}
.row{display:flex;gap:28px;align-items:center;border-bottom:3px solid #d6dbe4;padding:18px 34px;font-size:32px;font-weight:700;white-space:nowrap}
.row i{font-style:normal;color:#7c8597;font-weight:600}
.win{position:absolute;background:#f4f1ea;border-radius:16px;border:5px solid #16181d;overflow:hidden}
.bar{height:20px;border-radius:10px;background:#d8d2c6;margin:16px 26px}.bar b{display:block;height:100%;border-radius:10px;background:#FD8D1D;width:0}
"""


def pool(pid, x, y, w, h, color, op=1):
    return (f'<div id="{pid}" class="pool" style="left:{x - w / 2}px;top:{y - h / 2}px;width:{w}px;height:{h}px;'
            f'background:radial-gradient(closest-side,{color},rgba(0,0,0,0));opacity:{op}"></div>')


def svg(inner, cls="lay"):
    return f'<svg class="{cls}" width="1920" height="1080" viewBox="0 0 1920 1080" overflow="visible">{inner}</svg>'


KIND = {"milo": "R.milo", "nova": "R.nova", "back": "R.miloBack", "hands": "R.povHands"}


def set0(js):
    """tl.set(..., 0) -> gsap.set(...): trạng thái đầu cảnh áp dụng ngay, không trễ 1 khung hình."""
    out, i = [], 0
    while True:
        j = js.find("tl.set(", i)
        if j < 0:
            out.append(js[i:]); break
        depth, k = 0, j + 6
        while True:
            ch = js[k]
            if ch in "([{": depth += 1
            elif ch in ")]}":
                depth -= 1
                if depth == 0: break
            k += 1
        args = js[j + 7:k]
        if args.rstrip().endswith(",0"):
            out.append(js[i:j] + "gsap.set(" + args.rstrip()[:-2] + ")")
        else:
            out.append(js[i:k + 1])
        i = k + 1
    return "".join(out)


class Sh:
    def __init__(self, ch, n, t0, d):
        self.ch, self.t0, self.d = ch, t0, d
        self.id = f"{ch.id}s{n}"
        self.bg, self.mid, self.fg, self.over, self.js, self.inj = [], [], [], [], [], []
        self.cls, self.k = "", 0

    def c(self, kind, x, y, s, layer="mid", cls="rim", name=None):
        self.k += 1
        cid = f"{self.id}{name or kind}{self.k}"
        w, h = (1920, 420) if kind == "hands" else (300, 620)
        getattr(self, layer).append(f'<div id="{cid}" class="chr {cls}" style="width:{w}px;height:{h}px"></div>')
        fn = 'R.person' if kind == "boss" else KIND[kind]
        self.inj.append(f'document.querySelector("#{cid}").innerHTML = {fn}("{cid}"{", true" if kind == "boss" else ""});')
        self.p(f'R.place(tl,"{cid}",{x},{y},{s});')
        return cid

    def p(self, js):
        self.js.append(js.replace("$S", self.id))

    def sfx(self, t, f, v=0.3):
        SFX.append((round(self.ch.start + self.t0 + t, 2), f, v))

    def bub(self, text, x, y, a, b, kind="", snd=True, layer="over"):
        self.k += 1
        bid = f"{self.id}b{self.k}"
        getattr(self, layer).append(f'<div id="{bid}" class="bw {kind}" style="left:{x}px;top:{y}px"><div class="bi">{text}</div></div>')
        self.p(f'tl.set("#{bid}",{{opacity:0}},0);'
               f'tl.fromTo("#{bid} .bi",{{scale:.85,opacity:0}},{{scale:1,opacity:1,duration:.2,ease:"back.out(2)"}},{a});'
               f'tl.set("#{bid}",{{opacity:1}},{a});tl.to("#{bid}",{{opacity:0,duration:.15}},{b - 0.15});')
        if snd:
            self.sfx(a, "pop" if self.k % 2 else "click-soft", 0.3)

    def narr(self, l1, l2, a, b, out, y=110):
        nid = f"{self.id}n"
        self.over.append(f'<div id="{nid}" class="narr" style="top:{y}px"><span id="{nid}1">{l1}</span><b id="{nid}2">{l2}</b></div>')
        self.p(f'tl.set(["#{nid}1","#{nid}2"],{{opacity:0}},0);'
               f'tl.fromTo("#{nid}1",{{opacity:0,y:10}},{{opacity:1,y:0,duration:.6,ease:"power2.out"}},{a});'
               f'tl.fromTo("#{nid}2",{{opacity:0,y:10}},{{opacity:1,y:0,duration:.6,ease:"power2.out"}},{b});'
               f'tl.to("#{nid}",{{opacity:0,duration:.35}},{out});')

    def whisper(self, text, x, y, a, rot=-4):
        wid = f"{self.id}w"
        self.over.append(f'<div id="{wid}" class="whisper" style="left:{x}px;top:{y}px;transform:rotate({rot}deg)">{text}</div>')
        self.p(f'tl.set("#{wid}",{{opacity:0}},0);tl.fromTo("#{wid}",{{opacity:0,y:8}},{{opacity:1,y:0,duration:.5,ease:"power2.out"}},{a});')

    def html(self):
        return (f'<div id="{self.id}" class="shot {self.cls}">'
                f'<div id="{self.id}-cam" class="cam"><div id="{self.id}-sh" class="sh">'
                f'<div id="{self.id}-bg" class="lay bg">{"".join(self.bg)}</div>'
                f'<div id="{self.id}-mid" class="lay">{"".join(self.mid)}</div>'
                f'<div id="{self.id}-fg" class="lay fg">{"".join(self.fg)}</div>'
                f'</div></div><div class="vig"></div>{"".join(self.over)}</div>')

    def script(self):
        return ("\n".join(self.inj) + "\nconst tl = gsap.timeline({ paused: true });\n" + set0("\n".join(self.js)) +
                f'\nwindow.__timelines["{self.id}"] = tl;')

    def comp(self):
        return f"""<template>
<style>{CSS}</style>
<div id="root" data-composition-id="{self.id}" data-width="1920" data-height="1080" data-layout-allow-overflow data-layout-allow-overlap data-layout-allow-occlusion>
{self.html()}
</div>
<script>
(() => {{
{RIG}
{self.script()}
}})();
</script>
</template>
"""


class Ch:
    def __init__(self, n, start, dur):
        self.id, self.start, self.dur, self.cur, self.shots = f"c{n}", start, dur, 0.0, []

    def shot(self, d):
        s = Sh(self, len(self.shots) + 1, round(self.cur, 2), d)
        self.cur += d
        self.shots.append(s)
        return s

    def out(self):
        assert abs(self.cur - self.dur) < 0.01, (self.id, self.cur, self.dur)
        return f"""<template>
<style>{CSS}</style>
<div id="root" data-composition-id="{self.id}" data-width="1920" data-height="1080" data-layout-allow-overflow data-layout-allow-overlap data-layout-allow-occlusion>
{chr(10).join(s.html() for s in self.shots)}
</div>
<script>
(() => {{
{RIG}
const TL = gsap.timeline({{ paused: true }});
{chr(10).join(s.script() for s in self.shots)}
window.__timelines["{self.id}"] = TL;
}})();
</script>
</template>
"""


# ================= bối cảnh =================
SKY = {"morning": ("#22314d", "#4d6385"), "day": ("#26324a", "#3d4e6d"), "evening": ("#3a2638", "#8a4f3e"),
       "night": ("#0b1120", "#141d33"), "dawn": ("#3b2a40", "#d98a4a")}


def office_bg(s, tod="night", rain=False):
    a, b = SKY[tod]
    g = f"{s.id}g"
    rainl = "".join(f'<line class="{s.id}r" x1="{x}" y1="{y}" x2="{x - 6}" y2="{y + 34}" stroke="#4c5a78" stroke-width="2" opacity=".55"/>'
                    for x, y in [(560 + (i * 97) % 760, 140 + (i * 61) % 380) for i in range(30)]) if rain else ""
    lights = "".join(f'<rect x="{x}" y="{y}" width="9" height="11" fill="{"#e8b86a" if tod in ("night", "evening") else "#3d4a66"}" opacity=".7"/>'
                     for x, y in [(590, 450), (612, 480), (700, 410), (760, 470), (790, 500), (930, 430), (1010, 400), (1030, 440), (1150, 460), (1210, 420), (1300, 470)])
    s.bg.append(svg(f"""<defs><linearGradient id="{g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{a}"/><stop offset="1" stop-color="{b}"/></linearGradient></defs>
<rect x="-300" y="-300" width="2520" height="1680" fill="#101216"/>
<rect x="540" y="110" width="840" height="470" fill="url(#{g})" stroke="{LINE}" stroke-width="5"/>
<g opacity=".55">{"".join(f'<rect x="{x}" y="{y}" width="{w}" height="{580 - y}" fill="#121726"/>' for x, y, w in [(560, 430, 80), (660, 390, 60), (740, 455, 110), (900, 410, 70), (990, 370, 90), (1110, 440, 80), (1200, 400, 70), (1290, 450, 80)])}{lights}</g>
{rainl}
<line x1="820" y1="110" x2="820" y2="580" stroke="{LINE}" stroke-width="5"/><line x1="1100" y1="110" x2="1100" y2="580" stroke="{LINE}" stroke-width="5"/>
{"".join(f'<g opacity=".5"><rect x="{x}" y="700" width="230" height="10" fill="none" stroke="{LINE}" stroke-width="3"/><rect x="{x + 70}" y="640" width="80" height="56" fill="#15181d" stroke="{LINE}" stroke-width="3"/><line x1="{x + 8}" y1="710" x2="{x + 8}" y2="770" stroke="{LINE}" stroke-width="3"/><line x1="{x + 222}" y1="710" x2="{x + 222}" y2="770" stroke="{LINE}" stroke-width="3"/></g>' for x in (90, 1600))}
<rect x="1480" y="250" width="120" height="160" rx="6" fill="#15181d" stroke="{LINE}" stroke-width="3"/><path d="M1500 390 L1540 330 L1580 390 Z" fill="#20242c"/>
<line x1="-300" y1="830" x2="2220" y2="830" stroke="{LINE}" stroke-width="4"/>"""))
    if rain:
        s.p(f'tl.fromTo(".{s.id}r",{{y:-40}},{{y:40,duration:.5,ease:"none",repeat:{int(s.d / 0.5)}}},0);')


def fg_plant(s, x=-40, flip=False):
    tr = f' transform="translate({x + 300} 0) scale(-1 1)"' if flip else f' transform="translate({x} 0)"'
    s.fg.append(svg(f"""<g{tr} fill="#07080a"><path d="M60 1080 L90 900 L250 900 L280 1080 Z"/>
<path d="M170 900 Q60 760 20 640 Q130 700 170 900 M170 900 Q200 720 300 620 Q290 760 170 900 M170 900 Q120 700 160 560 Q210 700 170 900"/></g>"""))


def desk(s, mon_glow="#9fc3ff", lamp=False, mug=True, stacks=0):
    """Bàn Milo nhìn chính diện: Milo ngồi sau bàn (thêm riêng), màn hình quay về Milo (thấy mặt sau)."""
    s.mid.append(svg(f"""<rect x="740" y="590" width="240" height="210" rx="40" fill="#1d2027" stroke="{LINE}" stroke-width="4"/>"""))
    s.mid.append("MILO_SLOT")
    s.mid.append(pool(f"{s.id}scr", 930, 640, 560, 520, f"{mon_glow}66", 1))
    st = "".join(f'<rect id="{s.id}st{i}" x="{640 + (i % 2) * 70}" y="{730 - (i // 2) * 26}" width="66" height="24" fill="#e9e1d1" stroke="{INK}" stroke-width="3"/>' for i in range(stacks))
    lampg = f"""<path d="M690 760 L700 640 L760 600" fill="none" stroke="#2a2d34" stroke-width="10"/><path d="M730 585 L800 600 L780 640 Z" fill="#2a2d34" stroke="{LINE}" stroke-width="3"/>""" if lamp else ""
    mugg = f'<path d="M1230 728 L1270 728 L1266 772 L1234 772 Z" fill="#cfc4b4" stroke="{INK}" stroke-width="4"/><path d="M1270 738 q18 4 12 22 q-4 8 -14 8" fill="none" stroke="{INK}" stroke-width="5"/>' if mug else ""
    s.mid.append(svg(f"""{lampg}
<path d="M1010 600 L1180 590 L1180 745 L1010 735 Z" fill="#1b1d22" stroke="{LINE}" stroke-width="4"/>
<line id="{s.id}edge" x1="1012" y1="604" x2="1012" y2="733" stroke="{mon_glow}" stroke-width="6" opacity=".9"/>
<rect x="1085" y="742" width="22" height="30" fill="#1b1d22" stroke="{LINE}" stroke-width="3"/>
{st}{mugg}
<rect x="600" y="772" width="720" height="18" fill="#23262d" stroke="{LINE}" stroke-width="4"/>
<rect x="640" y="790" width="640" height="60" fill="#181a1f" stroke="{LINE}" stroke-width="3"/>"""))


def seat_milo(s, x=767, y=524, sc=0.62):
    """Thay MILO_SLOT bằng Milo ngồi sau bàn."""
    cid = s.c("milo", x, y, sc)
    div = s.mid.pop()
    s.mid[s.mid.index("MILO_SLOT")] = div
    return cid


def cam_wide(s, a=(960, 640, 1.3), b=(960, 660, 1.4), par=40):
    s.p(f'R.shotCam(tl,"$S",{s.d},[{a[0]},{a[1]},{a[2]}],[{b[0]},{b[1]},{b[2]}],{par});')


def life(s, cid, blinks=None, look=None):
    s.p(f'R.breathe(tl,"{cid}",0,{s.d});')
    s.p(f'R.blink(tl,"{cid}",{blinks or [round(s.d * 0.35, 2)]});')
    if look:
        s.p(f'R.look(tl,"{cid}",{look[0]},{look[1]},{look[2]});')


def face_set(s, cid, mouth="neutral", sad=False):
    s.p(f'R.mouth(tl,"{cid}","{mouth}",0);')
    if sad:
        s.p(f'tl.set("#{cid}-brows",{{opacity:0}},0);tl.set("#{cid}-browsSad",{{opacity:1}},0);')


def opening_wide(ch, d, push=True, full=True):
    """DAY 5: các NOVA TỰ làm việc với nhau, không cần con người.
    NOVA trưởng nhận việc -> chia 3 thẻ việc bay theo đường nét đứt tới 3 NOVA thợ -> thợ gõ, nhắn nhau, chuyền tài liệu
    -> gửi kết quả có dấu ✓ về NOVA trưởng. Milo ôm thùng đứng ở khung cửa sáng lạnh nhìn, không ai nhìn lại."""
    s = ch.shot(d)
    i = s.id
    office_bg(s, "night", True)
    s.bg.append(svg(f'<rect x="170" y="300" width="300" height="530" fill="#28344d" stroke="{LINE}" stroke-width="6"/>'
                    f'<rect x="182" y="312" width="276" height="518" fill="#3d4d6e"/>'))
    s.mid.append(svg('<path d="M182 830 L458 830 L640 1080 L40 1080 Z" fill="#9fb4dc" opacity=".16"/>'))
    s.mid.append(pool(f"{i}door", 320, 640, 620, 760, "rgba(159,180,220,.35)", 1))
    s.mid.append(pool(f"{i}glow", 1180, 640, 1300, 820, "rgba(253,141,29,.55)", 1))
    s.mid.append(svg(f'<rect x="700" y="772" width="960" height="18" fill="#23262d" stroke="{LINE}" stroke-width="4"/>'
                     f'<rect x="740" y="790" width="880" height="50" fill="#181a1f" stroke="{LINE}" stroke-width="3"/>'))
    W = [(780, 590), (1080, 600), (1380, 590)]          # 3 NOVA thợ (góc trái trên của nhân vật)
    MG = (1060, 330)                                     # NOVA trưởng
    sc, msc = 0.44, 0.5
    head = lambda x, y, k: (x + 150 * k, y + 130 * k)    # tâm đầu NOVA trong toạ độ cảnh
    mh = head(*MG, msc)
    # đường nét đứt từ NOVA trưởng tới từng thợ + giữa thợ 1 và thợ 2
    paths = []
    for k, (x, y) in enumerate(W):
        hx, hy = head(x, y, sc)
        paths.append((f"{i}p{k}", f"M{mh[0]} {mh[1] + 70} Q{(mh[0] + hx) / 2} {hy - 140} {hx} {hy - 50}"))
    h0, h1 = head(*W[0], sc), head(*W[1], sc)
    paths.append((f"{i}p3", f"M{h0[0] + 40} {h0[1] - 20} Q{(h0[0] + h1[0]) / 2} {h0[1] - 120} {h1[0] - 40} {h1[1] - 20}"))
    s.mid.append(svg("".join(f'<path id="{pid}" d="{dd}" fill="none" stroke="#FFB35C" stroke-width="5" stroke-dasharray="14 12" stroke-linecap="round" opacity="0"/>' for pid, dd in paths)))
    for k, (x, y) in enumerate(W):
        n = s.c("nova", x, y, sc, "mid", "hot", f"novaw{k}")
        lx = x + 18
        s.mid.append(svg(f'<path d="M{lx} 772 L{lx + 26} 722 L{lx + 116} 722 L{lx + 104} 772 Z" fill="#1b1d22" stroke="{LINE}" stroke-width="3"/>'
                         f'<path d="M{lx + 30} 728 L{lx + 110} 728 L{lx + 100} 766 L{lx + 10} 766 Z" fill="{OR}" opacity=".9"/>'))
        s.p(f'R.eyes(tl,"{n}","happy",0);R.hover(tl,"{n}",{k * 0.15},{d},4,{0.9 + k * 0.1});R.novaType(tl,"{n}",{0.1 + k * 0.04},{d});')
    m = s.c("nova", MG[0], MG[1], msc, "mid", "hot", "novaboss")
    s.p(f'R.hover(tl,"{m}",0,{d},6,1.2);')
    # Milo ở khung cửa
    s.mid.append(svg('<ellipse cx="335" cy="836" rx="120" ry="16" fill="#000" opacity=".55"/>'))
    mb = s.c("milo", 228, 412, 0.72, "mid", "rim", "box")
    s.p(f'R.holdBox("{mb}");R.mouth(tl,"{mb}","sad",0);tl.set("#{mb}-brows",{{opacity:0}},0);tl.set("#{mb}-browsSad",{{opacity:1}},0);'
        f'R.breathe(tl,"{mb}",0,{d});R.blink(tl,"{mb}",[{round(d * 0.45, 2)}]);')
    s.p(f'document.querySelector("#{mb}-svg").insertAdjacentHTML("beforeend",BOX);')
    # tiền cảnh: NOVA to mờ đang gõ + mép bàn
    fgN = s.c("nova", 1560, 380, 1.25, "fg", "hot", "novafg")
    s.p(f'R.eyes(tl,"{fgN}","happy",0);R.novaType(tl,"{fgN}",0,{d});')
    s.fg.append(svg('<rect x="-100" y="980" width="2120" height="140" fill="#07080a"/>'))

    def card(cid, txt, x, y, w=150, warm=False):
        s.mid.append(f'<div id="{cid}" class="lbl" style="left:{x}px;top:{y}px;width:{w}px;text-align:center;{"" if warm else "background:#f4f1ea;color:#16181d;border-color:#16181d"}">{txt}</div>')

    def flow(pid, t, dur):
        s.p(f'tl.set("#{pid}",{{opacity:0}},0);tl.to("#{pid}",{{opacity:.95,duration:.2}},{t});'
            f'tl.fromTo("#{pid}",{{strokeDashoffset:0}},{{strokeDashoffset:-260,duration:{dur},ease:"none"}},{t});'
            f'tl.to("#{pid}",{{opacity:.35,duration:.4}},{t + dur - 0.4});')

    if full:
        # 1) NOVA trưởng nhận việc lớn, "suy nghĩ", rồi chia 3
        card(f"{i}task", "Q4 PLAN", mh[0] - 90, mh[1] - 190, 180)
        s.p(f'tl.set("#{i}task",{{opacity:0}},0);tl.fromTo("#{i}task",{{opacity:0,y:-80}},{{opacity:1,y:0,duration:.35,ease:"back.out(1.6)"}},.2);'
            f'R.eyes(tl,"{m}","half",.5);tl.set("#{m}-dots",{{opacity:1}},.5);tl.to(["#{m}-d1","#{m}-d2","#{m}-d3"],{{y:-10,duration:.18,yoyo:true,repeat:3,stagger:.08}},.5);'
            f'tl.set("#{m}-dots",{{opacity:0}},1.25);R.eyes(tl,"{m}","happy",1.25);R.arm(tl,"{m}","L",70,1.2,.25,"back.out(1.6)");R.arm(tl,"{m}","R",-70,1.2,.25,"back.out(1.6)");'
            f'tl.to("#{i}task",{{opacity:0,scale:.6,duration:.2}},1.3);')
        s.bub("Splitting into 3 tasks.", mh[0], mh[1] - 120, 0.55, 2.5, "nova", layer="mid")
        for k, (lbl, (x, y)) in enumerate(zip(["EMAIL", "DATA", "SLIDES"], W)):
            hx, hy = head(x, y, sc)
            card(f"{i}t{k}", lbl, mh[0] - 75, mh[1] - 40, 150, True)
            flow(f"{i}p{k}", 1.25, 2.4)
            s.p(f'tl.set("#{i}t{k}",{{opacity:0}},0);tl.set("#{i}t{k}",{{opacity:1}},1.3);'
                f'tl.to("#{i}t{k}",{{x:{hx - mh[0]},y:{hy - mh[1] - 70},duration:.6,ease:"power2.inOut"}},{1.35 + k * 0.08});'
                f'tl.to("#{i}t{k}",{{scale:.8,duration:.2}},{1.95 + k * 0.08});')
        s.sfx(1.35, "whoosh-short", 0.35)
        # 2) thợ nhắn nhau + chuyền tài liệu theo đường nét đứt
        flow(f"{i}p3", 2.3, 1.6)
        s.bub("Need the data!", h0[0], h0[1] - 120, 2.3, 3.6, "nova", layer="mid")
        s.bub("Sent ✓", h1[0], h1[1] - 120, 3.0, 4.3, "nova", False, layer="mid")
        card(f"{i}doc", "📄", h1[0] - 30, h1[1] - 70, 60, True)
        s.p(f'tl.set("#{i}doc",{{opacity:0}},0);tl.set("#{i}doc",{{opacity:1}},3.0);'
            f'tl.to("#{i}doc",{{x:{h0[0] - h1[0]},y:-60,duration:.25,ease:"power1.out"}},3.05);'
            f'tl.to("#{i}doc",{{y:0,duration:.25,ease:"power1.in"}},3.3);tl.to("#{i}doc",{{opacity:0,duration:.15}},3.55);')
        s.sfx(3.0, "ping", 0.25)
        # 3) xong việc: 3 thẻ ✓ bay về NOVA trưởng
        for k in range(3):
            s.p(f'tl.to("#{i}t{k}",{{x:{(k - 1) * 120},y:-150,scale:.9,duration:.5,ease:"power2.inOut"}},{4.1 + k * 0.1});'
                f'tl.to("#{i}t{k}",{{opacity:0,y:-190,duration:.3}},{4.9 + k * 0.05});')
            s.p(f'tl.set("#{i}t{k}",{{textContent:"✓"}},{4.0 + k * 0.1});')
        s.p(f'R.arm(tl,"{m}","L",0,4.0,.3);R.arm(tl,"{m}","R",0,4.0,.3);R.mouth(tl,"{m}","grin",4.5);')
        s.bub("All done. No humans needed.", mh[0], mh[1] - 120, 4.9, d - 0.05, "nova", False, layer="mid")
        s.sfx(4.5, "ping", 0.3)
        # Milo nhìn theo các NOVA, không ai nhìn lại
        s.p(f'R.look(tl,"{mb}",12,-6,.4,.3);R.look(tl,"{mb}",14,0,1.6,.3);R.look(tl,"{mb}",10,-8,3.0,.3);R.look(tl,"{mb}",6,2,4.5,.4);R.tilt(tl,"{mb}",4,2.0,.8);')
    else:
        for k in range(4):
            flow(f"{i}p{k}", 0.2 + k * 0.3, d - 0.4 - k * 0.3)
        s.bub("All tasks complete.", mh[0], mh[1] - 120, 0.6, d - 0.1, "nova", False, layer="mid")
        s.p(f'R.eyes(tl,"{m}","happy",0);R.look(tl,"{mb}",14,-2,.3,.3);R.tilt(tl,"{mb}",4,.6,.8);')
    s.p(f'R.eyes(tl,"{m}","open",0);' if full else '')
    a, b = ((1060, 600, 1.15), (760, 640, 1.22)) if push else ((800, 640, 1.22), (1000, 610, 1.15))
    cam_wide(s, a, b, 60)
    return s


# ================= các kiểu cảnh =================
def card(ch, d, text, sub="", big=190):
    s = ch.shot(d)
    s.over.append(f'<div id="{s.id}t" class="card" style="font-size:{big}px">{text}</div>'
                  f'<svg class="lay" width="1920" height="1080"><path id="{s.id}u" d="M700 600 Q960 628 1220 592" fill="none" stroke="{OR}" stroke-width="12" stroke-linecap="round"/></svg>'
                  + (f'<div id="{s.id}sub" class="cardsub">{sub}</div>' if sub else ""))
    extra = ',"#$Ssub"' if sub else ""
    s.p(f'tl.set("#$Su",{{strokeDasharray:560,strokeDashoffset:560}},0);tl.set(["#$St"{extra}],{{opacity:0}},0);'
        f'tl.fromTo("#$St",{{opacity:0,scale:1.06}},{{opacity:1,scale:1,duration:.5,ease:"power2.out"}},.15);'
        f'tl.to("#$Su",{{strokeDashoffset:0,duration:.5,ease:"power2.inOut"}},.6);')
    if sub:
        s.p(f'tl.fromTo("#$Ssub",{{opacity:0,y:8}},{{opacity:1,y:0,duration:.4}},{0.3 if d < 2.5 else 1.0});')
    s.sfx(0.15, "impact-bass-1", 0.35)
    return s


def wide_desk(ch, d, tod, glow="#9fc3ff", lamp=False, stacks=0, rain=False, cams=None):
    s = ch.shot(d)
    office_bg(s, tod, rain)
    desk(s, glow, lamp, True, stacks)
    m = seat_milo(s)
    fg_plant(s, -60)
    s.fg.append(svg('<path d="M1700 1080 L1760 760 L1980 760 L1980 1080 Z" fill="#07080a"/>'))
    cam_wide(s, *(cams or [(960, 640, 1.3), (940, 650, 1.38)]))
    return s, m


def face(ch, d, light="#9fc3ff", mouth="neutral", sad=False, push=True, bokeh="rgba(253,141,29,.35)"):
    """Camera sau màn hình: mặt Milo được ánh màn hình chiếu, lưng màn hình mờ ở tiền cảnh."""
    s = ch.shot(d)
    s.bg.append(svg('<rect x="-300" y="-300" width="2520" height="1680" fill="#0d1016"/>'))
    s.bg.append("".join(pool(f"{s.id}k{k}", x, y, r, r, bokeh, 1) for k, (x, y, r) in enumerate([(300, 300, 200), (1600, 260, 240), (1720, 700, 160), (240, 760, 140)])))
    m = s.c("milo", 520, 130, 2.15)
    s.mid.append(pool(f"{s.id}L", 960, 520, 1300, 1200, f"{light}70", 1))
    s.fg.append(svg('<rect x="300" y="900" width="1320" height="420" rx="30" fill="#07080a"/><rect x="900" y="860" width="120" height="80" fill="#07080a"/>'))
    s.p(f'tl.set("#$SL",{{mixBlendMode:"screen"}},0);tl.fromTo("#$SL",{{opacity:.85}},{{opacity:1,duration:.33,ease:"sine.inOut",yoyo:true,repeat:{int(d / 0.33) - 1}}},0);')
    face_set(s, m, mouth, sad)
    s.p(f'R.breathe(tl,"{m}",0,{d},0.008);')
    a, b = ((880, 560, 1.0), (850, 520, 1.07)) if push else ((850, 520, 1.07), (880, 560, 1.0))
    cam_wide(s, a, b, 24)
    return s, m


def pov(ch, d, screen_html, light="#cfe0ff", typing=(0.3, None), mug=True):
    """Góc nhìn thứ nhất: người xem là Milo, nhìn vào màn hình, 2 tay trên bàn phím."""
    s = ch.shot(d)
    s.bg.append(svg('<rect x="-300" y="-300" width="2520" height="1680" fill="#0b0d11"/>'))
    s.bg.append(pool(f"{s.id}gl", 960, 480, 2200, 1400, f"{light}33", 1))
    s.mid.append(svg(f'<rect x="210" y="60" width="1500" height="840" rx="30" fill="#1b1d22" stroke="{LINE}" stroke-width="5"/>'
                     f'<rect x="900" y="900" width="120" height="70" fill="#1b1d22" stroke="{LINE}" stroke-width="3"/>'
                     f'<rect x="300" y="960" width="1320" height="140" rx="16" fill="#202329" stroke="{LINE}" stroke-width="4"/>'
                     + "".join(f'<rect x="{330 + i * 64}" y="{985 + r * 44}" width="54" height="34" rx="6" fill="#2b2f37"/>' for r in range(2) for i in range(20))))
    s.mid.append(f'<div class="scr" id="{s.id}scr">{screen_html}</div>')
    h = s.c("hands", 0, 780, 1.0, "mid", "")
    if mug:
        s.fg.append(svg(f'<path d="M30 760 L250 760 L230 1080 L50 1080 Z" fill="#cfc4b4" stroke="{INK}" stroke-width="10"/>'))
    if typing:
        t0, t1 = typing
        s.p(f'R.type(tl,"{h}",{t0},{t1 if t1 is not None else d - 0.2});')
    cam_wide(s, (960, 520, 1.0), (960, 500, 1.05), 30)
    return s, h


def clock(ch, d, h0, h1, label):
    s = ch.shot(d)
    s.bg.append(svg('<rect x="-300" y="-300" width="2520" height="1680" fill="#0d0f13"/>'))
    s.mid.append(pool(f"{s.id}gl", 960, 500, 1100, 1000, "rgba(160,180,220,.18)", 1))
    ticks = "".join(f'<line x1="960" y1="{240 if a % 90 == 0 else 260}" x2="960" y2="290" stroke="#e9e6df" stroke-width="{12 if a % 90 == 0 else 6}" transform="rotate({a} 960 520)"/>' for a in range(0, 360, 30))
    s.mid.append(svg(f'<circle cx="960" cy="520" r="300" fill="#1a1d23" stroke="#e9e6df" stroke-width="14"/>{ticks}'
                     f'<line id="{s.id}hh" x1="960" y1="520" x2="960" y2="360" stroke="#f4f1ea" stroke-width="20" stroke-linecap="round"/>'
                     f'<line id="{s.id}mh" x1="960" y1="520" x2="960" y2="290" stroke="{OR}" stroke-width="12" stroke-linecap="round"/>'
                     f'<circle cx="960" cy="520" r="18" fill="{OR}"/>'))
    s.over.append(f'<div id="{s.id}lb" class="narr" style="top:860px"><b>{label}</b></div>')
    turns = (h1 - h0) % 12 or 12
    s.p(f'tl.fromTo("#$Shh",{{rotation:{h0 * 30},svgOrigin:"960 520"}},{{rotation:{h0 * 30 + turns * 30},svgOrigin:"960 520",duration:{d - 0.9},ease:"power2.inOut"}},0.1);'
        f'tl.fromTo("#$Smh",{{rotation:0,svgOrigin:"960 520"}},{{rotation:{turns * 360},svgOrigin:"960 520",duration:{d - 0.9},ease:"power2.inOut"}},0.1);'
        f'tl.set("#$Slb",{{opacity:0}},0);tl.fromTo("#$Slb",{{opacity:0,y:8}},{{opacity:1,y:0,duration:.35}},{max(0.4, d - 1.6)});')
    cam_wide(s, (960, 540, 1.05), (960, 530, 1.12), 0)
    s.sfx(0.1, "riser", 0.18)
    return s


def ots(ch, d, tod="day", glow="#9fc3ff", rain=False):
    """Qua vai: lưng Milo to ở tiền cảnh trái, nhìn ra bàn làm việc ở giữa."""
    s = ch.shot(d)
    office_bg(s, tod, rain)
    s.mid.append(pool(f"{s.id}gl", 1250, 650, 1100, 800, f"{glow}55", 1))
    s.mid.append(svg(f'<rect x="900" y="560" width="520" height="300" rx="18" fill="#1b1d22" stroke="{LINE}" stroke-width="5"/>'
                     f'<rect id="{s.id}mon" x="922" y="582" width="476" height="256" rx="8" fill="{glow}" opacity=".85"/>'
                     f'<rect x="1130" y="860" width="60" height="50" fill="#1b1d22" stroke="{LINE}" stroke-width="3"/>'
                     f'<rect x="700" y="900" width="1200" height="26" fill="#23262d" stroke="{LINE}" stroke-width="4"/>'))
    b = s.c("back", 120, 330, 1.75, "mid", "rim dim", "back")
    fg_plant(s, 1650, True)
    cam_wide(s, (1000, 600, 1.12), (1040, 600, 1.2), 60)
    s.p(f'R.breathe(tl,"{b}",0,{d},0.01);')
    return s, b


def nova_cu(ch, d, eyes="happy", mouth="grin", n_bg=5, scale=2.1, x=640, y=130):
    s = ch.shot(d)
    s.bg.append(svg('<rect x="-300" y="-300" width="2520" height="1680" fill="#140d08"/>'))
    s.bg.append(pool(f"{s.id}halo", 960, 520, 1300, 1100, "rgba(253,141,29,.5)", 1))
    s.bg.append("".join(pool(f"{s.id}b{k}", x2, y2, r, r, "rgba(255,170,80,.4)", 1) for k, (x2, y2, r) in enumerate([(260, 300, 160), (420, 820, 110), (1600, 260, 140), (1720, 760, 190), (1380, 140, 90)][:n_bg])))
    n = s.c("nova", x, y, scale, "mid", "hot")
    s.p(f'R.eyes(tl,"{n}","{eyes}",0);R.mouth(tl,"{n}","{mouth}",0);R.hover(tl,"{n}",0,{d},8,1.0);')
    cam_wide(s, (960, 540, 1.04), (960, 560, 1.0), 30)
    return s, n


def insert(ch, d, inner_mid, glow="rgba(253,141,29,.45)", gx=1300, gy=420):
    s = ch.shot(d)
    s.bg.append(svg('<rect x="-300" y="-300" width="2520" height="1680" fill="#0f1114"/>'
                    '<rect x="-300" y="640" width="2520" height="700" fill="#2a221b"/><line x1="-300" y1="640" x2="2220" y2="640" stroke="#4a3b2c" stroke-width="5"/>'))
    s.bg.append(pool(f"{s.id}gl", gx, gy, 1700, 1100, glow, 1))
    s.mid.append(inner_mid)
    cam_wide(s, (960, 560, 1.0), (960, 600, 1.08), 20)
    return s


def black_narr(ch, d, l1, l2, a=0.35, b=1.5, y=430):
    s = ch.shot(d)
    s.narr(l1, l2, a, b, d - 0.4, y)
    return s


def scr_inbox(sid, n=147, light=True):
    rows = [("HR", "Welcome aboard! 12 forms to sign"), ("Sales", "Q3 numbers — need by EOD"), ("Boss", "Slides for Monday?"),
            ("IT", "Reset your password (3 steps)"), ("Client", "Re: Re: Re: invoice"), ("Team", "Meeting notes to clean up"), ("Finance", "Expense report template")]
    return (f'<div style="position:absolute;inset:0;background:{"#eef1f6" if light else "#1d2230"}">'
            f'<div style="display:flex;justify-content:space-between;align-items:center;background:#2b3448;color:#fff;padding:20px 34px;font-size:40px;font-weight:800">'
            f'Inbox<span style="background:#e0533d;border-radius:30px;padding:2px 26px"><span id="{sid}n">{n}</span> unread</span></div>'
            + "".join(f'<div class="row" id="{sid}r{i}"><span style="width:150px">{a}</span><i>{b}</i></div>' for i, (a, b) in enumerate(rows)) + "</div>")


def count(s, sel, a, b, t, d):
    s.p(f'{{const c={{v:{a}}};tl.to(c,{{v:{b},duration:{d},ease:"power1.inOut",onUpdate:()=>{{document.querySelector("{sel}").textContent=Math.round(c.v).toLocaleString("en-US");}}}},{t});}}')


chapters = []

# ===================== 0. COLD OPEN: DAY 5 (0–12) =====================
c = Ch(0, 0, 12)
black_narr(c, 2.6, "He trained it for five days.", "It learned everything.", 0.25, 1.0)
s = opening_wide(c, 5.6)
s.sfx(0.1, "click-soft", 0.25); s.sfx(0.6, "click-soft", 0.2); s.sfx(1.4, "click-soft", 0.22)
s, m = face(c, 2.2, OR, "wobble", True)
s.p(f'R.look(tl,"{m}",14,-2,.2);R.blink(tl,"{m}",[1.0]);tl.fromTo("#{m}-tear",{{opacity:0,y:-6}},{{opacity:1,y:0,duration:.3}},.9);tl.to("#{m}-tear",{{y:36,duration:1.2,ease:"power1.in"}},1.2);')
s = c.shot(1.6)  # tua ngược
s.over.append('<div id="c0s4rw" class="card" style="font-size:240px;top:300px;color:#FFB35C">&#9664;&#9664;</div>'
              '<div id="c0s4fl" style="position:absolute;inset:0;background:#fff"></div>')
s.p('tl.fromTo("#c0s4fl",{opacity:.9},{opacity:0,duration:.35},0);tl.fromTo("#c0s4rw",{opacity:0,x:60},{opacity:1,x:0,duration:.25},.1);'
    'tl.to("#c0s4rw",{x:-30,duration:.12,yoyo:true,repeat:7,ease:"none"},.35);tl.to("#c0s4rw",{opacity:0,duration:.2},1.35);')
s.sfx(0.0, "glitch-1", 0.4); s.sfx(0.4, "riser", 0.25)
chapters.append(c)

# ===================== 1. DAY 1 (12–45) =====================
c = Ch(1, 12, 33)
card(c, 3.0, "DAY 1.", "MILO <i>0</i> TASKS DONE · NOVA <i>—</i>")
s = c.shot(4.5)  # Milo bước vào văn phòng buổi sáng, cầm cà phê
office_bg(s, "morning")
desk(s, "#9fc3ff", False, True, 0)
s.mid[s.mid.index("MILO_SLOT")] = ""
mw = s.c("milo", -200, 470, 0.66, "mid", "rim", "walk")
s.p(f'tl.set("#{mw}-cup",{{opacity:1}},0);R.pose(tl,"{mw}","R",-6,64);gsap.set("#{mw}-cup",{{rotation:-58,svgOrigin:"242 420"}});R.mouth(tl,"{mw}","grin",0);'
    f'R.walk2(tl,"{mw}",0.2,2.6,-200,520,0.34,"R");R.blink(tl,"{mw}",[3.2]);R.look(tl,"{mw}",8,-6,3.0);')
s.bub("First day. Let's do this!", 870, 400, 2.3, 4.45)
fg_plant(s, -60)
cam_wide(s, (760, 640, 1.25), (880, 640, 1.3), 50)
s, h = pov(c, 4.0, scr_inbox("c1s3"), "#cfe0ff", (0.2, 3.6))
count(s, "#c1s3n", 3, 147, 0.2, 2.6)
s.p('tl.from(["#c1s3r0","#c1s3r1","#c1s3r2","#c1s3r3","#c1s3r4","#c1s3r5","#c1s3r6"],{opacity:0,x:-40,stagger:.25,duration:.25},0.2);')
for t in (0.3, 0.7, 1.0, 1.4, 1.8, 2.3):
    s.sfx(t, "notification", 0.16)
s, m = face(c, 3.5, "#cfe0ff", "o", False, bokeh="rgba(120,150,210,.25)")
s.p(f'R.pupilSize(tl,"{m}",0.8,.4,.3);tl.fromTo("#{m}-sweat",{{opacity:0}},{{opacity:1,duration:.3}},1.2);tl.to("#{m}-sweat",{{y:20,duration:1.2}},1.4);R.blink(tl,"{m}",[2.4]);')
s.bub("147…?", 1150, 250, 1.0, 3.3, "think", False)
s, b = ots(c, 4.5, "evening", "#cfe0ff")
s.mid.append(svg("".join(f'<rect id="c1s5p{i}" x="{760 + (i % 3) * 64}" y="{874 - (i // 3) * 22}" width="60" height="20" fill="#e9e1d1" stroke="{INK}" stroke-width="3"/>' for i in range(18))))
s.p('tl.from([' + ",".join(f'"#c1s5p{i}"' for i in range(18)) + '],{opacity:0,y:-30,stagger:.2,duration:.15},0.2);')
s.p(f'tl.fromTo("#{b}-armR",{{rotation:-20}},{{rotation:-6,svgOrigin:"212 300",duration:.14,yoyo:true,repeat:28}},0);tl.fromTo("#{b}-armL",{{rotation:20}},{{rotation:6,svgOrigin:"88 300",duration:.16,yoyo:true,repeat:24}},0.05);')
s.p('tl.fromTo("#c1s5-bg",{filter:"blur(2.5px) brightness(1.25)"},{filter:"blur(2.5px) brightness(.6)",duration:4.4,ease:"none"},0);')
s.narr("Every task, by hand.", "One by one.", 0.4, 1.6, 4.1, 90)
clock(c, 3.0, 9, 21, "9:00 PM")
s, m = wide_desk(c, 3.5, "night", "#cfe0ff", lamp=True, stacks=12, rain=True, cams=[(900, 660, 1.45), (930, 660, 1.5)])
s.mid.insert(0, pool("c1s7lp", 760, 700, 700, 520, "rgba(255,214,140,.35)", 1))
face_set(s, m, "neutral", True)
s.p(f'R.tilt(tl,"{m}",-8,.3,1.0);R.blink(tl,"{m}",[1.3,2.9]);R.breathe(tl,"{m}",0,3.5,0.02,3.0);')
s = insert(c, 3.5, svg(f'<rect x="300" y="120" width="1500" height="560" rx="20" fill="#1b1d22" stroke="{LINE}" stroke-width="6"/><rect x="330" y="150" width="1440" height="500" fill="#cfe0ff" opacity=".35"/>')
           + '<div id="c1s8n" style="position:absolute;left:700px;top:330px;width:460px;height:420px;background:#FFE27A;border:5px solid #16181d;transform:rotate(-5deg);font-family:Hand,cursive;font-size:70px;line-height:1.1;color:#2a2416;padding:60px 40px">Great work,<br>Milo! :)</div>'
           + '<div id="c1s8h" class="lay"><svg width="900" height="300" viewBox="0 0 900 300" overflow="visible"><line x1="900" y1="150" x2="200" y2="150" stroke="#16181d" stroke-width="80" stroke-linecap="round"/><line x1="900" y1="150" x2="200" y2="150" stroke="#9aa1ad" stroke-width="56" stroke-linecap="round"/><circle cx="180" cy="150" r="52" fill="#e3ddd2" stroke="#16181d" stroke-width="8"/></svg></div>',
           "rgba(207,224,255,.35)", 960, 380)
s.p('tl.set("#c1s8h",{x:2000,y:400},0);tl.from("#c1s8n",{x:900,rotation:10,duration:.6,ease:"power3.out"},0.3);tl.to("#c1s8h",{x:1040,duration:.6,ease:"power3.out"},0.3);'
    'tl.to("#c1s8h",{x:1080,duration:.12,yoyo:true,repeat:1},0.95);tl.to("#c1s8h",{x:2100,duration:.5,ease:"power2.in"},1.4);')
s.sfx(0.95, "click-soft", 0.5)
s, m = face(c, 3.5, "#ffd68c", "smile", False, bokeh="rgba(255,214,140,.25)")
s.p(f'R.blink(tl,"{m}",[0.6,2.6]);R.tilt(tl,"{m}",4,.5,.8);')
s.bub("<i>Hard… but I'm good at this.</i>", 1260, 240, 0.6, 3.4, "think", False)
chapters.append(c)

# ===================== 2. DAY 2 (45–75) =====================
c = Ch(2, 45, 30)
card(c, 3.0, "DAY 2.", "MILO <i>40</i> · NOVA <i>107</i>")
chat = ('<div id="c2s2ch" class="win" style="left:880px;top:300px;width:520px;height:440px">'
        '<div style="background:#16181d;color:#FFB35C;font-weight:800;font-size:30px;padding:10px 20px">NOVA · assistant</div>'
        '<div id="c2s2nova" style="position:absolute;left:150px;top:70px;width:300px;height:620px;transform:scale(.6);transform-origin:0 0"></div></div>')
s, h = pov(c, 4.5, scr_inbox("c2s2") + chat, "#cfe0ff", (0.2, 1.0))
s.p('document.querySelector("#c2s2nova").innerHTML=R.nova("c2s2nova");tl.from("#c2s2ch",{y:120,opacity:0,duration:.4,ease:"back.out(1.6)"},1.2);'
    'R.eyes(tl,"c2s2nova","happy",1.5);R.arm(tl,"c2s2nova","R",-150,1.5,.3,"back.out(1.6)");tl.to("#c2s2nova-armR",{rotation:-125,svgOrigin:"204 264",duration:.2,yoyo:true,repeat:5},1.85);')
s.bub("Hi! Want help with those emails?", 1140, 290, 2.0, 4.4, "nova")
s.sfx(1.2, "ping", 0.35)
s, m = face(c, 3.0, "#ffc27a", "neutral", False)
s.p(f'R.tilt(tl,"{m}",7,.4,.5);R.look(tl,"{m}",12,4,.3);R.blink(tl,"{m}",[1.6]);R.pupilSize(tl,"{m}",1.15,1.0,.3);')
s, h = pov(c, 4.0, scr_inbox("c2s4") + '<div id="c2s4tx" class="win" style="left:380px;top:560px;width:680px;height:90px;font-size:38px;font-weight:800;padding:18px 26px">&gt; reply to all, politely</div>', "#ffc27a", (0.1, 1.2))
s.p('tl.fromTo("#c2s4tx",{clipPath:"inset(0 100% 0 0)"},{clipPath:"inset(0 0% 0 0)",duration:1.0,ease:"steps(22)"},0.1);'
    'tl.to(["#c2s4r0","#c2s4r1","#c2s4r2","#c2s4r3","#c2s4r4","#c2s4r5","#c2s4r6"],{x:-1500,opacity:0,stagger:.08,duration:.25,ease:"power2.in"},1.5);')
count(s, "#c2s4n", 147, 0, 1.5, 0.9)
s.sfx(1.5, "whoosh-short", 0.4)
s, m = face(c, 3.5, "#ffc27a", "o", False)
s.p(f'R.pupilSize(tl,"{m}",1.25,.2,.25);R.mouth(tl,"{m}","grin",1.6);R.tilt(tl,"{m}",-5,1.6,.4);R.blink(tl,"{m}",[1.2]);')
s.bub("Wait… that took 2 seconds?", 1240, 250, 0.4, 3.3)
clock(c, 2.5, 9, 18, "6:00 PM")
s = c.shot(5.0)  # Milo về sớm, vui vẻ
office_bg(s, "evening")
desk(s, OR, False, True, 0)
s.mid[s.mid.index("MILO_SLOT")] = ""
mw = s.c("milo", 700, 470, 0.66, "mid", "rim", "walk")
s.p(f'R.mouth(tl,"{mw}","grin",0);tl.to("#{mw}-svg",{{scaleX:-1,transformOrigin:"50% 50%",duration:.18}},.3);R.walk2(tl,"{mw}",.5,3.6,700,-260,0.32);R.tilt(tl,"{mw}",-6,.5,.4);')
s.bub("Best. Day. Ever.", 760, 400, 0.6, 2.6)
s.over.append('<div id="c2s7nt" class="whisper" style="left:820px;top:300px;color:#e9e6df;text-shadow:none">&#9834; &#9835;</div>')
s.p('tl.fromTo("#c2s7nt",{opacity:0,y:20},{opacity:1,y:-30,x:-300,duration:2,ease:"sine.out"},2.4);tl.to("#c2s7nt",{opacity:0,duration:.4},4.2);')
fg_plant(s, -60)
cam_wide(s, (880, 640, 1.25), (800, 640, 1.3), 50)
s = c.shot(4.5)  # màn hình trong văn phòng tối, NOVA tí hon vẫn làm việc một mình
s.bg.append(svg('<rect x="-300" y="-300" width="2520" height="1680" fill="#0b0d11"/>'))
s.bg.append(pool("c2s8gl", 960, 520, 1500, 1100, "rgba(253,141,29,.3)", 1))
s.mid.append(svg(f'<rect x="460" y="200" width="1000" height="600" rx="24" fill="#1b1d22" stroke="{LINE}" stroke-width="5"/><rect x="484" y="224" width="952" height="552" rx="8" fill="#140d08"/><rect x="900" y="800" width="120" height="90" fill="#1b1d22"/><rect x="300" y="886" width="1320" height="30" fill="#23262d"/>'))
n = s.c("nova", 810, 270, 0.75, "mid", "hot")
s.p(f'R.eyes(tl,"{n}","open",0);R.mouth(tl,"{n}","flat",0);R.look(tl,"{n}",-8,0,1.2,.3);R.look(tl,"{n}",8,0,2.6,.3);R.hover(tl,"{n}",0,4.5,5,1.2);')
s.narr("He went home early.", "It didn't.", 0.6, 2.0, 4.2, 70)
cam_wide(s, (960, 540, 1.0), (960, 520, 1.12), 0)
chapters.append(c)

# ===================== 3. DAY 3 (75–105) =====================
c = Ch(3, 75, 30)
card(c, 3.0, "DAY 3.", "MILO <i>4</i> · NOVA <i>1,920</i>")
s, m = wide_desk(c, 5.0, "day", OR, cams=[(760, 640, 1.2), (1140, 640, 1.25)])
face_set(s, m, "grin")
labels = ["EMAIL", "DATA", "SLIDES", "REPORTS"]
for k, (x, y) in enumerate([(560, 560), (1240, 560), (420, 640), (1400, 640)]):
    n = s.c("nova", x, y, 0.36, "mid", "hot")
    s.mid.append(f'<div class="lbl" style="left:{x + 10}px;top:{y - 40}px">{labels[k]}</div>')
    s.p(f'R.eyes(tl,"{n}","happy",0);R.hover(tl,"{n}",0,{s.d},6,{0.8 + k * 0.15});R.novaType(tl,"{n}",.2,{s.d});')
s.p(f'R.look(tl,"{m}",-12,0,.4);R.look(tl,"{m}",12,0,1.6);R.look(tl,"{m}",-10,0,2.8);R.blink(tl,"{m}",[2.0,4.1]);')
s, b = ots(c, 4.0, "day", OR)
for k, x in enumerate([960, 1180]):
    n = s.c("nova", x, 520, 0.42, "mid", "hot")
    s.p(f'R.eyes(tl,"{n}","happy",0);R.hover(tl,"{n}",0,4,6,{0.9 + k * 0.2});')
s.p(f'R.arm(tl,"{b}","R",-100,.3,.35,"back.out(1.4)");R.arm(tl,"{b}","R",-70,1.6,.3);R.arm(tl,"{b}","L",80,1.6,.35,"back.out(1.4)");R.arm(tl,"{b}","L",0,3.2,.3);R.tilt(tl,"{b}",6,.3,.3);R.tilt(tl,"{b}",-6,1.6,.3);')
s.bub("You, emails. You, the report.", 560, 300, 0.4, 3.6)
s, n = nova_cu(c, 3.0, scale=1.25, x=820, y=200)
for k, x in enumerate([260, 1350]):
    n2 = s.c("nova", x, 260, 1.0, "mid", "hot")
    s.p(f'R.eyes(tl,"{n2}","happy",0);R.mouth(tl,"{n2}","grin",0);R.hover(tl,"{n2}",{k * 0.2},3,8,1.1);')
s.bub("On it!", 960, 170, 0.5, 2.8, "nova")
s.bub("On it!", 410, 230, 0.65, 2.8, "nova", False)
s.bub("On it!", 1500, 230, 0.8, 2.8, "nova", False)
s = insert(c, 3.5, '<div id="c3s5c" style="position:absolute;left:560px;top:150px;width:800px;height:560px;background:#f4ede0;border:6px solid #16181d;transform:rotate(-2deg);text-align:center;font-family:Chalk;color:#16181d;padding-top:70px">'
           '<div style="font-size:52px;letter-spacing:.06em">EMPLOYEE OF THE WEEK</div><div style="font-size:150px;font-weight:700;color:#c46a12;margin-top:30px">MILO</div>'
           '<div style="font-size:40px;color:#7c6a52;margin-top:10px">productivity +900%</div></div>', "rgba(255,214,140,.4)", 960, 420)
s.p('tl.from("#c3s5c",{y:-700,rotation:-12,duration:.6,ease:"bounce.out"},.2);')
s.narr("Productivity: +900%.", "Not his.", 1.4, 2.3, 3.3, 760)
s.sfx(0.6, "click-soft", 0.5)
clock(c, 2.5, 9, 12, "12:00 PM")
s, m = face(c, 4.5, "#9fd3ff", "smile", False, bokeh="rgba(253,141,29,.3)")
s.mid.append(svg('<rect id="c3s7ph" x="760" y="820" width="260" height="380" rx="30" fill="#2a2d33" stroke="#16181d" stroke-width="10"/><rect x="782" y="842" width="216" height="330" rx="16" fill="#9fd3ff"/>'))
s.p(f'R.look(tl,"{m}",0,14,.1);tl.fromTo("#c3s7ph",{{y:0}},{{y:-10,duration:.6,yoyo:true,repeat:5}},0);R.mouth(tl,"{m}","neutral",2.2);R.blink(tl,"{m}",[1.2,3.4]);R.tilt(tl,"{m}",-5,2.2,.6);')
s.bub("<i>Done by lunch… is that good?</i>", 1250, 230, 1.2, 4.3, "think", False)
s, m = wide_desk(c, 4.5, "day", OR, cams=[(960, 640, 1.2), (960, 660, 1.45)])
face_set(s, m, "neutral")
for k, (x, y) in enumerate([(560, 560), (1240, 560), (420, 640), (1400, 640), (300, 520), (1560, 520)]):
    n = s.c("nova", x, y, 0.34, "mid", "hot")
    s.p(f'R.eyes(tl,"{n}","happy",0);R.hover(tl,"{n}",0,{s.d},6,{0.7 + k * 0.12});R.novaType(tl,"{n}",.1,{s.d});')
s.p(f'R.blink(tl,"{m}",[1.8]);R.breathe(tl,"{m}",0,4.5,.02,3);')
s.narr("Everyone was busy.", "Except him.", 0.6, 1.9, 4.1, 90)
chapters.append(c)

# ===================== 4. DAY 4 (105–135) =====================
c = Ch(4, 105, 30)
card(c, 3.0, "DAY 4.", "MILO <i>1</i> · NOVA <i>4,812</i>")
big = ('<div style="position:absolute;inset:0;background:#140d08"></div>'
       '<div id="c4s2tx" class="win" style="left:80px;top:620px;width:800px;height:96px;font-size:40px;font-weight:800;padding:20px 28px">&gt; Handle this week\'s work.</div>'
       '<div id="c4s2nova" style="position:absolute;left:1060px;top:40px;width:300px;height:620px;transform:scale(.85);transform-origin:0 0"></div>'
       '<div id="c4s2sp" style="position:absolute;left:1000px;top:580px;font-size:44px;font-weight:800;color:#FFB35C">Splitting into tasks…</div>')
s, h = pov(c, 4.5, big, OR, (0.1, 1.3))
s.p('document.querySelector("#c4s2nova").innerHTML=R.nova("c4s2nova");R.eyes(tl,"c4s2nova","open",0);'
    'tl.fromTo("#c4s2tx",{clipPath:"inset(0 100% 0 0)"},{clipPath:"inset(0 0% 0 0)",duration:1.1,ease:"steps(26)"},0.1);'
    'R.eyes(tl,"c4s2nova","wide",1.7);tl.set("#c4s2sp",{opacity:0},0);tl.fromTo("#c4s2sp",{opacity:0},{opacity:1,duration:.3},1.9);'
    'tl.set("#c4s2nova-dots",{opacity:1},2.2);R.eyes(tl,"c4s2nova","half",2.2);tl.to(["#c4s2nova-d1","#c4s2nova-d2","#c4s2nova-d3"],{y:-12,duration:.2,yoyo:true,repeat:5,stagger:.1},2.3);')
s = c.shot(5.0)  # NOVA lớn tách thành 8
office_bg(s, "day")
desk(s, OR, False, True, 0)
m = seat_milo(s)
face_set(s, m, "o")
s.mid.append(pool("c4s3gl", 960, 400, 1600, 1100, "rgba(253,141,29,.4)", 1))
bigN = s.c("nova", 810, 120, 0.9, "mid", "hot")
s.p(f'R.eyes(tl,"{bigN}","happy",0);tl.fromTo("#{bigN}",{{x:870,y:420,scale:0.3}},{{x:810,y:120,scale:0.9,duration:.8,ease:"back.out(1.4)"}},.2);R.arm(tl,"{bigN}","L",80,1.0,.3);R.arm(tl,"{bigN}","R",-80,1.0,.3);'
    f'tl.to("#{bigN}",{{opacity:0,duration:.25}},1.9);')
for k in range(8):
    x, y = [(120, 120), (520, 60), (1300, 60), (1650, 140), (60, 520), (1720, 520), (380, 330), (1460, 330)][k]
    n = s.c("nova", 870, 300, 0.3, "mid", "hot")
    s.mid.append(f'<div id="c4s3l{k}" class="lbl" style="left:{x + 20}px;top:{y - 44}px">AGENT {k + 1}</div>')
    s.p(f'tl.set("#{n}",{{opacity:0}},0);tl.set("#{n}",{{opacity:1}},1.9);tl.to("#{n}",{{x:{x},y:{y},duration:.7,ease:"power3.out"}},{1.9 + k * 0.05});'
        f'R.eyes(tl,"{n}","happy",0);R.hover(tl,"{n}",2.6,5,6,{0.7 + k * 0.07});tl.set("#c4s3l{k}",{{opacity:0}},0);tl.to("#c4s3l{k}",{{opacity:1,duration:.2}},{2.5 + k * 0.05});')
s.p(f'R.look(tl,"{m}",0,-14,.4);R.pupilSize(tl,"{m}",1.2,1.9,.2);R.look(tl,"{m}",-12,-10,2.4);R.look(tl,"{m}",12,-10,3.4);')
s.sfx(1.9, "whoosh-short", 0.45); s.sfx(2.1, "whoosh-short", 0.3)
cam_wide(s, (960, 560, 1.15), (960, 520, 1.0), 30)
s = c.shot(4.0)  # góc thấp: các AGENT bay qua đầu, Milo nhỏ bé
s.bg.append(svg('<rect x="-300" y="-300" width="2520" height="1680" fill="#101216"/>'
                + "".join(f'<rect x="{x}" y="0" width="160" height="40" fill="#20242c"/><rect x="{x}" y="40" width="160" height="10" fill="#ffd68c" opacity=".3"/>' for x in (200, 860, 1520))))
s.bg.append(pool("c4s4gl", 960, 300, 2000, 900, "rgba(253,141,29,.35)", 1))
ml = s.c("milo", 780, 700, 0.75, "mid", "rim", "low")
face_set(s, ml, "o")
s.p(f'R.look(tl,"{ml}",0,-16,0);R.look(tl,"{ml}",-14,-12,1.2);R.look(tl,"{ml}",14,-12,2.6);R.breathe(tl,"{ml}",0,4);')
for k in range(5):
    n = s.c("nova", -300, 0, [0.5, 0.7, 0.45, 1.1, 0.6][k], "fg" if k == 3 else "mid", "hot")
    y0 = [-40, 200, 20, -60, 120][k]
    s.p(f'R.eyes(tl,"{n}","happy",0);tl.fromTo("#{n}",{{x:{-400 - k * 120},y:{y0}}},{{x:2200,y:{y0 - 60},duration:{2.6 + k * 0.3},ease:"none"}},{k * 0.35});')
s.over.append('<div class="lbl" id="c4s4l" style="left:1180px;top:200px">AGENT 3</div>')
s.p('tl.fromTo("#c4s4l",{x:-1500},{x:900,duration:3.0,ease:"none"},.3);')
s.sfx(0.2, "whoosh-short", 0.3); s.sfx(1.2, "whoosh-short", 0.3)
cam_wide(s, (960, 620, 1.05), (960, 600, 1.0), 40)
s, n = nova_cu(c, 3.0, "happy", "smile", scale=1.6, x=720, y=180)
s.bub("All tasks complete.", 960, 220, 0.4, 2.8, "nova")
s.sfx(0.4, "ping", 0.35)
clock(c, 2.5, 9, 10, "10:00 AM")
s = c.shot(4.5)  # sếp sau vách kính nhìn Milo, bảng chi phí
s.bg.append(svg('<rect x="-300" y="-300" width="2520" height="1680" fill="#101216"/>'))
s.bg.append(pool("c4s7gl", 1400, 640, 900, 700, "rgba(253,141,29,.5)", 1))
mb = s.c("milo", 1310, 560, 0.45, "bg", "rim", "far")
s.p(f'R.mouth(tl,"{mb}","neutral",0);')
boss = s.c("boss", 260, 300, 1.7, "mid", "rim dim")
s.mid.append('<div id="c4s7tb" style="position:absolute;left:330px;top:640px;width:420px;height:280px;background:#1b1d22;border:6px solid #16181d;border-radius:18px;padding:22px;font-family:Nunito,sans-serif;font-weight:800;font-size:38px;color:#e9e6df;line-height:1.6">'
             'SALARY <span style="float:right">$5,000</span><br><span style="color:#FFB35C">AI</span><span style="float:right;color:#FFB35C">$20</span><br>'
             '<span style="font-size:30px;color:#8b92a3">/ month</span></div>')
s.fg.append(svg('<line x1="900" y1="-50" x2="900" y2="1130" stroke="#59627a" stroke-width="10" opacity=".5"/><path d="M980 0 L1180 0 L860 1080 L660 1080 Z" fill="#ffffff" opacity=".05"/><path d="M1300 0 L1360 0 L1040 1080 L980 1080 Z" fill="#ffffff" opacity=".05"/>'))
s.p('tl.from("#c4s7tb",{y:80,opacity:0,duration:.4,ease:"power2.out"},.8);')
cam_wide(s, (760, 560, 1.0), (820, 560, 1.06), 70)
s, m = face(c, 3.5, OR, "neutral", True)
s.p(f'R.look(tl,"{m}",-14,0,.5,.3);tl.fromTo("#{m}-sweat",{{opacity:0}},{{opacity:1,duration:.3}},1.2);tl.to("#{m}-sweat",{{y:20,duration:1.4}},1.4);R.blink(tl,"{m}",[2.4]);')
chapters.append(c)

# ===================== 5. DAY 5 (135–160) =====================
c = Ch(5, 135, 25)
card(c, 3.0, "DAY 5.", "MILO <i>0</i>")
mail = ('<div style="position:absolute;inset:0;background:#eef1f6"></div>'
        '<div style="position:absolute;left:180px;top:120px;width:1080px;font-family:Nunito,sans-serif;color:#1d2230">'
        '<div style="font-size:30px;color:#7c8597;font-weight:700">From: HR · 8:01 AM</div>'
        '<div style="font-size:52px;font-weight:800;margin:24px 0 40px">Your role has been automated.</div>'
        '<div id="c5s2b" style="font-size:40px;line-height:1.5;font-weight:600">Thank you for your service, Milo.<br>Please return your badge by noon.</div></div>')
s, h = pov(c, 5.0, mail, "#cfe0ff", (0.1, 1.2))
s.p(f'tl.to("#{h}-L",{{y:40,duration:1.4,ease:"power2.inOut"}},1.6);tl.to("#{h}-R",{{y:40,duration:1.4,ease:"power2.inOut"}},1.75);')
s.p('tl.from("#c5s2b",{opacity:0,duration:.5},1.2);')
s.sfx(0.2, "notification", 0.3)
s = c.shot(3.0)  # biển tên MILO -> NOVA
s.bg.append(svg('<rect x="-300" y="-300" width="2520" height="1680" fill="#0f1114"/><rect x="-300" y="620" width="2520" height="700" fill="#2a221b"/><line x1="-300" y1="620" x2="2220" y2="620" stroke="#4a3b2c" stroke-width="5"/>'))
s.bg.append(pool("c5s3gl", 1500, 520, 1700, 1100, "rgba(253,141,29,.5)", 1))
s.mid.append(svg(f'<path d="M300 470 L420 470 L410 650 L310 650 Z" fill="#cfc4b4" stroke="{INK}" stroke-width="8"/><path d="M420 510 q60 10 40 70 q-10 30 -45 30" fill="none" stroke="{INK}" stroke-width="10"/>'))
s.mid.append('<div id="c5s3p1" class="lay"><svg width="560" height="200" viewBox="0 0 560 200"><path d="M20 180 L60 30 L500 30 L540 180 Z" fill="#6e4f31" stroke="#16181d" stroke-width="8" stroke-linejoin="round"/><text x="280" y="140" text-anchor="middle" font-family="Chalk" font-weight="700" font-size="92" fill="#f4ede0">MILO</text></svg></div>'
             '<div id="c5s3p2" class="lay"><svg width="560" height="200" viewBox="0 0 560 200"><path d="M20 180 L60 30 L500 30 L540 180 Z" fill="#1b1d22" stroke="#FD8D1D" stroke-width="8" stroke-linejoin="round"/><text x="280" y="140" text-anchor="middle" font-family="Chalk" font-weight="700" font-size="92" fill="#FFB35C">NOVA</text></svg></div>'
             '<div id="c5s3h" class="lay hot"><svg width="900" height="300" viewBox="0 0 900 300" overflow="visible"><line x1="900" y1="150" x2="230" y2="150" stroke="#16181d" stroke-width="96" stroke-linecap="round"/><line x1="900" y1="150" x2="230" y2="150" stroke="#FD8D1D" stroke-width="66" stroke-linecap="round"/><circle cx="520" cy="150" r="40" fill="#2B2A35" stroke="#16181d" stroke-width="8"/><circle cx="200" cy="150" r="62" fill="#2B2A35" stroke="#16181d" stroke-width="10"/><path d="M150 110 q-50 -10 -70 20 M140 150 q-60 0 -80 30 M150 190 q-40 20 -50 50" stroke="#2B2A35" stroke-width="34" stroke-linecap="round" fill="none"/></svg></div>')
s.p('tl.set("#c5s3p1",{x:680,y:520},0);tl.set("#c5s3p2",{x:2100,y:520},0);tl.set("#c5s3h",{x:2100,y:480},0);'
    'tl.to("#c5s3h",{x:1060,y:470,duration:.55,ease:"power3.out"},.4);tl.to(["#c5s3h","#c5s3p1"],{x:"+=1300",duration:.5,ease:"power2.in"},1.05);'
    'tl.set(["#c5s3h","#c5s3p2"],{x:2100},1.6);tl.to(["#c5s3h","#c5s3p2"],{x:(i)=>i?680:1060,duration:.5,ease:"power3.out"},1.62);'
    'tl.fromTo("#c5s3p2",{y:500},{y:520,duration:.18,ease:"bounce.out"},2.1);tl.to("#c5s3h",{x:2300,duration:.35,ease:"power2.in"},2.3);')
s.sfx(0.45, "whoosh-short", 0.45); s.sfx(2.15, "click-soft", 0.55)
cam_wide(s, (960, 600, 1.0), (960, 640, 1.08), 20)
s = opening_wide(c, 3.5, push=False, full=False)
s, m = face(c, 3.5, OR, "wobble", True)
s.p(f'R.look(tl,"{m}",14,-2,.2);R.blink(tl,"{m}",[1.0]);tl.fromTo("#{m}-tear",{{opacity:0,y:-6}},{{opacity:1,y:0,duration:.3}},1.4);tl.to("#{m}-tear",{{y:36,duration:1.4,ease:"power1.in"}},1.7);')
s.bub("<i>I taught them my job.</i>", 1260, 240, 0.6, 3.4, "think", False)
s, n = nova_cu(c, 3.0)
s.p(f'R.arm(tl,"{n}","R",-150,.25,.35,"back.out(1.6)");tl.to("#{n}-armR",{{rotation:-125,svgOrigin:"204 264",duration:.22,yoyo:true,repeat:5}},.62);R.tilt(tl,"{n}",6,.3,.4);')
s.whisper("thanks for the<br>training data :)", 1260, 200, 0.8)
s = c.shot(4.0)  # quay lưng đi
office_bg(s, "night", True)
s.mid.append(pool("c5s7gl", 1300, 700, 1100, 760, "rgba(253,141,29,.55)", 1))
for k, (x, y) in enumerate([(1100, 500), (1300, 470)]):
    n = s.c("nova", x, y, 0.42, "mid", "hot")
    s.p(f'R.eyes(tl,"{n}","happy",0);R.hover(tl,"{n}",0,4,6,{0.9 + k * 0.2});')
mb = s.c("milo", 330, 458, 0.6, "mid", "rim", "box")
s.p(f'R.holdBox("{mb}");R.mouth(tl,"{mb}","sad",0);tl.set("#{mb}-brows",{{opacity:0}},0);tl.set("#{mb}-browsSad",{{opacity:1}},0);'
    f'document.querySelector("#{mb}-svg").insertAdjacentHTML("beforeend",BOX);R.look(tl,"{mb}",10,-2,.1);'
    f'tl.to("#{mb}-svg",{{scaleX:-1,transformOrigin:"50% 50%",duration:.18,ease:"power2.inOut"}},.8);R.walk(tl,"{mb}",1.0,2.9,330,-140,0.36);')
s.narr("On Day 1, he did everything.", "On Day 5, he did nothing.", 0.3, 1.5, 3.7, 90)
fg_plant(s, 1650, True)
cam_wide(s, (860, 600, 1.4), (820, 600, 1.3), 40)
chapters.append(c)

# ===================== 6. ĐÊM HÔM ĐÓ (160–185) =====================
c = Ch(6, 160, 25)


def apartment(s):
    s.bg.append(svg(f'<rect x="-300" y="-300" width="2520" height="1680" fill="#0d0f15"/>'
                    f'<rect x="1100" y="140" width="560" height="460" fill="#0e1528" stroke="{LINE}" stroke-width="5"/><line x1="1380" y1="140" x2="1380" y2="600" stroke="{LINE}" stroke-width="5"/>'
                    + "".join(f'<rect x="{x}" y="{y}" width="9" height="11" fill="#e8b86a" opacity=".7"/>' for x, y in [(1140, 470), (1180, 430), (1230, 500), (1300, 450), (1420, 480), (1470, 420), (1530, 500), (1600, 440)])
                    + f'<circle cx="1560" cy="230" r="40" fill="#d9dde6" opacity=".8"/><line x1="-300" y1="860" x2="2220" y2="860" stroke="{LINE}" stroke-width="4"/>'))
    s.bg.append(pool(f"{s.id}moon", 1380, 380, 900, 700, "rgba(150,170,220,.22)", 1))


s = c.shot(4.0)
apartment(s)
ms = s.c("milo", 700, 560, 0.62, "mid", "rim", "sit")
s.mid.append(svg(f'<g transform="translate(700 560) scale(.62)"><rect x="70" y="330" width="80" height="150" rx="36" fill="#2B4D7D" stroke="{INK}" stroke-width="8" transform="rotate(-8 110 400)"/><rect x="150" y="330" width="80" height="150" rx="36" fill="#2B4D7D" stroke="{INK}" stroke-width="8" transform="rotate(8 190 400)"/></g>'))
s.p(f'tl.set(["#{ms}-legL","#{ms}-legR"],{{opacity:0}},0);R.pose(tl,"{ms}","L",-10,-48);R.pose(tl,"{ms}","R",10,48);'
    f'R.mouth(tl,"{ms}","sad",0);tl.set("#{ms}-brows",{{opacity:0}},0);tl.set("#{ms}-browsSad",{{opacity:1}},0);R.breathe(tl,"{ms}",0,4.5,.025,3.2);R.blink(tl,"{ms}",[1.4,3.6]);R.look(tl,"{ms}",0,10,.2);')
s.mid.append('<div class="lay" id="c6s1bx" style="left:430px;top:580px">' + "</div>")
s.p('document.querySelector("#c6s1bx").innerHTML=BOX;tl.set("#c6s1bx",{scale:.6,transformOrigin:"0 0"},0);')
s.p('tl.set("#c6s1bx svg",{overflow:"visible"},0);')
s.fg.append(svg('<path d="M-50 1080 L-50 700 Q120 680 160 1080 Z" fill="#07080a"/>'))
cam_wide(s, (1000, 600, 1.15), (960, 620, 1.25), 50)
s, m = face(c, 3.0, "#9fd3ff", "sad", True, bokeh="rgba(150,170,220,.22)")
s.mid.append(svg('<rect x="760" y="820" width="260" height="380" rx="30" fill="#2a2d33" stroke="#16181d" stroke-width="10"/><rect x="782" y="842" width="216" height="330" rx="16" fill="#9fd3ff"/>'))
s.p(f'R.look(tl,"{m}",0,14,.1);R.blink(tl,"{m}",[1.4]);')
s.bub("<i>What did I do wrong?</i>", 1250, 240, 0.4, 2.9, "think", False)
s = insert(c, 3.0, '<div id="c6s3n" style="position:absolute;left:720px;top:280px;width:460px;height:420px;background:#FFE27A;border:5px solid #16181d;transform:rotate(4deg);font-family:Hand,cursive;font-size:70px;line-height:1.1;color:#2a2416;padding:60px 40px">Great work,<br>Milo! :)</div>',
           "rgba(150,170,220,.25)", 960, 420)
s.mid.append(svg(f'<circle cx="700" cy="760" r="70" fill="#FEE8C9" stroke="{INK}" stroke-width="9"/><circle cx="1220" cy="720" r="70" fill="#FEE8C9" stroke="{INK}" stroke-width="9"/>'))
s.p('tl.fromTo("#c6s3n",{rotation:4},{rotation:1,duration:3,ease:"sine.inOut"},0);')
for k, src in enumerate(["day2", "day3", "day4"]):  # hồi tưởng xám
    s = c.shot(2.0)
    s.cls = "mem"
    office_bg(s, "day")
    desk(s, OR, False, True, 0)
    m = seat_milo(s)
    face_set(s, m, ["grin", "grin", "neutral"][k])
    if k == 1:
        s.p(f'R.arm(tl,"{m}","R",-100,.1,.3);')
    if k == 2:
        s.p(f'R.look(tl,"{m}",0,-14,.1);')
    for j in range([1, 4, 8][k]):
        n = s.c("nova", [(1240, 560), (560, 560), (420, 640), (1400, 640), (300, 300), (1560, 300), (760, 180), (1100, 180)][j][0],
                [(1240, 560), (560, 560), (420, 640), (1400, 640), (300, 300), (1560, 300), (760, 180), (1100, 180)][j][1], 0.34, "mid", "")
        s.p(f'R.eyes(tl,"{n}","happy",0);')
    s.over.append(f'<div class="narr" style="top:80px">{["Day 2: he let it help.", "Day 3: he let it do.", "Day 4: he let it decide."][k]}</div>')
    cam_wide(s, (960, 640, 1.3), (960, 640, 1.38), 20)
    s.sfx(0.0, "whoosh-short", 0.2)
black_narr(c, 2.4, "The job changed.", "He didn't.", 0.2, 0.9)
s, m = face(c, 2.6, "#ffd68c", "neutral", False, bokeh="rgba(255,214,140,.2)")
s.p(f'R.look(tl,"{m}",0,0,.1);tl.to("#{m}-brows",{{y:8,duration:.4}},.8);R.blink(tl,"{m}",[1.8]);R.pupilSize(tl,"{m}",1.1,1.0,.3);')
s = c.shot(4.0)
apartment(s)
s.mid.append(pool("c6s9lt", 960, 760, 900, 600, "rgba(255,214,140,.45)", 1))
mw = s.c("milo", 820, 330, 0.85, "mid", "rim", "up")
s.mid.append(svg(f'<path d="M780 980 L1140 980 L1160 1000 L760 1000 Z" fill="#2a2d33" stroke="{INK}" stroke-width="5"/><path d="M800 860 L1120 860 L1140 980 L780 980 Z" fill="#1b1d22" stroke="{INK}" stroke-width="5"/><rect x="815" y="872" width="310" height="96" fill="#ffd68c" opacity=".9"/>'))
s.p(f'tl.set(["#{mw}-legL","#{mw}-legR"],{{opacity:0}},0);tl.fromTo("#{mw}",{{x:832,y:900}},{{x:832,y:540,duration:.9,ease:"power2.out"}},.3);R.mouth(tl,"{mw}","smile",.9);R.arm(tl,"{mw}","R",-40,1.2,.35);R.look(tl,"{mw}",0,12,1.4);R.blink(tl,"{mw}",[2.4]);R.breathe(tl,"{mw}",1.2,4);')
s.bub("Then I'll learn to run it.", 960, 520, 1.4, 3.8)
cam_wide(s, (960, 640, 1.2), (960, 600, 1.1), 40)
chapters.append(c)

# ===================== 7. DAY 6 → 90 (185–210) =====================
c = Ch(7, 185, 25)
card(c, 2.2, "DAY 6.", "MILO <i>learning</i>")
course = ('<div style="position:absolute;inset:0;background:#1d2230"></div>'
          '<div style="position:absolute;left:60px;top:60px;width:900px;height:520px;background:#0f1114;border-radius:16px;display:flex;align-items:center;justify-content:center;color:#ffd68c;font-size:56px;font-weight:800">&#9654; How AI agents work</div>'
          '<div style="position:absolute;left:1000px;top:60px;width:380px;color:#e9e6df;font-size:34px;font-weight:700;line-height:1.7">Notes<br>· give clear goals<br>· split the work<br>· <span style="color:#FFB35C">check every result</span></div>'
          '<div style="position:absolute;left:60px;top:620px;width:900px" class="bar"><b id="c7s2pb"></b></div>')
s, h = pov(c, 3.3, course, "#ffd68c", (0.2, 3.0))
s.p('tl.to("#c7s2pb",{width:"85%",duration:3,ease:"none"},.1);')
card(c, 1.8, "DAY 30.", "MILO + <i>3 NOVAs</i>", 170)
fix = ('<div style="position:absolute;inset:0;background:#eef1f6"></div>'
       '<div style="position:absolute;left:120px;top:90px;font-size:48px;font-weight:800">Q3 report — by NOVA</div>'
       '<div style="position:absolute;left:120px;top:200px;font-size:38px;line-height:1.8;font-weight:700">Revenue: $1.2M<br>Customers: <span id="c7s4bad" style="color:#d33">48,000,000</span><br>Growth: 12%</div>'
       '<div id="c7s4x" style="position:absolute;left:820px;top:240px;font-size:200px;color:#d33;font-weight:800">✗</div>'
       '<div id="c7s4ok" style="position:absolute;left:820px;top:240px;font-size:200px;color:#2e9e57;font-weight:800">✓</div>')
s, h = pov(c, 3.2, fix, "#ffd68c", (1.0, 2.0))
s.p('tl.set("#c7s4ok",{opacity:0},0);tl.from("#c7s4x",{scale:2,opacity:0,duration:.3,ease:"back.out(2)"},.3);'
    'tl.to("#c7s4bad",{color:"#2e9e57",duration:.1},2.0);tl.set("#c7s4bad",{textContent:"4,800"},2.0);'
    'tl.to("#c7s4x",{opacity:0,duration:.15},2.0);tl.fromTo("#c7s4ok",{opacity:0,scale:2},{opacity:1,scale:1,duration:.3,ease:"back.out(2)"},2.1);')
s.sfx(0.3, "error", 0.35); s.sfx(2.1, "ping", 0.4)
s, b = ots(c, 4.0, "dawn", "#ffd68c")
for k, x in enumerate([920, 1120, 1320]):
    n = s.c("nova", x, 500, 0.4, "mid", "hot")
    s.p(f'R.eyes(tl,"{n}","happy",0);R.hover(tl,"{n}",0,4,6,{0.9 + k * 0.15});')
s.p(f'R.arm(tl,"{b}","R",-100,.3,.35,"back.out(1.4)");R.arm(tl,"{b}","R",-80,1.8,.3);R.arm(tl,"{b}","R",-30,3.2,.3);')
s.narr("Learn how it works. Direct it.", "Check it. Own the result.", 0.3, 1.6, 3.7, 80)
card(c, 1.8, "DAY 90.", "MILO + <i>12 NOVAs</i>", 170)
s = c.shot(4.2)  # văn phòng mới, ánh vàng ấm, Milo chỉ huy
office_bg(s, "dawn")
s.mid.append(pool("c7s7gl", 960, 600, 1800, 1100, "rgba(255,200,120,.45)", 1))
pts = [(560, 470), (700, 430), (1100, 430), (1240, 470), (420, 520), (1380, 520)]
ns = []
for k, (x, y) in enumerate(pts):
    n = s.c("nova", x, y, 0.42, "mid", "hot")
    ns.append(n)
    s.p(f'R.eyes(tl,"{n}","open",0);R.hover(tl,"{n}",0,4.2,6,{0.8 + k * 0.1});R.eyes(tl,"{n}","happy",{2.0 + k * 0.05});')
mc = s.c("milo", 840, 440, 0.8, "mid", "rim", "boss")
s.p(f'R.mouth(tl,"{mc}","smile",0);R.arm(tl,"{mc}","R",-110,1.2,.35,"back.out(1.4)");R.arm(tl,"{mc}","R",0,3.0,.35);R.look(tl,"{mc}",0,0,0);R.blink(tl,"{mc}",[.8,3.4]);R.breathe(tl,"{mc}",0,4.2);')
s.bub("Don't be replaced. Be the one in charge.", 960, 300, 1.3, 4.1)
s.sfx(1.3, "whoosh-short", 0.3)
cam_wide(s, (960, 700, 1.6), (960, 580, 1.15), 40)
card(c, 4.5, "WHICH DAY ARE YOU ON?", "AFTER <i>AI</i>", 120)
chapters.append(c)

# ================= ghi file =================
BOX_JS = r"""const BOX = `<path d="M150 360 q-30 -70 -8 -110 q14 30 8 110 M150 360 q30 -60 64 -80 q-8 40 -64 80" fill="#3c6b3f" stroke="#16181d" stroke-width="6"/>
<rect x="166" y="300" width="56" height="70" rx="4" fill="#2a2d33" stroke="#16181d" stroke-width="6" transform="rotate(12 194 335)"/>
<rect x="60" y="350" width="180" height="120" rx="6" fill="#8a6440" stroke="#16181d" stroke-width="8"/>
<path d="M60 350 L40 318 L120 318 L132 350 M240 350 L262 320 L180 320 L168 350" fill="#9b7450" stroke="#16181d" stroke-width="7" stroke-linejoin="round"/>
<line x1="80" y1="398" x2="220" y2="398" stroke="#6e4f31" stroke-width="5"/>`;
"""
RIG = RIG + "\n" + BOX_JS
comp = ROOT / "compositions"
for f in comp.glob("*.html"):
    f.unlink()
for ch in chapters:
    assert abs(ch.cur - ch.dur) < 0.01, (ch.id, ch.cur, ch.dur)
for ch in chapters:
  for sh in ch.shots:
    html = sh.comp()
    # BOX ngoài <svg> của c6s1: bọc vào svg riêng
    html = html.replace('document.querySelector("#c6s1bx").innerHTML=BOX;', 'document.querySelector("#c6s1bx").innerHTML=`<svg width="300" height="620" viewBox="0 0 300 620" overflow="visible">${BOX}</svg>`;')
    (comp / f"{sh.id}.html").write_text(html, encoding="utf-8")

TOTAL = 210
DUR = {f: float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(ROOT / "assets/sfx" / f"{f}.mp3")],
                               capture_output=True, text=True).stdout) for f in {x[1] for x in SFX}}
hosts = "\n".join(f'      <div id="{sh.id}" data-composition-id="{sh.id}" data-composition-src="compositions/{sh.id}.html" data-start="{round(ch.start + sh.t0, 2)}" '
                  f'data-duration="{sh.d}" data-track-index="1" data-track-kind="graphics" data-width="1920" data-height="1080"></div>' for ch in chapters for sh in ch.shots)
audio = "\n".join(f'      <audio id="sfx{i}" class="clip" src="assets/sfx/{f}.mp3" data-start="{t}" data-duration="{min(DUR[f], 2.4, TOTAL - t):.2f}" data-track-index="{10 + i % 8}" data-volume="{min(1.0, round(v * 1.5, 2))}"></audio>'
                  for i, (t, f, v) in enumerate(sorted(SFX)))
music = """      <!-- Nhạc: Thư viện âm thanh YouTube, giấy phép YouTube (xem assets/music/NGUON.md) -->
      <audio id="mUp1" class="clip" src="assets/music/upbeat.mp3" data-start="0" data-duration="9.4" data-media-start="30" data-track-index="20" data-volume="0.7" data-fade-in="0.3" data-fade-out="0.3"></audio>
      <audio id="mCalm" class="clip" src="assets/music/calm.mp3" data-start="12" data-duration="33.5" data-media-start="0" data-track-index="21" data-volume="0.75" data-fade-in="1" data-fade-out="1.5"></audio>
      <audio id="mUp2" class="clip" src="assets/music/upbeat.mp3" data-start="44.5" data-duration="95.6" data-media-start="0" data-track-index="22" data-volume="0.7" data-fade-in="1.5" data-fade-out="0.2"></audio>
      <audio id="mSad" class="clip" src="assets/music/sad.mp3" data-start="141.5" data-duration="44" data-media-start="2.5" data-track-index="23" data-volume="0.85" data-fade-in="2" data-fade-out="1.5"></audio>
      <audio id="mHope" class="clip" src="assets/music/hope.mp3" data-start="184.5" data-duration="25.5" data-media-start="0" data-track-index="24" data-volume="0.75" data-fade-in="1.5" data-fade-out="1.5"></audio>"""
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
{music}
{audio}
    </div>
    <script>
      window.__timelines["main"] = gsap.timeline({{ paused: true }});
    </script>
  </body>
</html>
""", encoding="utf-8")
print(len(chapters), "chương,", sum(len(c.shots) for c in chapters), "cảnh,", len(SFX), "SFX")
