// engine/fx-combat.js — Hiệu ứng chiến đấu chuẩn u7 & Dragon Ball / One-Punch Man:
//  1) impactFrame2Tone(): khung va chạm 2 tông Đen–Kem (2–3 frame = 0.08s) có tia nổ hướng tâm
//  2) speedLinesOverlay(): tia tốc độ anime quanh mép khung hình khi đấm/bay siêu tốc
//  3) skyEnergyClash(S): chuỗi va chạm năng lượng Cyan vs. Tím lao đan chéo trên bầu trời + sóng xung kích + tia sét
//  4) footDebris(S): đá vỡ & bụi văng tung toé dưới chân khi dậm đất / đáp đất

import { glowTex, markFx } from './fx.js';

const fract = n => n - Math.floor(n);
const hash = n => fract(Math.sin(n * 127.1 + 311.7) * 43758.5453);

// 1. IMPACT FRAME 2 TÔNG ĐEN–KEM (kiểu u7 #250, #339, #502)
export function impactFrame2Tone() {
  const el = document.createElement('div');
  el.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:25;opacity:0;';
  const rays = [];
  for (let i = 0; i < 42; i++) {
    const a = (i / 42) * Math.PI * 2;
    const r0 = 75 + (i % 3) * 45, r1 = 1200;
    const x0 = 960 + Math.cos(a) * r0, y0 = 540 + Math.sin(a) * r0;
    const x1 = 960 + Math.cos(a) * r1, y1 = 540 + Math.sin(a) * r1;
    const w = 3 + (i % 4) * 5;
    rays.push(`<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" stroke="currentColor" stroke-width="${w}" />`);
  }
  el.innerHTML = `<svg viewBox="0 0 1920 1080" style="width:100%;height:100%;display:block">
    <rect class="if-bg" width="1920" height="1080" fill="#12101c"/>
    <g class="if-fg" style="color:#fff4d8">
      <circle cx="960" cy="540" r="145" fill="currentColor"/>
      ${rays.join('')}
    </g>
  </svg>`;
  document.body.appendChild(el);
  const bg = el.querySelector('.if-bg'), fg = el.querySelector('.if-fg');
  return {
    el,
    set(t, times = [], dur = 0.095) {
      let hit = -1, u = 0;
      for (let i = 0; i < times.length; i++) {
        const dt = t - times[i];
        if (dt >= 0 && dt < dur) { hit = i; u = dt / dur; break; }
      }
      if (hit < 0) { el.style.opacity = '0'; return; }
      el.style.opacity = '1';
      // Đảo màu Đen-Kem ↔ Kem-Đen ở giữa cú chớp cho cảm giác anime thật!
      const invert = u > 0.48;
      bg.setAttribute('fill', invert ? '#fff4d8' : '#12101c');
      fg.style.color = invert ? '#12101c' : '#fff4d8';
      fg.setAttribute('transform', `rotate(${(hit * 37 + u * 24).toFixed(1)} 960 540)`);
    },
  };
}

// 2. TIA TỐC ĐỘ ANIME (Radial Speed-Lines quanh viền khung hình)
export function speedLinesOverlay(color = '#e8f8ff') {
  const el = document.createElement('div');
  el.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:18;opacity:0;';
  const lines = [];
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2;
    const r0 = 560 + (i % 5) * 70, r1 = 1220;
    const x0 = 960 + Math.cos(a) * r0, y0 = 540 + Math.sin(a) * r0;
    const x1 = 960 + Math.cos(a) * r1, y1 = 540 + Math.sin(a) * r1;
    const w = 1.5 + (i % 3) * 2.4;
    lines.push(`<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" stroke="${color}" stroke-width="${w}" stroke-opacity="0.72"/>`);
  }
  el.innerHTML = `<svg viewBox="0 0 1920 1080" style="width:100%;height:100%;display:block"><g class="sl-g">${lines.join('')}</g></svg>`;
  document.body.appendChild(el);
  const g = el.querySelector('.sl-g');
  return {
    el,
    set(t, intensity = 0) {
      el.style.opacity = String(Math.max(0, Math.min(1, intensity)));
      if (intensity > 0.01) {
        const step = Math.floor(t * 24); // giật 24fps kiểu anime
        g.setAttribute('transform', `rotate(${(step * 17) % 360} 960 540) scale(${1 + 0.03 * Math.sin(step * 3)})`);
      }
    },
  };
}

// 3. CHUỖI VA CHẠM NĂNG LƯỢNG TRÊN BẦU TRỜI (Cyan của Kai vs. Tím-Hồng của Boss Vexar)
// Tạo các đường quỹ đạo lao va chạm liên hoàn (Zig-zag clash trails) + vòng sóng xung kích bùng tại mỗi điểm đụng độ!
export function skyEnergyClash(S, { center = [0, 8, 0], radius = 14, count = 8 } = {}) {
  const { THREE } = S;
  const g = new THREE.Group();
  g.position.set(...center);
  S.scene.add(g);

  const mkMat = (col, op = 0.9) => new THREE.MeshBasicMaterial({
    color: col, opacity: op, transparent: true, fog: false, toneMapped: false,
    depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  });

  // Sinh các điểm va chạm phân bố trong không gian 3D trên trời
  const pts = Array.from({ length: count }, (_, i) => {
    const a = i * 2.25 + 0.4;
    const r = radius * (0.35 + 0.65 * hash(i + 11));
    const y = (hash(i + 47) - 0.35) * radius * 0.7;
    return new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r * 0.55);
  });

  const cyanMat = mkMat(0x52f2ff, 0.95);
  const violetMat = mkMat(0xd648ff, 0.95);
  const coreMat = mkMat(0xffffff, 1.0);

  // Vẽ các dải vệt năng lượng nối giữa các điểm va chạm (Cyan và Tím lao đan chéo nhau)
  const streaks = [];
  for (let i = 0; i < count; i++) {
    const pA = pts[i], pB = pts[(i + 1) % count];
    const mid1 = pA.clone().lerp(pB, 0.5).add(new THREE.Vector3((hash(i + 3) - 0.5) * 4, 2.2, (hash(i + 7) - 0.5) * 3));
    const mid2 = pA.clone().lerp(pB, 0.5).add(new THREE.Vector3((hash(i + 9) - 0.5) * -4, -1.8, (hash(i + 13) - 0.5) * -3));
    const c1 = new THREE.QuadraticBezierCurve3(pA, mid1, pB);
    const c2 = new THREE.QuadraticBezierCurve3(pA, mid2, pB);
    const m1 = markFx(new THREE.Mesh(new THREE.TubeGeometry(c1, 20, 0.16, 6, false), cyanMat.clone()));
    const m2 = markFx(new THREE.Mesh(new THREE.TubeGeometry(c2, 20, 0.16, 6, false), violetMat.clone()));
    g.add(m1, m2);
    streaks.push({ m1, m2, phase: i / count });
  }

  // Tại mỗi điểm va chạm: vòng sóng xung kích + quả cầu chớp + sprite glow
  const tex = glowTex(S);
  const bursts = pts.map((p, i) => {
    const bg = new THREE.Group(); bg.position.copy(p); g.add(bg);
    const ring = markFx(new THREE.Mesh(new THREE.TorusGeometry(1, 0.08, 8, 36), mkMat(i % 2 ? 0x70f8ff : 0xff48b0, 0.9)));
    const ring2 = markFx(new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.05, 8, 32), coreMat.clone()));
    ring.rotation.set(hash(i + 1) * 3, hash(i + 2) * 3, 0);
    ring2.rotation.set(hash(i + 5) * 3, hash(i + 6) * 3, 0);
    const sp = markFx(new THREE.Sprite(new THREE.SpriteMaterial({
      map: tex, color: i % 2 ? 0x62f4ff : 0xe050ff, transparent: true, fog: false,
      toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending,
    })));
    bg.add(ring, ring2, sp);
    return { bg, ring, ring2, sp, phase: i / count };
  });

  return {
    g,
    set(t, active = 1, speed = 2.4) {
      g.visible = active > 0.01;
      if (!g.visible) return;
      streaks.forEach(({ m1, m2, phase }) => {
        const age = fract(t * speed - phase);
        const vis = age < 0.42 ? Math.sin((age / 0.42) * Math.PI) : 0;
        m1.material.opacity = vis * active * 0.95;
        m2.material.opacity = vis * active * 0.95;
        m1.visible = vis > 0.02; m2.visible = vis > 0.02;
      });
      bursts.forEach(({ bg, ring, ring2, sp, phase }) => {
        const age = fract(t * speed - phase);
        const life = age < 0.55 ? age / 0.55 : -1;
        bg.visible = life >= 0;
        if (life < 0) return;
        const sc = 0.5 + life * 4.8;
        ring.scale.setScalar(sc);
        ring2.scale.setScalar(sc * 0.65);
        ring.material.opacity = (1 - life) * active * 0.92;
        ring2.material.opacity = (1 - life) * active;
        sp.scale.setScalar((1 - life * 0.6) * 6.5);
        sp.material.opacity = (1 - life) * active;
      });
    },
  };
}

// 4. ĐÁ VỠ & BỤI ĐẤT VĂNG DƯỚI CHÂN (kiểu u7 dậm chân vỡ đất #364, #519)
export function footDebris(S, { count = 18, color = 0x5c5868 } = {}) {
  const { THREE } = S;
  const g = new THREE.Group();
  S.scene.add(g);
  const mat = S.toon(color);
  const items = Array.from({ length: count }, (_, i) => {
    const m = S.mesh(new THREE.DodecahedronGeometry(0.06 + hash(i + 2) * 0.09, 0), mat, 0.012);
    m.userData.noCollide = true;
    g.add(m);
    const a = (i / count) * Math.PI * 2 + hash(i) * 0.4;
    const spd = 1.6 + hash(i + 9) * 3.2;
    const vy = 2.2 + hash(i + 15) * 2.8;
    return { m, vx: Math.cos(a) * spd, vz: Math.sin(a) * spd, vy, rx: hash(i + 21) * 9, ry: hash(i + 33) * 9 };
  });
  return {
    g,
    set(pos, t, t0, dur = 0.75) {
      const dt = t - t0;
      g.visible = dt >= 0 && dt < dur;
      if (!g.visible) return;
      g.position.copy(pos);
      const u = dt / dur;
      items.forEach(it => {
        const y = Math.max(0.04, it.vy * dt - 4.9 * dt * dt);
        it.m.position.set(it.vx * dt, y, it.vz * dt);
        it.m.rotation.set(it.rx * dt, it.ry * dt, 0);
        it.m.scale.setScalar(1 - u * 0.65);
      });
    },
  };
}

// 5. VỆT ĐUÔI NĂNG LƯỢNG BÁM SÁT NHÂN VẬT THẬT (Seek-safe 100%, lấy mẫu trực tiếp từ hàm quỹ đạo posAt(t))
// Dùng khi 2 nhân vật (Kai & Boss) bay lao va chạm liên hoàn trên bầu trời!
export function fighterTrail(S, { color = 0x52f2ff, coreColor = 0xffffff, width = 0.55, steps = 16, dt = 0.022 } = {}) {
  const { THREE } = S;
  const g = new THREE.Group();
  S.scene.add(g);
  const mkRibbon = (col, op) => {
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array((steps + 1) * 2 * 3);
    const idx = [];
    for (let i = 0; i < steps; i++) {
      const a = i * 2;
      idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setIndex(idx);
    const mat = new THREE.MeshBasicMaterial({
      color: col, opacity: op, transparent: true, fog: false, toneMapped: false,
      depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    });
    const m = markFx(new THREE.Mesh(geo, mat));
    m.frustumCulled = false;
    g.add(m);
    return { geo, pos };
  };
  const outer = mkRibbon(color, 0.85);
  const core = mkRibbon(coreColor, 0.95);
  // Quả cầu sáng bọc quanh thân người khi lao tốc độ cao
  const headGlow = markFx(new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTex(S), color, opacity: 0.9, transparent: true, fog: false,
    toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending,
  })));
  headGlow.scale.setScalar(width * 5.2);
  g.add(headGlow);

  return {
    g,
    set(t, posAt, active = 1) {
      g.visible = active > 0.01;
      if (!g.visible) return;
      const pts = [];
      for (let i = 0; i <= steps; i++) pts.push(posAt(t - i * dt));
      headGlow.position.copy(pts[0]);
      headGlow.material.opacity = 0.85 * active;
      const fill = (rb, wScale) => {
        const arr = rb.pos;
        for (let i = 0; i <= steps; i++) {
          const p = pts[i];
          const pNext = pts[Math.min(steps, i + 1)];
          const dir = p.clone().sub(pNext);
          if (dir.lengthSq() < 1e-6) dir.set(1, 0, 0);
          else dir.normalize();
          // Vuông góc với hướng bay và mặt camera
          const side = new THREE.Vector3(-dir.y, dir.x, 0.25).normalize();
          const w = width * wScale * (1 - i / steps) * (i === 0 ? 0.85 : 1);
          const k = i * 6;
          arr[k] = p.x + side.x * w; arr[k + 1] = p.y + side.y * w; arr[k + 2] = p.z + side.z * w;
          arr[k + 3] = p.x - side.x * w; arr[k + 4] = p.y - side.y * w; arr[k + 5] = p.z - side.z * w;
        }
        rb.geo.attributes.position.needsUpdate = true;
      };
      fill(outer, 1.0);
      fill(core, 0.42);
    },
  };
}

// 6. VÒNG SÓNG XUNG KÍCH NỔ NGAY TẠI ĐIỂM 2 NGƯỜI VA CHẠM NHAU
export function clashBurstPool(S, { count = 5 } = {}) {
  const { THREE } = S;
  const g = new THREE.Group();
  S.scene.add(g);
  const tex = glowTex(S);
  const items = Array.from({ length: count }, (_, i) => {
    const bg = new THREE.Group(); g.add(bg);
    const ring1 = markFx(new THREE.Mesh(
      new THREE.TorusGeometry(1, 0.09, 8, 40),
      new THREE.MeshBasicMaterial({ color: i % 2 ? 0x62f4ff : 0xff46b8, transparent: true, fog: false, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending })
    ));
    const ring2 = markFx(new THREE.Mesh(
      new THREE.TorusGeometry(0.75, 0.05, 8, 36),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, fog: false, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending })
    ));
    ring1.rotation.set(0.35, i * 0.6, 0);
    ring2.rotation.set(-0.4, i * 0.8, 0.4);
    const sp = markFx(new THREE.Sprite(new THREE.SpriteMaterial({
      map: tex, color: 0xfff0ff, transparent: true, fog: false, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending,
    })));
    bg.add(ring1, ring2, sp);
    bg.visible = false;
    return { bg, ring1, ring2, sp };
  });
  return {
    g,
    // events: mảng { t: thời_điểm, pos: Vector3 }
    set(t, events = [], dur = 0.55) {
      items.forEach((it, i) => {
        const ev = events[i];
        if (!ev) { it.bg.visible = false; return; }
        const dt = t - ev.t;
        if (dt < 0 || dt > dur) { it.bg.visible = false; return; }
        const u = dt / dur;
        it.bg.visible = true;
        it.bg.position.copy(ev.pos);
        const sc = 0.4 + Math.pow(u, 0.6) * 5.8;
        it.ring1.scale.setScalar(sc);
        it.ring2.scale.setScalar(sc * 0.68);
        it.ring1.material.opacity = (1 - u) * 0.95;
        it.ring2.material.opacity = (1 - u);
        it.sp.scale.setScalar((1 - u * 0.65) * 7.5);
        it.sp.material.opacity = (1 - u);
      });
    },
  };
}
