// Quảng trường đêm cho cảnh đổ bộ. Mặt đường nằm ở y = 0, đại lộ chạy dọc trục x.
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { glowTex, markFx } from '../fx.js';
import { acUnit, sedan } from '../props.js';

function noise(i, seed) {
  const value = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

function fracture(ctx, x, y, length, seed) {
  const dx = length * (noise(seed, 3) - 0.5);
  const dy = length * (noise(seed, 7) - 0.5);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + dx * 0.27, y + dy * 0.43);
  ctx.lineTo(x + dx * 0.66 - 4, y + dy * 0.56);
  ctx.lineTo(x + dx, y + dy);
  ctx.moveTo(x + dx * 0.27, y + dy * 0.43);
  ctx.lineTo(x + dx * 0.34 + 9, y + dy * 0.63 - 5);
  ctx.stroke();
}

function paving(S, concrete, repeat) {
  return S.canvasTex(512, 256, (ctx, w, h) => {
    ctx.fillStyle = concrete ? '#626778' : '#353848';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 1800; i++) {
      ctx.fillStyle = i % 3 ? 'rgba(180,194,211,0.14)' : 'rgba(13,15,23,0.24)';
      ctx.fillRect(noise(i, 1) * w, noise(i, 2) * h, 1 + noise(i, 3) * 3, 1 + i % 2);
    }
    if (concrete) {
      ctx.fillStyle = '#414650';
      for (let x = 0; x < w; x += 128) ctx.fillRect(x, 0, 3, h);
      for (let y = 0; y < h; y += 128) ctx.fillRect(0, y, w, 3);
      ctx.fillStyle = '#818695';
      for (let x = 3; x < w; x += 128) ctx.fillRect(x, 0, 1, h);
    } else {
      ctx.fillStyle = 'rgba(18,20,30,0.4)';
      ctx.fillRect(80, 48, 105, 58);
      ctx.fillRect(310, 155, 147, 55);
    }
    ctx.strokeStyle = concrete ? '#393d48' : '#222432';
    ctx.lineWidth = concrete ? 2 : 3;
    for (let i = 0; i < 12; i++) fracture(ctx, noise(i, 6) * w, noise(i, 8) * h, 120, i);
  }, repeat);
}

function facade(S, cols, rows, seed, wall) {
  const palette = ['#ffbc71', '#ffe0a6', '#9edbf0', '#789eef'];
  const draw = (ctx, w, h, emissive) => {
    const bay = w / cols, floor = h / rows;
    ctx.fillStyle = emissive ? '#000' : wall;
    ctx.fillRect(0, 0, w, h);
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const i = row * cols + col;
        const x = col * bay, y = row * floor;
        const lit = noise(i, seed) > 0.38;
        if (!emissive) {
          ctx.fillStyle = '#1f2637';
          ctx.fillRect(x + bay * 0.10, y + floor * 0.13, bay * 0.80, floor * 0.70);
          ctx.fillStyle = '#49566c';
          ctx.fillRect(x + bay * 0.10, y + floor * 0.83, bay * 0.80, floor * 0.08);
        }
        ctx.fillStyle = emissive ? (lit ? palette[Math.floor(noise(i, seed + 5) * palette.length)] : '#000') : '#18253b';
        ctx.fillRect(x + bay * 0.17, y + floor * 0.21, bay * 0.66, floor * 0.53);
        ctx.fillStyle = emissive ? 'rgba(0,0,0,0.35)' : '#2e425b';
        ctx.fillRect(x + bay * 0.17, y + floor * 0.23, bay * 0.66, floor * 0.12);
        ctx.fillStyle = emissive ? '#000' : '#414c60';
        ctx.fillRect(x + bay * 0.48, y + floor * 0.21, Math.max(1, bay * 0.045), floor * 0.53);
      }
    }
  };
  return S.toon(0xffffff, {
    map: S.canvasTex(256, 512, (ctx, w, h) => draw(ctx, w, h, false)),
    emissiveMap: S.canvasTex(256, 512, (ctx, w, h) => draw(ctx, w, h, true)),
    emissive: 0xffffff,
  });
}

export function buildNightBlackoutCity(S) {
  const { THREE } = S;
  const g = new THREE.Group();
  g.name = 'Night blackout city';
  const decor = new THREE.Group();
  g.add(decor);
  const windows = [], lamps = [];
  const metal = S.toon(0x444e65);
  const trim = S.toon(0x4b556d);
  const curb = S.toon(0x9598a3);
  const stripe = S.toon(0xd5d8cc);
  const amber = S.toon(0xbe9856);

  const place = (parent, geometry, material, x, y, z) => {
    const m = new THREE.Mesh(geometry, material);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };
  const box = (parent, mat, w, h, d, x, y, z) =>
    place(parent, new THREE.BoxGeometry(w, h, d), mat, x, y, z);
  const flat = (parent, mat, w, d, x, y, z) => {
    const m = place(parent, new THREE.PlaneGeometry(w, d), mat, x, y, z);
    m.rotation.x = -Math.PI / 2;
    return m;
  };
  const ground = (mat, w, d, x, y, z) => {
    const m = flat(g, mat, w, d, x, y, z);
    m.receiveShadow = true;
    m.userData.ground = true;
  };

  ground(S.toon(0xffffff, { map: paving(S, false, [20, 32]) }), 180, 180, 0, 0, 0);
  const sidewalk = S.toon(0xffffff, { map: paving(S, true, [19, 2]) });
  for (const side of [-1, 1]) {
    ground(sidewalk, 152, 7.8, 0, 0.13, side * 12.2);
    box(decor, curb, 152, 0.15, 0.22, 0, 0.075, side * 8.3);
    for (let x = -32; x <= 32; x += 4) {
      flat(decor, stripe, 2.6, 0.08, x, 0.012, side * 7.8);
    }
  }
  for (const x of [-18, 10.2]) {
    for (let z = -7.2; z <= 7.2; z += 1.6) flat(decor, stripe, 2.3, 0.78, x, 0.014, z);
    flat(decor, stripe, 0.14, 15, x + (x < 0 ? -2.2 : 2.2), 0.012, 0);
  }
  for (let x = -46; x <= 46; x += 5.3) {
    flat(decor, amber, 2.8, 0.10, x, 0.011, -0.15);
    flat(decor, amber, 2.8, 0.10, x, 0.011, 0.15);
  }

  // Khối đế, thân tháp và tầng kỹ thuật giật cấp, với họa tiết kính riêng từng tầng.
  const towers = [
    [-26, -22, 11.6, 11, 28], [-12, -28, 10, 12.5, 34],
    [11, -30, 11.5, 10, 30], [25, -22, 11, 12, 24],
    [-34, -3, 10, 13, 22], [34, -3, 9.4, 13, 21],
    [-21, -48, 12, 12, 41], [19, -47, 13, 11, 37],
  ];
  const walls = ['#42465a', '#364255', '#3e455c', '#4b4457'];
  towers.forEach(([x, z, w, d, h], i) => {
    const tower = new THREE.Group();
    tower.name = 'Tower ' + (i + 1);
    tower.position.set(x, 0, z);
    decor.add(tower);
    const tiers = [[1, 1, h * 0.24, 0, 0], [0.84, 0.82, h * 0.55, 0, -0.35],
      [0.62, 0.64, h * 0.21, (i % 2 ? -1 : 1) * w * 0.075, -0.45]];
    let y = 0;
    tiers.forEach(([sx, sz, height, ox, oz], j) => {
      const width = w * sx, depth = d * sz;
      const glass = facade(S, Math.max(3, Math.round(width / 1.35)),
        Math.max(2, Math.round(height / 1.95)), 11 + i * 3 + j, walls[i % walls.length]);
      windows.push({ material: glass, phase: i * 1.81 + j * 0.55 });
      box(tower, [glass, glass, trim, trim, glass, glass], width, height, depth, ox, y + height / 2, oz);
      for (const side of [-1, 1]) {
        box(tower, trim, 0.22, height, 0.22, ox + side * width / 2, y + height / 2, oz + depth / 2);
        box(tower, trim, 0.22, height, 0.22, ox + side * width / 2, y + height / 2, oz - depth / 2);
      }
      y += height;
      box(tower, trim, width + 0.42, 0.28, depth + 0.42, ox, y, oz);
      box(tower, metal, width + 0.18, 0.12, depth + 0.18, ox, y + 0.18, oz);
    });
    const entry = S.toon(0x26384e);
    box(tower, trim, 3.3, 3.2, 0.29, 0, 1.6, d / 2);
    box(tower, entry, 2.6, 2.65, 0.31, 0, 1.4, d / 2);
    box(tower, metal, 3.8, 0.20, 1.15, 0, 3.15, d / 2 + 0.4);
    for (const dx of [-1.35, 0.55]) {
      const unit = acUnit(S, dx, -0.4, 0.1, 1.25);
      unit.position.y = y + 0.24;
      tower.add(unit);
    }
    place(tower, new THREE.CylinderGeometry(0.035, 0.09, 3.5, 8), metal, w * 0.13, y + 1.95, -1.65);
    box(tower, trim, 1.2, 0.07, 0.07, w * 0.13, y + 2.95, -1.65);
    box(tower, trim, 0.8, 0.07, 0.07, w * 0.13, y + 3.35, -1.65);
  });

  const beamTex = S.canvasTex(16, 128, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, 'rgba(255,255,255,0.74)');
    grad.addColorStop(0.37, 'rgba(255,255,255,0.25)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  });
  const poolTex = glowTex(S);
  const lens = S.toon(0x727077, { emissive: 0xffcf8d });
  const pole = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.4, 0), new THREE.Vector3(0, 3.8, 0),
    new THREE.Vector3(0, 5.05, 0.19), new THREE.Vector3(0, 5.63, 0.79),
    new THREE.Vector3(0, 5.68, 1.66),
  ]);
  const poleGeo = new THREE.TubeGeometry(pole, 24, 0.085, 8);
  const headGeo = new RoundedBoxGeometry(0.48, 0.19, 0.85, 2, 0.08);
  for (const side of [-1, 1]) {
    const lampXs = side < 0 ? [-23, -7, 7, 23] : [-23, -13, 7, 23];
    for (const x of lampXs) {
      const lamp = new THREE.Group();
      lamp.name = 'Streetlamp';
      lamp.position.set(x, 0.13, side * 8.82);
      lamp.rotation.y = side === -1 ? 0 : Math.PI;
      decor.add(lamp);
      place(lamp, poleGeo, metal, 0, 0, 0);
      place(lamp, new THREE.CylinderGeometry(0.17, 0.23, 0.55, 10), trim, 0, 0.275, 0);
      place(lamp, headGeo, metal, 0, 5.63, 1.66);
      box(lamp, lens, 0.33, 0.035, 0.57, 0, 5.525, 1.66);
      const glow = new THREE.MeshBasicMaterial({
        map: beamTex, color: 0xffce8f, transparent: true, depthWrite: false,
        side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      });
      const beam = markFx(place(lamp, new THREE.CylinderGeometry(0.19, 2.9, 5.65, 24, 1, true),
        glow, 0, 2.695, 1.66));
      const pool = markFx(flat(lamp, new THREE.MeshBasicMaterial({
        map: poolTex, color: 0xffb55c, transparent: true, depthWrite: false,
        blending: THREE.AdditiveBlending,
      }), 7.0, 5.5, 0, -0.106, 2.2));
      lamps.push({ beam, pool, phase: lamps.length * 0.92 });
    }
  }

  for (const [x, z, angle, color] of [
    [-13.7, -6.6, 0.11, 0x813b4a], [14.2, -6.8, Math.PI + 0.18, 0x376476],
    [-17.3, 6.65, -0.12, 0x94704f], [19.5, 6.6, Math.PI - 0.21, 0x666786],
  ]) {
    const car = sedan(S, x, z, angle, { color });
    // Parked cars keep their unlit headlight and taillight housings.
    car.traverse(m => {
      if (m.isMesh && m.material.emissiveIntensity >= 0.6) m.material.emissiveIntensity = 0;
    });
    decor.add(car);
  }

  const barrierProfile = new THREE.Shape();
  barrierProfile.moveTo(-0.47, 0);
  barrierProfile.lineTo(0.47, 0);
  barrierProfile.lineTo(0.47, 0.18);
  barrierProfile.lineTo(0.25, 0.45);
  barrierProfile.lineTo(0.16, 1.12);
  barrierProfile.lineTo(-0.16, 1.12);
  barrierProfile.lineTo(-0.25, 0.45);
  barrierProfile.lineTo(-0.47, 0.18);
  barrierProfile.closePath();
  const jersey = new THREE.ExtrudeGeometry(barrierProfile, {
    depth: 3.3, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 1,
  }).translate(0, 0.025, -1.65).rotateY(Math.PI / 2);
  const concrete = S.toon(0x858696);
  const hazard = S.toon(0xffffff, { map: S.canvasTex(256, 64, (ctx, w, h) => {
    ctx.fillStyle = '#d1ab60';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#333241';
    for (let x = -h; x < w + h; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, h); ctx.lineTo(x + 22, h);
      ctx.lineTo(x + h + 22, 0); ctx.lineTo(x + h, 0);
      ctx.fill();
    }
  }) });
  for (const [x, z, angle] of [[-8.5, -5.5, -0.09], [8.5, -5.8, 0.08], [-25, 5.75, 0.15], [26, -5.85, -0.2]]) {
    const barrier = new THREE.Group();
    barrier.name = 'Concrete roadblock';
    barrier.position.set(x, 0, z);
    barrier.rotation.y = angle;
    decor.add(barrier);
    place(barrier, jersey, concrete, 0, 0, 0);
    const panel = new THREE.PlaneGeometry(3.02, 0.31);
    const front = place(barrier, panel, hazard, 0, 0.77, 0.249);
    const back = place(barrier, panel, hazard, 0, 0.77, -0.249);
    const slope = Math.atan(0.09 / 0.67);
    front.rotation.x = -slope;
    back.rotation.set(-slope, Math.PI, 0, 'YXZ');
    for (const dx of [-1.17, 1.17]) {
      box(barrier, metal, 0.28, 0.09, 0.12, dx, 0.12, 0.49);
      box(barrier, trim, 0.22, 0.05, 0.14, dx, 1.19, 0);
    }
  }

  decor.traverse(c => { c.userData.noCollide = true; });
  S.scene.add(g);

  function setBlackout(isDark, t) {
    for (const { material, phase } of windows) {
      material.emissiveIntensity = isDark ? 0 : 0.68 + 0.14 * Math.sin(t * 3.7 + phase)
        + 0.08 * Math.sin(t * 11.3 + phase * 2);
    }
    lens.emissiveIntensity = isDark ? 0 : 0.95 + 0.12 * Math.sin(t * 9);
    for (const { beam, pool, phase } of lamps) {
      beam.visible = pool.visible = !isDark;
      const pulse = 0.84 + 0.16 * Math.sin(t * 7.3 + phase);
      beam.material.opacity = pulse * 0.26;
      pool.material.opacity = pulse * 0.28;
    }
  }

  setBlackout(false, 0);
  return { g, setBlackout };
}
