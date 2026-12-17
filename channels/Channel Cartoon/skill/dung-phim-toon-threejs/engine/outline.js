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
  // 09/12 TỐI ƯU VIỀN: bản đồ "ô gần mép" — lượt dò mép rẻ (4 lân cận 1 px) → gom ô 4×4 (max) → nới ra bán kính nét → shader viền
  // chỉ chạy đầy đủ ở ô gần mép; vùng phẳng (trời, tường, đường) chỉ 1 lần đọc thay vì ~73. pm=old để dùng lại cách cũ.
  const TILE = 4, TW = Math.ceil(W / TILE), TH = Math.ceil(H / TILE), RT = { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter };
  const rtEdge = new THREE.WebGLRenderTarget(W, H, RT), rtTile = new THREE.WebGLRenderTarget(TW, TH, RT), rtTileD = new THREE.WebGLRenderTarget(TW, TH, RT);
  const idMats = new Map();
  const idMat = (id, cls, side, sub = 0) => {
    const k = id + '_' + cls + '_' + side + '_' + sub;
    if (!idMats.has(k)) idMats.set(k, new THREE.MeshBasicMaterial({ color: new THREE.Color(id / 255, cls, sub / 255), side, toneMapped: false, fog: false }));
    return idMats.get(k);
  };
  // 09/12: vật có texture cắt theo alpha (nhân vật 2,5D, lá cây dán ảnh) → lượt ID cũng cắt theo alpha, không ra khung chữ nhật
  const idCut = new Map();
  const idMatCut = (base, src) => { const k = base.uuid + src.map.uuid;
    if (!idCut.has(k)) idCut.set(k, new THREE.ShaderMaterial({ uniforms: { map: { value: src.map }, col: { value: base.color }, cut: { value: Math.max(0.05, src.alphaTest || 0.5) } }, side: base.side,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform sampler2D map; uniform vec3 col; uniform float cut; varying vec2 vUv; void main(){ if (texture2D(map, vUv).a < cut) discard; gl_FragColor = vec4(col, 1.0); }' }));
    return idCut.get(k); };
  const personOf = m => { let o = m; while (o) { if (o.userData.person) return o.userData.person; o = o.parent; } return 0; };
  const idOf = m => {
    if (m.userData._id !== undefined) return m.userData._id;
    let id, cls;
    let o = m, fx = false; while (o) { if (o.userData.fx) { fx = true; break; } o = o.parent; }
    if (fx) { m.userData._id = [255, 0]; return m.userData._id; }   // HIỆU ỨNG: ID 255 → shader viền bỏ qua (không nét mực)
    if (m.userData.part) { id = 10 + personOf(m) * 10 + PARTS.indexOf(m.userData.part); cls = 1; }
    else if (m.userData.backdrop) { id = 2; cls = 0; }   // phông vẽ (Codex): không trống, không phải khối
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
      uniform sampler2D tColor, tDepth, tId, tTile; uniform vec2 res; uniform float cnear, cfar, rChar, rEnv, dbg, fast; uniform vec3 inkCol;
      varying vec2 vUv;
      float dist(vec2 uv){ float d = texture2D(tDepth, uv).x; return (cnear * cfar) / (cfar - (cfar - cnear) * d); }
      float iz(vec2 uv){ return 1.0 / dist(uv); }
      bool isFx(vec3 id){ return id.r > 254.5 / 255.0; }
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
          if (!idDiff && ic.b < 0.5 / 255.0 && nearer > 0.003 && lap > 0.004) { e = max(e, smoothstep(0.004, 0.009, lap)); cls = max(cls, ia.g); }
        }
        return vec2(e, cls);
      }
      // 16 hướng × 3 vòng → nét tròn đều, không gợn
      float ink(float r, out float cls){
        float c = iz(vUv); vec3 ic = texture2D(tId, vUv).rgb; float e = 0.0; cls = 0.0;
        if (isFx(ic)) return 0.0;
        float subFade = 1.0 - 0.75 * smoothstep(2.2, 5.5, dist(vUv));   // nét trong của tóc mảnh dần khi nhân vật ở xa → không bị đen kịt
        for (int k = 1; k <= 3; k++) {
          float rr = r * float(k) / 3.0;
          for (int i = 0; i < 16; i++) {
            float an = float(i) * 0.392699 + float(k) * 0.13;
            vec2 o = vec2(cos(an), sin(an)) * rr / res;
            float a = iz(vUv + o), b = iz(vUv - o);
            vec3 ia = texture2D(tId, vUv + o).rgb; if (isFx(ia) || isFx(texture2D(tId, vUv - o).rgb)) continue;
            float nearer = (a - c) / c, lap = abs(a + b - 2.0 * c) / c;
            bool idDiff = abs(ia.r - ic.r) > 0.5 / 255.0;
            float idA = floor(ia.r * 255.0 + 0.5), idC = floor(ic.r * 255.0 + 0.5);
            bool samePerson = ia.g > 0.75 && ic.g > 0.75 && floor((idA - 10.0) / 10.0) == floor((idC - 10.0) / 10.0);
            bool subDiff = !idDiff && ic.g > 0.75 && abs(ia.b - ic.b) > 0.5 / 255.0;
            // cùng phần nhưng khác lọn (tóc): nét liền ở lọn nằm SAU (lân cận nằm trước) → mép lọn rõ, không nét đôi
            if (subDiff && k <= 2) { float w = smoothstep(-0.0006, 0.0008, nearer) * subFade; if (w > 0.0) { e = max(e, w); cls = 1.0; } }
            if (idDiff && samePerson) { if (idA < idC) { e = 1.0; cls = 1.0; } }   // cùng người: nét luôn nằm ở phần có số thứ tự lớn hơn (quần dưới áo, bàn tay dưới tay áo...) → liền, đều
            else if (idDiff) { float w = smoothstep(-0.0025, -0.0004, nearer); if (w > 0.0) { e = max(e, w); cls = max(cls, max(ia.g, ic.g)); } }
            if (!idDiff && ic.b < 0.5 / 255.0 && nearer > 0.003 && lap > 0.004) { e = max(e, smoothstep(0.004, 0.009, lap)); cls = max(cls, ia.g); }
          }
        }
        return e;
      }
      void main(){
        vec4 col = texture2D(tColor, vUv);
        if (fast > 1.5) { gl_FragColor = vec4(mix(col.rgb, vec3(1.0, 0.0, 0.0), 0.5 * texture2D(tTile, vUv).r), 1.0); return; }
        if (fast > 0.5 && dbg < 0.5 && texture2D(tTile, vUv).r < 0.5) { gl_FragColor = vec4(col.rgb, 1.0); return; }   // ô xa mọi mép → không thể có nét
        float cC, cE;
        // nét nhân vật mảnh dần theo khoảng cách (lấy điểm GẦN nhất quanh đó vì nét ngoài nằm trên nền phía sau)
        float dn = dist(vUv);
        for (int i = 0; i < 8; i++) { float an = float(i) * 0.785398; dn = min(dn, dist(vUv + vec2(cos(an), sin(an)) * rChar / res)); }
        float sc = clamp(2.4 / dn, 0.45, 1.0);
        // THOÁT SỚM: vùng phẳng (cùng ID, độ sâu liền) quanh điểm → không thể có nét → bỏ 2 lượt ink() nặng (~190 lần đọc)
        float R = max(rChar * sc, rEnv), cz = iz(vUv); vec3 cid = texture2D(tId, vUv).rgb; bool calm = true;
        for (int i = 0; i < 16; i++) { float an = float(i) * 0.392699;
          for (int k = 1; k <= 3; k++) { if (k == 2) continue; vec2 o = vec2(cos(an), sin(an)) * R * float(k) / 3.0 / res;
            if (any(greaterThan(abs(texture2D(tId, vUv + o).rgb - cid), vec3(0.5 / 255.0))) || abs(iz(vUv + o) - cz) / cz > 0.002) calm = false; } }
        if (calm) { gl_FragColor = vec4(col.rgb, 1.0); return; }
        float kC = ink(rChar * sc, cC), kE = ink(rEnv, cE);
        float k = max(kE * 0.85, kC * step(0.75, cC));
        float fade = 1.0 - 0.7 * smoothstep(18.0, 60.0, min(dn, dist(vUv)));
        gl_FragColor = vec4(mix(col.rgb, inkCol, k * fade), 1.0);
        if (dbg > 0.5) gl_FragColor = vec4(fract(texture2D(tId, vUv).r * 255.0 / 7.0), texture2D(tId, vUv).g, fract(texture2D(tId, vUv).r * 255.0 / 3.0), 1.0);
      }`,
    depthTest: false, depthWrite: false,
  }));
  const qScene = new THREE.Scene(); qScene.add(quad);
  const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  const pass = (uniforms, fs) => { const sc = new THREE.Scene(); const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms, vertexShader: VS, fragmentShader: fs, depthTest: false, depthWrite: false })); sc.add(m); return { sc, m }; };
  const edgeP = pass({ tDepth: { value: rtColor.depthTexture }, tId: { value: rtId.texture }, res: { value: new THREE.Vector2(W, H) }, cnear: quad.material.uniforms.cnear, cfar: quad.material.uniforms.cfar }, `
    uniform sampler2D tDepth, tId; uniform vec2 res; uniform float cnear, cfar; varying vec2 vUv;
    float iz(vec2 uv){ float d = texture2D(tDepth, uv).x; return (cfar - (cfar - cnear) * d) / (cnear * cfar); }
    void main(){ vec3 c = texture2D(tId, vUv).rgb; float z = iz(vUv), e = 0.0; if (c.r > 254.5 / 255.0) { gl_FragColor = vec4(0.0); return; }
      // ID khác ở 4 lân cận, hoặc độ sâu GÃY (đạo hàm bậc 2 của 1/độ sâu; mặt phẳng nghiêng = 0, nên mặt đường/tường xa không bị tính là mép)
      for (int i = 0; i < 4; i++) { vec2 o = (i == 0 ? vec2(1, 0) : i == 1 ? vec2(-1, 0) : i == 2 ? vec2(0, 1) : vec2(0, -1)) / res;
        vec3 n = texture2D(tId, vUv + o).rgb; if (n.r < 254.5 / 255.0 && any(greaterThan(abs(n - c), vec3(0.5 / 255.0)))) e = 1.0; }
      float lx = abs(iz(vUv + vec2(1, 0) / res) + iz(vUv - vec2(1, 0) / res) - 2.0 * z) / z, ly = abs(iz(vUv + vec2(0, 1) / res) + iz(vUv - vec2(0, 1) / res) - 2.0 * z) / z;
      if (max(lx, ly) > 0.0006) e = 1.0;
      gl_FragColor = vec4(e); }`);
  const tileP = pass({ tSrc: { value: rtEdge.texture }, src: { value: new THREE.Vector2(W, H) } }, `
    uniform sampler2D tSrc; uniform vec2 src; varying vec2 vUv;
    void main(){ vec2 p0 = floor(gl_FragCoord.xy) * ${TILE}.0; float e = 0.0;
      for (int y = 0; y < ${TILE}; y++) for (int x = 0; x < ${TILE}; x++) e = max(e, texture2D(tSrc, (p0 + vec2(float(x), float(y)) + 0.5) / src).r);
      gl_FragColor = vec4(e); }`);
  const DIL = Math.ceil(Math.max(rChar, rEnv) / TILE);   // nới đúng bán kính nét lớn nhất: điểm ảnh cách mép ≤ R thì ô của nó cách ô mép ≤ ceil(R/TILE)
  const dilP = pass({ tSrc: { value: rtTile.texture }, src: { value: new THREE.Vector2(TW, TH) } }, `
    uniform sampler2D tSrc; uniform vec2 src; varying vec2 vUv;
    void main(){ float e = 0.0;
      for (int y = -${DIL}; y <= ${DIL}; y++) for (int x = -${DIL}; x <= ${DIL}; x++) e = max(e, texture2D(tSrc, (floor(gl_FragCoord.xy) + vec2(float(x), float(y)) + 0.5) / src).r);
      gl_FragColor = vec4(e); }`);
  quad.material.uniforms.tTile = { value: rtTileD.texture }; quad.material.uniforms.fast = { value: 1 };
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
  const cpScene = new THREE.Scene(); cpScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { t: { value: rtOut.texture } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: 'uniform sampler2D t; varying vec2 vUv; void main(){ gl_FragColor = texture2D(t, vUv); }', depthTest: false, depthWrite: false, toneMapped: false })));
  const qCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  // thống kê lớp ID của khung vừa vẽ (dùng cho kiểm duyệt bối cảnh): tỉ lệ trống (trời/đất), tỉ lệ nhân vật, số vật bối cảnh thấy được
  let idBuf = null;
  function idStats(stride = 8) {
    idBuf ??= new Uint8Array(W * H * 4);
    renderer.readRenderTargetPixels(rtId, 0, 0, W, H, idBuf);
    let n = 0, empty = 0, ch = 0, painted = 0; const env = new Map();
    for (let y = 0; y < H; y += stride) for (let x = 0; x < W; x += stride) {
      const i = (y * W + x) * 4, id = idBuf[i], g = idBuf[i + 1]; n++;
      if (id <= 1) empty++; else if (id === 2) painted++; else if (g > 190) ch++; else if (id >= 140) env.set(id, (env.get(id) || 0) + 1);
    }
    const envCount = [...env.values()].filter(c => c / n > 0.002).length;
    return { empty: empty / n, chars: ch / n, envCount, painted: painted / n };
  }
  const PM = new URLSearchParams(location.search).get('pm') || '';   // đo hiệu năng: pm=noink (bỏ shader viền) / noid (bỏ lượt ID) / colonly
  function render(scene, camera) {
    quad.material.uniforms.dbg.value = /dbg=1/.test(location.search) ? 1 : 0;
    quad.material.uniforms.cnear.value = camera.near; quad.material.uniforms.cfar.value = camera.far;
    const hidden = [], swapped = [];
    // LỚP HIỆU ỨNG (userData.fx ở vật hoặc cha): ẩn khỏi cảnh + lượt ID, vẽ riêng SAU viền → hiệu ứng không viền mực, không bị nét vật sau đè
    const isFxObj = m => { if (m.userData._fxc !== undefined) return m.userData._fxc; let o = m; while (o) { if (o.userData.fx) return (m.userData._fxc = true); o = o.parent; } return (m.userData._fxc = false); };
    const fxs = [];
    if (PM !== 'old') scene.traverse(m => { if ((m.isMesh || m.isSprite || m.isPoints || m.isLine) && m.visible && isFxObj(m)) { m.visible = false; fxs.push(m); } });
    scene.traverse(m => {
      if (m.isMesh && m.material && m.material.side === THREE.BackSide) m.visible = false;   // bỏ vỏ lộn ngược cũ
    });
    renderer.setRenderTarget(rtColor); renderer.render(scene, camera);
    if (PM === 'colonly') { fxs.forEach(m => m.visible = true); renderer.setRenderTarget(null); renderer.render(dScene, qCam); return; }
    // lượt ID
    const bg = scene.background, fog = scene.fog; scene.background = new THREE.Color(0, 0, 0); scene.fog = null;
    scene.traverse(m => {
      if (!m.visible) return;
      if (m.isSprite || m.isLine || m.isPoints || (m.isMesh && m.material.blending === THREE.AdditiveBlending) || (m.isMesh && m.material.transparent && idOf(m)[0] === 255)) { m.visible = false; hidden.push(m); return; }
      if (m.isMesh) { const [id, cls] = idOf(m); swapped.push([m, m.material]); const om = m.material; m.material = idMat(id, cls, om.side ?? THREE.FrontSide, m.userData.sub || 0); if (om.map && om.alphaTest > 0) m.material = idMatCut(m.material, om); }
    });
    const sm = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false;
    renderer.setRenderTarget(rtId); renderer.render(scene, camera);
    renderer.shadowMap.autoUpdate = sm;
    swapped.forEach(([m, mat]) => m.material = mat); hidden.forEach(m => m.visible = true);
    scene.background = bg; scene.fog = fog;
    quad.material.uniforms.fast.value = PM === 'old' ? 0 : PM === 'tiles' ? 2 : 1;
    if (PM !== 'old') { renderer.setRenderTarget(rtEdge); renderer.render(edgeP.sc, qCam); renderer.setRenderTarget(rtTile); renderer.render(tileP.sc, qCam); renderer.setRenderTarget(rtTileD); renderer.render(dilP.sc, qCam); }
    if (PM !== 'noink' && PM !== 'colonly') { renderer.setRenderTarget(rtOut); renderer.render(qScene, qCam); }
    if (fxs.length && PM !== 'noink' && PM !== 'colonly') {
      const others = []; scene.traverse(m => { if ((m.isMesh || m.isSprite || m.isPoints || m.isLine) && m.visible) { m.visible = false; others.push(m); } });
      fxs.forEach(m => m.visible = true);
      const bg2 = scene.background, ac = renderer.autoClear, sm2 = renderer.shadowMap.autoUpdate; scene.background = null; renderer.autoClear = false; renderer.shadowMap.autoUpdate = false;
      // chép ảnh đã có viền về rtColor (độ sâu cảnh vẫn nằm đó) rồi vẽ hiệu ứng lên → bị vật che đúng chỗ; thu nhỏ từ rtColor
      renderer.setRenderTarget(rtColor); renderer.render(cpScene, qCam); renderer.render(scene, camera);
      scene.background = bg2; renderer.autoClear = ac; renderer.shadowMap.autoUpdate = sm2; others.forEach(m => m.visible = true);
    } else fxs.forEach(m => m.visible = true);
    down.material.uniforms.tSrc.value = fxs.length && PM !== 'noink' && PM !== 'colonly' ? rtColor.texture : rtOut.texture;
    renderer.setRenderTarget(null); renderer.render(dScene, qCam);
  }
  render.idStats = idStats;
  return render;
}
