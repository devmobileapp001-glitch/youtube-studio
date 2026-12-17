// engine/sets/cung-dien-boss.js — Đại Sảnh Cung Điện Hắc Diện Thạch chuẩn điện ảnh (bám sát ref-boss-palace-cinematic.jpg):
// Cửa sổ vòm Gothic khổng lồ nhìn ra tinh vân & hành tinh, volumetric god-rays tím-hồng, 8 cột đá có lư hương lửa tím,
// 6 biểu ngữ rách, 2 rãnh cổ ngữ tím chạy dọc sàn đá tối, sương khói là là mặt sàn và Ngai Đen gai nhọn uy nghi!

import { glowTex, markFx } from '../fx.js';

export function buildBossPalace(S) {
  const { THREE, toon, mesh } = S;
  const g = new THREE.Group();
  S.scene.add(g);

  const obsidian = toon(0x110d1b);
  const stoneDark = toon(0x191426);
  const trim = toon(0x3b2a52);
  const goldTrim = toon(0x8a6d3b);

  // 1. Sàn đá tối có gạch lát & 2 đường rãnh cổ ngữ tím phát sáng song song dẫn lên Ngai
  const floorTex = S.canvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#0e0b18'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(85, 52, 130, 0.25)'; ctx.lineWidth = 2;
    for (let i = 0; i <= 8; i++) {
      ctx.beginPath(); ctx.moveTo(i * 64, 0); ctx.lineTo(i * 64, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i * 64); ctx.lineTo(w, i * 64); ctx.stroke();
    }
  }, [6, 8]);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(52, 64), toon(0xffffff, { map: floorTex }));
  floor.rotation.x = -Math.PI / 2;
  floor.userData.ground = true;
  g.add(floor);

  const runeTex = S.canvasTex(128, 512, (ctx, w, h) => {
    ctx.fillStyle = '#240b3a'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#c860ff'; ctx.lineWidth = 4;
    ctx.strokeRect(10, 4, w - 20, h - 8);
    ctx.strokeStyle = '#f0a8ff'; ctx.lineWidth = 2;
    for (let y = 24; y < h; y += 48) {
      ctx.beginPath(); ctx.moveTo(26, y); ctx.lineTo(w / 2, y - 16); ctx.lineTo(w - 26, y); ctx.lineTo(w / 2, y + 16); ctx.closePath(); ctx.stroke();
    }
  }, [1, 5]);
  const runeMat = new THREE.MeshBasicMaterial({ map: runeTex, transparent: true, opacity: 0.78, fog: false });
  [-2.1, 2.1].forEach(rx => {
    const strip = markFx(new THREE.Mesh(new THREE.PlaneGeometry(0.65, 24), runeMat));
    strip.rotation.x = -Math.PI / 2; strip.position.set(rx, 0.025, 6);
    g.add(strip);
  });

  // 2. Bậc thang rộng 6 cấp dẫn lên bệ Ngai (y = 1.6, z = -7.6) có lan can cong 2 bên
  for (let i = 0; i < 6; i++) {
    const st = mesh(new THREE.BoxGeometry(11.6 - i * 0.72, 0.27, 8.2 - i * 0.65), stoneDark, 0.015);
    st.position.set(0, 0.135 + i * 0.27, -6.2 - i * 0.35);
    st.userData.noCollide = true;
    g.add(st);
  }
  [-5.2, 5.2].forEach(sx => {
    const rail = mesh(new THREE.BoxGeometry(0.45, 1.35, 5.5), trim, 0.015);
    rail.position.set(sx, 1.35, -6.8); rail.userData.noCollide = true; g.add(rail);
  });

  // 3. NGAI ĐEN VƯƠNG MIỆN GAI NHỌN (Sculpted Gothic Obsidian Throne)
  const throne = new THREE.Group();
  throne.position.set(0, 1.6, -7.6);
  g.add(throne);
  const seat = mesh(new THREE.BoxGeometry(2.8, 0.96, 1.9), obsidian, 0.018);
  seat.position.set(0, 0.48, 0); throne.add(seat);
  const back = mesh(new THREE.BoxGeometry(3.2, 5.4, 0.5), obsidian, 0.018);
  back.position.set(0, 2.9, -0.82); throne.add(back);
  // 7 gai vương miện cao vút & viền giáp vàng phía sau lưng ngai
  [-1.7, -1.2, -0.65, 0, 0.65, 1.2, 1.7].forEach((x, idx) => {
    const h = idx === 3 ? 2.9 : (idx === 2 || idx === 4) ? 2.2 : (idx === 1 || idx === 5) ? 1.7 : 1.35;
    const sp = mesh(new THREE.ConeGeometry(0.24, h, 4), idx % 2 ? obsidian : trim, 0.014);
    sp.position.set(x, 5.5 + h * 0.42, -0.82);
    sp.rotation.z = -x * 0.08;
    throne.add(sp);
  });
  [-1, 1].forEach(s => {
    const arm = mesh(new THREE.BoxGeometry(0.52, 1.55, 2.2), trim, 0.015);
    arm.position.set(s * 1.42, 0.96, 0.12); throne.add(arm);
    const claw = mesh(new THREE.ConeGeometry(0.18, 0.65, 4), goldTrim, 0.012);
    claw.position.set(s * 1.42, 1.82, 0.95); claw.rotation.x = 0.45; throne.add(claw);
  });
  throne.traverse(o => { o.userData.noCollide = true; });

  // 4. CỬA SỔ VÒM GOTHIC KHỔNG LỒ PHÍA SAU NGAI (Tinh vân tím + Hành tinh xa + Khung vòm hoa hồng)
  const winBack = new THREE.Group();
  winBack.position.set(0, 7.6, -13.5);
  g.add(winBack);
  const cosmicTex = S.canvasTex(512, 512, (ctx, w, h) => {
    const gr = ctx.createRadialGradient(w * 0.5, h * 0.48, 20, w * 0.5, h * 0.5, w * 0.55);
    gr.addColorStop(0, '#e89eff'); gr.addColorStop(0.28, '#8d36d8'); gr.addColorStop(0.62, '#2a124a'); gr.addColorStop(1, '#080412');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h);
    // Hành tinh xa lơ lửng sau khung cửa sổ
    ctx.fillStyle = '#4c3468'; ctx.beginPath(); ctx.arc(w * 0.68, h * 0.44, 52, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#140a24'; ctx.beginPath(); ctx.arc(w * 0.72, h * 0.46, 50, 0, Math.PI * 2); ctx.fill();
    // Khung vòm & hoa hồng Gothic
    ctx.strokeStyle = '#120c1c'; ctx.lineWidth = 14;
    ctx.strokeRect(18, 18, w - 36, h - 36);
    ctx.beginPath(); ctx.arc(w * 0.5, h * 0.28, 92, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      ctx.beginPath(); ctx.moveTo(w * 0.5, h * 0.28); ctx.lineTo(w * 0.5 + Math.cos(a) * 92, h * 0.28 + Math.sin(a) * 92); ctx.stroke();
    }
    for (let x = 110; x <= 402; x += 97) {
      ctx.beginPath(); ctx.moveTo(x, h * 0.36); ctx.lineTo(x, h); ctx.stroke();
    }
  });
  const windowGlass = markFx(new THREE.Mesh(
    new THREE.PlaneGeometry(11.5, 14.5),
    new THREE.MeshBasicMaterial({ map: cosmicTex, fog: false })
  ));
  winBack.add(windowGlass);

  // Tường đá tối bao quanh cửa sổ vòm
  [-11, 11].forEach(wx => {
    const wall = mesh(new THREE.BoxGeometry(10.5, 22, 1.2), obsidian, 0.02);
    wall.position.set(wx, 11, -13.2); wall.userData.noCollide = true; g.add(wall);
  });

  // 5. VOLUMETRIC GOD-RAYS (4 luồng sáng ngược tím-hồng chéo từ cửa sổ vòm xuống Ngai!)
  const rayMat = new THREE.MeshBasicMaterial({
    color: 0xd068ff, transparent: true, opacity: 0.14, fog: false, toneMapped: false,
    depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  });
  const rays = [-2.4, -0.8, 0.9, 2.5].map((rx, i) => {
    const r = markFx(new THREE.Mesh(new THREE.PlaneGeometry(2.4 + (i % 2) * 0.8, 18), rayMat.clone()));
    r.position.set(rx, 6.8, -9.8 + i * 0.3);
    r.rotation.set(0.32, rx * 0.06, -0.18 + i * 0.04);
    g.add(r);
    return r;
  });

  // 6. 8 CỘT ĐÁ HẮC DIỆN THẠCH + 8 LƯ HƯƠNG LỬA TÍM + 6 BIỂU NGỮ RÁCH
  const flameSprites = [];
  const texGlow = glowTex(S);
  const bannerMat = toon(0x231734, { side: THREE.DoubleSide });
  for (let i = 0; i < 4; i++) {
    const z = -9.5 + i * 5.8;
    [-8.6, 8.6].forEach(x => {
      const sgn = Math.sign(x);
      const col = mesh(new THREE.CylinderGeometry(0.88, 1.05, 18, 10), stoneDark, 0.02);
      col.position.set(x, 9, z); col.userData.noCollide = true; g.add(col);
      // Đế cột & đầu cột
      const base = mesh(new THREE.BoxGeometry(2.3, 1.2, 2.3), obsidian, 0.018);
      base.position.set(x, 0.6, z); base.userData.noCollide = true; g.add(base);
      // Lư hương lửa tím gắn vào mặt trong cột
      const bx = x - sgn * 1.15;
      const bowl = mesh(new THREE.CylinderGeometry(0.45, 0.2, 0.42, 8), trim, 0.012);
      bowl.position.set(bx, 3.3, z); bowl.userData.noCollide = true; g.add(bowl);
      const flame = markFx(new THREE.Sprite(new THREE.SpriteMaterial({
        map: texGlow, color: 0xd84cff, opacity: 0.92, transparent: true, fog: false,
        toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending,
      })));
      flame.position.set(bx, 3.85, z); flame.scale.set(2.1, 2.7, 1); g.add(flame);
      const core = markFx(new THREE.Sprite(new THREE.SpriteMaterial({
        map: texGlow, color: 0xffe0ff, opacity: 0.95, transparent: true, fog: false,
        toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending,
      })));
      core.position.set(bx, 3.72, z); core.scale.set(0.95, 1.35, 1); g.add(core);
      flameSprites.push({ flame, core, phase: i * 1.3 + sgn });
      // Biểu ngữ rách treo trên cao giữa các cột
      if (i < 3) {
        const ban = mesh(new THREE.PlaneGeometry(1.5, 4.6), bannerMat, 0);
        ban.position.set(x - sgn * 0.2, 8.6, z + 2.9);
        ban.rotation.y = -sgn * Math.PI / 2;
        ban.userData.noCollide = true; g.add(ban);
      }
    });
  }

  // 7. SƯƠNG KHÓI TÍM TRÔI LÀ LÀ TRÊN MẶT SÀN + QUẦNG SÁNG NGƯỢC PHÍA SAU NGAI
  const mists = [];
  for (let i = 0; i < 10; i++) {
    const m = markFx(new THREE.Sprite(new THREE.SpriteMaterial({
      map: texGlow, color: i % 2 ? 0x5c2c88 : 0x361a58, opacity: 0.26, transparent: true,
      fog: false, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending,
    })));
    const mx = ((i % 5) - 2) * 3.8, mz = -6.5 + Math.floor(i / 5) * 6.5;
    m.position.set(mx, 0.8 + (i % 3) * 0.35, mz);
    m.scale.set(9.5, 3.2, 1);
    g.add(m);
    mists.push({ m, x0: mx, phase: i * 0.9 });
  }

  const backGlow = markFx(new THREE.Sprite(new THREE.SpriteMaterial({
    map: texGlow, color: 0xb23cff, opacity: 0.82, transparent: true,
    fog: false, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending,
  })));
  backGlow.position.set(0, 5.4, -10.8);
  backGlow.scale.set(16, 14, 1);
  g.add(backGlow);

  return {
    g, throne, backGlow,
    seatWorldPos: new THREE.Vector3(0, 2.55, -7.35),
    set(t, pulse = 1) {
      backGlow.material.opacity = (0.65 + 0.2 * Math.sin(t * 2.6)) * pulse;
      runeMat.opacity = (0.62 + 0.22 * Math.sin(t * 3.4)) * Math.min(1.4, pulse);
      rays.forEach((r, i) => {
        r.material.opacity = (0.11 + 0.05 * Math.sin(t * 2.1 + i)) * pulse;
      });
      flameSprites.forEach(({ flame, core, phase }) => {
        const fl = 0.88 + 0.16 * Math.sin(t * 14 + phase) + 0.08 * Math.sin(t * 29 + phase);
        flame.scale.set(2.0 * fl, 2.75 * fl, 1);
        core.scale.set(0.95 * fl, 1.35 * fl, 1);
      });
      mists.forEach(({ m, x0, phase }) => {
        m.position.x = x0 + Math.sin(t * 0.45 + phase) * 1.4;
      });
    },
  };
}
