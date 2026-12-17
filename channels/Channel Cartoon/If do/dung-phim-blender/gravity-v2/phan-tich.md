---
ngày: 2026-12-14
loại: Phân tích hình ảnh và bộ nền Blender 5.3
nguồn: YTSave.to_YouTube_Media_JjM6StimdM4_What-If-You-Grew-Up-in-100x-Gravity_001_1080p.mp4
tags: [If do, Reed, Blender, 2.5D]
tóm tắt: Bảy cảnh cho 100K và hai cảnh đối chiếu phòng công nghiệp.
---

# Bối cảnh và cách dùng

[Xem cả bộ](overview.jpg) · [Bên trái là mẫu, bên phải là bản dựng](compare.jpg) · [Máy quay thử 18 giây](preview.mp4) · [Mã dựng](scene.py)

Video 1920 × 1080, 30 fps, khoảng 18:54. Khảo sát 63 khung cách nhau 18 giây rồi xem gần các mốc dưới đây. Nhận xét dựa vào hình ảnh, chưa xác định phần mềm gốc.

- **01:21** · Phố sau mưa. Cạnh vỉa hè, hàng rào và đường mái cùng thu về bên phải. Nắng đào ở chân trời, bóng tím đổ về người xem, vệt mưa sáng mảnh. Cảnh 03 đặt xe mì bên trái để chừa quãng đường xe tải trượt phía phải. Cây ở bản dựng còn góc cạnh và mặt đường ít phản chiếu hơn mẫu.
- **02:15** · Camera thấp, sàn chỉ chiếm khoảng một phần năm chiều cao khung. Đồng hồ vàng nằm trên trục giữa, ánh cam xiên từ phải làm nổi vết xước trên thép tím. Cảnh 08 giữ trục, vòng sàn và ô kính. Bản dựng sạch hơn, ít dây và vết bẩn. Hình máy bay bằng phấn là hiệu ứng kể chuyện, tách khỏi nền.
- **06:45** · Hành lang hổ phách nằm sau kính, sàn và tủ ngả xanh lạnh. Các khung kính tăng dần về phía phải. Cảnh 09 để trống giữa cho nhân vật, bỏ mảnh vỡ và đám đông. Chưa có phản xạ kính động.
- **08:30–08:31** · Thông nhọn tối, chân trời thấp, đá tím nâu, mây tím viền đào. Chuông đồng rất nhỏ trong toàn cảnh rồi chiếm trung tâm khi cắt cận. Ở cảnh 01 có thể tắt lớp chuông cùng đá tập khi quay ngược về núi 06. Cận chuông cần góc riêng và làm mờ hậu cảnh như mẫu.
- **11:06 và 18:51** · Các ô sáng ngắt quãng trên nền lam than. Đường viền ở khối vỡ mảnh và ít tương phản hơn nét nhân vật. Chuyển cách dùng màu này sang bến cảng 04, chừa lối giữa cho Viktor. Phần phố đổ nát của mẫu không xuất hiện trong truyện Reed.

## Tệp chỉnh sửa

- Bãi tập và chuông · [Blender](01-ridge.blend) · [Ảnh 1080p](01-ridge.png)
- Nhà gỗ và bia mộ · [Blender](02-cabin.blend) · [Ảnh 1080p](02-cabin.png)
- Phố xe mì · [Blender](03-street.blend) · [Ảnh 1080p](03-street.png)
- Cảng số 9 · [Blender](04-harbor.blend) · [Ảnh 1080p](04-harbor.png)
- Bữa tối ba ghế · [Blender](05-dinner.blend) · [Ảnh 1080p](05-dinner.png)
- Đỉnh núi · [Blender](06-summit.blend) · [Ảnh 1080p](06-summit.png)
- Máy đấm · [Blender](07-arcade.blend) · [Ảnh 1080p](07-arcade.png)
- Buồng trọng lực · [Blender](08-gravity.blend) · [Ảnh 1080p](08-gravity.png)
- Phòng thí nghiệm · [Blender](09-lab.blend) · [Ảnh 1080p](09-lab.png)

Mở từng tệp ở góc camera và chọn Rendered để xem màu shader. Mỗi lớp là mesh phẳng có màu đỉnh Paint. Tách chi tiết bằng Edit Mode và chọn vùng cần sửa. Máy tiến nhẹ qua 120 frame ở 30 fps. Giữ góc nhìn gần trục gốc để tránh lộ mép lớp. Để ghép Reed, đặt nhân vật giữa lớp nền và tiền cảnh, thêm bóng chân theo mặt sàn. Bộ này chỉ có nền. Bản MP4 lấy 30 hình mỗi cảnh, phát 15 hình khác nhau mỗi giây trong luồng 30 fps, không tiếng.

Dựng lại bằng Blender từ thư mục này với lệnh dưới đây. Lưu ý lệnh ghi lại các tệp cùng tên, hãy lưu bản chỉnh tay ở thư mục khác trước khi chạy.

```sh
/Applications/Blender.app/Contents/MacOS/Blender -b -t 6 -P scene.py -- 1 2 3 4 5 6 7 8 9
```
