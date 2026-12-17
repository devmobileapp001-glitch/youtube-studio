// Earth's Defender character kits. Y is up, +Z is forward, time is in seconds.
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { glowTex, markFx } from './fx.js';

const TAU = Math.PI * 2;
const CYAN = 0x62eeff;
const ICE = 0xe8ffff;
const GOLD = 0xffd487;
const PINK = 0xff349e;
const VIOLET = 0xa450ff;
const SIDES = [-1, 1];
const clamp = n => Math.max(0, Math.min(1, n));
const fract = n => n - Math.floor(n);
const hash = n => fract(Math.sin(n * 127.1 + 311.7) * 43758.5453);
const smooth = n => n * n * (3 - 2 * n);
const mix = (a, b, t) => a + (b - a) * t;

function pivot(THREE, parent, position = [0, 0, 0]) {
  const g = new THREE.Group();
  g.position.set(...position);
  parent?.add(g);
  return g;
}

function solid(S, parent, geometry, material, ink = 0.009, position = [0, 0, 0]) {
  const part = S.mesh(geometry, material, ink);
  part.position.set(...position);
  parent.add(part);
  return part;
}

function light(THREE, color, opacity = 1, extra = {}) {
  return new THREE.MeshBasicMaterial({
    color, opacity, fog: false, toneMapped: false, transparent: true,
    depthWrite: false, blending: THREE.AdditiveBlending, ...extra,
  });
}

function fx(THREE, parent, geometry, material, position = [0, 0, 0]) {
  const part = markFx(new THREE.Mesh(geometry, material));
  part.position.set(...position);
  parent.add(part);
  return part;
}

function halo(S, parent, color, position, diameter, opacity) {
  const { THREE } = S;
  const sprite = markFx(new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTex(S), color, opacity, fog: false, toneMapped: false,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  })));
  sprite.position.set(...position);
  sprite.scale.set(diameter, diameter, 1);
  parent.add(sprite);
  return sprite;
}

function ellipsoid(THREE, radii, segments = 24) {
  return new THREE.SphereGeometry(1, segments, 16).scale(...radii);
}

function geometry(THREE, positions, indices, uv) {
  const shape = new THREE.BufferGeometry();
  shape.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  shape.setIndex(indices);
  if (uv) shape.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  shape.computeVertexNormals();
  return shape;
}

// Raised armor plate with a faceted face, inset bevel, and solid reverse.
function plate(THREE, outline, ridge, bevel, depth) {
  const points = [...outline];
  let area = 0;
  points.forEach(([x, y], i) => {
    const [nx, ny] = points[(i + 1) % points.length];
    area += x * ny - y * nx;
  });
  if (area < 0) points.reverse();
  const n = points.length;
  const vertices = points.flat();
  for (const [x, y, z] of points) {
    vertices.push(mix(x, ridge[0], bevel), mix(y, ridge[1], bevel), mix(z, ridge[2], 0.55));
  }
  for (const [x, y, z] of points) vertices.push(x, y, z - depth);
  vertices.push(...ridge);
  const triangles = [];
  for (let i = 0; i < n; i++) {
    const next = (i + 1) % n;
    triangles.push(i, next, next + n, i, next + n, i + n, i + n, next + n, n * 3);
    triangles.push(i, i + n * 2, next + n * 2, i, next + n * 2, next);
  }
  for (let i = 1; i < n - 1; i++) triangles.push(n * 2, n * 2 + i + 1, n * 2 + i);
  if (depth < 0) {
    for (let i = 0; i < triangles.length; i += 3) {
      [triangles[i + 1], triangles[i + 2]] = [triangles[i + 2], triangles[i + 1]];
    }
  }
  const indexed = geometry(THREE, vertices, triangles);
  const faceted = indexed.toNonIndexed();
  indexed.dispose();
  faceted.computeVertexNormals();
  return faceted;
}

// Elliptical sweep with a radius profile for horns, hair, claws, and curved anatomy.
function sweep(THREE, path, widths, flatten = 1, segments = 16, sides = 8) {
  const curve = new THREE.CatmullRomCurve3(path.map(p => new THREE.Vector3(...p)));
  const frames = curve.computeFrenetFrames(segments, false);
  const centers = curve.getSpacedPoints(segments);
  const vertices = [], triangles = [];
  centers.forEach((point, i) => {
    const step = i / segments * (widths.length - 1);
    const idx = Math.min(Math.floor(step), widths.length - 2);
    const r = mix(widths[idx], widths[idx + 1], step - idx);
    for (let k = 0; k < sides; k++) {
      const angle = k / sides * TAU;
      const vertex = point.clone()
        .addScaledVector(frames.normals[i], Math.cos(angle) * r)
        .addScaledVector(frames.binormals[i], Math.sin(angle) * r * flatten);
      vertices.push(vertex.x, vertex.y, vertex.z);
      if (i < segments) {
        const a = i * sides + k, b = i * sides + (k + 1) % sides;
        triangles.push(a, b, a + sides, b, b + sides, a + sides);
      }
    }
  });
  for (let k = 1; k < sides - 1; k++) {
    const end = segments * sides;
    triangles.push(0, k + 1, k, end, end + k, end + k + 1);
  }
  return geometry(THREE, vertices, triangles);
}

function strand(THREE, parent, path, radii, material) {
  return fx(THREE, parent, sweep(THREE, path, radii, 1, 16, 6), material);
}

function cloth(THREE, columns, rows, getPoint) {
  const positions = [], triangles = [], uv = [];
  for (let j = 0; j <= rows; j++) {
    for (let i = 0; i <= columns; i++) {
      const u = i / columns, v = j / rows;
      positions.push(...getPoint(u, v, 0));
      uv.push(u, 1 - v);
      const a = j * (columns + 1) + i;
      if (i < columns && j < rows) triangles.push(a, a + columns + 1, a + 1, a + 1, a + columns + 1, a + columns + 2);
    }
  }
  const shape = geometry(THREE, positions, triangles, uv);
  shape.attributes.position.setUsage(THREE.DynamicDrawUsage);
  return {
    shape,
    set(t, power = 0) {
      const pos = shape.attributes.position;
      for (let j = 0; j <= rows; j++) {
        for (let i = 0; i <= columns; i++) {
          pos.setXYZ(j * (columns + 1) + i, ...getPoint(i / columns, j / rows, t, power));
        }
      }
      pos.needsUpdate = true;
      shape.computeVertexNormals();
    },
  };
}

function capeTexture(S) {
  return S.canvasTex(512, 768, (ctx, w, h) => {
    const field = ctx.createLinearGradient(0, 0, w * 0.25, h);
    field.addColorStop(0, '#100b26');
    field.addColorStop(0.48, '#281644');
    field.addColorStop(1, '#7533a2');
    ctx.fillStyle = field;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 20; i++) {
      const x = hash(i * 4) * w, y = hash(i * 4 + 1) * h;
      const cloud = ctx.createRadialGradient(x, y, 0, x, y, 35 + hash(i * 4 + 2) * 120);
      cloud.addColorStop(0, i % 3 ? 'rgba(163,88,241,.27)' : 'rgba(90,111,237,.22)');
      cloud.addColorStop(1, 'rgba(111,77,193,0)');
      ctx.fillStyle = cloud;
      ctx.fillRect(0, 0, w, h);
    }
    for (let i = 0; i < 950; i++) {
      const x = hash(i * 3 + 70) * w, y = hash(i * 3 + 71) * h;
      const brightness = hash(i * 3 + 72);
      ctx.fillStyle = `rgba(222,191,255,${brightness * 0.75})`;
      const size = brightness > 0.98 ? 2.3 : 0.65 + brightness * 0.7;
      ctx.fillRect(x, y, size, size);
    }
    ctx.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 13; i++) {
      const x = (i + 0.35) * w / 13, tear = 48 + hash(i + 300) * 139;
      ctx.beginPath();
      ctx.moveTo(x - 8, h);
      ctx.lineTo(x + 5, h - tear * 0.68);
      ctx.lineTo(x + 16, h - tear);
      ctx.lineTo(x + 20, h - tear * 0.62);
      ctx.lineTo(x + 28, h);
      ctx.fill();
    }
  });
}

export function bossVexar(S, { scale = 1 } = {}) {
  const { THREE } = S;
  const root = pivot(THREE, null);
  root.name = 'Overlord Vexar';
  const waistY = 1.06;
  const hips = pivot(THREE, root, [0, waistY, 0]);
  const torso = pivot(THREE, hips, [0, 0, 0]);
  // Armor is authored in standing coordinates. Its parent offsets those coordinates
  // so the finished mesh keeps its rest shape while hips & torso articulate independently.
  const upper = pivot(THREE, torso, [0, -waistY, 0]);
  const pelvis = pivot(THREE, hips, [0, -waistY, 0]);
  const head = pivot(THREE, torso, [0, 1.925 - waistY, 0.018]);
  const cape = pivot(THREE, torso, [0, 1.78 - waistY, -0.187]);
  const back = pivot(THREE, torso, [0, 1.39 - waistY, -.22]);
  const obsidian = S.toon(0x252438), alloy = S.toon(0x404158), bevel = S.toon(0x62627b);
  const joint = S.toon(0x13131e), bronze = S.toon(0x9c7957), gold = S.toon(0xcdab76);
  const armor = (parent, outline, center, material, depth = 0.045) =>
    solid(S, parent, plate(THREE, outline, center, 0.23, depth), material, 0.006);
  const body = (parent, at, size, mat = obsidian) => solid(S, parent, ellipsoid(THREE, size), mat, 0.008, at);
  const blade = (parent, path, widths, mat, flatten = 0.8) =>
    solid(S, parent, sweep(THREE, path, widths, flatten), mat, 0.005);

  body(upper, [0, 1.59, -0.003], [0.355, 0.302, 0.206], joint);
  body(upper, [0, 1.245, -0.014], [0.205, 0.253, 0.143], obsidian);
  body(pelvis, [0, 1.055, -0.018], [0.264, 0.168, 0.167], joint);
  body(upper, [0, 1.875, 0.001], [0.094, 0.12, 0.103], bronze);

  const energy = pivot(THREE, root);
  const plasma = light(THREE, PINK), hot = light(THREE, 0xffbdea), violet = light(THREE, VIOLET);
  const arc = (parent, points, width = 0.012) => {
    strand(THREE, parent, points, [width * 0.3, width, width * 0.86, 0.0008], plasma);
    strand(THREE, parent, points, [width * 0.12, width * 0.33, width * 0.35, 0.0004], hot);
  };

  const armPivots = {}, forearms = {}, wrists = {}, fists = {}, legPivots = {}, shins = {}, ankles = {}, soles = {};
  const upperEnergy = pivot(THREE, upper);
  const attachedEnergy = [upperEnergy];
  for (const s of SIDES) {
    const mirror = points => points.map(([x, y, z]) => [s * x, y, z]);
    const panel = (points, center, mat, depth, parent = upper, off = [0, 0, 0]) => {
      const sh = points.map(([x, y, z]) => [s * x - off[0], y - off[1], z - off[2]]);
      const pk = [s * center[0] - off[0], center[1] - off[1], center[2] - off[2]];
      return armor(parent, sh, pk, mat, depth);
    };
    const A = [s * .43, 1.62, 0], E = [s * .524, 1.33, .012], W = [s * .524, 1.08, .038];
    const L = [s * .20, .96, 0], K = [s * .233, .55, -.031], AN = [s * .23, .145, -.02];
    const relative = (point, origin) => point.map((v, i) => v - origin[i]);
    const armP = armPivots[s] = pivot(THREE, torso, relative(A, [0, waistY, 0]));
    const forearm = forearms[s] = pivot(THREE, armP, relative(E, A));
    const wrist = wrists[s] = pivot(THREE, forearm, relative(W, E));
    const legP = legPivots[s] = pivot(THREE, hips, relative(L, [0, waistY, 0]));
    const shin = shins[s] = pivot(THREE, legP, relative(K, L));
    const ankle = ankles[s] = pivot(THREE, shin, relative(AN, K));
    const subE = pts => mirror(pts).map(p => relative(p, E));
    const subW = pts => mirror(pts).map(p => relative(p, W));
    const subAN = pts => mirror(pts).map(p => relative(p, AN));
    fists[s] = pivot(THREE, wrist, relative([s * .524, .94, .057], W));
    soles[s] = pivot(THREE, ankle, relative([s * .233, .004, .06], AN));
    const limbEnergy = (parent, origin) => {
      const g = pivot(THREE, parent, origin.map(v => -v));
      attachedEnergy.push(g);
      return g;
    };
    const bicepsEnergy = limbEnergy(armP, A), gauntletEnergy = limbEnergy(forearm, E);
    const thighEnergy = limbEnergy(legP, L), shinEnergy = limbEnergy(shin, K);
    panel([[0.035, 1.71, .207], [.144, 1.832, .11], [.316, 1.784, .097], [.35, 1.628, .118],
      [.261, 1.514, .153], [.08, 1.55, .206]], [.178, 1.652, .252], bronze);
    panel([[.059, 1.707, .227], [.155, 1.798, .153], [.302, 1.761, .138], [.31, 1.636, .161],
      [.246, 1.547, .184], [.081, 1.575, .226]], [.171, 1.653, .278], alloy);
    for (let i = 0; i < 4; i++) {
      const y = 1.51 - i * 0.095, w = 0.208 - i * 0.013, z = 0.18 - i * 0.012;
      panel([[.009, y + .05, z], [w, y + .035, z - .051], [w * .83, y - .044, z - .043],
        [.025, y - .077, z]], [w * .46, y - .008, z + .038], i % 2 ? obsidian : alloy);
      panel([[.019, y + .035, -z + .02], [w, y + .051, -z + .043], [w * .81, y - .044, -z + .035],
        [.032, y - .064, -z]], [w * .49, y - .001, -z - .032], obsidian, -.018);
    }
    body(upper, [s * .19, 1.686, -.145], [.156, .166, .095], alloy);
    blade(upper, mirror([[.015, 1.802, -.19], [.147, 1.805, -.22], [.325, 1.724, -.173]]), [.009, .018, .002], bronze);
    const vent = light(THREE, 0x7f4abd, .55);
    for (let i = 0; i < 3; i++) {
      const y = 1.735 - i * .035;
      strand(THREE, upper, mirror([[.122, y, -.224], [.176, y - .009, -.246], [.213, y, -.226]]),
        [.003, .007, .002], vent);
    }

    body(upper, [s * .365, 1.702, 0], [.186, .158, .19], obsidian);
    panel([[.259, 1.78, .135], [.307, 1.883, .128], [.436, 1.808, .103], [.613, 1.886, .025],
      [.532, 1.699, .115], [.405, 1.635, .178], [.304, 1.687, .164]], [.411, 1.765, .219], gold, .105);
    panel([[.291, 1.78, .174], [.316, 1.836, .172], [.438, 1.778, .16], [.564, 1.844, .064],
      [.513, 1.729, .151], [.407, 1.67, .204]], [.414, 1.75, .242], alloy, .075);
    panel([[.334, 1.7, .144], [.492, 1.706, .132], [.559, 1.593, .061], [.421, 1.617, .165]],
      [.449, 1.658, .211], bronze);
    panel([[.271, 1.773, -.107], [.319, 1.848, -.112], [.437, 1.801, -.104], [.586, 1.866, -.003],
      [.522, 1.71, -.11], [.412, 1.652, -.166]], [.407, 1.755, -.205], bronze, -.067);
    panel([[.306, 1.77, -.142], [.334, 1.815, -.137], [.44, 1.774, -.143], [.546, 1.831, -.047],
      [.501, 1.724, -.155], [.415, 1.681, -.195]], [.416, 1.75, -.224], alloy, -.045);
    body(upper, [s * .369, 1.712, .222], [.025, .028, .024], gold);
    for (let i = 0; i < 3; i++) {
      const x = .353 + i * .069, z = .074 - i * .089;
      blade(upper, mirror([[x, 1.781, z], [x + .038, 1.868, z - .017],
        [x + .046, 1.935 - i * .02, z - .03]]), [.062, .037, .001], i === 1 ? bevel : obsidian);
    }

    body(armP, [s * .432 - A[0], 1.491 - A[1], .001], [.122, .227, .114], joint).rotation.z = s * .22;
    body(armP, [s * .48 - A[0], 1.465 - A[1], .075], [.106, .149, .079], alloy).rotation.z = s * .22;
    body(armP, [s * .524 - A[0], 1.33 - A[1], .012], [.111, .096, .112], bronze);
    body(forearm, [s * .523 - E[0], 1.182 - E[1], .03 - E[2]], [.1, .19, .099], obsidian);
    panel([[.451, 1.292, .103], [.515, 1.367, .107], [.618, 1.431, .059], [.595, 1.225, .12],
      [.574, 1.073, .104], [.456, 1.091, .121]], [.534, 1.229, .171], bronze, undefined, forearm, E);
    panel([[.472, 1.282, .13], [.523, 1.329, .144], [.602, 1.392, .1], [.572, 1.225, .144],
      [.551, 1.111, .134], [.478, 1.116, .148]], [.533, 1.235, .191], alloy, undefined, forearm, E);
    for (let i = 0; i < 2; i++) {
      const y = 1.19 + i * .13;
      blade(forearm, subE([[.57, y - .05, .041], [.627, y + .04, .01], [.645, y + .129, -.027]]),
        [.046, .029, .001], i ? gold : bevel);
    }
    solid(S, wrist, new RoundedBoxGeometry(.132, .136, .121, 2, .033), obsidian, .006, [s * .524 - W[0], 1.041 - W[1], .039 - W[2]]);
    for (let i = 0; i < 4; i++) {
      const x = .476 + i * .031, y = 1.015 - .025 * Math.sin(i * .8), z = .069 - i * .016;
      blade(wrist, subW([[x, y, z], [x + .012, y - .07, z + .018], [x - .004, y - .102, z + .056]]),
        [.022, .018, .013], joint);
      body(wrist, [s * (x + .008) - W[0], y - .046 - W[1], z + .022 - W[2]], [.021, .028, .023], alloy);
      blade(wrist, subW([[x - .002, y - .09, z + .054], [x - .012, y - .118, z + .074],
        [x - .029, y - .131, z + .087]]), [.014, .011, .001], gold);
    }
    blade(wrist, subW([[.475, 1.058, .062], [.434, 1.015, .094], [.436, .96, .132]]), [.036, .023, .002], bronze);

    body(legP, [s * .175 - L[0], .798 - L[1], -.011], [.143, .261, .143], joint).rotation.z = s * .19;
    body(legP, [s * .201 - L[0], .788 - L[1], .031], [.115, .229, .139], alloy).rotation.z = s * .19;
    panel([[.111, 1.083, .138], [.216, 1.122, .104], [.312, 1.024, .087], [.324, .83, .064],
      [.215, .89, .147]], [.222, 1.01, .185], bronze, undefined, legP, L);
    panel([[.137, 1.076, .153], [.216, 1.094, .13], [.286, 1.004, .123], [.298, .884, .106],
      [.221, .92, .163]], [.219, 1.007, .197], obsidian, undefined, legP, L);
    body(legP, [s * .233 - L[0], .551 - L[1], -.031], [.107, .12, .105], joint);
    panel([[.127, .575, .084], [.212, .66, .095], [.307, .59, .108], [.321, .468, .102],
      [.23, .411, .133], [.157, .479, .108]], [.232, .54, .194], bronze, undefined, shin, K);
    panel([[.157, .574, .113], [.215, .63, .132], [.282, .571, .138], [.291, .498, .135],
      [.226, .453, .153]], [.225, .543, .206], alloy, undefined, shin, K);
    body(shin, [s * .23 - K[0], .289 - K[1], -.009 - K[2]], [.117, .228, .113], obsidian);
    panel([[.137, .447, .095], [.224, .416, .148], [.328, .466, .087], [.307, .235, .097],
      [.267, .113, .141], [.178, .118, .132]], [.231, .329, .182], alloy, undefined, shin, K);
    body(ankle, [s * .229 - AN[0], .147 - AN[1], -.023 - AN[2]], [.092, .113, .104], joint);
    solid(S, ankle, new RoundedBoxGeometry(.226, .132, .31, 3, .055), obsidian, 0,
      [s * .233 - AN[0], .066 - AN[1], .057 - AN[2]]).rotation.y = s * .11;
    for (let i = 0; i < 3; i++) {
      const x = .158 + i * .067, z = .211 - (i - 1) ** 2 * .015;
      body(ankle, [s * x - AN[0], .052 - AN[1], z - .028 - AN[2]], [.039, .05, .073], alloy);
      blade(ankle, subAN([[x, .061, z], [x + .011, .044, z + .065], [x + .016, .012, z + .102]]),
        [.035, .022, .001], gold);
    }

    arc(upperEnergy, mirror([[.019, 1.624, .286], [.131, 1.628, .287], [.19, 1.681, .283], [.259, 1.638, .233],
      [.348, 1.722, .23], [.444, 1.722, .25], [.544, 1.825, .167]]));
    arc(upperEnergy, mirror([[.14, 1.633, .288], [.114, 1.505, .227], [.176, 1.449, .216], [.102, 1.33, .222],
      [.146, 1.275, .191], [.084, 1.182, .187]]), .009);
    arc(gauntletEnergy, mirror([[.519, 1.082, .118], [.488, 1.169, .179],
      [.548, 1.23, .202], [.547, 1.337, .161]]));
    arc(bicepsEnergy, mirror([[.52, 1.35, .125], [.502, 1.397, .161],
      [.49, 1.444, .17], [.469, 1.493, .176]]), .008);
    arc(shinEnergy, mirror([[.242, .118, .16], [.278, .267, .182],
      [.216, .362, .185], [.25, .521, .223]]));
    arc(thighEnergy, mirror([[.222, .591, .193], [.256, .746, .18],
      [.192, .841, .188], [.223, 1.011, .213]]));
    arc(upperEnergy, mirror([[.075, 1.25, -.18], [.154, 1.392, -.204], [.115, 1.501, -.22],
      [.216, 1.583, -.225], [.265, 1.749, -.207]]), .009);
  }

  armor(pelvis, [[-.114, 1.186, .148], [0, 1.125, .197], [.114, 1.186, .148],
    [.078, 1.084, .164], [0, 1.036, .17], [-.078, 1.084, .164]], [0, 1.112, .224], gold);
  armor(pelvis, [[-.071, 1.102, .155], [0, 1.063, .188], [.071, 1.102, .155],
    [.102, .951, .102], [0, .875, .12], [-.102, .951, .102]], [0, 1.007, .209], alloy);
  for (let i = 0; i < 4; i++) {
    body(upper, [0, 1.73 - i * .13, -.164], [.061, .073, .075], i % 2 ? obsidian : bevel);
  }

  body(head, [0, .054, -.022], [.145, .164, .126], obsidian);
  armor(head, [[-.145, .104, .048], [-.108, .164, .061], [0, .193, .093], [.108, .164, .061],
    [.145, .104, .048], [.109, -.043, .096], [0, -.112, .126], [-.109, -.043, .096]],
  [0, .047, .163], alloy, .09);
  armor(head, [[-.092, .017, .133], [0, -.027, .17], [.092, .017, .133], [.066, -.059, .141],
    [0, -.109, .12], [-.066, -.059, .141]], [0, -.061, .166], joint);
  for (const s of SIDES) {
    const mirror = points => points.map(([x, y, z]) => [s * x, y, z]);
    const horn = mirror([[.102, .134, -.047], [.157, .182, -.052], [.178, .234, -.06],
      [.155, .305, -.078], [.149, .373, -.102], [.173, .425, -.123]]);
    blade(head, horn, [.059, .052, .042, .03, .018, .001], obsidian, .77);
    blade(head, mirror([[.125, .149, -.007], [.17, .214, -.015], [.171, .262, -.031],
      [.15, .336, -.052], [.168, .414, -.112]]), [.012, .018, .01, .001], bevel);
    armor(head, mirror([[.042, .077, .143], [.092, .17, .108], [.176, .214, -.004],
      [.134, .102, .084], [.163, .087, .013], [.099, .01, .127]]), [s * .11, .101, .145], bevel);
    armor(head, mirror([[.025, -.048, .163], [.093, .042, .139], [.145, .086, .07],
      [.118, -.035, .092], [.056, -.08, .127]]), [s * .078, -.026, .155], alloy);
  }
  armor(head, [[-.122, .082, .126], [-.06, .071, .156], [0, .047, .177], [.06, .071, .156],
    [.122, .082, .126], [.082, .026, .147], [0, .002, .173], [-.082, .026, .147]],
  [0, .034, .182], joint, .015);
  const visor = light(THREE, 0xff206b, .95);
  strand(THREE, head, [[-.118, .07, .138], [-.065, .048, .169], [0, .021, .188],
    [.065, .048, .169], [.118, .07, .138]], [.003, .014, .012, .003], visor);
  strand(THREE, head, [[-.103, .064, .143], [-.044, .041, .18], [0, .025, .193],
    [.044, .041, .18], [.103, .064, .143]], [.001, .004, .004, .001], light(THREE, 0xffb7df));
  const visorGlow = halo(S, head, 0xff236c, [0, .04, .196], .225, .46);
  armor(head, [[-.041, .108, .145], [0, .247, .099], [.041, .108, .145], [0, .069, .163]],
    [0, .145, .18], obsidian);
  fx(THREE, head, new THREE.OctahedronGeometry(1).scale(.016, .034, .014),
    light(THREE, 0xff7dd6), [0, .13, .176]);
  halo(S, head, 0xff2caf, [0, .13, .19], .118, .45);

  armor(upper, [[-.086, 1.636, .226], [-.047, 1.714, .215], [0, 1.744, .172], [.047, 1.714, .215],
    [.086, 1.636, .226], [0, 1.513, .181]], [0, 1.622, .299], bronze);
  fx(THREE, upper, new THREE.OctahedronGeometry(1).scale(.058, .097, .039), light(THREE, 0xc447ff),
    [0, 1.633, .29]);
  fx(THREE, upper, new THREE.OctahedronGeometry(1).scale(.036, .062, .032), light(THREE, 0xfacbff),
    [0, 1.639, .321]);
  const core = halo(S, upper, 0xd44dff, [0, 1.634, .35], .46, .76);

  const textile = cloth(THREE, 38, 24, (u, v, t, p = 0) => {
    const x = (u - .5) * (.66 + .79 * v ** .74);
    const y = .028 - v * (1.56 - .19 * Math.cos((u - .5) * TAU));
    const fold = .046 * Math.cos(u * TAU * 4) + .019 * Math.sin(u * TAU * 7);
    const z = -.023 - .24 * v - .082 * Math.cos((u - .5) * Math.PI) + fold
      + (.07 + .1 * p) * v ** 1.45 * Math.sin(t * 3.1 - v * 4.8 + u * 7.5);
    return [x + .055 * v * v * Math.sin(t * 2.1 - v * 3), y, z];
  });
  const drape = solid(S, cape, textile.shape, S.toon(0xe6b7ff, {
    map: capeTexture(S), side: THREE.DoubleSide, alphaTest: .46,
    emissive: 0x371551, emissiveIntensity: .35,
  }), 0);
  drape.traverse(o => { o.frustumCulled = false; });

  const flares = pivot(THREE, energy);
  for (let i = 0; i < 28; i++) {
    const angle = i * 2.399963, y = .24 + hash(i + 800) * 1.98;
    const r = y > 1.34 && y < 1.9 ? .58 : .39;
    const x = Math.cos(angle) * r, z = Math.sin(angle) * r * .67;
    strand(THREE, flares, [[x, y, z], [x * 1.31, y + .06, z * 1.29],
      [x * 1.17, y + .14, z * 1.43], [x * 1.57, y + .29 + hash(i + 834) * .31, z * 1.61]],
    [.002, .029, .018, .0005], i % 3 ? plasma : violet);
    if (i % 3 === 0) arc(flares, [[x, y + .02, z], [x * 1.37, y + .13, z * 1.37],
      [x * 1.54, y + .12, z * 1.34], [x * 1.48, y + .25, z * 1.66]], .009);
  }
  const formHalo = halo(S, energy, PINK, [0, 1.35, -.39], 2.95, .5);
  root.scale.setScalar(scale);
  root.traverse(o => {
    o.userData.noCollide = true;
    o.userData.label = 'boss vexar';
  });

  function setForm(form2 = 0, t = 0, {
    lean = 0, twist = 0, headYaw = 0, headPitch = 0, headRoll = 0, crouch = 0, visorBoost = 1,
    hips: hipsAngles = [0, 0, 0], torso: torsoAngles = [0, 0, 0], capePitch = 0,
    armR = [0, 0, 0], armL = [0, 0, 0], forearmR = [0, 0, 0], forearmL = [0, 0, 0],
    wristR = [0, 0, 0], wristL = [0, 0, 0],
    legR = [0, 0, 0], legL = [0, 0, 0], shinR = [0, 0, 0], shinL = [0, 0, 0],
    ankleR = [0, 0, 0], ankleL = [0, 0, 0],
  } = {}) {
    const p = smooth(clamp(form2));
    const flicker = .87 + .09 * Math.sin(t * 21) + .04 * Math.sin(t * 47 + .8);
    energy.visible = p > 0;
    attachedEnergy.forEach(g => { g.visible = energy.visible; });
    plasma.opacity = p * flicker;
    hot.opacity = p * (.79 + .21 * flicker);
    violet.opacity = p * (.6 + .35 * flicker);
    formHalo.material.opacity = .47 * p * flicker;
    flares.scale.set(1 + .1 * p * Math.sin(t * 8), .97 + .04 * flicker, 1 + .14 * p * flicker);
    core.material.opacity = .62 + .13 * Math.cos(t * 4.5) + p * .25;
    visor.color.setHex(0xff206b).lerp(hot.color, p * .35);
    visor.opacity = Math.min(1, .95 * visorBoost);
    visorGlow.material.opacity = clamp(.26 + .20 * visorBoost) * flicker;
    visorGlow.scale.setScalar(.225 * Math.sqrt(Math.max(.1, visorBoost)));
    hips.rotation.set(...hipsAngles);
    torso.rotation.set(...torsoAngles);
    cape.rotation.x = capePitch;
    head.rotation.set(headPitch, headYaw, headRoll);
    armPivots[-1].rotation.set(...armR);
    armPivots[1].rotation.set(...armL);
    forearms[-1].rotation.set(...forearmR);
    forearms[1].rotation.set(...forearmL);
    wrists[-1].rotation.set(...wristR);
    wrists[1].rotation.set(...wristL);
    shins[-1].rotation.set(...shinR);
    shins[1].rotation.set(...shinL);
    legPivots[-1].rotation.set(...legR);
    legPivots[1].rotation.set(...legL);
    ankles[-1].rotation.set(...ankleR);
    ankles[1].rotation.set(...ankleL);
    root.rotation.x = lean;
    root.rotation.z = twist;
    if (crouch) root.position.y -= crouch;
    textile.set(t, p);
  }
  setForm();
  return {
    root, hips, torso, head, cape, back, setForm,
    armR: armPivots[-1], armL: armPivots[1], forearmR: forearms[-1], forearmL: forearms[1],
    wristR: wrists[-1], wristL: wrists[1],
    legR: legPivots[-1], legL: legPivots[1], shinR: shins[-1], shinL: shins[1],
    ankleR: ankles[-1], ankleL: ankles[1],
    fistR: fists[-1], fistL: fists[1], soleR: soles[-1], soleL: soles[1],
  };
}

// Local +Z is forward. Negative elbow pitch brings the fist forward;
// positive knee pitch draws the boot back underneath its thigh.
// Toàn bộ tư thế chiến đấu được thiết kế với 3 pha (lấy đà → ra đòn → thu hồi),
// xoay hông-ngực ngược chiều (counter-rotation), khớp cổ tay & cổ chân linh hoạt!
export function poseBoss(vexar, mode, t, u = 0) {
  const k = smooth(clamp(u));
  const breath = Math.sin(t * 3.2);
  const pulse = Math.sin(t * 7.5);
  let form2, pose;
  switch (mode) {
    case 'throne': {
      const stand = k;
      form2 = .36 * stand;
      pose = {
        hips: [0, .06 * Math.sin(t * 1.4), 0],
        torso: [.025 * breath + .29 * Math.sin(stand * Math.PI), -.05 * Math.sin(t * 1.4), 0],
        headPitch: mix(.24, -.08, smooth(clamp((t - .55) / 1.05))),
        visorBoost: 1 + 4 * smooth(clamp((t - 1.15) / .95)),
        armR: [mix(.11, -.35, stand), 0, mix(-.39, -.42, stand)],
        armL: [mix(.11, -.35, stand), 0, mix(.39, .42, stand)],
        forearmR: [mix(-1.16, -.46, stand), 0, 0], forearmL: [mix(-1.16, -.46, stand), 0, 0],
        wristR: [.12, 0, -.08], wristL: [.12, 0, .08],
        legR: [mix(-Math.PI / 2, -.14, stand), 0, mix(-.14, -.12, stand)],
        legL: [mix(-Math.PI / 2, -.14, stand), 0, mix(.14, .12, stand)],
        shinR: [mix(Math.PI / 2, .16, stand), 0, 0], shinL: [mix(Math.PI / 2, .16, stand), 0, 0],
        ankleR: [.08, 0, 0], ankleL: [.08, 0, 0],
      };
      break;
    }
    case 'hover': {
      // Tư thế lơ lửng sẵn sàng chiến đấu (1 gối co, 1 chân duỗi, 2 tay thủ võ thuật, thở sống động)
      form2 = .65;
      pose = {
        lean: .12 + .04 * breath,
        hips: [-.06, .18 + .05 * Math.sin(t * 1.8), .04 * Math.sin(t * 2.2)],
        torso: [.1 + .03 * breath, -.22, -.04 * Math.sin(t * 2.2)],
        headPitch: -.12 + .03 * breath, headYaw: .14, headRoll: -.04,
        capePitch: .28 + .1 * Math.sin(t * 4),
        armR: [-.45 + .06 * breath, -.18, -.55], forearmR: [-1.18 + .08 * breath, .15, 0], wristR: [-.18, -.2, -.12],
        armL: [-.78 - .05 * breath, .25, .42], forearmL: [-1.05, -.18, 0], wristL: [-.15, .2, .1],
        legR: [-.58 + .06 * breath, -.12, -.18], shinR: [1.15 - .08 * breath, 0, 0], ankleR: [.45, 0, 0],
        legL: [.18 - .04 * breath, .14, .14], shinL: [.32 + .06 * breath, 0, 0], ankleL: [.55, 0, 0],
      };
      break;
    }
    case 'slash': {
      // Chém kiếm Eclipse vòng rộng: 0..0.32 vung kiếm ngược vai phải → 0.32..0.72 bổ chéo hết lực xoay hông → 0.72..1.0 hãm đà
      const w = smooth(clamp(u / .32));
      const sw = smooth(clamp((u - .32) / .42));
      const rec = smooth(clamp((u - .74) / .26));
      form2 = .65 + .35 * Math.sin(k * Math.PI);
      pose = {
        lean: mix(.08, .38, sw) - .14 * rec,
        hips: [.08 * sw, mix(-.45 * w, .55, sw), mix(-.08, .12, sw)],
        torso: [.14 + .22 * Math.sin(sw * Math.PI), mix(-.65 * w, .72, sw), mix(-.16, .2, sw)],
        headYaw: mix(.55 * w, -.42, sw), headPitch: -.14, headRoll: mix(-.1, .12, sw),
        capePitch: .38 + .45 * Math.sin(sw * Math.PI),
        armR: [mix(-1.85 * w, -1.35, sw), mix(-.35, -.95, sw), mix(-1.45 * w, .68, sw)],
        forearmR: [mix(-1.35, -.28, sw), mix(.2, -.35, sw), 0],
        wristR: [mix(-.35, .45, sw), mix(-.25, .4, sw), mix(-.2, .35, sw)],
        armL: [mix(-.45, .32, sw), .28, mix(.65, 1.05, sw)],
        forearmL: [mix(-1.15, -.75, sw), 0, 0], wristL: [-.2, 0, .15],
        legR: [mix(-.62, -.22, sw), -.22, -.38], shinR: [mix(.95, .42, sw), 0, 0], ankleR: [.35, 0, 0],
        legL: [mix(.18, -.55, sw), .28, .42], shinL: [mix(.35, .88, sw), 0, 0], ankleL: [.42, 0, 0],
      };
      break;
    }
    case 'airDash':
      form2 = .92;
      pose = {
        lean: 1.32 + .06 * Math.sin(t * 5.2),
        hips: [.06, -.12 + .05 * Math.sin(t * 4), .06 * Math.sin(t * 3.5)],
        torso: [.1, -.18, .05], headPitch: -.98, headYaw: .15, capePitch: .38 + .12 * pulse,
        armR: [-2.88 + .08 * pulse, -.1, -.22], forearmR: [-.16 + .06 * pulse, .1, 0], wristR: [-.2, 0, -.1],
        armL: [.45 - .08 * pulse, .14, .32], forearmL: [-1.45, -.15, 0], wristL: [-.18, .1, .1],
        legR: [-.62 + .08 * pulse, -.06, -.12], shinR: [1.52 - .12 * pulse, 0, 0], ankleR: [.68, 0, 0],
        legL: [.18 - .05 * pulse, .1, .12], shinL: [.26 + .06 * pulse, 0, 0], ankleL: [.72, 0, 0],
      };
      break;
    case 'fistClash':
    case 'punch': {
      // Đấm bùng nổ 3 pha: 0..0.28 kéo tay lấy đà + vặn hông phải → 0.28..0.60 tung đấm duỗi thẳng + vặn hông trái → 0.60..1.0 thu hồi
      const wind = smooth(clamp(u / .28));
      const strike = smooth(clamp((u - .28) / .28));
      const back = smooth(clamp((u - .64) / .36));
      const pwr = strike * (1 - .45 * back);
      form2 = .85 + .15 * pwr;
      pose = {
        lean: mix(.15, .52, pwr) - .18 * wind * (1 - strike),
        hips: [.06 * pwr, mix(-.58 * wind, .52, pwr), mix(-.08 * wind, .1, pwr)],
        torso: [.12 + .18 * pwr, mix(-.68 * wind, .64, pwr), mix(-.14 * wind, .16, pwr)],
        headPitch: mix(-.1, -.36, pwr), headYaw: mix(.48 * wind, -.42, pwr), headRoll: -.06 * pwr,
        capePitch: .4 + .42 * pwr,
        armR: [mix(.42 * wind, -2.08, pwr), mix(-.25 * wind, -.12, pwr), mix(-.68 * wind, -.14, pwr)],
        forearmR: [mix(-1.68 * wind, -.08, pwr), mix(.3 * wind, -.25, pwr), 0],
        wristR: [mix(-.15, .08, pwr), mix(0, -.35, pwr), 0],
        armL: [mix(-1.15 * wind, .45, pwr), .25, mix(.35, .62, pwr)],
        forearmL: [mix(-.65, -1.52, pwr), 0, 0], wristL: [-.18, .2, .1],
        legR: [mix(-.25, -.78, pwr), -.14, -.24], shinR: [mix(.55, 1.28, pwr), 0, 0], ankleR: [.48, 0, 0],
        legL: [mix(-.45, .36, pwr), .18, .22], shinL: [mix(.85, .35, pwr), 0, 0], ankleL: [.62, 0, 0],
      };
      break;
    }
    case 'combo': {
      // Liên hoàn đấm trái–phải 4 nhịp (xoay vai-hông luân phiên cực nhanh)
      const cyc = (u * 4) % 2;
      const right = cyc < 1 ? Math.sin(cyc * Math.PI) : 0;
      const left = cyc >= 1 ? Math.sin((cyc - 1) * Math.PI) : 0;
      const sw = right - left;
      form2 = 1;
      pose = {
        lean: .42 + .12 * (right + left),
        hips: [.08, .55 * sw, .1 * sw],
        torso: [.18, .68 * sw, .14 * sw],
        headPitch: -.28, headYaw: -.42 * sw, headRoll: -.08 * sw,
        capePitch: .65,
        armR: [mix(.35, -2.12, right), -.18 * right, mix(-.55, -.12, right)],
        forearmR: [mix(-1.62, -.1, right), -.2 * right, 0],
        wristR: [0, -.3 * right, 0],
        armL: [mix(.35, -2.12, left), .18 * left, mix(.55, .12, left)],
        forearmL: [mix(-1.62, -.1, left), .2 * left, 0],
        wristL: [0, .3 * left, 0],
        legR: [-.52 - .25 * right, -.14, -.24], shinR: [1.05 + .2 * right, 0, 0], ankleR: [.5, 0, 0],
        legL: [-.52 - .25 * left, .14, .24], shinL: [1.05 + .2 * left, 0, 0], ankleL: [.5, 0, 0],
      };
      break;
    }
    case 'kick': {
      // Đá vòng cầu trên không: xoay hông 80°, chân phải vung cao duỗi thẳng, cổ chân duỗi căng, 2 tay giữ thăng bằng
      const wind = smooth(clamp(u / .25));
      const snap = smooth(clamp((u - .25) / .32));
      const rec = smooth(clamp((u - .68) / .32));
      const ext = snap * (1 - .6 * rec);
      form2 = .9;
      pose = {
        lean: mix(.1, -.24, ext),
        twist: mix(0, -.32, ext),
        hips: [-.12 * ext, mix(-.35 * wind, 1.15, ext), mix(0, -.42, ext)],
        torso: [.16 * ext, mix(.25 * wind, -.65, ext), mix(0, .38, ext)],
        headPitch: -.1, headYaw: mix(.2, -.45, ext), headRoll: .18 * ext,
        capePitch: .55 + .3 * ext,
        armR: [-.65 + .95 * ext, -.3, -.85 - .35 * ext], forearmR: [-1.15 + .45 * ext, 0, 0], wristR: [-.15, 0, -.15],
        armL: [-.95, .35, .65 + .45 * ext], forearmL: [-1.25, 0, 0], wristL: [-.15, 0, .15],
        legR: [mix(-1.35 * wind, -1.95, ext), -.18 * ext, mix(-.15, -.75, ext)],
        shinR: [mix(1.75 * wind, .08, ext), 0, 0],
        ankleR: [mix(.3, .78, ext), 0, 0],
        legL: [.22 + .25 * ext, .22, .32], shinL: [.78 + .35 * ext, 0, 0], ankleL: [.52, 0, 0],
      };
      break;
    }
    case 'axeKick':
    case 'slam': {
      // Đạp bổ gót từ trên xuống: nhấc gối cao quá ngực → bổ mạnh gót xuống kèm gập thân
      const lift = smooth(clamp(u / .4));
      const drop = smooth(clamp((u - .4) / .32));
      form2 = .95;
      pose = {
        lean: mix(-.28 * lift, .68, drop),
        hips: [mix(-.25 * lift, .28, drop), mix(-.25, .2, drop), 0],
        torso: [mix(-.22 * lift, .45, drop), mix(-.2, .22, drop), 0],
        headPitch: mix(-.32, .18, drop), capePitch: .7,
        armR: [mix(-1.85 * lift, .55, drop), -.15, -.65], forearmR: [-.75, 0, 0], wristR: [-.2, 0, 0],
        armL: [mix(-1.65 * lift, .45, drop), .15, .65], forearmL: [-.85, 0, 0], wristL: [-.2, 0, 0],
        legR: [mix(-2.15 * lift, -.22, drop), 0, -.18],
        shinR: [mix(.45 * lift, .12, drop), 0, 0],
        ankleR: [mix(.65, -.28, drop), 0, 0],
        legL: [mix(.15, -.68, drop), .15, .24], shinL: [mix(.35, 1.25, drop), 0, 0], ankleL: [.5, 0, 0],
      };
      break;
    }
    case 'guard': {
      // Bắt chéo tay chữ X trước ngực/mặt đỡ đòn + chùng gối chịu lực
      const brace = Math.sin(k * Math.PI);
      form2 = .85;
      pose = {
        crouch: .14 * brace,
        lean: -.14 - .16 * brace,
        hips: [.1, .28, -.08 * brace],
        torso: [.22 + .14 * brace, -.22, .08 * brace],
        headPitch: .18, headYaw: .14, capePitch: .48 + .28 * brace,
        armR: [-1.48, .58, .44], forearmR: [-1.62, .38, 0], wristR: [-.18, -.22, 0],
        armL: [-1.52, -.58, -.44], forearmL: [-1.58, -.38, 0], wristL: [-.18, .22, 0],
        legR: [-.78, -.18, -.3], shinR: [1.32, 0, 0], ankleR: [.28, 0, 0],
        legL: [-.48, .24, .34], shinL: [.96, 0, 0], ankleL: [.36, 0, 0],
      };
      break;
    }
    case 'uppercut': {
      // Đấm móc hàm từ dưới lên (giống uppercut của Kai): chùng thấp gối → bùng nổ xoay hông móc thẳng lên trời
      const dip = smooth(clamp(u / .3));
      const rise = smooth(clamp((u - .3) / .32));
      const hold = smooth(clamp((u - .72) / .28));
      const pwr = rise * (1 - .35 * hold);
      form2 = .95;
      pose = {
        crouch: .26 * dip * (1 - rise),
        lean: mix(.28 * dip, -.22, pwr),
        hips: [mix(.22 * dip, -.18, pwr), mix(-.52 * dip, .62, pwr), mix(-.12, .16, pwr)],
        torso: [mix(.32 * dip, -.26, pwr), mix(-.62 * dip, .74, pwr), mix(-.15, .18, pwr)],
        headPitch: mix(.22 * dip, -.38, pwr), headYaw: mix(.35 * dip, -.45, pwr), headRoll: .12 * pwr,
        capePitch: .45 + .45 * pwr,
        armR: [mix(.65 * dip, -2.65, pwr), mix(-.2, .15, pwr), mix(-.55, -.15, pwr)],
        forearmR: [mix(-1.75, -.88, pwr), .25 * pwr, 0],
        wristR: [-.25 * pwr, -.3, 0],
        armL: [mix(-.85, .55, pwr), .28, mix(.4, .75, pwr)],
        forearmL: [-1.45, 0, 0], wristL: [-.15, .2, 0],
        legR: [mix(-.92 * dip, -.22, pwr), -.15, -.26], shinR: [mix(1.55 * dip, .35, pwr), 0, 0], ankleR: [.52, 0, 0],
        legL: [mix(-.72 * dip, .28, pwr), .2, .26], shinL: [mix(1.25 * dip, .42, pwr), 0, 0], ankleL: [.65, 0, 0],
      };
      break;
    }
    case 'spinKick': {
      // Đá xoay 360° trên không: co gối tích lực → xoay hông vung chân quét ngang cao → thu hồi
      const wind = smooth(clamp(u / .22));
      const spin = smooth(clamp((u - .22) / .48));
      const rec = smooth(clamp((u - .74) / .26));
      const ext = Math.sin(spin * Math.PI);
      form2 = .95;
      pose = {
        lean: -.22 * ext,
        twist: -.38 * ext,
        hips: [-.16 * ext, mix(-.4 * wind, 6.283 * spin, spin), -.48 * ext],
        torso: [.18 * ext, -.55 * ext, .42 * ext],
        headPitch: -.12, headYaw: -.35 * ext, headRoll: .22 * ext,
        capePitch: .72,
        armR: [-.75, -.35, -1.15 * ext - .45], forearmR: [-1.15, 0, 0], wristR: [-.15, 0, -.15],
        armL: [-.85, .35, 1.15 * ext + .45], forearmL: [-1.2, 0, 0], wristL: [-.15, 0, .15],
        legR: [mix(-1.45 * wind, -2.05, ext), -.22 * ext, -.88 * ext - .15],
        shinR: [mix(1.85 * wind, .06, ext), 0, 0],
        ankleR: [.82 * ext + .2, 0, 0],
        legL: [.28 * ext, .24, .34], shinL: [.88 + .35 * ext, 0, 0], ankleL: [.58, 0, 0],
      };
      break;
    }
    case 'duck': {
      // Ngụp né đòn cực dẻo: chùng gối sâu, gập người nghiêng vai, 2 tay che thái dương
      const d = Math.sin(k * Math.PI);
      form2 = .75;
      pose = {
        crouch: .34 * d,
        lean: .42 * d,
        hips: [.22 * d, -.32 * d, -.12 * d],
        torso: [.48 * d, .38 * d, .18 * d],
        headPitch: -.45 * d, headYaw: -.2 * d, capePitch: .55 * d,
        armR: [-1.25, .45, -.52], forearmR: [-1.65, 0, 0], wristR: [-.15, 0, 0],
        armL: [-1.32, -.45, .52], forearmL: [-1.62, 0, 0], wristL: [-.15, 0, 0],
        legR: [-1.05 * d - .25, -.18, -.32], shinR: [1.75 * d + .35, 0, 0], ankleR: [.25, 0, 0],
        legL: [-.95 * d - .2, .22, .34], shinL: [1.65 * d + .35, 0, 0], ankleL: [.28, 0, 0],
      };
      break;
    }
    case 'knockback':
      form2 = .78;
      pose = {
        lean: mix(-.62, -.24, k),
        hips: [mix(-.28, -.08, k), -.16, mix(-.14, -.04, k)],
        torso: [mix(-.44, -.14, k), -.22, mix(-.18, -.06, k)],
        headPitch: mix(-.42, -.12, k), headYaw: mix(.28, .05, k), headRoll: mix(-.18, 0, k),
        capePitch: mix(-.52, .22, k),
        armR: [mix(-.35, -.15, k), -.22, mix(-1.62, -.85, k)],
        armL: [mix(.22, .08, k), .28, mix(1.58, .88, k)],
        forearmR: [mix(-.28, -.68, k), 0, 0], forearmL: [mix(-.24, -.64, k), 0, 0],
        wristR: [.35, 0, -.25], wristL: [.35, 0, .25],
        legR: [mix(-.78, -.38, k), -.08, -.26], shinR: [mix(1.32, .72, k), 0, 0], ankleR: [.6, 0, 0],
        legL: [mix(-.42, -.18, k), .18, .32], shinL: [mix(.88, .45, k), 0, 0], ankleL: [.55, 0, 0],
      };
      break;
    case 'beamFire':
      form2 = .8 + .2 * k;
      pose = {
        hips: [-.06, -.08, 0],
        torso: [.22 + .03 * breath, -.04, -.04], headPitch: .24, capePitch: .82,
        armR: [mix(-.75, -1.32, k), mix(-.25, .08, k), mix(-.65, -.16, k)],
        armL: [mix(-.75, -1.32, k), mix(.25, -.08, k), mix(.65, .16, k)],
        forearmR: [mix(-1.08, -.12, k), 0, 0], forearmL: [mix(-1.08, -.12, k), 0, 0],
        wristR: [mix(.2, -.55, k), 0, -.12], wristL: [mix(.2, -.55, k), 0, .12],
        legR: [-.32, -.08, -.24], shinR: [.72, 0, 0], ankleR: [.32, 0, 0],
        legL: [.28, .12, .24], shinL: [.48, 0, 0], ankleL: [.45, 0, 0],
      };
      break;
    default:
      throw new RangeError(`Unknown Vexar pose: ${mode}`);
  }
  vexar.setForm(form2, t, pose);
  return { form2, ...pose };
}

// Mái tóc Overdrive siêu chi tiết (34 lọn nhọn nhiều tầng phủ kín đỉnh đầu + 2/3 nửa sau đầu + mai tóc 2 bên + tóc mái!)
const HAIR_LOCKS = [
  // Tầng 1: Đỉnh đầu dựng ngược cao vút & hơi vuốt ngược ra sau (Super Saiyan / Ultra Instinct)
  [[-.04, .28, -.10], [.06, 1.15, -.28], [.22, 2.18, -.42], .40],
  [[-.30, .28, -.22], [-.44, 1.02, -.38], [-.68, 1.88, -.44], .37],
  [[.28, .28, -.20], [.48, 1.04, -.36], [.74, 1.92, -.42], .37],
  [[-.52, .22, -.08], [-.78, .82, -.16], [-1.06, 1.48, -.20], .35],
  [[.52, .22, -.08], [.80, .84, -.16], [1.08, 1.52, -.18], .35],
  [[-.22, .24, .18], [-.38, .86, .20], [-.56, 1.56, .08], .33],
  [[.22, .24, .18], [.40, .88, .18], [.58, 1.60, .06], .33],
  [[.00, .22, .28], [.04, .82, .34], [-.08, 1.68, .16], .35],

  // Tầng 2: Mai tóc & 2 bên thái dương dựng xoè sắc cạnh
  [[-.76, .05, .06], [-1.04, .44, .00], [-1.32, .82, -.10], .30],
  [[.76, .05, .06], [1.04, .44, .00], [1.32, .82, -.10], .30],
  [[-.82, -.24, .04], [-1.08, -.02, -.08], [-1.28, .24, -.22], .26],
  [[.82, -.24, .04], [1.08, -.02, -.08], [1.28, .24, -.22], .26],
  [[-.80, -.54, .08], [-.96, -.46, -.02], [-1.10, -.32, -.16], .22],
  [[.80, -.54, .08], [.96, -.46, -.02], [1.10, -.32, -.16], .22],

  // Tầng 3: Tóc mái trước mặt rủ sắc bén ôm trán
  [[-.18, .38, .42], [-.44, .22, .72], [-.62, -.26, .74], .23],
  [[.18, .40, .40], [.42, .20, .70], [.62, -.24, .72], .24],
  [[.02, .42, .44], [.06, .16, .78], [-.06, -.28, .80], .21],
  [[.36, .34, .36], [.64, .18, .54], [.82, -.16, .46], .22],
  [[-.36, .34, .36], [-.64, .18, .54], [-.82, -.16, .46], .22],

  // Tầng 4: PHỦ KÍN 2/3 NỬA SAU ĐẦU — hàng trên chẩm (occipital upper) vuốt nhọn dựng ngược ra sau!
  [[.00, .06, -.64], [.02, .56, -1.08], [.08, 1.18, -1.42], .38],
  [[-.38, .04, -.58], [-.62, .48, -.98], [-.88, 1.04, -1.26], .35],
  [[.38, .04, -.58], [.62, .48, -.98], [.88, 1.04, -1.26], .35],
  [[-.68, -.06, -.42], [-.98, .28, -.76], [-1.24, .70, -1.02], .31],
  [[.68, -.06, -.42], [.98, .28, -.76], [1.24, .70, -1.02], .31],

  // Tầng 5: PHỦ KÍN 2/3 NỬA SAU ĐẦU — hàng giữa sau đầu (mid-back) xếp lớp dày dặn!
  [[.00, -.36, -.74], [.00, -.04, -1.16], [.04, .36, -1.46], .36],
  [[-.36, -.38, -.68], [-.58, -.10, -1.06], [-.82, .24, -1.32], .33],
  [[.36, -.38, -.68], [.58, -.10, -1.06], [.82, .24, -1.32], .33],
  [[-.66, -.42, -.48], [-.94, -.22, -.82], [-1.18, .06, -1.06], .29],
  [[.66, -.42, -.48], [.94, -.22, -.82], [1.18, .06, -1.06], .29],

  // Tầng 6: Gáy & chân tóc sau đầu (nape lower 2/3) — xoè nhọn phủ kín gáy, KHÔNG BAO GIỜ hở đầu trọc!
  [[.00, -.76, -.66], [.00, -.64, -1.04], [.00, -.42, -1.32], .31],
  [[-.32, -.78, -.60], [-.50, -.68, -.94], [-.70, -.50, -1.18], .28],
  [[.32, -.78, -.60], [.50, -.68, -.94], [.70, -.50, -1.18], .28],
  [[-.56, -.80, -.42], [-.78, -.74, -.70], [-.98, -.60, -.90], .24],
  [[.56, -.80, -.42], [.78, -.74, -.70], [.98, -.60, -.90], .24],
];

function ascendedHair(THREE, parent) {
  const shell = light(THREE, 0xc4f6ff, .99, { blending: THREE.NormalBlending, depthWrite: true });
  const backShell = light(THREE, 0x9ce8fa, .99, { blending: THREE.NormalBlending, depthWrite: true });
  const rim = light(THREE, CYAN, .92);
  const gleam = light(THREE, 0xf8ffff, .96);
  // Mũ nền tóc ôm trọn đỉnh đầu + 2/3 nửa sau hộp sọ kéo xuống tận gáy (không hở trắng sau đầu!)
  fx(THREE, parent, ellipsoid(THREE, [.94, .46, .84]), shell, [0, .14, -.08]);
  fx(THREE, parent, ellipsoid(THREE, [.92, .74, .64]), backShell, [0, -.32, -.38]);
  fx(THREE, parent, ellipsoid(THREE, [.78, .44, .46]), backShell, [0, -.76, -.44]);
  HAIR_LOCKS.forEach(([base, bend, tip, width], i) => {
    const mat = i >= 19 ? backShell : shell;
    fx(THREE, parent, sweep(THREE, [base, bend, tip], [width, width * 1.04, width * .62, .003], .54, 14, 7), mat);
    const offset = i % 2 ? .055 : -.055;
    const seam = [[base[0] + offset, base[1] + .04, base[2] + width * .48],
      [bend[0] + offset, bend[1], bend[2] + width * .52], tip];
    strand(THREE, parent, seam, [.007, width * .20, width * .12, .001], i % 3 ? rim : gleam);
  });
}

function ribbon(THREE, sample, width, steps = 72) {
  const pos = [], uv = [], triangles = [];
  for (let i = 0; i <= steps; i++) {
    const u = i / steps, [x, y, z] = sample(u);
    const w = width * (.02 + Math.sin(Math.PI * u) ** .72);
    pos.push(x, y - w, z, x, y + w, z);
    uv.push(u, 0, u, 1);
    if (i < steps) {
      const a = i * 2;
      triangles.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  }
  return geometry(THREE, pos, triangles, uv);
}

function ribbonTexture(S) {
  return S.canvasTex(256, 32, (ctx, w, h) => {
    const edge = ctx.createLinearGradient(0, 0, 0, h);
    edge.addColorStop(0, 'rgba(255,255,255,0)');
    edge.addColorStop(.37, 'rgba(255,255,255,.38)');
    edge.addColorStop(.53, '#fff');
    edge.addColorStop(.7, 'rgba(255,255,255,.46)');
    edge.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = edge;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'destination-in';
    const ends = ctx.createLinearGradient(0, 0, w, 0);
    ends.addColorStop(0, 'rgba(255,255,255,0)');
    ends.addColorStop(.22, '#fff');
    ends.addColorStop(.83, '#fff');
    ends.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = ends;
    ctx.fillRect(0, 0, w, h);
  });
}

export function kaiOverdrive(S, kai) {
  const { THREE } = S, hr = S.PROP.HR;
  const baseHair = [];
  kai.head.traverse(o => {
    if (o.isMesh && o.userData.part === 'hair') baseHair.push({ mesh: o, visible: o.visible });
  });
  const hair = pivot(THREE, kai.head, [0, hr * 1.61, -.035]);
  ascendedHair(THREE, hair);
  const crownLight = halo(S, hair, CYAN, [0, .43, -.3], 3.6, .38);
  const aura = pivot(THREE, kai.root, [0, 1.10, 0]);
  const map = ribbonTexture(S);
  const rings = Array.from({ length: 5 }, (_, i) => {
    const r = .57 + (i % 3) * .087;
    const ring = pivot(THREE, aura, [0, (i - 2) * .41, 0]);
    const sample = u => {
      const a = (u * 1.62 + i * .38) * Math.PI;
      return [r * Math.cos(a), .44 * (u - .5) + .08 * Math.sin(a * 2), r * Math.sin(a)];
    };
    fx(THREE, ring, ribbon(THREE, sample, i % 2 ? .052 : .1),
      light(THREE, i % 2 ? GOLD : CYAN, .85, { map, side: THREE.DoubleSide }));
    fx(THREE, ring, ribbon(THREE, sample, .019),
      light(THREE, ICE, .93, { map, side: THREE.DoubleSide }));
    return ring;
  });

  const electric = light(THREE, CYAN, .85);
  const bolts = Array.from({ length: 9 }, (_, i) => {
    const zigzag = [[.6, -.27, .01], [.72, -.05, -.025], [.61, .03, .02],
      [.73, .11, .02], [.64, .19, -.06], [.72, .36, .01]];
    return strand(THREE, aura, zigzag, [.001, .015, .011, .001], electric);
  });
  const points = new THREE.BufferGeometry();
  const positions = new THREE.BufferAttribute(new Float32Array(66 * 3), 3).setUsage(THREE.DynamicDrawUsage);
  const colors = new THREE.BufferAttribute(new Float32Array(66 * 3), 3).setUsage(THREE.DynamicDrawUsage);
  points.setAttribute('position', positions);
  points.setAttribute('color', colors);
  const sparks = markFx(new THREE.Points(points, new THREE.PointsMaterial({
    size: .071, map: glowTex(S), vertexColors: true, transparent: true,
    blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false,
  })));
  sparks.frustumCulled = false;
  aura.add(sparks);
  const cyan = new THREE.Color(CYAN), gold = new THREE.Color(GOLD);

  function set(power = 0, t = 0) {
    const p = smooth(clamp(power));
    hair.visible = aura.visible = p > 0;
    hair.scale.setScalar(hr * p);
    baseHair.forEach(({ mesh, visible }) => { mesh.visible = visible && p < .86; });
    crownLight.material.opacity = (.3 + .09 * Math.sin(t * 11)) * p;
    aura.scale.set(.67 + .43 * p, .88 + .2 * p, .67 + .43 * p);
    sparks.material.opacity = p;
    rings.forEach((ring, i) => {
      ring.rotation.set(.23 * Math.sin(t * 3 + i), t * (i % 2 ? -4.2 : 3.4) + i * 1.2, .22 * Math.cos(t * 2.2 + i));
      ring.children.forEach(part => { part.material.opacity = p * (.71 + .26 * Math.sin(t * 6 + i * .7)); });
    });
    electric.opacity = p * (.61 + .3 * Math.sin(t * 20));
    bolts.forEach((bolt, i) => {
      bolt.rotation.y = i * TAU / bolts.length + t * (i % 2 ? -1.1 : 1.3);
      bolt.position.y = (hash(i + 20) - .5) * 1.65;
      bolt.visible = Math.sin(t * 14 + i * 2.7) > .13;
    });
    for (let i = 0; i < positions.count; i++) {
      const age = fract(hash(i + 18) + t * (.49 + hash(i + 42) * .6));
      const a = i * 2.399963 + t * (1 + hash(i + 81) * 3);
      const r = (.43 + .47 * hash(i + 150)) * (.75 + age * .38);
      positions.setXYZ(i, Math.cos(a) * r, -1.13 + age * 2.66, Math.sin(a) * r);
      const color = i % 5 ? cyan : gold;
      const intensity = Math.sin(Math.PI * age) * (.4 + .6 * hash(i + 73));
      colors.setXYZ(i, color.r * intensity, color.g * intensity, color.b * intensity);
    }
    positions.needsUpdate = colors.needsUpdate = true;
  }
  set();
  return { set };
}

export function seriousPunchWave(S) {
  const { THREE } = S;
  const wave = markFx(pivot(THREE, S.scene));
  wave.name = 'Serious Punch Shockwave';
  wave.visible = false;
  const forward = new THREE.Vector3(0, 0, 1), direction = new THREE.Vector3();
  const map = ribbonTexture(S);
  const layers = [
    { color: CYAN, width: .88, length: 1, opacity: .61 },
    { color: GOLD, width: .69, length: .95, opacity: .49 },
    { color: ICE, width: .42, length: .9, opacity: .9 },
  ].map(({ color, width, length, opacity }) => {
    const geo = new THREE.CylinderGeometry(width, .023, length, 48, 1, true)
      .rotateX(Math.PI / 2).translate(0, 0, length / 2);
    const taper = S.canvasTex(32, 128, (ctx, w, h) => {
      const fade = ctx.createLinearGradient(0, 0, 0, h);
      fade.addColorStop(0, 'rgba(255,255,255,0)');
      fade.addColorStop(.3, 'rgba(255,255,255,.38)');
      fade.addColorStop(.81, '#fff');
      fade.addColorStop(1, 'rgba(255,255,255,.105)');
      ctx.fillStyle = fade;
      ctx.fillRect(0, 0, w, h);
    });
    const skin = light(THREE, color, opacity, { map: taper, side: THREE.DoubleSide });
    return { mesh: fx(THREE, wave, geo, skin), opacity };
  });
  const rings = [GOLD, ICE, CYAN].map((c, i) => {
    const ring = fx(THREE, wave, new THREE.TorusGeometry(1, .018 + i * .012, 8, 72), light(THREE, c));
    return ring;
  });
  const streaks = pivot(THREE, wave);
  const streakColors = [CYAN, GOLD, ICE].map(c => light(THREE, c, 1, { map, side: THREE.DoubleSide }));
  for (let i = 0; i < 37; i++) {
    const a = i * 2.399963, r = .19 + hash(i + 38) * 1.01, z = hash(i + 26) * .42;
    const run = .24 + hash(i + 200) * .52;
    const strips = ribbon(THREE, u => [r * (.19 + u * .81), 0, z + run * u],
      .006 + .012 * hash(i + 74), 9);
    fx(THREE, streaks, strips, streakColors[i % 3]).rotation.z = a;
  }
  const flash = halo(S, wave, 0xe6ffff, [0, 0, 0], 1.6, 1);

  // A seekable 0.68 second blast. Position and direction are world-space vectors or XYZ arrays.
  function set(pos, dir, t, t0, scale = 1) {
    const age = (t - t0) / .68;
    wave.visible = age >= 0 && age < 1 && scale > 0;
    if (!wave.visible) return;
    if (Array.isArray(pos)) wave.position.fromArray(pos);
    else wave.position.copy(pos);
    if (Array.isArray(dir)) direction.fromArray(dir);
    else direction.copy(dir);
    if (direction.lengthSq() < 1e-10) direction.copy(forward);
    wave.quaternion.setFromUnitVectors(forward, direction.normalize());
    wave.scale.setScalar(scale);
    const ease = 1 - (1 - age) ** 3;
    const fade = (1 - age) ** 1.6;
    const length = .63 + 5.8 * ease, spread = .24 + 1.85 * ease;
    layers.forEach(({ mesh, opacity }) => {
      mesh.scale.set(spread, spread, length);
      mesh.material.opacity = opacity * fade;
    });
    rings.forEach((ring, i) => {
      const travel = clamp((age - i * .07) / (1 - i * .07));
      ring.visible = age >= i * .07;
      ring.position.z = .4 + 4.25 * travel;
      ring.scale.setScalar(.24 + 2.26 * (1 - (1 - travel) ** 1.8));
      ring.material.opacity = (1 - travel) ** 2 * (.95 - i * .23);
    });
    streaks.scale.set(spread, spread, length);
    streaks.position.z = age * .72;
    streakColors.forEach(mat => { mat.opacity = fade * .92; });
    flash.material.opacity = (1 - age) ** 7;
  }
  return { set };
}

// Geographic silhouettes in longitude/latitude. Coast detail, terrain, and weather are generated once.
const LAND = [
  [[-168, 66], [-157, 72], [-139, 69], [-126, 72], [-108, 68], [-95, 73], [-80, 73], [-65, 63],
    [-59, 54], [-67, 48], [-78, 40], [-80, 26], [-89, 29], [-95, 22], [-86, 18], [-85, 12],
    [-77, 8], [-82, 8], [-97, 16], [-111, 29], [-124, 42], [-129, 55], [-145, 60], [-164, 56]],
  [[-80, 9], [-73, 13], [-60, 9], [-50, 3], [-35, -6], [-39, -16], [-50, -29], [-56, -38],
    [-67, -55], [-74, -52], [-73, -35], [-70, -23], [-75, -12], [-81, -4]],
  [[-72, 79], [-57, 83], [-24, 81], [-17, 74], [-23, 66], [-43, 59], [-54, 63], [-62, 71]],
  [[-17, 15], [-11, 30], [-6, 36], [10, 37], [24, 32], [33, 31], [42, 13], [51, 11], [44, -1],
    [38, -10], [34, -24], [24, -35], [17, -32], [12, -18], [13, -8], [8, 4], [-4, 5], [-12, 7]],
  [[-10, 36], [-10, 44], [0, 49], [10, 55], [13, 64], [24, 71], [41, 68], [52, 72], [72, 72],
    [89, 77], [107, 75], [124, 73], [139, 74], [156, 67], [178, 66], [180, 63], [164, 59],
    [159, 53], [142, 48], [132, 43], [122, 40], [120, 29], [112, 20], [107, 21], [108, 9],
    [104, 2], [99, 9], [95, 17], [88, 21], [82, 8], [77, 7], [72, 20], [64, 26], [57, 29],
    [56, 19], [48, 14], [43, 17], [37, 28], [32, 35], [25, 41], [19, 40], [14, 45], [10, 43],
    [13, 37], [8, 41], [3, 44], [0, 42], [-4, 36]],
  [[113, -24], [115, -34], [124, -35], [136, -33], [145, -39], [153, -29], [151, -20],
    [145, -12], [141, -18], [136, -12], [128, -14], [121, -19]],
  [[-10, 50], [-5, 49], [2, 52], [-3, 59], [-7, 57], [-8, 54], [-10, 55]],
  [[-25, 64], [-22, 67], [-13, 66], [-14, 63]],
  [[43, -24], [49, -16], [50, -13], [50, -22], [46, -26]],
  [[131, 33], [135, 35], [142, 41], [144, 44], [146, 43], [141, 36], [134, 32]],
  [[96, 5], [102, 2], [108, -6], [118, -8], [118, -10], [106, -8], [100, -4]],
  [[108, 0], [110, 4], [118, 7], [119, 1], [115, -4], [110, -3]],
  [[132, -2], [140, -2], [148, -6], [152, -9], [145, -10], [138, -6]],
  [[166, -46], [169, -43], [177, -37], [178, -40], [173, -43], [169, -47]],
  [[-85, 23], [-80, 23], [-74, 20], [-79, 20]],
  [[-169, 53], [-160, 55], [-157, 54], [-165, 52]],
  [[-142, 73], [-122, 76], [-122, 72], [-134, 70]],
  [[-104, 79], [-90, 81], [-71, 83], [-63, 81], [-75, 74], [-94, 75]],
  [[-81, 71], [-75, 72], [-62, 68], [-65, 62], [-72, 63]],
  [[-180, -80], [-180, -69], [-133, -74], [-89, -73], [-64, -62], [-58, -66], [-57, -75],
    [-13, -74], [25, -71], [69, -66], [118, -67], [151, -75], [180, -69], [180, -90], [-180, -90]],
];

function valueNoise(x, y, period) {
  const ix = Math.floor(x), iy = Math.floor(y);
  const u = smooth(fract(x)), v = smooth(fract(y));
  const wrapped = (ix % period + period) % period;
  const next = (wrapped + 1) % period;
  return mix(mix(hash(wrapped + iy * 151), hash(next + iy * 151), u),
    mix(hash(wrapped + (iy + 1) * 151), hash(next + (iy + 1) * 151), u), v);
}

function earthTextures(S) {
  const ground = S.canvasTex(1024, 512, (ctx, w, h) => {
    ctx.fillStyle = '#063884';
    ctx.fillRect(0, 0, w, h);
    const landMask = new Path2D();
    LAND.forEach((polygon, p) => {
      polygon.forEach(([lon, lat], i) => {
        const [nx, ny] = polygon[(i + 1) % polygon.length];
        const point = (x, y) => [(x + 180) / 360 * w, (90 - y) / 180 * h];
        const roughness = Math.min(1.65, Math.hypot(nx - lon, ny - lat) * .13);
        if (i === 0) landMask.moveTo(...point(lon, lat));
        else landMask.lineTo(...point(lon, lat));
        for (let j = 1; j <= 3; j++) {
          const f = j / 4, key = p * 347 + i * 11 + j;
          landMask.lineTo(...point(mix(lon, nx, f) + (hash(key) - .5) * roughness,
            mix(lat, ny, f) + (hash(key + 327) - .5) * roughness));
        }
      });
      landMask.closePath();
    });
    ctx.strokeStyle = '#247d9e';
    ctx.lineWidth = 4;
    ctx.stroke(landMask);
    ctx.fillStyle = '#437040';
    ctx.fill(landMask);
    ctx.save();
    ctx.clip(landMask);
    const shade = (lon, lat, rx, ry, color) => {
      const x = (lon + 180) / 360 * w, y = (90 - lat) / 180 * h;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(rx, ry);
      const fill = ctx.createRadialGradient(0, 0, .12, 0, 0, 1);
      fill.addColorStop(0, color);
      fill.addColorStop(1, 'rgba(200,167,103,0)');
      ctx.fillStyle = fill;
      ctx.fillRect(-1, -1, 2, 2);
      ctx.restore();
    };
    const sand = '#ccaa6d', ice = '#d4e6eb', forest = '#255835', stone = '#987353';
    shade(12, 23, 106, 40, sand);
    shade(52, 26, 65, 38, sand);
    shade(100, 40, 103, 43, sand);
    shade(132, -24, 82, 40, sand);
    shade(-111, 32, 64, 39, sand);
    shade(-61, -8, 70, 43, forest);
    shade(24, 1, 53, 41, forest);
    shade(107, 6, 70, 42, forest);
    shade(-72, -25, 18, 115, stone);
    shade(-119, 54, 20, 79, stone);
    shade(85, 30, 64, 20, '#d1c2a1');
    shade(-45, 72, 105, 78, ice);
    shade(89, 84, 300, 46, ice);
    shade(0, -87, w, 57, ice);
    for (let i = 0; i < 12500; i++) {
      const x = hash(i * 3 + 5) * w, y = hash(i * 3 + 6) * h, v = hash(i * 3 + 7);
      ctx.fillStyle = v > .54 ? 'rgba(225,211,159,.15)' : 'rgba(15,34,27,.2)';
      ctx.fillRect(x, y, .5 + v * 3.5, .6 + v * 1.5);
    }
    ctx.restore();
  });

  const clouds = S.canvasTex(512, 256, (ctx, w, h) => {
    const pixels = ctx.createImageData(w, h);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const u = i / w, v = j / h;
        const bend = valueNoise(u * 8, v * 7, 8) - .5;
        const x = u + .076 * Math.sin(v * 38 + bend * 4);
        const y = v + bend * .13 + .021 * Math.sin(u * TAU * 3 + v * 12);
        const wisps = .50 * valueNoise(x * 16, y * 26, 16) + .29 * valueNoise(x * 37, y * 64, 37)
          + .14 * valueNoise(x * 86, y * 109, 86) + .07 * valueNoise(x * 141, y * 154, 141);
        const band = .026 * Math.cos(v * 37 + Math.sin(u * TAU * 2));
        const opacity = smooth(clamp((wisps + band - .415) * 5.7));
        const k = (j * w + i) * 4;
        pixels.data[k] = 229;
        pixels.data[k + 1] = 246;
        pixels.data[k + 2] = 255;
        pixels.data[k + 3] = Math.round(opacity * 239);
      }
    }
    ctx.putImageData(pixels, 0, 0);
  });
  return { ground, clouds };
}

function astralMaterial(THREE, tint, alpha, rim, stars = 1) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false,
    uniforms: {
      tint: { value: new THREE.Color(tint) }, rim: { value: new THREE.Color(rim) },
      opacity: { value: alpha }, stars: { value: stars }, time: { value: 0 }, manifestation: { value: 1 },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vView;
      varying vec3 vObject;
      void main() {
        vec4 view = modelViewMatrix * vec4(position, 1.0);
        vView = -view.xyz;
        vNormal = normalize(normalMatrix * normal);
        vObject = (modelMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * view;
      }`,
    fragmentShader: `
      uniform vec3 tint;
      uniform vec3 rim;
      uniform float opacity;
      uniform float manifestation;
      uniform float stars;
      uniform float time;
      varying vec3 vNormal;
      varying vec3 vView;
      varying vec3 vObject;
      float hash3(vec3 p) {
        return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453);
      }
      void main() {
        vec3 n = normalize(vNormal);
        float facing = max(0.0, dot(n, normalize(vView)));
        float edge = pow(1.0 - facing, 2.65);
        float key = dot(n, normalize(vec3(-0.58, 0.78, 0.64)));
        float cel = 0.27 + 0.28 * smoothstep(-0.15, -0.03, key)
          + 0.37 * smoothstep(0.49, 0.64, key);
        float mist = 0.5 + 0.5 * sin(vObject.y * 0.43 + vObject.x * 0.32
          + sin(vObject.z * 0.78 + time * 0.32));
        vec3 space = vObject * 2.7;
        float star = step(0.965, hash3(floor(space)))
          * (1.0 - smoothstep(0.02, 0.27, length(fract(space) - 0.5)));
        vec3 color = tint * (cel + mist * 0.13 * stars) + edge * rim * 1.25
          + stars * (vec3(0.27, 0.16, 0.45) * mist * mist * 0.36 + rim * star);
        gl_FragColor = vec4(color, manifestation * min(1.0, opacity + edge * 0.34 + stars * star * 0.3));
        #include <colorspace_fragment>
      }`,
  });
}

function earthModel(S, parent) {
  const { THREE } = S;
  const { ground, clouds } = earthTextures(S);
  const maritime = S.canvasTex(1024, 512, (ctx, w, h) => {
    ctx.drawImage(ground.image, 0, 0, w, h);
    // A low cloud deck keeps visible detail across the globe at wide shot scale.
    ctx.globalAlpha = .72;
    ctx.drawImage(clouds.image, 0, 0, w, h);
  });
  ground.dispose();
  const globe = new THREE.Mesh(new THREE.SphereGeometry(2.2, 64, 40),
    new THREE.MeshStandardMaterial({ map: maritime, emissive: 0x95baff, emissiveMap: maritime, emissiveIntensity: .28, roughness: .83 }));
  globe.userData.noCollide = true;
  parent.add(globe);
  const weather = fx(THREE, globe, new THREE.SphereGeometry(2.245, 64, 40),
    new THREE.MeshBasicMaterial({ map: clouds, opacity: .9, transparent: true, depthWrite: false, fog: false }));
  const atmosphere = astralMaterial(THREE, 0x0b215b, .011, 0x439fff, 0);
  atmosphere.blending = THREE.AdditiveBlending;
  fx(THREE, globe, new THREE.SphereGeometry(2.29, 64, 40), atmosphere);
  halo(S, parent, 0x328bff, [0, 0, -.5], 6.9, .52);
  return { globe, weather };
}

// All sigils lie in local XY. The same construction works for the ground seal and the halo.
function astralMandala(THREE, parent, radius) {
  const outer = pivot(THREE, parent), inner = pivot(THREE, parent);
  const gold = light(THREE, GOLD), cyan = light(THREE, CYAN);
  const point = (r, a) => [r * Math.cos(a), r * Math.sin(a), 0];
  for (const [r, width, mat, group] of [[1, .005, gold, outer], [.94, .003, cyan, outer],
    [.82, .005, gold, outer], [.68, .003, gold, inner], [.49, .004, cyan, inner]]) {
    fx(THREE, group, new THREE.TorusGeometry(r * radius, width * radius, 6, 100), mat);
  }
  const strokes = [[], []];
  const link = (a, b, layer = 0) => strokes[layer].push(...a, ...b);
  for (let i = 0; i < 12; i++) {
    const a = i * TAU / 12;
    for (const dir of [-1, 1]) {
      link(point(radius * .98, a), point(radius * .82, a + dir * TAU / 24));
      link(point(radius * .68, a), point(radius * .49, a + dir * TAU / 12), 1);
    }
    fx(THREE, outer, new THREE.TorusGeometry(radius * .046, radius * .004, 6, 18),
      cyan, point(radius * .91, a));
    for (let j = 0; j < 4; j++) {
      const b = a + (j + 1) * TAU / 60;
      link(point(radius * .89, b), point(radius * (j % 2 ? .865 : .92), b + .013));
    }
  }
  const lineMats = strokes.map((values, i) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(values, 3));
    const mat = new THREE.LineBasicMaterial({
      color: i ? 0x6aefff : GOLD, transparent: true, depthWrite: false,
      blending: THREE.AdditiveBlending, fog: false, toneMapped: false,
    });
    (i ? inner : outer).add(markFx(new THREE.LineSegments(geo, mat)));
    return mat;
  });
  return (t, power) => {
    outer.rotation.z = .23 * t;
    inner.rotation.z = -.41 * t;
    gold.opacity = power * .84;
    cyan.opacity = power * .77;
    lineMats.forEach(mat => { mat.opacity = power * .67; });
  };
}

export function astralTitanEarth(S) {
  const { THREE } = S;
  const g = pivot(THREE, S.scene);
  g.name = 'Astral Titan Avatar';
  const body = pivot(THREE, g);
  const form = astralMaterial(THREE, 0x218899, .75, 0x5eeeff);
  const armor = astralMaterial(THREE, 0x215573, .69, CYAN);
  const face = astralMaterial(THREE, 0x56bed2, .84, 0x8cf7ff, .14);
  const dark = astralMaterial(THREE, 0x121b42, .85, 0x23799e, .65);
  const gold = light(THREE, GOLD, .83);
  const cyan = light(THREE, CYAN, .73);
  const eyeCore = light(THREE, 0xffe9ab);
  const eyeStreak = light(THREE, 0xffb94d);
  const eyeFlares = [];
  const cuff = new THREE.MeshStandardMaterial({ color: 0xb87c32, metalness: .68, roughness: .29,
    emissive: 0x51310e, emissiveIntensity: .7, transparent: true, fog: false });
  const gem = new THREE.MeshStandardMaterial({ color: CYAN, metalness: .32, roughness: .19,
    emissive: 0x119aca, emissiveIntensity: .7, transparent: true, fog: false });
  const vein = (p, path, w = .07, mat = gold) => strand(THREE, p, path, [w * .22, w, w * .82, .005], mat);
  const mass = (p, pos, radii, mat = form) => fx(THREE, p, ellipsoid(THREE, radii, 32), mat, pos);
  const sculpt = (p, path, widths, mat = form, flatten = .8) =>
    fx(THREE, p, sweep(THREE, path, widths, flatten, 20, 12), mat);
  const shell = (parent, outline, peak, mat = armor) =>
    fx(THREE, parent, plate(THREE, outline, peak, .23, .83), mat);

  body.name = 'Titan torso and limbs';
  sculpt(body, [[0, .4, -1.8], [0, 7, -1.44], [0, 13.8, -1.04], [0, 21.7, -1.2], [0, 28, -1.26]],
    [.08, 4.65, 6.35, 9.3, 7.7, 3.5], form, .56);
  mass(body, [0, 27.5, -.35], [3.31, 4.9, 2.92], face);
  for (const s of SIDES) {
    const reflect = points => points.map(([x, y, z]) => [s * x, y, z]);
    shell(body, reflect([[.3, 24.7, 3.1], [3.4, 27.8, 2.08], [7.2, 27.5, 1.14],
      [8.4, 24.8, 1.77], [6.8, 21.15, 2.95], [3.35, 19.85, 3.94], [.33, 20.8, 4.27]]),
    [s * 4.55, 24.03, 5.18]);
    vein(body, reflect([[.36, 24.52, 3.74], [3.42, 27.35, 3.2], [6.5, 27.22, 2.5], [8.11, 25.14, 2.7],
      [6.68, 21.45, 3.95], [3.34, 20.25, 4.62], [.41, 20.93, 4.77]]), .12);
    for (let i = 0; i < 4; i++) {
      const y = 18.9 - i * 2.45, x = 5.6 - i * .48, z = 4.02 - i * .46;
      shell(body, reflect([[.24, y + 1.4, z], [x * .64, y + 1.22, z + .1], [x, y + 1.89, z - 1],
        [x * .87, y - .78, z - .68], [x * .48, y - 1.38, z], [.2, y - 1.13, z + .31]]),
      [s * x * .41, y, z + .76], i % 2 ? form : armor);
      vein(body, reflect([[.24, y + 1.45, z + .39], [x * .38, y + .73, z + .82],
        [x * .72, y + 1.02, z + .36], [x, y + 1.85, z - .58]]), .072);
    }

    mass(body, [s * 9.22, 24, -.59], [4.52, 4.52, 4.42], form);
    shell(body, reflect([[5.09, 26.5, 1.28], [7.54, 29.1, .6], [11.78, 28.87, -.71],
      [14.28, 26.24, -1.3], [13.01, 24.15, 1.06], [9.24, 24.13, 3.6], [6.78, 23.75, 3.38]]),
    [s * 9.43, 27.13, 3.38]);
    vein(body, reflect([[5.36, 26.42, 2.07], [7.71, 28.94, 1.4], [11.77, 28.62, .25],
      [14.03, 26.42, -.52], [12.83, 24.64, 1.54], [9.2, 24.5, 3.88], [6.79, 24.02, 3.76],
      [5.42, 26.44, 2.1]]), .145);
    vein(body, reflect([[7.18, 27.27, 2.51], [9.45, 27.82, 3.46], [11.71, 26.97, 2.48],
      [12.29, 25.78, 1.91]]), .067, cyan);
    const clasp = mass(body, [s * 7.18, 25.37, 3.65], [.74, .59, .23], armor);
    clasp.rotation.z = s * .43;
    const rivet = fx(THREE, body, new THREE.TorusGeometry(.56, .071, 8, 28), gold, [s * 7.18, 25.37, 3.85]);
    rivet.scale.y = .78;
    mass(body, [s * 7.18, 25.37, 3.87], [.32, .24, .155], face);
  }
  vein(body, [[0, 26.34, 3.37], [0, 23.96, 4.96], [0, 20.74, 4.81], [0, 14.94, 4.25],
    [0, 10.4, 3.36]], .132, cyan);

  const skull = pivot(THREE, body, [0, 33.06, .11]);
  skull.name = 'Titan face and hair';
  mass(skull, [0, .14, -.34], [3.66, 4.36, 2.96], face);
  shell(skull, [[-3.4, 1.8, 1.1], [-2.55, 3.15, 2.16], [0, 3.63, 2.44], [2.55, 3.15, 2.16],
    [3.4, 1.8, 1.1], [3.04, -1.58, 1.55], [1.7, -3.73, 1.48], [0, -4.52, 1.92],
    [-1.7, -3.73, 1.48], [-3.04, -1.58, 1.55]], [0, .06, 3.28], face);
  shell(skull, [[-.32, 1.19, 3.15], [.34, 1.13, 3.15], [.64, -.94, 3.06],
    [.24, -1.32, 3.03], [-.45, -1.09, 3.06]], [0, -.68, 3.88], face);
  vein(skull, [[-.73, -2.45, 2.72], [-.27, -2.39, 2.92], [.39, -2.4, 2.87], [.69, -2.46, 2.71]], .1,
    light(THREE, 0x144756, .9, { blending: THREE.NormalBlending }));
  for (const s of SIDES) {
    const reflect = points => points.map(([x, y, z]) => [x * s, y, z]);
    mass(skull, [s * 3.45, -.09, -.06], [.57, 1.09, .51], form);
    shell(skull, reflect([[.33, .46, 3.27], [1.57, .91, 2.97], [2.72, 1.51, 2.27],
      [2.11, .15, 2.84], [1.23, -.21, 3.16], [.47, -.07, 3.36]]), [s * 1.4, .47, 3.45], dark);
    const eye = reflect([[.51, .27, 3.47], [1.08, .36, 3.55], [1.78, .64, 3.34], [2.36, 1.08, 2.84],
      [2.09, .36, 3.07], [1.24, .06, 3.47], [.65, .09, 3.51]]);
    fx(THREE, skull, plate(THREE, eye, [s * 1.24, .33, 3.67], .19, .105), eyeCore);
    eyeFlares.push(halo(S, skull, 0xffc76c, [s * 1.3, .41, 3.73], 3.8, .78));
    // Luồng lửa mắt trắng-vàng kéo dài sắc lẹm ra 2 bên thái dương (chuẩn ref-titan-head-fist-v3.jpg)
    vein(skull, reflect([[.42, .29, 3.88], [1.32, .37, 3.96], [2.75, .86, 3.35],
      [4.25, 1.55, 2.35], [5.45, 2.15, 1.1]]), .21, eyeStreak);
    vein(skull, reflect([[1.45, .33, 3.94], [2.85, .58, 3.22], [4.35, .92, 2.1]]), .12, eyeCore);
    // Lông mày cau uy nghiêm sắc cạnh + mạch cổ ngữ vàng trên trán, gò má & cơ cổ
    sculpt(skull, reflect([[.32, .62, 3.45], [1.45, 1.15, 3.35], [2.78, 1.98, 2.38]]),
      [.16, .28, .20, .012], dark);
    vein(skull, reflect([[.18, 2.95, 3.05], [.72, 2.15, 3.50], [.52, 1.55, 3.62],
      [1.08, 1.12, 3.48], [2.15, 1.58, 2.85]]), .085, gold);
    vein(skull, reflect([[2.62, .05, 2.84], [2.32, -.98, 2.96], [2.62, -1.68, 2.38],
      [1.82, -2.78, 2.42], [1.05, -3.65, 2.30]]), .092, gold);
    vein(body, reflect([[2.78, 29.05, 1.44], [2.28, 27.85, 2.50], [1.60, 26.38, 2.76], [1.10, 25.55, 3.26]]), .095, gold);
    // Vòng hào quang vàng nổi cong trên 2 cầu vai giáp vàng (như ref-titan-head-fist-v3.jpg)
    const shHalo = fx(THREE, body, new THREE.TorusGeometry(2.65, .14, 10, 36, Math.PI * 1.18), gold, [s * 8.4, 28.2, .3]);
    shHalo.rotation.set(.18, s * .35, -s * .28);
  }
  // Ấn cổ ngữ vàng hình thoi giữa trán & vương miện tóc pha lê-lửa nhiều tầng cực ngầu
  fx(THREE, skull, new THREE.OctahedronGeometry(1).scale(.52, .88, .22), gold, [0, 1.95, 3.42]);
  fx(THREE, skull, new THREE.OctahedronGeometry(1).scale(.26, .48, .25), eyeCore, [0, 1.95, 3.55]);
  const titanHair = pivot(THREE, skull, [0, 3.2, -.35]);
  titanHair.scale.set(4.55, 4.75, 4.15);
  ascendedHair(THREE, titanHair);
  // Thêm tầng ngọn tóc lửa vàng-trắng rực ở đỉnh & 2 bên thái dương cho đầu sắc sảo hơn
  for (let i = -3; i <= 3; i++) {
    const sx = i * .72, sy = 3.6 + (3 - Math.abs(i)) * .65;
    vein(skull, [[sx * .85, 2.6, 2.1 - Math.abs(i) * .25], [sx * 1.25, sy + 1.4, .6], [sx * 1.55, sy + 3.4, -1.2]], .16, i % 2 ? gold : eyeCore);
  }
  // The right palm cups the globe; the left is spread in a braced stop gesture.
  const arms = [
    { side: -1, elbow: [-11.2, 12.8, 2.8], wrist: [-5.8, 15.65, 9.55],
      palm: [-3.12, 16.78, 11.12], angle: -1.03, yaw: -.21 },
    { side: 1, elbow: [11.9, 15.2, 1.6], wrist: [13.1, 20.6, 7.6],
      palm: [13.35, 22.9, 8.1], angle: -.13, yaw: .48 },
  ];
  const barrierArm = pivot(THREE, body);
  let barrierPalm, cradle;
  for (const { side: s, elbow, wrist, palm, angle, yaw } of arms) {
    const arm = s === 1 ? barrierArm : body;
    const shoulder = [s * 9.17, 24.25, -.06];
    const biceps = [s * 10.7, 19.22, 1.28];
    sculpt(arm, [shoulder, biceps, elbow], [2.45, 3.49, 3.2, 2.28], form);
    mass(arm, elbow, [2.55, 2.45, 2.4], armor);
    const forearm = [mix(elbow[0], wrist[0], .52), mix(elbow[1], wrist[1], .43) - .43,
      mix(elbow[2], wrist[2], .51) + .36];
    sculpt(arm, [elbow, forearm, wrist], [2.3, 3.18, 2.76, 1.59], form);
    mass(arm, wrist, [1.69, 1.42, 1.72], armor);
    const armorLine = [[shoulder[0], shoulder[1] - .91, shoulder[2] + 3.96],
      [biceps[0] - s * .5, biceps[1] + .85, biceps[2] + 3.16],
      [elbow[0] - s * .72, elbow[1] + 1.24, elbow[2] + 2.08],
      [forearm[0] - s * .31, forearm[1] + 1.03, forearm[2] + 2.72],
      [wrist[0], wrist[1] + .37, wrist[2] + 1.63]];
    vein(arm, armorLine, .135);
    vein(arm, armorLine.map(([x, y, z], i) => [x + s * (.47 + Math.sin(i) * .25), y - .59, z - .12]), .075, cyan);
    vein(arm, [[forearm[0] - .25, forearm[1] - 1.28, forearm[2] + 2.4],
      [wrist[0] - .63, wrist[1] - .83, wrist[2] + 1.65], [wrist[0] + .7, wrist[1] - .23, wrist[2] + 1.51]], .119);

    const hand = pivot(THREE, arm, palm);
    hand.name = s === -1 ? 'Titan right hand · Earth cradle' : 'Titan left hand · barrier';
    const cupped = s === -1;
    hand.rotation.set(cupped ? -1.17 : -.05, yaw, angle, 'YXZ');
    hand.updateMatrix();
    const handPoint = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(hand.matrix).toArray();
    sculpt(arm, [wrist, handPoint(0, -1.73, 0), palm], [1.38, 1.46, 1.69], face);
    if (cupped) cradle = pivot(THREE, hand, [.02, 1.36, 2.75]);
    else barrierPalm = pivot(THREE, hand, [0, .72, 1.63]);

    // Metacarpal arch, thenar and hypothenar eminences, and a shallow central palm.
    mass(hand, [0, .16, 0], [1.92, 2.04, .77], face);
    mass(hand, [s * .97, -.41, .49], [.83, 1.29, .54], face).rotation.z = -s * .31;
    mass(hand, [-s * 1.02, -.24, .48], [.67, 1.37, .43], face).rotation.z = s * .21;
    mass(hand, [0, 1.25, .39], [1.58, .55, .39], face);

    const cuffParent = pivot(THREE, hand, [0, -1.91, 0]);
    const cuffBand = new THREE.CylinderGeometry(1.49, 1.72, 1.87, 36, 1, true);
    cuffBand.scale(1.06, 1, .81);
    fx(THREE, cuffParent, cuffBand, cuff);
    for (const sign of [-1, 1]) {
      const outline = [[-1.49, -.72, .53], [-1.08, .63, .85], [0, 1.26, 1.01],
        [1.08, .63, .85], [1.49, -.72, .53], [0, -1.28, 1.05]].map(([x, y, z]) => [x, y, z * sign]);
      // Keep the winding outward on the dorsal plate.
      if (sign < 0) outline.reverse();
      fx(THREE, cuffParent, plate(THREE, outline, [0, .05, sign * 1.42], .14, .66),
        cuff);
      const edge = outline.map(([x, y, z]) => [x, y, z + sign * .11]);
      vein(cuffParent, [...edge, edge[0]], .08);
      const diamond = [[0, .63, 1.46], [.39, .12, 1.48], [0, -.41, 1.49], [-.39, .12, 1.48]]
        .map(([x, y, z]) => [x, y, z * sign]);
      const crystal = fx(THREE, cuffParent, new THREE.OctahedronGeometry(.51), gem, [0, .12, sign * 1.48]);
      crystal.scale.set(.71, 1.05, .39);
      vein(cuffParent, [...diamond, diamond[0]], .055, cyan);
    }

    vein(hand, [[s * .46, -1.73, .91], [s * .23, -.83, .88], [-s * .29, .47, .86],
      [-s * 1.07, 1.38, .73]], .09);
    vein(hand, [[-s * .65, -1.64, .87], [-s * .98, -.53, .94], [-s * .6, .56, .8],
      [s * 1.18, 1.15, .86]], .075);

    // Ordered from index to little finger on each mirrored hand.
    for (const [i, length, width] of [[0, 3.04, .46], [1, 3.47, .48], [2, 3.21, .44], [3, 2.53, .37]]) {
      const x = s * (1.29 - i * .86);
      const spread = s * [.33, .04, -.22, -.55][i] * (cupped ? .61 : 1);
      const y = [1.52, 1.71, 1.62, 1.38][i];
      const base = [x, y, .01];
      const pip = [x + spread * .46, y + length * .46, cupped ? .42 : -.07];
      const dip = [x + spread * .82, y + length * (cupped ? .65 : .77), cupped ? 1.06 : .02];
      const tip = [x + spread, y + length * (cupped ? .73 : 1), cupped ? 1.85 : .16];
      const end = [tip[0], tip[1] - .08, tip[2] - (cupped ? .13 : .01)];
      sculpt(hand, [base, pip, dip, end, tip], [width, width * .99, width * .81, width * .68, .025], face, .91);
      for (const [j, joint] of [base, pip, dip].entries()) {
        mass(hand, [joint[0], joint[1], joint[2] - width * .38],
          [width * (1 - j * .13), width * .63, width * .69], form);
      }
      for (const side of [-1, 1]) {
        const root = [x * .38, -1.47, side * .79];
        const metacarpal = [x * .79, .58, side * (side === 1 ? .81 : .78)];
        const meridian = [base, pip, dip, end].map(([px, py, pz], j) => [px, py, pz + side * width * (1.03 - .1 * j)]);
        vein(hand, [root, metacarpal, ...meridian], .052);
        for (const [j, [px, py, pz]] of [pip, dip].entries()) {
          const w = width * (j ? .56 : .79);
          vein(hand, [[px - w, py - .04, pz + side * w * .71], [px, py + .05, pz + side * width * .97],
            [px + w, py + .04, pz + side * w * .72]], .031);
        }
      }
    }
    const thumb = cupped
      ? [[s * .94, -.69, .32], [s * 1.96, -.46, .72], [s * 2.35, .19, 1.59], [s * 2.03, .87, 2.5]]
      : [[s * .99, -.67, .23], [s * 2.04, -.17, .49], [s * 2.65, .53, .71], [s * 2.89, 1.43, .82]];
    sculpt(hand, thumb, [.68, .71, .57, .43, .035], face, .91);
    for (const side of [-1, 1]) {
      vein(hand, [[s * .49, -1.66, side * .84],
        ...thumb.map(([x, y, z], i) => [x, y, z + side * (.51 - i * .091)])], .071);
    }
  }

  const punchArm = pivot(THREE, body, [9.17, 24.25, -.06]);
  const punchSkin = astralMaterial(THREE, 0x42aec1, 1, 0xffd78b, .4);
  punchSkin.transparent = false;
  punchSkin.depthWrite = true;
  const punchGold = light(THREE, 0xffdaa0);
  const upperArm = pivot(THREE, punchArm);
  const forearm = pivot(THREE, punchArm);
  for (const [segment, widths] of [[upperArm, [2.55, 3.65, 3.21, 2.43]], [forearm, [2.43, 3.21, 2.8, 1.83]]]) {
    sculpt(segment, [[0, 0, -.06], [0, 0, .37], [0, 0, .74], [0, 0, 1.025]], widths, punchSkin, .89);
    for (let i = 0; i < 5; i++) {
      const a = i * TAU / 5;
      const line = widths.map((w, j) => [w * Math.cos(a + j * .15),
        w * .92 * Math.sin(a + j * .15), j / 3]);
      vein(segment, line, .11, punchGold);
    }
  }
  const punchFist = pivot(THREE, punchArm);
  punchFist.name = 'Astral Titan · striking knuckles';
  mass(punchFist, [0, -.28, -.89], [2.96, 1.98, 1.97], punchSkin);
  const bracer = new THREE.CylinderGeometry(2.05, 1.78, 1.65, 36).rotateX(Math.PI / 2);
  fx(THREE, punchFist, bracer, cuff, [0, -.12, -3.45]);
  for (const z of [-4.22, -2.68]) {
    fx(THREE, punchFist, new THREE.TorusGeometry(1.96, .13, 8, 36), punchGold, [0, -.12, z]);
  }
  // Viên kim cương cyan phát sáng đính trên giáp cổ tay vàng (chuẩn ref-titan-head-fist-v3.jpg)
  fx(THREE, punchFist, new THREE.OctahedronGeometry(1).scale(.56, .82, .35), gem, [0, 1.78, -3.45]);
  fx(THREE, punchFist, new THREE.OctahedronGeometry(1).scale(.68, .96, .24), cuff, [0, 1.72, -3.45]);
  // 4 ngón tay cuộn chặt góc cạnh rõ khớp đốt + rãnh tách tối + mạch vàng kim chằng chịt
  const creaseMat = light(THREE, 0x092434, .92, { blending: THREE.NormalBlending });
  for (let i = 0; i < 4; i++) {
    const x = -2.08 + i * 1.38, y = [1.08, 1.36, 1.21, .64][i];
    const w = [.86, .91, .84, .71][i];
    sculpt(punchFist, [[x, y - .04, -2.1], [x, y + .28, -.85], [x, y, .88],
      [x, y - .82, 1.18], [x, y - 1.42, .38]], [w * .88, w, w, w * .8, .12], punchSkin, .93);
    // Đốt gần (mặt phẳng góc cạnh rõ ràng hơn thay vì cục tròn) + đốt giữa cuộn chặt
    const knuckle = new RoundedBoxGeometry(1.48 * w, 1.56 * w, 1.68 * w, 2, .22 * w);
    fx(THREE, punchFist, knuckle, punchSkin, [x, y + .05, .82]).rotation.z = (i - 1.5) * -.065;
    const midPhalanx = new RoundedBoxGeometry(1.38 * w, 1.35 * w, 1.15 * w, 2, .18 * w);
    fx(THREE, punchFist, midPhalanx, punchSkin, [x, y - .92, 1.22]).rotation.x = .28;
    // Rãnh tách sâu giữa các ngón tay để nhìn trực diện cực sắc nét!
    if (i < 3) {
      vein(punchFist, [[x + .69, y + .95, -.2], [x + .69, y + .75, 1.55], [x + .69, y - 1.15, 1.68]], .095, creaseMat);
    }
    // Mạch năng lượng vàng sáng chạy dọc khớp đốt & đốt giữa
    vein(punchFist, [[x - .24, y + .34, -2.2], [x - .18, y + w + .28, -.64],
      [x + .18, y + w * .92, .88], [x + .20, y + w * .52, .88 + w * .88],
      [x + .15, y - w * .28, .88 + w * .95], [x - .24, y - w * .68, .90 + w * .88]], .095, punchGold);
    vein(punchFist, [[x - .42, y + .18, 1.62], [x, y + .28, 1.68], [x + .42, y + .16, 1.62]], .065, punchGold);
  }
  // Ngón cái khoá ngang chắc nịch có bản móng tay phẳng sắc nét + vòng cổ ngữ mặt trời vàng trên gò ngón cái!
  sculpt(punchFist, [[-2.42, -.76, -1.78], [-2.62, -1.62, -.28], [-1.64, -1.84, 1.12],
    [-.22, -1.32, 1.56], [.68, -.92, .95]], [1.02, 1.04, .88, .72, .16], punchSkin);
  const thumbNail = new RoundedBoxGeometry(.82, .62, .22, 2, .08);
  fx(THREE, punchFist, thumbNail, eyeCore, [.22, -1.16, 1.82]).rotation.set(.15, .38, .28);
  vein(punchFist, [[-2.94, -.99, -1.34], [-3.04, -1.75, -.02],
    [-1.69, -2.35, 1.38], [-.18, -1.45, 2.15], [.58, -1.02, 1.48]], .14, punchGold);
  const palmSun = fx(THREE, punchFist, new THREE.TorusGeometry(.55, .055, 6, 20), punchGold, [-1.55, -1.42, 1.68]);
  palmSun.rotation.set(.35, -.42, 0);

  const knuckleLight = halo(S, punchFist, 0xffbf63, [0, 0, 1.7], 12, 0);
  const charging = pivot(THREE, punchFist, [0, 0, .6]);
  const chargeMat = light(THREE, 0xffe5a7);
  for (let i = 0; i < 4; i++) {
    const ring = fx(THREE, charging, new THREE.TorusGeometry(3.45 + i * .33, .048, 8, 48, 1.05 + i * .33), chargeMat);
    ring.rotation.set(.32 + i * .45, .31 * i, i * 1.72);
  }
  const punchWake = markFx(pivot(THREE, g));
  const punchRings = Array.from({ length: 3 }, (_, i) => {
    const ring = fx(THREE, punchWake, new THREE.TorusGeometry(1, .026, 8, 96), light(THREE, i % 2 ? GOLD : 0xfff3cd));
    ring.scale.y = .93;
    return ring;
  });
  const radial = pivot(THREE, punchWake);
  const streakMat = light(THREE, 0xffdf9a, 0, { side: THREE.DoubleSide });
  for (let i = 0; i < 36; i++) {
    const r = .24 + hash(i + 63) * .58;
    const tip = .88 + hash(i + 34) * .52;
    const geo = geometry(THREE, [r, -.018, 0, r * .99, .022, .04, tip, 0, .23], [0, 1, 2]);
    fx(THREE, radial, geo, streakMat).rotation.z = i * TAU / 36 + hash(i) * .12;
  }

  const forwardAxis = new THREE.Vector3(0, 0, 1);
  const elbowPoint = new THREE.Vector3(), wristPoint = new THREE.Vector3();
  const segmentAxis = new THREE.Vector3(), fistPoint = new THREE.Vector3();
  const straightWrist = new THREE.Vector3(), counterTwist = new THREE.Quaternion(), neutralTwist = new THREE.Quaternion();
  function aimSegment(segment, from, to) {
    segmentAxis.copy(to).sub(from);
    segment.position.copy(from);
    segment.scale.z = segmentAxis.length();
    segment.quaternion.setFromUnitVectors(forwardAxis, segmentAxis.normalize());
  }
  function posePunch(t, progress, formation) {
    const ready = progress > .05;
    barrierArm.visible = !ready;
    punchArm.visible = ready && formation > .001;
    punchWake.visible = ready && progress > .50 && progress < .98;
    if (!ready) return;

    const wind = smooth(clamp(progress / .32));
    const strike = smooth(clamp((progress - .32) / .43));
    const settle = smooth(clamp((progress - .75) / .25));
    body.rotation.y += .49 * wind - .75 * strike + .08 * settle;
    body.rotation.x += -.10 * wind + .21 * strike;
    body.position.z += -1.5 * wind + 4.1 * strike;
    skull.rotation.y -= body.rotation.y * .76;
    skull.rotation.x -= .12 * strike;

    elbowPoint.set(mix(mix(2.73, 5.4, wind), 2.8, strike), mix(mix(-9.05, -7, wind), -.3, strike),
      mix(mix(1.66, -3.6, wind), 9.6, strike));
    wristPoint.set(3.93, -3.65, 7.66);
    // Counter the torso turn so the wrist travels on +Z in avatar space throughout the drive.
    straightWrist.set(11.4, 25.45, mix(1.3, 22.6, strike) - 1.8 * settle);
    punchArm.worldToLocal(g.localToWorld(straightWrist));
    wristPoint.lerp(straightWrist, wind);
    aimSegment(upperArm, upperArm.position, elbowPoint);
    aimSegment(forearm, elbowPoint, wristPoint);
    punchFist.rotation.set(mix(-.43, 0, wind), mix(.35, 0, wind), mix(-.35, .16, strike), 'YXZ');
    counterTwist.copy(body.quaternion).invert().slerp(neutralTwist, 1 - wind);
    punchFist.quaternion.premultiply(counterTwist);
    fistPoint.set(0, 0, 3.5).applyQuaternion(punchFist.quaternion);
    punchFist.position.copy(wristPoint).add(fistPoint);
    punchFist.scale.setScalar(1 + .32 * strike - .10 * settle);
    punchSkin.uniforms.time.value = t;
    punchSkin.uniforms.manifestation.value = formation;
    punchGold.opacity = formation * (.60 + .4 * wind);
    const charge = formation * wind * (1 - strike);
    knuckleLight.material.opacity = .51 * charge + .44 * formation * Math.sin(Math.PI * strike);
    charging.rotation.z = -t * (2 + 2 * wind);
    charging.scale.setScalar(1.45 - .45 * wind);
    chargeMat.opacity = .84 * charge;
    if (!punchWake.visible) return;

    punchWake.position.copy(g.worldToLocal(punchFist.getWorldPosition(fistPoint)));
    punchWake.position.z -= 2.45;
    punchRings.forEach((ring, i) => {
      const age = clamp((progress - .50 - i * .036) / .36);
      const radius = 3.7 + 21 * (1 - (1 - age) ** 1.55);
      ring.visible = age > 0 && age < 1;
      ring.scale.set(radius, radius * .94, .66 * radius);
      ring.position.z = 1.7 - 10 * age;
      ring.material.opacity = formation * Math.sin(Math.PI * age) * (1 - .17 * i);
    });
    const age = clamp((progress - .50) / .45);
    radial.scale.setScalar(5 + 36 * age);
    radial.rotation.z = .18 * age;
    streakMat.opacity = formation * .92 * Math.sin(Math.PI * age);
  }

  const scarfMap = ribbonTexture(S);
  const scarf = [-1, 1, -1].map((s, i) => {
    const tail = cloth(THREE, 52, 8, (u, v, t) => {
      const x = s * (2.3 + (i === 1 ? 11 : 24) * u);
      const y = 26.2 + .64 * i + u * (i === 2 ? 5.5 : -9.3)
        + Math.sin(u * 8.9 - t * 2.2 + i) * 2.3 * u;
      const z = -2.7 - u * (i === 1 ? 12 : 7.4) + Math.sin(u * 7 - t * 1.52) * u * 2.4;
      const width = .01 + Math.sin(Math.PI * u) ** .66 * (i === 2 ? 1.3 : 3.4);
      return [x, y + (v - .5) * width * 2, z + (v - .5) * width * .54];
    });
    const mesh = fx(THREE, body, tail.shape, light(THREE, i === 2 ? GOLD : CYAN, i === 2 ? .38 : .49,
      { side: THREE.DoubleSide, map: scarfMap }));
    mesh.frustumCulled = false;
    return tail;
  });

  const { globe: earth, weather } = earthModel(S, cradle);
  earth.name = 'Earth · radius 2.2';
  const seal = pivot(THREE, g, [0, .8, 0]);
  seal.rotation.x = -Math.PI / 2;
  const setSeal = astralMandala(THREE, seal, 18);
  const aura = pivot(THREE, g, [0, 22.3, -6.8]);
  const setAura = astralMandala(THREE, aura, 20.4);
  const vortex = Array.from({ length: 5 }, (_, i) => {
    const anchor = pivot(THREE, seal);
    const a = i * TAU / 5;
    const points = Array.from({ length: 31 }, (_, j) => {
      const u = j / 30, r = 6 + 10.8 * u, angle = a + 2.9 * u;
      return [r * Math.cos(angle), r * Math.sin(angle), 2.4 * Math.sin(u * Math.PI)];
    });
    return { anchor, ribbon: vein(anchor, points, .32, light(THREE, i % 2 ? GOLD : CYAN)) };
  });

  const moteCount = 210;
  const motesGeo = new THREE.BufferGeometry();
  const motePos = new THREE.BufferAttribute(new Float32Array(moteCount * 3), 3);
  motePos.setUsage(THREE.DynamicDrawUsage);
  motesGeo.setAttribute('position', motePos);
  motesGeo.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: moteCount },
    (_, i) => new THREE.Color(i % 3 ? CYAN : GOLD).toArray()).flat(), 3));
  const motes = markFx(new THREE.Points(motesGeo, new THREE.PointsMaterial({ map: glowTex(S),
    size: .51, vertexColors: true, transparent: true, depthWrite: false, fog: false,
    blending: THREE.AdditiveBlending, toneMapped: false })));
  motes.frustumCulled = false;
  g.add(motes);

  const arcs = Array.from({ length: 16 }, (_, i) => {
    const geo = new THREE.BufferGeometry();
    const points = new THREE.BufferAttribute(new Float32Array(14 * 3), 3);
    points.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('position', points);
    const arc = markFx(new THREE.Line(geo, new THREE.LineBasicMaterial({
      color: i % 2 ? CYAN : 0xffdc92, transparent: true, depthWrite: false,
      blending: THREE.AdditiveBlending, fog: false, toneMapped: false,
    })));
    arc.frustumCulled = false;
    g.add(arc);
    return { arc, points };
  });

  const impact = pivot(THREE, g);
  impact.name = 'Planet-killer barrier impact';
  const travel = new THREE.Vector3(1, .285, .43).normalize();
  impact.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), travel);
  const shield = pivot(THREE, impact);
  const beam = pivot(THREE, impact, [0, 0, .22]);
  const shockShell = light(THREE, 0xf83461, .5, { side: THREE.DoubleSide });
  const innerBeam = light(THREE, 0xff7d89, .82, { side: THREE.DoubleSide });
  const beamCore = light(THREE, 0xffeada, .94, { side: THREE.DoubleSide });
  const beamLength = 77;
  [
    [2.41, 1.53, shockShell],
    [1.29, .81, innerBeam],
    [.65, .43, beamCore],
  ].forEach(([top, bottom, mat]) => {
    const tube = new THREE.CylinderGeometry(top, bottom, beamLength, 40, 1, true)
      .rotateX(Math.PI / 2).translate(0, 0, beamLength / 2);
    fx(THREE, beam, tube, mat);
  });
  const tendrils = [light(THREE, PINK), light(THREE, VIOLET), light(THREE, 0xff765d)];
  for (let i = 0; i < 10; i++) {
    const path = Array.from({ length: 15 }, (_, j) => {
      const f = j / 14, a = i * 2.399963 + f * (5 + i * .21);
      const r = 1.67 + f * .84 + .39 * hash(i * 19 + j);
      return [Math.cos(a) * r, Math.sin(a) * r, f * beamLength];
    });
    vein(beam, path, .09 + .13 * hash(i + 8), tendrils[i % 3]);
  }
  const disk = halo(S, shield, 0x5fdcff, [0, 0, -.05], 11.1, .49);
  const flash = halo(S, shield, 0xff4d87, [0, 0, .16], 9.7, .82);
  const impactCenter = halo(S, shield, 0xffe5c4, [0, 0, .22], 5.1, .92);
  const barrierFace = fx(THREE, shield, new THREE.CircleGeometry(5.17, 6),
    light(THREE, 0x2e9ee9, .125, { side: THREE.DoubleSide }));
  const glyphs = pivot(THREE, shield);
  const rim = fx(THREE, glyphs, new THREE.TorusGeometry(5.22, .087, 8, 6), light(THREE, CYAN));
  const innerRim = fx(THREE, glyphs, new THREE.TorusGeometry(4.87, .044, 6, 6), light(THREE, GOLD), [0, 0, .13]);
  const ribs = light(THREE, 0x9cfaff, .79, { side: THREE.DoubleSide });
  const innerGlyphs = pivot(THREE, shield, [0, 0, -.16]);
  fx(THREE, innerGlyphs, new THREE.TorusGeometry(4.13, .038, 6, 6), ribs);
  for (let i = 0; i < 6; i++) {
    const a = i * TAU / 6, b = a + TAU / 12;
    const glyph = fx(THREE, innerGlyphs, new THREE.TorusGeometry(.46, .045, 6, 6), ribs,
      [Math.cos(b) * 3.77, Math.sin(b) * 3.77, .11]);
    glyph.rotation.z = b;
    vein(innerGlyphs, [[3.19 * Math.cos(b), 3.19 * Math.sin(b), .1],
      [3.75 * Math.cos(a), 3.75 * Math.sin(a), .1], [4.14 * Math.cos(a), 4.14 * Math.sin(a), .1]], .046, ribs);
    for (let j = 0; j < 5; j++) {
      const angle = a + (.2 + j * .14) * TAU / 6;
      const tick = fx(THREE, glyphs, new THREE.PlaneGeometry(.075, j === 2 ? .26 : .14), ribs,
        [Math.cos(angle) * 4.91, Math.sin(angle) * 4.91, -.065]);
      tick.rotation.z = angle - Math.PI / 2;
    }
  }
  const burst = pivot(THREE, shield, [0, 0, .3]);
  const sparkMats = [light(THREE, 0xff4d72), light(THREE, 0xffe3ad), light(THREE, VIOLET), light(THREE, CYAN)];
  const rays = Array.from({ length: 38 }, (_, i) => {
    const a = i * 2.399963, len = 1.1 + hash(i + 63) * 6.4;
    const r = .16 + hash(i + 17) * 1.24, y = .27 * (hash(i + 232) - .5);
    const ray = strand(THREE, burst, [[r, 0, 0], [r + len * .32, y, .32],
      [r + len * .67, y * 1.3, .63], [r + len, y * 1.5, .92]],
    [.008, .045 + .076 * hash(i + 10), .033, .001], sparkMats[i % 4]);
    return { ray, a, phase: hash(i + 401) };
  });
  const ripples = [0, 1, 2].map(() => fx(THREE, shield, new THREE.TorusGeometry(1, .014, 6, 6), light(THREE, 0xa5f7ff)));

  const zAxis = new THREE.Vector3(0, 0, 1);
  const palmPosition = new THREE.Vector3(), normalEnd = new THREE.Vector3();
  const palmOrientation = new THREE.Quaternion();

  function set(t, { beamHit = 1, rise = 1, headTurn = 0, beamFrom = null, punch = 0 } = {}) {
    g.visible = true;
    const hit = clamp(beamHit);
    const r = smooth(clamp(rise));
    const pulse = .85 + .11 * Math.sin(t * 18) + .04 * Math.sin(t * 39);
    // Pháp Tướng trỗi dậy uy nghi từ hư không (y: -16 → 0, lùi nhẹ về sau tránh đè Trái Đất), xoay mở vai & ngẩng đầu
    body.position.y = mix(-16.0, 0, r) + .34 * Math.sin(t * 1.15);
    body.position.z = mix(-5.5, 0, r);
    body.rotation.y = mix(-0.42, 0.05 * Math.sin(t * 0.7), r);
    body.rotation.x = mix(0.18, -0.02 + 0.03 * Math.sin(t * 0.9), r);
    skull.rotation.set(mix(0.45, -.07, r) + .025 * Math.sin(t * .91), .085 + headTurn + .035 * Math.sin(t * .71), -.032);
    const formation = smooth(clamp((rise - .09) / .56));
    const ignition = smooth(clamp((rise - .31) / .46));
    const full = smooth(clamp((rise - .43) / .55));
    body.visible = formation > .001;
    [form, armor, face, dark].forEach(mat => {
      mat.uniforms.time.value = t;
      mat.uniforms.manifestation.value = formation;
    });
    posePunch(t, clamp(punch), formation);
    const shieldPower = hit * (.32 + .68 * formation);
    gold.opacity = ignition * (.72 + .15 * pulse);
    cyan.opacity = formation * .74;
    cuff.opacity = gem.opacity = ignition;
    cuff.depthWrite = gem.depthWrite = ignition > .92;
    gem.emissiveIntensity = full * 1.35;
    eyeCore.opacity = full * pulse;
    eyeStreak.opacity = full * pulse * .92;
    eyeFlares.forEach(flare => {
      flare.material.opacity = full * pulse * .82;
      flare.scale.set(4.7 + pulse * 1.5, 1.6 + pulse * .6, 1);
    });
    scarf.forEach(tail => tail.set(t));
    cradle.visible = full > .02;
    cradle.scale.setScalar(.78 + .22 * full);
    earth.rotation.set(.93, t * .18 + .12, -.51, 'YXZ');
    weather.rotation.y = t * .049 + .084;

    const sealPower = .58 + .28 * pulse + .13 * (1 - r);
    seal.scale.setScalar(.85 + .15 * r);
    seal.position.y = mix(-3.2, .8, r);
    aura.scale.setScalar(.59 + .41 * r);
    aura.rotation.y = -.15 + .1 * Math.sin(.51 * t);
    setSeal(t * 2, sealPower);
    setAura(t, sealPower * (.34 + .65 * formation));
    vortex.forEach(({ anchor, ribbon }, i) => {
      anchor.rotation.z = -.83 * t + i * .13;
      anchor.position.z = .35 + .6 * (1 + Math.sin(t * 1.6 + i));
      ribbon.material.opacity = sealPower * (.37 + .23 * (1 - r));
    });
    for (let i = 0; i < moteCount; i++) {
      const age = fract(t * (.17 + .16 * hash(i + 188)) + hash(i + 315));
      const a = i * 2.399963 + t * .53 + age * 2;
      const radius = (5.5 + 14 * hash(i + 90)) * (1 - .42 * age);
      motePos.setXYZ(i, radius * Math.cos(a), seal.position.y + age * (4 + 27 * hash(i + 92)), radius * Math.sin(a));
    }
    motePos.needsUpdate = true;
    motes.material.opacity = sealPower * .85;
    arcs.forEach(({ arc, points }, i) => {
      const tick = Math.floor(t * (11 + i % 3));
      const spark = hash(i + tick * 37);
      arc.visible = spark > .51;
      if (!arc.visible) return;
      const a = i * 2.399963 + t * .32;
      const high = i % 3 === 0;
      for (let j = 0; j < points.count; j++) {
        const u = j / (points.count - 1);
        const n = hash(i * 83 + j * 31 + tick * 13) - .5;
        const theta = a + u * (.29 + spark * .49);
        const radius = (high ? 16.9 + r * 3.4 : 14.7) + n * 1.7;
        points.setXYZ(j, Math.cos(theta) * radius,
          high ? aura.position.y + radius * Math.sin(theta) : seal.position.y + .5 + 2 * u + n,
          high ? -6.7 + n * 2 : Math.sin(theta) * radius);
      }
      points.needsUpdate = true;
      arc.material.opacity = (high ? ignition : sealPower) * (.31 + .62 * spark);
    });

    impact.visible = hit > 0 && barrierArm.visible;
    beam.visible = !beamFrom;
    impact.position.copy(g.worldToLocal(barrierPalm.getWorldPosition(palmPosition)));
    normalEnd.copy(zAxis);
    barrierPalm.localToWorld(normalEnd);
    g.worldToLocal(normalEnd).sub(impact.position).normalize();
    palmOrientation.setFromUnitVectors(zAxis, normalEnd);
    const direction = beamFrom ? g.worldToLocal(beamFrom.clone()).sub(impact.position).normalize() : travel;
    impact.quaternion.setFromUnitVectors(zAxis, direction);
    shield.quaternion.copy(impact.quaternion).invert().multiply(palmOrientation);
    beam.rotation.z = t * 1.5;
    beam.scale.set(.86 + .19 * pulse, .88 + .15 * pulse, 1);
    shockShell.opacity = hit * pulse * .51;
    innerBeam.opacity = hit * pulse * .79;
    beamCore.opacity = hit * .95;
    tendrils.forEach((mat, i) => { mat.opacity = hit * (.58 + .32 * Math.sin(t * 11 + i)); });
    disk.material.opacity = shieldPower * (.31 + .17 * pulse);
    flash.material.opacity = hit * pulse * .54;
    impactCenter.material.opacity = hit * pulse * .79;
    impactCenter.scale.set(4.4 + .82 * pulse, 4.4 + .82 * pulse, 1);
    barrierFace.material.opacity = shieldPower * .13;
    rim.material.opacity = shieldPower * (.72 + .27 * pulse);
    innerRim.material.opacity = shieldPower * .81;
    ribs.opacity = shieldPower * .77;
    glyphs.rotation.z = t * .61;
    barrierFace.rotation.z = glyphs.rotation.z;
    innerGlyphs.rotation.z = -t * .42;
    sparkMats.forEach(mat => { mat.opacity = hit * pulse; });
    rays.forEach(({ ray, a, phase }) => {
      const life = fract(t * 4 + phase);
      ray.rotation.z = a + .047 * Math.sin(t * 19 + phase * TAU);
      ray.scale.set(.24 + life * .95, 1 - life * .73, .66 + life * .7);
      ray.position.z = life * .49;
      ray.visible = life < .85;
    });
    ripples.forEach((ring, i) => {
      const age = fract(t * 2.1 + i / ripples.length);
      ring.scale.setScalar(.6 + 4.5 * age);
      ring.position.z = age * .36;
      ring.material.opacity = hit * (1 - age) * .86;
    });
  }
  set(0);
  g.visible = false;
  return { g, earth, barrierPalm, punchFist, set };
}
