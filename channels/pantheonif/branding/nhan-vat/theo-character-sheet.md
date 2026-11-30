<!-- ngày: 2026-11-01 | loại: character sheet | nguồn: tạo bằng Google Flow (FlowKit), 6 ảnh cùng thư mục | tags: PantheonIF, Theo, nhân vật chủ chốt, mascot, godmark, obol | tóm tắt: nhân vật chủ chốt của PantheonIF — Theo, người phàm thế thân cho người xem, nhận quyền năng một vị thần mỗi tập -->
# THEO — nhân vật chủ chốt của PantheonIF

## Hồ sơ
- **Tên: Theo** (tiếng Hy Lạp = "thần"; đùa kín: người phàm tên Thần). Là "YOU" trong mọi video — thế thân của người xem, nhận quyền năng một vị thần mỗi tập và sống với cái giá của nó.
- Tính cách trên hình: bình thường đến mức dễ mến, mệt mệt kiểu người trẻ, phản ứng đời thường trước điều phi thường (khoe trước, hoảng sau).

## Ngoại hình chuẩn (dùng NGUYÊN VĂN trong mọi prompt)
"a young man in his early twenties, messy black hair, thick eyebrows, friendly tired face, wearing a worn navy blue hoodie with sleeves pushed up, gray jogger pants, white sneakers, a cord necklace with a small ancient bronze coin pendant, a glowing rune mark on his right forearm"

## 2 dấu ấn thương hiệu (bất biến mọi tập)
1. **Đồng xu obol** trên vòng cổ dây — đồng xu đưa đò Charon trong thần thoại; luôn hiện rõ trong thumbnail. (Lưu ý: ảnh zeus-mode đầu tiên bị lệch mặt dây → mọi ảnh sau PHẢI đính kèm ảnh tham chiếu, xem mục Quy trình.)
2. **Godmark** — ấn thần phát sáng trên cẳng tay phải, **đổi màu + hình theo vị thần của tập**: Zeus xanh điện / Hades tím đen / Poseidon xanh biển / Loki xanh lục. Mắt phát sáng cùng màu khi "bật mode".

## File ảnh (6, tạo 01/11/2026)
| File | Nội dung |
|---|---|
| theo-C-fullbody.jpg | **Sheet 3 pose full-body (concept art) — ẢNH THAM CHIẾU GỐC** |
| theo-C-zeusmode.jpg | Zeus mode: mắt sáng, sét quấn tay, nền mây bão |
| theo-C-portrait.jpg | Chân dung ngước nhìn thần khổng lồ (ảnh khoe scale) |
| theo-B-fullbody.jpg | Bản graphic novel mực xanh/đen |
| theo-B-zeusmode.jpg | Zeus mode bản graphic novel |
| theo-A-calm.jpg | Bản storybook: uống cà phê trên mái hiên (nhịp kết video) |

## Quy trình giữ nhất quán (BẮT BUỘC khi sản xuất)
1. Upload `theo-C-fullbody.jpg` (hoặc bản style được chốt) qua `POST /api/flow/upload-image` → lấy `media_id`.
2. Mọi ảnh có Theo: đính `reference_media_ids` = media_id đó + mô tả chuẩn nguyên văn ở trên.
3. Kiểm 3 điểm sau mỗi ảnh: đồng xu obol đúng dạng xu tròn, godmark ở cẳng tay PHẢI, hoodie navy tay xắn.

## BẢN SẢN XUẤT — Theo dạng người que (01/11, theo yêu cầu người dùng)
Người dùng chỉ đúng: bản concept art không rig animate được → thiết kế lại dạng người que giống kênh mẫu, **rig SVG kiểu TUE** (pipeline đã chạy thật ở Tuesday Glitch):
- Mô tả chuẩn (prompt nguyên văn): "a minimalist stickman-style cartoon character: simple white round head with two black dot eyes and tiny expressive eyebrows, thin simple body wearing a flat navy blue hoodie, simple dark pants, flat white shoes, a cord necklace with a small bronze coin, a glowing electric blue rune mark on his right forearm, clean thick outlines, flat 2D vector style"
- File: `theo-stick-sheet.jpg` (3 pose — THAM CHIẾU SẢN XUẤT), `theo-stick-zeus.jpg`, `theo-stick-vs-god.jpg` (công thức khung hình chuẩn: nhân vật que phẳng + nền cinematic), `theo-stick-flying.jpg`.
- Phân vai: **người que = animate trong video** (rig SVG: đầu/mắt/mày/tay/chân/miệng, godmark glow); **concept art = thumbnail/key art**; **nền = ảnh Flow tĩnh + camera move/parallax/overlay sét trong HyperFrames**.

*Trạng thái: 01/11/2026 người dùng CHỐT thiết kế người que (bản sản xuất) + concept art cho thumbnail + nền C concept art. Vào sản xuất video 1.*

## BẢN 3 — SẢN XUẤT HIỆN HÀNH (01/11 chiều, theo góp ý "nhân vật không giống channel người ta")
Soi khung hình thật của Iflord + DOOMPERK (`research/2026-11-01-phong-cach-mau.md`): nhân vật chuẩn của sóng là **đầu quả cầu ĐEN ĐẶC TO (~1/3 chiều cao), mắt + miệng TRẮNG vẽ trên đầu đen, áo màu phẳng, tay chân que đen**. Bản 2 (đầu trắng nhỏ) bị loại.
- **Theo bản 3 (rig SVG trong code, hàm `stick()` ở pilot `videos/zeus-24h/pilot/index.html`):** đầu đen to + 3 cọng tóc nhọn, mắt trắng oval + mày trắng, 4 miệng thay thế (smile/open/flat/oh), hoodie navy `#2b3a63` + dây rút trắng, xu obol đồng trên dây, **godmark zigzag xanh điện `#58b8ff` phát sáng trên cẳng tay PHẢI**, quần que đen, giày ellipse đen.
- **Max** (bạn thân, vai "Max" của Iflord): cùng rig, áo thun mù tạt `#e8b64c`, tóc nâu khối, không coin/godmark. Thoại giọng `am_adam`.
- Hàng xóm: hoodie xám lục `#6b7b6e` + ria trắng.
- Mọi nhân vật = **code SVG thuần** (lệnh 01/11: video thuần Claude Code, KHÔNG Flow). Ảnh Flow cũ (theo-stick-*, theo-C-*) chỉ còn giá trị tham khảo/thumbnail nếu người dùng cho phép.

## BẢN THUMBNAIL "NGẦU" (02/11 — theo góp ý người dùng: mặt + body chưa ngầu)
Chỉ dùng cho THUMBNAIL (trong video giữ bản 3 thân thiện — đúng cách đối thủ làm). Tham chiếu: `videos/100x-stronger/thumbnail/theo-ref-v3.png` (+ svg cùng tên).
- **Mặt:** mắt trắng LIM DIM mí phẳng, mày xếch, cười nhếch mép, đầu đen bóng có highlight, tóc xù gai to ôm sọ.
- **Body:** hoodie navy oversized VAI RỘNG, tay = ỐNG TAY DÀY cùng màu (không que trần), hai tay đút túi kangaroo, mũ hoodie sau gáy, quần tối dày, sneaker trắng to sọc cyan, dáng ngả nhẹ chân dang rộng.
- **Bất biến:** xu obol + rune xanh điện (trên ỐNG TAY phải ở bản thumbnail) + viền rim cyan.
- Đoạn prompt chuẩn tả mặt + body: xem `videos/100x-stronger/thumbnail/prompt-thumbnail.md` bản 5 + 6.

## CẬP NHẬT 2026-11-17: THIẾT KẾ CHUẨN MỚI (người dùng cung cấp)
- **File gốc:** `theo-round-design-sheet-2026-11-17.png` (nguồn: người dùng, `~/Downloads/Round Character Design Sheet.png`); bản nhẹ `theo-round-design-sheet.jpg`.
- Theo: **đầu tròn đen mờ**, mắt kem lớn có đồng tử đen, miệng nhỏ, **hoodie đỏ có dây rút kem**, quần đen, **giày thể thao đỏ đế kem**, viền sáng cam (rim light), tay găng đen. Sheet có turnaround 6 góc, 16 biểu cảm, pose (cầm cốc, uống nước, đi, chạy, nhảy, ngồi, nghĩ), bảng màu (#0E0E12 đầu, #D63B1F hoodie, #FFF1C7 mắt, #B6322B giày, #FFA31A rim light).
- **Max** = cùng thiết kế, hoodie xanh dương + giày xanh + mũ len vàng (`max-blue-recolor-ref.jpg` là bản đổi màu từ sheet, chưa có mũ).
- Thiết kế cũ (đầu trắng, hoodie navy, đồng xu obol) chỉ còn là lịch sử hướng Zeus.
- Dùng sheet này làm ảnh tham chiếu mặc định khi tạo clip/ảnh bằng Muse hoặc ChatGPT cho PantheonIF.
