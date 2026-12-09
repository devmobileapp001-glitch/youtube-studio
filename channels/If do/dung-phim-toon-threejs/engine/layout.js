// layout.js — BẢN ĐỒ BỐI CẢNH (09/12/2026, luật 17): ghi nhớ toạ độ mọi vật đã dựng (tường, bàn ghế, xe, nhà, cây…)
// để ĐẶT nhân vật, tay, chân theo bản đồ ngay từ đầu, không đoán rồi chờ bộ kiểm duyệt bắt lỗi xuyên.
// Gọi trong setup() SAU KHI dựng xong bối cảnh (và trước khi đặt người):
//   const M = banDo(S);                    // quét scene → danh sách hộp va chạm (AABB thế giới) theo tên vật
//   M.trong(x, z, r)                       // true nếu hình tròn bán kính r tại (x, z) không chạm vật nào (đứng được)
//   M.choTrong(x, z, r)                    // điểm trống gần nhất quanh (x, z) → [x, z]
//   M.matTren(x, z)                        // độ cao mặt trên cao nhất tại (x, z) (bàn, ghế, bậc) → đặt tay/mông lên
//   M.dayRa(p, pad)                        // Vector3 thế giới: đẩy điểm ra khỏi vật (đích tay IK, điểm chân) — trả về điểm mới
//   M.vatGan(x, z, R)                      // các vật trong bán kính R (để biết quanh chỗ đứng có gì)
// Vật động (xe chạy, đồ bay, người) KHÔNG nằm trong bản đồ: gắn userData.dynamic = true hoặc gọi banDo sau khi đã đặt chúng ở vị trí dừng.
// render.mjs <phim.js> bando  → ghi <phim>.bando.md (bảng toạ độ) + .bando.png (sơ đồ nhìn từ trên, có vị trí người lúc t=0).
import * as THREE from 'three';

const personOf = m => { let o = m; while (o) { if (o.userData.person) return 1; o = o.parent; } return 0; };
const nameOf = m => { let o = m; while (o) { if (o.userData.label) return o.userData.label; o = o.parent; } return 'vật'; };
const flagUp = (m, k) => { let o = m; while (o) { if (o.userData[k]) return true; o = o.parent; } return false; };

export function banDo(S, { ignore = [] } = {}) {
  S.scene.updateMatrixWorld(true);
  const items = [];
  S.scene.traverse(m => {
    if (!m.isMesh || !m.visible || !m.material || m.userData.ground || m.userData.backdrop || personOf(m)) return;
    if (flagUp(m, 'noCollide') || flagUp(m, 'dynamic') || m.material.transparent || m.material.blending === THREE.AdditiveBlending || m.material.side === THREE.BackSide) return;
    if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
    const b = m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld), sz = b.getSize(new THREE.Vector3());
    if (sz.y < 0.05 || Math.max(sz.x, sz.z) > 40) return;                         // phẳng (vạch sơn, thảm) hoặc nền khổng lồ
    const name = nameOf(m); if (ignore.includes(name)) return;
    items.push({ name, box: b, walk: flagUp(m, 'walkable') });
  });
  // gộp theo tên + chồng lấn → mỗi "vật" một hộp tổng (để in bảng), vẫn giữ hộp từng mảnh để tra va chạm chính xác
  const groups = [];
  items.forEach(it => { const area = b => (b.max.x - b.min.x) * (b.max.z - b.min.z) + 1e-3;
    const g = groups.find(g => { if (g.name !== it.name || !g.box.clone().expandByScalar(0.05).intersectsBox(it.box)) return false;
      const u = g.box.clone().union(it.box); return area(u) <= 1.6 * (area(g.box) + area(it.box)); });   // không gộp 4 bức tường thành 1 hộp phủ cả phòng
    if (g) { g.box.union(it.box); g.n++; g.walk = g.walk && it.walk; } else groups.push({ name: it.name, box: it.box.clone(), n: 1, walk: it.walk }); });
  const hit2D = (b, x, z, r) => { const dx = Math.max(b.min.x - x, 0, x - b.max.x), dz = Math.max(b.min.z - z, 0, z - b.max.z); return dx * dx + dz * dz < r * r; };
  const M = {
    items, groups,
    // đứng được: không chạm vật cao hơn 0,25 m (bậc thấp/walkable thì được đứng lên)
    trong(x, z, r = 0.35, yFeet = 0) { return !items.some(it => !it.walk && it.box.max.y > yFeet + 0.25 && it.box.min.y < yFeet + 1.9 && hit2D(it.box, x, z, r)); },
    vuong(x, z, r = 0.35, yFeet = 0) { return items.filter(it => !it.walk && it.box.max.y > yFeet + 0.25 && it.box.min.y < yFeet + 1.9 && hit2D(it.box, x, z, r)).map(it => it.name); },
    choTrong(x, z, r = 0.35, maxR = 6) { if (M.trong(x, z, r)) return [x, z];
      for (let d = 0.1; d <= maxR; d += 0.1) for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; if (M.trong(px, pz, r)) return [px, pz]; }
      return [x, z]; },
    matTren(x, z, yMax = 99) { let y = 0; items.forEach(it => { if (x > it.box.min.x && x < it.box.max.x && z > it.box.min.z && z < it.box.max.z && it.box.max.y <= yMax) y = Math.max(y, it.box.max.y); }); return y; },
    dayRa(p, pad = 0.04) { const q = p.clone();
      for (let iter = 0; iter < 3; iter++) items.forEach(it => { const b = it.box;
        if (q.x > b.min.x - pad && q.x < b.max.x + pad && q.y > b.min.y - pad && q.y < b.max.y + pad && q.z > b.min.z - pad && q.z < b.max.z + pad) {
          const opts = [[b.max.y + pad - q.y, 'y'], [b.min.x - pad - q.x, 'x'], [b.max.x + pad - q.x, 'x'], [b.min.z - pad - q.z, 'z'], [b.max.z + pad - q.z, 'z']];   // không đẩy xuống dưới vật
          const [d, ax] = opts.reduce((a, c) => Math.abs(c[0]) < Math.abs(a[0]) ? c : a); q[ax] += d; } });
      return q; },
    vatGan(x, z, R = 2) { return groups.filter(g => hit2D(g.box, x, z, R)).map(g => g.name); },
    bang() { return groups.map(g => ({ name: g.name, n: g.n, walk: g.walk, x: [+g.box.min.x.toFixed(2), +g.box.max.x.toFixed(2)], y: [+g.box.min.y.toFixed(2), +g.box.max.y.toFixed(2)], z: [+g.box.min.z.toFixed(2), +g.box.max.z.toFixed(2)] })); },
  };
  S.banDo = M;
  return M;
}
