// outline.js — vẽ viền mực bằng hậu kỳ màn hình (thay cho vỏ lộn ngược từng khối)
// Viền chỉ xuất hiện ở:
//   1) chỗ gãy độ sâu (Laplacian của 1/z): mép ngoài nhân vật, tay đưa trước ngực, ngón trước lòng bàn tay
//   2) ranh giới giữa các PHẦN khác nhau (ID): tóc/mặt, tay áo/bàn tay, quần/giày, cổ áo, váy/chân, người này/người kia
// Hai khối CÙNG phần nối liền nhau (vai–thân, đùi–hông, đốt ngón–đốt ngón) không có gãy độ sâu và cùng ID → KHÔNG có vạch,
// nên khi chuyển động các nét không chồng chéo, không cắt ngang nhau.
import * as THREE from 'three';

const PARTS = ['head', 'hair', 'shirt', 'pants', 'skirt', 'legskin', 'hand', 'shoe', 'collar'];

export function makeOutliner(renderer, { rChar = 2.6, rEnv = 1.4, ink = 0x1b1420, ss = 2 } = {}) {
  // ss: siêu lấy mẫu — dựng cảnh, ID và viền ở độ phân giải gấp ss lần rồi thu nhỏ → nét mịn, không răng cưa
  const size = renderer.getDrawingBufferSize(new THREE.Vector2());
  const OW = size.x, OH = size.y, W = OW * ss, H = OH * ss;
  rChar *= ss; rEnv *= ss;
  const rtColor = new THREE.WebGLRenderTarget(W, H, { samples: 2, type: THREE.HalfFloatType });
  const rtOut = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  rtColor.depthTexture = new THREE.DepthTexture(W, H); rtColor.depthTexture.type = THREE.FloatType;
  const rtId = new THREE.WebGLRenderTarget(W, H, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  const idMats = new Map();
  const idMat = (id, cls, side) => {
    const k = id + '_' + cls + '_' + side;
    if (!idMats.has(k)) idMats.set(k, new THREE.MeshBasicMaterial({ color: new THREE.Color(id / 255, cls, 0), side, toneMapped: false, fog: false }));
    return idMats.get(k);
  };
  const personOf = m => { let o = m; while (o) { if (o.userData.person) return o.userData.person; o = o.parent; } return 0; };
  const idOf = m => {
    if (m.userData._id !== undefined) return m.userData._id;
    let id, cls;
    if (m.userData.part) { id = 10 + personOf(m) * 10 + PARTS.indexOf(m.userData.part); cls = 1; }
    else if (m.userData.ground) { id = 1; cls = 0; }
    else { id = 140 + (m.id * 7) % 110; cls = 0.5; }
    m.userData._id = [id, cls]; return m.userData._id;
  };
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: { tColor: { value: rtColor.texture }, tDepth: { value: rtColor.depthTexture }, tId: { value: rtId.texture },
      res: { value: new THREE.Vector2(W, H) }, cnear: { value: 0.1 }, cfar: { value: 200 },
      dbg: { value: 0 }, rChar: { value: rChar }, rEnv: { value: rEnv }, inkCol: { value: new THREE.Color(ink) } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `
      uniform sampler2D tColor, tDepth, tId; uniform vec2 res; uniform float cnear, cfar, rChar, rEnv, dbg; uniform vec3 inkCol;
      varying vec2 vUv;
      float dist(vec2 uv){ float d = texture2D(tDepth, uv).x; return (cnear * cfar) / (cfar - (cfar - cnear) * d); }
      float iz(vec2 uv){ return 1.0 / dist(uv); }
      // trả về (độ mạnh viền, lớp lớn nhất quanh điểm: 1 = nhân vật)
      // Viền chỉ vẽ ở phía mặt SAU: điểm đang xét bị một khối NẰM TRƯỚC che ở gần → viền mọc ra ngoài bóng khối trước,
      // không ăn vào ngón tay / tay áo mảnh, và chỗ hai khối nối liền (cùng ID, độ sâu liên tục) không có vạch.
      vec2 edge(float r){
        vec2 px = r / res; float c = iz(vUv); vec3 ic = texture2D(tId, vUv).rgb;
        float e = 0.0, cls = 0.0;
        for (int i = 0; i < 8; i++) {
          float an = float(i) * 0.785398;
          vec2 o = vec2(cos(an), sin(an)) * px;
          float a = iz(vUv + o), b = iz(vUv - o);
          vec3 ia = texture2D(tId, vUv + o).rgb;
          float nearer = (a - c) / c;                          // > 0: điểm lân cận nằm trước
          float lap = abs(a + b - 2.0 * c) / c;                // gãy độ sâu (mặt phẳng = 0)
          bool idDiff = abs(ia.r - ic.r) > 0.5 / 255.0;
          if (idDiff && nearer > -0.0015) { e = 1.0; cls = max(cls, max(ia.g, ic.g)); }
          if (!idDiff && nearer > 0.003 && lap > 0.004) { e = max(e, smoothstep(0.004, 0.009, lap)); cls = max(cls, ia.g); }
        }
        return vec2(e, cls);
      }
      // 16 hướng × 3 vòng → nét tròn đều, không gợn
      float ink(float r, out float cls){
        float c = iz(vUv); vec3 ic = texture2D(tId, vUv).rgb; float e = 0.0; cls = 0.0;
        for (int k = 1; k <= 3; k++) {
          float rr = r * float(k) / 3.0;
          for (int i = 0; i < 16; i++) {
            float an = float(i) * 0.392699 + float(k) * 0.13;
            vec2 o = vec2(cos(an), sin(an)) * rr / res;
            float a = iz(vUv + o), b = iz(vUv - o);
            vec3 ia = texture2D(tId, vUv + o).rgb;
            float nearer = (a - c) / c, lap = abs(a + b - 2.0 * c) / c;
            bool idDiff = abs(ia.r - ic.r) > 0.5 / 255.0;
            float idA = floor(ia.r * 255.0 + 0.5), idC = floor(ic.r * 255.0 + 0.5);
            bool samePerson = ia.g > 0.75 && ic.g > 0.75 && floor((idA - 10.0) / 10.0) == floor((idC - 10.0) / 10.0);
            if (idDiff && samePerson) { if (idA < idC) { e = 1.0; cls = 1.0; } }   // cùng người: nét luôn nằm ở phần có số thứ tự lớn hơn (quần dưới áo, bàn tay dưới tay áo...) → liền, đều
            else if (idDiff) { float w = smoothstep(-0.006, -0.0005, nearer); if (w > 0.0) { e = max(e, w); cls = max(cls, max(ia.g, ic.g)); } }
            if (!idDiff && nearer > 0.003 && lap > 0.004) { e = max(e, smoothstep(0.004, 0.009, lap)); cls = max(cls, ia.g); }
          }
        }
        return e;
      }
      void main(){
        vec4 col = texture2D(tColor, vUv);
        float cC, cE;
        float kC = ink(rChar, cC), kE = ink(rEnv, cE);
        float k = max(kE * 0.85, kC * step(0.75, cC));
        float fade = 1.0 - 0.7 * smoothstep(18.0, 60.0, dist(vUv));
        gl_FragColor = vec4(mix(col.rgb, inkCol, k * fade), 1.0);
        if (dbg > 0.5) gl_FragColor = vec4(fract(texture2D(tId, vUv).r * 255.0 / 7.0), texture2D(tId, vUv).g, fract(texture2D(tId, vUv).r * 255.0 / 3.0), 1.0);
      }`,
    depthTest: false, depthWrite: false,
  }));
  const qScene = new THREE.Scene(); qScene.add(quad);
  // thu nhỏ ss×ss → 1 điểm ảnh (lọc hộp), rồi đổi sang sRGB
  const down = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: { tSrc: { value: rtOut.texture }, src: { value: new THREE.Vector2(W, H) }, n: { value: ss } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `uniform sampler2D tSrc; uniform vec2 src; uniform float n; varying vec2 vUv;
      void main(){ vec3 a = vec3(0.0); float w = 0.0;
        for (int y = 0; y < 4; y++) for (int x = 0; x < 4; x++) {
          if (float(x) >= n || float(y) >= n) continue;
          vec2 o = (vec2(float(x), float(y)) - (n - 1.0) * 0.5) / src; a += texture2D(tSrc, vUv + o).rgb; w += 1.0; }
        gl_FragColor = vec4(a / w, 1.0);
        #include <colorspace_fragment>
      }`, depthTest: false, depthWrite: false }));
  const dScene = new THREE.Scene(); dScene.add(down);
  const qCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  return function render(scene, camera) {
    quad.material.uniforms.dbg.value = /dbg=1/.test(location.search) ? 1 : 0;
    quad.material.uniforms.cnear.value = camera.near; quad.material.uniforms.cfar.value = camera.far;
    const hidden = [], swapped = [];
    scene.traverse(m => {
      if (m.isMesh && m.material && m.material.side === THREE.BackSide) m.visible = false;   // bỏ vỏ lộn ngược cũ
    });
    renderer.setRenderTarget(rtColor); renderer.render(scene, camera);
    // lượt ID
    const bg = scene.background, fog = scene.fog; scene.background = new THREE.Color(0, 0, 0); scene.fog = null;
    scene.traverse(m => {
      if (!m.visible) return;
      if (m.isSprite || m.isLine || (m.isMesh && m.material.blending === THREE.AdditiveBlending)) { m.visible = false; hidden.push(m); return; }
      if (m.isMesh) { const [id, cls] = idOf(m); swapped.push([m, m.material]); m.material = idMat(id, cls, m.material.side ?? THREE.FrontSide); }
    });
    const sm = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false;
    renderer.setRenderTarget(rtId); renderer.render(scene, camera);
    renderer.shadowMap.autoUpdate = sm;
    swapped.forEach(([m, mat]) => m.material = mat); hidden.forEach(m => m.visible = true);
    scene.background = bg; scene.fog = fog;
    renderer.setRenderTarget(rtOut); renderer.render(qScene, qCam);
    renderer.setRenderTarget(null); renderer.render(dScene, qCam);
  };
}
