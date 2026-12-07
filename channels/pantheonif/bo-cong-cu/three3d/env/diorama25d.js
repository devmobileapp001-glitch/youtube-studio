// env/diorama25d.js — Hệ thống Bối cảnh 2.5D Siêu Chi Tiết trong Three.js (Diorama 5 tầng chiều sâu Z)
// Chi tiết hơn hẳn 3D khối đơn giản: kết hợp hình khối bo cạnh 3D + họa tiết bề mặt độ phân giải cao
// + tiểu cảnh sống động (hàng rào, giá xe đạp, máy bán nước, bảng tin, thùng rác, dây leo, lá rụng, bụi nắng, nền xa & tiền cảnh mờ)
import * as THREE from 'three';
import { makeMat, makeCanvasTex, enableShadows } from '../core/stage3d.js';
import {
  roundedBoxGeo,
  pitchedRoofGeo,
  makeBrickMat,
  makeShingleMat,
  makePlazaMat,
  makeGrassMat,
  makeWoodMat,
} from '../core/geo3d.js';
import {
  buildTree3D,
  buildBush3D,
  buildBench3D,
  buildLampPost3D,
  buildCar3D,
  buildHouse3D,
} from './sets3d.js';

/**
 * Hàng rào gạch + song sắt uốn bo tròn bao quanh khuôn viên (triệt tiêu khoảng trống nền cỏ).
 */
function buildFenceSection3D({ length = 12, x = 0, z = 0, rotY = 0 } = {}) {
  const g = new THREE.Group();
  const brick = makeBrickMat('#a15547', Math.max(1, Math.round(length / 3)), 1);
  const capMat = makeMat('#ebe4d8', { roughness: 0.58 });
  const iron = makeMat('#2b323d', { roughness: 0.42, metalness: 0.55 });

  // Bệ tường gạch thấp + gờ đá bo
  const wall = new THREE.Mesh(roundedBoxGeo(length, 0.72, 0.36, 0.06, 0.03), brick);
  wall.position.y = 0.36;
  g.add(wall);
  const cap = new THREE.Mesh(roundedBoxGeo(length + 0.14, 0.12, 0.46, 0.04, 0.02), capMat);
  cap.position.y = 0.76;
  g.add(cap);

  // Thanh ngang sắt & các song sắt đứng đầu nhọn bo
  for (const ry of [1.05, 1.72]) {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, length, 8), iron);
    rail.rotation.z = Math.PI * 0.5;
    rail.position.y = ry;
    g.add(rail);
  }
  const bars = Math.floor(length / 0.42);
  for (let i = 0; i <= bars; i++) {
    const bx = -length * 0.5 + (i / bars) * length;
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.08, 6), iron);
    bar.position.set(bx, 1.32, 0);
    g.add(bar);
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 6), iron);
    finial.position.set(bx, 1.88, 0);
    g.add(finial);
  }

  // 2 trụ cột gạch 2 đầu
  for (const px of [-length * 0.5, length * 0.5]) {
    const pillar = new THREE.Mesh(roundedBoxGeo(0.56, 2.05, 0.56, 0.08, 0.04), brick);
    pillar.position.set(px, 1.025, 0);
    g.add(pillar);
    const pCap = new THREE.Mesh(roundedBoxGeo(0.68, 0.14, 0.68, 0.06, 0.03), capMat);
    pCap.position.set(px, 2.10, 0);
    g.add(pCap);
  }

  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  return enableShadows(g);
}

/**
 * Bảng tin sân trường 2.5D/3D có mái che gỗ + các tờ thông báo màu sắc thật.
 */
function buildBulletinBoard3D({ x = 0, z = 0, rotY = 0 } = {}) {
  const g = new THREE.Group();
  const wood = makeWoodMat('#7c5236');
  const roofMat = makeShingleMat('#424e63', 2, 1);

  for (const px of [-1.05, 1.05]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 2.25, 10), wood);
    post.position.set(px, 1.125, 0);
    g.add(post);
  }

  const frame = new THREE.Mesh(roundedBoxGeo(2.35, 1.32, 0.16, 0.07, 0.03), wood);
  frame.position.set(0, 1.56, 0);
  g.add(frame);

  // Mặt bảng ghim nhiều tờ poster/thông báo vẽ CanvasTexture độ phân giải cao
  const { tex } = makeCanvasTex(512, 288, (ctx, w, h) => {
    ctx.fillStyle = '#c49664';
    ctx.fillRect(0, 0, w, h);
    const notes = [
      { x: 26, y: 24, w: 120, h: 145, col: '#fff9eb', head: '#d9534f', title: 'CLUB FAIR' },
      { x: 168, y: 34, w: 148, h: 112, col: '#eef6ff', head: '#3b82f6', title: 'WINTER FEST' },
      { x: 336, y: 22, w: 146, h: 158, col: '#fef2f2', head: '#10b981', title: 'SPORTS DAY' },
      { x: 42, y: 184, w: 112, h: 82, col: '#fef9c3', head: '#eab308', title: 'NOTICE' },
      { x: 182, y: 164, w: 132, h: 98, col: '#f3e8ff', head: '#8b5cf6', title: 'MUSIC CLUB' },
      { x: 344, y: 192, w: 130, h: 74, col: '#ffffff', head: '#f97316', title: 'SCHEDULE' },
    ];
    for (const n of notes) {
      ctx.fillStyle = 'rgba(0,0,0,0.16)';
      ctx.fillRect(n.x + 4, n.y + 5, n.w, n.h);
      ctx.fillStyle = n.col;
      ctx.fillRect(n.x, n.y, n.w, n.h);
      ctx.fillStyle = n.head;
      ctx.fillRect(n.x, n.y, n.w, 22);
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 12px sans-serif';
      ctx.fillText(n.title, n.x + 8, n.y + 15);
      ctx.fillStyle = '#94a3b8';
      for (let ly = n.y + 34; ly < n.y + n.h - 12; ly += 12) {
        ctx.fillRect(n.x + 10, ly, n.w - 22, 4);
      }
      // Ghim đỏ
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.arc(n.x + n.w * 0.5, n.y + 5, 5, 0, Math.PI * 2); ctx.fill();
    }
  });
  const board = new THREE.Mesh(new THREE.PlaneGeometry(2.12, 1.12), new THREE.MeshBasicMaterial({ map: tex }));
  board.position.set(0, 1.56, 0.09);
  g.add(board);

  // Mái che dốc bo cạnh
  const roof = new THREE.Mesh(pitchedRoofGeo(2.75, 0.42, 0.72, 0.04), roofMat);
  roof.position.set(0, 2.24, 0);
  g.add(roof);

  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  return enableShadows(g);
}

/**
 * Máy bán nước tự động 3D bo tròn + màn hình trưng bày lon nước phát sáng.
 */
function buildVendingMachine3D({ x = 0, z = 0, rotY = 0, bodyCol = '#d84a54' } = {}) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(roundedBoxGeo(1.18, 2.08, 0.82, 0.10, 0.05), makeMat(bodyCol, { roughness: 0.38, metalness: 0.18 }));
  body.position.y = 1.04;
  g.add(body);

  const { tex } = makeCanvasTex(256, 384, (ctx, w, h) => {
    ctx.fillStyle = '#eef6ff';
    ctx.fillRect(0, 0, w, h);
    const cols = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#ec4899', '#06b6d4'];
    for (let r = 0; r < 4; r++) {
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(10, 74 + r * 74, w - 20, 8);
      for (let c = 0; c < 5; c++) {
        ctx.fillStyle = cols[(r * 5 + c) % cols.length];
        ctx.beginPath();
        ctx.roundRect(18 + c * 45, 22 + r * 74, 30, 50, 8);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.fillRect(22 + c * 45, 28 + r * 74, 7, 36);
      }
    }
    // Khe lấy nước
    ctx.fillStyle = '#1e293b';
    ctx.beginPath(); ctx.roundRect(20, 320, w - 40, 48, 10); ctx.fill();
  });
  const front = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 1.56), new THREE.MeshBasicMaterial({ map: tex }));
  front.position.set(0, 1.12, 0.42);
  g.add(front);

  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  return enableShadows(g);
}

/**
 * Thùng rác công viên / sân trường bo tròn gọn.
 */
function buildTrashBin3D({ x = 0, z = 0 } = {}) {
  const g = new THREE.Group();
  const can = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.21, 0.72, 14), makeMat('#4b6b5c', { roughness: 0.52, metalness: 0.25 }));
  can.position.y = 0.36;
  g.add(can);
  const lid = new THREE.Mesh(new THREE.SphereGeometry(0.25, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), makeMat('#395246', { roughness: 0.45, metalness: 0.3 }));
  lid.position.y = 0.72;
  g.add(lid);
  g.position.set(x, 0, z);
  return enableShadows(g);
}

/**
 * Giá để xe đạp + 2 chiếc xe đạp học sinh 3D siêu chi tiết.
 */
function buildBikeRack3D({ x = 0, z = 0, rotY = 0 } = {}) {
  const g = new THREE.Group();
  const steel = makeMat('#64748b', { roughness: 0.35, metalness: 0.65 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.8, 8), steel);
  base.rotation.z = Math.PI * 0.5;
  base.position.y = 0.06;
  g.add(base);

  const bikeCols = ['#e05a5a', '#4a8ec2'];
  bikeCols.forEach((col, i) => {
    const bg = new THREE.Group();
    const frameMat = makeMat(col, { roughness: 0.38, metalness: 0.35 });
    const tireMat = makeMat('#1f242d', { roughness: 0.85 });
    for (const wz of [-0.46, 0.46]) {
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.04, 8, 18), tireMat);
      wheel.rotation.y = Math.PI * 0.5;
      wheel.position.set(0, 0.32, wz);
      bg.add(wheel);
    }
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.92, 8), frameMat);
    bar.rotation.x = Math.PI * 0.46;
    bar.position.set(0, 0.56, 0);
    bg.add(bar);
    const seat = new THREE.Mesh(roundedBoxGeo(0.14, 0.06, 0.24, 0.03, 0.015), makeMat('#2b2628', { roughness: 0.7 }));
    seat.position.set(0, 0.78, -0.22);
    bg.add(seat);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.46, 8), steel);
    handle.rotation.z = Math.PI * 0.5;
    handle.position.set(0, 0.82, 0.36);
    bg.add(handle);
    bg.position.set(-0.65 + i * 1.25, 0, 0.15);
    bg.rotation.y = (i === 0 ? 0.08 : -0.06);
    g.add(bg);
  });

  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  return enableShadows(g);
}

/**
 * Cửa sổ 2.5D siêu chi tiết có rèm vải bên trong, ánh nắng phản chiếu chéo & bậu cửa hoa.
 */
function buildDetailedWindow25D(w = 1.48, h = 1.88, { hasFlowers = false } = {}) {
  const g = new THREE.Group();
  const frameMat = makeMat('#f3ede4', { roughness: 0.55 });
  const frame = new THREE.Mesh(roundedBoxGeo(w + 0.22, h + 0.22, 0.20, 0.08, 0.035), frameMat);
  g.add(frame);

  // CanvasTexture kính cửa sổ có chiều sâu phòng bên trong + rèm + vệt nắng chéo
  const { tex } = makeCanvasTex(256, 320, (ctx, cw, ch) => {
    const bg = ctx.createLinearGradient(0, 0, 0, ch);
    bg.addColorStop(0, '#6a98bd');
    bg.addColorStop(0.55, '#9cc4e2');
    bg.addColorStop(1, '#4c6d8a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, cw, ch);

    // Rèm cửa sổ pastel 2 bên tạo cảm giác có phòng thật phía sau
    ctx.fillStyle = 'rgba(255, 244, 224, 0.52)';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(cw * 0.28, 0); ctx.quadraticCurveTo(cw * 0.18, ch * 0.55, cw * 0.06, ch); ctx.lineTo(0, ch); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cw, 0); ctx.lineTo(cw * 0.72, 0); ctx.quadraticCurveTo(cw * 0.82, ch * 0.55, cw * 0.94, ch); ctx.lineTo(cw, ch); ctx.fill();

    // Vệt sáng nắng phản chiếu chéo trên kính
    ctx.fillStyle = 'rgba(255, 255, 255, 0.26)';
    ctx.beginPath(); ctx.moveTo(cw * 0.12, 0); ctx.lineTo(cw * 0.42, 0); ctx.lineTo(cw * 0.14, ch); ctx.lineTo(0, ch); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cw * 0.54, 0); ctx.lineTo(cw * 0.68, 0); ctx.lineTo(cw * 0.38, ch); ctx.lineTo(cw * 0.24, ch); ctx.fill();

    // Nan cửa sổ
    ctx.fillStyle = '#f3ede4';
    ctx.fillRect(cw * 0.5 - 5, 0, 10, ch);
    ctx.fillRect(0, ch * 0.46 - 5, cw, 10);
  });
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }));
  pane.position.z = 0.11;
  g.add(pane);

  // Bậu cửa sổ + tùy chọn bồn hoa nhỏ
  const sill = new THREE.Mesh(roundedBoxGeo(w + 0.36, 0.14, 0.34, 0.05, 0.03), frameMat);
  sill.position.set(0, -h * 0.5 - 0.07, 0.10);
  g.add(sill);

  if (hasFlowers) {
    const box = new THREE.Mesh(roundedBoxGeo(w * 0.82, 0.22, 0.24, 0.05, 0.02), makeWoodMat('#8a5a3c'));
    box.position.set(0, -h * 0.5 + 0.08, 0.18);
    g.add(box);
    const flCols = ['#ff9ec0', '#ffe082', '#ffffff'];
    for (let i = -2; i <= 2; i++) {
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.10, 8, 6), makeMat('#4c8f54', { roughness: 0.8 }));
      leaf.position.set(i * 0.21, -h * 0.5 + 0.22, 0.20);
      g.add(leaf);
      const fl = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), makeMat(flCols[Math.abs(i) % 3], { roughness: 0.45 }));
      fl.position.set(i * 0.21, -h * 0.5 + 0.29, 0.23);
      g.add(fl);
    }
  }
  return g;
}

/**
 * Hạt bụi nắng / cánh hoa bay lơ lửng trong không gian 2.5D (tăng độ sống động & chiều sâu không khí).
 */
function buildFloatingMotes3D(scene, { count = 42, col = '#fff4d6', spreadX = 24, spreadY = 7, spreadZ = 16 } = {}) {
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.68 });
  const motes = [];
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.035 + (i % 3) * 0.015, 6, 6), mat);
    const bx = ((i * 37.3) % spreadX) - spreadX * 0.5;
    const by = 0.8 + ((i * 19.7) % spreadY);
    const bz = ((i * 23.1) % spreadZ) - spreadZ * 0.35;
    m.position.set(bx, by, bz);
    m.userData = { bx, by, bz, phase: i * 1.13 };
    g.add(m);
    motes.push(m);
  }
  scene.add(g);
  return {
    group: g,
    update(t = 0) {
      for (const m of motes) {
        const { bx, by, bz, phase } = m.userData;
        m.position.x = bx + Math.sin(t * 0.7 + phase) * 0.45;
        m.position.y = by + Math.cos(t * 0.55 + phase) * 0.28;
        m.position.z = bz + Math.sin(t * 0.4 + phase) * 0.25;
      }
    },
  };
}

/**
 * BỐI CẢNH MẪU 2.5D THREE.JS SIÊU CHI TIẾT — Trường học 5 tầng chiều sâu Z (0 khoảng trống lớn!):
 * - Tầng 1 (Z = -42..-26): Đồi xanh uốn lượn + dãy nhà khu phố lân cận + hàng cây xa
 * - Tầng 2 (Z = -12..-1): Hàng rào gạch-sắt bao quanh khuôn viên + hàng cây xanh dày
 * - Tầng 3 (Z = -8..+3): Trường học gạch nung bo cạnh, mái ngói, đồng hồ, cửa kính rèm, dây leo, ống thoát nước, bậc tam cấp
 * - Tầng 4 (Z = +3..+9): Sân lát đá có lá rụng, bảng tin, máy bán nước, giá xe đạp, ghế gỗ, thùng rác, đèn đường, bụi hoa, ô tô bo cong
 * - Tầng 5 (Z = +10..+14): Tán cây & bụi lá tiền cảnh tạo khung chiều sâu + hạt bụi nắng trôi nhẹ
 */
function buildDioramaSchool25D(scene, { title = 'OAKDALE HIGH SCHOOL' } = {}) {
  const g = new THREE.Group();
  g.name = 'DioramaSchool25D';

  // Nền cỏ rộng + sân lát đá bo mềm có lá rụng tự nhiên
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(180, 180), makeGrassMat('#5f9152', 16, 16));
  lawn.rotation.x = -Math.PI * 0.5;
  lawn.receiveShadow = true;
  g.add(lawn);

  const plaza = new THREE.Mesh(roundedBoxGeo(36, 0.14, 20, 0.35, 0.06), makePlazaMat('#9aa6b4', 8, 5));
  plaza.position.set(0, 0.07, 9);
  plaza.receiveShadow = true;
  g.add(plaza);

  // TẦNG 1 — HẬU CẢNH XA: Đồi xanh mềm + dãy nhà lân cận (CẤM để đồng cỏ phẳng trống!)
  const hillCols = ['#68946e', '#588264', '#4d735c'];
  const hills = [
    [-38, -42, 26, 9],
    [-10, -48, 30, 11],
    [20, -46, 28, 10],
    [46, -40, 24, 8.5],
  ];
  hills.forEach(([hx, hz, hr, hh], i) => {
    const hill = new THREE.Mesh(new THREE.SphereGeometry(hr, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), makeMat(hillCols[i % 3], { roughness: 0.94 }));
    hill.scale.set(1.4, hh / hr, 0.65);
    hill.position.set(hx, -0.5, hz);
    g.add(hill);
  });

  // Dãy nhà phố lân cận 2 bên hậu cảnh (lấp đầy chân trời khi camera lia hoặc bay vòng 3D!)
  for (const [hx, hz, wc, rc] of [
    [-26, -16, '#efe3d2', '#6e4c3e'],
    [-34, -10, '#e6ece4', '#4a5d6e'],
    [26, -16, '#f2e8da', '#7a493e'],
    [34, -10, '#ebe2d4', '#4d5c4e'],
  ]) {
    g.add(buildHouse3D({ x: hx, z: hz, wallCol: wc, roofCol: rc, rotY: hx < 0 ? 0.15 : -0.15 }));
  }

  // TẦNG 2 — HÀNG RÀO KHUÔN VIÊN & RỪNG CÂY XANH BAO QUANH
  g.add(buildFenceSection3D({ length: 14, x: -18, z: -2.2, rotY: 0 }));
  g.add(buildFenceSection3D({ length: 14, x: 18, z: -2.2, rotY: 0 }));
  g.add(buildFenceSection3D({ length: 16, x: -18.5, z: 6.5, rotY: Math.PI * 0.5 }));
  g.add(buildFenceSection3D({ length: 16, x: 18.5, z: 6.5, rotY: Math.PI * 0.5 }));

  // TẦNG 3 — TÒA NHÀ TRƯỜNG HỌC SIÊU CHI TIẾT
  const brickMat = makeBrickMat('#9f4b3e', 6, 3);
  const trimMat = makeMat('#efe8dc', { roughness: 0.55 });
  const roofMat = makeShingleMat('#3d485c', 6, 2);

  const mainHall = new THREE.Mesh(roundedBoxGeo(22.4, 7.6, 8.6, 0.25, 0.12), brickMat);
  mainHall.position.set(0, 3.8, -4.5);
  g.add(mainHall);

  const mainRoof = new THREE.Mesh(pitchedRoofGeo(23.6, 2.3, 9.5, 0.10), roofMat);
  mainRoof.position.set(0, 7.55, -4.5);
  g.add(mainRoof);

  for (const gy of [3.9, 7.58]) {
    const ledge = new THREE.Mesh(roundedBoxGeo(22.9, 0.30, 9.1, 0.10, 0.06), trimMat);
    ledge.position.set(0, gy, -4.5);
    g.add(ledge);
  }

  // Ống thoát nước mưa 2 góc tòa nhà (chi tiết kiến trúc thực tế)
  const pipeMat = makeMat('#4b5563', { roughness: 0.45, metalness: 0.45 });
  for (const px of [-11.0, 11.0]) {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 7.4, 10), pipeMat);
    pipe.position.set(px, 3.8, -0.15);
    g.add(pipe);
  }

  // Sảnh giữa + mái tam giác + đồng hồ + biển hiệu
  const portico = new THREE.Mesh(roundedBoxGeo(6.8, 8.2, 2.0, 0.22, 0.10), makeBrickMat('#a65042', 2, 3));
  portico.position.set(0, 4.1, 0.2);
  g.add(portico);
  const pediment = new THREE.Mesh(pitchedRoofGeo(7.8, 2.4, 2.6, 0.08), roofMat);
  pediment.position.set(0, 8.12, 0.25);
  g.add(pediment);

  // Đồng hồ tròn
  const clockRim = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.18, 24), trimMat);
  clockRim.rotation.x = Math.PI * 0.5;
  clockRim.position.set(0, 9.15, 1.48);
  g.add(clockRim);
  const { tex: clockTex } = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#fffdf8';
    ctx.beginPath(); ctx.arc(w / 2, h / 2, w * 0.46, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 10; ctx.stroke();
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(w / 2, h / 2); ctx.lineTo(w / 2, h * 0.22); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w / 2, h / 2); ctx.lineTo(w * 0.72, h * 0.54); ctx.stroke();
  });
  const clockFace = new THREE.Mesh(new THREE.CircleGeometry(0.58, 24), new THREE.MeshBasicMaterial({ map: clockTex }));
  clockFace.position.set(0, 9.15, 1.58);
  g.add(clockFace);

  for (const px of [-2.45, 2.45]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 3.8, 16), trimMat);
    col.position.set(px, 2.15, 1.38);
    g.add(col);
  }

  // Biển tên trường
  const { tex: signTex } = makeCanvasTex(1024, 160, (ctx, w, h) => {
    ctx.fillStyle = '#383068';
    ctx.beginPath(); ctx.roundRect(0, 0, w, h, 24); ctx.fill();
    ctx.strokeStyle = '#f5d27a'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.roundRect(10, 10, w - 20, h - 20, 18); ctx.stroke();
    ctx.fillStyle = '#fff5d6'; ctx.font = '700 66px sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(title, w * 0.5, h * 0.52);
  });
  const sign = new THREE.Mesh(roundedBoxGeo(7.3, 1.08, 0.22, 0.14, 0.05), trimMat);
  sign.position.set(0, 4.72, 1.24);
  g.add(sign);
  const signFront = new THREE.Mesh(new THREE.PlaneGeometry(7.05, 0.96), new THREE.MeshBasicMaterial({ map: signTex }));
  signFront.position.set(0, 4.72, 1.36);
  g.add(signFront);

  // Cửa kính đôi + khung gỗ + tay nắm đồng + bậc tam cấp
  const doorFrame = new THREE.Mesh(roundedBoxGeo(3.6, 3.15, 0.24, 0.10, 0.05), makeWoodMat('#5e3e2c'));
  doorFrame.position.set(0, 1.85, 1.15);
  g.add(doorFrame);
  const doorGlassMat = makeMat('#8dbde0', { roughness: 0.14, metalness: 0.35, emissive: '#a8d4f2', emissiveIntensity: 0.14 });
  const handleMat = makeMat('#f2ca6e', { roughness: 0.25, metalness: 0.8 });
  for (const side of [-1, 1]) {
    const pane = new THREE.Mesh(roundedBoxGeo(1.42, 2.72, 0.26, 0.06, 0.02), doorGlassMat);
    pane.position.set(side * 0.82, 1.86, 1.16);
    g.add(pane);
    const handle = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.34, 6, 8), handleMat);
    handle.position.set(side * 0.22, 1.65, 1.33);
    g.add(handle);
  }
  for (let s = 0; s < 3; s++) {
    const step = new THREE.Mesh(roundedBoxGeo(5.2 + s * 0.7, 0.20, 0.78, 0.08, 0.04), trimMat);
    step.position.set(0, 0.12 + (2 - s) * 0.17, 1.65 + s * 0.58);
    g.add(step);
  }

  // 12 cửa sổ 2.5D có rèm bên trong + bồn hoa ở tầng trệt
  for (const wy of [2.15, 5.75]) {
    for (const wx of [-8.8, -6.2, -3.6, 3.6, 6.2, 8.8]) {
      const win = buildDetailedWindow25D(1.42, 1.82, { hasFlowers: wy < 3 && Math.abs(wx) > 5 });
      win.position.set(wx, wy, -0.18);
      g.add(win);
    }
  }

  // TẦNG 4 — TIỂU CẢNH SÂN TRƯỜNG SỐNG ĐỘNG (triệt tiêu hoàn toàn sự trống trải!)
  g.add(buildBulletinBoard3D({ x: -5.4, z: 2.35, rotY: 0.22 }));
  g.add(buildVendingMachine3D({ x: 5.5, z: 1.55, rotY: -0.15, bodyCol: '#d64b54' }));
  g.add(buildVendingMachine3D({ x: 6.85, z: 1.75, rotY: -0.22, bodyCol: '#3c78b8' }));
  g.add(buildBikeRack3D({ x: -9.8, z: 3.1, rotY: 0.12 }));
  g.add(buildBench3D({ x: -6.4, z: 5.8, rotY: 0.28 }));
  g.add(buildBench3D({ x: 6.4, z: 5.8, rotY: -0.28 }));
  g.add(buildTrashBin3D({ x: -4.9, z: 5.8 }));
  g.add(buildTrashBin3D({ x: 4.9, z: 5.8 }));
  g.add(buildLampPost3D({ x: -9.8, z: 7.4, glow: false }));
  g.add(buildLampPost3D({ x: 9.8, z: 7.4, glow: false }));
  g.add(buildCar3D({ bodyCol: '#3f628a', x: 11.4, z: 9.2, rotY: -0.32 }));

  for (const bx of [-4.1, 4.1, -7.8, 8.2, -11.8, 11.8]) {
    const bush = buildBush3D({ scale: 1.05, flowerCol: Math.abs(bx) < 6 ? '#ff9ec0' : '#ffe082' });
    bush.position.set(bx, 0.14, 0.85);
    g.add(bush);
  }

  // Lá rụng rải nhẹ tự nhiên trên mặt sân đá
  const leafCols = ['#d9823b', '#e6a84c', '#c96242'];
  for (let i = 0; i < 28; i++) {
    const lx = ((i * 5.7) % 18) - 9;
    const lz = 3.6 + ((i * 3.1) % 6.5);
    const leaf = new THREE.Mesh(
      new THREE.CircleGeometry(0.085 + (i % 3) * 0.025, 6),
      makeMat(leafCols[i % 3], { roughness: 0.8 })
    );
    leaf.rotation.x = -Math.PI * 0.5;
    leaf.rotation.z = i * 0.7;
    leaf.position.set(lx, 0.212, lz);
    g.add(leaf);
  }

  // Hàng cây tầng trung + tiền cảnh khung 2 bên
  for (const [tx, tz, sc, fc] of [
    [-13.0, 4.2, 1.28, '#3b7a48'],
    [13.0, 4.2, 1.28, '#468652'],
    [-15.5, -1.5, 1.42, '#356e42'],
    [15.5, -1.5, 1.42, '#3f7c4a'],
    [-11.8, 11.6, 1.18, '#4a8c54'],
    [12.2, 11.8, 1.22, '#3c7a49'],
    [-21.0, 8.5, 1.35, '#42804c'],
    [21.0, 8.5, 1.35, '#42804c'],
  ]) {
    const tree = buildTree3D({ scale: sc, foliageCol: fc });
    tree.position.set(tx, 0, tz);
    g.add(tree);
  }

  // TẦNG 5 — Bụi nắng trôi lơ lửng tạo chiều sâu không khí
  const motes = buildFloatingMotes3D(scene, { count: 44, col: '#fff5d6', spreadX: 24, spreadY: 6.5, spreadZ: 14 });

  enableShadows(g);
  scene.add(g);

  const obstacles = [
    { minX: -11.4, maxX: 11.4, minZ: -9.0, maxZ: 0.1 },
    { minX: -3.5, maxX: 3.5, minZ: -0.9, maxZ: 1.45 },
    { minX: -6.7, maxX: -4.1, minZ: 1.8, maxZ: 2.9 },     // Bảng tin
    { minX: 4.8, maxX: 7.6, minZ: 1.0, maxZ: 2.3 },       // 2 máy bán nước
    { minX: -11.4, maxX: -8.2, minZ: 2.4, maxZ: 3.8 },    // Giá xe đạp
    { minX: -7.6, maxX: -5.2, minZ: 5.2, maxZ: 6.4 },     // Ghế trái
    { minX: 5.2, maxX: 7.6, minZ: 5.2, maxZ: 6.4 },       // Ghế phải
    { type: 'circle', x: -4.1, z: 0.85, r: 0.95 },
    { type: 'circle', x: 4.1, z: 0.85, r: 0.95 },
  ];
  const groundY = (x, z) => {
    if (Math.abs(x) <= 3.3 && z >= 1.3 && z <= 3.25) {
      if (z < 1.95) return 0.60;
      if (z < 2.55) return 0.43;
      return 0.26;
    }
    if (Math.abs(x) <= 18 && z >= -1 && z <= 19) return 0.205;
    return 0;
  };

  return {
    group: g,
    obstacles,
    groundY,
    update(t = 0) {
      motes.update(t);
    },
  };
}

export {
  buildFenceSection3D,
  buildBulletinBoard3D,
  buildVendingMachine3D,
  buildTrashBin3D,
  buildBikeRack3D,
  buildDetailedWindow25D,
  buildFloatingMotes3D,
  buildDioramaSchool25D,
};
