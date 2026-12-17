// Alien Fleet / Scout turnaround models. Y is up, +Z is forward.
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { glowTex, markFx } from './fx.js';

const TAU = Math.PI * 2;
const CYAN = 0x68e8ff;
const VIOLET = 0xb68aff;
const RED = 0xff4255;

function solid(S, parent, geometry, material, ink, position = [0, 0, 0]) {
  const part = S.mesh(geometry, material, ink);
  part.position.set(...position);
  parent.add(part);
  return part;
}

function pivot(THREE, parent, position = [0, 0, 0]) {
  const group = new THREE.Group();
  group.position.set(...position);
  parent.add(group);
  return group;
}

function tag(root, scale, label) {
  root.scale.setScalar(scale);
  root.traverse(object => {
    object.userData.noCollide = true;
    object.userData.label = label;
  });
}

function lightMaterial(THREE, color, additive = false) {
  return new THREE.MeshBasicMaterial({
    color, fog: false, toneMapped: false, transparent: true, depthWrite: false,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
  });
}

function lightMesh(THREE, parent, geometry, material, position = [0, 0, 0]) {
  const part = markFx(new THREE.Mesh(geometry, material));
  part.position.set(...position);
  parent.add(part);
  return part;
}

function halo(S, parent, color, position, diameter) {
  const { THREE } = S;
  const sprite = markFx(new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTex(S), color, fog: false, toneMapped: false, transparent: true,
    depthWrite: false, blending: THREE.AdditiveBlending,
  })));
  sprite.position.set(...position);
  sprite.scale.set(diameter, diameter, 1);
  parent.add(sprite);
  return sprite;
}

function power(materials, level, time, rate) {
  const p = Math.max(0, Math.min(1, level));
  const pulse = p * (0.90 + 0.10 * Math.cos(time * rate));
  for (const material of materials) material.opacity = pulse;
  return pulse;
}

function box(width, height, depth, bevel) {
  return new RoundedBoxGeometry(width, height, depth, 1, bevel);
}

function lathe(THREE, profile, segments = 96, start = 0, arc = TAU) {
  return new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), segments, start, arc);
}

function shape(THREE, points) {
  return new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
}

function plate(THREE, points, depth, bevel) {
  return new THREE.ExtrudeGeometry(shape(THREE, points), {
    depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2,
  });
}

function deckPlate(S, parent, points, height, depth, bevel, material, ink, slope = 0) {
  const geometry = plate(S.THREE, points, depth, bevel);
  geometry.rotateX(Math.PI / 2);
  const vertices = geometry.attributes.position;
  if (material.map) {
    geometry.computeBoundingBox();
    const { min, max } = geometry.boundingBox;
    const uv = geometry.attributes.uv;
    for (let i = 0; i < vertices.count; i++) {
      uv.setXY(i, (vertices.getX(i) - min.x) / (max.x - min.x), (vertices.getZ(i) - min.z) / (max.z - min.z));
    }
    geometry.boundingBox = null;
  }
  for (let i = 0; i < vertices.count; i++) {
    vertices.setY(i, vertices.getY(i) + slope * vertices.getZ(i));
  }
  geometry.computeVertexNormals();
  return solid(S, parent, geometry, material, ink, [0, height, 0]);
}

function circleTrack(THREE, parent, radius, tube, y, material, arc = TAU, heading = 0) {
  const ring = lightMesh(THREE, parent, new THREE.TorusGeometry(radius, tube, 8, 64, arc), material, [0, y, 0]);
  ring.rotation.set(Math.PI / 2, heading + arc - Math.PI / 2, 0, 'YXZ');
  return ring;
}

function hullTexture(S, sectors) {
  return S.canvasTex(1536, 512, (ctx, width, height) => {
    const colors = ['#303e50', '#3c4c60', '#263443', '#45566a', '#354558'];
    const tile = width / sectors;
    const bands = [0, 58, 122, 194, 252, 320, 386, 454, height];
    ctx.fillStyle = '#151e29';
    ctx.fillRect(0, 0, width, height);
    for (let row = 0; row < bands.length - 1; row++) {
      const y = bands[row];
      const h = bands[row + 1] - y;
      for (let i = -1; i < sectors; i++) {
        const x = (i + (row % 2) * 0.33) * tile;
        ctx.fillStyle = colors[((i + 1) * 7 + row * 3) % colors.length];
        ctx.fillRect(x + 2, y + 3, tile - 4, h - 6);
        ctx.fillStyle = '#596c7f';
        ctx.fillRect(x + 4, y + 4, tile - 10, 2);
        ctx.fillStyle = '#202d3a';
        ctx.fillRect(x + tile * 0.12, y + h * 0.44, tile * 0.36, h * 0.30);
        ctx.fillStyle = '#52667a';
        ctx.fillRect(x + tile * 0.15, y + h * 0.48, tile * 0.29, h * 0.19);
        ctx.fillStyle = row % 3 === 1 ? '#5f9cad' : '#758797';
        ctx.fillRect(x + tile * 0.69, y + h * 0.67, tile * 0.12, 2);
        ctx.fillRect(x + tile - 11, y + 11, 3, 3);
      }
    }
  });
}

function vent(S, parent, x, y, z, width, length, dark, metal, ink, slope = 0) {
  const mount = pivot(S.THREE, parent, [x, y, z]);
  mount.rotation.x = -Math.atan(slope);
  solid(S, mount, box(width, 0.045, length, 0.012), dark, ink);
  for (let i = -2; i <= 2; i++) {
    solid(S, mount, box(width * 0.75, 0.021, length * 0.08, 0.005), metal, ink * 0.35,
      [0, 0.026, length * i * 0.16]);
  }
}

export function warship(S, { scale = 1, mother = false } = {}) {
  const { THREE } = S;
  const g = new THREE.Group();
  const count = mother ? 12 : 8;
  const radius = mother ? 8 : 4.8;
  const ink = mother ? 0.036 : 0.023;
  const gap = mother ? 0 : 0.51;
  const arc = TAU - gap * 2;
  const hull = S.toon(0xffffff, { map: hullTexture(S, count) });
  const trim = S.toon(mother ? 0x4c5d70 : 0x43566b);
  const edge = S.toon(0x596d82);
  const dark = S.toon(0x1a2532);
  const cyan = lightMaterial(THREE, CYAN);
  const violet = mother ? lightMaterial(THREE, VIOLET) : cyan;
  const plasma = lightMaterial(THREE, 0x75dfff, true);
  const purplePlasma = mother ? lightMaterial(THREE, 0xa669ff, true) : plasma;
  const lightMaterials = mother ? [cyan, violet, plasma, purplePlasma] : [cyan, plasma];

  // Profile runs from the lower hub, through the stepped rim, to the upper hub.
  const profile = mother ? [
    [0, -1.14], [1.9, -1.14], [2.15, -1.27], [3.05, -1.27], [3.22, -1.05],
    [4.6, -1.02], [4.76, -0.84], [6.65, -0.79], [7.32, -0.63], [7.83, -0.39],
    [8, -0.20], [8, 0.18], [7.87, 0.33], [7.42, 0.56], [6.76, 0.79],
    [5.82, 1.02], [4.44, 1.33], [3.04, 1.62], [1.56, 1.81], [0, 1.81],
  ] : [
    [0, -0.62], [1.42, -0.62], [1.62, -0.75], [2.30, -0.66], [3.65, -0.44],
    [4.42, -0.29], [4.7, -0.15], [4.8, -0.04], [4.8, 0.15], [4.64, 0.24],
    [4.26, 0.32], [3.31, 0.52], [2.44, 0.69], [1.18, 0.87], [0, 0.87],
  ];
  solid(S, g, lathe(THREE, profile, 120, gap, arc), hull, ink);
  if (!mother) {
    // Close the two radial faces at the crescent's open bow.
    const closure = S.toon(0x29394a, { side: THREE.DoubleSide });
    for (const angle of [-gap, gap]) {
      const cut = solid(S, g, new THREE.ShapeGeometry(shape(THREE, profile)), closure, ink * 0.6);
      cut.rotation.y = angle - Math.PI / 2;
    }
  }

  const beltY = mother ? -0.02 : 0.035;
  const mounts = pivot(THREE, g);
  for (let i = 0; i < count; i++) {
    const angle = gap + (i + 0.5) * arc / count;
    const spoke = pivot(THREE, mounts);
    spoke.rotation.y = angle;
    const a = mother ? 1.87 : 1.32;
    const b = radius - 0.14;
    const height = mother ? 2.31 : 1.17;
    const slope = mother ? -0.246 : -0.197;
    const width = 0.58;
    deckPlate(S, spoke, [
      [-width * 0.58, a], [width * 0.58, a], [width, b - 0.32],
      [width * 0.78, b], [-width * 0.78, b], [-width, b - 0.32],
    ], height, mother ? 0.44 : 0.22, 0.055, trim, ink, slope);
    deckPlate(S, spoke, [
      [-width * 0.26, a + 0.40], [width * 0.26, a + 0.40],
      [width * 0.53, b - 0.27], [-width * 0.53, b - 0.27],
    ], height + 0.066, 0.04, 0.024, edge, ink * 0.55, slope);
    const ventR = radius * (i % 2 ? 0.67 : 0.78);
    vent(S, spoke, 0, height + slope * ventR + 0.11, ventR, width * 0.84, mother ? 0.82 : 0.53,
      dark, edge, ink * 0.45, slope);

    solid(S, spoke, box(width * 1.55, mother ? 0.63 : 0.30, 0.34, 0.08), trim, ink,
      [0, beltY, radius - 0.02]);
    lightMesh(THREE, spoke, box(width, mother ? 0.105 : 0.071, 0.045, 0.018), cyan,
      [0, beltY, radius + 0.156]);
    // Belly spokes divide the reactor armor into wedges even while the plasma moves.
    deckPlate(S, spoke, [
      [-width * 0.32, a], [width * 0.32, a], [width * 0.80, b], [-width * 0.80, b],
    ], mother ? -1.69 : -1.00, 0.11, 0.045, trim, ink, mother ? 0.162 : 0.175);

    const sector = arc / count;
    circleTrack(THREE, g, radius + 0.015, mother ? 0.083 : 0.052, beltY,
      i % 3 === 1 ? violet : cyan, sector - (mother ? 0.16 : 0.29),
      angle - sector / 2 + (mother ? 0.08 : 0.145));
  }

  for (const side of [-1, 1]) {
    // The mother keeps a round perimeter. Her shorter prongs are inset against the bow.
    const plan = mother ? [
      [2.00, 4.42], [3.64, 3.81], [5.35, 4.44], [5.59, 5.61], [4.61, 7.02],
      [3.44, 7.80], [2.65, 7.82], [3.20, 6.88], [3.40, 6.22], [3.03, 5.43],
    ] : [
      [1.15, -0.25], [2.92, -0.14], [4.42, 0.91], [4.48, 2.32],
      [3.90, 3.54], [2.67, 4.65], [1.45, 5.32], [1.80, 4.44],
      [2.20, 3.22], [2.28, 2.00], [1.92, 1.12],
    ];
    const mirrored = plan.map(([x, z]) => [side * x, z]);
    deckPlate(S, g, mirrored, mother ? 1.02 : 0.68, mother ? 0.65 : 0.41,
      mother ? 0.15 : 0.09, hull, ink, mother ? -0.106 : -0.108);
    const seam = mother
      ? [[side * 3.16, 0.70, 5.1], [side * 4.31, 0.57, 5.69], [side * 3.85, 0.46, 6.67]]
      : [[side * 3.29, 0.57, 1.87], [side * 3.34, 0.46, 2.93], [side * 2.30, 0.32, 4.52]];
    vein(THREE, g, seam, mother ? 0.030 : 0.022, cyan);
  }

  if (mother) {
    const command = [
      [0, 1.56], [3.29, 1.56], [3.34, 1.76], [3.14, 1.89], [2.96, 2.13],
      [2.71, 2.32], [2.42, 2.38], [2.37, 2.56], [2.08, 2.73], [1.66, 2.79],
      [1.55, 3.00], [1.28, 3.16], [0.86, 3.25], [0.76, 3.50], [0, 3.50],
    ];
    solid(S, g, lathe(THREE, command), trim, ink);
    for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12;
      circleTrack(THREE, g, 3.065, 0.048, 2.03, cyan, 0.36, a);
      circleTrack(THREE, g, 2.435, 0.058, 2.47, i % 2 ? violet : cyan, 0.32, a + 0.08);
    }
    const antenna = pivot(THREE, g, [0, 3.50, 0]);
    solid(S, antenna, lathe(THREE, [
      [0, 0], [0.66, 0], [0.67, 0.14], [0.48, 0.24], [0.41, 0.46],
      [0.26, 0.53], [0.21, 0.98], [0.13, 1.54], [0.085, 2.34], [0, 2.67],
    ], 48), dark, ink * 0.7);
    for (const [r, y] of [[0.71, 0.03], [0.49, 0.24], [0.34, 0.58], [0.20, 1.12], [0.13, 1.91]]) {
      circleTrack(THREE, antenna, r, 0.035, y, y === 0.24 ? violet : cyan);
    }
    lightMesh(THREE, antenna, lathe(THREE, [[0, 2.30], [0.09, 2.30], [0.065, 2.64], [0, 2.70]], 20), cyan);
    for (let i = 0; i < 4; i++) {
      const strut = pivot(THREE, antenna);
      strut.rotation.y = i * TAU / 4;
      deckPlate(S, strut, [[-0.105, 0.23], [0.105, 0.23], [0.075, 0.89], [-0.075, 0.89]],
        1.73, 0.10, 0.03, edge, ink * 0.65, -1.63);
      vein(THREE, strut, [[0, 0.19, 0.69], [0, 0.76, 0.47], [0, 1.36, 0.29]], 0.023, cyan);
    }
  } else {
    deckPlate(S, g, [[-1.22, -2.64], [1.22, -2.64], [1.34, -0.10], [0.77, 2.25],
      [0.40, 2.60], [-0.40, 2.60], [-0.77, 2.25], [-1.34, -0.10]],
    0.71, 1.08, 0.16, trim, ink);
    const cockpit = pivot(THREE, g, [0, 0.77, 0.25]);
    solid(S, cockpit, lathe(THREE, [[0, 0], [1.27, 0], [1.27, 0.13], [1.03, 0.28],
      [0.78, 0.40], [0.59, 0.44], [0, 0.44]], 64), dark, ink);
    circleTrack(THREE, cockpit, 1.12, 0.060, 0.22, cyan, TAU * 0.80, 0.34);
    const ridge = solid(S, g, box(0.79, 0.37, 2.58, 0.16), edge, ink, [0, 0.90, -1.54]);
    ridge.rotation.x = -0.075;
    for (const x of [-0.82, 0, 0.82]) {
      solid(S, g, box(0.57, 0.39, 0.46, 0.09), dark, ink, [x, 0.14, -4.58]);
      lightMesh(THREE, g, box(0.40, 0.16, 0.060, 0.023), cyan, [x, 0.14, -4.83]);
    }
  }

  const reactorY = mother ? -1.51 : -0.76;
  solid(S, g, lathe(THREE, [[0, reactorY - 0.13], [radius * 0.17, reactorY - 0.13],
    [radius * 0.19, reactorY - 0.04], [radius * 0.24, reactorY + 0.26], [0, reactorY + 0.26]], 64), dark, ink);
  circleTrack(THREE, g, radius * 0.161, mother ? 0.092 : 0.052, reactorY - 0.18, cyan);
  const core = lightMesh(THREE, g, new THREE.SphereGeometry(radius * 0.115, 32, 16),
    mother ? violet : cyan, [0, reactorY - 0.13, 0]);
  const rotorA = pivot(THREE, g);
  const rotorB = pivot(THREE, g);
  const tracks = mother ? [
    [0.31, -1.45, rotorA, purplePlasma], [0.49, -1.32, rotorB, plasma],
    [0.65, -1.20, rotorA, purplePlasma], [0.81, -1.04, rotorB, plasma],
  ] : [[0.35, -0.83, rotorA, plasma], [0.67, -0.69, g, cyan]];
  for (const [ratio, y, rotor, material] of tracks) {
    const trackRadius = radius * ratio;
    const segments = mother ? 6 : 4;
    for (let i = 0; i < segments; i++) {
      const start = i * TAU / segments + (ratio % 0.2);
      circleTrack(THREE, rotor, trackRadius, mother ? 0.081 : 0.048, y, material, TAU / segments - 0.15, start);
      circleTrack(THREE, rotor, trackRadius, mother ? 0.026 : 0.018, y - 0.044, cyan, 0.16, start + 0.08);
    }
  }
  const glowS = halo(S, g, mother ? VIOLET : CYAN, [0, reactorY - 0.44, 0], radius * 0.82);

  function setPower(p, t = 0) {
    const k = power(lightMaterials, p, t, 14);
    glowS.material.opacity = 0.54 * k;
    glowS.visible = core.visible = k > 0.02;
    core.scale.set(0.91 + 0.09 * k, 0.43 + 0.12 * k, 0.91 + 0.09 * k);
    rotorA.rotation.y = t * 0.72;
    rotorB.rotation.y = -t * 0.48;
  }

  setPower(1);
  tag(g, scale, 'tàu chiến');
  S.scene.add(g);
  return { g, core, glowS, setPower };
}

// Horizontal cross sections, bottom to top. Front and rear radii can differ.
function loft(THREE, sections, sides, faceted = false) {
  const positions = [];
  const indices = [];
  for (const [y, width, front, back, x = 0, z = 0] of sections) {
    for (let j = 0; j < sides; j++) {
      const angle = (j + 0.5) * TAU / sides;
      const c = Math.cos(angle);
      positions.push(x + width * Math.sin(angle), y, z + c * (c > 0 ? front : back));
    }
  }
  for (let i = 0; i < sections.length - 1; i++) {
    for (let j = 0; j < sides; j++) {
      const a = i * sides + j;
      const b = i * sides + (j + 1) % sides;
      indices.push(a, b, a + sides, b, b + sides, a + sides);
    }
  }
  for (let j = 1; j < sides - 1; j++) {
    const end = (sections.length - 1) * sides;
    indices.push(0, j + 1, j, end, end + j, end + j + 1);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  const surface = faceted ? geometry.toNonIndexed() : geometry;
  surface.computeVertexNormals();
  return surface;
}

function vein(THREE, parent, points, radius, material) {
  const path = new THREE.CatmullRomCurve3(points.map(point => new THREE.Vector3(...point)), false, 'centripetal');
  return lightMesh(THREE, parent, new THREE.TubeGeometry(path, points.length * 5, radius, 6, false), material);
}

function armorPanel(S, parent, points, depth, bevel, surface, material, ink) {
  const geometry = plate(S.THREE, points, depth, bevel);
  const vertices = geometry.attributes.position;
  for (let i = 0; i < vertices.count; i++) {
    vertices.setZ(i, vertices.getZ(i) + surface(vertices.getX(i), vertices.getY(i)));
  }
  geometry.computeVertexNormals();
  return solid(S, parent, geometry, material, ink);
}

export function drone(S, { scale = 1 } = {}) {
  const { THREE } = S;
  const g = new THREE.Group();
  const shell = S.toon(0x354458);
  const panel = S.toon(0x4a5c73);
  const dark = S.toon(0x19232e);
  const bevel = S.toon(0x596d80);
  const cyan = lightMaterial(THREE, CYAN);
  const red = lightMaterial(THREE, RED);
  const hot = lightMaterial(THREE, 0xffa095, true);

  const pod = loft(THREE, [
    [-0.66, 0.30, 0.14, 0.13, 0, -0.06],
    [-0.57, 0.44, 0.24, 0.20, 0, -0.05],
    [-0.18, 0.49, 0.30, 0.23, 0, -0.011],
    [0.18, 0.46, 0.26, 0.21, 0, 0.012],
    [0.43, 0.33, 0.17, 0.16, 0, 0.039],
    [0.59, 0.22, 0.12, 0.095, 0, 0.075],
    [0.65, 0.14, 0.080, 0.071, 0, 0.083],
  ], 6, true);
  pod.rotateX(Math.PI / 2);
  solid(S, g, pod, shell, 0.009);

  const collar = solid(S, g, new THREE.CylinderGeometry(0.145, 0.165, 0.073, 8), dark, 0.009, [0, -0.076, 0.657]);
  collar.rotation.x = Math.PI / 2;
  solid(S, g, new THREE.TorusGeometry(0.107, 0.023, 8, 16), bevel, 0.004, [0, -0.076, 0.703]);
  const eye = lightMesh(THREE, g, new THREE.SphereGeometry(0.090, 24, 12), red, [0, -0.076, 0.702]);
  eye.scale.z = 0.38;
  const pupil = lightMesh(THREE, eye, box(0.072, 0.027, 0.009, 0.004), hot, [0, 0, 0.088]);
  const eg = halo(S, g, RED, [0, -0.076, 0.745], 0.53);

  deckPlate(S, g, [[-0.25, -0.38], [0.25, -0.38], [0.26, -0.05], [0.17, 0.22],
    [0, 0.43], [-0.17, 0.22], [-0.26, -0.05]], 0.276, 0.06, 0.018, panel, 0.006, -0.21);
  const topSensor = solid(S, g, new THREE.CylinderGeometry(0.076, 0.095, 0.032, 14), dark, 0.004, [0, 0.314, -0.16]);
  topSensor.rotation.x = 0.14;
  circleTrack(THREE, topSensor, 0.046, 0.008, 0.024, cyan);
  const dash = lightMesh(THREE, g, box(0.11, 0.022, 0.092, 0.009), cyan, [0, 0.258, 0.23]);
  dash.rotation.x = 0.23;

  for (const side of [-1, 1]) {
    const stabilizer = pivot(THREE, g, [side * 0.30, 0.03, -0.08]);
    stabilizer.rotation.z = side * 0.85;
    deckPlate(S, stabilizer, [[0, 0.11], [side * 0.13, 0.035], [side * 0.39, -0.64],
      [side * 0.23, -0.56], [side * 0.025, -0.41]], 0, 0.052, 0.014, panel, 0.006, 0.08);
    deckPlate(S, g, [[side * 0.25, -0.24], [side * 0.51, -0.51], [side * 0.77, -0.73],
      [side * 0.49, -0.75], [side * 0.28, -0.56]], -0.086, 0.048, 0.013, shell, 0.007);

    const engine = solid(S, g, box(0.21, 0.19, 0.47, 0.043), panel, 0.008, [side * 0.256, -0.012, -0.464]);
    engine.rotation.y = side * -0.07;
    solid(S, g, box(0.161, 0.132, 0.047, 0.021), dark, 0.006, [side * 0.273, -0.012, -0.713]);
    lightMesh(THREE, g, box(0.110, 0.065, 0.021, 0.010), cyan, [side * 0.274, -0.012, -0.741]);
    const runningLight = lightMesh(THREE, g, box(0.020, 0.027, 0.178, 0.008), red,
      [side * 0.338, -0.081, 0.267]);
    runningLight.rotation.y = -side * 0.41;
    deckPlate(S, g, [[side * 0.19, -0.29], [side * 0.34, -0.27], [side * 0.28, -0.09],
      [side * 0.18, -0.075]], -0.19, 0.035, 0.012, dark, 0.004);
  }

  const emitter = solid(S, g, new THREE.CylinderGeometry(0.179, 0.149, 0.086, 12), dark, 0.007, [0, -0.224, -0.14]);
  circleTrack(THREE, emitter, 0.114, 0.015, -0.048, cyan);
  lightMesh(THREE, emitter, new THREE.SphereGeometry(0.060, 16, 10), cyan, [0, -0.043, 0]).scale.y = 0.32;
  solid(S, g, box(0.22, 0.074, 0.23, 0.028), panel, 0.006, [0, -0.193, 0.23]);

  function setPower(p, t = 0) {
    const k = power([red, hot, cyan], p, t, 12);
    eye.visible = eg.visible = k > 0.02;
    eg.material.opacity = k * 0.62;
    pupil.position.x = Math.sin(t * 4) * 0.038;
  }

  setPower(1);
  tag(g, scale, 'drone');
  S.scene.add(g);
  return { g, eye, eg, setPower };
}

export function alienTrueForm(S, { scale = 1 } = {}) {
  const { THREE } = S;
  const root = new THREE.Group();
  const dark = S.toon(0x182a39);
  const teal = S.toon(0x2d5365);
  const face = S.toon(0x41687d);
  const indigo = S.toon(0x373f63);
  const armor = S.toon(0x4c567c);
  const edge = S.toon(0x556c88);
  const cyan = lightMaterial(THREE, 0x64eaff);
  const bright = lightMaterial(THREE, 0xc4fbff);
  const ink = 0.003;
  const sculpt = (parent, sections, material, sides = 18) =>
    solid(S, parent, loft(THREE, sections, sides), material, ink);
  const seam = (parent, points, radius = 0.0031) => vein(THREE, parent, points, radius, cyan);

  sculpt(root, [
    [0.86, 0.095, 0.076, 0.075], [0.91, 0.143, 0.099, 0.124],
    [1.00, 0.152, 0.104, 0.114], [1.09, 0.116, 0.090, 0.097],
    [1.19, 0.130, 0.104, 0.106], [1.30, 0.175, 0.128, 0.122],
    [1.42, 0.224, 0.130, 0.118], [1.49, 0.209, 0.100, 0.107],
    [1.55, 0.083, 0.066, 0.067],
  ], dark);
  sculpt(root, [
    [1.47, 0.089, 0.068, 0.073], [1.53, 0.069, 0.057, 0.068, 0, -0.012],
    [1.58, 0.049, 0.052, 0.056, 0, -0.022], [1.65, 0.060, 0.049, 0.063, 0, -0.027],
  ], teal);

  const head = pivot(THREE, root, [0, 1.57, 0.008]);
  sculpt(head, [
    [0.004, 0.029, 0.067, 0.037, 0, 0.011],
    [0.022, 0.044, 0.091, 0.051, 0, 0.005],
    [0.070, 0.061, 0.103, 0.071],
    [0.109, 0.087, 0.107, 0.101],
    [0.151, 0.099, 0.093, 0.142],
    [0.195, 0.105, 0.072, 0.188, 0, -0.013],
    [0.226, 0.096, 0.066, 0.194, 0, -0.020],
    [0.255, 0.073, 0.056, 0.154, 0, -0.036],
    [0.274, 0.045, 0.046, 0.097, 0, -0.040],
    [0.280, 0.010, 0.015, 0.044, 0, -0.043],
  ], indigo, 32);
  const mask = (x, y) => 0.104 - Math.abs(x) * 0.52 - Math.max(0, y - 0.143) * 0.38;
  armorPanel(S, head, [[-0.025, 0.010], [-0.044, 0.039], [-0.073, 0.107], [-0.081, 0.157],
    [-0.063, 0.196], [-0.037, 0.243], [0, 0.254], [0.037, 0.243], [0.063, 0.196],
    [0.081, 0.157], [0.073, 0.107], [0.044, 0.039], [0.025, 0.010]], 0.014, 0.005, mask, face, ink * 0.6);
  armorPanel(S, head, [[-0.021, 0.036], [-0.010, 0.042], [0.011, 0.042], [0.022, 0.034],
    [0, 0.036]], 0.002, 0.001, (x, y) => mask(x, y) + 0.016, dark, 0.0008);

  const mirrored = (outline, side) => outline.map(([x, y]) => [x * side, y]);
  for (const side of [-1, 1]) {
    armorPanel(S, head, mirrored([[0.016, 0.103], [0.028, 0.141], [0.060, 0.157],
      [0.086, 0.153], [0.091, 0.136], [0.074, 0.112], [0.038, 0.098]], side),
    0.010, 0.004, (x, y) => mask(x, y) + 0.014, dark, ink * 0.65);
    const eye = mirrored([[0.024, 0.116], [0.039, 0.132], [0.066, 0.140],
      [0.083, 0.139], [0.070, 0.125], [0.045, 0.114]], side);
    const eyeGeometry = plate(THREE, eye, 0.003, 0.0017);
    const positions = eyeGeometry.attributes.position;
    for (let i = 0; i < positions.count; i++) {
      positions.setZ(i, positions.getZ(i) + mask(positions.getX(i), positions.getY(i)) + 0.029);
    }
    lightMesh(THREE, head, eyeGeometry, bright);
    armorPanel(S, head, mirrored([[0.021, 0.141], [0.053, 0.165], [0.079, 0.168],
      [0.090, 0.154], [0.065, 0.153], [0.035, 0.140]], side),
    0.010, 0.003, (x, y) => mask(x, y) + 0.018, edge, ink * 0.65);
    seam(head, [[side * 0.061, 0.183, -0.142], [side * 0.082, 0.193, -0.105],
      [side * 0.101, 0.168, -0.048], [side * 0.092, 0.145, -0.018]], 0.0021);

    const chestSurface = (x, y) => 0.129 - Math.abs(x) * 0.20 - Math.abs(y - 1.397) * 0.19;
    armorPanel(S, root, mirrored([[0.011, 1.437], [0.029, 1.475], [0.111, 1.492],
      [0.181, 1.459], [0.201, 1.409], [0.164, 1.366], [0.087, 1.349], [0.021, 1.374]], side),
    0.021, 0.008, chestSurface, armor, ink);
    seam(root, [[side * 0.158, 1.461, 0.117], [side * 0.126, 1.439, 0.123],
      [side * 0.060, 1.399, 0.143], [side * 0.039, 1.345, 0.151], [0, 1.315, 0.154]], 0.0044);

    for (let i = 0; i < 3; i++) {
      const y = 1.344 - i * 0.064;
      const w = 0.158 - i * 0.015;
      armorPanel(S, root, mirrored([[0.012, y - 0.020], [0.065, y + 0.015], [w - 0.020, y + 0.039],
        [w, y + 0.010], [w - 0.020, y - 0.034], [0.065, y - 0.061]], side),
      0.015, 0.006, x => 0.112 - Math.abs(x) * 0.29 - i * 0.008, i === 1 ? armor : teal, ink * 0.78);
      seam(root, [[side * (w - 0.021), y + 0.008, 0.099 - i * 0.008],
        [side * 0.077, y - 0.017, 0.113 - i * 0.008],
        [side * 0.048, y - 0.042, 0.122 - i * 0.008]], 0.0028);
    }

    armorPanel(S, root, mirrored([[0.048, 1.147], [0.089, 1.125], [0.112, 1.092],
      [0.108, 1.041], [0.070, 0.993], [0.053, 1.037]], side),
    0.020, 0.006, x => 0.103 - Math.abs(x) * 0.28, teal, ink);
    seam(root, [[side * 0.078, 1.173, 0.098], [side * 0.075, 1.112, 0.108],
      [side * 0.069, 1.061, 0.107]]);

    // Scapular shells wrap onto the rear rather than repeating the front breastplate.
    const scapula = armorPanel(S, root, mirrored([[0.04, 1.47], [0.104, 1.501], [0.189, 1.457],
      [0.180, 1.400], [0.098, 1.337], [0.045, 1.382]], side),
    0.016, 0.007, x => 0.112 - Math.abs(x) * 0.24, indigo, ink);
    scapula.rotation.y = Math.PI;
  }

  const corePlate = [[0, 1.379], [0.031, 1.343], [0, 1.285], [-0.031, 1.343]];
  armorPanel(S, root, corePlate, 0.025, 0.005, () => 0.130, teal, ink);
  lightMesh(THREE, root, plate(THREE, [[0, 1.363], [0.016, 1.339], [0, 1.304], [-0.016, 1.339]],
    0.003, 0.002), bright, [0, 0, 0.161]);
  armorPanel(S, root, [[-0.110, 1.036], [-0.085, 1.067], [-0.036, 1.020], [0, 1.006],
    [0.036, 1.020], [0.085, 1.067], [0.110, 1.036], [0.087, 0.954], [0.036, 0.873],
    [-0.036, 0.873], [-0.087, 0.954]], 0.027, 0.009, x => 0.112 - Math.abs(x) * 0.32, indigo, ink);

  for (let i = 0; i < 12; i++) {
    const y = 1.063 + i * 0.042;
    const w = 0.018 + 0.018 * Math.sin(Math.PI * (i + 1) / 13);
    const z = i > 9 ? -0.108 + (i - 9) * 0.014 : -0.123 - 0.012 * Math.sin(i * 0.35);
    const vertebra = pivot(THREE, root, [0, y, z]);
    const shell = [[0, -0.027], [w * 0.82, -0.012], [w, 0.012], [w * 0.56, 0.022],
      [0, 0.014], [-w * 0.56, 0.022], [-w, 0.012], [-w * 0.82, -0.012]];
    solid(S, vertebra, plate(THREE, shell, 0.024, 0.004), teal, ink * 0.7).rotation.y = Math.PI;
    const spine = lightMesh(THREE, vertebra, plate(THREE, shell.map(([x, v]) => [x * 0.63, v * 0.61]),
      0.009, 0.002), cyan, [0, 0, -0.029]);
    spine.rotation.y = Math.PI;
    const fin = solid(S, vertebra, plate(THREE, [[0, -0.020], [-0.050, 0.008], [-0.037, 0.022],
      [-0.015, 0.016], [0, 0.024]], 0.010, 0.002), indigo, ink * 0.65, [0.005, 0, -0.017]);
    fin.rotation.y = -Math.PI / 2;
    seam(vertebra, [[0, -0.007, -0.052], [0, 0.009, -0.066], [0, 0.020, -0.055]], 0.0022);
  }

  const arms = [], elbows = [], wrists = [], hips = [], knees = [], hocks = [], feet = [];
  const down = new THREE.Vector3(0, -1, 0);
  function limb(parent, end, sections, material) {
    const axis = new THREE.Vector3(...end);
    const length = axis.length();
    const shell = sculpt(parent, sections.map(([y, ...radii]) => [y * length, ...radii]), material);
    shell.quaternion.setFromUnitVectors(down, axis.normalize());
    return shell;
  }

  for (const side of [-1, 1]) {
    const shoulder = pivot(THREE, root, [side * 0.216, 1.454, -0.012]);
    const elbowPosition = [side * 0.094, -0.294, -0.006];
    const wristPosition = [side * 0.070, -0.214, 0.031];
    sculpt(shoulder, [
      [-0.096, 0.038, 0.043, 0.043], [-0.066, 0.066, 0.063, 0.058],
      [-0.012, 0.080, 0.076, 0.064], [0.033, 0.063, 0.059, 0.056],
      [0.053, 0.026, 0.028, 0.031],
    ], armor, 16);
    seam(shoulder, [[-side * 0.044, 0.027, 0.042], [-side * 0.041, -0.016, 0.067],
      [-side * 0.022, -0.051, 0.066], [side * 0.018, -0.074, 0.038]]);
    limb(shoulder, elbowPosition, [
      [-1.05, 0.031, 0.035, 0.037], [-0.79, 0.046, 0.047, 0.050],
      [-0.43, 0.055, 0.060, 0.049], [-0.19, 0.044, 0.048, 0.047], [0.02, 0.026, 0.027, 0.026],
    ], teal);
    const elbow = pivot(THREE, shoulder, elbowPosition);
    elbow.name = 'elbow';
    solid(S, elbow, box(0.080, 0.100, 0.084, 0.033), dark, ink);
    const gauntlet = limb(elbow, wristPosition, [
      [-1.02, 0.031, 0.031, 0.029], [-0.81, 0.038, 0.040, 0.035],
      [-0.41, 0.050, 0.051, 0.047], [-0.17, 0.056, 0.050, 0.047],
      [0.06, 0.034, 0.033, 0.034],
    ], indigo);
    seam(gauntlet, [[side * 0.020, -0.049, 0.045], [side * 0.032, -0.104, 0.039],
      [side * 0.020, -0.154, 0.031], [side * 0.015, -0.206, 0.030]]);
    const wrist = pivot(THREE, elbow, wristPosition);
    wrist.name = 'wrist';
    sculpt(wrist, [[-0.076, 0.021, 0.024, 0.022], [-0.053, 0.033, 0.029, 0.026],
      [-0.013, 0.027, 0.028, 0.027], [0.014, 0.027, 0.025, 0.026]], teal, 12);
    for (let i = 0; i < 3; i++) {
      const x = side * (i - 0.85) * 0.022;
      const thumb = i === 0;
      const finger = pivot(THREE, wrist, [x, thumb ? -0.042 : -0.066, thumb ? 0.012 : 0]);
      finger.rotation.z = side * (thumb ? -0.46 : 0.13 * i);
      sculpt(finger, [[-0.071, 0.004, 0.005, 0.004, 0, 0.016], [-0.058, 0.008, 0.009, 0.008, 0, 0.010],
        [-0.034, 0.009, 0.008, 0.009], [-0.023, 0.010, 0.009, 0.010], [0.008, 0.010, 0.010, 0.009]], indigo, 9);
    }
    arms.push(shoulder);
    elbows.push(elbow);
    wrists.push(wrist);

    const hip = pivot(THREE, root, [side * 0.094, 0.963, 0]);
    const kneePosition = [side * 0.046, -0.417, 0.043];
    const hockPosition = [side * 0.026, -0.340, -0.085];
    const thigh = limb(hip, kneePosition, [
      [-1.04, 0.042, 0.040, 0.039], [-0.82, 0.059, 0.059, 0.054],
      [-0.49, 0.078, 0.085, 0.067], [-0.22, 0.075, 0.074, 0.075], [0.04, 0.049, 0.054, 0.053],
    ], indigo);
    armorPanel(S, thigh, mirrored([[0.010, -0.075], [0.038, -0.054], [0.065, -0.141],
      [0.062, -0.249], [0.031, -0.350], [0.015, -0.334]], side), 0.012, 0.004,
    (x, y) => 0.076 - Math.abs(x) * 0.32 - Math.abs(y + 0.185) * 0.15, armor, ink * 0.68);
    seam(thigh, [[side * 0.050, -0.095, 0.049], [side * 0.057, -0.176, 0.066],
      [side * 0.039, -0.265, 0.069], [side * 0.021, -0.328, 0.054]]);
    const knee = pivot(THREE, hip, kneePosition);
    solid(S, knee, box(0.105, 0.142, 0.105, 0.038), dark, ink);
    armorPanel(S, knee, [[-0.030, 0.037], [0.028, 0.044], [0.043, 0.014],
      [0.026, -0.047], [-0.027, -0.044], [-0.043, -0.012]], 0.020, 0.007, () => 0.052, face, ink);
    for (let i = -1; i <= 1; i++) {
      solid(S, knee, box(0.054, 0.010, 0.012, 0.003), teal, 0.001, [0, i * 0.022, -0.054]);
    }
    const shin = limb(knee, hockPosition, [
      [-1.06, 0.035, 0.033, 0.035], [-0.80, 0.038, 0.037, 0.036],
      [-0.55, 0.051, 0.051, 0.053], [-0.29, 0.065, 0.061, 0.061],
      [-0.08, 0.053, 0.056, 0.053], [0.03, 0.040, 0.033, 0.042],
    ], armor);
    seam(shin, [[side * 0.050, -0.101, 0.040], [side * 0.044, -0.176, 0.042],
      [side * 0.028, -0.235, 0.039]]);
    const hock = pivot(THREE, knee, hockPosition);
    limb(hock, [-side * 0.003, -0.153, 0.059], [
      [-1.04, 0.045, 0.040, 0.037], [-0.68, 0.039, 0.036, 0.034],
      [-0.27, 0.037, 0.036, 0.039], [0.02, 0.035, 0.034, 0.037],
    ], teal);
    const foot = pivot(THREE, hock, [-side * 0.003, -0.206, 0.029]);
    foot.rotation.y = side * 0.20;
    solid(S, foot, box(0.097, 0.082, 0.148, 0.029), dark, ink, [0, 0.041, 0.014]);
    solid(S, foot, box(0.092, 0.055, 0.117, 0.022), indigo, ink, [0, 0.065, 0.049]).rotation.x = 0.26;
    for (const toe of [-1, 1]) {
      const tip = solid(S, foot, box(0.047, 0.041, 0.102, 0.018), armor, ink,
        [toe * 0.025, 0.0205, toe === side ? 0.101 : 0.116]);
      tip.rotation.y = toe * 0.13;
    }
    hips.push(hip);
    knees.push(knee);
    hocks.push(hock);
    feet.push(foot);
  }

  function setGlow(k, t = 0) {
    power([cyan, bright], k, t, 7);
  }

  const rig = { root, head, arms, elbows, wrists, hips, knees, hocks, feet, setGlow };
  rig.set = (t, mode = 'stalk', opts = {}) => {
    setGlow(opts.glow ?? 1, t);
    poseAlien(rig, t, mode, opts);
  };

  setGlow(1);
  tag(root, scale, 'người ngoài hành tinh');
  return rig;
}

// Hệ thống chuyển động khớp toàn thân cho Lính Alien / Mini-Boss (vai, khuỷu, cổ tay, hông, gối, cổ chân, đầu!)
export function poseAlien(al, t, mode = 'stalk', opts = {}) {
  const { head, arms, elbows, wrists, hips, knees, hocks } = al;
  const spd = opts.speed ?? 1.0;
  // Reset khớp về mặc định trước khi áp pose
  head.rotation.set(0, 0, 0);
  for (let i = 0; i < 2; i++) {
    const s = i === 0 ? -1 : 1; // 0 = trái (-x), 1 = phải (+x)
    arms[i].rotation.set(0, 0, 0);
    elbows[i].rotation.set(0, 0, 0);
    wrists[i].rotation.set(0, 0, 0);
    hips[i].rotation.set(0, 0, 0);
    knees[i].rotation.set(0, 0, 0);
    hocks[i].rotation.set(0, 0, 0);
    if (mode === 'stalk') {
      // Bước đi săn mồi hung tợn: chân sải nhịp dài, gối gập đàn hồi, tay vung vuốt chéo nhịp, đầu quét tìm mục tiêu
      const ph = t * 5.4 * spd + (i ? Math.PI : 0);
      const stride = Math.sin(ph);
      const lift = Math.max(0, Math.cos(ph));
      hips[i].rotation.x = -stride * 0.52 - lift * 0.15;
      knees[i].rotation.x = 0.25 + lift * 0.65 + Math.max(0, stride) * 0.22;
      hocks[i].rotation.x = -lift * 0.35;
      arms[i].rotation.x = stride * 0.55 - 0.35;
      arms[i].rotation.z = s * (0.22 + 0.08 * Math.sin(ph));
      elbows[i].rotation.x = -0.75 - Math.max(0, -stride) * 0.35;
      wrists[i].rotation.x = -0.25 + Math.sin(t * 7 + i) * 0.15;
      head.rotation.set(0.12 + Math.sin(t * 3.2) * 0.06, Math.sin(t * 1.9) * 0.32, Math.cos(t * 2.7) * 0.06);
    } else if (mode === 'drop') {
      // Đổ bộ từ không trung: 2 gối co săn, 2 tay dang rộng thăng bằng, đầu cúi nhìn mặt đất
      const u = opts.u ?? 0.5;
      const brace = Math.sin(u * Math.PI);
      hips[i].rotation.x = -0.58 - brace * 0.28;
      knees[i].rotation.x = 0.95 + brace * 0.35;
      hocks[i].rotation.x = -0.45;
      arms[i].rotation.x = -0.55 + brace * 0.3;
      arms[i].rotation.z = s * (0.72 + brace * 0.25);
      elbows[i].rotation.x = -0.65;
      head.rotation.set(0.32, Math.sin(t * 4) * 0.18, 0);
    } else if (mode === 'slash') {
      // Lao vào chém vuốt liên hoàn 2 tay luân phiên cực gắt!
      const ph = t * 7.8 * spd + (i ? Math.PI : 0);
      const sw = Math.sin(ph);
      hips[i].rotation.x = -0.32 + Math.sin(ph * 0.5) * 0.28;
      knees[i].rotation.x = 0.48 + Math.max(0, -sw) * 0.35;
      arms[i].rotation.x = -1.35 + sw * 0.95;
      arms[i].rotation.z = s * (0.35 + Math.max(0, sw) * 0.45);
      elbows[i].rotation.x = -0.45 - Math.max(0, -sw) * 0.85;
      wrists[i].rotation.x = -0.35;
      head.rotation.set(0.18, Math.sin(ph) * 0.28, 0);
    } else if (mode === 'aim') {
      // Thế bắn tia plasma: chân trụ rộng, 1 tay giơ thẳng nhắm bắn, tay kia gồng giữ thăng bằng
      hips[i].rotation.x = i === 0 ? -0.38 : 0.22;
      knees[i].rotation.x = i === 0 ? 0.52 : 0.28;
      arms[i].rotation.x = i === 1 ? -1.48 + Math.sin(t * 14) * 0.05 : -0.42;
      arms[i].rotation.z = s * (i === 1 ? 0.08 : 0.42);
      elbows[i].rotation.x = i === 1 ? -0.18 : -0.95;
      head.rotation.set(-0.08, -0.12, 0);
    } else if (mode === 'stagger') {
      // Bị đấm văng bay xoay trên không: tay chân vung loạn xạ cực thật!
      hips[i].rotation.x = -0.45 + Math.sin(t * 16 + i * 2) * 0.65;
      knees[i].rotation.x = 0.65 + Math.cos(t * 18 + i) * 0.5;
      arms[i].rotation.x = -1.2 + Math.cos(t * 19 + i * 3) * 0.9;
      arms[i].rotation.z = s * (0.85 + Math.sin(t * 15 + i) * 0.4);
      elbows[i].rotation.x = -0.5 + Math.sin(t * 21 + i) * 0.4;
      head.rotation.set(-0.45, Math.sin(t * 14) * 0.4, 0.25);
    } else {
      // 'idle' / 'prowl': hít thở hung tợn, nhún gối, tay vuốt co duỗi sẵn sàng vồ
      const br = Math.sin(t * 4.2 + i * 0.3);
      hips[i].rotation.x = -0.22 - br * 0.06;
      knees[i].rotation.x = 0.36 + br * 0.08;
      arms[i].rotation.x = -0.45 + br * 0.14;
      arms[i].rotation.z = s * (0.28 + br * 0.06);
      elbows[i].rotation.x = -0.88 - br * 0.12;
      head.rotation.set(0.08, Math.sin(t * 2.2) * 0.28, 0);
    }
  }
}
