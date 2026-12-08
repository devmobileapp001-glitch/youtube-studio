// boot.js — nạp file phim (?film=/đường/dẫn/phim.js), dựng S, gắn window.renderFrame / __check / __stats
import * as THREE from 'three';
import { createStudio } from './studio.js';
const q = new URLSearchParams(location.search);
const film = (await import(q.get('film'))).default;
const S = createStudio(film.studio || {});
const wrapEl = document.getElementById('wrap'); wrapEl.style.width = S.W + 'px'; wrapEl.style.height = S.H + 'px';
S.film = film;
const subEl = document.getElementById('sub');
if (film.subTop) subEl.style.top = film.subTop;
const st = (await film.setup(S)) || {};
const fps = film.fps || 30;

function step(frame) {
  const t = frame / fps;
  film.frame(S, t, st);
  S.people.forEach(p => { if (p.root.visible === false) return; p.tick?.(t, p.wind ?? 1); p.update(); });
  const s = (film.subs || []).find(([a, b]) => t >= a && t < b);
  subEl.textContent = s ? s[2] : '';
  S.scene.updateMatrixWorld(true);
  return t;
}
window.renderFrame = (frame) => { step(frame); S.draw(); };
window.__stats = () => S.idStats(8);      // gọi NGAY sau renderFrame

// ---------- dữ liệu cho kiểm duyệt ----------
const personOf = m => { let o = m; while (o) { if (o.userData.person) return o.userData.person; o = o.parent; } return 0; };
const isSolid = m => m.isMesh && m.visible && m.material && m.material.side !== THREE.BackSide && !m.userData.noCollide && !m.userData.ground
  && m.material.blending !== THREE.AdditiveBlending && !m.material.transparent;
let envMeshes = null;
function envList() {
  if (envMeshes) return envMeshes;
  envMeshes = [];
  S.scene.traverse(m => { if (!isSolid(m) || personOf(m)) return;
    m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox, sz = b.getSize(new THREE.Vector3());
    if (sz.y < 0.05 || Math.max(sz.x, sz.z) > 40) return;            // phẳng / quá lớn (nền) → bỏ
    envMeshes.push(m); });
  return envMeshes;
}
// tên dễ đọc cho vật bối cảnh
const nameOf = m => { let o = m; while (o) { if (o.userData.label) return o.userData.label; o = o.parent; } return 'vật bối cảnh'; };
const inv = new THREE.Matrix4(), lp = new THREE.Vector3();
function insideEnv(pw, m, shrink = 0.04) {
  inv.copy(m.matrixWorld).invert(); lp.copy(pw).applyMatrix4(inv);
  const b = m.geometry.boundingBox, sz = b.getSize(new THREE.Vector3()).multiplyScalar(shrink);
  return lp.x > b.min.x + sz.x && lp.x < b.max.x - sz.x && lp.y > b.min.y + sz.y && lp.y < b.max.y - sz.y && lp.z > b.min.z + sz.z && lp.z < b.max.z - sz.z;
}
const ray = new THREE.Raycaster();
const floatSince = new Map();

// điểm mẫu trên thân một người (thế giới): [tên, điểm, là chân?]
function samples(p) {
  const P = S.PROP, out = [], L = (x, y, z) => p.body.localToWorld(new THREE.Vector3(x, y, z));
  out.push(['hông', L(0, P.hip[1], 0)], ['ngực', L(0, 1.35, 0)], ['đầu', L(0, P.neckY + P.HR * 0.95, 0.02)]);
  [[0.2, 0], [-0.2, 0], [0, 0.17], [0, -0.17]].forEach(([x, z]) => out.push(['thân', L(x, 1.25, z)]));
  p.legs.forEach((g, i) => { const e = g.foot.getWorldPosition(new THREE.Vector3()); out.push([`chân${i}`, e, true]);
    out.push([`gối${i}`, p.body.localToWorld(g.K.clone())]); });
  p.arms.forEach((a, i) => out.push([`tay${i}`, new THREE.Vector3(0, -0.07 * P.hand, 0).applyMatrix4(a.hand.root.matrixWorld)]));
  return out;
}

window.__check = (frame) => {
  const t = step(frame), out = [], P = S.PROP, cam = S.camera;
  const add = (lv, msg) => out.push({ lv, msg });
  const vis = S.people.filter(p => p.root.visible !== false && p.root.parent);
  const ix = p => S.people.indexOf(p);
  const hands = [];
  const inFrame = v => { const n = v.clone().project(cam); return n.z < 1 && Math.abs(n.x) < 1 && Math.abs(n.y) < 1; };
  vis.forEach(p => {
    const pi = ix(p), sc = p.root.scale.x, onScreen = inFrame(p.root.getWorldPosition(new THREE.Vector3()).setY(p.root.position.y + 1.2 * sc));
    // nhân vật "chính trong khung": có mặt và đầu cao > 5% khung (hoặc khai báo person({main: true})) — quần chúng nhỏ/xa không xét che mặt, mép khung
    const hA = p.head.localToWorld(new THREE.Vector3(0, P.HR * 1.9, 0)).project(cam), hB = p.head.localToWorld(new THREE.Vector3()).project(cam);
    const major = (p.opts.main || (p.face && Math.abs(hA.y - hB.y) / 2 > 0.05)) && hB.z < 1;
    // 1) tay: xuyên thân/đầu của CHÍNH MÌNH hoặc NGƯỜI KHÁC
    p.arms.forEach((a, ai) => {
      const c = new THREE.Vector3(0, -0.07 * P.hand, 0).applyMatrix4(a.hand.root.matrixWorld);
      hands.push({ pi, ai, c, sc });
      vis.forEach(o => { const l = o.body.worldToLocal(c.clone()), who = o === p ? '' : ` P${ix(o)}`;
        const rx = P.torsoR * 0.92, rz = P.torsoR * P.torsoZ * 0.92;
        if (l.y > P.hemY && l.y < P.shoulder[1] - 0.05 && (l.x / rx) ** 2 + (l.z / rz) ** 2 < 1) add('loi', `P${pi} tay${ai} xuyên thân${who}`);
        if (l.distanceTo(new THREE.Vector3(0, P.neckY + P.HR * 0.95, 0.02)) < P.HR * 0.85) add('loi', `P${pi} tay${ai} xuyên đầu${who}`); });
      const hp = p.head.getWorldPosition(new THREE.Vector3()).project(cam);
      if (major && Math.abs(hA.y - hB.y) / 2 < 0.16 && Math.max(Math.abs(hp.x), Math.abs(hp.y)) < 0.9) { const n = c.clone().project(cam), m = Math.max(Math.abs(n.x), Math.abs(n.y));
        if (n.z < 1 && m > 0.93 && m < 1.25) add('canh', `P${pi} tay${ai} bị cắt ở mép khung`); }
    });
    // 2) chân lún đất / lơ lửng lâu
    p.legs.forEach((g, li) => { const e = g.foot.getWorldPosition(new THREE.Vector3());
      const sole = e.y - g.ankleH * sc, gy = film.groundAt ? film.groundAt(e.x, e.z, p) : 0, key = pi + '_' + li;
      if (sole < gy - 0.025 * sc) add('loi', `P${pi} chân${li} lún đất d=${(gy - sole).toFixed(3)}`);
      if (sole > gy + 0.06 * sc) { if (!floatSince.has(key)) floatSince.set(key, t); if (t - floatSince.get(key) > 0.7) add('loi', `P${pi} chân${li} lơ lửng > 0,7 s (khai báo groundAt nếu đứng trên bậc)`); }
      else floatSince.delete(key); });
    // 3) xuyên vật thể bối cảnh (đi xuyên nhà, cây, thùng, rào...)
    for (const [nm, pw, foot] of samples(p)) for (const m of envList()) {
      if (foot && m.userData.walkable) continue;
      if (m.userData.walkable && pw.y > m.getWorldPosition(new THREE.Vector3()).y + 0.3 && !insideEnv(pw, m, 0.12)) continue;
      if (insideEnv(pw, m)) { add('loi', `P${pi} ${nm} xuyên ${nameOf(m)}`); break; }
    }
    // 4) mặt bị che (bởi người khác hoặc vật) — chỉ nhân vật có mặt, đang trong khung
    if (major && onScreen) {
      const hc = p.head.localToWorld(new THREE.Vector3(0, P.HR * 0.95, 0.02)), d = hc.distanceTo(cam.position);
      ray.set(cam.position, hc.clone().sub(cam.position).normalize()); ray.far = d; ray.camera = cam;
      const hit = ray.intersectObjects(S.scene.children, true).find(h => h.object.isMesh && h.object.visible && !h.object.userData.ground
        && h.object.material.side !== THREE.BackSide && !h.object.material.transparent && personOf(h.object) !== p.root.userData.person);
      if (hit && hit.distance < d - P.HR * sc * 1.05) { const op = personOf(hit.object);
        add(op ? 'loi' : 'canh', `P${pi} mặt bị ${op ? 'P' + S.people.findIndex(x => x.root.userData.person === op) : nameOf(hit.object)} che`); }
    }
    // 4b) mặt quay đi: nhân vật chính trong cỡ trung/cận mà mặt hướng ra xa máy (> 100°) → thấy gáy thay vì mặt
    if (major && onScreen && Math.abs(hA.y - hB.y) / 2 > 0.12) {
      const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(p.head.getWorldQuaternion(new THREE.Quaternion())).setY(0).normalize();
      const toCam = cam.position.clone().sub(p.head.getWorldPosition(new THREE.Vector3())).setY(0).normalize();
      if (fwd.dot(toCam) < -0.17 && !(film.backOk || []).includes(pi)) add('canh', `P${pi} quay lưng/gáy vào máy trong cỡ trung–cận (khai báo film.backOk nếu cố ý, vd. qua vai)`);
    }
    // 5) đứng che vật quan trọng
    if (onScreen) S.important.forEach(({ obj, name }) => {
      const ob = new THREE.Box3().setFromObject(obj), oc = ob.getCenter(new THREE.Vector3());
      if (p.root.getWorldPosition(new THREE.Vector3()).distanceTo(cam.position) > oc.distanceTo(cam.position)) return;
      const box2 = pts => { const r = [1, 1, -1, -1]; pts.forEach(v => { const n = v.clone().project(cam); r[0] = Math.min(r[0], n.x); r[1] = Math.min(r[1], n.y); r[2] = Math.max(r[2], n.x); r[3] = Math.max(r[3], n.y); }); return r; };
      const corners = []; for (let i = 0; i < 8; i++) corners.push(new THREE.Vector3(i & 1 ? ob.max.x : ob.min.x, i & 2 ? ob.max.y : ob.min.y, i & 4 ? ob.max.z : ob.min.z));
      const A = box2(corners), B = box2(samples(p).map(s => s[1]).concat([p.head.localToWorld(new THREE.Vector3(0, P.HR * 2, 0))]));
      const ix0 = Math.max(0, Math.min(A[2], B[2]) - Math.max(A[0], B[0])), iy0 = Math.max(0, Math.min(A[3], B[3]) - Math.max(A[1], B[1]));
      const fr = ix0 * iy0 / Math.max(1e-6, (A[2] - A[0]) * (A[3] - A[1]));
      if (fr > 0.3) add('canh', `P${pi} đứng che ${name} ${Math.round(fr * 100)}%`);
    });
    if (major && !(film.backOk || []).includes(pi)) { const hd = p.head.getWorldPosition(new THREE.Vector3()).project(cam), m = Math.max(Math.abs(hd.x), Math.abs(hd.y));
      if (hd.z < 1 && m > 0.9 && m < 1.12) add('canh', `P${pi} đầu bị cắt ở mép khung`); }
  });
  // 6) giữa các người: bàn tay xuyên nhau, tay hai người sát nhau, chồng người
  for (let i = 0; i < hands.length; i++) for (let j = i + 1; j < hands.length; j++) {
    const a = hands[i], b = hands[j], d = a.c.distanceTo(b.c);
    if (d < 0.042 * P.hand * Math.min(a.sc, b.sc)) add('loi', `P${a.pi}t${a.ai}–P${b.pi}t${b.ai} bàn tay xuyên nhau d=${d.toFixed(3)}`);
    else if (a.pi !== b.pi && d < 0.11 && !(film.touch || []).includes(`${a.pi}-${b.pi}`)) add('canh', `P${a.pi}t${a.ai}–P${b.pi}t${b.ai} tay hai người sát nhau (khai báo film.touch nếu cố ý) d=${d.toFixed(3)}`);
  }
  for (let i = 0; i < vis.length; i++) for (let j = i + 1; j < vis.length; j++) {
    const A = vis[i], B = vis[j], a = A.root.getWorldPosition(new THREE.Vector3()), b = B.root.getWorldPosition(new THREE.Vector3());
    const d = Math.hypot(a.x - b.x, a.z - b.z), lim = 0.42 * (A.root.scale.x + B.root.scale.x);
    if (Math.abs(a.y - b.y) < 0.5 && d < lim) add('loi', `P${ix(A)}–P${ix(B)} chồng người d=${d.toFixed(2)}`);
  }
  // dữ liệu máy quay: vị trí, hướng, cỡ cảnh (chiều cao đầu lớn nhất trên màn hình), cao độ máy so với mắt
  const dir = cam.getWorldDirection(new THREE.Vector3());
  let headFrac = 0, camRel = 0;
  vis.filter(p => p.face).forEach(p => { const top = p.head.localToWorld(new THREE.Vector3(0, P.HR * 1.9, 0)), bot = p.head.localToWorld(new THREE.Vector3(0, 0, 0));
    const a = top.clone().project(cam), b = bot.clone().project(cam);
    if (a.z < 1 && Math.abs(b.x) < 1 && Math.abs(b.y) < 1.1) { const h = Math.abs(a.y - b.y) / 2; if (h > headFrac) { headFrac = h; camRel = (cam.position.y - top.y) / p.root.scale.x; } } });
  return { t, issues: out, cam: { p: cam.position.toArray(), d: dir.toArray(), fov: cam.fov, headFrac, camRel } };
};
window.__meta = { W: S.W, H: S.H, duration: film.duration || 5, fps, title: film.title || '', single: !!film.single, people: S.people.length, important: S.important.map(i => i.name) };
window.renderFrame(0);
window.__ready = true;
