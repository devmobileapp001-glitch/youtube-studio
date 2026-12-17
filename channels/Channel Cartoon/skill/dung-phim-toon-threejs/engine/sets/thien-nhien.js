// engine/sets/thien-nhien.js — Thiên nhiên 3D phong cách Anime Bom Tấn (v4 watertight chiseled crags + curling foam ribbon):
//  1) buildDesertMountainRange(S): Ngọn núi đá sa mạc cấu trúc vách đa giác góc cạnh kín khối 100% (watertight flat-shaded + EdgesGeometry),
//     lõi núi đặc trước khi đấm → NỔ THỦNG LỖ TRÒN XUYÊN NÚI THẤY TRỜI XANH & DÃY NÚI XA (đúng One Punch Man!),
//     kèm vòng mây xung kích trên đỉnh, 65 tảng đá góc cạnh kín khối bắn tung toé, vách hẻm núi 2 bên & đá tảng rải mặt đất!
//  2) buildDynamicOcean(S): Biển 3D sóng lượn thật (76x64 đỉnh) uốn cong thành 2 bức tường sóng ngọc lam cao 14m +
//     dải bọt sóng trắng liên tục uốn lượn dọc đỉnh tường nước (không dùng bóng cầu!) + đáy biển đá ngầm kín khối + 200 hạt nước phun!

import { glowTex, markFx } from '../fx.js';

function h2(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
function h3(x, y, z) { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); }

// Tạo 1 khối vách núi đá góc cạnh KÍN KHỐI 100% (mọi đỉnh trùng toạ độ dịch chuyển đồng nhất → không bao giờ rách lưới!)
function makeCragBlock(S, { rx = 4, ry = 8, rz = 4, segs = 6, seed = 1, mat, edgeMat, taperTop = 0.55, terrace = true } = {}) {
  const { THREE } = S;
  const geo = new THREE.CylinderGeometry(rx * taperTop, rx, ry, segs, 4);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const yn = (y + ry * 0.5) / ry; // 0 đáy → 1 đỉnh
    const ang = Math.atan2(z, x);
    // Hash theo góc & tầng y đã lượng tử hoá để đỉnh trùng nhau luôn khớp khít 100%
    const aKey = Math.round(((ang + Math.PI) / (Math.PI * 2)) * segs) % segs;
    const yKey = Math.round(yn * 4);
    const rDist = Math.hypot(x, z);
    if (rDist > 0.01) {
      const ridgeJagged = 0.78 + h2(aKey + seed * 3.1, yKey + seed * 1.7) * 0.44;
      const step = terrace ? (1 - Math.floor(yn * 3.5) * 0.07) : 1;
      const shearX = Math.sin(seed * 3.1) * yn * rx * 0.2;
      const shearZ = Math.cos(seed * 2.7) * yn * rz * 0.16;
      x = x * ridgeJagged * step + shearX;
      z = (z / Math.max(0.01, rx)) * rz * ridgeJagged * step + shearZ;
    } else {
      x += Math.sin(seed * 3.1) * yn * rx * 0.2;
      z += Math.cos(seed * 2.7) * yn * rz * 0.16;
    }
    if (yn > 0.92) {
      const topH = h2(Math.round(x * 0.5) + seed, Math.round(z * 0.5) + seed * 4.1);
      y += (topH - 0.35) * ry * 0.14;
    }
    pos.setXYZ(i, x, y, z);
  }
  const nonIdx = geo.toNonIndexed();
  nonIdx.computeVertexNormals();
  const grp = new THREE.Group();
  const m = new THREE.Mesh(nonIdx, mat);
  m.castShadow = true; m.receiveShadow = true; m.userData.noCollide = true;
  grp.add(m);
  if (edgeMat) {
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(nonIdx, 28), edgeMat);
    edges.userData.noCollide = true;
    grp.add(edges);
  }
  return grp;
}

// Tạo 1 tảng đá đa giác góc cạnh KÍN KHỐI 100% (hash theo toạ độ lượng tử hoá nên các mặt tam giác khít tuyệt đối!)
function makeAngularRock(S, { rad = 1.8, sx = 1.2, sy = 0.85, sz = 1.0, seed = 1, mat, edgeMat } = {}) {
  const { THREE } = S;
  const geo = new THREE.DodecahedronGeometry(rad, 0);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const ox = pos.getX(i), oy = pos.getY(i), oz = pos.getZ(i);
    // Lượng tử hoá toạ độ gốc để mọi đỉnh cùng góc nhận đúng 1 hệ số co giãn → khối đá kín khít tuyệt đối!
    const qx = Math.round(ox * 20), qy = Math.round(oy * 20), qz = Math.round(oz * 20);
    const sc = 0.78 + h3(qx + seed * 13, qy + seed * 7, qz + seed * 19) * 0.44;
    pos.setXYZ(i, ox * sc * sx, oy * sc * sy, oz * sc * sz);
  }
  geo.computeVertexNormals();
  const grp = new THREE.Group();
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true; m.receiveShadow = true; m.userData.noCollide = true;
  grp.add(m);
  if (edgeMat) {
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 24), edgeMat);
    edges.userData.noCollide = true;
    grp.add(edges);
  }
  return grp;
}

// Tạo 1 cụm núi nền nhiều đỉnh góc cạnh xếp lớp
function buildCliffCluster(S, { count = 7, spreadX = 28, spreadZ = 14, maxH = 26, seed = 1, mat, edgeMat } = {}) {
  const { THREE } = S;
  const grp = new THREE.Group();
  for (let i = 0; i < count; i++) {
    const u = count > 1 ? (i / (count - 1)) * 2 - 1 : 0;
    const h = maxH * (1 - Math.abs(u) * 0.48) * (0.78 + h2(i + seed, seed) * 0.36);
    const rx = (5.5 + h2(seed, i * 2.1) * 5.2) * (1 - Math.abs(u) * 0.2);
    const rz = rx * (0.7 + h2(i * 3.3, seed) * 0.45);
    const blk = makeCragBlock(S, {
      rx, ry: h, rz, segs: 5 + (i % 3), seed: seed + i * 3.7,
      mat, edgeMat, taperTop: 0.38 + h2(i, seed * 5) * 0.28, terrace: true,
    });
    blk.position.set(u * spreadX * 0.5 + (h2(i, seed) - 0.5) * 3, h * 0.46 - 0.6, (h2(seed, i) - 0.5) * spreadZ);
    blk.rotation.y = h2(i * 1.9, seed) * Math.PI * 2;
    grp.add(blk);
  }
  return grp;
}

// Các tầng đá liền khối dùng chung đỉnh ở gờ ngang. Mỗi bậc có mặt đứng và vai đá riêng.
function makeMesa(S, { rx, rz, height, seed, mats, ink, cracked = false }) {
  const { THREE } = S;
  const sides = 8;
  const profile = [[-0.12, 1], [0.22, 0.94], [0.26, 0.82], [0.43, 0.80],
    [0.47, 0.88], [0.53, 0.76], [0.75, 0.74], [0.79, 0.63], [1, 0.57]];
  const rings = profile.map(([level, width], row) => Array.from({ length: sides }, (_, i) => {
    const a = (i + (h2(i, seed) - 0.5) * 0.44) * Math.PI * 2 / sides;
    const r = width * (0.85 + h2(i, seed + 1) * 0.29) + (h2(i, row + seed) - 0.5) * 0.07;
    return new THREE.Vector3(rx * (Math.cos(a) * r + level * 0.12),
      height * (level + (h2(i, seed + 2) - 0.5) * 0.11), rz * Math.sin(a) * r);
  }));

  const points = [], faceMats = [];
  const tri = (a, b, c, mat) => { points.push(...a, ...b, ...c); faceMats.push(mat); };
  for (let row = 0; row < rings.length - 1; row++) {
    const lower = rings[row], upper = rings[row + 1];
    const mat = [2, 0, 1, 2, 0, 1, 0, 1][row];
    for (let i = 0; i < sides; i++) {
      const j = (i + 1) % sides;
      tri(lower[i], upper[i], lower[j], mat);
      tri(lower[j], upper[i], upper[j], mat);
    }
  }
  const bottom = rings[0], top = rings.at(-1);
  const base = new THREE.Vector3(0, -height * 0.12, 0);
  const cap = new THREE.Vector3(rx * 0.12, height * 0.94, 0);
  for (let i = 0; i < sides; i++) {
    const j = (i + 1) % sides;
    tri(base, bottom[i], bottom[j], 2);
    tri(cap, top[j], top[i], 0);
  }
  const grp = facetGroup(S, points, faceMats, mats, ink, 32);
  if (cracked) {
    const seams = [];
    // Interpolate inside each top fan triangle so the fissures follow the sloping rock.
    const surface = (i, radial, along) => cap.clone()
      .lerp(top[i].clone().lerp(top[(i + 1) % sides], along), radial).add(new THREE.Vector3(0, 0.017, 0));
    for (let i = 0; i < sides; i++) {
      const a = surface(i, 0.97, 0.36), b = surface(i, 0.65, 0.42);
      const c = surface(i, 0.52, 0.3), d = surface(i, 0.22, 0.59);
      seams.push(...a, ...b, ...b, ...c, ...c, ...d, ...b, ...surface(i, 0.76, 0.72));
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(seams, 3));
    const lines = new THREE.LineSegments(geo, ink);
    lines.userData.noCollide = true;
    grp.add(lines);
  }
  return grp;
}

function facetGroup(S, points, faceMats, mats, ink, threshold) {
  const { THREE } = S;
  const geo = new THREE.BufferGeometry();
  const sorted = [];
  for (let mat = 0; mat < mats.length; mat++) {
    const start = sorted.length / 3;
    faceMats.forEach((faceMat, i) => {
      if (faceMat === mat) sorted.push(...points.slice(i * 9, i * 9 + 9));
    });
    geo.addGroup(start, sorted.length / 3 - start, mat);
  }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(sorted, 3));
  geo.computeVertexNormals();
  const g = new THREE.Group();
  const mesh = new THREE.Mesh(geo, mats);
  mesh.castShadow = Boolean(ink);
  mesh.receiveShadow = Boolean(ink);
  g.add(mesh);
  if (ink) g.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, threshold), ink));
  g.traverse(o => { o.userData.noCollide = true; });
  return g;
}

// Các vành khép kín thành một vòm liền khối. Vành trong mở nhẹ ở miệng lỗ, giữ bán kính ở tim núi.
function makeTunnelArch(S, y, radius, mats, ink) {
  const { THREE } = S;
  const count = 48;
  const profile = [[0, -9], [0.55, -9.8], [1, -8], [1, 0], [1, 9], [0.62, 10.7], [0, 9.4]];
  const rings = profile.map(([inner, z], row) => Array.from({ length: count }, (_, i) => {
    const a = i / count * Math.PI * 2;
    const rough = h2(i, row + 17) - 0.5;
    const r = radius + (row === 3 ? 0 : 0.62 + rough * 0.48);
    const silhouette = Math.sin(a * 3 - 0.45) * 1.65 + Math.sin(a * 5) * 0.9;
    const outerX = Math.cos(a) * (22.3 + silhouette + rough * 2.2);
    const outerY = Math.max(-0.6, y + Math.sin(a) * (19.8 + silhouette + rough * 2.3));
    return new THREE.Vector3(
      THREE.MathUtils.lerp(outerX, Math.cos(a) * r, inner),
      THREE.MathUtils.lerp(outerY, y + Math.sin(a) * r, inner),
      z + (row === 3 ? 0 : rough * 1.3),
    );
  }));
  const points = [], faceMats = [];
  for (let row = 0; row < rings.length; row++) {
    const a = rings[row], b = rings[(row + 1) % rings.length];
    for (let i = 0; i < count; i++) {
      const j = (i + 1) % count;
      points.push(...a[i], ...b[i], ...a[j], ...a[j], ...b[i], ...b[j]);
      const band = row === 2 || row === 3 ? 2 : (h2(i, row + 3) < 0.16 ? 1 : 0);
      faceMats.push(band, band);
    }
  }
  return facetGroup(S, points, faceMats, mats, ink, 29);
}

function striatedStone(S, color) {
  const mat = S.toon(color);
  mat.onBeforeCompile = shader => {
    shader.vertexShader = 'varying vec3 vStonePosition;\n' + shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n vStonePosition = (modelMatrix * vec4(position, 1.0)).xyz;');
    shader.fragmentShader = 'varying vec3 vStonePosition;\n' + shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader.replace('#include <color_fragment>', `
      #include <color_fragment>
      float height = vStonePosition.y + vStonePosition.x * 0.058
        + sin(vStonePosition.x * 0.24 + vStonePosition.z * 0.13) * 0.48;
      float bed = fract(height * 0.32);
      float seam = smoothstep(0.11, 0.18, bed) * (1.0 - smoothstep(0.28, 0.36, bed));
      float silt = smoothstep(0.76, 0.86, bed) * (1.0 - smoothstep(0.92, 0.99, bed));
      diffuseColor.rgb *= mix(vec3(1.0), vec3(0.83, 0.71, 0.60), seam * 0.72)
        * mix(vec3(1.0), vec3(1.12, 1.11, 1.06), silt);
    `);
  };
  return mat;
}

export function buildDesertMountainRange(S) {
  const { THREE } = S;
  const g = new THREE.Group();
  S.scene.add(g);

  // Bảng màu đá sa mạc Anime phẳng góc cạnh (sáng vàng cát / trung nâu đất / tối sẫm / núi xa xanh khói)
  const rockLit = striatedStone(S, 0xdba874);
  const rockMid = striatedStone(S, 0xc48a57);
  const rockShade = striatedStone(S, 0x9b6642);
  const rockCore = striatedStone(S, 0xce9662);
  const sandstone = S.toon(0xe4b17a);
  const redBed = S.toon(0xb67851);
  const mesaMats = [sandstone, rockMid, redBed];
  const nearSilhouette = S.toon(0xb0becf);
  const farSilhouette = new THREE.MeshBasicMaterial({ color: 0xaecbe1 });
  const inkEdge = new THREE.LineBasicMaterial({ color: 0x2b1b12, transparent: true, opacity: 0.75 });
  const inkSoft = new THREE.LineBasicMaterial({ color: 0x452d1f, transparent: true, opacity: 0.42 });

  // 1. DÃY NÚI XA CHÂN TRỜI
  const farSpecs = [
    [-95, -118, 42, 34], [-42, -128, 52, 40], [12, -135, 48, 36], [68, -122, 54, 42], [118, -115, 40, 32],
  ];
  farSpecs.forEach(([x, z, spread, maxH], idx) => {
    const cl = buildCliffCluster(S, { count: 5, spreadX: spread, spreadZ: 16, maxH, seed: 30 + idx * 7, mat: nearSilhouette, edgeMat: null });
    cl.position.set(x, -0.5, z);
    g.add(cl);
  });

  for (let i = 0; i < 15; i++) {
    const ridge = makeCragBlock(S, {
      rx: 10 + h2(i, 42) * 11, rz: 9, ry: 21 + h2(i, 44) * 29,
      taperTop: 0.31 + h2(i, 46) * 0.35, seed: i + 15, mat: farSilhouette,
    });
    ridge.position.set((i - 7) * 16, 13, -163 - h2(i, 44.1) * 20);
    ridge.children[0].castShadow = false;
    g.add(ridge);
  }

  // 2. VÁCH HẺM NÚI HAI BÊN
  const leftCliff = buildCliffCluster(S, { count: 8, spreadX: 34, spreadZ: 20, maxH: 25, seed: 4.2, mat: rockMid, edgeMat: inkSoft });
  leftCliff.position.set(-40, 0, -24); leftCliff.rotation.y = 0.25; g.add(leftCliff);
  const rightCliff = buildCliffCluster(S, { count: 8, spreadX: 34, spreadZ: 20, maxH: 27, seed: 9.8, mat: rockMid, edgeMat: inkSoft });
  rightCliff.position.set(42, 0, -22); rightCliff.rotation.y = -0.28; g.add(rightCliff);

  for (const side of [-1, 1]) {
    const shelves = [
      [34, -28, 7.8, 6.8, 17], [43, -32, 11, 8, 24],
      [24, -17, 7.5, 6.2, 10.6], [19, -5, 6.4, 5.5, 4.3],
      [13, 6, 5, 4.8, 2.0], [9.2, 12, 3.4, 3.8, 1.1],
      [16, 18, 5.4, 4.8, 2.85],
    ];
    shelves.forEach(([x, z, rx, rz, height], i) => {
      const mesa = makeMesa(S, {
        rx, rz, height: height * (side === 1 ? 1.08 : 1), seed: 30 + side * 7 + i,
        mats: mesaMats, ink: i < 3 ? inkSoft : inkEdge, cracked: i >= 3,
      });
      mesa.position.set(side * x, 0, z + side * 1.6);
      mesa.rotation.y = side * (0.12 + h2(i, side) * 0.2);
      g.add(mesa);
    });
  }

  // 3. NGỌN NÚI MỤC TIÊU KHỔNG LỒ tại z = -44 (VÒM ĐÁ GÓC CẠNH KÍN KHỐI + LỖ TRÒN XUYÊN THẤY BẦU TRỜI!)
  const mtnGroup = new THREE.Group();
  mtnGroup.position.set(0, 0, -44);
  g.add(mtnGroup);

  const HOLE_Y = 14.2, HOLE_R = 9.2;
  mtnGroup.add(makeTunnelArch(S, HOLE_Y, HOLE_R, [rockLit, rockMid, rockShade], inkEdge));
  const bounds = new THREE.Box3();
  const flankSpecs = [
    [-22, 8.5, 2, 10.5, 19, 9.5, rockMid, 0.45, -0.18],
    [-15, 13.5, 0, 8.5, 28, 9.5, rockLit, 0.48, -0.14],
    [-12.5, 18.5, -2, 7.2, 24, 8.8, rockLit, 0.52, -0.22],
    [-28, 5.5, 5, 9.0, 13, 8.0, rockShade, 0.42, -0.24],
    [22, 9.0, 1.5, 10.8, 20, 9.5, rockMid, 0.44, 0.19],
    [15, 14.0, 0, 8.8, 29, 9.8, rockLit, 0.48, 0.14],
    [12.5, 19.0, -2, 7.5, 24, 8.8, rockLit, 0.50, 0.22],
    [29, 6.0, 4.5, 9.2, 13.5, 8.2, rockShade, 0.40, 0.25],
    // Vòm đỉnh đá cao chót vót phía trên lỗ thủng
    [-6.2, 27.5, -1, 6.8, 12.5, 8.2, rockLit, 0.62, -0.35],
    [6.2, 27.8, -1, 6.8, 12.5, 8.2, rockLit, 0.62, 0.35],
    [0, 31.2, -1.2, 8.5, 12.0, 8.6, rockLit, 0.45, 0.04],
    [-3.2, 34.5, -2.5, 5.8, 9.5, 6.8, rockMid, 0.36, -0.12],
    [3.6, 33.8, -2.0, 5.4, 9.0, 6.5, rockLit, 0.38, 0.1],
    // Bệ đá gốc phía dưới lỗ thủng
    [-6.5, 2.2, 1, 7.5, 6.2, 8.5, rockShade, 0.72, 0.08],
    [6.5, 2.2, 1, 7.5, 6.2, 8.5, rockShade, 0.72, -0.08],
    [0, 1.6, 1.5, 9.2, 5.4, 9.0, rockShade, 0.80, 0],
  ];
  flankSpecs.forEach(([x, y, z, rx, ry, rz, mat, taper, rzTilt], idx) => {
    const blk = makeCragBlock(S, { rx, ry, rz, segs: 6, seed: 50 + idx * 4.3, mat, edgeMat: inkEdge, taperTop: taper });
    blk.position.set(x, y, z);
    blk.rotation.z = rzTilt;
    blk.rotation.y = (idx % 5) * 0.35;
    // Giữ toàn bộ khối phụ ngoài tiết diện tròn, kể cả sau khi xoay.
    bounds.setFromObject(blk);
    const clearance = HOLE_R + 0.9;
    if (idx < 8) {
      blk.position.x += x < 0 ? Math.min(0, -clearance - bounds.max.x) : Math.max(0, clearance - bounds.min.x);
    } else if (idx < 13) {
      blk.position.y += Math.max(0, HOLE_Y + clearance - bounds.min.y);
    } else {
      blk.position.y += Math.min(0, HOLE_Y - clearance - bounds.max.y);
    }
    mtnGroup.add(blk);
  });

  // LÕI NÚI ĐẶC (mtnCore): lấp kín hoàn toàn trước khi đấm; nổ biến mất tại MTN_HIT!
  const mtnCore = new THREE.Group();
  const coreSpecs = [
    [-2.0, 14.0, 8.7, 12.6, 22.5, 5.1, rockCore, 0.76],
    [5.0, 11.6, 10.2, 7.9, 15.6, 4.5, rockMid, 0.63],
    [0, 14.5, 1.5, 9.8, 22, 10.5, rockCore, 0.58],
    [-4.5, 13.0, 3.2, 6.8, 18, 7.8, rockLit, 0.52],
    [4.8, 13.5, 2.8, 6.8, 18.5, 7.8, rockMid, 0.54],
    [0, 21.5, 2.5, 7.5, 13, 8.0, rockLit, 0.45],
    [0, 8.0, 4.2, 8.8, 12, 7.5, rockShade, 0.68],
    [-2.5, 16.0, -3.5, 7.5, 19, 8.5, rockMid, 0.52],
    [2.8, 15.5, -3.5, 7.5, 19, 8.5, rockMid, 0.52],
  ];
  coreSpecs.forEach(([x, y, z, rx, ry, rz, mat, taper], idx) => {
    const blk = makeCragBlock(S, { rx, ry, rz, segs: 6, seed: 200 + idx * 5.1, mat, edgeMat: inkEdge, taperTop: taper });
    blk.position.set(x, y, z);
    blk.rotation.y = idx * 0.7;
    mtnCore.add(blk);
  });
  const plug = new THREE.Mesh(new THREE.CylinderGeometry(HOLE_R + 0.72, HOLE_R + 0.72, 5, 48)
    .rotateX(Math.PI / 2), rockCore);
  plug.position.set(0, HOLE_Y, 0);
  plug.userData.noCollide = true;
  mtnCore.add(plug);
  mtnGroup.add(mtnCore);

  // 4. ĐÁ TẢNG SA MẠC KÍN KHỐI RẢI KHẮP MẶT ĐẤT
  const runLane = new THREE.Box3(new THREE.Vector3(-4.5, -Infinity, -8), new THREE.Vector3(4.5, Infinity, 16));
  for (let i = 0; i < 54; i++) {
    const side = i % 2 ? 1 : -1;
    const x = side * (4.8 + h2(i * 3.1, 1.7) * 34);
    const z = 14 - h2(i * 1.9, 5.3) * 56;
    const rk = makeAngularRock(S, {
      rad: 0.45 + h2(i, 8.2) * 1.5,
      sx: 1.3 + h2(i, 2) * 0.7, sy: 0.52 + h2(i, 4) * 0.4, sz: 1.1 + h2(i, 6) * 0.5,
      seed: 300 + i * 3.1,
      mat: i % 3 === 0 ? rockShade : rockMid,
      edgeMat: inkSoft,
    });
    rk.position.set(x, 0.22, z);
    rk.rotation.y = h2(i, 9.1) * Math.PI * 2;
    if (!bounds.setFromObject(rk).intersectsBox(runLane)) g.add(rk);
  }

  // 5. VÒNG MÂY XUNG KÍCH NỞ RỘNG TRÊN ĐỈNH NÚI KHI NỔ
  const haloRing = markFx(new THREE.Mesh(
    new THREE.TorusGeometry(16, 0.85, 10, 48).rotateX(Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0xf4fbff, transparent: true, opacity: 0, fog: false, depthWrite: false })
  ));
  haloRing.position.set(0, 32, -44);
  haloRing.visible = false;
  g.add(haloRing);

  // 6. 65 TẢNG ĐÁ VỠ GÓC CẠNH KÍN KHỐI BẮN TUNG TOÉ!
  const boulders = Array.from({ length: 65 }, (_, i) => {
    const rk = makeAngularRock(S, {
      rad: 0.65 + (i % 6) * 0.45,
      sx: 1.15, sy: 0.85, sz: 1.0,
      seed: 400 + i * 2.3,
      mat: i % 2 ? rockLit : rockShade,
      edgeMat: inkEdge,
    });
    const a = (i / 65) * Math.PI * 2 + h2(i, 3) * 0.4;
    const sx = Math.cos(a) * (1.8 + (i % 5) * 1.9);
    const sy = HOLE_Y + Math.sin(a) * (1.8 + (i % 5) * 1.6);
    const sz = -44 + Math.sin(a * 2) * 3;
    rk.position.set(sx, sy, sz); rk.visible = false; g.add(rk);
    return {
      m: rk, sx, sy, sz,
      vx: Math.cos(a) * (14 + (i % 6) * 5.8),
      vy: Math.sin(a) * 10 + 7 + (i % 5) * 3.4,
      vz: -28 - (i % 5) * 13,
    };
  });

  // 7. 26 ĐÁM BỤI ĐẤT CUỘN BỐC LÊN TỪ CHÂN NÚI & PHÍA SAU LỖ THỦNG (mềm vừa phải để không che mất lỗ thủng!)
  const tex = glowTex(S);
  const dusts = Array.from({ length: 26 }, (_, i) => {
    const sp = markFx(new THREE.Sprite(new THREE.SpriteMaterial({
      map: tex, color: i % 2 ? 0xf2dfc8 : 0xd4b08e, opacity: 0, transparent: true, fog: false, depthWrite: false,
    })));
    const a = (i / 26) * Math.PI * 2;
    sp.position.set(Math.cos(a) * 12, 5 + (i % 4) * 3, -44);
    sp.scale.set(12, 12, 1); sp.visible = false; g.add(sp);
    return { sp, a, isBase: i < 14 };
  });

  return {
    g,
    setExplosion(t, hitT) {
      const exploded = t >= hitT;
      mtnCore.visible = !exploded;
      const dt = Math.max(0, t - hitT);

      const hu = Math.min(1, dt / 4.2);
      haloRing.visible = exploded && hu < 1;
      if (haloRing.visible) {
        haloRing.scale.set(0.6 + hu * 1.7, 1, 0.6 + hu * 1.7);
        haloRing.material.opacity = Math.sin(hu * Math.PI) * 0.85;
      }

      boulders.forEach(b => {
        b.m.visible = exploded && dt < 9.5;
        if (!b.m.visible) return;
        b.m.position.set(
          b.sx + b.vx * dt,
          Math.max(0.5, b.sy + b.vy * dt - 4.2 * dt * dt),
          b.sz + b.vz * dt,
        );
        b.m.rotation.set(dt * 2.6, dt * 2.1, dt * 1.4);
      });

      dusts.forEach((d, i) => {
        const u = Math.min(1, dt / 5.5);
        d.sp.visible = exploded && u < 1;
        if (!d.sp.visible) return;
        if (d.isBase) {
          d.sp.position.set(Math.cos(d.a) * (14 + u * 26), 3.0 + u * 8, -42 + Math.sin(d.a) * 6);
        } else {
          d.sp.position.set(Math.cos(d.a) * (10 + u * 22), HOLE_Y + Math.sin(d.a) * (6 + u * 12), -52 - u * 26);
        }
        d.sp.scale.setScalar(10 + u * 18);
        d.sp.material.opacity = Math.sin(u * Math.PI) * 0.45;
      });
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════════════
// 2. ĐẠI DƯƠNG 3D SÓNG ĐỘNG THẬT SỰ (lưới đỉnh 76x64 + dải bọt sóng vẽ mềm liên tục dọc đỉnh tường nước + đáy biển đá ngầm!)
// ═══════════════════════════════════════════════════════════════════════════════════════
export function buildDynamicOcean(S) {
  const { THREE } = S;
  const g = new THREE.Group();
  S.scene.add(g);

  const waterTex = S.canvasTex(512, 512, (ctx, w, h) => {
    const gr = ctx.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#0d6f8e'); gr.addColorStop(0.5, '#1997b3'); gr.addColorStop(1, '#107c9c');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 200; i++) {
      ctx.fillStyle = i % 4 === 0 ? 'rgba(235,254,255,0.48)' : 'rgba(72,216,228,0.28)';
      ctx.fillRect((i * 71) % w, (i * 37) % h, 28 + (i % 5) * 14, 3 + (i % 3));
    }
  }, [12, 20]);

  const bedTex = S.canvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#3b4a4b'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 120; i++) {
      ctx.fillStyle = i % 2 ? '#293738' : '#526261';
      ctx.beginPath(); ctx.ellipse((i * 67) % w, (i * 43) % h, 18 + (i % 4) * 8, 8 + (i % 3) * 4, 0, 0, Math.PI * 2); ctx.fill();
    }
  }, [6, 18]);
  const seabed = new THREE.Mesh(new THREE.PlaneGeometry(180, 260), S.toon(0xffffff, { map: bedTex }));
  seabed.rotation.x = -Math.PI / 2; seabed.position.set(0, -3.4, -70); seabed.userData.noCollide = true;
  g.add(seabed);

  const bedRockMat = S.toon(0x4b5756);
  const bedEdge = new THREE.LineBasicMaterial({ color: 0x1a2426, transparent: true, opacity: 0.65 });
  for (let i = 0; i < 34; i++) {
    const rk = makeAngularRock(S, {
      rad: 0.8 + h2(i, 4.1) * 1.4,
      sx: 1.5, sy: 0.42, sz: 1.2,
      seed: 500 + i * 2.7, mat: bedRockMat, edgeMat: bedEdge,
    });
    rk.position.set((h2(i, 1.3) - 0.5) * 16, -3.25, 22 - i * 5.2);
    rk.rotation.y = h2(i, 6.2) * Math.PI * 2;
    g.add(rk);
  }

  // Lưới mặt biển ĐỘNG 76×64 đỉnh + vertexColors để TỰ TÔ BỌT TRẮNG NGAY TRÊN ĐỈNH TƯỜNG SÓNG!
  const W = 190, D = 240, SX = 76, SZ = 64;
  const geo = new THREE.PlaneGeometry(W, D, SX, SZ);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  const baseX = new Float32Array(pos.count);
  const baseZ = new Float32Array(pos.count);
  const colArr = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    baseX[i] = pos.getX(i); baseZ[i] = pos.getZ(i);
    colArr[i * 3] = 0.72; colArr[i * 3 + 1] = 0.94; colArr[i * 3 + 2] = 0.98;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colArr, 3));
  const foamAmounts = new THREE.BufferAttribute(new Float32Array(pos.count), 1);
  geo.setAttribute('foamAmount', foamAmounts);

  const seaMat = new THREE.MeshPhongMaterial({
    map: waterTex, vertexColors: true, specular: 0x62c4d6, shininess: 22, side: THREE.DoubleSide,
  });
  // Bọt nổi trên màu texture biển, để đỉnh sóng giữ màu trắng ngay cả trên vùng texture xanh đậm.
  seaMat.onBeforeCompile = shader => {
    shader.vertexShader = 'attribute float foamAmount; varying float vFoamAmount;\n' + shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n vFoamAmount = foamAmount;');
    shader.fragmentShader = 'varying float vFoamAmount;\n' + shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader.replace('#include <color_fragment>',
      '#include <color_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.83, 0.97, 1.0), vFoamAmount);');
  };
  const seaMesh = new THREE.Mesh(geo, seaMat);
  seaMesh.position.set(0, 0, -70);
  seaMesh.userData.noCollide = true;
  g.add(seaMesh);

  const hazeTex = glowTex(S);
  const atmosphericSprite = (color, opacity, additive = false) => {
    const layer = markFx(new THREE.Sprite(new THREE.SpriteMaterial({
      map: hazeTex, color, opacity, transparent: true, depthWrite: false,
      fog: false, toneMapped: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    })));
    g.add(layer);
    return layer;
  };
  const horizon = atmosphericSprite(0xffe4b0, 0.18, true);
  horizon.position.set(12, 4.5, -134);
  horizon.scale.set(124, 23, 1);
  const sunHalo = atmosphericSprite(0xffebc9, 0.16, true);
  sunHalo.position.set(17, 9, -136);
  sunHalo.scale.set(47, 32, 1);

  const mist = Array.from({ length: 24 }, (_, i) => {
    const layer = atmosphericSprite(i % 5 === 0 ? 0xffe1ba : 0xc4edf2, 0);
    return { layer, side: i % 2 ? 1 : -1, z: 19 - i * 5.9, phase: h2(i, 31) * Math.PI * 2 };
  });

  // 220 hạt bọt sóng & màn sương nước phun vút dọc 2 bờ tường sóng
  const sprayCount = 220;
  const sprayGeo = new THREE.BufferGeometry();
  const sprayPos = new Float32Array(sprayCount * 3);
  sprayGeo.setAttribute('position', new THREE.BufferAttribute(sprayPos, 3));
  const sprayMat = new THREE.PointsMaterial({
    map: glowTex(S), color: 0xf4feff, size: 4.8, transparent: true, opacity: 0,
    fog: false, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const spray = markFx(new THREE.Points(sprayGeo, sprayMat));
  spray.frustumCulled = false;
  g.add(spray);

  return {
    g,
    set(t, part = 0, waveFront = 1.0) {
      waterTex.offset.y = -(t * 0.24) % 1;
      waterTex.offset.x = Math.sin(t * 0.35) * 0.04;

      const halfTrench = 11.5 * part;
      const frontZ = 65 - waveFront * 200;
      const col = geo.attributes.color;
      for (let i = 0; i < pos.count; i++) {
        const bx = baseX[i], bz = baseZ[i];
        const naturalWave =
          Math.sin(bx * 0.16 + t * 2.4) * 0.44 +
          Math.cos(bz * 0.14 - t * 3.1) * 0.50 +
          Math.sin((bx + bz) * 0.11 + t * 1.9) * 0.30;

        const localPart = part * (bz > frontZ ? 1.0 : Math.max(0, 1 - (frontZ - bz) / 28));
        if (localPart <= 0.005) {
          pos.setXYZ(i, bx, naturalWave, bz);
          const f = Math.max(0, (naturalWave - 0.55) * 0.5);
          col.setXYZ(i, 0.70 + f * 0.30, 0.92 + f * 0.08, 0.98);
          foamAmounts.setX(i, f * 0.4);
        } else {
          const ax = Math.abs(bx), sgn = bx >= 0 ? 1 : -1;
          const trenchW = 11.5 * localPart;
          let y = naturalWave;
          let foam = 0;
          if (ax < trenchW) {
            const edgeU = ax / Math.max(0.1, trenchW);
            const curlY = Math.pow(edgeU, 4.5) * 13.8 * localPart - 3.35 * (1 - Math.pow(edgeU, 3));
            const overhang = 2.8 * Math.pow(edgeU, 5) * localPart;
            const curlX = sgn * (ax + (1 - edgeU) * 1.2 * localPart - overhang);
            y = curlY + naturalWave * 0.5;
            pos.setXYZ(i, curlX, y, bz);
            foam = Math.pow(edgeU, 6) * 0.93 * localPart;
          } else {
            const distEdge = ax - trenchW;
            const crest = Math.exp(-distEdge * 0.085) * 14.0 * localPart;
            const crestRipple = Math.sin(bz * 0.25 - t * 6.5) * 1.15 * Math.exp(-distEdge * 0.11) * localPart;
            y = naturalWave + crest + crestRipple;
            const overhang = 2.8 * Math.exp(-distEdge * 0.49) * localPart;
            pos.setXYZ(i, bx - sgn * overhang, y, bz);
            // Đỉnh tường sóng tự trắng xoá bọt sóng uốn lượn tự nhiên!
            foam = Math.exp(-distEdge * 0.24) * localPart * (0.85 + 0.15 * Math.sin(bz * 0.4 - t * 7));
          }
          // Chuyển màu mượt từ xanh ngọc lam sâu ở chân tường → trắng bọt sóng rực ở đỉnh tường!
          const r = 0.62 + foam * 0.68;
          const gr = 0.92 + foam * 0.35;
          const b = 0.96 + foam * 0.28;
          col.setXYZ(i, Math.min(1.3, r), Math.min(1.25, gr), Math.min(1.22, b));
          const froth = 0.85 + 0.15 * Math.sin(bz * 1.36 + bx * 0.41 - t * 4.8);
          foamAmounts.setX(i, Math.min(1, foam * 1.36 * froth));
        }
      }
      pos.needsUpdate = true;
      col.needsUpdate = true;
      foamAmounts.needsUpdate = true;
      geo.computeVertexNormals();

      for (const { layer, side, z, phase } of mist) {
        const opened = part * THREE.MathUtils.smoothstep(z + 70 - frontZ, 0, 21);
        layer.visible = opened > 0.005;
        const swell = Math.sin(t * 0.68 + phase);
        layer.position.set(side * (halfTrench * 0.78 + swell * 1.4), -1.75 + opened * (2.35 + swell * 0.95),
          z + Math.sin(t * 0.42 + phase) * 3.8);
        layer.scale.set(14 + opened * 5, 3.3 + opened * 5.2, 1);
        layer.material.opacity = opened * (0.14 + 0.045 * swell);
      }

      sprayMat.opacity = part * 0.9;
      spray.visible = part > 0.02;
      if (spray.visible) {
        const arr = sprayGeo.attributes.position.array;
        for (let i = 0; i < sprayCount; i++) {
          const sgn = i % 2 ? 1 : -1;
          const life = (t * 1.55 + h2(i, 7)) % 1;
          const z = 22 - (i / sprayCount) * 180;
          const x = sgn * (halfTrench + 0.3 + life * 4.8 + Math.sin(i * 3.1) * 1.2);
          const y = 12.6 * part + Math.sin(life * Math.PI) * (5.2 + (i % 4) * 1.3) - life * 2.2;
          arr[i * 3] = x; arr[i * 3 + 1] = y; arr[i * 3 + 2] = z;
        }
        sprayGeo.attributes.position.needsUpdate = true;
      }
    },
  };
}
