# Vân Đài · If Kungfu · 2026-12-14

[Mở bản tương tác](Studio.html) · [Phim 8 giây, 1920 × 1080, 24 fps, không âm thanh](Cloudcourt.mp4)

Kéo ngang để xoay máy trong khoảng ±8,6°, cuộn để tiến hoặc lùi. Bấm Nhân vật để ẩn hoặc hiện Yuna và Kenzo. Tạm dừng rồi chọn Lưu SVG để lấy khung hình hiện tại. Studio chạy ngoại tuyến.

| Cảnh | Ảnh | Vector |
|---|---|---|
| Chính diện | [PNG](Court.png) | [SVG](Court.svg) |
| Sân trống | [PNG](Empty.png) | [SVG](Empty.svg) |
| Góc lệch | [PNG](Angle.png) | [SVG](Angle.svg) |

[scene.js](scene.js) tạo sân, mái và cột theo tọa độ 3D chiếu phối cảnh. Núi, cây, đèn và nhân vật dùng các lớp SVG 2.5D. Máy quay giới hạn trong góc nhìn phía trước. [view.html](view.html) chứa giao diện. [build.mjs](build.mjs) ghép với rig.mjs và ensemble.mjs ở thư mục trên. Chạy `node build.mjs --video` tại đây với @resvg/resvg-js và FFmpeg để xuất lại toàn bộ.

- 2026-12-14 · [Vân Đài 3D](3D/INDEX.md) · [Mở WebGL](3D/Studio.html) · [GLB](3D/Cloudcourt.glb)
