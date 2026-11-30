// Bổ sung rig cho bản điện ảnh: Milo sau lưng (cảnh qua vai), tay góc nhìn thứ nhất, đi bộ có đánh tay.
// Khớp giữ đúng như rig.js: Milo vai 88 300 / 212 300, cổ 150 270.

// Milo nhìn từ sau: đầu kem trơn, áo len navy, dây đeo thẻ vắt sau cổ. Cùng khung 300x620 với R.milo.
R.miloBack = (id) => `
<svg id="${id}-svg" viewBox="0 0 300 620" width="300" height="620" overflow="visible">
  <g id="${id}-armL"><line x1="88" y1="300" x2="75" y2="362" stroke="${R.INK}" stroke-width="54" stroke-linecap="round"/>
    <line x1="88" y1="300" x2="75" y2="362" stroke="${R.NAVY}" stroke-width="38" stroke-linecap="round"/>
    <g id="${id}-foreL"><line x1="75" y1="362" x2="60" y2="416" stroke="${R.INK}" stroke-width="50" stroke-linecap="round"/>
      <line x1="75" y1="362" x2="60" y2="416" stroke="${R.NAVY}" stroke-width="34" stroke-linecap="round"/>
      <circle cx="58" cy="432" r="22" fill="${R.CREAM}" stroke="${R.INK}" stroke-width="7"/></g>
    <circle cx="75" cy="362" r="18" fill="${R.NAVY}"/></g>
  <g id="${id}-armR"><line x1="212" y1="300" x2="225" y2="362" stroke="${R.INK}" stroke-width="54" stroke-linecap="round"/>
    <line x1="212" y1="300" x2="225" y2="362" stroke="${R.NAVY}" stroke-width="38" stroke-linecap="round"/>
    <g id="${id}-foreR"><line x1="225" y1="362" x2="240" y2="416" stroke="${R.INK}" stroke-width="50" stroke-linecap="round"/>
      <line x1="225" y1="362" x2="240" y2="416" stroke="${R.NAVY}" stroke-width="34" stroke-linecap="round"/>
      <circle cx="242" cy="432" r="22" fill="${R.CREAM}" stroke="${R.INK}" stroke-width="7"/></g>
    <circle cx="225" cy="362" r="18" fill="${R.NAVY}"/></g>
  <rect x="70" y="262" width="160" height="230" rx="62" fill="${R.NAVY}" stroke="${R.INK}" stroke-width="9"/>
  <path d="M100 330 Q150 350 200 330" fill="none" stroke="#141a36" stroke-width="6"/>
  <path d="M118 268 Q150 282 182 268" fill="none" stroke="${R.BLUE}" stroke-width="7"/>
  <g id="${id}-head">
    <circle cx="150" cy="150" r="128" fill="${R.CREAM}" stroke="${R.INK}" stroke-width="10"/>
    <path d="M70 110 Q150 40 230 110" fill="none" stroke="#e9d3b4" stroke-width="16" stroke-linecap="round" opacity=".7"/>
  </g>
</svg>`;

// Hai tay của "bạn" (góc nhìn thứ nhất) đặt trên bàn phím; mỗi tay là một nhóm để gõ.
R.povHands = (id) => `
<svg id="${id}-svg" viewBox="0 0 1920 420" width="1920" height="420" overflow="visible">
  <g id="${id}-L"><path d="M300 470 L560 170" stroke="${R.INK}" stroke-width="150" stroke-linecap="round"/>
    <path d="M300 470 L560 170" stroke="${R.NAVY}" stroke-width="122" stroke-linecap="round"/>
    <ellipse cx="610" cy="135" rx="92" ry="70" fill="${R.CREAM}" stroke="${R.INK}" stroke-width="10"/></g>
  <g id="${id}-R"><path d="M1620 470 L1360 170" stroke="${R.INK}" stroke-width="150" stroke-linecap="round"/>
    <path d="M1620 470 L1360 170" stroke="${R.NAVY}" stroke-width="122" stroke-linecap="round"/>
    <ellipse cx="1310" cy="135" rx="92" ry="70" fill="${R.CREAM}" stroke="${R.INK}" stroke-width="10"/></g>
</svg>`;

// Gõ phím: 2 tay nhấp xen kẽ (y nhỏ, nhanh), luôn quay về đúng chỗ.
R.type = (tl, id, t0, t1, amp = 14, step = 0.12) => {
  const n = Math.max(1, Math.floor((t1 - t0) / step));
  tl.fromTo(`#${id}-L`, { y: 0 }, { y: amp, duration: step / 2, ease: "sine.inOut", yoyo: true, repeat: n - 1 }, t0);
  tl.fromTo(`#${id}-R`, { y: 0 }, { y: amp, duration: step / 2, ease: "sine.inOut", yoyo: true, repeat: n - 1 }, t0 + step / 2);
};

// Đi bộ có đánh tay ngược chân (tay rảnh). hold = "L"/"R"/"both" để giữ tay đang cầm đồ.
R.walk2 = (tl, id, t0, d, x0, x1, step = 0.34, hold = "") => {
  R.walk(tl, id, t0, d, x0, x1, step);
  const n = Math.max(1, Math.round(d / step));
  if (hold !== "L" && hold !== "both") tl.fromTo(`#${id}-armL`, { rotation: 12 }, { rotation: -12, svgOrigin: "88 300", duration: step, ease: "sine.inOut", yoyo: true, repeat: n - 1 }, t0);
  if (hold !== "R" && hold !== "both") tl.fromTo(`#${id}-armR`, { rotation: 12 }, { rotation: -12, svgOrigin: "212 300", duration: step, ease: "sine.inOut", yoyo: true, repeat: n - 1 }, t0);
  if (hold !== "L" && hold !== "both") tl.to(`#${id}-armL`, { rotation: 0, svgOrigin: "88 300", duration: 0.2, ease: "power2.out" }, t0 + d);
  if (hold !== "R" && hold !== "both") tl.to(`#${id}-armR`, { rotation: 0, svgOrigin: "212 300", duration: 0.2, ease: "power2.out" }, t0 + d);
};

R.breathe = (tl, id, t0, t1, amt = 0.012, cycle = 2.6) => {
  const n = Math.max(1, Math.floor((t1 - t0) / cycle));
  tl.fromTo(`#${id}-svg`, { scaleY: 1 }, { scaleY: 1 + amt, transformOrigin: "50% 100%", duration: cycle / 2, ease: "sine.inOut", yoyo: true, repeat: n * 2 - 1 }, t0);
};

// Máy quay có chiều sâu: cam (zoom/khung) + 3 lớp trôi khác tốc độ (bg chậm, fg nhanh) + rung tay nhẹ.
R.shotCam = (tl, sid, d, c0, c1, par = 40) => {
  R.frame(tl, `#${sid}-cam`, 0, c0[0], c0[1], c0[2]);
  R.frame(tl, `#${sid}-cam`, 0, c1[0], c1[1], c1[2], d, "sine.inOut");
  tl.fromTo(`#${sid}-bg`, { x: par * 0.25 }, { x: -par * 0.25, duration: d, ease: "sine.inOut" }, 0);
  tl.fromTo(`#${sid}-fg`, { x: -par * 0.9 }, { x: par * 0.9, duration: d, ease: "sine.inOut" }, 0);
  const k = Math.max(1, Math.floor(d / 1.7));
  tl.fromTo(`#${sid}-sh`, { x: -4, y: -2 }, { x: 4, y: 3, duration: 1.7, ease: "sine.inOut", yoyo: true, repeat: k - 1 }, 0);
};

// Tư thế đầu cảnh (t = 0) đặt ngay khi dựng, không chờ timeline: tránh khung hình đầu cảnh nhân vật chưa vào vị trí.
R.place = (tl, id, x, y, s = 0.84, t = 0) => (t === 0 ? gsap.set : (sel, v) => tl.set(sel, v, t))(`#${id}`, { x, y, scale: s, transformOrigin: "0 0" });
R.state = (tl, id, group, all, st, t) => all.forEach((s) => (t === 0 ? gsap.set(`#${id}-${group}-${s}`, { opacity: s === st ? 1 : 0 }) : tl.set(`#${id}-${group}-${s}`, { opacity: s === st ? 1 : 0 }, t)));


// ---------- khớp khuỷu / gối (Milo) ----------
// Khuỷu: L "75 362", R "225 362". Gối: L "121 505", R "179 505". Gập vào trong thân: khuỷu L âm, khuỷu R dương.
R.EL = { L: "75 362", R: "225 362" };
R.KN = { L: "121 505", R: "179 505" };
R.elbow = (tl, id, side, deg, t, d = 0.3, ease = "power2.inOut") =>
  t === 0 && d === 0 ? gsap.set(`#${id}-fore${side}`, { rotation: deg, svgOrigin: R.EL[side] })
                     : tl.to(`#${id}-fore${side}`, { rotation: deg, svgOrigin: R.EL[side], duration: d, ease }, t);
// tư thế cả cánh tay: vai + khuỷu cùng lúc (d = 0 và t = 0: đặt ngay)
R.pose = (tl, id, side, sh, el, t = 0, d = 0, ease = "power2.inOut") => {
  const o = side === "L" ? "88 300" : "212 300";
  if (t === 0 && d === 0) { gsap.set(`#${id}-arm${side}`, { rotation: sh, svgOrigin: o }); gsap.set(`#${id}-fore${side}`, { rotation: el, svgOrigin: R.EL[side] }); return; }
  tl.to(`#${id}-arm${side}`, { rotation: sh, svgOrigin: o, duration: d, ease }, t);
  tl.to(`#${id}-fore${side}`, { rotation: el, svgOrigin: R.EL[side], duration: d, ease }, t);
};
// ôm thùng trước ngực
R.holdBox = (id) => { R.pose(null, id, "L", -14, -52); R.pose(null, id, "R", 14, 52); };

// Đi bộ có gối: đùi đánh qua lại, gối gập khi chân đưa ra sau / nhấc lên, thân nhún 2 lần mỗi bước.
R.walk = (tl, id, t0, d, x0, x1, step = 0.34) => {
  const n = Math.max(1, Math.round(d / step));
  tl.fromTo(`#${id}`, { x: x0 }, { x: x1, duration: d, ease: "none" }, t0);
  tl.fromTo(`#${id}-legL`, { rotation: -16 }, { rotation: 16, svgOrigin: "123 445", duration: step, ease: "sine.inOut", yoyo: true, repeat: n - 1 }, t0);
  tl.fromTo(`#${id}-legR`, { rotation: 16 }, { rotation: -16, svgOrigin: "177 445", duration: step, ease: "sine.inOut", yoyo: true, repeat: n - 1 }, t0);
  if (document.getElementById(id + "-shinL")) {
    tl.fromTo(`#${id}-shinL`, { rotation: 0 }, { rotation: 26, svgOrigin: R.KN.L, duration: step / 2, ease: "sine.inOut", yoyo: true, repeat: n * 2 - 1 }, t0);
    tl.fromTo(`#${id}-shinR`, { rotation: 0 }, { rotation: 26, svgOrigin: R.KN.R, duration: step / 2, ease: "sine.inOut", yoyo: true, repeat: n * 2 - 1 }, t0 + step / 2);
    tl.to([`#${id}-shinL`, `#${id}-shinR`], { rotation: 0, duration: 0.15, ease: "power2.out" }, t0 + d);
  }
  tl.fromTo(`#${id}-svg`, { y: 0 }, { y: -10, duration: step / 2, ease: "sine.inOut", yoyo: true, repeat: n * 2 - 1 }, t0);
  tl.to([`#${id}-legL`, `#${id}-legR`], { rotation: 0, duration: 0.15, ease: "power2.out" }, t0 + d);
  tl.to(`#${id}-svg`, { y: 0, duration: 0.15 }, t0 + d);
};
// Đánh tay khi đi: vai đưa qua lại, khuỷu gập nhẹ theo nhịp (tay sau duỗi, tay trước gập).
R.walk2 = (tl, id, t0, d, x0, x1, step = 0.34, hold = "") => {
  R.walk(tl, id, t0, d, x0, x1, step);
  const n = Math.max(1, Math.round(d / step));
  [["L", 14, -1], ["R", -14, 1]].forEach(([side, a, dir]) => {
    if (hold === side || hold === "both") return;
    const o = side === "L" ? "88 300" : "212 300";
    tl.fromTo(`#${id}-arm${side}`, { rotation: a }, { rotation: -a, svgOrigin: o, duration: step, ease: "sine.inOut", yoyo: true, repeat: n - 1 }, t0);
    tl.fromTo(`#${id}-fore${side}`, { rotation: 0 }, { rotation: 22 * dir, svgOrigin: R.EL[side], duration: step, ease: "sine.inOut", yoyo: true, repeat: n - 1 }, t0);
    tl.to(`#${id}-arm${side}`, { rotation: 0, svgOrigin: o, duration: 0.2, ease: "power2.out" }, t0 + d);
    tl.to(`#${id}-fore${side}`, { rotation: 0, svgOrigin: R.EL[side], duration: 0.2, ease: "power2.out" }, t0 + d);
  });
};


// NOVA gõ phím: 2 tay đối xứng (cùng góc, cùng biên độ, cùng nhịp), nhấp so le nửa nhịp.
R.novaType = (tl, id, t0, t1, base = 34, amp = 10, step = 0.12) => {
  const n = Math.max(1, Math.floor((t1 - t0) / step));
  gsap.set(`#${id}-armL`, { rotation: -base, svgOrigin: "96 264" });
  gsap.set(`#${id}-armR`, { rotation: base, svgOrigin: "204 264" });
  tl.fromTo(`#${id}-armL`, { rotation: -base }, { rotation: -base + amp, svgOrigin: "96 264", duration: step / 2, ease: "sine.inOut", yoyo: true, repeat: n - 1 }, t0);
  tl.fromTo(`#${id}-armR`, { rotation: base }, { rotation: base - amp, svgOrigin: "204 264", duration: step / 2, ease: "sine.inOut", yoyo: true, repeat: n - 1 }, t0 + step / 2);
};

// ---------- Milo NHÌN NGHIÊNG (đi sang trái/phải) ----------
// Cùng khung 300x620 như R.milo. dir = "right" | "left" (lật cả nhân vật).
// Khớp (toạ độ trước khi lật): hông "150 445", gối "150 505", vai "150 300", khuỷu "150 362", cổ "150 270".
// Phần xa (F, phía sau thân) tô tối hơn; phần gần (N) vẽ đè lên thân. Mặt: 1 mắt, lông mày, mũi gồ nhẹ, miệng lệch về phía trước.
R.miloSide = (id, dir = "right") => {
  const DEN_F = "#22406a", NAV_F = "#151a36", I = R.INK;
  const leg = (k, den) => `
  <g id="${id}-leg${k}">
    <line x1="150" y1="445" x2="150" y2="505" stroke="${I}" stroke-width="52" stroke-linecap="round"/>
    <line x1="150" y1="445" x2="150" y2="505" stroke="${den}" stroke-width="36" stroke-linecap="round"/>
    <g id="${id}-shin${k}">
      <line x1="150" y1="505" x2="150" y2="558" stroke="${I}" stroke-width="50" stroke-linecap="round"/>
      <line x1="150" y1="505" x2="150" y2="558" stroke="${den}" stroke-width="34" stroke-linecap="round"/>
      <path d="M128 566 Q130 594 160 594 L196 594 Q206 584 196 572 Q178 560 150 560 Z" fill="#20212C" stroke="${I}" stroke-width="7" stroke-linejoin="round"/>
    </g>
    <circle cx="150" cy="505" r="17" fill="${den}"/>
  </g>`;
  const arm = (k, nav) => `
  <g id="${id}-arm${k}">
    <line x1="150" y1="300" x2="150" y2="362" stroke="${I}" stroke-width="52" stroke-linecap="round"/>
    <line x1="150" y1="300" x2="150" y2="362" stroke="${nav}" stroke-width="36" stroke-linecap="round"/>
    <g id="${id}-fore${k}">
      <line x1="150" y1="362" x2="152" y2="416" stroke="${I}" stroke-width="48" stroke-linecap="round"/>
      <line x1="150" y1="362" x2="152" y2="416" stroke="${nav}" stroke-width="32" stroke-linecap="round"/>
      <circle cx="153" cy="430" r="21" fill="${R.CREAM}" stroke="${I}" stroke-width="7"/>
    </g>
    <circle cx="150" cy="362" r="17" fill="${nav}"/>
  </g>`;
  const flip = dir === "left" ? ' transform="translate(300 0) scale(-1 1)"' : "";
  return `
<svg id="${id}-svg" viewBox="0 0 300 620" width="300" height="620" overflow="visible"><g id="${id}-flip"${flip}>
  ${leg("F", DEN_F)}${arm("F", NAV_F)}
  <rect x="98" y="262" width="104" height="200" rx="48" fill="${R.NAVY}" stroke="${I}" stroke-width="9"/>
  <path d="M170 268 L196 336" fill="none" stroke="${R.BLUE}" stroke-width="7"/>
  <rect x="186" y="330" width="20" height="30" rx="4" fill="#e9edf2" stroke="${I}" stroke-width="5"/>
  ${leg("N", R.DENIM)}
  <g id="${id}-head">
    <circle cx="150" cy="150" r="128" fill="${R.CREAM}" stroke="${I}" stroke-width="10"/>
    <path d="M272 176 Q290 192 272 206" fill="${R.CREAM}" stroke="${I}" stroke-width="7" stroke-linecap="round"/>
    <ellipse cx="226" cy="206" rx="22" ry="9" fill="#d9c7b2" opacity=".8"/>
    <g id="${id}-eyes">
      <ellipse cx="214" cy="158" rx="30" ry="36" fill="#fff" stroke="${I}" stroke-width="6"/>
      <g id="${id}-pupils"><circle cx="222" cy="162" r="24" fill="${I}"/><circle cx="230" cy="151" r="9" fill="#fff"/><circle cx="216" cy="174" r="4" fill="#fff"/></g>
      <path id="${id}-lids" d="M184 158 A30 36 0 0 1 244 158 Z" fill="${R.CREAM}" stroke="${I}" stroke-width="6" opacity="0"/>
    </g>
    <path id="${id}-brow" d="M190 110 Q214 98 240 106" fill="none" stroke="${R.BROW}" stroke-width="11" stroke-linecap="round"/>
    <path id="${id}-m-smile" d="M226 230 Q242 242 256 230" fill="none" stroke="${I}" stroke-width="7" stroke-linecap="round"/>
    <path id="${id}-m-neutral" d="M232 236 L254 236" fill="none" stroke="${I}" stroke-width="7" stroke-linecap="round" opacity="0"/>
    <path id="${id}-m-sad" d="M228 242 Q242 230 256 242" fill="none" stroke="${I}" stroke-width="7" stroke-linecap="round" opacity="0"/>
  </g>
  ${arm("N", R.NAVY)}
</g></svg>`;
};

// Đi bộ nhìn nghiêng: đùi đánh trước/sau quanh hông, gối gập khi chân đưa ra sau rồi nhấc lên,
// tay đánh ngược chân (tay gần ngược chân gần), thân nhún 2 lần mỗi bước, đầu gật nhẹ theo nhịp.
// Đi sang trái: tạo nhân vật bằng R.miloSide(id, "left"); x0 > x1. Góc xoay dùng toạ độ chưa lật nên giống nhau cho 2 hướng.
R.walkSide = (tl, id, t0, d, x0, x1, step = 0.4, hold = "") => {
  const n = Math.max(1, Math.round(d / step));
  const H = "150 445", K = "150 505", S = "150 300", E = "150 362";
  tl.fromTo(`#${id}`, { x: x0 }, { x: x1, duration: d, ease: "none" }, t0);
  tl.fromTo(`#${id}-legN`, { rotation: -26 }, { rotation: 26, svgOrigin: H, duration: step, ease: "sine.inOut", yoyo: true, repeat: n - 1 }, t0);
  tl.fromTo(`#${id}-legF`, { rotation: 26 }, { rotation: -26, svgOrigin: H, duration: step, ease: "sine.inOut", yoyo: true, repeat: n - 1 }, t0);
  tl.fromTo(`#${id}-shinN`, { rotation: 0 }, { rotation: 38, svgOrigin: K, duration: step / 2, ease: "sine.inOut", yoyo: true, repeat: n * 2 - 1 }, t0 + step / 2);
  tl.fromTo(`#${id}-shinF`, { rotation: 0 }, { rotation: 38, svgOrigin: K, duration: step / 2, ease: "sine.inOut", yoyo: true, repeat: n * 2 - 1 }, t0);
  if (hold !== "N" && hold !== "both") {
    tl.fromTo(`#${id}-armN`, { rotation: 22 }, { rotation: -22, svgOrigin: S, duration: step, ease: "sine.inOut", yoyo: true, repeat: n - 1 }, t0);
    tl.fromTo(`#${id}-foreN`, { rotation: -10 }, { rotation: -34, svgOrigin: E, duration: step, ease: "sine.inOut", yoyo: true, repeat: n - 1 }, t0);
  }
  if (hold !== "F" && hold !== "both") {
    tl.fromTo(`#${id}-armF`, { rotation: -22 }, { rotation: 22, svgOrigin: S, duration: step, ease: "sine.inOut", yoyo: true, repeat: n - 1 }, t0);
    tl.fromTo(`#${id}-foreF`, { rotation: -34 }, { rotation: -10, svgOrigin: E, duration: step, ease: "sine.inOut", yoyo: true, repeat: n - 1 }, t0);
  }
  tl.fromTo(`#${id}-svg`, { y: 0 }, { y: -12, duration: step / 2, ease: "sine.inOut", yoyo: true, repeat: n * 2 - 1 }, t0);
  tl.fromTo(`#${id}-head`, { rotation: -2 }, { rotation: 2, svgOrigin: "150 270", duration: step / 2, ease: "sine.inOut", yoyo: true, repeat: n * 2 - 1 }, t0);
  const end = t0 + d;
  tl.to([`#${id}-legN`, `#${id}-legF`, `#${id}-shinN`, `#${id}-shinF`, `#${id}-armN`, `#${id}-armF`, `#${id}-foreN`, `#${id}-foreF`, `#${id}-head`], { rotation: 0, duration: 0.2, ease: "power2.out" }, end);
  tl.to(`#${id}-svg`, { y: 0, duration: 0.2 }, end);
};
