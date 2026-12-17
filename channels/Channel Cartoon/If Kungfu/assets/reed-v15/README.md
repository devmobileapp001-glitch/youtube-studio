---
ngày: 2026-12-13
loại: Nhân vật SVG chuyển động
nguồn: Reed V13 và các khung tham chiếu JjM6StimdM4
tags: [If Kungfu, Reed, V15, SVG, IK]
tóm tắt: Reed tóc đỏ, ngực và tay cơ bắp, quần xanh chàm, xoay ngang liên tục và bảy động tác.
---

# Reed V15

Mở **Reed.html** trực tiếp trong trình duyệt. Tệp chạy độc lập, có thể chép riêng sang máy khác. Kéo hình theo chiều ngang để xoay 360°, kéo dọc để đổi góc cao thấp từ −28° đến +28°. Chọn Tự xoay nếu muốn xem một vòng trong lúc diễn. Thanh Quay đầu điều khiển riêng khuôn mặt trong khoảng ±60°. Thanh Nắm tay điều khiển chung hai bàn tay, đưa về sát trái để theo động tác. Chọn Hiện xương để xem các khớp.

Bảy động tác gồm đứng thả lỏng, chống hông, đi bộ tại chỗ, thủ thế, gồng cơ, nâng gối và nắm xoè. Chế độ Liên hoàn ghép các động tác thành một chu kỳ 21 giây. Tua hoặc tạm dừng rồi bấm Lưu SVG nền trong để lấy đúng góc và tư thế, không kèm xương.

**Reed-motion.mp4** có 9 giây xoay ngang và 21 giây động tác, 30 hình/giây, không âm thanh. **Reed.svg** và **Reed.png** là toàn thân nền trong. **views/** chứa tám góc mẫu cách đều 45° từ chính diện. **poses/** là bảy tư thế và một hình hiện xương. Thứ tự trên hai bảng PNG từ trái qua phải, hàng trên trước.

## Chỉnh sửa

Trong rig.mjs, hàm render nhận angle và pitch tính theo độ, mode từ 0 đến 6, phase từ 0 đến 1, look tính theo độ, grip từ 0 đến 1 hoặc −1 để tự động, bones bật xương và scene bật nền. Màu quần ở gradient cloth, đai và gấu quần nằm trong render. Các khớp được tính trong không gian ba chiều, rồi chiếu ra SVG. Hình tóc, khối cơ, bóng và lớp che khuất được vẽ cách điệu. Góc xiên có thể thấy đổi thứ tự nét ở vai hoặc bàn tay. Đây là bộ vẽ SVG, không có lưới 3D hay mô phỏng va chạm.

Dùng Node.js với @resvg/resvg-js để chạy build.mjs (xuất trình xem, SVG và PNG), check.mjs (kiểm tra bộ điều khiển và khung hình), movie.mjs (xuất MP4, cần FFmpeg). Biến RESVG có thể trỏ tới thư mục gói. viewer.template.html là mẫu giao diện. test.mjs tạo ảnh kiểm tra tạm theo danh sách tư thế JSON, số cột và chiều rộng một ô.

## Bàn tay V15

So với V14, lòng bàn tay dài hơn khoảng 10%, các đốt ngón dài hơn khoảng 13% và đầu ngón thu nhẹ. Bổ sung nếp gập, móng, gân mu tay và bóng bên ngón. Xem hands.png để đối chiếu bốn mức gập. hands.mp4 là đoạn cận 5 giây. Chạy hands.mjs với cùng môi trường như movie.mjs để xuất lại video cận.
