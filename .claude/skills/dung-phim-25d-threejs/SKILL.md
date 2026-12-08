---
name: dung-phim-25d-threejs
description: "[LOẠI 2 · 2.5D VẼ TAY + KHỐI NỔI 3D THREE.JS] Dựng phim bối cảnh 2.5D Vẽ Tay Bán Tả Thực kết hợp Khối Nổi 3D (Bas-Relief) bằng Three.js: mặt tiền & thiên nhiên vẽ Canvas 2D chi tiết kiểu Makoto Shinkai (tường gạch, cửa kính xuyên phòng, tán lá 5 tầng, tia nắng god-rays) + kiến trúc & tiểu cảnh 3D thật đổ bóng PCFShadowMap phía trước + nhân vật 2.5D chuẩn `char2d.js`. KHÔNG dùng Blender. Dùng khi người dùng gọi 'dựng phim 2.5D Three.js', 'vẽ tay + khối nổi 3D', '2.5D siêu chi tiết' hoặc 'dựng bằng Three.js'."
---

# [LOẠI 2 · 2.5D VẼ TAY + KHỐI NỔI 3D] Dựng Phim Three.js Bas-Relief (`dung-phim-25d-threejs`)

> **BẢNG CHỌN ĐÚNG 1 TRONG 3 THỂ LOẠI DỰNG PHIM PANTHEONIF (KHÔNG TRỘN LẪN):**
> - **Loại 1 — [dung-phim-pantheon](../dung-phim-pantheon/SKILL.md):** **2D Canvas thuần** (`char2d.js` + `cam2d.js` + `env/*.js`). *Từ khóa: "dựng phim 2D", "2D Canvas".*
> - **Loại 2 — `dung-phim-25d-threejs` (file này):** **2.5D Vẽ Tay Bán Tả Thực + Khối Nổi 3D (Three.js Bas-Relief)** (`relief25d.js` + `diorama25d.js` + `actor25d.js`). *Từ khóa: "dựng phim 2.5D Three.js", "vẽ tay + khối nổi 3D", "2.5D siêu chi tiết", "Three.js".*
> - **Loại 3 — [dung-phim-blender-3d](../dung-phim-blender-3d/SKILL.md):** **3D Blender EEVEE** (`blender_kit.py` + `render_sprites.mjs` + `mux_video.py`). *Từ khóa: "dựng phim 3D Blender", "3D thật".*
>
> **Tiêu chuẩn cốt lõi của Loại 2 (Vẽ Tay + Khối Nổi 3D):**
> - **Đẹp & chi tiết như phim hoạt hình vẽ tay (Makoto Shinkai):** Tường gạch từng viên, cửa sổ rèm vải nhìn xuyên lớp học, cửa kính hành lang, bụi cây 5 tầng sắc độ, bầu trời mây hoàng hôn, tia nắng xiên (god-rays) vẽ bằng `CanvasTexture` độ phân giải cao (`2048×1024`, `SRGBColorSpace`, `anisotropy: 8`).
> - **Nổi khối 3D thật có ánh sáng & bóng đổ:** Các chi tiết nhô ra phía trước (bậc tam cấp, trụ cột tròn có chân đế & đầu cột, mái đua sảnh, bảng tin mái ngói, máy bán nước phát sáng, ghế gỗ, thùng rác, giá xe đạp, đèn đường) dựng bằng khối 3D bo tròn (`roundedBoxGeo`, `CylinderGeometry`) nhận & đổ bóng `PCFShadowMap` từ `DirectionalLight` lên mặt tiền vẽ tay và sân đá!
> - **Nhân vật 2.5D chuẩn `char2d.js`:** `BO`, `CLEO`, 5 bản Cleo mũ len trắng, `DIVERSE_CAST` qua `createActor25D` + `updateActor25D` — tự xoay theo camera 3D, rim sáng 1 phía `#fff3d1` chuẩn `Video Mẫu`, bóng tiếp đất mềm.
> - **Tốc độ siêu nhanh:** Dựng mới 1 bối cảnh ~2–4 phút; render 1080p 30fps chỉ ~2 phút cho mỗi 1 phút phim.

---

## 1. Kiến Trúc 6 Tầng Z Chuẩn (Vẽ Tay + Khối Nổi 3D)

Mọi phân cảnh Loại 2 **BẮT BUỘC** bố trí đủ 6 tầng chiều sâu Z (tạo parallax mượt khi camera di chuyển):

1. **Tầng 1 — Bầu trời & Đồi xa (`Z = -34`):** `makePlane2D` (2048×1024) vẽ bầu trời chuyển sắc (hoàng hôn / sáng sớm / đêm sao), mây nhiều tầng có viền nắng, dãy đồi & mái nhà xa mờ sương khí quyển.
2. **Tầng 2 — Rặng cây & Đường dây điện hậu cảnh (`Z = -18`):** `makePlane2D` vẽ rặng cây `drawPaintedFoliage`, cột điện + dây điện chùng kiểu anime tạo lớp trung cảnh tách hẳn khỏi bầu trời.
3. **Tầng 3 — Mặt tiền kiến trúc vẽ tay bán tả thực (`Z = -6.5`, `lit: true, receiveShadow: true`):**
   - Dùng `makePlane2D(..., { lit: true, receiveShadow: true })` (2048×1024) để **nhận bóng đổ thật** từ mái đua và trụ cột 3D phía trước.
   - Kết hợp `drawBrickWall2D` (tường gạch biến thiên sắc độ + nắng xiên + AO dưới mái & chân tường), `drawRealWindow2D` (cửa sổ nhìn xuyên phòng + đèn ấm + rèm vải + bồn hoa), `drawGlassDoors2D` (cửa kính nhìn xuyên hành lang + tấm đồng chân cửa), `drawPaintedFoliage` (bụi cây & hoa nhiều tầng lá — **CẤM vẽ bụi cây bằng hình tròn xanh phẳng**).
   - Mặt sân / mặt sàn: `makePlane2D(..., { transparent: false, receiveShadow: true, lit: true })` xoay nằm ngang (`rotation.x = -Math.PI * 0.5`) dùng `drawFlagstoneFloor2D` (đá lát + bóng tòa nhà + vệt nắng + lá rụng).
4. **Tầng 4 — Khối nổi 3D thật (Bas-Relief & Props 3D, `Z = -6.0 .. -0.6`):**
   - Bật `renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;` + `HemisphereLight` + `DirectionalLight` nắng xiên đổ bóng mềm (`shadow.mapSize = 2048`, `shadow.bias = -0.0005`).
   - Gắn kiến trúc nổi 3D sát mặt tiền: `buildReliefPortico3D` (3 bậc tam cấp bo cạnh, 2 trụ cột tròn có chân đế & đầu cột khớp khít dưới mái đua 3D).
   - Đặt tiểu cảnh 3D thật rải theo chiều sâu sân: `buildBulletinBoard3D`, `buildVendingMachine3D`, `buildBench3D`, `buildTrashBin3D`, `buildBikeRack3D`, `buildLampPost3D`.
   - **LUẬT CHỐNG TRÙNG HÌNH (BẮT BUỘC):** Bất kỳ chi tiết nào đã dựng bằng khối 3D nổi phía trước (cột trụ, bảng tin, máy bán nước, ghế, đèn...) thì **TUYỆT ĐỐI KHÔNG vẽ lại bản 2D** lên tấm tường phía sau — chừa mảng tường gạch sạch phía sau để bóng đổ 3D hắt lên sắc nét!
5. **Tầng 5 — Diễn viên 2.5D Nổi Khối HD (`Z = -3.0 .. +3.0`):**
   - Đặt qua `createActor25D(person, CHAR, { doubleRimFn: doubleRim, worldHeight })` + `updateActor25D(actor, camera, { x, z, facingYaw, action, t, lookAt, pose })` mỗi frame.
   - **Chuẩn thiết kế nhân vật đã khóa:** Độ nét **2× Supersampled HD (`1024×1536`, `charH = 252`, Mipmap + Anisotropy 16)**, 4 lát cắt Z-extrude tạo mép dày 3D + đổ bóng thật `PCFShadowMap`, động học khớp xương chuẩn theo góc quay camera (`action`: `idle`/`walk`/`run`/`talk`/`wave`/`point` + `lookAt: [tx, ty, tz]` 3D), bàn tay giải phẫu tự biến đổi theo góc nhìn (`drawAnatomicalHand`: `'relax'` mặc định / `'gesture'` / `'open'` / `'point'`), vai xuôi mềm, bóng cằm & bóng mái tóc, tròng mắt anime đa tầng sắc độ và cổ chân thuôn gọn.
   - Giữ chân nhân vật chạm chuẩn mặt sàn (`groundY`) và né các khối 3D phía trước.
6. **Tầng 6 — Ánh sáng không khí & Tiền cảnh mờ DOF (`Z = +4.2 .. +6.6`):**
   - Tia nắng xiên cộng sáng: `buildGodRaysPlane2D` (`AdditiveBlending`, `depthWrite: false`).
   - Hạt bụi nắng / cánh hoa trôi: `buildFloatingMotes3D`.
   - Tán lá tiền cảnh làm mờ ống kính: `buildForegroundBokehPlane2D` (`blur(6px)`) đóng khung 2 góc trên.

---

## 2. Hàm Sẵn Có Trong `three3d.js`

Import trực tiếp từ `channels/pantheonif/bo-cong-cu/three3d/three3d.js`:

- **Vẽ tay 2D bán tả thực (`env/relief25d.js`):**
  - `makePlane2D(w, h, cw, ch, drawFn, { transparent, lit, receiveShadow, blending, depthWrite })`
  - `drawPaintedFoliage(ctx, cx, cy, rx, ry, seed, { flowers, palette })`
  - `drawBrickWall2D(ctx, x, y, w, h, { seed, brickW, brickH, baseRgb })`
  - `drawRealWindow2D(ctx, wx, wy, ww, wh, { flowers, frameCol })`
  - `drawGlassDoors2D(ctx, dX, dY, dW, dH, { frameCol })`
  - `drawFlagstoneFloor2D(ctx, cw, ch, { seed, tileSize, leafCount })`
  - `buildReliefPortico3D({ x, z, steps, colOffset, colHeight, canopyW, canopyD, stoneCol })`
  - `buildGodRaysPlane2D({ w, h, x, y, z, alpha })`
  - `buildForegroundBokehPlane2D({ w, h, x, y, z, blurPx, seed })`
- **Tiểu cảnh 3D nổi khối (`env/diorama25d.js` & `env/sets3d.js`):**
  - `buildBulletinBoard3D`, `buildVendingMachine3D`, `buildBench3D`, `buildTrashBin3D`, `buildBikeRack3D`, `buildLampPost3D`, `buildFloatingMotes3D`, `buildFenceSection3D`, `buildCar3D`.
- **Diễn viên 2.5D & Camera (`actor25d.js`, `cam3d.js`):**
  - `createActor25D`, `updateActor25D`, `resolveObstacles3D`.
  - **Luật Camera cho Style 2:** Giữ biên độ lia/xoay ngang trong khoảng **±12° đến ±28°** (ví dụ `cam3DOrbit` góc nhẹ, `cam3DPushIn`, `cam3DPullBack`, `cam3DTrackPath`, `cam3DEstablishTiltReveal`) để parallax 6 tầng Z và độ nổi khối 3D cực đã mắt mà không bao giờ xoay ngang 90° làm lộ mép mỏng của tấm vẽ 2D.

---

## 3. Quy Trình Kiểm Tra & Render
1. Kiểm tra tĩnh: `node channels/pantheonif/bo-cong-cu/three3d/check-scene-3d.mjs <file-scene.tsx>` *(cấm `THREE.BoxGeometry`, ưu tiên `roundedBoxGeo` cho mọi khối 3D nổi)*.
2. Xuất 2 ảnh tĩnh (toàn cảnh + trung cảnh) kiểm tra **Gatekeeper**:
   - Đủ 6 tầng Z, mặt tiền vẽ tay sắc nét + bóng đổ 3D rõ từ mái đua/cột/tiểu cảnh.
   - **0% trùng hình** (không có bản vẽ 2D ló sau khối 3D), **0% xuyên vật cản**, chân nhân vật chạm sân chuẩn.
   - Luôn đổi tên file PNG mới (`-v2.png`, `-v3.png`...) mỗi lần sửa để tránh cache ảnh.
3. Render Remotion WebGL: `npx remotion render <CompId> out.mp4 --gl=angle`.
