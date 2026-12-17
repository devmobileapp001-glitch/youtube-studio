// engine/planets.js — Hành tinh chi tiết chuẩn thực tế (Trái Đất & Sao Hoả):
// Texture vẽ procedural độ phân giải 1024×512 gồm lục địa, đại dương, băng cực, mây 2 tầng xoay riêng, quầng khí quyển Fresnel.

import { glowTex, markFx } from './fx.js';

function hash2(x, y) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}
function noise2(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy), b = hash2(ix + 1, iy), c = hash2(ix, iy + 1), d = hash2(ix + 1, iy + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, y, oct = 5) {
  let val = 0, amp = 0.5, freq = 1;
  for (let i = 0; i < oct; i++) { val += amp * noise2(x * freq, y * freq); freq *= 2.02; amp *= 0.5; }
  return val;
}

function makeEarthTextures(THREE) {
  const W = 1024, H = 512;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(W, H), d = img.data;
  for (let y = 0; y < H; y++) {
    const lat = Math.abs(y / H - 0.5) * 2; // 0 = xích đạo, 1 = cực
    for (let x = 0; x < W; x++) {
      const u = (x / W) * 6.0, v = (y / H) * 3.0;
      const n = fbm(u + 1.3, v + 0.7, 5);
      const detail = fbm(u * 3.2, v * 3.2, 3);
      let r, g, b;
      if (lat > 0.84 - n * 0.08) {
        // Băng cực
        r = 232; g = 242; b = 250;
      } else if (n > 0.51) {
        // Lục địa: rừng xanh, đồng cỏ, sa mạc vàng nâu ở cận xích đạo, núi tuyết
        const elev = (n - 0.51) / 0.49;
        const arid = Math.max(0, 1 - Math.abs(lat - 0.25) * 3.2) * detail;
        if (elev > 0.55) { r = 185; g = 178; b = 168; }
        else if (arid > 0.42) { r = 196; g = 166; b = 112; }
        else { r = 56 + elev * 75; g = 128 + detail * 42 - elev * 25; b = 52 + elev * 20; }
      } else {
        // Đại dương sâu → ven bờ xanh ngọc
        const shallow = Math.max(0, (n - 0.42) / 0.09);
        r = 14 + shallow * 28; g = 52 + shallow * 74; b = 126 + shallow * 58;
      }
      const idx = (y * W + x) * 4;
      d[idx] = r; d[idx + 1] = g; d[idx + 2] = b; d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const surf = new THREE.CanvasTexture(c); surf.colorSpace = THREE.SRGBColorSpace;

  // Lớp mây trong suốt riêng biệt
  const cc = document.createElement('canvas'); cc.width = W; cc.height = H;
  const cctx = cc.getContext('2d');
  const cimg = cctx.createImageData(W, H), cd = cimg.data;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const n = fbm((x / W) * 9.0 + 4.1, (y / H) * 4.5 + 2.3, 4);
      const a = Math.max(0, Math.min(255, (n - 0.52) * 560));
      const idx = (y * W + x) * 4;
      cd[idx] = 248; cd[idx + 1] = 252; cd[idx + 2] = 255; cd[idx + 3] = a;
    }
  }
  cctx.putImageData(cimg, 0, 0);
  const clouds = new THREE.CanvasTexture(cc); clouds.colorSpace = THREE.SRGBColorSpace;
  return { surf, clouds };
}

export function realisticEarth(S, { radius = 5.0 } = {}) {
  const { THREE } = S;
  const g = new THREE.Group();
  const { surf, clouds } = makeEarthTextures(THREE);
  const globe = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 64, 40),
    new THREE.MeshStandardMaterial({ map: surf, roughness: 0.72, metalness: 0.05 })
  );
  const cloudMesh = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 1.018, 48, 32),
    new THREE.MeshStandardMaterial({ map: clouds, transparent: true, opacity: 0.88, roughness: 0.9, depthWrite: false })
  );
  // Quầng khí quyển xanh lam Fresnel
  const atmo = markFx(new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTex(S), color: 0x4cc4ff, opacity: 0.62, transparent: true,
    fog: false, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending,
  })));
  atmo.scale.setScalar(radius * 2.65);
  g.add(globe, cloudMesh, atmo);
  g.traverse(o => { o.userData.noCollide = true; });
  return {
    g, globe, cloudMesh,
    set(t) {
      globe.rotation.y = t * 0.08;
      cloudMesh.rotation.y = t * 0.115 + 0.4;
    },
  };
}

export function realisticMars(S, { radius = 2.4 } = {}) {
  const { THREE } = S;
  const W = 512, H = 256;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(W, H), d = img.data;
  for (let y = 0; y < H; y++) {
    const lat = Math.abs(y / H - 0.5) * 2;
    for (let x = 0; x < W; x++) {
      const n = fbm((x / W) * 7 + 2.1, (y / H) * 3.5 + 1.4, 5);
      const idx = (y * W + x) * 4;
      if (lat > 0.9 - n * 0.05) { d[idx] = 235; d[idx + 1] = 228; d[idx + 2] = 222; }
      else { d[idx] = 148 + n * 78; d[idx + 1] = 62 + n * 52; d[idx + 2] = 36 + n * 32; }
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const g = new THREE.Group();
  const globe = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 48, 32),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.88, metalness: 0.02 })
  );
  const atmo = markFx(new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTex(S), color: 0xff7b42, opacity: 0.4, transparent: true,
    fog: false, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending,
  })));
  atmo.scale.setScalar(radius * 2.4);
  g.add(globe, atmo);
  g.traverse(o => { o.userData.noCollide = true; });
  return { g, set(t) { globe.rotation.y = t * 0.06; } };
}

function nebulaTexture(S, seed) {
  return S.canvasTex(512, 320, (ctx, w, h) => {
    const image = ctx.createImageData(w, h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const u = 2 * x / w - 1, v = 2 * y / h - 1;
        const warp = fbm(u * 2.1 + seed, v * 2.1, 4);
        const fold = fbm(u * 4.4 - warp * 2.2, v * 4.4 + warp * 3.1 + seed, 5);
        const ridge = 1 - Math.abs(2 * fold - 1.14);
        const band = Math.exp(-8 * (v + .29 * Math.sin(u * 4) + .5 * (warp - .47)) ** 2);
        const edge = Math.max(0, 1 - u * u - v * v) ** 1.1;
        const density = Math.max(0, (ridge - .58) * 2.4) ** 2 * band * edge;
        const i = (y * w + x) * 4;
        image.data[i] = image.data[i + 1] = image.data[i + 2] = 235 + 20 * warp;
        image.data[i + 3] = 255 * density;
      }
    }
    ctx.putImageData(image, 0, 0);
  });
}

function starCloud(S, count, dust = false) {
  const { THREE } = S;
  const xyz = [], sizes = [], phases = [], colors = [];
  const palette = [0xffffff, 0x9bd7ff, 0xffcf86, 0xc7a7ff].map(c => new THREE.Color(c));
  for (let i = 0; i < count; i++) {
    const n = i + (dust ? 4000 : 0);
    const u = hash2(n, 2), v = hash2(n, 7), depth = hash2(n, 9);
    const span = dust ? 46 : 123 + depth * 42;
    xyz.push((2 * u - 1) * span, 20 + (2 * v - 1) * span * .64, dust ? -28 + 35 * depth : -45 - depth * 85);
    sizes.push(dust ? 1.4 + depth * 2.7 : 1.2 + 4 * hash2(n, 16) ** 4);
    phases.push(hash2(n, 25) * Math.PI * 2);
    colors.push(...palette[i % palette.length].toArray());
  }
  const geometry = new THREE.BufferGeometry();
  for (const [name, values, size] of [['position', xyz, 3], ['size', sizes, 1], ['phase', phases, 1], ['tint', colors, 3]]) {
    geometry.setAttribute(name, new THREE.Float32BufferAttribute(values, size));
  }
  return markFx(new THREE.Points(geometry, new THREE.ShaderMaterial({
    uniforms: { time: { value: 0 }, drift: { value: dust ? 1 : 0 } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      uniform float time, drift;
      attribute float size, phase;
      attribute vec3 tint;
      varying vec4 starlight;
      void main() {
        vec3 p = position + drift * vec3(1.1 * sin(time * .27 + phase), 1.5 * cos(time * .22 + phase), 0.);
        float cycle = .5 + .5 * sin(time * (1. + phase * .61) + phase);
        starlight = vec4(tint, mix(.27, .94, cycle));
        gl_PointSize = size * mix(.76, 1.16, cycle);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
      }`,
    fragmentShader: `
      varying vec4 starlight;
      void main() {
        float halo = 1. - smoothstep(.03, .5, length(gl_PointCoord - .5));
        gl_FragColor = vec4(starlight.rgb, starlight.a * halo * halo);
      }`,
  })));
}

function moonTexture(S) {
  return S.canvasTex(512, 256, (ctx, w, h) => {
    const data = ctx.createImageData(w, h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const n = fbm(x / 31, y / 31, 5);
        const maria = fbm(x / 89 + 14, y / 89, 4);
        const gray = 100 + 108 * n - 45 * Math.max(0, .56 - maria) * 4;
        const i = (y * w + x) * 4;
        data.data.set([gray, gray * .98, gray * .94, 255], i);
      }
    }
    ctx.putImageData(data, 0, 0);
    for (let i = 0; i < 150; i++) {
      const x = hash2(i, 51) * w, y = hash2(i, 52) * h;
      const r = 1 + 24 * hash2(i, 53) ** 4;
      for (const wrap of [-w, 0, w]) {
        const cx = x + wrap;
        const rim = ctx.createRadialGradient(cx + r * .25, y + r * .25, r * .05, cx, y, r);
        rim.addColorStop(0, '#918c82aa');
        rim.addColorStop(.69, '#3e3c38b0');
        rim.addColorStop(.85, '#e6ddca9c');
        rim.addColorStop(1, '#d6cbb900');
        ctx.fillStyle = rim;
        ctx.fillRect(cx - r, y - r, r * 2, r * 2);
      }
    }
  });
}

export function deepSpaceCosmos(S) {
  const { THREE } = S;
  const g = new THREE.Group();
  g.name = 'Deep space · nebulae and celestial bodies';
  const clouds = [
    [-36, 36, -100, 170, .67, 0x3345c2, .78],
    [32, 19, -83, 150, -.48, 0x5637c1, .82],
    [-32, 45, -62, 124, .75, 0x168aac, .89],
    [28, 43, -55, 112, .25, 0x634691, .82],
    [14, 1, -42, 122, -.18, 0x2484a7, .64],
    [51, 29, -51, 77, .31, 0xb26738, .58],
  ].map(([x, y, z, width, angle, color, opacity], i) => {
    const cloud = new THREE.Mesh(new THREE.PlaneGeometry(width, width * .64),
      new THREE.MeshBasicMaterial({ map: nebulaTexture(S, i * 4 + 1), color, opacity, transparent: true,
        blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false, side: THREE.DoubleSide }));
    cloud.position.set(x, y, z);
    cloud.rotation.z = angle;
    cloud.renderOrder = -12 + i;
    g.add(cloud);
    return { cloud, x, y, angle };
  });
  const stars = starCloud(S, 4200), dust = starCloud(S, 360, true);
  stars.renderOrder = -5;
  g.add(stars, dust);

  const flareMap = S.canvasTex(96, 96, (ctx, w, h) => {
    const mid = w / 2;
    const glow = ctx.createRadialGradient(mid, mid, 0, mid, mid, mid);
    glow.addColorStop(0, '#fff'); glow.addColorStop(.11, '#fff9'); glow.addColorStop(1, '#fff0');
    ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fffd';
    ctx.beginPath();
    [[0, -44], [2, -3], [35, 0], [2, 3], [0, 44], [-2, 3], [-35, 0], [-2, -3]].forEach(([x, y]) => ctx.lineTo(mid + x, mid + y));
    ctx.closePath(); ctx.fill();
  });
  const flares = Array.from({ length: 37 }, (_, i) => {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: flareMap, transparent: true,
      color: [0xe3f7ff, 0xffdeaa, 0xd9beff][i % 3], depthWrite: false, fog: false,
      blending: THREE.AdditiveBlending, toneMapped: false }));
    sprite.position.set(112 * (hash2(i, 64) - .5), 20 + 67 * (hash2(i, 65) - .5), -32 - 36 * hash2(i, 66));
    g.add(sprite);
    return sprite;
  });

  const saturn = new THREE.Group();
  saturn.position.set(-32, 39, -28);
  saturn.rotation.set(.66, -.18, .38);
  const saturnMap = S.canvasTex(512, 256, (ctx, w, h) => {
    const image = ctx.createImageData(w, h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const wave = .028 * Math.sin(x / w * Math.PI * 6) + .045 * fbm(x / 106, y / 31, 3);
        const belt = .5 + .24 * Math.sin((y / h + wave) * 36) + .14 * Math.sin(y * .27) + .08 * Math.cos(y * .61);
        image.data.set([160 + 76 * belt, 113 + 99 * belt, 76 + 115 * belt, 255], (y * w + x) * 4);
      }
    }
    ctx.putImageData(image, 0, 0);
  });
  const sphere = (radius, map, emissive, bumpScale = 0) => new THREE.Mesh(
    new THREE.SphereGeometry(radius, 64, 40),
    new THREE.MeshStandardMaterial({ map, roughness: .92, emissive, emissiveIntensity: .2,
      emissiveMap: map, bumpMap: bumpScale ? map : null, bumpScale, fog: false }));
  const gas = sphere(4.6, saturnMap, 0xc2a889);
  gas.scale.y = .91;
  saturn.add(gas);
  for (let i = 0; i < 28; i++) {
    if (i === 13 || i === 14 || i === 23) continue;
    const r = 5.72 + i * .158;
    const ring = new THREE.Mesh(new THREE.RingGeometry(r, r + .145 + .02 * hash2(i, 90), 100),
      new THREE.MeshBasicMaterial({ color: [0xe2c59b, 0xb99874, 0x958995, 0xf5d9ae][i % 4],
        side: THREE.DoubleSide, transparent: true, opacity: .22 + .54 * hash2(i, 89), depthWrite: false, fog: false }));
    ring.rotation.x = -Math.PI / 2;
    saturn.add(ring);
  }
  const mars = realisticMars(S, { radius: 2.9 });
  mars.g.position.set(36, 36, -39);
  mars.g.traverse(o => { if (o.material) o.material.fog = false; });
  const moon = sphere(2.72, moonTexture(S), 0x8399bf, .27);
  moon.position.set(-30, 2.4, -14);
  moon.rotation.z = -.14;
  g.add(saturn, mars.g, moon);

  const rockShapes = Array.from({ length: 4 }, (_, i) => {
    const geo = new THREE.IcosahedronGeometry(1, 1);
    const pos = geo.attributes.position;
    for (let j = 0; j < pos.count; j++) {
      const x = pos.getX(j), y = pos.getY(j), z = pos.getZ(j);
      const r = .73 + .42 * noise2(5 * x + 3 * z + i * 7, 4 * y + 5 * z);
      pos.setXYZ(j, x * r, y * r, z * r);
    }
    geo.computeVertexNormals();
    return geo;
  });
  const stone = [0x62647b, 0x525167, 0x766764].map(color => new THREE.MeshStandardMaterial({
    color, roughness: 1, flatShading: true, fog: false,
  }));
  const rocks = Array.from({ length: 24 }, (_, i) => {
    const rock = new THREE.Mesh(rockShapes[i % 4], stone[i % 3]);
    const side = i % 2 ? -1 : 1;
    const x = side * (19 + 29 * hash2(i, 72)), y = -7 + 22 * hash2(i, 73), z = -31 + 43 * hash2(i, 74);
    const r = .17 + 1.42 * hash2(i, 75) ** 2;
    rock.position.set(x, y, z);
    rock.scale.set(r * 1.23, r * .74, r);
    g.add(rock);
    return { rock, x, y, z, side };
  });
  g.traverse(o => { o.userData.noCollide = true; });
  return {
    g,
    set(t) {
      stars.material.uniforms.time.value = dust.material.uniforms.time.value = t;
      gas.rotation.y = .12 * t;
      mars.set(t);
      moon.rotation.y = 1.1 + .047 * t;
      clouds.forEach(({ cloud, x, y, angle }, i) => {
        cloud.position.set(x + .6 * Math.sin(.17 * t + i), y + .55 * Math.cos(.19 * t + i), cloud.position.z);
        cloud.rotation.z = angle + .012 * Math.sin(.13 * t + i);
      });
      flares.forEach((flare, i) => {
        const twinkle = (.5 + .5 * Math.sin(t * (1.7 + i % 5) + i * 4.3)) ** 3;
        flare.material.opacity = .17 + .66 * twinkle;
        flare.scale.setScalar(.45 + .5 * twinkle + .53 * hash2(i, 67));
      });
      rocks.forEach(({ rock, x, y, z, side }, i) => {
        rock.position.set(x + side * (.21 + .036 * i) * t, y + .58 * Math.sin(i + t * .31), z + .17 * t);
        rock.rotation.set(i * 1.4 + t * .27, i * 2.2 + side * t * .37, i + t * .16);
      });
    },
  };
}
