# API Nhanh 3D — Bối Cảnh 3D Three.js Siêu Chi Tiết + Nhân Vật 2.5D (`three3d.js`)

> **Kiến trúc CHUẨN PantheonIF (chốt 07/12/2026 — ƯU TIÊN SỐ 1: BỐI CẢNH SIÊU CHI TIẾT & KHÔNG KHOẢNG TRỐNG LỚN):**
> - **Bối cảnh:** Dựng **3D thật bằng Three.js**, **TUYỆT ĐỐI KHÔNG vẽ khối đơn giản qua loa (`BoxGeometry`)** và **KHÔNG để khoảng trống lớn đơn điệu** (cỏ phẳng/sân trống/tường trơn > 20% khung). Mọi vật thể đều dùng `roundedBoxGeo` / `pitchedRoofGeo` bo cạnh mềm + texture PBR dịu (`makeBrickMat`, `makeShingleMat`, `makePlazaMat`, `makeGrassMat`, `makeWoodMat`) và bắt buộc lấp đầy đủ **3 lớp Tiền cảnh (bụi hoa, ghế, đèn, hàng rào, tán cây) · Trung cảnh (kiến trúc chi tiết nhiều lớp, đạo cụ, xe, quần chúng) · Hậu cảnh (nhà lân cận, tường rào, hàng cây xa, đồi núi/chân trời)**.
> - **Nhân vật:** Giữ nguyên **Nhân vật 2.5D chuẩn từ `char2d.js`** (`BO`, `CLEO`, `CLEO_BERRY`, `CLEO_SKY`, `CLEO_MATCHA`, `CLEO_LAVENDER`, `DIVERSE_CAST`) đưa vào không gian 3D qua `createActor25D` + `updateActor25D` — tự xoay mượt đủ 360° theo góc Camera 3D, đúng chiều sâu Z, che khuất thật sau vật thể 3D và có bóng tiếp đất mềm!
> - **Kiểm tra tĩnh:** `node channels/pantheonif/bo-cong-cu/three3d/check-scene-3d.mjs <file-scene.tsx>`

---

## 1. Stage 3D, Hình khối bo tròn & Texture PBR (`core/stage3d.js`, `core/geo3d.js`)
- `createStage3D(canvas, { width: 1920, height: 1080, mood: 'day'|'sunset'|'night'|'indoor', fov: 42, shadows: true })`
  → `{ THREE, renderer, scene, camera, lights, sky, render(t), dispose() }` *(đã bật `preserveDrawingBuffer: true`, `PCFShadowMap`, `ACESFilmicToneMapping`, SkyDome + mây 3D)*.
- **Hình khối bo mềm (thay thế hoàn toàn `BoxGeometry`):**
  - `roundedBoxGeo(w, h, d, radius = 0.08, bevel = 0.04)` — khối hộp bo tròn mọi cạnh.
  - `pitchedRoofGeo(spanW, peakH, depth, bevel = 0.05)` — mái dốc chữ A 3D bo cạnh.
- **Chất liệu & Texture PBR thủ tục:** `makeBrickMat`, `makeShingleMat`, `makePlazaMat`, `makeGrassMat`, `makeWoodMat`, `makeMat`, `makeCanvasTex`, `enableShadows`.

---

## 2. Nhân vật 2.5D Nổi Khối HD & Động Học Khớp Xương Theo Góc Camera (`chars/actor25d.js` + `char2d.js`)
- `createActor25D(person, spec, { doubleRimFn: doubleRim, worldHeight: 1.90, canvasW: 1024, canvasH: 1536, charH: 252, thickness: 0.055, slices: 4 })`
  - **2× Supersampled HD (`1024×1536`, Mipmap + Anisotropy 16)** + **4 lát cắt Z-extrude** tạo độ dày 3D thật + bóng tiếp đất AO.
  - Đặt `actor.group` vào `stage.scene` (`stage.scene.add(actor.group)`).
- `updateActor25D(actor, stage.camera, { x, y, z, facingYaw, action, t, lookAt, pose, setMeta, collisionRadius: 0.52, autoTurn: true, popContrast: true })`
  - `action`: `'idle' | 'walk' | 'run' | 'talk' | 'wave' | 'point'` — tự động tính động học khớp xương theo phối cảnh góc quay (`computeCameraAwareKinematics`), tự tách tay giải phẫu `armR`/`armL` và tự chọn bàn tay đa góc quay (`drawAnatomicalHand`: `'relax'` mặc định / `'gesture'` / `'open'` / `'point'`).
  - `lookAt: [tx, ty, tz]`: tự xoay đầu (`headTurn`) và liếc mắt (`look`, `down`) hướng thẳng về mục tiêu 3D từ mọi góc orbit camera.
  - `setMeta`: truyền object từ bộ bối cảnh để nhân vật **tự leo bậc thềm theo `groundY(x, z)`** và **tự né vật cản 3D (`obstacles` + `resolveObstacles3D`)**.
  - `facingYaw`: hướng mặt nhân vật trong thế giới 3D (`0`: nhìn `+Z`, `Math.PI/2`: nhìn `+X`, `Math.PI`: nhìn `-Z`).
  - `pose`: ghi đè bất kỳ thuộc tính chuẩn `char2d.js` nào (`expr`, `legPose`, `armRMode`, `armLMode`, `blink`, `mouthOpen`, `prop`...).

---

## 3. Máy quay Điện ảnh 3D thật (`cam3d.js` — 10 kiểu `CAMERA_MOVES_3D`)
- `cam3DOrbit(camera, target, u, { radius, endRadius, startAngle, endAngle, height, endHeight, arcLift, fov })`
- `cam3DPushIn(camera, fromPos, toPos, lookTarget, u, { fromFov, toFov, arcY })`
- `cam3DPullBack(camera, fromPos, toPos, lookFrom, lookTo, u, { fromFov, toFov })`
- `cam3DSnapZoom(camera, pos, lookTarget, u, { fromFov, toFov, overshoot, shakeAmp })`
- `cam3DTrackPath(camera, posPoints, lookPoints, u, { fov })`
- `cam3DCrane(camera, target, u, { radius, angle, fromY, toY, lookYFrom, lookYTo })`
- `cam3DVertigo(camera, target, u, { fromFov, toFov, baseDist, angle, height })`
- `cam3DFollow(camera, targetPos, offset, { leadX, leadZ, fov })`
- `cam3DEstablishFlyover(camera, fromPos, toPos, fromLook, toLook, u, { arcY, fov })`
- `cam3DEstablishTiltReveal(camera, pos, skyLook, landLook, u, { fromFov, toFov, dropY })`

---

## 4. Bối cảnh 2.5D Vẽ Tay + Khối Nổi 3D (`env/relief25d.js`, `env/drama-sets-25d.js`, `env/sets3d.js`)
- **Bộ hàm Style 2 Bas-Relief (`env/relief25d.js`):** `makePlane2D`, `drawPaintedFoliage`, `drawBrickWall2D`, `drawRealWindow2D`, `drawGlassDoors2D`, `drawFlagstoneFloor2D`, `buildReliefPortico3D`, `buildGodRaysPlane2D`, `buildForegroundBokehPlane2D`.
- **17 Bối cảnh siêu chi tiết dùng ngay (`env/drama-sets-25d.js`):** `buildDramaSet25D(setName, { night })` (`house`, `classroom`, `hallway`, `houseExterior`, `street`, `field`, `backyard`, `court`, `rooftop`, `cafe`, `cafeteria`, `gym`, `auditorium`, `boRoom`, `homeHallway`, `basement`, `garage`) + cầu nối `drama25d-engine.mjs` (`createDramaFilm25D`) + render đa luồng `render-three3d.mjs`.
- **Tiểu cảnh & Đạo cụ 3D rời (`env/diorama25d.js`, `env/sets3d.js`):** `buildBulletinBoard3D`, `buildVendingMachine3D`, `buildBench3D`, `buildTrashBin3D`, `buildBikeRack3D`, `buildLampPost3D`, `buildFenceSection3D`, `buildCar3D`, `buildFloatingMotes3D`, `buildHouse3D`, `buildTree3D`, `buildBush3D`.

---

## 5. Công thức Chuẩn Dựng Scene 3D + Nhân vật 2.5D (Copy-Paste Mẫu)
```js
// 1. Khởi tạo Stage 3D + Bối cảnh 3D bo cạnh mềm (lấy setMeta để chống cắt xuyên!)
const stage = createStage3D(canvas, { width: 1920, height: 1080, mood: 'day', fov: 42, shadows: true });
const schoolMeta = buildSchoolCampus3D(stage.scene, { title: 'OAKDALE HIGH SCHOOL' });

// 2. Tạo nhân vật 2.5D chuẩn char2d.js (Bo, Cleo Berry mũ len trắng...)
const bo = createActor25D(person, BO, { doubleRimFn: doubleRim, worldHeight: 1.82 });
const cleo = createActor25D(person, CLEO_BERRY, { doubleRimFn: doubleRim, worldHeight: 1.72 });
stage.scene.add(bo.group, cleo.group);

// 3. Mỗi frame: cập nhật Camera 3D TRƯỚC -> updateActor25D SAU (tự xoay 360° & tự né vật cản!)
cam3DOrbit(stage.camera, [0, 1.25, 5.2], u, { radius: 4.6, startAngle: 0, endAngle: 1.2, height: 0.85 });
updateActor25D(bo, stage.camera, { x: -0.95, z: 5.2, setMeta: schoolMeta, facingYaw: 0.6, pose: { expr: 'talk', legPose: STAND } });
updateActor25D(cleo, stage.camera, { x: 0.90, z: 5.25, setMeta: schoolMeta, facingYaw: -0.6, pose: { expr: 'happy', legPose: STAND } });
stage.render(t);
```
- **Ảnh tham chiếu chuẩn:** `channels/pantheonif/bo-cong-cu/three3d/tham-chieu/hybrid-3d-25d-chuan.png` & `hybrid-3d-25d-4-goc.png`.
- **Lệnh render Remotion WebGL:** `npx remotion render src/index.ts <CompId> out.mp4 --gl=angle`
