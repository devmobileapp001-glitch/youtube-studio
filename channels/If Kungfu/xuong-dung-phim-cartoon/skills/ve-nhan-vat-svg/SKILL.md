---
name: ve-nhan-vat-svg
description: Vẽ và chỉnh nhân vật SVG cartoon If Kungfu, tạo trang phục, dáng người, khớp tay chân, góc nhìn và chuyển động từ bộ 33 mẫu có rig. Dùng để xuất SVG nền trong hoặc đặt diễn viên SVG vào cảnh Three.js.
---

# Nhân vật SVG If Kungfu

Bộ gốc nằm trong [assets](assets/). Khi dựng phim, chỉnh bản sao actors/ của phim. Nếu làm riêng, sao chép assets/ sang thư mục mới trước khi sửa. Giữ nguyên 13 thiết kế đầu khi yêu cầu chỉ áp dụng cho 20 mẫu mở rộng.

## Vẽ và tạo dáng

- Đọc cast.json để chọn mẫu gần nhất về tỷ lệ và phục trang. Các hàng chứa tên, hệ số rộng và cao, ba màu tóc, áo, đường may, ba màu quần, màu nhấn và cấu hình mặt, cơ thể nếu có. Dùng hàng Yuna hoặc Kenzo để xem cấu trúc. Thêm mẫu bằng cách nối hàng sao chép với tên ASCII duy nhất. Giữ thứ tự mẫu cũ. Khi tạo hình mới, thay đường nét khuôn mặt, tóc, dáng vai, hông và đường cắt trang phục ngoài bảng màu.
- Chỉnh rig.mjs cho đường vẽ, IK, ngón tay, đế giày, thứ tự lớp và phục trang. Một số chi tiết nhận diện theo tên. Tìm các nhánh includes(name) và name=== khi tạo biến thể. ensemble.mjs cung cấp dữ liệu gốc và tông da. Bản dựng nạp lại cast.json, nên sửa thông số ở tệp đó.
- Kích thước SVG 600 × 840. Góc nhìn theo độ. Chu kỳ phase chạy từ 0 đến dưới 1. Các mode lần lượt là 0 đứng, 1 chống hông, 2 đi, 3 thủ thế, 4 gồng, 5 nâng gối, 6 bàn tay, 7 chạy, 8 nhảy, 9 bay, 10 đấm, 11 đá, 12 hít đất, 13 squat, 14 bật dang chân, 15 vươn vai, 16 vẫy tay.
- Dùng các giá trị gốc trước khi chỉnh tỉ lệ. Với nhóm mở rộng, giữ khuôn mặt cân đối, tư thế đứng tự nhiên, tay có năm ngón và giày đúng kích thước. Với váy, điều chỉnh gấu theo hai trục đùi, kiểm tra ở góc chính diện, nghiêng và khi gối nâng cao. Kiểm tra chân trụ khi đổi trọng tâm.

## Xuất và kiểm tra

Đặt CHAR là thư mục skill. Đối số cuối chỉ định thư mục nguồn nhân vật. Nếu bỏ sẽ dùng mẫu trong skill. Lệnh xuất một ảnh yêu cầu đường dẫn mới.

```sh
node "$CHAR/scripts/pose.mjs" Yuna 16 35 0.25 hello.svg actors
(cd actors && node build.mjs)
```

Lệnh thứ hai tùy chọn, tái tạo toàn bộ ảnh và Studio.html từ cast.json trong bản sao này. Để xem xương, mở Studio.html của actors và chọn Hiện xương. Xem từng góc 0°, ±45°, ±90° và 180°, đầu chu kỳ, cực trị, cuối chu kỳ. Kiểm tra mặt, ngón, hướng gối, bàn chân, gấu áo và hiện tượng đổi lớp đột ngột. Với phim ghép, kiểm tra thêm các cỡ cảnh trong review/.

Đây là SVG có khớp, hiển thị trên mặt phẳng quay về máy trong thế giới 3D. Góc từ trên đỉnh xuống hoặc cần nhìn quanh khối cơ thể liên tục phù hợp với rig Blender hơn.

## Blender

Chọn nhánh này nếu cần mesh 3D xoay tự do. Dùng lệnh cũ `$tao-nhan-vat-3d2d` từ .agents/skills của kho youtube-studio, chuẩn bị Blender 5.3 và tệp Võ Sĩ .blend gốc ngoài gói ZIP. Kiểm tra xương, tỷ lệ và hướng camera trong Blender. Phim chạy film.cjs dùng rig SVG.
