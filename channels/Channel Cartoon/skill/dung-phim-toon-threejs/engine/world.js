// world.js — bối cảnh dựng sẵn cho engine Toon Three.js (làng gỗ, sa mạc cát, cổng, đá, cây, quả cầu sáng)
// Mỗi hàm nhận S (từ createStudio) và tự thêm vào S.scene. Gọi trong film.setup().
export function sky(S, { top = '#3f82d6', mid = '#6aa6e6', bottom = '#a9cdf0', clouds = [[-14, 17, -45, 16], [9, 21, -50, 20], [-4, 27, -55, 14], [16, 12, -42, 11]] } = {}) {
  const { THREE, scene, canvasTex } = S;
  scene.background = canvasTex(64, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, top); gr.addColorStop(0.55, mid); gr.addColorStop(1, bottom);
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
  const cloudTex = canvasTex(512, 256, (g) => {
    const blob = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, r * 1.3, r, 0, 0, 7); g.fill(); };
    const parts = [[150, 150, 60], [230, 120, 75], [320, 140, 62], [390, 160, 45], [95, 170, 40], [260, 170, 70]];
    parts.forEach(([x, y, r]) => blob(x, y + 10, r, 'rgba(176,196,232,1)'));
    parts.forEach(([x, y, r]) => blob(x - 6, y - 4, r * 0.92, 'rgba(250,251,255,1)'));
  });
  return clouds.map(([x, y, z, s]) => {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, fog: false, depthWrite: false, opacity: 0.95, transparent: true }));
    sp.position.set(x, y, z); sp.scale.set(s, s / 2, 1); scene.add(sp); return sp;
  });
}

export function ground(S, { sand = '#cfa877', grass = 0x79b35a, grassZ = -10 } = {}) {
  const { THREE, scene, canvasTex, toon, rnd } = S;
  const tex = canvasTex(1024, 1024, (g, w, h) => {
    g.fillStyle = sand; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) {
      g.fillStyle = `rgba(${150 + rnd() * 60},${110 + rnd() * 40},${70 + rnd() * 30},${0.08 + rnd() * 0.12})`;
      g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 20 + rnd() * 90, 10 + rnd() * 40, rnd() * 3, 0, 7); g.fill();
    }
    g.strokeStyle = 'rgba(120,85,55,.18)'; g.lineWidth = 2;
    for (let i = 0; i < 140; i++) { const x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 20 + rnd() * 40, y + rnd() * 6 - 3); g.stroke(); }
  }, [6, 6]);
  const gnd = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), toon(0xffffff, { map: tex }));
  gnd.rotation.x = -Math.PI / 2; gnd.receiveShadow = true; gnd.userData.ground = true; scene.add(gnd);
  if (grass !== null) { const gr = new THREE.Mesh(new THREE.RingGeometry(30, 80, 48), toon(grass));
    gr.rotation.x = -Math.PI / 2; gr.position.set(0, 0.01, grassZ); gr.userData.ground = true; scene.add(gr); }
  return gnd;
}

let _wallTex, _roofTex;
export function house(S, x, z, w, d, h, rot = 0, roofColor = 0xffffff) {
  const { THREE, scene, canvasTex, toon, mesh, rnd } = S;
  _wallTex ??= canvasTex(512, 512, (g, W, H) => {
    g.fillStyle = '#f2eadb'; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(200,185,170,.35)'; for (let i = 0; i < 40; i++) g.fillRect(rnd() * W, rnd() * H, 30 + rnd() * 60, 4 + rnd() * 8);
    g.fillStyle = '#6b4128';
    g.fillRect(0, 0, W, 26); g.fillRect(0, H - 30, W, 30); g.fillRect(0, H * 0.48, W, 22);
    [0, W / 2 - 12, W - 24].forEach(x => g.fillRect(x, 0, 24, H));
    g.lineWidth = 18; g.strokeStyle = '#6b4128';
    g.beginPath(); g.moveTo(24, H * 0.48); g.lineTo(W / 2 - 12, 26); g.moveTo(W - 24, H * 0.48); g.lineTo(W / 2 + 12, 26); g.stroke();
    [[90, 300], [330, 300]].forEach(([x, y]) => {
      g.fillStyle = '#5a3a26'; g.fillRect(x - 8, y - 8, 106, 116);
      g.fillStyle = '#7f9fbf'; g.fillRect(x, y, 90, 100);
      g.fillStyle = '#b8d0e6'; g.fillRect(x + 6, y + 6, 34, 40);
      g.fillStyle = '#5a3a26'; g.fillRect(x + 42, y, 6, 100); g.fillRect(x, y + 47, 90, 6);
    });
  });
  _roofTex ??= canvasTex(256, 256, (g, W, H) => {
    g.fillStyle = '#e08a3c'; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(150,70,25,.55)'; g.lineWidth = 3;
    for (let y = 0; y < H; y += 22) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke();
      for (let x = (y / 22 % 2) * 16; x < W; x += 32) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 22); g.stroke(); } }
  }, [2, 2]);
  const gr = new THREE.Group();
  const body = mesh(new THREE.BoxGeometry(w, h, d), toon(0xffffff, { map: _wallTex }), 0.03); body.position.y = h / 2; gr.add(body);
  const rh = w * 0.55, sh = new THREE.Shape();
  sh.moveTo(-w / 2 - 0.35, 0); sh.lineTo(0, rh); sh.lineTo(w / 2 + 0.35, 0); sh.lineTo(-w / 2 - 0.35, 0);
  const rg = new THREE.ExtrudeGeometry(sh, { depth: d + 0.6, bevelEnabled: false }); rg.translate(0, 0, -(d + 0.6) / 2);
  const roof = mesh(rg, toon(roofColor, { map: _roofTex }), 0.03); roof.position.y = h; gr.add(roof);
  const ch = mesh(new THREE.BoxGeometry(0.4, 1, 0.4), toon(0x8b6a5a), 0.02); ch.position.set(w * 0.25, h + rh * 0.7, 0); gr.add(ch);
  gr.position.set(x, 0, z); gr.rotation.y = rot; gr.userData.label = 'nhà'; scene.add(gr); return gr;
}

export function tree(S, x, z, s = 1) {
  const { THREE, scene, toon, mesh } = S;
  const g = new THREE.Group();
  const tr = mesh(new THREE.CylinderGeometry(0.15 * s, 0.2 * s, 1 * s, 8), toon(0x6d4a30), 0.02); tr.position.y = 0.5 * s; g.add(tr);
  [[1.6, 2.0, 1.4], [1.25, 1.7, 2.3], [0.85, 1.3, 3.1]].forEach(([r, hh, y]) => {
    const c = mesh(new THREE.ConeGeometry(r * s, hh * s, 9), toon(0x3f8f4a), 0.025); c.position.y = y * s; g.add(c); });
  g.position.set(x, 0, z); g.userData.label = 'cây'; scene.add(g); return g;
}

// làng mặc định của u8 (nhà + cây phía sau, z âm)
export function village(S) {
  [[-6.5, -14, 4.2, 3.6, 3.0, 0.35], [4.5, -17, 4.5, 3.8, 3.2, -0.15], [-1.2, -21, 4.0, 3.4, 2.8, 0.05, 0xd8743a], [10.5, -15, 4.0, 3.4, 3.0, -0.5, 0xd8743a],
   [-12, -20, 4.4, 3.6, 3.0, 0.6], [-3.5, -30, 4.0, 3.4, 2.8, 0.2], [8, -28, 4.0, 3.4, 2.8, -0.2, 0xd8743a]].forEach(a => house(S, ...a));
  [[-9, -24, 1.3], [-2, -26, 1.1], [3, -25, 1.4], [13, -22, 1.2], [-15, -27, 1.5], [6, -34, 1.6], [-8, -35, 1.5], [0, -38, 1.7], [15, -30, 1.4]]
    .forEach(a => tree(S, ...a));
}

// tảng đá có bậc; trả về { group, top } (top = cao độ mặt đá để đặt nhân vật)
export function rock(S, { x = 0.3, z = -9.5, sx = 3.0, sy = 1.05, sz = 2.2, steps = true } = {}) {
  const { THREE, scene, toon, mesh } = S;
  const geo = new THREE.IcosahedronGeometry(1, 2), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i);
    v.multiplyScalar(1 + (Math.sin(v.x * 5.1) * Math.cos(v.z * 4.3) + Math.sin(v.y * 6.7)) * 0.06); if (v.y < 0) v.y *= 0.2; p.setXYZ(i, v.x, v.y, v.z); }
  geo.computeVertexNormals();
  const g = mesh(geo, toon(0xdcc59b, { flatShading: true }), 0.03); g.scale.set(sx, sy, sz); g.position.set(x, 0, z); g.userData.label = 'đá'; scene.add(g); S.walkable(g);
  if (steps) [[-2.6, 0.35, 0.3, 1.5, 0.7, 1.4], [-3.4, 0.2, 1.0, 1.4, 0.4, 1.2]].forEach(([bx, y, dz, w, h, d]) => {
    const b = mesh(new THREE.BoxGeometry(w, h, d), toon(0xe2d6bf), 0.025); b.position.set(bx + x - 0.3, y, z + dz); scene.add(b); S.walkable(b); });
  return { group: g, top: 0.97 * sy };
}

// cổng gỗ có biển chữ (chữ trên hình = tiếng Anh Mỹ) + dây đèn lồng
export function gate(S, { text = 'PROVE IT', x = 0.2, z = -6.2, lanterns = true } = {}) {
  const { THREE, scene, canvasTex, toon, mesh, rnd } = S;
  const woodTex = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#6e4227'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(40,20,10,.35)'; g.lineWidth = 2;
    for (let i = 0; i < 30; i++) { const y = rnd() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w / 3, y + 6, w / 2, y - 6, w, y + 3); g.stroke(); }
  });
  const wood = toon(0xffffff, { map: woodTex });
  const gr = new THREE.Group(); scene.add(gr); gr.position.set(x, 0, z); gr.userData.label = 'cổng';
  [-3.0, 3.0].forEach(px => { const p = mesh(new THREE.BoxGeometry(0.55, 7.6, 0.55), wood, 0.03); p.position.set(px, 3.8, 0); gr.add(p);
    const br = mesh(new THREE.BoxGeometry(0.3, 1.9, 0.3), wood, 0.02); br.position.set(px - Math.sign(px) * 0.6, 6.4, 0); br.rotation.z = Math.sign(px) * 0.75; gr.add(br); });
  const beam = mesh(new THREE.BoxGeometry(8.2, 0.45, 0.7), wood, 0.03); beam.position.y = 7.55; gr.add(beam);
  const signTex = canvasTex(1024, 200, (g, w, h) => {
    g.fillStyle = '#7a4a2b'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(40,20,10,.3)'; g.lineWidth = 3;
    for (let i = 0; i < 14; i++) { const y = rnd() * h; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + rnd() * 8 - 4); g.stroke(); }
    g.font = '900 128px "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = 'rgba(40,20,10,.5)'; g.fillText(text, w / 2 + 4, h / 2 + 8);
    g.fillStyle = '#f0d9a4'; g.fillText(text, w / 2, h / 2 + 4);
  });
  const sign = mesh(new THREE.BoxGeometry(5.2, 1.1, 0.25), [wood, wood, wood, wood, toon(0xffffff, { map: signTex }), wood], 0.03);
  sign.position.set(0, 6.75, 0.3); gr.add(sign); S.markImportant(sign, 'biển ' + text);
  if (lanterns) {
    const rope = new THREE.CatmullRomCurve3([new THREE.Vector3(-2.8, 6.2, -6.1), new THREE.Vector3(-6, 4.9, -5.2), new THREE.Vector3(-10, 5.6, -4.5)]
      .map(v => v.add(new THREE.Vector3(x - 0.2, 0, z + 6.2))));
    scene.add(S.noCollide(new THREE.Mesh(new THREE.TubeGeometry(rope, 40, 0.025, 5), new THREE.MeshBasicMaterial({ color: 0x2a1c18 }))));
    [0.35, 0.75].forEach(u => { const l = mesh(new THREE.SphereGeometry(0.22, 16, 12), toon(0xd8413a, { emissive: 0x4a0d08 }), 0.015);
      l.scale.y = 1.25; l.position.copy(rope.getPoint(u)).add(new THREE.Vector3(0, -0.3, 0)); scene.add(S.noCollide(l)); });
  }
  return gr;
}

// quả cầu sáng + tia lấp lánh (năng lực). update(t, pos, power 0–1)
export function glowOrb(S, { n = 26, color = [140, 200, 255] } = {}) {
  const { THREE, scene, canvasTex, rnd } = S;
  const [r, g, b] = color;
  const tex = canvasTex(256, 256, (c, w) => { const rg = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(0.2, 'rgba(225,245,255,.95)'); rg.addColorStop(0.5, `rgba(${r},${g},${b},.35)`); rg.addColorStop(1, `rgba(${r},${g},${b},0)`);
    c.fillStyle = rg; c.fillRect(0, 0, w, w); });
  const mk = () => new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  const orb = mk(); scene.add(orb);
  const sparks = Array.from({ length: n }, () => { const s = mk(); s.userData = { a: rnd() * 6.28, r: 0.3 + rnd() * 0.9, sp: 0.4 + rnd() * 0.8, ph: rnd() }; scene.add(s); return s; });
  return { orb, sparks, set visible(v) { orb.visible = v; sparks.forEach(s => s.visible = v); },
    update(t, pos, size, sparkW = 1) {
      orb.position.copy(pos); const os = size * (1 + Math.sin(t * 9) * 0.08); orb.scale.set(os, os, 1);
      sparks.forEach(s => { const d = s.userData, life = (t * d.sp + d.ph) % 1, rr = d.r * (0.4 + life), a = d.a + t * 1.2;
        s.position.set(pos.x + Math.cos(a) * rr, pos.y - 0.2 + life * 1.8, pos.z + Math.sin(a) * rr * 0.5);
        const sc = 0.12 * (1 - life) * sparkW; s.scale.set(sc, sc, 1); });
    } };
}

// ---------- đạo cụ nhỏ (làm bối cảnh dày, có chiều sâu) ----------
// Mọi hàm: (S, x, z, rot = 0, s = 1) → Group đã thêm vào scene. Bộ kiểm duyệt coi chúng là vật cản (nhân vật không được xuyên).
const put = (S, g, x, z, rot, s, label) => { g.userData.label ??= label; g.position.set(x, 0, z); g.rotation.y = rot; g.scale.setScalar(s); S.scene.add(g); return g; };
export function crate(S, x, z, rot = 0, s = 1) {
  const { THREE, toon, mesh } = S, g = new THREE.Group();
  const b = mesh(new THREE.BoxGeometry(0.6, 0.6, 0.6), toon(0xb4834f), 0.02); b.position.y = 0.3; g.add(b);
  [[0, 0.3, 0.305, 0.62, 0.08, 0.02], [0, 0.3, -0.305, 0.62, 0.08, 0.02], [0.305, 0.3, 0, 0.02, 0.08, 0.62], [-0.305, 0.3, 0, 0.02, 0.08, 0.62]].forEach(([px, py, pz, w, h, d]) => {
    const st = mesh(new THREE.BoxGeometry(w, h, d), toon(0x7d5532), 0); st.position.set(px, py, pz); g.add(st); });
  g.userData.label = 'thùng gỗ'; return put(S, g, x, z, rot, s);
}
export function barrel(S, x, z, rot = 0, s = 1) {
  const { THREE, toon, mesh } = S, g = new THREE.Group();
  const pts = [[0, 0], [0.24, 0], [0.29, 0.2], [0.3, 0.38], [0.29, 0.56], [0.24, 0.76], [0, 0.76]].map(([a, b]) => new THREE.Vector2(a, b));
  const b = mesh(new THREE.LatheGeometry(pts, 20), toon(0x9a6a3e), 0.02); g.add(b);
  [0.14, 0.62].forEach(y => { const r = mesh(new THREE.TorusGeometry(y < 0.3 ? 0.27 : 0.27, 0.018, 6, 24), toon(0x4a4a50), 0); r.rotation.x = Math.PI / 2; r.position.y = y; g.add(r); });
  g.userData.label = 'thùng tròn'; return put(S, g, x, z, rot, s);
}
export function fence(S, x, z, rot = 0, len = 3, s = 1) {
  const { THREE, toon, mesh } = S, g = new THREE.Group(), n = Math.max(2, Math.round(len / 0.5));
  for (let i = 0; i <= n; i++) { const p = mesh(new THREE.BoxGeometry(0.09, 0.8, 0.09), toon(0xd9c3a0), 0.015); p.position.set(-len / 2 + i * len / n, 0.4, 0); g.add(p); }
  [0.28, 0.6].forEach(y => { const r = mesh(new THREE.BoxGeometry(len, 0.07, 0.05), toon(0xc9b08a), 0.015); r.position.y = y; g.add(r); });
  g.userData.label = 'hàng rào'; return put(S, g, x, z, rot, s);
}
export function bush(S, x, z, rot = 0, s = 1, color = 0x4f9a4a) {
  const { THREE, toon, mesh } = S, g = new THREE.Group();
  [[0, 0.32, 0, 0.42], [0.32, 0.26, 0.05, 0.32], [-0.3, 0.24, -0.04, 0.3], [0.05, 0.5, -0.1, 0.3]].forEach(([px, py, pz, r]) => {
    const b = mesh(new THREE.IcosahedronGeometry(r, 1), toon(color, { flatShading: true }), 0.02); b.position.set(px, py, pz); g.add(b); });
  g.userData.label = 'bụi cây'; return put(S, g, x, z, rot, s);
}
export function lampPost(S, x, z, rot = 0, s = 1) {
  const { THREE, toon, mesh } = S, g = new THREE.Group();
  const p = mesh(new THREE.CylinderGeometry(0.05, 0.07, 2.6, 10), toon(0x3a3640), 0.015); p.position.y = 1.3; g.add(p);
  const arm = mesh(new THREE.BoxGeometry(0.5, 0.05, 0.05), toon(0x3a3640), 0.01); arm.position.set(0.22, 2.55, 0); g.add(arm);
  const l = mesh(new THREE.CylinderGeometry(0.1, 0.16, 0.28, 8), toon(0xffd98a, { emissive: 0x6a4a10 }), 0.015); l.position.set(0.44, 2.4, 0); g.add(l);
  g.userData.label = 'cột đèn'; return put(S, g, x, z, rot, s);
}
export function bench(S, x, z, rot = 0, s = 1) {
  const { THREE, toon, mesh } = S, g = new THREE.Group();
  const seat = mesh(new THREE.BoxGeometry(1.4, 0.08, 0.42), toon(0xa8743f), 0.015); seat.position.y = 0.45; g.add(seat);
  const back = mesh(new THREE.BoxGeometry(1.4, 0.32, 0.06), toon(0xa8743f), 0.015); back.position.set(0, 0.75, -0.2); g.add(back);
  [-0.6, 0.6].forEach(px => { const l = mesh(new THREE.BoxGeometry(0.08, 0.45, 0.4), toon(0x4a3a30), 0.01); l.position.set(px, 0.225, 0); g.add(l); });
  g.userData.label = 'ghế băng'; return put(S, g, x, z, rot, s);
}
export function flowers(S, x, z, rot = 0, s = 1) {
  const { THREE, toon, mesh, rnd } = S, g = new THREE.Group(), cols = [0xe8566b, 0xf2c53d, 0xffffff, 0xb07ad6];
  for (let i = 0; i < 9; i++) { const f = mesh(new THREE.IcosahedronGeometry(0.07, 0), toon(cols[i % 4]), 0.008);
    f.position.set((rnd() - 0.5) * 0.7, 0.12 + rnd() * 0.1, (rnd() - 0.5) * 0.5); g.add(f); }
  const leaf = mesh(new THREE.SphereGeometry(0.36, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), toon(0x5aa04e), 0.012); leaf.scale.y = 0.35; g.add(leaf);
  g.userData.label = 'bồn hoa'; return put(S, g, x, z, rot, s);
}
export function stall(S, x, z, rot = 0, s = 1, awning = 0xd8413a) {
  const { THREE, toon, mesh } = S, g = new THREE.Group();
  const t = mesh(new THREE.BoxGeometry(1.8, 0.9, 0.8), toon(0xb4834f), 0.02); t.position.y = 0.45; g.add(t);
  [[-0.85, -0.35], [0.85, -0.35], [-0.85, 0.35], [0.85, 0.35]].forEach(([px, pz]) => { const p = mesh(new THREE.BoxGeometry(0.07, 2.1, 0.07), toon(0x6e4227), 0.01); p.position.set(px, 1.05, pz); g.add(p); });
  const a = mesh(new THREE.BoxGeometry(2.0, 0.08, 1.1), toon(awning), 0.02); a.position.set(0, 2.1, 0.08); a.rotation.x = 0.18; g.add(a);
  [-0.5, 0, 0.5].forEach((px, i) => { const f = mesh(new THREE.SphereGeometry(0.13, 12, 8), toon([0xe8a33d, 0x8ac04a, 0xd8413a][i]), 0.012); f.position.set(px, 0.98, 0.1); g.add(f); });
  g.userData.label = 'sạp hàng'; return put(S, g, x, z, rot, s);
}
const KINDS = { crate, barrel, bush, flowers, lampPost, bench, stall };
// rải đạo cụ ngẫu nhiên (cố định theo S.rnd) trong vùng area = [x0, x1, z0, z1], tránh các vùng avoid = [[x, z, r], ...]
// (chỗ nhân vật đứng/đi và đường máy quay) → không bao giờ đặt đồ đè lên nhân vật.
export function scatter(S, { area = [-6, 6, -9, -2], n = 12, kinds = ['crate', 'barrel', 'bush', 'flowers', 'lampPost'], avoid = [], gap = 1.0 } = {}) {
  const placed = [];
  for (let k = 0, tries = 0; k < n && tries < n * 40; tries++) {
    const x = area[0] + S.rnd() * (area[1] - area[0]), z = area[2] + S.rnd() * (area[3] - area[2]);
    if (avoid.some(([ax, az, r]) => Math.hypot(x - ax, z - az) < r)) continue;
    if (placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < gap)) continue;
    const kind = kinds[Math.floor(S.rnd() * kinds.length)];
    KINDS[kind](S, x, z, S.rnd() * 6.28, 0.85 + S.rnd() * 0.3); placed.push([x, z, kind]); k++;
  }
  return placed;
}

// chi tiết mặt đất (phẳng, không cản đường): mảng cỏ, đá lát, vũng nước, vệt bánh xe — làm nền đất bớt trơn như u7
export function groundDetail(S, { area = [-5, 5, -6, 4], n = 26, avoid = [], kinds = ['grass', 'stone', 'puddle', 'grass', 'stone'] } = {}) {
  const { THREE, scene, toon, rnd } = S, out = [];
  const mk = {
    grass: () => { const g = new THREE.Group();
      for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.16 + rnd() * 0.12, 4), toon(0x5a9a46));
        b.position.set((rnd() - 0.5) * 0.35, 0.08, (rnd() - 0.5) * 0.25); b.rotation.z = (rnd() - 0.5) * 0.6; g.add(b); }
      const d = new THREE.Mesh(new THREE.CircleGeometry(0.3, 14), toon(0x7fae5a)); d.rotation.x = -Math.PI / 2; d.position.y = 0.006; g.add(d); g.userData.label = 'cỏ'; return g; },
    stone: () => { const g = new THREE.Group();
      for (let i = 0; i < 4; i++) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.14 + rnd() * 0.08, 0.16 + rnd() * 0.08, 0.025, 7), toon([0xc9bca8, 0xb8a991, 0xd6ccb8][i % 3]));
        st.position.set((rnd() - 0.5) * 0.7, 0.012 + i * 0.006, (rnd() - 0.5) * 0.5); /* mỗi viên một độ cao → không chớp hình chỗ chồng */ st.rotation.y = rnd() * 3; g.add(st); }
      g.userData.label = 'đá lát'; return g; },
    puddle: () => { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.CircleGeometry(0.45 + rnd() * 0.3, 20), toon(0x8fb5d6, { emissive: 0x1a2a3a }));
      m.rotation.x = -Math.PI / 2; m.scale.set(1, 0.55 + rnd() * 0.3, 1); m.position.y = 0.007; g.add(m); g.userData.label = 'vũng nước'; return g; },   // bọc group: xoay y không làm nghiêng mặt nước
  };
  for (let k = 0, tries = 0; k < n && tries < n * 30; tries++) {
    const x = area[0] + rnd() * (area[1] - area[0]), z = area[2] + rnd() * (area[3] - area[2]);
    if (avoid.some(([ax, az, r]) => Math.hypot(x - ax, z - az) < r * 0.7)) continue;
    if (out.some(o => Math.hypot(x - o.position.x, z - o.position.z) < 1.0)) continue;   // không chồng chi tiết lên nhau
    const kind = kinds[Math.floor(rnd() * kinds.length)], o = mk[kind]();
    o.position.x = x; o.position.z = z; o.rotation.y = rnd() * 6.28; S.noCollide(o); scene.add(o); out.push(o); k++;
  }
  return out;
}

// ---------- ẢNH CODEX hỗ trợ bối cảnh (tools/codex-anh.sh) ----------
// Đường dẫn ảnh tính từ /Users/user, vd. '/youtube-studio/channels/If do/nhan-vat/kai/bo-canh/lang-hoang-hon.png'. Gọi bằng await trong setup (setup có thể async).
const _texCache = {};
export async function paintTex(S, url, repeat) {
  const { THREE } = S;
  if (!_texCache[url]) _texCache[url] = await new THREE.TextureLoader().loadAsync(encodeURI(url));
  const t = _texCache[url].clone(); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  t.needsUpdate = true; return t;
}
// Phông nền xa vẽ sẵn: vòng trụ quanh cảnh (không ánh sáng, không sương, không va chạm, không viền mực).
// arc: góc phủ (rad, 2π = kín vòng cho shot xoay 360); copies: số lần lặp ảnh quanh vòng (lặp gương → không thấy đường nối)
// horizon: tỉ lệ cao của đường chân trời trong ảnh (0 = đáy); eyeY: đặt chân trời ở độ cao này (≈ tầm mắt máy quay)
export async function backdrop(S, url, { radius = 55, arc = Math.PI * 2, copies = 3, horizon = 0.4, eyeY = 1.6, rot = 0, tint = 0xffffff, fadeTop = 0 } = {}) {
  const { THREE, scene } = S;
  let tex = await paintTex(S, url);
  if (fadeTop > 0) {   // hoà mép trên vào màu trời (lấy trung bình 2% hàng trên cùng) → không lộ vạch giữa phông và nền; đặt luôn scene.background
    const img = tex.image, c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, Math.max(2, Math.round(c.height * 0.02))).data; let r = 0, gg = 0, b = 0, n = d.length / 4;
    for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; } r = Math.round(r / n); gg = Math.round(gg / n); b = Math.round(b / n);
    const gr = g.createLinearGradient(0, 0, 0, c.height * fadeTop); gr.addColorStop(0, `rgba(${r},${gg},${b},1)`); gr.addColorStop(1, `rgba(${r},${gg},${b},0)`); g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height * fadeTop);
    tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; scene.background = new THREE.Color(`rgb(${r},${gg},${b})`);
  }
  tex.wrapS = THREE.MirroredRepeatWrapping; tex.repeat.set(copies, 1);
  const aspect = tex.image.width / tex.image.height, h = radius * arc / copies / aspect;
  const geo = new THREE.CylinderGeometry(radius, radius, h, 96, 1, true, Math.PI - arc / 2 + rot, arc);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false, color: tint, depthWrite: true }));
  m.position.y = eyeY - h * (horizon - 0.5);
  m.material.side = THREE.DoubleSide;   // (BackSide bị outline.js ẩn như vỏ viền cũ)
  geo.scale(-1, 1, 1);                  // lật để ảnh không bị ngược khi nhìn từ trong
  m.userData.noCollide = true; m.userData.backdrop = true;   // lớp ID riêng (2): kiểm duyệt tính là bối cảnh vẽ, không phải nền trống
  m.renderOrder = -1; scene.add(m); return m;
}
