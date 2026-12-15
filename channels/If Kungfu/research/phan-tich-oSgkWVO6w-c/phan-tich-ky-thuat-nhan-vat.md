---
ngày: 2026-12-15
loại: Phân tích kỹ thuật nhân vật từ video mẫu
nguồn: /Users/user/Downloads/YTSave.to_YouTube_Media_oSgkWVO6w-c_What-If-You-Only-Trained-Your-BODY-in-MAGIC-SCHOOL_001_1080p.mp4
video_id: oSgkWVO6w-c
tóm tắt: Xác nhận video dựng nhân vật 3D giả 2D (NPR Cel-Shading) bằng Blender EEVEE, không phải SVG hay Three.js.
---

# Phân tích kỹ thuật dựng nhân vật · `What If You Only Trained Your BODY in MAGIC SCHOOL` (`oSgkWVO6w-c`)

## Kết luận nhanh

- **Công nghệ sử dụng:** **Blender 3D thật (render EEVEE)** với phong cách **NPR / Cel-Shading (3D giả 2D)** + **Texture vẽ tay 2D dán lên UV** + **Viền Inverted Hull (Solidify) &/hoặc Grease Pencil Line Art**.
- **Không phải SVG**, và **không phải Three.js**.
- **Nhịp hoạt ảnh:** Render mượt **30 fps (trên 1s)** với nội suy chuyển động 3D liên tục (`seq_411_12f.png`, `seq_796_12f.png`).

---

## 5 bằng chứng trực tiếp từ khung hình 1080p

1. **Xuyên lưới đa giác 3D (Mesh Clipping) & lộ mặt trong đen (Inverted Hull Backface):**
   - Xem [f_797.png](frames/f_797.png) và [seq_796_12f.png](seq_796_12f.png): Khi nhân vật áo dài ngồi/ngã xuống sàn, phần tà áo 3D bị gãy góc đa giác cứng, đùi xuyên thẳng qua tà áo và lộ mảng đen của lớp vỏ viền mặt trong (dấu hiệu kinh điển của `Armature Skinning` + `Solidify Modifier Flip Normals` trong Blender).
   - Ở [f_852.png](frames/f_852.png): Nhân vật phụ đứng xoay lưng bên phải lộ khớp đa giác vai và thứ tự che khuất Z-buffer 3D chuẩn xác.

2. **Hệ thống viền đen (Outlines) đặc trưng của Blender:**
   - Độ dày viền biến thiên theo khoảng cách camera (dày ở tiền cảnh, mảnh ở hậu cảnh — đặc trưng của `Solidify Inverted Hull` trong không gian 3D).
   - Xuất hiện nét viền mảnh vẽ chính xác dọc đường giao cắt giữa 2 khối 3D (như đầu gối xuyên tà áo ở [f_797.png](frames/f_797.png) và đường viền cổ áo ở [f_522.png](frames/f_522.png)) — đặc trưng của **Grease Pencil Line Art (Intersection + Crease)**.

3. **Ánh sáng, Rim Light, Bóng đổ 3D & DoF quang học (EEVEE):**
   - [f_412.png](frames/f_412.png): Bóng đổ mềm trên sân gạch khớp từng dáng người 3D (kể cả người đang quỳ và 2 người ở xa), có **Depth of Field (xóa phông quang học thật)** ở tiền cảnh và hậu cảnh.
   - [f_577.png](frames/f_577.png): Ngọn nến là **Point Light 3D** có hiệu ứng **EEVEE Bloom/Glare**, hắt sáng ấm trực tiếp lên mặt, cổ, cánh tay và tạo viền sáng rìa (Rim Light) quanh bắp tay/đùi.
   - [f_1072.png](frames/f_1072.png): Bóng đổ dài của nhân vật in xuống cát khớp từng ngón tay, bắp tay, cái đầu cầu và cả sợi tóc xoăn trên đỉnh đầu.

4. **Cấu trúc nhân vật "Hybrid" siêu tối ưu để sản xuất hàng loạt:**
   - **Nhân vật chính (Stickman đầu tròn + Thân 3D cơ bắp):**
     - *Đầu:* Khối cầu 3D (`UV Sphere`) gắn 1 sợi tóc xoăn 3D (`Curve/Tube`), tô shader toon trắng 2-tone cứng (`Shader to RGB -> ColorRamp Constant`). Mắt/mày/miệng là nét 2D tối giản dán bám mặt cầu (UV texture / Shrinkwrap / Grease Pencil) để đổi biểu cảm cực nhanh mà vẫn tự co phối cảnh khi quay đầu ([f_412.png](frames/f_412.png), [f_852.png](frames/f_852.png)).
     - *Thân & bàn tay:* Mesh 3D low-to-mid poly có bàn tay 5 ngón 3D thật, gắn xương IK để diễn hoạt nhanh.
     - *Chi tiết quần áo:* Thay vì dựng nổi 3D, tác giả **vẽ tay texture 2D** (đường chỉ may đứt nét, miếng vá áo, vết rách quần, băng quấn cổ tay) rồi dán lên UV của mesh 3D ([f_412.png](frames/f_412.png), [f_577.png](frames/f_577.png)).
   - **Nhân vật phụ & Đám đông:**
     - Đầu người 3D low-poly góc cạnh tối giản + mắt/mũi/miệng vẽ phẳng trên texture ([f_522.png](frames/f_522.png)) để nhanh chóng tạo nhiều nhân vật và nhân bản hàng nghìn khán giả sân vận động ([overview_5x4.png](overview_5x4.png)).

5. **Bối cảnh & Chuyển động 30fps:**
   - Toàn bộ cảnh sân vận động, thành phố nhìn từ dưới lên, mặt hồ phản chiếu (`Screen Space Reflections`), và sa mạc đều là scene 3D thật với camera chuyển động mượt 30fps ([overview_5x4.png](overview_5x4.png), [seq_411_12f.png](seq_411_12f.png)).

---

## Đối chiếu với SVG và Three.js

| Tiêu chí | Video mẫu này (Blender EEVEE) | SVG 2.5D (`rig.mjs`) | Three.js Toon |
|---|---|---|---|
| Xoay góc & camera 360° mọi cao độ | 3D thật, xoay góc cực rộng tự do | Giới hạn 2.5D, dễ nhảy lớp layer | 3D thật nhưng phải code cảnh |
| Xuyên lưới + viền giao cắt (Intersection) | Có (dấu hiệu trực tiếp Blender) | Không có mesh 3D để xuyên | Khó có Line Art Intersection đẹp sẵn |
| Ánh sáng nến + Bloom + DoF + bóng từng ngón tay | Có sẵn realtime trong EEVEE | Không có bóng/ánh sáng 3D thật | Phải tự lập trình post-processing |
| Tốc độ làm video dài ~20 phút nhiều bối cảnh | Rất nhanh nhờ Timeline + Asset/Instancing | Nhẹ cho nhân vật nhưng yếu cảnh 3D phức tạp | Tốn công code từng cảnh |

## Tệp bằng chứng đi kèm
- Bảng tổng quan 20 khung hình: [overview_5x4.png](overview_5x4.png)
- 6 ảnh cận cảnh 1080p: [f_412.png](frames/f_412.png) · [f_522.png](frames/f_522.png) · [f_577.png](frames/f_577.png) · [f_797.png](frames/f_797.png) · [f_852.png](frames/f_852.png) · [f_1072.png](frames/f_1072.png)
- Dải frame liên tiếp kiểm tra chuyển động 30fps: [seq_411_12f.png](seq_411_12f.png) · [seq_796_12f.png](seq_796_12f.png)
