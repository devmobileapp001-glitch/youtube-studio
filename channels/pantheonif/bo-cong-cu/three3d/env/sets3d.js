// env/sets3d.js — Thư viện Bối cảnh & Đạo cụ 3D siêu chi tiết cho Three.js (PantheonIF)
import * as THREE from 'three';
import { makeMat, makeCanvasTex, enableShadows } from '../core/stage3d.js';

/**
 * Cây xanh 3D tán nhiều tầng (không vẽ khối vuông thô).
 */
function buildTree3D({ scale = 1, foliageCol = '#3b7a4a', trunkCol = '#6b4730' } = {}) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.24, 1.8, 10),
    makeMat(trunkCol, { roughness: 0.88 })
  );
  trunk.position.y = 0.9;
  g.add(trunk);

  const leafMat = makeMat(foliageCol, { roughness: 0.78 });
  const leafLight = makeMat(new THREE.Color(foliageCol).offsetHSL(0.02, 0.04, 0.08), { roughness: 0.75 });
  const puffs = [
    [0, 2.55, 0, 1.05, leafMat],
    [-0.68, 2.05, 0.35, 0.76, leafMat],
    [0.70, 2.10, -0.25, 0.80, leafMat],
    [0.12, 2.95, 0.25, 0.72, leafLight],
    [-0.25, 2.25, -0.58, 0.74, leafMat],
  ];
  for (const [x, y, z, r, mat] of puffs) {
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), mat);
    m.position.set(x, y, z);
    g.add(m);
  }
  g.scale.setScalar(scale);
  return enableShadows(g);
}

/**
 * Ô tô 3D có bánh xe xoay thật (`car.userData.wheels`).
 */
function buildCar3D({ bodyCol = '#3f628a', x = 0, z = 0, rotY = 0 } = {}) {
  const g = new THREE.Group();
  const bodyMat = makeMat(bodyCol, { roughness: 0.32, metalness: 0.28 });
  const glassMat = makeMat('#8bb8d8', { roughness: 0.14, metalness: 0.35 });
  const tireMat = makeMat('#1f222a', { roughness: 0.86 });
  const rimMat = makeMat('#dce2ea', { roughness: 0.35, metalness: 0.55 });

  // Thân dưới
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.68, 1.72), bodyMat);
  chassis.position.y = 0.62;
  g.add(chassis);

  // Cabin trên
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.58, 1.52), bodyMat);
  cabin.position.set(-0.15, 1.20, 0);
  g.add(cabin);

  // Kính trước/sau/hông
  const glass = new THREE.Mesh(new THREE.BoxGeometry(2.10, 0.44, 1.44), glassMat);
  glass.position.set(-0.15, 1.22, 0);
  g.add(glass);

  // Đèn pha & đèn hậu
  const headMat = makeMat('#fff6cc', { emissive: '#ffe999', emissiveIntensity: 0.7 });
  const tailMat = makeMat('#e03b44', { emissive: '#ff3b44', emissiveIntensity: 0.6 });
  for (const s of [-0.54, 0.54]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.18, 0.32), headMat);
    hl.position.set(1.91, 0.68, s);
    g.add(hl);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.18, 0.32), tailMat);
    tl.position.set(-1.91, 0.68, s);
    g.add(tl);
  }

  // 4 bánh xe
  const wheels = [];
  for (const wx of [-1.18, 1.18]) {
    for (const wz of [-0.86, 0.86]) {
      const wg = new THREE.Group();
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.24, 18), tireMat);
      tire.rotation.x = Math.PI * 0.5;
      wg.add(tire);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.26, 12), rimMat);
      hub.rotation.x = Math.PI * 0.5;
      wg.add(hub);
      wg.position.set(wx, 0.35, wz);
      g.add(wg);
      wheels.push(wg);
    }
  }
  g.userData.wheels = wheels;
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  return enableShadows(g);
}

/**
 * Cửa sổ 3D có khung viền + nan chia kính + phát sáng nhẹ bên trong.
 */
function buildWindow3D(w = 1.15, h = 1.35, { frameCol = '#f4f1ec', glassCol = '#a8d4f2', glow = false } = {}) {
  const g = new THREE.Group();
  const frameMat = makeMat(frameCol, { roughness: 0.55 });
  const glassMat = makeMat(glassCol, {
    roughness: 0.16,
    metalness: 0.25,
    emissive: glow ? '#ffd89a' : '#8ec6ed',
    emissiveIntensity: glow ? 0.55 : 0.12,
  });

  const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.14, h + 0.14, 0.14), frameMat);
  g.add(frame);
  const pane = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.16), glassMat);
  g.add(pane);
  const barV = new THREE.Mesh(new THREE.BoxGeometry(0.06, h, 0.18), frameMat);
  g.add(barV);
  const barH = new THREE.Mesh(new THREE.BoxGeometry(w, 0.06, 0.18), frameMat);
  g.add(barH);
  return g;
}

/**
 * Ngôi nhà 2 tầng 3D mái dốc chữ A thật (ExtrudeGeometry), hiên cột, cửa có tay nắm & ống khói.
 */
function buildHouse3D({ wallCol = '#f2e8da', roofCol = '#6b473a', trimCol = '#ffffff', glow = false, x = 0, z = 0, rotY = 0 } = {}) {
  const g = new THREE.Group();
  const wallMat = makeMat(wallCol, { roughness: 0.72 });
  const roofMat = makeMat(roofCol, { roughness: 0.66 });
  const trimMat = makeMat(trimCol, { roughness: 0.55 });

  // Khối thân nhà chính
  const body = new THREE.Mesh(new THREE.BoxGeometry(6.8, 5.2, 5.8), wallMat);
  body.position.y = 2.6;
  g.add(body);

  // Mái dốc chữ A 3D phẳng chuẩn (không bậc thang)
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-3.95, 0);
  roofShape.lineTo(0, 2.35);
  roofShape.lineTo(3.95, 0);
  roofShape.closePath();
  const roofGeo = new THREE.ExtrudeGeometry(roofShape, { depth: 6.5, bevelEnabled: false });
  roofGeo.translate(0, 0, -3.25);
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.position.y = 5.15;
  g.add(roof);

  // Ống khói gạch
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.85, 0.75), makeMat('#8f4c3d', { roughness: 0.8 }));
  chimney.position.set(2.1, 6.45, -1.2);
  g.add(chimney);

  // Mái hiên + 2 trụ cột + bậc thềm
  const porchFloor = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.28, 1.5), makeMat('#cfc7bc', { roughness: 0.85 }));
  porchFloor.position.set(0, 0.14, 3.6);
  g.add(porchFloor);
  const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.22, 1.7), roofMat);
  porchRoof.position.set(0, 2.65, 3.65);
  g.add(porchRoof);
  for (const px of [-1.35, 1.35]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.11, 2.4, 10), trimMat);
    col.position.set(px, 1.45, 4.18);
    g.add(col);
  }

  // Cửa chính có khung & tay nắm đồng
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.18, 2.25, 0.14), makeMat('#4c6b8a', { roughness: 0.52 }));
  door.position.set(0, 1.38, 2.91);
  g.add(door);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), makeMat('#f2c96b', { roughness: 0.28, metalness: 0.75 }));
  knob.position.set(0.42, 1.32, 3.01);
  g.add(knob);

  // 4 cửa sổ 3D mặt tiền
  const winPositions = [
    [-2.1, 1.65, 2.91],
    [2.1, 1.65, 2.91],
    [-2.0, 3.92, 2.91],
    [2.0, 3.92, 2.91],
  ];
  for (const [wx, wy, wz] of winPositions) {
    const win = buildWindow3D(1.18, 1.32, { glow });
    win.position.set(wx, wy, wz);
    g.add(win);
  }

  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  return enableShadows(g);
}

/**
 * 1. Bối cảnh Khu phố ngoại ô 3D (nhà, đường nhựa, vỉa hè, cây xanh, đèn đường, ô tô).
 */
function buildSuburbanStreet3D(scene, { glowWindows = false } = {}) {
  const g = new THREE.Group();
  g.name = 'SuburbanStreet3D';

  // Mặt cỏ nền rộng
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), makeMat('#689858', { roughness: 0.92 }));
  grass.rotation.x = -Math.PI * 0.5;
  grass.receiveShadow = true;
  g.add(grass);

  // Con đường nhựa + vạch kẻ đường
  const road = new THREE.Mesh(new THREE.BoxGeometry(120, 0.06, 7.6), makeMat('#3a3e48', { roughness: 0.86 }));
  road.position.set(0, 0.03, 7.5);
  road.receiveShadow = true;
  g.add(road);

  const dashMat = makeMat('#f5d873', { roughness: 0.7 });
  for (let x = -48; x <= 48; x += 6) {
    const dash = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.07, 0.18), dashMat);
    dash.position.set(x, 0.035, 7.5);
    g.add(dash);
  }

  // Vỉa hè bê tông 2 bên
  const swMat = makeMat('#cfd4da', { roughness: 0.86 });
  for (const sz of [2.8, 12.2]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(120, 0.14, 1.9), swMat);
    sw.position.set(0, 0.07, sz);
    sw.receiveShadow = true;
    g.add(sw);
  }

  // Dãy 4 ngôi nhà mái dốc 3D
  const houseSpecs = [
    { x: -12, z: -3.2, wallCol: '#f2e8da', roofCol: '#6b473a' },
    { x: 0, z: -3.2, wallCol: '#f7efe6', roofCol: '#4c5e78' },
    { x: 12, z: -3.2, wallCol: '#eadfce', roofCol: '#7a453c' },
    { x: 24, z: -3.2, wallCol: '#e8eee6', roofCol: '#485a50' },
  ];
  for (const hs of houseSpecs) {
    g.add(buildHouse3D({ ...hs, glow: glowWindows }));
  }

  // Hàng cây xanh & đèn đường
  const lampPoleMat = makeMat('#2f3542', { roughness: 0.45, metalness: 0.4 });
  const lampGlow = makeMat('#fff4cc', { emissive: '#ffdf88', emissiveIntensity: glowWindows ? 1.4 : 0.25 });
  for (let x = -18; x <= 26; x += 9) {
    const tree = buildTree3D({ scale: 0.95 + ((Math.abs(x) % 5) * 0.06), foliageCol: x % 2 === 0 ? '#3f804e' : '#4f8f54' });
    tree.position.set(x - 4.2, 0, -0.2);
    g.add(tree);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.10, 4.6, 8), lampPoleMat);
    pole.position.set(x, 2.3, 3.45);
    g.add(pole);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), lampGlow);
    bulb.position.set(x, 4.7, 3.45);
    g.add(bulb);
  }

  // Ô tô đậu/chạy trên phố
  const car1 = buildCar3D({ bodyCol: '#3f628a', x: -6.5, z: 5.8, rotY: 0 });
  const car2 = buildCar3D({ bodyCol: '#b84b4b', x: 10.5, z: 9.2, rotY: Math.PI });
  g.add(car1, car2);

  scene.add(g);
  return { group: g, cars: [car1, car2] };
}

/**
 * 2. Bối cảnh Trường học 3D (OAKDALE HIGH SCHOOL — tòa nhà 2 tầng, mái dốc trung tâm, sân trường & hàng cây).
 */
function buildSchoolCampus3D(scene, { title = 'OAKDALE HIGH SCHOOL', glowWindows = false } = {}) {
  const g = new THREE.Group();
  g.name = 'SchoolCampus3D';

  // Mặt sân cỏ + sân gạch lát trước trường
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), makeMat('#659457', { roughness: 0.92 }));
  lawn.rotation.x = -Math.PI * 0.5;
  lawn.receiveShadow = true;
  g.add(lawn);

  const plaza = new THREE.Mesh(new THREE.BoxGeometry(34, 0.12, 20), makeMat('#bfc5cc', { roughness: 0.85 }));
  plaza.position.set(0, 0.06, 9);
  plaza.receiveShadow = true;
  g.add(plaza);

  // Thân tòa nhà gạch đỏ 2 tầng
  const brickMat = makeMat('#9c4a3e', { roughness: 0.78 });
  const trimMat = makeMat('#ebe4d8', { roughness: 0.62 });
  const roofMat = makeMat('#3a4354', { roughness: 0.64 });

  const mainHall = new THREE.Mesh(new THREE.BoxGeometry(22, 7.6, 8.6), brickMat);
  mainHall.position.set(0, 3.8, -4.5);
  g.add(mainHall);

  // Gờ chỉ trắng tầng & mái
  for (const gy of [3.9, 7.65]) {
    const ledge = new THREE.Mesh(new THREE.BoxGeometry(22.5, 0.28, 9.0), trimMat);
    ledge.position.set(0, gy, -4.5);
    g.add(ledge);
  }

  // Khối sảnh giữa nhô ra + mái tam giác + đồng hồ trường
  const portico = new THREE.Mesh(new THREE.BoxGeometry(6.6, 8.2, 1.8), brickMat);
  portico.position.set(0, 4.1, 0.2);
  g.add(portico);

  const pedShape = new THREE.Shape();
  pedShape.moveTo(-3.8, 0);
  pedShape.lineTo(0, 2.2);
  pedShape.lineTo(3.8, 0);
  pedShape.closePath();
  const pedGeo = new THREE.ExtrudeGeometry(pedShape, { depth: 2.2, bevelEnabled: false });
  pedGeo.translate(0, 0, -1.1);
  const pediment = new THREE.Mesh(pedGeo, roofMat);
  pediment.position.set(0, 8.15, 0.2);
  g.add(pediment);

  // Biển tên trường sắc nét bằng CanvasTexture
  const { tex: signTex } = makeCanvasTex(1024, 160, (ctx, w, h) => {
    ctx.fillStyle = '#383068';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#f5d27a';
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = '#fff5d6';
    ctx.font = '700 68px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, w * 0.5, h * 0.52);
  });
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 1.05, 0.18),
    [trimMat, trimMat, trimMat, trimMat, new THREE.MeshBasicMaterial({ map: signTex }), trimMat]
  );
  sign.position.set(0, 4.65, 1.18);
  g.add(sign);

  // Cửa kính đôi + bậc tam cấp
  const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.8, 0.16), makeMat('#8dbde0', { roughness: 0.18, metalness: 0.3 }));
  doorGlass.position.set(0, 1.7, 1.12);
  g.add(doorGlass);
  for (let s = 0; s < 3; s++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(4.8 + s * 0.6, 0.18, 0.7), trimMat);
    step.position.set(0, 0.09 + (2 - s) * 0.16, 1.55 + s * 0.55);
    g.add(step);
  }

  // 12 cửa sổ 3D đối xứng 2 tầng
  for (const wy of [2.1, 5.75]) {
    for (const wx of [-8.8, -6.2, -3.6, 3.6, 6.2, 8.8]) {
      const win = buildWindow3D(1.45, 1.85, { glow: glowWindows });
      win.position.set(wx, wy, -0.18);
      g.add(win);
    }
  }

  // Hàng cây sân trường 2 bên
  for (const [tx, tz, sc] of [[-12.5, 4.5, 1.25], [12.5, 4.5, 1.25], [-15, -1, 1.35], [15, -1, 1.35], [-9.5, 11, 1.1], [9.5, 11, 1.1]]) {
    const tree = buildTree3D({ scale: sc, foliageCol: tx < 0 ? '#3c7a49' : '#478752' });
    tree.position.set(tx, 0, tz);
    g.add(tree);
  }

  enableShadows(g);
  scene.add(g);
  return { group: g };
}

/**
 * 3. Bối cảnh Trung tâm Thành phố 3D (cao ốc, đại lộ, vạch qua đường, cây phố & xe).
 */
function buildCityDowntown3D(scene, { glowWindows = true } = {}) {
  const g = new THREE.Group();
  g.name = 'CityDowntown3D';

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(180, 180), makeMat('#4b515c', { roughness: 0.9 }));
  ground.rotation.x = -Math.PI * 0.5;
  ground.receiveShadow = true;
  g.add(ground);

  const road = new THREE.Mesh(new THREE.BoxGeometry(140, 0.06, 9.6), makeMat('#31353e', { roughness: 0.86 }));
  road.position.set(0, 0.03, 7.5);
  g.add(road);

  // Vạch qua đường
  const stripeMat = makeMat('#f2f4f8', { roughness: 0.7 });
  for (let i = -3; i <= 3; i++) {
    const st = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.07, 4.2), stripeMat);
    st.position.set(i * 1.15, 0.04, 7.5);
    g.add(st);
  }

  // Dãy cao ốc 3D nhiều tầng
  const towers = [
    { x: -16, z: -6, w: 7.2, h: 16, d: 7.2, col: '#60738a' },
    { x: -7.5, z: -4.5, w: 6.4, h: 12, d: 6.4, col: '#b89f86' },
    { x: 1.5, z: -6.5, w: 8.2, h: 22, d: 8.2, col: '#78899c' },
    { x: 10.5, z: -4.8, w: 6.8, h: 14, d: 6.8, col: '#8b98a8' },
    { x: 18.5, z: -6.2, w: 7.4, h: 18, d: 7.4, col: '#5c6b7e' },
  ];
  for (const tw of towers) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(tw.w, tw.h, tw.d), makeMat(tw.col, { roughness: 0.65 }));
    b.position.set(tw.x, tw.h * 0.5, tw.z);
    g.add(b);

    // Lưới cửa sổ 3D mặt trước
    const rows = Math.floor(tw.h / 2.4) - 1;
    for (let r = 0; r < rows; r++) {
      for (const cx of [-tw.w * 0.28, 0, tw.w * 0.28]) {
        const win = new THREE.Mesh(
          new THREE.BoxGeometry(1.15, 1.35, 0.14),
          makeMat('#a2d0ee', {
            roughness: 0.16,
            metalness: 0.3,
            emissive: glowWindows && (r + Math.round(cx)) % 2 === 0 ? '#ffe099' : '#7cb2d6',
            emissiveIntensity: glowWindows ? 0.45 : 0.12,
          })
        );
        win.position.set(tw.x + cx, 2.8 + r * 2.3, tw.z + tw.d * 0.5 + 0.04);
        g.add(win);
      }
    }
  }

  // Cây phố & xe hơi
  for (const tx of [-12, -3, 6.5, 15]) {
    const t = buildTree3D({ scale: 0.92, foliageCol: '#3f7d4c' });
    t.position.set(tx, 0, 1.8);
    g.add(t);
  }
  const car1 = buildCar3D({ bodyCol: '#e0b33a', x: -5, z: 5.5, rotY: 0 });
  const car2 = buildCar3D({ bodyCol: '#3d6b99', x: 7, z: 9.5, rotY: Math.PI });
  g.add(car1, car2);

  enableShadows(g);
  scene.add(g);
  return { group: g, cars: [car1, car2] };
}

/**
 * 4. Bối cảnh Thung lũng Núi 3D (dãy núi chóp tuyết, rừng thông 3D, mây lơ lửng).
 */
function buildMountainValley3D(scene) {
  const g = new THREE.Group();
  g.name = 'MountainValley3D';

  const valley = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), makeMat('#50784e', { roughness: 0.94 }));
  valley.rotation.x = -Math.PI * 0.5;
  valley.receiveShadow = true;
  g.add(valley);

  const peaks = [
    { x: 0, z: -26, r: 16, h: 24, col: '#5a6375' },
    { x: -22, z: -32, r: 18, h: 22, col: '#4e586b' },
    { x: 24, z: -30, r: 17, h: 21, col: '#525d70' },
    { x: -12, z: -18, r: 11, h: 14, col: '#647082' },
    { x: 14, z: -17, r: 12, h: 15, col: '#616c7e' },
  ];
  for (const pk of peaks) {
    const mtn = new THREE.Mesh(new THREE.ConeGeometry(pk.r, pk.h, 7), makeMat(pk.col, { roughness: 0.88, flatShading: true }));
    mtn.position.set(pk.x, pk.h * 0.5 - 0.5, pk.z);
    g.add(mtn);

    const snow = new THREE.Mesh(new THREE.ConeGeometry(pk.r * 0.36, pk.h * 0.36, 7), makeMat('#f4f7fc', { roughness: 0.72, flatShading: true }));
    snow.position.set(pk.x, pk.h * 0.82 - 0.5, pk.z);
    g.add(snow);
  }

  // Rừng thông 3D chân núi
  const pineMat = makeMat('#2f5c40', { roughness: 0.84 });
  for (let i = -18; i <= 18; i += 3.2) {
    const zPos = -4 - (Math.abs(i * 3) % 8);
    const pine = new THREE.Mesh(new THREE.ConeGeometry(0.95, 3.2, 7), pineMat);
    pine.position.set(i, 1.6, zPos);
    g.add(pine);
  }

  enableShadows(g);
  scene.add(g);
  return { group: g };
}

export {
  buildTree3D,
  buildCar3D,
  buildWindow3D,
  buildHouse3D,
  buildSuburbanStreet3D,
  buildSchoolCampus3D,
  buildCityDowntown3D,
  buildMountainValley3D,
};
