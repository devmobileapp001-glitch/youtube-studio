# Vân Đài 3D · If Kungfu · 2026-12-14

[Mở sân trong trình duyệt](Studio.html) · [Mô hình GLB](Cloudcourt.glb)

Kéo ngang để xoay, kéo dọc để thay đổi độ cao, cuộn để tiến hoặc lùi. Tự xoay đưa máy lên cao để xem quanh sân. Ảnh PNG lưu góc hiện tại. Bản HTML chạy ngoại tuyến với WebGL 2.

[Giữa sân](Court.png) · [Hiên nhà](Hall.png) · [Toàn cảnh](Aerial.png) · [Cổng núi](Valley.png)

Đây là cảnh ngoại thất trống, tâm sân ở gốc tọa độ, trục Y hướng lên. Các công trình được gộp theo cụm. Trong Blender dùng File → Import → glTF 2.0 và Material Preview để xem màu đỉnh. Ánh sáng, sương và bầu trời chuyển màu nằm trong trình xem web.

- [world.js](world.js) dựng hình học, màu và nét viền.
- [view.html](view.html) thiết lập ánh sáng, máy quay và điều khiển.
- [build.cjs](build.cjs) đóng gói trình xem bằng Three.js r170 trong ThreeJS/node_modules của kho. [Giấy phép Three.js](THREE-LICENSE.txt).
- [export.mjs](export.mjs) xuất và đọc kiểm tra GLB.
- [test.cjs](test.cjs) dùng Chromium kiểm tra và chụp sáu góc.

## 2026-12-14 · Đo tốc độ Full HD trên Apple M1

- [Three.js](speed.cjs) · [Số đo](speed.json) · [Video 48 khung ở 24 fps](speed.mp4). Chrome chạy Metal, khởi động trước khi đo, bóng tĩnh được lưu lại. Thời gian xuất gồm vẽ, chuyển JPEG và mã hóa H.264.
- [Blender 5.3](speed.py) · [EEVEE](BLENDER_EEVEE.json) · [Cycles](CYCLES.json). Số giây cho từng lần render ở 8 mẫu, chạy riêng từng khung trong cùng phiên, chưa ghi video. Tính trung bình bỏ khung đầu. Cùng mô hình và góc máy gần tương đương, ánh sáng và bầu trời khác nhau. Sân trống, chỉ máy quay chuyển động.

- 2026-12-14 · [Phim thử Vân Đài 3D](Van-Dai-3D.mp4) · [Nguồn](tour.cjs) · 21 giây, 1080p, 24 fps, không âm thanh.

- 2026-12-14 · [Vườn phong](Garden.png) · Thêm mây nhiều lớp, thông núi, lá phong, cỏ và hoa. [Phim mới](Van-Dai-3D.mp4) có hai cảnh cận từ giây 12 đến 18. Số đo tốc độ bên trên thuộc bản trước khi thêm cây cỏ.

- 2026-12-14 · [Biển mây](Clouds.png) · [Xem phim 21 giây](Van-Dai-3D.mp4) · [Trình xem](Studio.html). [clouds.js](clouds.js) tính độ dày, ánh sáng và độ trong theo tia nhìn cho hai tầng mây. [cloud-mesh.mjs](cloud-mesh.mjs) dùng cùng trường mật độ để tạo bề mặt gần đúng trong GLB. Mây trong GLB không có hiệu ứng xuyên sáng như WebGL.
