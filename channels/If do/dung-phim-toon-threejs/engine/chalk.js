// engine/chalk.js — Hiệu ứng giải thích dạng LINE PHẤN TRẮNG (3D phối cảnh & X-ray blueprint) + khung va chạm 2 tông.
// Theo references/ngon-ngu-dung.md mục "Hiệu ứng giải thích" và "Khung va chạm":
//   • chalkOverlay(innerSvg, { w, h, xray, top }): SVG nét phấn trắng vẽ dần (u: 0 → 1) trong 0,7–1,5 s.
//   • chalkRing3D(S, { r, col }): vòng tròn nét đứt phấn trắng đặt trực tiếp trên sàn 3D (markFx, không viền mực).
//   • chalkLine3D(S, { from, to, col }): đoạn/mũi tên phấn trắng trong không gian 3D vẽ dần theo u (0 → 1).
//   • impactFlash(): chớp va chạm 2 tông kem (#efe5cf) / xanh đen (#1c2233) dài 2–4 khung hình.
//   • bioHud(): lưới mắt quét sinh học xanh lam của Kai (Tập 2).
import { overlay, markFx } from './fx.js';

// SVG nét phấn trắng tự vẽ dần (mọi phần tử có class="cd" sẽ tự chạy stroke-dashoffset theo u ∈ [0,1])
export function chalkOverlay(innerSvg, { w = 760, h = 360, xray = false, top = '11%' } = {}) {
  const bg = xray
    ? `<rect x="4" y="4" width="${w - 8}" height="${h - 8}" rx="22" fill="rgba(11,22,42,0.92)" stroke="#e8f2ff" stroke-width="5" stroke-dasharray="14 6"/>
       <g stroke="rgba(130,190,255,0.12)" stroke-width="1">${Array.from({ length: 18 }, (_, i) => `<line x1="${i * 44}" y1="0" x2="${i * 44}" y2="${h}"/>`).join('')}${Array.from({ length: 9 }, (_, i) => `<line x1="0" y1="${i * 44}" x2="${w}" y2="${i * 44}"/>`).join('')}</g>`
    : '';
  const el = overlay(`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="font-family:'Comic Sans MS','Chalkboard SE',Arial,sans-serif;filter:drop-shadow(0 2px 6px rgba(0,0,0,0.85))">${bg}${innerSvg}</svg>`,
    { left: 0, right: 0, top, textAlign: 'center', opacity: 0, pointerEvents: 'none' });
  const paths = [...el.querySelectorAll('.cd')];
  paths.forEach(p => {
    const len = typeof p.getTotalLength === 'function' ? Math.ceil(p.getTotalLength()) : 600;
    p.dataset.len = String(len);
    p.style.strokeDasharray = `${len}`;
    p.style.strokeDashoffset = `${len}`;
  });
  const texts = [...el.querySelectorAll('.ct')];
  return {
    el,
    set(u, op = 1) {
      el.style.opacity = op;
      if (op <= 0.01) return;
      const c = Math.max(0, Math.min(1, u));
      paths.forEach((p, idx) => {
        const len = Number(p.dataset.len || 600);
        const start = (idx / Math.max(1, paths.length)) * 0.35;
        const lu = Math.max(0, Math.min(1, (c - start) / (1 - start)));
        p.style.strokeDashoffset = `${len * (1 - lu)}`;
      });
      texts.forEach((tx, idx) => {
        const st = 0.25 + (idx / Math.max(1, texts.length)) * 0.45;
        tx.style.opacity = Math.max(0, Math.min(1, (c - st) / 0.25));
      });
    },
  };
}

// vòng tròn nét đứt phấn trắng trên mặt sàn 3D (vd. bán kính quét 10 km, vòng sóng 72 Hz)
export function chalkRing3D(S, { r = 2, col = 0xf4f8ff, seg = 64 } = {}) {
  const { THREE } = S;
  const pts = [];
  for (let i = 0; i <= seg; i++) {
    const a = (i / seg) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r));
  }
  const geo = new THREE.BufferGeometry().setFromPoints(pts);
  const mat = new THREE.LineDashedMaterial({ color: col, dashSize: r * 0.16, gapSize: r * 0.09, transparent: true, opacity: 0, fog: false });
  const line = new THREE.Line(geo, mat);
  line.computeLineDistances();
  line.userData.noCollide = true; markFx(line); S.scene.add(line);
  return {
    line,
    set(x, y, z, scale = 1, op = 1, rotY = 0) {
      line.visible = op > 0.01;
      line.position.set(x, y, z); line.scale.setScalar(scale); line.rotation.y = rotY;
      mat.opacity = op;
    },
  };
}

// đường kẻ / mũi tên phấn trắng trong không gian 3D vẽ dần từ A → B (u ∈ [0,1])
export function chalkLine3D(S, { col = 0xf4f8ff } = {}) {
  const { THREE } = S;
  const arr = new Float32Array(6);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
  const mat = new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0, fog: false });
  const line = new THREE.Line(geo, mat);
  line.frustumCulled = false; line.userData.noCollide = true; markFx(line); S.scene.add(line);
  return {
    line,
    set(a, b, u = 1, op = 1) {
      line.visible = op > 0.01 && u > 0.01;
      if (!line.visible) return;
      const c = Math.max(0, Math.min(1, u));
      arr[0] = a[0]; arr[1] = a[1]; arr[2] = a[2];
      arr[3] = a[0] + (b[0] - a[0]) * c; arr[4] = a[1] + (b[1] - a[1]) * c; arr[5] = a[2] + (b[2] - a[2]) * c;
      geo.attributes.position.needsUpdate = true;
      mat.opacity = op;
    },
  };
}

// khung va chạm 2 tông kem (#efe5cf) / xanh đen (#1c2233) dài ~4 khung hình (~0,13 s)
export function impactFlash() {
  const el = overlay('', { left: 0, top: 0, right: 0, bottom: 0, opacity: 0, pointerEvents: 'none', zIndex: 50 });
  return {
    el,
    set(t, hits = []) {
      let col = '', op = 0;
      for (const t0 of hits) {
        const dt = t - t0;
        if (dt >= 0 && dt < 0.065) { col = '#1c2233'; op = 0.88; break; }
        if (dt >= 0.065 && dt < 0.13) { col = '#efe5cf'; op = 0.85; break; }
      }
      el.style.background = col;
      el.style.opacity = op;
    },
  };
}

// HUD Nhãn Quang Quét Sinh Học (Bio-Frequency Scanner của Kai — Tập 2)
export function bioHud() {
  const el = overlay(`<div style="position:fixed;inset:0;pointer-events:none;border:6px solid rgba(110,235,255,0.55);box-shadow:inset 0 0 80px rgba(40,180,255,0.28);font-family:'Courier New',monospace">
    <div id="sw" style="position:absolute;left:0;right:0;height:4px;background:rgba(140,245,255,0.85);box-shadow:0 0 18px #6ef0ff;top:20%"></div>
    <div id="bt" style="position:absolute;left:34px;bottom:140px;color:#8ef6ff;font-size:24px;font-weight:900;text-shadow:0 2px 8px #000"></div></div>`,
    { left: 0, top: 0, right: 0, bottom: 0, opacity: 0, pointerEvents: 'none' });
  return {
    el,
    set(op, t, text = '', warn = false) {
      el.style.opacity = op;
      if (op <= 0.01) return;
      el.querySelector('#sw').style.top = ((t * 48) % 96) + '%';
      const bt = el.querySelector('#bt');
      bt.textContent = text;
      bt.style.color = warn ? '#ff5a4a' : '#8ef6ff';
    },
  };
}
