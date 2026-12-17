// engine/chalk.js — Hiệu ứng giải thích dạng LINE PHẤN TRẮNG (3D phối cảnh & X-ray blueprint) + khung va chạm 2 tông.
// Theo references/ngon-ngu-dung.md mục "Hiệu ứng giải thích" và "Khung va chạm":
//   • chalkOverlay(innerSvg, { w, h, xray, top }): SVG nét phấn trắng vẽ dần (u: 0 → 1) trong 0,7–1,5 s.
//   • chalkRing3D(S, { r, col }): vòng tròn nét đứt phấn trắng đặt trực tiếp trên sàn 3D (markFx, không viền mực).
//   • chalkLine3D(S, { from, to, col }): đoạn/mũi tên phấn trắng trong không gian 3D vẽ dần theo u (0 → 1).
//   • impactFlash(): chớp va chạm 2 tông kem (#efe5cf) / xanh đen (#1c2233) dài 2–4 khung hình.
//   • bioHud(): lưới mắt quét sinh học xanh lam của Kai (Tập 2).
// Bổ sung 11/12/2026 — 4 kiểu nét phấn của u7 (luật 20 trong SKILL.md, references/net-phan.md), NÉT NẰM TRONG CẢNH 3D:
//   • chalkShape(S, strokes, { mode: 'draw' | 'appear' }) — A. bụi tụ thành hình ('appear') / vẽ dần theo thứ tự nét ('draw')
//   • fromTrail(start, pts) — B. vệt chân thành hình: nét 1 bắt đầu ở chân nhân vật rồi uốn thành vật so sánh
//   • chalkDecal(S, { w, h, draw }) — C. chữ/hình phẳng trên đất, cỏ, tường (có phối cảnh, máy trôi lộ thị sai)
//   • chalkMorph(shapes, times) — D. 1 hình phấn đổi tư thế, nhảy khung không nội suy
//   • chalkText(ctx, ...) / chalkStroke(ctx, ...) — vẽ chữ tay, nét phấn có hạt lên canvas của decal
import { overlay, markFx, particles } from './fx.js';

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

// ======================= Bổ sung 11/12/2026: nét phấn u7 trong không gian 3D =======================
const CH = 0xf4f6ff;
const _h = i => { const x = Math.sin(i * 91.7 + 17.3) * 43758.5453; return x - Math.floor(x); };

// 1 nét = ống mảnh (TubeGeometry, 4 cạnh) theo đường cong qua pts; vẽ dần bằng drawRange; mép rung nhẹ cho giống phấn.
function stroke3D(S, pts, { width = 0.035, col = CH, closed = false, wobble = 0.012, seed = 1 } = {}) {
  const { THREE } = S;
  const P = pts.map((p, i) => new THREE.Vector3(p[0] + (_h(seed * 31 + i) - 0.5) * wobble, p[1] + (_h(seed * 57 + i) - 0.5) * wobble, p[2] + (_h(seed * 83 + i) - 0.5) * wobble));
  const curve = new THREE.CatmullRomCurve3(P, closed, 'centripetal');
  const seg = Math.max(24, Math.round(curve.getLength() * 40)), rad = 4;
  const geo = new THREE.TubeGeometry(curve, seg, width / 2, rad, closed);
  const mat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0, depthWrite: false, fog: false });
  const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = 5; markFx(mesh); S.scene.add(mesh);
  const per = rad * 6, len = curve.getLength();
  return {
    mesh, curve, len,
    set(u, op = 1) {
      const c = Math.max(0, Math.min(1, u));
      mesh.visible = op > 0.01 && c > 0.001;
      geo.setDrawRange(0, Math.ceil(seg * c) * per);
      mat.opacity = op * (0.88 + 0.12 * _h(seed));
    },
    tip(u) { return curve.getPointAt(Math.max(0, Math.min(1, u))); },
  };
}

// HÌNH PHẤN nhiều nét (toạ độ THẾ GIỚI, cùng tỉ lệ người thật — hình người phấn cao ≈ 2,4 như person()).
// strokes = [[ [x,y,z], ... ], ...] theo THỨ TỰ VẼ (nét chốt — bánh xe, thanh tạ — để CUỐI).
// mode 'draw'  : vẽ liền tay từng nét theo độ dài, có bụi rơi ở đầu bút (u: 0→1 trong 0,7–1,5 s, khớp từ khoá lời dẫn)
// mode 'appear': A. bụi trắng rơi từ trên xuống tụ vào nét, hình hiện từ dưới lên trong ~0,5 s
export function chalkShape(S, strokes, { mode = 'draw', width = 0.035, col = CH, dust = 60, closed = [] } = {}) {
  const st = strokes.map((pts, i) => stroke3D(S, pts, { width, col, closed: closed.includes(i), seed: i + 1 }));
  const total = st.reduce((a, s) => a + s.len, 0);
  let acc = 0; const span = st.map(s => { const a = acc / total; acc += s.len; return [a, acc / total]; });
  const ys = st.flatMap(s => [0, 0.5, 1].map(k => s.tip(k).y)), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const dp = dust ? particles(S, dust, { color: col, size: 0.06 }) : null;
  return {
    strokes: st,
    set(u, op = 1, t = 0) {
      const c = Math.max(0, Math.min(1, u));
      if (mode === 'appear') {
        st.forEach((s, i) => { const yb = (s.tip(0).y + s.tip(1).y) / 2, k = (yb - y0) / Math.max(0.01, y1 - y0); s.set(1, op * Math.max(0, Math.min(1, (c - k * 0.5) / 0.35))); });
      } else st.forEach((s, i) => s.set((c - span[i][0]) / Math.max(1e-4, span[i][1] - span[i][0]), op));
      if (!dp) return;
      dp.set(i => {
        const r = _h(i * 7.1), si = Math.floor(_h(i * 3.3) * st.length), s = st[si];
        if (mode === 'appear') {               // hạt rơi từ trên xuống, tới nét thì tắt
          const target = s.tip(r), fall = 1 - Math.max(0, Math.min(1, (c * 1.4 - r * 0.4)));
          return [target.x + (_h(i) - 0.5) * 0.05, target.y + fall * 1.2, target.z, op * (c > 0.02 && c < 0.98 ? 0.9 * (1 - fall * 0.3) : 0.25 * (1 - c))];
        }
        const sp = span[si], lu = (c - sp[0]) / Math.max(1e-4, sp[1] - sp[0]);   // bụi quanh đầu bút của nét đang vẽ
        const back = r * 0.25, p = s.tip(Math.max(0, Math.min(1, lu - back)));
        const age = back * 4, on = lu > 0 && lu < 1.15 ? 1 : 0;
        return [p.x + (_h(i * 2) - 0.5) * 0.12, p.y - age * 0.25 + (_h(i * 5) - 0.5) * 0.06, p.z + (_h(i * 9) - 0.5) * 0.12, op * on * (1 - age) * (0.5 + 0.5 * Math.sin(t * 20 + i))];
      });
    },
  };
}

// B. VỆT CHÂN THÀNH HÌNH: nối vị trí chân nhân vật (start) vào điểm đầu của đường viền vật so sánh → 1 nét liền.
export function fromTrail(start, pts, n = 6) {
  const a = pts[0], lead = [];
  for (let i = 0; i < n; i++) { const k = i / n; lead.push([start[0] + (a[0] - start[0]) * k, (start[1] ?? 0.03) + (a[1] - (start[1] ?? 0.03)) * k * k, start[2] + (a[2] - start[2]) * k]); }
  return [...lead, ...pts];
}

// D. BIẾN HÌNH: shapes = [chalkShape...], times = [t0, t1, ...] mốc đổi; giữ nguyên tư thế, nhảy cứng (u7: mỗi tư thế ~0,5 s).
export function chalkMorph(shapes, times) {
  return { set(t, op = 1) { let k = -1; times.forEach((tt, i) => { if (t >= tt) k = i; }); shapes.forEach((s, i) => s.set(i === k ? 1 : 0, i === k ? op : 0, t)); } };
}

// ----- vẽ lên canvas kiểu phấn (dùng cho chalkDecal) -----
// nét phấn: nhiều lượt nét mảnh lệch nhau + lỗ hạt → mép không đều, có chỗ thưa
export function chalkStroke(ctx, pts, { w = 10, col = '#f4f6ff', u = 1 } = {}) {
  const n = Math.max(2, Math.ceil(pts.length * Math.max(0, Math.min(1, u))));
  ctx.save(); ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let pass = 0; pass < 3; pass++) {
    ctx.globalAlpha = [0.9, 0.5, 0.35][pass]; ctx.lineWidth = w * [1, 0.7, 1.25][pass];
    ctx.beginPath(); for (let i = 0; i < n; i++) { const j = (pass + 1) * 0.9; const x = pts[i][0] + (_h(i * 13 + pass) - 0.5) * j, y = pts[i][1] + (_h(i * 29 + pass) - 0.5) * j; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
  }
  ctx.restore();
}
// chữ tay kiểu phấn (font tròn, viền lem). Chữ số to, đơn vị nhỏ (u7: "98" to gấp ~2 lần "METERS").
export function chalkText(ctx, text, x, y, size = 120, { col = '#f4f6ff', align = 'center', rot = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.font = `700 ${size}px 'Chalkboard SE','Comic Sans MS',sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = col;
  for (let k = 0; k < 4; k++) { ctx.globalAlpha = [0.85, 0.45, 0.35, 0.3][k]; ctx.fillText(text, (_h(k) - 0.5) * size * 0.03, (_h(k + 9) - 0.5) * size * 0.03); }
  ctx.restore();
}
function grain(ctx, W, H, k = 0.28) {         // đục lỗ hạt → phấn trên nền nhám (cỏ, đất xuyên qua)
  ctx.save(); ctx.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < W * H * 0.004; i++) { ctx.globalAlpha = k * _h(i * 1.7); const s = 1 + 2.5 * _h(i * 2.3); ctx.fillRect(_h(i * 3.1) * W, _h(i * 4.7) * H, s, s); }
  ctx.restore();
}

// C. DECAL PHẤN nằm trên mặt phẳng (mặc định nằm ngang trên đất). w,h = kích thước thế giới (m).
// draw(ctx, W, H, u) vẽ bằng chalkText/chalkStroke; u để vẽ dần (u7 thường hiện SẴN khi cắt vào → set(1)).
// Đặt: d.mesh.position.set(x, 0.012, z); d.mesh.rotation.z = góc xoay trên mặt đất. Tường: d.mesh.rotation.x = 0 rồi xoay y.
export function chalkDecal(S, { w = 3, h = 1.5, draw, res = 256, col = CH } = {}) {
  const { THREE } = S, W = Math.round(w * res), H = Math.round(h * res);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const ctx = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); mesh.rotation.x = -Math.PI / 2; mesh.renderOrder = 4; markFx(mesh); S.scene.add(mesh);
  let last = -1;
  return {
    mesh,
    set(u = 1, op = 1) {
      mesh.visible = op > 0.01; mat.opacity = op;
      const q = Math.round(Math.max(0, Math.min(1, u)) * 30) / 30;   // vẽ lại tối đa 30 bước
      if (q === last || !mesh.visible) return; last = q;
      ctx.clearRect(0, 0, W, H); draw(ctx, W, H, q); grain(ctx, W, H); tex.needsUpdate = true;
    },
  };
}
