#!/usr/bin/env python3
"""Build compositions/*.html from src/scenes/*.html.

Placeholders in a scene source:
  {{TUE:prefix}}        TUE rig (ids prefixed), wrapper <div id="prefix-tue">
  {{NPC:p:type#0.2|0.1|?}}  NPC with a friendship-years tag (values split by |, shown with numShow/numSet)
  {{NPC:prefix:type}}   a side character on the same rig (types in NPC below), wrapper <div id="prefix-tue">
  {{RIGLIB}}            src/rig_lib.js
Edit sources, then run: python3 src/build.py
"""
import re, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "src"
svg = (SRC / "rig_svg.html").read_text()
lib = (SRC / "rig_lib.js").read_text()

# TUE colours that an NPC recolours: body gradient, limbs, shade, lid, clothing (hoodie) and its trims
BODY = ["#A87DFF", "#8457FF", "#6A3BEF"]
LIMB, LIMB_FAR, SHADE, LID = "#7448F2", "#5F35D6", "#5A2FD8", "#8F63FF"
CLOTH = ["#FFD04D", "#F2B320", "#F7BE2A", "#E3A21A", "#EDAA1C", "#D9981A", "#FFCB3A", "#C98A10"]

NPC = {
  "mom": dict(body=["#F9C4AA", "#EFA588", "#D98A6E"], limb="#E3967B", far="#C97F66", lid="#F2B096",
    cloth=["#C96A8A", "#B85879", "#D07A96", "#A84B6B", "#B85879", "#9C4563", "#D07A96", "#8E3C58"],
    accF='''<g><circle cx="-60" cy="-700" r="0"/><ellipse cx="0" cy="-706" rx="70" ry="52" fill="#C9C3D8"/><ellipse cx="0" cy="-748" rx="44" ry="38" fill="#B8B1CB"/><path d="M-60 -700 q60 -30 120 0" stroke="#A39BB9" stroke-width="6" fill="none"/>
      <circle cx="-60" cy="-486" r="72" fill="none" stroke="#6B3A2A" stroke-width="9"/><circle cx="64" cy="-486" r="72" fill="none" stroke="#6B3A2A" stroke-width="9"/><path d="M12 -492 h-0" stroke="#6B3A2A" stroke-width="9"/><path d="M-8 -490 q4 -10 12 0" stroke="#6B3A2A" stroke-width="8" fill="none"/>
      <g fill="#FFF8EC"><circle cx="-60" cy="-318" r="8"/><circle cx="-30" cy="-310" r="8"/><circle cx="0" cy="-307" r="8"/><circle cx="30" cy="-310" r="8"/><circle cx="60" cy="-318" r="8"/></g>
      <g fill="#E8C47A"><circle cx="-60" cy="-260" r="9"/><circle cx="-60" cy="-200" r="9"/><circle cx="60" cy="-260" r="9"/><circle cx="60" cy="-200" r="9"/></g></g>''',
    accS='''<g><ellipse cx="-70" cy="-690" rx="58" ry="46" fill="#C9C3D8"/><ellipse cx="-104" cy="-640" rx="40" ry="36" fill="#B8B1CB"/>
      <circle cx="62" cy="-492" r="58" fill="none" stroke="#6B3A2A" stroke-width="9"/><path d="M4 -500 h-60" stroke="#6B3A2A" stroke-width="7"/></g>'''),
  "friend": dict(body=["#9FE3CC", "#73C9AD", "#4FA98D"], limb="#5DB59A", far="#4C9A82", lid="#86D6BC",
    cloth=["#E86A55", "#D2513E", "#F07E6A", "#B8442F", "#D2513E", "#A63C2A", "#F07E6A", "#8F3324"],
    accF='''<g><path d="M-150 -560 Q-150 -720 0 -720 Q150 -720 150 -560 Q0 -610 -150 -560Z" fill="#26305E"/><rect x="-60" y="-604" width="120" height="16" rx="8" fill="#3B4A86"/>
      <rect x="-140" y="-566" width="280" height="14" rx="7" fill="#3B4A86"/>
      <g stroke="#B8442F" stroke-width="6"><path d="M-160 -270 h126 M34 -270 h126 M-160 -210 h126 M34 -210 h126"/></g><g stroke="#B8442F" stroke-width="6"><path d="M-100 -320 v190 M100 -320 v190"/></g>
      <rect x="-30" y="-330" width="60" height="200" fill="#F4F1EA"/><text x="0" y="-240" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="34" fill="#26305E">NY</text></g>''',
    accS='''<g><path d="M-124 -560 Q-124 -720 0 -720 Q124 -720 124 -560 Q0 -604 -124 -560Z" fill="#26305E"/><path d="M-120 -590 q-60 10 -80 40 q40 -10 80 -14Z" fill="#26305E"/></g>'''),
  "boss": dict(body=["#A9B8D8", "#8396C0", "#62759F"], limb="#6F82AA", far="#5A6C93", lid="#9AABD0",
    cloth=["#2E3A66", "#253058", "#36447A", "#1C2546", "#253058", "#18203C", "#36447A", "#121A33"],
    accF='''<g><path d="M-36 -330 L0 -270 L36 -330 L36 -120 L-36 -120Z" fill="#F4F6FB"/><path d="M-14 -300 L14 -300 L22 -150 L0 -122 L-22 -150Z" fill="#D94848"/><path d="M-14 -300 h28 l-6 -16 h-16Z" fill="#B53636"/>
      <rect x="-122" y="-532" width="112" height="84" rx="14" fill="none" stroke="#1C2546" stroke-width="8"/><rect x="8" y="-532" width="112" height="84" rx="14" fill="none" stroke="#1C2546" stroke-width="8"/><path d="M-10 -496 h18" stroke="#1C2546" stroke-width="8"/>
      <path d="M-40 -432 q40 22 80 0 q-40 6 -80 0Z" fill="#4A4F66"/><path d="M-130 -650 q130 -90 260 0 q-20 -60 -130 -70 q-110 10 -130 70Z" fill="#4A4F66"/>
      <rect x="100" y="-292" width="34" height="8" rx="4" fill="#F4F6FB"/></g>''',
    accS='''<g><path d="M110 -320 L126 -320 L126 -140 L104 -140Z" fill="#F4F6FB"/><path d="M118 -300 l10 0 6 140 -12 20 -10 -20Z" fill="#D94848"/>
      <rect x="22" y="-534" width="92" height="84" rx="14" fill="none" stroke="#1C2546" stroke-width="8"/><path d="M-110 -640 q110 -90 230 0 q-20 -60 -110 -70 q-100 10 -120 70Z" fill="#4A4F66"/></g>'''),
  "crush": dict(body=["#FFC1DA", "#F59AC0", "#DE79A5"], limb="#E886B0", far="#C96E96", lid="#F8AECB",
    cloth=["#43B3AB", "#349A92", "#52C4BC", "#2A847D", "#349A92", "#21706A", "#52C4BC", "#1B5E59"],
    accF='''<g><path d="M-160 -500 Q-170 -735 0 -735 Q170 -735 160 -500 L150 -430 Q140 -520 110 -560 Q60 -600 0 -590 Q-60 -600 -110 -560 Q-140 -520 -150 -430Z" fill="#3A2A4A"/>
      <path d="M-110 -560 q40 -40 110 -36 q-20 30 -60 40 q-20 0 -50 -4Z" fill="#4B385E"/><circle cx="118" cy="-640" r="18" fill="#FFD04D"/>
      <path d="M-178 -300 q-30 120 -10 190 h70 q10 -80 -20 -190Z" fill="#F4E3C8" stroke="#D9C09A" stroke-width="6"/><path d="M-170 -300 q20 -80 50 0" stroke="#D9C09A" stroke-width="6" fill="none"/></g>''',
    accS='''<g><path d="M-130 -500 Q-140 -735 0 -735 Q140 -735 128 -560 Q90 -600 40 -598 Q-40 -600 -90 -560 Q-110 -520 -120 -430Z" fill="#3A2A4A"/><circle cx="-60" cy="-660" r="16" fill="#FFD04D"/></g>'''),
  "neighbor": dict(body=["#EADBB8", "#D8C196", "#BFA478"], limb="#CBB487", far="#AE9870", lid="#E0CEA6",
    cloth=["#6E8F5A", "#5C7B4A", "#7FA068", "#4B6A3B", "#5C7B4A", "#3F5A31", "#7FA068", "#344C29"],
    accF='''<g><path d="M-150 -620 Q-150 -720 0 -724 Q150 -720 150 -620 Q0 -660 -150 -620Z" fill="#7A5A3E"/><rect x="-160" y="-630" width="320" height="22" rx="11" fill="#5E432C"/>
      <path d="M-158 -340 Q0 -300 158 -340 L158 -300 Q0 -262 -158 -300Z" fill="#D94848"/><g stroke="#F4F1EA" stroke-width="10"><path d="M-110 -326 v30 M-40 -318 v30 M30 -318 v30 M100 -326 v30"/></g>
      <path d="M60 -300 q20 90 0 150 h-44 q14 -70 0 -150Z" fill="#D94848"/>
      <path d="M-120 -560 q60 -34 110 -6 M10 -566 q50 -30 110 6" stroke="#F4F4F4" stroke-width="20" fill="none" stroke-linecap="round"/>
      <path d="M-40 -432 q40 30 80 0" stroke="#F4F4F4" stroke-width="16" fill="none" stroke-linecap="round"/>
      <g id="NPCID-cane"><path d="M210 -20 V-230 q0 -40 -40 -40" stroke="#7A5A3E" stroke-width="14" fill="none" stroke-linecap="round"/></g></g>''',
    accS='''<g><path d="M-124 -620 Q-124 -720 0 -724 Q124 -720 124 -620 Q0 -660 -124 -620Z" fill="#7A5A3E"/><path d="M120 -628 h40 q10 0 0 14 h-40Z" fill="#5E432C"/>
      <path d="M-130 -340 Q0 -300 130 -340 L130 -300 Q0 -262 -130 -300Z" fill="#D94848"/><path d="M28 -572 q40 -24 84 6" stroke="#F4F4F4" stroke-width="18" fill="none" stroke-linecap="round"/></g>'''),
  "coworker": dict(body=["#E2B486", "#CC9566", "#B07848"], limb="#C18A5B", far="#A77447", lid="#D9A777",
    cloth=["#A493E0", "#8E7BD1", "#B5A6EA", "#7A66BF", "#8E7BD1", "#6A57AD", "#B5A6EA", "#5B4A99"],
    accF='''<g><path d="M-152 -560 Q-152 -730 0 -730 Q152 -730 152 -560 Q100 -640 0 -640 Q-100 -640 -152 -560Z" fill="#2B1E2E"/><ellipse cx="0" cy="-748" rx="34" ry="22" fill="#2B1E2E"/>
      <path d="M-40 -330 L0 -190 L40 -330" stroke="#2A1460" stroke-width="6" fill="none"/><rect x="-26" y="-196" width="52" height="66" rx="8" fill="#F4F6FB" stroke="#2A1460" stroke-width="4"/><rect x="-16" y="-184" width="32" height="20" rx="3" fill="#7FD8F0"/>
      <g fill="#FFD04D"><circle cx="-146" cy="-440" r="9"/><circle cx="148" cy="-440" r="9"/></g></g>''',
    accS='''<g><path d="M-124 -560 Q-124 -730 0 -730 Q124 -730 124 -560 Q80 -640 0 -640 Q-80 -640 -124 -560Z" fill="#2B1E2E"/><path d="M-110 -640 q-80 40 -60 200 q20 -100 70 -150Z" fill="#2B1E2E"/></g>'''),
  "dez": dict(body=["#C98F65", "#B07650", "#8E5C3C"], limb="#A26C48", far="#8A5A3B", lid="#BC8460",
    cloth=["#3F8F6A", "#337A59", "#4BA37A", "#28654A", "#337A59", "#21573F", "#4BA37A", "#1B4A35"],
    accF='''<g><path d="M-156 -600 Q-160 -742 0 -746 Q160 -742 156 -600 Q120 -650 0 -652 Q-120 -650 -156 -600Z" fill="#2B2320"/><rect x="-162" y="-622" width="324" height="34" rx="17" fill="#C2492F"/><circle cx="0" cy="-752" r="20" fill="#C2492F"/>
      <rect x="-122" y="-528" width="108" height="86" rx="20" fill="none" stroke="#2B2320" stroke-width="9"/><rect x="14" y="-528" width="108" height="86" rx="20" fill="none" stroke="#2B2320" stroke-width="9"/><path d="M-14 -492 h28" stroke="#2B2320" stroke-width="8"/>
      <g stroke="#28654A" stroke-width="7"><path d="M-150 -280 h300 M-150 -220 h300 M-150 -160 h300 M-90 -330 v200 M-30 -330 v200 M30 -330 v200 M90 -330 v200"/></g>
      <path d="M-40 -330 L0 -270 L40 -330" fill="#F2E6D0"/></g>''',
    accS='''<g><path d="M-130 -600 Q-134 -742 0 -746 Q134 -742 130 -600 Q100 -650 0 -652 Q-100 -650 -130 -600Z" fill="#2B2320"/><rect x="-136" y="-622" width="272" height="34" rx="17" fill="#C2492F"/>
      <rect x="20" y="-528" width="100" height="86" rx="20" fill="none" stroke="#2B2320" stroke-width="9"/></g>'''),
  "marnie": dict(body=["#F7D3BC", "#EDB79A", "#D69A7C"], limb="#E3A88B", far="#C98F73", lid="#F1C2A6",
    cloth=["#3FA7A0", "#338C86", "#4FBAB3", "#28736E", "#338C86", "#215F5B", "#4FBAB3", "#1A4F4B"],
    accF='''<g><g fill="#C2502E"><circle cx="-130" cy="-640" r="62"/><circle cx="-60" cy="-700" r="64"/><circle cx="20" cy="-716" r="64"/><circle cx="96" cy="-690" r="62"/><circle cx="150" cy="-620" r="54"/><circle cx="-170" cy="-560" r="46"/><circle cx="176" cy="-548" r="44"/></g>
      <g fill="#FF8FB1"><circle cx="-168" cy="-420" r="12"/><circle cx="170" cy="-420" r="12"/></g>
      <path d="M-150 -330 L-40 -330 L-60 -120 L-150 -120Z M150 -330 L40 -330 L60 -120 L150 -120Z" fill="#28736E" opacity=".55"/>
      <g fill="#F2E6D0"><circle cx="-52" cy="-270" r="9"/><circle cx="-56" cy="-210" r="9"/><circle cx="-60" cy="-150" r="9"/></g></g>''',
    accS='''<g fill="#C2502E"><circle cx="-110" cy="-640" r="60"/><circle cx="-40" cy="-704" r="62"/><circle cx="40" cy="-712" r="60"/><circle cx="104" cy="-660" r="52"/><circle cx="-150" cy="-560" r="48"/><circle cx="-160" cy="-480" r="40"/></g>'''),
  "gus": dict(body=["#EBC9A0", "#D8B083", "#BC9466"], limb="#CDA478", far="#B08B60", lid="#E2BC92",
    cloth=["#3C82C6", "#2F6FB0", "#3C82C6", "#235A93", "#2F6FB0", "#1C4B7C", "#3C82C6", "#163D66"],
    accF='''<g><path d="M-150 -590 Q-150 -730 0 -734 Q150 -730 150 -590 Q140 -660 60 -664 Q-20 -640 -150 -590Z" fill="#6B4B2E"/>
      <path d="M-70 -440 q35 -26 70 -6 q35 -20 70 6 q-20 22 -70 6 q-50 16 -70 -6Z" fill="#6B4B2E"/>
      <g stroke="#235A93" stroke-width="10"><path d="M-150 -290 h300 M-150 -200 h300 M-80 -330 v210 M80 -330 v210"/></g><g stroke="#C94F4F" stroke-width="4"><path d="M-150 -245 h300 M0 -330 v210"/></g></g>''',
    accS='''<g><path d="M-124 -590 Q-124 -730 0 -734 Q124 -730 124 -590 Q110 -660 40 -664 Q-20 -640 -124 -590Z" fill="#6B4B2E"/><path d="M40 -440 q40 -22 80 4 q-30 20 -80 -4Z" fill="#6B4B2E"/></g>'''),
  "kyle": dict(body=["#E0A37A", "#C9875C", "#AA6C44"], limb="#BD7C52", far="#A16742", lid="#D69871",
    cloth=["#D9473F", "#C23A33", "#E85A52", "#A62E28", "#C23A33", "#8E2621", "#E85A52", "#781F1B"],
    accF='''<g><path d="M-150 -610 Q-150 -720 0 -724 Q150 -720 150 -610 Q0 -640 -150 -610Z" fill="#E8C35A"/><rect x="-160" y="-612" width="320" height="30" rx="15" fill="#F4F6FB"/>
      <path d="M-70 -330 q70 60 140 0" stroke="#781F1B" stroke-width="8" fill="none"/></g>''',
    accS='''<g><path d="M-124 -610 Q-124 -720 0 -724 Q124 -720 124 -610 Q0 -640 -124 -610Z" fill="#E8C35A"/><rect x="-130" y="-612" width="260" height="30" rx="15" fill="#F4F6FB"/></g>'''),
  "date": dict(body=["#F1D2B2", "#E2B893", "#C99C77"], limb="#D9AD88", far="#BF946F", lid="#EAC5A2",
    cloth=["#5A78C8", "#4B66AE", "#6B8AD8", "#3C5494", "#4B66AE", "#30457A", "#6B8AD8", "#263764"],
    accF='''<g><path d="M-152 -580 Q-160 -744 10 -744 Q160 -740 152 -590 Q100 -690 -40 -650 Q-110 -630 -152 -580Z" fill="#4A3426"/>
      <circle cx="-62" cy="-484" r="62" fill="none" stroke="#4A3426" stroke-width="7"/><circle cx="66" cy="-484" r="62" fill="none" stroke="#4A3426" stroke-width="7"/><path d="M4 -488 h0" stroke="#4A3426" stroke-width="7"/>
      <path d="M-40 -330 L0 -300 L40 -330" stroke="#F4F6FB" stroke-width="12" fill="none"/></g>''',
    accS='''<g><path d="M-126 -580 Q-134 -744 10 -744 Q134 -740 126 -590 Q90 -690 -30 -650 Q-90 -630 -126 -580Z" fill="#4A3426"/><circle cx="62" cy="-486" r="56" fill="none" stroke="#4A3426" stroke-width="7"/></g>'''),
  "waiter": dict(body=["#D7D9E2", "#BCC0CE", "#9EA3B5"], limb="#B0B5C5", far="#969BAC", lid="#CACDD8",
    cloth=["#F4F6FB", "#DDE1EC", "#FFFFFF", "#C7CCDA", "#DDE1EC", "#B3B9C9", "#FFFFFF", "#A0A7B9"],
    accF='''<g><path d="M-150 -590 Q-150 -732 0 -736 Q150 -732 150 -590 Q0 -650 -150 -590Z" fill="#1E1E2A"/>
      <path d="M-150 -320 L-30 -320 L-40 -120 L-150 -120Z M150 -320 L30 -320 L40 -120 L150 -120Z" fill="#1E1E2A"/>
      <path d="M-40 -330 l40 18 l40 -18 v36 l-40 -18 l-40 18Z" fill="#8E2621"/></g>''',
    accS='''<g><path d="M-124 -590 Q-124 -732 0 -736 Q124 -732 124 -590 Q0 -650 -124 -590Z" fill="#1E1E2A"/><path d="M100 -330 l20 10 l20 -10 v24 l-20 -10 l-20 10Z" fill="#8E2621"/></g>'''),
  "banana": dict(body=BODY, limb=LIMB, far=LIMB_FAR, lid=LID, cloth=CLOTH,
    accF='''<g><path fill-rule="evenodd" d="M-178 -470 Q-190 -770 0 -790 Q190 -770 178 -470 L170 -150 Q0 -90 -170 -150Z M-128 -470 a128 132 0 1 0 256 0 a128 132 0 1 0 -256 0Z" fill="#FFE14F" stroke="#E0B21C" stroke-width="8"/>
      <path d="M-150 -300 Q-160 -200 -150 -150 M150 -300 Q160 -200 150 -150" stroke="#E0B21C" stroke-width="6" fill="none"/>
      <path d="M0 -790 q10 -40 40 -56 l10 16 q-24 14 -30 46Z" fill="#7A5A3E"/><path d="M-60 -770 q-20 -10 -30 0 M70 -768 q20 -10 30 2" stroke="#C99A16" stroke-width="5" fill="none"/>
      <ellipse cx="-110" cy="-240" rx="18" ry="10" fill="#B8862A" opacity=".6"/><ellipse cx="100" cy="-190" rx="14" ry="8" fill="#B8862A" opacity=".6"/></g>''',
    accS='''<g><path fill-rule="evenodd" d="M-150 -470 Q-160 -770 -10 -790 Q150 -770 148 -470 L140 -150 Q0 -90 -146 -150Z M-50 -480 a112 128 0 1 0 224 0 a112 128 0 1 0 -224 0Z" fill="#FFE14F" stroke="#E0B21C" stroke-width="8"/>
      <path d="M-10 -790 q10 -40 40 -56 l10 16 q-24 14 -30 46Z" fill="#7A5A3E"/><ellipse cx="-90" cy="-260" rx="16" ry="9" fill="#B8862A" opacity=".6"/></g>'''),
}


def rig(prefix, npc=None, nums=None):
    s = svg.replace('id="rig-', f'id="{prefix}-').replace('url(#rig-', f'url(#{prefix}-')
    if npc:
        d = NPC[npc]
        for a, b in zip(BODY, d["body"]): s = s.replace(a, b)
        s = s.replace(LIMB, d["limb"]).replace(LIMB_FAR, d["far"]).replace(LID, d["lid"]).replace(SHADE, d["body"][2])
        for a, b in zip(CLOTH, d["cloth"]): s = s.replace(a, b)
        s = s.replace("<!--ACC_F-->", d["accF"].replace("NPCID", prefix)).replace("<!--ACC_S-->", d["accS"])
        for part in ("sCup", "fCup", "sGlitch", "fGlitch", "sDrop"):
            s = s.replace(f'<g id="{prefix}-{part}"', f'<g id="{prefix}-{part}" opacity="0"')
    if nums:
        vals = nums.split("|")
        g = [f'<g transform="translate(200 -700) scale(1.45)"><g id="{prefix}-num" opacity="0"><path d="M-40 70 L-96 150" stroke="#B9A6FF" stroke-width="4" stroke-dasharray="8 7" opacity=".7"/>',
             f'<rect x="-46" y="-6" width="236" height="82" rx="14" fill="#0B0A26" fill-opacity=".82" stroke="#7FD8F0" stroke-width="4"/>',
             f'<text x="-30" y="24" font-family="JetBrains Mono, monospace" font-size="26" font-weight="700" fill="#7FD8F0" letter-spacing="1">YRS LEFT</text>']
        for i, v in enumerate(vals):
            op = "1" if i == 0 else "0"
            g.append(f'<g id="{prefix}-n{i}" opacity="{op}" font-family="JetBrains Mono, monospace" font-weight="800" font-size="40">'
                     f'<text id="{prefix}-n{i}c" x="-27" y="64" fill="#00E5FF" opacity=".75">{v}</text><text id="{prefix}-n{i}p" x="-33" y="64" fill="#FF2E88" opacity=".75">{v}</text><text x="-30" y="64" fill="#FFFFFF">{v}</text></g>')
        g.append('</g></g>')
        i = s.rindex('</g>\n  </svg>') if '</g>\n  </svg>' in s else s.rindex('</svg>')
        s = s[:i] + "".join(g) + s[i:]
    return f'<div id="{prefix}-tue" class="tue" data-layout-allow-overflow>{s}</div>'

for f in sorted((SRC / "scenes").glob("*.html")):
    s = f.read_text()
    s = re.sub(r"\{\{TUE:([\w-]+)(?:#([^}]+))?\}\}", lambda m: rig(m.group(1), None, m.group(2)), s)
    s = re.sub(r"\{\{NPC:([\w-]+):(\w+)(?:#([^}]+))?\}\}", lambda m: rig(m.group(1), m.group(2), m.group(3)), s)
    s = re.sub(r"\{\{BG:(\w+):([\w-]+)\}\}", lambda m: (SRC / "bg" / (m.group(1) + ".svg")).read_text().replace("BGID", m.group(2)), s)
    s = s.replace("{{RIGLIB}}", lib)
    (ROOT / "compositions" / f.name).write_text(s)
    print("built", f.name)
