# API Nhanh 3D — Bộ Công Cụ Three.js PantheonIF (`three3d.js`)

> **Thư mục gốc:** `channels/pantheonif/bo-cong-cu/three3d/` (entry duy nhất: `three3d.js`).
> **Kiểm tra tĩnh trước khi render:** `node channels/pantheonif/bo-cong-cu/three3d/check-scene-3d.mjs <file-scene.tsx>`
> **Quy tắc Remotion / Headless WebGL:** LUÔN dùng `createStage3D(canvas, ...)` (đã bật sẵn `preserveDrawingBuffer: true`, `ACESFilmicToneMapping`, `PCFSoftShadowMap`, 3-point lighting, SkyDome & Fog) và render **deterministically theo `frame / fps`** — KHÔNG dùng `requestAnimationFrame`.

---

## 1. Khởi tạo Stage 3D & Chất liệu (`core/stage3d.js`)
- `createStage3D(canvas, { width: 1920, height: 1080, mood: 'day'|'sunset'|'night'|'indoor', fov: 42, shadows: true })`
  → trả về `{ THREE, renderer, scene, camera, lights, sky, render(t), dispose() }`.
- `makeMat(color, { roughness, metalness, emissive, emissiveIntensity, transparent, opacity, map, flatShading })`
- `makeCanvasTex(w, h, drawFn)` — tạo texture 2D dán lên vật thể 3D (khuôn mặt, biển hiệu, logo áo).
- `enableShadows(obj, cast = true, receive = true)` — bật đổ bóng cho cả nhánh Object3D.

---

## 2. Nhân vật 3D có khớp xương (`chars/rig3d.js`, `chars/cast3d.js`)
- `createCharacter3D(spec)` → trả về `{ root, parts: { hips, torso, head, armL, armR, legL, legR }, setFace(opts) }`.
- `poseChar3D(char, { action, t, x, y, z, rotY, headYaw, headPitch, expr, blink, mouthOpen, lookX, lookY })`:
  - `action`: `'idle' | 'walk' | 'run' | 'sit' | 'wave' | 'talk' | 'jump'`.
  - `expr`: `'calm' | 'smile' | 'happy' | 'laugh' | 'worried' | 'angry' | 'furious' | 'shock' | 'shy' | 'sad'`.
- **Dàn nhân vật chuẩn:**
  - `BO_3D` — tóc anime xanh đêm `#253b68`, da kem nâu ấm, áo varsity đen + tay kem + bo cam + chữ `B` trước ngực.
  - `CLEO_3D` — tóc sóng nâu + kẹp hoa hồng 5 cánh, cardigan hồng + váy xếp ly 3D.
  - **5 bản Cleo đội mũ len trắng 3D:** `CLEO_BEANIE_3D`, `CLEO_MATCHA_3D`, `CLEO_SKY_3D`, `CLEO_BERRY_3D`, `CLEO_LAVENDER_3D`.
  - **Vai phụ & Quần chúng:** `MAX_3D`, `TANNER_3D`, `DIVERSE_CAST_3D`.

---

## 3. Máy quay Điện ảnh 3D thật (`cam3d.js` — 10 kiểu `CAMERA_MOVES_3D`)
- `cam3DOrbit(camera, target, u, { radius, endRadius, startAngle, endAngle, height, endHeight, arcLift, fov })` — Bay vòng 360° thật quanh nhân vật hoặc công trình.
- `cam3DPushIn(camera, fromPos, toPos, lookTarget, u, { fromFov, toFov, arcY })` — Dolly tiến mượt vào nhân vật / cửa nhà / cổng trường.
- `cam3DPullBack(camera, fromPos, toPos, lookFrom, lookTo, u, { fromFov, toFov })` — Lùi mượt mở rộng toàn cảnh 3D.
- `cam3DSnapZoom(camera, pos, lookTarget, u, { fromFov, toFov, overshoot, shakeAmp })` — Crash Zoom-In / Snap Pull-Out kịch tính.
- `cam3DTrackPath(camera, posPoints, lookPoints, u, { fov })` — Bay one-take dọc đường cong Catmull-Rom 3D xuyên bối cảnh.
- `cam3DCrane(camera, target, u, { radius, angle, fromY, toY, lookYFrom, lookYTo })` — Cẩu máy dọc 3D.
- `cam3DVertigo(camera, target, u, { fromFov, toFov, baseDist, angle, height })` — Dolly Zoom quang học 3D thật.
- `cam3DFollow(camera, targetPos, offset, { leadX, leadZ, fov })` — Bám theo nhân vật di chuyển 3D.
- `cam3DEstablishFlyover(camera, fromPos, toPos, fromLook, toLook, u, { arcY, fov })` — Flycam lia toàn cảnh bối cảnh không có nhân vật.
- `cam3DEstablishTiltReveal(camera, pos, skyLook, landLook, u, { fromFov, toFov, dropY })` — Mở từ bầu trời/mây rồi nghiêng máy 3D xuống hé lộ công trình.

---

## 4. Bối cảnh & Đạo cụ 3D sẵn có (`env/sets3d.js`)
- **4 Bối cảnh lớn hoàn chỉnh:**
  - `buildSuburbanStreet3D(scene, { glowWindows })` — Khu phố ngoại ô 3D (4 nhà mái dốc chữ A, hiên cột, đường nhựa, vỉa hè, cây, đèn đường, ô tô).
  - `buildSchoolCampus3D(scene, { title, glowWindows })` — Trường học 3D 2 tầng (`OAKDALE HIGH SCHOOL`), mái tam giác, bậc tam cấp, 12 cửa sổ, sân trường & hàng cây.
  - `buildCityDowntown3D(scene, { glowWindows })` — Đại lộ trung tâm 3D với cao ốc nhiều tầng, lưới cửa sổ phát sáng, vạch qua đường, cây & xe.
  - `buildMountainValley3D(scene)` — Thung lũng núi chóp tuyết 3D + rừng thông.
- **Đạo cụ rời lắp ghép:** `buildHouse3D`, `buildTree3D`, `buildCar3D`, `buildWindow3D`.
