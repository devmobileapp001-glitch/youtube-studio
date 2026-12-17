// chars/rig3d.js — Hệ thống tạo & diễn xuất Nhân vật 3D có khớp xương cho Three.js (PantheonIF)
import * as THREE from 'three';
import { makeMat, makeCanvasTex, enableShadows } from '../core/stage3d.js';

/**
 * Vẽ khuôn mặt biểu cảm sắc nét lên CanvasTexture 256×256 (tự cập nhật khi đổi expr/blink/mouthOpen/look).
 */
function drawFace2D(ctx, w, h, {
  ink = '#2d2124',
  lash = false,
  expr = 'calm',
  blink = 0,
  mouthOpen = 0,
  lookX = 0,
  lookY = 0,
  blush = true,
} = {}) {
  ctx.clearRect(0, 0, w, h);
  const cx = w * 0.5;
  const eyeY = h * 0.48;
  const eyeDx = w * 0.165;
  const openY = Math.max(0.08, 1 - Math.max(0, Math.min(1, blink)));
  const pxOff = lookX * w * 0.025;
  const pyOff = lookY * h * 0.018;

  // Má hồng mềm
  if (blush || expr === 'shy' || expr === 'happy' || expr === 'smile') {
    ctx.fillStyle = expr === 'shy' ? 'rgba(255, 130, 165, 0.52)' : 'rgba(255, 160, 182, 0.34)';
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(cx + s * eyeDx * 1.18, eyeY + h * 0.13, w * 0.072, h * 0.036, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Hai mắt 3D kiểu anime PantheonIF
  for (const s of [-1, 1]) {
    const ex = cx + s * eyeDx;
    const rx = w * 0.082;
    const ry = h * 0.095 * openY;

    if (openY <= 0.16 || expr === 'happy' || expr === 'laugh') {
      ctx.strokeStyle = ink;
      ctx.lineWidth = w * 0.024;
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (expr === 'happy' || expr === 'laugh') {
        ctx.arc(ex, eyeY + h * 0.02, rx * 0.82, Math.PI * 1.15, Math.PI * 1.85);
      } else {
        ctx.moveTo(ex - rx * 0.85, eyeY);
        ctx.quadraticCurveTo(ex, eyeY + h * 0.02, ex + rx * 0.85, eyeY);
      }
      ctx.stroke();
    } else {
      // Lòng trắng + viền đậm
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = ink;
      ctx.lineWidth = w * 0.020;
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Con ngươi đậm + 2 chấm sáng
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.ellipse(ex + pxOff, eyeY + pyOff, rx * 0.58, ry * 0.66, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex + pxOff - rx * 0.18, eyeY + pyOff - ry * 0.24, rx * 0.20, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ex + pxOff + rx * 0.22, eyeY + pyOff + ry * 0.20, rx * 0.10, 0, Math.PI * 2);
      ctx.fill();

      // Lông mi cho Cleo / nhân vật nữ
      if (lash) {
        ctx.strokeStyle = ink;
        ctx.lineWidth = w * 0.018;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(ex + s * rx * 0.78, eyeY - ry * 0.55);
        ctx.lineTo(ex + s * rx * 1.24, eyeY - ry * 0.86);
        ctx.stroke();
      }
    }

    // Chân mày biểu cảm
    ctx.strokeStyle = ink;
    ctx.lineWidth = w * 0.024;
    ctx.lineCap = 'round';
    const by = eyeY - h * 0.145;
    let tilt = 0;
    if (expr === 'angry' || expr === 'furious') tilt = -s * h * 0.038;
    else if (expr === 'worried' || expr === 'sad') tilt = s * h * 0.032;
    else if (expr === 'shock') tilt = 0;
    ctx.beginPath();
    ctx.moveTo(ex - rx * 0.82, by - tilt - (expr === 'shock' ? h * 0.025 : 0));
    ctx.quadraticCurveTo(ex, by - h * 0.018 - (expr === 'shock' ? h * 0.025 : 0), ex + rx * 0.82, by + tilt - (expr === 'shock' ? h * 0.025 : 0));
    ctx.stroke();
  }

  // Miệng (giữ biểu cảm khi đang nói `mouthOpen > 0`)
  const my = h * 0.69;
  ctx.strokeStyle = ink;
  ctx.fillStyle = '#c45163';
  ctx.lineWidth = w * 0.024;
  ctx.lineCap = 'round';

  if (mouthOpen > 0.12 || expr === 'shock' || expr === 'laugh') {
    const mo = Math.max(mouthOpen, expr === 'shock' ? 0.65 : (expr === 'laugh' ? 0.55 : 0));
    const mw = expr === 'shock' ? w * 0.058 : w * 0.095;
    const mh = h * (0.025 + mo * 0.075);
    ctx.beginPath();
    ctx.ellipse(cx, my, mw, mh, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (expr === 'smile' || expr === 'happy' || expr === 'shy') {
    ctx.beginPath();
    ctx.arc(cx, my - h * 0.02, w * 0.075, Math.PI * 0.18, Math.PI * 0.82);
    ctx.stroke();
  } else if (expr === 'worried' || expr === 'sad' || expr === 'angry' || expr === 'furious') {
    ctx.beginPath();
    ctx.arc(cx, my + h * 0.05, w * 0.068, Math.PI * 1.18, Math.PI * 1.82);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.055, my);
    ctx.lineTo(cx + w * 0.055, my);
    ctx.stroke();
  }
}

/**
 * Tạo tóc 3D theo từng kiểu (`anime` cho Bo, `wavy` cho Cleo, `short`, `bob`, `afro`, `bun`).
 */
function buildHair3D(spec, headR) {
  const g = new THREE.Group();
  const hairMat = makeMat(spec.hairCol || '#253b68', { roughness: 0.44, metalness: 0.06 });
  const style = spec.hair || 'short';

  if (style === 'anime') {
    // Tóc anime xanh dương nhiều lớp chuẩn Bo (chỏm phồng + mái dấu phẩy rủ rõ trên trán + gai tóc 2 bên)
    const hiMat = makeMat(spec.hairHiCol || '#4f86d6', { roughness: 0.38, metalness: 0.08 });
    const cap = new THREE.Mesh(new THREE.SphereGeometry(headR * 1.11, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
    cap.position.set(0, headR * 0.07, -headR * 0.06);
    cap.rotation.x = -0.26;
    g.add(cap);

    // Chỏm phồng sau gáy & đỉnh đầu tạo dáng anime bồng bềnh
    const backMass = new THREE.Mesh(new THREE.SphereGeometry(headR * 1.02, 18, 14), hairMat);
    backMass.scale.set(1.06, 1.04, 0.80);
    backMass.position.set(0, 0.0, -headR * 0.36);
    g.add(backMass);

    // Mái dấu phẩy nhiều lớp rủ nổi rõ ra phía trước trán (tạo điểm nhấn thương hiệu Bo!)
    const bangs = [
      [-0.46, 0.42, 0.82, 0.16, 0.42, 0.12, 0.46, false],
      [-0.18, 0.50, 0.90, 0.17, 0.44, 0.13, 0.24, true],
      [0.14, 0.50, 0.90, 0.18, 0.46, 0.13, -0.22, false],
      [0.44, 0.44, 0.82, 0.16, 0.40, 0.12, -0.44, true],
      [0.64, 0.28, 0.66, 0.14, 0.36, 0.11, -0.58, false],
      [-0.64, 0.28, 0.66, 0.14, 0.36, 0.11, 0.58, false],
    ];
    for (const [bx, by, bz, sx, sy, sz, rz, useHi] of bangs) {
      const lock = new THREE.Mesh(new THREE.ConeGeometry(headR * sx, headR * sy * 1.65, 10), useHi ? hiMat : hairMat);
      lock.position.set(headR * bx, headR * by, headR * bz);
      lock.rotation.set(0.18, 0, Math.PI + rz);
      lock.scale.set(1, 1, sz / sx);
      g.add(lock);
    }
    // Chỏm gai đỉnh đầu (ahoge + lớp tóc vểnh)
    for (const [tx, ty, tz, rz] of [[-0.25, 1.06, -0.05, 0.42], [0.22, 1.08, -0.08, -0.38], [0.0, 1.12, -0.22, 0.12]]) {
      const tuft = new THREE.Mesh(new THREE.ConeGeometry(headR * 0.16, headR * 0.46, 10), hiMat);
      tuft.position.set(headR * tx, headR * ty, headR * tz);
      tuft.rotation.set(-0.25, 0, rz);
      g.add(tuft);
    }
    // 2 lọn mai ôm má cạnh tai
    for (const s of [-1, 1]) {
      const sideLock = new THREE.Mesh(new THREE.ConeGeometry(headR * 0.14, headR * 0.62, 10), hairMat);
      sideLock.position.set(s * headR * 0.96, -headR * 0.04, headR * 0.24);
      sideLock.rotation.set(0.10, 0, Math.PI - s * 0.18);
      g.add(sideLock);
    }
  } else if (style === 'wavy') {
    // Tóc sóng dài nâu hạt dẻ bồng bềnh chuẩn Cleo (mái rẽ ôm má + sóng tóc nhiều tầng mềm mại)
    const hiMat = makeMat(spec.hairHiCol || '#8c5540', { roughness: 0.42, metalness: 0.04 });
    const cap = new THREE.Mesh(new THREE.SphereGeometry(headR * 1.10, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
    cap.position.set(0, headR * 0.06, -headR * 0.06);
    cap.rotation.x = -0.32;
    g.add(cap);

    // Mái rẽ chữ V mềm ôm 2 bên thái dương + má
    for (const s of [-1, 1]) {
      const bang = new THREE.Mesh(new THREE.CapsuleGeometry(headR * 0.16, headR * 0.56, 8, 12), hairMat);
      bang.position.set(s * headR * 0.72, headR * 0.30, headR * 0.54);
      bang.rotation.set(-0.12, s * 0.34, s * 0.44);
      g.add(bang);

      // Lọn tóc xoăn gợn sóng thả 2 bên vai trước
      const cheekWave1 = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.26, 14, 12), hairMat);
      cheekWave1.scale.set(0.85, 1.35, 0.85);
      cheekWave1.position.set(s * headR * 0.88, -headR * 0.32, headR * 0.14);
      g.add(cheekWave1);

      const cheekWave2 = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.24, 14, 12), hiMat);
      cheekWave2.scale.set(0.90, 1.35, 0.82);
      cheekWave2.position.set(s * headR * 0.94, -headR * 0.82, headR * 0.06);
      g.add(cheekWave2);

      const cheekWave3 = new THREE.Mesh(new THREE.ConeGeometry(headR * 0.22, headR * 0.58, 12), hairMat);
      cheekWave3.position.set(s * headR * 0.86, -headR * 1.30, headR * 0.0);
      cheekWave3.rotation.z = Math.PI - s * 0.12;
      g.add(cheekWave3);
    }

    // Dải sóng tóc dày rủ dài phía sau lưng
    const waves = [
      [-0.56, -0.66, -0.58, 0.32, 1.55, false],
      [0.0, -0.72, -0.68, 0.36, 1.66, true],
      [0.56, -0.66, -0.58, 0.32, 1.55, false],
    ];
    for (const [wx, wy, wz, rad, len, useHi] of waves) {
      const strand = new THREE.Mesh(new THREE.CapsuleGeometry(headR * rad, headR * len, 10, 14), useHi ? hiMat : hairMat);
      strand.position.set(headR * wx, headR * wy, headR * wz);
      strand.rotation.x = 0.08;
      g.add(strand);
    }

    // Kẹp hoa hồng 5 cánh chuẩn Cleo
    if (spec.clipCol) {
      const clipGroup = new THREE.Group();
      const petalMat = makeMat(spec.clipCol, { roughness: 0.45 });
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const p = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.085, 10, 8), petalMat);
        p.position.set(Math.cos(a) * headR * 0.095, Math.sin(a) * headR * 0.095, 0);
        p.scale.set(1, 1, 0.55);
        clipGroup.add(p);
      }
      const center = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.06, 10, 8), makeMat('#ffe28a', { roughness: 0.4 }));
      center.position.z = headR * 0.025;
      clipGroup.add(center);
      clipGroup.position.set(-headR * 0.78, headR * 0.36, headR * 0.74);
      clipGroup.rotation.y = -0.55;
      g.add(clipGroup);
    }
  } else if (style === 'afro') {
    const afroMain = new THREE.Mesh(new THREE.SphereGeometry(headR * 1.24, 20, 16), hairMat);
    afroMain.position.set(0, headR * 0.34, -headR * 0.34);
    g.add(afroMain);
  } else if (style === 'bun') {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(headR * 1.06, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.54), hairMat);
    cap.rotation.x = -0.34;
    g.add(cap);
    const bun = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.38, 16, 12), hairMat);
    bun.position.set(0, headR * 1.12, -headR * 0.16);
    g.add(bun);
  } else {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(headR * 1.06, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.54), hairMat);
    cap.position.set(0, headR * 0.04, -headR * 0.05);
    cap.rotation.x = -0.34;
    g.add(cap);
  }

  // Mũ lưỡi trai 3D (khi spec.hat === 'cap', ví dụ Tanner)
  if (spec.hat === 'cap') {
    const capGroup = new THREE.Group();
    const capMat = makeMat(spec.hatCol || '#d9483b', { roughness: 0.72 });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(headR * 1.04, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.48), capMat);
    dome.scale.set(1.02, 0.88, 1.04);
    capGroup.add(dome);
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(headR * 0.92, headR * 0.96, headR * 0.09, 20, 1, false, -Math.PI * 0.42, Math.PI * 0.84), capMat);
    brim.position.set(0, headR * 0.04, headR * 0.36);
    brim.rotation.x = 0.08;
    capGroup.add(brim);
    const topBtn = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.08, 10, 8), capMat);
    topBtn.position.y = headR * 0.92;
    capGroup.add(topBtn);
    capGroup.position.set(0, headR * 0.24, -headR * 0.02);
    capGroup.rotation.x = -0.14;
    g.add(capGroup);
  }

  // Mũ len pom-pom trắng 3D (khi spec.hat === 'beanie')
  if (spec.hat === 'beanie') {
    const hatGroup = new THREE.Group();
    const hatCol = spec.hatCol || '#f6f4f2';
    const hatMat = makeMat(hatCol, { roughness: 0.84 });
    const cuffMat = makeMat(hatCol, { roughness: 0.88 });

    // Chỏm mũ len
    const dome = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.96, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.56), hatMat);
    dome.scale.set(1.06, 0.84, 1.04);
    hatGroup.add(dome);

    // Viền bo gập dày (Torus)
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(headR * 0.94, headR * 0.16, 12, 28), cuffMat);
    cuff.rotation.x = Math.PI * 0.5;
    cuff.position.y = headR * 0.02;
    hatGroup.add(cuff);

    // Cục bông pom-pom tròn xù trên đỉnh
    const pom = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.26, 16, 12), makeMat('#ffffff', { roughness: 0.92 }));
    pom.position.y = headR * 0.94;
    hatGroup.add(pom);

    // Đội cao gọn & nghiêng nhẹ duyên dáng chuẩn thiết kế Cleo
    hatGroup.position.set(headR * 0.04, headR * 0.62, -headR * 0.04);
    hatGroup.rotation.z = -0.10;
    hatGroup.rotation.x = -0.08;
    g.add(hatGroup);
  }

  return g;
}

/**
 * Tạo một nhân vật 3D hoàn chỉnh có đủ khớp xương (root, hips, torso, head, armL/R, legL/R)
 * và API cập nhật biểu cảm khuôn mặt theo thời gian thực.
 */
function createCharacter3D(spec) {
  const scale = spec.sizeScale ?? 1.0;
  const root = new THREE.Group();
  root.name = spec.name || 'Character3D';

  const skinMat = makeMat(spec.skin || '#eed3be', { roughness: 0.55 });
  const torsoMat = makeMat(spec.torso || '#2a2933', { roughness: 0.62 });
  const sleeveMat = makeMat(spec.sleeve || spec.torso || '#efe4cf', { roughness: 0.62 });
  const cuffMat = makeMat(spec.cuff || spec.sleeve || '#e8702a', { roughness: 0.65 });
  const pantsMat = makeMat(spec.pants || '#2b2d3b', { roughness: 0.68 });
  const shoeMat = makeMat(spec.shoe || '#f3ecdf', { roughness: 0.5 });

  // Khớp hông (tâm xoay di chuyển & độ cao đứng chuẩn chạm sàn y = 0)
  const hips = new THREE.Group();
  hips.position.y = 0.80;
  root.add(hips);

  // Thân trên (Torso)
  const torso = new THREE.Group();
  hips.add(torso);
  const torsoW = spec.torsoW ?? 0.24;
  const torsoH = spec.torsoH ?? 0.44;
  const torsoMesh = new THREE.Mesh(new THREE.CapsuleGeometry(torsoW, torsoH * 0.52, 10, 18), torsoMat);
  torsoMesh.position.y = torsoH * 0.55;
  torsoMesh.scale.set(1.0, 1.0, 0.76);
  torso.add(torsoMesh);

  // Chi tiết áo Varsity Bo (sọc bo cam + khóa + chữ B trước ngực)
  if (spec.varsityB) {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(torsoW * 1.01, torsoW * 1.01, 0.055, 20), makeMat('#1f1e27', { roughness: 0.7 }));
    band.position.y = 0.06;
    band.scale.set(1, 1, 0.78);
    torso.add(band);

    const stripe = new THREE.Mesh(new THREE.CylinderGeometry(torsoW * 1.02, torsoW * 1.02, 0.018, 20), makeMat('#f07a2a', { roughness: 0.6 }));
    stripe.position.y = 0.062;
    stripe.scale.set(1, 1, 0.78);
    torso.add(stripe);

    const { tex: bTex } = makeCanvasTex(128, 128, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.font = '900 84px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 14;
      ctx.strokeStyle = '#efe4cf';
      ctx.strokeText('B', w * 0.5, h * 0.52);
      ctx.fillStyle = '#f07a2a';
      ctx.fillText('B', w * 0.5, h * 0.52);
    });
    const bPatch = new THREE.Mesh(
      new THREE.PlaneGeometry(0.14, 0.14),
      new THREE.MeshBasicMaterial({ map: bTex, transparent: true })
    );
    bPatch.position.set(-0.085, torsoH * 0.72, torsoW * 0.78);
    torso.add(bPatch);
  }

  // Chi tiết cardigan + cúc + váy xếp ly 3D cho Cleo
  if (spec.skirtCol) {
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(torsoW * 0.96, torsoW * 0.96, 0.04, 20), makeMat(spec.beltCol || '#b86a82', { roughness: 0.65 }));
    belt.position.y = 0.08;
    belt.scale.set(1, 1, 0.78);
    torso.add(belt);

    // 3 cúc áo cardigan
    const btnMat = makeMat(spec.btnCol || '#fff4e6', { roughness: 0.35 });
    for (let k = 0; k < 3; k++) {
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 8), btnMat);
      btn.position.set(0, torsoH * (0.34 + k * 0.18), torsoW * 0.77);
      torso.add(btn);
    }

    // Váy xếp ly loe 3D
    const skirtMat = makeMat(spec.skirtCol, { roughness: 0.68, side: THREE.DoubleSide });
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(torsoW * 0.92, torsoW * 1.48, 0.34, 20, 1, false), skirtMat);
    skirt.position.y = -0.10;
    skirt.scale.set(1, 1, 0.84);
    hips.add(skirt);
  }

  // Cổ ngắn gọn + Đầu + Khuôn mặt CanvasTexture + Tóc 3D
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.11, 14), skinMat);
  neck.position.y = torsoH + 0.04;
  torso.add(neck);

  const headR = spec.headR ?? 0.31;
  const head = new THREE.Group();
  head.position.y = torsoH + 0.08 + headR * 0.88;
  torso.add(head);

  const headBall = new THREE.Mesh(new THREE.SphereGeometry(headR, 28, 22), skinMat);
  headBall.scale.set(1.0, 0.96, 0.95);
  head.add(headBall);

  // Hai tai nhỏ dễ thương
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.16, 12, 10), skinMat);
    ear.position.set(s * headR * 0.96, -headR * 0.06, 0);
    ear.scale.set(0.6, 1.0, 0.7);
    head.add(ear);
  }

  // Tấm mặt cong ôm sát mặt trước (+Z) của khối cầu đầu (512×512 siêu nét kể cả cận cảnh)
  const faceCanvas = makeCanvasTex(512, 512, (ctx, w, h) => {
    drawFace2D(ctx, w, h, { ink: spec.faceInk || '#2d2124', lash: !!spec.lash });
  });
  faceCanvas.tex.anisotropy = 8;
  const faceMat = new THREE.MeshBasicMaterial({ map: faceCanvas.tex, transparent: true, depthWrite: false });
  const faceGeo = new THREE.SphereGeometry(headR * 1.012, 24, 18, Math.PI * 0.25, Math.PI * 0.50, Math.PI * 0.26, Math.PI * 0.52);
  const faceMesh = new THREE.Mesh(faceGeo, faceMat);
  faceMesh.scale.set(1.0, 0.96, 0.95);
  head.add(faceMesh);

  // Tóc + mũ 3D
  const hair3D = buildHair3D(spec, headR);
  head.add(hair3D);

  // Hai cánh tay có khớp vai + khớp khuỷu liền mạch (không hở khe) + bàn tay
  const buildArm = (side) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * (torsoW + 0.045), torsoH * 0.85, 0);
    torso.add(shoulder);

    const shoulderCap = new THREE.Mesh(new THREE.SphereGeometry(0.064, 12, 10), sleeveMat);
    shoulder.add(shoulderCap);

    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.056, 0.18, 8, 12), sleeveMat);
    upper.position.y = -0.11;
    shoulder.add(upper);

    const elbow = new THREE.Group();
    elbow.position.y = -0.22;
    shoulder.add(elbow);

    const elbowCap = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), sleeveMat);
    elbow.add(elbowCap);

    const fore = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.17, 8, 12), sleeveMat);
    fore.position.y = -0.10;
    elbow.add(fore);

    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.04, 12), cuffMat);
    cuff.position.y = -0.20;
    elbow.add(cuff);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.058, 12, 10), skinMat);
    hand.position.y = -0.25;
    elbow.add(hand);

    return { shoulder, elbow, hand };
  };
  const armL = buildArm(-1);
  const armR = buildArm(1);

  // Hai chân có khớp hông + khớp gối liền mạch + giày
  const buildLeg = (side) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.105, -0.02, 0);
    hips.add(hip);

    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.070, 0.27, 8, 12), pantsMat);
    thigh.position.y = -0.16;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.y = -0.33;
    hip.add(knee);

    const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), pantsMat);
    knee.add(kneeCap);

    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.064, 0.28, 8, 12), pantsMat);
    shin.position.y = -0.17;
    knee.add(shin);

    const shoe = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.12, 8, 12), shoeMat);
    shoe.rotation.x = Math.PI * 0.5;
    shoe.position.set(0, -0.37, 0.045);
    knee.add(shoe);

    return { hip, knee, shoe };
  };
  const legL = buildLeg(-1);
  const legR = buildLeg(1);

  // Đĩa bóng tiếp đất mềm dưới chân (AO contact shadow chống cảm giác nhân vật lơ lửng)
  const aoShadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.34, 24),
    new THREE.MeshBasicMaterial({ color: '#181424', transparent: true, opacity: 0.26, depthWrite: false })
  );
  aoShadow.rotation.x = -Math.PI * 0.5;
  aoShadow.position.y = 0.008;
  root.add(aoShadow);

  root.scale.setScalar(scale);
  enableShadows(root, true, true);

  const lastFace = { key: '' };

  return {
    root,
    parts: { hips, torso, head, armL, armR, legL, legR },
    spec,
    setFace(opts = {}) {
      const expr = opts.expr ?? 'calm';
      const blink = Math.round((opts.blink ?? 0) * 10) / 10;
      const mouthOpen = Math.round((opts.mouthOpen ?? 0) * 10) / 10;
      const lookX = Math.round((opts.lookX ?? 0) * 10) / 10;
      const lookY = Math.round((opts.lookY ?? 0) * 10) / 10;
      const key = `${expr}|${blink}|${mouthOpen}|${lookX}|${lookY}`;
      if (key === lastFace.key) return;
      lastFace.key = key;
      drawFace2D(faceCanvas.ctx, 512, 512, {
        ink: spec.faceInk || '#2d2124',
        lash: !!spec.lash,
        expr,
        blink,
        mouthOpen,
        lookX,
        lookY,
      });
      faceCanvas.tex.needsUpdate = true;
    },
    dispose() {
      faceCanvas.tex.dispose();
      faceMat.dispose();
    },
  };
}

/**
 * Diễn xuất 3D cho nhân vật theo hành động (`idle`, `walk`, `run`, `sit`, `wave`, `talk`, `jump`).
 */
function poseChar3D(char, {
  action = 'idle',
  t = 0,
  x = 0,
  y = 0,
  z = 0,
  rotY = 0,
  headYaw = 0,
  headPitch = 0,
  expr = 'calm',
  blink = 0,
  mouthOpen = 0,
  lookX = 0,
  lookY = 0,
  strideFreq = 4.6,
} = {}) {
  const { root, parts } = char;
  root.position.set(x, y, z);
  root.rotation.y = rotY;

  // Reset nhẹ các khớp
  parts.hips.position.y = 0.80;
  parts.torso.rotation.set(0, 0, 0);
  parts.head.rotation.set(headPitch, headYaw, 0);
  parts.armL.shoulder.rotation.set(0.06, 0, 0.14);
  parts.armL.elbow.rotation.set(-0.22, 0, 0);
  parts.armR.shoulder.rotation.set(0.06, 0, -0.14);
  parts.armR.elbow.rotation.set(-0.22, 0, 0);
  parts.legL.hip.rotation.set(0, 0, 0);
  parts.legL.knee.rotation.set(0, 0, 0);
  parts.legR.hip.rotation.set(0, 0, 0);
  parts.legR.knee.rotation.set(0, 0, 0);

  if (action === 'idle') {
    // Nhịp thở rất nhẹ (KHÔNG lắc lư thân vô nghĩa)
    parts.hips.position.y = 0.80 + Math.sin(t * 2.2) * 0.008;
  } else if (action === 'walk' || action === 'run') {
    const isRun = action === 'run';
    const freq = isRun ? strideFreq * 1.65 : strideFreq;
    const amp = isRun ? 0.78 : 0.48;
    const s = Math.sin(t * freq);
    parts.hips.position.y = 0.80 + Math.abs(Math.cos(t * freq)) * (isRun ? 0.055 : 0.028);
    parts.torso.rotation.x = isRun ? 0.16 : 0.05;
    parts.legL.hip.rotation.x = s * amp;
    parts.legR.hip.rotation.x = -s * amp;
    parts.legL.knee.rotation.x = Math.max(0, -s) * amp * 1.15;
    parts.legR.knee.rotation.x = Math.max(0, s) * amp * 1.15;
    parts.armL.shoulder.rotation.x = -s * amp * 0.85;
    parts.armR.shoulder.rotation.x = s * amp * 0.85;
    parts.armL.elbow.rotation.x = isRun ? -1.05 : -0.38;
    parts.armR.elbow.rotation.x = isRun ? -1.05 : -0.38;
  } else if (action === 'sit') {
    parts.hips.position.y = 0.46;
    parts.legL.hip.rotation.x = -Math.PI * 0.48;
    parts.legR.hip.rotation.x = -Math.PI * 0.48;
    parts.legL.knee.rotation.x = Math.PI * 0.46;
    parts.legR.knee.rotation.x = Math.PI * 0.46;
    parts.armL.shoulder.rotation.x = -0.35;
    parts.armR.shoulder.rotation.x = -0.35;
    parts.armL.elbow.rotation.x = -0.55;
    parts.armR.elbow.rotation.x = -0.55;
  } else if (action === 'wave') {
    parts.armR.shoulder.rotation.set(-0.15, 0, 2.38);
    parts.armR.elbow.rotation.set(-0.22, 0, Math.sin(t * 9.5) * 0.35);
    parts.head.rotation.z = Math.sin(t * 3.0) * 0.06;
  } else if (action === 'talk') {
    parts.armR.shoulder.rotation.set(-0.55 + Math.sin(t * 4.5) * 0.14, 0, -0.25);
    parts.armR.elbow.rotation.set(-0.75 + Math.cos(t * 5.2) * 0.18, 0, 0);
    parts.head.rotation.x = headPitch + Math.sin(t * 4.2) * 0.04;
    if (mouthOpen <= 0) mouthOpen = 0.25 + Math.abs(Math.sin(t * 11)) * 0.45;
  } else if (action === 'jump') {
    const jumpArc = Math.abs(Math.sin(t * 4.2));
    parts.hips.position.y = 0.78 + jumpArc * 0.42;
    parts.armL.shoulder.rotation.z = 2.4;
    parts.armR.shoulder.rotation.z = -2.4;
    parts.legL.knee.rotation.x = jumpArc * 0.6;
    parts.legR.knee.rotation.x = jumpArc * 0.6;
  }

  char.setFace({ expr, blink, mouthOpen, lookX, lookY });
}

export { drawFace2D, createCharacter3D, poseChar3D };
