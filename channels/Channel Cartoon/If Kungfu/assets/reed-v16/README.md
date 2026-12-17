---
ngày: 2026-12-13
loại: Nhân vật SVG chuyển động
nguồn: Reed V15 và bảng mẫu ImageGen reference.png
tags: [If Kungfu, Reed, V16, SVG, IK]
tóm tắt: Reed và 12 nhân vật dùng chung bộ xương, bàn chân có khớp và năm ngón.
---

# If Kungfu · Studio V16

Mở [Studio.html](Studio.html) bằng trình duyệt. Bản này chạy ngoại tuyến và mở sẵn Kai. Bấm tên để chuyển nhân vật ngay tại tư thế đang xem. Mỗi thư mục nhân vật cũng có rig.html mở sẵn đúng người.

Kéo ngang để xoay 360°, kéo dọc để thay đổi góc cao thấp trong khoảng ±28°. Bấm **Hiện xương** để theo dõi đầu, thân, các khớp tay chân và ngón. Dùng **Quay đầu** để đổi hướng mặt riêng. Thanh **Nắm tay** điều khiển cả hai bàn tay, kéo về hết trái để trở về tự động. Tua hoặc tạm dừng rồi bấm **Lưu SVG nền trong** để lấy tư thế hiện tại, không kèm xương.

**Liên hoàn** chạy 21 giây qua bảy động tác. Có thể chọn riêng từng động tác để lặp. Mỗi thư mục có tám góc cách nhau 45°, bảy tư thế tĩnh và skeleton.svg hiển thị xương lúc thủ thế. Các SVG rời là ảnh tĩnh. Chuyển động được tính bằng JavaScript trong HTML.

## Xem nhanh

- [Các mẫu mới](cast.png) và [bảng xương](skeletons.png)
- [Chi tiết bàn chân Reed](feet.png) ở sáu góc. Ngón cái phía trong, bốn ngón nhỏ dần, có móng, gót, vòm và mắt cá. Các ngón gập theo bước chân.
- [Video 12 nhân vật](motion.mp4) dài 27 giây, không âm thanh. Sáu giây đầu xoay một vòng khi đi bộ, tiếp theo là bảy động tác lệch nhịp.

## Mã nguồn

Bộ xương 3D dùng động học ngược cho tay và chân. Hình thể và trang phục được vẽ thành các lớp SVG 2,5D. Tóc và phụ kiện cách điệu theo góc nhìn. Khi các chi giao nhau, thứ tự lớp có thể thay đổi đột ngột. Không có mô phỏng va chạm hay điều khiển từng ngón riêng trong giao diện.

Trong design.json, giữ nguyên tên ở vị trí đầu. Hai số tiếp theo là tỉ lệ ngang và dọc. Các màu lần lượt dành cho tóc, bóng tóc, sáng tóc, áo, đường may, quần, sáng quần, bóng quần và điểm nhấn. Một số nhân vật có chi tiết riêng trong rig.mjs.

Chạy node build.mjs ngay trong thư mục này để tạo lại HTML và SVG. Chạy node check.mjs để kiểm tra bộ điều khiển và tư thế, node movie.mjs để xuất bảng mẫu và phim. Hai lệnh sau cần @resvg/resvg-js hoặc đường dẫn thư viện trong biến RESVG. Xuất phim cần FFmpeg. Chỉ xem bản tương tác thì không cần cài đặt gì.
