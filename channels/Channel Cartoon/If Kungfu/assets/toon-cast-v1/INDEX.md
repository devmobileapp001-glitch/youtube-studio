---
ngày: 2026-12-16
loại: Bộ bốn nhân vật Three.js độc lập
nguồn: Rig vận động Magic V6 và tạo hình mới của If Kungfu
tags: [If Kungfu, Kian, Nari, Amara, Orin, Three.js, GLB]
tóm tắt: Bốn nhân vật trưởng thành với khối mặt, mắt, tóc, áo riêng và ba chu kỳ chuyển động.
---

# If Kungfu · Bốn nhân vật V1

[Mở phòng xem](Studio.html) · [Chân dung](faces.jpg) · [Toàn thân](cast.jpg) · [Video 9,6 giây](cast.mp4)

Kéo ngang để xoay, kéo dọc để đổi độ cao, cuộn để phóng to. Chọn Toàn thân hoặc Cận mặt. Bấm phím cách rồi chọn tên khác để so ở cùng góc và cùng pha bước. Dùng mũi tên trái, phải để tiến lùi 1/30 giây. Mỗi thư mục có model riêng với đầy đủ mã dựng hình, không cần kết nối mạng khi xem HTML.

Tỷ lệ thiết kế xấp xỉ bảy chiều cao đầu từ đỉnh sọ đến bàn chân, bỏ qua tóc và phụ kiện. Mắt và mí được nhấn lớn theo phong cách toon. Sống mũi, gò má, cằm được tạo trực tiếp trên bề mặt đầu. Miệng có đường môi trên, dưới riêng, chưa có điều khiển khẩu hình. Hoạt ảnh chớp mắt trong trình xem. Áo biến dạng theo chuyển động đùi.

## Kian

Hàm rộng, mắt hổ phách, tóc vuốt lệch, sẹo mày, áo đỏ cổ đứng và khuy ngang.

[Xem 360°](Kian/viewer.html) · [Chân dung](Kian/portrait.jpg) · [Năm góc và tư thế](Kian/turn.jpg) · [GLB](Kian/model.glb) · [Module Three.js](Kian/actor.mjs) · [Kiểm tra](Kian/check.jsonl)

## Nari

Cằm thon, mắt xanh, tóc búi cao, trâm và khuyên ngọc, áo xanh ngọc giao lĩnh.

[Xem 360°](Nari/viewer.html) · [Chân dung](Nari/portrait.jpg) · [Năm góc và tư thế](Nari/turn.jpg) · [GLB](Nari/model.glb) · [Module Three.js](Nari/actor.mjs) · [Kiểm tra](Nari/check.jsonl)

## Amara

Tóc xoăn nâu đồng, tàn nhang, khuyên vòng, áo vàng sát nách và mặt dây ngọc.

[Xem 360°](Amara/viewer.html) · [Chân dung](Amara/portrait.jpg) · [Năm góc và tư thế](Amara/turn.jpg) · [GLB](Amara/model.glb) · [Module Three.js](Amara/actor.mjs) · [Kiểm tra](Amara/check.jsonl)

## Orin

Võ sư tóc bạc buộc sau, râu phân lọn, nếp mắt, áo chàm và chuỗi hạt.

[Xem 360°](Orin/viewer.html) · [Chân dung](Orin/portrait.jpg) · [Năm góc và tư thế](Orin/turn.jpg) · [GLB](Orin/model.glb) · [Module Three.js](Orin/actor.mjs) · [Kiểm tra](Orin/check.jsonl)

## Dùng lại trong phim

Mỗi actor.mjs xuất createActor(THREE). Thêm actor.root vào cảnh và gọi actor.pose(seconds, 'walk') theo thời gian. Đổi sang idle hoặc run nếu cần. Mặc định di chuyển theo +X, Y hướng lên. Truyền {travel:false} làm đối số thứ ba để tự điều khiển vị trí. Bản GLB dùng hoạt ảnh tại chỗ của các bộ phận, áo dùng morph. Vật liệu tiêu chuẩn và màu đỉnh chỉ xấp xỉ áo toon. Để giữ viền mực và các đường chỉ, dùng Three.js. Các nhân vật dùng chung nhịp vận động, không có xương skinning để retarget.

## Tệp dựng

- [Tạo model](build.sh) · [Tổng hợp mã](src/make.py) dựa vào ../magic-toon-v6/DriftPlus/actor.mjs · [Bảng màu](src/head.js) · [Mặt](src/face.js) · [Tóc](src/hair.js) · [Trang phục](src/clothes.js).
- [Trang mẫu](src/view.html) · [Ghép phòng xem](src/gallery.py) · [Kiểm tra giao diện](src/test.cjs) · [Kiểm tra chuyển động](src/check.mjs) · [Xuất GLB](src/export.mjs) · [Giấy phép](THREE-LICENSE.txt).
- [Render](render.cjs) · [Ghép ảnh](sheets.sh) · [Ghép video](encode.sh). Trong thư mục này, chạy node render.cjs hd rồi sh sheets.sh, sau đó node render.cjs film rồi sh encode.sh. Dùng thư viện ThreeJS của studio và FFmpeg. Các model đã tạo và trình xem chạy độc lập. Script build.sh bỏ qua GLB đã tồn tại để bảo toàn bản xuất cũ.
