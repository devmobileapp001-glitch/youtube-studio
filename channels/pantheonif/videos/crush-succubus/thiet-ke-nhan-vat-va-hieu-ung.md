---
ngày: 2026-12-02
loại: hồ sơ thiết kế nhân vật, trang phục & hiệu ứng hoạt ảnh
nguồn: yêu cầu bổ sung của người dùng ngày 02/12/2026 + chuẩn char2d.js PantheonIF
tags: PantheonIF, crush-succubus, Bo, Cleo, thiết-kế, dây-chuyền, biến-hình, succubus
tóm tắt 1 dòng: Thiết kế chi tiết sợi dây chuyền gia truyền của Bo, trang phục thường quyến rũ ma mị của Cleo, hoạt ảnh biến hình 5 pha và dạng Succubus màu đen với trang phục mới.
---

# Thiết kế Nhân vật, Trang phục & Hiệu ứng — What If Your Crush Was a Succubus?

Tài liệu thiết kế đồng bộ với hệ nhân vật 2D/2.5D của kênh PantheonIF (`bo-cong-cu/nhan-vat-2d/presets/cast.js`), đảm bảo **đẹp điện ảnh, nổi bật trong khung hình tối/mưa sét, và an toàn 100% chính sách YouTube**.

---

## 1. Sợi dây chuyền gia truyền trước ngực Bo (`BO_HEIRLOOM_PENDANT`)

Giữ nguyên thiết kế chuẩn của **Bo** (đầu tròn đen `DARK_HEAD`, áo varsity đen–kem–cam có chữ `B` màu cam ở ngực trái), bổ sung đạo cụ cố định trước ngực:

- **Vị trí:** Dây xích bạc mảnh vòng từ cổ áo varsity thả xuống chính giữa ngực (ngay trên đường khóa kéo, không che chữ `B`).
- **Hình dáng mặt dây chuyền (*Silver Sunburst Crest*):**
  - Mặt tròn bạc cổ (`#d8dce6`, viền bóng `#ffffff`) chạm khắc hình **ngôi sao 8 cánh đối xứng** bên trong vòng tròn mảnh.
  - Tâm mặt dây chuyền gắn **viên đá trắng ngà ánh vàng ấm (`#fff6d6`)**.
- **3 trạng thái hoạt ảnh (`states`):**
  1. **Bình thường (`idle`):** Ánh bạc dịu, khẽ lấp lánh 1 chấm sáng nhỏ khi Bo di chuyển; phần lớn thời gian nằm gọn ngoài hoặc nửa lộ trên cổ áo varsity.
  2. **Cảnh báo (`pulse`):** Khi Cleo đứng sát Bo (Thư viện, Bẫy 1–2), mặt dây chuyền khẽ phát nhịp sáng vàng ấm mờ (`rgba(255, 224, 130, 0.45)`) theo nhịp tim.
  3. **Kích hoạt bảo vệ (`burst` — Phòng 404 & Cao trào Sân thượng):**
     - **Phòng 404:** Khi Cleo áp Bo xuống sàn định hút sinh lực, mặt dây chuyền bùng lên **vòng tròn ấn sáng trắng-vàng** (`#ffffff` → `#ffd54f`), tụ lực trong `0.2s` rồi bắn ra **1 tia sáng thẳng chói lòa** kèm sóng xung kích vòng tròn và hạt sáng vàng-trắng đánh văng Cleo ra sau.
     - **Sân thượng (Hồi 4):** Khi Bo giật đứt dây chuyền giơ lên hứng tia sét, dây chuyền hấp thụ dòng sét tạo thành **luồng sáng trắng-xanh-vàng cực đại** đủ sức đánh vỡ mặt dây chuyền pha lê tím của Cleo.

---

## 2. Trang phục bình thường của Cleo (`CLEO_ALLURE_NORMAL` — Quyến rũ & Ma mị)

Dựa trên nền tảng `CLEO` chuẩn của kênh (đầu tròn trắng kem `CLEO_HEAD`, vóc dáng mảnh `tw: .55`, lông mi dài `lash: true`), nâng cấp toàn diện trang phục và khí chất để toát lên vẻ "hot girl ma mị đi đến đâu hút mắt đến đó":

- **Bảng màu chủ đạo:** Đen nhung (`#18141f`) · Đỏ rượu vang sẫm (*Wine Burgundy* `#6e1428` → `#3d0b17`) · Điểm nhấn bạc (`#e5e7eb`) & ánh tím hồng (`#d946ef`).
- **Tóc & Gương mặt:**
  - Tóc dài gợn sóng dày (`wavyHair: true`), màu **đen tuyền ánh tím rượu vang ở đuôi tóc** (`#1e1426` → `#4c1430`).
  - Lông mi dài cong sắc nét, khóe mắt hơi xếch quyến rũ; cài **kẹp tóc hoa hồng đen / cánh bướm bạc** một bên mái.
- **Trang phục thường ngày:**
  - **Cổ:** Vòng **choker ruy-băng đen mảnh** đính một hạt đá tím nhỏ ngay giữa cổ.
  - **Áo:** **Áo lệch vai / cổ V thanh lịch tay lỡ ôm dáng màu đen nhung** (`#1b1624`), tôn bờ vai mảnh mai nhưng vẫn phù hợp bối cảnh học đường.
  - **Váy:** **Chân váy chữ A / xếp ly ôm eo màu đỏ rượu vang sẫm** (`#6e1428`, viền sáng `#9d1c3a`), có đường xẻ nhỏ tinh tế một bên tà.
  - **Chân & Giày:** **Tất cao quá gối màu đen mờ** + **giày cao gót cổ thấp màu đỏ rượu phối đế đen** (`#4a0d1a`).
- **Hào quang ma mị thường trực (`PASSIVE_ALLURE_AURA`):**
  - Mỗi bước chân đi qua hành lang, sân bóng, nhà ăn, thư viện đều để lại **dải sương hồng-tím cực mảnh** (`rgba(217, 70, 239, 0.18)`) tan chậm theo gió và vài đốm sáng nhỏ li ti bay lơ lửng quanh người.

---

## 3. Hoạt ảnh Biến hình Succubus (`FX_SUCCUBUS_TRANSFORM` — 5 pha mượt 1.5s)

Dùng cho cảnh **Hẻm sau trường (Nhịp 8)**, **Phòng 404 (Nhịp 10)** và **Cao trào Sân thượng (Nhịp 12)**. Thiết kế theo nhịp cắt điện ảnh mượt mà, giàu hiệu ứng ánh sáng:

| Pha | Mốc thời gian | Hiệu ứng hình ảnh & Chuyển động |
|---|---|---|
| **1. Ánh mắt kích hoạt** | `0.00s–0.30s` | Đồng tử Cleo lóe sáng **tím rực (`#e879f9`)**, kéo thành 1 vệt sáng ngang mắt (*eye-flash*). Dưới chân cô lan nhanh **vòng tròn sương khói đen-tím** xoay ngược chiều kim đồng hồ. |
| **2. Cuốn khói chuyển màu đen & đổi trang phục** | `0.30s–0.75s` | Làn khói đen đặc pha tia sét tím mảnh (`#a855f7`) cuộn xoắn ốc từ gót chân bốc ngược lên đỉnh đầu bọc kín Cleo trong `0.25s`. Khói vỡ tung thành tàn tro sáng tím và vài bóng dơi nhỏ → **Cleo hiện ra hoàn toàn ở Dạng Màu Đen (`CLEO_SUCCUBUS_DARK`) với bộ trang phục mới!** |
| **3. Mọc 2 Sừng** | `0.65s–0.95s` | Hai chấm sáng tím lóe lên hai bên đỉnh đầu → **2 chiếc sừng cong sắc nhọn** mọc vút lên mượt mà với hiệu ứng *ease-out*, phủ bóng đen bóng có viền rim-light tím hồng. |
| **4. Bung 2 Cánh Dơi** | `0.85s–1.30s` | Từ sau lưng bung mở **2 cánh dơi ác quỷ khổng lồ** (sải rộng ~2.4× chiều ngang vai). Khoảnh khắc cánh mở hết cỡ tạo **sóng xung kích gió (air shockwave)** hất tung mái tóc dài và làm bắn tung hạt mưa/bụi xung quanh. |
| **5. Mọc Đuôi Hình Trái Tim** | `1.10s–1.50s` | Chiếc **đuôi đen mảnh** trượt ra từ sau eo, uốn cong một nhịp mềm mại như dải lụa rồi vểnh nhẹ đầu đuôi **hình mũi tên trái tim phát sáng viền hồng-tím (`#f43f5e`)**. |

---

## 4. Dạng Biến hình Succubus của Cleo (`CLEO_SUCCUBUS_DARK` — Màu đen ma mị & Sexy hơn nữa)

Khi hoàn tất biến hình, Cleo **chuyển hẳn từ tông trắng-đỏ sang Dạng Bóng Tối Màu Đen (`Shadow Demon Form`)** cùng bộ trang phục hoàn toàn mới — tạo độ tương phản cực mạnh khi đứng trước tia sét trắng hoặc ánh sáng vàng từ dây chuyền của Bo:

- **Cơ thể & Đầu (Chuyển sang dạng màu đen):**
  - **Đầu & Da:** Chuyển sang **đen tuyền mịn (`#100c18`)** có **viền sáng rim-light tím-hồng neon (`#d946ef`)** chạy dọc đường nét khuôn mặt, bờ vai và chân — vừa ma mị vừa giữ trọn phong cách nhân vật đặc trưng của PantheonIF.
  - **Đôi mắt & Nụ cười:** Đôi mắt phát sáng **tím rực (`#f0abfc` tâm trắng)** đầy uy lực, hàng mi dài sắc sảo; khi mỉm cười thoáng thấy **chiếc răng nanh nhỏ** tinh tế.
  - **Tóc:** Dài hơn và bồng bềnh lơ lửng nhẹ như không trọng lực trong luồng khí tối, **đen tuyền chuyển ombre tím neon ở ngọn tóc** (`#140d1e` → `#a855f7`).
- **Bộ trang phục mới khi biến hình (`Midnight Gothic Gown` — Sexy, Ma mị, An toàn YouTube):**
  - **Thân trên:** **Áo corset cách điệu màu đen bóng ôm sát** với đường viền chỉ ánh kim tím-đỏ (`#c026d3`) và thiết kế **trễ vai chữ V sâu vừa phải** thanh lịch, gợi cảm đậm chất dark-fantasy mà vẫn kín đáo chuẩn YouTube.
  - **Mặt dây chuyền lõi năng lượng:** Chính giữa cổ (thay thế choker thường) là **mặt dây chuyền pha lê tím phát sáng rực (`#c026d3`)** — nơi tích trữ sinh lực hút được (và là điểm yếu bị Bo bắn vỡ ở Hồi 4).
  - **Chân váy bất đối xứng:** **Tà trước ngắn ôm gọn tôn dáng chân dài**, kết hợp **tà sau dài xẻ mềm như làn khói đen mờ** bay phấp phới phía sau mỗi khi cô bước đi hoặc bay lên không trung.
  - **Phụ kiện:** **Găng tay dài quá khuỷu màu đen bóng** (viền cổ tay tím mảnh), **bốt cao gót quá gối màu đen viền tím**, và **vết nứt sáng mờ hình đồng hồ cát trên cổ tay** (hiện rõ ở Hồi 4).
- **3 chi tiết Ác quỷ đi kèm:**
  - **2 Sừng:** Cong mềm hướng lên trên, đen bóng, viền sáng tím đỏ.
  - **2 Cánh dơi:** Khổng lồ, xương cánh đen sắc nét, màng cánh đen bán trong suốt có **gân cánh phát sáng tím nhạt (`#7e22ce`)** khi vỗ.
  - **Đuôi hình trái tim:** Đuôi mảnh dài linh hoạt, đầu hình trái tim nhọn phát sáng viền hồng-tím, luôn chuyển động nhẹ nhàng theo nhịp thở.

---

## 5. Bảng đối chiếu nhanh (Trước & Sau biến hình)

| Yếu tố | Cleo Thường (`CLEO_ALLURE_NORMAL`) | Cleo Succubus (`CLEO_SUCCUBUS_DARK`) |
|---|---|---|
| **Màu đầu & da** | Trắng kem (`CLEO_HEAD`) | **Đen tuyền bóng nhẹ (`#100c18`) + rim-light tím neon** |
| **Mắt** | Mắt đen sắc nét, mi cong | **Phát sáng tím rực (`#e879f9`)**, đồng tử sắc |
| **Tóc** | Dài gợn sóng đen ánh rượu vang | **Dài bồng bềnh lơ lửng, đen ombre tím neon** |
| **Trang phục** | Áo đen nhung cổ V/lệch vai + choker + váy xếp ly đỏ rượu vang + tất quá gối | **Váy corset Gothic đen tuyền bất đối xứng (tà trước ngắn, tà sau dài bay như khói) + găng tay dài + bốt cao quá gối** |
| **Phụ kiện cổ** | Choker ruy-băng đen đá nhỏ | **Mặt dây chuyền pha lê tím phát sáng** (điểm yếu cao trào) |
| **Đặc trưng quỷ** | Không (chỉ hiện trong bóng đổ / vũng nước / tia sét) | **2 sừng + 2 cánh dơi lớn có gân phát sáng + đuôi hình trái tim** |
