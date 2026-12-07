// core/stage3d.js — Three.js 3D Stage, PBR Stylized Materials, Lighting, Sky Dome & CanvasTexture
import * as THREE from 'three';

const MOOD_PRESETS = {
  day: {
    skyTop: '#4a90d9',
    skyMid: '#92c8f5',
    skyBot: '#e8f4fc',
    fogCol: '#cde4f7',
    fogDensity: 0.011,
    sunCol: '#fff6e4',
    sunInt: 2.35,
    sunPos: [16, 26, 18],
    hemiSky: '#b8dcff',
    hemiGround: '#5d6b58',
    hemiInt: 1.05,
    rimCol: '#dbeeff',
    rimInt: 0.65,
    exposure: 1.08,
  },
  sunset: {
    skyTop: '#363b6e',
    skyMid: '#d97a6c',
    skyBot: '#ffd29d',
    fogCol: '#f2b88c',
    fogDensity: 0.013,
    sunCol: '#ffbe7b',
    sunInt: 2.55,
    sunPos: [-22, 11, 14],
    hemiSky: '#ffc49b',
    hemiGround: '#4a3a4d',
    hemiInt: 0.95,
    rimCol: '#ffe1b8',
    rimInt: 0.85,
    exposure: 1.06,
  },
  night: {
    skyTop: '#0b1024',
    skyMid: '#182447',
    skyBot: '#293961',
    fogCol: '#16203d',
    fogDensity: 0.016,
    sunCol: '#9ec4ff',
    sunInt: 1.25,
    sunPos: [14, 22, -16],
    hemiSky: '#445d96',
    hemiGround: '#1a1e2e',
    hemiInt: 0.65,
    rimCol: '#88b4ff',
    rimInt: 0.75,
    exposure: 1.02,
  },
  indoor: {
    skyTop: '#242b38',
    skyMid: '#2d3545',
    skyBot: '#1d222e',
    fogCol: '#242b38',
    fogDensity: 0.008,
    sunCol: '#fff3df',
    sunInt: 1.95,
    sunPos: [8, 12, 10],
    hemiSky: '#eef2ff',
    hemiGround: '#6c5a4c',
    hemiInt: 1.05,
    rimCol: '#ffd8b0',
    rimInt: 0.55,
    exposure: 1.06,
  },
};

/**
 * Tạo chất liệu PBR chuẩn hoạt hình 3D PantheonIF (mềm mịn, bắt sáng khối rõ).
 */
function makeMat(color, {
  roughness = 0.58,
  metalness = 0.04,
  emissive = null,
  emissiveIntensity = 0,
  transparent = false,
  opacity = 1,
  side = THREE.FrontSide,
  map = null,
  flatShading = false,
} = {}) {
  const opts = {
    color: new THREE.Color(color),
    roughness,
    metalness,
    transparent,
    opacity,
    side,
    flatShading,
  };
  if (emissive) {
    opts.emissive = new THREE.Color(emissive);
    opts.emissiveIntensity = emissiveIntensity;
  }
  if (map) opts.map = map;
  return new THREE.MeshStandardMaterial(opts);
}

/**
 * Tạo CanvasTexture 2D sắc nét dán lên bề mặt 3D (khuôn mặt biểu cảm, chữ B áo varsity, biển trường, vạch đường...).
 */
function makeCanvasTex(w, h, drawFn) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx && drawFn) drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return { tex, canvas, ctx };
}

/**
 * Tạo vòm trời gradient 3D + mặt trời/trăng + cụm mây 3D trôi theo thời gian `t`.
 */
function buildSkyDome(mood = 'day') {
  const m = MOOD_PRESETS[mood] || MOOD_PRESETS.day;
  const group = new THREE.Group();
  group.name = 'SkyDome';

  const { tex } = makeCanvasTex(32, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, m.skyTop);
    g.addColorStop(0.48, m.skyMid);
    g.addColorStop(0.76, m.skyBot);
    g.addColorStop(1, m.fogCol);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(140, 28, 18),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false })
  );
  group.add(dome);

  // Mặt trời hoặc mặt trăng
  if (mood !== 'indoor') {
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(mood === 'night' ? 3.2 : 4.8, 20, 16),
      new THREE.MeshBasicMaterial({
        color: mood === 'night' ? '#eef5ff' : (mood === 'sunset' ? '#ffe0a3' : '#fffbe0'),
        fog: false,
      })
    );
    orb.position.set(m.sunPos[0] * 3.4, m.sunPos[1] * 2.2, -78);
    group.add(orb);
  }

  // Mây 3D phồng mềm
  const clouds = new THREE.Group();
  if (mood !== 'indoor') {
    const cloudMat = makeMat(mood === 'sunset' ? '#ffe0cc' : (mood === 'night' ? '#364973' : '#ffffff'), {
      roughness: 0.92,
      emissive: mood === 'sunset' ? '#ffb38a' : '#ffffff',
      emissiveIntensity: mood === 'night' ? 0.04 : 0.14,
    });
    const seeds = [
      [-36, 22, -48, 1.3],
      [-10, 26, -58, 1.6],
      [18, 21, -46, 1.2],
      [42, 25, -56, 1.5],
      [-24, 19, -36, 0.95],
      [28, 24, -38, 1.05],
    ];
    for (const [cx, cy, cz, sc] of seeds) {
      const cGroup = new THREE.Group();
      const puffs = [
        [0, 0, 0, 2.4],
        [-2.0, -0.35, 0.2, 1.75],
        [2.1, -0.3, -0.1, 1.85],
        [0.6, 0.85, 0.2, 1.6],
      ];
      for (const [px, py, pz, r] of puffs) {
        const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), cloudMat);
        mesh.position.set(px, py, pz);
        mesh.scale.set(1.25, 0.72, 0.85);
        cGroup.add(mesh);
      }
      cGroup.position.set(cx, cy, cz);
      cGroup.scale.setScalar(sc);
      cGroup.userData.baseX = cx;
      clouds.add(cGroup);
    }
  }
  group.add(clouds);

  return {
    group,
    update(t = 0) {
      clouds.children.forEach((cObj, i) => {
        const speed = 0.55 + (i % 3) * 0.22;
        cObj.position.x = ((cObj.userData.baseX + t * speed + 60) % 120) - 60;
      });
    },
  };
}

/**
 * Khởi tạo Stage 3D hoàn chỉnh cho Remotion / Headless WebGL:
 * Renderer ACESFilmic + Soft Shadows + 3-point Lighting + SkyDome + Fog.
 */
function createStage3D(canvas, {
  width = 1920,
  height = 1080,
  mood = 'day',
  fov = 42,
  near = 0.1,
  far = 260,
  shadows = true,
  pixelRatio = 1,
} = {}) {
  const m = MOOD_PRESETS[mood] || MOOD_PRESETS.day;
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(width, height, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = m.exposure;
  renderer.shadowMap.enabled = shadows;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(m.fogCol);
  scene.fog = new THREE.FogExp2(m.fogCol, m.fogDensity);

  const camera = new THREE.PerspectiveCamera(fov, width / height, near, far);
  camera.position.set(0, 3.2, 10);
  camera.lookAt(0, 1.4, 0);

  // 1. Hemisphere ambient bounce
  const hemi = new THREE.HemisphereLight(m.hemiSky, m.hemiGround, m.hemiInt);
  scene.add(hemi);

  // 2. Main directional key light with crisp soft shadows
  const keyLight = new THREE.DirectionalLight(m.sunCol, m.sunInt);
  keyLight.position.set(...m.sunPos);
  if (shadows) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 90;
    const d = 24;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.025;
  }
  scene.add(keyLight);

  // 3. Rim light separating characters from background
  const rimLight = new THREE.DirectionalLight(m.rimCol, m.rimInt);
  rimLight.position.set(-m.sunPos[0] * 0.8, m.sunPos[1] * 0.7, -m.sunPos[2]);
  scene.add(rimLight);

  const sky = buildSkyDome(mood);
  scene.add(sky.group);

  return {
    THREE,
    renderer,
    scene,
    camera,
    lights: { hemi, keyLight, rimLight },
    sky,
    render(t = 0) {
      sky.update(t);
      renderer.render(scene, camera);
    },
    dispose() {
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((mt) => {
            if (mt.map) mt.map.dispose();
            mt.dispose();
          });
        }
      });
      renderer.dispose();
    },
  };
}

/**
 * Bật castShadow + receiveShadow nhanh cho cả nhánh Object3D.
 */
function enableShadows(obj, cast = true, receive = true) {
  obj.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = cast;
      child.receiveShadow = receive;
    }
  });
  return obj;
}

export { MOOD_PRESETS, makeMat, makeCanvasTex, buildSkyDome, createStage3D, enableShadows };
