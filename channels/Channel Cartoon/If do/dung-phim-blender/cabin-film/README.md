---
ngày: 2026-12-14
loại: Bản thử bối cảnh 3D
nguồn: SVG & 3D Design 0.1.2, video JjM6StimdM4 ở 08:30 và bối cảnh nhà gỗ của kịch bản 100K v3
tags: [If do, Blender, Cycles, 3D]
tóm tắt: Một cú máy từ rừng thông đến cầu gỗ trước nhà lúc hoàng hôn.
---

# Pine Crossing

[Phim](Pine-Crossing.mp4) · [Ảnh](cover.jpg) · [Cảnh Blender](Pine-Crossing.blend)

Bản xem thử dài 8 giây, 1280 × 720, 24 fps. Nhà, cầu, cây, đá, mặt nước và đèn là hình khối có chiều sâu. Mây và trời dùng phông xa, thiết kế cho đường máy đã lưu. Nếu quay ngược lại cần mở rộng phông. Nước dùng các vệt sáng trôi theo dòng. Âm thanh tổng hợp riêng gồm tiếng nước, gió, chim và chuông. Không có nhân vật hoặc lời kể.

Mở bằng Blender 5.3. Chọn camera và Rendered để kiểm tra ánh sáng. Phím cách phát chuyển động 192 khung. Mỗi nhóm hình khối có tên riêng trong Outliner. Chọn một phần trong Edit Mode bằng Select Linked để chỉnh chi tiết. Cảnh không cần tệp texture ngoài.

Để xuất bản chỉnh sửa, lưu Blender ở thư mục riêng cùng finish.py, render animation ra frames/0001.jpg đến frames/0192.jpg rồi chạy python3 finish.py ở đó. Cần NumPy, SciPy và FFmpeg. Script này ghép âm thanh, thêm quầng sáng và tối góc nhẹ. cabin.py là mã tạo lại cảnh gốc, chạy mã này sẽ ghi lại file Blender cùng tên.

## Bản 4K ngày 14/12/2026

[Xem 4K](Pine-Crossing-4K.mp4) · [Ảnh](cover-4K.jpg) · [Cấu hình Blender](Pine-Crossing-UHD.blend). Bản MP4 dùng kết xuất tam giác từ dữ liệu Blender, 4 mẫu mỗi điểm ảnh và bóng theo bản đồ độ sâu. File .blend dùng Cycles 8 mẫu khi render trực tiếp nên bóng có thể khác nhẹ. Giữ nguyên luồng âm thanh gốc. Để tái tạo riêng cảnh này, chạy Blender với -b Pine-Crossing.blend -P hd.py rồi bash master.sh trong cùng thư mục. Các lệnh tạo lại bản UHD, ghi đè MP4 4K và sử dụng tệp tạm /tmp/pine-model.bin.
