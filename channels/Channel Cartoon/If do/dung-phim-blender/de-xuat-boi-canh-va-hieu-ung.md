---
ngày: 2026-12-13
loại: Đề xuất dựng phim
nguồn: Phân tích video mẫu JjM6StimdM4 và thiết kế Reed Jade VII
tags: [If do, Blender, EEVEE, 3D, 2.5D]
tóm tắt: Dựng bối cảnh 3D, nhân vật và hiệu ứng hoạt hình trong Blender để tái sử dụng qua nhiều tập.
---

# If do · Đề xuất dựng bối cảnh và hiệu ứng trong Blender

Dùng **Blender EEVEE** để dựng [Reed Jade VII](../nhan-vat/reed-v4/Reed.blend) cùng bối cảnh 3D. Giữ phong cách hoạt hình 2D bằng mảng bóng rõ, viền mực và hiệu ứng vẽ tay.

Video mẫu có phối cảnh rõ ở phòng thí nghiệm (06:45), rừng thông dạng khối (08:30) và đá có nét viền theo cạnh (18:51). Đây là các dấu hiệu gợi ý cách dựng. Chưa có bằng chứng xác nhận ê-kíp dùng Blender cho toàn bộ video.

| Thành phần | Cách dựng đề xuất cho If do |
|---|---|
| Nhà cửa, phòng thí nghiệm | Dựng mô hình 3D theo từng phần để đổi góc máy và tái sử dụng. |
| Núi, đá, cây cối | Tạo mẫu 3D ít đa giác, dùng Geometry Nodes để phân bố và thay đổi kích thước. |
| Mây, bầu trời | Đặt các lớp mây 2D ở nhiều khoảng cách trong không gian 3D. |
| Ánh sáng và bóng đổ | Dùng đèn EEVEE cho cả nhân vật và nền, kiểm tra bóng tiếp xúc dưới chân. |
| Mảng màu và viền đen | Dùng Toon Shader để chia mảng sáng tối, Line Art để tạo nét viền. Giữ viền nền mảnh hơn viền nhân vật. |
| Xóa phông | Dùng Depth of Field, lấy nét vào mắt khi quay cận. |
| Bụi, khói, tia lửa, mảnh vỡ | Dùng Geometry Nodes cho hạt và mảnh vỡ, bổ sung nét khói và tia lửa bằng Grease Pencil. |
| Tia năng lượng và phát sáng | Vẽ dáng tia bằng Grease Pencil, thêm quầng sáng và chỉnh màu trong Compositor. |
| Rung, thu phóng và xoay máy | Đặt chuyển động camera 3D theo nhịp hành động, thêm rung nhẹ ở điểm nhấn. |

## Thư viện dùng lại cho nhiều tập

Lưu riêng từng nhóm bối cảnh, vật liệu, ánh sáng, chuyển động camera và hiệu ứng. Dùng [bản xoay của Reed](../nhan-vat/reed-v4/Reed.html) để đối chiếu tỉ lệ và nét viền khi đưa nhân vật vào cảnh mới.
