- ngày: 2026-12-02
- loại: hướng dẫn đạo diễn, tương tác & nhịp cắt cảnh
- nguồn: `/Users/user/Downloads/Video Mẫu/` (`mãu 1.mp4`, `mẫu 2.mp4`/`u4.mp4`, `u3.mp4`, `u5.mp4`) — đo nhịp cắt thực tế 120s đầu + phân tích 4 chuỗi hành động 12 khung
- tags: `pantheonif`, `đạo diễn`, `quần chúng`, `tương tác`, `nhịp cắt`, `show-dont-tell`
- tóm tắt 1 dòng: Bộ luật đạo diễn rút từ 4 video mẫu: chuỗi 5 nhịp cho mọi sự cố (Show Don't Tell), mật độ quần chúng 3 tầng, tương tác vật lý với xe hơi/đạo cụ/nhà cửa, và nhịp cắt 1.8–2.8s kèm zoom/wipe.

# Đạo diễn Tương tác, Quần chúng, Scale & Nhịp Cắt Cảnh (Chuẩn 4 Video Mẫu)

Tài liệu khắc phục trực tiếp 4 điểm yếu khiến phim dựng bằng code bị khô và kém tự nhiên: **ít quần chúng**, **nhân vật ít tương tác với nhau**, **ít chạm vào bối cảnh/xe hơi/đạo cụ**, và **chỉ kể sự việc bằng lời thay vì cho thấy hành động diễn ra**.

---

## 1. Luật "Show, Don't Tell" — Chuỗi 5 Nhịp cho MỌI Sự việc / Hành động

**Cấm tuyệt đối** để nhân vật đứng yên nói/kể lại một sự việc (tai nạn, va chạm, làm đổ đồ, nấu ăn cháy bếp, sửa xe, chạy trốn, trao đồ...). Mọi sự kiện có trong kịch bản **BẮT BUỘC phải được diễn ra trên màn hình bằng chuỗi 4–5 shot liên tiếp**:

| Nhịp | Thời lượng | Góc máy & Scale | Nội dung hình ảnh bắt buộc |
|---|---|---|---|
| **1. Thiết lập & Dấu hiệu (`Setup / Cue`)** | `1.0–1.5s` | Toàn cảnh hoặc Cận tín hiệu (`H ≈ 120px` hoặc cận vật thể) | Thấy rõ bối cảnh, vị trí nhân vật + vật thể sắp tác động (đầu báo khói chớp đỏ `mãu 1`, tháp lon `10 FOR $10` trước xe đẩy `u5`, chiếc xe hơi đậu ở bãi `u3`). |
| **2. Hành động / Lấy đà (`Action`)** | `0.8–1.4s` | Trung cận (`H ≈ 180–220px`) | Nhân vật thực sự cử động chạm vào vật/người (em bé rướn tay đẩy tháp lon `u5`, bàn chân giẫm xuống gần xe `u3`, nhân viên đưa vé qua quầy `u4`). |
| **3. Khoảnh khắc Tác động / Hệ quả vật lý (`Impact`)** | `0.6–1.2s` | Cận vật thể / Điểm chạm (`Close-up`) | **Bối cảnh PHẢI đổi trạng thái vật lý:** lon rơi lăn dưới sàn (`u5`), mặt đường nhựa nứt vỡ quanh bánh xe (`u3`), khe dưới cửa hắt ánh cam + khói luồn ra (`mãu 1`), chữ trên bảng bị gỡ mất (`u3`). |
| **4. Phản ứng Nhân vật & Tương tác 2 người (`Reaction`)** | `1.2–1.8s` | Cận mặt lệch 1/3 + `cameraDOF` hoặc Trung cảnh 2 người | Nhân vật chính đổi biểu cảm mạnh (`shock`, `grit`, `worried`) và **có tương tác vật lý với người bên cạnh** (bà nội vòng tay giữ vai kéo mẹ lại trước bếp cháy `mãu 1`, bố quay lại sốc nhìn em bé `u5`). |
| **5. Phản ứng Quần chúng / Nhân chứng (`Witness`)** | `1.0–1.5s` | Trung cảnh nhóm / Quần chúng | Cắt riêng sang 2–6 người xung quanh chứng kiến (bà cụ quay sang nói nhỏ với mẹ ở siêu thị `u5`, bạn đứng che trán ngước nhìn `u3`, hành khách ngồi ghế ngoái theo người chạy `u4`). |

**Ví dụ áp dụng cho 1 vụ tai nạn / va chạm xe:**
1. *(Toàn cảnh `1.3s`):* Đường phố có 2 xe đang chạy, 4–6 người đi bộ hai bên vỉa hè.
2. *(Cận trong cabin `0.9s`):* Tay nhân vật nắm vô lăng giật mình bẻ lái + mắt mở to `shock`, phố mờ `DOF` ngoài kính chắn gió.
3. *(Cận điểm va chạm `0.7s`):* Bánh xe trượt phanh (`dustPuffs`) + cản xe đâm sầm vào thùng rác/xe khác + `camShake` nhẹ (không xoay khung).
4. *(Trung cảnh hậu quả `1.4s`):* Cửa xe bật mở, nhân vật bước xuống ôm đầu/chỉ tay vào vết móp.
5. *(Quần chúng `1.2s`):* 3–5 người đi đường dừng bước quay lại, 1 người giơ điện thoại quay, 2 người chỉ trỏ trao đổi với nhau.

---

## 2. Quy tắc Xây dựng Quần chúng Đông & Tự nhiên (3 Tầng Mật độ)

Không để cảnh công cộng trống vắng chỉ có 1–2 nhân vật chính. Mật độ tối thiểu theo loại bối cảnh:

| Loại bối cảnh | Số quần chúng tối thiểu | Cách bố trí 3 tầng (Xa – Giữa – Gần) |
|---|---|---|
| **Sân bay / Hội trường / Sân trường / Siêu thị** | **8 – 18+ người** | *Xa (`55–70%` cỡ, mờ `DOF 2–3px`):* người đi bộ kéo vali, cặp đôi nói chuyện. *Giữa:* ngồi ghế chờ, xếp hàng, đẩy xe. *Gần:* lưng/vai người lướt qua mép khung. |
| **Phố / Công viên / Bến xe / Quán ăn** | **5 – 10 người** | 2–3 người đi bộ ngược chiều trên vỉa hè, 2 người ngồi bàn/ghế nói chuyện, 1–2 xe cộ chạy qua. |
| **Phòng học / Văn phòng / Phòng khám** | **4 – 8 người** | 1 người ở phòng chờ sau khung cửa mở mờ `DOF` (`u5`), 3–6 học sinh/đồng nghiệp ngồi bàn làm việc hoặc quay sang thì thầm. |
| **Trong nhà riêng** | **1 – 3 người thân** | Người thân đang làm việc riêng ở hậu cảnh (bà đứng ngoài hành lang `mãu 1`, bố/mẹ nấu bếp `u5`) chứ không đứng chờ thoại. |

- **Luật cá tính hóa (`crowdAct`):** Mỗi quần chúng có `seed`, màu áo, kiểu tóc và hành vi riêng (bấm điện thoại, kéo vali, khoanh tay, gật gù nói chuyện theo cặp). **Chỉ đồng bộ hướng nhìn** khi có biến cố xảy ra.
- **Tương tác giữa các nhân vật:** Luôn ưu tiên **tiếp xúc vật lý hoặc vật trung gian**: đưa–nhận vé/điện thoại/cốc, vịn vai giữ lại, nắm tay, cùng nhìn vào 1 màn hình điện thoại, hoặc đứng thành tam giác giao tiếp (không xếp hàng ngang nhìn thẳng camera).

---

## 3. Tương tác Vật lý với Bối cảnh, Xe hơi & Nhà cửa

Biến bối cảnh thành **đối tượng tương tác sống** thay vì ảnh nền tĩnh:
- **Xe hơi & Phương tiện (`car3D`):**
  - *Trong cabin:* Vẽ góc nhìn từ trong xe thấy vô lăng, 2 tay nhân vật nắm vô lăng, màn hình GPS, cốc cà phê nét căng; đường phố và người bên ngoài kính chắn gió làm mờ `cameraDOF` (`u3`).
  - *Ngoài xe:* Mở cốp xe xếp túi đồ (`u5`), ngồi trên xe điện sân bay có tài xế lái (`u4`), bánh xe quay & thân xe nhún nhẹ khi chạy, hoặc làm nứt mặt đường quanh xe (`u3`).
- **Nhà cửa & Nội thất:**
  - *Cửa & Khẩu độ:* Nhân vật mở cửa bước vào (thấy góc cửa xoay + luồng sáng `doorwayLight` thay đổi), đứng sau quầy lễ tân/bếp, ngồi tựa lưng vào ghế/sofa thật.
  - *Đạo cụ sống:* Điện thoại có màn hình hiển thị đúng nội dung cảnh (`MAYA`, `CALL ENDED`, bản đồ), dây sạc cắm từ ổ điện cột trụ xuống laptop trên sàn (`u4`), xe đẩy siêu thị có túi giấy & phanh chân (`u5`), lon/giấy/đồ vật rơi rớt nằm lại trên sàn ở các shot sau (**giữ liên tục trạng thái bối cảnh**).

---

## 4. Dữ liệu định lượng từ Quét 2.137 Frame (`533–535` frame/video, 100% thời lượng)

Dữ liệu thô lưu tại `research/video/2026-12-02-phan-tich-2137-frame-video-mau.csv` (đo trên toàn bộ `34,4` phút của 4 video mẫu, tổng cộng **659 cú cắt** và **2.137 khung hình**):

| Video mẫu | Số frame | Cắt cảnh (toàn video) | Nhịp cắt (`avg` / `med` / `P25–P75`) | Tỉ lệ khung Tĩnh (`<2`) | Chuyển động + Cắt (`active+cut`) | Phân bổ Scale (`Wide` / `Med` / `Close`) | Độ giàu chi tiết (`edge`) |
|---|---|---|---|---|---|---|---|
| **`u4` (629.5s)** | **535** | **285** (`27.2/phút`) | **`2.18s`** / `2.10s` (`1.37–2.70s`) | **`0.4%`** | **`91.9%`** | `43.7%` / `43.2%` / `13.1%` | `9.86` |
| **`u5` (594.7s)** | **535** | **208** (`21.0/phút`) | **`2.85s`** / `2.53s` (`1.53–3.57s`) | **`0.0%`** | **`92.9%`** | `24.3%` / `54.1%` / `21.5%` | **`11.22`** |
| **`u3` (508.1s)** | **533** | **133** (`15.7/phút`) | **`3.70s`** / `3.13s` (`1.87–4.97s`) | **`1.7%`** | **`76.9%`** | `44.0%` / `34.7%` / `21.3%` | `8.53` |
| **`m1` (333.5s)** | **534** | **33** (+ zoom/pan nội cảnh) | `9.64s` (cảnh liền) | **`1.7%`** | **`77.2%`** | `31.9%` / `40.0%` / `28.1%` | `10.13` |

### 5 Chuẩn định lượng rút ra cho PantheonIF (Bắt buộc)
1. **Khung hình tĩnh `< 2%` toàn phim (`u5 = 0.0%`, `u4 = 0.4%`):** Không bao giờ để màn hình đứng im! Ngay cả khi không cắt cảnh, phải có chuyển động nhân vật/quần chúng + `camDolly` nhẹ (`1.00 → 1.07×`) hoặc `camFollow`.
2. **Nhịp cắt mục tiêu:** **`21–27 cuts/phút`** (trung bình **`2.0–2.8s/shot`**, `65–82%` số shot dài `≤ 3.0s`, cao trào **`0.5–1.1s/shot`**).
3. **Phân bổ 3 cỡ cảnh cân bằng (không khóa cứng 1 cỡ):**
   - **Wide (Toàn cảnh `H ≈ 85–117px`):** **`30–40%`** thời lượng (thiết lập không gian, đám đông, xe cộ).
   - **Medium (Trung cảnh `H ≈ 130–162px`, trần tối đa ~30% khung / 324px):** **`40–45%`** thời lượng (tương tác 2–3 người + đạo cụ).
   - **Close-up / Micro-Insert / POV (`H ≈ 210–290px` + `DOF`):** **`15–25%`** thời lượng (cận mặt cảm xúc, cân hành lý `58 lb`, bàn chân chạm vạch vàng, đồng hồ cổ tay `9:28`, bộ đàm `8:00`, màn hình X-ray, hoặc **sơ đồ giải thích ngắn 1–2s** khi có cơ chế khoa học/luật chơi).
4. **Tương tác đa dạng đã xác nhận qua 2.137 frame:**
   - *Xe hơi:* Mở cửa xe minivan lộ người ngồi trong → cắt vào cabin tay nắm vô lăng + GPS + phố mờ `DOF` (`u3`); mở cốp xếp túi hàng (`u5`); xe phun chống đóng băng & xe lau sàn có người lái (`u4`).
   - *Con người:* 2 bạn khoác vai dìu 1 bạn chấn thương (`m1`), 3 người ôm nhau ngoài phố (`m1`), bưng nồi nóng từ bếp đặt lên bàn ăn (`m1`), trao–nhận vé qua quầy (`u4`), 12 học sinh leo ngồi chụp ảnh trên giày khổng lồ (`u3`).
5. **Foreground Wipe Transition (Chuyển cảnh chuẩn `u4`, `u5`):** Cho một **cột trụ mờ** hoặc **chiếc xe hơi chạy lướt sát ống kính** đi ngang khung hình trong `0.25–0.4s` để cắt mượt sang bối cảnh mới!
