---
ngày: 2026-12-16
loại: Phân tích tạo hình và ánh sáng
nguồn: "Downloads/YTSave.to_YouTube_Media_oSgkWVO6w-c_What-If-You-Only-Trained-Your-BODY-in-MAGIC-SCHOOL_001_1080p.mp4"
tags: [If Kungfu, NPR, toon, 3D]
tóm tắt: "Dấu hiệu mạnh của 3D toon kết hợp nét phẳng, chưa xác định phần mềm gốc."
---

# Magic School · Vì sao nhân vật có khối mà vẫn giống tranh vẽ?

![Trái sang phải, trên xuống dưới là 06:52, 08:42, 09:37 và 17:52](oSgkWVO6w-c.jpg)

## Đọc hình

- [06:52](../phan-tich-oSgkWVO6w-c/frames/f_412.png) · Đầu tròn, nét mặt dồn sang phải, mắt phía xa hẹp hơn. Hai mày ngang và miệng ngắn giữ vẻ thản nhiên trong tư thế lao xuống. Bóng cong ôm cằm làm rõ khối cầu ngay cả khi bỏ mũi và tai. Trong 12 khung từ 06:51,60, gót nhấc lên, gối hạ và thân nghiêng theo các hướng khác nhau. Tư thế vẫn đọc được nhờ khoảng trống giữa cánh tay và thân.
- [08:42](../phan-tich-oSgkWVO6w-c/frames/f_522.png) · Nhân vật tóc vàng có hàm vát, tóc chia lọn lớn, nét mắt mảnh, bóng tím dưới vai. Đường bao ngoài rõ hơn đường may. Cùng quy tắc tô bóng giúp hai kiểu mặt khác nhau đứng được trong một thế giới.
- [09:37](../phan-tich-oSgkWVO6w-c/frames/f_577.png) · Cơ vai, bắp tay và cẳng tay thuôn theo khớp. Mảng tối đổi hướng ở khuỷu. Xương đòn chỉ cần hai nét tím. Băng tay, miếng vá, đường chỉ có vẻ được vẽ trên bề mặt. Viền vàng nằm bên trong nét mực ở phía đón sáng. Điểm yếu khi xem lớn là đường may và gấu áo hơi răng cưa.
- [13:17](../phan-tich-oSgkWVO6w-c/frames/f_797.png) · Tà áo gãy góc và mảng đen ngang đùi khiến khó phân biệt vạt áo với chân. Có thể do các khối giao nhau. Không thể suy ra loại rig từ lỗi này.
- [17:52](../phan-tich-oSgkWVO6w-c/frames/f_1072.png) · Bóng kéo dài theo dáng người trên cát. Vệt sáng ấm bên cánh tay và bụi quanh chân nối nhân vật với cảnh. Độ mềm của nền làm nổi mảng bóng cứng trên cơ thể.

## Đo trực tiếp tại 06:52

Bản H.264 dài 19 phút 29,43 giây, 1920 × 1080, 30 fps. Tần số file không cho biết số tư thế được vẽ mới mỗi giây. Tọa độ tính từ góc trái trên. Ở y=200, viền trái khoảng x=748–759, tức khoảng 12 px trên đầu rộng khoảng 410 px. [Mẫu RGB](oSgkWVO6w-c.csv) lấy từ khung giải mã, đã chịu ảnh hưởng của chỉnh màu và nén.

## Cách áp dụng cho If Kungfu

Ưu tiên hình dáng vai, eo, khuỷu và bàn tay. Thử tắt màu để xem tư thế còn rõ ở kích thước nhỏ không. Dùng mặt phẳng vẽ mắt và miệng bám theo đầu, co mắt xa khi quay nghiêng. Thử hai mảng sáng tối cho đầu, thêm một dải sáng hẹp cho cơ thể. Bắt đầu với nét bao khoảng 3% đường kính đầu ở cỡ cảnh tương tự, giảm nét trong và tránh kẻ vòng quanh từng khớp. Kiểm tra khi gập tay sát ngực và quỳ thấp. Chỉ thêm ánh viền ở phía có nguồn sáng.

## Độ chắc chắn về công nghệ

Cách che khuất, khối cơ thể, bóng nền và chuyển động phù hợp với mô hình 3D tô kiểu hoạt hình kết hợp chi tiết phẳng. File không có tên ứng dụng. Chưa tìm thấy xác nhận của tác giả. Kết luận chắc chắn về EEVEE và loại trừ Three.js trong [bản cũ](../phan-tich-oSgkWVO6w-c/phan-tich-ky-thuat-nhan-vat.md) vượt quá bằng chứng. Không xác định được UV, IK hay phương pháp sinh viền từ bản xuất.

Hai cách thử hiệu ứng tương tự là [Blender EEVEE với Shader to RGB và ColorRamp](https://docs.blender.org/manual/en/3.0/render/shader_nodes/converter/shader_to_rgb.html) hoặc [Three.js với MeshToonMaterial và gradientMap](https://archive.threejs.org/docs/api/en/materials/MeshToonMaterial.html). Với Three.js, thêm bước vẽ viền riêng, kiểm soát nét ngoài và nét bên trong độc lập.
