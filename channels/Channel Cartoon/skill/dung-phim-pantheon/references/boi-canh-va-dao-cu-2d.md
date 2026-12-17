# Bối cảnh 2D trông như 3D, Vật dụng & Đạo cụ (Chuẩn `mãu 1`, `u3`, `u4`, `u5`)

Tài liệu kỹ thuật rút trực tiếp từ phân tích 4 video mẫu (`1920x1080`, 30fps; xem thêm [phan-tich-boi-canh-video-mau.md](phan-tich-boi-canh-video-mau.md)). Mọi bối cảnh và đạo cụ cho `PantheonIF` (cả Remotion và `lemo-opuscar`) phải tuân theo các nguyên tắc tạo khối, chiều sâu và ánh sáng dưới đây.

**Bổ sung chuẩn 4 video mẫu (`scene2d.js` / `char2d.js`):**
- **Lineless & 2 hệ phối cảnh:** Không viền đen cho kiến trúc/đồ vật; chọn *Front-Ortho 2.5D* (tường sau phẳng + sàn/thảm/cửa hội tụ) hoặc *1-Point/2-Point Perspective* (siêu thị, nhà thi đấu, sân bay).
- **Helper mới có sẵn trong `scene2d.js`:** `wallBanded` (tường 2–3 dải + chair rail + baseboard), `doorwayLight` (cửa mở hé + vệt sáng sàn + hạt bụi), `floorReflection` (phản chiếu dọc mềm trên sàn bóng), `rugPerspective` (thảm hình thang có tua rua), `plantPot` (chậu cây lá oval), `wallArt` (tranh bo matting dày), `buntingFlags` (dây cờ tam giác), `shakerCabinet` (tủ bếp/y tế panel lõm + mặt đá), `chainLinkFence` (hàng rào lưới 45°), `cableCord` (dây sạc rủ võng), `crowdDots` (đám đông khán đài lớn), cùng `spotlightBeams`, `bleachers`, `shelfPerspective`, `attemptBadge`.

---

## 1. Kiến trúc 5 lớp chiều sâu (Depth Layering)

Không dựng cảnh phẳng 1–2 lớp. Mỗi khung hình chuẩn chia thành 5 lớp từ xa tới gần:

1. **Lớp 1 — Ngoại cảnh / Bầu trời ngoài cửa sổ (`cameraDOF` blur `3–6px`):**
   - Hạ độ tương phản, không vẽ chi tiết sắc nét: máy bay, đường băng, xe đẩy, hàng cây, nhà hàng xóm, bầu trời hoàng hôn hoặc trời đêm có chấm sao mờ.
   - Đèn ngoài trời (đèn đường băng, đèn sân) có quầng sáng `radialGradient` mềm.
2. **Lớp 2 — Vách kính & Khung kiến trúc:**
   - **Vách kính lớn (`windowGlass`)**: chia ô bằng thanh khung tối màu, có **2–3 dải phản chiếu chéo ~45°** (`rgba(255,255,255,0.14–0.25)`).
   - **Trụ cột tròn 3D (`pillar3D`)**: tô gradient ngang kiểu hình trụ (**tối nhẹ bên trái → sáng ở 35–40% → tối dần bên phải**) + chân đế nổi + phụ kiện gắn cột (biển `POWER`, ổ cắm 3 chấu, bảng số cổng `C36`).
   - **Trần nhà phối cảnh**: các thanh nan gỗ / xà trần hội tụ về điểm tụ (`VP`) + đèn âm trần hình elip dẹt phát quầng sáng xuống sàn.
   - **Tường nội thất**: có **phào chỉ chân tường (wainscoting)**, giấy dán tường sọc dọc mờ, rèm cửa xếp nếp sọc dọc 2 bên cửa sổ.
3. **Lớp 3 — Sàn nhà phối cảnh 1 điểm tụ & phản chiếu mềm:**
   - **Sàn gạch / đá (`floorGrid`)**: các đường dọc hội tụ về điểm tụ giữa/lệch, các đường ngang thưa dần khi tiến gần camera.
   - **Sàn gỗ / thảm**: thảm hình thang theo phối cảnh sàn, họa tiết hình thoi/caro thu nhỏ dần theo chiều sâu.
   - **Phản chiếu sàn**: bóng phản chiếu dọc mềm (`alpha 0.08–0.15`) dưới cột trụ, quầy lễ tân, ghế chờ; thêm vạch kẻ sàn (vạch vàng an toàn) hoặc ổ cắm âm sàn.
4. **Lớp 4 — Đồ nội thất, Vật dụng & Đạo cụ 2.5D (xem Mục 2):**
   - Tất cả vật dụng đứng trên sàn đều phải có **bóng tiếp xúc (`castGroundShadow`)** hướng ngược với nguồn sáng chính.
5. **Lớp 5 — Tiền cảnh, Ánh sáng & Không khí:**
   - **Tiền cảnh**: khung tay cầm điện thoại POV, thùng carton sát mép khung hình hoặc góc bàn cận cảnh.
   - **God rays (`godRays`)**: dải ánh sáng xiên `rgba(255,225,175,0.08–0.16)` tỏa từ cửa sổ hoặc đèn chùm xuống phòng.
   - **Vignette (`vignette`)**: tối nhẹ 4 góc (`0.22–0.38`) để gom ánh nhìn vào nhân vật trung tâm.

---

## 2. Quy tắc tạo khối 2.5D cho Vật dụng & Đạo cụ

**Tuyệt đối không vẽ vật dụng bằng một hình chữ nhật phẳng một màu.** Mọi đồ vật phải thể hiện **ít nhất 2–3 mặt sáng/tối tách biệt** (chênh độ sáng 15–25%) và chi tiết bề mặt:

| Loại vật dụng | Cấu trúc khối 2.5D & chi tiết bắt buộc |
|---|---|
| **Thùng carton / Hộp (`box3D`)** | Mặt trước sáng + mặt cạnh bên tối hơn `18–22%` + băng keo dán dọc giữa nắp (`#d8c29d`) + chữ in nghiêng nhẹ theo mặt (`BOOKS`, `KITCHEN`). |
| **Hộp bánh / Hộp quà** | Thấy 3 mặt (trên sáng nhất, trước trung tính, cạnh tối) + dây ruy-băng chữ thập + tem/con dấu tròn màu nổi ở mặt trước. |
| **Quầy lễ tân / Bàn làm việc** | Mặt bàn trên vươn ra nhẹ, tạo **dải bóng đổ ngang** ngay dưới mép bàn lên thân quầy; thân quầy có sọc gỗ dọc hoặc bảng tên (`C40`). |
| **Cửa hàng đóng cửa** | Cửa cuốn gồm nhiều nan ngang xếp tầng (`alpha 0.15–0.25`) + biển hiệu màu phân biệt trên đầu (`BAGEL BAR`, `FIELD BOOKS`) + bảng `CLOSED` treo giữa cửa. |
| **Bàn ăn & Đồ ăn** | Khăn trải bàn rủ 3 mặt có nếp gấp dọc nhẹ + chữ/họa tiết bám theo mặt phẳng phối cảnh bàn; chân bàn gỗ có mặt sáng/tối; đĩa elip có vành + món ăn xếp lớp; tủ kính phía sau có vệt kính chéo. |
| **Đồ điện tử & Thiết bị** | Điện thoại/tablet có viền bo góc dày + màn hình sáng + header/card UI rõ ràng. Máy quét/in thẻ có thân vát nghiêng, khe ra giấy, màn hình hiển thị chữ (`SCAN`, `PASSES`, mã chấm pixel) + đèn LED nhỏ. |
| **Biển báo treo trần & Đồng hồ** | Hai thanh treo mảnh nối lên trần, bảng bo góc 2 tông màu, badge trạng thái nổi (`DELAYED` màu cam), đồng hồ số LED đỏ/xanh. |
| **Trạm sạc, Ổ cắm & Dây cáp** | Ổ cắm có khung bo tròn + 2 khe dọc + lỗ tiếp địa; dây sạc/dây điện vẽ bằng `bezierCurveTo` rủ mềm xuống sàn, đầu phích cắm bo tròn. |
| **Xe cộ (`car3D`)** | Bóng đổ gầm xe + thân xe gradient 2 tông + đường gân hông + cản trước/sau + kính chắn gió `windowGlass` phản chiếu 45° + đèn pha/hậu + 2 bánh xe có vòm tối, lốp và mâm hợp kim. |
| **Thiết bị điện tử (`device3D`)** | Cạnh dày 3D tối hơn 35%, viền bezel bo góc, màn hình gradient + phản chiếu kính chéo, nút/camera, đèn LED trạng thái và chân đế (nếu là màn hình). |
| **Máy móc / Tủ thiết bị (`machine3D`)** | Khối hộp 3 mặt sáng/tối + bóng tiếp xúc sàn + bảng điều khiển tối + màn hình nhỏ + nút nhấn + đèn LED + 4 khe tản nhiệt sọc ngang. |

---

## 3. Ánh sáng & Viền nhân vật đồng bộ với Bối cảnh (Hợp lý, không quá lố)

1. **Độ dày & cường độ viền sáng phản chiếu (chuẩn 4 video mẫu):**
   - **Cấm viền dày kiểu sticker (`5–7px`) hoặc halo neon phát sáng quanh toàn thân (`12px`).**
   - Viền sáng chính (`crispRim`) dày **`4.6–5.0px`** (`ox: -4.8, oy: -2.2`, `alpha: 0.94`, vẽ 2 bước để kín góc nhọn), tập trung ở **cạnh đón sáng**.
   - Viền phụ ngược sáng (`backCol`) giữ mảnh (`backOx: 2.6, backOy: 1.1`, `alpha: 0.28–0.32`).
   - `doubleRim` dùng thông số rõ nét (`w: 4.4, off: 2.8, alpha: 0.90, coolAlpha: 0.34, glowAlpha: 0.24`).
2. **Một nguồn sáng chính cho cả cảnh:**
   - Nếu cửa sổ / đèn trần nằm bên **phải**: `crispRim` nằm bên **phải** nhân vật (`ox: +2.2`), và bóng đổ sàn (`castGroundShadow`) ngả nhẹ sang **trái**.
   - Nếu đèn nằm bên **trái**: `crispRim` nằm bên **trái** (`ox: -2.2`), bóng đổ ngả sang **phải**.
3. **Tạo khối 3D cho nhân vật:**
   - **Đầu cầu (`headBall`):** Gradient cầu lệch tâm hướng sáng (`-0.22R, -0.26R`) + cung phản chiếu mảnh bên trong rìa đón sáng (`alpha 0.16`).
   - **Thân, tay & chân:** `crescent` tối ngược sáng, nếp khuỷu tay khi gập, vệt sáng mảnh dọc mép trước đùi gãy góc tại gối xuống vòm giày chữ D.
4. **Nhiệt độ màu đồng bộ:**
   - Nội thất ấm (đèn chùm, hoàng hôn): `crispRim` màu kem vàng ấm `#ffecd0` / `#ffd996`, kết hợp `godRays` vàng dịu.
   - Không gian đêm / sân bay lạnh: `crispRim` màu trắng kem `#fff0dc` ở hướng đèn và viền phụ xanh lạnh `rgba(175,205,255,0.18)` ở phía ngược sáng; sân khấu tím dùng `#d8b8ff`.

---

## 4. Checklist kiểm tra bối cảnh & đạo cụ trước khi render

- [ ] Bối cảnh đã đủ lớp xa – giữa – gần (ngoại cảnh mờ DOF, vách kính/cột trụ, sàn phối cảnh, đồ vật 2.5D, ánh sáng/vignette)?
- [ ] Tất cả hộp, quầy, bàn, tủ, ghế đều có ít nhất 2–3 mặt sáng/tối và bóng đổ tiếp xúc dưới sàn (không phẳng bẹt, không lơ lửng)?
- [ ] Vách kính/tủ kính đã có vệt phản chiếu chéo 45° (`windowGlass`)?
- [ ] Hướng `crispRim` trên nhân vật và hướng `castGroundShadow` dưới sàn đã khớp cùng một nguồn sáng với đèn/cửa sổ trong phòng?
- [ ] Đạo cụ cầm tay (điện thoại, thẻ, hộp, chai nước…) đủ to để đọc rõ và có chi tiết nhận diện (tem, nhãn, màn hình, viền)?

---

## 5. Góc quay, Nhịp cắt cảnh & Tốc độ chuyển cảnh (Chuẩn `u4.mp4`)

Đo thực tế trên 45 giây đầu của `u4.mp4` ghi nhận **34 cú cắt cảnh** (trung bình **~1.3 giây / shot**). Sự cuốn hút đến từ việc **luân phiên liên tục 6 kiểu góc máy** theo nhịp 3 tầng thay vì giữ một góc cố định:

### 5.1. Bảng 9 góc quay bắt buộc luân phiên (kèm chuyển động trục Z 3D)

| Kiểu góc quay | Tỉ lệ khung & bố cục | Khi nào dùng |
|---|---|---|
| **1. Toàn cảnh kiến trúc (Wide Establishing)** | Nhân vật cao ~22–30% khung (tối đa ~30% / 324px, ngoại trừ góc zoom/scale focus); thấy rõ trần, cột trụ, biển báo, quầy và sàn phối cảnh. | Mở đầu phân đoạn mới hoặc khi nhân vật chạy/di chuyển qua không gian rộng. |
| **2. Trung cảnh nhóm / Hàng ghế (Medium Group)** | 2–4 người ngồi/đứng cùng mặt phẳng Z, có tương tác đạo cụ (hộp, vé, điện thoại). | Đối thoại chính, cảnh đám đông phản ứng, cảnh chờ đợi. |
| **3. Over-the-Shoulder / Lưng tiền cảnh** | 1 người quay lưng hoặc đứng bán nghiêng sát mép trái/phải, hướng nhìn vào nhân vật đối diện. | Tạo chiều sâu hội thoại 2–3 người, tránh cảnh xếp hàng ngang. |
| **4. Cận mặt lệch 1/3 + DOF (`cameraDOF`)** | Nhân vật chính sắc nét ở 1/3 khung, đám đông/hậu cảnh phía sau làm mờ `3–6px`. | Nhấn mạnh cảm xúc gương mặt hoặc lời thoại quan trọng giữa chốn đông người. |
| **5. POV bàn tay + Màn hình / Thiết bị** | Hai bàn tay từ mép dưới khung đưa lên cầm điện thoại/quét thẻ, hậu cảnh mờ `DOF`. | Tin nhắn, cuộc gọi, quét vé, kiểm tra đồng hồ/thông báo. |
| **6. Top-down Flatlay (Nhìn thẳng từ trên xuống)** | Camera vuông góc mặt bàn gỗ, thấy 2 bàn tay đặt lên sách/hợp đồng/vé/điện thoại. | Đọc manh mối, tra điều khoản, soi vật chứng. |
| **7. Góc quay từ phía sau lưng (`back` / Follow Back)** | Camera đặt sau lưng nhân vật (`back: true` hoặc tóc lưng/lưng áo phủ kín), hướng nhìn về phía trước mặt nhân vật. | Nhân vật bước vào không gian lớn, đối diện đám đông, hoặc rời đi đầy kịch tính. |
| **8. Đi tới / đi lui theo chiều sâu 3D (Trục Z)** | Dùng `worldToScreen({ x, y, z })` hoặc `walkZ(...)`: `z` giảm → nhân vật lớn dần tiến sát ống kính; `z` tăng → nhỏ dần đi sâu vào cảnh. | Tránh cảnh chỉ đi ngang 2D trái–phải; tạo cảm giác không gian 3D thật khi tiến lại gần hoặc bỏ đi. |
| **9. Xoay người & nhìn qua nhìn lại (`turnState`, `turnCycle`)** | Nhân vật xoay mượt qua các góc `-1 ↔ 0 ↔ +1`, đầu (`headTurn`) quay trước thân (`leadHead`) để liếc trái/phải. | Quan sát xung quanh, tìm người, cảnh giác, hoặc phản ứng với tiếng động từ 2 phía. |

### 5.2. Tốc độ & Nhịp chuyển cảnh 3 tầng (Cut Pacing)

- **Nhịp cao trào / Phản ứng liên hoàn (`0.4s – 0.9s / shot`):** Cắt nhanh liên tiếp 3–4 shot ngắn giữa *hành động tay (bấm nút / giật mình) → cận mặt phản ứng → màn hình/vật chứng → toàn cảnh hệ quả*.
- **Nhịp hội thoại / Kể chuyện chuẩn (`1.2s – 2.2s / shot`):** Đổi góc máy mỗi 1–2 câu thoại (ví dụ: Trung cảnh → Over-the-shoulder → Cận mặt người nghe → POV điện thoại). **Không giữ một góc máy quá 3 giây** nếu không có chuyển động lớn.
- **Nhịp thở / Thiết lập không gian (`3.0s – 4.5s / shot`):** Chỉ dùng cho cảnh toàn thiết lập bối cảnh mới hoặc cảnh chạy/di chuyển dài có máy quay lia theo (`camera pan`).

### 5.3. Quy tắc nối cảnh mượt (Cut Continuity)

- **Chuyển cảnh bằng hành động (Match on Action):** Cắt ngay ở giữa động tác (tay đang đưa điện thoại lên → cắt sang POV cận màn hình; nhân vật đang quay đầu → cắt sang góc Over-the-shoulder).
- **Xen kẽ cỡ cảnh (Shot Size Contrast):** Sau **Toàn cảnh** hoặc **Trung cảnh** hãy cắt vào **Cận / POV / Top-down** rồi mới trả về **Trung cảnh** — tránh cắt 2 shot liên tiếp có cùng cỡ cảnh và cùng góc nhìn.
- **Mỗi cú cắt đổi ít nhất 1 yếu tố:** đổi cỡ cảnh, đổi góc nhìn (chính diện ↔ ngang ↔ top-down ↔ POV), hoặc đổi tiêu điểm DOF.

### 5.4. Bộ script quay khung dựng sẵn (`cam2d.js`)

Dùng sẵn module [cam2d.js](../../../../channels/pantheonif/bo-cong-cu/nhan-vat-2d/cam2d.js) thay cho việc viết lại logic camera ở từng scene:
- `PACING` & `SHOT_PRESETS`: 3 tầng nhịp (`burst`, `dialogue`, `establish`) và 6 góc quay (`wide`, `medium`, `ots`, `closeThird`, `pov`, `topdown`).
- `buildShotTimeline(beats, fps)` & `evalTimeline(timeline, frame)`: chia nhịp cắt cảnh tự động.
- `applyCamera(ctx, W, H, cam)`, `camDolly(...)`, `camFollow(...)`, `camFocusHead(...)`, `camShake(...)`: đẩy/kéo, bám nhân vật, cận mặt 1/3 không cắt đầu, rung máy không xoay nghiêng khung.
- `drawLetterbox(...)`, `drawPOVPhone(...)`: thanh điện ảnh và khung POV cầm điện thoại dựng sẵn.
