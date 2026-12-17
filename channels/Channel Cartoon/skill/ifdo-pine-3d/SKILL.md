---
name: ifdo-pine-3d
description: Dựng hoặc sửa bối cảnh hoạt hình 3D cho kênh If do theo phong cách Pine Crossing đã duyệt, kể cả khi người dùng nhắc cảnh nhà gỗ, rừng thông hoàng hôn, phong cách Blender của Reed hoặc muốn dựng bối cảnh mới cùng chất hình. Dùng cho cảnh có hình khối thật, camera di chuyển và đầu ra sắc nét.
---

# If do · Pine Crossing

Mẫu người dùng chốt ngày 14/12/2026 là [Pine Crossing, 8 giây](../cabin-film/Pine-Crossing.mp4). Giữ phong cách hình ảnh và tăng độ nét. Trước khi dựng, xem [ảnh chuẩn](../cabin-film/cover-4K.jpg) và trích khung ở giây 0, 4.5, 7.9 nếu cần so chuyển động. Nếu gọi qua liên kết skill, giải đường dẫn thật với Path.resolve() rồi tìm thư mục cabin-film cạnh thư mục skill. Vị trí gốc trong dự án là channels/If do/dung-phim-blender/cabin-film.

## Dựng theo mẫu

- Dùng Blender. Lấy [cảnh gốc](../cabin-film/Pine-Crossing.blend) hoặc [mã dựng](../cabin-film/cabin.py) làm điểm xuất phát. Sao chép sang thư mục cảnh mới trước khi sửa. Giữ nguyên bản đã duyệt. Khi tạo mẫu mới với SVG & 3D Design, lấy hình dáng và cách các khối nối với nhau từ góc nhìn ba phần tư, sau đó kiểm tra thêm một góc.
- Mô hình hóa các vật ở gần và giữa khung trong không gian 3D. Ưu tiên khối đa diện lớn, mặt phẳng sắc, đường ráp gỗ, nẹp tối, mái nhô, đế cột và mép bắt sáng. Dùng màu đỉnh Pigment, biến thiên nhẹ giữa các mặt. Tạo đường phân cách bằng độ dày và màu cạnh. Kiểm tra bóng tiếp đất, khe hở và vật lơ lửng. Trời và mây có thể là phông xa nếu đường máy không lộ mép.
- Chia cảnh thành tiền cảnh lướt ngang, trung cảnh kể chuyện, hậu cảnh dịu tương phản. Trong mẫu, cây gần tối, cầu hướng mắt về cửa sáng, núi tím lùi sau thông. Với cảnh phố hoặc cảng, thay bằng vật phù hợp như mái che, vạch đường, dãy nhà, bờ nước. Giữ lối diễn và đường nhìn của Reed thông thoáng. Không tự thêm nhân vật vào bản thử chỉ yêu cầu bối cảnh.
- Bảng màu chiều của mẫu đi từ đào #FFC18D qua hồng #DF8899 đến tím #945C98. Thông xanh than #263B42, gỗ #814135, nẹp #412333, mái #34263A, đá #514354. Dành vàng hổ phách cho cửa và đèn. Với nội thất, đêm hoặc mưa, đổi màu theo giờ trong kịch bản, giữ tách lớp ấm và lạnh. Tránh bề mặt nhựa bóng hoặc chi tiết nhiễu.
- Tham khảo material() của cabin.py. Màu nền tự sáng hệ số 0.48 cộng thành phần khuếch tán, nắng xiên ấm, vùng sáng quanh đèn giảm mềm theo khoảng cách. Chuyển tâm sáng theo vị trí đèn mới. Giữ quầng sáng hẹp để đường chia ô cửa còn rõ.
- Dùng camera phối cảnh có chuyển động thật. Mẫu dùng 28 mm, 16:9, 24 fps, máy đi chéo từ sau thông về cầu, hạ nhẹ để lộ mái và cửa. Điều chỉnh tiêu cự theo cảnh. Kiểm tra vật gần không che chủ thể quá lâu. Nước trôi, đom đóm và lá chuyển động vừa đủ. Giữ âm thanh môi trường phù hợp, lời và chữ lên kênh bằng tiếng Anh Mỹ.

## Độ nét và nghiệm thu

1. Ưu tiên dựng từ hình học gốc. Dùng 1920 × 1080 hoặc 3840 × 2160 cho bản giao khi nguồn lực cho phép. 720p phù hợp cho xem thử. Với Cycles, bắt đầu bằng 8 mẫu mỗi điểm ảnh, tăng nếu mái và tán lá còn nhấp nháy. Dùng ảnh trung gian PNG hoặc luồng hình không nén. Tham khảo [cấu hình Blender UHD](../cabin-film/Pine-Crossing-UHD.blend).
2. So khung đầu, giữa, cuối và đoạn bị che nhiều nhất ở kích thước giao. Xem kỹ lan can, khe gỗ, lá thông, viền cửa, bóng dưới chân. Xem liên tiếp một đoạn để phát hiện rung nét. Sửa hình học, ánh sáng hoặc khử răng cưa trước khi tăng tương phản cạnh.
3. Kiểm tra lại độ phân giải đầu ra. Script finish.py cũ ép về 1280 × 720. Khi đổi độ phân giải hãy thay kích thước đó và điều chỉnh bán kính quầng sáng tương ứng. Bộ render-hd.cpp chỉ tái hiện riêng mẫu Pine Crossing với camera và đèn cố định, dùng Blender cho cảnh mới.
4. Xuất MP4 H.264 chất lượng cao, xác nhận fps, số khung và độ dài âm thanh bằng ffprobe. Lưu .blend chỉnh sửa được, video, ảnh đại diện, mã nguồn và ghi mục mới vào INDEX.md của kênh.
