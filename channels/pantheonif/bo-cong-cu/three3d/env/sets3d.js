// env/sets3d.js — Thư viện Bối cảnh 3D SIÊU CHI TIẾT, bo tròn mềm mọi cạnh (CẤM khối góc vuông thô)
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

/**
 * Cây xanh 3D tán nhiều tầng mềm mại + gốc thân uốn nhẹ.
 */
function buildTree3D({ scale = 1, foliageCol = '#3b7a4a', trunkCol = '#6b4730' } = {}) {
  const g = new THREE.Group();
  const trunkMat = makeMat(trunkCol, { roughness: 0.88 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.28, 2.0, 14), trunkMat);
  trunk.position.y = 1.0;
  g.add(trunk);

  // Rễ xòe tròn sát đất
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.3;
    const root = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.35, 6, 8), trunkMat);
    root.position.set(Math.cos(a) * 0.22, 0.08, Math.sin(a) * 0.22);
    root.rotation.z = Math.cos(a) * 1.1;
    root.rotation.x = Math.sin(a) * 1.1;
    g.add(root);
  }

  const baseCol = new THREE.Color(foliageCol);
  const leafDark = makeMat(baseCol.clone().offsetHSL(0, 0.04, -0.06), { roughness: 0.82 });
  const leafMid = makeMat(baseCol, { roughness: 0.78 });
  const leafLight = makeMat(baseCol.clone().offsetHSL(0.03, 0.06, 0.08), { roughness: 0.74 });
  const puffs = [
    [0, 2.75, 0, 1.12, leafMid],
    [-0.78, 2.15, 0.42, 0.84, leafDark],
    [0.80, 2.20, -0.28, 0.88, leafDark],
    [0.18, 3.35, 0.26, 0.78, leafLight],
    [-0.36, 2.38, -0.68, 0.82, leafMid],
    [0.45, 2.45, 0.65, 0.74, leafLight],
  ];
  for (const [x, y, z, r, mat] of puffs) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), mat);
    m.position.set(x, y, z);
    m.scale.set(1.08, 0.92, 1.04);
    g.add(m);
  }
  g.scale.setScalar(scale);
  return enableShadows(g);
}

/**
 * Bụi hoa / bụi cây tròn trang trí chân tường & lối đi.
 */
function buildBush3D({ scale = 1, col = '#4a8c50', flowerCol = '#ff9ec0' } = {}) {
  const g = new THREE.Group();
  const bushMat = makeMat(col, { roughness: 0.85 });
  const puffs = [
    [0, 0.36, 0, 0.46],
    [-0.38, 0.28, 0.14, 0.34],
    [0.40, 0.28, -0.10, 0.36],
    [0.10, 0.42, -0.24, 0.32],
  ];
  for (const [x, y, z, r] of puffs) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), bushMat);
    m.position.set(x, y, z);
    g.add(m);
  }
  if (flowerCol) {
    const fMat = makeMat(flowerCol, { roughness: 0.45, emissive: flowerCol, emissiveIntensity: 0.12 });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const fl = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), fMat);
      fl.position.set(Math.cos(a) * 0.44, 0.46 + (i % 2) * 0.14, Math.sin(a) * 0.32);
      g.add(fl);
    }
  }
  g.scale.setScalar(scale);
  return enableShadows(g);
}

/**
 * Ghế gỗ công viên / sân trường bo tròn mềm + khung sắt cong.
 */
function buildBench3D({ x = 0, z = 0, rotY = 0 } = {}) {
  const g = new THREE.Group();
  const wood = makeWoodMat('#9a6844');
  const iron = makeMat('#2d333d', { roughness: 0.42, metalness: 0.55 });

  // Mặt ngồi & tựa lưng bo cạnh
  const seat = new THREE.Mesh(roundedBoxGeo(2.1, 0.10, 0.58, 0.04, 0.025), wood);
  seat.position.set(0, 0.48, 0);
  g.add(seat);

  const back = new THREE.Mesh(roundedBoxGeo(2.1, 0.44, 0.08, 0.04, 0.02), wood);
  back.position.set(0, 0.80, -0.26);
  back.rotation.x = -0.16;
  g.add(back);

  // Chân sắt & tay vịn tròn
  for (const sx of [-0.88, 0.88]) {
    const legF = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.48, 10), iron);
    legF.position.set(sx, 0.24, 0.22);
    g.add(legF);
    const legB = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.92, 10), iron);
    legB.position.set(sx, 0.46, -0.22);
    g.add(legB);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.44, 6, 8), iron);
    arm.rotation.x = Math.PI * 0.5;
    arm.position.set(sx, 0.66, 0.0);
    g.add(arm);
  }
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  return enableShadows(g);
}

/**
 * Đèn đường cổ điển 3D có cột tiện tròn + lồng kính phát sáng ấm.
 */
function buildLampPost3D({ x = 0, z = 0, glow = true } = {}) {
  const g = new THREE.Group();
  const metal = makeMat('#2b323e', { roughness: 0.4, metalness: 0.55 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 0.55, 14), metal);
  base.position.y = 0.275;
  g.add(base);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.10, 4.1, 12), metal);
  pole.position.y = 2.55;
  g.add(pole);
  const globe = new THREE.Mesh(
    new THREE.SphereGeometry(0.26, 16, 12),
    makeMat('#fff6dc', { emissive: '#ffdf88', emissiveIntensity: glow ? 1.25 : 0.25, roughness: 0.2 })
  );
  globe.position.y = 4.78;
  g.add(globe);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.20, 14), metal);
  cap.position.y = 5.06;
  g.add(cap);
  g.position.set(x, 0, z);
  return enableShadows(g);
}

/**
 * Ô tô 3D thân bo tròn mượt (KHÔNG khối vuông thô) có bánh xe xoay thật (`car.userData.wheels`).
 */
function buildCar3D({ bodyCol = '#3f628a', x = 0, z = 0, rotY = 0 } = {}) {
  const g = new THREE.Group();
  const bodyMat = makeMat(bodyCol, { roughness: 0.28, metalness: 0.32 });
  const glassMat = makeMat('#8bb8d8', { roughness: 0.12, metalness: 0.40 });
  const tireMat = makeMat('#1f222a', { roughness: 0.86 });
  const rimMat = makeMat('#e4eaf2', { roughness: 0.28, metalness: 0.62 });

  // Thân xe bo tròn mềm
  const chassis = new THREE.Mesh(roundedBoxGeo(3.9, 0.72, 1.78, 0.22, 0.14), bodyMat);
  chassis.position.y = 0.64;
  g.add(chassis);

  // Mui cabin bo cong
  const cabin = new THREE.Mesh(roundedBoxGeo(2.15, 0.62, 1.54, 0.24, 0.12), bodyMat);
  cabin.position.set(-0.15, 1.20, 0);
  g.add(cabin);

  // Kính bo tròn
  const glass = new THREE.Mesh(roundedBoxGeo(2.22, 0.44, 1.42, 0.16, 0.08), glassMat);
  glass.position.set(-0.15, 1.21, 0);
  g.add(glass);

  // Đèn pha tròn & đèn hậu bo
  const headMat = makeMat('#fff6cc', { emissive: '#ffe999', emissiveIntensity: 0.75 });
  const tailMat = makeMat('#e03b44', { emissive: '#ff3b44', emissiveIntensity: 0.65 });
  for (const s of [-0.56, 0.56]) {
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), headMat);
    hl.scale.set(0.55, 0.85, 1.15);
    hl.position.set(1.92, 0.68, s);
    g.add(hl);
    const tl = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), tailMat);
    tl.scale.set(0.55, 0.85, 1.2);
    tl.position.set(-1.92, 0.68, s);
    g.add(tl);
  }

  // 4 bánh xe
  const wheels = [];
  for (const wx of [-1.18, 1.18]) {
    for (const wz of [-0.88, 0.88]) {
      const wg = new THREE.Group();
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.24, 20), tireMat);
      tire.rotation.x = Math.PI * 0.5;
      wg.add(tire);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.26, 14), rimMat);
      hub.rotation.x = Math.PI * 0.5;
      wg.add(hub);
      wg.position.set(wx, 0.36, wz);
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
 * Cửa sổ 3D bo khung mềm có bậu cửa, nan kính & kính phản chiếu bầu trời.
 */
function buildWindow3D(w = 1.25, h = 1.55, { frameCol = '#f4efe8', glassCol = '#a6d2f0', glow = false } = {}) {
  const g = new THREE.Group();
  const frameMat = makeMat(frameCol, { roughness: 0.52 });
  const glassMat = makeMat(glassCol, {
    roughness: 0.12,
    metalness: 0.30,
    emissive: glow ? '#ffd89a' : '#8ec6ed',
    emissiveIntensity: glow ? 0.55 : 0.14,
  });

  const frame = new THREE.Mesh(roundedBoxGeo(w + 0.18, h + 0.18, 0.18, 0.07, 0.03), frameMat);
  g.add(frame);
  const pane = new THREE.Mesh(roundedBoxGeo(w, h, 0.19, 0.04, 0.015), glassMat);
  g.add(pane);

  // Nan chia kính bo tròn
  const barV = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, h, 8), frameMat);
  barV.position.z = 0.095;
  g.add(barV);
  const barH = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, w, 8), frameMat);
  barH.rotation.z = Math.PI * 0.5;
  barH.position.z = 0.095;
  g.add(barH);

  // Bậu cửa sổ nhô ra mềm mại
  const sill = new THREE.Mesh(roundedBoxGeo(w + 0.32, 0.13, 0.30, 0.05, 0.03), frameMat);
  sill.position.set(0, -h * 0.5 - 0.07, 0.08);
  g.add(sill);

  return g;
}

/**
 * Ngôi nhà 2 tầng 3D bo cạnh mềm, mái ngói dốc chữ A thật, hiên cột tròn & bồn hoa.
 */
function buildHouse3D({ wallCol = '#f2e8da', roofCol = '#6b473a', trimCol = '#ffffff', glow = false, x = 0, z = 0, rotY = 0 } = {}) {
  const g = new THREE.Group();
  const wallMat = makeMat(wallCol, { roughness: 0.72 });
  const roofMat = makeShingleMat(roofCol, 3, 2);
  const trimMat = makeMat(trimCol, { roughness: 0.55 });

  // Thân nhà bo cạnh mềm (KHÔNG góc vuông sắc)
  const body = new THREE.Mesh(roundedBoxGeo(6.8, 5.2, 5.8, 0.22, 0.10), wallMat);
  body.position.y = 2.6;
  g.add(body);

  // Mái ngói dốc chữ A bo cạnh đua mái
  const roof = new THREE.Mesh(pitchedRoofGeo(8.1, 2.45, 6.7, 0.08), roofMat);
  roof.position.y = 5.1;
  g.add(roof);

  // Ống khói gạch bo cạnh
  const chimney = new THREE.Mesh(roundedBoxGeo(0.82, 1.9, 0.82, 0.08, 0.04), makeBrickMat('#964b3d', 1, 2));
  chimney.position.set(2.1, 6.45, -1.2);
  g.add(chimney);

  // Hiên nhà + trụ cột tròn + bậc thềm bo
  const porchFloor = new THREE.Mesh(roundedBoxGeo(3.5, 0.30, 1.7, 0.10, 0.05), makePlazaMat('#d2ccc2', 2, 1));
  porchFloor.position.set(0, 0.15, 3.65);
  g.add(porchFloor);
  const porchRoof = new THREE.Mesh(roundedBoxGeo(3.8, 0.24, 1.9, 0.09, 0.05), roofMat);
  porchRoof.position.set(0, 2.72, 3.70);
  g.add(porchRoof);
  for (const px of [-1.42, 1.42]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.12, 2.42, 14), trimMat);
    col.position.set(px, 1.48, 4.28);
    g.add(col);
  }

  // Cửa gỗ chính bo cạnh + khung + tay nắm đồng
  const door = new THREE.Mesh(roundedBoxGeo(1.22, 2.28, 0.16, 0.08, 0.03), makeWoodMat('#5b748f'));
  door.position.set(0, 1.42, 2.91);
  g.add(door);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), makeMat('#f2c96b', { roughness: 0.24, metalness: 0.78 }));
  knob.position.set(0.42, 1.34, 3.02);
  g.add(knob);

  // 4 cửa sổ 3D có bậu & nan kính
  for (const [wx, wy, wz] of [[-2.1, 1.65, 2.91], [2.1, 1.65, 2.91], [-2.0, 3.92, 2.91], [2.0, 3.92, 2.91]]) {
    const win = buildWindow3D(1.18, 1.32, { glow });
    win.position.set(wx, wy, wz);
    g.add(win);
  }

  // Bụi hoa trước hiên
  for (const bx of [-2.45, 2.45]) {
    const bush = buildBush3D({ scale: 0.85, flowerCol: bx < 0 ? '#ff9ec0' : '#ffe082' });
    bush.position.set(bx, 0, 3.35);
    g.add(bush);
  }

  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  return enableShadows(g);
}

/**
 * 1. Bối cảnh Khu phố ngoại ô 3D chi tiết (nhà mái ngói, cỏ textured, vỉa hè bo cạnh, cây, đèn, xe).
 */
function buildSuburbanStreet3D(scene, { glowWindows = false } = {}) {
  const g = new THREE.Group();
  g.name = 'SuburbanStreet3D';

  const grass = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), makeGrassMat('#649656', 14, 14));
  grass.rotation.x = -Math.PI * 0.5;
  grass.receiveShadow = true;
  g.add(grass);

  const road = new THREE.Mesh(roundedBoxGeo(120, 0.08, 7.6, 0.04, 0.02), makeMat('#3a3f4a', { roughness: 0.88 }));
  road.position.set(0, 0.04, 7.5);
  road.receiveShadow = true;
  g.add(road);

  const dashMat = makeMat('#f5d873', { roughness: 0.7 });
  for (let x = -48; x <= 48; x += 6) {
    const dash = new THREE.Mesh(roundedBoxGeo(2.8, 0.09, 0.18, 0.04, 0.01), dashMat);
    dash.position.set(x, 0.045, 7.5);
    g.add(dash);
  }

  const swMat = makePlazaMat('#d0d5dc', 16, 1);
  for (const sz of [2.8, 12.2]) {
    const sw = new THREE.Mesh(roundedBoxGeo(120, 0.16, 1.9, 0.06, 0.04), swMat);
    sw.position.set(0, 0.08, sz);
    sw.receiveShadow = true;
    g.add(sw);
  }

  for (const hs of [
    { x: -12, z: -3.2, wallCol: '#f2e8da', roofCol: '#6b473a' },
    { x: 0, z: -3.2, wallCol: '#f7efe6', roofCol: '#4c5e78' },
    { x: 12, z: -3.2, wallCol: '#eadfce', roofCol: '#7a453c' },
    { x: 24, z: -3.2, wallCol: '#e8eee6', roofCol: '#485a50' },
  ]) {
    g.add(buildHouse3D({ ...hs, glow: glowWindows }));
  }

  for (let x = -18; x <= 26; x += 9) {
    const tree = buildTree3D({ scale: 0.95 + ((Math.abs(x) % 5) * 0.06), foliageCol: x % 2 === 0 ? '#3f804e' : '#4f8f54' });
    tree.position.set(x - 4.2, 0, -0.2);
    g.add(tree);
    g.add(buildLampPost3D({ x, z: 3.45, glow: glowWindows }));
  }

  const car1 = buildCar3D({ bodyCol: '#3f628a', x: -6.5, z: 5.8, rotY: 0 });
  const car2 = buildCar3D({ bodyCol: '#b84b4b', x: 10.5, z: 9.2, rotY: Math.PI });
  g.add(car1, car2);

  scene.add(g);
  return { group: g, cars: [car1, car2] };
}

/**
 * 2. Bối cảnh Trường học 3D siêu chi tiết (tường gạch textured bo cạnh, mái ngói, cửa kính có khung & tay nắm, đồng hồ tròn, ghế gỗ, bụi hoa, đèn).
 */
function buildSchoolCampus3D(scene, { title = 'OAKDALE HIGH SCHOOL', glowWindows = false } = {}) {
  const g = new THREE.Group();
  g.name = 'SchoolCampus3D';

  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), makeGrassMat('#619254', 14, 14));
  lawn.rotation.x = -Math.PI * 0.5;
  lawn.receiveShadow = true;
  g.add(lawn);

  const plaza = new THREE.Mesh(roundedBoxGeo(36, 0.14, 20, 0.35, 0.06), makePlazaMat('#9aa6b4', 8, 5));
  plaza.position.set(0, 0.07, 9);
  plaza.receiveShadow = true;
  g.add(plaza);

  const brickMat = makeBrickMat('#9f4b3e', 6, 3);
  const trimMat = makeMat('#efe8dc', { roughness: 0.55 });
  const roofMat = makeShingleMat('#3d485c', 6, 2);

  // Tòa nhà chính tường gạch bo cạnh mềm
  const mainHall = new THREE.Mesh(roundedBoxGeo(22.4, 7.6, 8.6, 0.25, 0.12), brickMat);
  mainHall.position.set(0, 3.8, -4.5);
  g.add(mainHall);

  // Mái dốc ngói lớn phủ trên toàn tòa nhà (không còn mái phẳng vuông!)
  const mainRoof = new THREE.Mesh(pitchedRoofGeo(23.6, 2.2, 9.4, 0.10), roofMat);
  mainRoof.position.set(0, 7.55, -4.5);
  g.add(mainRoof);

  // Gờ chỉ đá bo mềm giữa tầng & mái
  for (const gy of [3.9, 7.58]) {
    const ledge = new THREE.Mesh(roundedBoxGeo(22.9, 0.30, 9.1, 0.10, 0.06), trimMat);
    ledge.position.set(0, gy, -4.5);
    g.add(ledge);
  }

  // Sảnh giữa nhô ra + 2 trụ cột tròn + mái tam giác + đồng hồ trường tròn
  const portico = new THREE.Mesh(roundedBoxGeo(6.8, 8.2, 2.0, 0.22, 0.10), makeBrickMat('#a65042', 2, 3));
  portico.position.set(0, 4.1, 0.2);
  g.add(portico);

  const pediment = new THREE.Mesh(pitchedRoofGeo(7.8, 2.4, 2.6, 0.08), roofMat);
  pediment.position.set(0, 8.12, 0.25);
  g.add(pediment);

  // Đồng hồ tròn cổ điển trên mái sảnh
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

  // 2 trụ cột trắng tròn đón cửa chính
  for (const px of [-2.45, 2.45]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 3.8, 16), trimMat);
    col.position.set(px, 2.15, 1.38);
    g.add(col);
  }

  // Biển tên trường bo góc mềm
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

  // Cửa kính đôi chi tiết: khung gỗ bo + 2 cánh kính + tay nắm đồng sáng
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

  // Bậc tam cấp đá bo cạnh mềm
  for (let s = 0; s < 3; s++) {
    const step = new THREE.Mesh(roundedBoxGeo(5.2 + s * 0.7, 0.20, 0.78, 0.08, 0.04), trimMat);
    step.position.set(0, 0.12 + (2 - s) * 0.17, 1.65 + s * 0.58);
    g.add(step);
  }

  // 12 cửa sổ 3D có bậu cửa & nan chia kính
  for (const wy of [2.15, 5.75]) {
    for (const wx of [-8.8, -6.2, -3.6, 3.6, 6.2, 8.8]) {
      const win = buildWindow3D(1.42, 1.82, { glow: glowWindows });
      win.position.set(wx, wy, -0.18);
      g.add(win);
    }
  }

  // Bụi hoa, ghế gỗ sân trường, đèn đường & hàng cây xanh
  for (const bx of [-4.2, 4.2, -7.8, 7.8]) {
    const bush = buildBush3D({ scale: 1.05, flowerCol: Math.abs(bx) < 5 ? '#ff9ec0' : '#ffe082' });
    bush.position.set(bx, 0.12, 0.8);
    g.add(bush);
  }
  g.add(buildBench3D({ x: -6.4, z: 5.2, rotY: 0.25 }));
  g.add(buildBench3D({ x: 6.4, z: 5.2, rotY: -0.25 }));
  g.add(buildLampPost3D({ x: -9.8, z: 6.8, glow: glowWindows }));
  g.add(buildLampPost3D({ x: 9.8, z: 6.8, glow: glowWindows }));

  for (const [tx, tz, sc] of [[-12.8, 4.5, 1.25], [12.8, 4.5, 1.25], [-15.2, -1, 1.35], [15.2, -1, 1.35], [-10.5, 11.5, 1.12], [10.5, 11.5, 1.12]]) {
    const tree = buildTree3D({ scale: sc, foliageCol: tx < 0 ? '#3c7a49' : '#478752' });
    tree.position.set(tx, 0, tz);
    g.add(tree);
  }

  enableShadows(g);
  scene.add(g);

  // Dữ liệu địa hình & vật cản 3D để Actor 2.5D tự leo bậc thềm & KHÔNG BAO GIỜ cắt xuyên tường/cột/ghế/bụi cây
  const obstacles = [
    { minX: -11.4, maxX: 11.4, minZ: -9.0, maxZ: 0.1 },   // Thân tòa nhà chính
    { minX: -3.5, maxX: 3.5, minZ: -0.9, maxZ: 1.45 },    // Sảnh cửa chính + 2 trụ cột
    { type: 'circle', x: -4.2, z: 0.8, r: 0.95 },         // Bụi hoa trái 1
    { type: 'circle', x: 4.2, z: 0.8, r: 0.95 },          // Bụi hoa phải 1
    { type: 'circle', x: -7.8, z: 0.8, r: 0.95 },         // Bụi hoa trái 2
    { type: 'circle', x: 7.8, z: 0.8, r: 0.95 },          // Bụi hoa phải 2
    { minX: -7.5, maxX: -5.3, minZ: 4.7, maxZ: 5.7 },     // Ghế gỗ trái
    { minX: 5.3, maxX: 7.5, minZ: 4.7, maxZ: 5.7 },       // Ghế gỗ phải
    { type: 'circle', x: -9.8, z: 6.8, r: 0.45 },         // Cột đèn trái
    { type: 'circle', x: 9.8, z: 6.8, r: 0.45 },          // Cột đèn phải
  ];
  const groundY = (x, z) => {
    // 3 bậc tam cấp trước cửa trường (tính đúng cả bevel đỉnh bậc)
    if (Math.abs(x) <= 3.3 && z >= 1.3 && z <= 3.25) {
      if (z < 1.95) return 0.60;
      if (z < 2.55) return 0.43;
      return 0.26;
    }
    // Sân gạch lát plaza (top thực tế = 0.07 + 0.07 + bevel 0.06 = 0.20)
    if (Math.abs(x) <= 18 && z >= -1 && z <= 19) return 0.205;
    return 0;
  };

  return { group: g, obstacles, groundY };
}

/**
 * 3. Bối cảnh Trung tâm Thành phố 3D (cao ốc bo cạnh mềm, cửa sổ phát sáng, vạch qua đường, cây & xe).
 */
function buildCityDowntown3D(scene, { glowWindows = true } = {}) {
  const g = new THREE.Group();
  g.name = 'CityDowntown3D';

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(180, 180), makePlazaMat('#555c68', 16, 16));
  ground.rotation.x = -Math.PI * 0.5;
  ground.receiveShadow = true;
  g.add(ground);

  const road = new THREE.Mesh(roundedBoxGeo(140, 0.08, 9.6, 0.04, 0.02), makeMat('#31353e', { roughness: 0.88 }));
  road.position.set(0, 0.04, 7.5);
  g.add(road);

  const stripeMat = makeMat('#f2f4f8', { roughness: 0.7 });
  for (let i = -3; i <= 3; i++) {
    const st = new THREE.Mesh(roundedBoxGeo(0.65, 0.09, 4.2, 0.06, 0.01), stripeMat);
    st.position.set(i * 1.15, 0.045, 7.5);
    g.add(st);
  }

  const towers = [
    { x: -16, z: -6, w: 7.2, h: 16, d: 7.2, col: '#60738a' },
    { x: -7.5, z: -4.5, w: 6.4, h: 12, d: 6.4, col: '#b89f86' },
    { x: 1.5, z: -6.5, w: 8.2, h: 22, d: 8.2, col: '#78899c' },
    { x: 10.5, z: -4.8, w: 6.8, h: 14, d: 6.8, col: '#8b98a8' },
    { x: 18.5, z: -6.2, w: 7.4, h: 18, d: 7.4, col: '#5c6b7e' },
  ];
  for (const tw of towers) {
    const b = new THREE.Mesh(roundedBoxGeo(tw.w, tw.h, tw.d, 0.35, 0.14), makeMat(tw.col, { roughness: 0.62 }));
    b.position.set(tw.x, tw.h * 0.5, tw.z);
    g.add(b);

    const rows = Math.floor(tw.h / 2.4) - 1;
    for (let r = 0; r < rows; r++) {
      for (const cx of [-tw.w * 0.28, 0, tw.w * 0.28]) {
        const win = new THREE.Mesh(
          roundedBoxGeo(1.15, 1.35, 0.16, 0.08, 0.03),
          makeMat('#a2d0ee', {
            roughness: 0.14,
            metalness: 0.32,
            emissive: glowWindows && (r + Math.round(cx)) % 2 === 0 ? '#ffe099' : '#7cb2d6',
            emissiveIntensity: glowWindows ? 0.45 : 0.12,
          })
        );
        win.position.set(tw.x + cx, 2.8 + r * 2.3, tw.z + tw.d * 0.5 + 0.02);
        g.add(win);
      }
    }
  }

  for (const tx of [-12, -3, 6.5, 15]) {
    const t = buildTree3D({ scale: 0.94, foliageCol: '#3f7d4c' });
    t.position.set(tx, 0, 1.8);
    g.add(t);
    g.add(buildLampPost3D({ x: tx + 2.4, z: 2.5, glow: glowWindows }));
  }
  const car1 = buildCar3D({ bodyCol: '#e0b33a', x: -5, z: 5.5, rotY: 0 });
  const car2 = buildCar3D({ bodyCol: '#3d6b99', x: 7, z: 9.5, rotY: Math.PI });
  g.add(car1, car2);

  enableShadows(g);
  scene.add(g);
  return { group: g, cars: [car1, car2] };
}

/**
 * 4. Bối cảnh Thung lũng Núi 3D (núi chóp tuyết bo mềm + rừng thông 3D).
 */
function buildMountainValley3D(scene) {
  const g = new THREE.Group();
  g.name = 'MountainValley3D';

  const valley = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), makeGrassMat('#50784e', 16, 16));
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
    const mtn = new THREE.Mesh(new THREE.ConeGeometry(pk.r, pk.h, 16), makeMat(pk.col, { roughness: 0.88 }));
    mtn.position.set(pk.x, pk.h * 0.5 - 0.5, pk.z);
    g.add(mtn);
    const snow = new THREE.Mesh(new THREE.ConeGeometry(pk.r * 0.36, pk.h * 0.36, 16), makeMat('#f4f7fc', { roughness: 0.72 }));
    snow.position.set(pk.x, pk.h * 0.82 - 0.5, pk.z);
    g.add(snow);
  }

  for (let i = -18; i <= 18; i += 3.2) {
    const zPos = -4 - (Math.abs(i * 3) % 8);
    const pine = new THREE.Mesh(new THREE.ConeGeometry(0.95, 3.2, 12), makeMat('#2f5c40', { roughness: 0.84 }));
    pine.position.set(i, 1.6, zPos);
    g.add(pine);
  }

  enableShadows(g);
  scene.add(g);
  return { group: g, obstacles: [], groundY: () => 0 };
}

export {
  buildTree3D,
  buildBush3D,
  buildBench3D,
  buildLampPost3D,
  buildCar3D,
  buildWindow3D,
  buildHouse3D,
  buildSuburbanStreet3D,
  buildSchoolCampus3D,
  buildCityDowntown3D,
  buildMountainValley3D,
};
