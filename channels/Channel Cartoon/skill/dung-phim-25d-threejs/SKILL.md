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
> **Tiêu chuẩn cốt lõi của Loại 2 (Vẽ Tay Bán Tả Thực + Khối Nổi Trục Z Mịn — ĐÃ CHỐT 08/12/2026):**
> - **Siêu chi tiết như thật & sáng sủa (KHÔNG viền cạnh gắt, KHÔNG bóng đen 3D nặng):**
>   - **Ánh sáng dịu sáng kiểu hoạt hình:** `HemisphereLight(0xffffff, 0xe8dfd5, 1.35)` + `DirectionalLight(0xfff6e8, 0.55)`, tắt bóng đổ đen gắt (`shadowMap.enabled = false`), dùng AO mềm vẽ trực tiếp ở góc trần/sàn.
>   - **Mọi đồ nội thất & kiến trúc PHẢI có trục Z thật** (tủ bếp, máy hút mùi, tủ lạnh, tủ đồ hành lang, bàn ghế, quầy café, khung bảng đen, mái hiên, cột trụ — dựng bằng `roundedBoxGeo` bo cạnh mượt, **KHÔNG** dán 2D phẳng lên tường và **KHÔNG** vẽ `EdgesGeometry` viền đen gắt ở các góc cạnh).
>   - **Vật liệu tả thực (`CanvasTexture`):** bắt buộc phủ vân gỗ (`woodTex`), đá cẩm thạch (`marbleTex`), gạch thẻ backsplash, vải dệt sofa (`fabricTex`), thảm hoa văn (`rugTex`), tường gạch từng viên (`drawBrickWall2D`), sàn gỗ/gạch bóng phản sáng.
>   - **Mật độ tiểu cảnh đời thực (CẤM tường/bàn trống trơn):**
>     - *Nhà ở/Bếp:* rèm vải 2 bên cửa sổ, tranh phong cảnh treo tường, đồng hồ, dầm gỗ trần, đèn chùm đồng, kệ sách đầy sách, chậu cây xanh, bàn ăn có ghế/bát đĩa/ly/lọ hoa, bếp có máy pha cà phê/ấm siêu tốc/giá dao/thớt/giỏ hoa quả/lọ gia vị/tủ lạnh có khay nước & giấy note nam châm.
>     - *Lớp học:* bảng xanh có sơ đồ minh họa, đồng hồ, bảng ghim tờ rơi, Bảng Tuần Hoàn/bản đồ, tủ sách, chậu cây, rèm cửa, mỗi bàn học có sách vở + hộp bút + ghế tựa lưng.
>     - *Hành lang:* cờ trường, bảng tin, tủ đồ có chân đế/khe gió/bảng số/tay nắm, bình chữa cháy, chậu cây, cửa kính thoát hiểm.
>     - *Phòng nội thất bọc kín 4 tường + trần (`encloseRichRoom`)* và *ngoài trời dùng vòm trời 360° (`buildSkyDome2D`)* để camera quay ngược/orbit không bao giờ lộ mép trống.
> - **Nhân vật 2.5D chuẩn `char2d.js` + Quần chúng đa dạng 0% trùng lặp:**
>   - `BO`, `CLEO_BERRY`, `MAX`, `TANNER` qua `createActor25D` + `updateActor25D` (2× Supersampled HD `1024×1536`, 4 lát Z-extrude).
>   - **CẤM nhân bản nhân vật chính làm quần chúng:** mọi nhân vật phụ/học sinh nền bắt buộc xoay vòng tuần tự qua 14 mẫu `STUDENTS` + `OKAFOR`/`PRINCIPAL`/`PARENTS` trong `drama2d/actors.mjs` (`STUDENTS[idx % STUDENTS.length]`).
> - **Thư viện sẵn dùng & Render siêu tốc:**
>   - Bộ 17 bối cảnh chuẩn siêu chi tiết: `channels/pantheonif/bo-cong-cu/three3d/env/drama-sets-25d.js` (`buildDramaSet25D`).
>   - Cầu nối chạy thẳng `story.mjs`: `channels/pantheonif/bo-cong-cu/three3d/drama25d-engine.mjs` (`createDramaFilm25D`).
>   - Render 1080p 30fps đa luồng cực nhanh: `node bo-cong-cu/three3d/render-three3d.mjs <scene.mjs> <dialogue.json> segment <outDir> <start> <end> --workers 4` (~10–15 phút/tập 15 phút).

---

## 1. Cách Dựng Bối Cảnh Chuẩn Video Mẫu 1→6 (Nội Thất & Ngoài Trời)

> **6 BÍ QUYẾT BỐI CẢNH ĐÚC KẾT TỪ 36 FRAME `Video Mẫu` (`mẫu 1`, `mẫu 2`, `u3`, `u4`, `u5`, `u6`):**
> - **Bảng màu lì dịu (Low-Saturation Matte — `VIDEO_MAU_PALETTES`):** Tường gạch, tán lá, sàn đá, tủ nội thất dùng độ bão hòa thấp & biến thiên sắc độ tinh tế (`±10..14`), **CẤM** màu chói/xanh neon/kẻ lưới sàn đen đậm kiểu bàn cờ.
> - **Phủ sương khí quyển mềm (`buildAtmosphericHazePlane2D`):** Đặt 1 lớp sương sáng mỏng (`alpha 0.16–0.24`) giữa bối cảnh nền và diễn viên để hậu cảnh dịu sâu và nhân vật ở tiền cảnh tự bật nổi.
> - **Mảng kiến trúc phẳng sạch không viền đen:** Bo cạnh mượt (`roundedBoxGeo`), chuyển sắc gradient mềm, **CẤM** viền `EdgesGeometry` đen gắt hay bóng đổ đen nặng.
> - **Phối cảnh sâu hút mắt + Phản quang sàn nhẹ (8–14%):** Kệ, hành lang, sàn gỗ/gạch, cửa sổ rèm sáo hội tụ về điểm tụ sâu, mặt sàn có vệt phản sáng ánh nắng dịu (`drawFlagstoneFloor2D` / `buildRichFloor`).
> - **Biển hiệu đời thực gọn gàng (Diegetic Signage):** Chữ sans-serif sạch hòa vào kiến trúc (`OAKDALE HIGH`, bảng tin, biển kệ, đồng hồ).
> - **Hậu cảnh mờ nhẹ khi cận cảnh:** Khi zoom cận cảnh nhân vật, hậu cảnh dịu nhẹ + vignette mềm để tập trung 100% vào diễn xuất.

Mọi bối cảnh Loại 2 **BẮT BUỘC** tuân thủ 6 nguyên tắc kiến trúc + chi tiết sau:

1. **Bầu trời 360° & Hậu cảnh nhiều lớp (Ngoài trời):**
   - Dùng **vòm trời trụ 360°** `buildSkyDome2D(mood, seed)` (`CylinderGeometry(..., BackSide)`) vẽ bầu trời chuyển sắc hoàng hôn/sáng/đêm sao + mây nhiều lớp + dãy đồi xa — **CẤM** dùng tấm phẳng hẹp để tránh lộ mép trời khi camera lia/orbit.
   - Tầng trung cảnh `buildMidgroundLayer` (`Z = -19`): rặng cây 5 tầng `drawPaintedFoliage` hoặc đường chân trời thành phố có cửa sổ sáng đèn.
2. **Phòng nội thất bọc kín 4 tường + trần (`encloseRichRoom`):**
   - Mọi phòng kín (`house`, `classroom`, `hallway`, `cafe`, `cafeteria`, `gym`, `boRoom`, `basement`, `garage`…) **BẮT BUỘC** bọc kín 4 tường + trần, khớp đúng `zCenter` với sàn để mọi góc quay ngược (`rel` / `ots` / `orbit`) không bao giờ hở trời.
   - Tường vẽ bằng `drawPlasterRoomBase` (`2048×1024`, `lit: false`): lớp sơn vữa chuyển sắc, lam gỗ ốp chân tường có khối lõm, phào trần/chân tường và **AO mềm vẽ sẵn** ở mép trần & sàn.
3. **Vật liệu tả thực & Ánh sáng dịu sáng (KHÔNG bóng đen gắt, KHÔNG viền góc cạnh thô):**
   - Ánh sáng chuẩn: `HemisphereLight(0xffffff, 0xe8dfd5, 1.35)` + `DirectionalLight(0xfff6e8, 0.55)`, `renderer.shadowMap.enabled = false`, `renderer.toneMapping = THREE.NoToneMapping`, `outputColorSpace = THREE.SRGBColorSpace`.
   - Phủ `CanvasTexture` tả thực lên mọi bề mặt: vân gỗ (`woodTex`), đá cẩm thạch (`marbleTex`), gạch thẻ backsplash, vải dệt sofa (`fabricTex`), thảm hoa văn (`rugTex`), sàn gỗ/gạch bóng (`buildRichFloor`), tường gạch từng viên (`drawBrickWall2D`).
   - **CẤM** vẽ viền cạnh thô `EdgesGeometry` lên khối nội thất — dùng `roundedBoxGeo` bo cạnh mượt (`r ≈ 0.08 × minDim`).
4. **Mọi đồ nội thất & kiến trúc PHẢI có trục Z thật + Mật độ tiểu cảnh đời thực:**
   - **CẤM** vẽ phẳng tủ bếp, tủ đồ, bàn ghế dán lên tường. Mọi tủ, quầy, bàn, ghế, tủ lạnh, máy hút mùi, khung bảng đen, cột hiên, máy bán nước đều phải có độ sâu trục Z (`boxZ`/`cylZ`) đặt sát tường hoặc trên sàn.
   - **CẤM** để tường hoặc mặt bàn trống trơn — bắt buộc trang bị đầy đủ tiểu cảnh đời thực (`buildUltraKitchen3D`, `buildBookcase3D`, `buildPottedPlant3D`, `buildDiningChair3D`, `buildChandelier3D`, `drawWindowWithCurtains`, `drawFramedArt`, sách vở/hộp bút trên từng bàn học, bảng tuần hoàn/cờ trường/tờ rơi bảng tin).
   - **Luật chống trùng hình:** Chi tiết đã dựng khối Z phía trước thì không vẽ lặp bản 2D phía sau.
5. **Diễn viên 2.5D Nổi Khối HD & Quần Chúng Đa Dạng 0% Trùng Lặp:**
   - Khởi tạo đúng thứ tự tham số: `createActor25D(CHAR.person, personPreset, { doubleRimFn: CHAR.doubleRim, worldHeight })` + `updateActor25D(actor, camera, { x, y, z, facingYaw, action, t, lookAt, pose })`.
   - **Chuẩn thiết kế nhân vật đã khóa:** `BO`, `CLEO_BERRY` (kèm biến thể `outfit: 'sister'` áo biker), `MAX`, `TANNER` (kèm `outfit: 'apron'` tạp dề hồng), `OKAFOR`, `PRINCIPAL`, `PARENTS` — độ nét **2× Supersampled HD (`1024×1536`, Mipmap + Anisotropy 16)**, 4 lát Z-extrude, động học khớp xương chuẩn góc quay (`computeCameraAwareKinematics` với `action`: `idle`/`walk`/`run`/`talk`/`wave`/`point` + `lookAt` 3D), **bàn tay giải phẫu đa góc quay** (`drawAnatomicalHand`: `'relax'` mặc định / `'gesture'` / `'open'` / `'point'`), vai xuôi mềm, bóng cằm & bóng mái tóc, tròng mắt anime đa tầng sắc độ và cổ chân thuôn gọn.
   - **LUẬT CHỐNG TRÙNG QUẦN CHÚNG (BẮT BUỘC):** Tuyệt đối **KHÔNG** dùng `BO`/`CLEO`/`MAX`/`TANNER` làm nhân vật nền. Mọi quần chúng/học sinh phụ phải lấy từ `a.style` (nếu có) hoặc xoay vòng tuần tự qua 14 mẫu `STUDENTS` (`STUDENTS[idx % STUDENTS.length]`) từ `bo-cong-cu/drama2d/actors.mjs` — bảo đảm **0% trùng lặp** trong cùng một khung hình.
   - Chân nhân vật chạm chuẩn sàn `y = Math.max(0, a.floor ?? 0)` (không tụt sàn khi ngồi), luôn kiểm `Number.isFinite(...)` cho `x, y, z, facingYaw, eye, target` để tránh lỗi `NaN`.
6. **Ánh sáng không khí (`Z` tiền cảnh):**
   - Tia nắng xiên cộng sáng `buildGodRaysPlane2D` (`alpha: 0.15–0.18`) + bụi nắng trôi `buildFloatingMotes3D(root, { ... })`.

---

## 2. Thư Viện & Hàm Sẵn Có

- **17 Bối cảnh siêu chi tiết dùng ngay (`bo-cong-cu/three3d/env/drama-sets-25d.js`):**
  - `buildDramaSet25D(setName, { night })` — hỗ trợ đủ 17 bối cảnh: `house`, `classroom`, `hallway`, `houseExterior`, `street`, `field`, `backyard`, `court`, `rooftop`, `cafe`, `cafeteria`, `gym`, `auditorium`, `boRoom`, `homeHallway`, `basement`, `garage`.
- **Cầu nối chạy thẳng `story.mjs` (`bo-cong-cu/three3d/drama25d-engine.mjs`):**
  - `createDramaFilm25D({ glCanvas, hudCanvas, dialogue, shots, cameras, fps })` — tự động ánh xạ tọa độ `drama2d (x, y, z)` → `Three.js (x, y, -z)`, hỗ trợ camera `rel`/`ots`/`orbit`/`dolly`/`approach`, split-screen WebGL, đạo cụ 3D động (`waterJug`, `barbell`, `rigY`, `bike`, `moto`, `landline`, `ghost`, `aura`, `rain`), HUD & phụ đề.
- **Công cụ vẽ tay & tiểu cảnh (`bo-cong-cu/three3d/three3d.js`):**
  - `makePlane2D`, `drawPaintedFoliage`, `drawBrickWall2D`, `drawRealWindow2D`, `drawGlassDoors2D`, `drawFlagstoneFloor2D`, `buildGodRaysPlane2D`, `buildVendingMachine3D`, `buildBench3D`, `buildTrashBin3D`, `buildBikeRack3D`, `buildLampPost3D`, `buildFenceSection3D`, `buildCar3D`, `buildFloatingMotes3D`.
  - **Luật Camera cho Style 2:** Giữ biên độ orbit trong **±12° đến ±24°** để parallax đẹp mà không lộ mép phẳng.

---

## 3. Quy Trình Kiểm Tra & Render Siêu Tốc (Gatekeeper Chuẩn Video Mẫu 7/7)
1. **Kiểm tra tĩnh:** `node bo-cong-cu/three3d/check-scene-3d.mjs <file-scene>` *(cấm `THREE.BoxGeometry`, chỉ dùng `roundedBoxGeo`)*.
2. **Xuất & soi ảnh tĩnh Gatekeeper (luôn đổi tên file/thư mục mới để tránh cache):**
   `node bo-cong-cu/three3d/render-three3d.mjs <scene.mjs> <dialogue-timed.json> stills /tmp/<ten-moi> <t1> <t2> ...`
   - **Bối cảnh 7/7 Video Mẫu:** bảng màu lì dịu (`VIDEO_MAU_PALETTES`), không kẻ lưới sàn đen đậm, có trục Z thật & không viền góc cạnh gắt, có lớp sương khí quyển `buildAtmosphericHazePlane2D` + `updateCloseUpFocus` + vignette 4 góc, bóng phản chiếu sàn mờ nhẹ (`reflection: true`, `opacity 0.08–0.14`) đúng chiều giày, phòng kín 4 tường + trần, **0% trùng hình 2D/3D** và **0% trùng lặp quần chúng**.
   - **Nhân vật HD 1024×1536 & Diễn xuất sống động:** bàn tay giải phẫu đa góc quay (`drawAnatomicalHand`, không nắm đấm cứng khi đứng/đi), khớp xương đúng góc quay (`action` + `lookAt` 3D, vẫy tay không che mặt), vai xuôi mềm, cổ chân thuôn gọn, bóng cằm/mái tóc & tròng mắt anime đa tầng. **Hạn chế tối đa cảnh nhân vật đứng yên 1 chỗ** (không đứng đơ quá `2.5–3s` — phải có bước dịch, đổi cử chỉ/tư thế, tương tác đạo cụ hoặc di chuyển camera liên tục).
3. **Render full 1080p 30fps đa luồng (Chromium ANGLE Metal + FFmpeg pipe):**
   `caffeinate -i node bo-cong-cu/three3d/render-three3d.mjs <scene.mjs> <dialogue-timed.json> segment /tmp/<out> <startSec> <endSec> --workers 4`
   - Ghép các đoạn + âm thanh chuẩn −14 LUFS & chapters bằng `ffmpeg -f concat ... -c:v copy -c:a copy -movflags +faststart`.
