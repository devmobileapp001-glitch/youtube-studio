// 2026-12-10 | Three.js set module | Earth’s Defender v6 director script
// Tags: toon, warzone, sky FX. Plaza center is (0, 0, 0). Time is in seconds.
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { glowTex, markFx } from '../fx.js';

const TAU = 2 * Math.PI;
const CYAN = 0x49dcff;
const ICE = 0xeaffff;
const CRIMSON = 0xff275b;
const VIOLET = 0xb259ff;
const COLORS = [CYAN, VIOLET, 0xffce64, ICE];
const DOME_RADIUS = 11.5;
const DOME_HIT_Y = 9.5;
const NOVA_RADIUS = 92;
const NOVA_SPEED = NOVA_RADIUS / 4.5;
const HIT_COUNT = 8;
const fract = n => n - Math.floor(n);
const hash = n => fract(Math.sin(n * 127.1 + 311.7) * 43758.5453);
const clamp = n => Math.max(0, Math.min(1, n));
const smooth = n => n * n * (3 - 2 * n);

function attach(S, g, name) {
  g.name = name;
  g.traverse(node => { node.userData.noCollide = true; });
  S.scene.add(g);
}

function light(THREE, color, opacity = 1, extra = {}) {
  return new THREE.MeshBasicMaterial({
    color, opacity, transparent: true, depthWrite: false, fog: false, toneMapped: false,
    blending: THREE.AdditiveBlending, ...extra,
  });
}

function mesh(THREE, parent, geometry, material) {
  const part = new THREE.Mesh(geometry, material);
  parent.add(part);
  return part;
}

function batch(THREE, parent, name, geometry, material, capacity) {
  const parts = new THREE.InstancedMesh(geometry, material, capacity);
  parts.name = name;
  parts.count = 0;
  parts.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  parts.frustumCulled = false;
  parent.add(parts);
  return parts;
}

function commit(parts, count) {
  parts.count = count;
  parts.instanceMatrix.needsUpdate = true;
  if (parts.instanceColor) parts.instanceColor.needsUpdate = true;
}

function shieldPoint(THREE, i, radius, y) {
  const angle = TAU * i / HIT_COUNT;
  const radial = Math.sqrt(Math.max(0, radius ** 2 - y ** 2));
  return new THREE.Vector3(radial * Math.cos(angle), y, radial * Math.sin(angle));
}

function warriorGeometry(THREE) {
  const armor = [
    new THREE.CylinderGeometry(.32, .19, .52, 5).rotateY(Math.PI / 5),
    new THREE.IcosahedronGeometry(.25, 0).scale(.93, 1.16, 1).translate(0, .44, .04),
    new THREE.CylinderGeometry(.17, .25, .19, 5).translate(0, -.27, -.02),
  ];
  const eyes = [];
  for (const side of [-1, 1]) {
    armor.push(
      new THREE.ConeGeometry(.1, .38, 4).rotateZ(-side * .47).translate(side * .16, .66, .02),
      new THREE.IcosahedronGeometry(.21, 0).scale(1.3, .8, 1).translate(side * .31, .14, 0),
      new THREE.CylinderGeometry(.1, .13, .35, 5).rotateZ(side * .38).translate(side * .37, -.08, .04),
      new THREE.IcosahedronGeometry(.14, 0).translate(side * .26, -.28, .22),
      new THREE.CylinderGeometry(.099, .075, .47, 5).rotateZ(side * .19).rotateX(.37)
        .translate(side * .145, -.46, -.07),
      new THREE.BoxGeometry(.16, .15, .28).translate(side * .19, -.69, -.04),
    );
    eyes.push(new THREE.BoxGeometry(.13, .035, .035).rotateZ(side * .29)
      .rotateY(side * .34).translate(side * .084, .455, .239));
  }
  return [armor, eyes].map(parts => {
    const flat = parts.map(part => part.index ? part.toNonIndexed() : part);
    const geometry = mergeGeometries(flat);
    flat.forEach(part => part.dispose());
    parts.filter(part => part.index).forEach(part => part.dispose());
    return geometry;
  });
}

export function buildAlienSkyHorde(S, { count = 160 } = {}) {
  const { THREE } = S;
  const g = new THREE.Group();
  const [armor, eyes] = warriorGeometry(THREE);
  const figures = batch(THREE, g, 'Alien armor', armor,
    S.toon(0x243049, { emissive: 0x101725, emissiveIntensity: .6, fog: false }), count);
  const visors = markFx(batch(THREE, g, 'Alien visors', eyes, light(THREE, 0xffffff), count));
  const orbs = markFx(batch(THREE, g, 'Plasma cores', new THREE.IcosahedronGeometry(1, 1),
    light(THREE, 0xffffff), count));
  const halos = markFx(batch(THREE, g, 'Plasma halos', new THREE.PlaneGeometry(2, 2),
    light(THREE, 0xffffff, .65, { map: glowTex(S) }), count));

  const beamCount = 28;
  const beamGeometry = new THREE.CylinderGeometry(1, 1, 1, 10);
  const beams = markFx(batch(THREE, g, 'Plasma beams', beamGeometry, light(THREE, 0xffffff, .88), beamCount));
  const envelopes = markFx(batch(THREE, g, 'Plasma beam glow', beamGeometry,
    light(THREE, 0xffffff, .18), beamCount));
  const impacts = Array.from({ length: beamCount }, (_, i) => {
    const shield = shieldPoint(THREE, i % HIT_COUNT, DOME_RADIUS, DOME_HIT_Y);
    const ground = shield.clone().multiplyScalar(1.28).setY(.05);
    return { shield, ground };
  });

  const burstCount = Math.min(60, count);
  const sparkCount = 20;
  const rings = markFx(batch(THREE, g, 'Firework rings', new THREE.TorusGeometry(1, .04, 5, 32),
    light(THREE, 0xffffff), burstCount * 2));
  const sparks = markFx(batch(THREE, g, 'Firework sparks', new THREE.OctahedronGeometry(1),
    light(THREE, 0xffffff), burstCount * sparkCount));

  const up = new THREE.Vector3(0, 1, 0);
  const forward = new THREE.Vector3(0, 0, 1);
  const scratch = new THREE.Object3D();
  const beamMatrix = new THREE.Matrix4();
  const direction = new THREE.Vector3();
  const origin = new THREE.Vector3();
  const orbPosition = new THREE.Vector3();
  const orbOffset = new THREE.Vector3(0, -.48, .3);
  const face = new THREE.Quaternion();
  const color = new THREE.Color();
  const white = new THREE.Color(ICE);
  const columns = Math.max(1, Math.ceil(Math.sqrt(count * 1.85)));
  const rows = Math.max(1, Math.ceil(count / columns));
  const aliens = Array.from({ length: count }, (_, i) => {
    const x = -55 + 110 * (i % columns + .15 + .7 * hash(i + 1)) / columns;
    const y = 18.55 + 24.9 * hash(i + 407);
    const z = -52 + 60 * (Math.floor(i / columns) + .15 + .7 * hash(i + 719)) / rows;
    const position = new THREE.Vector3(x, y, z);
    return {
      position, distance: position.length(), phase: TAU * hash(i + 860),
      size: .75 + .48 * hash(i + 157), color: new THREE.Color(i % 3 ? CYAN : CRIMSON),
    };
  });
  const burstSources = [...aliens].sort((a, b) => a.distance - b.distance);
  const bursts = Array.from({ length: burstCount }, (_, i) => {
    const source = burstSources[Math.floor((i + .5) * count / burstCount)];
    const vectors = Array.from({ length: sparkCount }, (_, j) => {
      const y = 1 - 2 * (j + .5) / sparkCount;
      const angle = j * 2.399963 + source.phase;
      const r = Math.sqrt(1 - y * y);
      return new THREE.Vector3(r * Math.cos(angle), y, r * Math.sin(angle));
    });
    return { source, vectors, color: new THREE.Color(COLORS[i % COLORS.length]) };
  });

  function deathAge(alien, shockwaveR, fireworkT) {
    const waveAge = shockwaveR > 0 ? (shockwaveR - alien.distance) / NOVA_SPEED : -1;
    const cueAge = fireworkT >= 0 ? fireworkT - 1.4 * alien.distance / NOVA_RADIUS : -1;
    return Math.max(waveAge, cueAge);
  }

  function poseAlien(alien, t) {
    origin.copy(alien.position);
    origin.y += .5 * Math.sin(t * 2.8 + alien.phase);
    face.setFromUnitVectors(forward, direction.copy(origin).negate().normalize());
    orbPosition.copy(orbOffset).multiplyScalar(alien.size).applyQuaternion(face).add(origin);
  }

  function set(t, { charge = 0, fire = 0, shockwaveR = 0, fireworkT = -1, domeActive = false } = {}) {
    const charging = clamp(charge);
    const firing = clamp(fire);
    let alive = 0;
    for (const alien of aliens) {
      if (deathAge(alien, shockwaveR, fireworkT) >= 0) continue;
      poseAlien(alien, t);
      scratch.position.copy(origin);
      scratch.quaternion.copy(face);
      scratch.scale.setScalar(alien.size);
      scratch.updateMatrix();
      figures.setMatrixAt(alive, scratch.matrix);
      visors.setMatrixAt(alive, scratch.matrix);
      visors.setColorAt(alive, alien.color);

      const pulse = .5 + .5 * Math.sin(t * (9 + charging * 10) + alien.phase);
      const size = alien.size * (.075 + charging * (.24 + .17 * pulse) + .08 * firing);
      scratch.position.copy(orbPosition);
      scratch.scale.setScalar(size);
      scratch.updateMatrix();
      orbs.setMatrixAt(alive, scratch.matrix);
      color.copy(alien.color).lerp(white, .25 + .48 * charging);
      orbs.setColorAt(alive, color);
      if (S.camera) scratch.quaternion.copy(S.camera.quaternion);
      else scratch.quaternion.identity();
      scratch.scale.setScalar(size * (2.9 + 1.3 * charging));
      scratch.updateMatrix();
      halos.setMatrixAt(alive, scratch.matrix);
      halos.setColorAt(alive, alien.color);
      alive++;
    }
    for (const parts of [figures, visors, orbs, halos]) commit(parts, alive);

    let shots = 0;
    for (let i = 0; firing > 0 && i < beamCount && count > 0; i++) {
      const alien = aliens[Math.floor((i + .5) * count / beamCount)];
      if (deathAge(alien, shockwaveR, fireworkT) >= 0) continue;
      poseAlien(alien, t);
      const destination = domeActive ? impacts[i].shield : impacts[i].ground;
      const phase = fract(t * 2.2 + hash(i + 130));
      const head = Math.min(1, phase * 2.8);
      const tail = Math.max(0, head - (.24 + .76 * firing) * (1 - phase ** 4));
      direction.subVectors(destination, orbPosition);
      if (head - tail < .0001) continue;
      origin.copy(orbPosition).addScaledVector(direction, (head + tail) / 2);
      direction.multiplyScalar(tail - head);
      const width = (.065 + .18 * firing) * (.8 + .35 * Math.sin(t * 38 + i));
      // Shear the cylinder axis toward the target while keeping the end caps horizontal.
      beamMatrix.set(width, direction.x, 0, origin.x,
        0, direction.y, 0, origin.y, 0, direction.z, width, origin.z, 0, 0, 0, 1);
      beams.setMatrixAt(shots, beamMatrix);
      beams.setColorAt(shots, color.copy(alien.color).lerp(white, .62));
      beamMatrix.elements[0] *= 2.9;
      beamMatrix.elements[10] *= 2.9;
      envelopes.setMatrixAt(shots, beamMatrix);
      envelopes.setColorAt(shots, alien.color);
      shots++;
    }
    commit(beams, shots);
    commit(envelopes, shots);

    let ringIndex = 0;
    let sparkIndex = 0;
    for (const burst of bursts) {
      const { source, vectors } = burst;
      const age = deathAge(source, shockwaveR, fireworkT);
      const life = 1.05 + .36 * Math.sin(source.phase) ** 2;
      if (age < 0 || age >= life) continue;
      const u = age / life;
      const fade = (1 - u) ** 1.7;
      const radius = .28 + (4.3 + 1.2 * Math.sin(source.phase)) * (1 - (1 - u) ** 2);
      origin.copy(source.position);
      origin.y += .5 * Math.sin((t - age) * 2.8 + source.phase);
      for (let j = 0; j < 2; j++) {
        scratch.position.copy(origin);
        scratch.rotation.set(source.phase + j * 1.15, t * .6 + j, .5 * j);
        scratch.scale.setScalar(radius * (1 - .27 * j));
        scratch.updateMatrix();
        rings.setMatrixAt(ringIndex, scratch.matrix);
        rings.setColorAt(ringIndex++, color.copy(burst.color).multiplyScalar(fade * (1 - .28 * j)));
      }
      for (let j = 0; j < sparkCount; j++) {
        const vector = vectors[j];
        scratch.position.copy(origin).addScaledVector(vector, radius * (1 + .65 * hash(j + source.phase)));
        scratch.position.y -= 2.4 * u * u;
        scratch.quaternion.setFromUnitVectors(up, vector);
        scratch.scale.set(.075 * fade, (.15 + .24 * u) * fade, .075 * fade);
        scratch.updateMatrix();
        sparks.setMatrixAt(sparkIndex, scratch.matrix);
        sparks.setColorAt(sparkIndex++, color.copy(burst.color).multiplyScalar(fade));
      }
    }
    commit(rings, ringIndex);
    commit(sparks, sparkIndex);
  }

  attach(S, g, 'Alien sky horde');
  set(0);
  return { g, set };
}

function hexTexture(S) {
  return S.canvasTex(1024, 512, (ctx, width, height) => {
    const cell = height / (16 * Math.sqrt(3));
    const pitchX = 1.5 * cell;
    const pitchY = Math.sqrt(3) * cell;
    ctx.scale(width / (pitchX * 36), 1);
    ctx.beginPath();
    for (let column = -1; column <= 36; column++) {
      for (let row = -1; row <= 16; row++) {
        const x = column * pitchX;
        const y = (row + (column % 2) * .5) * pitchY;
        for (let p = 0; p <= 6; p++) {
          const angle = p * TAU / 6;
          const px = x + cell * Math.cos(angle);
          const py = y + cell * Math.sin(angle);
          if (p === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
      }
    }
    ctx.strokeStyle = 'rgba(58,208,255,.2)';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(200,253,255,.94)';
    ctx.lineWidth = 1.25;
    ctx.stroke();
  });
}

export function buildGiantDomeShield(S, { radius = DOME_RADIUS } = {}) {
  const { THREE } = S;
  const g = new THREE.Group();
  const hemisphere = new THREE.SphereGeometry(radius, 80, 34, 0, TAU, 0, Math.PI / 2);
  const shell = mesh(THREE, g, hemisphere, light(THREE, 0x159fc9, 0, { side: THREE.DoubleSide }));
  const grid = mesh(THREE, g, hemisphere.clone().scale(1.001, 1.001, 1.001),
    light(THREE, CYAN, 0, { side: THREE.DoubleSide, map: hexTexture(S) }));
  const rim = [.22, .067].map((width, i) => {
    const ring = mesh(THREE, g, new THREE.TorusGeometry(radius, width, 8, 96),
      light(THREE, i ? ICE : CYAN));
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = .07;
    return ring;
  });

  const up = new THREE.Vector3(0, 1, 0);
  const point = new THREE.Vector3();
  const rippleGeometry = new THREE.RingGeometry(.87, 1, 48);
  const ripples = Array.from({ length: HIT_COUNT }, (_, i) => {
    const ring = mesh(THREE, g, rippleGeometry.clone(),
      light(THREE, i % 2 ? ICE : CYAN, 1, { side: THREE.DoubleSide }));
    ring.frustumCulled = false;
    const normal = shieldPoint(THREE, i, radius, DOME_HIT_Y / DOME_RADIUS * radius).normalize();
    const right = new THREE.Vector3().crossVectors(up, normal).normalize();
    const tangent = new THREE.Vector3().crossVectors(normal, right);
    return { ring, normal, right, tangent };
  });

  function set(t, power = 0, hitIntensity = 0) {
    const p = clamp(power);
    const hit = clamp(hitIntensity);
    g.visible = p > 0;
    if (!g.visible) return;
    shell.material.opacity = p * (.075 + .06 * hit);
    grid.material.opacity = p * (.46 + .11 * Math.sin(t * 4) + .22 * hit);
    rim[0].material.opacity = p * (.3 + .22 * hit);
    rim[1].material.opacity = p * (.65 + .3 * hit);
    ripples.forEach(({ ring, normal, right, tangent }, i) => {
      ring.visible = hit > 0;
      if (!ring.visible) return;
      const age = fract(t * 2.2 + hash(i + 130) - 1 / 2.8);
      const extent = (.018 + .22 * age) * radius;
      ring.material.opacity = p * hit * (1 - age) ** 1.35;
      const source = rippleGeometry.attributes.position;
      const vertices = ring.geometry.attributes.position;
      for (let j = 0; j < vertices.count; j++) {
        point.copy(normal).multiplyScalar(radius)
          .addScaledVector(right, source.getX(j) * extent)
          .addScaledVector(tangent, source.getY(j) * extent)
          .setLength(radius * 1.004);
        vertices.setXYZ(j, point.x, point.y, point.z);
      }
      vertices.needsUpdate = true;
    });
  }

  attach(S, markFx(g), 'Giant hex dome shield');
  set(0);
  return { g, set };
}

function verticalFade(S) {
  return S.canvasTex(4, 128, (ctx, width, height) => {
    const fade = ctx.createLinearGradient(0, 0, 0, height);
    fade.addColorStop(0, 'rgba(255,255,255,0)');
    fade.addColorStop(.18, 'rgba(255,255,255,.36)');
    fade.addColorStop(.8, '#fff');
    fade.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, width, height);
  });
}

export function buildShockwaveNova(S) {
  const { THREE } = S;
  const g = new THREE.Group();
  const dome = mesh(THREE, g, new THREE.SphereGeometry(1, 72, 28, 0, TAU, 0, Math.PI / 2),
    light(THREE, CYAN, 0, { side: THREE.DoubleSide }));
  const rings = Array.from({ length: 3 }, (_, i) => {
    const ring = mesh(THREE, g, new THREE.TorusGeometry(1, .008 + .009 * i, 6, 112),
      light(THREE, i === 0 ? ICE : CYAN));
    ring.rotation.x = -Math.PI / 2;
    return ring;
  });
  const map = verticalFade(S);
  const pillars = [.34, 1].map((width, i) => mesh(THREE, g,
    new THREE.CylinderGeometry(width, width * .25, 1, 32, 1, true).translate(0, .5, 0),
    light(THREE, i ? CYAN : ICE, 0, { map, side: THREE.DoubleSide })));

  function set(t, t0, dur = 4.5) {
    const elapsed = t - t0;
    const u = dur > 0 ? clamp(elapsed / dur) : Number(elapsed >= 0);
    const radius = u * NOVA_RADIUS;
    g.visible = elapsed > 0 && u < 1;
    if (!g.visible) return radius;
    const fade = (1 - u) ** .7 * Math.min(1, u * 35);
    dome.scale.setScalar(radius);
    dome.material.opacity = fade * .14;
    rings.forEach((ring, i) => {
      const r = radius * (1 - i * .085);
      ring.scale.set(r, r, Math.max(1, r * .68));
      ring.position.y = .15 + i * .24;
      ring.material.opacity = fade * (1 - i * .26);
    });
    pillars.forEach((pillar, i) => {
      pillar.scale.set(1.6 + radius * .16, 2 + radius * 1.2, 1.6 + radius * .16);
      pillar.material.opacity = (1 - u) ** 3 * Math.min(1, u * 50) * (i ? .36 : .96);
    });
    return radius;
  }

  attach(S, markFx(g), 'Shockwave nova');
  g.visible = false;
  return { g, set };
}

export function buildCollapsibleRuins(S) {
  const { THREE } = S;
  const g = new THREE.Group();
  const stone = S.toon(0x475269);
  const concrete = S.toon(0x666777);
  const glass = S.toon(0x152135, { emissive: 0x0a1328, emissiveIntensity: .45 });
  const ember = S.toon(0x9f421f, { emissive: 0xff3811, emissiveIntensity: .8 });
  const box = new THREE.BoxGeometry(1, 1, 1);
  const rubbleGeo = new THREE.DodecahedronGeometry(1, 0);
  const smokeGeo = new THREE.IcosahedronGeometry(1, 1);
  const smokeMat = S.toon(0x302939, { transparent: true, depthWrite: false });
  const hotMat = light(THREE, 0xff602a, .75);
  const tex = glowTex(S);
  const towers = [
    [-20, -14, 19, 5.5], [19, -17, 23, 6.1],
    [-25, 12, 21, 6.2], [23, 13, 17, 5.4],
  ].map(([x, z, height, width], i) => {
    const tower = new THREE.Group();
    const upper = new THREE.Group();
    const depth = width * .75;
    const hinge = height * .42;
    const side = Math.sign(x);
    const twist = (hash(i + 20) - .5) * .3;
    tower.name = `Damaged tower ${i + 1}`;
    tower.position.set(x, 0, z);
    upper.position.y = hinge;
    tower.add(upper);
    g.add(tower);

    function slab(parent, mat, w, h, d, px, py, pz) {
      const piece = mesh(THREE, parent, box, mat);
      piece.position.set(px, py, pz);
      piece.scale.set(w, h, d);
      return piece;
    }

    slab(tower, stone, width, hinge, depth, 0, hinge / 2, 0);
    slab(upper, stone, width * .65, height - hinge - 3, depth * .68, -.16, (height - hinge - 3) / 2, 0);
    const floors = Math.floor(height / 1.53);
    for (let floor = 0; floor < floors; floor++) {
      const y = floor * 1.53 + .35;
      const high = y >= hinge;
      const parent = high ? upper : tower;
      const localY = high ? y - hinge : y;
      const cut = smooth(clamp((y - height * .57) / (height * .38)));
      const w = width * (1 - .56 * cut);
      const offset = -side * cut * .95;
      slab(parent, concrete, w, .21, depth * (1 - .3 * cut), offset, localY, 0)
        .rotation.y = cut * twist;
      if (floor === floors - 1) continue;
      for (let column = 0; column < 5; column++) {
        const seed = (i * 29 + floor) * 17 + column;
        if (hash(seed) < .17 + cut * .68) continue;
        const panelX = offset + w * (column - 2) / 5;
        const panelZ = depth * (.51 - .15 * cut);
        const mat = hash(seed + 26) < .08 ? ember : glass;
        slab(parent, mat, w * .145, .97, .1, panelX, localY + .62, panelZ);
        if (high && hash(seed + 43) > .62) {
          slab(upper, concrete, .13, 1.37 + cut * 1.8, .18, panelX, localY + .78, panelZ + .06)
            .rotation.z = (hash(seed + 54) - .5) * .53;
        }
      }
    }
    for (let j = 0; j < 9; j++) {
      const piece = mesh(THREE, g, rubbleGeo, j % 3 ? stone : concrete);
      piece.position.set(x + side * (.8 + hash(j + i * 31) * 4.7), .27, z + (hash(j + 8) - .5) * 7);
      piece.scale.set(.35 + hash(j + 1) * .58, .25 + hash(j + 2) * .43, .38 + hash(j + 3) * .58);
      piece.rotation.y = j * 2.4;
    }
    const fragments = Array.from({ length: 18 }, (_, j) => {
      const piece = mesh(THREE, g, rubbleGeo, j % 3 ? concrete : stone);
      const r = hash(i * 40 + j);
      return { piece, r, launchHeight: hinge + r * (height - hinge), size: .18 + .54 * hash(j + 150) };
    });
    const smokeMaterial = smokeMat.clone();
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: tex, color: 0xff5018, transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false,
    }));
    g.add(glow);
    const smoke = Array.from({ length: 9 }, () => mesh(THREE, g, smokeGeo, smokeMaterial));
    const flames = Array.from({ length: 7 }, () => mesh(THREE, g, smokeGeo, hotMat));
    markFx(glow);
    smoke.forEach(markFx);
    flames.forEach(markFx);
    return { tower, upper, height, side, hinge, twist, x, z, fragments, smoke, flames, glow };
  });

  function setCollapse(u, t) {
    const progress = clamp(u);
    towers.forEach(({ tower, upper, height, side, hinge, twist, x, z, fragments, smoke, flames, glow }, i) => {
      const delay = .08 * i;
      const q = clamp((progress - delay) / (1 - delay));
      const bend = q * q;
      const fall = smooth(clamp((q - .32) / .68));
      tower.rotation.set(twist * bend, 0, -side * (.035 + .17 * bend));
      tower.position.y = -hinge * .2 * fall;
      upper.position.y = hinge - (hinge + 1) * fall;
      upper.position.x = side * (3.6 * fall);
      upper.rotation.set(twist * bend * 2, twist * bend, -side * (.07 + 1.23 * fall));
      for (const { piece, r, launchHeight, size } of fragments) {
        const age = clamp((q - .18 - .43 * r) / (.61 - .27 * r));
        piece.visible = age > 0;
        if (!piece.visible) continue;
        piece.position.set(x + side * (1.7 + r + age * (2.1 + 5.4 * r)),
          Math.max(size * .53, launchHeight * (1 - age ** 2)), z + (r - .5) * (5 + 4 * age));
        piece.scale.set(size, size * .57, size * .88);
        piece.rotation.set(age * (4 + 5 * r), r * TAU, side * age * 7);
      }
      const activity = Math.max(.12, Math.sin(Math.PI * q * .7));
      const sourceY = .35 + height * .43 * (1 - fall);
      glow.position.set(x + side * (1.4 + 3.7 * fall), sourceY, z + .9);
      glow.scale.set(6 + activity * 7, 5 + activity * 6, 1);
      glow.material.opacity = activity * (.52 + .15 * Math.sin(t * 18 + i));
      smoke[0].material.opacity = .38 + .27 * activity;
      smoke.forEach((puff, j) => {
        const age = fract(j / smoke.length + t * (.47 + .15 * activity) + i * .23);
        const r = .66 + age * (1.3 + activity * 2.3);
        puff.position.copy(glow.position);
        puff.position.x += side * age * 3.2 + .88 * Math.sin(t + i + j);
        puff.position.y += age * (3.4 + 8 * activity);
        puff.position.z -= age * 1.4 + hash(j + i);
        puff.scale.set(r, r * (1 + .35 * age), r);
        puff.rotation.set(age, age * 2, j);
      });
      flames.forEach((flame, j) => {
        const age = fract(j / flames.length + (2.3 + activity) * t + i * .16);
        const r = (.22 + .51 * activity) * Math.sin(Math.PI * age);
        flame.position.copy(glow.position);
        flame.position.x += (hash(j + i * 33) - .5) * (1.5 + activity * 2);
        flame.position.y += age * (1 + 2.9 * activity);
        flame.position.z += .65 + (hash(j + 63) - .5) * 1.6;
        flame.scale.set(r, r * (2 + .7 * activity), r);
      });
    });
  }

  attach(S, g, 'Collapsible plaza ruins');
  setCollapse(0, 0);
  return { g, setCollapse };
}

function cloudTexture(S) {
  return S.canvasTex(512, 256, (ctx, width, height) => {
    for (let i = 0; i < 72; i++) {
      const x = width * (.19 + .62 * hash(i + 9));
      const spread = 1 - Math.abs(2 * x / width - 1);
      const y = height * (.5 + (hash(i + 177) - .5) * .47 * spread);
      const radius = 28 + 48 * hash(i + 351);
      const puff = ctx.createRadialGradient(x, y, 0, x, y, radius);
      puff.addColorStop(0, `rgba(236,217,244,${.23 + .49 * hash(i + 66)})`);
      puff.addColorStop(.55, 'rgba(154,139,177,.22)');
      puff.addColorStop(1, 'rgba(61,48,83,0)');
      ctx.fillStyle = puff;
      ctx.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
    }
  });
}

function vortexTexture(S) {
  return S.canvasTex(512, 512, (ctx, width, height) => {
    const cx = width / 2;
    const cy = height / 2;
    ctx.lineCap = 'round';
    for (let arm = 0; arm < 39; arm++) {
      const violet = arm % 3 === 0;
      const gap = .68 + .34 * hash(arm + 14);
      const phase = arm * 2.399963;
      const end = 114 + 120 * hash(arm + 5);
      const start = 5 + 48 * hash(arm + 128);
      const rgb = violet ? '185,65,255' : '255,37,103';
      const fade = ctx.createRadialGradient(cx, cy, 0, cx, cy, end);
      fade.addColorStop(0, `rgba(${rgb},0)`);
      fade.addColorStop(.26, `rgba(${rgb},${.43 + .5 * hash(arm + 62)})`);
      fade.addColorStop(.7, `rgba(${rgb},.52)`);
      fade.addColorStop(1, `rgba(${rgb},0)`);
      ctx.strokeStyle = fade;
      ctx.beginPath();
      for (let j = 0; j <= 70; j++) {
        const r = start + (end - start) * j / 70;
        const a = phase + gap * 2.9 * Math.log(r / 32) + .055 * Math.sin(r * .07 + arm);
        const x = cx + r * Math.cos(a);
        const y = cy + r * Math.sin(a);
        if (j === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.lineWidth = 2 + 8 * hash(arm + 125);
      ctx.stroke();
    }
  });
}

export function buildBossCrimsonSky(S) {
  const { THREE, scene } = S;
  const g = new THREE.Group();
  const cloudMap = cloudTexture(S);
  const cloudMat = new THREE.MeshBasicMaterial({
    map: cloudMap, color: 0x333346, side: THREE.DoubleSide,
    transparent: true, depthWrite: false, fog: false,
  });
  const cloudGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const banks = [-1, 1].flatMap(side => Array.from({ length: 21 }, (_, i) => {
    const layer = i % 3;
    const cloud = mesh(THREE, g, cloudGeo, cloudMat);
    const x = side * (7 + (Math.floor(i / 3) % 3) * 13 + hash(i + side * 28) * 4);
    const z = -39 + Math.floor(i / 3) * 8.6 + layer * 3;
    cloud.position.set(x, 26.4 + layer * 3.3, z);
    cloud.scale.set(30 + hash(i + 8) * 16, 1, 18 + hash(i + 42) * 11);
    return { cloud, x, z, side, layer };
  }));

  const portal = new THREE.Group();
  portal.position.set(0, 33.8, -11);
  g.add(portal);
  const map = vortexTexture(S);
  const spirals = [1, .73].map((size, i) => {
    const layer = mesh(THREE, portal, cloudGeo,
      light(THREE, i ? 0xffa8d8 : 0xffefff, 1, { map, side: THREE.DoubleSide }));
    layer.scale.set(38 * size, 1, 33 * size);
    layer.position.y = -.4 * i;
    return layer;
  });
  const eye = mesh(THREE, portal, cloudGeo,
    light(THREE, CRIMSON, .85, { map: glowTex(S), side: THREE.DoubleSide }));
  const shaftMap = verticalFade(S);
  const shaftGeo = new THREE.CylinderGeometry(.32, 1, 1, 18, 1, true);
  const rays = Array.from({ length: 11 }, (_, i) =>
    mesh(THREE, portal, shaftGeo, light(THREE, i % 3 ? CRIMSON : VIOLET, 0,
      { map: shaftMap, side: THREE.DoubleSide })));
  const arcMat = light(THREE, 0xff8bd6, .96);
  const branchMat = light(THREE, VIOLET, .7);
  const bolts = Array.from({ length: 8 }, (_, i) => {
    const cluster = new THREE.Group();
    portal.add(cluster);
    const path = Array.from({ length: 12 }, (_, j) => {
      const f = j / 11;
      return new THREE.Vector3((hash(i * 12 + j) - .5) * (1 + 3.7 * f) + f * 3.8,
        -f * (10 + 12 * hash(i + 21)), (hash(i * 12 + j + 300) - .5) * 2.6 * f);
    });
    // Linear curve segments preserve the hard corners of each lightning arc.
    const route = new THREE.CurvePath();
    for (let j = 1; j < path.length; j++) route.add(new THREE.LineCurve3(path[j - 1], path[j]));
    mesh(THREE, cluster, new THREE.TubeGeometry(route, 88, .056, 4, false), arcMat);
    const fork = new THREE.CurvePath();
    let from = path[4];
    for (let j = 1; j <= 4; j++) {
      const to = path[4 + j].clone().add(new THREE.Vector3(-j * .58, j * .13, j * .25));
      fork.add(new THREE.LineCurve3(from, to));
      from = to;
    }
    mesh(THREE, cluster, new THREE.TubeGeometry(fork, 32, .028, 4, false), branchMat);
    return cluster;
  });

  const skyTarget = new THREE.Color(0x2a030d);
  const fogTarget = new THREE.Color(0x480713);
  const cloudNight = cloudMat.color.clone();
  const cloudRed = new THREE.Color(0x5f2238);
  const skyTint = new THREE.Color();
  let originalSky = scene.background;
  let originalFog;
  let fogStart;
  const start = new THREE.Vector3();
  const end = new THREE.Vector3();
  const heading = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);

  function set(t, { crimson = 0, split = 0, vortex = 0 } = {}) {
    const red = smooth(clamp(crimson));
    const open = clamp(split);
    const part = 1 - (1 - open) ** 2.7;
    const energy = clamp(vortex);
    if (red > 0) {
      if (scene.background !== skyTint) originalSky = scene.background;
      if (originalSky?.isColor) skyTint.copy(originalSky).lerp(skyTarget, red);
      else skyTint.set(0x070a15).lerp(skyTarget, red);
      scene.background = skyTint;
    } else if (scene.background === skyTint) scene.background = originalSky;
    if (red > 0 && scene.fog) {
      if (scene.fog !== originalFog) {
        originalFog = scene.fog;
        fogStart = originalFog.color.clone();
      }
      scene.fog.color.copy(fogStart).lerp(fogTarget, red);
    } else if (originalFog) {
      originalFog.color.copy(fogStart);
      originalFog = null;
    }
    cloudMat.color.copy(cloudNight).lerp(cloudRed, red);

    for (const { cloud, x, z, side, layer } of banks) {
      const gust = Math.sin(Math.PI * open) * Math.sin(t * 22 + z);
      cloud.position.x = x + side * (part * (19 + layer * 5) + gust * 1.6) + Math.sin(t * .57 + z) * 1.1;
      cloud.position.z = z + Math.sin(t * .7 + x) * 1.25;
      cloud.rotation.set(.035 * gust, side * (part * .31 + Math.sin(t * .32 + z) * .12), gust * .046);
    }
    portal.visible = energy > 0;
    if (!portal.visible) return;
    spirals.forEach((layer, i) => {
      layer.rotation.y = t * (i ? -.89 : .68);
      layer.material.opacity = energy * (i ? .57 : .97);
    });
    const pulse = .5 + .5 * Math.sin(t * 7);
    eye.scale.set(6 + 2 * pulse, 1, 6 + 2 * pulse);
    eye.material.opacity = energy * (.54 + .23 * pulse);
    rays.forEach((ray, i) => {
      const angle = i * TAU / rays.length + t * .19;
      start.set(Math.cos(angle) * 2.3, -.45, Math.sin(angle) * 2.3);
      const r = 9 + 7 * hash(i + 63);
      end.set(Math.cos(angle) * r, -24 - hash(i + 40) * 8, Math.sin(angle) * r);
      heading.subVectors(start, end);
      ray.position.copy(start).lerp(end, .5);
      ray.scale.set(1.2 + hash(i + 7) * 1.9, heading.length(), 1.2 + hash(i + 7) * 1.9);
      ray.quaternion.setFromUnitVectors(up, heading.normalize());
      ray.material.opacity = energy * (.11 + .26 * Math.sin(t * 6.5 + i) ** 4);
    });
    bolts.forEach((bolt, i) => {
      const angle = i * TAU / bolts.length + Math.floor(t * 12) * .27;
      const r = 3.7 + 5 * hash(i + 42);
      bolt.position.set(Math.cos(angle) * r, -.5, Math.sin(angle) * r);
      bolt.rotation.y = -angle;
      bolt.visible = hash(Math.floor(t * 19) * 13 + i) > .78;
      bolt.scale.setScalar(.7 + .3 * energy);
    });
    arcMat.opacity = .92 * energy;
    branchMat.opacity = .65 * energy;
  }

  markFx(portal);
  attach(S, g, 'Vexar crimson storm');
  set(0);
  return { g, set };
}
