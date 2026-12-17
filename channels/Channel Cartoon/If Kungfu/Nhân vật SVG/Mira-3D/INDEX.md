---
ngày: 2026-12-14
loại: Nhân vật 3D và SVG
nguồn: Thiết kế Mira 2D trong If Kungfu
tags: [Mira, 3D, SVG, FK]
tóm tắt: Mira dựng bằng lưới 3D và khớp phân cấp, có thể xuất tư thế thành các đường SVG.
---

# Mira 3D

[Mở Studio](Studio.html) · [Xem trước](Preview.png) · [Mira 2D](../Mira/Mira.html)

Studio chạy ngoại tuyến. Kéo ngang để xoay 360°, kéo dọc để đổi góc cao thấp ±35°. Bấm Cận mặt để xem mắt, sống mũi và môi. Chọn Đi bộ hoặc Vẫy tay để chạy động tác. Thanh Nâng tay điều khiển tư thế đứng. Thanh Thời gian dừng và tua động tác. Bật Hiện xương để xem các điểm điều khiển.

Bộ điều khiển FK gồm 43 nút tính cả gốc, các nút mặt, khăn và đầu ngón tay. Các phần lưới xoay theo khớp, có thể giao nhau ở một số tư thế. Khi kéo hoặc phát chuyển động, Canvas hiển thị phép chiếu 3D. Khi dừng, Studio tính đường bao cho từng mảng màu và hiển thị SVG. Nút Lưu tư thế SVG tạo một ảnh vector tĩnh nền trong, không có lớp xương. Bản SVG rời không điều khiển được khớp. Các nét nhỏ có thể thay đổi khi chuyển từ 3D sang đường vector.

| Góc hoặc động tác | Kích thước | SVG (byte) | PNG (byte) |
|---|---|---|---|
| Toàn thân | 1050 × 1680 | [154105](Mira.svg) | [326498](Mira.png) |
| Cận mặt | 1280 × 1140 | [109176](Portrait.svg) | [296376](Portrait.png) |
| Nghiêng | 1280 × 1140 | [97564](Profile.svg) | [247715](Profile.png) |
| Vẫy tay | 1050 × 1680 | [152172](Wave.svg) | [319096](Wave.png) |
| Đi bộ | 1050 × 1680 | [142837](Walk.svg) | [301407](Walk.png) |
| Sau lưng | 1050 × 1680 | [92542](Back.svg) | [251399](Back.png) |

[Mô hình và chuyển động](model.js) · [Xuất vector](vector.js) · [Giao diện](ui.html) · [Đóng gói](build.cjs) · [Kiểm tra trình duyệt](check.cjs) · [Kiểm tra bước chân](bench.cjs) · [Thử khung hình](test.cjs)

Chạy node build.cjs với @resvg/resvg-js để tạo lại Studio và sáu cặp ảnh. Các tập lệnh kiểm tra dùng môi trường máy dựng hiện tại.
