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
  const head = pivot(THREE, root, [0, 1.925, 0.018]);
  const cape = pivot(THREE, root, [0, 1.78, -0.187]);
  const obsidian = S.toon(0x252438), alloy = S.toon(0x404158), bevel = S.toon(0x62627b);
  const joint = S.toon(0x13131e), bronze = S.toon(0x9c7957), gold = S.toon(0xcdab76);
  const armor = (parent, outline, center, material, depth = 0.045) =>
    solid(S, parent, plate(THREE, outline, center, 0.23, depth), material, 0.006);
  const body = (parent, at, size, mat = obsidian) => solid(S, parent, ellipsoid(THREE, size), mat, 0.008, at);
  const blade = (parent, path, widths, mat, flatten = 0.8) =>
    solid(S, parent, sweep(THREE, path, widths, flatten), mat, 0.005);

  body(root, [0, 1.59, -0.003], [0.355, 0.302, 0.206], joint);
  body(root, [0, 1.245, -0.014], [0.205, 0.253, 0.143], obsidian);
  body(root, [0, 1.055, -0.018], [0.264, 0.168, 0.167], joint);
  body(root, [0, 1.875, 0.001], [0.094, 0.12, 0.103], bronze);

  const energy = pivot(THREE, root);
  const plasma = light(THREE, PINK), hot = light(THREE, 0xffbdea), violet = light(THREE, VIOLET);
  const arc = (parent, points, width = 0.012) => {
    strand(THREE, parent, points, [width * 0.3, width, width * 0.86, 0.0008], plasma);
    strand(THREE, parent, points, [width * 0.12, width * 0.33, width * 0.35, 0.0004], hot);
  };

  for (const s of SIDES) {
    const mirror = points => points.map(([x, y, z]) => [s * x, y, z]);
    const panel = (points, center, mat, depth) => armor(root, mirror(points), mirror([center])[0], mat, depth);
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
    body(root, [s * .19, 1.686, -.145], [.156, .166, .095], alloy);
    blade(root, mirror([[.015, 1.802, -.19], [.147, 1.805, -.22], [.325, 1.724, -.173]]), [.009, .018, .002], bronze);
    const vent = light(THREE, 0x7f4abd, .55);
    for (let i = 0; i < 3; i++) {
      const y = 1.735 - i * .035;
      strand(THREE, root, mirror([[.122, y, -.224], [.176, y - .009, -.246], [.213, y, -.226]]),
        [.003, .007, .002], vent);
    }

    body(root, [s * .365, 1.702, 0], [.186, .158, .19], obsidian);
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
    body(root, [s * .369, 1.712, .222], [.025, .028, .024], gold);
    for (let i = 0; i < 3; i++) {
      const x = .353 + i * .069, z = .074 - i * .089;
      blade(root, mirror([[x, 1.781, z], [x + .038, 1.868, z - .017],
        [x + .046, 1.935 - i * .02, z - .03]]), [.062, .037, .001], i === 1 ? bevel : obsidian);
    }

    body(root, [s * .432, 1.491, .001], [.122, .227, .114], joint).rotation.z = s * .22;
    body(root, [s * .48, 1.465, .075], [.106, .149, .079], alloy).rotation.z = s * .22;
    body(root, [s * .524, 1.33, .012], [.111, .096, .112], bronze);
    body(root, [s * .523, 1.182, .03], [.1, .19, .099], obsidian);
    panel([[.451, 1.292, .103], [.515, 1.367, .107], [.618, 1.431, .059], [.595, 1.225, .12],
      [.574, 1.073, .104], [.456, 1.091, .121]], [.534, 1.229, .171], bronze);
    panel([[.472, 1.282, .13], [.523, 1.329, .144], [.602, 1.392, .1], [.572, 1.225, .144],
      [.551, 1.111, .134], [.478, 1.116, .148]], [.533, 1.235, .191], alloy);
    for (let i = 0; i < 2; i++) {
      const y = 1.19 + i * .13;
      blade(root, mirror([[.57, y - .05, .041], [.627, y + .04, .01], [.645, y + .129, -.027]]),
        [.046, .029, .001], i ? gold : bevel);
    }
    solid(S, root, new RoundedBoxGeometry(.132, .136, .121, 2, .033), obsidian, .006, [s * .524, 1.041, .039]);
    for (let i = 0; i < 4; i++) {
      const x = .476 + i * .031, y = 1.015 - .025 * Math.sin(i * .8), z = .069 - i * .016;
      blade(root, mirror([[x, y, z], [x + .012, y - .07, z + .018], [x - .004, y - .102, z + .056]]),
        [.022, .018, .013], joint);
      body(root, [s * (x + .008), y - .046, z + .022], [.021, .028, .023], alloy);
      blade(root, mirror([[x - .002, y - .09, z + .054], [x - .012, y - .118, z + .074],
        [x - .029, y - .131, z + .087]]), [.014, .011, .001], gold);
    }
    blade(root, mirror([[.475, 1.058, .062], [.434, 1.015, .094], [.436, .96, .132]]), [.036, .023, .002], bronze);

    body(root, [s * .175, .798, -.011], [.143, .261, .143], joint).rotation.z = s * .19;
    body(root, [s * .201, .788, .031], [.115, .229, .139], alloy).rotation.z = s * .19;
    panel([[.111, 1.083, .138], [.216, 1.122, .104], [.312, 1.024, .087], [.324, .83, .064],
      [.215, .89, .147]], [.222, 1.01, .185], bronze);
    panel([[.137, 1.076, .153], [.216, 1.094, .13], [.286, 1.004, .123], [.298, .884, .106],
      [.221, .92, .163]], [.219, 1.007, .197], obsidian);
    body(root, [s * .233, .551, -.031], [.107, .12, .105], joint);
    panel([[.127, .575, .084], [.212, .66, .095], [.307, .59, .108], [.321, .468, .102],
      [.23, .411, .133], [.157, .479, .108]], [.232, .54, .194], bronze);
    panel([[.157, .574, .113], [.215, .63, .132], [.282, .571, .138], [.291, .498, .135],
      [.226, .453, .153]], [.225, .543, .206], alloy);
    body(root, [s * .23, .289, -.009], [.117, .228, .113], obsidian);
    panel([[.137, .447, .095], [.224, .416, .148], [.328, .466, .087], [.307, .235, .097],
      [.267, .113, .141], [.178, .118, .132]], [.231, .329, .182], alloy);
    body(root, [s * .229, .147, -.023], [.092, .113, .104], joint);
    solid(S, root, new RoundedBoxGeometry(.226, .132, .31, 3, .055), obsidian, 0,
      [s * .233, .066, .057]).rotation.y = s * .11;
    for (let i = 0; i < 3; i++) {
      const x = .158 + i * .067, z = .211 - (i - 1) ** 2 * .015;
      body(root, [s * x, .052, z - .028], [.039, .05, .073], alloy);
      blade(root, mirror([[x, .061, z], [x + .011, .044, z + .065], [x + .016, .012, z + .102]]),
        [.035, .022, .001], gold);
    }

    arc(energy, mirror([[.019, 1.624, .286], [.131, 1.628, .287], [.19, 1.681, .283], [.259, 1.638, .233],
      [.348, 1.722, .23], [.444, 1.722, .25], [.544, 1.825, .167]]));
    arc(energy, mirror([[.14, 1.633, .288], [.114, 1.505, .227], [.176, 1.449, .216], [.102, 1.33, .222],
      [.146, 1.275, .191], [.084, 1.182, .187]]), .009);
    arc(energy, mirror([[.519, 1.082, .118], [.488, 1.169, .179], [.548, 1.23, .202],
      [.547, 1.337, .161], [.49, 1.402, .168], [.469, 1.493, .176]]));
    arc(energy, mirror([[.242, .118, .16], [.278, .267, .182], [.216, .362, .185], [.25, .521, .223],
      [.222, .591, .193], [.256, .746, .18], [.192, .841, .188], [.223, 1.011, .213]]));
    arc(energy, mirror([[.075, 1.25, -.18], [.154, 1.392, -.204], [.115, 1.501, -.22],
      [.216, 1.583, -.225], [.265, 1.749, -.207]]), .009);
  }

  armor(root, [[-.114, 1.186, .148], [0, 1.125, .197], [.114, 1.186, .148],
    [.078, 1.084, .164], [0, 1.036, .17], [-.078, 1.084, .164]], [0, 1.112, .224], gold);
  armor(root, [[-.071, 1.102, .155], [0, 1.063, .188], [.071, 1.102, .155],
    [.102, .951, .102], [0, .875, .12], [-.102, .951, .102]], [0, 1.007, .209], alloy);
  for (let i = 0; i < 4; i++) {
    body(root, [0, 1.73 - i * .13, -.164], [.061, .073, .075], i % 2 ? obsidian : bevel);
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
  halo(S, head, 0xff236c, [0, .04, .196], .225, .46);
  armor(head, [[-.041, .108, .145], [0, .247, .099], [.041, .108, .145], [0, .069, .163]],
    [0, .145, .18], obsidian);
  fx(THREE, head, new THREE.OctahedronGeometry(1).scale(.016, .034, .014),
    light(THREE, 0xff7dd6), [0, .13, .176]);
  halo(S, head, 0xff2caf, [0, .13, .19], .118, .45);

  armor(root, [[-.086, 1.636, .226], [-.047, 1.714, .215], [0, 1.744, .172], [.047, 1.714, .215],
    [.086, 1.636, .226], [0, 1.513, .181]], [0, 1.622, .299], bronze);
  fx(THREE, root, new THREE.OctahedronGeometry(1).scale(.058, .097, .039), light(THREE, 0xc447ff),
    [0, 1.633, .29]);
  fx(THREE, root, new THREE.OctahedronGeometry(1).scale(.036, .062, .032), light(THREE, 0xfacbff),
    [0, 1.639, .321]);
  const core = halo(S, root, 0xd44dff, [0, 1.634, .35], .46, .76);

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

  function setForm(form2 = 0, t = 0) {
    const p = smooth(clamp(form2));
    const flicker = .87 + .09 * Math.sin(t * 21) + .04 * Math.sin(t * 47 + .8);
    energy.visible = p > 0;
    plasma.opacity = p * flicker;
    hot.opacity = p * (.79 + .21 * flicker);
    violet.opacity = p * (.6 + .35 * flicker);
    formHalo.material.opacity = .47 * p * flicker;
    flares.scale.set(1 + .1 * p * Math.sin(t * 8), .97 + .04 * flicker, 1 + .14 * p * flicker);
    core.material.opacity = .62 + .13 * Math.cos(t * 4.5) + p * .25;
    visor.color.setHex(0xff206b).lerp(hot.color, p * .35);
    textile.set(t, p);
  }
  setForm();
  return { root, head, cape, setForm };
}

const HAIR_LOCKS = [
  [[-.74, .08, .05], [-.98, .45, .03], [-1.21, .71, -.05], .29],
  [[.77, .08, .03], [1.02, .43, .03], [1.23, .82, -.07], .3],
  [[-.55, .27, -.15], [-.73, .77, -.16], [-.93, 1.28, -.1], .38],
  [[.48, .27, -.16], [.77, .77, -.19], [1.01, 1.42, -.11], .37],
  [[-.30, .3, -.36], [-.34, .93, -.46], [-.61, 1.69, -.31], .36],
  [[.24, .30, -.30], [.55, .93, -.46], [.78, 1.79, -.43], .35],
  [[-.06, .32, -.28], [.11, 1.06, -.39], [.35, 2.05, -.45], .41],
  [[-.36, .23, .13], [-.52, .78, .17], [-.68, 1.33, .04], .32],
  [[.25, .25, .17], [.54, .83, .18], [.59, 1.48, .04], .34],
  [[-.06, .21, .29], [.03, .75, .34], [-.12, 1.62, .11], .36],
  [[-.12, .46, .34], [-.45, .31, .64], [-.64, -.22, .69], .25],
  [[.14, .49, .30], [.42, .28, .63], [.64, -.17, .67], .27],
  [[.31, .41, .34], [.61, .27, .47], [.82, -.07, .38], .23],
];

function ascendedHair(THREE, parent) {
  const shell = light(THREE, 0xc4f6ff, .99, { blending: THREE.NormalBlending, depthWrite: true });
  const rim = light(THREE, CYAN, .94);
  const gleam = light(THREE, 0xf8ffff, .97);
  fx(THREE, parent, ellipsoid(THREE, [.86, .36, .73]), shell, [0, .19, -.063]);
  HAIR_LOCKS.forEach(([base, bend, tip, width], i) => {
    fx(THREE, parent, sweep(THREE, [base, bend, tip], [width, width * 1.03, width * .64, .003], .52, 16, 7), shell);
    const offset = i % 2 ? .065 : -.065;
    const seam = [[base[0] + offset, base[1] + .05, base[2] + width * .59],
      [bend[0] + offset, bend[1], bend[2] + width * .64], tip];
    strand(THREE, parent, seam, [.008, width * .22, width * .13, .001], i % 3 ? rim : gleam);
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
        const opacity = smooth(clamp((wisps + band - .5) * 3.25));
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
      opacity: { value: alpha }, stars: { value: stars }, time: { value: 0 },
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
        gl_FragColor = vec4(color, min(1.0, opacity + edge * 0.34 + stars * star * 0.3));
        #include <colorspace_fragment>
      }`,
  });
}

function earthModel(S, parent) {
  const { THREE } = S;
  const { ground, clouds } = earthTextures(S);
  const globe = new THREE.Mesh(new THREE.SphereGeometry(2.2, 64, 40),
    new THREE.MeshStandardMaterial({ map: ground, emissive: 0x091a3c, emissiveIntensity: .36, roughness: .75 }));
  globe.userData.noCollide = true;
  parent.add(globe);
  const weather = fx(THREE, globe, new THREE.SphereGeometry(2.226, 64, 40),
    new THREE.MeshBasicMaterial({ map: clouds, opacity: .9, transparent: true, depthWrite: false, fog: false }));
  const atmosphere = astralMaterial(THREE, 0x0b215b, .011, 0x439fff, 0);
  atmosphere.blending = THREE.AdditiveBlending;
  fx(THREE, globe, new THREE.SphereGeometry(2.29, 64, 40), atmosphere);
  halo(S, parent, 0x328bff, [0, 0, -.5], 6.9, .52);
  return { globe, weather };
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
  const white = light(THREE, ICE, .93);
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
    fx(THREE, skull, plate(THREE, eye, [s * 1.24, .33, 3.67], .19, .105), white);
    halo(S, skull, CYAN, [s * 1.3, .41, 3.52], 2.53, .72);
    sculpt(skull, reflect([[.42, .76, 3.35], [1.47, 1.18, 3.24], [2.66, 1.92, 2.36]]),
      [.14, .23, .175, .012], dark);
    vein(skull, reflect([[.14, 2.85, 2.97], [.62, 2.1, 3.43], [.42, 1.53, 3.57],
      [.93, 1.06, 3.42]]), .052);
    vein(skull, reflect([[2.55, .05, 2.78], [2.27, -.98, 2.91], [2.57, -1.65, 2.33],
      [1.79, -2.74, 2.36], [1.07, -3.6, 2.24]]), .074);
    vein(body, reflect([[2.74, 29.02, 1.36], [2.27, 27.83, 2.42], [1.59, 26.36, 2.68], [1.1, 25.54, 3.19]]), .075);
  }
  const hair = pivot(THREE, skull, [0, 3, -.41]);
  hair.scale.set(4.23, 4.28, 3.85);
  ascendedHair(THREE, hair);

  // The Titan's right palm supports Earth from screen left. The other palm faces the beam.
  const arms = [
    { side: -1, elbow: [-11.2, 12.8, 2.8], wrist: [-5.8, 15.65, 9.55],
      palm: [-3.12, 16.78, 11.12], angle: -.97, yaw: -.23 },
    { side: 1, elbow: [11.4, 13.12, 1.86], wrist: [12.57, 16.27, 8.29],
      palm: [13.15, 18.65, 9.34], angle: -.19, yaw: .5 },
  ];
  for (const { side: s, elbow, wrist, palm, angle, yaw } of arms) {
    const shoulder = [s * 9.17, 24.25, -.06];
    const biceps = [s * 10.7, 19.22, 1.28];
    sculpt(body, [shoulder, biceps, elbow], [2.45, 3.49, 3.2, 2.28], form);
    mass(body, elbow, [2.55, 2.45, 2.4], armor);
    const forearm = [mix(elbow[0], wrist[0], .52), mix(elbow[1], wrist[1], .43) - .43,
      mix(elbow[2], wrist[2], .51) + .36];
    sculpt(body, [elbow, forearm, wrist], [2.3, 3.18, 2.76, 1.59], form);
    mass(body, wrist, [1.69, 1.42, 1.72], armor);
    sculpt(body, [wrist, palm], [1.47, 1.81, 1.83], face);
    const armorLine = [[shoulder[0], shoulder[1] - .91, shoulder[2] + 3.96],
      [biceps[0] - s * .5, biceps[1] + .85, biceps[2] + 3.16],
      [elbow[0] - s * .72, elbow[1] + 1.24, elbow[2] + 2.08],
      [forearm[0] - s * .31, forearm[1] + 1.03, forearm[2] + 2.72],
      [wrist[0], wrist[1] + .37, wrist[2] + 1.63]];
    vein(body, armorLine, .135);
    vein(body, armorLine.map(([x, y, z], i) => [x + s * (.47 + Math.sin(i) * .25), y - .59, z - .12]), .075, cyan);
    vein(body, [[forearm[0] - .25, forearm[1] - 1.28, forearm[2] + 2.4],
      [wrist[0] - .63, wrist[1] - .83, wrist[2] + 1.65], [wrist[0] + .7, wrist[1] - .23, wrist[2] + 1.51]], .119);

    const hand = pivot(THREE, body, palm);
    hand.name = s === -1 ? 'Titan right hand · Earth cradle' : 'Titan left hand · barrier';
    hand.rotation.set(s === -1 ? -.39 : .14, yaw, angle);
    mass(hand, [0, .34, 0], [2.18, 2.51, 1.18], face);
    mass(hand, [s * .86, -.25, -.54], [1.13, 1.47, .88], form);
    vein(hand, [[s * 1.1, -1.39, .88], [s * .67, -.25, 1.24], [s * 1.33, .42, 1.14],
      [s * .46, 1.07, 1.34], [-s * .7, 1.54, 1.04]], .118);
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * .99;
      const length = [2.91, 3.55, 3.82, 3.38][i];
      const base = [x, 1.93 - Math.abs(x) * .2, .01];
      const knuckle = [x * 1.24, base[1] + length * .48, -.16 + i * .038];
      const fold = [x * 1.33 + .1, base[1] + length * .79, .28];
      const tip = [x * 1.34 + .15, base[1] + length * .91, 1.06 + (3 - i) * .11];
      const width = .5 - .022 * Math.abs(i - 1.5);
      mass(hand, base, [width * 1.05, width * 1.14, width], armor);
      sculpt(hand, [base, knuckle, fold, tip], [width, width * .98, width * .79, width * .67, .08], face, .9);
      vein(hand, [base, knuckle, fold, tip].map(([px, py, pz]) => [px - .12, py, pz + .41]), .071);
      vein(hand, [[knuckle[0] - .31, knuckle[1], knuckle[2] + .34],
        [knuckle[0], knuckle[1] + .12, knuckle[2] + .48], [knuckle[0] + .32, knuckle[1] - .01, knuckle[2] + .36]], .051);
    }
    const thumb = [[s * 1.36, -.51, .12], [s * 2.24, .28, .41],
      [s * 2.89, 1.32, .76], [s * 2.75, 2.14, 1.16]];
    sculpt(hand, thumb, [.69, .8, .62, .52, .075], face, .9);
    vein(hand, thumb.map(([x, y, z]) => [x, y, z + .46]), .094);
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

  const cradle = pivot(THREE, g, [2.25, 22.6, 11.65]);
  const { globe: earth, weather } = earthModel(S, cradle);
  earth.name = 'Earth · radius 2.2';
  const impact = pivot(THREE, g, [13.02, 24.75, 11.42]);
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
  const barrierFace = fx(THREE, shield, new THREE.CircleGeometry(5.17, 72),
    light(THREE, 0x2e9ee9, .125, { side: THREE.DoubleSide }));
  const rim = fx(THREE, shield, new THREE.TorusGeometry(5.12, .088, 10, 96), light(THREE, CYAN));
  const innerRim = fx(THREE, shield, new THREE.TorusGeometry(4.78, .034, 8, 96), light(THREE, GOLD, .83));
  const glyphs = pivot(THREE, shield);
  const runes = light(THREE, 0x9cfaff, .79);
  for (let i = 0; i < 48; i++) {
    const a = i / 48 * TAU, r = i % 4 ? 5.32 : 5.48;
    const hashMark = fx(THREE, glyphs, new THREE.PlaneGeometry(i % 4 ? .051 : .11, i % 4 ? .14 : .41),
      runes, [r * Math.cos(a), r * Math.sin(a), -.065]);
    hashMark.rotation.z = a - Math.PI / 2;
    hashMark.material.side = THREE.DoubleSide;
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
  const ripples = [0, 1, 2].map(() => fx(THREE, shield, new THREE.TorusGeometry(1, .014, 6, 64), light(THREE, 0xa5f7ff)));

  function set(t, { beamHit = 1 } = {}) {
    g.visible = true;
    const hit = clamp(beamHit);
    const pulse = .85 + .11 * Math.sin(t * 18) + .04 * Math.sin(t * 39);
    body.position.y = .29 * Math.sin(t * .87);
    skull.rotation.set(-.07 + .023 * Math.sin(t * .91), .085 + .032 * Math.sin(t * .71), -.032);
    [form, armor, face, dark].forEach(mat => { mat.uniforms.time.value = t; });
    scarf.forEach(tail => tail.set(t));
    cradle.position.set(2.25 + .23 * Math.sin(t * 1.07), 22.6 + .24 * Math.sin(t * 1.45), 11.65);
    earth.rotation.set(.11, t * .18 + .12, -.18);
    weather.rotation.y = t * .049 + .084;
    impact.visible = hit > 0;
    beam.rotation.z = t * 1.5;
    beam.scale.set(.86 + .19 * pulse, .88 + .15 * pulse, 1);
    shockShell.opacity = hit * pulse * .51;
    innerBeam.opacity = hit * pulse * .79;
    beamCore.opacity = hit * .95;
    tendrils.forEach((mat, i) => { mat.opacity = hit * (.58 + .32 * Math.sin(t * 11 + i)); });
    disk.material.opacity = hit * (.31 + .17 * pulse);
    flash.material.opacity = hit * pulse * .86;
    impactCenter.material.opacity = hit * pulse;
    impactCenter.scale.set(4.4 + .82 * pulse, 4.4 + .82 * pulse, 1);
    barrierFace.material.opacity = hit * .13;
    rim.material.opacity = hit * (.72 + .27 * pulse);
    innerRim.material.opacity = hit * .81;
    runes.opacity = hit * .77;
    glyphs.rotation.z = t * .6;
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
  return { g, earth, set };
}
