// engine/fx.js — hiệu ứng chuẩn (sao băng, cột sáng + vòng phép, khiên, hạt sáng, lớp phủ DOM). Chốt 09/12/2026.
// fx.js — hiệu ứng dùng chung cho hook Earth's Defender (vẽ bằng code, động theo t)
// Mọi khối hiệu ứng là AdditiveBlending → outline.js bỏ khỏi lượt ID (không viền mực) và kiểm duyệt bỏ qua va chạm.
export function glowTex(S, inner = 'rgba(255,255,255,1)', outer = 'rgba(255,255,255,0)') {
  return S.canvasTex(128, 128, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    gr.addColorStop(0, inner); gr.addColorStop(0.25, inner.replace(/[\d.]+\)$/, '0.55)')); gr.addColorStop(1, outer); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
}
const add = (S, o) => { o.traverse(m => { m.userData.noCollide = true; m.userData.fx = true; m.frustumCulled = false; }); S.scene.add(o); return o; };
// HIỆU ỨNG KHÔNG VIỀN MỰC (người dùng chốt 09/12): mọi vật hiệu ứng gắn userData.fx → outline.js bỏ qua (không nét đen quanh/qua hiệu ứng).
export function markFx(o) { o.traverse(m => { m.userData.fx = true; m.userData.noCollide = true; }); return o; }

// ---------- hạt sáng: Points cộng sáng, mỗi khung gọi set(i => [x, y, z, độ sáng 0–1]) ----------
export function particles(S, n, { color = 0xffffff, size = 0.12, tex = null } = {}) {
  const { THREE } = S, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), base = new THREE.Color(color);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size, map: tex || glowTex(S), vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, sizeAttenuation: true }));
  pts.frustumCulled = false; pts.userData.noCollide = true; pts.userData.fx = true; S.scene.add(pts);
  return { pts, set(fn) { for (let i = 0; i < n; i++) { const [x, y, z, a] = fn(i); pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
    const k = Math.max(0, a); col[i * 3] = base.r * k; col[i * 3 + 1] = base.g * k; col[i * 3 + 2] = base.b * k; }
    geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true; } };
}
const hash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
// texture dải sáng dọc (đuôi sao băng / cột sáng): v = 1 sáng → v = 0 tắt, có vệt năng lượng
function streakTex(S, streaks = true) {
  return S.canvasTex(128, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    if (streaks) { g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(0,0,0,${0.25 + hash(i) * 0.5})`; g.fillRect(hash(i + 9) * w, hash(i + 3) * h, 2 + hash(i + 5) * 8, 40 + hash(i + 7) * 160); } } });
}

// sao băng: đầu sáng 2 lớp + đuôi thuôn (rộng ở đầu, nhọn ở đuôi, mờ dần) + tia lửa rơi lại phía sau
export function meteor(S, { r = 0.5, sparks = 0 } = {}) {
  const { THREE } = S, g = new THREE.Group(), tex = glowTex(S), stx = streakTex(S, false);
  const mk = (rad, op) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad * 0.05, 1, 20, 1, true), new THREE.MeshBasicMaterial({ map: stx, color: 0xffffff, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide }));
    m.geometry.translate(0, -0.5, 0); g.add(m); return m; };
  const core = mk(r * 0.3, 1), mid = mk(r * 0.6, 0.5), halo = mk(r * 1.0, 0.16);
  const spr = (k, op) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: 0xffffff, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true })); s.userData.k = k; s.userData.op = op; g.add(s); return s; };
  const heads = [spr(3, 1), spr(7, 0.4), spr(12, 0.1)];
  add(S, g);
  const sp = sparks ? particles(S, sparks, { color: 0xffffff, size: r * 0.55 }) : null;
  const up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion();
  return { g, set(pos, dir, len, color, a = 1, size = 1, t = 0) {
    g.visible = a > 0.01; if (sp) sp.pts.visible = g.visible; if (!g.visible) return;
    const d = dir.clone().normalize(); g.position.copy(pos); q.setFromUnitVectors(up, d); g.quaternion.copy(q);   // khối đuôi nằm ở −y cục bộ → −y phải trùng hướng NGƯỢC chiều bay
    const cw = new THREE.Color(color), hot = cw.clone().lerp(new THREE.Color(0xffffff), 0.6);
    [[core, 1, hot], [mid, 0.5, cw], [halo, 0.16, cw]].forEach(([m, op, c], i) => { m.scale.set(size * (1 + 0.08 * Math.sin(t * 40 + i)), len * (1 - i * 0.15), size); m.material.color.copy(c); m.material.opacity = op * a; });
    heads.forEach((h, i) => { h.scale.setScalar(r * h.userData.k * size * (1 + 0.1 * Math.sin(t * 33 + i))); h.material.color.copy(i ? cw : hot); h.material.opacity = h.userData.op * a; });
    if (sp) { sp.pts.material.color = cw; const n = sparks, side = new THREE.Vector3().crossVectors(d, up).normalize(), up2 = new THREE.Vector3().crossVectors(side, d);
      sp.set(i => { const f = (hash(i) + t * (0.8 + hash(i + 1))) % 1, back = f * len * 1.3, j = (0.2 + f * 1.2) * r * size;
        const p = pos.clone().addScaledVector(d, -back).addScaledVector(side, (hash(i + 2) - 0.5) * 2 * j).addScaledVector(up2, (hash(i + 3) - 0.5) * 2 * j - f * f * 0.8);
        return [p.x, p.y, p.z, a * (1 - f) * (0.5 + 0.5 * hash(i + 4))]; }); }
  } };
}
// vòng ký tự phép (vẽ thủ tục: vòng đồng tâm + nét ký tự + chấm) — texture cho RingGeometry/CircleGeometry
function runeTex(S, { star = false, seed = 1 } = {}) {
  return S.canvasTex(1024, 1024, (g, w) => { const c = w / 2; g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineCap = 'round';
    const ring = (r, lw) => { g.lineWidth = lw; g.beginPath(); g.arc(c, c, r, 0, 7); g.stroke(); };
    ring(w * 0.48, 10); ring(w * 0.455, 3); ring(w * 0.36, 6); ring(w * 0.335, 2);
    const N = 28; for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2; g.save(); g.translate(c + Math.cos(a) * w * 0.405, c + Math.sin(a) * w * 0.405); g.rotate(a + Math.PI / 2); g.lineWidth = 5;
      g.beginPath(); const k = Math.floor(hash(i * 7 + seed) * 6);   // 6 kiểu nét ký tự
      if (k === 0) { g.moveTo(-12, -16); g.lineTo(0, 16); g.lineTo(12, -16); } else if (k === 1) { g.moveTo(0, -18); g.lineTo(0, 18); g.moveTo(-12, -6); g.lineTo(12, 6); }
      else if (k === 2) { g.arc(0, 0, 12, 0.3, 5.9); g.moveTo(0, -18); g.lineTo(0, 18); } else if (k === 3) { g.moveTo(-12, 16); g.lineTo(-12, -16); g.lineTo(12, 0); g.lineTo(-12, 16); }
      else if (k === 4) { g.moveTo(-14, -14); g.lineTo(14, 14); g.moveTo(14, -14); g.lineTo(-14, 14); g.moveTo(0, -18); g.lineTo(0, -8); } else { g.moveTo(-12, -16); g.lineTo(12, -16); g.lineTo(-12, 16); g.lineTo(12, 16); }
      g.stroke(); g.restore(); }
    for (let i = 0; i < 56; i++) { const a = i / 56 * Math.PI * 2; g.beginPath(); g.arc(c + Math.cos(a) * w * 0.47, c + Math.sin(a) * w * 0.47, i % 4 ? 3 : 7, 0, 7); g.fill(); }
    if (star) { g.lineWidth = 5; [0, 1].forEach(o => { g.beginPath(); for (let k = 0; k <= 3; k++) { const a = (k / 3 + o / 6) * Math.PI * 2 - Math.PI / 2; g[k ? 'lineTo' : 'moveTo'](c + Math.cos(a) * w * 0.335, c + Math.sin(a) * w * 0.335); } g.stroke(); });
      ring(w * 0.17, 4); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.lineWidth = 3; g.beginPath(); g.moveTo(c + Math.cos(a) * w * 0.17, c + Math.sin(a) * w * 0.17); g.lineTo(c + Math.cos(a) * w * 0.335, c + Math.sin(a) * w * 0.335); g.stroke(); } } });
}
// cột sáng từ trời xuống ngực: lõi trắng + 2 lớp vệt năng lượng cuộn + 3 vòng phép xoay quanh người + trận pháp trên sàn
// + hạt vàng/xanh bay xoắn lên + sóng xung kích lúc chạm (tHit) + loé sáng
export function beam(S) {
  const { THREE } = S, g = new THREE.Group(), stx = streakTex(S, true);
  const lay = (rad, col, op, map) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad * 2.6, 1, 32, 1, true), new THREE.MeshBasicMaterial({ color: col, map, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide }));
    m.geometry.translate(0, 0.5, 0); g.add(m); return m; };
  const tA = stx.clone(), tB = stx.clone(); [tA, tB].forEach(x => { x.wrapS = x.wrapT = THREE.RepeatWrapping; x.repeat.set(2, 3); x.needsUpdate = true; });
  const layers = [[lay(0.04, 0xffffff, 1), 1], [lay(0.11, 0xffe29a, 0.6, tA), 0.6], [lay(0.24, 0x6fe3ff, 0.35, tB), 0.35], [lay(0.42, 0x3f7dff, 0.1), 0.1]];
  const glowS = (col, op) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(S), color: col, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true })); s.userData.op = op; return s; };
  const hit = glowS(0xfff1c0, 1), hit2 = glowS(0x7fe6ff, 0.5), top = glowS(0xfff5d0, 0.9);
  const rT = runeTex(S, { seed: 3 }), rT2 = runeTex(S, { seed: 11 }), dT = runeTex(S, { star: true, seed: 5 });
  const rings = [[0.75, 0xffd98a, rT], [0.95, 0x6fe3ff, rT2], [0.62, 0xffe8b0, rT]].map(([R, col, tx]) => { const m = new THREE.Mesh(new THREE.RingGeometry(R * 0.78, R, 96), new THREE.MeshBasicMaterial({ map: tx, color: col, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide }));
    const pv = new THREE.Group(); pv.add(m); return pv; });
  // RingGeometry UV là phẳng theo toạ độ → texture vòng tròn khớp tâm
  const disc = new THREE.Mesh(new THREE.CircleGeometry(1.5, 96), new THREE.MeshBasicMaterial({ map: dT, color: 0x9fe8ff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide }));
  disc.rotation.x = -Math.PI / 2;
  const wave = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 96), new THREE.MeshBasicMaterial({ color: 0xbff4ff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide })); wave.rotation.x = -Math.PI / 2;
  add(S, g); [hit, hit2, top, disc, wave].forEach(o => add(S, o)); rings.forEach(r => add(S, r));
  const gold = particles(S, 90, { color: 0xffd27a, size: 0.09 }), cyan = particles(S, 90, { color: 0x7fe9ff, size: 0.075 }), embers = particles(S, 60, { color: 0xffffff, size: 0.05 });
  const up = new THREE.Vector3(0, 1, 0);
  return { set(from, to, a, t, center, tHit = 0) {
    const on = a > 0.01; [g, hit, hit2, top, disc, wave, gold.pts, cyan.pts, embers.pts].forEach(o => o.visible = on); rings.forEach(r => r.visible = on); if (!on) return;
    const d = to.clone().sub(from); g.position.copy(from); g.quaternion.setFromUnitVectors(up, d.clone().normalize());
    const pulse = 1 + 0.12 * Math.sin(t * 38) + 0.06 * Math.sin(t * 91); g.scale.set(pulse, d.length(), pulse);
    layers.forEach(([m, op]) => m.material.opacity = op * a); tA.offset.y = -t * 1.8; tB.offset.y = -t * 1.1; tB.offset.x = t * 0.2;
    const since = t - tHit, flash = Math.exp(-Math.max(0, since) * 4);
    hit.position.copy(to); hit.scale.setScalar((1.4 + 0.25 * Math.sin(t * 25)) * (1 + 2.5 * flash)); hit.material.opacity = a;
    hit2.position.copy(to); hit2.scale.setScalar(3.2 + 0.4 * Math.sin(t * 7)); hit2.material.opacity = 0.45 * a;
    top.position.copy(from).lerp(to, 0.04); top.scale.setScalar(10); top.material.opacity = 0.8 * a;
    rings.forEach((r, i) => { r.position.set(center.x, 0.25 + i * 0.85 + 0.05 * Math.sin(t * 2 + i), center.z);
      r.rotation.set(-Math.PI / 2 + 0.18 * Math.sin(t * 1.3 + i * 2), 0, 0); r.children[0].rotation.z = t * (0.9 + i * 0.4) * (i % 2 ? -1 : 1);
      r.children[0].material.opacity = a * (0.75 + 0.25 * Math.sin(t * 9 + i * 2)); r.scale.setScalar((0.7 + 0.3 * a) * (1 + 0.6 * flash)); });
    disc.position.set(center.x, 0.025, center.z); disc.rotation.z = t * 0.5; disc.material.opacity = a * 0.95; disc.scale.setScalar(0.6 + 0.4 * Math.min(1, Math.max(0, since) * 2));
    const wv = Math.min(1, Math.max(0, since) / 0.8); wave.position.set(center.x, 0.03, center.z); wave.scale.setScalar(0.5 + wv * 7); wave.material.opacity = a * (1 - wv) * 0.9;
    const spiral = (sys, n, k, R0, R1, spd) => sys.set(i => { const f = (hash(i * 3 + k) + t * spd * (0.5 + hash(i + k))) % 1, ang = hash(i + 17 * k) * 6.283 + t * (1.5 + hash(i)) * (k % 2 ? -1 : 1) + f * 4, R = R0 + (R1 - R0) * hash(i + 5 * k) * (1 - f * 0.5);
      return [center.x + Math.cos(ang) * R, f * 3.6, center.z + Math.sin(ang) * R, a * Math.sin(Math.PI * f) * (0.6 + 0.4 * Math.sin(t * 20 + i))]; });
    spiral(gold, 90, 1, 0.35, 1.2, 0.35); spiral(cyan, 90, 2, 0.5, 1.5, 0.28);
    embers.set(i => { const f = (hash(i * 5) + Math.max(0, since) * (0.6 + hash(i + 2))) % 1, ang = hash(i + 3) * 6.283, R = 0.3 + f * (1.5 + hash(i) * 2.5);   // tia văng ra từ chỗ chạm
      return [center.x + Math.cos(ang) * R, 0.05 + Math.sin(Math.PI * f) * (0.6 + hash(i + 9)), center.z + Math.sin(ang) * R, a * (1 - f)]; });
  } };
}
// lớp phủ DOM trên khung (đồng hồ đếm, chớp trắng, thẻ hợp đồng) — chụp màn hình lấy cả DOM
export function overlay(html, css) {
  const d = document.createElement('div'); d.innerHTML = html; Object.assign(d.style, { position: 'absolute', pointerEvents: 'none', ...css });
  document.getElementById('wrap').appendChild(d); return d;
}
// Thẻ HUD trạng thái gọn góc màn hình (ER / 50kW / AQI / Orbital Fleet...)
export function hudCard({ top = '6%', left = null, right = null, col = '#8ef6ff' } = {}) {
  const css = { top, zIndex: 14, padding: '10px 14px', borderRadius: '8px', background: 'rgba(10,16,28,.82)', border: `3px solid ${col}`, color: '#fff', fontFamily: '"Arial Black",Helvetica,sans-serif', fontSize: '15px', lineHeight: '1.35', letterSpacing: '0.6px', whiteSpace: 'pre-line', boxShadow: '0 6px 18px rgba(0,0,0,.45)', opacity: '0' };
  if (left) css.left = left; if (right) css.right = right;
  const el = overlay('', css);
  return { el, show(on, text = '') { el.style.opacity = on ? '1' : '0'; if (text) el.textContent = text; } };
}
// Bảng câu hỏi / End Card toàn màn hình (SIGN OR NOPE · PART 3...)
export function titleCard(title, sub = '') {
  const el = overlay(`<div style="text-align:center;padding:28px 36px;border-radius:14px;background:rgba(10,14,24,.88);border:4px solid #ffd27a;box-shadow:0 14px 40px rgba(0,0,0,.65)">
    <div style="font:900 44px 'Arial Black',sans-serif;color:#ffd27a;letter-spacing:2px;-webkit-text-stroke:2px #101420">${title}</div>
    <div style="margin-top:12px;font:800 18px 'Arial Black',sans-serif;color:#ffffff;letter-spacing:1.2px">${sub}</div></div>`,
    { inset: '0', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 18, opacity: '0' });
  return { el, show(a = 0) { el.style.opacity = String(Math.max(0, Math.min(1, a))); } };
}
export function hudStyle() {
  const st = document.createElement('style'); st.textContent = `
  .eta{font-family:"Arial Black",Helvetica,sans-serif;color:#fff;text-align:right;line-height:1;letter-spacing:1px}
  .eta .lb{font-size:15px;color:#ffd9a0;-webkit-text-stroke:4px #1b1420;paint-order:stroke fill}
  .eta .nb{font-size:44px;color:#ff5a3c;-webkit-text-stroke:7px #1b1420;paint-order:stroke fill;text-shadow:0 0 18px rgba(255,90,60,.8)}
  .card{width:330px;padding:16px 20px;background:linear-gradient(#f6e7c4,#e8d19f);border:4px solid #1b1420;border-radius:10px;box-shadow:0 10px 0 rgba(0,0,0,.35);
        font-family:Georgia,serif;color:#2a1c10}
  .card h1{margin:0 0 6px;font:900 22px "Arial Black",sans-serif;letter-spacing:1px;text-align:center}
  .card .ln{font:700 15px "Arial Black",sans-serif;margin:7px 0;padding:6px 8px;border:2px solid #1b1420;border-radius:6px;background:#fff8e6}
  .card .ln b{color:#c8341c}
  .stamp{position:absolute;right:-26px;top:-22px;width:120px;height:120px;border:6px solid #d0281e;border-radius:50%;color:#d0281e;
        font:900 17px "Arial Black",sans-serif;display:flex;align-items:center;justify-content:center;text-align:center;transform:rotate(-14deg);background:rgba(255,255,255,.15)}
  .sub{position:absolute}`; document.head.appendChild(st);
}
// phụ đề theo câu VO: chia 2–3 chữ/nhịp, chia đều theo thời lượng câu
export function subsFrom(lines) {
  const out = [];
  lines.forEach(([t0, dur, text]) => { const w = text.toUpperCase().split(/\s+/), n = Math.ceil(w.length / 2.5), per = dur / n;
    for (let i = 0; i < n; i++) out.push([t0 + i * per, t0 + (i + 1) * per - 0.02, w.slice(Math.round(i * w.length / n), Math.round((i + 1) * w.length / n)).join(' ')]); });
  return out;
}
// khiên động năng: 2 lớp lục giác (lớp ngoài xoay ngược) + vành sáng + sóng lan + hạt bay quanh mép
export function shield(S) {
  const { THREE } = S;
  const hexTex = (cell) => S.canvasTex(512, 512, (g, w) => { const c = w / 2, R = w * 0.48; g.save(); g.beginPath(); g.arc(c, c, R, 0, 7); g.clip();
    const r = cell, hx = r * Math.sqrt(3); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 3;
    for (let y = -1; y < w / (r * 1.5) + 1; y++) for (let x = -1; x < w / hx + 1; x++) { const cx = x * hx + (y % 2) * hx / 2, cy = y * r * 1.5;
      const d = Math.hypot(cx - c, cy - c) / R; g.globalAlpha = 0.2 + 0.8 * d * d; g.beginPath(); for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; g[k ? 'lineTo' : 'moveTo'](cx + r * Math.cos(a) * 0.9, cy + r * Math.sin(a) * 0.9); } g.closePath(); g.stroke();
      if (hash(x * 31 + y * 7) > 0.86) { g.globalAlpha *= 0.35; g.fillStyle = '#fff'; g.fill(); } }
    g.restore(); g.globalAlpha = 1; g.lineWidth = 12; g.beginPath(); g.arc(c, c, R - 6, 0, 7); g.stroke(); g.lineWidth = 3; g.beginPath(); g.arc(c, c, R - 22, 0, 7); g.stroke(); });
  const M = (map, col) => new THREE.MeshBasicMaterial({ map, color: col, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide });
  const disc = new THREE.Mesh(new THREE.CircleGeometry(0.6, 64), M(hexTex(26), 0x6fe8ff)), disc2 = new THREE.Mesh(new THREE.CircleGeometry(0.66, 64), M(hexTex(48), 0xb8f6ff));
  const runes = new THREE.Mesh(new THREE.RingGeometry(0.66, 0.8, 96), M(runeTex(S, { seed: 21 }), 0x9ff0ff));
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.58, 0.64, 64), M(null, 0xbff8ff));
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(S), color: 0x8ff0ff, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true }));
  const g = new THREE.Group(); g.add(disc, disc2, runes, ring, glow); g.traverse(m => { m.userData.noCollide = true; m.userData.fx = true; m.frustumCulled = false; }); S.scene.add(g);
  const sp = particles(S, 50, { color: 0xbff8ff, size: 0.05 });
  return { g, set(pos, normal, a, t) { g.visible = sp.pts.visible = a > 0.01; if (!g.visible) return; g.position.copy(pos); g.lookAt(pos.clone().add(normal));
    const pop = 0.55 + 0.45 * Math.min(1, a * 1.4), shimmer = 0.8 + 0.2 * Math.sin(t * 30);
    disc.scale.setScalar(pop); disc.material.opacity = 0.85 * a * shimmer; disc.rotation.z = t * 0.3;
    disc2.scale.setScalar(pop); disc2.material.opacity = 0.35 * a; disc2.rotation.z = -t * 0.5;
    runes.scale.setScalar(pop); runes.rotation.z = t * 0.9; runes.material.opacity = 0.8 * a;
    const rp = ((t * 1.6) % 1); ring.scale.setScalar(pop * (1 + rp * 0.9)); ring.material.opacity = a * (1 - rp); glow.scale.setScalar(2.0 * pop); glow.material.opacity = 0.55 * a;
    const ax = new THREE.Vector3(), ay = new THREE.Vector3(), az = new THREE.Vector3(); g.updateMatrixWorld(); g.matrixWorld.extractBasis(ax, ay, az);
    sp.set(i => { const ang = hash(i) * 6.283 + t * (1 + hash(i + 1) * 2) * (i % 2 ? 1 : -1), R = (0.7 + 0.12 * Math.sin(t * 5 + i)) * pop, out = ((hash(i + 4) + t * 0.8) % 1) * 0.25;
      const p = pos.clone().addScaledVector(ax, Math.cos(ang) * R).addScaledVector(ay, Math.sin(ang) * R).addScaledVector(az, out); return [p.x, p.y, p.z, a * (1 - out * 4) * (0.5 + 0.5 * hash(i + 2))]; }); } };
}

// VA CHẠM BÙNG NỔ v2 (09/12 tối, người dùng đòi "chi tiết hơn, bắt mắt hơn"): kiểu hoạt hình, khối toon có viền mực như nhân vật.
//  ① lóe hình sao nhọn (anime impact frame) + lõi trắng   ② quả cầu lửa: cụm bông khối đổi màu trắng→vàng→cam→đỏ→khói
//  ③ khói cuộn: cụm bông toon xám/nâu bốc lên, phình rồi CO LẠI tan (không mờ alpha → giữ nét hoạt hình)
//  ④ vòng bụi lan dọc mặt đất (khi có floor)   ⑤ 2 vòng sóng xung kích   ⑥ tia lửa vệt   ⑦ mảnh vỡ 2 hình dạng, nảy trên sàn
//  ⑧ than hồng nhấp nháy rơi chậm   ⑨ đèn chớp. Tất định theo t. API giữ nguyên: b = impactBurst(S, {...}); b.set(pos, normal, t, t0, power)
export function impactBurst(S, { scale = 1, sparks = 70, debris = 18, smoke = 8, floor = 0, sparkCol = [0xffffff, 0xffe066, 0xffa23a, 0x8ff4ff], debrisCol = 0x3a3a40, smokeCol = 0x6b625a, life = 2.2,
  fire = 14, puffs = null, dust = null, embers = 24, star = true, dustCol = 0xcdb89a } = {}) {
  const { THREE } = S, g = new THREE.Group(); g.userData.noCollide = true; S.scene.add(g);
  const nc = m => { m.userData.noCollide = true; m.userData.fx = true; m.frustumCulled = false; g.add(m); return m; };
  const nPuff = puffs ?? Math.max(10, smoke * 3), nDust = floor === null ? 0 : (dust ?? 22);
  const toonM = c => (S.toon ? S.toon(c) : new THREE.MeshLambertMaterial({ color: c }));
  const ball = new THREE.IcosahedronGeometry(1, 2);
  const core = nc(new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, fog: false, depthWrite: false })));
  const halo = nc(new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(S), color: 0xffe9b0, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false })));
  // ① sao nhọn: canvas 12 cánh, vàng trắng viền cam, hoà trộn thường (thấy rõ cả ban ngày)
  const starTex = S.canvasTex(256, 256, (c, w, h) => { const cx = w / 2, cy = h / 2;
    const spikes = (n, r0, r1, col, rot) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot + i / (n * 2) * Math.PI * 2, r = i % 2 ? r0 : r1 * (0.75 + 0.25 * Math.abs(Math.sin(i * 7.1))); c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } c.closePath(); c.fill(); };
    spikes(12, 30, 126, '#ff8a1e', 0.1); spikes(12, 26, 104, '#ffd84a', 0.1); spikes(8, 20, 70, '#fffbe8', 0.35); });
  const starS = nc(new THREE.Sprite(new THREE.SpriteMaterial({ map: starTex, transparent: true, depthWrite: false, depthTest: false, fog: false })));
  const rings = [0, 1].map(k => nc(new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 6, 48), new THREE.MeshBasicMaterial({ color: k ? 0xffd27a : 0xffffff, transparent: true, fog: false, depthWrite: false }))));
  // ② lửa (MeshBasic: luôn sáng) ③ khói (toon: có khối sáng tối) ④ bụi đất — InstancedMesh, màu từng cụm đổi theo thời gian
  const fireI = fire ? nc(new THREE.InstancedMesh(ball, new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), fire)) : null;
  const puffI = nc(new THREE.InstancedMesh(ball, toonM(0xffffff), nPuff));
  const dustI = nDust ? nc(new THREE.InstancedMesh(ball, toonM(0xffffff), nDust)) : null;
  const sp = nc(new THREE.InstancedMesh(new THREE.BoxGeometry(0.035, 1, 0.035), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), sparks));
  const db = nc(new THREE.InstancedMesh(new THREE.TetrahedronGeometry(0.1, 0), toonM(debrisCol), Math.ceil(debris / 2)));
  const db2 = nc(new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, 0.05, 0.11), toonM(debrisCol), Math.floor(debris / 2) || 1));
  const emI = embers ? nc(new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 0.05, 0.05), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), embers)) : null;
  const light = new THREE.PointLight(0xffd9a0, 0, 30 * scale, 1.4); g.add(light);
  const C = new THREE.Color(), tmpC = new THREE.Color();
  [fireI, puffI, dustI, sp, emI].forEach(m => { if (m) for (let i = 0; i < m.count; i++) m.setColorAt(i, C.set(0xffffff)); });
  for (let i = 0; i < sparks; i++) sp.setColorAt(i, new THREE.Color(sparkCol[i % sparkCol.length]));
  const H = i => { const x = Math.sin(i * 91.7 + 47.3) * 43758.5453; return x - Math.floor(x); };
  const sstep = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), ps = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), e = new THREE.Euler();
  const zero = new THREE.Matrix4().makeScale(0, 0, 0);
  const basis = n => { const a = Math.abs(n.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0); const t1 = new THREE.Vector3().crossVectors(n, a).normalize(); return [t1, new THREE.Vector3().crossVectors(n, t1)]; };
  const FIRE = [[0, 0xffffff], [0.12, 0xfff3a0], [0.3, 0xffb830], [0.55, 0xff6a1a], [0.8, 0xb8341c], [1, 0x4a3a34]];
  const ramp = (u, R) => { for (let k = 1; k < R.length; k++) if (u <= R[k][0]) return C.set(R[k - 1][1]).lerp(tmpC.set(R[k][1]), (u - R[k - 1][0]) / (R[k][0] - R[k - 1][0])); return C.set(R[R.length - 1][1]); };
  function hide() { g.visible = false; light.intensity = 0; }
  hide();
  return { group: g, set(pos, normal, t, t0, power = 1) {
    const f = t - t0; if (f < 0 || f > life + 0.6) return hide(); g.visible = true;
    const n = normal.clone().normalize(), [t1, t2] = basis(n), s = scale * power;
    const dir = (i, cMin, k0) => { const a = H(i) * Math.PI * 2, c = cMin + H(i + 3) * (1 - cMin); return v.copy(n).multiplyScalar(Math.sqrt(1 - c * c) * 0.6 + k0).addScaledVector(t1, Math.cos(a) * c).addScaledVector(t2, Math.sin(a) * c).normalize(); };
    // ① lõi + sao + quầng
    const cu = Math.min(1, f / 0.05), cf = Math.exp(-f * 10);
    core.position.copy(pos); core.scale.setScalar(s * (0.4 + 1.2 * cu) * (0.3 + 0.7 * cf)); core.material.opacity = cf; core.visible = f < 0.4;
    halo.position.copy(pos); halo.scale.setScalar(s * 9 * (1 - Math.exp(-f * 12))); halo.material.opacity = Math.exp(-f * 4) * 0.8;
    halo.visible = halo.material.opacity > 0.02;
    // máy nằm trong quầng / trong ống vòng sóng → tấm mờ cắt thẳng: ẩn. Kiểm SAU khi máy đã đặt (S.post), không dùng vị trí máy khung trước
    const P0 = pos.clone(), N0 = n.clone(); (S.post ??= []).push(() => { const cp = S.camera.position;
      if (cp.distanceTo(P0) < halo.scale.x * 0.6) halo.visible = false;
      rings.forEach(r => { const R = r.scale.x, cv = cp.clone().sub(P0), hgt = cv.dot(N0), rad = Math.sqrt(Math.max(0, cv.lengthSq() - hgt * hgt));
        if (Math.hypot(rad - R, hgt) < R * 0.15 + 0.3) r.visible = false; }); });
    starS.visible = star && f < 0.22; starS.position.copy(pos).addScaledVector(n, 0.3 * s); starS.material.rotation = 0.6 * Math.floor(f * 30) ;   // đổi góc mỗi khung: giật kiểu anime
    starS.scale.setScalar(s * (4.5 + 3 * Math.min(1, f / 0.08)) * (f < 0.16 ? 1 : 1 - (f - 0.16) / 0.06)); starS.material.opacity = 1;
    rings.forEach((r, k) => { const rf = Math.max(0, f - k * 0.08), ru = 1 - Math.exp(-rf * 5); r.position.copy(pos); r.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
      r.scale.setScalar(s * (0.3 + 5.5 * ru) * (k ? 0.75 : 1)); r.material.opacity = rf > 0 ? Math.max(0, 1 - ru * 1.05) : 0; r.visible = true; });
    light.position.copy(pos).addScaledVector(n, 0.8); light.intensity = 12 * power * Math.exp(-f * 5);
    // ② quả cầu lửa: cụm bông bật ra rất nhanh, đổi màu theo tuổi, co lại sau ~0,7 s
    if (fireI) { for (let i = 0; i < fire; i++) { const L = 0.45 + H(i + 40) * 0.4, u = f / L;
        if (u >= 1) { fireI.setMatrixAt(i, zero); continue; }
        dir(i + 50, 0.1, 0.5); const d = s * (0.25 + 0.95 * H(i + 41)) * (1 - Math.exp(-f * 9));
        ps.copy(pos).addScaledVector(v, d); ps.y += s * 0.5 * f;
        const r = s * (0.26 + 0.24 * H(i + 42)) * sstep(0, 0.07, f) * (1 - sstep(0.55, 1, u)) * (1 + 0.6 * u);
        m4.compose(ps, q.identity(), sc.setScalar(Math.max(1e-4, r))); fireI.setMatrixAt(i, m4); fireI.setColorAt(i, ramp(Math.min(1, u * 1.1 + H(i) * 0.1), FIRE)); }
      fireI.instanceMatrix.needsUpdate = true; fireI.instanceColor.needsUpdate = true; }
    // ③ khói cuộn
    for (let i = 0; i < nPuff; i++) { const dl = 0.08 + H(i + 60) * 0.3, L = life * (0.55 + 0.45 * H(i + 61)), ff = f - dl, u = ff / L;
      if (ff < 0 || u >= 1) { puffI.setMatrixAt(i, zero); continue; }
      dir(i + 70, 0.25, 0.4); const d = s * (0.35 + 1.3 * H(i + 62)) * (1 - Math.exp(-ff * 3.2));
      ps.copy(pos).addScaledVector(v, d); ps.y += s * (0.35 + 0.5 * H(i + 63)) * ff * (floor === null ? 0.4 : 1); if (floor !== null) ps.y = Math.max(ps.y, floor + 0.15 * s);
      const r = s * (0.3 + 0.32 * H(i + 64)) * (1 - Math.exp(-ff * 6)) * (1 - sstep(0.45, 1, u)) * (1 + 0.5 * u);
      e.set(ff * 0.6 * (H(i) - 0.5), ff * 0.8 * (H(i + 1) - 0.5), 0); m4.compose(ps, q.setFromEuler(e), sc.set(r, r * (0.85 + 0.25 * H(i + 65)), r)); puffI.setMatrixAt(i, m4);
      const dark = 0.55 + 0.45 * H(i + 66); C.set(smokeCol).multiplyScalar(dark * (1.25 - 0.35 * u)); if (ff < 0.25) C.lerp(tmpC.set(0xff9a3a), 0.55 * (1 - ff / 0.25)); puffI.setColorAt(i, C); }
    puffI.instanceMatrix.needsUpdate = true; puffI.instanceColor.needsUpdate = true;
    // ④ vòng bụi sát đất
    if (dustI) { for (let i = 0; i < nDust; i++) { const a = i / nDust * Math.PI * 2 + H(i + 80) * 0.3, ff = f - 0.04, u = ff / (life * 0.8);
        if (ff < 0 || u >= 1) { dustI.setMatrixAt(i, zero); continue; }
        const R = s * (0.4 + 2.2 * (1 - Math.exp(-ff * 2.6))) * (0.85 + 0.3 * H(i + 81));
        ps.set(pos.x + Math.cos(a) * R, (floor ?? 0) + s * (0.12 + 0.25 * u), pos.z + Math.sin(a) * R);
        const r = s * (0.16 + 0.14 * H(i + 82)) * (1 - Math.exp(-ff * 7)) * (1 - sstep(0.5, 1, u)) * (1 + 0.8 * u);
        m4.compose(ps, q.identity(), sc.set(r * 1.3, r * 0.8, r * 1.3)); dustI.setMatrixAt(i, m4); dustI.setColorAt(i, C.set(dustCol).multiplyScalar(0.8 + 0.3 * H(i + 83))); }
      dustI.instanceMatrix.needsUpdate = true; dustI.instanceColor.needsUpdate = true; }
    // ⑥ tia lửa vệt
    for (let i = 0; i < sparks; i++) { const spd = s * (6 + H(i + 5) * 10), dl = H(i + 8) * 0.06, ff = Math.max(0, f - dl), lf = 0.5 + H(i + 9) * 0.9;
      dir(i, 0.15, 0.4); v.multiplyScalar(spd);
      ps.copy(pos).addScaledVector(v, ff * (1 - ff * 0.6)); ps.y -= 4.9 * ff * ff;
      const vel = v.clone().multiplyScalar(1 - 1.2 * ff); vel.y -= 9.8 * ff; const k = ff > 0 && ff < lf ? 1 - ff / lf : 0;
      q.setFromUnitVectors(up, vel.lengthSq() > 1e-6 ? vel.clone().normalize() : up); sc.set(s * (0.5 + 0.6 * k), k > 0 ? Math.max(0.05, vel.length() * 0.06 * s * k) : 1e-4, s * (0.5 + 0.6 * k));
      m4.compose(ps, q, sc); sp.setMatrixAt(i, m4); }
    sp.instanceMatrix.needsUpdate = true;
    // ⑦ mảnh vỡ: văng, rơi, nảy 1 lần rồi nằm trên sàn
    [db, db2].forEach((M, w) => { for (let i = 0; i < M.count; i++) { const id = i * 2 + w, spd = s * (3 + H(id + 25) * 5);
        dir(id + 20, 0.3, 0.7); v.multiplyScalar(spd); const vy0 = 3 * s + v.y;
        let tt = f, y = pos.y + vy0 * tt - 4.9 * tt * tt, x = pos.x + v.x * tt, z = pos.z + v.z * tt;
        if (floor !== null) { const tl = (vy0 + Math.sqrt(vy0 * vy0 + 19.6 * Math.max(0, pos.y - floor - 0.05))) / 9.8;     // lúc chạm sàn
          if (f > tl) { const b = f - tl, vb = 0.35 * Math.abs(vy0 - 9.8 * tl), tb = 2 * vb / 9.8, bb = Math.min(b, tb);
            x = pos.x + v.x * (tl + bb * 0.4); z = pos.z + v.z * (tl + bb * 0.4); y = floor + 0.05 + Math.max(0, vb * bb - 4.9 * bb * bb); tt = tl + bb * 0.3; } }
        ps.set(x, y, z); e.set(tt * (4 + H(id) * 8), tt * (3 + H(id + 1) * 6), 0); q.setFromEuler(e);
        sc.setScalar(s * (0.6 + H(id + 30) * 1.3) * (floor === null ? Math.max(0, 1 - f / life) : 1)); m4.compose(ps, q, sc); M.setMatrixAt(i, m4); }
      M.instanceMatrix.needsUpdate = true; });
    // ⑧ than hồng: bay lên theo khói rồi rơi lả tả, nhấp nháy
    if (emI) { for (let i = 0; i < embers; i++) { const dl = 0.05 + H(i + 90) * 0.2, ff = f - dl, L = 1.2 + H(i + 91) * 1.0;
        if (ff < 0 || ff > L) { emI.setMatrixAt(i, zero); continue; }
        dir(i + 92, 0.2, 0.9); v.multiplyScalar(s * (1.5 + 2.5 * H(i + 93)));
        ps.copy(pos).addScaledVector(v, ff * (1 - 0.35 * ff)); ps.y += -1.2 * ff * ff + 0.25 * Math.sin(ff * 7 + i) * s; ps.x += 0.2 * s * Math.sin(ff * 5 + i * 2);
        const fl = 0.6 + 0.4 * Math.sin(ff * 31 + i * 3); m4.compose(ps, q.setFromEuler(e.set(ff * 9, ff * 7, 0)), sc.setScalar(s * (0.6 + 0.8 * H(i + 94)) * (1 - ff / L) * fl)); emI.setMatrixAt(i, m4);
        emI.setColorAt(i, C.set(H(i + 95) > 0.5 ? 0xffd04a : 0xff6a1e)); }
      emI.instanceMatrix.needsUpdate = true; emI.instanceColor.needsUpdate = true; }
  } };
}
