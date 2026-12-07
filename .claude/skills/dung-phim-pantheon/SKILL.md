---
name: dung-phim-pantheon
description: Dựng phim hoạt hình cho kênh PantheonIF với chuẩn mới **Bối cảnh 3D thật bằng Three.js bo cạnh siêu chi tiết (0 khối góc vuông thô) + Nhân vật 2.5D chuẩn `char2d.js`** (`three3d.js`, `cam3d.js`, `createActor25D`, Remotion), đồng thời hỗ trợ đầy đủ bộ 2D/2.5D (`char2d.js`, `cam2d.js`). Tối ưu tiết kiệm token và cổng kiểm duyệt 7/7 để mọi AI (Claude, Codex, Antigravity) dựng chính xác, không lỗi, không lệch thiết kế.
---

# Dựng Phim 3D Three.js + Nhân Vật 2.5D PantheonIF (Single Source of Truth)

> **Quy tắc tiết kiệm token (BẮT BUỘC cho Claude / Codex / mọi AI):**
> 1. **MẶC ĐỊNH MỌI VIDEO MỚI DÙNG BỐI CẢNH 3D THREE.JS + NHÂN VẬT 2.5D:** Đọc file này + [API-THREE3D.md](references/API-THREE3D.md) (và tra nhanh nhân vật/động tác ở [API-NHANH.md](references/API-NHANH.md) khi cần, tổng ~3.5k token). Chỉ mở thêm 1 skill con `threejs-*` khi thực sự cần hiệu ứng nâng cao (shader, postprocessing, lighting đặc biệt).
> 2. **KHÔNG** đọc các file phân tích lịch sử (`phan-tich-*.md`, `archive-kit-cu.md`) hoặc đọc hết từng file JS trong `env/` trừ khi thực sự cần sửa nội bộ component.
> 3. **Tra cứu nhanh qua Graphify (tiết kiệm tối đa token):** Khi cần tìm nhanh hàm 3D/2D, skill con `threejs-*` hoặc liên kết giữa tài liệu và code mà không mở nguyên file dài, chạy `.venv-graphify/bin/graphify query "<từ khóa>"` (chỉ mục đã lập tại `graphify-out/`). Chỉ tra thêm file chuyên sâu theo bảng định tuyến ở cuối khi cần.

---

## 1. Quy trình 5 bước (Không lỗi · Không lệch Skill)

1. **Tra API & chọn component 3D sẵn có (MẶC ĐỊNH 3D THREE.JS):** Mở [API-THREE3D.md](references/API-THREE3D.md) → dựng bối cảnh 3D thật bằng `createStage3D` + `buildSchoolCampus3D` / `buildSuburbanStreet3D` / `buildCityDowntown3D` / `buildMountainValley3D` (hoặc lắp ghép từ `roundedBoxGeo`, `pitchedRoofGeo`, `makeBrickMat`, `makeShingleMat`, `makePlazaMat`, `makeGrassMat`, `makeWoodMat` — **CẤM `BoxGeometry` góc vuông thô**). Đưa nhân vật 2.5D chuẩn (`BO`, `CLEO`, `CLEO_BERRY`, `CLEO_SKY`, `CLEO_MATCHA`, `CLEO_LAVENDER`, `DIVERSE_CAST`) vào thế giới 3D bằng `createActor25D` + `updateActor25D(..., { setMeta })` và quay bằng `cam3d.js`. *(Chỉ dùng bộ 2D thuần `env/*.js` + `cam2d.js` khi người dùng yêu cầu riêng video 2D.)*
2. **Dựng cảnh theo luật Show, Don't Tell (4–5 nhịp) & Quay phim Điện ảnh (Hạn chế cắt cảnh cứng):**
   - Mọi sự cố/hành động cụ thể phải dựng đủ chuỗi: *Thiết lập (`1.0–1.5s`) → Chạm vật/người (`0.8–1.4s`) → Tác động vật lý đổi trạng thái bối cảnh (`0.6–1.2s`) → Phản ứng 2 người (`1.2–1.8s`) → Quần chúng (`1.0–1.5s`)*.
   - **Ưu tiên Move Camera điện ảnh thay cho cắt cảnh cứng (`cam2d.js`):**
     - **Trong cùng 1 bối cảnh:** Hạn chế cắt cảnh nhảy góc; thay bằng move máy mượt liên tục: **Push-In** (`camPushIn`), **Pull-Back** (`camPullBack`), **Zoom nhanh / Mở rộng bối cảnh nhanh** (`camSnapZoomIn`, `camSnapZoomOut`), **Orbit 2.5D toàn bối cảnh** (`camOrbit` + `orbitLayerX` + `camParallaxLayer`), **One-Take Track** (`camTrackPath` / `camFollow`), **Dolly Zoom Vertigo** (`camVertigo`), **Crane Up/Down** (`camCrane`), **Rack Focus** (`camRackFocus`), **OTS Slide** (`camOTSSlide`), **Peek Reveal** (`camPeekReveal`), **Action Track + Hit-Stop** (`camActionTrack`).
     - **Khi đổi địa điểm/phân cảnh lớn:** Hạn chế hard-cut khô; ưu tiên chuyển cảnh điện ảnh qua `renderTransition`: **Vuốt cảnh Whip-Pan** (`drawSwipeTransition`), **Vật tiền cảnh lướt qua** (`drawForegroundWipe`), **Zoom-Through** (`drawZoomTransition`), **Match-Action nối khớp hướng đi** (`drawMatchTransition`), hoặc **Cross-Dissolve** (`drawCrossDissolve`).
     - **Hồi ức / Giấc mơ / Tua lui thời gian (giúp người xem hiểu ngay lập tức):** Bắt buộc dùng đúng chuyển cảnh + lớp màu nhận diện: **Tưởng nhớ/Flashback** (`drawMemoryTransition` — push-in vào nhân vật + lóe sáng vàng kem ấm + `drawMemoryGrade('memory')`), **Giấc mơ/Tưởng tượng** (`drawDreamTransition` — sóng sương tím-xanh bồng bềnh + `drawMemoryGrade('dream')`), **Tua lui thời gian** (`drawRewindTransition` — kéo ngược + sọc quét tua băng `◀◀ REWIND` + `drawMemoryGrade('past')`).
   - Luôn luân phiên Scale `Wide (H 85–117)` ↔ `Medium (H 130–162, trần tối đa ~30% khung / 324px)` ↔ `Close-up (H 210–290 + cameraDOF)`.
   - Thuần code Canvas/Remotion: **CẤM Google Flow/Veo**, **CẤM dùng ảnh tĩnh (PNG/JPEG)** cho hiệu ứng/hiện tượng (lửa, sáng, gió, phép thuật, siêu năng lực, sấm sét…).
3. **Chạy script kiểm tra tĩnh trước khi render:**
   ```bash
   node channels/pantheonif/bo-cong-cu/three3d/check-scene-3d.mjs <file-scene>   # cho scene 3D Three.js (mặc định)
   node channels/pantheonif/bo-cong-cu/nhan-vat-2d/check-scene.mjs <file-scene>  # cho scene 2D/2.5D
   ```
   Sửa hết mọi `[ERROR]` (import sai tên, ảnh tĩnh VFX, trượt chân, ngồi sai hàm, ghi đè chuẩn `BO`) trước khi xuất ảnh.
4. **Cổng kiểm duyệt từng phân cảnh (Gatekeeper 7/7 — BẮT BUỘC xuất still kiểm tra):**
   Xuất ảnh tĩnh các khung mấu chốt của phân cảnh, tự soi đủ **7 tiêu chí** bên dưới. Không đạt mục nào = sửa ngay phân cảnh đó rồi soi lại trước khi qua cảnh mới.
5. **Âm thanh & Render cục bộ:**
   - Master `-14 LUFS`, đỉnh `≤ -1 dBTP`, **0 giây khoảng lặng chết** (`ambience.py` + nhạc nền duck khi có thoại + SFX đúng mốc chạm). Nếu dùng giọng Kokoro 24 kHz → **bắt buộc** `resample_poly(v, 48000, 24000)`.
   - Khi sửa đoạn lỗi của phim đã dựng: **chỉ render lại đúng đoạn đó** và ghép ffmpeg, không render lại cả phim.

---

## 2. Thiết kế Nhân vật đã Chốt (CẤM tự ý thay đổi)

- **Bo (chốt 05/12/2026):** Preset `BO` ([bo-anime-chuan.png](../../../channels/pantheonif/bo-cong-cu/nhan-vat-2d/tham-chieu/bo-anime-chuan.png)). Da kem nâu sáng ấm (`headPalette: ['#f8ebde', '#e2c7b0', '#b8957a']`, `faceInk: '#2d2124'`), tóc anime dấu phẩy gợn sóng xanh đêm (`hair: 'anime'`, `hairCol: '#253b68'`, rẽ ngôi chữ M, lộ tai nhỏ, đủ 360°), cổ ngắn gọn đúng trục cột sống kèm bóng cằm mềm. Áo varsity `#2a2933`, tay áo kem `#efe4cf` tạo khối mềm, bo cam `#e8702a`/`#f07a2a`, chữ `B` + khóa/cúc luôn ở mặt ngực trước; bàn tay `0.22H` đồng tông da.
- **Cleo (chốt 29/11, cập nhật mũ len 05/12/2026):** Preset `CLEO` (`-5%` cỡ so với Bo), `CLEO_OUTFITS.straight`, `CLEO_OUTFITS.vNeck`, và **5 bản đội mũ len trắng 3D** (`CLEO_BEANIE`, `CLEO_MATCHA`, `CLEO_SKY`, `CLEO_BERRY`, `CLEO_LAVENDER`). Da trắng ngà, tóc sóng dài nâu + kẹp hoa, váy xếp ly co giãn `drawSkirt` (không lộ đùi khi ngồi).
- **Quần chúng & Vai phụ:** Dùng `DIVERSE_CAST`, `TEE_*`, `MOM_APRON`, `withShortSleeve` và `crowdAct` + `worldToScreen` + `crowdLayout`.

### Chuẩn Dựng Bối cảnh 3D Three.js + Nhân vật 2.5D (Chốt 07/12/2026 — [API-THREE3D.md](references/API-THREE3D.md))
- **Bối cảnh 3D thật (Three.js — `three3d.js`):** **TUYỆT ĐỐI CẤM** vẽ khối hộp góc vuông sắc (`BoxGeometry`). Mọi kiến trúc, tường, mái, cửa, bậc thềm, ghế, xe bắt buộc dùng `roundedBoxGeo` / `pitchedRoofGeo` bo cạnh mềm kèm texture PBR dịu ít nhiễu (`makeBrickMat`, `makeShingleMat`, `makePlazaMat`, `makeGrassMat`, `makeWoodMat`) để nền sâu mịn, không tranh nét với nhân vật.
- **Nhân vật 2.5D chuẩn `char2d.js` đứng trong thế giới 3D:** Dùng `createActor25D(person, spec, { doubleRimFn: doubleRim })` + `updateActor25D(actor, stage.camera, { x, z, setMeta, facingYaw, pose })` — giữ 100% nét vẽ tinh xảo của Bo/Cleo và tự xoay mượt 360° (`front → 3/4 → side → back`) theo góc `stage.camera` khi bay vòng 3D.
- **Tạo khối 3D & nổi bật chuẩn `Video Mẫu`:** Đã tích hợp sẵn trong `actor25d.js`: tạo khối sáng-tối nội khối (`source-atop`), **rim light 1 phía sắc nét `#fff3d1`** (KHÔNG viền đen dày kiểu sticker), bóng tiếp đất AO gọn ôm giày + bóng nắng dịu.
- **Chống cắt xuyên bối cảnh 3D tuyệt đối:** Bắt buộc truyền `setMeta` (`{ groundY(x, z), obstacles }`) từ hàm dựng bối cảnh 3D vào `updateActor25D` để nhân vật tự khớp cao độ sân/bậc thềm (tính cả bevel) và tự né tường/cột/ghế/bụi cây (`resolveObstacles3D`).
- **Render Remotion WebGL:** Luôn render deterministic theo `frame / fps` với `createStage3D` (`preserveDrawingBuffer: true`) và cờ `--gl=angle`; kiểm tra tĩnh bằng `node channels/pantheonif/bo-cong-cu/three3d/check-scene-3d.mjs <file>`.

---

## 3. CỔNG KIỂM DUYỆT BẮT BUỘC TỪNG PHÂN CẢNH (Gatekeeper 7/7)

Mọi phân cảnh **PHẢI PASS 7/7** trên ảnh kiểm tra tĩnh trước khi đi tiếp:

1. **Bối cảnh 3D siêu chi tiết, chuẩn xác & CẤM khoảng trống lớn (ƯU TIÊN SỐ 1 — FAIL = DỰNG LẠI NGAY):**
   - **TUYỆT ĐỐI CẤM** vẽ khối đơn giản qua loa (`new THREE.BoxGeometry` trơn, 1 hình hộp đại diện cho nhà/bàn/ghế/xe) và **TUYỆT ĐỐI CẤM** để khoảng trống lớn đơn điệu (> 20% khung hình chỉ là nền cỏ phẳng, sân gạch trống hay tường trơn).
   - **Bắt buộc lấp đầy đủ 3 lớp không gian (Tiền cảnh · Trung cảnh · Hậu cảnh):**
     - *Tiền cảnh:* bụi hoa, tán cây, cột đèn, hàng rào, ghế gỗ, lan can, bồn cây, đạo cụ gần.
     - *Trung cảnh:* công trình chính có đủ chi tiết kiến trúc thật (gờ chỉ, mái ngói đua mái, ống khói, cửa sổ có khung/bậu/nan kính, cửa chính có khung gỗ + tay nắm + bậc tam cấp, biển hiệu, giá xe đạp, thùng rác, xe bo cong, vạch đường).
     - *Hậu cảnh:* dãy nhà lân cận, hàng rào bao khuôn viên, hàng cây tầng sâu, đường phố hoặc đồi núi/chân trời phía xa — **không bao giờ để nhà/trường đứng trơ trọi giữa mặt phẳng trống**.
   - Mỗi vật thể chính phải cấu thành từ nhiều chi tiết bo cạnh (`roundedBoxGeo`, `pitchedRoofGeo`) + texture PBR dịu + bóng đổ thật.
2. **Quần chúng đông, đa dạng & đúng tâm điểm:** Đủ mật độ 3 tầng chiều sâu (công cộng `8–18+`, phố/quán `5–10`, lớp/phòng `4–8`), trộn ngẫu nhiên đứng + ngồi + cầm đạo cụ (điện thoại, sách/vở, ly nước…). Có `eventTime` → cả đám đông quay mặt/mắt chuẩn về đúng `targetX` với độ trễ pha tự nhiên (`crowdAct`).
3. **Chuyển động & góc quay 8 hướng chuẩn (`DIR8` × `ACTIONS_8`) — CẤM slow-motion/trượt & Bánh xe lăn thật:** Dùng `pickDir8(dx, dz, { action })` + `anim8` + `walkPose`/`walkArms` theo quãng đường thực: đi bộ bắt buộc đạt tốc độ thực **`1.15–1.35 m/s`** (chạy `2.4–3.2 m/s`); **CẤM** kéo giãn quãng đường ngắn ra quá nhiều giây (`distance / duration < 0.9 m/s` gây lỗi di chuyển kiểu slow-motion/trượt lơ lửng), luôn tách riêng chặng đi và chặng đứng. Đi ngang X (`|Δx| ≥ 2|Δz|`) dùng `right`/`left`; tiến/lùi chéo Z dùng `frontRight`/`frontLeft` hoặc `backRight`/`backLeft` + `worldToScreen`; đổi hướng có bước đệm (`turnState`/`turnCycle`). **Ô tô di chuyển** bắt buộc truyền `wheelSpin = (x / 0.34) * dir` cho bánh xe lăn thật và dùng góc `front`/`rear` khi máy quay nhìn dọc trục xe đi bám sau nhân vật.
4. **Hướng nhìn chuẩn 180° — KHÔNG cắt xuyên vật thể — Ngồi chuẩn 100%:**
   - Hai người tương tác luôn nhìn đúng trục `Math.sign(targetX - selfX)`, không ngược hướng nhau.
   - Không nhân vật nào cắt/xuyên bàn, ghế, giường, tường, xe.
   - Mọi cảnh ngồi bắt buộc dùng `sitPose` + `sitFit` + `drawSeated` (khóa đáy hông khít `seatY`, giày chạm `groundY`, tách đúng lớp ghế/bàn/tay ở cả góc trước, ngang và `back: true`).
5. **Bám sát 100% Skill & Component có sẵn:** Gọi trực tiếp từ `char2d.js` / `cam2d.js` / `component-25d`, không tự vẽ đè phá chuẩn Bo/Cleo, không biến dạng `perspective`/`dutch` làm mờ ảnh.
6. **Hiệu ứng & Hiện tượng vẽ code vector động — CẤM ảnh tĩnh:** Lửa, ánh sáng, gió, phép thuật, siêu năng lực, sấm sét, khói, tia lửa phải vẽ thuần Canvas vector động theo `t` (lõi sáng + bloom `screen`/`lighter` + hạt + hắt ánh sáng màu lên `crispRim` nhân vật/nền xung quanh).
7. **Tư thế tay tự nhiên, cầm ô chuẩn, chuyển động linh hoạt & Move Camera điện ảnh:**
   - **Tư thế tay nghỉ:** CẤM để nhân vật đứng yên mà gập cứng 2 tay lên cao (`clutch`/`brace`/`holdUp` kéo dài). Mặc định thả tay xuôi tự nhiên và hơi gập khuỷu rất nhẹ (`REST_STAND: [.06, -1.36]`), chỉ đưa 1 tay cử chỉ khi thực sự nói hoặc tương tác đạo cụ.
   - **Case cầm ô:** Bắt buộc dùng `arm: 'umbrella'` + `prop: 'umbrella'`; cán ô vươn cao hẳn qua đỉnh đầu (`top = y - 2.10H`, có tay cầm cong chữ J) để tán ô che tròn phía trên đầu 1–2 người, cấm để tán ô thấp cắt ngang vai/cổ.
   - **Chuyển động & Move Camera:** Kể cả khi chạy voice-over dẫn chuyện, nhân vật phải luôn có chuyển động chủ động (đổi cử chỉ, bước dịch, xoay đầu/liếc mắt, tương tác đạo cụ kèm `breathe`/`blinkWave`). Hạn chế cắt cảnh cứng liên tục — ưu tiên `camPushIn`, `camPullBack`, `camOrbit`, `camTrackPath` trong cùng bối cảnh và `drawSwipeTransition` / `drawForegroundWipe` / `drawZoomTransition` khi chuyển bối cảnh.

---

## 4. Nguyên tắc Hệ thống & Lỗi CẤM Lặp lại (Áp dụng cho mọi video)

1. **Giọng đọc & Phụ đề:** Bản hoàn chỉnh dùng giọng **Kokoro ONNX v1.0** (`voice_kokoro.py`, 48 kHz, tiếng Anh Mỹ); phụ đề luôn tự ngắt đa dòng theo biên khung (`subtitles()`), cấm tràn mép.
2. **Diễn xuất, Biểu cảm & Trạng thái đứng yên:**
   - Khi đang nói (`talking: true`), bắt buộc giữ nguyên biểu cảm mắt/mày/hiệu ứng cảm xúc (`furious`, `seething`, `jealous`, `scared`, `shy`, `sad`, `skeptic`, `proud`, `vein`…), miệng biến thiên theo cảm xúc — cấm reset về mặt trung tính.
   - **Cấm lắc lư vô nghĩa (idle sway)** khi đứng nghe/chờ; cảm xúc cao trào (tức giận, hoảng sợ, bất ngờ…) phải thể hiện rõ qua ngôn ngữ cơ thể (đỏ mặt/gân tức, dậm chân, rung người, cử chỉ tay).
3. **Bối cảnh 3D siêu chi tiết (80–90% thực tế), Logic không gian & Move Camera rõ nét (QUAN TRỌNG NHẤT):**
   - **Độ chi tiết 3D cho MỌI vật thể trong khung hình:** Bất kỳ chi tiết nào xuất hiện trong bối cảnh (kiến trúc, mái dốc phẳng 3D thay cho khối vuông bậc thang, cửa có bản lề xoay mở thật, nội thất/vật dụng đúng công năng phòng, cây cối phân lớp, đường phố & nhà xung quanh…) đều phải vẽ thật chi tiết, có khối 3D và đạt **80–90% độ chân thực**. **TUYỆT ĐỐI CẤM** vẽ đơn giản dạng 2D phẳng, vẽ kiểu khối vuông vuông sơ sài hay để nhiều khoảng trống đơn điệu.
   - **Move Camera nhanh hơn, rõ ràng hơn & có chủ đích:** Mọi chuyển động máy quay (xoay quanh `orbit`, bay từ xa vào gần `approach`, `dollyIn/Out`, `pan`, `crane`, bám theo nhân vật & diễn biến `track`) phải có biên độ và tốc độ đủ rõ để người xem cảm nhận rõ không gian 3D đang chuyển động — tránh move quá chậm/nhỏ như đứng yên; luôn truyền đúng object `{ move: '...' }` trong `cuts`.
   - **Kỹ thuật & Logic không gian:** Phương tiện và vật thể lớn chỉ đặt ở nơi có lối tiếp cận hợp lý (đường phố, bãi đỗ, tầng thượng có đường dốc xe…). Vật trải phẳng trên sàn gạch/caro đặt `bias ≤ -3.5`; khóa biên camera ở không gian hẹp chống cắt xuyên tường/tủ; `l.box()` luôn dùng `#hex` + `{ alpha }` (cấm `rgba(...)`).
4. **Tư thế ngồi, Trang phục góc ngang & Hợp ngữ cảnh:**
   - Ngồi ghế/yên phải căn đáy hông khít mặt ngồi (khi ngồi yên cao > `0.50m` như xe đạp/mô-tô, nâng `floor` tương ứng để vượt trần kẹp `seatHeightPx`), chân chạm sàn/gác chân; ghế xoay ngang dùng `sideChair` đúng chiều tựa lưng và Z-sort chuẩn với bàn/ghế để không cắt xuyên nhân vật.
   - Trang phục/phụ kiện mặc ngoài (váy, tạp dề, áo khoác…) ở góc nghiêng/ngang phải bám đúng mặt phẳng thân người, không lệch trục. Trang phục phải phù hợp hoạt động thực tế (lái xe/vận động mạnh mặc đồ gọn, quần dài; đi xe máy đội mũ bảo hiểm full-face cỡ đủ lớn che kín tóc).
5. **Xen kẽ lớp 3D khi tương tác với phương tiện / người khác:**
   - Khi cưỡi xe hoặc ôm/tựa nhau ở góc ngang, bắt buộc tách lớp trước–sau đúng vật lý: chi phía xa ẩn sau thân xe/người (`hideFarLeg: true`), chỉ chi phía gần đè lên mặt ngoài (lớp tiền cảnh sắp Z ở cùng độ cao `y` với thân người và `z` nhỏ hơn để cánh tay gần luôn phủ đè lên thân áo); tay ôm của người ngồi sau xen kẽ đúng lớp (`nearHidden: true` + vẽ tay gần ở lớp tiền cảnh).
6. **Chuyển động Đạo cụ (Thể thao / Hành động) & Quần chúng:**
   - Đạo cụ đang điều khiển (bóng, vật dẫn/ném…) luôn bám đúng hướng di chuyển và vị trí phía trước tay thuận (cấm trôi ra sau lưng khi đổi hướng); chuỗi động tác phải đa dạng theo tình huống thay vì lặp đơn điệu. Quần chúng luôn nhìn và phản ứng tự nhiên theo diễn biến trung tâm.
7. **Quy trình Render & Quản lý phiên bản:**
   - Khi sửa cục bộ chỉ render lại đúng các segment bị ảnh hưởng rồi ghép ffmpeg; dùng `caffeinate -i` cho render dài; chỉ giữ bản MP4 cuối cùng (xóa bản cũ sau khi xác nhận đạt).

---

## 5. Quy tắc tạo Component mới (nếu thực sự chưa có)
- Không vẽ cứng trong file shot. Thêm vào `channels/pantheonif/bo-cong-cu/nhan-vat-2d/env/` (hoặc `parts/`), export lại qua `char2d.js`, tham số hoá màu/trạng thái/`t`, rồi cập nhật 1 dòng vào [API-NHANH.md](references/API-NHANH.md).

---

## 6. Bảng định tuyến tài liệu (Chỉ mở khi thực sự cần)

| Khi cần tra | Mở file |
|---|---|
| Danh sách hàm 2D/2.5D, preset, 33 bối cảnh | [API-NHANH.md](references/API-NHANH.md) *(đọc đầu tiên khi dựng 2D/2.5D)* |
| **Bộ dựng bối cảnh & nhân vật 3D thật bằng Three.js (`three3d.js`)** | [API-THREE3D.md](references/API-THREE3D.md) *(đọc đầu tiên khi dựng 3D Three.js)* |
| **Nhánh chuyên Bối cảnh 2.5D Siêu Chi Tiết bằng Three.js (Diorama 5 tầng Z)** | [dung-phim-25d-threejs](../dung-phim-25d-threejs/SKILL.md) *(dùng khi muốn bối cảnh 2.5D Three.js dày đặc tiểu cảnh, chi tiết hơn cả 3D thông thường)* |
| **Kỹ thuật Three.js chuyên sâu (13 skill `cloudai-x/threejs-skills`)** | Chỉ mở đúng skill con khi cần: `threejs-geometry`, `threejs-materials`, `threejs-textures`, `threejs-lighting`, `threejs-postprocessing`, `threejs-shaders`, `threejs-animation`, `threejs-loaders`, `threejs-asset-pipeline`, `threejs-performance`, `threejs-fundamentals`, `threejs-interaction`, `threejs-react-three-fiber` |
| Bảng chi tiết 8 góc `DIR8`, công thức `(Δx, Δz)`, váy co giãn `drawSkirt` | [quy-tac-dung-va-kiem-tra.md](references/quy-tac-dung-va-kiem-tra.md) |
| Phối cảnh 5 lớp 2D-như-3D, `cam2d.js`, đạo cụ 3D | [boi-canh-va-dao-cu-2d.md](references/boi-canh-va-dao-cu-2d.md) |
| Đạo diễn tương tác 4–5 nhịp, quần chúng 3 tầng, nhịp cắt | [dao-dien-tuong-tac-va-nhip-cat.md](references/dao-dien-tuong-tac-va-nhip-cat.md) |
| Thông số giải phẫu chi tiết nhân vật 2D | [nhan-vat-2d.md](references/nhan-vat-2d.md) |
| Quy trình phim kit cũ (chỉ lịch sử) | [archive-kit-cu.md](references/archive-kit-cu.md) |
