# PHÂN TÍCH ĐỒ HỌA VIDEO MẪU `u5.mp4` & NÂNG CẤP 2.5D (`01/12/2026`)

**Nguồn phân tích:** `/Users/user/Downloads/Video Mẫu/u5.mp4` (`9:54`, `1920x1080`, `30fps`), đối chiếu trực tiếp qua 9 khung hình đại diện.

---

## 1. Nâng cấp Đồ họa Nhân vật

1. **Tỉ lệ trẻ em / em bé (Baby & Kid Scale):**
   - Tỉ lệ đầu : thân khoảng `1 : 1.1` (đầu to tròn hơn người lớn, chân tay ngắn mập, bàn chân gọn).
   - Chi tiết nhận diện trên đỉnh đầu: **2–3 sợi tóc tơ xoăn mảnh** (`#1b1a2c` có viền sáng mảnh) giúp tạo cá tính ngay cả khi nhân vật không đội mũ/tóc dày.
2. **Kiểu tóc mới cho nhân vật phụ & người lớn:**
   - **Tóc búi cao xoắn ốc (`highBun` — Bác sĩ Maya):** Khối búi tròn đặt trên đỉnh đầu, bên trong có 2–3 nét cong xoắn sáng màu (`+12%`) + **2 lọn tóc mai xoăn nhẹ** ôm thái dương.
   - **Tóc ôm đầu phân mảng sáng-tối:** Không vẽ 1 màu bệt; dùng 1 mảng highlight hình vòng cung lớn ở đỉnh đầu để tạo độ bóng mượt.
   - **Tóc mái rẽ bồng 2 bên:** Chia 2 múi mái cong cân đối cho nhân vật nam/nữ trưởng thành.
3. **Trang phục mới:**
   - **Áo blouse bác sĩ:** Vạt mở 2 bên lộ áo thun màu nổi bên trong + đường cổ chữ V.
   - **Áo cardigan mở cúc:** Thân ngoài xanh rêu/be lộ áo thun trắng bên trong.
   - **Đầm dạ hội / dự tiệc:** Váy dài chạm gấu, thắt eo nhẹ + hoa tai tròn trắng.
4. **Rim light đổi màu theo ánh sáng sân khấu:**
   - Thay vì luôn dùng trắng/vàng, ở cảnh sân khấu ánh tím/xanh (`homecoming`), `crispRim` chuyển sang **tím neon nhạt (`#d8b8ff`)** để nhân vật hòa vào không khí ánh sáng thật của phòng.

---

## 2. Nâng cấp Bối cảnh & Đạo cụ 2.5D

Đã bổ sung trực tiếp 4 helper mới vào `channels/pantheonif/bo-cong-cu/nhan-vat-2d/env/scene2d.js` (và export qua `char2d.js`):

1. **`spotlightBeams(c, beams, opts)` — Chùm tia đèn sân khấu hình nón:**
   - Các dải sáng hình thang xiên từ trần quét chéo xuống sàn gỗ (`rgba(255,245,255,0.14)`), tạo vùng giao sáng rực rỡ và chiều sâu sân khấu.
2. **`bleachers(c, x, y, w, h, opts)` — Khán đài bậc thang hội trường:**
   - Tạo các tầng ghế bậc thang tối dần theo chiều sâu phía sau sân khấu/máy chiếu.
3. **`shelfPerspective(c, x, y, w, h, opts)` — Kệ siêu thị phối cảnh 1 điểm tụ:**
   - Hai dãy kệ hàng chạy tụ sâu về tâm khung hình (`VP`), các sản phẩm nhiều màu trên kệ thu nhỏ dần theo phối cảnh, kết hợp biển treo trần giảm giá (`10 FOR $10`) và đèn tuýp chạy dọc trần.
4. **`attemptBadge(c, x, y, num, opts)` — HUD đếm Attempt:**
   - Badge chữ đậm viền tối + số lớn màu xanh chanh/vàng ở góc trên-trái, dùng cho các kịch bản phong cách `ironic-drama`.
5. **Nội thất phòng khám & phòng khách:**
   - Treo bảng biểu đồ có chữ đọc được rõ (`BY 9 MONTHS / BY 1 YEAR`), kệ đồ có nhãn tên nhân vật (`NORA`, `THEO`), thảm họa tiết hình thoi nằm theo phối cảnh sàn.

---

## 3. Quy tắc hoạt động Tay & Chân qua 3 góc nhìn (`person.js` + `acting.js`)

Đối chiếu `u4.mp4` và `u5.mp4` qua 3 góc máy:

| Góc nhìn | Chân (`legs.js`) | Tay (`person.js` + `acting.js`) |
|---|---|---|
| **Chính diện (`front`, `turn = 0`)** | Hai chân tách đều (`hipGap ≈ 0.165H`), mũi giày choãi nhẹ đối xứng, không chéo nhau. | Hai tay cùng nằm lớp trước thân (`frontArmZone`), buông hơi mở ra hai bên (`sideU ≈ 0.12`), lòng bàn tay hướng vào trong đối xứng (`-a.sd`). |
| **Ngang / Bán nghiêng (`side`/`threeQuarter`)** | Đi bộ: gối chỉ gập về sau khi chân vung; ngồi ghế: đùi ngang `1.48 rad`, cẳng chân vuông góc; ngồi bệt: duỗi chéo `0.32 rad`; bò (`crawl`): gối co sát đất. | Tay gần & tay xa đánh **ngược pha với chân**, khuỷu chỉ gập về trước (`forearm = upper - π/2 + flex`). Ôm vật 2 tay (`holdBox`): tay xa nằm sau vật, tay gần nằm trước vật. |
| **Từ sau lưng (`back: true`)** | Giữ 2 chân tách đều, chân gần/xa đổi độ tối hợp lý. | Phủ kín lớp tóc sau đầu cho mọi kiểu tóc (`short`, `parted`, `bun`, `cap`... — đã vá trong `person.js`), không lộ mái trước hay lưỡi trai ngược. |

**Sử dụng nhanh trong code:** gọi `poseByAngle(poseName, viewAngle, t)` (`stand`, `sitChair`, `sitFloor`, `crawl`, `holdBox`, `talkGesture` × `'front' | 'threeQuarter' | 'side' | 'back'`).

