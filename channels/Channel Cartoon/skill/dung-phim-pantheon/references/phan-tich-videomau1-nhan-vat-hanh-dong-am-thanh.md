- ngày: 2026-12-02
- loại: phân tích nhân vật, hành động & âm thanh
- nguồn: `/Users/user/Downloads/videomau1/` (`video.mp4`, `sound.m4a`, `What-If-You-Could-Teleport_en.srt` — `1920x1080`, `30fps`, `520.85s`)
- tags: `pantheonif`, `nhân vật`, `hành động`, `biểu cảm`, `âm thanh`, `videomau1`
- tóm tắt 1 dòng: Phân tích 100% phong cách thiết kế nhân vật, 4 trạng thái bàn tay, 9 biểu cảm (thêm grit/shock/laugh), 8 hành động toàn thân mới và chuẩn âm thanh -14 LUFS không khoảng lặng chết từ videomau1.

# Phân tích Nhân vật, Hành động & Âm thanh từ `videomau1` ("What If You Could Teleport")

Đối chiếu trực tiếp trên 32 khung hình toàn video, 12 khung hình 1080p cận cảnh hành động, file âm thanh `sound.m4a` và phụ đề `.srt` (`212` câu, `860` từ).

---

## 1. Thiết kế Nhân vật & Khối 3D (Bám sát 100%)

1. **Đầu cầu & Viền sáng phản chiếu (`crispRim`):**
   - Đầu hình tròn xanh-than tối (`#0d0f16` → `#222533`), không dùng viền đen.
   - **Viền sáng chỉ nằm ở 1 phía đón sáng** (không có halo neon nhòe): dày `~2–3px` ở cảnh trung/toàn (`ox: -2.2`), `~4–5px` ở đại cận mặt; màu ăn theo nguồn sáng môi trường (vàng nắng, cam đào hoàng hôn `#f5b884`, kem sáng ngoài trời).
   - **Cổ ngắn tách nhẹ khỏi áo**, đặt trong vòng cổ áo hình elip; góc sau lưng (`back: true`) vẽ rõ mũ hoodie sau gáy, vành mũ và mảng tóc lưng.
2. **Trang phục có micro-texture:**
   - Áo len dệt họa tiết chữ `v` lặp mờ + bo tay/gấu kẻ sọc dọc (`ribbedCuff`), túi ngực đựng điện thoại.
   - Áo hoodie có 2 dây rút trắng, túi kangaroo, tai nghe choàng cổ (`neckPhones`).
   - Ống quần có vệt sáng mảnh gãy góc tự nhiên theo khớp gối.

---

## 2. Biểu cảm Khuôn mặt (Bổ sung đủ 9 trạng thái trong `parts/head.js`)

| Biểu cảm (`expr`) | Cách vẽ chuẩn `videomau1` | Khi nào dùng |
|---|---|---|
| `calm` | Mắt tròn trắng + đồng tử đen, mày ngang, miệng gạch ngang | Nói chuyện bình thường, lắng nghe |
| `worried` | Mày chếch lên phía trong (`/ \`), miệng gợn nhẹ | Lo lắng, bối rối, suy tính |
| `angry` | Mày chau gắt (`\ /`), mắt sắc | Tức giận, quyết tâm |
| `smile` / `happy` | Miệng cong lên, mắt sáng | Vui nhẹ, hài lòng |
| `laugh` *(mới)* | **Mắt cong `^ ^` dày bo tròn + miệng chữ D lớn trắng sáng** | Cười lớn, khoảnh khắc hạnh phúc / cái kết ấm áp |
| `grit` *(mới)* | **Miệng bầu dục trắng có 4 vạch dọc chia kẽ răng + mày chau gắt** | Chạy trốn, hạ cánh trượt phanh, gắng sức, giật mình |
| `shock` / `gasp` *(mới)* | **Miệng chữ `O` tròn trắng mở lớn** (+ `sweat` bên thái dương) | Bất ngờ, sững sờ khi thấy siêu năng lực |
| `smirk` / `bored` | Mí mắt sụp nửa trên, miệng nhếch lệch | Mỉa mai, thờ ơ, tự tin |
| `talk` | Miệng elip đóng/mở theo `mouthOpen` | Đồng bộ thoại theo âm lượng |

---

## 3. Bàn tay linh hoạt 4 trạng thái & 8 Hành động toàn thân mới (`BODY_POSES`)

Không khóa cứng 1 dáng nắm tay duy nhất; luân phiên 4 kiểu tay tùy hành động:
1. **`open` (Mở 5 ngón xòe):** Vẫy chào (`wave`), giải thích (`sitLean`, `talkGesture`), rơi tự do (`falling`), giữ thăng bằng khi trượt (`skidLand`), chống tay xuống đất (`proneReach`).
2. **`point` (Chỉ trỏ):** Ngón trỏ duỗi thẳng, 3 ngón còn lại gập có đường sáng mảnh tách khớp trên nền tay tối.
3. **`hold` / `grip` (Cầm vật / Nắm tay):** Ôm cạnh điện thoại/cốc cà phê hoặc nối 2 bàn tay của 2 nhân vật tại cùng điểm `grip` (`holdHands`).
4. **`fist` (Nắm tay):** Chạy nhanh (`run`), căng thẳng.

**8 hành động mới đã thêm vào `BODY_POSES` (`motion/acting.js`):**
- `run`: Chạy nhanh nghiêng thân, gối gập sâu (tự động chạy chu kỳ `walkPose(t * 9.5)` trong `poseByAngle`).
- `holdHands`: Nắm tay nhau đi hoặc quay lưng nhìn phong cảnh.
- `sitLean`: Ngồi trên đá/ghế nghiêng thân về trước, tay mở giải thích.
- `falling`: Rơi tự do giữa không trung, 2 tay giơ cao xòe ngón vẫy loạn, 2 chân duỗi bất đối xứng.
- `skidLand`: Hạ cánh trượt phanh, ngả người ra sau, 2 tay dang rộng + gọi `dustPuffs(...)` dưới đế giày.
- `proneReach`: Nằm sấp / trườn vươn 1 tay về trước, 1 tay chống sàn.
- `wave`: Vẫy tay chào (tự động lắc cẳng tay trong `poseByAngle`).
- `headLean`: Nghiêng đầu tựa vào vai/đầu người bên cạnh kết hợp `expr: 'laugh'`.

**3 hiệu ứng hành động & HUD mới đã thêm vào `scene2d.js`:**
- `teleportRings(c, x, y, rx, ry, t, opts)` — vòng năng lượng đồng tâm xanh neon khi dịch chuyển.
- `dustPuffs(c, x, y, count, opts)` — đám bụi trắng xốp dưới chân khi hạ cánh/trượt phanh.
- `statusPill(c, x, y, text, opts)` — thẻ trạng thái ngắn cạnh nhân vật (`LANDED 27 MPH`, `FALLING 28 MPH ↓`, `O2 -40%`).

---

## 4. Phân tích Âm thanh (`sound.m4a`) & Nhịp kể (`.srt`)

| Thông số đo thực tế | Giá trị `videomau1` | Chuẩn áp dụng cho PantheonIF |
|---|---|---|
| **Integrated Loudness** | `-14.13 LUFS` | Master đầu ra đúng `-14 LUFS` (chuẩn YouTube) |
| **True Peak / Max** | `-0.52 dBTP` / `-0.7 dB` | Giới hạn đỉnh ở `-1.0 dBTP` tránh rè |
| **Loudness Range (LRA)** | `5.60 LU` (Mean `-17.8 dB`) | Nén nhẹ giữ thoại & nhạc đều tai, không chênh quá lớn |
| **Khoảng lặng chết (`<-35dB, >0.5s`)** | **`0` lần (`0.0s`)** | **Cấm để khoảng lặng chết:** luôn có nền môi trường (`ambience.py`) + nhạc nhẹ chạy xuyên suốt |
| **Tốc độ lời thoại** | `860` từ / `520.8s` ≈ **`99 WPM`** | Có `26` khoảng nghỉ `>1s` (`13` khoảng `>2s`, max `11.4s`) để **hành động + SFX tự kể chuyện** (tiếng dịch chuyển, trượt chân, gió rơi) |
