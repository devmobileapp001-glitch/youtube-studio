// Rig nhân vật theo thiết kế chuẩn (knowledge/thuong-hieu/nhan-vat/): Milo chibi áo len + NOVA tai tròn mắt vàng.
// build.py chép file này vào <script> của từng cảnh.
const R = {
  INK: "#16181d", ORANGE: "#FD8D1D", ORANGE_L: "#FFB35C", CREAM: "#FEE8C9", NAVY: "#1E2447", DENIM: "#2B4D7D",
  BLUE: "#2F6FE0", YELLOW: "#FDE14F", BALL: "#FDDD24", JOINT: "#2B2A35", BROW: "#3B281C",
};

// Milo: đầu tròn to (tâm 150,150 r128), thân áo len 262–460, quần jeans, giày; vai (88,300)/(212,300)
R.milo = (id) => `
<svg id="${id}-svg" viewBox="0 0 300 620" width="300" height="620" overflow="visible">
  <g id="${id}-legL">
    <line x1="123" y1="445" x2="121" y2="505" stroke="${R.INK}" stroke-width="52" stroke-linecap="round"/>
    <line x1="123" y1="445" x2="121" y2="505" stroke="${R.DENIM}" stroke-width="36" stroke-linecap="round"/>
    <g id="${id}-shinL">
      <line x1="121" y1="505" x2="118" y2="558" stroke="${R.INK}" stroke-width="50" stroke-linecap="round"/>
      <line x1="121" y1="505" x2="118" y2="558" stroke="${R.DENIM}" stroke-width="34" stroke-linecap="round"/>
      <ellipse cx="116" cy="578" rx="34" ry="18" fill="#20212C" stroke="${R.INK}" stroke-width="7"/>
    </g>
    <circle cx="121" cy="505" r="17" fill="${R.DENIM}"/>
  </g>
  <g id="${id}-legR">
    <line x1="177" y1="445" x2="179" y2="505" stroke="${R.INK}" stroke-width="52" stroke-linecap="round"/>
    <line x1="177" y1="445" x2="179" y2="505" stroke="${R.DENIM}" stroke-width="36" stroke-linecap="round"/>
    <g id="${id}-shinR">
      <line x1="179" y1="505" x2="182" y2="558" stroke="${R.INK}" stroke-width="50" stroke-linecap="round"/>
      <line x1="179" y1="505" x2="182" y2="558" stroke="${R.DENIM}" stroke-width="34" stroke-linecap="round"/>
      <ellipse cx="184" cy="578" rx="34" ry="18" fill="#20212C" stroke="${R.INK}" stroke-width="7"/>
    </g>
    <circle cx="179" cy="505" r="17" fill="${R.DENIM}"/>
  </g>
  <rect x="70" y="262" width="160" height="198" rx="62" fill="${R.NAVY}" stroke="${R.INK}" stroke-width="9"/>
  <path d="M112 268 Q150 292 188 268" fill="none" stroke="#141a36" stroke-width="7"/>
  <ellipse id="${id}-stain" cx="180" cy="372" rx="15" ry="11" fill="#8B5E3C" opacity="0"/>
  <path d="M120 270 L150 340 L180 270" fill="none" stroke="${R.BLUE}" stroke-width="7" stroke-linejoin="round"/>
  <rect x="134" y="338" width="32" height="38" rx="5" fill="#e9edf2" stroke="${R.INK}" stroke-width="5"/>
  <g id="${id}-armL">
    <line x1="88" y1="300" x2="75" y2="362" stroke="${R.INK}" stroke-width="54" stroke-linecap="round"/>
    <line x1="88" y1="300" x2="75" y2="362" stroke="${R.NAVY}" stroke-width="38" stroke-linecap="round"/>
    <g id="${id}-foreL">
      <line x1="75" y1="362" x2="60" y2="416" stroke="${R.INK}" stroke-width="50" stroke-linecap="round"/>
      <line x1="75" y1="362" x2="60" y2="416" stroke="${R.NAVY}" stroke-width="34" stroke-linecap="round"/>
      <g id="${id}-phone" opacity="0"><rect x="30" y="380" width="44" height="74" rx="9" fill="#2a2d33" stroke="${R.INK}" stroke-width="5"/><rect x="36" y="388" width="32" height="56" rx="4" fill="#9fd3ff"/></g>
      <circle cx="58" cy="432" r="22" fill="${R.CREAM}" stroke="${R.INK}" stroke-width="7"/>
    </g>
    <circle cx="75" cy="362" r="18" fill="${R.NAVY}"/>
  </g>
  <g id="${id}-armR">
    <line x1="212" y1="300" x2="225" y2="362" stroke="${R.INK}" stroke-width="54" stroke-linecap="round"/>
    <line x1="212" y1="300" x2="225" y2="362" stroke="${R.NAVY}" stroke-width="38" stroke-linecap="round"/>
    <g id="${id}-foreR">
    <line x1="225" y1="362" x2="240" y2="416" stroke="${R.INK}" stroke-width="50" stroke-linecap="round"/>
    <line x1="225" y1="362" x2="240" y2="416" stroke="${R.NAVY}" stroke-width="34" stroke-linecap="round"/>
    <g id="${id}-cup" opacity="0"><path d="M222 384 L268 384 L263 438 L227 438 Z" fill="#efe6d8" stroke="${R.INK}" stroke-width="6" stroke-linejoin="round"/>
      <rect x="220" y="376" width="50" height="11" rx="4" fill="#8B5E3C" stroke="${R.INK}" stroke-width="5"/></g>
    <g id="${id}-pen" opacity="0"><rect x="246" y="392" width="12" height="70" rx="4" fill="${R.INK}" transform="rotate(25 252 427)"/></g>
    <circle cx="242" cy="432" r="22" fill="${R.CREAM}" stroke="${R.INK}" stroke-width="7"/>
    </g>
    <circle cx="225" cy="362" r="18" fill="${R.NAVY}"/>
  </g>
  <g id="${id}-head">
    <circle cx="150" cy="150" r="128" fill="${R.CREAM}" stroke="${R.INK}" stroke-width="10"/>
    <ellipse cx="103" cy="206" rx="34" ry="11" fill="#d9c7b2" opacity="0.8"/><ellipse cx="197" cy="206" rx="34" ry="11" fill="#d9c7b2" opacity="0.8"/>
    <g id="${id}-eyes">
      <circle cx="104" cy="160" r="40" fill="#fff" stroke="${R.INK}" stroke-width="6"/>
      <circle cx="196" cy="160" r="40" fill="#fff" stroke="${R.INK}" stroke-width="6"/>
      <g id="${id}-pupils">
        <g id="${id}-pupilL"><circle cx="108" cy="164" r="31" fill="${R.INK}"/><circle cx="118" cy="151" r="11" fill="#fff"/><circle cx="99" cy="178" r="5" fill="#fff"/></g>
        <g id="${id}-pupilR"><circle cx="200" cy="164" r="31" fill="${R.INK}"/><circle cx="210" cy="151" r="11" fill="#fff"/><circle cx="191" cy="178" r="5" fill="#fff"/></g>
      </g>
      <g id="${id}-lids" opacity="0" fill="${R.CREAM}" stroke="${R.INK}" stroke-width="6">
        <path d="M64 160 A40 40 0 0 1 144 160 Z"/><path d="M156 160 A40 40 0 0 1 236 160 Z"/></g>
    </g>
    <g id="${id}-brows" stroke="${R.BROW}" stroke-width="11" stroke-linecap="round" fill="none">
      <path id="${id}-browL" d="M80 104 Q102 92 126 100"/><path id="${id}-browR" d="M174 100 Q198 92 220 104"/>
    </g>
    <g id="${id}-browsSad" opacity="0" stroke="${R.BROW}" stroke-width="11" stroke-linecap="round" fill="none">
      <path d="M80 112 Q102 104 126 92"/><path d="M174 92 Q198 104 220 112"/></g>
    <g stroke="${R.INK}" stroke-width="7" stroke-linecap="round" fill="none">
      <path id="${id}-m-smile" d="M128 226 Q150 244 172 226"/>
      <path id="${id}-m-neutral" d="M134 234 L166 234" opacity="0"/>
      <g id="${id}-m-o" opacity="0"><ellipse cx="150" cy="238" rx="15" ry="19" fill="#4a1d1d"/><ellipse cx="150" cy="248" rx="9" ry="6" fill="#f08a8a" stroke="none"/></g>
      <path id="${id}-m-sad" d="M130 242 Q150 226 170 242" opacity="0"/>
      <path id="${id}-m-wobble" d="M126 236 Q134 228 142 236 Q150 244 158 236 Q166 228 174 236" opacity="0"/>
      <g id="${id}-m-grin" opacity="0"><path d="M120 222 Q150 262 180 222 Z" fill="#4a1d1d" stroke-linejoin="round"/><path d="M134 244 Q150 252 166 244" stroke="#f08a8a" stroke-width="8"/></g>
    </g>
    <path id="${id}-tear" d="M92 210 Q84 226 86 234 Q90 246 100 244 Q108 240 106 230 Q104 222 92 210 Z" fill="#a8dcff" stroke="${R.INK}" stroke-width="5" opacity="0"/>
    <path id="${id}-sweat" d="M246 70 Q234 92 236 102 Q240 116 252 114 Q262 110 260 98 Q258 88 246 70 Z" fill="#a8dcff" stroke="${R.INK}" stroke-width="5" opacity="0"/>
  </g>
</svg>`;

// NOVA: đầu cam (40–260 × 42–215), tai tròn, ăng-ten lệch, màn hình đen, mắt/miệng vàng; vai (96,262)/(204,262)
R.nova = (id) => `
<svg id="${id}-svg" viewBox="0 0 300 620" width="300" height="620" overflow="visible">
  <g id="${id}-legs" stroke="${R.INK}" stroke-linecap="round">
    <line x1="130" y1="334" x2="129" y2="364" stroke-width="38"/><line x1="130" y1="334" x2="129" y2="364" stroke="${R.ORANGE}" stroke-width="24"/>
    <line x1="170" y1="334" x2="171" y2="364" stroke-width="38"/><line x1="170" y1="334" x2="171" y2="364" stroke="${R.ORANGE}" stroke-width="24"/>
    <ellipse cx="126" cy="378" rx="26" ry="14" fill="${R.JOINT}" stroke-width="6"/><ellipse cx="174" cy="378" rx="26" ry="14" fill="${R.JOINT}" stroke-width="6"/>
  </g>
  <rect x="128" y="210" width="44" height="30" rx="8" fill="${R.JOINT}" stroke="${R.INK}" stroke-width="6"/>
  <rect x="96" y="230" width="108" height="112" rx="50" fill="${R.ORANGE}" stroke="${R.INK}" stroke-width="9"/>
  <path d="M112 286 Q114 258 138 250" stroke="${R.ORANGE_L}" stroke-width="8" fill="none" stroke-linecap="round"/>
  <g id="${id}-lanyard" opacity="0">
    <path d="M124 238 L150 290 L176 238" fill="none" stroke="${R.BLUE}" stroke-width="7"/>
    <rect x="136" y="288" width="28" height="34" rx="5" fill="#e9edf2" stroke="${R.INK}" stroke-width="5"/>
  </g>
  <g id="${id}-armL">
    <line x1="96" y1="264" x2="78" y2="318" stroke="${R.INK}" stroke-width="38" stroke-linecap="round"/>
    <line x1="96" y1="264" x2="78" y2="318" stroke="${R.ORANGE}" stroke-width="24" stroke-linecap="round"/>
    <g id="${id}-pen" opacity="0"><rect x="58" y="300" width="12" height="62" rx="4" fill="${R.INK}" transform="rotate(-25 64 331)"/></g>
    <circle cx="76" cy="326" r="16" fill="${R.JOINT}" stroke="${R.INK}" stroke-width="6"/>
  </g>
  <g id="${id}-armR">
    <line x1="204" y1="264" x2="222" y2="318" stroke="${R.INK}" stroke-width="38" stroke-linecap="round"/>
    <line x1="204" y1="264" x2="222" y2="318" stroke="${R.ORANGE}" stroke-width="24" stroke-linecap="round"/>
    <circle cx="224" cy="326" r="16" fill="${R.JOINT}" stroke="${R.INK}" stroke-width="6"/>
  </g>
  <g id="${id}-head">
    <line x1="204" y1="48" x2="230" y2="10" stroke="${R.INK}" stroke-width="7" stroke-linecap="round"/>
    <circle cx="234" cy="4" r="14" fill="${R.BALL}" stroke="${R.INK}" stroke-width="6"/><circle cx="230" cy="0" r="4" fill="#fff6b0"/>
    <circle cx="36" cy="130" r="28" fill="${R.JOINT}" stroke="${R.INK}" stroke-width="7"/><circle cx="264" cy="130" r="28" fill="${R.JOINT}" stroke="${R.INK}" stroke-width="7"/>
    <rect x="40" y="42" width="220" height="174" rx="54" fill="${R.ORANGE}" stroke="${R.INK}" stroke-width="10"/>
    <path d="M62 112 Q64 66 112 58" stroke="${R.ORANGE_L}" stroke-width="10" fill="none" stroke-linecap="round"/>
    <rect id="${id}-screen" x="66" y="70" width="168" height="122" rx="36" fill="#201721" stroke="${R.INK}" stroke-width="4"/>
    <g id="${id}-eyes" fill="${R.YELLOW}">
      <g id="${id}-e-open"><circle cx="117" cy="124" r="17"/><circle cx="183" cy="124" r="17"/></g>
      <g id="${id}-e-happy" opacity="0" fill="none" stroke="${R.YELLOW}" stroke-width="9" stroke-linecap="round"><path d="M100 128 Q117 106 134 128"/><path d="M166 128 Q183 106 200 128"/></g>
      <g id="${id}-e-wide" opacity="0"><circle cx="117" cy="122" r="22"/><circle cx="183" cy="122" r="22"/><circle cx="110" cy="114" r="6" fill="#fff8c8"/><circle cx="176" cy="114" r="6" fill="#fff8c8"/></g>
      <g id="${id}-e-half" opacity="0"><rect x="100" y="118" width="34" height="12" rx="6"/><rect x="166" y="118" width="34" height="12" rx="6"/></g>
      <g id="${id}-e-sad" opacity="0"><circle cx="117" cy="130" r="14"/><circle cx="183" cy="130" r="14"/><path d="M100 104 Q116 108 130 116 M200 104 Q184 108 170 116" stroke="${R.YELLOW}" stroke-width="6" fill="none" stroke-linecap="round"/></g>
    </g>
    <g fill="none" stroke="${R.YELLOW}" stroke-width="7" stroke-linecap="round">
      <path id="${id}-m-smile" d="M132 160 Q150 174 168 160"/>
      <path id="${id}-m-flat" d="M136 164 L164 164" opacity="0"/>
      <ellipse id="${id}-m-o" cx="150" cy="164" rx="8" ry="10" opacity="0"/>
      <path id="${id}-m-sad" d="M134 170 Q150 156 166 170" opacity="0"/>
      <path id="${id}-m-grin" d="M126 156 Q150 186 174 156 Z" fill="${R.YELLOW}" opacity="0"/>
    </g>
    <g id="${id}-dots" opacity="0" fill="${R.YELLOW}">
      <circle id="${id}-d1" cx="118" cy="130" r="10"/><circle id="${id}-d2" cx="150" cy="130" r="10"/><circle id="${id}-d3" cx="182" cy="130" r="10"/>
    </g>
  </g>
</svg>`;

// người xám (đồng nghiệp / sếp có cà vạt)
R.person = (id, tie = false) => `
<svg id="${id}-svg" viewBox="0 0 200 420" width="200" height="420" overflow="visible">
  <rect x="58" y="150" width="84" height="160" rx="36" fill="#9aa1ad" stroke="${R.INK}" stroke-width="7"/>
  ${tie ? `<path d="M100 156 L90 176 L100 250 L110 176 Z" fill="#c0392b" stroke="${R.INK}" stroke-width="5"/>` : ""}
  <g id="${id}-arm"><line x1="138" y1="172" x2="160" y2="270" stroke="${R.INK}" stroke-width="22" stroke-linecap="round"/><line x1="138" y1="172" x2="160" y2="270" stroke="#9aa1ad" stroke-width="12" stroke-linecap="round"/></g>
  <g id="${id}-head"><circle cx="100" cy="88" r="62" fill="#e3ddd2" stroke="${R.INK}" stroke-width="7"/>
    <circle cx="80" cy="90" r="9" fill="${R.INK}"/><circle cx="120" cy="90" r="9" fill="${R.INK}"/>
    <path d="M86 122 L114 122" stroke="${R.INK}" stroke-width="6" stroke-linecap="round"/></g>
</svg>`;

// ---------- diễn xuất ----------
const MILO_MOUTHS = ["smile", "neutral", "o", "sad", "wobble", "grin"];
const NOVA_MOUTHS = ["smile", "flat", "o", "sad", "grin"];
const NOVA_EYES = ["open", "happy", "wide", "half", "sad"];
const isNova = (id) => /nova|mini/.test(id);

R.place = (tl, id, x, y, s = 0.84, t = 0) => tl.set(`#${id}`, { x, y, scale: s, transformOrigin: "0 0" }, t);
R.state = (tl, id, group, all, st, t) => all.forEach((s) => tl.set(`#${id}-${group}-${s}`, { opacity: s === st ? 1 : 0 }, t));
R.mouth = (tl, id, st, t) => R.state(tl, id, "m", isNova(id) ? NOVA_MOUTHS : MILO_MOUTHS, st, t);
R.eyes = (tl, id, st, t) => R.state(tl, id, "e", NOVA_EYES, st, t);
R.show = (tl, sel, on, t) => tl.set(sel, { opacity: on ? 1 : 0 }, t);
R.blink = (tl, id, times) => times.forEach((t) => {
  tl.to(`#${id}-eyes`, { scaleY: 0.08, transformOrigin: "50% 50%", duration: 0.06, ease: "power1.in" }, t);
  tl.to(`#${id}-eyes`, { scaleY: 1, duration: 0.08, ease: "power1.out" }, t + 0.07);
});
R.look = (tl, id, dx, dy, t, d = 0.18) => tl.to(isNova(id) ? `#${id}-eyes` : `#${id}-pupils`, { x: dx, y: dy, duration: d, ease: "power2.out" }, t);
R.pupilSize = (tl, id, s, t, d = 0.15) => ["L", "R"].forEach((k) =>
  tl.to(`#${id}-pupil${k}`, { scale: s, transformOrigin: "50% 50%", duration: d, ease: "power2.out" }, t));
R.arm = (tl, id, side, deg, t, d = 0.3, ease = "power2.inOut") => {
  const o = side === "L" ? (isNova(id) ? "96 264" : "88 300") : (isNova(id) ? "204 264" : "212 300");
  tl.to(`#${id}-arm${side}`, { rotation: deg, svgOrigin: o, duration: d, ease }, t);
};
R.tilt = (tl, id, deg, t, d = 0.3) => tl.to(`#${id}-head`, { rotation: deg, svgOrigin: isNova(id) ? "150 225" : "150 270", duration: d, ease: "power2.inOut" }, t);
R.idle = (tl, id, t0, t1, amp = 3, cycle = 1.4) => {
  const n = Math.max(0, Math.floor((t1 - t0) / cycle) - 1);
  tl.fromTo(`#${id}-head`, { y: 0 }, { y: -amp, duration: cycle / 2, ease: "sine.inOut", yoyo: true, repeat: n * 2 + 1 }, t0);
};
R.walk = (tl, id, t0, d, x0, x1, step = 0.32) => {
  const n = Math.max(1, Math.round(d / step));
  tl.fromTo(`#${id}`, { x: x0 }, { x: x1, duration: d, ease: "none" }, t0);
  tl.fromTo(`#${id}-legL`, { rotation: -14 }, { rotation: 14, svgOrigin: "123 445", duration: step, ease: "sine.inOut", yoyo: true, repeat: n - 1 }, t0);
  tl.fromTo(`#${id}-legR`, { rotation: 14 }, { rotation: -14, svgOrigin: "177 445", duration: step, ease: "sine.inOut", yoyo: true, repeat: n - 1 }, t0);
  tl.fromTo(`#${id}-svg`, { y: 0 }, { y: -9, duration: step / 2, ease: "sine.inOut", yoyo: true, repeat: n * 2 - 1 }, t0);
  tl.set([`#${id}-legL`, `#${id}-legR`], { rotation: 0 }, t0 + d + 0.01);
  tl.set(`#${id}-svg`, { y: 0 }, t0 + d + 0.01);
};
R.hover = (tl, id, t0, t1, amp = 10, cycle = 1.2) => {
  const n = Math.max(0, Math.floor((t1 - t0) / cycle) - 1);
  tl.fromTo(`#${id}-svg`, { y: 0 }, { y: -amp, duration: cycle / 2, ease: "sine.inOut", yoyo: true, repeat: n * 2 + 1 }, t0);
};
R.frame = (tl, sel, t, cx, cy, z, d = 0, ease = "sine.inOut") => {
  const v = { x: 960 - cx * z, y: 540 - cy * z, scale: z, transformOrigin: "0 0" };
  return d ? tl.to(sel, { ...v, duration: d, ease }, t) : tl.set(sel, v, t);
};
R.pop = (tl, sel, t0, t1) => {
  tl.fromTo(`${sel} .bi`, { scale: 0.85, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.18, ease: "back.out(2)" }, t0);
  tl.to(`${sel} .bi`, { opacity: 0, duration: 0.12, ease: "power1.in" }, t1 - 0.14);
};
R.tint = (tl, sel, to, t, d) => d ? tl.to(sel, { opacity: to, duration: d, ease: "sine.inOut" }, t) : tl.set(sel, { opacity: to }, t);
