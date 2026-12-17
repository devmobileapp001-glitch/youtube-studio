---
ngày: 2026-12-14
loại: Bản xem SVG
nguồn: If do · Reed Jade VII · 198 khung từ Blender
tags: [Reed, SVG, Blender]
tóm tắt: So sánh bản vector và bản kết xuất Blender ở cùng góc và tư thế.
---

# Reed Jade VII

Mở Studio.html ngoại tuyến. Bên trái là SVG, bên phải là hình từ Blender. Kéo ngang để đổi góc, chọn tư thế hoặc bật chuyển động. Nút Lưu SVG xuất riêng khung hiện tại, nền trong, không kèm xương. Các tệp SVG chỉ chứa đường vector, nhóm theo màu và lớp sáng tối.

24 góc cách nhau 15° cho mỗi tư thế. Chuyển động 126 hình ở 24 fps. 49 xương là lớp chiếu để đối chiếu. Muốn sửa khớp hoặc tạo góc máy mới thì dùng Reed.blend gốc. Các nét ngón tay và mảng cơ nhỏ có thể bị giản lược khi khớp đường cong.

Tệp front.svg 108067 byte, front.png 138796 byte ở 1024 × 1024. Kiểm tra 7 cặp xuất và 198 khung XML. Mã vector.cjs dùng FFmpeg và @resvg/resvg-js để khớp đường bao các mảng màu từ thư mục frames, build.cjs dùng frames.json và thư mục xuất gốc gồm web cùng bones.json. Studio.html đã nhúng toàn bộ dữ liệu cần thiết.
