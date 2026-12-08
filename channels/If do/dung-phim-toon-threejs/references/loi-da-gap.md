# Lỗi đã gặp (u8, v1–v8) và cách tránh

| Triệu chứng | Nguyên nhân | Cách sửa / phòng |
|---|---|---|
| Vạch mực cắt ngang vai, khuỷu, đốt ngón khi chuyển động | viền vỏ lộn ngược từng khối chồng nhau | chỉ dùng `outline.js` (đã ẩn mesh BackSide) |
| Chỗ nối tay–thân có khe/nét | khối cầu vai riêng | tay là 1 ống bắt đầu trong thân (`rootIn`, `rootSwell`), không thêm khối vai |
| Nét lốm đốm ở gấu áo / ranh giới 2 phần cùng người | tie-break độ sâu dao động | ranh giới cùng người: nét nằm ở phần có index lớn hơn trong `PARTS`; mesh mới phải có `userData.part` |
| Vệt đen ở hông xuyên qua áo | khối hông to hơn vạt áo (z-fight) | capsule hông 0,212 × z 0,78, nằm gọn trong áo |
| Ống tay/chân đen sì | đảo thứ tự tam giác | giữ `idx.push(a, a+1, b, b, a+1, b+1)` |
| Cổ tay áo mờ nhoè | pháp tuyến nắp ống hướng tâm | nắp dùng pháp tuyến cầu, tay kết thúc bằng cổ tay áo tròn |
| Nét quá dày lấp kín ngón tay | viền vẽ cả hai phía cạnh | viền chỉ mọc ở phía khối nằm sau (đã có trong shader) |
| Hai bàn tay xuyên nhau khi vỗ tay | tay để ngang, target trùng nhau | `flat` + `palm = (-s,0,0)` + cổ tay dừng ở ±0,046; `check` báo `xuyên nhau` khi d < 0,047 |
| Tay vẫy ra ngoài khung / quay ngang | FK `plane` lớn đưa cẳng tay ra ngang | vẫy bằng IK cạnh đầu (templates/phim-mau.js) |
| Chân trượt khi đi | root tiến không khớp chu kỳ bước | `legPose()` + `dist = u·2·D` như `u8-tay.js` |
| Đùi xuyên vạt áo khi ngồi xổm sâu | chưa có nếp áo | giới hạn `body.position.y ≥ −0,2` |
| `Identifier already declared` / đệ quy vô hạn trong limbs | đặt trùng tên biến khi vá | giữ `pf/pc`, `Cf` như bản gốc |
| Chú thích `//` nuốt mất code | viết comment giữa câu lệnh 1 dòng | dùng `/* */` |
| Người dùng chê "ốm quá" / "đầu to" | đổi tỷ lệ tuỳ hứng | KHÔNG sửa `PROP`; tỷ lệ v8 đã chốt |

## 09/12/2026
- Tên biến `flat` trong GLSL là từ khoá → shader lỗi, khung đen (chỉ còn phụ đề). Đọc `console:` khi ra ảnh đen.
- Render chậm do GPU, không phải do chụp: chạy nhiều trang trên cùng trình duyệt không nhanh hơn. Cách hiệu quả: shader viền thoát sớm ở vùng phẳng + chụp CDP `optimizeForSpeed` (nhanh khoảng 1,7×, PSNR ~50 dB so với bản cũ).
- CDP `captureScreenshot` không có `clip.scale: 2` → ra 960×540 thay vì 1920×1080.
- Mây sprite của `sky()` bị phông `backdrop()` cắt thành mảnh tam giác → `clouds: []` khi dùng phông.
