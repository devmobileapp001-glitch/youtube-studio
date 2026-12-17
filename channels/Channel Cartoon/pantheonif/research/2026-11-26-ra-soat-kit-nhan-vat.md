---
ngày: 2026-11-26
loại: rà soát thiết kế nhân vật KIT
nguồn: kit/core/cast.js, kit/core/acting.js, kit/core/stick.js, kit/core/engine.js, kit/catalog/img/cast_1.3.jpg, linda_p02.2.jpg; tiêu chí từ research/video/Nma7BRz1cp0.md (One Small IF)
tags: kit, nhan-vat, bo, max, june, mom, tanner, linda, bieu-cam, cu-chi
tóm tắt: Dàn nhân vật PantheonIF đạt về màu áo và dáng người; thiếu đạo cụ riêng, tư thế đặc trưng và bộ biểu cảm; quần chúng có thể đụng hàng với nhân vật chính. Bo giữ nguyên màu trang phục (người dùng chốt 26/11).
---

# Rà soát KIT nhân vật PantheonIF theo 4 tiêu chí của One Small IF

Tiêu chí: (1) dáng đầu riêng (tóc/mũ) · (2) màu áo riêng · (3) đạo cụ riêng · (4) 1–2 tư thế đặc trưng. Thêm (5) bộ biểu cảm.

## Bảng chấm

| Nhân vật | 1. Dáng đầu | 2. Màu áo | 3. Đạo cụ | 4. Tư thế riêng | Ghi chú |
|---|---|---|---|---|---|
| **Bo** | ĐẠT (đầu trọc duy nhất; quần chúng không ai trọc) | ĐẠT, mạnh nhất dàn (varsity đen–kem–cam). **Giữ nguyên, người dùng chốt 26/11** | THIẾU | THIẾU | Đầu trọc dễ lẫn khi quay lưng; nhận diện dựa hết vào áo |
| **Max** | ĐẠT (tóc xoăn to) | ĐẠT (hoodie xanh lá #4e9a52, giày đỏ) | Chỉ ghi trong chú thích ("luôn cầm snack"), **chưa có trong code** | THIẾU | Quần chúng có thể mặc xanh #5aa469 + tóc xoăn → đụng hàng |
| **June** | ĐẠT (2 bím + nhỏ người) | ĐẠT (hồng #f06292) | "Hợp đồng viết tay" chỉ có trong chú thích; `contractCard` là hiệu ứng màn hình, không phải vật cầm tay | THIẾU | Quần chúng có thể mặc **đúng mã hồng #f06292** + tóc 2 bím |
| **Mom** | TẠM (búi tóc nhỏ, nhìn xa khó thấy) | TẠM (nâu #a0522d, gần màu da/gỗ trong bếp, phòng khách) | THIẾU | THIẾU | Chưa có lông mày → khó diễn "Don't 'fine' me" |
| **Tanner** | ĐẠT (mũ lưỡi trai đỏ) | YẾU (xanh than #34495e gần màu quần, gần tông đêm) | THIẾU | THIẾU | Quần chúng có thể đội **mũ đỏ** (accCol #e74c3c) và mặc **đúng mã #34495e** |
| **Linda** | ĐẠT (tóc vàng dài, kẹp lông vũ) | ĐẠT (áo kem, khăn tím) | ĐẠT (cánh, lông vũ) | Có cánh xoè/giấu | Nhân vật duy nhất có lông mày và mi → làm chuẩn cho dàn |

## Lỗi hệ thống

1. **Quần chúng đụng hàng nhân vật chính** (`engine.js` SHIRTS/pickHair, `cast.js` mkPerson):
   - SHIRTS chứa `#f06292` (June), `#34495e` (Tanner), `#5aa469` (gần Max).
   - pickHair cho quần chúng ra `curly`, `pigtails`, `bun`, `cap`; accCol có đỏ `#e74c3c` → có thể ra "Tanner thứ hai".
   - Luật KIT ghi "quần chúng KHÔNG mặc varsity" nhưng không có luật tương tự cho 4 người còn lại.
2. **Biểu cảm quá ít** (`stick.js`): chỉ có calm, smile, sad, worried, scared, angry + nói + chớp mắt. Lông mày chỉ hiện ở biểu cảm buồn/giận (trừ Linda). Thiếu so với One Small IF:
   - mắt lim dim nửa vầng trăng (chán, "deadpan"): hợp Max "Bro. No." và Tanner "Cute."
   - nhướng một bên mày / nhếch mép (nghi ngờ, tính kế): hợp June, Mom
   - mắt cười cong ^ ^ (ăn mừng)
   - sốc mắt to + miệng O lớn (hiện `scared` miệng nhỏ)
   - (đã có trong fx: mồ hôi `sweat`, nước mắt `tears`, má hồng `blushBig`: tốt)
3. **Tư thế dùng chung, không gắn người**: POSES có ~20 tư thế (hips, cross, shrug, point, think, phone, shock, explainR/L, both, chest, hideBack, holdOut, reach, hug, wipe, cheer) nhưng không nhân vật nào có tư thế mặc định. Ảnh catalog: Max, Mom cùng tư thế tay trước ngực.
4. **Không có cơ chế cầm đồ**: tư thế `phone` có, nhưng không có hàm gắn đạo cụ (PROPS) vào bàn tay → đạo cụ riêng không thể thành thói quen.

## Đề xuất (CHỜ DUYỆT, chưa sửa code)

| Nhân vật | Đạo cụ riêng | Tư thế đặc trưng | Biểu cảm riêng |
|---|---|---|---|
| Bo (áo giữ nguyên) | bút bi bấm cam (để ký "SIGN") hoặc điện thoại | `explainR` khi giải thích điều khoản; `think` khi đọc fine print | mắt to tò mò (đang có) + sốc O lớn |
| Max | túi snack / lon soda luôn trên tay | `cross` khoanh tay + nghiêng người | **lim dim** ("Bro. No.") |
| June | tờ hợp đồng viết tay (vật cầm) | `holdOut` chìa hợp đồng; `hips` | nhướng một mày, nhếch mép |
| Mom | cốc cà phê hoặc khăn lau bếp | `hips` + `point` | mày nhíu, mắt nheo |
| Tanner | quả bóng rổ / chìa khoá xoay ngón | `cross`, đứng lệch hông | lim dim + nhếch mép ("Cute.") |
| Linda | (đã có cánh, lông vũ) | (giữ) | (giữ) |

Thay đổi ngoài nhân vật:
- Loại khỏi danh sách áo, tóc và mũ của quần chúng các tổ hợp đặc trưng của 5 nhân vật chính (mã màu áo, tóc xoăn + xanh lá, 2 bím + hồng, mũ đỏ).
- Có thể cân nhắc: Mom đậm hơn/đổi búi to hơn; Tanner thêm mảng màu sáng trên áo khoác để không chìm.
- Thêm vào `stick.js`: `bored` (lim dim), `smirk` (một mày + nhếch mép), `joy` (mắt ^ ^), `gasp` (O lớn); bật lông mày nét gạch cho mọi nhân vật chính như Linda.
- Thêm `holdProp(g, p, handSide, PROPS.x)` gắn đạo cụ vào cổ tay theo POSES.
