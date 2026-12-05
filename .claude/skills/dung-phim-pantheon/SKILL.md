---
name: dung-phim-pantheon
description: Dựng phim hoạt hình 2D trông như 3D cho kênh PantheonIF bằng bộ nhân vật & bối cảnh 2D chuẩn (`char2d.js`, `cam2d.js`, `component-25d`, Remotion). Đã tối ưu tiết kiệm token và cổng kiểm duyệt 7/7 để mọi AI (Claude, Codex, Antigravity) dựng chính xác, không lỗi, không lệch thiết kế. Dùng khi dựng, sửa, tạo shot hoặc render video PantheonIF.
---

# Dựng Phim 2D PantheonIF (Single Source of Truth)

> **Quy tắc tiết kiệm token (BẮT BUỘC cho Claude / Codex / mọi AI):**
> 1. Đọc **DUY NHẤT** file này + [API-NHANH.md](references/API-NHANH.md) trước khi viết code (~3.5k token).
> 2. **KHÔNG** đọc các file phân tích lịch sử (`phan-tich-*.md`, `archive-kit-cu.md`) hoặc đọc hết từng file JS trong `env/` trừ khi thực sự cần sửa nội bộ component.
> 3. Chỉ tra thêm file chuyên sâu theo bảng định tuyến ở cuối khi cần.

---

## 1. Quy trình 5 bước (Không lỗi · Không lệch Skill)

1. **Tra API & chọn component sẵn có:** Mở [API-NHANH.md](references/API-NHANH.md) → chọn sẵn nhân vật (`BO`, `CLEO`, `DIVERSE_CAST`), bối cảnh (`env/*.js`, `component-25d`), máy quay (`cam2d.js`) và động tác (`anim8`, `pickDir8`, `drawSeated`). **Cấm tự vẽ chắp vá bên ngoài** nếu component đã có.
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
   node channels/pantheonif/bo-cong-cu/nhan-vat-2d/check-scene.mjs <file-scene>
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
- **Cleo (chốt 29/11, cập nhật mũ len 05/12/2026):** Preset `CLEO` (`-5%` cỡ so với Bo), `CLEO_OUTFITS.straight`, `CLEO_OUTFITS.vNeck`. Da trắng ngà, tóc sóng dài nâu + kẹp hoa + **mũ len nhỏ cute đội hơi xéo qua 1 bên** (`cuteBeanie: '#f6d6e2'`, có gân len & cục pom-pom, tự lật 360°), cardigan hồng trễ vai + váy xếp ly xanh than co giãn `drawSkirt` (không lộ đùi khi ngồi).
- **Quần chúng & Vai phụ:** Dùng `DIVERSE_CAST`, `TEE_*`, `MOM_APRON`, `withShortSleeve` và `crowdAct` + `worldToScreen` + `crowdLayout`.

---

## 3. CỔNG KIỂM DUYỆT BẮT BUỘC TỪNG PHÂN CẢNH (Gatekeeper 7/7)

Mọi phân cảnh **PHẢI PASS 7/7** trên ảnh kiểm tra tĩnh trước khi đi tiếp:

1. **Bối cảnh 2.5D/3D giàu chi tiết:** Bắt buộc dùng component chuẩn (`env/*.js`, `component-25d/*`, `box3D`, `table3D`, `chair3D`, `pillar3D`, `windowGlass`, `castGroundShadow`, `cameraDOF`). **Cấm** vẽ khối vuông phẳng một màu hay để khoảng trống rỗng vô lý.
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

## 4. Quy tắc tạo Component mới (nếu thực sự chưa có)
- Không vẽ cứng trong file shot. Thêm vào `channels/pantheonif/bo-cong-cu/nhan-vat-2d/env/` (hoặc `parts/`), export lại qua `char2d.js`, tham số hoá màu/trạng thái/`t`, rồi cập nhật 1 dòng vào [API-NHANH.md](references/API-NHANH.md).

---

## 5. Bảng định tuyến tài liệu (Chỉ mở khi thực sự cần)

| Khi cần tra | Mở file |
|---|---|
| Danh sách hàm, tham số, preset, 33 bối cảnh | [API-NHANH.md](references/API-NHANH.md) *(đọc đầu tiên)* |
| Bảng chi tiết 8 góc `DIR8`, công thức `(Δx, Δz)`, váy co giãn `drawSkirt` | [quy-tac-dung-va-kiem-tra.md](references/quy-tac-dung-va-kiem-tra.md) |
| Phối cảnh 5 lớp 2D-như-3D, `cam2d.js`, đạo cụ 3D | [boi-canh-va-dao-cu-2d.md](references/boi-canh-va-dao-cu-2d.md) |
| Đạo diễn tương tác 4–5 nhịp, quần chúng 3 tầng, nhịp cắt | [dao-dien-tuong-tac-va-nhip-cat.md](references/dao-dien-tuong-tac-va-nhip-cat.md) |
| Thông số giải phẫu chi tiết nhân vật 2D | [nhan-vat-2d.md](references/nhan-vat-2d.md) |
| Quy trình phim kit cũ (chỉ lịch sử) | [archive-kit-cu.md](references/archive-kit-cu.md) |
