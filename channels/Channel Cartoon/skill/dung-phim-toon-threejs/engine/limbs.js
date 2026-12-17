// limbs.js — tay, chân, bàn tay chi tiết cho nhân vật u8 (Three.js)
// Tay/chân: MỘT ống liền dựng lại mỗi khung theo khung xương (vai/hông → khuỷu/gối → cổ tay/cổ chân),
//   khớp bo tròn (fillet), mỏm khuỷu / xương bánh chè nhô ra khi gập, nếp gấp tối ở mặt trong khớp,
//   độ dày theo giải phẫu hoạt hình, cổ tay áo / gấu quần / tất là dải màu trên cùng ống.
// Khớp:  vai = dạng (raise) + gập trước (flex) + xoay cánh tay (plane);  khuỷu = bản lề 0–150°;
//        cẳng tay = sấp/ngửa (twist);  cổ tay = gập (wristX) + nghiêng (wristZ);
//        bàn tay 5 ngón × 3 đốt (MCP/PIP/DIP), ngón cái CMC/MCP/IP;  chân = IK 2 khớp, gối chỉ gập về trước,
//        cổ chân giữ bàn chân phẳng + nhón gót (ankle).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const sstep = (a, b, t) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
// nội suy bảng [t, giá trị] mượt
function curve(keys, t) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) {
    const [a, va] = keys[i - 1], [b, vb] = keys[i]; const u = sstep(a, b, t); return va + (vb - va) * u;
  }
  return keys[keys.length - 1][1];
}
const col = c => new THREE.Color(c);

export function initLimbs({ toon, inkMat }) {
  // ---------- ống liền ----------
  const RING = 20;           // số cạnh mỗi vòng
  const BODY = 84;           // số vòng thân ống (nhiều vòng → ranh giới cổ tay áo, gấu quần sắc)
  const CAP = 5;             // số vòng mỗi nắp
  class Tube {
    constructor(ink) {
      const n = (BODY + 2 * CAP) * (RING + 1);
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
      g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
      g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
      const idx = [], rows = BODY + 2 * CAP;
      for (let r = 0; r < rows - 1; r++) for (let k = 0; k < RING; k++) {
        const a = r * (RING + 1) + k, b = a + RING + 1;
        idx.push(a, a + 1, b, b, a + 1, b + 1);
      }
      g.setIndex(idx);
      this.geo = g;
      this.mesh = new THREE.Mesh(g, toon(0xffffff, { vertexColors: true }));
      this.mesh.castShadow = true; this.mesh.receiveShadow = true; this.mesh.frustumCulled = false;
      this.ink = new THREE.Mesh(g, inkMat(ink)); this.ink.frustumCulled = false;
      this.group = new THREE.Group(); this.group.add(this.mesh, this.ink);
    }
    // build(S, K, E, ...) hoặc build([J0, J1, ..., Jn], ...): ống liền qua chuỗi khớp, mỗi khớp giữa được bo tròn.
    // opt.root: chỉ số khớp bắt đầu phần "chính" (t = 0 tại đó; đoạn trước là gốc chìm trong thân, bán kính phình dần).
    // opt.bumpJoint: khớp có mỏm (khuỷu/gối).  opt.fillets: hệ số bo cho từng khớp giữa.
    build(S, K, E, prof, paint, opt) {
      let J;
      if (Array.isArray(S)) { J = S; opt = paint || {}; paint = E; prof = K; } else { J = [S, K, E]; opt = opt || {}; }
      const n = J.length, root = opt.root ?? 0, bj = opt.bumpJoint ?? (root + 1);
      const d = [], len = [];
      for (let i = 0; i < n - 1; i++) { const v = J[i + 1].clone().sub(J[i]); len.push(v.length()); d.push(v.normalize()); }
      const dense = [J[0].clone()], jointIdx = [0];
      for (let i = 1; i < n; i++) {
        if (i < n - 1) {
          const ang = Math.acos(clamp(d[i - 1].dot(d[i]), -1, 1));
          const fk = (opt.fillets && opt.fillets[i] != null) ? opt.fillets[i] : (opt.fillet ?? 0.09) * (0.6 + ang * 0.5);
          const f = Math.min(fk * Math.min(len[i - 1], len[i]), 0.45 * Math.min(len[i - 1], len[i]));
          const A = J[i].clone().addScaledVector(d[i - 1], -f), B = J[i].clone().addScaledVector(d[i], f);
          const P0 = dense[dense.length - 1];
          for (let k = 1; k <= 24; k++) dense.push(P0.clone().lerp(A, k / 24));
          for (let k = 1; k <= 24; k++) { const u = k / 24, a = 1 - u;
            dense.push(V().addScaledVector(A, a * a).addScaledVector(J[i], 2 * a * u).addScaledVector(B, u * u));
            if (k === 12) jointIdx[i] = dense.length - 1; }
        } else {
          const P0 = dense[dense.length - 1];
          for (let k = 1; k <= 24; k++) dense.push(P0.clone().lerp(J[i], k / 24));
          jointIdx[i] = dense.length - 1;
        }
      }
      const acc = [0]; for (let i = 1; i < dense.length; i++) acc.push(acc[i - 1] + dense[i].distanceTo(dense[i - 1]));
      const tot = acc[acc.length - 1], sRoot = acc[jointIdx[root]], main = tot - sRoot;
      const at = sv => { let i = 1; while (i < acc.length - 1 && acc[i] < sv) i++;
        const u = (sv - acc[i - 1]) / Math.max(1e-6, acc[i] - acc[i - 1]); return dense[i - 1].clone().lerp(dense[i], u); };
      // t: 0 tại khớp gốc chính, 1 ở đầu mút; phần gốc chìm có t < 0
      const tOf = sv => (sv - sRoot) / main;
      const pf = prof, pc = paint;
      const R = t => t >= 0 ? pf(t) : pf(0) * (1 + (opt.rootSwell ?? 0.45) * Math.min(1, -t / Math.max(1e-6, sRoot / main)));
      const Cf = t => pc(Math.max(0, t));
      const pts = [], ts = [];
      for (let r = 0; r < BODY; r++) { const sv = r / (BODY - 1) * tot; ts.push(tOf(sv)); pts.push(at(sv)); }
      const tj = tOf(acc[jointIdx[bj]]);
      const d1 = d[bj - 1], d2 = d[bj];
      const bend = Math.acos(clamp(d1.dot(d2), -1, 1));
      prof = R; paint = Cf;
      // mặt trong khớp (để vẽ nếp) và mỏm ngoài (khuỷu/bánh chè)
      const inner = d2.clone().sub(d1); if (inner.lengthSq() < 1e-6) inner.copy(opt.hint || V(0, 0, 1)); inner.normalize();
      const outer = inner.clone().negate();
      const b01 = clamp(bend / 2.2, 0, 1);
      // khung vận chuyển song song (không xoắn)
      const T = [], N = [], Bn = [];
      for (let r = 0; r < BODY; r++) T.push((r < BODY - 1 ? pts[r + 1].clone().sub(pts[r]) : pts[r].clone().sub(pts[r - 1])).normalize());
      let n0 = (opt.ref || V(1, 0, 0)).clone(); n0.addScaledVector(T[0], -n0.dot(T[0]));
      if (n0.lengthSq() < 1e-6) n0 = V(0, 0, 1).addScaledVector(T[0], -T[0].z); n0.normalize();
      N.push(n0); Bn.push(T[0].clone().cross(n0));
      for (let r = 1; r < BODY; r++) {
        const q = new THREE.Quaternion().setFromUnitVectors(T[r - 1], T[r]);
        const n = N[r - 1].clone().applyQuaternion(q); N.push(n); Bn.push(T[r].clone().cross(n));
      }
      const P = this.geo.attributes.position.array, Nm = this.geo.attributes.normal.array, C = this.geo.attributes.color.array;
      let w = 0;
      const ring = (c, n, b, rad, tParam, color, cap, capT, capA) => {
        for (let k = 0; k <= RING; k++) {
          const a = k / RING * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
          const dir = V().addScaledVector(n, ca).addScaledVector(b, sa);
          let rr = rad, cc = color;
          if (!cap) {
            const g = Math.exp(-Math.pow((tParam - tj) / 0.045, 2));
            const o = Math.max(0, dir.dot(outer)), i = Math.max(0, dir.dot(inner));
            rr += rad * (opt.bump ?? 0.28) * b01 * g * o * o * o;            // mỏm khuỷu / bánh chè
            rr -= rad * 0.12 * b01 * g * i * i;                               // mặt trong bị ép
            if (b01 > 0.15 && g > 0.25 && i > 0.75) cc = color.clone().multiplyScalar(1 - 0.35 * b01 * g); // nếp gấp
            if (opt.ringMod) rr *= opt.ringMod(tParam, a);                    // nếp vải theo góc (quần thụng...) — mặc định tắt
            if (opt.colorMod) cc = opt.colorMod(tParam, a, cc);
          }
          const p = c.clone().addScaledVector(dir, rr);
          const nn = cap ? dir.clone().multiplyScalar(Math.sin(capA)).addScaledVector(capT, Math.cos(capA)).normalize() : dir;  // pháp tuyến cầu ở nắp
          P[w * 3] = p.x; P[w * 3 + 1] = p.y; P[w * 3 + 2] = p.z;
          Nm[w * 3] = nn.x; Nm[w * 3 + 1] = nn.y; Nm[w * 3 + 2] = nn.z;
          C[w * 3] = cc.r; C[w * 3 + 1] = cc.g; C[w * 3 + 2] = cc.b; w++;
        }
      };
      const r0 = prof(ts[0]), r1 = prof(1);
      for (let k = 0; k < CAP; k++) { const a = k / CAP * Math.PI / 2;                     // nắp đầu (bán cầu)
        ring(pts[0].clone().addScaledVector(T[0], -r0 * Math.cos(a)), N[0], Bn[0], Math.max(1e-4, r0 * Math.sin(a)), ts[0], paint(0), true, T[0].clone().negate(), a); }
      for (let r = 0; r < BODY; r++) ring(pts[r], N[r], Bn[r], prof(ts[r]), ts[r], paint(ts[r]), false);
      const l = BODY - 1;
      for (let k = CAP - 1; k >= 0; k--) { const a = k / CAP * Math.PI / 2;               // nắp cuối
        ring(pts[l].clone().addScaledVector(T[l], r1 * Math.cos(a)), N[l], Bn[l], Math.max(1e-4, r1 * Math.sin(a)), 1, paint(1), true, T[l], a); }
      this.geo.attributes.position.needsUpdate = true;
      this.geo.attributes.normal.needsUpdate = true;
      this.geo.attributes.color.needsUpdate = true;
      this.geo.computeBoundingSphere();
    }
  }

  // ---------- bàn tay ----------
  // Hệ toạ độ bàn tay phải: ngón chĩa -y, lòng bàn tay hướng +z, ngón cái ở phía -x.
  const POSES = {
    //        ngón:  [MCP, PIP, DIP] × 4 (trỏ, giữa, áp út, út)          ngón cái [dạng, đối, MCP, IP]   xoè
    relax: { f: [[0.35, 0.5, 0.3], [0.45, 0.55, 0.35], [0.55, 0.6, 0.35], [0.65, 0.65, 0.4]], th: [0.35, 0.35, 0.25, 0.2], sp: 0.05 },
    open:  { f: [[0.02, 0.05, 0.04], [0, 0.04, 0.03], [0.03, 0.05, 0.04], [0.06, 0.08, 0.05]], th: [0.85, 0.1, 0.05, 0.05], sp: 0.2 },
    fist:  { f: [[1.45, 1.6, 1.0], [1.5, 1.6, 1.0], [1.5, 1.6, 1.0], [1.45, 1.6, 1.0]], th: [-0.8, 1.25, 0.5, 0.5], sp: 0 },   // 11/12: ngón cái gập ôm ngang trước ngón trỏ–giữa (trước: chĩa ra như xin đi nhờ)
    point: { f: [[0.02, 0.03, 0.02], [1.5, 1.6, 1.0], [1.5, 1.6, 1.0], [1.45, 1.6, 1.0]], th: [0.2, 0.95, 0.65, 0.5], sp: 0.02 },
    flat:  { f: [[0.04, 0.06, 0.04], [0.03, 0.05, 0.04], [0.04, 0.06, 0.04], [0.06, 0.08, 0.05]], th: [0.3, 0.05, 0.05, 0.05], sp: 0.03 },   // bàn tay duỗi phẳng (vỗ tay, chắp tay)
    cup:   { f: [[0.3, 0.3, 0.2], [0.3, 0.3, 0.2], [0.35, 0.3, 0.2], [0.4, 0.35, 0.25]], th: [0.5, 0.4, 0.2, 0.15], sp: 0.04 },
    phone: { f: [[0.62, 0.88, 0.52], [0.66, 0.92, 0.55], [0.7, 0.94, 0.55], [0.76, 0.96, 0.58]], th: [0.46, 0.78, 0.32, 0.24], sp: 0.02 }, // ôm chắc thân điện thoại: 4 ngón quặp lưng, ngón cái đỡ cạnh
  };
  function mixPose(a, b, u) {
    const A = POSES[a] || a, B = POSES[b] || b, L = (x, y) => x + (y - x) * u;
    return { f: A.f.map((r, i) => r.map((v, j) => L(v, B.f[i][j]))), th: A.th.map((v, i) => L(v, B.th[i])), sp: L(A.sp, B.sp) };
  }
  class Hand {
    constructor(color, mirror, size = 1) {
      this.root = new THREE.Group();                 // đặt ở cổ tay, hướng theo cẳng tay
      const g = new THREE.Group(); g.scale.set(mirror ? -size : size, size, size); this.root.add(g);
      const mat = toon(color), INK = 0.0038;
      const part = (geo, parent, ink = INK) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; parent.add(m);
        const o = new THREE.Mesh(geo, inkMat(ink)); parent.add(o); return m; };
      // cổ tay + gan bàn tay (khối bo tròn, mu bàn tay hơi vồng)
      const wrist = part(new THREE.CapsuleGeometry(0.036, 0.02, 4, 10), g); wrist.position.y = -0.01;
      const palm = part(new RoundedBoxGeometry(0.118, 0.112, 0.05, 4, 0.022), g, 0.006); palm.position.set(0.002, -0.07, 0);
      const pad = part(new THREE.SphereGeometry(0.034, 14, 10), g, 0); pad.scale.set(1, 1.25, 0.6); pad.position.set(-0.03, -0.065, 0.018); // ụ ngón cái
      // 4 ngón, mỗi ngón 3 đốt nối bằng khớp (Group) — gập quanh trục x
      const spec = [ // x gốc, chiều dài 3 đốt, bán kính
        [-0.04, [0.04, 0.026, 0.022], 0.0148],
        [-0.013, [0.044, 0.029, 0.023], 0.0152],
        [0.014, [0.041, 0.027, 0.022], 0.0146],
        [0.04, [0.032, 0.021, 0.019], 0.0132],
      ];
      this.fingers = spec.map(([x, lens, r], fi) => {
        const base = new THREE.Group(); base.position.set(x, -0.118 + Math.abs(fi - 1.3) * 0.006, 0.002); g.add(base);
        const joints = []; let parent = base;
        lens.forEach((len, k) => {
          const j = new THREE.Group(); parent.add(j); joints.push(j);
          const rr = r * (1 - k * 0.07);
          const ph = part(new THREE.CapsuleGeometry(rr, len, 4, 10), j); ph.position.y = -len / 2;
          if (k === 2) { const nail = part(new THREE.SphereGeometry(rr * 0.7, 10, 6), j, 0);       // móng (mặt mu)
            nail.scale.set(0.9, 1.2, 0.35); nail.position.set(0, -len * 0.62, -rr * 0.78);
            nail.material = toon(new THREE.Color(color).multiplyScalar(0.93)); }
          const nx = new THREE.Group(); nx.position.y = -len; j.add(nx); parent = nx;
        });
        return { base, joints, x };
      });
      // ngón cái: khớp CMC (dạng + đối) → MCP → IP
      this.thumb = new THREE.Group(); this.thumb.position.set(-0.05, -0.03, 0.01); g.add(this.thumb);
      const tl = [0.036, 0.03, 0.026]; let tp = this.thumb; this.thumbJ = [];
      tl.forEach((len, k) => { const j = new THREE.Group(); if (k) tp.add(j); else tp.add(j); this.thumbJ.push(j);
        const ph = part(new THREE.CapsuleGeometry(0.0175 - k * 0.0012, len, 4, 10), j); ph.position.y = -len / 2;
        if (k === 2) { const nail = part(new THREE.SphereGeometry(0.012, 10, 6), j, 0); nail.scale.set(0.9, 1.2, 0.35);
          nail.position.set(0, -len * 0.6, -0.013); nail.material = toon(new THREE.Color(color).multiplyScalar(0.93)); }
        const nx = new THREE.Group(); nx.position.y = -len; j.add(nx); tp = nx; });
      this.set('relax');
    }
    set(pose) {
      const p = typeof pose === 'string' ? POSES[pose] : pose;
      this.fingers.forEach((f, i) => {
        f.base.rotation.z = (i - 1.5) * p.sp * 0.55;        // xoè ngón
        f.joints.forEach((j, k) => { j.rotation.x = -p.f[i][k]; });  // gập về phía lòng (+z)
      });
      const [ab, op, mcp, ip] = p.th;
      this.thumbJ[0].rotation.set(-op * 0.9, -op * 0.5, -0.35 - ab * 0.9);   // CMC: dạng ra ngoài, đối vào lòng
      this.thumbJ[1].rotation.set(-mcp, 0, 0);
      this.thumbJ[2].rotation.set(-ip, 0, 0);
    }
  }

  // ---------- giày ----------
  function Shoe(color, soleColor = 0xf3eee4) {
    const g = new THREE.Group();
    // geo đã scale sẵn để viền mực dày đều; pos/rot đặt trên group chứa mesh + viền
    const part = (geo, mat, ink, pos, rot = [0, 0, 0], scl) => {
      if (scl) geo.scale(...scl);
      const grp = new THREE.Group(); grp.position.set(...pos); grp.rotation.set(...rot); g.add(grp);
      const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; grp.add(m);
      if (ink) grp.add(new THREE.Mesh(geo, inkMat(ink))); return grp; };
    const cc = k => new THREE.Color(color).multiplyScalar(k);
    part(new THREE.SphereGeometry(1, 28, 18), toon(color), 0.012, [0, -0.035, 0.045], [0, 0, 0], [0.078, 0.062, 0.135]);      // thân giày
    part(new THREE.SphereGeometry(1, 20, 12), toon(cc(1.15)), 0.008, [0, -0.052, 0.135], [0, 0, 0], [0.07, 0.042, 0.06]);    // mũi giày
    part(new THREE.TorusGeometry(0.05, 0.013, 8, 20), toon(cc(0.75)), 0.006, [0, 0.004, -0.012], [Math.PI / 2 - 0.15, 0, 0]); // cổ giày
    part(new RoundedBoxGeometry(0.16, 0.036, 0.31, 3, 0.016), toon(soleColor), 0.012, [0, -0.088, 0.045]);                  // đế
    part(new RoundedBoxGeometry(0.11, 0.05, 0.05, 2, 0.014), toon(cc(0.85)), 0.008, [0, -0.045, -0.075]);                    // gót
    for (let i = 0; i < 3; i++) part(new RoundedBoxGeometry(0.07, 0.01, 0.014, 1, 0.004), toon(0xf6f2ea), 0.004,
      [0, 0.006 - i * 0.012, 0.045 + i * 0.03], [0.55, 0, 0]);                                                                 // dây giày
    return g;
  }

  // ---------- tay ----------
  // s = -1 tay phải (phía -x), +1 tay trái.  Toạ độ trong khung thân (body).
  class Arm {
    constructor({ s, shoulder, sleeve, cuff, skin = 0xf3eff7, L1 = 0.27, L2 = 0.25, r = 1, hand = 1, colliders = [], rootIn = 0.14 }) {
      Object.assign(this, { s, S: shoulder.clone(), L1, L2, r, colliders, rootIn });
      this.tube = new Tube(0.016);
      this.hand = new Hand(skin, s > 0, hand);
      this.c = { sleeve: col(sleeve), cuff: col(cuff ?? new THREE.Color(sleeve).lerp(col(0xffffff), 0.22).getHex()), skin: col(skin) };
      this.ctl = { raise: 0.1, flex: 0, plane: 0, bend: 0.25, twist: 0, wristX: 0, wristZ: 0, pose: 'relax', target: null, hint: null };
      this.group = new THREE.Group(); this.group.add(this.tube.group, this.hand.root);
      // vai: khối tròn của tay áo, lấp chỗ nối với thân
      this.prof = t => this.r * curve([[0, 0.074], [0.16, 0.08], [0.3, 0.074], [0.48, 0.058], [0.56, 0.062], [0.66, 0.064],
        [0.82, 0.052], [0.87, 0.061], [1, 0.06]], t);   // kết thúc bằng cổ tay áo tròn
      this.paint = t => t < 0.85 ? this.c.sleeve : this.c.cuff;
    }
    update() {
      const { s, S, L1, L2 } = this, c = this.ctl;
      let K, E, Q;
      if (c.target) {                                       // IK: đặt cổ tay vào điểm đích, khuỷu theo hướng hint
        const T = c.target.clone().sub(S); const d = clamp(T.length(), 0.05, L1 + L2 - 1e-3); T.setLength(d);
        const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
        const dir = T.clone().normalize(), hint = (c.hint || V(s * 0.6, -0.6, -0.5)).clone();
        hint.addScaledVector(dir, -hint.dot(dir)).normalize();
        K = S.clone().addScaledVector(dir, a).addScaledVector(hint, h); E = S.clone().add(T);
        const fore = E.clone().sub(K).normalize(), up = K.clone().sub(S).normalize();
        let X = fore.clone().cross(up); if (X.lengthSq() < 1e-6) X = V(1, 0, 0); X.normalize();   // trục bản lề khuỷu
        const Y = fore.clone().negate(); X.addScaledVector(Y, -X.dot(Y)).normalize(); const Z = X.clone().cross(Y);
        Q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z));
      } else {                                              // FK: vai (dạng, gập trước, xoay) + khuỷu
        const R = new THREE.Quaternion().setFromEuler(new THREE.Euler(-c.flex, 0, s * c.raise, 'ZXY'));
        const ply = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), s * c.plane);
        const bendQ = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), -clamp(c.bend, 0, 2.6));
        K = S.clone().add(V(0, -L1, 0).applyQuaternion(R));
        Q = R.clone().multiply(ply).multiply(bendQ);
        E = K.clone().add(V(0, -L2, 0).applyQuaternion(Q));
      }
      // va chạm: đẩy khuỷu và cổ tay ra khỏi thân (ellipse) và đầu (cầu) để tay không xuyên người
      this.colliders.forEach(c => [K, E].forEach((P, k) => {
        const pad = (k ? 0.075 : 0.0) + this.r * 0.06;
        if (c.type === 'torso' && P.y > c.y0 && P.y < c.y1) {
          const ax = c.rx + pad, az = c.rz + pad, q = Math.hypot(P.x / ax, P.z / az);
          if (q < 1) { P.x /= q; P.z /= q; if (Math.abs(P.x) < 1e-3) P.x = s * ax; }
        } else if (c.type === 'sphere') {
          const d = P.clone().sub(c.c), rr = c.r + pad; if (d.length() < rr) P.copy(c.c).addScaledVector(d.normalize(), rr);
        }
      }));
      this.K = K; this.E = E;
      // gốc tay áo chìm trong thân (đoạn "xương đòn" A→S), phình dần như bắp vai → mặt tay áo chui liền vào mặt thân áo
      const A = S.clone().add(V(-s * this.rootIn, 0.025, 0));
      this.tube.build([A, S, K, E], this.prof, this.paint, { root: 1, bumpJoint: 2, fillets: [0, 0.55, null], rootSwell: 0.5, hint: V(0, 0, 1), bump: 0.32, ref: V(0, 0, 1), ringMod: this.ringMod, colorMod: this.colorMod });
      // bàn tay: theo cẳng tay, rồi sấp/ngửa, gập/nghiêng cổ tay. Mặc định lòng bàn tay hướng vào thân.
      const hq = Q.clone()
        .multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), -s * Math.PI / 2 + s * c.twist))
        .multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-c.wristX, 0, c.wristZ * s)));
      this.hand.root.position.copy(E).add(V(0, -0.03, 0).applyQuaternion(Q));   // cổ tay ló ra khỏi cổ tay áo
      // điều khiển hướng bàn tay trực tiếp (vỗ tay, chắp tay): c.palm = hướng lòng bàn tay, c.finger = hướng ngón (khung thân)
      if (c.palm && c.finger) {
        const Y = c.finger.clone().normalize().negate(), Z = c.palm.clone(); Z.addScaledVector(Y, -Z.dot(Y)).normalize();
        const X = Y.clone().cross(Z);
        const qo = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z));
        hq.slerp(qo, c.orientW ?? 1);
      }
      this.hand.root.quaternion.copy(hq);
      this.hand.set(typeof c.pose === 'string' ? c.pose : c.pose);
    }
  }

  // ---------- chân ----------
  class Leg {
    constructor({ s, hip, pants, hem, sock = 0xf4f1f6, shoe = 0x3b2a24, L1 = 0.39, L2 = 0.37, bare = false, skin = 0xf3eff7, r = 1, foot = 1 }) {
      Object.assign(this, { s, H: hip.clone(), L1, L2, ankleH: 0.105 * foot });
      this.tube = new Tube(0.018);
      this.foot = new THREE.Group(); const sh = Shoe(shoe); sh.scale.setScalar(foot); this.foot.add(sh);
      this.group = new THREE.Group(); this.group.add(this.tube.group, this.foot);
      const cp = col(bare ? skin : pants), ch = col(hem ?? new THREE.Color(bare ? skin : pants).multiplyScalar(0.82).getHex()), cs = col(sock);
      this.paint = bare ? (t => t < 0.86 ? cp : cs) : (t => t < 0.84 ? cp : t < 0.9 ? ch : cs);
      this.prof = bare
        ? t => r * curve([[0, 0.085], [0.2, 0.08], [0.48, 0.064], [0.6, 0.07], [0.85, 0.056], [0.87, 0.062], [1, 0.06]], t)
        : t => r * curve([[0, 0.108], [0.22, 0.1], [0.49, 0.082], [0.6, 0.086], [0.8, 0.08], [0.845, 0.088], [0.885, 0.088], [0.92, 0.058], [1, 0.056]], t);
      // ctl.foot: vị trí cổ chân trong khung thân (null = đứng thẳng); ankle: gập cổ chân (+ = nhón gót); yaw: xoay bàn chân
      this.ctl = { foot: null, ankle: 0, yaw: 0, ground: null };
    }
    update(groundY) {
      const { H, L1, L2 } = this, c = this.ctl;
      const tgt = c.foot ? c.foot.clone() : V(H.x, groundY + this.ankleH, H.z + 0.01);
      const T = tgt.clone().sub(H); const d = clamp(T.length(), 0.05, L1 + L2 - 2e-3); T.setLength(d);
      const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
      const dir = T.clone().normalize(), hint = V(this.s * 0.12, 0, 1); hint.addScaledVector(dir, -hint.dot(dir)).normalize();
      const K = H.clone().addScaledVector(dir, a).addScaledVector(hint, h), E = H.clone().add(T);
      this.K = K; this.E = E;
      this.tube.build(H, K, E, this.prof, this.paint, { hint: V(0, 0, -1), bump: 0.22, ref: V(1, 0, 0), ringMod: this.ringMod, colorMod: this.colorMod });
      this.foot.position.copy(E);
      // bàn chân: giữ phẳng với mặt đất; ankle > 0 → nhón gót (xoay quanh mũi giày)
      const ang = c.ankle, pivot = V(0, -this.ankleH, 0.17 * this.ankleH / 0.105);
      this.foot.rotation.set(0, c.yaw, 0);
      if (ang) { this.foot.rotation.x = ang; this.foot.position.add(pivot.clone().sub(pivot.clone().applyEuler(new THREE.Euler(ang, c.yaw, 0)))); }
    }
  }
  return { Arm, Leg, Hand, POSES, mixPose };
}
