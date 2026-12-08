---
name: dung-phim-25d-threejs
description: "[LOẠI 2 · 2.5D THREE.JS SIÊU CHI TIẾT] Dựng phim bối cảnh 2.5D Diorama bằng Three.js (5 tầng chiều sâu Z dày đặc tiểu cảnh, 0 khối góc vuông, 0 khoảng trống lớn) kết hợp Nhân vật 2.5D chuẩn `char2d.js` (rim sáng 1 phía & tạo khối chuẩn Video Mẫu). KHÔNG dùng Blender. Dùng khi người dùng gọi 'dựng phim 2.5D Three.js', 'dựng 2.5D siêu chi tiết' hoặc 'dựng bằng Three.js'."
---

# [LOẠI 2 · 2.5D THREE.JS] Dựng Phim Bối Cảnh 2.5D Siêu Chi Tiết (`dung-phim-25d-threejs`)

> **BẢNG CHỌN ĐÚNG 1 TRONG 3 THỂ LOẠI DỰNG PHIM PANTHEONIF (KHÔNG TRỘN LẪN):**
> - **Loại 1 — [dung-phim-pantheon](../dung-phim-pantheon/SKILL.md):** **2D Canvas thuần** (`char2d.js` + `cam2d.js` + `env/*.js`). *Từ khóa gọi: "dựng phim 2D", "2D Canvas".*
> - **Loại 2 — `dung-phim-25d-threejs` (file này):** **Bối cảnh 2.5D Three.js Siêu Chi Tiết** (Diorama 5 tầng Z + `three3d.js` + `createActor25D`). *Từ khóa gọi: "dựng phim 2.5D Three.js", "2.5D siêu chi tiết", "Three.js".*
> - **Loại 3 — [dung-phim-blender-3d](../dung-phim-blender-3d/SKILL.md):** **Bối cảnh 3D Blender EEVEE** (`blender_kit.py` + `render_sprites.mjs` + `mux_video.py`). *Từ khóa gọi: "dựng phim 3D Blender", "3D thật".*
>
> **Tiêu chuẩn riêng của Loại 2 (2.5D Three.js):**
> - **Bối cảnh 2.5D Diorama siêu chi tiết:** Kết hợp **kiến trúc bo cạnh 3D (`roundedBoxGeo`/`pitchedRoofGeo`) + họa tiết CanvasTexture độ phân giải cao (rèm cửa sổ, poster bảng tin, máy bán nước, gạch vữa dịu) + 5 tầng chiều sâu Z dày đặc tiểu cảnh**.
> - **Nhân vật 2.5D chuẩn `char2d.js`:** `BO`, `CLEO`, 5 bản Cleo mũ len trắng, `DIVERSE_CAST` qua `createActor25D` + `updateActor25D(..., { setMeta })` — tự xoay 360° theo góc camera, rim sáng 1 phía `#fff3d1` + nội khối chuẩn `Video Mẫu`, bóng tiếp đất gọn và **0% cắt xuyên vật cản**.
> - **Tiết kiệm token:** Đọc file này + [API-THREE3D.md](../dung-phim-pantheon/references/API-THREE3D.md). Chỉ mở thêm đúng 1 skill con `threejs-*` khi cần hiệu ứng nâng cao (`threejs-postprocessing`, `threejs-lighting`, `threejs-shaders`). Tra nhanh hàm qua `.venv-graphify/bin/graphify query "<từ khóa>"`.

---

## 1. Luật Bắt Buộc 5 Tầng Chiều Sâu 2.5D (CẤM Khoảng Trống Lớn · CẤM Khối Qua Loa)

Mọi phân cảnh 2.5D Three.js **BẮT BUỘC** dựng đủ 5 tầng Z trước khi render — thiếu bất kỳ tầng nào = **FAIL, dựng bổ sung ngay**:

1. **Tầng 1 — Hậu cảnh xa (`Z = -50..-24`):** Vòm trời gradient + mây 3D trôi (`createStage3D`), dãy đồi xanh mềm uốn lượn, đường chân trời thành phố hoặc dãy nhà lân cận. **CẤM** để đồng cỏ phẳng trống nối thẳng ra chân trời.
2. **Tầng 2 — Vành đai bao quanh (`Z = -18..-2`):** Hàng rào gạch-sắt (`buildFenceSection3D`), dãy nhà hàng xóm (`buildHouse3D`), hàng cây xanh nhiều tầng (`buildTree3D`) ôm trọn 2 bên khuôn viên để khi camera lia/orbit không bao giờ lộ khoảng trống rỗng.
3. **Tầng 3 — Kiến trúc trọng tâm siêu chi tiết (`Z = -8..+2`):** Công trình chính bo cạnh mềm (`roundedBoxGeo`, `pitchedRoofGeo` — **CẤM `BoxGeometry`**), tường gạch/ngói texture PBR dịu (`makeBrickMat`, `makeShingleMat`), cửa sổ 2.5D có rèm & bồn hoa (`buildDetailedWindow25D`), cửa chính khung gỗ + tay nắm đồng + bậc tam cấp, ống thoát nước, đồng hồ/biển hiệu sắc nét.
4. **Tầng 4 — Tiểu cảnh sống động & Diễn viên 2.5D (`Z = +2..+9`):**
   - Tiểu cảnh dày vừa mắt: bảng tin nhiều poster (`buildBulletinBoard3D`), máy bán nước phát sáng (`buildVendingMachine3D`), giá xe đạp + xe đạp (`buildBikeRack3D`), ghế gỗ (`buildBench3D`), thùng rác (`buildTrashBin3D`), đèn đường (`buildLampPost3D`), bụi hoa (`buildBush3D`), lá rụng trên nền gạch, xe bo cong (`buildCar3D`).
   - Nhân vật chính & quần chúng đặt qua `createActor25D` + `updateActor25D(..., { setMeta })` — tự khớp cao độ `groundY` và tự né vật cản `obstacles`.
5. **Tầng 5 — Tiền cảnh đóng khung & Không khí (`Z = +10..+14`):** Tán cây 2 bên viền khung + hạt bụi nắng / cánh hoa trôi nhẹ (`buildFloatingMotes3D`) tạo cảm giác điện ảnh 2.5D sâu hút mắt.

---

## 2. Hàm Sẵn Có Trong `three3d.js` (`env/diorama25d.js`)

- **Bối cảnh mẫu 5 tầng hoàn chỉnh:** `buildDioramaSchool25D(scene, { title })` → trả về `{ group, obstacles, groundY, update(t) }`.
- **Tiểu cảnh chi tiết lắp ghép cho mọi bối cảnh mới:**
  - `buildFenceSection3D({ length, x, z, rotY })` — hàng rào gạch + song sắt đầu tròn + trụ cột.
  - `buildDetailedWindow25D(w, h, { hasFlowers })` — cửa sổ kính có rèm phòng bên trong + vệt nắng chéo + bậu hoa.
  - `buildBulletinBoard3D({ x, z, rotY })` — bảng tin gỗ mái ngói + 6 tờ thông báo màu sắc.
  - `buildVendingMachine3D({ x, z, rotY, bodyCol })` — máy bán nước bo tròn + mặt trưng bày lon nước.
  - `buildBikeRack3D({ x, z, rotY })` — giá để xe đạp + 2 xe đạp học sinh.
  - `buildTrashBin3D({ x, z })` — thùng rác công viên bo tròn.
  - `buildFloatingMotes3D(scene, { count, col, spreadX, spreadY, spreadZ })` — bụi nắng / cánh hoa bay lơ lửng theo `t`.
- **Máy quay 2.5D/3D khuyến nghị (`cam3d.js`):**
  - Toàn cảnh mở đầu: `cam3DEstablishTiltReveal`, `cam3DEstablishFlyover`, `cam3DPushIn`.
  - Bay vòng 2.5D quanh nhân vật: `cam3DOrbit` (biên độ xoay mượt `±25°..±70°` để parallax 5 tầng Z tách lớp cực rõ mà nhân vật 2.5D xoay mượt 360° không bị gãy góc).

---

## 3. Quy Trình Kiểm Tra & Render
1. Kiểm tra tĩnh: `node channels/pantheonif/bo-cong-cu/three3d/check-scene-3d.mjs <file-scene.tsx>` *(báo ngay nếu lỡ dùng `THREE.BoxGeometry` hoặc import sai)*.
2. Xuất ảnh tĩnh kiểm tra **Gatekeeper 7/7** (bắt buộc soi đủ 5 tầng chiều sâu Z, 0 khoảng trống lớn, 0 cắt xuyên chân/bậc thềm, rim sáng nhân vật rõ).
3. Render Remotion WebGL: `npx remotion render src/index.ts <CompId> out.mp4 --gl=angle`.
