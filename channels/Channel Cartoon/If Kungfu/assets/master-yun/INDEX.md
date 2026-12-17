---
ngày: 2026-12-16
loại: Nhân vật Three.js độc lập
nguồn: Tạo hình mới từ bộ toon-cast-v1 của If Kungfu
tags: [Sư phụ Vân, Master Yun, toon, GLB]
tóm tắt: Sư phụ tóc bạc, dáng đứng chắp tay sau lưng, áo ngà thêu cảnh núi.
---

# Sư phụ Vân · Master Yun

[Model 360°](viewer.html) · [Phòng xem năm người](Studio-5.html) · [Phim 6 giây](master-yun.mp4) · [Ảnh ghép](cover.jpg) · [Chân dung](portrait.jpg) · [Toàn thân](full.jpg) · [Tám góc và tư thế](angles.jpg)

Kéo để xoay, chọn Thủ tĩnh để xem tư thế đứng chắp tay sau lưng, chọn Toàn thân để xem áo và dáng đi. Trâm ngọc, mày bạc, tóc dài và tà áo có đường núi là các chi tiết nhận diện. Râu và tóc chuyển động theo nhịp. Phông núi vẽ bằng mã đặt sau nhân vật ở chế độ cận mặt.

[Three.js](actor.mjs) giữ viền mực và hoa văn. [GLB](model.glb) có ba hoạt ảnh tại chỗ idle, walk và run, dùng vật liệu chuẩn và màu đỉnh cho phần áo nên hoa văn đơn giản hơn. Chưa có điều khiển khẩu hình hay bộ xương skinning. Gọi createActor(THREE), thêm root vào cảnh và gọi pose(t, 'idle') mỗi khung. [Giấy phép](THREE-LICENSE.txt).

## Tệp dựng và kiểm tra

- [Tạo trình xem](viewer.py) · [Phông cảnh](backdrop.js) · [Phòng xem chung](gallery.py). Hai script Python đọc mẫu trang ở ../toon-cast-v1. Hai HTML đã xuất hoạt động ngoại tuyến.
- [Xuất GLB](export.mjs) · [Đo bước chân](check.mjs) · [Kết quả](check.jsonl) · [Thử chuyển nhân vật](test.cjs).
- [Render](render.cjs) · [Ghép phim](encode.sh). Chạy node render.cjs film rồi sh encode.sh trong thư mục này. Các khung tạm nằm ở /tmp/yun-v1.
