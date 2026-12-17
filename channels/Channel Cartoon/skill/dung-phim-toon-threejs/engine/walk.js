// engine/walk.js — đi bộ chuẩn (chốt 09/12/2026 sau góp ý 'đi ngang / như robot'). Dùng cho MỌI phim; không tự viết lại chu kỳ bước.
// walk.js — đi bộ không trượt (chép từ films/u8-tay.js legPose) + cặp sách gắn lưng
export function legPose(ph, D, lerp, ss) {
  // pha tì 62%: bàn chân đứng yên trên đất (lùi đúng bằng quãng thân tiến) — chạm gót mũi hếch → phẳng → nhấc gót đẩy mũi
  // pha đưa 38%: co gối nhấc cao (đỉnh sớm ở ~40%), vung tới, duỗi đón gót; mũi chĩa xuống lúc rời đất rồi hếch lên trước khi chạm
  const ST = 0.62, p = ((ph % 1) + 1) % 1;
  if (p < ST) { const u = p / ST, ank = -0.18 * (1 - ss(0, 0.14, u)) + 0.6 * ss(0.62, 1, u); return { z: (ST / 2) * D - p * D, y: 0.2 * Math.max(0, -ank), ankle: ank }; }   // mũi hếch xoay quanh gót → nâng cổ chân bù, gót không lún
  const q = (p - ST) / (1 - ST), e = q * q * q * (q * (q * 6 - 15) + 10);
  const ank = lerp(0.6, -0.18, ss(0, 0.9, q)); return { z: -(ST / 2) * D + e * ST * D, y: 0.19 * Math.sin(Math.PI * Math.pow(q, 0.75)) * (1 - 0.25 * q) + 0.2 * Math.max(0, -ank), ankle: ank };
}
// đi thẳng theo hướng ang (rotation.y; tiến = (sin ang, cos ang)) — THÂN LUÔN XOAY THEO HƯỚNG ĐI.
// Bước dài D = 1,0 m/chu kỳ (≈ 108 bước/phút ở 0,9 m/s), hông lắc ngang + nhún 2 nhịp, đầu bù ngược, tay đánh ngược chân có trễ pha.
// stop: dừng mượt ở t1 sau quãng L (làm tròn theo chu kỳ D). face = false: không tự đặt rotation (khi cảnh tự xoay người sau lúc dừng).
export function walkStep(S, p, t, { x0, z0, ang, speed = 0.95, t0 = 0, t1 = null, L = null, D = 1.1, arms = true, face = true }) {
  const { ss, lerp, V3 } = S;
  let dist, walkW;
  if (t1 == null) { dist = Math.max(0, t - t0) * speed; walkW = t >= t0 ? 1 : 0; }
  else { const Lr = Math.max(1, Math.round(L / D)) * D, lin = Math.min(1, Math.max(0, (t - t0) / (t1 - t0)));
    dist = (ss(t0, t1, t) * 0.4 + lin * 0.6) * Lr - 0.0001; walkW = (t < t0 ? 0 : 1) * (1 - ss(t1 - 0.25, t1 + 0.15, t)) * (t1 != null ? ss(t0 - 0.05, t0 + 0.25, t) : 1); }
  p.root.position.set(x0 + Math.sin(ang) * dist, 0, z0 + Math.cos(ang) * dist);
  if (face) p.root.rotation.y = ang;
  const ph = Math.max(0, dist) / D, TAU = 2 * Math.PI, settle = t1 != null ? Math.sin(ss(t1 - 0.05, t1 + 0.5, t) * Math.PI) * 0.035 : 0;
  // Nhịp sinh học (ph: chân 0 = chân PHẢI chạm gót ở ph 0, chân 1 ở ph 0,5):
  //  • nhún: thấp nhất ngay sau chạm gót (2 chân cùng tì), cao nhất giữa pha tì (ph 0,3 / 0,8)
  //  • hông dồn sang chân trụ (đỉnh ở ph 0,3 về chân 0, ph 0,8 về chân 1) + thân nghiêng nhẹ theo
  //  • thân hơi đổ trước; tay đánh NGƯỢC chân cùng bên (tay phải ra sau khi chân phải bước tới)
  const side0 = Math.sign(p.legs[0].H.x) || -1;
  const bob = walkW * (0.022 * -Math.cos(2 * TAU * (ph - 0.06)) - 0.04) - settle;   // gối luôn hơi chùng khi đi
  const sway = walkW * 0.03 * side0 * Math.cos(TAU * (ph - 0.3));
  p.body.position.set(sway, bob, 0);
  p.body.rotation.set(0.045 * walkW, 0, -0.025 * walkW * side0 * Math.cos(TAU * (ph - 0.3)));
  p.body.updateMatrix();
  const inv = new S.THREE.Matrix4().copy(p.body.matrix).invert();
  p.legs.forEach((l, i) => { const lp = legPose(ph + (i ? 0.5 : 0), D, lerp, ss);
    // đặt bàn chân trong khung GỐC (đất y = 0) rồi đổi về khung thân (thân đã dịch + nghiêng) → chân trụ đứng yên trên đất
    const fr = V3(l.H.x * 0.9, l.ankleH + lerp(0, lp.y, walkW), lerp(i ? 0.02 : 0, lp.z, walkW)).applyMatrix4(inv);
    l.ctl.foot = fr; l.ctl.ankle = lerp(0, lp.ankle, walkW); l.ctl.yaw = 0; });
  const headBob = [-0.045 * walkW + 0.02 * Math.cos(2 * TAU * (ph - 0.05)) * walkW, 0.025 * walkW * side0 * Math.cos(TAU * (ph - 0.3))];   // đầu bù ngược độ nghiêng thân → mắt nhìn thẳng
  if (arms) p.arms.forEach((a, i) => { const ph_i = ph + (i ? 0.5 : 0), c = Math.cos(TAU * (ph_i - 0.08)) * walkW;   // trễ 0,08 chu kỳ so với chân
    const fwd = Math.max(0, -c);
    Object.assign(a.ctl, { target: null, palm: null, finger: null, orientW: 0, raise: 0.15 + 0.03 * fwd, flex: -0.48 * c + 0.08, plane: 0.05,
      bend: 0.28 + 0.38 * fwd + 0.06 * Math.max(0, Math.sin(TAU * (ph_i - 0.2))) * walkW, twist: 0.2, wristX: 0.1 + 0.12 * fwd, wristZ: 0, pose: 'relax' }); });
  return { dist, walkW, ph, headBob };
}
export function backpack(S, p, color = 0x22c3d2, strap = 0x1c2130) {
  const { THREE, toon } = S, g = new THREE.Group(), sc = 1;
  const bag = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.5, 0.2, 2, 2, 2), toon(color)); bag.position.set(0, 1.27, -0.33); g.add(bag);
  const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.2, 0.06), toon(new THREE.Color(color).multiplyScalar(0.75).getHex())); pocket.position.set(0, 1.15, -0.45); g.add(pocket);
  [-1, 1].forEach(s => { const st = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.022, 6, 16, Math.PI), toon(strap)); st.rotation.set(0, Math.PI / 2, 0); st.position.set(s * 0.13, 1.5, -0.12); st.scale.set(1, 1.1, 1.15); g.add(st); });
  g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.userData.part = 'collar'; m.userData.sub = 30; } });
  g.scale.setScalar(sc); p.body.add(g); return g;
}
// NGỒI GHẾ: gọi MỖI KHUNG sau mọi lệnh đặt body.position.y. seatY = mặt ghế (m, thế giới). Mông nằm đúng mặt ghế, đùi gần ngang, cẳng chân thả, bàn chân chạm sàn.
// lean: ngả thân ra trước (rad) · knee: bàn chân ra trước bao xa (khung thân) · spread: dạng 2 chân · u: 0 = đứng, 1 = ngồi hẳn (đứng dậy/ngồi xuống)
export function sitPose(S, p, seatY, { lean = 0.08, knee = 0.5, spread = 0.15, u = 1, bob = 0 } = {}) {
  const k = p.root.scale.x, HIP = 1.03, PANTS = 0.24;      // hông v8 · mông nằm dưới khớp hông 0,24
  const y = (seatY / k + PANTS - HIP) * u + bob;
  p.body.position.y = y; p.body.rotation.x = lean * u;
  p.legs.forEach((l, i) => { const s = i ? 1 : -1;
    if (u <= 0.001) { l.ctl.foot = null; return; }
    const gy = -y, fz = 0.04 + (knee - 0.04) * u;
    // bù góc ngả thân (chân tính trong khung thân đã xoay)
    const c = Math.cos(lean * u), sn = Math.sin(lean * u), wy = gy + l.ankleH, wz = fz;
    l.ctl.foot = S.V3(s * spread, wy * c + wz * sn, -wy * sn + wz * c); });
}
